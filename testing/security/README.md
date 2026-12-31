# PlayNCode security testing

Security part of the PlayNCode test framework: an executable pytest suite (271 automated cases),
scanner configurations and runners, and 29 manual / not-automatable cases. All 300 cases
(SEC-001 … SEC-300) are listed in [`../test-cases/catalog/security.json`](../test-cases/catalog/security.json).

| What is tested | How |
|---|---|
| PHP API (`backend/playncode_api`) – login, register, reset-password, lesson/quiz/coding endpoints, health | pytest + `requests` against the running API (DAST) |
| Android app – manifest, network security config, Gradle build, Java sources, built debug APK | pytest static checks (SAST / binary inspection) |
| Website – `website/src` and the `website/dist` build | pytest static checks + `npm audit` |
| Repository – tracked files, full git history, backend config | pytest + gitleaks + Semgrep + Trivy |
| Running services – passive DAST | OWASP ZAP baseline (Docker, CI) |
| APK deep analysis | MobSF (Docker, manual) |

Results of the last local run and every confirmed vulnerability: [`reports/FINDINGS.md`](reports/FINDINGS.md).

## Layout

```
testing/security/
  run-security-tests.ps1 / .sh     one command: scanners -> summary -> pytest (JUnit + HTML)
  pytest.ini, requirements.txt
  tests/
    conftest.py, helpers.py         API client, throwaway-user fixture, leak detection, redaction
    test_api_sql_injection.py       SEC-001..075  15 parameters x 5 SQLi classes
    test_api_auth_access.py         SEC-076..140  XSS, authentication, enumeration, password policy, session, access control, mass assignment
    test_api_http_config.py         SEC-141..203  headers, info disclosure, methods, CORS, errors, path traversal, input size/encoding
    test_android_static.py          SEC-204..239  manifest, network config, Gradle, sources, APK keys
    test_website_repo_static.py     SEC-240..271  website build/source, repository secrets/history, backend config, scanner gates
  configurations/
    semgrep-rules.txt               registry packs p/owasp-top-ten, p/php, p/java, p/typescript, p/secrets + local rules
    semgrep-playncode.yml           project rules (SQL from input, reset without token, CORS *, BuildConfig secrets, allowBackup, cleartext)
    trivy.yaml, trivy-secret.yaml   Trivy fs scan (vuln + secret + misconfig), extra JDoodle/OpenRouter secret rules
    .gitleaks.toml                  gitleaks defaults + JDoodle/OpenRouter rules, allowlist for build output
    zap-baseline.conf               ZAP baseline rule actions (WARN/FAIL/INFO)
  scanners/                         run-semgrep.sh, run-trivy.sh, run-gitleaks.sh, run-npm-audit.sh,
                                    run-zap-baseline.sh, run-mobsf.sh, summarize_reports.py (redacted summary)
  tools/build_catalog.py            regenerates catalog/security.json and cross-checks every ID against pytest collection
  reports/                          junit.xml, security-report.html, scanner-summary.{md,json}, FINDINGS.md
  reports/raw/                      raw scanner output (git-ignored: may contain matched code)
```

Every pytest node id contains its case ID (`test_SEC_099_...` or a parametrize id such as
`[SEC-012-get_quiz.php-lesson_id-boolean]`), so JUnit/HTML results map 1:1 to the catalog.

## Safety rules (built into the suite)

* **Local targets only.** The API base comes from `PLAYNCODE_API_BASE` (default
  `http://localhost:8080/playncode_api`); `run-zap-baseline.sh` refuses non-localhost targets.
  No traffic is sent to JDoodle, OpenRouter, GitHub or any other external service by the tests.
  (Scanners download their own rule/vulnerability databases: Semgrep registry, Trivy DB, npm advisories.)
* **No destructive operations.** The suite only creates throwaway users named `sec-*` with emails
  ending in `@playncode.test`, and only resets the password of users it created. It never touches
  the database directly. SQLi payloads that could reach the `UPDATE` in reset-password are scoped to
  `email LIKE 'sec-%@playncode.test'`; blind payloads use `SLEEP(3)` with a 10 s timeout.
* **Bounded active probes.** Brute-force/rate-limit probes send at most 26 requests each.
* **Secrets are never printed.** Tests report key names, files, lines, commits and lengths only;
  gitleaks always runs with `--redact`; `summarize_reports.py` drops matched text; raw scanner files
  stay in the git-ignored `reports/raw/`.
* **Findings fail.** A test that documents a confirmed vulnerability asserts the secure behaviour
  and therefore fails with a `FINDING:` message. Nothing is hidden behind `xfail`. A red run is the
  expected state until the application is fixed - application code is never changed by this suite.

Clean-up (optional, local only): test users can be removed with
`DELETE FROM users WHERE email LIKE 'sec-%@playncode.test';` in phpMyAdmin.

## Requirements

| Tool | Install (Windows) | Install (Ubuntu / CI) |
|---|---|---|
| Python 3.10+ with pytest, pytest-html, requests | `python -m pip install --user -r testing/security/requirements.txt` | same |
| Semgrep | included in requirements (`semgrep.exe` lands in `%APPDATA%\Python\Python313\Scripts`) | `pip install semgrep` or `returntocorp/semgrep-action` |
| Trivy | `winget install AquaSecurity.Trivy` | `aquasecurity/trivy-action` |
| gitleaks | `winget install Gitleaks.Gitleaks` | `gitleaks/gitleaks-action` or the release binary |
| npm | Node.js LTS | `actions/setup-node` |
| Docker (ZAP, MobSF) | Docker Desktop | preinstalled on `ubuntu-latest` |

