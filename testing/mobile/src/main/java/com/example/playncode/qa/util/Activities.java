package com.example.playncode.qa.util;

import android.app.Activity;

import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry;
import androidx.test.runner.lifecycle.Stage;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Helpers to observe and clean up the app's activities. */
public final class Activities {
    private Activities() {}

    /** The currently resumed activity, or null. Must be called on the main thread. */
    public static Activity resumedOnMain() {
        Collection<Activity> a = ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(Stage.RESUMED);
        return a.isEmpty() ? null : a.iterator().next();
    }

    public static Activity resumed() {
        final Activity[] r = {null};
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> r[0] = resumedOnMain());
        return r[0];
    }

    public static boolean isResumed(Class<? extends Activity> type) {
        Activity a = resumed();
        return a != null && a.getClass() == type;
    }

    /** Waits until an activity of the given type is resumed and returns it. */
    @SuppressWarnings("unchecked")
    public static <T extends Activity> T waitFor(Class<T> type, long timeoutMs) {
        Waits.until(type.getSimpleName() + " is resumed (current: " + describeResumed() + ")",
                timeoutMs, () -> isResumed(type));
        return (T) resumed();
    }

    /** Waits until the resumed activity is of the given type and its window has input focus. */
    public static void waitForFocus(Class<? extends Activity> type, long timeoutMs) {
        Waits.until(type.getSimpleName() + " has window focus", timeoutMs, () -> {
            Activity a = resumed();
            if (a == null || a.getClass() != type) return false;
            final boolean[] f = {false};
            InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> f[0] = a.hasWindowFocus());
            return f[0];
        });
    }

    /**
     * Runs {@code reader} on the main thread the moment an activity of {@code type} is resumed.
     * Used for the splash screen, which finishes itself after 2 s - on a slow emulator that can
     * happen before ActivityScenario.launch() returns.
     */
    public static <T extends Activity> androidx.test.runner.lifecycle.ActivityLifecycleCallback onResumed(
            Class<T> type, java.util.function.Consumer<T> reader) {
        final boolean[] done = {false};
        androidx.test.runner.lifecycle.ActivityLifecycleCallback cb = (activity, stage) -> {
            if (!done[0] && stage == Stage.RESUMED && activity.getClass() == type) {
                done[0] = true;
                reader.accept(type.cast(activity));
            }
        };
        // The registry keeps a weak reference: the caller must hold the returned callback and
        // pass it to stopWatching() after launching.
        ActivityLifecycleMonitorRegistry.getInstance().addLifecycleCallback(cb);
        return cb;
    }

    public static void stopWatching(androidx.test.runner.lifecycle.ActivityLifecycleCallback cb) {
        ActivityLifecycleMonitorRegistry.getInstance().removeLifecycleCallback(cb);
    }

    public static String describeResumed() {
        Activity a = resumed();
        return a == null ? "none" : a.getClass().getSimpleName();
    }

    /** Number of live (not destroyed) activities of the app. */
    public static int liveCount() {
        final int[] n = {0};
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            for (Stage s : new Stage[]{Stage.PRE_ON_CREATE, Stage.CREATED, Stage.STARTED, Stage.RESUMED, Stage.PAUSED, Stage.STOPPED, Stage.RESTARTED}) {
                n[0] += ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(s).size();
            }
        });
        return n[0];
    }

    /** Finishes every live activity so each test starts from a clean task. */
    public static void finishAll() {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            List<Activity> all = new ArrayList<>();
            for (Stage s : new Stage[]{Stage.PRE_ON_CREATE, Stage.CREATED, Stage.STARTED, Stage.RESUMED, Stage.PAUSED, Stage.STOPPED, Stage.RESTARTED}) {
                all.addAll(ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(s));
            }
            for (Activity a : all) if (!a.isFinishing()) a.finish();
        });
        Waits.becomes(5000, () -> {
            final boolean[] none = {true};
            InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
                for (Stage s : new Stage[]{Stage.CREATED, Stage.STARTED, Stage.RESUMED, Stage.PAUSED}) {
                    if (!ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(s).isEmpty()) none[0] = false;
                }
            });
            return none[0];
        });
    }
}
