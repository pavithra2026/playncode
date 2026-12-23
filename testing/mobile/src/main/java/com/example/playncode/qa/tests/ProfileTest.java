package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.BookmarksActivity;
import com.example.playncode.EditProfileActivity;
import com.example.playncode.HomeActivity;
import com.example.playncode.ProfileActivity;
import com.example.playncode.R;
import com.example.playncode.SettingsActivity;
import com.example.playncode.SubscriptionActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.EditProfilePage;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.ProfilePage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Profile screen and the (local-only) Edit Profile form. */
@RunWith(AndroidJUnit4.class)
public class ProfileTest extends BaseTest {
    private static final String NAME = "Profile Tester";
    private static final String EMAIL = "profile@playncode.test";
    private static final int ID = 314;
    private final ProfilePage profile = new ProfilePage();
    private final EditProfilePage edit = new EditProfilePage();

    @Before
    public void session() {
        AppState.loginAs(ID, NAME, EMAIL);
    }

    private void openEdit() {
        launch(ProfileActivity.class);
        profile.assertShown().editProfile();
        Activities.waitFor(EditProfileActivity.class, UI);
        edit.assertShown();
    }

    @Test
    public void MOB_096_profileShowsSessionUser() {
        launch(ProfileActivity.class);
        profile.assertShown();
        assertEquals(NAME, profile.name());
        assertEquals(EMAIL, profile.email());
    }


    @Test
    public void MOB_097_profileEditRowOpensEditProfile() {
        openEdit();
    }

    @Test
    public void MOB_098_profileBookmarksRowOpens() {
        launch(ProfileActivity.class);
        profile.assertShown().bookmarks();
        Activities.waitFor(BookmarksActivity.class, UI);
    }

    @Test
    public void MOB_099_profileSettingsRowOpens() {
        launch(ProfileActivity.class);
        profile.assertShown().settings();
        Activities.waitFor(SettingsActivity.class, UI);
    }

    @Test
    public void MOB_100_profileSubscriptionRowOpens() {
        launch(ProfileActivity.class);
        profile.assertShown().subscription();
        Activities.waitFor(SubscriptionActivity.class, UI);
    }

    @Test
    public void MOB_101_profileBackArrowCloses() {
        ActivityScenario<ProfileActivity> s = launch(ProfileActivity.class);
        profile.assertShown().back();
        Waits.until("Profile closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_102_editProfilePrefilled() {
        openEdit();
        assertEquals(NAME, edit.name());
        assertEquals(EMAIL, edit.email());
        assertEquals("Coding enthusiast | Python & Swift learner \uD83D\uDE80", edit.bio());
    }

    @Test
    public void MOB_103_editProfileSaveUpdatesHomeGreeting() {
        openEdit();
        edit.name("Renamed Learner").save();
        toasts.assertToast("Profile Updated Successfully", UI);
        assertEquals("Renamed Learner", AppState.userName());
        Activities.finishAll();
        launch(HomeActivity.class);
        new HomePage().assertGreeting("Renamed Learner");
    }

    @Test
    public void MOB_104_editProfileSaveRefreshesProfileScreen() {
        openEdit();
        edit.name("Renamed Learner").save();
        Activities.waitFor(ProfileActivity.class, UI);
        assertTrue("Profile should show the new name after saving (showed \"" + profile.name() + "\")",
                Waits.becomes(3000, () -> "Renamed Learner".equals(profile.name())));
    }

    @Test
    public void MOB_105_editProfileEmptyNameRejected() {
        openEdit();
        edit.name("").save();
        toasts.assertToast("Fields cannot be empty", UI);
        assertEquals(NAME, AppState.userName());
    }

    @Test
    public void MOB_106_editProfileEmptyEmailRejected() {
        openEdit();
        edit.email("").save();
        toasts.assertToast("Fields cannot be empty", UI);
        assertEquals(EMAIL, AppState.userEmail());
    }

    @Test
    public void MOB_107_editProfileCancelDiscardsChanges() {
        openEdit();
        edit.name("Should Not Save").cancel();
        Activities.waitFor(ProfileActivity.class, UI);
        assertEquals(NAME, AppState.userName());
    }

    @Test
    public void MOB_108_editProfileBackArrowDiscardsChanges() {
        openEdit();
        edit.name("Should Not Save").back();
        Activities.waitFor(ProfileActivity.class, UI);
        assertEquals(NAME, AppState.userName());
    }

    @Test
    public void MOB_109_editProfileKeepsUserId() {
        openEdit();
        edit.bio("Testing user id").save();
        toasts.assertToast("Profile Updated Successfully", UI);
        assertEquals("Saving the profile must not change the stored user id", ID, AppState.userId());
    }

    @Test
    public void MOB_110_editProfileRejectsInvalidEmail() {
        openEdit();
        edit.email("not-an-email").save();
        assertEquals("An invalid email address must not be saved", EMAIL,
                Waits.becomes(2000, () -> !EMAIL.equals(AppState.userEmail())) ? AppState.userEmail() : EMAIL);
    }

    @Test
    public void MOB_111_editProfileBioPersists() {
        openEdit();
        edit.bio("Kotlin fan").save();
        Activities.waitFor(ProfileActivity.class, UI);
        Activities.finishAll();
        openEdit();
        assertEquals("Kotlin fan", edit.bio());
    }
}
