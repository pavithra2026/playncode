package com.example.playncode;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.network.PrefManager;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.switchmaterial.SwitchMaterial;

public class SettingsActivity extends AppCompatActivity {

    private static final String PREFS = "settings_prefs";
    private static final String KEY_SOUND = "sound_effect";
    private static final String KEY_HAPTIC = "haptic_feedback";

    private SwitchMaterial switchSound, switchHaptic;
    private SharedPreferences prefs;


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);

        // header back
        View backArrow = findViewById(R.id.back_arrow);
        if (backArrow != null) {
            backArrow.setOnClickListener(v -> finish());
        }

        // switches
        switchSound = findViewById(R.id.switch_sound);
        switchHaptic = findViewById(R.id.switch_haptic);

        // load stored values
        if (switchSound != null) {
            switchSound.setChecked(prefs.getBoolean(KEY_SOUND, true));
        }
        if (switchHaptic != null) {
            switchHaptic.setChecked(prefs.getBoolean(KEY_HAPTIC, true));
        }

        CompoundButton.OnCheckedChangeListener listener = (buttonView, isChecked) -> {
            SharedPreferences.Editor e = prefs.edit();
            if (buttonView.getId() == R.id.switch_sound) {
                e.putBoolean(KEY_SOUND, isChecked);
            } else if (buttonView.getId() == R.id.switch_haptic) {
                e.putBoolean(KEY_HAPTIC, isChecked);
            }
            e.apply();
        };

        if (switchSound != null) {
            switchSound.setOnCheckedChangeListener(listener);
        }
        if (switchHaptic != null) {
            switchHaptic.setOnCheckedChangeListener(listener);
        }

        // clickable rows
        View rowClearData = findViewById(R.id.row_clear_data);
        if (rowClearData != null) {
            rowClearData.setOnClickListener(v -> {
                new PrefManager(this).logout(); // stored user and session
                if (switchSound != null) switchSound.setChecked(true);
                if (switchHaptic != null) switchHaptic.setChecked(true);
                prefs.edit().clear().apply();
                Toast.makeText(this, "Local data cleared", Toast.LENGTH_SHORT).show();
            });
        }

        View rowLicenses = findViewById(R.id.row_licenses);
        if (rowLicenses != null) {
            rowLicenses.setOnClickListener(v ->
                    Toast.makeText(this, "Licenses clicked", Toast.LENGTH_SHORT).show()
            );
        }

        View rowCredits = findViewById(R.id.row_credits);
        if (rowCredits != null) {
            rowCredits.setOnClickListener(v ->
                    Toast.makeText(this, "Credits clicked", Toast.LENGTH_SHORT).show()
            );
        }

        // check if row_subscription exists in XML before setting listener
        View subRow = findViewById(R.id.row_subscription);
        if (subRow != null) {
            subRow.setOnClickListener(v ->
                    startActivity(new Intent(this, SubscriptionActivity.class))
            );
        }


        // logout MaterialButton (same style used on profile)
        Button btnLogout = findViewById(R.id.btn_logout);
        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                // implement logout (clear session/token and navigate to login)
                Toast.makeText(this, "Logged out", Toast.LENGTH_SHORT).show();
                // Example:
                startActivity(new Intent(this, LogoutActivity.class));
                // finishAffinity();
            });
        }

        // optional version text (set dynamically)
        TextView versionTv = findViewById(R.id.version_text);
        if (versionTv != null) {
            versionTv.setText("Version 1.0.0");
        }

        // bottom navigation wiring (reuse your ids)
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav != null) {
            bottomNav.setSelectedItemId(R.id.nav_profile); // highlight appropriate item
            bottomNav.setOnItemSelectedListener(item -> {
                int id = item.getItemId();
                if (id == R.id.nav_home) {
                    Intent intent = new Intent(this, HomeActivity.class);
                    intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    startActivity(intent);
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_library) {
                    startActivity(new Intent(this, LibraryActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_profile) {
                    startActivity(new Intent(this, ProfileActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_facts) {
                    startActivity(new Intent(this, FactsChatActivity.class));
                    overridePendingTransition(0, 0);
                    return true;
                }
                return false;
            });
        }
    }
}
