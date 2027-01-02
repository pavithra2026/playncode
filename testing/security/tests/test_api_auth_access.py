"""XSS, authentication, session and access-control tests for the PlayNCode API (SEC-076 .. SEC-140).

Tests that document a confirmed weakness assert the SECURE behaviour, so they fail and the
finding stays visible in the report (see reports/FINDINGS.md).
"""
from __future__ import annotations

import statistics
import time
import uuid

import pytest

from helpers import excerpt, leaks


def email(label="u"):
    return f"sec-{label}-{uuid.uuid4().hex[:8]}@playncode.test"


# ---------------------------------------------------------------- XSS (SEC-076 .. SEC-091)
XSS_PAYLOADS = [
    ("SEC-076", "<script>alert(1)</script>"),
    ("SEC-077", "<img src=x onerror=alert(1)>"),
    ("SEC-078", "<svg/onload=alert(1)>"),
    ("SEC-079", "javascript:alert(document.cookie)"),
    ("SEC-080", "\"><iframe src=javascript:alert(1)>"),
    ("SEC-081", "{{7*7}}"),
    ("SEC-082", "${7*7}<%= 7*7 %>"),
    ("SEC-083", "%3Cscript%3Ealert(1)%3C%2Fscript%3E"),
]


@pytest.mark.parametrize("cid,payload", XSS_PAYLOADS, ids=[f"{c}-stored-xss" for c, _ in XSS_PAYLOADS])
def test_stored_xss_name_returned_only_as_json(api, cid, payload):
    """A hostile display name is stored verbatim, never evaluated, and only served as JSON."""
    e, pw = email("xss"), "Xss#Pass12345"
    r = api.post("register.php", data={"name": payload, "email": e, "password": pw})
    assert r.json()["status"] == "success", excerpt(r)
    r = api.post("login.php", data={"email": e, "password": pw})
    assert r.headers["Content-Type"].startswith("application/json"), excerpt(r)
    name = r.json()["user"]["name"]
    assert name == payload, "name altered/evaluated by the server (template injection?)"
    assert "49" not in name, "template expression was evaluated"


REFLECT = [
    ("SEC-084", "POST", "login.php", "email"),
    ("SEC-085", "POST", "register.php", "email"),
    ("SEC-086", "POST", "reset-password", "email"),
    ("SEC-087", "GET", "getLessonDetail.php", "language"),
    ("SEC-088", "GET", "get_lesson.php", "language"),
    ("SEC-089", "GET", "get_quiz.php", "language"),
    ("SEC-090", "GET", "get_coding.php", "language"),
]


@pytest.mark.parametrize("cid,method,endpoint,param", REFLECT, ids=[f"{c}-{e}-{p}-reflected-xss" for c, _, e, p in REFLECT])
def test_reflected_xss_not_echoed(api, cid, method, endpoint, param):
    marker = f"<script>alert('{cid}')</script>"
    fields = {"lesson_id": "1", "language": "python", "name": "sec-x", "email": "a@b.c", "password": "x", "new_password": "Abcdef12"}
    fields[param] = marker
    r = api.request(method, endpoint, data=fields) if method == "POST" else api.get(endpoint, params=fields)
    assert marker not in r.text, f"input reflected unescaped: {excerpt(r)}"
    assert r.headers.get("Content-Type", "").startswith("application/json")


def test_SEC_091_jsonp_callback_parameter_ignored(api):
    r = api.get("get_quiz.php", params={"lesson_id": 1, "language": "python", "callback": "alert"})
    assert not r.text.lstrip().startswith("alert"), "JSONP wrapping enabled"
    r.json()


# ---------------------------------------------------------------- Authentication (SEC-092 .. SEC-129)
def test_SEC_092_login_brute_force_is_throttled(api, new_user):
    """25 wrong passwords followed by the right one: a protected API locks/throttles (429)."""
    codes = []
    for i in range(25):
        r = api.post("login.php", data={"email": new_user["email"], "password": f"wrong-{i}-pw"})
        codes.append(r.status_code)
    final = api.post("login.php", data={"email": new_user["email"], "password": new_user["password"]})
    throttled = any(c == 429 for c in codes) or final.json().get("status") != "success"
    assert throttled, ("FINDING: no account lockout or rate limiting - 25 consecutive failed logins were all "
                       f"processed (codes={set(codes)}) and the 26th attempt with the right password succeeded")


