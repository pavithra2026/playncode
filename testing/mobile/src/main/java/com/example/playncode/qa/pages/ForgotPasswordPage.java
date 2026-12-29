package com.example.playncode.qa.pages;

import com.example.playncode.R;

/** Forgot password, step 1 (email) and step 2 (6-digit code). */
public class ForgotPasswordPage extends Page {
    public ForgotPasswordPage assertShown() { shows(R.id.btnSendCode); return this; }
    public void sendCode(String email) {
        type(R.id.etEmail, email);
        tap(R.id.btnSendCode);
    }
    public void enterCode(String code) {
        shows(R.id.btnVerify);
        type(R.id.etCode, code);
        tap(R.id.btnVerify);
    }
}
