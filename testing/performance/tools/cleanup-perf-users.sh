#!/usr/bin/env bash
# Deletes the load-test accounts (email LIKE 'perf-%@playncode.test') created by the k6 scripts.
# Touches no other rows. Uses PLAYNCODE_DB_* like the API (defaults: 127.0.0.1 / root / no password / playncode).
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
MYSQL="${MYSQL_CMD:-mysql}"
ARGS=(-h "${PLAYNCODE_DB_HOST:-127.0.0.1}" -P "${PLAYNCODE_DB_PORT:-3306}" -u "${PLAYNCODE_DB_USER:-root}" -t)
if [ -n "${PLAYNCODE_DB_PASS:-}" ]; then ARGS+=("--password=${PLAYNCODE_DB_PASS}"); fi
"$MYSQL" "${ARGS[@]}" "${PLAYNCODE_DB_NAME:-playncode}" < "$DIR/cleanup-perf-users.sql"
