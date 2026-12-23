package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.clearText;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.closeSoftKeyboard;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.action.ViewActions.scrollTo;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import android.view.View;

import androidx.test.espresso.ViewInteraction;

import com.example.playncode.qa.util.TestConfig;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

import org.hamcrest.Matcher;

/** Shared robot actions for all page objects. */
public abstract class Page {
    protected static final long UI = TestConfig.UI_TIMEOUT_MS;
    protected static final long NET = TestConfig.NETWORK_TIMEOUT_MS;

    protected ViewInteraction id(int id) { return onView(withId(id)); }

    protected void tap(int id) {
        Waits.waitForView(withId(id), isDisplayedOrScrollable(), UI);
        try {
            onView(withId(id)).perform(scrollTo(), click());
        } catch (Throwable notInScrollView) {
            onView(withId(id)).perform(click());
        }
    }

    protected void type(int id, String text) {
        onView(withId(id)).perform(clearText());
        try {
            onView(withId(id)).perform(scrollTo());
        } catch (Throwable ignored) { }
        onView(withId(id)).perform(replaceText(text), closeSoftKeyboard());
    }

    protected void shows(int id) {
        Waits.waitForView(withId(id), isDisplayed(), UI);
    }

    protected void showsText(int id, String text) {
        Waits.waitForView(withId(id), withText(text), UI);
    }

    public String text(int id) { return ViewUtils.textOf(withId(id)); }

    private static Matcher<View> isDisplayedOrScrollable() {
        return androidx.test.espresso.matcher.ViewMatchers.withEffectiveVisibility(
                androidx.test.espresso.matcher.ViewMatchers.Visibility.VISIBLE);
    }

    protected static void check(Matcher<View> view, Matcher<View> state) {
        onView(view).check(matches(state));
    }
}
