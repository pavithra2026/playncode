package com.example.playncode.qa.tests;

import static androidx.test.espresso.Espresso.closeSoftKeyboard;
import static org.junit.Assert.assertEquals;

import android.util.Log;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.LessonDetailActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.List;

/**
 * Every lesson of every course (92 in total): tap the row in the course's lesson list, wait for
 * getLessonDetail.php, and compare badge, title, description, content and example code with
 * backend/seed/<language>.json. One test per course; all mismatches are reported together.
 */
@RunWith(AndroidJUnit4.class)
public class LessonDetailTest extends BaseTest {

    @Override
    protected long timeoutSeconds() {
        return 600; // up to 12 lessons, each loaded from the API
    }

    private void allLessonsMatchSeed(String language) {
        launch(LessonListPage.activityFor(language));
        LessonListPage list = new LessonListPage().assertShown();
        Activities.waitForFocus(LessonListPage.activityFor(language), UI);
        LessonDetailPage detail = new LessonDetailPage();
        int n = SeedData.count(language);
        assertEquals(language + " lesson count", n, list.count());
        List<String> problems = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            JSONObject seed = SeedData.lesson(language, i);
            openRow(list, i - 1);
            detail.waitForTitle(seed.optString("title"));
            compare(problems, language + " #" + i + " badge", "LESSON " + i, detail.badge());
            compare(problems, language + " #" + i + " description", seed.optString("description"), detail.description());
            compare(problems, language + " #" + i + " content", seed.optString("content"), detail.content());
            compare(problems, language + " #" + i + " code", seed.optString("code_block"), detail.code());
            detail.back(); // the screen's own back arrow, as a learner would use it
            Activities.waitForFocus(LessonListPage.activityFor(language), UI);
        }
        if (!problems.isEmpty()) throw new AssertionError(problems.size() + " mismatch(es):\n" + String.join("\n", problems));
    }

    /**
     * Taps a row and waits for the lesson screen. On a loaded emulator the first tap right after
     * returning from the previous lesson is occasionally swallowed (soft keyboard / window focus
     * still settling), so the tap is retried up to twice; each retry is logged.
     */
    private void openRow(LessonListPage list, int pos) {
        for (int attempt = 1; attempt <= 3; attempt++) {
            closeSoftKeyboard();
            list.open(pos);
            if (Waits.becomes(3000, () -> Activities.isResumed(LessonDetailActivity.class))) return;
            Log.w("PlayNCodeQA", "Row " + pos + " tap did not open the lesson (attempt " + attempt + ")");
        }
        Activities.waitFor(LessonDetailActivity.class, UI);
    }

    private static void compare(List<String> problems, String what, String expected, String actual) {
        if (!expected.trim().equals(actual == null ? null : actual.trim())) {
            problems.add(what + ": expected <" + expected + "> but was <" + actual + ">");
        }
    }

    @Test public void MOB_156_allPythonLessonsMatchSeed() { allLessonsMatchSeed("python"); }
    @Test public void MOB_157_allJavaLessonsMatchSeed() { allLessonsMatchSeed("java"); }
    @Test public void MOB_158_allCLessonsMatchSeed() { allLessonsMatchSeed("c"); }
    @Test public void MOB_159_allCppLessonsMatchSeed() { allLessonsMatchSeed("cpp"); }
    @Test public void MOB_160_allJavaScriptLessonsMatchSeed() { allLessonsMatchSeed("javascript"); }
    @Test public void MOB_161_allHtmlLessonsMatchSeed() { allLessonsMatchSeed("html"); }
    @Test public void MOB_162_allCssLessonsMatchSeed() { allLessonsMatchSeed("css"); }
    @Test public void MOB_163_allSqlLessonsMatchSeed() { allLessonsMatchSeed("sql"); }
    @Test public void MOB_164_allPhpLessonsMatchSeed() { allLessonsMatchSeed("php"); }
    @Test public void MOB_165_allKotlinLessonsMatchSeed() { allLessonsMatchSeed("kotlin"); }
}
