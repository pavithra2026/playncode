# PlayNCode – mobile (Android) test suite

Automated UI tests for the PlayNCode Android app, plus the 300-case mobile catalog
(`testing/test-cases/catalog/mobile.json`, IDs MOB-001 … MOB-300).

## Why Espresso in a separate `com.android.test` module

| Option | Decision |
|---|---|
| **Espresso + AndroidX Test** (chosen) | The app is a native Java/XML app with a single module. Espresso runs inside the app process, synchronises with the UI thread, can start non-exported activities directly with `ActivityScenario`, and can read the app's `SharedPreferences` and `BuildConfig` – needed for session and configuration checks. It needs no extra server (unlike Appium) and runs on GitHub Actions with the standard emulator action. |
| Appium | Cross-platform, but the app is Android-only; it would add a Node server, drivers and slower, flakier black-box tests. |
| UI Automator | Used only indirectly (shell commands through `UiAutomation`) for device-level actions; Espresso is better for in-app assertions. |

The suite lives in its own Gradle module, `:mobile-tests` (`testing/mobile`), using the
`com.android.test` plugin with `targetProjectPath = ":app"`. Nothing under `app/` was changed:
no test code, test dependencies or manifest entries were added to the application.
The only edits outside this folder are `frontend/settings.gradle.kts` (include the module),
`frontend/gradle/libs.versions.toml` (test library and plugin aliases) and the `frontend/build.gradle.kts`
(`alias(libs.plugins.android.test) apply false`).

## Structure

```
testing/mobile/
├── build.gradle.kts                 com.android.test module, instrumentation arguments, seed assets
├── src/main/AndroidManifest.xml     INTERNET for the test APK (API helper)
├── src/main/java/com/example/playncode/qa/
│   ├── base/BaseTest.java           rules + clean state before/after every test
│   ├── pages/                       page objects / robots (LoginPage, QuizPage, LessonListPage, …)
│   ├── util/
│   │   ├── ApiHelper.java           creates unique test users through register.php
│   │   ├── TestConfig.java          instrumentation arguments (apiBase, runJdoodle)
│   │   ├── Waits.java               polling waits for async Retrofit results (no long sleeps)
│   │   ├── ToastWatcher.java        captures toasts via accessibility events (works on API 30+)
│   │   ├── DeviceState.java         network off/on (svc wifi/data), rotation, always restored
│   │   ├── AppState.java            reads/resets the app's SharedPreferences
│   │   ├── Activities.java          resumed-activity checks, back-stack counting, cleanup
│   │   ├── SeedData.java            backend/seed/*.json as the test oracle (packaged as assets)
│   │   ├── A11y.java                Accessibility Test Framework checks per screen
│   │   └── ScreenshotOnFailure.java PNG of the screen for every failed test
│   └── tests/                       20 test classes, one method per catalog case (MOB_xxx_…)
├── config/                          (reserved for device/run profiles)
├── reports/                         junit/, html/, screenshots/, logcat.txt (written by the run scripts)
├── run-mobile-tests.ps1             Windows runner
└── run-mobile-tests.sh              Linux/macOS/CI runner
```

Traceability: every automated test method is named `MOB_<nnn>_<what>`, so its JUnit result carries
the catalog ID, and the catalog's `automation_ref` is `<file>#<method>`.

### How the tests stay reliable

* **Fresh state per test** – `BaseTest` finishes all activities and clears `playncode_pref`,
  `app_prefs` and `settings_prefs` before each test.
* **Unique users** – `ApiHelper.createUser()` registers `qa-<timestamp>-<random>@playncode.test`
  with a random password. No real or shared credentials are used or stored.
* **Async waits** – Retrofit callbacks are invisible to Espresso, so `Waits` polls a view state or
  condition until a timeout (20 s for network, 8 s for UI). The only fixed pauses mirror fixed
  delays in the app itself (2 s quiz feedback, 20 s quiz timer).
