package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isEnabled;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.startsWith;
import static org.junit.Assert.assertEquals;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.BookmarksActivity;
import com.example.playncode.CodingActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.R;
import com.example.playncode.ResetPasswordActivity;
import com.example.playncode.SignupActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.BookmarksPage;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.pages.LibraryPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.ResetPasswordPage;
import com.example.playncode.qa.pages.SignupPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.DeviceState;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Offline / network-failure behaviour. Wi-Fi and mobile data are switched off with `svc`;
 * BaseTest re-enables them after every test (also on failure).
 */
@RunWith(AndroidJUnit4.class)
public class NetworkTest extends BaseTest {

    private static final String CANT_REACH = "Can't reach the server. Check your connection and try again.";

    @Test
    public void MOB_244_loginOfflineShowsMessage() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(LoginActivity.class);
        LoginPage login = new LoginPage().assertShown();
        DeviceState.networkOff();
        login.login(u.email, u.password);
        toasts.assertToast(CANT_REACH, NET);
        Waits.waitForView(withId(R.id.btn_login), allOf(isEnabled(), withText("Login")), NET);
        assertEquals(LoginActivity.class.getSimpleName(), Activities.describeResumed());
    }

    @Test
    public void MOB_245_registerOfflineShowsMessage() {
        launch(SignupActivity.class);
        SignupPage signup = new SignupPage().assertShown();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        DeviceState.networkOff();
        signup.fill(u.name, u.email, u.password, u.password).create();
        toasts.assertToast("Network error", NET);
        assertEquals(SignupActivity.class.getSimpleName(), Activities.describeResumed());
    }

    @Test
    public void MOB_246_resetOfflineShowsMessage() {
        launch(ResetPasswordActivity.class);
        ResetPasswordPage reset = new ResetPasswordPage().assertShown();
        DeviceState.networkOff();
        reset.fill("someone@playncode.test", "NewPass-1", "NewPass-1").reset();
        toasts.assertToast("Network error", NET);
    }

    @Test
    public void MOB_247_lessonDetailOfflineShowsMessage() {
        DeviceState.networkOff();
        launch(lessonIntent(LessonDetailActivity.class, 1, "python"));
        toasts.assertToast(CANT_REACH, NET);
    }

    @Test
    public void MOB_248_quizOfflineShowsMessage() {
        DeviceState.networkOff();
        launch(lessonIntent(QuizActivity.class, 1, "python"));
        toasts.assertToast("Quiz load failed", NET);
    }

    @Test
    public void MOB_249_codingOfflineShowsMessage() {
        DeviceState.networkOff();
        launch(lessonIntent(CodingActivity.class, 1, "python"));
        Waits.waitForView(withId(R.id.tvInstruction), withText(startsWith("Error loading data")), NET);
    }

    @Test
    public void MOB_250_loginRecoversAfterReconnect() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(LoginActivity.class);
        LoginPage login = new LoginPage().assertShown();
        DeviceState.networkOff();
        login.login(u.email, u.password);
        toasts.assertToast(CANT_REACH, NET);
        DeviceState.networkOn();
        Waits.waitForView(withId(R.id.btn_login), isEnabled(), NET);
        login.submit();
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_251_offlineLocalScreensStillWork() {
        DeviceState.networkOff();
        launch(LibraryActivity.class);
        LibraryPage lib = new LibraryPage().assertShown();
        assertEquals(10, lib.count());
        lib.open(0);
        Activities.waitFor(PythonLessonsActivity.class, UI);
        LessonListPage list = new LessonListPage().assertShown();
        assertEquals(SeedData.count("python"), list.count());
        launch(BookmarksActivity.class);
        assertEquals(4, new BookmarksPage().assertShown().count());
    }
}
