param([string]$Identity = "$env:LOCALAPPDATA\BrambleBall\PlayUpload")
$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot\..\android"
try {
    $env:BB_UPLOAD_STORE = (Resolve-Path -LiteralPath "$Identity\upload.p12").Path
    $secure = Get-Content -LiteralPath "$Identity\upload.dpapi" | ConvertTo-SecureString
    $env:BB_STORE_PASS = [Net.NetworkCredential]::new('', $secure).Password
    & .\gradlew.bat --no-daemon --no-configuration-cache --console=plain :app:playUpload
    if ($LASTEXITCODE) { throw 'Release build failed' }
    $bundle = '..\delivery\Bramble-Ball-0.8.8-18.aab'
    & "$env:JAVA_HOME\bin\jarsigner.exe" -verify -strict -keystore $env:BB_UPLOAD_STORE -storepass:env BB_STORE_PASS $bundle bramble-upload
    if ($LASTEXITCODE) { throw 'Upload signature verification failed' }
    Get-FileHash $bundle
} finally {
    Remove-Item Env:BB_STORE_PASS,Env:BB_UPLOAD_STORE -ErrorAction SilentlyContinue
    Pop-Location
}
