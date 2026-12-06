param()

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Client = Join-Path $Root 'client.js'
$WebClient = Join-Path $Root 'app\web\client.js'
Copy-Item $Client $WebClient -Force
Write-Host "synced client.js -> app/web/client.js"

$RawDir = Join-Path $Root 'app\android\app\res\raw'
New-Item -ItemType Directory -Force -Path $RawDir | Out-Null
$RawZip = Join-Path $RawDir 'yunjian_web.zip'
Compress-Archive -Path (Join-Path $Root 'app\web\*') -DestinationPath $RawZip -Force -CompressionLevel Optimal
Write-Host "packed app/web -> app/android/app/res/raw/yunjian_web.zip ($((Get-Item $RawZip).Length) bytes)"

$WinZip = Join-Path $Root 'app\windows\web.zip'
Compress-Archive -Path (Join-Path $Root 'app\web\*') -DestinationPath $WinZip -Force -CompressionLevel Optimal
Write-Host "packed app/web -> app/windows/web.zip ($((Get-Item $WinZip).Length) bytes)"
