package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withInputType;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.text.InputType;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.R;
import com.example.playncode.SignupActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.SignupPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Sign-up form: client-side checks, server-side checks and end-to-end account creation. */
@RunWith(AndroidJUnit4.class)
public class RegistrationTest extends BaseTest {
    private final SignupPage signup = new SignupPage();

    private ActivityScenario<SignupActivity> open() {
        ActivityScenario<SignupActivity> s = launch(SignupActivity.class);
        signup.assertShown();
        return s;
    }

    private void expectToastAndStay(ActivityScenario<SignupActivity> s, String toast) {
        toasts.assertToast(toast, NET);
        assertEquals(Lifecycle.State.RESUMED, s.getState());
    }

    private void waitClosed(ActivityScenario<SignupActivity> s) {
        Waits.until("Signup screen closes", NET, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_029_signupScreenShowsAllFields() {
        open();
        for (int id : new int[]{R.id.et_name, R.id.et_email, R.id.et_password, R.id.et_confirm_password, R.id.btn_create, R.id.tv_login_link}) {
            Waits.waitForView(withId(id), isDisplayed(), UI);
        }
        Waits.waitForView(withId(R.id.tv_title), withText("Create an Account"), UI);
    }

    @Test
    public void MOB_030_signupAllEmptyShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        signup.create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_031_signupEmptyNameShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill("", u.email, u.password, u.password).create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_032_signupEmptyEmailShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, "", u.password, u.password).create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_033_signupEmptyPasswordShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, "", u.password).create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_034_signupEmptyConfirmShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, u.password, "").create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_035_signupWhitespaceNameShowsRequired() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill("    ", u.email, u.password, u.password).create();
        expectToastAndStay(s, "All fields are required");
    }

    @Test
    public void MOB_036_signupPasswordMismatch() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, u.password, u.password + "x").create();
        expectToastAndStay(s, "Passwords do not match");
    }

    @Test
    public void MOB_037_signupValidCreatesAccount() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, u.password, u.password).create();
        toasts.assertToast("Registration successful", NET);
        waitClosed(s);
        assertEquals("success", ApiHelper.login(u.email, u.password).optString("status"));
    }

    @Test
    public void MOB_038_signupDuplicateEmailRejected() {
        ApiHelper.TestUser existing = ApiHelper.createUser();
        ActivityScenario<SignupActivity> s = open();
        signup.fill("Another Name", existing.email, "Another-123", "Another-123").create();
        expectToastAndStay(s, "An account with this email already exists");
    }

    @Test
    public void MOB_039_signupDuplicateEmailDifferentCaseRejected() {
        ApiHelper.TestUser existing = ApiHelper.createUser();
        ActivityScenario<SignupActivity> s = open();
        signup.fill("Another Name", existing.email.toUpperCase(java.util.Locale.ROOT), "Another-123", "Another-123").create();
        expectToastAndStay(s, "An account with this email already exists");
    }

    @Test
    public void MOB_040_signupInvalidEmailRejected() {
        ActivityScenario<SignupActivity> s = open();
        signup.fill("QA Learner", "not-an-email", "Valid-123", "Valid-123").create();
        expectToastAndStay(s, "Please enter a valid email address");
    }

    @Test
    public void MOB_041_signupShortPasswordRejected() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, "abc12", "abc12").create();
        expectToastAndStay(s, "Password must be at least 6 characters");
    }

    @Test
    public void MOB_042_signupNameTooLongRejected() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        StringBuilder name = new StringBuilder();
        for (int i = 0; i < 101; i++) name.append('a');
        signup.fill(name.toString(), u.email, u.password, u.password).create();
        expectToastAndStay(s, "Name is too long");
    }

    @Test
    public void MOB_043_signupTrimsEmailWhitespace() {
        ActivityScenario<SignupActivity> s = open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, "  " + u.email + "  ", u.password, u.password).create();
        toasts.assertToast("Registration successful", NET);
        waitClosed(s);
        assertEquals("success", ApiHelper.login(u.email, u.password).optString("status"));
    }

    @Test
    public void MOB_044_signupUnicodeNameShownOnHome() {
        open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        String name = "Pávithra Ñandú 李";
        signup.fill(name, u.email, u.password, u.password).create();
        toasts.assertToast("Registration successful", NET);
        launch(LoginActivity.class);
        new LoginPage().assertShown().login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        new HomePage().assertGreeting(name);
    }

    @Test
    public void MOB_045_newAccountCanLogInThroughUi() {
        open();
        ApiHelper.TestUser u = ApiHelper.newUserData();
        signup.fill(u.name, u.email, u.password, u.password).create();
        toasts.assertToast("Registration successful", NET);
        launch(LoginActivity.class);
        new LoginPage().assertShown().login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        new HomePage().assertGreeting(u.name);
    }

    @Test
    public void MOB_046_signupLoginLinkOpensLogin() {
        ActivityScenario<SignupActivity> s = open();
        signup.loginLink();
        Activities.waitFor(LoginActivity.class, UI);
        waitClosed(s);
    }

    @Test
    public void MOB_047_signupPasswordFieldsMasked() {
        open();
        int pw = InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD;
        Waits.waitForView(withId(R.id.et_password), withInputType(pw), UI);
        Waits.waitForView(withId(R.id.et_confirm_password), withInputType(pw), UI);
    }

    @Test
    public void MOB_048_signupEmailFieldUsesEmailKeyboard() {
        open();
        Waits.waitForView(withId(R.id.et_email),
                withInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS), UI);
        assertTrue(true);
    }
}
