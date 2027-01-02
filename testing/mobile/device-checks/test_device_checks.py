"""Checks that need the whole phone: installing, Home/Recents, slow or missing network, adb.

  cd testing/mobile/device-checks
  python -m pytest test_device_checks.py --junitxml=../reports/junit/TEST-device-checks.xml

Needs one running emulator (ANDROID_SERIAL, default emulator-5554), the debug APK and the backend.
Every test that changes a phone setting puts it back.
"""
import os
import re
import subprocess
import time

import pytest
import requests

from device import (ADB, API, APK, PKG, ROOT, SERIAL, adb, crashes, fill_login, find, fresh, hide_keyboard, launch, login,
                    new_user, nodes, open_login, prefs, sh, shot, tap, toast_seen, top, type_into, wait_for, wait_top)
from slow_proxy import SlowProxy


@pytest.fixture
def proxy():
    p = SlowProxy()
    sh("settings put global http_proxy 10.0.2.2:2590")
    yield p
    sh("settings put global http_proxy :0")
    p.close()


@pytest.fixture(autouse=True)
def no_crash():
    adb("logcat", "-c", check=False)
    yield
    assert not crashes(), crashes()


def recents_back_to_app():
    sh("input keyevent KEYCODE_APP_SWITCH")
    time.sleep(1.5)
    sh("input keyevent KEYCODE_APP_SWITCH")
    time.sleep(2)
    if top() not in ("LoginActivity", "HomeActivity", "ProfileActivity", "LessonDetailActivity", "QuizActivity"):
        launch()  # the launcher icon brings the same task back
        time.sleep(2)


def open_python_lesson():
    tap("card_python")
    wait_for("Introduction to Python")
    tap("Introduction to Python")
    wait_top("LessonDetailActivity")
    wait_for("tv_content")


# ------------------------------------------------------------------ install
def test_MOB_008_fresh_install():
    adb("uninstall", PKG, check=False)
    assert "Success" in adb("install", str(APK), timeout=300)
    assert f"{PKG}/.SplashActivity" in sh(f"cmd package resolve-activity --brief -c android.intent.category.LAUNCHER {PKG}")
    sh("input keyevent KEYCODE_HOME")
    time.sleep(1)
    w, h = map(int, re.search(r"(\d+)x(\d+)", sh("wm size")).groups())
    sh(f"input swipe {w // 2} {int(h * .85)} {w // 2} {int(h * .2)} 300")
    time.sleep(2)
    shot("MOB_008_app_drawer")
    icon = find("PlayNCode")
    for _ in range(4):
        if icon:
            break
        sh(f"input swipe {w // 2} {int(h * .75)} {w // 2} {int(h * .35)} 400")
        time.sleep(1)
        icon = find("PlayNCode")
    assert icon, "PlayNCode is not in the app drawer"


def test_MOB_009_upgrade_keeps_data():
    u = login()
    before = prefs()
    assert "Success" in adb("install", "-r", str(APK), timeout=300)
    assert prefs() == before and u["email"] in before
    launch()
    wait_top("HomeActivity")
    tap("iv_profile")
    assert wait_for("profile_email")["text"] == u["email"]


def test_MOB_010_uninstall_removes_data():
    login()
    adb("uninstall", PKG)
    adb("install", str(APK), timeout=300)
    assert "No such file" in prefs()
    launch()
    wait_for("Get Started")
    tap("btn_skip")
    wait_top("HomeActivity")
    tap("iv_profile")
    assert wait_for("profile_name")["text"] == "User"
    assert (find("profile_email") or {"text": ""})["text"] == ""  # an empty label is not on the screen at all


def test_MOB_011_cold_start_under_2s():
    times = []
    for _ in range(5):
        sh(f"am force-stop {PKG}")
        time.sleep(2)
        times.append(int(re.search(r"TotalTime: (\d+)", sh(f"am start -W -n {PKG}/.SplashActivity")).group(1)))
    print("TotalTime ms:", times)
    assert sorted(times)[2] < 2000, f"cold starts (ms): {times}"


def test_MOB_012_back_during_splash():
    sh(f"am force-stop {PKG}")
    sh(f"pm clear {PKG}")
    sh(f"am start -W -n {PKG}/.SplashActivity; input keyevent KEYCODE_BACK")
    time.sleep(5)
    assert "Activity" not in top() or "launcher" in top(), f"{top()} popped up after leaving the splash"


# ------------------------------------------------------------------ login and sign-up
def test_MOB_049_double_tap_creates_one_account():
    u = {"name": "Double Tap", "email": f"qa-dbl-{int(time.time())}@playncode.test", "password": "Dbl#Tap12x"}
    open_login()
    tap("tv_signup_link")
    for field, value in (("et_name", u["name"]), ("et_email", u["email"]), ("et_password", u["password"]), ("et_confirm_password", u["password"])):
        if not find(field):
            sh("input swipe 500 1500 500 900 300")
        type_into(field, value)
        hide_keyboard()
    if not find("btn_create"):
        sh("input swipe 500 1500 500 700 300")
    b = wait_for("btn_create")
    sh(f"input tap {b['x']} {b['y']} & input tap {b['x']} {b['y']} & wait")
    time.sleep(4)
    r = subprocess.run(["C:/xampp/mysql/bin/mysql.exe", "-uroot", "-h127.0.0.1", "playncode", "-N", "-e",
                        f"SELECT COUNT(*) FROM users WHERE email='{u['email']}'"], capture_output=True, text=True)
    assert r.stdout.strip() == "1", r.stdout + r.stderr
    wait_for("btn_login")  # the sign-up screen closed after the one success


