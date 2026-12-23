package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isChecked;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.isNotChecked;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.BookmarksActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SubscriptionActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.BookmarksPage;
import com.example.playncode.qa.pages.SettingsPage;
import com.example.playncode.qa.pages.SubscriptionPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Bookmarks (sample data with search + filter chips), Settings and Subscription screens. */
@RunWith(AndroidJUnit4.class)
public class BookmarksSettingsTest extends BaseTest {
    private final BookmarksPage bookmarks = new BookmarksPage();
    private final SettingsPage settings = new SettingsPage();

    private void openBookmarks() { launch(BookmarksActivity.class); bookmarks.assertShown(); }
    private void openSettings() { launch(SettingsActivity.class); settings.assertShown(); }

    @Test
    public void MOB_219_bookmarksShowFourItems() {
        openBookmarks();
        assertEquals(4, bookmarks.count());
    }

    @Test
    public void MOB_220_bookmarksSearchFilters() {
        openBookmarks();
        bookmarks.search("range");
        Waits.until("one result", UI, () -> bookmarks.count() == 1);
    }

    @Test
    public void MOB_221_bookmarksSearchIsCaseInsensitive() {
        openBookmarks();
        bookmarks.search("VARIABLE");
        Waits.until("one result", UI, () -> bookmarks.count() == 1);
    }


    @Test
    public void MOB_222_bookmarksFactsChipFilters() {
        openBookmarks();
        bookmarks.chip(R.id.chip_facts);
        Waits.until("two facts", UI, () -> bookmarks.count() == 2);
    }

    @Test
    public void MOB_223_bookmarksCodeChipFilters() {
        openBookmarks();
        bookmarks.chip(R.id.chip_code);
        Waits.until("two code snippets", UI, () -> bookmarks.count() == 2);
    }

    @Test
    public void MOB_224_bookmarksChipAndSearchCombine() {
        openBookmarks();
        bookmarks.chip(R.id.chip_code);
        bookmarks.search("print");
        Waits.until("one code snippet with 'print'", UI, () -> bookmarks.count() == 1);
    }

    @Test
    public void MOB_225_bookmarksTapShowsToast() {
        openBookmarks();
        bookmarks.open(0);
        toasts.assertToast("Open: What is a variable?", UI);
    }

    @Test
    public void MOB_226_bookmarksBackCloses() {
        ActivityScenario<BookmarksActivity> s = launch(BookmarksActivity.class);
        bookmarks.assertShown().back();
        Waits.until("bookmarks closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_227_settingsSwitchesDefaultOn() {
        openSettings();
        Waits.waitForView(withId(R.id.switch_sound), isChecked(), UI);
        Waits.waitForView(withId(R.id.switch_haptic), isChecked(), UI);
    }

    @Test
    public void MOB_228_settingsSoundChoicePersists() {
        openSettings();
        settings.toggleSound();
        assertFalse(AppState.prefs(AppState.SETTINGS_PREFS).getBoolean("sound_effect", true));
        Activities.finishAll();
        openSettings();
        Waits.waitForView(withId(R.id.switch_sound), isNotChecked(), UI);
    }

    @Test
    public void MOB_229_settingsHapticChoicePersists() {
        openSettings();
        settings.toggleHaptic();
        assertFalse(AppState.prefs(AppState.SETTINGS_PREFS).getBoolean("haptic_feedback", true));
        Activities.finishAll();
        openSettings();
        Waits.waitForView(withId(R.id.switch_haptic), isNotChecked(), UI);
    }

    @Test
    public void MOB_230_settingsClearLocalDataClearsSession() {
        AppState.loginAs(11, "Clear Me", "clear@playncode.test");
        openSettings();
        settings.clearData();
        toasts.assertToast("Local data cleared", UI);
        assertFalse("'Clear Local Data' reported success but the stored session is still there",
                AppState.isLoggedIn());
    }



    @Test
    public void MOB_231_settingsShowsVersion() {
        openSettings();
        Waits.waitForView(withId(R.id.version_text), withText("Version 1.0.0"), UI);
    }

    @Test
    public void MOB_232_settingsBackCloses() {
        ActivityScenario<SettingsActivity> s = launch(SettingsActivity.class);
        settings.assertShown().back();
        Waits.until("settings closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_233_subscriptionShowsPlans() {
        launch(SubscriptionActivity.class);
        new SubscriptionPage().assertShown();
        for (String s : new String[]{"STANDARD", "$10.00", "PRO PLUS", "$50.00"}) {
            Waits.waitForView(withText(s), isDisplayed(), UI);
        }
    }

    @Test
    public void MOB_234_subscriptionSelectDoesNotStartPayment() {
        launch(SubscriptionActivity.class);
        SubscriptionPage p = new SubscriptionPage().assertShown();
        p.selectPlan("Select Standard");
        Waits.pause(1000);
        assertTrue("No purchase flow / other app opens", Activities.isResumed(SubscriptionActivity.class));
    }

    @Test
    public void MOB_235_subscriptionBackCloses() {
        ActivityScenario<SubscriptionActivity> s = launch(SubscriptionActivity.class);
        new SubscriptionPage().assertShown().back();
        Waits.until("subscription closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }
}