* **Toasts** – since Android 11 toasts are drawn by System UI; they are captured from the
  accessibility events the system emits for each toast.
* **Device changes are always undone** – Wi-Fi/data and rotation are restored in `@After`
  (and again by the run scripts), even when a test fails.
* **External services are not hit by default** – the coding screen is tested for content only;
  running code on JDoodle is opt-in (`runJdoodle=true`). The chatbot is tested without an
  OpenRouter key (the default `frontend/local.properties` leaves it empty).
* **Test oracle** – `backend/seed/<language>.json` is packaged into the test APK, so lesson lists,
  lesson screens, quizzes and coding exercises are compared against the same data the backend
  was seeded from.

## Prerequisites

* JDK 17+ (Android Studio's bundled JBR works: `C:\Program Files\Android\Android Studio\jbr`)
* Android SDK with platform 36 and an emulator/device with API 24+ (`adb devices` shows it)
* The PlayNCode API reachable from the device:
  * local: XAMPP Apache + MySQL with `backend/playncode_api` (see `backend/README.md`);
    the emulator reaches it at `http://10.0.2.2:8080/playncode_api/`
  * CI: `testing/backend-harness/start-backend.sh` (PHP built-in server on port 8080 + MySQL service)
* Internet access for Gradle the first time (downloads AndroidX Test libraries)

## Running locally (Windows)

```powershell
# whole suite (≈ 25–30 min on an emulator); reports go to testing\mobile\reports
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1

# run in batches into one reports folder (useful on a slow emulator)
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class com.example.playncode.qa.tests.LoginTest -Label part1
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class com.example.playncode.qa.tests.QuizTest -Label part2 -KeepReports

# one class or one test
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class com.example.playncode.qa.tests.LoginTest
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class "com.example.playncode.qa.tests.QuizTest#MOB_197_quizTimeoutShowsTimesUp"

# also exercise JDoodle (uses quota; needs jdoodle.* keys in frontend/local.properties)
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -RunJdoodle
```

Or directly with Gradle:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd frontend; .\gradlew.bat :mobile-tests:connectedDebugAndroidTest -Pandroid.injected.androidTest.leaveApksInstalledAfterRun=true
# optional: -Pandroid.testInstrumentationRunnerArguments.apiBase=http://192.168.1.15:8080/playncode_api/
```

`leaveApksInstalledAfterRun=true` keeps the app installed after the run (otherwise the Android
Gradle Plugin uninstalls it). If it ever gets uninstalled: `adb install -r frontend/app/build/outputs/apk/debug/app-debug.apk`.

Real phone: set `playncode.apiHost=<PC IP>` in `frontend/local.properties` (the app's own setting) and pass
the same address as `apiBase` / `-ApiBase`.

### The three parts used for the recorded run

```powershell
$p = "com.example.playncode.qa.tests."
$part1 = "AccessibilityTest,BookmarksSettingsTest,ChatTest,CodingTest,LaunchTest,LibraryTest,LessonFlowTest,LifecycleTest" -split "," | % { $p + $_ }
$part3 = "LoginTest,NavigationTest,NetworkTest,OnboardingTest,PermissionsTest,ProfileTest,QuizTest,RegistrationTest,ResetPasswordTest,SessionTest,StabilityTest,UiConsistencyTest" -split "," | % { $p + $_ }
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class ($part1 -join ",") -Label part1
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class "${p}LessonDetailTest" -Label part2 -KeepReports
powershell -ExecutionPolicy Bypass -File testing\mobile\run-mobile-tests.ps1 -Class ($part3 -join ",") -Label part3 -KeepReports
```

Status of the recorded run (2026-12-23): part1 (95 tests) and part2 (10 tests, all 92 lessons) completed;
part3 (161 tests) was stopped after 3 tests because the emulator had become unresponsive
(window focus never granted, "System UI isn't responding"); its partial XML is kept in
`reports/junit-incomplete/` and those cases count as Not Executed. Re-run part3 on a fresh emulator
(cold boot, 4 GB RAM recommended). Note: part1 ran before the splash-timing fix in `LaunchTest`,
so re-run part1 too to refresh MOB-001/MOB-003.

## Running in CI (GitHub Actions)

Typical job on `ubuntu-latest`:

```yaml
services:
  mysql:
    image: mysql:8
    env: { MYSQL_ROOT_PASSWORD: root, MYSQL_DATABASE: playncode }
    ports: ["3306:3306"]
    options: --health-cmd="mysqladmin ping" --health-interval=5s --health-retries=20
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-java@v4
    with: { distribution: temurin, java-version: 17 }
  - uses: shivammathur/setup-php@v2
    with: { php-version: "8.2", extensions: pdo_mysql }
  - name: Start API
    run: bash testing/backend-harness/start-backend.sh
    env: { PLAYNCODE_DB_HOST: 127.0.0.1, PLAYNCODE_DB_USER: root, PLAYNCODE_DB_PASS: root, PLAYNCODE_DB_NAME: playncode }
  - name: Enable KVM
    run: |
      echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules
      sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
  - name: Espresso suite
    uses: reactivecircus/android-emulator-runner@v2
    with:
      api-level: 34
      arch: x86_64
      target: google_apis
      disable-animations: true
      script: bash testing/mobile/run-mobile-tests.sh
  - uses: actions/upload-artifact@v4
    if: always()
    with: { name: mobile-test-reports, path: testing/mobile/reports }
```

CI builds have no `frontend/local.properties` keys, so the "code runner not set up" and "chatbot not set
up" cases run there, while they are skipped on a developer build that has keys.

## Reading the results

* `reports/junit/*.xml` – JUnit XML; each `testcase` name starts with its catalog ID (`MOB_123_…`).
* `reports/html/index.html` – Android Gradle Plugin HTML report with stack traces.
* `reports/screenshots/<Class>_<method>.png` – screen at the moment a test failed.
* `reports/logcat.txt` – crashes (`AndroidRuntime:E`) and test-runner log for the run.
* A **skipped** test was not applicable to this build (for example the JDoodle opt-in case).
* A **failed** test is either an app defect (listed with evidence in
  `testing/documentation/DEFECTS-mobile.md`) or an environment problem (check the stack trace:
  "Backend not reachable" / "No device").

## Limitations

* Cases marked Manual in the catalog need a human or special hardware: install/upgrade/uninstall,
  other API levels and screen sizes, TalkBack, dark theme, font scaling, process death, monkey runs,
  stopping MySQL, real JDoodle/OpenRouter calls.
* Network-failure tests switch Wi-Fi and mobile data off with `svc`; this works on emulators and
  most devices but not on devices that forbid it.
* Rotation tests use `settings put system user_rotation`; they are restored automatically but a
  crash of the whole instrumentation process would leave the device rotated – run
  `adb shell settings put system accelerometer_rotation 1` in that case (the run scripts do this).
* On the reference emulator (Pixel_PlayNCode, API 36, 2 GB RAM, software rendering) the first tap on a
  lesson row right after coming back from a lesson is often not delivered – also with real
  `adb shell input tap`, and it works a second later. `LessonDetailTest` therefore retries the tap
  (logged as `PlayNCodeQA: Row n tap did not open the lesson`). It was not reproducible as an app
  defect with certainty; check it on a physical phone (see the defects file, "observations").
* JUnit's `Timeout.withLookingForStuckThread(true)` must not be used here: it runs each test in a
  daemon thread group that is destroyed afterwards, and Espresso's lazily created threads then
  fail with `IllegalThreadStateException` in later tests.
* Lesson content checks compare against `backend/seed`; if the database is edited by hand without
  updating the seed files, those tests will (correctly) report mismatches.
