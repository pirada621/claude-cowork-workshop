$ErrorActionPreference = "Stop"
$src = Join-Path (Get-Location) "build\fonted.pptx"
$out = Join-Path (Get-Location) "output\Q1-2569_Business_Review_and_Q2_Strategy.pptx"
$pdf = Join-Path (Get-Location) "output\Q1-2569_Business_Review_and_Q2_Strategy.pdf"

$ppt = New-Object -ComObject PowerPoint.Application
$ppt.DisplayAlerts = 1
$pres = $null
try {
  $pres = $ppt.Presentations.Open($src, $true, $false, $false)
  # 24 = ppSaveAsOpenXMLPresentation, -1 = embed TrueType fonts, 0 = do not subset
  $pres.SaveCopyAs2($out, 24, -1, 0)
  $pres.SaveAs($pdf, 32, 0)
  "SLIDES=$($pres.Slides.Count)"
} finally {
  if ($pres) { $pres.Close() }
  $ppt.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null
}
"PPTX=$out"
"PDF=$pdf"
