# PlayNCode security findings

> This is the report of 2026-12-23. Most findings are fixed since 2027-01-01: see "Status on 2027-01-01" in
> `testing/documentation/DEFECTS-security.md` and `reports/junit.xml` for the current results.

| | |
|---|---|
| Scope | PlayNCode API on this PC (`http://localhost:8080/playncode_api/`, XAMPP Apache 2.4.58 / PHP 8.2.12 / MariaDB), Android app sources + `app-debug.apk`, website sources + `website/dist`, git repository incl. history |
| Date | 2026-12-23 |
| Method | pytest suite `testing/security/tests` (271 automated cases) + Semgrep 1.190.0, Trivy 0.77.0, gitleaks 8.30.1, npm audit |
| Result | **271 executed: 234 passed, 36 failed, 1 skipped** (`reports/junit.xml`, `reports/security-report.html`) |
| Not executed | OWASP ZAP baseline and MobSF (Docker not installed on this PC; ZAP runs in CI), 29 manual / not-automatable cases SEC-272..300 |

All 36 failures are the confirmed findings below (failing by design until fixed). The only skip is
SEC-145 (HSTS applies to HTTPS only; the API is served over HTTP). Secret values are redacted
everywhere; evidence names files, lines, commits and lengths only. Application code was not changed.

Severity is qualitative, CVSS-style (Critical / High / Medium / Low / Info), for the deployment the
project describes: an API on a PC reachable from phones on the same Wi-Fi, and an APK that is shared.

## Summary

| ID | Title | Severity | Component | Failing cases |
|---|---|---|---|---|
| F-01 | Unauthenticated password reset (account takeover) | **Critical** | API `reset-password` | SEC-099 |
| F-02 | Third-party API keys committed to git history (JDoodle still in use) | **High** | Repository | SEC-255, SEC-256 |
| F-03 | JDoodle client ID/secret compiled into the APK | **High** | Android build | SEC-228, SEC-229 |
| F-04 | No brute-force protection or rate limiting | **High** | API login / register / reset | SEC-092, SEC-093, SEC-094 |
| F-05 | Credentials and user data sent over cleartext HTTP | **High** | Android network config, API | SEC-219, SEC-223 |
| F-06 | API connects to MySQL as `root` with an empty password | **Medium** | Backend config | SEC-258 |
| F-07 | User enumeration (timing, register and reset messages) | **Medium** | API | SEC-096, SEC-097, SEC-098 |
| F-08 | Weak password policy and handling | **Medium** | API register / reset | SEC-101 … SEC-106 |
| F-09 | `android:allowBackup="true"` | **Low** | Android manifest | SEC-204 |
| F-10 | Missing security headers (API and website) | **Low** | API, website | SEC-141 … SEC-144, SEC-251 |
| F-11 | Server information disclosure: version banners, TRACE, phpinfo | **Low** | XAMPP Apache | SEC-146 … SEC-149, SEC-184 |
| F-12 | CORS `Access-Control-Allow-Origin: *` on state-changing endpoints | **Low** | API | SEC-163 |
| F-13 | Public data exposure: user count, quiz answers | **Low / Info** | API | SEC-130, SEC-131 |
| F-14 | Release build not minified/obfuscated | **Low** | Android build | SEC-225 |
| F-15 | Developer LAN IP hard-coded in network config | **Info** | Android | SEC-220 |

## Details

### F-01 Unauthenticated password reset - account takeover (Critical)

**Fixed 2026-12-29:** `reset-password` now needs a one-time token, given only after the 6-digit code from the
user's email is verified. The evidence below is from before the fix.

* **Component:** `backend/playncode_api/reset_password.php` (lines 10-24), reached as `POST /playncode_api/reset-password`; the app's `ResetPasswordActivity`.
* **Evidence (SEC-099, test user only):**
  ```
  POST /playncode_api/reset-password   Origin: https://evil.example
  email=sec-evidence-58782e@playncode.test&new_password=Attacker#1
  -> 200  Access-Control-Allow-Origin: *
     {"status":"success","message":"Password reset successful. Please log in."}
  POST /playncode_api/login.php  email=sec-evidence-58782e@playncode.test&password=Attacker#1
  -> {"status":"success","message":"Login successful","user":{"id":872,...}}
  ```
  The source comment itself notes "anyone who knows an email can reset its password". Semgrep rule
  `playncode-php-reset-without-token` flags `reset_password.php:20`.
* **Impact:** anyone who knows (or guesses, see F-07) a user's email can take over the account and
  lock the owner out. Combined with F-04 and F-12 this can be automated, even from a malicious web page.
* **Recommendation:** require proof of ownership: e-mailed single-use, short-lived reset token/OTP
  (store only its hash, expire it, invalidate after use), or the current password for logged-in
  changes; rate-limit the endpoint; answer with a generic message.

