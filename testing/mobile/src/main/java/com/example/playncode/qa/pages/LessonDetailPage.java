package com.example.playncode.qa.pages;

import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import com.example.playncode.R;
import com.example.playncode.qa.util.Waits;

public class LessonDetailPage extends Page {
    public LessonDetailPage waitForTitle(String title) { Waits.waitForView(withId(R.id.tv_title), withText(title), NET); return this; }
    public String badge() { return text(R.id.tv_lesson_badge); }
    public String title() { return text(R.id.tv_title); }
    public String description() { return text(R.id.tv_desc); }
    public String content() { return text(R.id.tv_content); }
    public String code() { return text(R.id.tv_code_block); }
    public void takeQuiz() { tap(R.id.card_quiz); }
    public void next() { tap(R.id.btn_next); }
    public void back() { tap(R.id.btn_back); }
}
