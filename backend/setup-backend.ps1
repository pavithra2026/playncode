<#
.SYNOPSIS
  Sets up and starts the PlayNCode backend on XAMPP (Windows). Safe to run again at any time.

.DESCRIPTION
  1. Finds XAMPP (default C:\xampp)
  2. Makes Apache listen on port 8080 (the port the app uses)
  3. Links backend\playncode_api into XAMPP's htdocs
  4. Starts MySQL and Apache if they are not already running
  5. Creates/updates the "playncode" database and loads all lessons (user accounts are kept)
  6. Checks http://localhost:8080/playncode_api/ and prints the address a real phone should use

.PARAMETER XamppPath
  XAMPP install folder. Default: C:\xampp

.PARAMETER StartOnly
  Only start MySQL + Apache (skip config and database load). Use this after a reboot.

.PARAMETER AllowPhone
  Also open port 8080 in Windows Firewall so a real phone on the same Wi-Fi can connect.
  Needs an Administrator PowerShell.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File backend\setup-backend.ps1
#>
param(
    [string]$XamppPath = "C:\xampp",
    [switch]$StartOnly,
    [switch]$AllowPhone
)

$ErrorActionPreference = "Stop"
$Port = 8080
$ApiDir = Join-Path $PSScriptRoot "playncode_api"

function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "    OK  $msg" -ForegroundColor Green }
function Warn($msg) { Write-Host "    !!  $msg" -ForegroundColor Yellow }
function Fail($msg) { Write-Host "`nERROR: $msg" -ForegroundColor Red; exit 1 }

function Test-Port([int]$p) { [bool](Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue) }
function Wait-Port([int]$p, [int]$seconds) {
    for ($i = 0; $i -lt $seconds; $i++) { if (Test-Port $p) { return $true }; Start-Sleep 1 }
    return $false
}

# ---------------------------------------------------------------- 1. XAMPP
Step "Looking for XAMPP in $XamppPath"
$httpd  = Join-Path $XamppPath "apache\bin\httpd.exe"
$mysqld = Join-Path $XamppPath "mysql\bin\mysqld.exe"
$php    = Join-Path $XamppPath "php\php.exe"
if (-not ((Test-Path $httpd) -and (Test-Path $mysqld) -and (Test-Path $php))) {
    Fail ("XAMPP was not found in $XamppPath.`n" +
          "Install it first (PHP 8.x), for example:`n" +
          "    winget install --id ApacheFriends.Xampp.8.2 -e`n" +
          "or download it from https://www.apachefriends.org, then run this script again.`n" +
          "Installed somewhere else? Run: setup-backend.ps1 -XamppPath D:\xampp")
}
Ok "XAMPP found"

