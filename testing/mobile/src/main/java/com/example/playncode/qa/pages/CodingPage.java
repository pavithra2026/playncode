package com.example.playncode.qa.pages;

import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import com.example.playncode.R;
import com.example.playncode.qa.util.Waits;

public class CodingPage extends Page {
    public CodingPage waitForInstruction(String s) { Waits.waitForView(withId(R.id.tvInstruction), withText(s), NET); return this; }
    public String instruction() { return text(R.id.tvInstruction); }
    public String expected() { return text(R.id.tvExpectedOutput); }
    public String code() { return text(R.id.etCode); }
    public String output() { return text(R.id.tvOutput); }
    public CodingPage code(String s) { type(R.id.etCode, s); return this; }
    public void run() { tap(R.id.btnSubmit); }
    public void back() { tap(R.id.btnBack); }
}
