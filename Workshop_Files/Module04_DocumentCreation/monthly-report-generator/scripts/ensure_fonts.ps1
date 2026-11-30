param(
  [switch]$Check
)

$ErrorActionPreference = 'Stop'
$skillDir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$fontSrc = Join-Path $skillDir 'assets\fonts'
$fontDst = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$regPath = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'

Add-Type -AssemblyName System.Drawing
$installed = ((New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }) -contains 'Anuphan'
if ($installed) {
  Write-Output 'Anuphan: already installed (current user or system)'
  exit 0
}
if ($Check) {
  Write-Output 'Anuphan: NOT installed — run scripts/ensure_fonts.ps1 before building DOCX (Word needs the font to embed it).'
  exit 1
}

$map = @{
  'Anuphan-Regular.ttf'  = 'Anuphan Regular (TrueType)'
  'Anuphan-Medium.ttf'   = 'Anuphan Medium (TrueType)'
  'Anuphan-SemiBold.ttf' = 'Anuphan SemiBold (TrueType)'
  'Anuphan-Bold.ttf'     = 'Anuphan Bold (TrueType)'
  'Anuphan-Light.ttf'    = 'Anuphan Light (TrueType)'
}
New-Item -ItemType Directory -Force -Path $fontDst | Out-Null

Add-Type -Namespace Win32 -Name Gdi -MemberDefinition '[DllImport("gdi32.dll", CharSet=CharSet.Unicode)] public static extern int AddFontResource(string lpFileName);'
Add-Type -Namespace Win32 -Name User -MemberDefinition '[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);'

foreach ($file in $map.Keys) {
  $src = Join-Path $fontSrc $file
  if (-not (Test-Path $src)) { throw "Missing bundled font: $src" }
  $dst = Join-Path $fontDst $file
  Copy-Item $src $dst -Force
  New-ItemProperty -Path $regPath -Name $map[$file] -Value $dst -PropertyType String -Force | Out-Null
  [Win32.Gdi]::AddFontResource($dst) | Out-Null
}

$res = [IntPtr]::Zero
[Win32.User]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$res) | Out-Null

$ok = ((New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }) -contains 'Anuphan'
if (-not $ok) { throw 'Anuphan installation did not register. Restart the session and retry.' }
Write-Output "Anuphan installed for current user: $fontDst"
