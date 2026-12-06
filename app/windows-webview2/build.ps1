param(
    [string]$Csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
    [string]$OutDir = ''
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$AppRoot = Split-Path -Parent $Root
$Web = Join-Path $AppRoot 'web'
$Sdk = Join-Path $AppRoot '..\tools\webview2\sdk3912'
$Icon = Join-Path $AppRoot 'assets\yunjian.ico'
if (-not $OutDir) { $OutDir = Join-Path $AppRoot '..\dist\windows\YunjianWebView2' }
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$core = Join-Path $Sdk 'lib\net462\Microsoft.Web.WebView2.Core.dll'
$winforms = Join-Path $Sdk 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'
$loader = Join-Path $Sdk 'runtimes\win-x64\native\WebView2Loader.dll'
if (-not (Test-Path $core) -or -not (Test-Path $winforms) -or -not (Test-Path $loader)) {
    throw 'WebView2 SDK files are missing under tools\webview2\sdk.'
}

$stage = Join-Path $env:TEMP 'yunjian-webview2-build'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $stage | Out-Null
Compress-Archive -Path (Join-Path $Web '*') -DestinationPath (Join-Path $stage 'web.zip') -CompressionLevel Optimal
Copy-Item $Icon (Join-Path $stage 'app.ico') -Force
Copy-Item (Join-Path $Root 'YunjianWebView.cs') (Join-Path $stage 'YunjianWebView.cs') -Force
Copy-Item (Join-Path $Root 'app.manifest') (Join-Path $stage 'app.manifest') -Force
Copy-Item $core (Join-Path $stage 'Microsoft.Web.WebView2.Core.dll') -Force
Copy-Item $winforms (Join-Path $stage 'Microsoft.Web.WebView2.WinForms.dll') -Force
Copy-Item $loader (Join-Path $stage 'WebView2Loader.dll') -Force

$cscArgs = @(
    '/nologo',
    '/target:winexe',
    '/platform:x64',
    '/codepage:65001',
    '/optimize+',
    '/win32icon:app.ico',
    '/win32manifest:app.manifest',
    '/resource:web.zip,YunjianWeb.zip',
    '/reference:System.dll',
    '/reference:System.Core.dll',
    '/reference:System.Windows.Forms.dll',
    '/reference:System.Drawing.dll',
    '/reference:System.IO.Compression.dll',
    '/reference:System.IO.Compression.FileSystem.dll',
    '/reference:Microsoft.Web.WebView2.Core.dll',
    '/reference:Microsoft.Web.WebView2.WinForms.dll',
    '/out:Yunjian.exe',
    'YunjianWebView.cs'
)
Push-Location $stage
try {
    & $Csc @cscArgs
    if ($LASTEXITCODE -ne 0) { throw "csc failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}

foreach ($name in @('Yunjian.exe', 'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll')) {
    Copy-Item (Join-Path $stage $name) (Join-Path $OutDir $name) -Force
}
Set-Content -LiteralPath (Join-Path $OutDir 'README.txt') -Encoding ASCII -Value 'Double-click Yunjian.exe to launch. Keep the DLL files in this folder.'

$testData = Join-Path $OutDir 'selftest-data'
$testLog = Join-Path $testData 'self-test.log'
if (Test-Path $testLog) { Remove-Item $testLog -Force }
$process = Start-Process -FilePath (Join-Path $OutDir 'Yunjian.exe') -ArgumentList @('--self-test', '--data-dir', $testData) -PassThru
if (-not $process.WaitForExit(30000)) {
    try { $process.Kill() } catch { }
    throw 'WebView2 self-test timed out.'
}
if ($process.ExitCode -ne 0) { throw "WebView2 self-test exited with $($process.ExitCode)" }
if (-not (Test-Path $testLog)) { throw 'WebView2 self-test log was not written.' }
$log = Get-Content $testLog -Raw
if ($log -notmatch '^OK') { throw "WebView2 self-test failed: $log" }
Write-Host "Self-test: $log"
Get-ChildItem $OutDir -File | Select-Object Name, Length | Format-Table -AutoSize
Write-Host 'WEBVIEW2 BUILD OK'
