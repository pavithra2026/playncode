<#
.SYNOPSIS
  Samples CPU / memory / handles of the PlayNCode server processes (Apache httpd, MySQL/MariaDB mysqld)
  and MySQL Threads_connected while a k6 run is in progress. Writes a CSV for analyze_resources.py.

.DESCRIPTION
  Windows/XAMPP only (on CI the runner skips it). Read-only: it never changes a process or setting.
  The sampler stops when -StopFile appears or after -MaxMinutes.
  NOTE: the numbers are for the whole process, so anything else using the same Apache/MySQL at the
  same time (other test suites, the Android emulator) is included.

.EXAMPLE
  powershell -File testing/performance/tools/resource-monitor.ps1 -OutFile testing/performance/reports/resources-smoke.csv -StopFile $env:TEMP\stop-monitor
#>
param(
  [Parameter(Mandatory = $true)][string]$OutFile,
  [string]$StopFile = "",
  [int]$IntervalSeconds = 2,
  [int]$MaxMinutes = 90,
  [string]$MySql = "C:\xampp\mysql\bin\mysql.exe"
)
$ErrorActionPreference = 'SilentlyContinue'
"timestamp,process,cpu_seconds,working_set_mb,private_mb,handles,threads,process_count,mysql_threads_connected,logical_cpus" | Out-File -FilePath $OutFile -Encoding ascii
$cpus = [Environment]::ProcessorCount
$deadline = (Get-Date).AddMinutes($MaxMinutes)
while ((Get-Date) -lt $deadline) {
  if ($StopFile -and (Test-Path $StopFile)) { break }
  $ts = (Get-Date).ToString('o')
  $threadsConnected = ''
  if (Test-Path $MySql) {
    $out = & $MySql -uroot -N -B -e "SHOW GLOBAL STATUS LIKE 'Threads_connected'" 2>$null
    if ($out) { $threadsConnected = ($out -split "\s+")[1] }
  }
  foreach ($name in @('httpd', 'mysqld')) {
    $ps = @(Get-Process -Name $name -ErrorAction SilentlyContinue)
    if ($ps.Count -eq 0) { continue }
    $cpu = ($ps | Measure-Object -Property CPU -Sum).Sum
    $ws = ($ps | Measure-Object -Property WorkingSet64 -Sum).Sum / 1MB
    $pm = ($ps | Measure-Object -Property PrivateMemorySize64 -Sum).Sum / 1MB
    $h = ($ps | Measure-Object -Property HandleCount -Sum).Sum
    $t = ($ps | ForEach-Object { $_.Threads.Count } | Measure-Object -Sum).Sum
    $tc = if ($name -eq 'mysqld') { $threadsConnected } else { '' }
    [string]::Format([Globalization.CultureInfo]::InvariantCulture, "{0},{1},{2:F3},{3:F1},{4:F1},{5},{6},{7},{8},{9}", $ts, $name, $cpu, $ws, $pm, $h, $t, $ps.Count, $tc, $cpus) | Out-File -FilePath $OutFile -Append -Encoding ascii
  }
  Start-Sleep -Seconds $IntervalSeconds
}
