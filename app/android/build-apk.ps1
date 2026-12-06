<#
    Build a signed APK for this project using only the Android command-line
    tools: no Gradle, no Android Studio, no AndroidX.

    Pipeline: aapt2 compile -> aapt2 link -> javac -> d8 -> jar -> zipalign -> apksigner

    Why the staging copy: aapt2 cannot open directories whose path contains
    non-ASCII characters, so the build always runs from an ASCII work directory
    and only the finished APK is copied back into this folder.

    All text in this script is ASCII on purpose, so a lost BOM or a different
    code page cannot break parsing.

    Usage:
        powershell -ExecutionPolicy Bypass -File build-apk.ps1
        powershell -ExecutionPolicy Bypass -File build-apk.ps1 -Sdk C:\android-sdk
#>
param(
    [string]$Sdk = $env:ANDROID_SDK_ROOT,
    [string]$Jdk = $env:JAVA_HOME,
    [string]$WorkRoot = '',
    [string]$ApkName = 'Yunjian-signed.apk',
    [string]$Keystore = '',
    [string]$KeyAlias = 'local',
    [string]$StorePass = 'dshlocal',
    [switch]$KeepStage
)

$ErrorActionPreference = 'Stop'

$Root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$MinSdk = '23'
$TargetSdk = '34'
$VersionCode = '4'
$VersionName = '1.3.1'

function Test-AsciiPath([string]$Value) {
    if ([string]::IsNullOrWhiteSpace($Value)) { return $false }
    return ($Value -notmatch '[^\x20-\x7E]')
}

function Get-NewestToolDir([string]$Parent, [string]$Marker) {
    if (-not (Test-Path $Parent)) { return $null }
    return Get-ChildItem $Parent -Directory |
        Sort-Object Name -Descending |
        Where-Object { Test-Path (Join-Path $_.FullName $Marker) } |
        Select-Object -First 1
}

# ---------------------------------------------------------------- toolchain

if (-not $Sdk -or -not (Test-Path (Join-Path $Sdk 'build-tools'))) {
    $Sdk = ''
    foreach ($candidate in @(
            $env:ANDROID_HOME,
            (Join-Path $Root '.android-sdk'),
            'C:\Android\Sdk',
            'D:\Android\Sdk',
            'C:\android-sdk',
            'D:\android-sdk')) {
        if ($candidate -and (Test-Path (Join-Path $candidate 'build-tools'))) {
            $Sdk = $candidate
            break
        }
    }
}
if (-not $Sdk) {
    throw 'Android SDK not found. Install command-line tools + platform + build-tools, then pass -Sdk <path>.'
}

if (-not $Jdk -or -not (Test-Path (Join-Path $Jdk 'bin\javac.exe'))) {
    $Jdk = ''
    foreach ($candidate in @($env:JAVA_HOME)) {
        if ($candidate -and (Test-Path (Join-Path $candidate 'bin\javac.exe'))) {
            $Jdk = $candidate
            break
        }
    }
}
if (-not $Jdk) {
    foreach ($parent in @(
            'C:\Program Files\Microsoft',
            'C:\Program Files\Java',
            'C:\Program Files\Eclipse Adoptium')) {
        $dir = Get-ChildItem $parent -Directory -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending |
            Where-Object { $_.Name -like 'jdk*' -and (Test-Path (Join-Path $_.FullName 'bin\javac.exe')) } |
            Select-Object -First 1
        if ($dir) { $Jdk = $dir.FullName; break }
    }
}
if (-not $Jdk) {
    $javac = Get-Command javac.exe -ErrorAction SilentlyContinue
    if ($javac) { $Jdk = Split-Path (Split-Path $javac.Source -Parent) -Parent }
}
if (-not $Jdk -or -not (Test-Path (Join-Path $Jdk 'bin\javac.exe'))) {
    throw 'JDK not found (need JDK 17 with javac, jar, keytool). Pass -Jdk <path> or set JAVA_HOME.'
}
$env:JAVA_HOME = $Jdk

