<#
.SYNOPSIS
  Runs the PlayNCode Espresso suite (:mobile-tests) on a connected device/emulator and collects
  JUnit XML, the HTML report, failure screenshots and a filtered logcat into testing/mobile/reports.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1
  powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class com.example.playncode.qa.tests.LoginTest
  powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -RunJdoodle
#>
param(
    # API base URL as seen from the device (10.0.2.2 = the PC, from the Android emulator)
    [string]$ApiBase = "http://10.0.2.2:8080/playncode_api/",
    # Same API as seen from this PC, used for the pre-flight check
    [string]$HostApi = "http://localhost:8080/playncode_api/",
    # Optional: run only these test classes / methods (comma separated, Class or Class#method)
    [string]$Class = "",
    # Opt-in: let the coding test really call JDoodle (uses the account's quota)
    [switch]$RunJdoodle,
    # Keep earlier results in reports/ (for running the suite in several batches); $Label names this batch
    [switch]$KeepReports,
    [string]$Label = ""
)

$ErrorActionPreference = "Stop"
$Root = (Resolve-Path "$PSScriptRoot\..\..").Path
$Frontend = Join-Path $Root "frontend"   # Android app + Gradle wrapper
$Reports = Join-Path $PSScriptRoot "reports"
$Pkg = "com.example.playncode"
$DeviceShots = "/sdcard/Android/data/$Pkg/files/qa-screenshots"

# --- Tools ---------------------------------------------------------------------------------
if (-not $env:JAVA_HOME -and (Test-Path "C:\Program Files\Android\Android Studio\jbr")) {
    $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
}
$Sdk = $env:ANDROID_HOME
if (-not $Sdk) { $Sdk = $env:ANDROID_SDK_ROOT }
if (-not $Sdk -and (Test-Path "$Frontend\local.properties")) {
    $line = Select-String -Path "$Frontend\local.properties" -Pattern '^sdk\.dir=' | Select-Object -First 1
    if ($line) { $Sdk = ($line.Line -replace '^sdk\.dir=', '') -replace '\\\\', '\' -replace '\\:', ':' }
}
if (-not $Sdk) { $Sdk = "$env:LOCALAPPDATA\Android\Sdk" }
$Adb = Join-Path $Sdk "platform-tools\adb.exe"
if (-not (Test-Path $Adb)) { throw "adb not found at $Adb - set ANDROID_HOME" }

# --- Pre-flight ----------------------------------------------------------------------------
$devices = & $Adb devices | Select-String -Pattern "\tdevice$"
if (-not $devices) { throw "No device/emulator connected (adb devices). Start the AVD first." }
Write-Host "Device(s): $($devices -join ', ')"

try {
    $r = Invoke-WebRequest -Uri $HostApi -UseBasicParsing -TimeoutSec 10
    Write-Host "API reachable at $HostApi ($($r.StatusCode))"
} catch {
    throw "Backend not reachable at $HostApi. Start XAMPP (Apache + MySQL) or backend\start-backend.bat first."
}

# From here on never abort: adb writes harmless messages to stderr, and the device must be
# restored and the reports collected even when tests fail.
$ErrorActionPreference = "Continue"

# --- Prepare report folders ----------------------------------------------------------------
foreach ($d in "junit", "html", "screenshots") {
    $p = Join-Path $Reports $d
    if ((Test-Path $p) -and -not $KeepReports) { Remove-Item -Recurse -Force $p }
    New-Item -ItemType Directory -Force $p | Out-Null
}
& $Adb shell rm -rf $DeviceShots 2>&1 | Out-Null
& $Adb logcat -c 2>&1 | Out-Null

# --- Run -----------------------------------------------------------------------------------
$gradleArgs = @(":mobile-tests:connectedDebugAndroidTest",
    "-Pandroid.injected.androidTest.leaveApksInstalledAfterRun=true",
    "-Pandroid.testInstrumentationRunnerArguments.apiBase=$ApiBase")
if ($RunJdoodle) { $gradleArgs += "-Pandroid.testInstrumentationRunnerArguments.runJdoodle=true" }
if ($Class) { $gradleArgs += "-Pandroid.testInstrumentationRunnerArguments.class=$Class" }

Push-Location $Frontend
try {
    & "$Frontend\gradlew.bat" @gradleArgs --continue
    $exit = $LASTEXITCODE
} finally {
    Pop-Location
}

# --- Collect evidence ----------------------------------------------------------------------
$xmlDir = "$PSScriptRoot\build\outputs\androidTest-results\connected\debug"
Get-ChildItem $xmlDir -Filter *.xml -ErrorAction SilentlyContinue | ForEach-Object {
    $suffix = if ($Label) { "-$Label" } else { "" }
    Copy-Item $_.FullName (Join-Path $Reports "junit\TEST-mobile-$($_.BaseName -replace '^TEST-','' -replace '[^A-Za-z0-9_.-]','_')$suffix.xml")
}
$htmlDir = "$PSScriptRoot\build\reports\androidTests\connected\debug"
if (Test-Path $htmlDir) {
    $dest = if ($Label) { Join-Path $Reports "html\$Label" } else { Join-Path $Reports "html" }
    New-Item -ItemType Directory -Force $dest | Out-Null
    Copy-Item -Recurse -Force "$htmlDir\*" $dest
}
& $Adb pull "$DeviceShots/." (Join-Path $Reports "screenshots") 2>&1 | Out-Null
& $Adb logcat -d -v time "AndroidRuntime:E" "TestRunner:*" "PlayNCodeQA:*" "*:S" > (Join-Path $Reports "logcat$(if ($Label) { "-$Label" }).txt")

# --- Always leave the device clean ---------------------------------------------------------
& $Adb shell svc wifi enable | Out-Null
& $Adb shell svc data enable | Out-Null
& $Adb shell settings put system user_rotation 0 | Out-Null
& $Adb shell settings put system accelerometer_rotation 1 | Out-Null

# --- Summary -------------------------------------------------------------------------------
$tests = 0; $fail = 0; $skip = 0
Get-ChildItem (Join-Path $Reports "junit") -Filter *.xml | ForEach-Object {
    [xml]$x = Get-Content -Encoding UTF8 $_.FullName
    $s = $x.DocumentElement   # <testsuites tests=.. failures=..> (AGP) or <testsuite>
    $tests += [int]$s.GetAttribute("tests"); $fail += [int]$s.GetAttribute("failures") + [int]$s.GetAttribute("errors"); $skip += [int]$s.GetAttribute("skipped")
}
Write-Host ""
Write-Host "Mobile tests: $tests run, $($tests - $fail - $skip) passed, $fail failed, $skip skipped"
Write-Host "Reports: $Reports"
exit $exit