### F-02 API keys in git history (High)
* **Evidence:** gitleaks (`reports/scanner-summary.md`, redacted): rule `openrouter-api-key`
  at `app/src/main/java/com/example/playncode/FactsChatActivity.java:35` and rule
  `jdoodle-client-credential` at `.../CodingActivity.java:119-120`, all in commit `c9b2cde`
  ("first commit"). SEC-255/256 confirm by scanning `git log --all -p` (values redacted).
  The repository is published at `https://github.com/pavithra2026/playncode`.
  A local comparison (no values printed) shows the JDoodle credentials in history are **identical to
  the ones currently in `local.properties`**, i.e. they have not been rotated.
* **Impact:** anyone with access to the repository can use the JDoodle credit quota and the
  OpenRouter account (cost, abuse attributed to the owner).
* **Recommendation:** revoke and re-issue both keys at the providers (manual case SEC-284); then
  optionally purge history (`git filter-repo`) - rewriting history alone does not help once pushed.
  Enable GitHub secret scanning / push protection (SEC-285).

### F-03 JDoodle credentials embedded in the APK (High)
* **Evidence:** `app/build.gradle.kts:31-33` turns `local.properties` keys into `BuildConfig`
  string fields; SEC-228/229: the `jdoodle.clientId` value (32 chars) and `jdoodle.clientSecret`
  value (64 chars) occur verbatim in `classes3.dex` of `app/build/outputs/apk/debug/app-debug.apk`.
  Semgrep `playncode-java-buildconfig-secret`: `CodingActivity.java:121`, `FactsChatActivity.java:36`.
  `openrouter.apiKey` is currently empty, so SEC-230 passes - the same issue applies once it is set.
* **Impact:** anyone who obtains the APK extracts the keys in minutes (jadx/strings) - keeping them
  out of git does not keep them secret. Release builds are not obfuscated either (F-14).
* **Recommendation:** never ship third-party secrets in the client. Call JDoodle/OpenRouter through
  the PlayNCode backend (a small PHP proxy holding the keys server-side, with per-user limits).

### F-04 No brute-force protection / rate limiting (High)
* **Evidence:** SEC-092: 25 consecutive wrong passwords for one account were all answered `200`
  and the 26th request with the correct password succeeded. SEC-093/094: 20 rapid register and
  reset-password requests all answered `200`, never `429`.
* **Impact:** online password guessing (passwords may be as weak as `123456`, F-08), automated
  enumeration (F-07) and mass resets (F-01).
* **Recommendation:** per-IP and per-account throttling (e.g. a `login_attempts` table or APCu
  counter), exponential back-off/temporary lockout, `429` with `Retry-After`.

### F-05 Cleartext HTTP (High)
* **Evidence:** `app/src/main/res/xml/network_security_config.xml:14`
  `<base-config cleartextTrafficPermitted="true" />` (plus line 3 for the listed domains);
  `app/build.gradle.kts:30` builds `API_BASE_URL` as `http://<host>:<port>/playncode_api/`.
  SEC-219, SEC-223 fail.
* **Impact:** email, password (login, register, reset) and profile data cross the Wi-Fi in plain
  text; anyone on the same network can read or modify them (manual MITM case SEC-279).
* **Recommendation:** serve the API over HTTPS (XAMPP ships mod_ssl; or a reverse proxy), set
  `cleartextTrafficPermitted="false"` in `base-config` and keep a cleartext exception only for
  `10.0.2.2` in a debug-only config.

### F-06 Database account `root` with empty password (Medium)
* **Evidence:** `backend/playncode_api/includes/config.php:8-9` - `DB_USER` defaults to `'root'`,
  `DB_PASS` to `''` (SEC-258).
* **Impact:** any SQL injection or config leak would have full server privileges; the DB itself is
  password-less (anyone reaching MySQL can log in - manual SEC-289/290).
* **Recommendation:** create a `playncode` MySQL user with only SELECT/INSERT/UPDATE on the
  `playncode` schema and a strong password supplied via `PLAYNCODE_DB_*` environment variables; set a
  root password.

### F-07 User enumeration (Medium)
* **Evidence:**
  * SEC-096 timing: wrong password for a registered email took **178 ms** (bcrypt verify) vs **24 ms**
    for an unknown email (median of 7). Login *messages* are identical (SEC-095 passes).
  * SEC-097: `register.php` -> `{"status":"error","message":"An account with this email already exists"}`.
  * SEC-098: `reset-password` -> `{"status":"error","message":"No account found with this email"}`.
* **Impact:** attackers learn which emails have accounts - the input F-01 needs.
* **Recommendation:** verify against a dummy hash when the user does not exist (constant time);
  generic messages for reset ("If an account exists, we sent a link"); rate limiting (F-04).

