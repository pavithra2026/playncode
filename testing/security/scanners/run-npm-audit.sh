#!/usr/bin/env bash
# npm audit of the website dependencies (reads website/package-lock.json; queries the npm registry advisory API).
# Output: reports/raw/npm-audit.json
set -uo pipefail
. "$(dirname "$0")/_common.sh"
command -v npm >/dev/null 2>&1 || { log "npm not installed - skipped"; exit 3; }
cd "$ROOT/website"
log "npm audit --json (website)"
npm audit --json > "$RAW/npm-audit.json"
rc=$?
log "npm audit exit code $rc (non-zero = vulnerabilities found)"
exit 0
