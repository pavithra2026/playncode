#!/usr/bin/env bash
# Runs the PlayNCode k6 performance suite with one load profile (Linux/macOS/CI/Git Bash).
#
#   testing/performance/run-performance-tests.sh [profile] [--confirm] [--scripts a,b] [--skip-cleanup]
#
# Default profile: smoke (1-3 virtual users, 40 s per script). stress, spike, soak, breakpoint,
# scalability and recovery are refused unless --confirm is given. The resource monitor is
# Windows-only and is not used here. Env: API_BASE, WEB_BASE, MYSQL_CMD, PLAYNCODE_DB_*.
set -uo pipefail
PERF="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$PERF/../.." && pwd)"
PROFILE="smoke"; CONFIRM=0; SCRIPTS=""; CLEANUP=1
while [ $# -gt 0 ]; do
  case "$1" in
    --confirm) CONFIRM=1 ;;
    --scripts) SCRIPTS="$2"; shift ;;
    --scripts=*) SCRIPTS="${1#*=}" ;;
    --skip-cleanup) CLEANUP=0 ;;
    -h|--help) sed -n 2,9p "$0"; exit 0 ;;
    *) PROFILE="$1" ;;
  esac
  shift
done
API_BASE="${API_BASE:-http://localhost:8080/playncode_api}"
WEB_BASE="${WEB_BASE:-http://localhost:4174}"
PY="$(command -v python3 || command -v python)"
K6="$(command -v k6 || true)"
[ -z "$K6" ] && [ -x "/c/Program Files/k6/k6.exe" ] && K6="/c/Program Files/k6/k6.exe"
[ -z "$K6" ] && { echo "k6 not found (https://grafana.com/docs/k6/latest/set-up/install-k6/)"; exit 1; }

NEEDS_CONFIRM="$("$PY" -c "import json,sys;p=json.load(open(sys.argv[1]))
n=sys.argv[2]
print('unknown' if n not in p or n.startswith('_') else ('yes' if p[n].get('requiresConfirm') else 'no'))" "$PERF/scenarios/profiles.json" "$PROFILE")"
[ "$NEEDS_CONFIRM" = "unknown" ] && { echo "Unknown profile '$PROFILE'"; exit 2; }
if [ "$NEEDS_CONFIRM" = "yes" ] && [ $CONFIRM -eq 0 ]; then
  echo "Profile '$PROFILE' is a heavy profile - refusing without --confirm. Run it only against a system you own that is otherwise idle."
  exit 2
fi

if [ -z "$SCRIPTS" ]; then
  SCRIPTS="$(cd "$PERF/scripts" && ls *.js | sed 's/\.js$//' | tr '\n' ',')"
fi
curl -fsS -m 5 "$API_BASE/" >/dev/null || { echo "API not reachable at $API_BASE/"; exit 1; }

mkdir -p "$PERF/reports/raw"
RUN_ID="$(date +%m%d%H%M%S)"
FAILED=0
cd "$ROOT"
IFS=',' read -ra LIST <<< "$SCRIPTS"
for s in "${LIST[@]}"; do
  s="${s%.js}"; [ -z "$s" ] && continue
  echo "=== k6 $s (profile $PROFILE, run $RUN_ID)"
  "$K6" run --quiet --no-color --log-output=stdout -e PROFILE="$PROFILE" -e RUN_ID="$RUN_ID" -e API_BASE="$API_BASE" -e WEB_BASE="$WEB_BASE" \
    -e REPORT_DIR=testing/performance/reports "testing/performance/scripts/$s.js" 2>&1 | tee "$PERF/reports/raw/$s-$PROFILE.log"
  rc=${PIPESTATUS[0]}
  echo "exit code $rc"
  [ "$rc" -ne 0 ] && FAILED=1
done
"$PY" "$PERF/tools/aggregate_reports.py" "$PROFILE" >/dev/null && echo "Summary: $PERF/reports/SUMMARY-$PROFILE.md"
[ $CLEANUP -eq 1 ] && { "$PERF/tools/cleanup-perf-users.sh" || echo "cleanup failed - run tools/cleanup-perf-users.sql manually"; }
exit $FAILED
