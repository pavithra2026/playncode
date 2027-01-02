"""Generate testing/test-cases/catalog/security.json (SEC-001 .. SEC-300) from the security suite.

Run from the repo root:  python testing/security/tools/build_catalog.py
Every Automated case is cross-checked: the referenced test file must contain the test name AND
the case ID (as SEC-NNN or SEC_NNN), so the catalog and the code cannot drift apart silently.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "testing/test-cases/catalog/security.json"
T = "testing/security/tests/"
T_SQL, T_AUTH, T_HTTP, T_AND, T_WEB = (T + f for f in (
    "test_api_sql_injection.py", "test_api_auth_access.py", "test_api_http_config.py",
    "test_android_static.py", "test_website_repo_static.py"))
FINDINGS = "testing/security/reports/FINDINGS.md"

PRE = {
    "API": "PlayNCode API running (XAMPP Apache+MySQL on :8080 or testing/backend-harness/start-backend.sh); database seeded",
    "Android app": "Repository checked out; debug APK built (./gradlew assembleDebug) where the APK is inspected",
    "Website": "Repository checked out; website built (cd website && npm ci && npm run build)",
    "Repository": "Repository checked out with full git history (fetch-depth 0)",
}
API_STEP0 = "Set PLAYNCODE_API_BASE (default http://localhost:8080/playncode_api)"

cases: list[dict] = []


def add(platform, module, ttype, scenario, steps, data, expected, priority, severity,
        status="Automated", ref="", remarks="", pre=None):
    n = len(cases) + 1
    cases.append({
        "id": f"SEC-{n:03d}", "platform": platform, "module": module, "testing_type": ttype,
        "scenario": scenario, "preconditions": pre or PRE[platform], "steps": steps, "test_data": data,
        "expected": expected, "priority": priority, "severity": severity, "automation_status": status,
        "automation_ref": ref, "remarks": remarks,
    })


def finding(fid):
    return f"Confirmed vulnerability {fid} - test fails by design until fixed (see {FINDINGS})"


# ------------------------------------------------------------------ SEC-001..075 SQL injection matrix
PARAMS = [
    ("login.php", "email", "POST"), ("login.php", "password", "POST"), ("register.php", "name", "POST"),
    ("register.php", "email", "POST"), ("register.php", "password", "POST"), ("reset-password", "email", "POST"),
    ("reset-password", "new_password", "POST"), ("getLessonDetail.php", "lesson_id", "GET"),
    ("getLessonDetail.php", "language", "GET"), ("get_lesson.php", "lesson_id", "GET"),
    ("get_lesson.php", "language", "GET"), ("get_quiz.php", "lesson_id", "GET"), ("get_quiz.php", "language", "GET"),
    ("get_coding.php", "lesson_id", "GET"), ("get_coding.php", "language", "GET"),
]
CLASSES = [
    ("error-based (quote breaking)", "test_sqli_error_based", "' \" / 1'", "no SQL error text, no HTTP 500"),
    ("boolean tautology", "test_sqli_boolean_tautology", "' OR '1'='1 / 1 OR 1=1", "no authentication bypass and no extra rows"),
    ("UNION-based extraction", "test_sqli_union_select", "' UNION SELECT 1,2,...-- -", "no injected columns or data returned"),
    ("time-based blind", "test_sqli_time_based_blind", "' AND SLEEP(3)-- - / 1 AND SLEEP(3)", "response in < 2.5 s (SLEEP not executed)"),
    ("stacked query / comment truncation", "test_sqli_stacked_query", "'; SELECT SLEEP(3); -- -", "second statement not executed (< 2.5 s), comment does not truncate the query"),
]
SEMANTIC = {
    "login.php": "login must still fail for the test victim (status=error, no user object)",
    "register.php": "the value is stored verbatim (login returns it unchanged) or rejected by validation",
    "reset-password": "no row other than the targeted test user is matched/updated",
    "getLessonDetail.php": "response identical to the sanitised value (PHP int cast / unknown language)",
    "get_lesson.php": "response identical to the sanitised value",
    "get_quiz.php": "list identical to the sanitised value's list",
    "get_coding.php": "list identical to the sanitised value's list",
}
for ep, param, method in PARAMS:
    for cname, func, payload, exp in CLASSES:
        sev = "Critical" if ep in ("login.php", "reset-password", "register.php") else "Major"
        add("API", "SQL Injection", "DAST - Injection",
            f"{method} /{ep} '{param}' resists {cname} SQL injection",
            [API_STEP0, f"Send {method} /{ep} with the {cname} payload in '{param}' (other fields valid)",
             "Measure response time and inspect status, headers and body",
             "Where relevant, log in / re-query to confirm stored data and that no other rows changed"],
            payload, f"HTTP != 500, JSON content type, {exp}; {SEMANTIC[ep]}",
            "High", sev, ref=f"{T_SQL}#{func}",
            remarks="Parametrised test; case ID is in the pytest node id. Reset-password payloads are scoped to sec- test users")

# ------------------------------------------------------------------ SEC-076..091 XSS
XSS = ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>", "<svg/onload=alert(1)>", "javascript:alert(document.cookie)",
       "\"><iframe src=javascript:alert(1)>", "{{7*7}} (template injection)", "${7*7}<%= 7*7 %> (template injection)",
       "URL-encoded %3Cscript%3E payload"]
for p in XSS:
    add("API", "XSS", "DAST - Injection", f"Stored XSS: display name {p} is stored verbatim and served only as JSON",
        [API_STEP0, "Register a sec- user with the payload as name", "Log in as that user",
         "Check Content-Type and that the returned name equals the payload (not evaluated)"],
        p, "Registration succeeds, login returns the exact payload with Content-Type application/json; no template evaluation",
        "High", "Major", ref=f"{T_AUTH}#test_stored_xss_name_returned_only_as_json",
        remarks="Clients (Android TextView) render as plain text; web clients must escape. Missing nosniff tracked in SEC-141")
for ep, prm in [("login.php", "email"), ("register.php", "email"), ("reset-password", "email"),
                ("getLessonDetail.php", "language"), ("get_lesson.php", "language"), ("get_quiz.php", "language"), ("get_coding.php", "language")]:
    add("API", "XSS", "DAST - Injection", f"Reflected XSS: /{ep} does not echo a script tag sent in '{prm}'",
        [API_STEP0, f"Call /{ep} with <script>alert(ID)</script> in '{prm}'", "Search the body for the marker"],
        "<script>alert('SEC-xxx')</script>", "Marker not present in the response; Content-Type application/json",
        "Medium", "Major", ref=f"{T_AUTH}#test_reflected_xss_not_echoed")
add("API", "XSS", "DAST - Injection", "JSONP callback parameter is ignored (no script-executable response)",
    [API_STEP0, "GET get_quiz.php?lesson_id=1&language=python&callback=alert", "Check the body starts with JSON, not alert("],
    "callback=alert", "Plain JSON array returned", "Medium", "Major", ref=f"{T_AUTH}#test_SEC_091_jsonp_callback_parameter_ignored")

# ------------------------------------------------------------------ SEC-092..129 Authentication
A = lambda *a, **k: add("API", *a, **k)  # noqa: E731
A("Authentication", "DAST - Brute force", "Login brute force is throttled or locked out after repeated failures",
  [API_STEP0, "Register a sec- user", "Send 25 logins with wrong passwords", "Send 1 login with the right password"],
  "25 wrong passwords (bounded probe)", "HTTP 429 / lockout before the 26th attempt", "High", "Major",
  ref=f"{T_AUTH}#test_SEC_092_login_brute_force_is_throttled", remarks=finding("F-04"))
A("Rate Limiting", "DAST - Brute force", "Registration endpoint is rate limited",
  [API_STEP0, "Send 20 register requests in quick succession"], "20 invalid registrations", "At least one HTTP 429",
  "Medium", "Minor", ref=f"{T_AUTH}#test_SEC_093_registration_is_rate_limited", remarks=finding("F-04"))
A("Rate Limiting", "DAST - Brute force", "Reset-password endpoint is rate limited",
  [API_STEP0, "Send 20 reset-password requests for non-existent sec- emails"], "20 requests", "At least one HTTP 429",
  "High", "Major", ref=f"{T_AUTH}#test_SEC_094_reset_password_is_rate_limited", remarks=finding("F-04"))
A("User Enumeration", "DAST - Enumeration", "Login returns an identical message for unknown email and wrong password",
  [API_STEP0, "Log in with a registered email + wrong password", "Log in with an unregistered email", "Compare bodies"],
  "registered vs unregistered email", "Both: {status:error, message:'Invalid email or password'}", "Medium", "Minor",
  ref=f"{T_AUTH}#test_SEC_095_login_same_message_for_unknown_email_and_wrong_password")
A("User Enumeration", "DAST - Enumeration", "Login response time does not reveal whether an email is registered",
  [API_STEP0, "Measure the median of 7 failed logins for a registered email", "Measure the median for an unknown email", "Compare"],
  "7 samples each", "Difference < 40 ms or < 2x", "Medium", "Minor",
  ref=f"{T_AUTH}#test_SEC_096_login_timing_does_not_reveal_registered_emails", remarks=finding("F-07"))
A("User Enumeration", "DAST - Enumeration", "Registration does not confirm that an email already has an account",
  [API_STEP0, "Register a sec- user", "Register again with the same email"], "duplicate email",
  "Generic response that does not confirm the account exists", "Low", "Minor",
  ref=f"{T_AUTH}#test_SEC_097_register_does_not_reveal_existing_accounts", remarks=finding("F-07"))
A("User Enumeration", "DAST - Enumeration", "Reset-password does not reveal whether an email is registered",
  [API_STEP0, "POST /reset-password for an unregistered email", "Inspect message"], "unregistered sec- email",
  "Generic message (e.g. 'If the account exists...')", "Medium", "Minor",
  ref=f"{T_AUTH}#test_SEC_098_reset_password_does_not_reveal_account_existence", remarks=finding("F-07"))
A("Access Control", "DAST - Broken access control", "Password reset requires proof of account ownership (no unauthenticated takeover)",
  [API_STEP0, "Register a sec- victim user", "As an unauthenticated caller POST /reset-password with the victim email and a new password",
   "Try to log in with the attacker's password"], "victim email + attacker password",
  "Reset refused without an emailed token/OTP or the current password; attacker cannot log in", "High", "Critical",
  ref=f"{T_AUTH}#test_SEC_099_reset_password_requires_proof_of_ownership", remarks=finding("F-01"))
A("Authentication", "DAST - Functional security", "Old password stops working after a password reset",
  [API_STEP0, "Register a sec- user", "Reset its password", "Log in with the old password"], "old password",
  "status=error", "Medium", "Major", ref=f"{T_AUTH}#test_SEC_100_old_password_rejected_after_reset")
A("Password Policy", "DAST - Policy", "Common 6-character password '123456' is rejected at registration",
  [API_STEP0, "Register a sec- user with password 123456"], "123456", "status=error (password too weak)", "Medium", "Minor",
  ref=f"{T_AUTH}#test_SEC_101_common_six_character_password_rejected", remarks=finding("F-08"))
A("Password Policy", "DAST - Policy", "Digits-only password is rejected (complexity requirement)",
  [API_STEP0, "Register with password 98765432"], "98765432", "status=error", "Low", "Minor",
  ref=f"{T_AUTH}#test_SEC_102_digits_only_password_rejected", remarks=finding("F-08"))
A("Password Policy", "DAST - Policy", "Password identical to the email address is rejected",
  [API_STEP0, "Register with password == email"], "email as password", "status=error", "Low", "Minor",
  ref=f"{T_AUTH}#test_SEC_103_password_equal_to_email_rejected", remarks=finding("F-08"))
A("Password Policy", "DAST - Policy", "Leading/trailing whitespace in passwords is preserved, not silently trimmed",
  [API_STEP0, "Register with '  Spaced#Pw1  '", "Log in with 'Spaced#Pw1'"], "password with surrounding spaces",
  "Login with the trimmed password fails", "Low", "Trivial",
  ref=f"{T_AUTH}#test_SEC_104_password_whitespace_preserved", remarks=finding("F-08"))
A("Password Policy", "DAST - Policy", "Minimum password length is counted in characters, not bytes",
  [API_STEP0, "Register with a 3-character password of 2-byte characters (6 bytes)"], "ééé", "status=error",
  "Low", "Minor", ref=f"{T_AUTH}#test_SEC_105_password_length_counted_in_characters", remarks=finding("F-08"))
A("Password Policy", "DAST - Policy", "Passwords longer than 72 bytes are not silently truncated by bcrypt",
  [API_STEP0, "Register with 72 x 'B' + suffix A", "Log in with 72 x 'B' + suffix B"], "83-byte passwords",
  "Login fails (full password verified or length capped at registration)", "Low", "Minor",
  ref=f"{T_AUTH}#test_SEC_106_long_password_not_truncated", remarks=finding("F-08"))
A("Authentication", "DAST - Functional security", "Login treats the email case-insensitively",
  [API_STEP0, "Register a sec- user", "Log in with the email in upper case"], "UPPER-CASE email", "status=success",
  "Low", "Minor", ref=f"{T_AUTH}#test_SEC_107_login_email_case_insensitive")
A("Authentication", "DAST - Functional security", "Registration rejects a duplicate email that differs only in case",
  [API_STEP0, "Register a sec- user", "Register again with the upper-case email"], "UPPER-CASE duplicate", "status=error",
  "Medium", "Major", ref=f"{T_AUTH}#test_SEC_108_duplicate_registration_with_different_case_rejected",
  remarks="Prevents duplicate/shadow accounts")
A("Authentication", "DAST - Functional security", "Registration rejects a duplicate email padded with whitespace",
  [API_STEP0, "Register a sec- user", "Register again with '  email  '"], "whitespace-padded duplicate", "status=error",
  "Medium", "Major", ref=f"{T_AUTH}#test_SEC_109_duplicate_registration_with_whitespace_rejected")
A("Authentication", "DAST - Functional security", "Login with an empty password is rejected",
  [API_STEP0, "Log in with a registered email and empty password"], "password=''", "status=error", "High", "Critical",
  ref=f"{T_AUTH}#test_SEC_110_empty_password_rejected")
for ep in ("login.php", "register.php", "reset-password"):
    A("Input Validation", "DAST - Type confusion", f"/{ep} handles array-typed form parameters (field[]=...) safely",
      [API_STEP0, f"POST /{ep} with every field sent as an array (email[]=...)"], "email[]=a&password[]=b",
      "HTTP < 500, no PHP warning/trace in body, status=error", "Medium", "Major",
      ref=f"{T_AUTH}#test_array_parameters_handled")
for ep, d in (("login.php", '{"email":["a@b.c"],"password":true}'), ("register.php", '{"name":{"$gt":""},"email":null,"password":123456}'),
              ("reset-password", '{"email":{"$ne":null},"new_password":["Abcdef123"]}')):
    A("Input Validation", "DAST - Type confusion", f"/{ep} handles JSON bodies with wrong value types (objects, arrays, booleans)",
      [API_STEP0, f"POST /{ep} with Content-Type application/json and the body in Test Data"], d,
      "HTTP < 500, no internals leaked, status=error (no NoSQL-style operator bypass)", "Medium", "Major",
      ref=f"{T_AUTH}#test_json_type_confusion_handled")
A("Sensitive Data Exposure", "DAST - Data exposure", "Login response contains no password or password hash",
  [API_STEP0, "Log in as a sec- user", "Inspect the JSON"], "valid credentials", "user object has only id, name, email",
  "High", "Critical", ref=f"{T_AUTH}#test_SEC_117_login_response_has_no_password_or_hash")
A("Sensitive Data Exposure", "DAST - Data exposure", "Registration response does not echo the password or its hash",
  [API_STEP0, "Register a sec- user", "Search the body for the password and '$2y$'"], "unique password", "Neither present",
  "High", "Major", ref=f"{T_AUTH}#test_SEC_118_register_response_does_not_echo_password")
for ep in ("login.php", "register.php", "reset-password", "(index / health)", "getLessonDetail.php", "get_lesson.php", "get_quiz.php", "get_coding.php"):
    add("API", "Session Management", "DAST - Session", f"{ep} sets no cookies (cookie-based CSRF / session fixation not applicable)",
        [API_STEP0, f"Call {ep}", "Inspect response headers for Set-Cookie"], "N/A", "No Set-Cookie header", "Low", "Minor",
        ref=f"{T_AUTH}#test_no_cookies_set_csrf_not_applicable",
        remarks="The API is stateless; CSRF relevance is limited to the unauthenticated reset-password flaw (F-01)")
A("Session Management", "DAST - Session", "Login issues no bearer/session token (stateless design is documented)",
  [API_STEP0, "Log in", "Check for token/access_token/session/jwt fields"], "valid credentials", "No token fields",
  "Low", "Minor", ref=f"{T_AUTH}#test_SEC_127_login_issues_no_bearer_token",
  remarks="Design note: the app trusts a local is_logged_in flag (see SEC-281)")
A("Authentication", "DAST - Functional security", "Password comparison is case-sensitive",
  [API_STEP0, "Log in with the password with swapped case"], "swapcase(password)", "status=error", "High", "Major",
  ref=f"{T_AUTH}#test_SEC_128_password_is_case_sensitive")
A("Authentication", "DAST - Functional security", "Password of a different account does not authenticate this account",
  [API_STEP0, "Register users A and B", "Log in as A with B's password"], "two sec- users", "status=error", "High", "Critical",
  ref=f"{T_AUTH}#test_SEC_129_password_of_another_account_rejected")

# ------------------------------------------------------------------ SEC-130..140 access control / exposure
A("Information Disclosure", "DAST - Data exposure", "Health endpoint does not disclose the number of registered users",
  [API_STEP0, "GET /playncode_api/ without credentials", "Inspect counts"], "N/A", "No users count in the public response",
  "Low", "Minor", ref=f"{T_AUTH}#test_SEC_130_health_endpoint_does_not_disclose_user_count", remarks=finding("F-13"))
A("Business Logic", "DAST - Data exposure", "Quiz endpoint does not send the correct answers to the client before answering",
  [API_STEP0, "GET get_quiz.php?lesson_id=1&language=python", "Look for correct_option"], "python lesson 1",
  "Answers are validated server-side; correct_option not exposed", "Low", "Trivial",
  ref=f"{T_AUTH}#test_SEC_131_quiz_answers_not_sent_to_client", remarks=finding("F-13"))
for ep in ("getLessonDetail.php", "get_lesson.php", "get_quiz.php", "get_coding.php"):
    A("Access Control", "DAST - Data exposure", f"Public /{ep} exposes no user data (email, password, ids)",
      [API_STEP0, f"GET /{ep}?lesson_id=1&language=python", "Search for user-related fields"], "lesson 1",
      "Only lesson content returned", "Medium", "Major", ref=f"{T_AUTH}#test_public_lesson_endpoints_expose_no_user_data")
for f, why in (("id", "choose own user id"), ("password_hash", "inject a known hash"), ("created_at", "forge metadata"), ("role", "self-assign admin")):
    A("Access Control", "DAST - Mass assignment", f"Register ignores extra field '{f}' (mass assignment to {why})",
      [API_STEP0, f"POST register.php with an additional '{f}' field", "Log in and inspect the user object"], f"{f}=<attacker value>",
      "Extra field ignored; password works; user id is server-assigned", "Medium", "Major", ref=f"{T_AUTH}#test_mass_assignment_ignored")
A("Access Control", "DAST - IDOR", "Login ignores client-supplied id/user_id (no impersonation of user 1)",
  [API_STEP0, "Log in as a sec- user adding id=1&user_id=1"], "id=1", "Returned user is the authenticated sec- user",
  "High", "Critical", ref=f"{T_AUTH}#test_SEC_140_login_ignores_client_supplied_user_id")

# ------------------------------------------------------------------ SEC-141..170 HTTP hardening
H = lambda scen, steps, data, exp, pr, sev, func, rem="", mod="Security Headers", tt="DAST - Configuration": add(  # noqa: E731
    "API", mod, tt, scen, [API_STEP0] + steps, data, exp, pr, sev, ref=f"{T_HTTP}#{func}", remarks=rem)
H("API responses send X-Content-Type-Options: nosniff", ["GET /", "Inspect headers"], "N/A", "nosniff present", "Medium", "Minor",
  "test_SEC_141_x_content_type_options_nosniff", finding("F-10"))
H("API responses forbid framing (X-Frame-Options or CSP frame-ancestors)", ["GET /", "Inspect headers"], "N/A", "XFO DENY or frame-ancestors 'none'",
  "Low", "Minor", "test_SEC_142_framing_protection", finding("F-10"))
H("API responses send a Referrer-Policy header", ["GET /"], "N/A", "Referrer-Policy present", "Low", "Trivial", "test_SEC_143_referrer_policy", finding("F-10"))
H("Login response is not cacheable (Cache-Control: no-store)", ["Log in", "Inspect Cache-Control"], "valid credentials", "no-store",
  "Medium", "Minor", "test_SEC_144_login_response_not_cacheable", finding("F-10"))
H("HSTS is sent when the API is served over HTTPS", ["GET / over HTTPS", "Inspect Strict-Transport-Security"], "N/A", "max-age set",
  "Low", "Minor", "test_SEC_145_hsts_when_served_over_https", "Skipped automatically on plain-HTTP environments (local XAMPP / CI)")
H("Server header does not disclose software versions", ["GET /", "Inspect Server"], "N/A", "No version numbers",
  "Low", "Minor", "test_SEC_146_server_header_hides_versions", finding("F-11"), "Information Disclosure")
H("X-Powered-By header is not sent", ["GET /"], "N/A", "Header absent", "Low", "Minor", "test_SEC_147_x_powered_by_absent", finding("F-11"), "Information Disclosure")
H("404 error pages carry no server signature", ["GET a non-existent .php"], "sec-does-not-exist.php", "No 'Apache/x.y PHP/x.y Server at' footer",
  "Low", "Minor", "test_SEC_148_error_pages_have_no_server_signature", finding("F-11"), "Information Disclosure")
H("HTTP TRACE is disabled (no cross-site tracing)", ["Send TRACE / with a marker header", "Check echo"], "X-Sec-Probe header",
  "405/501, request not echoed", "Low", "Minor", "test_SEC_149_trace_method_disabled", finding("F-11"), "HTTP Methods")
for ep in ("login.php", "register.php", "reset-password"):
    for m in ("GET", "PUT", "DELETE", "PATCH"):
        H(f"{m} /{ep} is rejected with 405 (POST only)", [f"Send {m} /{ep} with credentials in the query string"], "query-string credentials",
          "HTTP 405 JSON error; nothing processed", "Medium", "Minor", "test_state_changing_endpoints_reject_other_methods", "", "HTTP Methods")
H("OPTIONS preflight returns 204 with an empty body", ["Send OPTIONS login.php with Origin + Access-Control-Request-Method"], "Origin http://localhost:5173",
  "204, empty body", "Low", "Trivial", "test_SEC_162_options_preflight_returns_204_without_body", "", "CORS")
H("CORS does not allow any origin on the state-changing reset-password endpoint",
  ["POST /reset-password with Origin: https://evil.example", "Inspect Access-Control-Allow-Origin"], "Origin https://evil.example",
  "Origin not allowed (no * / no reflection)", "Medium", "Minor", "test_SEC_163_cors_not_wildcard_on_state_changing_endpoint", finding("F-12"), "CORS")
H("CORS never allows credentials", ["Preflight from evil origin", "Inspect Access-Control-Allow-Credentials"], "Origin https://evil.example",
  "Header absent / not true", "Medium", "Major", "test_SEC_164_cors_does_not_allow_credentials", "", "CORS")
H("Malformed JSON body is handled without a server error", ["POST login.php with a truncated JSON body"], '{"email": "a@b.c", "password": ',
  "status=error, HTTP < 500, no internals", "Medium", "Minor", "test_SEC_165_malformed_json_body_handled", "", "Error Handling", "DAST - Robustness")
H("Unexpected Content-Type (XML) is handled without a server error", ["POST register.php with an XML body"], "<user>...</user>",
  "status=error, HTTP < 500 (no XML parsing / XXE surface)", "Medium", "Minor", "test_SEC_166_unexpected_content_type_handled", "", "Error Handling", "DAST - Robustness")
H("Method errors are JSON without internals", ["GET login.php"], "N/A", "405 JSON, no stack trace", "Low", "Minor",
  "test_SEC_167_method_errors_are_json_without_internals", "", "Error Handling", "DAST - Robustness")
H("Lesson endpoint without parameters returns 400 without internals", ["GET getLessonDetail.php"], "no params", "400 JSON", "Low", "Trivial",
  "test_SEC_168_lesson_endpoint_without_parameters_returns_400", "", "Error Handling", "DAST - Robustness")
H("JSON responses declare charset=utf-8 (no charset sniffing)", ["GET /", "Inspect Content-Type"], "N/A", "application/json; charset=utf-8",
  "Low", "Trivial", "test_SEC_169_json_responses_declare_utf8_charset")
H("CORS preflight does not allow arbitrary request headers (Authorization, custom)", ["Preflight requesting Authorization, X-Admin"],
  "Access-Control-Request-Headers: Authorization, X-Admin", "Only Content-Type allowed", "Low", "Minor",
  "test_SEC_170_cors_allowed_headers_are_minimal", "", "CORS")

# ------------------------------------------------------------------ SEC-171..188 path exposure
P = lambda scen, path, exp, sev, func, rem="", pr="High": add(  # noqa: E731
    "API", "Path Traversal & File Exposure", "DAST - Forced browsing", scen,
    [API_STEP0, f"Request {path} without path normalisation", "Inspect status and body"], path, exp, pr, sev, ref=f"{T_HTTP}#{func}", remarks=rem)
P("includes/config.php (DB credentials) cannot be fetched", "/playncode_api/includes/config.php", "403/404, no DB_PASS", "Critical", "test_SEC_171_includes_config_blocked")
P("includes/bootstrap.php cannot be fetched", "/playncode_api/includes/bootstrap.php", "403/404", "Major", "test_SEC_172_includes_bootstrap_blocked")
P("includes/ directory is not listed", "/playncode_api/includes/", "403/404, no 'Index of'", "Major", "test_SEC_173_includes_directory_not_listed")
P("Case variant Includes/config.php does not bypass the block (Windows case-insensitive FS)", "/playncode_api/Includes/config.php", "403/404", "Critical", "test_SEC_174_includes_case_variant_blocked")
P("NTFS alternate data stream suffix (::$DATA) does not reveal PHP source", "/playncode_api/login.php::$DATA", "No PHP source in body", "Critical", "test_SEC_175_windows_ads_suffix_does_not_reveal_source")
P(".htaccess is not served", "/playncode_api/.htaccess", "403/404", "Minor", "test_SEC_176_htaccess_not_served", pr="Medium")
P(".git metadata is not served at the web-server root", "/.git/HEAD", "403/404", "Major", "test_SEC_177_git_metadata_not_served_at_server_root")
P(".git metadata is not served inside the API folder", "/playncode_api/.git/config", "403/404", "Major", "test_SEC_178_git_metadata_not_served_in_api_folder")
P("Encoded ../ sequences cannot escape the document root", "/playncode_api/%2e%2e/%2e%2e/.../windows/win.ini", "No win.ini / passwd content", "Critical", "test_SEC_179_encoded_dot_dot_cannot_escape_docroot")
P("Encoded slash does not bypass the includes/ block", "/playncode_api/includes%2fconfig.php", "Not 200, no DB_PASS", "Critical", "test_SEC_180_encoded_slash_does_not_bypass_includes_block")
P("No backup copies of PHP files are downloadable", "/playncode_api/login.php{.bak,~,.old,.orig,.swp,.save}", "404", "Major", "test_SEC_181_no_backup_copies_of_php_files", pr="Medium")
P("PHP source view (.phps) is not enabled", "/playncode_api/login.phps", "403/404", "Major", "test_SEC_182_php_source_view_not_enabled", pr="Medium")
P("language parameter with ../ does not read files", "getLessonDetail.php?language=../../../../windows/win.ini", "404 Lesson not found", "Major", "test_SEC_183_language_parameter_path_traversal_returns_not_found")
P("phpinfo() page is not exposed on the Apache that serves the API", "/dashboard/phpinfo.php", "403/404", "Minor", "test_SEC_184_phpinfo_not_exposed_on_web_server", finding("F-11"), pr="Medium")
P("Backend setup files (setup_db.php, schema.sql, seed/) are not served", "/playncode_api/setup_db.php, schema.sql, seed/", "403/404", "Major", "test_SEC_185_backend_setup_files_not_served")
P("Documentation/env files are not served from the API folder", "/playncode_api/README.md, API.md, composer.json, .env", "403/404", "Minor", "test_SEC_186_documentation_files_not_served_from_api", pr="Low")
P("Null byte in the URL path does not expose config.php", "/playncode_api/includes/config.php%00.txt", "400/403/404", "Major", "test_SEC_187_null_byte_in_path_rejected")
P("Double-URL-encoded traversal is rejected", "/playncode_api/%252e%252e/%252e%252e/windows/win.ini", "400/403/404", "Major", "test_SEC_188_double_encoded_traversal_rejected")

# ------------------------------------------------------------------ SEC-189..203 input size / encoding
I = lambda scen, steps, data, exp, sev, func, pr="Medium": add(  # noqa: E731
    "API", "Input Validation", "DAST - Robustness", scen, [API_STEP0] + steps, data, exp, pr, sev, ref=f"{T_HTTP}#{func}")
I("1 MB display name is rejected quickly without a server error", ["POST register.php with a 1,000,000-char name"], "name = 'A' x 1e6",
  "'Name is too long' in < 5 s", "Minor", "test_SEC_189_one_megabyte_name_rejected_gracefully")
I("1 MB email is rejected quickly without a server error", ["POST register.php with a 1 MB email"], "email = 'a' x 1e6 @playncode.test",
  "status=error in < 5 s, HTTP < 500", "Minor", "test_SEC_190_one_megabyte_email_rejected_gracefully")
I("1 MB password does not exhaust the server (hashing DoS)", ["POST login.php with a 1 MB password"], "password = 'P' x 1e6",
  "Response in < 5 s, HTTP < 500", "Major", "test_SEC_191_one_megabyte_password_does_not_exhaust_server")
I("10,000-character language value is handled", ["GET get_quiz.php with a 10k language"], "language = 'x' x 10000",
  "414 from Apache or [] from PHP; no 500", "Minor", "test_SEC_192_very_long_language_value", "Low")
I("Integer-overflow lesson_id is handled", ["GET getLessonDetail.php?lesson_id=99999999999999999999999"], "lesson_id overflow",
  "400/404, no internals", "Minor", "test_SEC_193_integer_overflow_lesson_id", "Low")
I("Negative lesson_id is rejected", ["GET getLessonDetail.php?lesson_id=-1&language=python"], "lesson_id=-1", "HTTP 400", "Minor",
  "test_SEC_194_negative_lesson_id", "Low")
I("Hex/exponent/float/space-padded lesson_id values are not reinterpreted unsafely", ["GET get_quiz.php with 0x1, 1e3, 1.9, ' 1'"],
  "0x1, 1e3, 1.9, ' 1'", "HTTP 200 JSON, no errors", "Minor", "test_SEC_195_hex_and_exponent_lesson_id_not_reinterpreted", "Low")
I("Emoji and CJK characters in the name round-trip intact (utf8mb4)", ["Register with an emoji/CJK name", "Log in"], "sec 😀 你好",
  "Returned name identical", "Minor", "test_SEC_196_emoji_name_round_trips", "Low")
I("Unicode bidi-override characters in names are stored verbatim (rendering is the client's job)", ["Register with U+202E in the name", "Log in"],
  "sec\\u202egnp.exe", "Returned verbatim; clients render as plain text", "Minor", "test_SEC_197_bidi_override_characters_stored_verbatim", "Low")
I("Null byte inside the email is rejected", ["POST register.php with 'sec-nul\\x00@playncode.test'"], "NUL byte", "status=error", "Major",
  "test_SEC_198_null_byte_in_email_rejected")
I("Homoglyph (Cyrillic) email address is rejected", ["POST register.php with 'sec-\\u0430dmin@playncode.test'"], "Cyrillic 'а'",
  "status=error (no look-alike accounts)", "Minor", "test_SEC_199_homoglyph_email_rejected")
I("Invalid UTF-8 bytes in the name do not break registration/login JSON", ["Register with bytes FF FE C0 in the name", "Log in"],
  "b'sec\\xff\\xfe\\xc0'", "HTTP < 500; login body is valid JSON", "Minor", "test_SEC_200_invalid_utf8_name_handled")
I("Overlong UTF-8 encoded dots in language do not traverse", ["GET getLessonDetail.php?language=%C0%AE%C0%AE%2Fpython"], "%C0%AE",
  "400/404, no internals", "Minor", "test_SEC_201_overlong_utf8_sequence_in_language")
I("CRLF in a parameter cannot inject response headers", ["GET getLessonDetail.php?language=python%0d%0aX-Injected:yes"], "CRLF",
  "No X-Injected header", "Major", "test_SEC_202_crlf_in_parameter_does_not_inject_headers")
I("Name length boundary: 100 accepted, 101 rejected", ["Register with 100-char name", "Register with 101-char name"], "100/101 chars",
  "success / 'Name is too long'", "Trivial", "test_SEC_203_name_length_boundary", "Low")

# ------------------------------------------------------------------ SEC-204..239 Android
D = lambda mod, tt, scen, steps, data, exp, pr, sev, func, rem="": add(  # noqa: E731
    "Android app", mod, tt, scen, steps, data, exp, pr, sev, ref=f"{T_AND}#{func}", remarks=rem)
MAN = "frontend/app/src/main/AndroidManifest.xml"
D("Android Manifest", "SAST - Configuration", "android:allowBackup is disabled", [f"Parse {MAN}", "Read application@allowBackup"], MAN,
  "allowBackup=false (or dataExtractionRules excluding prefs)", "Medium", "Minor", "test_SEC_204_allow_backup_disabled", finding("F-09"))
D("Android Manifest", "SAST - Configuration", "Only the launcher SplashActivity is exported", [f"Parse {MAN}", "List exported activities"], MAN,
  "[.SplashActivity]", "High", "Major", "test_SEC_205_only_launcher_activity_exported")
for n in ["LoginActivity", "SignupActivity", "ResetPasswordActivity", "HomeActivity", "ProfileActivity", "EditProfileActivity",
          "SettingsActivity", "CodingActivity", "FactsChatActivity", "SubscriptionActivity"]:
    D("Android Manifest", "SAST - Configuration", f"{n} is not exported to other apps", [f"Parse {MAN}", f"Check {n} exported / intent-filter"],
      n, "exported=false or no intent-filter", "Medium", "Major", "test_sensitive_activity_not_exported",
      "FactsChatActivity has no explicit android:exported (defaults to false without intent-filter) - recommend making it explicit" if n == "FactsChatActivity" else "")
D("Android Manifest", "SAST - Configuration", "No exported services, receivers or content providers", [f"Parse {MAN}"], MAN, "None exported",
  "High", "Major", "test_SEC_216_no_exported_services_receivers_providers")
D("Android Manifest", "SAST - Permissions", "App requests only the INTERNET permission", [f"Parse {MAN}", "List uses-permission"], MAN,
  "[INTERNET]", "Medium", "Minor", "test_SEC_217_only_internet_permission_requested")
D("Android Manifest", "SAST - Permissions", "No dangerous runtime permissions are requested", [f"Parse {MAN}", "Compare with dangerous list"], MAN,
  "None", "Medium", "Minor", "test_SEC_218_no_dangerous_permissions")
NSCF = "frontend/app/src/main/res/xml/network_security_config.xml"
D("Network Security", "SAST - Configuration", "Cleartext HTTP is not permitted globally (base-config)", [f"Parse {NSCF}", "Read base-config@cleartextTrafficPermitted"],
  NSCF, "false / absent", "High", "Major", "test_SEC_219_cleartext_traffic_not_permitted_globally", finding("F-05"))
D("Network Security", "SAST - Configuration", "Network security config contains no hard-coded developer LAN IP", [f"Read {NSCF}", "List IPv4 domains other than 10.0.2.2"],
  NSCF, "None", "Low", "Trivial", "test_SEC_220_no_hardcoded_private_ip_in_network_config", finding("F-15"))
D("Network Security", "SAST - Configuration", "Only system trust anchors are trusted (no user-installed CAs)", [f"Parse {NSCF}", "List certificates@src"],
  NSCF, "system only", "High", "Major", "test_SEC_221_only_system_trust_anchors")
D("Network Security", "SAST - Configuration", "Manifest does not set usesCleartextTraffic=true", [f"Parse {MAN}"], MAN, "Attribute absent/false",
  "Medium", "Major", "test_SEC_222_manifest_does_not_set_uses_cleartext_traffic")
D("Network Security", "SAST - Configuration", "API_BASE_URL compiled into BuildConfig uses HTTPS", ["Read frontend/app/build.gradle.kts", "Extract API_BASE_URL scheme"],
  "frontend/app/build.gradle.kts", "https://", "High", "Major", "test_SEC_223_api_base_url_uses_https", finding("F-05"))
D("Network Security", "SAST - Source", "Third-party endpoints (JDoodle, OpenRouter) use HTTPS", ["Scan Java sources for http:// literals"], "frontend/app/src/main/java",
  "No http:// literals", "Medium", "Major", "test_SEC_224_third_party_endpoints_use_https")
D("Build Configuration", "SAST - Configuration", "Release build enables R8 minification/obfuscation", ["Read release buildType in frontend/app/build.gradle.kts"],
  "isMinifyEnabled", "isMinifyEnabled = true with ProGuard/R8 rules", "Low", "Minor", "test_SEC_225_release_build_is_minified", finding("F-14"))
D("Build Configuration", "SAST - Configuration", "Release build is not debuggable", ["Read release buildType"], "isDebuggable", "Not set to true", "High", "Major",
  "test_SEC_226_release_build_not_debuggable")
D("Build Configuration", "Binary Analysis", "Debug APK is flagged debuggable (must never be distributed)", ["Unzip app-debug.apk", "Search the binary manifest for 'debuggable'"],
  "app-debug.apk", "Flag present (identifies a debug build)", "Medium", "Major", "test_SEC_227_debug_apk_is_flagged_debuggable_and_must_not_ship",
  "Pass = the build under test is correctly identified as debug; distribute only signed release builds")
for key, prop, fid, sev in (("JDOODLE_CLIENT_ID", "jdoodle.clientId", "F-03", "Major"), ("JDOODLE_CLIENT_SECRET", "jdoodle.clientSecret", "F-03", "Major"),
                            ("OPENROUTER_API_KEY", "openrouter.apiKey", "F-03", "Major")):
    D("Secrets Management", "Binary Analysis", f"APK does not embed the {key} value from local.properties",
      ["Unzip app-debug.apk and concatenate classes*.dex", f"Read {prop} from local.properties (never printed)", "Check whether the value occurs in the dex"],
      f"{prop} (redacted)", "Value absent - key kept on a backend proxy", "High", sev, "test_apk_does_not_embed_third_party_key",
      finding(fid) if key != "OPENROUTER_API_KEY" else "Passes while openrouter.apiKey is empty at build time; becomes F-03 as soon as a key is configured")
D("Secrets Management", "SAST - Source", "No hard-coded secrets in current Java sources", ["Regex-scan frontend/app/src/main/java"], "secret regexes",
  "No matches", "High", "Critical", "test_SEC_231_no_hardcoded_secrets_in_java_sources")
D("Platform Interaction", "SAST - Source", "No insecure WebView settings or JavaScript interfaces", ["Scan sources for addJavascriptInterface / file access"],
  "frontend/app/src/main/java", "None", "Medium", "Major", "test_SEC_232_no_insecure_webview_usage")
D("Data Storage", "SAST - Source", "SharedPreferences are private (no MODE_WORLD_*)", ["Scan sources", "Check PrefManager uses MODE_PRIVATE"],
  "PrefManager.java", "MODE_PRIVATE only", "Medium", "Major", "test_SEC_233_shared_preferences_private")
D("Data Storage", "SAST - Source", "No passwords or API keys are written to logcat", ["Scan Log.v/d/i/w/e calls"], "frontend/app/src/main/java", "None",
  "Medium", "Major", "test_SEC_234_no_logging_of_secrets")
D("Data Storage", "SAST - Source", "Password is never persisted in SharedPreferences", ["Scan put*(...pass...) calls"], "frontend/app/src/main/java", "None",
  "High", "Critical", "test_SEC_235_password_not_persisted_locally")
D("Network Security", "SAST - Source", "No trust-all TrustManager or permissive HostnameVerifier", ["Scan sources for X509TrustManager / hostnameVerifier"],
  "frontend/app/src/main/java", "None", "High", "Critical", "test_SEC_236_no_trust_all_tls")
D("Data Storage", "SAST - Configuration", "All password fields are masked (inputType textPassword)", ["Parse login/signup/reset layouts", "Check inputType"],
  "5 password fields", "textPassword on each", "Medium", "Minor", "test_SEC_237_password_fields_masked")
D("Android Manifest", "SAST - Configuration", "No deep-link intent filters that accept external data", [f"Parse {MAN}", "List <data> elements"], MAN,
  "None", "Medium", "Minor", "test_SEC_238_no_deep_link_intent_filters")
D("Build Configuration", "SAST - Configuration", "minSdk >= 24 and targetSdk >= 34 (current platform protections)", ["Read frontend/app/build.gradle.kts"], "minSdk/targetSdk",
  ">= 24 / >= 34", "Low", "Minor", "test_SEC_239_sdk_levels_current")

# ------------------------------------------------------------------ SEC-240..251 Website
W = lambda scen, steps, data, exp, pr, sev, func, rem="", mod="Website Build", tt="SAST - Build output": add(  # noqa: E731
    "Website", mod, tt, scen, steps, data, exp, pr, sev, ref=f"{T_WEB}#{func}", remarks=rem)
W("Production build ships no source maps", ["List website/dist", "Search for .map files / sourceMappingURL"], "website/dist", "None", "Medium", "Minor",
  "test_SEC_240_no_source_maps_in_website_build")
W("Production bundle contains no API keys or tokens", ["Regex-scan website/dist"], "secret regexes", "No matches", "High", "Critical",
  "test_SEC_241_no_secrets_in_website_bundle")
W("Bundle references no localhost/private-IP endpoints", ["Regex-scan website/dist"], "localhost/10.x/192.168.x", "No matches", "Low", "Minor",
  "test_SEC_242_no_local_or_private_endpoints_in_bundle")
W("index.html loads no third-party scripts", ["Parse website/dist/index.html"], "<script src=http(s)://...>", "None", "Medium", "Major",
  "test_SEC_243_no_third_party_scripts_in_index_html")
W("Build output has no http:// resource URLs (mixed content)", ["Regex-scan dist (ignoring XML namespaces)"], "http://", "None", "Low", "Minor",
  "test_SEC_244_no_mixed_content_urls_in_build")
W("Links opened with target=_blank use rel=noopener", ["Scan website/src for _blank"], "website/src", "noopener on each", "Low", "Minor",
  "test_SEC_245_target_blank_links_use_noopener", mod="Website Source", tt="SAST - Source")
W("No dangerouslySetInnerHTML in React sources", ["Scan website/src"], "website/src", "None", "Medium", "Major",
  "test_SEC_246_no_dangerously_set_inner_html", mod="Website Source", tt="SAST - Source")
W("No eval / new Function / string setTimeout in sources", ["Scan website/src"], "website/src", "None", "Medium", "Major",
  "test_SEC_247_no_eval_or_function_constructor", mod="Website Source", tt="SAST - Source")
W("Download and source links use HTTPS", ["Read website/src/config.ts"], "downloadUrl, sourceUrl", "https://", "Medium", "Minor",
  "test_SEC_248_download_and_source_links_use_https", mod="Website Source", tt="SAST - Source")
W("npm audit reports no high/critical vulnerabilities in website dependencies", ["Run scanners/run-npm-audit", "Read reports/npm-audit.json"],
  "website/package-lock.json", "high = critical = 0", "High", "Major", "test_SEC_249_npm_audit_no_high_or_critical",
  "Skipped when the npm audit report has not been produced", "Dependencies", "SCA")
W("package-lock.json is committed (reproducible, auditable dependency tree)", ["git ls-files website/package-lock.json"], "lockfile", "Tracked",
  "Medium", "Minor", "test_SEC_250_website_lockfile_committed", mod="Dependencies", tt="SCA")
W("Website declares a Content-Security-Policy", ["Read website/dist/index.html", "Look for CSP meta"], "index.html", "CSP meta present",
  "Low", "Minor", "test_SEC_251_website_declares_content_security_policy", finding("F-10"), mod="Security Headers")

# ------------------------------------------------------------------ SEC-252..271 Repository / backend source / scanners
R = lambda scen, steps, data, exp, pr, sev, func, rem="", mod="Secrets Management", tt="Secret Scanning": add(  # noqa: E731
    "Repository", mod, tt, scen, steps, data, exp, pr, sev, ref=f"{T_WEB}#{func}", remarks=rem)
R(".gitignore excludes local.properties (keys file)", ["Read .gitignore"], ".gitignore", "local.properties listed", "High", "Critical", "test_SEC_252_gitignore_covers_local_properties")
R("local.properties is not tracked by git", ["git ls-files local.properties"], "local.properties", "Not tracked", "High", "Critical", "test_SEC_253_local_properties_not_tracked")
R("No secrets in tracked files of the current tree", ["git ls-files", "Regex-scan each text file (values redacted)"], "secret regexes", "No matches",
  "High", "Critical", "test_SEC_254_no_secrets_in_tracked_files")
R("Git history contains no OpenRouter API key", ["git log --all -p", "Search added lines for sk-or-v1-..."], "full history", "No matches", "High", "Major",
  "test_SEC_255_git_history_has_no_openrouter_key", finding("F-02"))
R("Git history contains no JDoodle clientId/clientSecret literals", ["git log --all -p", "Search added lines for clientId/clientSecret = \"<hex>\""],
  "full history", "No matches", "High", "Major", "test_SEC_256_git_history_has_no_jdoodle_credentials", finding("F-02"))
R("No keystores, .env or google-services files are tracked", ["git ls-files", "Match key/keystore patterns"], "*.jks, *.keystore, .env", "None",
  "High", "Critical", "test_SEC_257_no_keystores_or_env_files_tracked")
R("API does not connect to MySQL as root with an empty password", ["Read backend/playncode_api/includes/config.php defaults"], "DB_USER / DB_PASS",
  "Dedicated least-privilege DB user with a password", "High", "Major", "test_SEC_258_api_database_account_is_not_passwordless_root", finding("F-06"),
  "Backend Configuration", "SAST - Configuration")
R("No SQL statement is built from request input", ["Scan backend PHP for query/prepare/exec with $_GET/$_POST/input()"], "backend/playncode_api", "None",
  "High", "Critical", "test_SEC_259_no_sql_built_from_request_input", "", "Backend Source", "SAST - Source")
R("PHP display_errors is disabled by the API bootstrap", ["Read includes/bootstrap.php"], "ini_set display_errors", "'0'", "Medium", "Major",
  "test_SEC_260_display_errors_disabled", "", "Backend Source", "SAST - Source")
R("Passwords are hashed with password_hash and verified with password_verify", ["Read register/reset/login PHP"], "PHP sources", "Both used",
  "High", "Critical", "test_SEC_261_passwords_hashed_with_password_hash", "", "Backend Source", "SAST - Source")
R("No weak hash functions (md5/sha1/crypt) in the backend", ["Scan backend PHP"], "md5/sha1/crypt", "None", "High", "Major",
  "test_SEC_262_no_weak_hash_functions", "", "Backend Source", "SAST - Source")
R("PDO uses native prepared statements (emulation off)", ["Read includes/bootstrap.php"], "ATTR_EMULATE_PREPARES", "false", "Medium", "Major",
  "test_SEC_263_pdo_native_prepares", "", "Backend Source", "SAST - Source")
R("Uncaught exceptions are logged server-side and answered generically", ["Read set_exception_handler"], "bootstrap.php", "error_log + generic message",
  "Medium", "Major", "test_SEC_264_exception_handler_returns_generic_message", "", "Backend Source", "SAST - Source")
R(".htaccess denies access to includes/", ["Read backend/playncode_api/.htaccess"], ".htaccess", "RewriteRule ^includes/ - [F]", "High", "Critical",
  "test_SEC_265_htaccess_blocks_includes", "", "Backend Configuration", "SAST - Configuration")
R(".htaccess disables directory indexes", ["Read .htaccess"], ".htaccess", "Options -Indexes", "Medium", "Minor",
  "test_SEC_266_htaccess_disables_directory_indexes", "", "Backend Configuration", "SAST - Configuration")
R("Trivy filesystem scan: no HIGH/CRITICAL dependency vulnerabilities", ["Run scanners/run-trivy", "Read reports/trivy.json"], "repo filesystem",
  "0 HIGH/CRITICAL vulnerabilities", "High", "Major", "test_SEC_267_trivy_no_high_or_critical_vulnerabilities",
  "Skipped when the Trivy report is absent", "Dependencies", "SCA")
R("Trivy misconfiguration scan: no HIGH/CRITICAL findings", ["Run scanners/run-trivy", "Read Misconfigurations in reports/trivy.json"], "repo filesystem",
  "0 failed HIGH/CRITICAL checks", "Medium", "Major", "test_SEC_268_trivy_no_high_or_critical_misconfigurations",
  "Skipped when the Trivy report is absent", "Infrastructure", "SAST - Configuration")
R("Semgrep (OWASP Top 10, PHP, Java, TypeScript, secrets) reports no ERROR findings", ["Run scanners/run-semgrep", "Read reports/semgrep.json"],
  "repo", "0 ERROR-severity results", "High", "Major", "test_SEC_269_semgrep_no_error_severity_findings",
  "Skipped when the Semgrep report is absent", "Backend Source", "SAST - Source")
R("Gitleaks finds no secrets in the working tree", ["Run scanners/run-gitleaks", "Read reports/gitleaks-dir.json (redacted)"], "working tree",
  "0 findings", "High", "Critical", "test_SEC_270_gitleaks_working_tree_clean", "Skipped when the gitleaks report is absent")
R("Tracked local.properties.example holds no real key values", ["Read local.properties.example"], "jdoodle.*, openrouter.apiKey", "Empty values",
  "High", "Critical", "test_SEC_271_local_properties_example_has_no_real_values")

# ------------------------------------------------------------------ SEC-272..300 Manual / not automatable
M = lambda platform, mod, tt, scen, steps, data, exp, pr, sev, status="Manual", rem="", pre=None: add(  # noqa: E731
    platform, mod, tt, scen, steps, data, exp, pr, sev, status=status, ref="", remarks=rem, pre=pre)
DOCKER = "Docker available (GitHub Actions ubuntu runner or local Docker Desktop)"
M("API", "Dynamic Scan", "DAST - ZAP", "OWASP ZAP baseline (passive) scan of the API reports no High alerts",
  ["Start the API", "Run testing/security/scanners/run-zap-baseline.sh api", "Review reports/zap-api.html"], "zap-baseline.conf rules",
  "No FAIL-level alerts; WARN alerts triaged", "High", "Major", rem="Runs in CI (security workflow); Docker not installed on the dev PC", pre=DOCKER)
M("Website", "Dynamic Scan", "DAST - ZAP", "OWASP ZAP baseline (passive) scan of the built website reports no High alerts",
  ["Serve website/dist (vite preview :4173)", "Run run-zap-baseline.sh website", "Review reports/zap-website.html"], "zap-baseline.conf",
  "No FAIL-level alerts", "Medium", "Minor", rem="Runs in CI", pre=DOCKER)
M("API", "Dynamic Scan", "DAST - ZAP", "OWASP ZAP active (full) scan of the local API against a disposable database",
  ["Start the API with a throwaway DB copy", "docker run zaproxy/zap-stable zap-full-scan.py -t <api>", "Triage alerts"], "disposable DB",
  "No confirmed High alerts", "Medium", "Major", rem="Active scan writes data - only against a disposable DB, never production", pre=DOCKER)
M("Android app", "Mobile Scan", "SAST - MobSF", "MobSF static analysis of app-debug.apk",
  ["docker run -p 8000:8000 opensecurity/mobile-security-framework-mobsf", "Upload app-debug.apk", "Export the PDF/JSON report"], "app-debug.apk",
  "No High findings beyond those already in FINDINGS.md", "Medium", "Major", pre=DOCKER)
M("Android app", "Mobile Scan", "DAST - MobSF", "MobSF dynamic analysis on an emulator (traffic, logs, storage)",
  ["Start an Android emulator", "Connect MobSF dynamic analyzer", "Exercise login/register/reset/coding/chat"], "emulator",
  "No credentials in logs/storage; traffic findings match F-05", "Low", "Major", pre="Android emulator + MobSF (Docker)")
M("Android app", "Data Storage", "Manual - Device", "adb backup / device-transfer extraction exposes the stored user profile (allowBackup)",
  ["Install the APK and log in", "adb backup -f pnc.ab com.example.playncode (or bmgr)", "Unpack and read shared_prefs/playncode_pref.xml"], "logged-in device",
  "Backup refused or excludes prefs", "Medium", "Minor", rem="Verifies the impact of F-09", pre="Device/emulator with adb")
M("Android app", "Data Storage", "Manual - Device", "Logcat during login, register and reset-password contains no credentials",
  ["adb logcat -c", "Perform login/register/reset", "adb logcat -d | findstr /i \"password secret key\""], "test user", "No sensitive values logged",
  "Medium", "Major", pre="Device/emulator with adb")
M("Android app", "Network Security", "Manual - MITM", "Login credentials are not readable by a proxy on the same Wi-Fi",
  ["Route the device through mitmproxy/Burp", "Log in", "Inspect the captured request"], "test user",
  "Credentials only over TLS", "High", "Major", rem="Expected to FAIL today (F-05: cleartext HTTP)", pre="Proxy (Burp/mitmproxy) + device")
M("Android app", "Network Security", "Manual - MITM", "Certificate pinning for JDoodle/OpenRouter traffic",
  ["Install a user CA", "Intercept HTTPS traffic of Run Code / Facts chat"], "proxy CA", "Pinned connections refuse the proxy CA", "Low", "Minor",
  rem="System-only trust anchors already block user CAs on API 24+ (SEC-221)", pre="Proxy + rooted emulator")
M("Android app", "Authentication", "Manual - Device", "Client-side login state cannot be forged by editing SharedPreferences",
  ["On a rooted emulator set is_logged_in=true in playncode_pref.xml", "Launch the app"], "is_logged_in=true",
  "App re-validates the session with the server", "Medium", "Minor", rem="Design: no server session/token exists, so forging only affects the local UI",
  pre="Rooted emulator")
M("Android app", "Reverse Engineering", "Manual - Runtime", "Runtime instrumentation (Frida) of BuildConfig and network calls",
  ["Attach Frida to com.example.playncode", "Hook BuildConfig fields / Retrofit calls"], "frida scripts", "Documented exposure of keys at runtime",
  "Low", "Minor", status="Not Automatable", rem="Requires an interactive researcher and rooted device", pre="Rooted emulator + Frida")
M("Android app", "Reverse Engineering", "Manual - Static", "Decompiling the APK with jadx recovers BuildConfig keys",
  ["jadx -d out app-debug.apk", "Open com/example/playncode/BuildConfig.java"], "app-debug.apk", "No usable third-party secrets present",
  "High", "Major", rem="Expected to FAIL today (F-03); automated counterpart SEC-228..230", pre="jadx installed")
M("Repository", "Secrets Management", "Manual - Process", "Leaked OpenRouter and JDoodle keys have been revoked and rotated at the providers",
  ["Log in to openrouter.ai and jdoodle.com", "Revoke the keys from git history", "Confirm the old keys return 401"], "provider dashboards",
  "Old keys invalid", "High", "Critical", status="Not Automatable",
  rem="Requires the owner's provider accounts; external services are out of scope for automated testing (F-02)")
M("Repository", "Repository Settings", "Manual - Configuration review", "GitHub secret scanning and push protection are enabled",
  ["Open repository Settings > Code security", "Check Secret scanning and Push protection"], "GitHub settings", "Both enabled", "Medium", "Major",
  pre="Repository admin access")
M("Repository", "Repository Settings", "Manual - Configuration review", "Branch protection on main requires the security workflow to pass",
  ["Settings > Branches > main", "Check required status checks"], "GitHub settings", "Security workflow required", "Medium", "Minor", pre="Repository admin access")
M("Repository", "Dependencies", "Manual - Configuration review", "Dependabot alerts/security updates are enabled for npm and Gradle",
  ["Settings > Code security > Dependabot"], "GitHub settings", "Enabled", "Medium", "Minor", pre="Repository admin access")
M("API", "Infrastructure", "Manual - Network", "phpMyAdmin is not reachable from another device on the LAN",
  ["From a phone/PC on the same Wi-Fi open http://<pc-ip>:8080/phpmyadmin/"], "LAN device", "403 (XAMPP 'Require local')", "High", "Critical",
  pre="Second device on the same network")
M("API", "Infrastructure", "Manual - Network", "MySQL port 3306 is not reachable from the LAN",
  ["From another device: nmap -p 3306 <pc-ip>"], "LAN device", "Port filtered/closed", "High", "Critical", pre="Second device + nmap")
M("API", "Infrastructure", "Manual - Configuration review", "MySQL root account has a password",
  ["Open XAMPP shell", "mysql -u root (without password)"], "root login", "Access denied", "High", "Critical",
  rem="Related to F-06 (API defaults to root with empty password)", pre="XAMPP shell access")
M("API", "Infrastructure", "Manual - Configuration review", "Apache, PHP and MariaDB versions are within vendor support with security patches",
  ["Read versions from XAMPP control panel", "Compare with vendor advisories"], "Apache 2.4.58, PHP 8.2.12", "No known unpatched critical CVEs",
  "Medium", "Major", rem="Versions observed in the Server header (F-11)")
M("API", "Infrastructure", "Manual - Network", "Windows firewall limits port 8080 to the trusted private network",
  ["wf.msc > Inbound rules for Apache", "Check profiles (Private only)"], "firewall rules", "Not allowed on Public profile", "Medium", "Major")
M("API", "Infrastructure", "Manual - Network", "Apache server-status/server-info are not reachable from the LAN",
  ["From a LAN device open http://<pc-ip>:8080/server-status"], "LAN device", "403", "Medium", "Minor",
  rem="Reachable from localhost by XAMPP design ('Require local')", pre="Second device on the same network")
M("Android app", "Platform Interaction", "Manual - Device", "Tapjacking: sensitive buttons ignore touches when obscured by an overlay",
  ["Install an overlay test app", "Overlay the login/reset buttons", "Attempt taps"], "overlay app", "Touches filtered", "Low", "Minor")
M("Android app", "Data Storage", "Manual - Device", "Login/reset screens are excluded from screenshots and the recents thumbnail",
  ["Open LoginActivity", "Press recents", "Try a screenshot"], "device", "FLAG_SECURE applied (blank thumbnail)", "Low", "Trivial")
M("Android app", "Data Storage", "Manual - Device", "Password fields cannot be copied to the clipboard",
  ["Type a password", "Long-press > Copy"], "device", "Copying a hidden password never puts the password itself on the clipboard (Android copies dots)", "Low", "Trivial")
M("Android app", "Platform Interaction", "Manual - Device", "Non-exported activities cannot be started by another app",
  ["adb shell am start -n com.example.playncode/.HomeActivity (as shell, non-root)"], "adb", "SecurityException: not exported", "Medium", "Major",
  rem="Dynamic confirmation of SEC-205..216", pre="Device/emulator with adb")
M("Android app", "Session Management", "Manual - Device", "Logout clears all locally stored user data",
  ["Log in", "Log out", "Inspect shared_prefs/playncode_pref.xml (run-as on debug build)"], "debug build", "No user id/name/email left",
  "Medium", "Minor", pre="Device/emulator with adb")
M("Android app", "Third-party Integration", "Manual - Abuse testing", "Facts chatbot (OpenRouter) resists prompt injection and abusive usage",
  ["Send prompt-injection messages in FactsChatActivity", "Observe responses and quota usage"], "crafted prompts", "Model stays on topic; no key disclosure",
  "Low", "Minor", status="Not Automatable", rem="Would send traffic to the external OpenRouter service - excluded from automated runs")
M("Android app", "Third-party Integration", "Manual - Abuse testing", "Run Code (JDoodle) cannot be abused to exhaust the shared credit quota",
  ["Submit many/long-running programs from CodingActivity", "Observe quota"], "loop programs", "Per-user limits / server-side proxy",
  "Medium", "Minor", status="Not Automatable", rem="External service; abuse risk follows from F-03 (key in APK)")

# ------------------------------------------------------------------ verification + write
assert len(cases) == 300, f"expected 300 cases, built {len(cases)}"
import subprocess  # noqa: E402

# Cross-check against the real pytest collection: each Automated case ID must appear in the node id
# of a test collected from the referenced file + function.
collected = ["testing/security/" + n for n in subprocess.run(
    [sys.executable, "-m", "pytest", "--collect-only", "-q", "-p", "no:cacheprovider", "tests"],
    cwd=ROOT / "testing/security", capture_output=True, text=True).stdout.splitlines() if n.startswith("tests/")]
errors = []
for c in cases:
    if c["automation_status"] == "Automated":
        f, name = c["automation_ref"].split("#")
        nodes = [n for n in collected if n.startswith(f + "::" + name)]
        if not nodes:
            errors.append(f"{c['id']}: no collected test {f}::{name}")
        elif not any(c["id"] in n or c["id"].replace("-", "_") in n for n in nodes):
            errors.append(f"{c['id']}: ID not in any node id of {f}::{name}")
if errors:
    sys.exit("\n".join(errors))
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(cases, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
auto = sum(c["automation_status"] == "Automated" for c in cases)
print(f"wrote {OUT.relative_to(ROOT)}: {len(cases)} cases, {auto} automated, {len(cases) - auto} manual/not automatable")
