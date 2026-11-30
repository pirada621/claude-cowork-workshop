param(
  [string]$DataJson = (Join-Path $PSScriptRoot 'march_report_data.json'),
  [string]$OutDocx  = (Join-Path (Split-Path $PSScriptRoot -Parent) 'march_sales_report.docx'),
  [string]$PreviewPdf = ''
)

$ErrorActionPreference = 'Stop'
$font = 'TH Sarabun New'

function RGB([int]$r, [int]$g, [int]$b) { return $r + ($g * 256) + ($b * 65536) }

$navy  = RGB 31 56 100
$ink   = RGB 27 31 39
$muted = RGB 107 114 128
$line  = RGB 213 217 224
$accent = RGB 176 190 212
$soft  = RGB 246 248 251
$kpiBg = RGB 242 245 250
$pos   = RGB 31 122 77
$warn  = RGB 180 83 9
$white = RGB 255 255 255

$json = [System.IO.File]::ReadAllText((Resolve-Path $DataJson), [System.Text.Encoding]::UTF8)
$d = $json | ConvertFrom-Json

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try { $word.Options.SaveSubsetFonts = $false } catch {}

$doc = $word.Documents.Add()
$doc.PageSetup.PageWidth  = $word.CentimetersToPoints(21.0)
$doc.PageSetup.PageHeight = $word.CentimetersToPoints(29.7)
$doc.PageSetup.TopMargin    = $word.CentimetersToPoints(1.7)
$doc.PageSetup.BottomMargin = $word.CentimetersToPoints(1.7)
$doc.PageSetup.LeftMargin   = $word.CentimetersToPoints(2.0)
$doc.PageSetup.RightMargin  = $word.CentimetersToPoints(2.0)
$doc.PageSetup.HeaderDistance = $word.CentimetersToPoints(0.9)
$doc.PageSetup.FooterDistance = $word.CentimetersToPoints(0.9)

$normal = $doc.Styles.Item(-1)
$normal.Font.Name = $font
try { $normal.Font.NameFarEast = $font } catch {}
try { $normal.Font.NameAscii = $font } catch {}
$normal.Font.Size = 16
$normal.Font.SizeBi = 16
$normal.ParagraphFormat.SpaceAfter = 6
$normal.ParagraphFormat.LineSpacingRule = 0

$script:sel = $word.Selection

function Reset-Cursor { $script:sel.EndKey(6) | Out-Null }

function Apply-Font([double]$size, [bool]$bold, $color) {
  $s = $script:sel
  $s.Font.Name = $font
  try { $s.Font.NameFarEast = $font } catch {}
  try { $s.Font.NameAscii = $font } catch {}
  $s.Font.Size = $size
  $s.Font.SizeBi = $size
  if ($bold) { $s.Font.Bold = 1; $s.Font.BoldBi = 1 } else { $s.Font.Bold = 0; $s.Font.BoldBi = 0 }
  if ($null -ne $color) { $s.Font.Color = $color }
}

function Add-Para([string]$text, [double]$size, [bool]$bold, $color, [int]$align, [double]$before, [double]$after) {
  Reset-Cursor
  Apply-Font $size $bold $color
  $s = $script:sel
  $s.ParagraphFormat.Alignment = $align
  $s.ParagraphFormat.LeftIndent = 0
  $s.ParagraphFormat.RightIndent = 0
  $s.ParagraphFormat.FirstLineIndent = 0
  $s.ParagraphFormat.SpaceBefore = $before
  $s.ParagraphFormat.SpaceAfter = $after
  $s.ParagraphFormat.LineSpacingRule = 0
  if ($text.Length -gt 0) { $s.TypeText($text) }
  $p = $s.Paragraphs.Item(1)
  $s.TypeParagraph()
  return $p
}

