param(
  [Parameter(Mandatory=$true)][string]$DocxPath,
  [Parameter(Mandatory=$true)][ValidateSet('formal','modern')][string]$Variant
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$docx = [System.IO.Path]::GetFullPath($DocxPath)
if (-not (Test-Path $docx)) { throw "DOCX not found: $docx" }

$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('docx_pp_' + [guid]::NewGuid().ToString('N'))
$zipTmp = "$tmp.zip"
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

try {
  [System.IO.Compression.ZipFile]::ExtractToDirectory($docx, $tmp)

  $utf8 = New-Object System.Text.UTF8Encoding($false)

  function Read-Xml([string]$path) {
    return [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
  }
  function Write-Xml([string]$path, [string]$text) {
    [System.IO.File]::WriteAllText($path, $text, $utf8)
  }
  function Add-CsFont([string]$xml) {
    return [regex]::Replace($xml, '<w:rFonts\b[^>]*/>', [System.Text.RegularExpressions.MatchEvaluator]{
      param($m)
      $tag = $m.Value
      if ($tag -notmatch 'w:cs=') { $tag = $tag -replace '/>$', ' w:cs="Anuphan"/>' }
      if ($tag -notmatch 'w:ascii=') { $tag = $tag -replace '/>$', ' w:ascii="Anuphan"/>' }
      if ($tag -notmatch 'w:hAnsi=') { $tag = $tag -replace '/>$', ' w:hAnsi="Anuphan"/>' }
      return $tag
    })
  }

  # ---------- styles.xml ----------
  $stylesPath = Join-Path $tmp 'word\styles.xml'
  if (Test-Path $stylesPath) {
    $styles = Read-Xml $stylesPath
    $styles = Add-CsFont $styles

    if ($styles -match '<w:docDefaults>') {
      $start = $styles.IndexOf('<w:docDefaults>')
      $end = $styles.IndexOf('</w:docDefaults>')
      $segment = $styles.Substring($start, $end - $start)
      if ($segment -match '<w:lang\b[^>]*/>') {
        $segment = [regex]::Replace($segment, '<w:lang\b[^>]*/>', '<w:lang w:val="en-US" w:eastAsia="th-TH" w:bidi="th-TH"/>')
      } else {
        $segment = $segment -replace '<w:rPr>', '<w:rPr><w:lang w:val="en-US" w:eastAsia="th-TH" w:bidi="th-TH"/>'
      }
      $styles = $styles.Substring(0, $start) + $segment + $styles.Substring($end)
    } else {
      $styles = $styles -replace '<w:styles\b([^>]*)>', '<w:styles$1><w:docDefaults><w:rPrDefault><w:rPr><w:lang w:val="en-US" w:eastAsia="th-TH" w:bidi="th-TH"/></w:rPr></w:rPrDefault></w:docDefaults>'
    }
    [xml]$check = $styles
    Write-Xml $stylesPath $styles
  }

  # ---------- document.xml ----------
  $docPath = Join-Path $tmp 'word\document.xml'
  $xml = Read-Xml $docPath
  $xml = Add-CsFont $xml

  $thaiPattern = '[\u0E00-\u0E7F]'
  $runPattern = '<w:r(?:\s[^>]*)?>[\s\S]*?</w:r>'
  $xml = [regex]::Replace($xml, $runPattern, [System.Text.RegularExpressions.MatchEvaluator]{
    param($m)
    $run = $m.Value
    if ($run -notmatch '[\u0E00-\u0E7F]') { return $run }
    if ($run -match '<w:noProof/>') { return $run }
    $rPrMatch = [regex]::Match($run, '<w:rPr\b[^>]*>')
    if ($rPrMatch.Success) {
      $run = $run.Insert($rPrMatch.Index + $rPrMatch.Length, '<w:noProof/>')
    } else {
      $run = [regex]::Replace($run, '^(<w:r[^>]*>)', '$1<w:rPr><w:noProof/></w:rPr>')
    }
    if ($run -notmatch 'w:bidi="th-TH"') {
      if ($run -match '</w:rPr>') {
        $run = $run.Replace('</w:rPr>', '<w:lang w:val="en-US" w:eastAsia="th-TH" w:bidi="th-TH"/></w:rPr>')
      }
    }
    return $run
  })

  if ($Variant -eq 'formal') {
    $pgBorders = '<w:pgBorders w:offsetFrom="page"><w:top w:val="single" w:sz="12" w:space="10" w:color="1F3864"/><w:left w:val="single" w:sz="12" w:space="10" w:color="1F3864"/><w:bottom w:val="single" w:sz="12" w:space="10" w:color="1F3864"/><w:right w:val="single" w:sz="12" w:space="10" w:color="1F3864"/></w:pgBorders>'
    if ($xml -notmatch '<w:pgBorders') {
      if ($xml -match '<w:pgMar\b[^>]*/>') {
        $xml = [regex]::Replace($xml, '(<w:pgMar\b[^>]*/>)', ('$1' + $pgBorders))
      } else {
        $xml = $xml -replace '</w:sectPr>', ($pgBorders + '</w:sectPr>')
      }
    }
  }

  [xml]$check2 = $xml
  Write-Xml $docPath $xml

  # ---------- embedded font sanity check ----------
  $fontDir = Join-Path $tmp 'word\fonts'
  $fontFiles = @()
  if (Test-Path $fontDir) { $fontFiles = Get-ChildItem $fontDir -Filter '*.odttf' }
  if ($fontFiles.Count -eq 0) {
    throw 'No embedded fonts found (word/fonts/*.odttf). Install Anuphan for the current user, then rebuild. Run scripts/ensure_fonts.ps1.'
  }
  if (-not (Test-Path (Join-Path $tmp 'word\fontTable.xml'))) {
    throw 'word/fontTable.xml is missing; font embedding failed.'
  }

  # ---------- repack (forward-slash entry names for standard DOCX) ----------
  if (Test-Path $zipTmp) { Remove-Item $zipTmp -Force }
  $zipStream = [System.IO.File]::Open($zipTmp, [System.IO.FileMode]::Create)
  $archive = New-Object System.IO.Compression.ZipArchive($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)
  try {
    $files = Get-ChildItem -Path $tmp -Recurse -File
    foreach ($file in $files) {
      $rel = $file.FullName.Substring($tmp.Length + 1).Replace('\', '/')
      $entry = $archive.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
      $entryStream = $entry.Open()
      $input = [System.IO.File]::OpenRead($file.FullName)
      try { $input.CopyTo($entryStream) } finally { $input.Dispose(); $entryStream.Dispose() }
    }
  } finally {
    $archive.Dispose()
    $zipStream.Dispose()
  }
  Move-Item -Path $zipTmp -Destination $docx -Force

  Write-Output ("POSTPROCESS ok: embedded fonts=" + $fontFiles.Count + " | bidi=th-TH | noProof on Thai runs | variant=" + $Variant)
}
finally {
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
  if (Test-Path $zipTmp) { Remove-Item $zipTmp -Force -ErrorAction SilentlyContinue }
}
