package com.example.playncode.qa.tests;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.isEnabled;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withInputType;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.hamcrest.Matchers.allOf;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.text.InputType;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.R;
import com.example.playncode.ForgotPasswordActivity;
import com.example.playncode.SignupActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.Locale;

/** Login form validation, authentication against the real API and navigation from the login screen. */
@RunWith(AndroidJUnit4.class)
public class LoginTest extends BaseTest {
    private final LoginPage login = new LoginPage();

    private ActivityScenario<LoginActivity> open() {
        ActivityScenario<LoginActivity> s = launch(LoginActivity.class);
        login.assertShown();
        return s;
    }

    private void assertStillOnLoginAndIdle(ActivityScenario<LoginActivity> s) {
        Waits.waitForView(withId(R.id.btn_login), allOf(isEnabled(), withText("Login")), NET);
        assertEquals(Lifecycle.State.RESUMED, s.getState());
    }

    @Test
    public void MOB_050_loginScreenElements() {
        open();
        Waits.waitForView(withId(R.id.tv_welcome), withText("Welcome back! Log in to continue learning."), UI);
        for (int id : new int[]{R.id.et_email, R.id.et_password, R.id.tv_forgot, R.id.tv_signup_link, R.id.back_arrow}) {
            Waits.waitForView(withId(id), isDisplayed(), UI);
        }
    }

    @Test
    public void MOB_051_loginEmptyEmailError() {
        open();
        login.password("whatever1").submit();
        login.assertEmailError("Please enter your email").assertPasswordError(null);
    }

    @Test
    public void MOB_052_loginInvalidEmailError() {
        open();
        login.email("learner.playncode.test").password("whatever1").submit();
        login.assertEmailError("Please enter a valid email address");
    }

    @Test
    public void MOB_053_loginEmptyPasswordError() {
        open();
        login.email("someone@playncode.test").submit();
        login.assertPasswordError("Please enter your password").assertEmailError(null);
    }

    @Test
    public void MOB_054_loginBothEmptyShowsBothErrors() {
        open();
        login.submit();
        login.assertEmailError("Please enter your email").assertPasswordError("Please enter your password");
    }

    @Test
    public void MOB_055_loginErrorClearsOnFocus() {
        open();
        login.submit();
        login.assertEmailError("Please enter your email");
        onView(withId(R.id.et_email)).perform(click());
        login.assertEmailError(null);
    }

    @Test
    public void MOB_056_loginValidOpensHomeWithName() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.login(u.email, u.password);
        toasts.assertToast("Login successful", NET);
        Activities.waitFor(HomeActivity.class, NET);
        new HomePage().assertGreeting(u.name);
    }

    @Test
    public void MOB_057_loginWrongPasswordRejected() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        ActivityScenario<LoginActivity> s = open();
        login.login(u.email, u.password + "-wrong");
        toasts.assertToast("Invalid email or password", NET);
        assertStillOnLoginAndIdle(s);
        assertTrue("No session after failed login", !AppState.isLoggedIn());
    }

    @Test
    public void MOB_058_loginUnknownEmailRejected() {
        ActivityScenario<LoginActivity> s = open();
        login.login(ApiHelper.newUserData().email, "Whatever-123");
        toasts.assertToast("Invalid email or password", NET);
        assertStillOnLoginAndIdle(s);
    }

    @Test
    public void MOB_059_loginEmailCaseInsensitive() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.login(u.email.toUpperCase(Locale.ROOT), u.password);
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_060_loginTrimsEmailWhitespace() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.login("   " + u.email + "  ", u.password);
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_061_loginKeyboardDoneSubmits() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.email(u.email).password(u.password);
        login.submitWithKeyboard();
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_062_loginStoresSession() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        int id = ApiHelper.login(u.email, u.password).optJSONObject("user").optInt("id");
        open();
        login.login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        assertTrue(AppState.isLoggedIn());
        assertEquals(u.name, AppState.userName());
        assertEquals(u.email, AppState.userEmail());
        assertEquals(id, AppState.userId());
    }

    @Test
    public void MOB_063_loginClearsBackStack() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        Waits.until("Login is removed from the back stack", UI, () -> Activities.liveCount() == 1);
    }

    @Test
    public void MOB_064_loginForgotPasswordOpensReset() {
        open();
        login.forgotPassword();
        Activities.waitFor(ForgotPasswordActivity.class, UI);
    }

    @Test
    public void MOB_065_loginSignUpLinkOpensSignup() {
        open();
        login.signUp();
        Activities.waitFor(SignupActivity.class, UI);
    }

    @Test
    public void MOB_066_loginBackArrowClosesScreen() {
        ActivityScenario<LoginActivity> s = open();
        login.back();
        Waits.until("Login closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_067_loginPasswordMasked() {
        open();
        Waits.waitForView(withId(R.id.et_password),
                withInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD), UI);
    }

    @Test
    public void MOB_068_loginSqlInjectionEmailRejected() {
        open();
        login.email("' OR '1'='1").password("' OR '1'='1").submit();
        login.assertEmailError("Please enter a valid email address");
    }

    @Test
    public void MOB_069_loginSqlInjectionPasswordRejected() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        ActivityScenario<LoginActivity> s = open();
        login.login(u.email, "' OR '1'='1' -- ");
        toasts.assertToast("Invalid email or password", NET);
        assertStillOnLoginAndIdle(s);
    }

    @Test
    public void MOB_070_loginWhitespacePasswordTreatedAsEmpty() {
        open();
        login.email("someone@playncode.test").password("     ").submit();
        login.assertPasswordError("Please enter your password");
    }

    @Test
    public void MOB_071_loginReplacesPreviousSession() {
        AppState.loginAs(999999, "Old User", "old@playncode.test");
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        login.login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        assertEquals(u.email, AppState.userEmail());
        assertEquals(u.name, AppState.userName());
    }
}
