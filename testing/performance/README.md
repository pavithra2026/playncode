# PlayNCode load & performance tests (k6)

Performance suite for the PlayNCode PHP/MySQL API (`backend/playncode_api`) and the static website
(`website/`). It implements the 300 cases **PERF-001 … PERF-300** of
[`testing/test-cases/catalog/performance.json`](../test-cases/catalog/performance.json):
275 automated (k6 thresholds/checks + a resource analyser), 25 manual / not automatable.

Latest measured results: [`reports/PERFORMANCE-RESULTS.md`](reports/PERFORMANCE-RESULTS.md).
Defects found: [`../documentation/DEFECTS-performance.md`](../documentation/DEFECTS-performance.md).

## Why k6

* Scripts are plain JavaScript, versionable next to the app; one static binary, no JVM/Node needed.
* Thresholds (p95/p99, error rate, throughput, check rate) are first-class and set the exit code -
  every catalog case is a named threshold or check, so pass/fail is decided by measured data.
* `ramping-vus` stages express smoke/load/stress/spike/soak/breakpoint/scalability/recovery profiles
  with one shared definition; `handleSummary` lets us emit JUnit XML for CI.
* Official GitHub Action (`grafana/setup-k6-action`) for CI.

## Structure

```
testing/performance/
  run-performance-tests.ps1 / .sh   runner: profile argument, safety gate, reports, cleanup
  scenarios/profiles.json           load profiles (see scenarios/README.md)
  scripts/
    lib/config.js                   env config, profile -> k6 scenario, phase/level tagging, local-only guard
    lib/http.js                     tagged request helpers, perfCheck(), resp_bytes / server_errors metrics
    lib/data.js                     course sizes, perf- e-mail generator, test passwords
    lib/cases.js                    CASES -> thresholds; handleSummary -> JUnit / JSON / Markdown
    api-health.js                   GET / health (DB counts)
    api-lessons.js                  all 92 lessons per language, 404 past end, 400, aliases
    api-quiz-coding.js              get_quiz / get_coding per language
    api-login.js                    login (bcrypt verify) + error paths, timing side channel
    api-register.js                 registration (bcrypt hash + INSERT), validation paths, duplicate race
    api-reset-password.js           /reset-password + reset_password.php, unknown-account cost
    api-learner-journey.js          register -> login -> lessons/quiz/coding -> end-of-course, returning learner
    api-payloads.js                 oversized fields, 1 MB bodies, unicode, 2000 form fields, 92-lesson sweep
    api-connections.js              keep-alive vs Connection: close, parallel batches, MaxKeepAliveRequests, idle timeout
    api-mixed-workload.js           weighted traffic mix used for load/stress/spike/soak/breakpoint/scalability/recovery
    web-pages.js                    website: index.html + all assets (browser-like), SPA deep link, page weight
  tools/
    resource-monitor.ps1            samples httpd/mysqld CPU, memory, handles, MySQL Threads_connected (Windows)
    analyze_resources.py            evaluates PERF-266..275 from that CSV -> junit-resources-<profile>.xml
    aggregate_reports.py            SUMMARY-<profile>.md: per-endpoint table, bottleneck comparison, case totals
    build_catalog.py                regenerates performance.json from the CASES lists in the scripts
    cleanup-perf-users.sql/.ps1/.sh deletes ONLY users with email LIKE 'perf-%@playncode.test'
  cases/manual-cases.json           the 25 Manual / Not Automatable cases
  reports/                          results (raw logs are git-ignored)
```

### How a catalog case maps to code

Each script starts with `export const CASES = [...]`. A case is either a threshold
(`"metric": "http_req_duration{ep:login_ok}", "expr": "p(95)<800"`), a check
(`"metric": "checks{perf:PERF-084}", "expr": "rate>0.99"` - the script tags that check with
`perf: 'PERF-084'`), or a comparison of two metrics (`"kind": "compare"`). `profiles` says in which
load profile the case is evaluated; elsewhere it is reported as *skipped* - never as passed.
The catalog's `automation_ref` is `<script>#<case name>`, the case name starts with the PERF ID and
is the JUnit `testcase` name. After editing cases: `python testing/performance/tools/build_catalog.py`
then `python testing/test-cases/validate_catalog.py performance`.