function Add-Heading([string]$text) {
  Reset-Cursor
  Apply-Font 21 $true $navy
  $s = $script:sel
  $s.ParagraphFormat.Alignment = 0
  $s.ParagraphFormat.LeftIndent = 0
  $s.ParagraphFormat.RightIndent = 0
  $s.ParagraphFormat.FirstLineIndent = 0
  $s.ParagraphFormat.SpaceBefore = 14
  $s.ParagraphFormat.SpaceAfter = 10
  $s.ParagraphFormat.LineSpacingRule = 0
  $s.TypeText($text)
  $hp = $s.Paragraphs.Item(1)
  $hp.Borders.Item(-3).LineStyle = 1
  $hp.Borders.Item(-3).LineWidth = 8
  $hp.Borders.Item(-3).Color = $accent
  $s.TypeParagraph()
  $np = $s.Paragraphs.Item(1)
  for ($b = -1; $b -ge -4; $b--) { $np.Borders.Item($b).LineStyle = 0 }
  $np.Range.Font.Size = 1
  $np.Range.Font.SizeBi = 1
  $np.SpaceBefore = 0
  $np.SpaceAfter = 0
  $np.LineSpacingRule = 0
  return $hp
}

function Add-Bullet([string]$text) {
  Reset-Cursor
  Apply-Font 15.5 $false $ink
  $s = $script:sel
  $s.ParagraphFormat.Alignment = 0
  $s.ParagraphFormat.LeftIndent = 18
  $s.ParagraphFormat.FirstLineIndent = -12
  $s.ParagraphFormat.SpaceBefore = 0
  $s.ParagraphFormat.SpaceAfter = 3
  $s.ParagraphFormat.LineSpacingRule = 0
  $s.TypeText(([char]0x2022) + '  ' + $text)
  $p = $s.Paragraphs.Item(1)
  $s.TypeParagraph()
  return $p
}

function Add-Table([int]$rows, [int]$cols, [double[]]$widthsCm) {
  Reset-Cursor
  $t = $doc.Tables.Add($script:sel.Range, $rows, $cols)
  $t.AllowAutoFit = $false
  $t.Borders.InsideLineStyle = 1
  $t.Borders.OutsideLineStyle = 1
  $t.Borders.InsideColor = $line
  $t.Borders.OutsideColor = $line
  if ($rows -gt 1 -or $cols -gt 1) { $t.Borders.InsideLineWidth = 4 }
  $t.Borders.OutsideLineWidth = 4
  $t.TopPadding = 2
  $t.BottomPadding = 2
  $t.LeftPadding = 6
  $t.RightPadding = 6
  $total = 0.0
  for ($i = 0; $i -lt $cols; $i++) { $total += [double]$widthsCm[$i] }
  $t.PreferredWidthType = 3
  $t.PreferredWidth = $word.CentimetersToPoints($total)
  for ($i = 0; $i -lt $cols; $i++) {
    $w = $word.CentimetersToPoints([double]$widthsCm[$i])
    $t.Columns.Item($i + 1).Width = $w
  }
  return $t
}

function Set-Cell($t, [int]$r, [int]$c, [string]$text, [double]$size, [bool]$bold, $color, [int]$align, $fill) {
  $cell = $t.Cell($r, $c)
  $cell.Range.Text = $text
  while ($cell.Range.Paragraphs.Count -gt 1) {
    $cell.Range.Paragraphs.Item($cell.Range.Paragraphs.Count).Range.Delete() | Out-Null
  }
  $cell.Range.Font.Name = $font
  try { $cell.Range.Font.NameFarEast = $font } catch {}
  try { $cell.Range.Font.NameAscii = $font } catch {}
  $cell.Range.Font.Size = $size
  $cell.Range.Font.SizeBi = $size
  if ($bold) { $cell.Range.Font.Bold = 1; $cell.Range.Font.BoldBi = 1 } else { $cell.Range.Font.Bold = 0; $cell.Range.Font.BoldBi = 0 }
  if ($null -ne $color) { $cell.Range.Font.Color = $color }
  $cell.Range.ParagraphFormat.Alignment = $align
  $cell.Range.ParagraphFormat.SpaceBefore = 0
  $cell.Range.ParagraphFormat.SpaceAfter = 0
  $cell.Range.ParagraphFormat.LineSpacingRule = 0
  $cell.VerticalAlignment = 1
  if ($null -ne $fill) { $cell.Shading.BackgroundPatternColor = $fill }
}

function Set-Widths($t, [double[]]$widthsCm) {
  $t.AllowAutoFit = $false
  for ($i = 0; $i -lt $widthsCm.Count; $i++) {
    $w = $word.CentimetersToPoints([double]$widthsCm[$i])
    $t.Columns.Item($i + 1).Width = $w
  }
  for ($r = 1; $r -le $t.Rows.Count; $r++) {
    for ($c = 1; $c -le $t.Columns.Count; $c++) {
      try { $t.Cell($r, $c).Width = $word.CentimetersToPoints([double]$widthsCm[$c - 1]) } catch {}
    }
  }
}

