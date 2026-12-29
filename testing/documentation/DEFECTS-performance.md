# Performance defects and bottlenecks

Found by the k6 performance suite on 2026-12-23 against the local XAMPP API
(`http://localhost:8080/playncode_api`). Measured numbers: [`testing/performance/reports/PERFORMANCE-RESULTS.md`](../performance/reports/PERFORMANCE-RESULTS.md).
The application was **not** modified; the linked PERF cases keep failing until the defect is fixed.
Several items overlap with the security suite ([DEFECTS-security.md](DEFECTS-security.md)); the
cross-reference is given where it applies.

| ID | Severity | Component | Defect | PERF cases (status) |
|---|---|---|---|---|
| PD-01 | Major | `register.php` | Concurrent registrations of the same e-mail return **HTTP 500** instead of "already exists" (check-then-insert race; the UNIQUE-key violation surfaces as "Database error") | PERF-111, PERF-114, PERF-116, PERF-117 (failed) |
| PD-02 | Major | `login.php` | Login time reveals whether an e-mail is registered: wrong password runs bcrypt, unknown e-mail does not (median ratio 13x) | PERF-100 (failed) - same root cause as security F-07 |
| PD-03 | Minor | `reset_password.php` | A reset for a **non-existent** account still computes a bcrypt hash before the UPDATE finds no row - CPU cost of a real reset for every junk request (ratio 18.7x vs. validation rejects) | PERF-136 (failed) |
| PD-04 | Minor | XAMPP `php.ini` (environment) | `display_errors=On` / `display_startup_errors=On`: a request with > 1000 form fields gets a PHP HTML warning **inside the JSON body** (invalid JSON, discloses `max_input_vars` / php.ini) | PERF-193 (failed) |
| PD-05 | Major | `login.php` / `register.php` (bcrypt) | Passwords are silently truncated to 72 bytes: a 1 MB password whose first 72 bytes match logs in | PERF-187 (failed) - same as security F-08 |
| PD-06 | Bottleneck (by design) | bcrypt in login / register / reset | bcrypt endpoints are 13-27x slower than DB reads and dominate CPU; they set the capacity limit of the API | PERF-120, PERF-220 (failed) |
| PD-07 | Observation | XAMPP `php.ini` (environment) | OPcache is disabled (`;zend_extension=opcache`) - every request recompiles the PHP files | PERF-288 (manual) |
| PD-08 | Major (capacity) | `includes/bootstrap.php` `db()` + Windows host | Every request opens a new TCP connection to MySQL; at ~150 req/s Windows ran out of ephemeral ports and both clients and PHP->MySQL connects failed for 13 s | PERF-200, PERF-202, PERF-204, PERF-206 (failed in load) |

---

## PD-01 Concurrent duplicate registration returns HTTP 500

* **Where:** `backend/playncode_api/register.php` - `SELECT 1 FROM users WHERE email = ?` then `INSERT`; the
  `users.email` UNIQUE key rejects the second INSERT, `PDOException` reaches the global handler, which answers
  `500 {"status":"error","message":"Database error. Is MySQL running ..."}`.
* **Evidence (smoke run 2026-12-23 12:21, `reports/api-register-smoke.md`, `junit-api-register-smoke.xml`):**
  every 5th iteration fires 5 parallel POSTs with the same new e-mail. 85 race requests -> 68 HTTP 5xx
  (80 %), i.e. exactly 1 success + 4 x HTTP 500 per batch; `server_errors{ep:register_race}` count = 68;
  overall registration error rate 9.59 % (all from the race). First smoke run: 72 of 90 (same pattern).
  Load run (12:41, 20 VUs): 1160 race requests -> 869 HTTP 5xx (74.9 %); only 5 of 232 batches were clean;
  registration error rate 8.55 % (PERF-114). Ordinary, non-colliding registrations: 1126 of 1126 succeeded.
* **Impact:** a double-tap on "Register" in the app (or a retry on a slow network) shows a misleading
  "Database error"; under load it inflates the error rate.
* **Recommendation:** catch `PDOException` with SQLSTATE `23000` around the INSERT and answer
  `{"status":"error","message":"An account with this email already exists"}` (or use `INSERT IGNORE` and
  check `rowCount()`).

## PD-02 Login timing reveals registered e-mails

* **Evidence (smoke):** `login_badpw` p50 139.4 ms vs `login_unknown` p50 10.7 ms (ratio 12.99, threshold
  <= 2); first smoke run 158.2 ms vs 13.8 ms (11.44).
* **Recommendation:** when no user is found, still run `password_verify()` against a fixed dummy bcrypt hash so
  both paths cost the same. Tracked by the security suite as F-07.

## PD-03 Password reset hashes before checking the account exists

**Fixed 2026-12-29:** the reset token is checked before any hashing. The numbers below are from before the fix.

* **Evidence (smoke):** `reset_unknown` p50 138.3 ms vs `reset_short` (validation reject) p50 7.4 ms (ratio
  18.69, threshold <= 3). A reset for a real account costs the same (`reset_rewrite` p50 147.9 ms).
* **Impact:** every junk reset request burns a full bcrypt hash - a cheap way to load the CPU.
* **Recommendation:** look the account up first and hash only when it exists (together with security F-01:
  add a verification step to reset).

## PD-04 PHP warnings inside JSON responses (environment)

