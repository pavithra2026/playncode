package com.example.playncode.qa.util;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.assertion.ViewAssertions.matches;

import android.os.SystemClock;
import android.view.View;


import org.hamcrest.Matcher;

import java.util.concurrent.Callable;

/**
 * Polling waits. The app uses asynchronous Retrofit callbacks that Espresso cannot see,
 * so instead of fixed sleeps we poll a condition until it holds or the timeout expires.
 */
public final class Waits {
    private Waits() {}

    private static final long POLL_MS = 150;

    /** Waits until a view matching {@code viewMatcher} also matches {@code state}. */
    public static void waitForView(Matcher<View> viewMatcher, Matcher<View> state, long timeoutMs) {
        long end = SystemClock.uptimeMillis() + timeoutMs;
        Throwable last = null;
        while (SystemClock.uptimeMillis() < end) {
            try {
                onView(viewMatcher).check(matches(state));
                return;
            } catch (Throwable t) {
                last = t;
                SystemClock.sleep(POLL_MS);
            }
        }
        // One final attempt so the failure message is Espresso's own.
        try {
            onView(viewMatcher).check(matches(state));
        } catch (Throwable t) {
            AssertionError e = new AssertionError("Timed out after " + timeoutMs + " ms waiting for view state: " + t.getMessage());
            e.initCause(last != null ? last : t);
            throw e;
        }
    }

    /** Waits until the condition (evaluated on the test thread) is true. */
    public static void until(String description, long timeoutMs, Callable<Boolean> condition) {
        long end = SystemClock.uptimeMillis() + timeoutMs;
        while (SystemClock.uptimeMillis() < end) {
            if (evalOnMain(condition)) return;
            SystemClock.sleep(POLL_MS);
        }
        if (!evalOnMain(condition)) {
            throw new AssertionError("Timed out after " + timeoutMs + " ms waiting until " + description);
        }
    }

    /** Returns true if the condition becomes true within the timeout, false otherwise (no exception). */
    public static boolean becomes(long timeoutMs, Callable<Boolean> condition) {
        long end = SystemClock.uptimeMillis() + timeoutMs;
        while (SystemClock.uptimeMillis() < end) {
            if (evalOnMain(condition)) return true;
            SystemClock.sleep(POLL_MS);
        }
        return evalOnMain(condition);
    }

    /** Evaluates on the test thread; helpers that need the main thread marshal themselves. */
    static boolean evalOnMain(Callable<Boolean> condition) {
        try {
            return Boolean.TRUE.equals(condition.call());
        } catch (Throwable ignored) {
            return false;
        }
    }

    /** Short pause used only where the app itself uses a fixed delay (e.g. the 2 s quiz feedback). */
    public static void pause(long ms) {
        SystemClock.sleep(ms);
    }
}