### F-08 Weak password policy and handling (Medium)
* **Evidence:** registration accepted `123456` (SEC-101), `98765432` (SEC-102) and a password equal
  to the email (SEC-103). `input()` in `includes/bootstrap.php:42-47` trims every field, so
  `"  Spaced#Pw1  "` logs in as `"Spaced#Pw1"` (SEC-104). `strlen()` counts bytes: the 3-character
  password `ééé` passes the 6-character rule (SEC-105). bcrypt ignores bytes after 72: a different
  suffix after 72 bytes still logs in (SEC-106).
* **Recommendation:** minimum 8+ characters counted with `mb_strlen`, block common/breached
  passwords, reject password == email, do not trim passwords, cap length at 72 bytes (or pre-hash).

### F-09 allowBackup enabled (Low)
* **Evidence:** `app/src/main/AndroidManifest.xml:8` `android:allowBackup="true"` (SEC-204, Semgrep
  `playncode-android-allow-backup`).
* **Impact:** `shared_prefs/playncode_pref.xml` (user id, name, email, login flag) can be copied via
  backup/device transfer (manual SEC-277).
* **Recommendation:** `android:allowBackup="false"` or `dataExtractionRules`/`fullBackupContent`
  excluding the prefs file.

### F-10 Missing security headers (Low)
* **Evidence:** API responses (e.g. `GET /playncode_api/`) contain only `Date, Server, X-Powered-By,
  Access-Control-Allow-Origin, Access-Control-Allow-Headers, Content-Type` - no
  `X-Content-Type-Options` (SEC-141), no `X-Frame-Options`/CSP `frame-ancestors` (SEC-142), no
  `Referrer-Policy` (SEC-143); the login response has no `Cache-Control: no-store` (SEC-144).
  `website/dist/index.html` has no CSP meta tag (SEC-251).
* **Recommendation:** in `includes/bootstrap.php` add `X-Content-Type-Options: nosniff`,
  `Cache-Control: no-store`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`,
  `Referrer-Policy: no-referrer`; add a CSP meta tag (or host headers) for the website.

### F-11 Server information disclosure (Low, environment)
* **Evidence:** `Server: Apache/2.4.58 (Win64) OpenSSL/3.1.3 PHP/8.2.12` and
  `X-Powered-By: PHP/8.2.12` on every response (SEC-146/147); 404 pages end with
  `Apache/2.4.58 (Win64) OpenSSL/3.1.3 PHP/8.2.12 Server at localhost Port 8080` (SEC-148);
  `TRACE /playncode_api/` returns `200 message/http` echoing the request headers (SEC-149);
  `GET /dashboard/phpinfo.php` returns the full phpinfo page (SEC-184). XAMPP config:
  `httpd-default.conf:55 ServerTokens Full`, `:65 ServerSignature On`, `httpd.conf:60 Listen 8080`
  (all interfaces) and no `Require local` for `htdocs/dashboard`, so phpinfo is reachable from the LAN.
* **Recommendation:** `ServerTokens Prod`, `ServerSignature Off`, `TraceEnable Off`,
  `expose_php = Off` in php.ini, delete `htdocs/dashboard` (or restrict it with `Require local`).

### F-12 CORS wildcard on state-changing endpoints (Low)
* **Evidence:** `includes/bootstrap.php:6` `Access-Control-Allow-Origin: *`; `POST /reset-password`
  with `Origin: https://evil.example` answered with `Access-Control-Allow-Origin: *` (SEC-163).
  No credentials are allowed (SEC-164 passes) and no cookies exist, which limits the impact.
* **Impact:** any web page a user visits can script login/register/reset requests to a reachable
  API and read the answers - e.g. drive F-01 against the API from the victim's LAN.
* **Recommendation:** the Android app does not need CORS at all; drop the header or allow only the
  known website origin.

### F-13 Public data exposure (Low / Info)
* **Evidence:** `GET /playncode_api/` returns `{"counts":{"users":797,...}}` without authentication
  (SEC-130, `index.php:5`; the number includes test users created by this suite). `get_quiz.php`
  returns `correct_option` for every question (SEC-131, `get_quiz.php:12`).
* **Recommendation:** return only `{"status":"ok"}` from the health check; check quiz answers
  server-side or accept the cheating risk explicitly.

### F-14 Release build not minified (Low)
* **Evidence:** `app/build.gradle.kts:42` `isMinifyEnabled = false` in `release` (SEC-225).
* **Recommendation:** enable R8 (`isMinifyEnabled = true`, `isShrinkResources = true`) with keep
  rules for Retrofit/Gson models. (Obfuscation does not protect secrets - see F-03.)

### F-15 Hard-coded developer LAN IP (Info)
* **Evidence:** `network_security_config.xml:5` `<domain includeSubdomains="true">10.86.52.63</domain>` (SEC-220).
* **Recommendation:** remove it; configure the host via `local.properties` only.