## Virtual users vs registered accounts

A **virtual user (VU)** is one concurrent simulated client in k6. It is *not* a database account.
* `api-login.js` registers **one** account in `setup()` that all VUs log in with.
* `api-reset-password.js` registers **5** accounts, `api-mixed-workload.js` **10**, shared by all VUs.
* `api-register.js`, `api-learner-journey.js`, `api-payloads.js` and the mixed workload's 5 % register
  share create **one new account per iteration** (`perf-<run>-<vu>-<iter>@playncode.test`).
* No other account is ever read, reset or modified. The runner deletes all `perf-%@playncode.test`
  rows at the end (`-SkipCleanup` to keep them); run `tools/cleanup-perf-users.ps1` manually otherwise.

## Requirements

* k6 >= 1.0 (`winget install --id GrafanaLabs.k6 -e`; installed here: k6 v2.4.0 at `C:\Program Files\k6\k6.exe`)
* XAMPP Apache + MySQL with the seeded `playncode` database (`backend/setup-backend.ps1`), API at
  `http://localhost:8080/playncode_api/`
* For `web-pages.js`: Node.js; the runner starts `npm --prefix website run preview -- --port 4174` if
  nothing answers on `WEB_BASE` (default `http://localhost:4174`) and stops it afterwards
* Python 3 for the report/resource/catalog tools (optional for running k6 itself)

## Running

```powershell
# all scripts, smoke profile (default, ~10 min in total, 1-3 VUs each)
powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1

# light load profile on selected scripts (10 -> 20 VUs, 2 min each)
powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1 -Profile load -Scripts api-health,api-lessons,api-login

# heavy profiles are refused without -Confirm
powershell -ExecutionPolicy Bypass -File testing/performance/run-performance-tests.ps1 -Profile stress -Confirm -Scripts api-mixed-workload

# single script directly with k6 (run from the repo root)
k6 run -e PROFILE=smoke testing/performance/scripts/api-login.js
k6 run -e PROFILE=load -e API_BASE=http://localhost:8080/playncode_api testing/performance/scripts/api-mixed-workload.js
```

Bash / CI: `testing/performance/run-performance-tests.sh [profile] [--confirm] [--scripts a,b] [--skip-cleanup]`.

Environment variables: `API_BASE`, `WEB_BASE`, `PROFILE`, `RUN_ID`, `THINK_TIME` (default 0.5 s),
`REPORT_DIR`. Non-local targets are refused unless `ALLOW_REMOTE=1` (only for systems you own).
**Never** point the suite at JDoodle, OpenRouter, GitHub or any other third-party service.

## Reports

| File | Content |
|---|---|
| `reports/junit-<script>-<profile>.xml` | one `testcase` per PERF case, failure = threshold crossed, skipped = not applicable / no samples |
| `reports/<script>-<profile>.md` | overall numbers, per-endpoint p50/p90/p95/p99/max/error rate/req/s, case table with actual values |
| `reports/<script>-<profile>-summary.json` | full k6 summary + evaluated cases (input for aggregate_reports.py) |
| `reports/SUMMARY-<profile>.md` | all scripts: slowest endpoints, bottleneck comparison (bcrypt vs reads vs static), case totals |
| `reports/resources-<profile>.csv/.md`, `junit-resources-<profile>.xml` | server CPU / memory / handles / MySQL connections (Windows) |
| `reports/raw/` | k6 console logs (git-ignored) |

### Interpreting results

* **p50 / p95 / p99** - 50/95/99 % of requests finished faster than this. Judge user experience by p95,
  stability by p99 and max.
* **Error rate** (`http_req_failed`) counts HTTP statuses that are unexpected for that call (expected
  404/400/405 are not errors). `server_errors` counts 5xx and dropped connections only.
* **Req/s** is averaged over the whole run including ramps; `level:<n>` thresholds use counts during
  the hold stage instead.
* **Bottlenecks** - compare `kind=auth` (bcrypt) with `kind=read` endpoints in `SUMMARY-<profile>.md`;
  compare cases (e.g. PERF-100, PERF-120, PERF-136, PERF-220) make the ratio a pass/fail criterion.
