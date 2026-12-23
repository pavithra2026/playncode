package com.example.playncode.qa.pages;

import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.hamcrest.Matchers.containsString;

import com.example.playncode.R;
import com.example.playncode.qa.util.Waits;

/** The three onboarding screens share ids (btn_skip, btn_next, btn_back, tv_sign_in, onboard_title). */
public class OnboardingPage extends Page {
    public OnboardingPage assertPage1() { Waits.waitForView(withId(R.id.onboard_title), withText(containsString("Learn in minutes")), UI); return this; }
    public OnboardingPage assertPage2() { Waits.waitForView(withId(R.id.onboard_title), withText("Play a round"), UI); return this; }
    public OnboardingPage assertPage3() { Waits.waitForView(withId(R.id.onboard_title), withText(containsString("Track Progress")), UI); return this; }
    public void getStarted() { tap(R.id.btn_get_started); }
    public void next() { tap(R.id.btn_next); }
    public void back() { tap(R.id.btn_back); }
    public void skip() { tap(R.id.btn_skip); }
    public void signIn() { tap(R.id.tv_sign_in); }
}
