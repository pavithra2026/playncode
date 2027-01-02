package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.network.PrefManager;
import com.google.android.material.bottomnavigation.BottomNavigationView;

public class ProfileActivity extends AppCompatActivity {

    ImageView avatar;
    TextView nameTv, emailTv;
    Button logoutBtn;
    PrefManager prefManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        prefManager = new PrefManager(this);


        avatar = findViewById(R.id.profile_avatar);
        nameTv = findViewById(R.id.profile_name);
        emailTv = findViewById(R.id.profile_email);
        logoutBtn = findViewById(R.id.btn_logout);

        avatar.setImageResource(R.drawable.ic_profile_avatar); // placeholder

        ImageView back = findViewById(R.id.back_arrow);
        back.setOnClickListener(v -> finish());

        findViewById(R.id.row_edit_profile).setOnClickListener(v ->
                startActivity(new Intent(this, EditProfileActivity.class))
        );

        findViewById(R.id.row_bookmarks).setOnClickListener(v ->
                startActivity(new Intent(this, BookmarksActivity.class))
        );

        findViewById(R.id.row_settings).setOnClickListener(v ->
                startActivity(new Intent(this, SettingsActivity.class))
        );
        findViewById(R.id.row_subscription).setOnClickListener(v -> {
            startActivity(new Intent(ProfileActivity.this, SubscriptionActivity.class));
        });


        logoutBtn.setOnClickListener(v -> {
            prefManager.logout(); // Clear session
            Intent intent = new Intent(this, LoginActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
        });

        // bottom navigation wiring
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav != null) {
            bottomNav.setSelectedItemId(R.id.nav_profile);
            bottomNav.setOnItemSelectedListener(item -> {
                int id = item.getItemId();
                if (id == R.id.nav_home) {
                    startActivity(new Intent(this, HomeActivity.class));
                    overridePendingTransition(0, 0);
                    return true;
                } else if (id == R.id.nav_library) {
                    startActivity(new Intent(this, LibraryActivity.class));
                    overridePendingTransition(0, 0);
                    return true;
                } else if (id == R.id.nav_profile) {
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

    @Override
    protected void onResume() {
        super.onResume();
        // Here, not in onCreate, so changes made in Edit Profile show at once
        nameTv.setText(prefManager.getUserName());
        emailTv.setText(prefManager.getUserEmail());
    }
}
