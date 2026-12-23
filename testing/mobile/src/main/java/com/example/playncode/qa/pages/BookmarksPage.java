package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.contrib.RecyclerViewActions.actionOnItemAtPosition;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

import com.example.playncode.R;
import com.example.playncode.qa.util.ViewUtils;

public class BookmarksPage extends Page {
    public BookmarksPage assertShown() { shows(R.id.recycler_view_bookmarks); return this; }
    public int count() { return ViewUtils.recyclerCount(withId(R.id.recycler_view_bookmarks)); }
    public BookmarksPage search(String s) { type(R.id.search_input, s); return this; }
    public void chip(int chipId) { tap(chipId); }
    public void open(int pos) { onView(withId(R.id.recycler_view_bookmarks)).perform(actionOnItemAtPosition(pos, click())); }
    public void back() { tap(R.id.back_arrow); }
}