function Finish-Table($t) {
  Reset-Cursor
  $script:sel.TypeParagraph()
  $p = $script:sel.Paragraphs.Item(1)
  $p.Range.Font.Size = 1
  $p.SpaceBefore = 0
  $p.SpaceAfter = 0
  $p.LineSpacingRule = 0
}

function Page-Break {
  Reset-Cursor
  $script:sel.InsertBreak(7)
}

function Add-Issue([string]$problem, [string]$action) {
  Reset-Cursor
  $s = $script:sel
  Apply-Font 15.5 $true $ink
  $s.ParagraphFormat.Alignment = 0
  $s.ParagraphFormat.LeftIndent = 20
  $s.ParagraphFormat.FirstLineIndent = -14
  $s.ParagraphFormat.SpaceBefore = 10
  $s.ParagraphFormat.SpaceAfter = 1
  $s.ParagraphFormat.LineSpacingRule = 0
  $s.TypeText(([char]0x2022) + '  ' + $problem)
  $s.TypeParagraph()

  Apply-Font 15 $false $muted
  $s.ParagraphFormat.LeftIndent = 20
  $s.ParagraphFormat.FirstLineIndent = 0
  $s.ParagraphFormat.SpaceBefore = 0
  $s.ParagraphFormat.SpaceAfter = 14
  $s.TypeText('แนวทาง: ')
  $s.Font.Bold = 1
  $s.Font.Color = $navy
  $s.TypeText($action)
  $s.TypeParagraph()
}

function Add-Plan([string]$task, [string]$owner) {
  Reset-Cursor
  $s = $script:sel
  Apply-Font 15.5 $false $ink
  $s.ParagraphFormat.Alignment = 0
  $s.ParagraphFormat.LeftIndent = 20
  $s.ParagraphFormat.FirstLineIndent = -16
  $s.ParagraphFormat.SpaceBefore = 0
  $s.ParagraphFormat.SpaceAfter = 10
  $s.ParagraphFormat.LineSpacingRule = 0
  $s.TypeText(([char]0x2610) + '  ' + $task)
  $s.Font.Size = 13.5
  $s.Font.SizeBi = 13.5
  $s.Font.Color = $muted
  $s.TypeText('   — ' + $owner)
  $s.TypeParagraph()
}

# ---------------- COVER ----------------
for ($i = 0; $i -lt 5; $i++) { Add-Para '' 14 $false $null 0 0 0 | Out-Null }

Add-Para 'รายงานประจำเดือน' 16 $false $muted 1 0 6 | Out-Null
Add-Para $d.meta.title 54 $true $navy 1 0 2 | Out-Null
Add-Para $d.meta.month 26 $false $ink 1 0 20 | Out-Null

$rule = Add-Para '' 1 $false $null 0 0 0
$rule.Borders.Item(-3).LineStyle = 1
$rule.Borders.Item(-3).LineWidth = 18
$rule.Borders.Item(-3).Color = $navy

$sp = Add-Para '' 14 $false $null 0 0 26
for ($b = -1; $b -ge -4; $b--) { $sp.Borders.Item($b).LineStyle = 0 }

$mt = Add-Table 3 2 @(4.0, 9.0)
$mt.Borders.InsideLineStyle = 0
$mt.Borders.OutsideLineStyle = 0
$metaRows = @(
  @('รอบรายงาน', $d.meta.period),
  @('วันที่จัดทำ', $d.meta.preparedDate),
  @('จัดทำโดย', $d.meta.preparedBy)
)
for ($r = 0; $r -lt 3; $r++) {
  Set-Cell $mt ($r + 1) 1 $metaRows[$r][0] 13 $false $muted 0 $null
  Set-Cell $mt ($r + 1) 2 $metaRows[$r][1] 15.5 $false $ink 0 $null
  $mt.Rows.Item($r + 1).Height = 26
  $mt.Rows.Item($r + 1).HeightRule = 1
}
try { $mt.Rows.Alignment = 1 } catch {}
Finish-Table $mt
Page-Break

# ---------------- PAGE 2 ----------------
Add-Heading '01  บทสรุปสำหรับผู้บริหาร' | Out-Null