## Checked and not vulnerable

* **SQL injection:** all 15 parameters of the 7 endpoints x error-based, boolean, UNION, time-based
  and stacked payloads (SEC-001..075): no SQL errors, no auth bypass, no extra data, no delays. PDO
  prepared statements with native prepares everywhere (SEC-259, SEC-263); `lesson_id` is cast to int.
* **XSS / injection:** hostile names are stored verbatim and served only as `application/json`
  (SEC-076..083); no reflection of input in any endpoint (SEC-084..090); no JSONP (SEC-091); no
  template evaluation; CRLF header injection impossible (SEC-202).
* **Authentication basics:** identical login error messages (SEC-095), case-insensitive emails and
  duplicate protection (SEC-107..109), empty/wrong-case/other-account passwords rejected, old password
  invalid after reset, bcrypt via `password_hash`, no hash or password in any response (SEC-117/118).
* **Type confusion / mass assignment:** array and JSON object/boolean parameters handled without
  errors or bypass (SEC-111..116); extra `id`, `password_hash`, `created_at`, `role` fields ignored
  (SEC-136..140).
* **Session/CSRF:** no endpoint sets cookies and no tokens exist, so cookie-based CSRF and session
  fixation do not apply (SEC-119..127). The weakness of this stateless design is F-01.
* **Error handling:** malformed JSON, XML bodies, wrong methods (405 on GET/PUT/DELETE/PATCH for all
  three POST endpoints), missing parameters, 1 MB fields, invalid UTF-8, overflow/negative ids: no 500s,
  no stack traces or paths (SEC-150..168, SEC-189..203).
* **File exposure:** `includes/` (also case variants, `::$DATA`, `%2f`, `%00`), `.htaccess`, `.git`,
  backups, `.phps`, setup/schema files and encoded/double-encoded traversal are all blocked
  (SEC-171..188).
* **Android:** only the launcher activity is exported; no exported services/receivers/providers; only
  the INTERNET permission; system trust anchors only; no trust-all TLS, insecure WebView, world-
  readable prefs, logged secrets or stored passwords; password fields masked; release not debuggable;
  third-party endpoints use HTTPS (SEC-205..239 except the findings above).
* **Website:** no source maps, secrets, private endpoints, third-party scripts, mixed content,
  `dangerouslySetInnerHTML` or `eval`; `_blank` links use `noopener`; lockfile committed; npm audit
  0 vulnerabilities (SEC-240..250).
* **Repository:** `local.properties` ignored and untracked, no secrets/keystores in the current tree
  (gitleaks dir: 0), example file empty (SEC-252..254, 257, 270, 271).

## Scanner results (this run)

| Tool | Result |
|---|---|
| Semgrep (p/owasp-top-ten, p/php, p/java, p/typescript, p/secrets + project rules) | 38 results. Product code: 8 WARNING, all covered by F-01, F-03, F-05, F-09, F-12 (plus `exported_activity` = the launcher activity, expected); **0 ERROR in application code (SEC-269 passes)**. Test framework (`testing/`, `.github/`): 3 ERROR `run-shell-injection`, 3 ERROR `use-defused-xml-parse`, 24 WARNING `github-actions-mutable-action-tag` - see below. 5 non-fatal scan errors (partial parsing of workflow shell snippets / `gradlew`, one rule timeout) |
| Trivy fs (vuln + secret + misconfig) | 0 findings (npm lockfiles; no Gradle lockfile -> Android dependencies not resolvable) |
| gitleaks working tree | 0 leaks |
| gitleaks git history | 3 leaks, commit c9b2cde (F-02) |
| npm audit (website) | 0 vulnerabilities |
| OWASP ZAP baseline | not run locally (no Docker) - configured for CI |
| MobSF | not run (no Docker) - manual SEC-275/276 |

### Test-framework observations (not application defects)
* Semgrep `use-defused-xml-parse` (ERROR) in `testing/performance/tools/aggregate_reports.py:71`,
  `testing/test-cases/generate_workbook.py:70`, `testing/tools/junit_summary.py:34` - they parse the
  framework's own JUnit files (trusted input), so risk is negligible; `defusedxml` would silence it.
* Semgrep `run-shell-injection` in `.github/workflows/performance-tests.yml:52,59` and
  `.github/workflows/website-tests.yml:44` - `${{ inputs.* }}` interpolated directly into `run:`
  scripts; pass inputs through `env:` instead. Only users with write access can trigger
  `workflow_dispatch`, so the risk is low.
* Semgrep `github-actions-mutable-action-tag` (24 WARNING) - actions are referenced by tag (`@v4`);
  pinning to commit SHAs protects against a compromised action tag.

## Housekeeping
The suite created throwaway accounts (`sec-*@playncode.test`); remove them locally with
`DELETE FROM users WHERE email LIKE 'sec-%@playncode.test';`.
