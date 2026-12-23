package com.example.playncode.qa.util;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.matcher.ViewMatchers.isRoot;

import com.google.android.apps.common.testing.accessibility.framework.AccessibilityCheckResult.AccessibilityCheckResultType;
import com.google.android.apps.common.testing.accessibility.framework.AccessibilityViewCheckResult;
import com.google.android.apps.common.testing.accessibility.framework.integrations.espresso.AccessibilityValidator;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Runs Google's Accessibility Test Framework (the engine behind Espresso AccessibilityChecks)
 * over the whole current screen, without enabling checks globally for every other test.
 */
public final class A11y {
    private A11y() {}

    /** Returns human-readable ERROR-level findings for the current screen. */
    public static List<String> errorsOnScreen() {
        final List<String> errors = new ArrayList<>();
        onView(isRoot()).check((view, noView) -> {
            AccessibilityValidator v = new AccessibilityValidator()
                    .setRunChecksFromRootView(true)
                    .setThrowExceptionForErrors(false);
            for (AccessibilityViewCheckResult r : v.checkAndReturnResults(view)) {
                if (r.getType() == AccessibilityCheckResultType.ERROR) {
                    String id;
                    try {
                        id = r.getView() != null && r.getView().getId() > 0
                                ? r.getView().getResources().getResourceEntryName(r.getView().getId()) : "no-id";
                    } catch (Exception e) {
                        id = "no-id";
                    }
                    errors.add(r.getSourceCheckClass().getSimpleName() + " on " + id + ": " + r.getMessage(Locale.ENGLISH));
                }
            }
        });
        return errors;
    }

    public static void assertNoErrors(String screen) {
        List<String> e = errorsOnScreen();
        if (!e.isEmpty()) {
            throw new AssertionError(screen + " has " + e.size() + " accessibility error(s):\n - " + String.join("\n - ", e));
        }
    }
}
