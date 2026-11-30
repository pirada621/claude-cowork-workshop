param(
  [Parameter(Mandatory=$true)][string]$ViewJson,
  [Parameter(Mandatory=$true)][ValidateSet('formal','modern')][string]$Variant,
  [Parameter(Mandatory=$true)][string]$Out,
  [string]$ChartPng = ''
)

$ErrorActionPreference = 'Stop'

trap {
  Write-Output ("TRAP line " + $_.InvocationInfo.ScriptLineNumber + ": " + $_.InvocationInfo.Line.Trim())
  Write-Output ("TRAP message: " + $_.Exception.Message)
  exit 1
}

function RGB([int]$r,[int]$g,[int]$b) { return $r + ($g * 256) + ($b * 65536) }

$navy      = RGB 31 56 100
$navySoft  = RGB 58 82 134
$ink       = RGB 27 31 39
$muted     = RGB 107 114 128
$faint     = RGB 154 161 172
$line      = RGB 231 233 238
$line2     = RGB 213 217 224
$kpiBg     = RGB 244 246 250
$tableAlt  = RGB 247 249 252
$white     = RGB 255 255 255
$warn      = RGB 180 83 9
$pos       = RGB 31 122 77
$red       = RGB 180 35 24
$headFill  = RGB 246 248 251

$view = Get-Content -Path $ViewJson -Raw -Encoding UTF8 | ConvertFrom-Json
$meta = $view.meta
if ($ChartPng -and $ChartPng.Length -gt 0) { $ChartPng = [System.IO.Path]::GetFullPath($ChartPng) }
$Out = [System.IO.Path]::GetFullPath($Out)

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $null
$sel = $null

