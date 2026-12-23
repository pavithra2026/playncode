package com.example.playncode.qa.util;

import android.app.UiAutomation;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityEvent;

import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.rules.ExternalResource;

import java.util.ArrayList;
import java.util.List;

/**
 * Records toast texts. Since Android 11 text toasts are drawn by System UI, so Espresso's
 * toast root matchers no longer work; the system still announces each toast with an
 * accessibility TYPE_NOTIFICATION_STATE_CHANGED event, which we capture here.
 */
public class ToastWatcher extends ExternalResource {
    private final List<String> toasts = new ArrayList<>();
    private UiAutomation uiAutomation;

    @Override
    protected void before() {
        uiAutomation = InstrumentationRegistry.getInstrumentation().getUiAutomation();
        uiAutomation.setOnAccessibilityEventListener(this::onEvent);
    }

    @Override
    protected void after() {
        if (uiAutomation != null) uiAutomation.setOnAccessibilityEventListener(null);
    }

    private void onEvent(AccessibilityEvent e) {
        if (e.getEventType() != AccessibilityEvent.TYPE_NOTIFICATION_STATE_CHANGED) return;
        CharSequence cls = e.getClassName();
        if (cls != null && !cls.toString().contains("Toast")) return;
        StringBuilder sb = new StringBuilder();
        for (CharSequence t : e.getText()) sb.append(t);
        synchronized (toasts) {
            toasts.add(sb.toString());
        }
    }

    public void clear() {
        synchronized (toasts) {
            toasts.clear();
        }
    }

    public List<String> seen() {
        synchronized (toasts) {
            return new ArrayList<>(toasts);
        }
    }

    /** Returns true if a toast containing {@code text} has appeared within the timeout. */
    public boolean appeared(String text, long timeoutMs) {
        long end = SystemClock.uptimeMillis() + timeoutMs;
        do {
            synchronized (toasts) {
                for (String t : toasts) if (t.contains(text)) return true;
            }
            SystemClock.sleep(100);
        } while (SystemClock.uptimeMillis() < end);
        return false;
    }

    /** Asserts that a toast containing {@code text} appears within the timeout. */
    public void assertToast(String text, long timeoutMs) {
        if (!appeared(text, timeoutMs)) {
            throw new AssertionError("Expected a toast containing \"" + text + "\" within " + timeoutMs
                    + " ms; toasts seen: " + seen());
        }
    }
}
