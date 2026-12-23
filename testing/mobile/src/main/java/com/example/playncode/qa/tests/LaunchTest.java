package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.view.View;
import android.widget.TextView;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.OnboardingActivity;
import com.example.playncode.R;
import com.example.playncode.SplashActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.List;

/** Installation and launch: package metadata and the splash screen. */
@RunWith(AndroidJUnit4.class)
public class LaunchTest extends BaseTest {

    private static PackageInfo pkg(int flags) throws Exception {
        PackageManager pm = AppState.app().getPackageManager();
        return pm.getPackageInfo(AppState.app().getPackageName(), flags);
    }

    @Test
    public void MOB_001_coldStartShowsSplashBranding() {
        // The splash is only visible for 2 s, so read it synchronously right after launch.
        final String[] seen = new String[3];
        androidx.test.runner.lifecycle.ActivityLifecycleCallback watch = Activities.onResumed(SplashActivity.class, a -> {
            seen[0] = ((TextView) a.findViewById(R.id.title)).getText().toString();
            seen[1] = ((TextView) a.findViewById(R.id.subtitle)).getText().toString();
            seen[2] = ((TextView) a.findViewById(R.id.version)).getText().toString();
        });
        launch(SplashActivity.class);
        Activities.stopWatching(watch);
        assertEquals("PlayNCode", seen[0]);
        assertEquals("Code , Play, Conquer.", seen[1]);
        assertEquals("Version 1.0.0", seen[2]);
    }

    @Test
    public void MOB_002_splashOpensOnboardingWithin5s() {
        launch(SplashActivity.class);
        Activities.waitFor(OnboardingActivity.class, 5000);
    }

    @Test
    public void MOB_003_splashLogoHasContentDescription() {
        final CharSequence[] desc = {null};
        final boolean[] shown = {false};
        androidx.test.runner.lifecycle.ActivityLifecycleCallback watch = Activities.onResumed(SplashActivity.class, a -> {
            View logo = a.findViewById(R.id.splash_logo);
            shown[0] = logo.getVisibility() == View.VISIBLE;
            desc[0] = logo.getContentDescription();
        });
        launch(SplashActivity.class);
        Activities.stopWatching(watch);
        assertTrue("logo visible", shown[0]);
        assertEquals("PlayNCode", String.valueOf(desc[0]));
    }


    @Test
    public void MOB_004_launcherIntentOpensSplash() {
        Intent i = AppState.app().getPackageManager().getLaunchIntentForPackage(AppState.app().getPackageName());
        assertNotNull("App must have a launcher entry", i);
        assertEquals(SplashActivity.class.getName(), i.getComponent().getClassName());
    }

    @Test
    public void MOB_005_onlyLauncherActivityExported() throws Exception {
        List<String> exported = new ArrayList<>();
        for (ActivityInfo a : pkg(PackageManager.GET_ACTIVITIES).activities) {
            if (a.exported) exported.add(a.name);
        }
        assertEquals("Exported activities", java.util.Collections.singletonList(SplashActivity.class.getName()), exported);
    }

    @Test
    public void MOB_006_versionNameAndCode() throws Exception {
        PackageInfo p = pkg(0);
        assertEquals("1.0", p.versionName);
        long code = Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
        assertEquals(1L, code);
    }

    @Test
    public void MOB_007_sdkLevelsMatchBuildConfig() {
        assertEquals(34, AppState.app().getApplicationInfo().targetSdkVersion);
        if (Build.VERSION.SDK_INT >= 24) {
            assertEquals(24, AppState.app().getApplicationInfo().minSdkVersion);
        }
    }
}
