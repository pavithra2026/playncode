package com.example.playncode.qa.util;

import androidx.test.platform.app.InstrumentationRegistry;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Test oracle: backend/seed/<language>.json packaged into the test APK's assets
 * (see build.gradle.kts). The app's lesson lists, lesson screens, quizzes and coding
 * exercises are compared against this single source of truth.
 */
public final class SeedData {
    private SeedData() {}

    private static final Map<String, JSONArray> CACHE = new HashMap<>();

    public static JSONArray lessons(String language) {
        synchronized (CACHE) {
            JSONArray a = CACHE.get(language);
            if (a != null) return a;
            try (InputStream in = InstrumentationRegistry.getInstrumentation().getContext().getAssets().open(language + ".json")) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                a = new JSONObject(out.toString("UTF-8")).getJSONArray("lessons");
                CACHE.put(language, a);
                return a;
            } catch (Exception e) {
                throw new IllegalStateException("Seed file for " + language + " not packaged", e);
            }
        }
    }

    public static int count(String language) {
        return lessons(language).length();
    }

    /** Lesson by its in-course number (1-based). */
    public static JSONObject lesson(String language, int number) {
        JSONArray a = lessons(language);
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && o.optInt("id") == number) return o;
        }
        throw new IllegalArgumentException("No seed lesson " + language + " #" + number);
    }

    public static String title(String language, int number) {
        return lesson(language, number).optString("title");
    }

    /** First quiz question of a lesson. */
    public static JSONObject quiz(String language, int number, int index) {
        return lesson(language, number).optJSONArray("quiz").optJSONObject(index);
    }

    /** Coding exercise of a lesson, or null (html/css have none). */
    public static JSONObject coding(String language, int number) {
        return lesson(language, number).optJSONObject("coding");
    }
}
