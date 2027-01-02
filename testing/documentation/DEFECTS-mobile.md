# PlayNCode Android app – defects found by the mobile suite

Source: Espresso suite `:mobile-tests` (testing/mobile), first run on 2026-12-23 and completed on
2026-12-29 and 2026-12-31 on emulator `Pixel_PlayNCode` (API 36, 2 GB RAM) against the local XAMPP
backend. Result: 266 automated cases run, 236 passed, 28 failed, 2 skipped (they need the code runner).
Evidence: JUnit XML in `testing/mobile/reports/junit/`, HTML in `testing/mobile/reports/html/`,
screenshots in `testing/mobile/reports/screenshots/`, log in `testing/mobile/reports/logcat-*.txt`.

**Update 2027-01-01: all 12 defects below are fixed in the app** and their tests were run again on the emulator
(see "Fixes" at the end). The descriptions below record how the app behaved before.

| ID | Severity | Title | Failing test(s) |
|---|---|---|---|
| DEF-MOB-01 | Major | Accessibility errors on 11 of 12 main screens | MOB-273 … MOB-284 (all except MOB-277 Library) |
| DEF-MOB-02 | Major | "Clear Local Data" says it cleared data but clears nothing | MOB-230 |
| DEF-MOB-03 | Major | Lesson search box does not filter the lesson list | MOB-135 |
| DEF-MOB-04 | Major | Chatbot conversation is lost on screen rotation | MOB-263 |
| DEF-MOB-05 | Major | Logout screen does not log the user out, and its back arrow does nothing | MOB-092, MOB-093 |
| DEF-MOB-06 | Major | Every start shows onboarding again, even for a logged-in user | MOB-028, MOB-085 |
| DEF-MOB-07 | Major | Edit Profile loses the user id, accepts a wrong email, and Profile keeps the old name | MOB-104, MOB-109, MOB-110 |
| DEF-MOB-08 | Major | Onboarding: "Sign in" on pages 2 and 3 does nothing; Back on page 3 skips page 2 | MOB-019, MOB-026, MOB-027 |
| DEF-MOB-09 | Minor | "Daily Facts" tab on the Learn screen does nothing | MOB-125 |
| DEF-MOB-10 | Major | Quiz restarts at question 1 after rotation | MOB-192 |
| DEF-MOB-11 | Major | A quiz left within 2 s of an answer keeps running and later opens the Coding screen | MOB-175, MOB-182 (see note) |
| DEF-MOB-12 | Minor | Leaving the splash screen does not stop it: onboarding opens over the next screen | MOB-268 |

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

## DEF-MOB-05 to DEF-MOB-10 – confirmed on 2026-12-29 and 2026-12-31

Found by code review first, now confirmed by the completed runs (JUnit parts 3a and 3b).

| Case | Cause in the source code |
|---|---|
| MOB-019 | Back on onboarding page 3 returns to page 1, not page 2 (page 2 calls `finish()` on Next) |
| MOB-026, MOB-027 | "Sign in" link on onboarding pages 2 and 3 has no click listener |
| MOB-028, MOB-085 | Splash always opens onboarding: `onboarding_done` and the stored session are never read |
| MOB-092 | Logout confirmation clears `user_prefs` instead of the session store `playncode_pref` |
| MOB-093 | Back arrow on the logout screen has no click listener |
| MOB-104 | Profile is not refreshed after Edit Profile → Save (name set only in `onCreate`) |
| MOB-109 | Edit Profile saves `user_id = 0`, losing the real user id |
| MOB-110 | Edit Profile accepts a malformed email |
| MOB-125 | "Daily Facts" tab on the Library screen is not handled |
| MOB-192 | Quiz restarts at question 1 after rotation/recreation |

## DEF-MOB-11 – A closed quiz keeps running

