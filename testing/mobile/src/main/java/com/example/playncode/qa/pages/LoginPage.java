package com.example.playncode.qa.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.pressImeActionButton;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

import com.example.playncode.R;
import com.example.playncode.qa.util.ViewUtils;
import com.example.playncode.qa.util.Waits;

public class LoginPage extends Page {
    public LoginPage assertShown() { shows(R.id.btn_login); shows(R.id.et_email); return this; }
    public LoginPage email(String s) { type(R.id.et_email, s); return this; }
    public LoginPage password(String s) { type(R.id.et_password, s); return this; }
    public void submit() { tap(R.id.btn_login); }
    public void submitWithKeyboard() { onView(withId(R.id.et_password)).perform(pressImeActionButton()); }
    public void login(String email, String password) { email(email).password(password).submit(); }
    public void forgotPassword() { tap(R.id.tv_forgot); }
    public void signUp() { tap(R.id.tv_signup_link); }
    public void back() { tap(R.id.back_arrow); }
    public LoginPage assertEmailError(String msg) { Waits.waitForView(withId(R.id.til_email), ViewUtils.hasInputError(msg), UI); return this; }
    public LoginPage assertPasswordError(String msg) { Waits.waitForView(withId(R.id.til_password), ViewUtils.hasInputError(msg), UI); return this; }
}
