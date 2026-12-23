package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.LessonDetailActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.QuizPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Lesson screen buttons: next lesson, end of course, quiz, back, bad input. */
@RunWith(AndroidJUnit4.class)
public class LessonFlowTest extends BaseTest {
    private final LessonDetailPage lesson = new LessonDetailPage();

    @Test
    public void MOB_166_lessonNextOpensFollowingLesson() {
        launch(lessonIntent(LessonDetailActivity.class, 1, "python"));
        lesson.waitForTitle(SeedData.title("python", 1)).next();
        lesson.waitForTitle(SeedData.title("python", 2));
        assertEquals("LESSON 2", lesson.badge());
    }

    @Test
    public void MOB_167_lessonNextOnLastLessonEndsCourse() {
        int last = SeedData.count("python");
        launch(lessonIntent(LessonDetailActivity.class, last, "python"));
        lesson.waitForTitle(SeedData.title("python", last)).next();
        toasts.assertToast("You've completed all lessons in this course!", NET);
        Waits.until("no lesson screen remains", UI, () -> !Activities.isResumed(LessonDetailActivity.class));
    }

    @Test
    public void MOB_168_lessonTakeQuizOpensQuizForSameLesson() {
        launch(lessonIntent(LessonDetailActivity.class, 3, "java"));
        lesson.waitForTitle(SeedData.title("java", 3)).takeQuiz();
        Activities.waitFor(QuizActivity.class, UI);
        new QuizPage().waitForQuestion(SeedData.quiz("java", 3, 0).optString("question"));
    }

    @Test
    public void MOB_169_lessonBackArrowCloses() {
        ActivityScenario<LessonDetailActivity> s = launch(lessonIntent(LessonDetailActivity.class, 1, "c"));
        lesson.waitForTitle(SeedData.title("c", 1)).back();
        Waits.until("lesson closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }

    @Test
    public void MOB_170_lessonUnknownLanguageClosesWithMessage() {
        ActivityScenario<LessonDetailActivity> s = launch(lessonIntent(LessonDetailActivity.class, 1, "klingon"));
        toasts.assertToast("You've completed all lessons in this course!", NET);
        Waits.until("lesson closes", UI, () -> s.getState() == Lifecycle.State.DESTROYED);
    }
}
