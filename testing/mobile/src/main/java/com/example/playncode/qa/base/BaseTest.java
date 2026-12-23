package com.example.playncode.qa.base;

import android.app.Activity;
import android.content.Intent;

import androidx.test.core.app.ActivityScenario;
import androidx.test.core.app.ApplicationProvider;

import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.AppState;
import com.example.playncode.qa.util.DeviceState;
import com.example.playncode.qa.util.ScreenshotOnFailure;
import com.example.playncode.qa.util.TestConfig;
import com.example.playncode.qa.util.ToastWatcher;

import org.junit.After;
import org.junit.AfterClass;
import org.junit.Before;
import org.junit.BeforeClass;
import org.junit.Rule;
import org.junit.rules.RuleChain;
import org.junit.rules.TestRule;
import org.junit.rules.Timeout;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Common setup for every UI test:
 *  - clean local state (SharedPreferences) and no leftover activities before each test,
 *  - toast capture, screenshot on failure, per-test timeout,
 *  - network/rotation always restored afterwards, even when the test fails,
 *  - system animations off while a test class runs (restored afterwards).
 */
public abstract class BaseTest {

    protected final ToastWatcher toasts = new ToastWatcher();

    @Rule
    public final TestRule rules = RuleChain
            .outerRule(Timeout.builder().withTimeout(timeoutSeconds(), TimeUnit.SECONDS).build())
            .around(toasts)
            .around(new ScreenshotOnFailure());

    /** Per-test time limit; classes that walk many screens override this. */
    protected long timeoutSeconds() {
        return 180;
    }

    private final List<ActivityScenario<?>> scenarios = new ArrayList<>();

    @BeforeClass
    public static void animationsOff() {
        DeviceState.disableAnimations();
    }

    @AfterClass
    public static void animationsBack() {
        DeviceState.restoreAnimations();
    }

    @Before
    public void baseSetUp() {
        DeviceState.restore();
        Activities.finishAll();
        AppState.clearAll();
        toasts.clear();
    }

    @After
    public void baseTearDown() {
        try {
            DeviceState.restore();
        } finally {
            for (ActivityScenario<?> s : scenarios) {
                try { s.close(); } catch (Throwable ignored) { }
            }
            scenarios.clear();
            Activities.finishAll();
        }
    }

    protected <T extends Activity> ActivityScenario<T> launch(Class<T> type) {
        ActivityScenario<T> s = ActivityScenario.launch(type);
        scenarios.add(s);
        return s;
    }

    protected <T extends Activity> ActivityScenario<T> launch(Intent intent) {
        ActivityScenario<T> s = ActivityScenario.launch(intent);
        scenarios.add(s);
        return s;
    }

    protected Intent intent(Class<? extends Activity> type) {
        return new Intent(ApplicationProvider.getApplicationContext(), type);
    }

    /** Intent with the same extras the app uses for lesson/quiz/coding screens. */
    protected Intent lessonIntent(Class<? extends Activity> type, int lessonId, String language) {
        return intent(type).putExtra("LESSON_ID", lessonId).putExtra("LANGUAGE", language);
    }

    /** Registers a unique user via the API and puts it in the session as a logged-in user would be. */
    protected ApiHelper.TestUser loggedInUser() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        int id = ApiHelper.login(u.email, u.password).optJSONObject("user").optInt("id");
        AppState.loginAs(id, u.name, u.email);
        return u;
    }

    protected static final long NET = TestConfig.NETWORK_TIMEOUT_MS;
    protected static final long UI = TestConfig.UI_TIMEOUT_MS;
}
