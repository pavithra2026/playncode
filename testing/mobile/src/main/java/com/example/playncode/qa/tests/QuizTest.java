package com.example.playncode.qa.tests;

import static androidx.test.espresso.matcher.ViewMatchers.isEnabled;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static org.hamcrest.Matchers.not;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.graphics.Color;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.CodingActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.R;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.CodingPage;
import com.example.playncode.qa.pages.QuizPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Timed quiz: data from get_quiz.php, answer feedback, timer and hand-off to the coding exercise. */
@RunWith(AndroidJUnit4.class)
public class QuizTest extends BaseTest {
    private final QuizPage quiz = new QuizPage();

    private ActivityScenario<QuizActivity> open(String lang, int lesson) {
        ActivityScenario<QuizActivity> s = launch(lessonIntent(QuizActivity.class, lesson, lang));
        quiz.waitForQuestion(SeedData.quiz(lang, lesson, 0).optString("question"));
        return s;
    }

    /** First question and its four options equal the seed; counter shows "Question 1 of 3". */
    private void loadsFromSeed(String lang) {
        open(lang, 1);
        JSONObject q = SeedData.quiz(lang, 1, 0);
        String[] keys = {"a", "b", "c", "d"};
        for (int i = 0; i < 4; i++) assertEquals(lang + " option " + keys[i], q.optString(keys[i]), quiz.option(i));
        quiz.waitForCounter("Question 1 of 3");
    }

    private String correctText(JSONObject q) {
        return q.optString(q.optString("correct").toLowerCase());
    }

    @Test public void MOB_171_quizLoadsPython() { loadsFromSeed("python"); }
    @Test public void MOB_172_quizLoadsJava() { loadsFromSeed("java"); }
    @Test public void MOB_173_quizLoadsC() { loadsFromSeed("c"); }
    @Test public void MOB_174_quizLoadsCpp() { loadsFromSeed("cpp"); }
    @Test public void MOB_175_quizLoadsJavaScript() { loadsFromSeed("javascript"); }
    @Test public void MOB_176_quizLoadsHtml() { loadsFromSeed("html"); }
    @Test public void MOB_177_quizLoadsCss() { loadsFromSeed("css"); }
    @Test public void MOB_178_quizLoadsSql() { loadsFromSeed("sql"); }
    @Test public void MOB_179_quizLoadsPhp() { loadsFromSeed("php"); }
    @Test public void MOB_180_quizLoadsKotlin() { loadsFromSeed("kotlin"); }

    @Test
    public void MOB_181_quizTimerCountsDown() {
        open("python", 2);
        Waits.until("timer shows seconds", UI, () -> quiz.timer().matches("\\d+s"));
        int first = Integer.parseInt(quiz.timer().replace("s", ""));
        assertTrue("timer starts at 20 s or less", first <= 20 && first >= 15);
        Waits.until("timer decreases", 5000, () -> Integer.parseInt(quiz.timer().replace("s", "")) < first);
    }

    @Test
    public void MOB_182_quizCorrectAnswerGreenFeedback() {
        open("python", 1);
        quiz.choose(SeedData.quiz("python", 1, 0).optString("correct"));
        quiz.waitForResult();
        assertEquals("Nice! That's the correct answer.", quiz.result());
        Waits.waitForView(withId(R.id.layoutResult), ViewUtils.hasBackgroundColor(Color.parseColor("#0F7F6C")), UI);
    }

    @Test
    public void MOB_183_quizWrongAnswerRedFeedback() {
        JSONObject q = SeedData.quiz("java", 1, 0);
        open("java", 1);
        quiz.choose(QuizPage.wrong(q.optString("correct")));
        quiz.waitForResult();
        assertEquals("Oops! Correct: " + correctText(q), quiz.result());
        Waits.waitForView(withId(R.id.layoutResult), ViewUtils.hasBackgroundColor(Color.parseColor("#C62828")), UI);
    }