* **Reproduce:** POST `login.php` with `email`, `password` and 2000 extra form fields.
* **Evidence (curl, 2026-12-23):** `HTTP/1.1 200 OK`, `Content-Type: application/json`, body starts with
  `<br /><b>Warning</b>: PHP Request Startup: Input variables exceeded 1000. To increase the limit change max_input_vars in php.ini...`
  followed by the JSON. k6: `pl_many_fields` check failed in 57 of 57 requests.
* **Cause:** `C:\xampp\php\php.ini` has `display_errors=On` and `display_startup_errors=On`; the API's own
  `ini_set('display_errors','0')` in `includes/bootstrap.php` runs too late for request-startup warnings.
* **Recommendation:** set `display_errors=Off` / `display_startup_errors=Off` in any shared or production
  php.ini (log instead).

## PD-05 bcrypt 72-byte password truncation

* **Evidence:** `pl_login_pw_1mb` - account registered with a 72 x `p` password; login with a 1 MB password of
  `p` characters succeeds (57 of 57). Reproduced with curl: a 100-byte password and `<72 x p>XYZ-anything`
  both log in to the 72-byte account (temporary account `perf-trunc-check-0@playncode.test`, deleted afterwards).
* **Recommendation:** reject passwords longer than 72 bytes at registration/reset, or pre-hash
  (e.g. HMAC-SHA-256) before bcrypt. Tracked by the security suite as F-08.

## PD-06 bcrypt is the capacity bottleneck (by design)

* **Evidence (smoke, `reports/SUMMARY-smoke.md`):** median of endpoint p50s - DB reads 10.1 ms, auth rejected
  before bcrypt 5.7 ms, **auth with bcrypt 146.7 ms**. `register` p50 146.7 ms vs `register_missing` 5.4 ms
  (PERF-120 ratio 27.2 > 20); in the mixed workload auth p50 is 12.75x read p50 (PERF-220, limit 10).
  Load run: bcrypt endpoints median p50 174.2 ms vs DB reads 16.0 ms; mixed workload auth 134.1 ms vs read
  10.3 ms (ratio 13.01, PERF-220 fails again). httpd CPU peaked at 36-43 % of the 16-thread machine while
  the login/register/reset scripts ran (12:40-12:45), vs < 15 % for the read scripts.
* **This is expected behaviour of a password hash**, recorded because the catalog's bottleneck criteria
  fail: login, register and reset determine how many users the server can handle.
* **Recommendation:** keep bcrypt cost 10, but add rate limiting on the auth endpoints (security F-04), keep
  sessions long-lived in the app so users rarely re-authenticate, and size capacity on auth req/s.

## PD-08 New MySQL connection per request exhausts Windows ephemeral ports at ~150 req/s

* **Where:** `includes/bootstrap.php` `db()` creates a non-persistent `PDO` to `127.0.0.1:3306` for every
  request, so every API request costs one client-side TCP port on the Apache host that then sits in TIME_WAIT.
  Windows' default dynamic range is 16 384 ports (`Get-NetTCPSetting`: 49152 + 16384).
* **Evidence (load run, `reports/api-connections-load.md`, `junit-api-connections-load.xml`):** api-connections
  at 20 VUs reached 152.8 req/s (keep-alive, `Connection: close` and 10/30-request parallel bursts against the
  health endpoint). From 12:51:08 to 12:51:21 IST: k6 `dial tcp 127.0.0.1:8080: connectex: Only one usage of
  each socket address ... is normally permitted` and Apache error.log `[playncode_api] SQLSTATE[HY000] [2002]
  Only one usage of each socket address` (620 lines) -> HTTP 500 "Database error". 2 869 of 19 033 requests
  failed (15.07 %); 30-request bursts fully succeeded in 76.6 %; requests after the keep-alive timeout 83.5 %.
  MySQL itself was far from its limit (`Threads_connected` peak 28 of 151).
* **Impact:** a sustained ~150 req/s on a Windows/XAMPP host makes the API fail for every client on that
  machine (in this run also for the other test suites sharing it) until TIME_WAIT sockets expire.
  The `Connection: close` part of the test (new client socket per request) contributes to the same pool.
* **Recommendation:** reuse DB connections (`PDO::ATTR_PERSISTENT => true`) or connect through a local
  socket / named pipe; for Windows hosts widen the dynamic port range or shorten `TcpTimedWaitDelay`; keep
  HTTP keep-alive enabled for clients. Re-run `api-connections` with `-Profile load` after the change.

## PD-07 OPcache disabled (observation)

`C:\xampp\php\php.ini` line 964: `;zend_extension=opcache`. Not a code defect; enable OPcache in any
environment used for performance sign-off. Manual case PERF-288.

## Not a defect (test-design notes)

* **PERF-198 keep-alive vs. close** failed in the first smoke run with ratio 1.12 under a strict `<= 1.0`
  criterion: on loopback a TCP connect costs < 1 ms, so medians differ only by noise. The criterion was
  changed to `<= 1.25`; it passed in the second run.
* **PERF-190 10 KB `language` parameter**: Apache answers **414 URI Too Long** (LimitRequestLine 8190) before
  PHP runs - correct protective behaviour. The first run expected only 400/404; the case now accepts
  400/404/414 (still no 5xx allowed).
* **Over-long e-mails (observation, not executed):** `filter_var` accepts a 228-character address while
  `users.email` is `VARCHAR(190)` and MariaDB runs without strict mode (`@@sql_mode` has no
  `STRICT_TRANS_TABLES`), so such an address would be silently truncated on INSERT. Not exercised by the perf
  suite (it would create a row that does not match the cleanup pattern); flagged for the functional/security suites.
