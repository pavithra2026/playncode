#!/usr/bin/env bash
# Trivy filesystem scan (vulnerabilities in lockfiles, secrets, IaC/Dockerfile/YAML misconfigurations).
# Output: reports/raw/trivy.json (+ trivy.sarif)
set -uo pipefail
. "$(dirname "$0")/_common.sh"
TRIVY="$(find_tool trivy)" || { log "trivy not installed - skipped"; exit 3; }
cd "$ROOT"
log "trivy fs (config testing/security/configurations/trivy.yaml)"
"$TRIVY" fs --config "$CONF/trivy.yaml" --output "$RAW/trivy.json" . || exit $?
"$TRIVY" fs --config "$CONF/trivy.yaml" --format sarif --output "$RAW/trivy.sarif" --skip-db-update . >/dev/null 2>&1 || true
log "trivy report: $RAW/trivy.json"