$kt = Add-Table 2 4 @(4.25, 4.25, 4.25, 4.25)
$kt.Borders.InsideLineStyle = 0
$kt.Borders.OutsideLineStyle = 0
for ($c = 0; $c -lt 4; $c++) {
  $k = $d.kpis[$c]
  $kc = $ink
  if ($k.color -eq 'pos') { $kc = $pos }
  Set-Cell $kt 1 ($c + 1) $k.value 25 $true $kc 1 $kpiBg
  Set-Cell $kt 2 ($c + 1) $k.label 12 $false $muted 1 $kpiBg
}
$kt.Rows.Item(1).Height = 36
$kt.Rows.Item(1).HeightRule = 1
$kt.Rows.Item(2).Height = 20
$kt.Rows.Item(2).HeightRule = 1
Set-Widths $kt @(4.25, 4.25, 4.25, 4.25)
Finish-Table $kt

foreach ($h in $d.highlights) { Add-Bullet $h | Out-Null }

Add-Heading '02  ผลการดำเนินงาน' | Out-Null

$pt = Add-Table 7 4 @(6.4, 4.2, 4.2, 2.2)
$headers = @('ตัวชี้วัด', 'เป้าหมาย', 'ผลจริง', 'สถานะ')
for ($c = 0; $c -lt 4; $c++) {
  Set-Cell $pt 1 ($c + 1) $headers[$c] 13.5 $true $white 1 $navy
}
$pt.Rows.Item(1).Height = 26
$pt.Rows.Item(1).HeightRule = 1
for ($r = 0; $r -lt 6; $r++) {
  $row = $d.performance[$r]
  $fill = $null
  if ($r % 2 -eq 1) { $fill = $soft }
  Set-Cell $pt ($r + 2) 1 $row.metric 14.5 $false $ink 0 $fill
  Set-Cell $pt ($r + 2) 2 $row.target 14.5 $false $ink 2 $fill
  Set-Cell $pt ($r + 2) 3 $row.actual 14.5 $false $ink 2 $fill
  $tone = $muted
  if ($row.tone -eq 'pos') { $tone = $pos }
  if ($row.tone -eq 'warn') { $tone = $warn }
  Set-Cell $pt ($r + 2) 4 $row.status 14 $true $tone 1 $fill
  $pt.Rows.Item($r + 2).Height = 26
  $pt.Rows.Item($r + 2).HeightRule = 1
}
Set-Widths $pt @(6.4, 4.2, 4.2, 2.2)
Finish-Table $pt

Add-Heading '03  สินค้าขายดี Top 4' | Out-Null

$prod = Add-Table 6 4 @(1.4, 6.6, 3.8, 5.2)
$ph = @('#', 'สินค้า', 'จำนวน', 'ยอดขาย (บาท)')
for ($c = 0; $c -lt 4; $c++) {
  $al = 0
  if ($c -eq 0) { $al = 1 }
  if ($c -ge 2) { $al = 2 }
  Set-Cell $prod 1 ($c + 1) $ph[$c] 13.5 $true $white $al $navy
}
$prod.Rows.Item(1).Height = 26
$prod.Rows.Item(1).HeightRule = 1
for ($r = 0; $r -lt 4; $r++) {
  $row = $d.products[$r]
  $fill = $null
  if ($r % 2 -eq 1) { $fill = $soft }
  Set-Cell $prod ($r + 2) 1 $row.rank 14.5 $false $ink 1 $fill
  Set-Cell $prod ($r + 2) 2 $row.name 14.5 $false $ink 0 $fill
  Set-Cell $prod ($r + 2) 3 $row.units 14.5 $false $ink 2 $fill
  Set-Cell $prod ($r + 2) 4 $row.revenue 14.5 $false $ink 2 $fill
  $prod.Rows.Item($r + 2).Height = 25
  $prod.Rows.Item($r + 2).HeightRule = 1
}
$last = 6
Set-Cell $prod $last 1 '' 14.5 $true $navy 1 $kpiBg
Set-Cell $prod $last 2 'รวมทั้งสิ้น' 14.5 $true $navy 0 $kpiBg
Set-Cell $prod $last 3 $d.productTotal.units 14.5 $true $navy 2 $kpiBg
Set-Cell $prod $last 4 $d.productTotal.revenue 14.5 $true $navy 2 $kpiBg
$prod.Rows.Item($last).Height = 26
$prod.Rows.Item($last).HeightRule = 1
Set-Widths $prod @(1.4, 6.6, 3.8, 5.2)
Finish-Table $prod
Page-Break

