#!/usr/bin/env bash
# OWASP ZAP baseline (PASSIVE) scan in Docker. Needs Docker - runs in GitHub Actions; not available on the dev PC.
#   run-zap-baseline.sh api      -> scans $PLAYNCODE_API_BASE (default http://localhost:8080/playncode_api/)
#   run-zap-baseline.sh website  -> scans $PLAYNCODE_WEB_URL  (default http://localhost:4173/)
# Only ever point it at the LOCAL PlayNCode services. Output: reports/zap-<target>.{html,json,md}
set -uo pipefail
. "$(dirname "$0")/_common.sh"
command -v docker >/dev/null 2>&1 || { log "docker not installed - ZAP baseline skipped (runs in CI)"; exit 3; }
target="${1:-api}"
case "$target" in
  api)     url="${PLAYNCODE_API_BASE:-http://localhost:8080/playncode_api}/" ;;
  website) url="${PLAYNCODE_WEB_URL:-http://localhost:4173/}" ;;
  *) echo "usage: $0 api|website"; exit 2 ;;
esac
case "$url" in http://localhost*|http://127.0.0.1*) ;; *) echo "refusing to scan non-local target $url"; exit 2 ;; esac
# From inside the container the host is reachable via host networking (Linux) or host.docker.internal.
net=(--network host)
if [ "$(uname -s)" != "Linux" ]; then net=(--add-host host.docker.internal:host-gateway); url="${url/localhost/host.docker.internal}"; url="${url/127.0.0.1/host.docker.internal}"; fi
OUT="$SEC/reports"
cp "$CONF/zap-baseline.conf" "$OUT/zap-baseline.conf"
log "ZAP baseline -> $url"
docker run --rm "${net[@]}" -v "$OUT:/zap/wrk:rw" -t zaproxy/zap-stable \
  zap-baseline.py -t "$url" -c zap-baseline.conf -r "zap-$target.html" -J "zap-$target.json" -w "zap-$target.md" -I -m 2
rc=$?
rm -f "$OUT/zap-baseline.conf"
log "ZAP exit code $rc (-I: warnings do not fail; FAIL rules do)"
exit $rc