# ------------------------------------------------------------ ascii workdir

$candidates = @()
if ($WorkRoot) { $candidates += $WorkRoot }
$candidates += 'C:\dsh-android-build'
if ($env:PUBLIC) { $candidates += (Join-Path $env:PUBLIC 'DshAndroidBuild') }
if ($env:TEMP) { $candidates += (Join-Path $env:TEMP 'dsh-android-build') }

$work = ''
foreach ($candidate in $candidates) {
    if (-not (Test-AsciiPath $candidate)) { continue }
    try {
        New-Item -ItemType Directory -Force -Path $candidate | Out-Null
        $probe = Join-Path $candidate '.probe'
        Set-Content -LiteralPath $probe -Value 'ok' -Encoding ASCII
        Remove-Item -LiteralPath $probe -Force
        $work = $candidate
        break
    } catch {
    }
}
if (-not $work) {
    throw 'No writable ASCII build directory found. Pass -WorkRoot <ascii path>.'
}

$sdkArg = $Sdk
if (-not (Test-AsciiPath $Sdk)) {
    $hash = [Math]::Abs($Sdk.ToLowerInvariant().GetHashCode())
    $link = Join-Path $work ('sdk-' + $hash)
    if (-not (Test-Path $link)) {
        cmd /c mklink /J "$link" "$Sdk" | Out-Null
    }
    if (Test-Path (Join-Path $link 'build-tools')) {
        $sdkArg = $link
        Write-Host "SDK junction: $link"
    } else {
        Write-Warning 'Cannot map the SDK to an ASCII path; aapt2 may fail on this folder.'
    }
}

Write-Host "SDK          : $sdkArg"
Write-Host "JDK          : $Jdk"
Write-Host "Work dir     : $work"

$buildTools = Get-NewestToolDir (Join-Path $sdkArg 'build-tools') 'aapt2.exe'
$platform = Get-NewestToolDir (Join-Path $sdkArg 'platforms') 'android.jar'
if (-not $buildTools) { throw 'The SDK has no build-tools with aapt2.exe.' }
if (-not $platform) { throw 'The SDK has no platform with android.jar.' }
$androidJar = Join-Path $platform.FullName 'android.jar'
Write-Host "Build tools  : $($buildTools.Name)"
Write-Host "Platform     : $($platform.Name)"

# --------------------------------------------------------------- staging

