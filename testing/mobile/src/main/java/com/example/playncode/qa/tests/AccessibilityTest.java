package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withContentDescription;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.hamcrest.Matchers.allOf;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.CodingActivity;
import com.example.playncode.FactsChatActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.R;
import com.example.playncode.ResetPasswordActivity;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SignupActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.CodingPage;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.pages.QuizPage;
import com.example.playncode.qa.util.A11y;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Automated accessibility audit of each main screen with Google's Accessibility Test Framework
 * (touch target size, text contrast, missing labels, duplicate descriptions, ...).
 * Only ERROR-level results fail a test; warnings/info are ignored.
 */
@RunWith(AndroidJUnit4.class)
public class AccessibilityTest extends BaseTest {

    @Test
    public void MOB_273_a11yLoginScreen() {
        launch(LoginActivity.class);
        Waits.waitForView(withId(R.id.btn_login), isDisplayed(), UI);
        A11y.assertNoErrors("Login");
    }

    @Test
    public void MOB_274_a11ySignupScreen() {
        launch(SignupActivity.class);
        Waits.waitForView(withId(R.id.btn_create), isDisplayed(), UI);
        A11y.assertNoErrors("Sign up");
    }

    @Test
    public void MOB_275_a11yResetPasswordScreen() {
        launch(ResetPasswordActivity.class);
        Waits.waitForView(withId(R.id.btnReset), isDisplayed(), UI);
        A11y.assertNoErrors("Reset password");
    }

    @Test
    public void MOB_276_a11yHomeScreen() {
        launch(HomeActivity.class);
        Waits.waitForView(withId(R.id.tv_greeting), isDisplayed(), UI);
        A11y.assertNoErrors("Home");
    }

    @Test
    public void MOB_277_a11yLibraryScreen() {
        launch(LibraryActivity.class);
        Waits.waitForView(withId(R.id.recycler_view), isDisplayed(), UI);
        A11y.assertNoErrors("Library");
    }

    @Test
    public void MOB_278_a11yLessonListScreen() {
        launch(PythonLessonsActivity.class);
        new LessonListPage().assertShown();
        A11y.assertNoErrors("Python lessons");
    }

    @Test
    public void MOB_279_a11yLessonDetailScreen() {
        launch(lessonIntent(LessonDetailActivity.class, 1, "python"));
        new LessonDetailPage().waitForTitle(SeedData.title("python", 1));
        A11y.assertNoErrors("Lesson detail");
    }

    @Test
    public void MOB_280_a11yQuizScreen() {
        launch(lessonIntent(QuizActivity.class, 1, "python"));
        new QuizPage().waitForQuestion(SeedData.quiz("python", 1, 0).optString("question"));
        A11y.assertNoErrors("Quiz");
    }

    @Test
    public void MOB_281_a11yCodingScreen() {
        launch(lessonIntent(CodingActivity.class, 1, "python"));
        new CodingPage().waitForInstruction(SeedData.coding("python", 1).optString("question"));
        A11y.assertNoErrors("Coding practice");
    }

    @Test
    public void MOB_282_a11yChatScreen() {
        launch(FactsChatActivity.class);
        Waits.waitForView(withId(R.id.btnSend), isDisplayed(), UI);
        A11y.assertNoErrors("Daily Facts chat");
    }

    @Test
    public void MOB_283_a11yProfileScreen() {
        launch(ProfileActivity.class);
        Waits.waitForView(withId(R.id.profile_name), isDisplayed(), UI);
        A11y.assertNoErrors("Profile");
    }

    @Test
    public void MOB_284_a11ySettingsScreen() {
        launch(SettingsActivity.class);
        Waits.waitForView(withId(R.id.switch_sound), isDisplayed(), UI);
        A11y.assertNoErrors("Settings");
    }

}
