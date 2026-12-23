package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;

import android.app.Activity;
import android.view.Menu;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import com.example.playncode.BookmarksActivity;
import com.example.playncode.CodingActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.LogoutActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SplashActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.CodingPage;
import com.example.playncode.qa.pages.QuizPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Consistent labels, branding and no design-time placeholder text left on screen. */
@RunWith(AndroidJUnit4.class)
public class UiConsistencyTest extends BaseTest {

    private List<String> navLabels(Class<? extends Activity> screen) {
        launch(screen);
        Activities.waitFor(screen, UI);
        final List<String> labels = new ArrayList<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            BottomNavigationView b = Activities.resumedOnMain().findViewById(R.id.bottom_navigation);
            Menu m = b.getMenu();
            for (int i = 0; i < m.size(); i++) labels.add(m.getItem(i).getTitle().toString());
        });
        Activities.finishAll();
        return labels;
    }

    @Test
    public void MOB_267_bottomNavLabelsConsistent() {
        List<String> expected = Arrays.asList("Explore", "Learn", "Daily Facts", "Account");
        for (Class<? extends Activity> c : Arrays.<Class<? extends Activity>>asList(HomeActivity.class, LibraryActivity.class,
                ProfileActivity.class, SettingsActivity.class, BookmarksActivity.class)) {
            assertEquals(c.getSimpleName() + " bottom navigation", expected, navLabels(c));
        }
    }

    @Test
    public void MOB_268_versionTextConsistent() {
        final String[] splash = {null};
        androidx.test.runner.lifecycle.ActivityLifecycleCallback watch = Activities.onResumed(SplashActivity.class, a ->
                splash[0] = ((android.widget.TextView) a.findViewById(R.id.version)).getText().toString());
        launch(SplashActivity.class);
        Activities.stopWatching(watch);
        assertEquals("Version 1.0.0", splash[0]);
        Activities.finishAll();
        launch(SettingsActivity.class);
        Waits.waitForView(withId(R.id.version_text), withText("Version 1.0.0"), UI);
        Activities.finishAll();
        launch(LogoutActivity.class);
        Waits.waitForView(withId(R.id.version_text), withText("Version 1.0.0"), UI);
    }


    @Test
    public void MOB_269_quizPlaceholderReplaced() {
        launch(lessonIntent(QuizActivity.class, 1, "kotlin"));
        new QuizPage().waitForQuestion(SeedData.quiz("kotlin", 1, 0).optString("question"));
        assertNotEquals("Question 1 of 5", ViewUtils.textOf(withId(R.id.tvActivityCount)));
        assertNotEquals("Option A", ViewUtils.textOf(withId(R.id.btn1)));
    }

    @Test
    public void MOB_270_codingPlaceholderReplaced() {
        launch(lessonIntent(CodingActivity.class, 1, "php"));
        CodingPage c = new CodingPage().waitForInstruction(SeedData.coding("php", 1).optString("question"));
        assertNotEquals("Expected Output: Loading...", c.expected());
    }
}
