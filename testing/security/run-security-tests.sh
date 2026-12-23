#!/usr/bin/env bash
# Run the PlayNCode security suite: available scanners first, then the pytest suite (which also gates
# on the scanner reports). Reports go to testing/security/reports/.
#
#   testing/security/run-security-tests.sh              # everything available
#   SKIP_SCANNERS=1 testing/security/run-security-tests.sh   # pytest only
#   RUN_ZAP=1 testing/security/run-security-tests.sh    # also ZAP baseline (needs Docker)
#
# Env: PLAYNCODE_API_BASE (default http://localhost:8080/playncode_api), PYTHON (default python3/python)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
REPORTS="$HERE/reports"
mkdir -p "$REPORTS/raw"
PY="${PYTHON:-}"
if [ -z "$PY" ]; then  # skip the Windows Store "python3" stub, which exists but does not run
  for c in python3 python; do "$c" -c "import pytest" >/dev/null 2>&1 && { PY="$c"; break; }; done
fi
[ -n "$PY" ] || { echo "Python with pytest not found (pip install -r testing/security/requirements.txt)"; exit 2; }
export PYTHONIOENCODING=utf-8 PYTHONUTF8=1

declare -A status
run() { local name="$1"; shift; "$@"; local rc=$?; case $rc in 0) status[$name]="ran";; 3) status[$name]="skipped (tool missing)";; *) status[$name]="error rc=$rc";; esac; }

if [ "${SKIP_SCANNERS:-0}" != "1" ]; then
  run semgrep  bash "$HERE/scanners/run-semgrep.sh"
  run trivy    bash "$HERE/scanners/run-trivy.sh"
  run gitleaks bash "$HERE/scanners/run-gitleaks.sh"
  run npm-audit bash "$HERE/scanners/run-npm-audit.sh"
  if [ "${RUN_ZAP:-0}" = "1" ]; then
    run zap-api bash "$HERE/scanners/run-zap-baseline.sh" api
    [ -n "${PLAYNCODE_WEB_URL:-}" ] && run zap-website bash "$HERE/scanners/run-zap-baseline.sh" website
  fi
  "$PY" "$HERE/scanners/summarize_reports.py"
fi

cd "$HERE"
"$PY" -m pytest tests -p no:cacheprovider \
  --junitxml="$REPORTS/junit.xml" --html="$REPORTS/security-report.html" --self-contained-html \
  -o junit_suite_name=playncode-security -rfEs "$@"
rc=$?

echo
echo "=== scanner status ==="
for k in "${!status[@]}"; do echo "  $k: ${status[$k]}"; done
echo "pytest exit code: $rc  (1 = some tests failed - confirmed findings are expected to fail, see reports/FINDINGS.md)"
echo "JUnit: $REPORTS/junit.xml   HTML: $REPORTS/security-report.html   Scanners: $REPORTS/scanner-summary.md"
exit $rc
