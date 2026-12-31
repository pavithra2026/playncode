#!/usr/bin/env bash
# Runs the PlayNCode Espresso suite (:mobile-tests) on the connected emulator (CI / Linux / macOS)
# and collects JUnit XML, HTML report, failure screenshots and logcat into testing/mobile/reports.
#
# Env vars:
#   API_BASE     API URL as seen from the device   (default http://10.0.2.2:8080/playncode_api/)
#   HOST_API     API URL as seen from this machine (default http://localhost:8080/playncode_api/)
#   TEST_CLASS   optional class filter, e.g. com.example.playncode.qa.tests.LoginTest
#   RUN_JDOODLE  "true" to let the coding test call JDoodle (uses quota)
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
REPORTS="$HERE/reports"
PKG=com.example.playncode
DEVICE_SHOTS="/sdcard/Android/data/$PKG/files/qa-screenshots"
API_BASE="${API_BASE:-http://10.0.2.2:8080/playncode_api/}"
HOST_API="${HOST_API:-http://localhost:8080/playncode_api/}"
ADB="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}/platform-tools/adb"
command -v "$ADB" >/dev/null 2>&1 || ADB=adb

# --- Pre-flight ---
if ! "$ADB" devices | grep -qE $'\tdevice$'; then
  echo "No device/emulator connected (adb devices)"; exit 2
fi
if ! curl -fsS --max-time 10 "$HOST_API" >/dev/null; then
  echo "Backend not reachable at $HOST_API (start it with testing/backend-harness/start-backend.sh)"; exit 2
fi
echo "Device and API ($HOST_API) are ready"

rm -rf "$REPORTS/junit" "$REPORTS/html" "$REPORTS/screenshots"
mkdir -p "$REPORTS/junit" "$REPORTS/html" "$REPORTS/screenshots"
"$ADB" shell rm -rf "$DEVICE_SHOTS" >/dev/null 2>&1 || true
"$ADB" logcat -c || true

# --- Run ---
ARGS=(":mobile-tests:connectedDebugAndroidTest"
      "-Pandroid.injected.androidTest.leaveApksInstalledAfterRun=true"
      "-Pandroid.testInstrumentationRunnerArguments.apiBase=$API_BASE")
[ "${RUN_JDOODLE:-false}" = "true" ] && ARGS+=("-Pandroid.testInstrumentationRunnerArguments.runJdoodle=true")
[ -n "${TEST_CLASS:-}" ] && ARGS+=("-Pandroid.testInstrumentationRunnerArguments.class=$TEST_CLASS")

(cd "$ROOT/frontend" && ./gradlew "${ARGS[@]}" --continue)
EXIT=$?

# --- Collect evidence ---
for f in "$HERE"/build/outputs/androidTest-results/connected/debug/*.xml; do
  [ -f "$f" ] || continue
  name="$(basename "$f" .xml)"; name="${name#TEST-}"; name="$(echo "$name" | tr -c 'A-Za-z0-9_.-\n' '_')"
  cp "$f" "$REPORTS/junit/TEST-mobile-$name.xml"
done
[ -d "$HERE/build/reports/androidTests/connected/debug" ] && cp -r "$HERE/build/reports/androidTests/connected/debug/." "$REPORTS/html/"
"$ADB" pull "$DEVICE_SHOTS/." "$REPORTS/screenshots" >/dev/null 2>&1 || true
"$ADB" logcat -d -v time "AndroidRuntime:E" "TestRunner:*" "PlayNCodeQA:*" "*:S" > "$REPORTS/logcat.txt" || true

# --- Leave the device clean ---
"$ADB" shell svc wifi enable || true
"$ADB" shell svc data enable || true
"$ADB" shell settings put system user_rotation 0 || true
"$ADB" shell settings put system accelerometer_rotation 1 || true

python3 - "$REPORTS/junit" <<'PY' || true
import sys, glob, xml.etree.ElementTree as ET
t = f = s = 0
for p in glob.glob(sys.argv[1] + "/*.xml"):
    r = ET.parse(p).getroot()
    t += int(r.get("tests", 0)); f += int(r.get("failures", 0)) + int(r.get("errors", 0)); s += int(r.get("skipped", 0))
print(f"Mobile tests: {t} run, {t - f - s} passed, {f} failed, {s} skipped")
PY
exit $EXIT