if (-not $StartOnly) {
    # ------------------------------------------------------------ 2. Apache port
    Step "Configuring Apache to listen on port $Port"
    $conf = Join-Path $XamppPath "apache\conf\httpd.conf"
    $text = Get-Content $conf -Raw
    if ($text -match "(?m)^Listen $Port\s*$") {
        Ok "Apache already uses port $Port"
    } else {
        if (-not (Test-Path "$conf.playncode-backup")) { Copy-Item $conf "$conf.playncode-backup" }
        $text = $text -replace "(?m)^Listen \d+\s*$", "Listen $Port" `
                      -replace "(?m)^ServerName localhost:\d+\s*$", "ServerName localhost:$Port"
        [IO.File]::WriteAllText($conf, $text)   # no BOM: Apache can't read one
        Ok "httpd.conf updated (backup: httpd.conf.playncode-backup)"
    }

    # ------------------------------------------------------------ 2b. Hide server details
    Step "Hiding server version details"
    $hard = Join-Path $XamppPath "apache\conf\extra\playncode.conf"
    [IO.File]::WriteAllText($hard, @'
# Written by PlayNCode backend\setup-backend.ps1
ServerTokens Prod
ServerSignature Off
TraceEnable Off
<Location "/dashboard/phpinfo.php">
    Require all denied
</Location>
'@)
    $text = Get-Content $conf -Raw
    if ($text -match "conf/extra/playncode\.conf") { Ok "Already set" }
    else {
        if (-not (Test-Path "$conf.playncode-backup")) { Copy-Item $conf "$conf.playncode-backup" }
        [IO.File]::WriteAllText($conf, $text.TrimEnd() + "`r`nInclude conf/extra/playncode.conf`r`n")
        Ok "Added conf\extra\playncode.conf"
    }

    # ------------------------------------------------------------ 3. Link API into htdocs
    Step "Publishing the API at http://localhost:$Port/playncode_api/"
    $link = Join-Path $XamppPath "htdocs\playncode_api"
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq "Junction" -and $item.Target -contains $ApiDir) {
            Ok "Already linked to $ApiDir"
        } elseif ($item.LinkType) {
            cmd /c rmdir "$link" | Out-Null
            cmd /c mklink /J "$link" "$ApiDir" | Out-Null
            Ok "Re-linked to $ApiDir"
        } else {
            $backup = "$link.old-" + (Get-Date -Format yyyyMMddHHmmss)
            Rename-Item $link $backup
            cmd /c mklink /J "$link" "$ApiDir" | Out-Null
            Warn "An existing playncode_api folder was moved to $backup"
            Ok "Linked to $ApiDir"
        }
    } else {
        cmd /c mklink /J "$link" "$ApiDir" | Out-Null
        Ok "Linked to $ApiDir"
    }
}

# ---------------------------------------------------------------- 4. Start services
Step "Starting MySQL (port 3306)"
if (Test-Port 3306) { Ok "MySQL is already running" }
else {
    Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=`"$XamppPath\mysql\bin\my.ini`"", "--standalone" `
        -WorkingDirectory (Join-Path $XamppPath "mysql") -WindowStyle Hidden
    if (Wait-Port 3306 30) { Ok "MySQL started" }
    else { Fail "MySQL did not start. Open $XamppPath\xampp-control.exe and press Start next to MySQL to see the error." }
}

Step "Starting Apache (port $Port)"
$apacheRunning = Get-Process httpd -ErrorAction SilentlyContinue
if ($apacheRunning -and (Test-Port $Port)) { Ok "Apache is already running" }
else {
    if ($apacheRunning) { $apacheRunning | Stop-Process -Force; Start-Sleep 2 }   # restart to pick up config
    if (Test-Port $Port) {
        $owner = (Get-Process -Id (Get-NetTCPConnection -State Listen -LocalPort $Port)[0].OwningProcess).ProcessName
        Fail "Port $Port is already used by '$owner'. Stop that program, or change playncode.apiPort and Listen to a free port."
    }
    Start-Process -FilePath $httpd -WorkingDirectory (Join-Path $XamppPath "apache") -WindowStyle Hidden
    if (Wait-Port $Port 20) { Ok "Apache started" }
    else { Fail "Apache did not start. Check $XamppPath\apache\logs\error.log" }
}

# ---------------------------------------------------------------- 5. Database
if (-not $StartOnly) {
    Step "Creating the database and loading lessons"
    & $php (Join-Path $PSScriptRoot "setup_db.php")
    if ($LASTEXITCODE -ne 0) { Fail "Database setup failed (see message above)." }
}

# ---------------------------------------------------------------- 6. Firewall (optional)
if ($AllowPhone) {
    Step "Allowing port $Port through Windows Firewall"
    $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator)
    if (-not $isAdmin) { Warn "Skipped: run PowerShell as Administrator to add the firewall rule." }
    elseif (Get-NetFirewallRule -DisplayName "PlayNCode API $Port" -ErrorAction SilentlyContinue) { Ok "Rule already exists" }
    else {
        New-NetFirewallRule -DisplayName "PlayNCode API $Port" -Direction Inbound -Protocol TCP -LocalPort $Port `
            -Action Allow -Profile Private | Out-Null
        Ok "Firewall rule added (private networks only)"
    }
}

# ---------------------------------------------------------------- 7. Health check
Step "Checking the API"
try {
    $health = Invoke-RestMethod "http://localhost:$Port/playncode_api/" -TimeoutSec 10
    Ok ("API is up: {0} lessons, {1} quiz questions, {2} coding exercises" -f `
        $health.counts.lessons, $health.counts.quiz_questions, $health.counts.coding_questions)
} catch {
    Fail "The API did not answer at http://localhost:$Port/playncode_api/ ($($_.Exception.Message))"
}

$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' -and $_.PrefixOrigin -ne 'WellKnown' } |
    Select-Object -ExpandProperty IPAddress
Write-Host "`nBackend is ready." -ForegroundColor Green
Write-Host "  Emulator : playncode.apiHost=10.0.2.2   (default in frontend\local.properties)"
if ($ips) { Write-Host ("  Phone    : playncode.apiHost={0}   (same Wi-Fi; run once with -AllowPhone as Administrator)" -f ($ips -join "  or  ")) }
Write-Host "  Browser  : http://localhost:$Port/playncode_api/"
Write-Host "After a reboot, start it again with:  backend\start-backend.bat`n"