* k6 exit code 99 means at least one threshold was crossed; the JUnit files tell which PERF case.

## CI (GitHub Actions)

Recommended job (ubuntu-latest); the workflow file itself is owned by the CI part of the framework:

```yaml
services:
  mysql:
    image: mysql:8.0
    env: { MYSQL_ALLOW_EMPTY_PASSWORD: "yes", MYSQL_DATABASE: playncode }
    ports: ["3306:3306"]
    options: --health-cmd="mysqladmin ping" --health-interval=5s --health-retries=20
steps:
  - uses: actions/checkout@v4
  - uses: shivammathur/setup-php@v2
    with: { php-version: "8.2", extensions: pdo_mysql }
  - uses: grafana/setup-k6-action@v1
  - run: bash testing/backend-harness/start-backend.sh      # php -S 0.0.0.0:8080 testing/backend-harness/router.php
    env: { PLAYNCODE_DB_HOST: 127.0.0.1, PLAYNCODE_DB_USER: root }
  - run: npm --prefix website ci && npm --prefix website run build
  - run: (npm --prefix website run preview -- --port 4174 --strictPort &) && sleep 5
  - run: bash testing/performance/run-performance-tests.sh smoke     # on push / pull_request
  # heavier profiles only via workflow_dispatch input, e.g.:
  # - if: github.event_name == 'workflow_dispatch'
  #   run: bash testing/performance/run-performance-tests.sh ${{ inputs.profile }} --confirm --scripts api-mixed-workload
  - uses: actions/upload-artifact@v4
    if: always()
    with: { name: performance-reports, path: testing/performance/reports }
```

Run smoke on every push; run `load` and the heavy profiles only on manual `workflow_dispatch`.
On CI the API runs on PHP's built-in single-process server (`php -S`), so concurrency numbers are
much lower than with Apache and must not be compared with laptop/XAMPP numbers. The resource
monitor is Windows-only and is skipped on CI.

## Server checks

`server-checks/test_server_checks.py` covers the cases k6 cannot: query plans, settings, a large users table, a slow
link, MySQL and Apache outages, clean-up. Start the test backend with `PLAYNCODE_RATE_LIMITS=off` first; the API's
limits (10 wrong passwords per email, 15 sign-ups a minute) would otherwise stop a load test.

```powershell
python -m pytest testing/performance/server-checks --junitxml=testing/performance/reports/junit-server-checks.xml
```

**Password hashing:** `PASSWORD_DEFAULT` (bcrypt, cost factor 10) stays. One hash takes well under 250 ms here, which is
what makes guessing slow; the rate limit protects the CPU from repeated logins.

## Capacity

Capacity estimate (breakpoint run, 2027-01-02, this laptop): **150 learners** using the app at the same moment.

* Steps from 25 to 300 virtual users, 100,034 requests, none failed; p95 was 56 ms at 100 users and 63 ms at 200.
* The number of answered requests stopped growing at 150 users (13,187 in that step, 13,047 at 200), so more users only wait.
* MySQL reached its limit of 151 connections (PERF-275), and a few requests waited up to 50 s. That is the first thing to
  raise: `max_connections` in MySQL, or fewer Apache threads.
* A virtual user pauses only about half a second between requests. Real learners read for longer, so more than 150 can be
  logged in; that larger number was not measured.

## Limitations

* **Windows + `api-connections` at `load`**: ~150 req/s with `Connection: close` and 30-request bursts
  exhausted Windows' ephemeral ports for ~13 s on 2026-12-23 (PD-08), which also breaks any other client of
  the same Apache/MySQL. Run that script at `load` only when no other suite shares the server.

* Numbers come from a developer laptop running XAMPP, an Android emulator and other test suites at
  the same time. They show relative cost and regressions, not production capacity.
* k6 measures the HTTP layer only - no browser rendering (Lighthouse cases are manual) and no
  Android UI timings (manual cases with screen recordings / Android Profiler).
* JDoodle and OpenRouter are third-party services and are intentionally never load-tested.
* Resource figures are whole-process numbers for httpd/mysqld, so other load on the same servers
  is included.
* The website target is `vite preview` (a local static server), not the future production host.
