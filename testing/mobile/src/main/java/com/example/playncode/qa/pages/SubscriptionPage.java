package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.scrollTo;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import com.example.playncode.R;

public class SubscriptionPage extends Page {
    public SubscriptionPage assertShown() {
        com.example.playncode.qa.util.Waits.waitForView(withText("Select Your Plan"),
                androidx.test.espresso.matcher.ViewMatchers.isDisplayed(), UI);
        return this;
    }
    public void selectPlan(String buttonText) {
        try { onView(withText(buttonText)).perform(scrollTo(), click()); }
        catch (Throwable t) { onView(withText(buttonText)).perform(click()); }
    }
    public void back() { tap(R.id.btnBack); }
    public void next() { tap(R.id.btnNext); }
}