* **Steps:** open a quiz → answer a question → leave the quiz within 2 seconds → use another screen.
* **Expected:** the quiz stops.
* **Actual:** the Coding screen of the old lesson opens by itself later.
* **Cause:** `QuizActivity.validateAnswer()` posts "next question" with a 2 s `Handler` that is not cancelled in
  `onDestroy()`; it calls `showQuestion()`, which starts the timer again on the closed screen.
* **Evidence:** in the 2026-12-31 run the Java lesson's Coding screen covered the JavaScript quiz (MOB-175), and the
  C lesson's Coding screen covered the quiz of MOB-182.
* **Note:** which quiz case is hit changes from run to run (MOB-171 on 2026-12-29). The feature checked by those
  cases works when the leftover quiz does not interfere.
* **Fix hint:** keep the `Handler` in a field and call `removeCallbacksAndMessages(null)` in `onDestroy()`.

## DEF-MOB-12 – Splash keeps running after it is closed

* **Test:** `UiConsistencyTest#MOB_268_versionTextConsistent`
* **Actual:** the splash is closed and Settings is opened, but onboarding opens on top of Settings.
* **Cause:** the `postDelayed` in `SplashActivity` is never cancelled. Same fix as DEF-MOB-11.

## Observation (not a confirmed app defect)

On this emulator the first tap on a lesson row right after returning from a lesson is often not
delivered (also with `adb shell input tap`); a second tap works. The emulator was heavily loaded
(graphics HAL ~100 % CPU, load average 15–20), so this is recorded as an environment observation;
please check on a physical phone. The suite retries that tap and logs each retry.

---

## Fixes (2027-01-01)

| Defect | Fix |
|---|---|
| DEF-MOB-01 | Back arrows and text links are at least 48dp high and labelled; code colour darkened |
| DEF-MOB-02 | "Clear Local Data" really clears the stored data |
| DEF-MOB-03 | The search box filters the lesson list in all ten languages |
| DEF-MOB-04 | The chat text survives rotation |
| DEF-MOB-05 | Logout clears the real session; its back arrow works |
| DEF-MOB-06 | Splash opens Home when logged in, Login after onboarding was seen |
| DEF-MOB-07 | Edit Profile checks the email and keeps the user id; Profile shows the new name |
| DEF-MOB-08 | "Sign in" works on onboarding pages 2 and 3; Back goes page by page |
| DEF-MOB-09 | "Daily Facts" tab works on the Learn screen |
| DEF-MOB-10, 11 | The quiz keeps its progress after rotation and stops when it is closed |
| DEF-MOB-12 | Splash stops its timer when it leaves the screen |

## DEF-MOB-13 – Run Code never worked for Kotlin (found and fixed 2027-01-01)

* **Test:** `CodingTest#MOB_210_codingEveryLanguageRuns`
* **Actual:** every Kotlin program answered "Could not find or load main class JDoodle".
* **Cause:** JDoodle starts a class called `JDoodle`, but Kotlin compiles `main()` into another class name.
* **Fix:** `backend/playncode_api/run_code.php` adds `@file:JvmName("JDoodle")` and uses a newer Kotlin version.
  MOB-210 passed on the emulator on 2027-01-02.

## DEF-MOB-14 – Dark theme and largest text on Home (found and fixed 2027-01-02)

* **Tests:** `device-checks/test_layouts.py` MOB-271 (dark theme) and MOB-272 (largest font), plus a look at the screenshots
* **Actual:** with the phone's dark theme the Quick Round card turned dark grey behind its black text; with the largest
  text the Start button covered "Python(Recommended)" and a long email on Profile was not centred.
* **Cause:** every screen uses fixed light colours, but `AppTheme` followed the phone's dark theme; the label had no right limit.
* **Fix:** `AppTheme` is light only, the label ends before the button, the email is centred. Both tests now check this.

## Result on 2027-01-02

292 Android cases were run and all pass. 8 were not run: MOB-217, 285, 293-297 and 300 need an AI key, other
devices or other tools. Emulator: `Pixel_PlayNCode`, API 36; the last device checks used 3 GB of memory because
Android ran out of its 2 GB after an hour of tests and every screen became about three times slower.