def test_MOB_072_login_shows_loading(proxy):
    proxy.delay = 9
    u = new_user()
    open_login()
    fill_login(u)
    tap("btn_login")
    screen = nodes()
    button = find("btn_login", screen)
    assert button["text"] == "Logging in…" and not button["enabled"], button
    assert not find("et_email", screen)["enabled"] and not find("et_password", screen)["enabled"]
    wait_top("HomeActivity", 40)


def test_MOB_095_session_survives_process_death():
    u = login()
    sh("input keyevent KEYCODE_HOME")
    for _ in range(10):  # Android only kills an app that has been in the background for a moment
        time.sleep(2)
        sh(f"am kill {PKG}")
        time.sleep(1)
        if not sh(f"pidof {PKG}", check=False).strip():
            break
    assert not sh(f"pidof {PKG}", check=False).strip(), "the process is still running"
    recents_back_to_app()
    wait_top("HomeActivity")
    assert u["name"] in wait_for("tv_greeting")["text"]


# ------------------------------------------------------------------ server and network trouble
def test_MOB_253_slow_network(proxy):
    proxy.delay = 4
    u = new_user()
    open_login()
    fill_login(u)
    tap("btn_login")
    wait_top("HomeActivity", 30)
    tap("card_python")
    tap("Introduction to Python")
    end = time.time() + 20
    while time.time() < end and not (find("tv_content") or {"text": ""})["text"]:
        time.sleep(1)
    assert find("tv_content")["text"], "lesson not loaded"


def test_MOB_254_airplane_mode_during_login(proxy):
    proxy.delay = 12
    open_login()
    fill_login(new_user())
    tap("btn_login")
    try:
        sh("cmd connectivity airplane-mode enable")
        said = toast_seen("Can't reach the server", 25)
        b = wait_for("btn_login", 30)
        end = time.time() + 20
        while not b["enabled"] and time.time() < end:
            b = wait_for("btn_login")
        assert b["enabled"] and b["text"] == "Login", b
        assert said, "no connection message was shown"
    finally:
        sh("cmd connectivity airplane-mode disable")
        time.sleep(8)


# ------------------------------------------------------------------ leaving and coming back
def test_MOB_264_screens_survive_removal():
    """Stricter than 'Don't keep activities': the whole process is killed in the background."""
    u = login()

    def leave_and_return(screen):
        sh("input keyevent KEYCODE_HOME")
        time.sleep(2)
        sh(f"am kill {PKG}")
        time.sleep(1)
        recents_back_to_app()
        wait_top(screen)

    open_python_lesson()
    leave_and_return("LessonDetailActivity")
    assert wait_for("tv_title")["text"] == "Introduction to Python"
    for _ in range(4):
        if find("card_quiz"):
            break
        sh("input swipe 500 1600 500 600 300")
    tap("card_quiz")
    wait_top("QuizActivity")
    leave_and_return("QuizActivity")
    assert wait_for("tvQuestion")["text"]
    sh("input keyevent KEYCODE_BACK")
    wait_top("LessonDetailActivity")
    sh("input keyevent KEYCODE_BACK")
    time.sleep(1)
    sh("input keyevent KEYCODE_BACK")
    wait_top("HomeActivity")
    tap("iv_profile")
    wait_top("ProfileActivity")
    leave_and_return("ProfileActivity")
    assert wait_for("profile_email")["text"] == u["email"]


def test_MOB_266_recents_keeps_typed_email():
    open_login()
    type_into("et_email", "typed@playncode.test")
    hide_keyboard()
    sh("input keyevent KEYCODE_HOME")
    time.sleep(2)
    recents_back_to_app()
    wait_top("LoginActivity")
    assert wait_for("et_email")["text"] == "typed@playncode.test"


# ------------------------------------------------------------------ whole-app checks
def test_MOB_243_no_upload_or_download():
    src = "\n".join(p.read_text(encoding="utf-8") for p in (ROOT / "frontend/app/src/main/java").rglob("*.java"))
    for api in ("ACTION_GET_CONTENT", "ACTION_OPEN_DOCUMENT", "ACTION_PICK", "ACTION_IMAGE_CAPTURE", "GetContent", "PickVisualMedia",
                "DownloadManager", "@Multipart", "CameraX", "setDownloadListener"):
        assert api not in src, api
    wanted = set(re.findall(r"uses-permission: name='([^']+)'|(android\.permission\.[A-Z_]+)", sh(f"dumpsys package {PKG} | grep permission")))
    names = {x for pair in wanted for x in pair if x.startswith("android.permission.")}
    assert names <= {"android.permission.INTERNET"}, names


