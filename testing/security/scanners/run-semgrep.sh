#!/usr/bin/env bash
# Semgrep SAST: OWASP Top 10 + PHP + Java + TypeScript + secrets registry packs and the project rules.
# Output: reports/raw/semgrep.json and reports/raw/semgrep.sarif
# Set SEMGREP_OFFLINE=1 to run only the local project rules (no download from semgrep.dev).
set -uo pipefail
. "$(dirname "$0")/_common.sh"
SEMGREP="$(find_tool semgrep)" || { log "semgrep not installed (pip install semgrep) - skipped"; exit 3; }
# On Windows the semgrep launcher needs pysemgrep on PATH
export PATH="$(dirname "$SEMGREP"):$PATH" PYTHONIOENCODING=utf-8 PYTHONUTF8=1

configs=()
while IFS= read -r line; do
  line="${line%%#*}"; line="$(echo "$line" | tr -d '[:space:]')"
  [ -z "$line" ] && continue
  if [ "${SEMGREP_OFFLINE:-0}" = "1" ] && [[ "$line" == p/* ]]; then continue; fi
  configs+=(--config "$line")
done < "$CONF/semgrep-rules.txt"

cd "$ROOT"
EXCL=(--exclude node_modules --exclude build --exclude .gradle --exclude .idea --exclude website/dist --exclude testing/security/reports --exclude "*.min.js")
log "semgrep ${configs[*]}"
"$SEMGREP" scan --metrics=off "${configs[@]}" "${EXCL[@]}" --json --output "$RAW/semgrep.json" --sarif-output "$RAW/semgrep.sarif" --quiet .
rc=$?
log "semgrep exit code $rc (1 = findings present)"
[ $rc -le 1 ] && exit 0 || exit $rc
