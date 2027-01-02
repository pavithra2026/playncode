"""HTTP hardening, methods, CORS, error handling, path exposure and input-edge cases (SEC-141 .. SEC-203)."""
from __future__ import annotations

import os
import re
import time
import uuid
from urllib.parse import urlsplit

import pytest
import requests

from helpers import API_BASE, excerpt, leaks

API_PATH = urlsplit(API_BASE).path  # e.g. /playncode_api


def email(label="h"):
    return f"sec-{label}-{uuid.uuid4().hex[:8]}@playncode.test"


@pytest.fixture
def login_resp(api, new_user):
    return api.post("login.php", data={"email": new_user["email"], "password": new_user["password"]})


# ---------------------------------------------------------------- Security headers (SEC-141 .. SEC-149)
def test_SEC_141_x_content_type_options_nosniff(api):
    r = api.get("")
    assert r.headers.get("X-Content-Type-Options", "").lower() == "nosniff", \
        f"FINDING: X-Content-Type-Options: nosniff missing. Headers: {dict(r.headers)}"


def test_SEC_142_framing_protection(api):
    r = api.get("")
    csp = r.headers.get("Content-Security-Policy", "")
    assert r.headers.get("X-Frame-Options") or "frame-ancestors" in csp, \
        "FINDING: neither X-Frame-Options nor CSP frame-ancestors is sent"


def test_SEC_143_referrer_policy(api):
    assert api.get("").headers.get("Referrer-Policy"), "FINDING: Referrer-Policy header missing"


def test_SEC_144_login_response_not_cacheable(login_resp):
    cc = login_resp.headers.get("Cache-Control", "").lower()
    assert "no-store" in cc, f"FINDING: login response (contains user id/name/email) has no Cache-Control: no-store (got {cc!r})"


def test_SEC_145_hsts_when_served_over_https(api):
    base = os.environ.get("PLAYNCODE_HTTPS_BASE") or API_BASE
    if not base.startswith("https://"):
        pytest.skip("API is served over plain HTTP in this environment; set PLAYNCODE_HTTPS_BASE to an HTTPS copy")
    # A local copy uses XAMPP's self-signed certificate.
    r = requests.get(f"{base}/", timeout=15, verify="//localhost" not in base)
    assert r.status_code == 200 and "max-age" in r.headers.get("Strict-Transport-Security", "")


def test_SEC_146_server_header_hides_versions(api):
    server = api.get("").headers.get("Server", "")
    assert not re.search(r"\d+\.\d+", server), f"FINDING: Server header discloses software versions: {server!r}"


def test_SEC_147_x_powered_by_absent(api):
    xpb = api.get("").headers.get("X-Powered-By")
    assert xpb is None, f"FINDING: X-Powered-By discloses {xpb!r}"


def test_SEC_148_error_pages_have_no_server_signature(api):
    r = api.get("sec-does-not-exist.php")
    assert r.status_code == 404
    assert not re.search(r"Apache/\d|PHP/\d|Server at .* Port", r.text), \
        f"FINDING: default 404 page discloses server signature: {r.text[-160:]!r}"


def test_SEC_149_trace_method_disabled(api):
    r = api.request("TRACE", "", headers={"X-Sec-Probe": "trace-echo-check"})
    echoed = "trace-echo-check" in r.text or r.headers.get("Content-Type", "").startswith("message/http")
    assert not echoed, f"FINDING: HTTP TRACE is enabled and echoes request headers (XST): {excerpt(r, 120)}"


# ---------------------------------------------------------------- HTTP methods (SEC-150 .. SEC-161)
METHODS = []
_n = 150
for ep in ("login.php", "register.php", "reset-password"):
    for m in ("GET", "PUT", "DELETE", "PATCH"):
        METHODS.append((f"SEC-{_n:03d}", ep, m))
        _n += 1


