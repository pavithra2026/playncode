package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class ProfilePage extends Page {
    public ProfilePage assertShown() { shows(R.id.profile_name); return this; }
    public String name() { return text(R.id.profile_name); }
    public String email() { return text(R.id.profile_email); }
    public void editProfile() { tap(R.id.row_edit_profile); }
    public void bookmarks() { tap(R.id.row_bookmarks); }
    public void settings() { tap(R.id.row_settings); }
    public void subscription() { tap(R.id.row_subscription); }
    public void signOut() { tap(R.id.btn_logout); }
    public void back() { tap(R.id.back_arrow); }
}
