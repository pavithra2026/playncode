# Security defects

Confirmed by the security suite on 2026-12-23 (evidence and recommendations:
[`testing/security/reports/FINDINGS.md`](../security/reports/FINDINGS.md)). The application was not modified;
each linked test fails until the defect is fixed.

| ID | Severity | Component | Defect | Test cases |
|---|---|---|---|---|
| F-01 | Critical | API `reset_password.php` | Anyone who knows an email can reset that account's password (no token/OTP/old password) - account takeover. **Fixed 2026-12-29:** a reset now needs a one-time code sent by email | SEC-099 |
| F-02 | High | Git history (commit c9b2cde) | OpenRouter API key and JDoodle clientId/clientSecret committed; JDoodle credentials still in use | SEC-255, SEC-256 |
| F-03 | High | `frontend/app/build.gradle.kts` BuildConfig | JDoodle clientId/clientSecret compiled into the APK in plain text | SEC-228, SEC-229 |
| F-04 | High | API login/register/reset | No lockout or rate limiting (25 failed logins then success; no 429) | SEC-092..094 |
| F-05 | High | `network_security_config.xml`, API URL | Cleartext HTTP allowed globally; credentials sent unencrypted | SEC-219, SEC-223 |
| F-06 | Medium | `includes/config.php` | API uses MySQL `root` with empty password by default | SEC-258 |
| F-07 | Medium | API | User enumeration via login timing (178 ms vs 24 ms), register and reset messages | SEC-096..098 |
| F-08 | Medium | API register/reset | Weak password policy (`123456` accepted), passwords trimmed, byte-length check, bcrypt 72-byte truncation | SEC-101..106 |
| F-09 | Low | `AndroidManifest.xml:8` | `allowBackup="true"` exposes stored user profile | SEC-204 |
| F-10 | Low | API headers, website | No nosniff, framing protection, Referrer-Policy, no-store on login; website has no CSP | SEC-141..144, SEC-251 |
| F-11 | Low | XAMPP Apache (environment) | Version banners, TRACE enabled, `/dashboard/phpinfo.php` reachable | SEC-146..149, SEC-184 |
| F-12 | Low | `includes/bootstrap.php:6` | `Access-Control-Allow-Origin: *` on state-changing endpoints | SEC-163 |
| F-13 | Low | `index.php`, `get_quiz.php` | Public user count; quiz answers sent to client | SEC-130, SEC-131 |
| F-14 | Low | `frontend/app/build.gradle.kts:42` | Release build not minified/obfuscated | SEC-225 |
| F-15 | Info | `network_security_config.xml:5` | Developer LAN IP hard-coded | SEC-220 |

## Status on 2027-01-01

| Finding | Status |
|---|---|
| F-01, F-04, F-07 (login timing, reset), F-08 to F-12, F-14, F-15 | Fixed in the code |
| F-03 | Fixed: the backend runs the code on JDoodle (`run_code.php`), the APK holds no JDoodle key |
| F-13 | User count removed. Open: quiz answers are still sent to the app (SEC-131) |
| F-05 | Cleartext is now limited to the PC's own address. Open: no HTTPS on a local XAMPP (SEC-223) |
| F-07 | Open: sign-up says when an email already has an account (SEC-097), kept so learners understand the error |
| F-02 | Open: the old keys stay in the public Git history until they are replaced at JDoodle and OpenRouter (SEC-255, SEC-256) |
| F-06 | Open: MySQL `root` without a password, the XAMPP default (SEC-258, SEC-290) |
| New: SEC-286 | Open: the `main` branch on GitHub has no protection |
| New: SEC-291 | Open: PHP 8.2 security support ended on 2026-12-31 |
| New: SEC-292 | Open: Windows Firewall allows Apache on public networks |
| New: SEC-279 | Open: login travels over plain HTTP on the local network; checked with a proxy on 2027-01-02. Needs HTTPS |
| New: SEC-281 | Open: the API has no login token, so an edited preference file counts as a login. The test edits it through a debug build |

## Found by the first GitHub run (2027-01-02), fixed the same day

- **SEC-200:** a sign-up name with invalid UTF-8 bytes gave HTTP 500 on a strict MariaDB (XAMPP is not strict, so the
  PC run did not show it). `register.php` now refuses such a name.
- **SEC-269:** Semgrep reported the dummy password hash in `login.php`. It belongs to no account, so the line is marked as
  reviewed. The PC result had used a Semgrep report from 2026-12-23; the scan was run again after the change and passes.