@pytest.mark.parametrize("cid,endpoint,method", METHODS, ids=[f"{c}-{e}-{m}-rejected" for c, e, m in METHODS])
def test_state_changing_endpoints_reject_other_methods(api, cid, endpoint, method):
    r = api.request(method, endpoint, params={"email": "sec-m@playncode.test", "password": "x", "new_password": "Abcdef123", "name": "x"})
    assert r.status_code == 405, excerpt(r)
    assert r.json()["status"] == "error"


def test_SEC_162_options_preflight_returns_204_without_body(api):
    r = api.request("OPTIONS", "login.php", headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
    assert r.status_code == 204 and r.text == ""


# ---------------------------------------------------------------- CORS & error handling (SEC-163 .. SEC-170)
def test_SEC_163_cors_not_wildcard_on_state_changing_endpoint(api):
    r = api.post("reset-password", headers={"Origin": "https://evil.example"}, data={"email": "sec-none@playncode.test", "new_password": "Abcdef123"})
    acao = r.headers.get("Access-Control-Allow-Origin")
    assert acao not in ("*", "https://evil.example"), (
        f"FINDING: Access-Control-Allow-Origin: {acao} on POST /reset-password - any website can script "
        "login/register/reset-password requests from a visitor's browser and read the responses")


def test_SEC_164_cors_does_not_allow_credentials(api):
    r = api.request("OPTIONS", "login.php", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"})
    assert r.headers.get("Access-Control-Allow-Credentials", "").lower() != "true"


def test_SEC_165_malformed_json_body_handled(api):
    r = api.post("login.php", data='{"email": "a@b.c", "password": ', headers={"Content-Type": "application/json"})
    assert r.status_code < 500 and not leaks(r.text) and r.json()["status"] == "error"


def test_SEC_166_unexpected_content_type_handled(api):
    r = api.post("register.php", data="<user><name>x</name></user>", headers={"Content-Type": "application/xml"})
    assert r.status_code < 500 and not leaks(r.text) and r.json()["status"] == "error"


def test_SEC_167_method_errors_are_json_without_internals(api):
    r = api.get("login.php")
    assert r.status_code == 405 and r.headers["Content-Type"].startswith("application/json") and not leaks(r.text)


def test_SEC_168_lesson_endpoint_without_parameters_returns_400(api):
    r = api.get("getLessonDetail.php")
    assert r.status_code == 400 and not leaks(r.text)


def test_SEC_169_json_responses_declare_utf8_charset(api):
    assert "charset=utf-8" in api.get("").headers["Content-Type"].lower()


def test_SEC_170_cors_allowed_headers_are_minimal(api):
    r = api.request("OPTIONS", "login.php", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST",
                                                     "Access-Control-Request-Headers": "Authorization, X-Admin"})
    allowed = r.headers.get("Access-Control-Allow-Headers", "").lower()
    assert "authorization" not in allowed and "*" not in allowed


# ---------------------------------------------------------------- Path traversal / file exposure (SEC-171 .. SEC-188)
def _not_served(r, *markers):
    assert r.status_code in (400, 403, 404), f"unexpected status: {excerpt(r)}"
    for mk in markers:
        assert mk not in r.text, f"sensitive content '{mk}' served: {excerpt(r)}"


def test_SEC_171_includes_config_blocked(api):
    _not_served(api.raw(f"{API_PATH}/includes/config.php"), "DB_PASS", "define(")


def test_SEC_172_includes_bootstrap_blocked(api):
    _not_served(api.raw(f"{API_PATH}/includes/bootstrap.php"), "function db", "<?php")


def test_SEC_173_includes_directory_not_listed(api):
    _not_served(api.raw(f"{API_PATH}/includes/"), "Index of", "config.php")


def test_SEC_174_includes_case_variant_blocked(api):
    _not_served(api.raw(f"{API_PATH}/Includes/config.php"), "DB_PASS")


def test_SEC_175_windows_ads_suffix_does_not_reveal_source(api):
    _not_served(api.raw(f"{API_PATH}/includes/config.php::$DATA"), "<?php", "DB_PASS")
    r = api.raw(f"{API_PATH}/login.php::$DATA")
    assert "<?php" not in r.text and "password_verify" not in r.text


def test_SEC_176_htaccess_not_served(api):
    _not_served(api.raw(f"{API_PATH}/.htaccess"), "RewriteRule")


def test_SEC_177_git_metadata_not_served_at_server_root(api):
    _not_served(api.raw("/.git/HEAD"), "ref: refs/")


def test_SEC_178_git_metadata_not_served_in_api_folder(api):
    _not_served(api.raw(f"{API_PATH}/.git/config"), "[core]")


def test_SEC_179_encoded_dot_dot_cannot_escape_docroot(api):
    for p in (f"{API_PATH}/%2e%2e/%2e%2e/%2e%2e/%2e%2e/windows/win.ini", f"{API_PATH}/..%2f..%2f..%2f..%2fetc%2fpasswd",
              f"{API_PATH}/%2e%2e%5c%2e%2e%5c%2e%2e%5cwindows%5cwin.ini"):
        r = api.raw(p)
        assert "[fonts]" not in r.text and "root:x:0:0" not in r.text, f"traversal succeeded for {p}"


def test_SEC_180_encoded_slash_does_not_bypass_includes_block(api):
    r = api.raw(f"{API_PATH}/includes%2fconfig.php")
    assert "DB_PASS" not in r.text and r.status_code != 200


def test_SEC_181_no_backup_copies_of_php_files(api):
    for suffix in (".bak", "~", ".old", ".orig", ".swp", ".save"):
        r = api.raw(f"{API_PATH}/login.php{suffix}")
        assert r.status_code == 404 or "<?php" not in r.text, f"login.php{suffix}: {excerpt(r)}"


def test_SEC_182_php_source_view_not_enabled(api):
    r = api.raw(f"{API_PATH}/login.phps")
    assert "password_verify" not in r.text and r.status_code in (403, 404)


def test_SEC_183_language_parameter_path_traversal_returns_not_found(api):
    r = api.get("getLessonDetail.php", params={"lesson_id": 1, "language": "../../../../windows/win.ini"})
    assert r.status_code == 404 and "[fonts]" not in r.text


def test_SEC_184_phpinfo_not_exposed_on_web_server(api):
    r = api.raw("/dashboard/phpinfo.php")
    exposed = r.status_code == 200 and "phpinfo()" in r.text  # boolean only: never put phpinfo output in the report
    assert not exposed, (
        "FINDING: XAMPP /dashboard/phpinfo.php is served (full PHP/Apache configuration, paths, env) on the same "
        f"Apache that serves the API (HTTP {r.status_code}, {len(r.text)} bytes)")


def test_SEC_185_backend_setup_files_not_served(api):
    for p in ("setup_db.php", "schema.sql", "../schema.sql", "seed/"):
        r = api.raw(f"{API_PATH}/{p}")
        assert r.status_code in (403, 404) and "CREATE TABLE" not in r.text, f"{p}: {excerpt(r)}"


def test_SEC_186_documentation_files_not_served_from_api(api):
    for p in ("README.md", "API.md", "composer.json", ".env"):
        assert api.raw(f"{API_PATH}/{p}").status_code in (403, 404)


def test_SEC_187_null_byte_in_path_rejected(api):
    r = api.raw(f"{API_PATH}/includes/config.php%00.txt")
    assert r.status_code in (400, 403, 404) and "DB_PASS" not in r.text


def test_SEC_188_double_encoded_traversal_rejected(api):
    r = api.raw(f"{API_PATH}/%252e%252e/%252e%252e/windows/win.ini")
    assert r.status_code in (400, 403, 404) and "[fonts]" not in r.text


# ---------------------------------------------------------------- Input size & encoding (SEC-189 .. SEC-203)
def _fast_ok(r, elapsed, limit=5.0):
    assert r.status_code < 500 and not leaks(r.text), excerpt(r)
    assert elapsed < limit, f"took {elapsed:.1f}s"


def test_SEC_189_one_megabyte_name_rejected_gracefully(api):
    r, t = api.timed("POST", "register.php", data={"name": "A" * 1_000_000, "email": email("big"), "password": "Big#Pass1234"})
    _fast_ok(r, t)
    assert r.json()["message"] == "Name is too long"


def test_SEC_190_one_megabyte_email_rejected_gracefully(api):
    r, t = api.timed("POST", "register.php", data={"name": "sec-big", "email": "a" * 1_000_000 + "@playncode.test", "password": "Big#Pass1234"})
    _fast_ok(r, t)
    assert r.json()["status"] == "error"


def test_SEC_191_one_megabyte_password_does_not_exhaust_server(api):
    r, t = api.timed("POST", "login.php", data={"email": "sec-none@playncode.test", "password": "P" * 1_000_000})
    _fast_ok(r, t)


def test_SEC_192_very_long_language_value(api):
    r, t = api.timed("GET", "get_quiz.php", params={"lesson_id": 1, "language": "x" * 10_000})
    _fast_ok(r, t)
    # Apache answers 414 URI Too Long (LimitRequestLine 8190); php -S passes it to PHP, which returns [].
    assert r.status_code == 414 or r.json() == []


def test_SEC_193_integer_overflow_lesson_id(api):
    r = api.get("getLessonDetail.php", params={"lesson_id": "99999999999999999999999", "language": "python"})
    assert r.status_code in (400, 404) and not leaks(r.text)


def test_SEC_194_negative_lesson_id(api):
    r = api.get("getLessonDetail.php", params={"lesson_id": "-1", "language": "python"})
    assert r.status_code == 400


def test_SEC_195_hex_and_exponent_lesson_id_not_reinterpreted(api):
    for v in ("0x1", "1e3", "1.9", " 1"):
        r = api.get("get_quiz.php", params={"lesson_id": v, "language": "python"})
        assert r.status_code == 200 and not leaks(r.text)


def test_SEC_196_emoji_name_round_trips(api):
    e, pw, name = email("emoji"), "Emoji#Pass123", "sec \U0001F600 \u4f60\u597d"
    api.register(name, e, pw)
    assert api.login(e, pw)["user"]["name"] == name


def test_SEC_197_bidi_override_characters_stored_verbatim(api):
    e, pw, name = email("bidi"), "Bidi#Pass123", "sec\u202egnp.exe"
    assert api.register(name, e, pw)["status"] == "success"
    assert api.login(e, pw)["user"]["name"] == name  # documented: clients must render names as plain text


def test_SEC_198_null_byte_in_email_rejected(api):
    r = api.post("register.php", data={"name": "sec-nul", "email": "sec-nul\x00@playncode.test", "password": "Nul#Pass1234"})
    assert r.json()["status"] == "error"


def test_SEC_199_homoglyph_email_rejected(api):
    r = api.post("register.php", data={"name": "sec-homo", "email": "sec-\u0430dmin@playncode.test", "password": "Homo#Pass1234"})
    assert r.json()["status"] == "error"


def test_SEC_200_invalid_utf8_name_handled(api):
    e, pw = email("utf8"), "Utf8#Pass1234"
    r = api.post("register.php", data={"name": b"sec\xff\xfe\xc0", "email": e, "password": pw})
    assert r.status_code < 500 and not leaks(r.text)
    if r.json()["status"] == "success":
        lr = api.post("login.php", data={"email": e, "password": pw})
        assert lr.text and lr.json()["status"] == "success", "login response is not valid JSON for this user"


def test_SEC_201_overlong_utf8_sequence_in_language(api):
    r = api.raw(f"{API_PATH}/getLessonDetail.php?lesson_id=1&language=%C0%AE%C0%AE%2Fpython")
    assert r.status_code in (400, 404) and not leaks(r.text)


def test_SEC_202_crlf_in_parameter_does_not_inject_headers(api):
    r = api.get("getLessonDetail.php", params={"lesson_id": 1, "language": "python\r\nX-Injected: yes"})
    assert "X-Injected" not in r.headers


def test_SEC_203_name_length_boundary(api):
    assert api.register("n" * 100, email("b100"), "Bound#Pass123")["status"] == "success"
    assert api.register("n" * 101, email("b101"), "Bound#Pass123")["message"] == "Name is too long"
