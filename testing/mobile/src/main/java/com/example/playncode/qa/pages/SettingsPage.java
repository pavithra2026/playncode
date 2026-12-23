package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class SettingsPage extends Page {
    public SettingsPage assertShown() { shows(R.id.switch_sound); return this; }
    public void toggleSound() { tap(R.id.switch_sound); }
    public void toggleHaptic() { tap(R.id.switch_haptic); }
    public void clearData() { tap(R.id.row_clear_data); }
    public void licenses() { tap(R.id.row_licenses); }
    public void credits() { tap(R.id.row_credits); }
    public void signOut() { tap(R.id.btn_logout); }
    public void back() { tap(R.id.back_arrow); }
}
