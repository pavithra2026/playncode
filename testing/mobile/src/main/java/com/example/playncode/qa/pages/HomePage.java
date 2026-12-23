package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

import com.example.playncode.R;

public class HomePage extends Page {
    public HomePage assertShown() { shows(R.id.tv_greeting); return this; }
    public HomePage assertGreeting(String name) { showsText(R.id.tv_greeting, "Hi, " + name); return this; }
    public void openProfileIcon() { tap(R.id.iv_profile); }
    public void quickRoundCard() { tap(R.id.card_quick_round); }
    public void startButton() { tap(R.id.btn_start); }
    public void category(int cardId) { tap(cardId); }
    /** Bottom navigation item (nav_home / nav_library / nav_facts / nav_profile). */
    public static void bottomNav(int itemId) { onView(withId(itemId)).perform(click()); }
}
