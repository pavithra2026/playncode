package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class SignupPage extends Page {
    public SignupPage assertShown() { shows(R.id.btn_create); return this; }
    public SignupPage fill(String name, String email, String password, String confirm) {
        type(R.id.et_name, name);
        type(R.id.et_email, email);
        type(R.id.et_password, password);
        type(R.id.et_confirm_password, confirm);
        return this;
    }
    public void create() { tap(R.id.btn_create); }
    public void loginLink() { tap(R.id.tv_login_link); }
}
