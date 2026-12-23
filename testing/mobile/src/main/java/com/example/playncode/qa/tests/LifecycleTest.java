package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isNotChecked;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.res.Configuration;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.EditProfileActivity;
import com.example.playncode.FactsChatActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SignupActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.ChatPage;
import com.example.playncode.qa.pages.EditProfilePage;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LibraryPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.SettingsPage;
import com.example.playncode.qa.pages.SignupPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.DeviceState;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Rotation, background/foreground and activity recreation. Rotation is reset to portrait in @After. */
@RunWith(AndroidJUnit4.class)
public class LifecycleTest extends BaseTest {

    private void rotateToLandscape() {
        DeviceState.rotate(1);
        Waits.until("activity is in landscape", UI, () -> Activities.resumed() != null
                && Activities.resumed().getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE);
    }

    @Test
    public void MOB_255_loginRotationKeepsInput() {
        launch(LoginActivity.class);
        new LoginPage().assertShown().email("rotate@playncode.test");
        rotateToLandscape();
        Waits.until("email kept", UI, () -> "rotate@playncode.test".equals(ViewUtils.textOf(withId(R.id.et_email))));
    }

    @Test
    public void MOB_256_signupRotationKeepsInput() {
        launch(SignupActivity.class);
        new SignupPage().assertShown().fill("Rotate Me", "rot@playncode.test", "Secret-1", "Secret-1");
        rotateToLandscape();
        Waits.until("name kept", UI, () -> "Rotate Me".equals(ViewUtils.textOf(withId(R.id.et_name))));
        assertEquals("rot@playncode.test", ViewUtils.textOf(withId(R.id.et_email)));
    }

    @Test
    public void MOB_257_lessonDetailRotationKeepsContent() {
        launch(lessonIntent(LessonDetailActivity.class, 4, "javascript"));
        LessonDetailPage p = new LessonDetailPage().waitForTitle(SeedData.title("javascript", 4));
        rotateToLandscape();
        p.waitForTitle(SeedData.title("javascript", 4));
        assertEquals(SeedData.lesson("javascript", 4).optString("content"), p.content());
    }

    @Test
    public void MOB_258_homeRotationKeepsGreeting() {
        AppState.loginAs(5, "Rotating Learner", "rl@playncode.test");
        launch(HomeActivity.class);
        new HomePage().assertGreeting("Rotating Learner");
        rotateToLandscape();
        new HomePage().assertGreeting("Rotating Learner");
    }

    @Test
    public void MOB_259_libraryRotationKeepsAllCourses() {
        launch(LibraryActivity.class);
        new LibraryPage().assertShown();
        rotateToLandscape();
        assertEquals(10, new LibraryPage().assertShown().count());
    }

    @Test
    public void MOB_260_loginBackgroundForegroundKeepsInput() {
        ActivityScenario<LoginActivity> s = launch(LoginActivity.class);
        new LoginPage().assertShown().email("bg@playncode.test");
        s.moveToState(Lifecycle.State.CREATED);
        s.moveToState(Lifecycle.State.RESUMED);
        assertEquals("bg@playncode.test", ViewUtils.textOf(withId(R.id.et_email)));
    }

    @Test
    public void MOB_261_settingsRecreateKeepsSwitches() {
        ActivityScenario<SettingsActivity> s = launch(SettingsActivity.class);
        new SettingsPage().assertShown().toggleSound();
        s.recreate();
        Waits.waitForView(withId(R.id.switch_sound), isNotChecked(), UI);
    }

    @Test
    public void MOB_262_editProfileRotationKeepsEdits() {
        AppState.loginAs(5, "Original", "orig@playncode.test");
        launch(EditProfileActivity.class);
        new EditProfilePage().assertShown().name("Typed But Not Saved");
        rotateToLandscape();
        Waits.until("typed name kept", UI, () -> "Typed But Not Saved".equals(new EditProfilePage().name()));
    }

    @Test
    public void MOB_263_chatRotationKeepsConversation() {
        launch(FactsChatActivity.class);
        ChatPage chat = new ChatPage().assertShown();
        chat.message("Remember me").send();
        Waits.until("message shown", UI, () -> chat.transcript().contains("You: Remember me"));
        rotateToLandscape();
        new ChatPage().assertShown();
        assertTrue("Chat history should survive rotation, transcript is now: " + chat.transcript(),
                Waits.becomes(3000, () -> chat.transcript().contains("You: Remember me")));
    }
}
