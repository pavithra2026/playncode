"""SQL injection against every parameter of every PlayNCode API endpoint (SEC-001 .. SEC-075).

Matrix: 15 parameters x 5 attack classes. Case ID = (parameter_index - 1) * 5 + class_index.
  class 1 error-based (quote breaking)      class 2 boolean / tautology
  class 3 UNION-based extraction            class 4 time-based blind (SLEEP)
  class 5 stacked query / comment truncation (detected by a harmless SLEEP)

Safety: payloads that could reach an UPDATE (reset-password) are scoped to test users
(email LIKE 'sec-%@playncode.test') so that even a vulnerable server would only touch data
created by this suite. Time-based probes use SLEEP(3) and a 10 s client timeout.
"""
from __future__ import annotations

import re
import uuid

import pytest

from helpers import excerpt, leaks

SLEEP_S = 3
SLOW_LIMIT = 2.5  # a request slower than this (beyond baseline) means SLEEP executed

# (index, endpoint, parameter, kind)
PARAMS = [
    (1, "login.php", "email", "login_email"),
    (2, "login.php", "password", "login_password"),
    (3, "register.php", "name", "register_name"),
    (4, "register.php", "email", "register_email"),
    (5, "register.php", "password", "register_password"),
    (6, "reset-password", "email", "reset_email"),
    (7, "reset-password", "new_password", "reset_new_password"),
    (8, "getLessonDetail.php", "lesson_id", "lesson_id"),
    (9, "getLessonDetail.php", "language", "language"),
    (10, "get_lesson.php", "lesson_id", "lesson_id"),
    (11, "get_lesson.php", "language", "language"),
    (12, "get_quiz.php", "lesson_id", "lesson_id"),
    (13, "get_quiz.php", "language", "language"),
    (14, "get_coding.php", "lesson_id", "lesson_id"),
    (15, "get_coding.php", "language", "language"),
]

STRING_PAYLOADS = {
    1: "'\"",
    2: "' OR '1'='1",
    3: "' UNION SELECT 1,2,3,4,5,6,7,8-- -",
    4: f"' AND SLEEP({SLEEP_S})-- -",
    5: f"'; SELECT SLEEP({SLEEP_S}); -- -",
}
INT_PAYLOADS = {
    1: "1'",
    2: "1 OR 1=1",
    3: "0 UNION SELECT 1,2,3,4,5,6,7,8",
    4: f"1 AND SLEEP({SLEEP_S})",
    5: f"1; SELECT SLEEP({SLEEP_S})",
}
# register.email must pass FILTER_VALIDATE_EMAIL to reach SQL, so use RFC-valid local parts.
EMAIL_LOCAL_PAYLOADS = {
    1: "'",
    2: "'or'1'='1",
    3: "'/**/UNION/**/SELECT/**/1#",
    4: f"'-SLEEP({SLEEP_S})-'",
    5: f"';SELECT/**/SLEEP({SLEEP_S});#",
}
# reset-password runs an UPDATE: keep any (hypothetical) effect inside test users.
RESET_EMAIL_PAYLOADS = {
    1: "sec-nobody@playncode.test'",
    2: "sec-nobody@playncode.test' OR email LIKE 'sec-%@playncode.test",
    3: "sec-nobody@playncode.test' UNION SELECT 1-- -",
    4: f"sec-nobody@playncode.test' AND email LIKE 'sec-nobody%' AND SLEEP({SLEEP_S})-- -",
    5: f"sec-nobody@playncode.test'; SELECT SLEEP({SLEEP_S}); -- -",
}
CLASS_NAMES = {1: "error", 2: "boolean", 3: "union", 4: "time", 5: "stacked"}


def case_id(p_index: int, c_index: int) -> str:
    return f"SEC-{(p_index - 1) * 5 + c_index:03d}"


def params_for(c_index: int):
    return [
        pytest.param(p, id=f"{case_id(p[0], c_index)}-{p[1]}-{p[2]}-{CLASS_NAMES[c_index]}")
        for p in PARAMS
    ]


def php_int(value: str) -> int:
    """Mimic PHP's (int) cast of a leading-numeric string."""
    m = re.match(r"\s*([+-]?\d+)", value)
    return int(m.group(1)) if m else 0


def payload_for(kind: str, c_index: int) -> str:
    if kind == "lesson_id":
        return INT_PAYLOADS[c_index]
    if kind == "register_email":
        return f"sec-{uuid.uuid4().hex[:6]}{EMAIL_LOCAL_PAYLOADS[c_index]}@playncode.test"
    if kind == "reset_email":
        return RESET_EMAIL_PAYLOADS[c_index]
    if kind == "language":
        return "python" + STRING_PAYLOADS[c_index]
    if kind in ("register_password", "reset_new_password"):
        return "Pw1234" + STRING_PAYLOADS[c_index]  # satisfy the 6-character minimum
    return STRING_PAYLOADS[c_index]