The runners find Trivy/gitleaks/Semgrep on `PATH` or in the winget / pip-user folders automatically.

## Run locally (Windows, XAMPP)

1. Start Apache + MySQL in XAMPP (API at `http://localhost:8080/playncode_api/`).
2. Optional for the APK checks: `cd frontend; .\gradlew assembleDebug`. Optional for website checks: `cd website; npm run build`.
3. Everything:
   ```powershell
   powershell -ExecutionPolicy Bypass -File testing\security\run-security-tests.ps1
   ```
   Tests only (no scanners): `... run-security-tests.ps1 -SkipScanners`.
   A subset: `cd testing\security; python -m pytest -k "SEC_099 or sqli"`.
4. Git Bash / Linux / macOS: `bash testing/security/run-security-tests.sh`
   (`SKIP_SCANNERS=1`, `RUN_ZAP=1` and extra pytest args are supported).

## Run in CI (GitHub Actions, ubuntu-latest)

Recommended job (the workflow file itself lives in `.github/workflows/`):

```yaml
services:
  mysql:
    image: mysql:8
    env: { MYSQL_ROOT_PASSWORD: root, MYSQL_DATABASE: playncode }
    ports: ["3306:3306"]
    options: --health-cmd="mysqladmin ping -proot" --health-interval=5s --health-retries=20
env:
  PLAYNCODE_DB_HOST: 127.0.0.1
  PLAYNCODE_DB_USER: root
  PLAYNCODE_DB_PASS: root
  PLAYNCODE_API_BASE: http://localhost:8080/playncode_api
steps:
  - uses: actions/checkout@v4
    with: { fetch-depth: 0 }                     # full history for gitleaks / SEC-255,256
  - uses: shivammathur/setup-php@v2
    with: { php-version: "8.2", extensions: pdo_mysql }
  - uses: actions/setup-python@v5
    with: { python-version: "3.12" }
  - uses: actions/setup-node@v4
    with: { node-version: 22 }
  - run: bash testing/backend-harness/start-backend.sh    # php -S :8080 + schema/seed
  - run: pip install -r testing/security/requirements.txt
  - uses: aquasecurity/trivy-action@0.28.0
    with: { scan-type: fs, scan-ref: ., trivy-config: testing/security/configurations/trivy.yaml }
  - run: |   # gitleaks binary (the gitleaks-action needs a licence for organisations)
      curl -sSL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz | tar xz -C /usr/local/bin gitleaks
  - run: RUN_ZAP=1 bash testing/security/run-security-tests.sh
    continue-on-error: true                    # findings fail tests by design; keep the reports
  - uses: actions/upload-artifact@v4
    if: always()
    with: { name: security-reports, path: testing/security/reports/ }
  - uses: github/codeql-action/upload-sarif@v3     # optional: Semgrep/Trivy SARIF to the Security tab
    if: always()
    with: { sarif_file: testing/security/reports/raw/semgrep.sarif }
```

In CI the API runs on PHP's built-in server via `testing/backend-harness/router.php` instead of
Apache, so Apache-specific results differ: TRACE (SEC-149), the 404 signature (SEC-148), the Server
header (SEC-146), `/dashboard/phpinfo.php` (SEC-184) and `414 URI Too Long` (SEC-192) reflect the
XAMPP configuration locally and the PHP server in CI. The application-level findings are the same.

## Reading the reports

* `reports/junit.xml` – one `<testcase>` per case; the case ID is in the name. Consumed by CI and
  by the Excel workbook generator.
* `reports/security-report.html` – pytest-html report; failures show the `FINDING:` message with
  the evidence (status line, header or file:line).
* `reports/scanner-summary.md` / `.json` – counts per tool and severity plus rule/file/line for
  each scanner result, redacted.
* `reports/FINDINGS.md` – the triaged list of confirmed vulnerabilities with severity, evidence,
  impact and recommendation, plus what was checked and found not vulnerable.
* Outcome meaning: **passed** = secure behaviour observed; **failed** = confirmed weakness (or a
  regression); **skipped** = prerequisite missing (API down, APK/dist not built, scanner report
  absent, HTTPS-only check on HTTP).

## Manual cases

SEC-272 … SEC-300 cover what cannot be automated safely here: ZAP baseline/full scans and MobSF
(need Docker), device tests with adb (backup extraction, logcat, intent spoofing, FLAG_SECURE,
tapjacking), MITM with a proxy, Frida/jadx reverse engineering, provider-side key rotation, GitHub
repository settings and LAN reachability of phpMyAdmin/MySQL/server-status. Each catalog entry has
the exact steps.

MobSF (manual, Docker):
```bash
bash testing/security/scanners/run-mobsf.sh frontend/app/build/outputs/apk/debug/app-debug.apk
# or interactively: docker run -it --rm -p 8000:8000 opensecurity/mobile-security-framework-mobsf
#                   open http://localhost:8000 and upload the APK
```

## Limitations

* No Gradle lockfile exists, so Trivy cannot resolve Android (Maven) dependency versions; Android
  library CVEs are not covered by SCA (Semgrep/MobSF/Android Studio lint cover code issues only).
* Docker is not installed on the development PC: ZAP baseline and MobSF were not executed locally.
* Timing-based tests (SEC-096 enumeration, time-based SQLi) use medians/thresholds and can be
  affected by a heavily loaded machine.
* The APK key checks (SEC-228..230) compare against the values in the local, git-ignored
  `frontend/local.properties`; in CI (no keys) they only confirm the BuildConfig fields exist.
* Apache/XAMPP findings (TRACE, version banners, phpinfo) describe the local environment, not code
  in this repository.