$stage = Join-Path $work ('stage-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
$project = Join-Path $stage 'project'
New-Item -ItemType Directory -Force -Path $project | Out-Null
Write-Host "Staging      : $project"

try {
    Copy-Item -Path (Join-Path $Root 'app') -Destination $project -Recurse -Force
    $App = Join-Path $project 'app'
    $Build = Join-Path $project 'build'
    New-Item -ItemType Directory -Force -Path $Build | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $Build 'gen') | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $Build 'classes') | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $Build 'dex') | Out-Null

    $aapt2 = Join-Path $buildTools.FullName 'aapt2.exe'
    $d8 = Join-Path $buildTools.FullName 'd8.bat'
    $zipalign = Join-Path $buildTools.FullName 'zipalign.exe'
    $apksigner = Join-Path $buildTools.FullName 'apksigner.bat'
    $javac = Join-Path $Jdk 'bin\javac.exe'
    $jar = Join-Path $Jdk 'bin\jar.exe'
    $keytool = Join-Path $Jdk 'bin\keytool.exe'

    Write-Host '1/7 aapt2 compile'
    $resZip = Join-Path $Build 'resources.zip'
    & $aapt2 compile --dir (Join-Path $App 'res') -o $resZip
    if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile failed.' }

    Write-Host '2/7 aapt2 link'
    $unsigned = Join-Path $Build 'app-unsigned.apk'
    & $aapt2 link -o $unsigned -I $androidJar --manifest (Join-Path $App 'AndroidManifest.xml') `
        $resZip --java (Join-Path $Build 'gen') `
        --min-sdk-version $MinSdk --target-sdk-version $TargetSdk `
        --version-code $VersionCode --version-name $VersionName
    if ($LASTEXITCODE -ne 0) { throw 'aapt2 link failed.' }

    Write-Host '3/7 javac'
    $sources = @(Get-ChildItem (Join-Path $App 'java') -Recurse -Filter *.java | ForEach-Object { $_.FullName })
    if ($sources.Count -eq 0) { throw 'No Java sources found under app\java.' }
    $rjava = @(Get-ChildItem (Join-Path $Build 'gen') -Recurse -Filter R.java | ForEach-Object { $_.FullName })
    & $javac -encoding UTF-8 -source 8 -target 8 -bootclasspath $androidJar -d (Join-Path $Build 'classes') $sources $rjava
    if ($LASTEXITCODE -ne 0) { throw 'javac failed.' }

    Write-Host '4/7 d8'
    $classFiles = @(Get-ChildItem (Join-Path $Build 'classes') -Recurse -Filter *.class | ForEach-Object { $_.FullName })
    $dexDir = Join-Path $Build 'dex'
    & $d8 --lib $androidJar --min-api $MinSdk --output $dexDir $classFiles
    if ($LASTEXITCODE -ne 0) { throw 'd8 failed.' }
    if (-not (Test-Path (Join-Path $dexDir 'classes.dex'))) { throw 'd8 produced no classes.dex.' }

    Write-Host '5/7 jar + zipalign'
    Push-Location $dexDir
    try {
        & $jar uf $unsigned classes.dex
        if ($LASTEXITCODE -ne 0) { throw 'Adding classes.dex to the APK failed.' }
    } finally {
        Pop-Location
    }
    $aligned = Join-Path $Build 'app-aligned.apk'
    & $zipalign -f 4 $unsigned $aligned
    if ($LASTEXITCODE -ne 0) { throw 'zipalign failed.' }

    Write-Host '6/7 keystore'
    if (-not $Keystore) { $Keystore = Join-Path $Root 'keys\local-release.jks' }
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Keystore) | Out-Null
    if (-not (Test-Path $Keystore)) {
        & $keytool -genkeypair -v -keystore $Keystore -alias $KeyAlias -keyalg RSA -keysize 2048 `
            -validity 10000 -storepass $StorePass -keypass $StorePass `
            -dname 'CN=Local Android App, OU=Local, O=Local, L=Local, ST=Local, C=CN'
        if ($LASTEXITCODE -ne 0) { throw 'Creating the signing key failed.' }
    }

    Write-Host '7/7 apksigner'
    $outDir = Join-Path $Root 'out'
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
    $apkPath = Join-Path $outDir $ApkName
    & $apksigner sign --ks $Keystore --ks-key-alias $KeyAlias `
        --ks-pass ("pass:" + $StorePass) --key-pass ("pass:" + $StorePass) `
        --v1-signing-enabled true --v2-signing-enabled true --v4-signing-enabled false `
        --out $apkPath $aligned
    if ($LASTEXITCODE -ne 0) { throw 'apksigner sign failed.' }

    & $apksigner verify --verbose $apkPath
    if ($LASTEXITCODE -ne 0) { throw 'Signature verification failed.' }

    Write-Host ''
    Write-Host 'aapt2 dump badging'
    & $aapt2 dump badging $apkPath
    if ($LASTEXITCODE -ne 0) { throw 'aapt2 dump badging failed on the signed APK.' }

    Write-Host ''
    Get-Item $apkPath | Select-Object FullName, Length, LastWriteTime | Format-List
    Write-Host 'BUILD OK'
} finally {
    if ($KeepStage) {
        Write-Host "Staging kept: $stage"
    } else {
        Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
}

