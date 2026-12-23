package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class EditProfilePage extends Page {
    public EditProfilePage assertShown() { shows(R.id.btn_save); return this; }
    public String name() { return text(R.id.et_name); }
    public String email() { return text(R.id.et_email); }
    public String bio() { return text(R.id.et_bio); }
    public EditProfilePage name(String s) { type(R.id.et_name, s); return this; }
    public EditProfilePage email(String s) { type(R.id.et_email, s); return this; }
    public EditProfilePage bio(String s) { type(R.id.et_bio, s); return this; }
    public void save() { tap(R.id.btn_save); }
    public void cancel() { tap(R.id.btn_cancel); }
    public void back() { tap(R.id.back_arrow); }
}
