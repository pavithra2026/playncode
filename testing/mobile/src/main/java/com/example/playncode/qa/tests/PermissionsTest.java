package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.NotificationManager;
import android.content.pm.ComponentInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.PermissionInfo;
import android.content.pm.ServiceInfo;
import android.content.pm.ActivityInfo;
import android.content.pm.ProviderInfo;
import android.os.Build;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.OnboardingActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.HomePage;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.pages.LibraryPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.OnboardingPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.SeedData;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Roles and device permissions. The app has a single learner role and asks for INTERNET only,
 * so notifications, location, camera and file access are verified to be absent.
 */
@RunWith(AndroidJUnit4.class)
public class PermissionsTest extends BaseTest {

    private static PackageInfo pkg(int flags) throws Exception {
        return AppState.app().getPackageManager().getPackageInfo(AppState.app().getPackageName(), flags);
    }

    /** Permissions the app itself declares in its manifest (AndroidX may add a signature-level one). */
    private static List<String> appRequested() throws Exception {
        String[] req = pkg(PackageManager.GET_PERMISSIONS).requestedPermissions;
        List<String> out = new ArrayList<>();
        if (req != null) for (String p : req) if (p.startsWith("android.permission.")) out.add(p);
        return out;
    }

    @Test
    public void MOB_236_onlyInternetPermissionRequested() throws Exception {
        assertEquals(Arrays.asList("android.permission.INTERNET"), appRequested());
    }

    @Test
    public void MOB_237_noDangerousRuntimePermissions() throws Exception {
        PackageManager pm = AppState.app().getPackageManager();
        String[] req = pkg(PackageManager.GET_PERMISSIONS).requestedPermissions;
        List<String> dangerous = new ArrayList<>();
        if (req != null) for (String p : req) {
            try {
                PermissionInfo pi = pm.getPermissionInfo(p, 0);
                int base = Build.VERSION.SDK_INT >= 28 ? pi.getProtection() : pi.protectionLevel & PermissionInfo.PROTECTION_MASK_BASE;
                if (base == PermissionInfo.PROTECTION_DANGEROUS) dangerous.add(p);
            } catch (PackageManager.NameNotFoundException ignored) { }
        }
        assertTrue("Dangerous permissions (location, camera, storage, notifications...) requested: " + dangerous, dangerous.isEmpty());
    }

    @Test
    public void MOB_238_noNotificationsPosted() {
        launch(HomeActivity.class);
        new HomePage().assertShown();
        NotificationManager nm = AppState.app().getSystemService(NotificationManager.class);
        assertEquals("Active notifications", 0, nm.getActiveNotifications().length);
        if (Build.VERSION.SDK_INT >= 26) assertEquals("Notification channels", 0, nm.getNotificationChannels().size());
    }

    @Test
    public void MOB_239_noLocationOrStoragePermissionGranted() {
        PackageManager pm = AppState.app().getPackageManager();
        String pkg = AppState.app().getPackageName();
        for (String p : new String[]{"android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION",
                "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE",
                "android.permission.CAMERA", "android.permission.POST_NOTIFICATIONS", "android.permission.READ_MEDIA_IMAGES"}) {
            assertEquals(p + " must not be granted", PackageManager.PERMISSION_DENIED, pm.checkPermission(p, pkg));
        }
    }

    @Test
    public void MOB_240_exportedComponentsProtected() throws Exception {
        PackageInfo pi = pkg(PackageManager.GET_ACTIVITIES | PackageManager.GET_SERVICES
                | PackageManager.GET_RECEIVERS | PackageManager.GET_PROVIDERS);
        List<String> open = new ArrayList<>();
        List<ComponentInfo> all = new ArrayList<>();
        if (pi.activities != null) all.addAll(Arrays.asList(pi.activities));
        if (pi.services != null) all.addAll(Arrays.asList(pi.services));
        if (pi.receivers != null) all.addAll(Arrays.asList(pi.receivers));
        if (pi.providers != null) all.addAll(Arrays.asList(pi.providers));
        for (ComponentInfo c : all) {
            if (!c.exported) continue;
            String perm = c instanceof ActivityInfo ? ((ActivityInfo) c).permission
                    : c instanceof ServiceInfo ? ((ServiceInfo) c).permission
                    : c instanceof ProviderInfo ? ((ProviderInfo) c).readPermission : null;
            if (perm == null && !c.name.endsWith(".SplashActivity")) open.add(c.name);
        }
        assertTrue("Exported components without a permission (other than the launcher): " + open, open.isEmpty());
    }

    @Test
    public void MOB_241_singleRoleNewUserGetsFullAccess() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(com.example.playncode.LoginActivity.class);
        new LoginPage().assertShown().login(u.email, u.password);
        Activities.waitFor(HomeActivity.class, NET);
        new HomePage().assertGreeting(u.name);
        HomePage.bottomNav(com.example.playncode.R.id.nav_library);
        Activities.waitFor(LibraryActivity.class, UI);
        assertEquals("A regular learner sees every course", 10, new LibraryPage().assertShown().count());
    }

    @Test
    public void MOB_242_guestCanBrowseLessonsWithoutLogin() {
        launch(OnboardingActivity.class);
        new OnboardingPage().assertPage1().skip();
        Activities.waitFor(HomeActivity.class, UI);
        new HomePage().assertGreeting("User");
        new HomePage().category(com.example.playncode.R.id.card_python);
        Activities.waitFor(PythonLessonsActivity.class, UI);
        new LessonListPage().assertShown().open(0);
        Activities.waitFor(LessonDetailActivity.class, UI);
        new LessonDetailPage().waitForTitle(SeedData.title("python", 1));
    }
}