# ---------------- PAGE 3 ----------------
Add-Heading '04  ผลงานทีมขาย' | Out-Null

$team = Add-Table 5 4 @(1.4, 6.6, 5.0, 4.0)
$th = @('#', 'พนักงานขาย', 'ยอดขาย (บาท)', 'สัดส่วน')
for ($c = 0; $c -lt 4; $c++) {
  $al = 0
  if ($c -eq 0) { $al = 1 }
  if ($c -ge 2) { $al = 2 }
  Set-Cell $team 1 ($c + 1) $th[$c] 13.5 $true $white $al $navy
}
$team.Rows.Item(1).Height = 30
$team.Rows.Item(1).HeightRule = 1
for ($r = 0; $r -lt 3; $r++) {
  $row = $d.team[$r]
  $fill = $null
  if ($r % 2 -eq 1) { $fill = $soft }
  Set-Cell $team ($r + 2) 1 $row.rank 15 $false $ink 1 $fill
  Set-Cell $team ($r + 2) 2 $row.name 15 $false $ink 0 $fill
  Set-Cell $team ($r + 2) 3 $row.revenue 15 $false $ink 2 $fill
  Set-Cell $team ($r + 2) 4 $row.share 15 $false $ink 2 $fill
  $team.Rows.Item($r + 2).Height = 34
  $team.Rows.Item($r + 2).HeightRule = 1
}
$last = 5
Set-Cell $team $last 1 '' 15 $true $navy 1 $kpiBg
Set-Cell $team $last 2 'รวมทั้งทีม' 15 $true $navy 0 $kpiBg
Set-Cell $team $last 3 $d.teamTotal.revenue 15 $true $navy 2 $kpiBg
Set-Cell $team $last 4 $d.teamTotal.share 15 $true $navy 2 $kpiBg
$team.Rows.Item($last).Height = 36
$team.Rows.Item($last).HeightRule = 1
Set-Widths $team @(1.4, 6.6, 5.0, 4.0)
Finish-Table $team

Add-Heading '05  ปัญหาและแนวทางแก้ไข' | Out-Null

foreach ($it in $d.issues) { Add-Issue $it.problem $it.action }

Add-Heading '06  แผนงานเดือนเมษายน 2569' | Out-Null

foreach ($pl in $d.plan) { Add-Plan $pl.task $pl.owner }

# ---------------- FOOTER ----------------
$footer = $doc.Sections.Item(1).Footers.Item(1).Range
$footer.Text = $d.meta.footer
$footer.Font.Name = $font
try { $footer.Font.NameFarEast = $font } catch {}
$footer.Font.Size = 10
$footer.Font.SizeBi = 10
$footer.Font.Color = $muted
$footer.ParagraphFormat.Alignment = 1

# ---------------- SAVE ----------------
try { $doc.EmbedTrueTypeFonts = $true } catch { Write-Warning "EmbedTrueTypeFonts: $($_.Exception.Message)" }
$out = [System.IO.Path]::GetFullPath($OutDocx)
if (Test-Path $out) { Remove-Item $out -Force }
$doc.SaveAs2($out, 12)
$doc.Close(0)
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
[GC]::Collect()
[GC]::WaitForPendingFinalizers()

Write-Output "SAVED $out"

# ---------------- VERIFY ----------------
$word2 = New-Object -ComObject Word.Application
$word2.Visible = $false
$word2.DisplayAlerts = 0
$d2 = $word2.Documents.Open($out, $false, $true)
$pages = $d2.ComputeStatistics(2)
$chars = $d2.ComputeStatistics(3)
Write-Output "WORD pages=$pages chars=$chars"
if ($PreviewPdf -and $PreviewPdf.Length -gt 0) {
  $pdf = [System.IO.Path]::GetFullPath($PreviewPdf)
  $d2.ExportAsFixedFormat($pdf, 17)
  Write-Output "PREVIEW $pdf"
}
$d2.Close(0)
$word2.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($d2) | Out-Null
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word2) | Out-Null
[GC]::Collect()
[GC]::WaitForPendingFinalizers()