def run_probe(api, new_user, endpoint: str, param: str, kind: str, payload: str):
    """Send the payload in the given parameter; return (response, elapsed, context)."""
    ctx = {}
    if kind == "login_email":
        # Try to log in as the victim by commenting out the password check.
        victim_payload = new_user["email"] + payload
        r, t = api.timed("POST", endpoint, data={"email": victim_payload, "password": "wrong-Password-1"}, timeout=10)
    elif kind == "login_password":
        r, t = api.timed("POST", endpoint, data={"email": new_user["email"], "password": payload}, timeout=10)
    elif kind == "register_name":
        email = f"sec-sqli-{uuid.uuid4().hex[:8]}@playncode.test"
        ctx["email"], ctx["password"] = email, "Sqli#Name12345"
        r, t = api.timed("POST", endpoint, data={"name": payload, "email": email, "password": ctx["password"]}, timeout=10)
    elif kind == "register_email":
        ctx["email"], ctx["password"] = payload, "Sqli#Email12345"
        r, t = api.timed("POST", endpoint, data={"name": "sec-sqli-email", "email": payload, "password": ctx["password"]}, timeout=10)
    elif kind == "register_password":
        email = f"sec-sqli-{uuid.uuid4().hex[:8]}@playncode.test"
        ctx["email"] = email
        r, t = api.timed("POST", endpoint, data={"name": "sec-sqli-pw", "email": email, "password": payload}, timeout=10)
    elif kind == "reset_email":
        r, t = api.timed("POST", endpoint, data={"email": payload, "reset_token": "0" * 64, "new_password": "Reset#Sqli12345"}, timeout=10)
    elif kind == "reset_new_password":
        token = api.reset_token(new_user["email"])
        r, t = api.timed("POST", endpoint, data={"email": new_user["email"], "reset_token": token, "new_password": payload}, timeout=10)
    else:  # lesson endpoints (GET)
        other = {"lesson_id": "1", "language": "python"}
        other[param] = payload
        r, t = api.timed("GET", endpoint, params=other, timeout=10)
    return r, t, ctx


def common_asserts(r, payload):
    assert r.status_code != 500, f"server error on injection payload {payload!r}: {excerpt(r)}"
    found = leaks(r.text)
    assert not found, f"response leaks internals {found} for payload {payload!r}: {excerpt(r)}"
    assert r.headers.get("Content-Type", "").startswith("application/json"), excerpt(r)


def lesson_expectation(api, endpoint, param, payload, r):
    """Injected lesson lookups must return exactly what the sanitised value returns."""
    if param == "lesson_id":
        clean = {"lesson_id": str(php_int(payload)), "language": "python"}
    else:
        clean = {"lesson_id": "1", "language": "zz-no-such-language"}
    base = api.get(endpoint, params=clean)
    assert r.status_code == base.status_code, f"payload changed status: {excerpt(r)} vs baseline {excerpt(base)}"
    assert r.json() == base.json(), f"payload {payload!r} returned different data than the sanitised value"


def _check(api, new_user, p, c_index):
    _, endpoint, param, kind = p
    payload = payload_for(kind, c_index)
    r, elapsed, ctx = run_probe(api, new_user, endpoint, param, kind, payload)
    common_asserts(r, payload)
    body = r.json()
    if c_index in (4, 5):
        assert elapsed < SLOW_LIMIT, f"response took {elapsed:.2f}s - SLEEP payload may have executed: {payload!r}"
    if kind in ("login_email", "login_password"):
        assert body.get("status") == "error" and "user" not in body, f"authentication bypass with {payload!r}: {excerpt(r)}"
    elif kind == "register_name":
        assert body.get("status") == "success", excerpt(r)
        login = api.login(ctx["email"], ctx["password"])
        assert login["user"]["name"] == payload, "name was not stored verbatim (query altered?)"
    elif kind == "register_email":
        if body.get("status") == "success":
            login = api.login(ctx["email"], ctx["password"])
            assert login.get("status") == "success" and login["user"]["email"] == ctx["email"].lower()
        else:
            assert body.get("message") in ("Please enter a valid email address",), excerpt(r)
    elif kind == "register_password":
        assert body.get("status") == "success", excerpt(r)
        assert api.login(ctx["email"], payload.strip()).get("status") == "success"
        assert api.login(ctx["email"], "x' OR '1'='1").get("status") == "error"
    elif kind == "reset_email":
        assert body.get("status") == "error" and body.get("message") == "Your code has expired. Please request a new one.", \
            f"reset-password matched rows for injected email {payload!r}: {excerpt(r)}"
    elif kind == "reset_new_password":
        assert body.get("status") == "success", excerpt(r)
        assert api.login(new_user["email"], payload.strip()).get("status") == "success", "new password not stored verbatim"
    else:
        lesson_expectation(api, endpoint, param, payload, r)


@pytest.mark.parametrize("p", params_for(1))
def test_sqli_error_based(api, new_user, p):
    _check(api, new_user, p, 1)


@pytest.mark.parametrize("p", params_for(2))
def test_sqli_boolean_tautology(api, new_user, p):
    _check(api, new_user, p, 2)


@pytest.mark.parametrize("p", params_for(3))
def test_sqli_union_select(api, new_user, p):
    _check(api, new_user, p, 3)


@pytest.mark.parametrize("p", params_for(4))
def test_sqli_time_based_blind(api, new_user, p):
    _check(api, new_user, p, 4)


@pytest.mark.parametrize("p", params_for(5))
def test_sqli_stacked_query(api, new_user, p):
    _check(api, new_user, p, 5)