def test_SEC_093_registration_is_rate_limited(api):
    codes = [api.post("register.php", wait_on_limit=False, data={"name": "sec-rl", "email": "not-an-email", "password": "x"}).status_code for _ in range(20)]
    assert 429 in codes, f"FINDING: 20 rapid registration requests were all accepted for processing (codes={set(codes)})"


def test_SEC_094_reset_password_is_rate_limited(api):
    codes = [api.post("reset-password", wait_on_limit=False, data={"email": f"sec-none-{i}@playncode.test", "new_password": "Abcdef123"}).status_code
             for i in range(20)]
    assert 429 in codes, f"FINDING: 20 rapid reset-password requests were all processed (codes={set(codes)}) - email enumeration/takeover can be automated"


def test_SEC_095_login_same_message_for_unknown_email_and_wrong_password(api, new_user):
    a = api.login(new_user["email"], "Wrong#Password1")
    b = api.login(email("ghost"), "Wrong#Password1")
    assert a == b, f"different responses reveal which emails are registered: {a} vs {b}"


def test_SEC_096_login_timing_does_not_reveal_registered_emails(api, new_user):
    def median(e):
        ts = []
        for _ in range(7):
            t = time.perf_counter()
            api.post("login.php", data={"email": e, "password": "Wrong#Password1"})
            ts.append(time.perf_counter() - t)
        return statistics.median(ts)
    known, unknown = median(new_user["email"]), median(email("ghost"))
    assert not (known - unknown > 0.04 and known > 2 * unknown), (
        f"FINDING: timing side channel - wrong password for a registered email takes {known*1000:.0f} ms "
        f"(bcrypt verify) vs {unknown*1000:.0f} ms for an unknown email")


def test_SEC_097_register_does_not_reveal_existing_accounts(api, new_user):
    r = api.register("sec-dup", new_user["email"], "Another#Pass1")
    assert "already exists" not in r.get("message", ""), f"FINDING: registration confirms the email is registered: {r}"


def test_SEC_098_reset_password_does_not_reveal_account_existence(api):
    r = api.post("reset-password", data={"email": email("ghost"), "new_password": "Abcdef123"}).json()
    assert "No account" not in r.get("message", ""), f"FINDING: reset-password confirms whether an email is registered: {r}"


def test_SEC_099_reset_password_requires_proof_of_ownership(api, new_user):
    """An unauthenticated caller who only knows the email must not be able to change the password."""
    attacker_pw = "Attacker#Owned1"
    r = api.post("reset-password", data={"email": new_user["email"], "new_password": attacker_pw})
    taken_over = r.json().get("status") == "success" and api.login(new_user["email"], attacker_pw).get("status") == "success"
    assert not taken_over, ("FINDING (account takeover / broken access control): POST /reset-password with only "
                            f"email+new_password changed the victim's password and the attacker can log in. Response: {excerpt(r)}")


def test_SEC_100_old_password_rejected_after_reset(api, new_user):
    token = api.reset_token(new_user["email"])
    r = api.post("reset-password", data={"email": new_user["email"], "reset_token": token, "new_password": "Changed#Pass1"})
    assert r.json()["status"] == "success", excerpt(r)
    assert api.login(new_user["email"], new_user["password"]).get("status") == "error"


def test_SEC_101_common_six_character_password_rejected(api):
    pw = "123456"
    r = api.register("sec-weak", email("weak"), pw)
    assert r["status"] == "error", f"FINDING: weak password policy - {pw!r} (top-10 common password) accepted"


def test_SEC_102_digits_only_password_rejected(api):
    r = api.register("sec-weak", email("digits"), "98765432")
    assert r["status"] == "error", "FINDING: password policy has no complexity requirement - digits-only password accepted"


def test_SEC_103_password_equal_to_email_rejected(api):
    e = email("same")
    r = api.register("sec-weak", e, e)
    assert r["status"] == "error", "FINDING: password identical to the email address accepted"


def test_SEC_104_password_whitespace_preserved(api):
    e = email("ws")
    api.register("sec-ws", e, "  Spaced#Pw1  ")
    r = api.login(e, "Spaced#Pw1")
    assert r["status"] == "error", "FINDING: leading/trailing spaces are silently trimmed from passwords (input() trims every field)"


