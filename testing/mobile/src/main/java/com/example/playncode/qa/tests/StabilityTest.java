package com.example.playncode.qa.tests;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.FactsChatActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.R;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.ChatPage;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.ProfilePage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Repetition and stress through real UI paths; a crash fails the test run. */
@RunWith(AndroidJUnit4.class)
public class StabilityTest extends BaseTest {

    @Test
    public void MOB_286_repeatedTabSwitchingNoCrash() {
        launch(HomeActivity.class);
        new HomePage().assertShown();
        for (int i = 0; i < 10; i++) {
            HomePage.bottomNav(R.id.nav_library);
            Activities.waitFor(LibraryActivity.class, UI);
            HomePage.bottomNav(R.id.nav_home);
            Activities.waitFor(HomeActivity.class, UI);
        }
    }

    @Test
    public void MOB_287_walkThroughWholeCourseNoCrash() {
        int n = SeedData.count("css");
        launch(lessonIntent(LessonDetailActivity.class, 1, "css"));
        LessonDetailPage p = new LessonDetailPage();
        for (int i = 1; i <= n; i++) {
            p.waitForTitle(SeedData.title("css", i));
            p.next();
        }
        toasts.assertToast("You've completed all lessons in this course!", NET);
    }

    @Test
    public void MOB_288_loginLogoutCyclesNoCrash() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(LoginActivity.class);
        for (int i = 0; i < 3; i++) {
            new LoginPage().assertShown().login(u.email, u.password);
            Activities.waitFor(HomeActivity.class, NET);
            new HomePage().assertGreeting(u.name).openProfileIcon();
            Activities.waitFor(ProfileActivity.class, UI);
            new ProfilePage().signOut();
            Activities.waitFor(LoginActivity.class, UI);
        }
    }

    @Test
    public void MOB_289_longChatSessionNoCrash() {
        launch(FactsChatActivity.class);
        ChatPage chat = new ChatPage().assertShown();
        org.junit.Assume.assumeTrue("Avoids calling the paid API", com.example.playncode.BuildConfig.OPENROUTER_API_KEY.isEmpty());
        for (int i = 1; i <= 30; i++) chat.message("message " + i).send();
        Waits.until("all messages shown", UI, () -> chat.transcript().contains("You: message 30"));
    }

    @Test
    public void MOB_290_doubleTapLoginSingleNavigation() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(LoginActivity.class);
        new LoginPage().assertShown().email(u.email).password(u.password);
        // Real touches 80 ms apart. Espresso's doubleClick() can be so late on a busy emulator that the
        // second tap lands on the Home screen.
        int[] at = new int[2];
        onView(withId(R.id.btn_login)).check((v, e) -> {
            v.getLocationOnScreen(at);
            at[0] += v.getWidth() / 2;
            at[1] += v.getHeight() / 2;
        });
        tapAt(at);
        android.os.SystemClock.sleep(80);
        tapAt(at);
        Activities.waitFor(HomeActivity.class, NET);
        Waits.pause(2000);
        assertEquals("Exactly one Home screen after a double tap", 1, Activities.liveCount());
        assertTrue(Activities.isResumed(HomeActivity.class));
    }

    private static void tapAt(int[] at) {
        android.app.UiAutomation ui = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation().getUiAutomation();
        long now = android.os.SystemClock.uptimeMillis();
        for (int action : new int[]{android.view.MotionEvent.ACTION_DOWN, android.view.MotionEvent.ACTION_UP}) {
            android.view.MotionEvent e = android.view.MotionEvent.obtain(now, android.os.SystemClock.uptimeMillis(), action, at[0], at[1], 0);
            e.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
            ui.injectInputEvent(e, true);
            e.recycle();
        }
    }
}
