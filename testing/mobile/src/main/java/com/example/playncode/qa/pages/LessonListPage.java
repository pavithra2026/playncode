package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.contrib.RecyclerViewActions.actionOnItemAtPosition;
import static androidx.test.espresso.contrib.RecyclerViewActions.scrollToPosition;
import static androidx.test.espresso.matcher.ViewMatchers.isAssignableFrom;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static org.hamcrest.Matchers.allOf;

import android.app.Activity;
import android.view.View;

import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.CLessonsActivity;
import com.example.playncode.CppLessonsActivity;
import com.example.playncode.CssLessonsActivity;
import com.example.playncode.HtmlLessonsActivity;
import com.example.playncode.JavaLessonsActivity;
import com.example.playncode.JavaScriptLessonsActivity;
import com.example.playncode.KotlinLessonsActivity;
import com.example.playncode.PhpLessonsActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.R;
import com.example.playncode.SQLLessonsActivity;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

import org.hamcrest.Matcher;

/** Any of the ten "<Language> Lessons" screens (they use two different id styles). */
public class LessonListPage extends Page {

    public static Class<? extends Activity> activityFor(String language) {
        switch (language) {
            case "python": return PythonLessonsActivity.class;
            case "java": return JavaLessonsActivity.class;
            case "c": return CLessonsActivity.class;
            case "cpp": return CppLessonsActivity.class;
            case "javascript": return JavaScriptLessonsActivity.class;
            case "html": return HtmlLessonsActivity.class;
            case "css": return CssLessonsActivity.class;
            case "sql": return SQLLessonsActivity.class;
            case "php": return PhpLessonsActivity.class;
            case "kotlin": return KotlinLessonsActivity.class;
            default: throw new IllegalArgumentException(language);
        }
    }

    /** The lesson RecyclerView (recyclerLessons or recycler_lessons). */
    public static Matcher<View> list() {
        return allOf(isAssignableFrom(RecyclerView.class), isDisplayed());
    }

    public LessonListPage assertShown() { Waits.waitForView(list(), isDisplayed(), UI); return this; }
    public int count() { return ViewUtils.recyclerCount(list()); }
    public String title(int pos) {
        onView(list()).perform(scrollToPosition(pos));
        return ViewUtils.recyclerRowText(list(), pos, R.id.tvTitle);
    }
    /** Scrolls the row into view, lets the RecyclerView settle (a touch during a scroll only stops it), then taps it. */
    public void open(int pos) {
        onView(list()).perform(scrollToPosition(pos));
        Waits.until("lesson list stops scrolling", UI, () -> {
            final boolean[] idle = {false};
            onView(list()).check((v, e) -> idle[0] = ((RecyclerView) v).getScrollState() == RecyclerView.SCROLL_STATE_IDLE
                    && !((RecyclerView) v).hasPendingAdapterUpdates());
            return idle[0];
        });
        onView(list()).perform(actionOnItemAtPosition(pos, click()));
    }
    /** Back arrow: btnBack on most screens, btn_back on Kotlin/PHP/SQL. */
    public void back(String language) {
        boolean underscore = language.equals("kotlin") || language.equals("php") || language.equals("sql");
        tap(underscore ? R.id.btn_back : R.id.btnBack);
    }
}