try {
  $doc = $word.Documents.Add()
  $doc.PageSetup.PaperSize = 7
  $doc.PageSetup.TopMargin = 45
  $doc.PageSetup.BottomMargin = 40
  $doc.PageSetup.LeftMargin = 48
  $doc.PageSetup.RightMargin = 48
  $doc.PageSetup.HeaderDistance = 20
  $doc.PageSetup.FooterDistance = 22

  $contentWidth = $doc.PageSetup.PageWidth - $doc.PageSetup.LeftMargin - $doc.PageSetup.RightMargin

  # Base font for every run in the document.
  $normal = $doc.Styles.Item('Normal')
  $normal.Font.Name = 'Anuphan'
  $normal.Font.Size = 10
  $normal.ParagraphFormat.SpaceBefore = 0
  $normal.ParagraphFormat.SpaceAfter = 4
  $normal.ParagraphFormat.LineSpacingRule = 5
  $normal.ParagraphFormat.LineSpacing = 14
  $doc.Content.Font.Name = 'Anuphan'

  $sel = $word.Selection

  function Set-Font([double]$size, [bool]$bold = $false, [int]$color = $ink, [bool]$italic = $false) {
    $sel.Font.Name = 'Anuphan'
    $sel.Font.Size = $size
    $sel.Font.Bold = $(if ($bold) { 1 } else { 0 })
    $sel.Font.Italic = $(if ($italic) { 1 } else { 0 })
    $sel.Font.Color = $color
    $sel.Font.Spacing = 0
  }

  function Set-Para([int]$align = 0, [double]$before = 0, [double]$after = 0, [double]$line = 14) {
    $sel.ParagraphFormat.Alignment = $align
    $sel.ParagraphFormat.SpaceBefore = $before
    $sel.ParagraphFormat.SpaceAfter = $after
    $sel.ParagraphFormat.LineSpacingRule = 5
    $sel.ParagraphFormat.LineSpacing = $line
    $sel.ParagraphFormat.LeftIndent = 0
    $sel.ParagraphFormat.RightIndent = 0
    $sel.ParagraphFormat.FirstLineIndent = 0
    # Reset decorations that Word otherwise carries into following paragraphs.
    $sel.ParagraphFormat.Shading.BackgroundPatternColor = -16777216
    foreach ($b in @(-1, -2, -3, -4)) { $sel.ParagraphFormat.Borders.Item($b).LineStyle = 0 }
  }

  function Add-Para([string]$text, [double]$size = 10, [bool]$bold = $false, [int]$color = $ink, [int]$align = 0, [double]$before = 0, [double]$after = 4) {
    Set-Para $align $before $after
    Set-Font $size $bold $color
    if ($text.Length -gt 0) { $sel.TypeText($text) }
    $sel.TypeParagraph()
  }

  function AfterTable { $sel.EndKey(6) | Out-Null }

  function Add-SectionHead([string]$no, [string]$title, [string]$en, [double]$before = 14) {
    Set-Para 0 $before 0 14
    $ht = $doc.Tables.Add($sel.Range, 1, 2)
    $ht.Borders.InsideLineStyle = 0
    $ht.Borders.OutsideLineStyle = 0
    $ht.Columns.Item(1).Width = $contentWidth * 0.76
    $ht.Columns.Item(2).Width = $contentWidth * 0.24
    $ht.Rows.Item(1).Height = 24

    $lc = $ht.Cell(1, 1)
    $lc.Range.Text = "$no   $title"
    $lc.VerticalAlignment = 1
    $lc.TopPadding = 4; $lc.BottomPadding = 4
    $lc.LeftPadding = 8; $lc.RightPadding = 4
    $lc.Range.ParagraphFormat.Alignment = 0

    $rc = $ht.Cell(1, 2)
    $rc.Range.Text = $en
    $rc.VerticalAlignment = 1
    $rc.TopPadding = 4; $rc.BottomPadding = 4
    $rc.LeftPadding = 4; $rc.RightPadding = 8
    $rc.Range.ParagraphFormat.Alignment = 2

    if ($Variant -eq 'formal') {
      $lc.Shading.BackgroundPatternColor = $navy
      $rc.Shading.BackgroundPatternColor = $navy
      $lc.Range.Font.Name = 'Anuphan'; $lc.Range.Font.Size = 12; $lc.Range.Font.Bold = 1; $lc.Range.Font.Color = $white
      $rc.Range.Font.Name = 'Anuphan'; $rc.Range.Font.Size = 7.5; $rc.Range.Font.Bold = 0; $rc.Range.Font.Color = (RGB 188 199 222)
    } else {
      $lc.Shading.BackgroundPatternColor = $headFill
      $rc.Shading.BackgroundPatternColor = $headFill
      $lc.Borders.Item(-2).LineStyle = 1
      $lc.Borders.Item(-2).LineWidth = 18
      $lc.Borders.Item(-2).Color = $navy
      $lc.Range.Font.Name = 'Anuphan'; $lc.Range.Font.Size = 12; $lc.Range.Font.Bold = 1; $lc.Range.Font.Color = $ink
      $rc.Range.Font.Name = 'Anuphan'; $rc.Range.Font.Size = 7.5; $rc.Range.Font.Bold = 0; $rc.Range.Font.Color = $faint
    }
    AfterTable
    # Keep a very small paragraph between the heading table and the next table,
    # otherwise Word merges the two tables and the next Add() loses its columns.
    Set-Para 0 0 0 1
    $sel.Font.Size = 1
    $sel.TypeParagraph() | Out-Null
  }

  function Add-HtmlRuns([string]$html, [double]$size = 9.5) {
    $s = $html
    $s = $s -replace '&amp;', '&' -replace '&lt;', '<' -replace '&gt;', '>' -replace '&quot;', '"' -replace '&#39;', "'"
    $parts = [regex]::Split($s, '(<b>|</b>|<span class="pos">|<span class="neg">|</span>)')
    $bold = $false
    $color = $ink
    foreach ($p in $parts) {
      if ($p -eq '<b>') { $bold = $true; continue }
      if ($p -eq '</b>') { $bold = $false; continue }
      if ($p -eq '<span class="pos">') { $color = $pos; continue }
      if ($p -eq '<span class="neg">') { $color = $red; continue }
      if ($p -eq '</span>') { $color = $ink; continue }
      if ($p.Length -gt 0) {
        Set-Font $size $bold $color
        $sel.TypeText($p)
      }
    }
  }

  function Set-TableBorders($tbl) {
    if ($Variant -eq 'formal') {
      $tbl.Borders.InsideLineStyle = 1
      $tbl.Borders.OutsideLineStyle = 1
      $tbl.Borders.InsideColor = $line2
      $tbl.Borders.OutsideColor = $line2
      $tbl.Borders.InsideLineWidth = 4
      $tbl.Borders.OutsideLineWidth = 4
    } else {
      $tbl.Borders.InsideLineStyle = 0
      $tbl.Borders.OutsideLineStyle = 0
      $tbl.Borders.Item(-5).LineStyle = 1
      $tbl.Borders.Item(-5).Color = $line
      $tbl.Borders.Item(-5).LineWidth = 4
      $tbl.Borders.Item(-6).LineStyle = 0
    }
  }

  # ---------------------------------------------------------
  # COVER
  # ---------------------------------------------------------
  Set-Para 0 0 0 14
  $mast = $doc.Tables.Add($sel.Range, 1, 2)
  $mast.AutoFitBehavior(2)
  $mast.Borders.InsideLineStyle = 0
  $mast.Borders.OutsideLineStyle = 0
  $mast.Columns.Item(1).Width = $contentWidth * 0.68
  $mast.Columns.Item(2).Width = $contentWidth * 0.32
  $c = $mast.Cell(1,1)
  $c.Range.Text = ''
  $c.Range.ParagraphFormat.Alignment = 0
  $c.Range.Font.Name = 'Anuphan'
  $c.Range.Font.Size = 11.5
  $c.Range.Font.Bold = 1
  $c.Range.Text = $meta.company
  $c.Range.InsertParagraphAfter()
  $c.Range.Paragraphs.Item(2).Range.Font.Size = 8.5
  $c.Range.Paragraphs.Item(2).Range.Font.Bold = 0
  $c.Range.Paragraphs.Item(2).Range.Font.Color = $muted
  $c.Range.Paragraphs.Item(2).Range.Text = $meta.department
  $c2 = $mast.Cell(1,2)
  $c2.Range.Text = ''
  $c2.Range.ParagraphFormat.Alignment = 2
  $c2.Range.Font.Name = 'Anuphan'
  $c2.Range.Font.Size = 7.5
  $c2.Range.Font.Color = $faint
  $c2.Range.Text = "$($meta.docTagTop)`n$($meta.fiscalTag)"
  AfterTable
  $sel.TypeParagraph() | Out-Null

  # vertical breathing room
  Set-Para 0 150 0 14
  $sel.TypeParagraph() | Out-Null

  $alignCover = $(if ($Variant -eq 'formal') { 1 } else { 0 })
  Set-Para $alignCover 0 6
  Set-Font 8.5 $false $navy
  $sel.Font.Spacing = 1.2
  $sel.TypeText($meta.eyebrow)
  $sel.TypeParagraph()
  $sel.Font.Spacing = 0

  Set-Para $alignCover 0 0 28
  Set-Font 28 $true $ink
  $sel.TypeText($meta.titleLine1)
  $sel.TypeParagraph()
  Set-Para $alignCover 0 18 28
  Set-Font 28 $true $ink
  if ($meta.titleLine2 -and $meta.titleLine2.Length -gt 0) { $sel.TypeText($meta.titleLine2) }
  $sel.TypeParagraph()

  Set-Para $alignCover 0 2 10
  Set-Font 16 $false $navy
  $sel.TypeText("ประจำเดือน$($meta.monthLabel)")
  $sel.TypeParagraph()

  # short navy rule
  Set-Para $alignCover 0 2 16
  $rule = $doc.Tables.Add($sel.Range, 1, 1)
  $rule.Borders.InsideLineStyle = 0
  $rule.Borders.OutsideLineStyle = 0
  $rule.Borders.Item(-3).LineStyle = 1
  $rule.Borders.Item(-3).LineWidth = 18
  $rule.Borders.Item(-3).Color = $navy
  $rule.Columns.Item(1).Width = 64
  $rule.Rows.Item(1).Height = 2
  $rule.Rows.Item(1).HeightRule = 1
  $rule.Rows.Alignment = $(if ($Variant -eq 'formal') { 1 } else { 0 })
  AfterTable
  $sel.TypeParagraph() | Out-Null

  # cover meta 2x2
  Set-Para $alignCover 8 0 14
  $mt = $doc.Tables.Add($sel.Range, 2, 2)
  $mt.Borders.InsideLineStyle = 0
  $mt.Borders.OutsideLineStyle = 0
  $mt.Columns.Item(1).Width = $contentWidth * 0.42
  $mt.Columns.Item(2).Width = $contentWidth * 0.42
  for ($r = 1; $r -le 2; $r++) {
    for ($cc = 1; $cc -le 2; $cc++) {
      $cell = $mt.Cell($r, $cc)
      $cell.Range.ParagraphFormat.Alignment = $alignCover
      $cell.TopPadding = 4; $cell.BottomPadding = 4
    }
  }
  $pairs = @(
    @('รอบรายงาน', $meta.period),
    @('วันที่จัดทำ', $meta.preparedDate),
    @('จัดทำโดย', $meta.preparedBy),
    @('ผู้อนุมัติ', $meta.approvedBy)
  )
  $idx = 0
  for ($r = 1; $r -le 2; $r++) {
    for ($cc = 1; $cc -le 2; $cc++) {
      $cell = $mt.Cell($r, $cc)
      $cell.Range.Text = ''
      $cell.Range.Font.Name = 'Anuphan'
      $cell.Range.Font.Size = 7.5
      $cell.Range.Font.Color = $faint
      $cell.Range.Text = $pairs[$idx][0]
      $cell.Range.InsertParagraphAfter()
      $p = $cell.Range.Paragraphs.Item(2).Range
      $p.Font.Size = 10.5
      $p.Font.Color = $ink
      $p.Font.Bold = 0
      $p.Text = $pairs[$idx][1]
      $idx++
    }
  }
  $mt.Rows.Alignment = $(if ($Variant -eq 'formal') { 1 } else { 0 })
  AfterTable

  # ---------------------------------------------------------
  # PAGE 2
  # ---------------------------------------------------------
  $sel.InsertBreak(7)

  Set-Para 0 0 2 12
  $mh = $doc.Tables.Add($sel.Range, 1, 2)
  $mh.Borders.InsideLineStyle = 0
  $mh.Borders.OutsideLineStyle = 0
  $mh.Columns.Item(1).Width = $contentWidth * 0.7
  $mh.Columns.Item(2).Width = $contentWidth * 0.3
  $lc = $mh.Cell(1,1); $lc.Range.Text = ''
  $lc.Range.Font.Name = 'Anuphan'; $lc.Range.Font.Size = 9.5; $lc.Range.Font.Bold = 1; $lc.Range.Text = $meta.company
  $lc.Range.InsertParagraphAfter()
  $lc.Range.Paragraphs.Item(2).Range.Font.Size = 7.5
  $lc.Range.Paragraphs.Item(2).Range.Font.Bold = 0
  $lc.Range.Paragraphs.Item(2).Range.Font.Color = $muted
  $lc.Range.Paragraphs.Item(2).Range.Text = $meta.runningTitle
  $rc = $mh.Cell(1,2); $rc.Range.Text = ''
  $rc.Range.ParagraphFormat.Alignment = 2
  $rc.Range.Font.Name = 'Anuphan'; $rc.Range.Font.Size = 7
  $rc.Range.Font.Color = $faint
  $rc.Range.Text = "$($meta.shortTag)`n$($meta.monthShort)"
  AfterTable
  $sel.TypeParagraph() | Out-Null

  Add-SectionHead '01' 'บทสรุปสำหรับผู้บริหาร' 'EXECUTIVE SUMMARY' 4

  # KPI strip
  Set-Para 0 0 4 14
  $kpi = $doc.Tables.Add($sel.Range, 1, 4)
  $kpi.AutoFitBehavior(2)
  if ($Variant -eq 'formal') {
    $kpi.Borders.InsideLineStyle = 1
    $kpi.Borders.OutsideLineStyle = 1
    $kpi.Borders.InsideColor = $line2
    $kpi.Borders.OutsideColor = $line2
    $kpi.Borders.InsideLineWidth = 4
    $kpi.Borders.OutsideLineWidth = 4
  } else {
    $kpi.Borders.InsideLineStyle = 0
    $kpi.Borders.OutsideLineStyle = 0
  }
  $kpi.Rows.Item(1).Height = 52
  $kpiVals = @(
    @($view.kpi.total, 'ยอดขายรวม (บาท)', $ink),
    @($view.kpi.achievement, 'เทียบกับเป้าหมาย', $(if ($view.kpi.achievementClass -eq 'neg') { $red } else { $pos })),
    @($view.kpi.mom, 'เติบโตจากเดือนก่อน', $(if ($view.kpi.momClass -eq 'neg') { $red } else { $pos })),
    @($view.kpi.satisfaction, 'ความพึงพอใจลูกค้า', $ink)
  )
  for ($i = 1; $i -le 4; $i++) {
    $cell = $kpi.Cell(1, $i)
    $cell.Range.Text = ''
    $cell.Shading.BackgroundPatternColor = $kpiBg
    $cell.VerticalAlignment = 1
    $cell.TopPadding = 5; $cell.BottomPadding = 5
    $cell.LeftPadding = 8; $cell.RightPadding = 6
    $cell.Range.Font.Name = 'Anuphan'
    $cell.Range.Font.Size = 16
    $cell.Range.Font.Bold = 1
    $cell.Range.Font.Color = $kpiVals[$i-1][2]
    $cell.Range.Text = [string]$kpiVals[$i-1][0]
    $cell.Range.InsertParagraphAfter()
    $p = $cell.Range.Paragraphs.Item(2).Range
    $p.Font.Size = 8.3
    $p.Font.Bold = 0
    $p.Font.Color = $muted
    $p.Text = [string]$kpiVals[$i-1][1]
  }
  AfterTable
  $sel.TypeParagraph() | Out-Null

  # highlights
  foreach ($h in $view.highlights) {
    Set-Para 0 1 5 14
    $sel.ParagraphFormat.LeftIndent = 12
    $sel.ParagraphFormat.FirstLineIndent = -12
    Set-Font 9.5 $false $ink
    $sel.TypeText('•  ')
    Add-HtmlRuns $h.html 9.5
    $sel.TypeParagraph()
  }

  Add-SectionHead '02' 'ผลการดำเนินงาน' 'PERFORMANCE · TARGET VS ACTUAL' 10

  # performance table
  $headers = @('ตัวชี้วัด', 'เป้าหมาย', 'ผลจริง', 'สถานะ')
  $perfRows = New-Object System.Collections.Generic.List[object]
  $perfRows.Add([string[]]@('ยอดขายรวม (บาท)', $view.perf.target, $view.perf.actual, $view.perf.statusTarget))
  $perfRows.Add([string[]]@('เทียบเดือนก่อน', $view.perf.momPrev, $view.perf.actual, $view.perf.statusMom))
  $perfRows.Add([string[]]@('ลูกค้าใหม่ (ราย)', '—', $view.perf.newCustomers, $view.perf.statusNew))
  $perfRows.Add([string[]]@('ลูกค้า Active (ราย)', '—', $view.perf.activeCustomers, $view.perf.statusActive))
  $perfRows.Add([string[]]@('ลูกค้ายกเลิก / Churn', '—', $view.perf.churn, $view.perf.statusChurn))
  $perfRows.Add([string[]]@('ความพึงพอใจ (เต็ม 5)', '—', $view.perf.satisfaction, $view.perf.statusSat))

  Set-Para 0 0 4 13
  $pt = $doc.Tables.Add($sel.Range, $perfRows.Count + 1, 4)
  $pt.AutoFitBehavior(2)
  Set-TableBorders $pt
  $widths = @(($contentWidth * 0.34), ($contentWidth * 0.22), ($contentWidth * 0.22), ($contentWidth * 0.22))
  for ($i = 1; $i -le 4; $i++) { $pt.Columns.Item($i).Width = $widths[$i-1] }
  for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
    $cell = $pt.Cell(1, $cIdx)
    $cell.Range.Text = $headers[$cIdx-1]
    $cell.Range.Font.Name = 'Anuphan'
    $cell.Range.Font.Size = 8.2
    $cell.Range.Font.Bold = 1
    $cell.Range.Font.Color = $(if ($Variant -eq 'formal') { $white } else { $navy })
    $cell.Shading.BackgroundPatternColor = $(if ($Variant -eq 'formal') { $navy } else { $headFill })
    $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 1) { 0 } else { 2 })
    $cell.VerticalAlignment = 1
    $cell.TopPadding = 4; $cell.BottomPadding = 4
  }
  $pt.Rows.Item(1).Height = 22
  for ($r = 0; $r -lt $perfRows.Count; $r++) {
    $row = $perfRows[$r]
    $tr = $r + 2
    $pt.Rows.Item($tr).Height = 19
    for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
      $cell = $pt.Cell($tr, $cIdx)
      $cell.Range.Text = [string]$row[$cIdx-1]
      $cell.Range.Font.Name = 'Anuphan'
      $cell.Range.Font.Size = 9.2
      $cell.Range.Font.Bold = 0
      $cell.Range.Font.Color = $ink
      $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 1) { 0 } elseif ($cIdx -eq 4) { 1 } else { 2 })
      $cell.VerticalAlignment = 1
      if ($Variant -eq 'formal' -and ($r % 2 -eq 1)) { $cell.Shading.BackgroundPatternColor = $tableAlt }
      if ($Variant -eq 'modern') {
        $cell.Borders.Item(-3).LineStyle = 1
        $cell.Borders.Item(-3).Color = $line
        $cell.Borders.Item(-3).LineWidth = 4
      }
      if ($cIdx -eq 4) {
        $status = [string]$row[3]
        $cell.Range.Font.Bold = 1
        if ($status -match '^\+') { $cell.Range.Font.Color = $pos }
        elseif ($status -match '^-') { $cell.Range.Font.Color = $red }
        else { $cell.Range.Font.Color = $muted }
      }
    }
  }

  # The chart lives in the table's last row. A table row cannot drift to another
  # page on its own, so the chart always sits directly under the numbers.
  if ($ChartPng -and (Test-Path $ChartPng)) {
    $chartRow = $pt.Rows.Add()
    $chartRow.AllowBreakAcrossPages = $false
    $chartRow.Cells.Item(1).Merge($chartRow.Cells.Item(4))
    $cc = $chartRow.Cells.Item(1)
    $cc.Range.Text = ''
    $cc.Range.ParagraphFormat.Alignment = 1
    $cc.Range.ParagraphFormat.SpaceBefore = 6
    $cc.Range.ParagraphFormat.SpaceAfter = 0
    $cc.TopPadding = 0; $cc.BottomPadding = 0
    $cc.LeftPadding = 0; $cc.RightPadding = 0
    $cc.Shading.BackgroundPatternColor = $white
    foreach ($bi in @(-1, -2, -3, -4)) { $cc.Borders.Item($bi).LineStyle = 0 }
    $pic = $doc.InlineShapes.AddPicture($ChartPng, $false, $true, $cc.Range)
    $ratio = $pic.Height / $pic.Width
    $pic.LockAspectRatio = 0
    $pic.Width = 330
    $pic.Height = 330 * $ratio
  }
  AfterTable

  # ---------------------------------------------------------
  # PAGE 3
  # ---------------------------------------------------------
  # The break itself must be tiny: if it inherits a 14pt line it is pushed to
  # the next page and leaves a blank page before the real content.
  Set-Para 0 0 0 1
  $sel.Font.Size = 1
  $sel.InsertBreak(7)

  Set-Para 0 0 2 12
  $mh2 = $doc.Tables.Add($sel.Range, 1, 2)
  $mh2.Borders.InsideLineStyle = 0
  $mh2.Borders.OutsideLineStyle = 0
  $mh2.Columns.Item(1).Width = $contentWidth * 0.7
  $mh2.Columns.Item(2).Width = $contentWidth * 0.3
  $l2 = $mh2.Cell(1,1); $l2.Range.Text = ''
  $l2.Range.Font.Name = 'Anuphan'; $l2.Range.Font.Size = 9.5; $l2.Range.Font.Bold = 1; $l2.Range.Text = $meta.company
  $l2.Range.InsertParagraphAfter()
  $l2.Range.Paragraphs.Item(2).Range.Font.Size = 7.5
  $l2.Range.Paragraphs.Item(2).Range.Font.Bold = 0
  $l2.Range.Paragraphs.Item(2).Range.Font.Color = $muted
  $l2.Range.Paragraphs.Item(2).Range.Text = $meta.runningTitle
  $r2 = $mh2.Cell(1,2); $r2.Range.Text = ''
  $r2.Range.ParagraphFormat.Alignment = 2
  $r2.Range.Font.Name = 'Anuphan'; $r2.Range.Font.Size = 7
  $r2.Range.Font.Color = $faint
  $r2.Range.Text = "$($meta.shortTag)`n$($meta.monthShort)"
  AfterTable
  $sel.TypeParagraph() | Out-Null

  Add-SectionHead '03' 'สินค้าขายดี' "TOP $($view.productCount)" 4

  $prodRows = New-Object System.Collections.Generic.List[object]
  foreach ($p in $view.products) { $prodRows.Add([string[]]@($p.rank, $p.name, $p.units, $p.revenue)) }
  $prodRows.Add([string[]]@('', 'รวมทั้งสิ้น', $view.productTotal.units, $view.productTotal.revenue))

  $pr = $doc.Tables.Add($sel.Range, $prodRows.Count + 1, 4)
  $pr.AutoFitBehavior(2)
  Set-TableBorders $pr
  $pw = @([double]34, [double]($contentWidth - 34 - 80 - 130), [double]80, [double]130)
  for ($i = 1; $i -le 4; $i++) { $pr.Columns.Item($i).Width = $pw[$i-1] }
  $ph = @('#', 'สินค้า', 'จำนวน', 'ยอดขาย')
  for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
    $cell = $pr.Cell(1, $cIdx)
    $cell.Range.Text = $ph[$cIdx-1]
    $cell.Range.Font.Name = 'Anuphan'; $cell.Range.Font.Size = 8.2; $cell.Range.Font.Bold = 1
    $cell.Range.Font.Color = $(if ($Variant -eq 'formal') { $white } else { $navy })
    $cell.Shading.BackgroundPatternColor = $(if ($Variant -eq 'formal') { $navy } else { $headFill })
    $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 2) { 0 } elseif ($cIdx -eq 1) { 1 } else { 2 })
    $cell.VerticalAlignment = 1
    $cell.TopPadding = 4; $cell.BottomPadding = 4
  }
  $pr.Rows.Item(1).Height = 22
  for ($r = 0; $r -lt $prodRows.Count; $r++) {
    $row = $prodRows[$r]
    $tr = $r + 2
    $isTotal = ($r -eq $prodRows.Count - 1)
    $pr.Rows.Item($tr).Height = 19
    for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
      $cell = $pr.Cell($tr, $cIdx)
      $cell.Range.Text = [string]$row[$cIdx-1]
      $cell.Range.Font.Name = 'Anuphan'; $cell.Range.Font.Size = 9.2
      $cell.Range.Font.Bold = $(if ($isTotal) { 1 } else { 0 })
      $cell.Range.Font.Color = $(if ($isTotal) { $navy } else { $ink })
      $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 2) { 0 } elseif ($cIdx -eq 1) { 1 } else { 2 })
      $cell.VerticalAlignment = 1
      if ($isTotal) {
        $cell.Borders.Item(-1).LineStyle = 1
        $cell.Borders.Item(-1).Color = $navy
        $cell.Borders.Item(-1).LineWidth = 8
      } elseif ($Variant -eq 'formal' -and ($r % 2 -eq 1)) {
        $cell.Shading.BackgroundPatternColor = $tableAlt
      }
    }
  }
  AfterTable
  $sel.TypeParagraph() | Out-Null

  Add-SectionHead '04' 'ผลงานทีมขาย' 'SALES TEAM' 8

  $teamRows = New-Object System.Collections.Generic.List[object]
  foreach ($t in $view.team) {
    $name = $t.name
    if ($t.topBadge) { $name = "$name  TOP" }
    $teamRows.Add([string[]]@($t.rank, $name, $t.revenue, $t.share))
  }
  $teamRows.Add([string[]]@('', 'รวมทั้งทีม', $view.teamTotal.revenue, '100%'))

  $tt = $doc.Tables.Add($sel.Range, $teamRows.Count + 1, 4)
  $tt.AutoFitBehavior(2)
  Set-TableBorders $tt
  $tw = @([double]34, [double]($contentWidth - 34 - 120 - 90), [double]120, [double]90)
  for ($i = 1; $i -le 4; $i++) { $tt.Columns.Item($i).Width = $tw[$i-1] }
  $th = @('#', 'พนักงานขาย', 'ยอดขาย', 'สัดส่วน')
  for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
    $cell = $tt.Cell(1, $cIdx)
    $cell.Range.Text = $th[$cIdx-1]
    $cell.Range.Font.Name = 'Anuphan'; $cell.Range.Font.Size = 8.2; $cell.Range.Font.Bold = 1
    $cell.Range.Font.Color = $(if ($Variant -eq 'formal') { $white } else { $navy })
    $cell.Shading.BackgroundPatternColor = $(if ($Variant -eq 'formal') { $navy } else { $headFill })
    $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 2) { 0 } elseif ($cIdx -eq 1) { 1 } else { 2 })
    $cell.VerticalAlignment = 1
    $cell.TopPadding = 4; $cell.BottomPadding = 4
  }
  $tt.Rows.Item(1).Height = 22
  for ($r = 0; $r -lt $teamRows.Count; $r++) {
    $row = $teamRows[$r]
    $tr = $r + 2
    $isTotal = ($r -eq $teamRows.Count - 1)
    $tt.Rows.Item($tr).Height = 19
    for ($cIdx = 1; $cIdx -le 4; $cIdx++) {
      $cell = $tt.Cell($tr, $cIdx)
      $cell.Range.Text = [string]$row[$cIdx-1]
      $cell.Range.Font.Name = 'Anuphan'; $cell.Range.Font.Size = 9.2
      $cell.Range.Font.Bold = $(if ($isTotal) { 1 } else { 0 })
      $cell.Range.Font.Color = $(if ($isTotal) { $navy } else { $ink })
      $cell.Range.ParagraphFormat.Alignment = $(if ($cIdx -eq 2) { 0 } elseif ($cIdx -eq 1) { 1 } else { 2 })
      $cell.VerticalAlignment = 1
      if ($isTotal) {
        $cell.Borders.Item(-1).LineStyle = 1
        $cell.Borders.Item(-1).Color = $navy
        $cell.Borders.Item(-1).LineWidth = 8
      } elseif ($Variant -eq 'formal' -and ($r % 2 -eq 1)) {
        $cell.Shading.BackgroundPatternColor = $tableAlt
      }
    }
    if ($r -eq 0) {
      $tc = $tt.Cell($tr, 2)
      $tc.Range.Font.Bold = 1
    }
  }
  AfterTable
  $sel.TypeParagraph() | Out-Null

  Add-SectionHead '05' 'ปัญหาและแนวทางแก้ไข' 'ISSUES & ACTIONS' 8

  foreach ($issue in $view.issues) {
    Set-Para 0 0 1 14
    $sel.ParagraphFormat.LeftIndent = 12
    $sel.ParagraphFormat.FirstLineIndent = -12
    Set-Font 10 $true $ink
    $sel.TypeText('•  ')
    $sel.TypeText($issue.problem)
    $sel.TypeParagraph()
    Set-Para 0 0 6 14
    $sel.ParagraphFormat.LeftIndent = 12
    Set-Font 9.2 $false $muted
    $sel.TypeText('แนวทาง: ')
    Set-Font 9.2 $false $navy
    $sel.TypeText($issue.action)
    $sel.TypeParagraph()
  }

  Add-SectionHead '06' "แผนงาน$($meta.nextMonthLabel)" 'NEXT MONTH PLAN' 8

  foreach ($item in $view.plan) {
    Set-Para 0 0 4 14
    $sel.ParagraphFormat.LeftIndent = 18
    $sel.ParagraphFormat.FirstLineIndent = -18
    $sel.Font.Name = 'Segoe UI Symbol'
    $sel.Font.Size = 10
    $sel.Font.Color = $navy
    $sel.TypeText([string][char]0x25A1)
    $sel.Font.Name = 'Anuphan'
    $sel.TypeText('   ')
    Set-Font 9.5 $true $ink
    $sel.TypeText($item.task)
    # owner text lives inside ownerHtml; strip tags and append in muted grey
    $owner = $item.ownerHtml -replace '<[^>]+>', ''
    if ($owner.Trim().Length -gt 0) {
      Set-Font 8.3 $false $faint
      $sel.TypeText($owner)
    }
    $sel.TypeParagraph()
  }

  # The final paragraph mark is unavoidable. Keep it 1pt tall so it cannot
  # create an empty fourth page when the content already reaches the margin.
  Set-Para 0 0 0 1
  $sel.Font.Size = 1

  # ---------------------------------------------------------
  # FOOTER
  # ---------------------------------------------------------
  $footer = $doc.Sections.Item(1).Footers.Item(1)
  $footer.Range.Text = "$($meta.company) — $($meta.footerNote)`tหน้า "
  $footer.Range.ParagraphFormat.TabStops.ClearAll()
  $footer.Range.ParagraphFormat.TabStops.Add($contentWidth, 2) | Out-Null
  $footer.Range.ParagraphFormat.SpaceBefore = 0
  $footer.Range.ParagraphFormat.SpaceAfter = 0
  $footer.Range.ParagraphFormat.LineSpacingRule = 5
  $footer.Range.ParagraphFormat.LineSpacing = 10
  $footer.Range.Font.Name = 'Anuphan'
  $footer.Range.Font.Size = 8
  $footer.Range.Font.Color = $faint
  $footer.Range.Borders.Item(-1).LineStyle = 1
  $footer.Range.Borders.Item(-1).Color = $line
  $footer.Range.Borders.Item(-1).LineWidth = 4
  $r = $footer.Range
  $r.Collapse(0)
  $doc.Fields.Add($r, 33) | Out-Null
  $footer.Range.InsertAfter(' / 3')

  # document properties (non-critical)
  try {
    $doc.BuiltInDocumentProperties.Item('Title').Value = $meta.documentTitle
    $doc.BuiltInDocumentProperties.Item('Author').Value = $meta.preparedBy
    $doc.BuiltInDocumentProperties.Item('Subject').Value = $meta.runningTitle
    $doc.BuiltInDocumentProperties.Item('Company').Value = $meta.company
  } catch {
    Write-Output ('WARN: document properties not set: ' + $_.Exception.Message)
  }

  $doc.Fields.Update() | Out-Null
  $doc.Sections.Item(1).Footers.Item(1).Range.Fields.Update() | Out-Null

  $doc.EmbedTrueTypeFonts = $true
  $doc.SaveSubsetFonts = $false

  $outFull = [System.IO.Path]::GetFullPath($Out)
  if (Test-Path $outFull) { Remove-Item $outFull -Force }
  $doc.SaveAs2($outFull, 12)
  $pages = $doc.ComputeStatistics(2)
  Write-Output "WORD pages=$pages"
  $doc.Close(0)
  $doc = $null
}
finally {
  if ($doc -ne $null) { try { $doc.Close(0) } catch {} }
  if ($word -ne $null) { try { $word.Quit() } catch {} }
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
  [GC]::Collect()
}

# Post-process: Thai proofing, complex-script font, optional page border.
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'postprocess_docx.ps1') -DocxPath $Out -Variant $Variant
if ($LASTEXITCODE -ne 0) { throw 'postprocess_docx.ps1 failed' }

Write-Output "SAVED $([System.IO.Path]::GetFullPath($Out))"
