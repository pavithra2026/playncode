package com.example.playncode;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.CompoundButton;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.checkbox.MaterialCheckBox;

public class LogoutActivity extends AppCompatActivity {

    private static final String PREFS = "settings_prefs";
    private static final String KEY_KEEP_LOCAL = "keep_local_on_logout"; // optional

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_logout);

        MaterialCheckBox cbDelete = findViewById(R.id.cb_delete_local);
        MaterialButton btnLogout = findViewById(R.id.btn_logout);
        MaterialButton btnCancel = findViewById(R.id.btn_cancel);
        TextView tvVersion = findViewById(R.id.version_text);

        // load last preference (optional)
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        boolean keepLocal = prefs.getBoolean(KEY_KEEP_LOCAL, false);
        cbDelete.setChecked(keepLocal);

        cbDelete.setOnCheckedChangeListener((CompoundButton buttonView, boolean isChecked) -> {
            // save the user's preference (optional)
            prefs.edit().putBoolean(KEY_KEEP_LOCAL, isChecked).apply();
        });

        btnLogout.setOnClickListener(v -> {
            boolean deleteLocal = cbDelete.isChecked();

            // 1) If deleteLocal is true, clear local data (cache, DB, prefs) - implement as needed
            if (deleteLocal) {
                // example: clear app SharedPreferences
                getApplicationContext().getSharedPreferences("user_prefs", MODE_PRIVATE).edit().clear().apply();
                // TODO: clear DBs / files if required
            }

            // 2) Perform real logout (clear tokens, navigate to LoginActivity)
            // This is placeholder behavior — replace with your real auth logout code
            // Example:
            // AuthManager.getInstance().logout();
            Toast.makeText(this, "Logged out", Toast.LENGTH_SHORT).show();

            // Navigate to Login screen (replace LoginActivity with your class)
            Intent i = new Intent(this, LoginActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(i);
            finish();
        });

        btnCancel.setOnClickListener(v -> {
            // simply finish this screen and return
            finish();
        });

        // set version text programmatically (optional)
        tvVersion.setText("Version 1.0.0");
    }
}