def test_MOB_291_monkey():
    login()
    out = sh(f"monkey -p {PKG} --throttle 50 --pct-syskeys 0 -s 2027 -v 5000", check=False, timeout=900)
    assert "Monkey finished" in out and "CRASH" not in out and "NOT RESPONDING" not in out, out[-600:]


# ------------------------------------------------------------------ security on the device
def test_SEC_277_backup_has_no_user_data():
    u = login()
    sh("bmgr enable true", check=False)
    out = sh(f"bmgr backupnow {PKG}", check=False)
    flags = re.search(r"flags=\[(.*?)\]", sh(f"dumpsys package {PKG}")).group(1)
    assert "ALLOW_BACKUP" not in flags, flags
    assert "not allowed" in out.lower() or "not eligible" in out.lower(), out
    assert u["email"] not in out


def test_SEC_278_no_credentials_in_logcat():
    adb("logcat", "-c", check=False)
    u = login()
    log = adb("logcat", "-d", check=False)
    assert u["password"] not in log, "the password is in logcat"
    for line in log.splitlines():
        assert not (PKG in line and re.search(r"(password|secret|api.?key)\s*[=:]\s*\S", line, re.I)), line


def test_SEC_279_login_not_readable_on_the_network(proxy):
    u = login()
    sent = [b for m, url, b in proxy.seen if "login.php" in url]
    assert sent, "the login did not pass the proxy"
    from urllib.parse import unquote_plus
    assert u["password"] not in unquote_plus(sent[-1]), (
        "FINDING: the login request is plain HTTP; a proxy on the same network read the email and password")


def test_SEC_281_session_cannot_be_forged():
    fresh()
    sh(f"am force-stop {PKG}")
    xml = ("<?xml version=\"1.0\" encoding=\"utf-8\"?><map><boolean name=\"is_logged_in\" value=\"true\" />"
           "<string name=\"user_name\">Forged</string><string name=\"user_email\">forged@playncode.test</string>"
           "<int name=\"user_id\" value=\"1\" /></map>")
    subprocess.run([ADB, "-s", SERIAL, "shell", f"run-as {PKG} sh -c 'mkdir -p shared_prefs; cat > shared_prefs/playncode_pref.xml'"],
                   input=xml.encode(), check=True, timeout=30)
    launch()
    time.sleep(6)
    assert top() != "HomeActivity", "FINDING: an edited preference file is accepted as a login; the API has no session token to check"


def test_SEC_297_screens_cannot_be_started_by_other_apps():
    for screen in ("HomeActivity", "ProfileActivity", "ResetPasswordActivity"):
        out = sh(f"am start -n {PKG}/.{screen}", check=False)
        assert "not exported" in out or "Permission Denial" in out, out


def test_SEC_298_logout_clears_user_data():
    u = login()
    assert u["email"] in prefs()
    tap("iv_profile")
    if not find("btn_logout"):
        sh("input swipe 500 1600 500 600 300")
    tap("btn_logout")
    wait_top("LoginActivity")
    left = sh(f"run-as {PKG} sh -c 'cat shared_prefs/*.xml'", check=False)
    assert u["email"] not in left and u["name"] not in left and "user_id" not in left, left


# ------------------------------------------------------------------ app speed on a weak connection
def test_PERF_279_lessons_on_3g():
    login()
    adb("emu", "network", "speed", "umts")
    adb("emu", "network", "delay", "umts")
    try:
        slowest = 0
        tap("card_python")
        for title in ("Introduction to Python", "Python Basics & Syntax", "Variables & Data Types"):
            tap(title)
            start = time.time()
            while (find("tv_title") or {"text": ""})["text"] != title:
                assert time.time() - start < 15, f"{title} not loaded"
            slowest = max(slowest, time.time() - start)
            sh("input keyevent KEYCODE_BACK")
            wait_for(title)
        print(f"slowest lesson on 3G: {slowest:.1f} s (includes about 2 s of screen reading)")
        assert slowest < 5
    finally:
        adb("emu", "network", "speed", "full")
        adb("emu", "network", "delay", "none")


# A second copy of the backend with a wrong database port, so the real MySQL is never stopped
def test_MOB_252_database_down_shows_server_error(proxy):
    port = 8097
    php = subprocess.Popen(["C:/xampp/php/php.exe", "-S", f"127.0.0.1:{port}", str(ROOT / "testing/backend-harness/router.php")],
                           env={**os.environ, "PLAYNCODE_DB_PORT": "3999"}, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        u = new_user()
        open_login()
        fill_login(u)
        proxy.api_port = port
        assert requests.get(f"http://127.0.0.1:{port}/playncode_api/", timeout=20).status_code == 500
        b = wait_for("btn_login")
        sh(f"input tap {b['x']} {b['y']}")
        assert toast_seen("Server error", 20), "no 'Server error' message"
        assert top() == "LoginActivity"
    finally:
        php.terminate()
