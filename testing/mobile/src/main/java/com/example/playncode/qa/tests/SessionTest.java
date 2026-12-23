package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isChecked;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.LogoutActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SplashActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LogoutPage;
import com.example.playncode.qa.pages.ProfilePage;
import com.example.playncode.qa.pages.SettingsPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** What the app keeps in PrefManager (playncode_pref) and how sign-out paths clear it. */
@RunWith(AndroidJUnit4.class)
public class SessionTest extends BaseTest {

    @Test
    public void MOB_083_homeGreetsStoredUser() {
        AppState.loginAs(42, "Session Tester", "session@playncode.test");
        launch(HomeActivity.class);
        new HomePage().assertGreeting("Session Tester");
    }

    @Test
    public void MOB_084_guestHomeGreetsDefaultUser() {
        launch(HomeActivity.class);
        new HomePage().assertGreeting("User");
    }

    @Test
    public void MOB_085_relaunchWithSessionSkipsLogin() {
        loggedInUser();
        AppState.prefs(AppState.ONBOARDING_PREFS).edit().putBoolean("onboarding_done", true).commit();
        launch(SplashActivity.class);
        Waits.until("splash has finished", 6000, () -> Activities.resumed() != null
                && !(Activities.resumed() instanceof SplashActivity));
        assertEquals("A logged-in user should land on Home after relaunch",
                HomeActivity.class.getSimpleName(), Activities.describeResumed());
    }

    @Test
    public void MOB_086_profileSignOutClearsSession() {
        AppState.loginAs(7, "Sign Out", "signout@playncode.test");
        launch(ProfileActivity.class);
        new ProfilePage().assertShown().signOut();
        Activities.waitFor(LoginActivity.class, UI);
        assertFalse(AppState.isLoggedIn());
        assertNull(AppState.userName());
        assertNull(AppState.userEmail());
    }

    @Test
    public void MOB_087_profileSignOutClearsBackStack() {
        AppState.loginAs(7, "Sign Out", "signout@playncode.test");
        launch(HomeActivity.class);
        new HomePage().assertShown().openProfileIcon();
        Activities.waitFor(ProfileActivity.class, UI);
        new ProfilePage().signOut();
        Activities.waitFor(LoginActivity.class, UI);
        Waits.until("only Login remains after sign out", UI, () -> Activities.liveCount() == 1);
    }

    @Test
    public void MOB_088_homeAfterSignOutShowsDefaultName() {
        AppState.loginAs(7, "Sign Out", "signout@playncode.test");
        launch(ProfileActivity.class);
        new ProfilePage().assertShown().signOut();
        Activities.waitFor(LoginActivity.class, UI);
        launch(HomeActivity.class);
        new HomePage().assertGreeting("User");
    }

    @Test
    public void MOB_089_settingsSignOutOpensConfirmation() {
        launch(SettingsActivity.class);
        new SettingsPage().assertShown().signOut();
        Activities.waitFor(LogoutActivity.class, UI);
        new LogoutPage().assertShown();
    }

    @Test
    public void MOB_090_logoutCancelReturnsToSettings() {
        launch(SettingsActivity.class);
        new SettingsPage().assertShown().signOut();
        Activities.waitFor(LogoutActivity.class, UI);
        new LogoutPage().cancel();
        Activities.waitFor(SettingsActivity.class, UI);
    }

    @Test
    public void MOB_091_logoutConfirmOpensLogin() {
        launch(LogoutActivity.class);
        new LogoutPage().assertShown().logout();
        toasts.assertToast("Logged out", UI);
        Activities.waitFor(LoginActivity.class, UI);
        Waits.until("only Login remains", UI, () -> Activities.liveCount() == 1);
    }

    @Test
    public void MOB_092_logoutConfirmClearsSession() {
        AppState.loginAs(9, "Logout Tester", "logout@playncode.test");
        launch(LogoutActivity.class);
        new LogoutPage().assertShown().logout();
        Activities.waitFor(LoginActivity.class, UI);
        assertFalse("Logging out from the confirmation screen must end the session", AppState.isLoggedIn());
    }

    @Test
    public void MOB_093_logoutBackArrowCloses() {
        ActivityScenario<LogoutActivity> s = launch(LogoutActivity.class);
        new LogoutPage().assertShown().back();
        assertTrue("Back arrow should close the logout screen",
                Waits.becomes(UI, () -> s.getState() == Lifecycle.State.DESTROYED));
    }

    @Test
    public void MOB_094_logoutDeleteLocalChoiceRemembered() {
        launch(LogoutActivity.class);
        new LogoutPage().assertShown().deleteLocalCheckbox();
        assertTrue(AppState.prefs(AppState.SETTINGS_PREFS).getBoolean("keep_local_on_logout", false));
        Activities.finishAll();
        launch(LogoutActivity.class);
        Waits.waitForView(withId(R.id.cb_delete_local), isChecked(), UI);
    }
}
