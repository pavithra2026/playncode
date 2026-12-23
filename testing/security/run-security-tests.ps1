<#
.SYNOPSIS
  Run the PlayNCode security suite on Windows: available scanners first, then the pytest suite.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File testing\security\run-security-tests.ps1
  powershell -ExecutionPolicy Bypass -File testing\security\run-security-tests.ps1 -SkipScanners
.NOTES
  API base: $env:PLAYNCODE_API_BASE (default http://localhost:8080/playncode_api)
  ZAP and MobSF need Docker and are run by the CI workflow (see README.md).
#>
param(
    [switch]$SkipScanners,
    [string]$Python = "python"
)
$ErrorActionPreference = "Continue"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = (Resolve-Path (Join-Path $Here "..\..")).Path
$Reports = Join-Path $Here "reports"
$Raw = Join-Path $Reports "raw"
$Conf = Join-Path $Here "configurations"
New-Item -ItemType Directory -Force $Raw | Out-Null
$env:PYTHONIOENCODING = "utf-8"
$env:PYTHONUTF8 = "1"
$status = [ordered]@{}

function Find-Tool([string]$name) {
    $cmd = Get-Command $name -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $candidates = @(
        (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Links\$name.exe")
    ) + @(Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Filter "$name.exe" -Recurse -ErrorAction SilentlyContinue | ForEach-Object FullName) `
      + @(Get-ChildItem (Join-Path $env:APPDATA "Python") -Filter "$name.exe" -Recurse -ErrorAction SilentlyContinue | ForEach-Object FullName)
    foreach ($c in $candidates) { if ($c -and (Test-Path $c)) { return $c } }
    return $null
}

Push-Location $Root
try {
    if (-not $SkipScanners) {
        # --- Semgrep
        $semgrep = Find-Tool "semgrep"
        if ($semgrep) {
            $env:PATH = (Split-Path $semgrep) + ";" + $env:PATH   # semgrep.exe needs pysemgrep on PATH
            $cfg = @()
            foreach ($l in Get-Content (Join-Path $Conf "semgrep-rules.txt")) {
                $l = ($l -split "#")[0].Trim(); if ($l) { $cfg += @("--config", $l) }
            }
            & $semgrep scan --metrics=off @cfg --exclude node_modules --exclude build --exclude .gradle --exclude .idea `
                --exclude website/dist --exclude testing/security/reports --json --output "$Raw\semgrep.json" --sarif-output "$Raw\semgrep.sarif" --quiet .
            $status["semgrep"] = if ($LASTEXITCODE -le 1) { "ran" } else { "error rc=$LASTEXITCODE" }
        } else { $status["semgrep"] = "skipped (python -m pip install --user semgrep)" }

        # --- Trivy
        $trivy = Find-Tool "trivy"
        if ($trivy) {
            & $trivy fs --config "$Conf\trivy.yaml" --output "$Raw\trivy.json" .
            $status["trivy"] = if ($LASTEXITCODE -eq 0) { "ran" } else { "error rc=$LASTEXITCODE" }
        } else { $status["trivy"] = "skipped (winget install AquaSecurity.Trivy)" }

        # --- gitleaks (working tree + full history, redacted)
        $gitleaks = Find-Tool "gitleaks"
        if ($gitleaks) {
            & $gitleaks dir . --config "$Conf\.gitleaks.toml" --redact --no-banner --exit-code 0 -f json -r "$Raw\gitleaks-dir.json"
            & $gitleaks git . --config "$Conf\.gitleaks.toml" --redact --no-banner --exit-code 0 --log-opts="--all" -f json -r "$Raw\gitleaks-history.json"
            $status["gitleaks"] = if ($LASTEXITCODE -eq 0) { "ran" } else { "error rc=$LASTEXITCODE" }
        } else { $status["gitleaks"] = "skipped (winget install Gitleaks.Gitleaks)" }

        # --- npm audit
        if (Get-Command npm -ErrorAction SilentlyContinue) {
            Push-Location (Join-Path $Root "website")
            cmd /c "npm audit --json > `"$Raw\npm-audit.json`""
            Pop-Location
            $status["npm-audit"] = "ran"
        } else { $status["npm-audit"] = "skipped (npm missing)" }

        $status["zap-baseline"] = "not run locally (needs Docker) - runs in GitHub Actions"
        $status["mobsf"] = "manual (needs Docker) - scanners/run-mobsf.sh"
        & $Python (Join-Path $Here "scanners\summarize_reports.py")
    }

    Push-Location $Here
    & $Python -m pytest tests -p no:cacheprovider --junitxml="$Reports\junit.xml" --html="$Reports\security-report.html" `
        --self-contained-html -o junit_suite_name=playncode-security -rfEs @args
    $rc = $LASTEXITCODE
    Pop-Location
}
finally { Pop-Location }

Write-Host ""
Write-Host "=== scanner status ==="
$status.GetEnumerator() | ForEach-Object { Write-Host ("  {0}: {1}" -f $_.Key, $_.Value) }
Write-Host "pytest exit code: $rc (1 = some tests failed; confirmed findings fail by design - see reports\FINDINGS.md)"
Write-Host "JUnit: $Reports\junit.xml  HTML: $Reports\security-report.html  Scanners: $Reports\scanner-summary.md"
exit $rc
