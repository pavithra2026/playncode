#!/usr/bin/env bash
# Start the PlayNCode API for tests without XAMPP (used by GitHub Actions).
# Needs: php 8.x with pdo_mysql, a MySQL/MariaDB reachable via PLAYNCODE_DB_* env vars.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PORT="${PLAYNCODE_API_PORT:-8080}"
php "$ROOT/backend/setup_db.php"
# Forgot-password emails go to a local fake mail server, never to real people.
export PLAYNCODE_SMTP_URL="${PLAYNCODE_SMTP_URL:-smtp://127.0.0.1:2525}"
nohup python3 "$ROOT/testing/tools/fake_smtp.py" > "$ROOT/testing/backend-harness/fake-smtp.log" 2>&1 &
nohup php -S 0.0.0.0:"$PORT" "$ROOT/testing/backend-harness/router.php" > "$ROOT/testing/backend-harness/php-server.log" 2>&1 &
for i in $(seq 1 30); do
  if curl -fsS "http://localhost:$PORT/playncode_api/" >/dev/null; then echo "API ready on :$PORT"; exit 0; fi
  sleep 1
done
echo "API did not start"; cat "$ROOT/testing/backend-harness/php-server.log"; exit 1
