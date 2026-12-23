package com.example.playncode.qa.tests;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.closeSoftKeyboard;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Activity;

import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import com.example.playncode.HomeActivity;
import com.example.playncode.LibraryActivity;
import com.example.playncode.PythonLessonsActivity;
import com.example.playncode.R;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.LessonListPage;
import com.example.playncode.qa.pages.LibraryPage;
import com.example.playncode.qa.util.Activities;
import com.example.playncode.qa.util.SeedData;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Library ("Learning Path") and the ten lesson lists, checked against backend/seed. */
@RunWith(AndroidJUnit4.class)
public class LibraryTest extends BaseTest {
    private final LibraryPage library = new LibraryPage();
    private final LessonListPage list = new LessonListPage();

    private static final String[] HEADERS = {"Python Lessons", "Java Lessons", "C Lessons", "C++ Lessons",
            "JavaScript Lessons", "HTML Lessons", "CSS Lessons", "SQL Lessons", "PHP Lessons", "Kotlin Lessons"};

    private void openLibrary() {
        launch(LibraryActivity.class);
        library.assertShown();
    }

    /** Library tile -> correct lessons screen. */
    private void courseOpens(String course) {
        openLibrary();
        int i = LibraryPage.indexOf(course);
        library.open(i);
        Activities.waitFor(LessonListPage.activityFor(LibraryPage.LANGS[i]), UI);
    }

    /** Lesson list: header, count and every title in order equal the seed. */
    private void listMatchesSeed(String language) {
        int i = java.util.Arrays.asList(LibraryPage.LANGS).indexOf(language);
        launch(LessonListPage.activityFor(language));
        list.assertShown();
        Waits.waitForView(withText(HEADERS[i]), isDisplayed(), UI);
        int n = SeedData.count(language);
        assertEquals(language + " lesson count", n, list.count());
        for (int pos = 0; pos < n; pos++) {
            assertEquals(language + " lesson " + (pos + 1) + " title", SeedData.title(language, pos + 1), list.title(pos));
        }
    }

    @Test
    public void MOB_131_libraryShowsTenCoursesInOrder() {
        openLibrary();
        assertEquals(10, library.count());
        for (int i = 0; i < 10; i++) assertEquals(LibraryPage.COURSES[i], library.title(i));
    }

    @Test
    public void MOB_132_libraryLessonCountsMatchSeed() {
        openLibrary();
        for (int i = 0; i < 10; i++) {
            assertEquals(LibraryPage.COURSES[i] + " label", SeedData.count(LibraryPage.LANGS[i]) + " Lessons", library.lessonsLabel(i));
        }
    }

    @Test
    public void MOB_133_libraryUsesTwoColumnGrid() {
        openLibrary();
        final int[] span = {0};
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Activity a = Activities.resumedOnMain();
            RecyclerView rv = a.findViewById(R.id.recycler_view);
            span[0] = ((GridLayoutManager) rv.getLayoutManager()).getSpanCount();
        });
        assertEquals(2, span[0]);
    }

    @Test
    public void MOB_134_homeCategoryCountsMatchSeed() {
        launch(HomeActivity.class);
        for (String lang : new String[]{"python", "java", "c", "cpp"}) {
            Waits.waitForView(withText(SeedData.count(lang) + " lessons"), isDisplayed(), UI);
        }
    }

    @Test
    public void MOB_135_lessonSearchFiltersList() {
        launch(PythonLessonsActivity.class);
        list.assertShown();
        onView(withId(R.id.etSearch)).perform(replaceText("Loops"), closeSoftKeyboard());
        assertTrue("Typing 'Loops' in the search box should leave 1 lesson (list shows " + list.count() + ")",
                Waits.becomes(3000, () -> list.count() == 1));
    }

    @Test public void MOB_136_libraryCoursePythonOpens() { courseOpens("Python"); }
    @Test public void MOB_137_libraryCourseJavaOpens() { courseOpens("Java"); }
    @Test public void MOB_138_libraryCourseCOpens() { courseOpens("C"); }
    @Test public void MOB_139_libraryCourseCppOpens() { courseOpens("C++"); }
    @Test public void MOB_140_libraryCourseJavaScriptOpens() { courseOpens("JavaScript"); }
    @Test public void MOB_141_libraryCourseHtmlOpens() { courseOpens("HTML"); }
    @Test public void MOB_142_libraryCourseCssOpens() { courseOpens("CSS"); }
    @Test public void MOB_143_libraryCourseSqlOpens() { courseOpens("SQL"); }
    @Test public void MOB_144_libraryCoursePhpOpens() { courseOpens("PHP"); }
    @Test public void MOB_145_libraryCourseKotlinOpens() { courseOpens("Kotlin"); }

    @Test public void MOB_146_lessonListPythonMatchesSeed() { listMatchesSeed("python"); }
    @Test public void MOB_147_lessonListJavaMatchesSeed() { listMatchesSeed("java"); }
    @Test public void MOB_148_lessonListCMatchesSeed() { listMatchesSeed("c"); }
    @Test public void MOB_149_lessonListCppMatchesSeed() { listMatchesSeed("cpp"); }
    @Test public void MOB_150_lessonListJavaScriptMatchesSeed() { listMatchesSeed("javascript"); }
    @Test public void MOB_151_lessonListHtmlMatchesSeed() { listMatchesSeed("html"); }
    @Test public void MOB_152_lessonListCssMatchesSeed() { listMatchesSeed("css"); }
    @Test public void MOB_153_lessonListSqlMatchesSeed() { listMatchesSeed("sql"); }
    @Test public void MOB_154_lessonListPhpMatchesSeed() { listMatchesSeed("php"); }
    @Test public void MOB_155_lessonListKotlinMatchesSeed() { listMatchesSeed("kotlin"); }
}
