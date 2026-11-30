param(
  [Parameter(Mandatory=$true)][string]$DocxPath,
  [int]$ExpectPages = 3,
  [string]$Expect = '',
  [string]$PreviewPdf = ''
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$docx = [System.IO.Path]::GetFullPath($DocxPath)
$problems = New-Object System.Collections.Generic.List[string]
if (-not (Test-Path $docx)) { Write-Output 'FAIL: DOCX missing'; exit 1 }

# ---- package-level checks ----
$zip = [System.IO.Compression.ZipFile]::OpenRead($docx)
try {
  $names = $zip.Entries | ForEach-Object { $_.FullName.Replace('\', '/') }
  $fontCount = ($names | Where-Object { $_ -match '^word/fonts/.*\.odttf$' }).Count
  if ($fontCount -eq 0) { $problems.Add('no embedded fonts (word/fonts/*.odttf)') }
  if (-not ($names -contains 'word/fontTable.xml')) { $problems.Add('word/fontTable.xml missing') }

  $entry = $zip.GetEntry('word/styles.xml')
  if ($entry) {
    $sr = New-Object System.IO.StreamReader($entry.Open(), [System.Text.Encoding]::UTF8)
    $styles = $sr.ReadToEnd(); $sr.Close()
    if ($styles -notmatch 'w:bidi="th-TH"') { $problems.Add('styles.xml missing w:bidi="th-TH"') }
  } else { $problems.Add('word/styles.xml missing') }

  $entry = $zip.GetEntry('word/fontTable.xml')
  if ($entry) {
    $sr = New-Object System.IO.StreamReader($entry.Open(), [System.Text.Encoding]::UTF8)
    $ft = $sr.ReadToEnd(); $sr.Close()
    if ($ft -notmatch 'Anuphan') { $problems.Add('fontTable.xml does not reference Anuphan') }
    if ($ft -notmatch 'embedRegular') { $problems.Add('Anuphan Regular is not embedded') }
  }

  $entry = $zip.GetEntry('word/document.xml')
  if ($entry) {
    $sr = New-Object System.IO.StreamReader($entry.Open(), [System.Text.Encoding]::UTF8)
    $docXml = $sr.ReadToEnd(); $sr.Close()
    $thaiRuns = ([regex]::Matches($docXml, '<w:r(?:\s[^>]*)?>[\s\S]*?</w:r>') | Where-Object { $_.Value -match '[\u0E00-\u0E7F]' }).Count
    $noProof = ([regex]::Matches($docXml, '<w:noProof/>')).Count
    if ($thaiRuns -gt 0 -and $noProof -eq 0) { $problems.Add('Thai runs exist but no w:noProof was applied') }
  }
}
finally { $zip.Dispose() }

# ---- Word checks ----
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $null
try {
  $doc = $word.Documents.Open($docx, $false, $true)
  $pages = $doc.ComputeStatistics(2)
  if ($pages -ne $ExpectPages) { $problems.Add("page count $pages (expected $ExpectPages)") }

  $text = $doc.Content.Text
  if ($Expect) {
    foreach ($token in $Expect.Split(';')) {
      $t = $token.Trim()
      if ($t -and -not $text.Contains($t)) { $problems.Add("text not found in DOCX: $t") }
    }
  }
  if ($text -match '[\uFFFD]') { $problems.Add('replacement glyphs found (tofu)') }

  $fonts = $doc.Content.Font.Name
  Write-Output "WORD pages=$pages | font=$fonts | chars=$($text.Length)"

  if ($PreviewPdf -and $PreviewPdf.Length -gt 0) {
    $preview = [System.IO.Path]::GetFullPath($PreviewPdf)
    if (Test-Path $preview) { Remove-Item $preview -Force }
    $doc.ExportAsFixedFormat($preview, 17)
    Write-Output "PREVIEW $preview"
  }
  $doc.Close(0)
  $doc = $null
}
finally {
  if ($doc -ne $null) { try { $doc.Close(0) } catch {} }
  try { $word.Quit() } catch {}
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
  [GC]::Collect()
}

if ($problems.Count -gt 0) {
  foreach ($p in $problems) { Write-Output "FAIL: $p" }
  exit 1
}
Write-Output "DOCX PASS: $docx"
