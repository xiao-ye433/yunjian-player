param(
    [string]$Csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
    [string]$OutDir = ''
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$AppRoot = Split-Path -Parent $Root
$Web = Join-Path $AppRoot 'web'
$Icon = Join-Path $AppRoot 'assets\yunjian.ico'
if (-not $OutDir) { $OutDir = Join-Path $AppRoot '..\dist\windows' }
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$stageRoot = Join-Path $env:TEMP 'yunjian-win-build'
if (Test-Path $stageRoot) { Remove-Item $stageRoot -Recurse -Force }
New-Item -ItemType Directory -Force -Path $stageRoot | Out-Null
$stageZip = Join-Path $stageRoot 'web.zip'
Compress-Archive -Path (Join-Path $Web '*') -DestinationPath $stageZip -CompressionLevel Optimal
Copy-Item $Icon (Join-Path $stageRoot 'app.ico') -Force
Copy-Item (Join-Path $Root 'YunjianLauncher.cs') (Join-Path $stageRoot 'YunjianLauncher.cs') -Force
Write-Host "Web archive: $stageZip ($((Get-Item $stageZip).Length) bytes)"

$cscArgs = @(
    '/nologo',
    '/target:winexe',
    '/platform:anycpu',
    '/codepage:65001',
    '/optimize+',
    '/win32icon:app.ico',
    '/resource:web.zip,YunjianWeb.zip',
    '/reference:System.dll',
    '/reference:System.Core.dll',
    '/reference:System.Windows.Forms.dll',
    '/reference:System.Drawing.dll',
    '/reference:System.IO.Compression.dll',
    '/reference:System.IO.Compression.FileSystem.dll',
    '/out:Yunjian.exe',
    'YunjianLauncher.cs'
)
Push-Location $stageRoot
try {
    Write-Host "Compiling in $stageRoot"
    & $Csc @cscArgs
    if ($LASTEXITCODE -ne 0) { throw "csc failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}
$exe = Join-Path $OutDir 'Yunjian.exe'
Copy-Item (Join-Path $stageRoot 'Yunjian.exe') $exe -Force

$testData = Join-Path $OutDir 'YunjianData'
$testLog = Join-Path $testData 'self-test.log'
if (Test-Path $testLog) { Remove-Item $testLog -Force }
$process = Start-Process -FilePath $exe -ArgumentList '--self-test' -PassThru
if (-not $process.WaitForExit(20000)) {
    try { $process.Kill() } catch { }
    throw 'Self-test timed out after 20 seconds.'
}
Start-Sleep -Milliseconds 200
if ($process.ExitCode -ne 0) { throw "Self-test exited with $($process.ExitCode)" }
if (-not (Test-Path $testLog)) { throw 'Self-test log was not written.' }
$log = Get-Content $testLog -Raw
if ($log -notmatch '^OK') { throw "Self-test failed: $log" }
Write-Host "Self-test: $log"
Get-Item $exe | Select-Object FullName, Length, LastWriteTime | Format-List
Write-Host 'WINDOWS BUILD OK'
