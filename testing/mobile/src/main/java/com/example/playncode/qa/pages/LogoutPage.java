package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class LogoutPage extends Page {
    public LogoutPage assertShown() { shows(R.id.logout_title); return this; }
    public void deleteLocalCheckbox() { tap(R.id.cb_delete_local); }
    public void logout() { tap(R.id.btn_logout); }
    public void cancel() { tap(R.id.btn_cancel); }
    public void back() { tap(R.id.back_arrow); }
}
