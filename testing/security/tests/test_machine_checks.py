"""Checks of the XAMPP machine, the APK contents and the public GitHub settings (read-only)."""
import datetime as dt
import json
import os
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path

import pytest
import requests

from helpers import REPO_ROOT, SERVER_ROOT, redact

XAMPP = Path(os.environ.get("XAMPP_HOME", "C:/xampp"))
needs_xampp = pytest.mark.skipif(not (XAMPP / "mysql/bin/mysql.exe").is_file(), reason="only for the XAMPP machine")


def powershell(script: str) -> str:
    r = subprocess.run(["powershell", "-NoProfile", "-Command", script], capture_output=True, text=True, timeout=120)
    return r.stdout


def firewall_rules(program: str) -> list[dict]:
    out = powershell(f"""$ErrorActionPreference='SilentlyContinue'
      @(Get-NetFirewallApplicationFilter | Where-Object {{ $_.Program -like '*\\{program}' }} | ForEach-Object {{ $r = $_ | Get-NetFirewallRule
        [pscustomobject]@{{ dir="$($r.Direction)"; action="$($r.Action)"; profile="$($r.Profile)"; on="$($r.Enabled)" }} }}) | ConvertTo-Json -Compress""")
    rules = json.loads(out or "[]")
    rules = rules if isinstance(rules, list) else [rules]
    return [r for r in rules if r["dir"] == "Inbound" and r["on"] == "True"]


def test_SEC_283_decompiled_apk_has_no_third_party_keys():
    """Same as opening BuildConfig in jadx: read the compiled class with the SDK's dexdump."""
    apk = REPO_ROOT / "frontend/app/build/outputs/apk/debug/app-debug.apk"
    sdk = Path(os.environ.get("ANDROID_HOME") or Path(os.environ.get("LOCALAPPDATA", "")) / "Android/Sdk")
    tools = sorted(sdk.glob("build-tools/*/dexdump*"))
    if not apk.is_file() or not tools:
        pytest.skip("needs the debug APK and Android build-tools")
    dump = ""
    with zipfile.ZipFile(apk) as z, tempfile.TemporaryDirectory() as tmp:
        for name in z.namelist():
            if re.fullmatch(r"classes\d*\.dex", name) and b"API_BASE_URL" in z.read(name):
                z.extract(name, tmp)
                dump += subprocess.run([str(tools[-1]), str(Path(tmp) / name)], capture_output=True, timeout=300).stdout.decode("utf-8", "replace")
    assert "'API_BASE_URL'" in dump, "BuildConfig was not found in the APK"
    found = {}
    for name in ("JDOODLE_CLIENT_ID", "JDOODLE_CLIENT_SECRET", "OPENROUTER_API_KEY"):
        m = re.search(r"name\s*:\s*'" + name + r"'.*?\n(?:.*\n){0,3}?\s*value\s*:\s*\"([^\"]*)\"", dump)
        if m and m.group(1):
            found[name] = redact(m.group(1))
    assert not found, f"FINDING: BuildConfig in the decompiled APK still holds usable keys: {found}"


def test_SEC_286_main_branch_is_protected():
    url = subprocess.run(["git", "-C", str(REPO_ROOT), "remote", "get-url", "origin"], capture_output=True, text=True).stdout
    repo = re.search(r"github\.com[:/](.+?)(?:\.git)?\s*$", url)
    if not repo:
        pytest.skip("no GitHub remote")
    try:
        r = requests.get(f"https://api.github.com/repos/{repo[1]}/branches/main", timeout=15)
    except requests.RequestException as e:
        pytest.skip(f"GitHub not reachable: {type(e).__name__}")
    if r.status_code != 200:
        pytest.skip(f"GitHub answered {r.status_code}")
    assert r.json().get("protected"), "FINDING: branch protection is off for main, so no workflow is required before a change lands"


@needs_xampp
def test_SEC_289_mysql_not_open_to_the_network():
    bound = re.findall(r"^\s*bind-address\s*=\s*\"?([\w.:]+)", (XAMPP / "mysql/bin/my.ini").read_text(errors="replace"), re.M)
    rules = firewall_rules("mysqld.exe")
    active = set(powershell("(Get-NetConnectionProfile).NetworkCategory").split())
    blocked = all(any(r["action"] == "Block" and (p in r["profile"] or r["profile"] == "Any") for r in rules) for p in active)
    allowed = [r for r in rules if r["action"] == "Allow"]
    assert bound == ["127.0.0.1"] or (active and blocked and not allowed), f"bind-address={bound}, networks={active}, rules={rules}"


@needs_xampp
def test_SEC_290_mysql_root_has_a_password():
    r = subprocess.run([str(XAMPP / "mysql/bin/mysql.exe"), "-uroot", "-h127.0.0.1", "-N", "-e", "SELECT 1"], capture_output=True, text=True, timeout=30)
    if "Can't connect" in r.stderr:
        pytest.skip("MySQL is not running")
    assert r.returncode != 0 and "Access denied" in r.stderr, "FINDING: MySQL root opens without a password (XAMPP default)"


@needs_xampp
def test_SEC_291_server_software_is_supported():
    php = subprocess.run([str(XAMPP / "php/php.exe"), "-v"], capture_output=True, text=True).stdout.split()[1]
    # Last day of security support, https://www.php.net/supported-versions.php
    ends = {"8.1": "2025-12-31", "8.2": "2026-12-31", "8.3": "2027-12-31", "8.4": "2028-12-31", "8.5": "2029-12-31"}
    end = ends.get(".".join(php.split(".")[:2]), "1970-01-01")
    assert dt.date.today() <= dt.date.fromisoformat(end), f"FINDING: PHP {php} security support ended on {end}; XAMPP needs a newer PHP"


@needs_xampp
def test_SEC_292_firewall_keeps_apache_off_public_networks():
    rules = firewall_rules("httpd.exe")
    public = [r for r in rules if r["action"] == "Allow" and ("Public" in r["profile"] or r["profile"] == "Any")]
    assert not public, f"FINDING: Windows Firewall lets any device on a PUBLIC network reach Apache: {len(public)} allow rule(s)"
