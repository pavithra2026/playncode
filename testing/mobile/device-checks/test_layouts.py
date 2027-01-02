"""The main screens on other screen sizes, with a large font, in dark theme and in split screen.

  cd testing/mobile/device-checks
  python -m pytest test_layouts.py --junitxml=../reports/junit/TEST-layouts.xml

Each test opens the main screens, checks that the controls a learner needs are inside the screen (after
scrolling when needed) and saves screenshots in reports/screenshots/device-checks for a look by eye.
"""
import re
import time

import pytest
from PIL import Image

from device import PKG, SHOTS, adb, crashes, fill_login, find, hide_keyboard, launch, new_user, nodes, open_login, prefs, sh, shot, tap, top, type_into, wait_for, wait_top


@pytest.fixture(autouse=True)
def normal_display():
    adb("logcat", "-c", check=False)
    yield
    for cmd in ("wm size reset", "wm density reset", "settings put system font_scale 1.0", "cmd uimode night no",
                "settings put system user_rotation 0", "settings put system accelerometer_rotation 1"):
        sh(cmd, check=False)
    time.sleep(2)
    assert not crashes(), crashes()


def screen_size():
    w, h = map(int, re.findall(r"cur=(\d+)x(\d+)", sh("dumpsys window displays"))[0])
    return w, h


def reach(*keys):
    """Every control can be seen whole, scrolling down when the screen is long."""
    w, h = screen_size()
    left = set(keys)
    for _ in range(8):
        for n in nodes():
            x1, y1, x2, y2 = n["box"]
            if n["pkg"] == PKG and x2 - x1 > 20 and y2 - y1 > 20 and x1 >= 0 and y1 >= 0 and x2 <= w and y2 <= h:
                left -= {n["id"], n["text"]}
        if not left:
            break
        sh(f"input swipe {w // 2} {h * 7 // 10} {w // 2} {h * 4 // 10} 400")
        time.sleep(0.7)
    assert not left, f"not reachable on {top()} at {w}x{h}: {sorted(left)}"


card_corner = {}  # screen tag -> a point on the Quick Round card beside its title


def snap(name, key):
    """Screenshot after the screen has drawn itself, not in the middle of the change."""
    wait_for(key)
    time.sleep(2)
    shot(name)


def back():
    sh("input keyevent KEYCODE_BACK")
    time.sleep(1.2)


def walk(tag):
    """Login, Home, Library, Profile, Settings, lesson and quiz."""
    u = new_user()
    open_login()
    shot(f"{tag}-1-login")
    reach("et_email", "et_password", "tv_forgot", "btn_login", "tv_signup_link")
    sh("input swipe 300 500 300 900 300")
    fill_login(u)
    reach("btn_login")
    tap("btn_login")
    wait_top("HomeActivity")
    snap(f"{tag}-2-home", "tv_greeting")
    title, sub, start = find("lbl_quick"), find("lbl_sub"), find("btn_start")
    if title and sub and start:
        card_corner[tag] = (title["box"][0] - 15, title["y"])
        for label in (title, sub):
            a, b = label["box"], start["box"]
            assert a[2] <= b[0] or a[3] <= b[1] or a[1] >= b[3], f"the Start button covers '{label['text']}'"
    reach("iv_profile", "btn_start", "card_python", "bottom_navigation")
    tap("iv_profile") if find("iv_profile") else tap("nav_profile")
    wait_top("ProfileActivity")
    snap(f"{tag}-3-profile", "profile_name")
    reach("row_edit_profile", "row_settings", "btn_logout", "bottom_navigation")
    sh("input swipe 300 500 300 900 300")
    tap("row_settings")
    wait_top("SettingsActivity")
    snap(f"{tag}-4-settings", "switch_sound")
    reach("switch_sound", "row_clear_data")
    back()
    tap("nav_library")
    wait_top("LibraryActivity")
    snap(f"{tag}-5-library", "title_text")
    reach("title_text", "bottom_navigation", "Python")
    tap("Python")
    tap("Introduction to Python")
    wait_top("LessonDetailActivity")
    wait_for("tv_content")
    time.sleep(1)
    shot(f"{tag}-6-lesson")
    reach("tv_title", "card_quiz")
    tap("card_quiz")
    wait_top("QuizActivity")
    time.sleep(2)
    shot(f"{tag}-7-quiz")
    reach("tvQuestion", "btn1", "btn2", "btn3", "btn4")


def test_MOB_271_dark_theme():
    sh("cmd uimode night yes")
    time.sleep(2)
    walk("dark")
    # The app is light only: the text on the Quick Round card needs its white background
    home = Image.open(SHOTS / "dark-2-home.png").convert("L")
    x, y = card_corner["dark"]
    assert home.getpixel((x, y)) > 200, "the Quick Round card is dark behind its dark text"


def test_MOB_272_largest_font():
    sh("settings put system font_scale 2.0")
    walk("bigfont")


def test_MOB_298_small_phone():
    sh("wm size 720x1280")
    sh("wm density 320")
    time.sleep(4)
    walk("small")


def test_MOB_299_tablet_portrait_and_landscape():
    sh("wm size 1600x2560")
    sh("wm density 320")
    time.sleep(4)
    walk("tablet")
    sh("settings put system accelerometer_rotation 0")
    sh("settings put system user_rotation 1")
    time.sleep(4)
    walk("tablet-landscape")


def test_MOB_265_split_screen():
    u = new_user()
    open_login()
    type_into("et_email", u["email"])
    hide_keyboard()
    task = re.search(r"topResumedActivity=.*? t(\d+)\}", sh("dumpsys activity activities")).group(1)
    sh(f"dumpsys activity service SystemUIService WMShell splitscreen moveToSideStage {task} 1")
    time.sleep(4)
    modes = sh("dumpsys activity activities")
    assert "multi-window" in modes, "the phone did not go into split screen"
    shot("split-1-login")
    assert find("et_email")["text"] == u["email"]
    type_into("et_password", u["password"])
    hide_keyboard()
    tap("btn_login")
    wait_top("HomeActivity")
    snap("split-2-home", "tv_greeting")
    tap("nav_library")
    wait_top("LibraryActivity")
    snap("split-3-library", "title_text")
    tap("Python")
    tap("Introduction to Python")
    wait_top("LessonDetailActivity")
    wait_for("tv_title")
    shot("split-4-lesson")
