# PlayNCode Android app – defects found by the mobile suite

Source: Espresso suite `:mobile-tests` (testing/mobile) run on 2026-12-23 on emulator
`Pixel_PlayNCode` (API 36, 2 GB RAM) against the local XAMPP backend.
Evidence: JUnit XML in `testing/mobile/reports/junit/`, HTML in `testing/mobile/reports/html/`,
screenshots in `testing/mobile/reports/screenshots/`, log in `testing/mobile/reports/logcat-*.txt`.
The app was **not changed**; the failing tests are kept so they turn green when the defect is fixed.

Only defects confirmed by a completed test run (reproduced in at least two separate runs, outside
the 12:51 backend outage window) are listed as defects. Suspected defects whose tests did not finish
in the final run are listed at the end as "to confirm".

| ID | Severity | Title | Failing test(s) |
|---|---|---|---|
| DEF-MOB-01 | Major | Accessibility errors on 11 of 12 main screens | MOB-273 … MOB-284 (all except MOB-277 Library) |
| DEF-MOB-02 | Major | "Clear Local Data" says it cleared data but clears nothing | MOB-230 |
| DEF-MOB-03 | Major | Lesson search box does not filter the lesson list | MOB-135 |
| DEF-MOB-04 | Major | Chatbot conversation is lost on screen rotation | MOB-263 |

---

## DEF-MOB-01 – Accessibility errors (touch targets, missing labels, contrast)

* **Tests:** `AccessibilityTest#MOB_273_a11yLoginScreen` … `#MOB_284_a11ySettingsScreen`
  (Google Accessibility Test Framework, ERROR level only). Library (MOB-277) passes.
* **Steps:** open the screen, run ATF checks from the root view.
* **Expected:** no errors (touch targets ≥ 48 dp, every image button has a label, text contrast ≥ 4.5:1).
* **Actual (from the JUnit messages):**
  * Back arrow without content description and 24–40 dp in size on Quiz (`btnBack` 40 dp), Lesson list (`btnBack` 28 dp),
    Lesson detail (`btn_back` 40 dp), Coding (`btnBack` 40 dp), Chat (`btn_back` 28 dp), Profile (`back_arrow` 40 dp),
    Settings (`back_arrow` 40 dp), Reset Password (`btnBack` 24 dp).
  * Text links too small: Login `tv_forgot` (28 dp high) and `tv_signup_link` (20 dp), Sign-up `tv_login_link` (20 dp),
    Reset `tv_sign_in` (44×35 dp).
  * Home profile icon `iv_profile` has no label for screen readers.
  * Coding "Expected Output" text `#0D9488` on `#F0FDFA` has contrast 3.59:1 (needs 4.5:1).
* **Evidence:** `reports/junit/TEST-mobile-*-part1.xml`, screenshots `AccessibilityTest_MOB_27x_*.png`.
* **Fix hint:** add `android:contentDescription="@string/back"` and `minWidth/minHeight=48dp` (or padding) to back arrows and links.

## DEF-MOB-02 – "Clear Local Data" does not clear anything

* **Test:** `BookmarksSettingsTest#MOB_230_settingsClearLocalDataClearsSession`
* **Steps:** with a stored session, open Settings → tap *Clear Local Data*.
* **Expected:** stored session/user data removed (or the row is not offered).
* **Actual:** toast "Local data cleared" is shown but `playncode_pref` still has `is_logged_in=true`.
  `SettingsActivity` only shows the toast (code comment: "implement clearing local data here").
* **Evidence:** JUnit message "'Clear Local Data' reported success but the stored session is still there".

## DEF-MOB-03 – Lesson search box does nothing

* **Test:** `LibraryTest#MOB_135_lessonSearchFiltersList`
* **Steps:** open Python lessons → type "Loops" in "Search your Python Lessons".
* **Expected:** only "Loops (for & while)" remains.
* **Actual:** list still shows 10 lessons. The `etSearch` field in the 7 lesson-list layouts has no listener.
* **Evidence:** JUnit message "Typing 'Loops' in the search box should leave 1 lesson (list shows 10)".

## DEF-MOB-04 – Chat history lost on rotation

* **Test:** `LifecycleTest#MOB_263_chatRotationKeepsConversation`
* **Steps:** open Daily Facts chat → send "Remember me" → rotate to landscape.
* **Expected:** the conversation is still visible.
* **Actual:** transcript resets to "🤖 Programming Chatbot Ready!" (the TextView text is not saved in
  `onSaveInstanceState`).
* **Evidence:** JUnit message in part1 XML; reproduced in both runs of 2026-12-23.

---

## To confirm (code review findings; their tests are written but did not complete in the final run)

These are expected to fail when `run-mobile-tests.ps1 -Class <part3 classes> -Label part3 -KeepReports`
is run; they are **not** counted as confirmed defects yet.

| Case | Suspected defect (from the source code) |
|---|---|
| MOB-019 | Back on onboarding page 3 returns to page 1, not page 2 (page 2 calls `finish()` on Next) |
| MOB-026, MOB-027 | "Sign in" link on onboarding pages 2 and 3 has no click listener |
| MOB-028, MOB-085 | Splash always opens onboarding: `onboarding_done` and the stored session are never read |
| MOB-092 | Logout confirmation clears `user_prefs` instead of the session store `playncode_pref` |
| MOB-093 | Back arrow on the logout screen has no click listener |
| MOB-104 | Profile is not refreshed after Edit Profile → Save (name set only in `onCreate`) |
| MOB-109 | Edit Profile saves `user_id = 0`, losing the real user id |
| MOB-110 | Edit Profile accepts a malformed email |
| MOB-125 | "Daily Facts" tab on the Library screen does nothing (not handled) |
| MOB-192 | Quiz restarts at question 1 after rotation/recreation |

## Observation (not a confirmed app defect)

On this emulator the first tap on a lesson row right after returning from a lesson is often not
delivered (also with `adb shell input tap`); a second tap works. The emulator was heavily loaded
(graphics HAL ~100 % CPU, load average 15–20), so this is recorded as an environment observation;
please check on a physical phone. The suite retries that tap and logs each retry.
