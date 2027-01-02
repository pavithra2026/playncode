"""Helpers shared by the security tests (HTTP client, leak detection, redaction)."""
from __future__ import annotations

import os
import re
import time
from pathlib import Path
from urllib.parse import urlsplit

import pytest
import requests

REPO_ROOT = Path(__file__).resolve().parents[3]
API_BASE = os.environ.get("PLAYNCODE_API_BASE", "http://localhost:8080/playncode_api").rstrip("/")
_parts = urlsplit(API_BASE)
SERVER_ROOT = f"{_parts.scheme}://{_parts.netloc}"
INBOX = os.environ.get("PLAYNCODE_INBOX", "http://127.0.0.1:2580")
TIMEOUT = float(os.environ.get("PLAYNCODE_TIMEOUT", "15"))

# Text that must never reach a client: DB/driver errors, stack traces, file paths, hashes.
LEAK_PATTERNS = [
    r"SQLSTATE", r"PDOException", r"SQL syntax", r"mysqli?_", r"MariaDB server", r"Stack trace",
    r"Fatal error", r"Warning:", r"Notice:", r"Deprecated:", r"Uncaught", r"\.php on line \d+",
    r"[A-Za-z]:(\\\\|\\|/)(xampp|Users|Windows|inetpub)", r"/var/www", r"/home/runner",
    r"\$2[aby]\$\d\d\$", r"password_hash",
]
_LEAK_RE = re.compile("|".join(LEAK_PATTERNS), re.IGNORECASE)


def leaks(text: str) -> list[str]:
    """Return the leak indicators found in a response body."""
    return sorted({m.group(0) for m in _LEAK_RE.finditer(text or "")})


def redact(value: str, keep: int = 0) -> str:
    if not value:
        return "<empty>"
    return (value[:keep] if keep else "") + f"<REDACTED len={len(value)}>"


class Api:
    def __init__(self, base: str):
        self.base = base.rstrip("/")
        self.s = requests.Session()

    def url(self, path: str) -> str:
        return f"{self.base}/{path.lstrip('/')}"

    def get(self, path: str, **kw) -> requests.Response:
        kw.setdefault("timeout", TIMEOUT)
        return self.s.get(self.url(path), **kw)

    def post(self, path: str, **kw) -> requests.Response:
        return self.request("POST", path, **kw)

    def request(self, method: str, path: str, **kw) -> requests.Response:
        return self.timed(method, path, **kw)[0]

    def raw(self, path_from_server_root: str, method: str = "GET", **kw) -> requests.Response:
        """Send a request whose path is NOT normalised by requests (for traversal probes)."""
        timeout = kw.pop("timeout", TIMEOUT)
        req = requests.Request(method, SERVER_ROOT + "/", **kw)
        prepped = self.s.prepare_request(req)
        prepped.url = SERVER_ROOT + path_from_server_root
        return self.s.send(prepped, timeout=timeout, allow_redirects=False)

    def timed(self, method: str, path: str, wait_on_limit: bool = True, **kw) -> tuple[requests.Response, float]:
        """Send a request and time it. When the API's per-minute limit answers 429, wait like a polite
        client and send it again. The rate-limit tests pass wait_on_limit=False."""
        kw.setdefault("timeout", TIMEOUT)
        t = time.perf_counter()
        r = self.s.request(method, self.url(path), **kw)
        if wait_on_limit and r.status_code == 429 and int(r.headers.get("Retry-After", "0")) <= 60:
            time.sleep(61)
            t = time.perf_counter()
            r = self.s.request(method, self.url(path), **kw)
        return r, time.perf_counter() - t

    def login(self, email: str, password: str) -> dict:
        return self.post("login.php", data={"email": email, "password": password}).json()

    def reset_token(self, email: str) -> str:
        """Do the emailed-code steps for a test user. Needs testing/tools/fake_smtp.py as the backend's mail server."""
        try:
            requests.get(INBOX, timeout=5)  # checked first, so a real mail account is never used by accident
        except requests.RequestException:
            pytest.skip("fake mail server not running (see testing/tools/fake_smtp.py)")
        self.post("forgot-password", data={"email": email})
        mail = requests.get(f"{INBOX}/{email}", timeout=5)
        code = re.search(r"code is: (\d{6})", mail.text)
        if not code:
            pytest.skip("the backend is not using the fake mail server (see testing/tools/fake_smtp.py)")
        return self.post("verify-reset-code", data={"email": email, "code": code[1]}).json()["reset_token"]

    def register(self, name: str, email: str, password: str) -> dict:
        return self.post("register.php", data={"name": name, "email": email, "password": password}).json()


def excerpt(r: requests.Response, n: int = 200) -> str:
    return f"HTTP {r.status_code} {r.headers.get('Content-Type', '')} body={r.text[:n]!r}"
