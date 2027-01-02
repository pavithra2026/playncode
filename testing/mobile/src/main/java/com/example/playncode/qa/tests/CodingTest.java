package com.example.playncode.qa.tests;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.startsWith;
import static org.junit.Assert.assertEquals;
import static org.junit.Assume.assumeTrue;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.CodingActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.R;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.CodingPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.TestConfig;
import com.example.playncode.qa.util.Waits;

import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Coding practice screen. Content comes from get_coding.php. Running code calls the external JDoodle
 * service, so it is only exercised when the run is started with -e runJdoodle true.
 */
@RunWith(AndroidJUnit4.class)
public class CodingTest extends BaseTest {
    private final CodingPage coding = new CodingPage();

    private ActivityScenario<CodingActivity> open(String lang) {
        return launch(lessonIntent(CodingActivity.class, 1, lang));
    }

    private void loadsFromSeed(String lang) {
        open(lang);
        JSONObject c = SeedData.coding(lang, 1);
        if (c == null) {
            coding.waitForInstruction("No coding exercises available for this lesson.");
            assertEquals("", coding.code());
            return;
        }
        coding.waitForInstruction(c.optString("question"));
        assertEquals("Expected Output: " + c.optString("expected_output"), coding.expected());
        assertEquals(c.optString("starter_code"), coding.code());
        assertEquals("", coding.output());
    }

    @Test public void MOB_194_codingLoadsPython() { loadsFromSeed("python"); }
    @Test public void MOB_195_codingLoadsJava() { loadsFromSeed("java"); }
    @Test public void MOB_196_codingLoadsC() { loadsFromSeed("c"); }
    @Test public void MOB_197_codingLoadsCpp() { loadsFromSeed("cpp"); }
    @Test public void MOB_198_codingLoadsJavaScript() { loadsFromSeed("javascript"); }
    @Test public void MOB_199_codingLoadsSql() { loadsFromSeed("sql"); }
    @Test public void MOB_200_codingLoadsPhp() { loadsFromSeed("php"); }
    @Test public void MOB_201_codingLoadsKotlin() { loadsFromSeed("kotlin"); }
    @Test public void MOB_202_codingHtmlHasNoExercise() { loadsFromSeed("html"); }
    @Test public void MOB_203_codingCssHasNoExercise() { loadsFromSeed("css"); }

    @Test
    public void MOB_204_codingEmptyCodeShowsToast() {
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.code("").run();
        toasts.assertToast("Write code first", UI);
        assertEquals("", coding.output());
    }

    @Test
    public void MOB_205_codingEditorAcceptsMultilineCode() {
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        String code = "for i in range(3):\n    print(i)\n";
        coding.code(code);
        assertEquals(code, coding.code());
    }

    @Test
    public void MOB_206_codingBackCloses() {
        ActivityScenario<CodingActivity> s = open("java");
        coding.waitForInstruction(SeedData.coding("java", 1).optString("question"));
        coding.back();
        Waits.until("coding closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_207_codingRunnerNotConfiguredMessage() {
        assumeTrue("This backend has JDoodle keys; the case applies to one without them (CI, PLAYNCODE_RUN_CODE=off)", !ApiHelper.codeRunnerReady());
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.run();
        Waits.waitForView(withId(R.id.tvOutput), withText(startsWith("Code runner is not set up.")), UI);
    }

    @Test
    public void MOB_208_codingCorrectSolutionShowsSuccess() {
        assumeTrue("Opt-in: run with -e runJdoodle true (uses JDoodle quota)", TestConfig.runJdoodle());
        assumeTrue("This backend has no JDoodle keys", ApiHelper.codeRunnerReady());
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.code("print(\"Hello, Python!\")").run();
        Waits.waitForView(withId(R.id.layoutSuccess), isDisplayed(), 30_000);
    }

    private void needsJdoodle() {
        assumeTrue("Opt-in: run with -e runJdoodle true (uses JDoodle quota)", TestConfig.runJdoodle());
        assumeTrue("This backend has no JDoodle keys", ApiHelper.codeRunnerReady());
    }

    @Test
    public void MOB_209_codingWrongOutputShowsExpectedAndActual() {
        needsJdoodle();
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.run(); // the unchanged starter code prints "Hello Python"
        toasts.assertToast("❌ Wrong Output.\nExpected: Hello, Python!\nGot: Hello Python", 30_000);
        Waits.waitForView(withId(R.id.layoutSuccess), not(isDisplayed()), UI);
    }

    @Test
    public void MOB_210_codingEveryLanguageRuns() {
        needsJdoodle();
        String[][] fixes = { // language, text in the starter code, correct text
                {"java", "\"Hello Java\"", "\"Hello, Java!\""},
                {"c", "\"Hello C\"", "\"Hello, C!\""},
                {"cpp", "\"Hello\"", "\"Hello, World!\""},
                {"javascript", "\"Hello\"", "\"Hello, World!\""},
                {"php", "print_text", "echo"},
                {"kotlin", "\"Hello\"", "\"Hello, World!\""},
                {"sql", "SELECT id", "SELECT name"}};
        StringBuilder wrong = new StringBuilder();
        for (String[] f : fixes) {
            JSONObject c = SeedData.coding(f[0], 1);
            ActivityScenario<CodingActivity> s = open(f[0]);
            coding.waitForInstruction(c.optString("question"));
            coding.code(c.optString("starter_code").replace(f[1], f[2])).run();
            boolean ok = Waits.becomes(30_000, () -> c.optString("expected_output").equals(coding.output().trim()));
            if (!ok) wrong.append("\n").append(f[0]).append(": ").append(coding.output());
            s.close();
        }
        assertEquals("Languages with a wrong result", "", wrong.toString());
    }

    @Test
    public void MOB_211_codingNextLessonIsOffered() {
        needsJdoodle();
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.code("print(\"Hello, Python!\")").run();
        Waits.waitForView(withId(R.id.tvNextLessonName), withText("Completed! Next Lesson: Python Basics & Syntax"), 30_000);
        onView(withId(R.id.btnNextLesson)).perform(click());
        Activities.waitFor(LessonDetailActivity.class, UI);
        Waits.waitForView(withId(R.id.tv_title), withText("Python Basics & Syntax"), NET);
    }

    @Test
    public void PERF_284_codeRunAnswersWithin5s() {
        needsJdoodle();
        open("python");
        coding.waitForInstruction(SeedData.coding("python", 1).optString("question"));
        coding.code("print(\"Hello, Python!\")");
        long start = android.os.SystemClock.uptimeMillis();
        coding.run();
        Waits.until("code output", 30_000, () -> "Hello, Python!".equals(coding.output().trim()));
        long ms = android.os.SystemClock.uptimeMillis() - start;
        android.util.Log.i("PlayNCodeQA", "MEASURED run code ms = " + ms);
        org.junit.Assert.assertTrue("Run Code took " + ms + " ms (limit 5000)", ms <= 5000);
    }
}
