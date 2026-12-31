package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assume.assumeNotNull;
import static org.junit.Assume.assumeTrue;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.ForgotPasswordActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.R;
import com.example.playncode.ResetPasswordActivity;
import com.example.playncode.VerifyCodeActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.ForgotPasswordPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.ResetPasswordPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Forgot password: email -> 6-digit code -> new password.
 * The tests that need the emailed code are skipped unless testing/tools/fake_smtp.py is running.
 */
@RunWith(AndroidJUnit4.class)
public class ResetPasswordTest extends BaseTest {
    private final ForgotPasswordPage forgot = new ForgotPasswordPage();
    private final ResetPasswordPage reset = new ResetPasswordPage();

    private ActivityScenario<ResetPasswordActivity> open() {
        ActivityScenario<ResetPasswordActivity> s = launch(ResetPasswordActivity.class);
        reset.assertShown();
        return s;
    }

    private void showsError(String text) {
        Waits.waitForView(withText(text), isDisplayed(), UI);
    }

    /** Login screen -> email -> code -> "Change password" screen, like a real user. */
    private void openWithEmailedCode(ApiHelper.TestUser u) {
        // Checked before any code is requested, so a real mail account is never used by accident.
        assumeTrue("fake mail server not running", ApiHelper.fakeInboxRunning());
        launch(LoginActivity.class);
        new LoginPage().assertShown().forgotPassword();
        forgot.assertShown().sendCode(u.email);
        Activities.waitFor(VerifyCodeActivity.class, NET);
        String code = ApiHelper.emailedCode(u.email);
        assumeNotNull(code);
        forgot.enterCode(code);
        Activities.waitFor(ResetPasswordActivity.class, NET);
        reset.assertShown();
    }

    @Test
    public void MOB_073_resetScreenElements() {
        open();
        for (int id : new int[]{R.id.etPassword, R.id.etConfirmPassword, R.id.btnReset, R.id.tv_sign_in, R.id.btnBack}) {
            Waits.waitForView(withId(id), isDisplayed(), UI);
        }
        Waits.waitForView(withId(R.id.btnReset), withText("Change password"), UI);
    }

    @Test
    public void MOB_074_resetEmptyFieldsRequired() {
        ActivityScenario<ResetPasswordActivity> s = open();
        reset.reset();
        showsError("Password must be at least 6 characters");
        assertEquals(Lifecycle.State.RESUMED, s.getState());
    }

    @Test
    public void MOB_075_resetPasswordMismatch() {
        open();
        reset.fill("NewPass-1", "NewPass-2").reset();
        showsError("Passwords do not match");
    }

    /** The app must not say whether an email has an account; a guessed code is refused. */
    @Test
    public void MOB_076_resetUnknownEmailRejected() {
        String email = ApiHelper.newUserData().email;
        launch(ForgotPasswordActivity.class);
        forgot.assertShown().sendCode(email);
        Activities.waitFor(VerifyCodeActivity.class, NET);
        forgot.enterCode("123456");
        toasts.assertToast("Wrong or expired code. Check it, or request a new one.", NET);
    }

    @Test
    public void MOB_077_resetShortPasswordRejected() {
        open();
        reset.fill("abc", "abc").reset();
        showsError("Password must be at least 6 characters");
    }

    @Test
    public void MOB_078_resetSuccessOpensLogin() {
        openWithEmailedCode(ApiHelper.createUser());
        reset.fill("Changed-123", "Changed-123").reset();
        toasts.assertToast("Password changed. Please log in.", NET);
        Activities.waitFor(LoginActivity.class, NET);
    }

    @Test
    public void MOB_079_resetNewPasswordWorksForLogin() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        openWithEmailedCode(u);
        reset.fill("Changed-456", "Changed-456").reset();
        Activities.waitFor(LoginActivity.class, NET);
        new LoginPage().assertShown().login(u.email, "Changed-456");
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_080_resetOldPasswordStopsWorking() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        openWithEmailedCode(u);
        reset.fill("Changed-789", "Changed-789").reset();
        Activities.waitFor(LoginActivity.class, NET);
        assertEquals("error", ApiHelper.login(u.email, u.password).optString("status"));
    }

    @Test
    public void MOB_081_resetSignInLinkOpensLogin() {
        ActivityScenario<ResetPasswordActivity> s = open();
        reset.signIn();
        Activities.waitFor(LoginActivity.class, UI);
        Waits.until("Reset screen closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_082_resetBackArrowCloses() {
        ActivityScenario<ResetPasswordActivity> s = open();
        reset.back();
        Waits.until("Reset screen closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }
}
