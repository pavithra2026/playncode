#!/usr/bin/env bash
# MobSF static analysis of the debug APK via the MobSF REST API (Docker).
# NOT executed on the dev PC (no Docker). Usage: run-mobsf.sh [path/to/app-debug.apk]
# Output: reports/raw/mobsf-report.json and reports/mobsf-scorecard.json
set -euo pipefail
. "$(dirname "$0")/_common.sh"
command -v docker >/dev/null 2>&1 || { log "docker not installed - MobSF skipped (manual case SEC-275)"; exit 3; }
APK="${1:-$ROOT/frontend/app/build/outputs/apk/debug/app-debug.apk}"
[ -f "$APK" ] || { log "APK not found: $APK (cd frontend; ./gradlew assembleDebug)"; exit 2; }
KEY="$(python3 -c 'import secrets;print(secrets.token_hex(32))')"   # throwaway key for this container only
NAME="playncode-mobsf-$$"
docker run -d --rm --name "$NAME" -p 8000:8000 -e MOBSF_API_KEY="$KEY" opensecurity/mobile-security-framework-mobsf:latest >/dev/null
trap 'docker stop "$NAME" >/dev/null 2>&1 || true' EXIT
for i in $(seq 1 90); do curl -fs http://localhost:8000/login/ >/dev/null 2>&1 && break; sleep 2; done
log "uploading $(basename "$APK")"
HASH="$(curl -fsS -H "Authorization: $KEY" -F "file=@$APK" http://localhost:8000/api/v1/upload | python3 -c 'import json,sys;print(json.load(sys.stdin)["hash"])')"
log "scanning $HASH"
curl -fsS -H "Authorization: $KEY" --data "hash=$HASH" http://localhost:8000/api/v1/scan >/dev/null
curl -fsS -H "Authorization: $KEY" --data "hash=$HASH" http://localhost:8000/api/v1/report_json -o "$RAW/mobsf-report.json"
curl -fsS -H "Authorization: $KEY" --data "hash=$HASH" http://localhost:8000/api/v1/scorecard -o "$SEC/reports/mobsf-scorecard.json" || true
log "MobSF report: $RAW/mobsf-report.json (contains decompiled strings - kept in raw/, git-ignored)"
