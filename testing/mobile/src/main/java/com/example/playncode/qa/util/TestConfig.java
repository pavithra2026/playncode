package com.example.playncode.qa.util;

import android.os.Bundle;

import androidx.test.platform.app.InstrumentationRegistry;

/** Run-time settings, passed as instrumentation arguments (see build.gradle.kts / README). */
public final class TestConfig {
    private TestConfig() {}

    private static Bundle args() {
        return InstrumentationRegistry.getArguments();
    }

    /** Backend base URL as seen from the device. Default: the emulator's alias for the host PC. */
    public static String apiBase() {
        String v = args().getString("apiBase", "http://10.0.2.2:8080/playncode_api/");
        return v.endsWith("/") ? v : v + "/";
    }

    /** Opt-in: actually send code to JDoodle (uses paid/limited quota). Default false. */
    public static boolean runJdoodle() {
        return Boolean.parseBoolean(args().getString("runJdoodle", "false"));
    }

    /** Default timeout for network-backed UI to settle. */
    public static final long NETWORK_TIMEOUT_MS = 20_000;
    /** Default timeout for local UI transitions. */
    public static final long UI_TIMEOUT_MS = 8_000;
}
