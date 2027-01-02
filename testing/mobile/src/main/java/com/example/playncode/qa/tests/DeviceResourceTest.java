package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Debug;
import android.os.SystemClock;
import android.util.Log;
import android.widget.EditText;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import com.example.playncode.HomeActivity;
import com.example.playncode.LessonDetailActivity;
import com.example.playncode.LoginActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.QuizActivity;
import com.example.playncode.R;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.LessonDetailPage;
import com.example.playncode.qa.pages.LoginPage;
import com.example.playncode.qa.pages.QuizPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.ApiHelper;
import com.example.playncode.qa.util.SeedData;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.List;

/** Speed, memory and clipboard checks measured inside the app. */
@RunWith(AndroidJUnit4.class)
public class DeviceResourceTest extends BaseTest {

    @Override protected long timeoutSeconds() { return 420; }

    private static void report(String what, long value) { Log.i("PlayNCodeQA", "MEASURED " + what + " = " + value); }

    private static String textOf(int id) {
        final String[] r = {""};
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Activity a = Activities.resumedOnMain();
            android.widget.TextView v = a == null ? null : a.findViewById(id);
            if (v != null && v.isShown()) r[0] = v.getText().toString();
        });
        return r[0];
    }

    /** Milliseconds until the view shows the text, or a failure after 15 s. */
    private static long timeUntil(long start, int id, String text) {
        while (!text.equals(textOf(id))) {
            if (SystemClock.uptimeMillis() - start > 15_000) throw new AssertionError("\"" + text + "\" not shown within 15 s");
            SystemClock.sleep(10);
        }
        return SystemClock.uptimeMillis() - start;
    }

    private static void clickFirstLesson() {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            androidx.recyclerview.widget.RecyclerView list = Activities.resumedOnMain().findViewById(R.id.recyclerLessons);
            list.findViewHolderForAdapterPosition(0).itemView.performClick();
        });
    }

    @Test
    public void PERF_276_lessonVisibleAfterTap() {
        long worst = 0;
        for (int i = 0; i < 3; i++) {
            launch(PythonLessonsActivity.class);
            SystemClock.sleep(1000);
            long start = SystemClock.uptimeMillis();
            clickFirstLesson();
            worst = Math.max(worst, timeUntil(start, R.id.tv_title, SeedData.title("python", 1)));
            Activities.finishAll();
        }
        report("lesson tap to content ms (slowest of 3)", worst);
        assertTrue("Lesson took " + worst + " ms (limit 1500)", worst <= 1500);
    }

    @Test
    public void PERF_277_homeVisibleAfterLogin() {
        ApiHelper.TestUser u = ApiHelper.createUser();
        launch(LoginActivity.class);
        LoginPage login = new LoginPage().assertShown().email(u.email).password(u.password);
        long start = SystemClock.uptimeMillis();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> Activities.resumedOnMain().findViewById(R.id.btn_login).performClick());
        while (!Activities.isResumed(HomeActivity.class)) {
            if (SystemClock.uptimeMillis() - start > 15_000) throw new AssertionError("Home not shown within 15 s");
            SystemClock.sleep(10);
        }
        long ms = SystemClock.uptimeMillis() - start;
        report("login tap to home ms", ms);
        assertTrue("Login took " + ms + " ms (limit 2000)", ms <= 2000);
    }

    private static void collect() {
        for (int i = 0; i < 5; i++) { Runtime.getRuntime().gc(); System.runFinalization(); SystemClock.sleep(300); }
    }

    @Test
    public void PERF_278_memoryWhileBrowsingLessons() {
        launch(HomeActivity.class);
        SystemClock.sleep(1000);
        collect();
        long before = Debug.getPss();
        long highest = before;
        for (int i = 1; i <= 10; i++) {
            try (ActivityScenario<?> s = ActivityScenario.launch(lessonIntent(LessonDetailActivity.class, i, "python"))) {
                new LessonDetailPage().waitForTitle(SeedData.title("python", i));
            }
            try (ActivityScenario<?> s = ActivityScenario.launch(lessonIntent(QuizActivity.class, i, "python"))) {
                new QuizPage().waitForQuestion(SeedData.quiz("python", i, 0).optString("question"));
                highest = Math.max(highest, Debug.getPss());
            }
        }
        collect();
        long after = Debug.getPss();
        report("PSS before KB", before);
        report("PSS highest KB", highest);
        report("PSS after KB", after);
        assertTrue("PSS grew from " + before + " KB to " + after + " KB", after - before < 50 * 1024);
    }

    @Test
    public void MOB_292_noLessonScreenLeaks() {
        List<WeakReference<Activity>> opened = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            int lesson = i % 10 + 1;
            try (ActivityScenario<LessonDetailActivity> s = ActivityScenario.launch(lessonIntent(LessonDetailActivity.class, lesson, "python"))) {
                new LessonDetailPage().waitForTitle(SeedData.title("python", lesson));
                s.onActivity(a -> opened.add(new WeakReference<>(a)));
            }
        }
        launch(HomeActivity.class); // the system keeps the last screen until another one opens
        SystemClock.sleep(1500);
        int alive = 20;
        for (int i = 0; i < 10 && alive > 0; i++) {
            collect();
            alive = 0;
            for (WeakReference<Activity> r : opened) if (r.get() != null) alive++;
        }
        assertEquals("Closed lesson screens still in memory", 0, alive);
    }

    @Test
    public void SEC_296_passwordCannotBeCopied() {
        launch(LoginActivity.class);
        new LoginPage().assertShown().password("Secret#Clip1");
        final String[] copied = {null};
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Activity a = Activities.resumedOnMain();
            ClipboardManager clip = (ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE);
            clip.setPrimaryClip(ClipData.newPlainText("before", "before"));
            EditText password = a.findViewById(R.id.et_password);
            password.requestFocus();
            password.selectAll();
            password.onTextContextMenuItem(android.R.id.copy);
            password.onTextContextMenuItem(android.R.id.cut);
            ClipData now = clip.getPrimaryClip();
            copied[0] = now == null ? "" : String.valueOf(now.getItemAt(0).getText());
        });
        // Android puts dots on the clipboard for a hidden password; the password itself must not be there.
        org.junit.Assert.assertFalse("The password reached the clipboard", copied[0].contains("Secret#Clip1"));
    }
}