def test_SEC_105_password_length_counted_in_characters(api):
    r = api.register("sec-mb", email("mb"), "\u00e9\u00e9\u00e9")  # 3 characters, 6 UTF-8 bytes
    assert r["status"] == "error", "FINDING: 6-character minimum uses strlen() (bytes): a 3-character password was accepted"


def test_SEC_106_long_password_not_truncated(api):
    e, base = email("bcrypt"), "B" * 72
    api.register("sec-72", e, base + "-RealSuffix")
    r = api.login(e, base + "-OtherSuffix")
    assert r["status"] == "error", "FINDING: bcrypt truncation - only the first 72 bytes of the password are checked"


def test_SEC_107_login_email_case_insensitive(api, new_user):
    assert api.login(new_user["email"].upper(), new_user["password"])["status"] == "success"


def test_SEC_108_duplicate_registration_with_different_case_rejected(api, new_user):
    r = api.register("sec-dup", new_user["email"].upper(), "Another#Pass1")
    assert r["status"] == "error"


def test_SEC_109_duplicate_registration_with_whitespace_rejected(api, new_user):
    r = api.register("sec-dup", f"  {new_user['email']}  ", "Another#Pass1")
    assert r["status"] == "error"


def test_SEC_110_empty_password_rejected(api, new_user):
    assert api.login(new_user["email"], "")["status"] == "error"


ARRAY_CASES = [
    ("SEC-111", "login.php", {"email[]": "a", "password[]": "b"}),
    ("SEC-112", "register.php", {"name[]": "a", "email[]": "b@c.d", "password[]": "abcdefg"}),
    ("SEC-113", "reset-password", {"email[]": "a@b.c", "new_password[]": "abcdefg"}),
]


@pytest.mark.parametrize("cid,endpoint,data", ARRAY_CASES, ids=[f"{c}-{e}-array-params" for c, e, _ in ARRAY_CASES])
def test_array_parameters_handled(api, cid, endpoint, data):
    r = api.post(endpoint, data=data)
    assert r.status_code < 500 and not leaks(r.text), excerpt(r)
    assert r.json()["status"] == "error"


JSON_CASES = [
    ("SEC-114", "login.php", {"email": ["a@b.c"], "password": True}),
    ("SEC-115", "register.php", {"name": {"$gt": ""}, "email": None, "password": 123456}),
    ("SEC-116", "reset-password", {"email": {"$ne": None}, "new_password": ["Abcdef123"]}),
]


@pytest.mark.parametrize("cid,endpoint,body", JSON_CASES, ids=[f"{c}-{e}-json-type-confusion" for c, e, _ in JSON_CASES])
def test_json_type_confusion_handled(api, cid, endpoint, body):
    r = api.post(endpoint, json=body)
    assert r.status_code < 500 and not leaks(r.text), excerpt(r)
    assert r.json()["status"] == "error"


def test_SEC_117_login_response_has_no_password_or_hash(api, new_user):
    r = api.post("login.php", data={"email": new_user["email"], "password": new_user["password"]})
    assert "password" not in r.text.lower() and not leaks(r.text)
    assert set(r.json()["user"]) == {"id", "name", "email"}


def test_SEC_118_register_response_does_not_echo_password(api):
    pw = "Echo#Check" + uuid.uuid4().hex[:6]
    r = api.post("register.php", data={"name": "sec-echo", "email": email("echo"), "password": pw})
    assert pw not in r.text and "$2y$" not in r.text


COOKIE_ENDPOINTS = [
    ("SEC-119", "POST", "login.php"), ("SEC-120", "POST", "register.php"), ("SEC-121", "POST", "reset-password"),
    ("SEC-122", "GET", ""), ("SEC-123", "GET", "getLessonDetail.php"), ("SEC-124", "GET", "get_lesson.php"),
    ("SEC-125", "GET", "get_quiz.php"), ("SEC-126", "GET", "get_coding.php"),
]


@pytest.mark.parametrize("cid,method,endpoint", COOKIE_ENDPOINTS, ids=[f"{c}-{e or 'index'}-no-set-cookie" for c, _, e in COOKIE_ENDPOINTS])
def test_no_cookies_set_csrf_not_applicable(api, cid, method, endpoint):
    """No endpoint issues cookies, so classic cookie-based CSRF / session fixation does not apply."""
    kw = {"data": {"email": "sec-none@playncode.test", "password": "x", "new_password": "x"}} if method == "POST" \
        else {"params": {"lesson_id": 1, "language": "python"}}
    r = api.request(method, endpoint, **kw)
    assert "Set-Cookie" not in r.headers, f"unexpected cookie: {r.headers.get('Set-Cookie')}"


