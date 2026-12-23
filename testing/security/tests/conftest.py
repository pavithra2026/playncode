"""Shared fixtures for the PlayNCode security suite.

Safety rules (see ../README.md):
  * Only the local PlayNCode API / repo / APK / website build are tested.
  * The only data created is throwaway users with emails ending in @playncode.test
    (prefix "sec-"). Nothing else is modified or deleted.
  * Active probes are bounded (brute-force probes send <= 30 requests).
"""
from __future__ import annotations

import os
import sys
import uuid
from pathlib import Path

import pytest
import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))

from helpers import API_BASE, REPO_ROOT, Api  # noqa: E402


def pytest_report_header(config):
    return [f"PlayNCode API base: {API_BASE}", f"Repository root: {REPO_ROOT}"]


@pytest.fixture(scope="session")
def api_base() -> str:
    return API_BASE


@pytest.fixture(scope="session")
def api_available() -> bool:
    try:
        r = requests.get(API_BASE + "/", timeout=5)
        return r.status_code == 200 and r.headers.get("Content-Type", "").startswith("application/json")
    except requests.RequestException:
        return False


@pytest.fixture
def api(api_available) -> Api:
    if not api_available:
        pytest.skip(f"PlayNCode API not reachable at {API_BASE} (start XAMPP or testing/backend-harness/start-backend.sh)")
    return Api(API_BASE)


@pytest.fixture
def new_user(api):
    """Register a unique throwaway user and return its credentials.

    The user is not deleted afterwards: the API has no delete endpoint and the suite never
    touches the database directly. Test users are recognisable by the sec- prefix and the
    @playncode.test domain.
    """
    tag = uuid.uuid4().hex[:10]
    user = {"name": f"sec-user-{tag}", "email": f"sec-{tag}@playncode.test", "password": f"Sec#{tag}Pw1"}
    r = api.post("register.php", data=user)
    assert r.status_code == 200 and r.json().get("status") == "success", f"could not register test user: {r.text[:200]}"
    return user


@pytest.fixture(scope="session")
def repo_root() -> Path:
    return REPO_ROOT


def unique_email(label: str = "x") -> str:
    return f"sec-{label}-{uuid.uuid4().hex[:8]}@playncode.test"


@pytest.fixture
def make_email():
    return unique_email


@pytest.fixture(scope="session")
def reports_dir() -> Path:
    d = Path(os.environ.get("SECURITY_REPORTS_DIR", REPO_ROOT / "testing" / "security" / "reports"))
    return d
