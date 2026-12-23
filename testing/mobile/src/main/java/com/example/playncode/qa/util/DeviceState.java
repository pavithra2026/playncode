package com.example.playncode.qa.util;

import android.os.ParcelFileDescriptor;
import android.os.SystemClock;

import androidx.test.platform.app.InstrumentationRegistry;

import java.io.FileInputStream;
import java.io.InputStream;

/**
 * Device-level controls through shell commands run by UiAutomation (no root needed on emulators).
 * Every change made here must be undone by {@link #restore()}, which the base test calls in @After.
 */
public final class DeviceState {
    private DeviceState() {}

    private static boolean networkChanged;
    private static boolean rotationChanged;

    public static String shell(String cmd) {
        ParcelFileDescriptor pfd = InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(cmd);
        StringBuilder sb = new StringBuilder();
        try (InputStream in = new FileInputStream(pfd.getFileDescriptor())) {
            byte[] buf = new byte[1024];
            int n;
            while ((n = in.read(buf)) > 0) sb.append(new String(buf, 0, n));
        } catch (Exception ignored) {
        } finally {
            try { pfd.close(); } catch (Exception ignored) { }
        }
        return sb.toString();
    }

    /** Turns Wi-Fi and mobile data off and waits until the backend is unreachable. */
    public static void networkOff() {
        networkChanged = true;
        shell("svc wifi disable");
        shell("svc data disable");
        long end = SystemClock.uptimeMillis() + 15_000;
        while (SystemClock.uptimeMillis() < end && ApiHelper.isReachable(1500)) {
            SystemClock.sleep(300);
        }
    }

    /** Turns Wi-Fi and mobile data back on and waits until the backend answers again. */
    public static void networkOn() {
        shell("svc wifi enable");
        shell("svc data enable");
        long end = SystemClock.uptimeMillis() + 30_000;
        while (SystemClock.uptimeMillis() < end) {
            if (ApiHelper.isReachable(2000)) { networkChanged = false; return; }
            SystemClock.sleep(500);
        }
        throw new IllegalStateException("Backend not reachable 30 s after re-enabling the network");
    }

    /** 0 = portrait, 1 = landscape (90 degrees). Disables auto-rotate while set. */
    public static void rotate(int userRotation) {
        rotationChanged = true;
        shell("settings put system accelerometer_rotation 0");
        shell("settings put system user_rotation " + userRotation);
        SystemClock.sleep(1500); // the window manager animates the rotation
        InstrumentationRegistry.getInstrumentation().waitForIdleSync();
    }

    public static void pressHome() {
        shell("input keyevent KEYCODE_HOME");
        SystemClock.sleep(800);
    }

    private static final String[] ANIM = {"window_animation_scale", "transition_animation_scale", "animator_duration_scale"};
    private static String[] savedAnim;

    /** Turns system animations off (standard Espresso advice); {@link #restoreAnimations()} puts them back. */
    public static void disableAnimations() {
        if (savedAnim == null) {
            savedAnim = new String[ANIM.length];
            for (int i = 0; i < ANIM.length; i++) savedAnim[i] = shell("settings get global " + ANIM[i]).trim();
        }
        for (String a : ANIM) shell("settings put global " + a + " 0");
    }

    public static void restoreAnimations() {
        if (savedAnim == null) return;
        for (int i = 0; i < ANIM.length; i++) {
            String v = savedAnim[i];
            if (v.isEmpty() || "null".equals(v)) shell("settings delete global " + ANIM[i]);
            else shell("settings put global " + ANIM[i] + " " + v);
        }
        savedAnim = null;
    }

    /** Restores network and portrait rotation if a test changed them. Safe to call repeatedly. */
    public static void restore() {
        if (networkChanged) {
            try { networkOn(); } catch (RuntimeException e) { networkChanged = false; throw e; }
        }
        if (rotationChanged) {
            shell("settings put system user_rotation 0");
            shell("settings put system accelerometer_rotation 1");
            rotationChanged = false;
            SystemClock.sleep(800);
        }
    }
}