def test_SEC_127_login_issues_no_bearer_token(api, new_user):
    """Documented design: the API is stateless and returns no token (the app keeps the user in SharedPreferences)."""
    body = api.login(new_user["email"], new_user["password"])
    assert not ({"token", "access_token", "session", "jwt"} & set(body)), body


def test_SEC_128_password_is_case_sensitive(api, new_user):
    assert api.login(new_user["email"], new_user["password"].swapcase())["status"] == "error"


def test_SEC_129_password_of_another_account_rejected(api, new_user):
    other = {"e": email("other"), "p": "Other#Pass123"}
    api.register("sec-other", other["e"], other["p"])
    assert api.login(new_user["email"], other["p"])["status"] == "error"


# ---------------------------------------------------------------- Access control / data exposure (SEC-130 .. SEC-140)
def test_SEC_130_health_endpoint_does_not_disclose_user_count(api):
    body = api.get("").json()
    assert "users" not in body.get("counts", {}), (
        f"FINDING: unauthenticated GET / discloses the number of registered users: counts={body.get('counts')}")


def test_SEC_131_quiz_answers_not_sent_to_client(api):
    r = api.get("get_quiz.php", params={"lesson_id": 1, "language": "python"})
    rows = r.json()
    assert rows, "no quiz data for python lesson 1"
    assert "correct_option" not in rows[0], ("FINDING: get_quiz.php sends correct_option for every question to the "
                                            "client, so answers can be read from traffic before answering")


LESSON_ENDPOINTS = [("SEC-132", "getLessonDetail.php"), ("SEC-133", "get_lesson.php"), ("SEC-134", "get_quiz.php"), ("SEC-135", "get_coding.php")]


@pytest.mark.parametrize("cid,endpoint", LESSON_ENDPOINTS, ids=[f"{c}-{e}-no-user-data" for c, e in LESSON_ENDPOINTS])
def test_public_lesson_endpoints_expose_no_user_data(api, cid, endpoint):
    r = api.get(endpoint, params={"lesson_id": 1, "language": "python"})
    text = r.text.lower()
    for word in ("email", "password", "user_id", "last_login", "@playncode.test"):
        assert word not in text, f"{endpoint} exposes '{word}'"


MASS = [("SEC-136", "id", "1"), ("SEC-137", "password_hash", "$2y$10$abcdefghijklmnopqrstuu6Q4yS1sY7m5c9VQ2nXJx3dQOQqf9b9u"),
        ("SEC-138", "created_at", "2000-01-01 00:00:00"), ("SEC-139", "role", "admin")]


@pytest.mark.parametrize("cid,field,value", MASS, ids=[f"{c}-mass-assignment-{f}" for c, f, _ in MASS])
def test_mass_assignment_ignored(api, cid, field, value):
    e, pw = email("mass"), "Mass#Assign123"
    r = api.post("register.php", data={"name": "sec-mass", "email": e, "password": pw, field: value})
    assert r.json()["status"] == "success"
    body = api.login(e, pw)
    assert body["status"] == "success", "extra field changed the stored password"
    assert body["user"]["id"] != 1 and set(body["user"]) == {"id", "name", "email"}
    if field != "id":
        assert field not in body["user"]


def test_SEC_140_login_ignores_client_supplied_user_id(api, new_user):
    body = api.post("login.php", data={"email": new_user["email"], "password": new_user["password"], "id": "1", "user_id": "1"}).json()
    assert body["user"]["email"] == new_user["email"] and body["user"]["id"] != 1


def test_SEC_300_run_code_is_limited_and_keeps_the_keys_on_the_server(api):
    """Empty code is never sent to JDoodle, so this uses no quota."""
    answers = [api.post("run_code.php", data={"code": "", "language": "python"}, wait_on_limit=False) for _ in range(25)]
    if any("not set up" in r.text for r in answers):
        pytest.skip("this backend has no JDoodle keys")
    assert answers[-1].status_code == 429 and int(answers[-1].headers["Retry-After"]) > 0
    assert not any("client" in r.text.lower() for r in answers)
