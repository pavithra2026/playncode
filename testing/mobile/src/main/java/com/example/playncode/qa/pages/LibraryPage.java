package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.contrib.RecyclerViewActions.actionOnItemAtPosition;
import static androidx.test.espresso.contrib.RecyclerViewActions.scrollToPosition;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.action.ViewActions.click;

import com.example.playncode.R;
import com.example.playncode.qa.util.ViewUtils;

public class LibraryPage extends Page {
    public static final String[] COURSES = {"Python", "Java", "C", "C++", "JavaScript", "HTML", "CSS", "SQL", "PHP", "Kotlin"};
    public static final String[] LANGS = {"python", "java", "c", "cpp", "javascript", "html", "css", "sql", "php", "kotlin"};

    public LibraryPage assertShown() { showsText(R.id.title_text, "Learning Path"); shows(R.id.recycler_view); return this; }
    public int count() { return ViewUtils.recyclerCount(withId(R.id.recycler_view)); }
    public String title(int pos) {
        onView(withId(R.id.recycler_view)).perform(scrollToPosition(pos));
        return ViewUtils.recyclerRowText(withId(R.id.recycler_view), pos, R.id.course_title);
    }
    public String lessonsLabel(int pos) {
        onView(withId(R.id.recycler_view)).perform(scrollToPosition(pos));
        return ViewUtils.recyclerRowText(withId(R.id.recycler_view), pos, R.id.course_lessons);
    }
    public void open(int pos) {
        onView(withId(R.id.recycler_view)).perform(actionOnItemAtPosition(pos, click()));
    }
    public static int indexOf(String course) {
        for (int i = 0; i < COURSES.length; i++) if (COURSES[i].equals(course)) return i;
        throw new IllegalArgumentException(course);
    }
}
