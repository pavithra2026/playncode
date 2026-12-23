package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.R;
import com.example.playncode.ResetPasswordActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.ResetPasswordPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Reset-password screen (no OTP: email + new password). */
@RunWith(AndroidJUnit4.class)
public class ResetPasswordTest extends BaseTest {
    private final ResetPasswordPage reset = new ResetPasswordPage();

    private ActivityScenario<ResetPasswordActivity> open() {
        ActivityScenario<ResetPasswordActivity> s = launch(ResetPasswordActivity.class);
        reset.assertShown();
        return s;
    }

    @Test
    public void MOB_073_resetScreenElements() {
        open();
        for (int id : new int[]{R.id.etEmail, R.id.etPassword, R.id.etConfirmPassword, R.id.btnReset, R.id.tv_sign_in, R.id.btnBack}) {
            Waits.waitForView(withId(id), isDisplayed(), UI);
        }
        Waits.waitForView(withId(R.id.btnReset), withText("Reset Password"), UI);
    }

    @Test
    public void MOB_074_resetEmptyFieldsRequired() {
        ActivityScenario<ResetPasswordActivity> s = open();
        reset.reset();
        toasts.assertToast("All fields are required", UI);
        assertEquals(Lifecycle.State.RESUMED, s.getState());
    }

    @Test
    public void MOB_075_resetPasswordMismatch() {
        open();
        reset.fill("someone@playncode.test", "NewPass-1", "NewPass-2").reset();
        toasts.assertToast("Passwords do not match", UI);
    }

    @Test
    public void MOB_076_resetUnknownEmailRejected() {
        open();
        reset.fill(ApiHelper.newUserData().email, "NewPass-1", "NewPass-1").reset();
        toasts.assertToast("No account found with this email", NET);
    }

    @Test
    public void MOB_077_resetShortPasswordRejected() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        reset.fill(u.email, "abc", "abc").reset();
        toasts.assertToast("Password must be at least 6 characters", NET);
    }

    @Test
    public void MOB_078_resetSuccessOpensLogin() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        reset.fill(u.email, "Changed-123", "Changed-123").reset();
        toasts.assertToast("Password updated. Please login.", NET);
        Activities.waitFor(LoginActivity.class, NET);
    }

    @Test
    public void MOB_079_resetNewPasswordWorksForLogin() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        reset.fill(u.email, "Changed-456", "Changed-456").reset();
        Activities.waitFor(LoginActivity.class, NET);
        new LoginPage().assertShown().login(u.email, "Changed-456");
        Activities.waitFor(HomeActivity.class, NET);
    }

    @Test
    public void MOB_080_resetOldPasswordStopsWorking() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        open();
        reset.fill(u.email, "Changed-789", "Changed-789").reset();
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
