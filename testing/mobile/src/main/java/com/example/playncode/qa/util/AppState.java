package com.example.playncode.qa.util;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.test.platform.app.InstrumentationRegistry;

import com.example.playncode.network.PrefManager;

/** Reads and resets what the app stores locally (SharedPreferences only; the app has no database). */
public final class AppState {
    private AppState() {}

    /** Session store used by PrefManager. */
    public static final String SESSION_PREFS = "playncode_pref";
    /** Onboarding flag store used by OnboardingPage3Activity. */
    public static final String ONBOARDING_PREFS = "app_prefs";
    /** Settings switches + logout checkbox. */
    public static final String SETTINGS_PREFS = "settings_prefs";

    public static Context app() {
        return InstrumentationRegistry.getInstrumentation().getTargetContext();
    }

    public static SharedPreferences prefs(String name) {
        return app().getSharedPreferences(name, Context.MODE_PRIVATE);
    }

    public static void clearAll() {
        for (String n : new String[]{SESSION_PREFS, ONBOARDING_PREFS, SETTINGS_PREFS, "user_prefs"}) {
            prefs(n).edit().clear().commit();
        }
    }

    /** Puts a user into the session exactly as LoginActivity does after a successful login. */
    public static void loginAs(int id, String name, String email) {
        new PrefManager(app()).saveUser(id, name, email);
    }

    public static boolean isLoggedIn() {
        return prefs(SESSION_PREFS).getBoolean("is_logged_in", false);
    }

    public static String userName() {
        return prefs(SESSION_PREFS).getString("user_name", null);
    }

    public static String userEmail() {
        return prefs(SESSION_PREFS).getString("user_email", null);
    }

    public static int userId() {
        return prefs(SESSION_PREFS).getInt("user_id", -1);
    }
}
