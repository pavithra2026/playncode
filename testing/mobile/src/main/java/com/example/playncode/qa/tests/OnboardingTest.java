package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.OnboardingActivity;
import com.example.playncode.OnboardingDetailActivity;
import com.example.playncode.OnboardingPage3Activity;
import com.example.playncode.R;
import com.example.playncode.SplashActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.OnboardingPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** The three onboarding pages, their buttons and the onboarding-completed flag. */
@RunWith(AndroidJUnit4.class)
public class OnboardingTest extends BaseTest {
    private final OnboardingPage page = new OnboardingPage();

    private boolean onboardingDone() {
        return AppState.prefs(AppState.ONBOARDING_PREFS).getBoolean("onboarding_done", false);
    }

    @Test
    public void MOB_013_onboardingPage1Content() {
        launch(OnboardingActivity.class);
        page.assertPage1();
        Waits.waitForView(withId(R.id.btn_get_started), withText("Get Started"), UI);
        Waits.waitForView(withId(R.id.btn_skip), isDisplayed(), UI);
        Waits.waitForView(withId(R.id.tv_sign_in), withText("Sign in"), UI);
    }

    @Test
    public void MOB_014_getStartedOpensPage2() {
        launch(OnboardingActivity.class);
        page.getStarted();
        Activities.waitFor(OnboardingDetailActivity.class, UI);
        page.assertPage2();
    }

    @Test
    public void MOB_015_page2ShowsRoundContents() {
        launch(OnboardingDetailActivity.class);
        page.assertPage2();
        for (String s : new String[]{"1 Warm-Up Question", "1 Code fix Exercise", "1 Fun Fact Unlock"}) {
            Waits.waitForView(withText(s), isDisplayed(), UI);
        }
    }

    @Test
    public void MOB_016_page2BackReturnsToPage1() {
        launch(OnboardingActivity.class);
        page.getStarted();
        Activities.waitFor(OnboardingDetailActivity.class, UI);
        page.back();
        Activities.waitFor(OnboardingActivity.class, UI);
        page.assertPage1();
    }

    @Test
    public void MOB_017_page2NextOpensPage3() {
        launch(OnboardingDetailActivity.class);
        page.next();
        Activities.waitFor(OnboardingPage3Activity.class, UI);
        page.assertPage3();
    }

    @Test
    public void MOB_018_page3Content() {
        launch(OnboardingPage3Activity.class);
        page.assertPage3();
        Waits.waitForView(withText("Stay motivated by visualizing your daily activity and achievements"), isDisplayed(), UI);
    }

    @Test
    public void MOB_019_page3BackReturnsToPage2() {
        launch(OnboardingActivity.class);
        page.getStarted();
        Activities.waitFor(OnboardingDetailActivity.class, UI);
        page.next();
        Activities.waitFor(OnboardingPage3Activity.class, UI);
        page.back();
        // The code comment says "go back to page2"; page 2 called finish() when Next was tapped.
        Waits.until("an onboarding page is resumed", UI, () -> Activities.resumed() != null
                && !(Activities.resumed() instanceof OnboardingPage3Activity));
        assertEquals("Back on page 3 should return to page 2", OnboardingDetailActivity.class.getSimpleName(), Activities.describeResumed());
    }

    @Test
    public void MOB_020_page3NextCompletesOnboarding() {
        launch(OnboardingPage3Activity.class);
        page.next();
        Activities.waitFor(LoginActivity.class, UI);
        assertTrue("onboarding_done must be stored", onboardingDone());
    }

    @Test
    public void MOB_021_page3SkipCompletesOnboarding() {
        launch(OnboardingPage3Activity.class);
        page.skip();
        Activities.waitFor(LoginActivity.class, UI);
        assertTrue("onboarding_done must be stored", onboardingDone());
    }

    @Test
    public void MOB_022_page3FinishClearsBackStack() {
        launch(OnboardingActivity.class);
        page.getStarted();
        Activities.waitFor(OnboardingDetailActivity.class, UI);
        page.next();
        Activities.waitFor(OnboardingPage3Activity.class, UI);
        page.next();
        Activities.waitFor(LoginActivity.class, UI);
        Waits.until("only Login remains", UI, () -> Activities.liveCount() == 1);
    }

    @Test
    public void MOB_023_page1SkipOpensHome() {
        launch(OnboardingActivity.class);
        page.skip();
        Activities.waitFor(HomeActivity.class, UI);
        assertTrue("Skip on page 1 must not mark onboarding as done", !onboardingDone());
    }

    @Test
    public void MOB_024_page2SkipOpensHomeAndClearsStack() {
        launch(OnboardingActivity.class);
        page.getStarted();
        Activities.waitFor(OnboardingDetailActivity.class, UI);
        page.skip();
        Activities.waitFor(HomeActivity.class, UI);
        Waits.until("only Home remains", UI, () -> Activities.liveCount() == 1);
    }

    @Test
    public void MOB_025_page1SignInOpensLogin() {
        launch(OnboardingActivity.class);
        page.signIn();
        Activities.waitFor(LoginActivity.class, UI);
    }

    @Test
    public void MOB_026_page2SignInOpensLogin() {
        launch(OnboardingDetailActivity.class);
        page.signIn();
        Activities.waitFor(LoginActivity.class, UI);
    }

    @Test
    public void MOB_027_page3SignInOpensLogin() {
        launch(OnboardingPage3Activity.class);
        page.signIn();
        Activities.waitFor(LoginActivity.class, UI);
    }

    @Test
    public void MOB_028_completedOnboardingNotShownAgain() {
        AppState.prefs(AppState.ONBOARDING_PREFS).edit().putBoolean("onboarding_done", true).commit();
        launch(SplashActivity.class);
        Waits.until("splash has finished", 6000, () -> Activities.resumed() != null
                && !(Activities.resumed() instanceof SplashActivity));
        assertNotEquals("Onboarding was already completed, so the next launch should skip it",
                OnboardingActivity.class.getSimpleName(), Activities.describeResumed());
    }
}
