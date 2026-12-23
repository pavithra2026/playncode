package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Activity;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.BookmarksActivity;
import com.example.playncode.CLessonsActivity;
import com.example.playncode.CppLessonsActivity;
import com.example.playncode.FactsChatActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.JavaLessonsActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.ChatPage;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.pages.LibraryPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.Waits;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Bottom navigation, Home shortcuts and back navigation between the main screens. */
@RunWith(AndroidJUnit4.class)
public class NavigationTest extends BaseTest {
    private final HomePage home = new HomePage();

    private void openHome() {
        launch(HomeActivity.class);
        home.assertShown();
    }

    private int selectedNavItem() {
        final int[] id = {0};
        androidx.test.platform.app.InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Activity a = Activities.resumedOnMain();
            BottomNavigationView b = a.findViewById(R.id.bottom_navigation);
            id[0] = b.getSelectedItemId();
        });
        return id[0];
    }

    private void tapNavAndExpect(int item, Class<? extends Activity> target) {
        HomePage.bottomNav(item);
        Activities.waitFor(target, UI);
    }

    @Test
    public void MOB_112_homeNavExploreSelected() {
        openHome();
        assertEquals(R.id.nav_home, selectedNavItem());
    }

    @Test
    public void MOB_113_homeNavLearnOpensLibrary() {
        openHome();
        tapNavAndExpect(R.id.nav_library, LibraryActivity.class);
    }

    @Test
    public void MOB_114_homeNavDailyFactsOpensChat() {
        openHome();
        tapNavAndExpect(R.id.nav_facts, FactsChatActivity.class);
    }

    @Test
    public void MOB_115_homeNavAccountOpensProfile() {
        openHome();
        tapNavAndExpect(R.id.nav_profile, ProfileActivity.class);
    }

    @Test
    public void MOB_116_homeProfileIconOpensProfile() {
        openHome();
        home.openProfileIcon();
        Activities.waitFor(ProfileActivity.class, UI);
    }

    @Test
    public void MOB_117_homeQuickRoundCardOpensChat() {
        openHome();
        home.quickRoundCard();
        Activities.waitFor(FactsChatActivity.class, UI);
    }

    @Test
    public void MOB_118_homeStartButtonShowsToast() {
        openHome();
        home.startButton();
        toasts.assertToast("Starting Python Quick Round!", UI);
    }

    @Test
    public void MOB_119_homePythonCardOpensLessons() {
        openHome();
        home.category(R.id.card_python);
        Activities.waitFor(PythonLessonsActivity.class, UI);
    }

    @Test
    public void MOB_120_homeJavaCardOpensLessons() {
        openHome();
        home.category(R.id.card_java);
        Activities.waitFor(JavaLessonsActivity.class, UI);
    }

    @Test
    public void MOB_121_homeCCardOpensLessons() {
        openHome();
        home.category(R.id.card_c);
        Activities.waitFor(CLessonsActivity.class, UI);
    }

    @Test
    public void MOB_122_homeCppCardOpensLessons() {
        openHome();
        home.category(R.id.card_cpp);
        Activities.waitFor(CppLessonsActivity.class, UI);
    }


    @Test
    public void MOB_123_libraryNavExploreOpensHome() {
        launch(LibraryActivity.class);
        new LibraryPage().assertShown();
        tapNavAndExpect(R.id.nav_home, HomeActivity.class);
    }

    @Test
    public void MOB_124_libraryNavAccountOpensProfile() {
        launch(LibraryActivity.class);
        new LibraryPage().assertShown();
        tapNavAndExpect(R.id.nav_profile, ProfileActivity.class);
    }

    @Test
    public void MOB_125_libraryNavDailyFactsOpensChat() {
        launch(LibraryActivity.class);
        new LibraryPage().assertShown();
        HomePage.bottomNav(R.id.nav_facts);
        assertTrue("Daily Facts tab on the Learn screen should open the chat (still on "
                        + Activities.describeResumed() + ")",
                Waits.becomes(UI, () -> Activities.isResumed(FactsChatActivity.class)));
    }

    @Test
    public void MOB_126_profileNavLearnOpensLibrary() {
        launch(ProfileActivity.class);
        tapNavAndExpect(R.id.nav_library, LibraryActivity.class);
    }

    @Test
    public void MOB_127_profileNavDailyFactsOpensChat() {
        launch(ProfileActivity.class);
        tapNavAndExpect(R.id.nav_facts, FactsChatActivity.class);
    }

    @Test
    public void MOB_128_chatBackOpensHome() {
        launch(FactsChatActivity.class);
        new ChatPage().assertShown().back();
        Activities.waitFor(HomeActivity.class, UI);
    }


    @Test
    public void MOB_129_bookmarksNavLearnOpensLibrary() {
        launch(BookmarksActivity.class);
        tapNavAndExpect(R.id.nav_library, LibraryActivity.class);
    }

    @Test
    public void MOB_130_lessonListBackReturnsToLibrary() {
        launch(LibraryActivity.class);
        new LibraryPage().assertShown().open(0);
        Activities.waitFor(PythonLessonsActivity.class, UI);
        new LessonListPage().assertShown().back("python");
        Activities.waitFor(LibraryActivity.class, UI);
    }
}