    @Test
    public void MOB_184_quizOptionsDisabledAfterAnswer() {
        open("c", 1);
        quiz.choose("A");
        quiz.waitForResult();
        for (int id : QuizPage.OPTION_IDS) Waits.waitForView(withId(id), not(isEnabled()), UI);
    }

    @Test
    public void MOB_185_quizAdvancesToNextQuestion() {
        open("python", 1);
        quiz.choose("A");
        quiz.waitForCounter("Question 2 of 3");
        quiz.waitForQuestion(SeedData.quiz("python", 1, 1).optString("question"));
        for (int id : QuizPage.OPTION_IDS) Waits.waitForView(withId(id), isEnabled(), UI);
    }

    @Test
    public void MOB_186_quizCompletionOpensCoding() {
        open("python", 1);
        for (int i = 0; i < 3; i++) {
            quiz.waitForCounter("Question " + (i + 1) + " of 3");
            quiz.choose(SeedData.quiz("python", 1, i).optString("correct"));
            quiz.waitForResult();
        }
        Activities.waitFor(CodingActivity.class, NET);
        new CodingPage().waitForInstruction(SeedData.coding("python", 1).optString("question"));
    }

    @Test
    public void MOB_187_quizTimeoutShowsTimesUp() {
        JSONObject q = SeedData.quiz("sql", 1, 0);
        open("sql", 1);
        quiz.waitForResult();
        assertEquals("Time's up! Correct: " + correctText(q), quiz.result());
    }

    @Test
    public void MOB_188_quizBackCloses() {
        ActivityScenario<QuizActivity> s = open("python", 1);
        quiz.back();
        Waits.until("quiz closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_189_quizWithoutLessonExtrasCloses() {
        ActivityScenario<QuizActivity> s = launch(intent(QuizActivity.class));
        Waits.until("quiz closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_190_quizUnknownLanguageShowsNoQuestions() {
        launch(lessonIntent(QuizActivity.class, 1, "klingon"));
        toasts.assertToast("No questions found", NET);
    }

    @Test
    public void MOB_191_quizLeavingStopsTimer() {
        open("python", 1);
        quiz.back();
        Waits.pause(22_000);
        assertFalse("No coding screen may open after leaving the quiz", Activities.isResumed(CodingActivity.class));
        assertFalse("The quiz must not come back", Activities.isResumed(QuizActivity.class));
    }

    @Test
    public void MOB_192_quizRecreateKeepsProgress() {
        ActivityScenario<QuizActivity> s = open("python", 1);
        quiz.choose("A");
        quiz.waitForCounter("Question 2 of 3");
        s.recreate();
        quiz.waitForQuestion(SeedData.quiz("python", 1, 1).optString("question"));
        assertEquals("Progress should survive a configuration change", "Question 2 of 3",
                ViewUtils.textOf(withId(R.id.tvActivityCount)));
    }

    /** Right and wrong answers differ by words and by the tick/cross picture, not only by green/red. */
    @Test
    public void MOB_193_quizFeedbackDoesNotRelyOnColour() {
        open("python", 1);
        String right = SeedData.quiz("python", 1, 0).optString("correct");
        quiz.choose(right);
        quiz.waitForResult();
        String rightText = quiz.result();
        android.graphics.drawable.Drawable.ConstantState tick = resultIcon();
        quiz.waitForCounter("Question 2 of 3");
        quiz.choose(QuizPage.wrong(SeedData.quiz("python", 1, 1).optString("correct")));
        quiz.waitForResult();
        assertTrue(rightText, rightText.startsWith("Nice!"));
        assertTrue(quiz.result(), quiz.result().startsWith("Oops! Correct: "));
        assertFalse("The tick and the cross must be different pictures", tick.equals(resultIcon()));
    }

    private android.graphics.drawable.Drawable.ConstantState resultIcon() {
        android.widget.ImageView icon = Activities.resumed().findViewById(R.id.ivResultIcon);
        assertTrue("result icon is visible", icon.isShown());
        return icon.getDrawable().getConstantState();
    }
}
