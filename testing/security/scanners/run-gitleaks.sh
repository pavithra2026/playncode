#!/usr/bin/env bash
# gitleaks secret scan of the working tree AND the full git history. Always --redact.
# Output: reports/raw/gitleaks-dir.json, reports/raw/gitleaks-history.json (secret values redacted)
set -uo pipefail
. "$(dirname "$0")/_common.sh"
GITLEAKS="$(find_tool gitleaks)" || { log "gitleaks not installed - skipped"; exit 3; }
cd "$ROOT"
CFG="$CONF/.gitleaks.toml"
log "gitleaks dir (working tree)"
"$GITLEAKS" dir . --config "$CFG" --redact --no-banner --exit-code 0 -f json -r "$RAW/gitleaks-dir.json" || exit $?
log "gitleaks git (all history)"
"$GITLEAKS" git . --config "$CFG" --redact --no-banner --exit-code 0 --log-opts="--all" -f json -r "$RAW/gitleaks-history.json" || exit $?
"$GITLEAKS" git . --config "$CFG" --redact --no-banner --exit-code 0 --log-opts="--all" -f sarif -r "$RAW/gitleaks-history.sarif" >/dev/null 2>&1 || true
