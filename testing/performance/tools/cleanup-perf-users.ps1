<#
.SYNOPSIS
  Deletes the load-test accounts (email LIKE 'perf-%@playncode.test') created by the k6 scripts.
  Touches no other rows. Uses XAMPP's mysql client by default.
#>
param(
  [string]$MySql = $(if ($env:MYSQL_CMD) { $env:MYSQL_CMD } else { "C:\xampp\mysql\bin\mysql.exe" }),
  [string]$DbHost = $(if ($env:PLAYNCODE_DB_HOST) { $env:PLAYNCODE_DB_HOST } else { "127.0.0.1" }),
  [string]$DbUser = $(if ($env:PLAYNCODE_DB_USER) { $env:PLAYNCODE_DB_USER } else { "root" }),
  [string]$DbName = $(if ($env:PLAYNCODE_DB_NAME) { $env:PLAYNCODE_DB_NAME } else { "playncode" })
)
$sql = Join-Path $PSScriptRoot "cleanup-perf-users.sql"
if (-not (Test-Path $MySql)) { Write-Warning "mysql client not found at $MySql - run $sql manually"; exit 1 }
$mysqlArgs = @("-h", $DbHost, "-u", $DbUser, "-t")
if ($env:PLAYNCODE_DB_PASS) { $mysqlArgs += "--password=$($env:PLAYNCODE_DB_PASS)" }
$mysqlArgs += $DbName
Get-Content -Raw $sql | & $MySql @mysqlArgs
exit $LASTEXITCODE
