# Installs Android SDK command-line tools + platform/build-tools (no Android Studio needed)
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$zip = "$env:TEMP\cmdline-tools.zip"
New-Item -ItemType Directory -Force -Path "$sdk\cmdline-tools" | Out-Null
if (-not (Test-Path "$sdk\cmdline-tools\latest\bin\sdkmanager.bat")) {
  Write-Host "Downloading cmdline-tools..."
  curl.exe -L --fail -o $zip "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip"
  Expand-Archive $zip -DestinationPath "$sdk\cmdline-tools\tmp" -Force
  Move-Item "$sdk\cmdline-tools\tmp\cmdline-tools" "$sdk\cmdline-tools\latest" -Force
  Remove-Item "$sdk\cmdline-tools\tmp" -Recurse -Force
}
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdk, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $sdk, "User")
$env:ANDROID_HOME = $sdk
$sm = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
Write-Host "Accepting licenses..."
1..30 | ForEach-Object { "y" } | & $sm --licenses | Out-Null
Write-Host "Installing packages..."
& $sm "platform-tools" "platforms;android-35" "build-tools;35.0.0"
Write-Host "ANDROID SDK DONE at $sdk"
