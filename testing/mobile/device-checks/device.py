"""Drives the app on an emulator through adb (no test code inside the app)."""
import os
import re
import subprocess
import time
import uuid
import xml.etree.ElementTree as ET
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[3]
PKG = "com.example.playncode"
APK = ROOT / "frontend/app/build/outputs/apk/debug/app-debug.apk"
SDK = os.environ.get("ANDROID_HOME") or os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "Sdk")
ADB = os.path.join(SDK, "platform-tools", "adb.exe" if os.name == "nt" else "adb")
SERIAL = os.environ.get("ANDROID_SERIAL", "emulator-5554")
API = os.environ.get("PLAYNCODE_API_BASE", "http://localhost:8080/playncode_api").rstrip("/")
SHOTS = ROOT / "testing/mobile/reports/screenshots/device-checks"


def adb(*args, check=True, timeout=120):
    r = subprocess.run([ADB, "-s", SERIAL, *args], capture_output=True, timeout=timeout)
    out = (r.stdout + r.stderr).decode("utf-8", "replace")
    if check and r.returncode != 0:
        raise AssertionError(f"adb {' '.join(args)[:80]} failed: {out[-400:]}")
    return out


def sh(cmd, check=True, timeout=120):
    return adb("shell", cmd, check=check, timeout=timeout)


def new_user():
    tag = uuid.uuid4().hex[:10]
    u = {"name": f"Device {tag[:4]}", "email": f"qa-dev-{tag}@playncode.test", "password": f"Dev#{tag}Pw"}
    r = requests.post(f"{API}/register.php", data=u, timeout=15)
    if r.status_code == 429:
        time.sleep(61)
        r = requests.post(f"{API}/register.php", data=u, timeout=15)
    assert r.json()["status"] == "success", r.text
    return u


def nodes():
    """All elements on the screen: list of dicts (id, text, desc, enabled, x, y)."""
    for _ in range(6):
        sh("uiautomator dump /sdcard/ui.xml", check=False)
        raw = adb("exec-out", "cat", "/sdcard/ui.xml", check=False)
        try:
            tree = ET.fromstring(raw[raw.index("<?xml"):])
        except (ValueError, ET.ParseError):
            time.sleep(1)
            continue
        out = []
        for n in tree.iter("node"):
            b = list(map(int, re.findall(r"-?\d+", n.get("bounds", "0,0,0,0"))))
            out.append({"id": n.get("resource-id", "").split("/")[-1], "text": n.get("text", ""), "pkg": n.get("package", ""),
                        "desc": n.get("content-desc", ""), "enabled": n.get("enabled") == "true",
                        "x": (b[0] + b[2]) // 2, "y": (b[1] + b[3]) // 2, "box": b})
        return out
    raise AssertionError("could not read the screen")


def find(key, screen=None):
    """First element whose id or text is key."""
    return next((n for n in (screen or nodes()) if key in (n["id"], n["text"])), None)


def wait_for(key, seconds=25):
    end = time.time() + seconds
    while time.time() < end:
        n = find(key)
        if n:
            return n
        time.sleep(0.5)
    raise AssertionError(f"'{key}' not shown within {seconds} s; screen has {[n['text'] for n in nodes() if n['text']][:12]}")


def tap(key, seconds=25):
    n = wait_for(key, seconds)
    sh(f"input tap {n['x']} {n['y']}")
    return n


def type_into(key, text):
    tap(key)
    time.sleep(0.7)
    sh("input text '" + text.replace(" ", "%s") + "'")


def hide_keyboard():
    """Back closes the keyboard; without a keyboard it would leave the screen, so look twice."""
    def shown():
        s = sh("dumpsys input_method | grep -E 'mInputShown|mImeWindowVis'", check=False)
        return "mInputShown=true" in s and "mImeWindowVis=0" not in s
    time.sleep(0.5)
    if shown() and (time.sleep(0.5) or shown()):
        before = top()
        sh("input keyevent KEYCODE_BACK")
        time.sleep(1)
        if top() != before:
            launch()  # the launcher icon brings the same screen back
            wait_top(before)


def launch():
    sh(f"monkey -p {PKG} -c android.intent.category.LAUNCHER 1")


def top():
    """Activity in front, e.g. 'LoginActivity', or the other app's package."""
    m = re.search(r"topResumedActivity=.*? ([\w.]+)/([\w.$]+)", sh("dumpsys activity activities"))
    return "" if not m else (m.group(2).split(".")[-1] if m.group(1) == PKG else m.group(1))


def wait_top(name, seconds=25):
    end = time.time() + seconds
    while time.time() < end:
        if top() == name:
            return
        time.sleep(0.5)
    raise AssertionError(f"{name} did not open within {seconds} s (in front: {top()})")


def fresh():
    """App data cleared and the first onboarding page open."""
    sh(f"am force-stop {PKG}")
    sh(f"pm clear {PKG}")
    adb("logcat", "-c", check=False)
    launch()
    wait_for("Get Started")


def open_login():
    fresh()
    tap("tv_sign_in")
    wait_for("btn_login")


def fill_login(u):
    type_into("et_email", u["email"])
    hide_keyboard()
    type_into("et_password", u["password"])
    hide_keyboard()


def login(u=None):
    u = u or new_user()
    open_login()
    fill_login(u)
    tap("btn_login")
    wait_top("HomeActivity")
    return u


def prefs():
    return sh(f"run-as {PKG} cat shared_prefs/playncode_pref.xml", check=False)


def crashes():
    return [l for l in adb("logcat", "-d", "-v", "brief", "*:E", check=False).splitlines()
            if ("FATAL EXCEPTION" in l or "ANR in " + PKG in l or f"Process: {PKG}" in l)]


def toast_seen(text, seconds=8):
    """Looks again and again on the phone itself: a toast is only there for 2 seconds."""
    out = sh(f"end=$(($(date +%s)+{seconds})); while [ $(date +%s) -lt $end ]; do "
             f"dumpsys notification | grep -i toast | grep -q '{text}' && echo SEEN && break; done", check=False)
    return "SEEN" in out


def shot(name):
    SHOTS.mkdir(parents=True, exist_ok=True)
    r = subprocess.run([ADB, "-s", SERIAL, "exec-out", "screencap", "-p"], capture_output=True, timeout=60)
    (SHOTS / f"{name}.png").write_bytes(r.stdout)
