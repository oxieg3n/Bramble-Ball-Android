# Builds a local test APK. Does not connect to a phone or publish anything.
[CmdletBinding()]
param(
    [string]$Sdk = $env:ANDROID_HOME,
    [string]$Jdk = $env:JAVA_HOME
)
$ErrorActionPreference = 'Stop'
$oldSdk = $env:ANDROID_HOME
$oldJava = $env:JAVA_HOME
Push-Location -LiteralPath $PSScriptRoot
try {
    if (-not $Sdk) { $Sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    if (-not $Jdk) { $Jdk = Join-Path $env:ProgramFiles 'Android\Android Studio\jbr' }
    if (-not (Test-Path -LiteralPath (Join-Path $Jdk 'bin\javac.exe') -PathType Leaf)) {
        throw 'Install a JDK and specify -Jdk with its root directory. Use JDK 17 or 21.'
    }
    $env:JAVA_HOME = (Resolve-Path -LiteralPath $Jdk).Path
    foreach ($part in @('platforms\android-36\android.jar', 'build-tools\35.0.0\aapt2.exe')) {
        if (-not (Test-Path -LiteralPath (Join-Path $Sdk $part) -PathType Leaf)) {
            throw "Missing $part under $Sdk. Install Android SDK Platform 36 and Build-Tools 35.0.0 or specify -Sdk."
        }
    }
    $env:ANDROID_HOME = (Resolve-Path -LiteralPath $Sdk).Path
    $source = 'app\src\main\assets\index.html'
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Missing $source." }
    $wrapper = Get-FileHash -LiteralPath 'gradle\wrapper\gradle-wrapper.jar' -Algorithm SHA256
    if ($wrapper.Hash -ne '81a82aaea5abcc8ff68b3dfcb58b3c3c429378efd98e7433460610fecd7ae45f') {
        throw 'Unexpected Gradle wrapper checksum. Check the wrapper against the Gradle 8.13 release.'
    }
    & '.\gradlew.bat' ':app:assembleDebug'
    if ($LASTEXITCODE -ne 0) { throw "Gradle build failed with exit code $LASTEXITCODE." }
    $apk = (Resolve-Path -LiteralPath 'app\build\outputs\apk\debug\app-debug.apk').Path
    & (Join-Path $env:ANDROID_HOME 'build-tools\35.0.0\apksigner.bat') 'verify' $apk
    if ($LASTEXITCODE -ne 0) { throw 'APK signature validation failed.' }

    # Compare the exact packaged game with the local source.
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::OpenRead($apk)
    try {
        $entry = $archive.GetEntry('assets/index.html')
        if ($null -eq $entry) { throw 'The APK has no game page.' }
        $stream = $entry.Open()
        try {
            $embeddedHash = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash
        } finally { $stream.Dispose() }
        if ($embeddedHash -ne (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash) {
            throw 'The packaged game differs from the local source.'
        }
    } finally { $archive.Dispose() }
    Write-Output "Verified debug APK at $apk"
    Get-FileHash -LiteralPath $apk -Algorithm SHA256
} finally {
    $env:ANDROID_HOME = $oldSdk
    $env:JAVA_HOME = $oldJava
    Pop-Location
}
