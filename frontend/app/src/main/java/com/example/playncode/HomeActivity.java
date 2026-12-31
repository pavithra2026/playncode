package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.example.playncode.network.PrefManager;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.button.MaterialButton;

public class HomeActivity extends AppCompatActivity {

    private BottomNavigationView bottomNavigation;
    private MaterialButton btnStart;
    private android.view.View ivProfile;
    private CardView cardQuickRound;
    private TextView tvGreeting;
    private PrefManager prefManager;

    // Language cards
    private CardView cardPython;
    private CardView cardJava;
    private CardView cardC;
    private CardView cardCpp;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_home);

        prefManager = new PrefManager(this);

        // Initialize views
        initializeViews();

        // Display user name from database/preferences
        tvGreeting.setText("Hi, " + prefManager.getUserName());

        // Setup Bottom Navigation
        setupBottomNavigation();

        // Setup Click Listeners
        setupClickListeners();
    }

    private void initializeViews() {
        bottomNavigation = findViewById(R.id.bottom_navigation);
        btnStart = findViewById(R.id.btn_start);
        ivProfile = findViewById(R.id.iv_profile);
        cardQuickRound = findViewById(R.id.card_quick_round);
        tvGreeting = findViewById(R.id.tv_greeting);

        // Language cards
        cardPython = findViewById(R.id.card_python);
        cardJava = findViewById(R.id.card_java);
        cardC = findViewById(R.id.card_c);
        cardCpp = findViewById(R.id.card_cpp);
    }

    private void setupBottomNavigation() {
        if (bottomNavigation != null) {
            // Set Home as selected by default
            bottomNavigation.setSelectedItemId(R.id.nav_home);

            // Handle navigation item clicks
            bottomNavigation.setOnItemSelectedListener(item -> {
                int itemId = item.getItemId();

                if (itemId == R.id.nav_home) {
                    return true;
                } else if (itemId == R.id.nav_library) {
                    startActivity(new Intent(this, LibraryActivity.class));
                    return true;
                } else if (itemId == R.id.nav_profile) {
                    startActivity(new Intent(this, ProfileActivity.class));
                    return true;
                } else if (itemId == R.id.nav_facts) {
                    startActivity(new Intent(this, FactsChatActivity.class));
                    return true;
                }

                return false;
            });
        }
    }

    private void setupClickListeners() {

        // Profile icon
        if (ivProfile != null) {
            ivProfile.setOnClickListener(v -> {
                startActivity(new Intent(this, ProfileActivity.class));
            });
        }

        // Start Quick Round button
        if (btnStart != null) {
            btnStart.setOnClickListener(v -> {
                Toast.makeText(this, "Starting Python Quick Round!", Toast.LENGTH_SHORT).show();
            });
        }

        // Quick Round card click
        if (cardQuickRound != null) {
            cardQuickRound.setOnClickListener(v -> {
                startActivity(new Intent(this, FactsChatActivity.class));
            });
        }

        // Language card clicks
        if (cardPython != null) {
            cardPython.setOnClickListener(v -> {
                startActivity(new Intent(this, PythonLessonsActivity.class));
            });
        }

        if (cardJava != null) {
            cardJava.setOnClickListener(v -> {
                startActivity(new Intent(this, JavaLessonsActivity.class));
            });
        }

        if (cardC != null) {
            cardC.setOnClickListener(v -> {
                startActivity(new Intent(this, CLessonsActivity.class));
            });
        }

        if (cardCpp != null) {
            cardCpp.setOnClickListener(v -> {
                startActivity(new Intent(this, CppLessonsActivity.class));
            });
        }
    }
}
