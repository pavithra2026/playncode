<#
.SYNOPSIS
  Runs the PlayNCode k6 performance suite with one load profile and collects the reports.

.DESCRIPTION
  * Default profile is "smoke" (1-3 virtual users, 40 s per script).
  * Profiles marked requiresConfirm in scenarios/profiles.json (stress, spike, soak, breakpoint,
    scalability, recovery) are REFUSED unless -Confirm is given.
  * Targets must be local (k6 scripts refuse non-local URLs unless ALLOW_REMOTE=1).
  * Starts the website preview on WEB_BASE's port if web-pages is selected and nothing is listening
    there, and stops only the process it started.
  * Samples httpd/mysqld CPU & memory during the run (tools/resource-monitor.ps1).
  * Deletes the perf-...@playncode.test accounts afterwards unless -SkipCleanup.
  Reports: testing/performance/reports/ (junit-<script>-<profile>.xml, <script>-<profile>.md / -summary.json,
  SUMMARY-<profile>.md, resources-<profile>.md, junit-resources-<profile>.xml).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1
  powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1 -Profile load -Scripts api-login,api-lessons
  powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1 -Profile stress -Confirm -Scripts api-mixed-workload
#>
param(
  [Alias('Profile')][string]$LoadProfile = 'smoke',
  [switch]$Confirm,
  [string[]]$Scripts = @(),
  [string]$ApiBase = $(if ($env:API_BASE) { $env:API_BASE } else { 'http://localhost:8080/playncode_api' }),
  [string]$WebBase = $(if ($env:WEB_BASE) { $env:WEB_BASE } else { 'http://localhost:4174' }),
  [switch]$SkipCleanup,
  [switch]$NoMonitor
)
$ErrorActionPreference = 'Stop'
$PerfDir = $PSScriptRoot
$Root = (Resolve-Path (Join-Path $PerfDir '..\..')).Path
$Reports = Join-Path $PerfDir 'reports'
$Raw = Join-Path $Reports 'raw'
New-Item -ItemType Directory -Force -Path $Raw | Out-Null

# --- k6 --------------------------------------------------------------------------------------
$k6 = (Get-Command k6 -ErrorAction SilentlyContinue).Source
foreach ($c in @("$env:ProgramFiles\k6\k6.exe", "$env:LOCALAPPDATA\Microsoft\WinGet\Links\k6.exe")) { if (-not $k6 -and (Test-Path $c)) { $k6 = $c } }
if (-not $k6) { throw "k6 not found. Install: winget install --id GrafanaLabs.k6 -e" }

# --- profile safety gate ---------------------------------------------------------------------------
$profiles = Get-Content -Raw (Join-Path $PerfDir 'scenarios\profiles.json') | ConvertFrom-Json
$LoadProfile = $LoadProfile.ToLower()
$p = $profiles.$LoadProfile
if (-not $p -or $LoadProfile.StartsWith('_')) { throw "Unknown profile '$LoadProfile'" }
if ($p.requiresConfirm -and -not $Confirm) {
  Write-Host "Profile '$LoadProfile' ($($p.description)) is a heavy profile (up to $($p.maxVUs) virtual users)." -ForegroundColor Yellow
  Write-Host "Refusing to run it without -Confirm. Run it only on a machine you own that is otherwise idle." -ForegroundColor Yellow
  exit 2
}

# --- scripts ---------------------------------------------------------------------------------------
$all = Get-ChildItem (Join-Path $PerfDir 'scripts') -Filter *.js | ForEach-Object { $_.BaseName }
if ($Scripts.Count -eq 0) { $Scripts = $all } else { $Scripts = $Scripts | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() -replace '\.js$', '' } }
foreach ($s in $Scripts) { if ($all -notcontains $s) { throw "Unknown script '$s'. Known: $($all -join ', ')" } }

try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 "$ApiBase/" | Out-Null } catch { throw "API not reachable at $ApiBase/ - start XAMPP (Apache + MySQL) first" }

# --- website preview (only if needed and not already running) ---------------------------------------
$webProc = $null
if ($Scripts -contains 'web-pages') {
  $up = $true
  try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 "$WebBase/" | Out-Null } catch { $up = $false }
  if (-not $up) {
    $port = ([uri]$WebBase).Port
    if (-not (Test-Path (Join-Path $Root 'website\dist\index.html'))) { & npm.cmd --prefix (Join-Path $Root 'website') run build }
    Write-Host "Starting website preview on port $port"
    $webProc = Start-Process -FilePath 'npm.cmd' -ArgumentList @('--prefix', (Join-Path $Root 'website'), 'run', 'preview', '--', '--port', "$port", '--strictPort', '--host', '127.0.0.1', '--bypass-lock') -PassThru -WindowStyle Hidden
    for ($i = 0; $i -lt 30; $i++) { Start-Sleep 1; try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 "$WebBase/" | Out-Null; break } catch {} }
  }
}

# --- resource monitor ---------------------------------------------------------------------------------
$stopFile = Join-Path $env:TEMP "playncode-perf-monitor-$PID.stop"
Remove-Item $stopFile -ErrorAction SilentlyContinue
$mon = $null
if (-not $NoMonitor) {
  $csv = Join-Path $Reports "resources-$LoadProfile.csv"
  $mon = Start-Process powershell -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $PerfDir 'tools\resource-monitor.ps1'), '-OutFile', $csv, '-StopFile', $stopFile) -PassThru -WindowStyle Hidden
}

$runId = (Get-Date -Format 'MMddHHmmss')
$results = @()
Push-Location $Root
$ErrorActionPreference = 'Continue' # k6 writes threshold failures to stderr; that must not abort the run
try {
  foreach ($s in $Scripts) {
    Write-Host "=== k6 $s (profile $LoadProfile, run $runId)" -ForegroundColor Cyan
    $log = Join-Path $Raw "$s-$LoadProfile.log"
    & $k6 run --quiet --no-color --log-output=stdout -e "PROFILE=$LoadProfile" -e "RUN_ID=$runId" -e "API_BASE=$ApiBase" -e "WEB_BASE=$WebBase" `
      -e "REPORT_DIR=testing/performance/reports" "testing/performance/scripts/$s.js" 2>&1 | Tee-Object -FilePath $log | Out-Host
    $results += [pscustomobject]@{ Script = $s; ExitCode = $LASTEXITCODE }
  }
} finally {
  Pop-Location
  if ($mon) { New-Item -ItemType File -Path $stopFile -Force | Out-Null; $mon.WaitForExit(15000) | Out-Null; Remove-Item $stopFile -ErrorAction SilentlyContinue }
  if ($webProc) { & taskkill.exe /PID $webProc.Id /T /F | Out-Null }
}

# --- reports & cleanup -----------------------------------------------------------------------------
$py = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $py -or $py -like '*WindowsApps*') { if (Test-Path 'C:\Python313\python.exe') { $py = 'C:\Python313\python.exe' } }
if ($py) {
  if (-not $NoMonitor) { & $py (Join-Path $PerfDir 'tools\analyze_resources.py') $LoadProfile | Out-Host }
  & $py (Join-Path $PerfDir 'tools\aggregate_reports.py') $LoadProfile | Out-Null
  Write-Host "Summary: $(Join-Path $Reports "SUMMARY-$LoadProfile.md")"
}
if (-not $SkipCleanup) { & (Join-Path $PerfDir 'tools\cleanup-perf-users.ps1') }

$results | Format-Table -AutoSize | Out-Host
# k6 exit code 99 = thresholds crossed (real failures), other non-zero = script/setup error.
if ($results | Where-Object { $_.ExitCode -ne 0 }) { exit 1 } else { exit 0 }
