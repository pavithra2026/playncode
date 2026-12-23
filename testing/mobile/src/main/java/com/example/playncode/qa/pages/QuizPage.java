package com.example.playncode.qa.pages;

import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import com.example.playncode.R;
import com.example.playncode.qa.util.Waits;

public class QuizPage extends Page {
    public static final int[] OPTION_IDS = {R.id.btn1, R.id.btn2, R.id.btn3, R.id.btn4};

    public QuizPage waitForQuestion(String q) { Waits.waitForView(withId(R.id.tvQuestion), withText(q), NET); return this; }
    public QuizPage waitForCounter(String c) { Waits.waitForView(withId(R.id.tvActivityCount), withText(c), NET); return this; }
    /** Option letter A-D. */
    public void choose(String letter) { tap(OPTION_IDS[letter.charAt(0) - 'A']); }
    public QuizPage waitForResult() { Waits.waitForView(withId(R.id.layoutResult), isDisplayed(), 25_000); return this; }
    public String result() { return text(R.id.tvResult); }
    public String option(int i) { return text(OPTION_IDS[i]); }
    public String timer() { return text(R.id.tvTimer); }
    public void back() { tap(R.id.btnBack); }

    /** A wrong letter for the given correct one. */
    public static String wrong(String correct) { return "A".equalsIgnoreCase(correct) ? "B" : "A"; }
}
