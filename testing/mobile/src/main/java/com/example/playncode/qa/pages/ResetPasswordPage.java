package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class ResetPasswordPage extends Page {
    public ResetPasswordPage assertShown() { shows(R.id.btnReset); return this; }
    public ResetPasswordPage fill(String email, String pass, String confirm) {
        type(R.id.etEmail, email);
        type(R.id.etPassword, pass);
        type(R.id.etConfirmPassword, confirm);
        return this;
    }
    public void reset() { tap(R.id.btnReset); }
    public void signIn() { tap(R.id.tv_sign_in); }
    public void back() { tap(R.id.btnBack); }
}
