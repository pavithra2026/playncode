package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class OnboardingDetailActivity extends AppCompatActivity {

    private TextView btnNext;
    private TextView btnSkip;
    private TextView btnBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_onboarding_detail); // your page2 layout

        btnNext = findViewById(R.id.btn_next);   // Next button id in your layout
        btnSkip = findViewById(R.id.btn_skip);
        btnBack = findViewById(R.id.btn_back);

        btnBack.setOnClickListener(v -> finish()); // go back to page1

        btnSkip.setOnClickListener(v -> {
            startActivity(new Intent(OnboardingDetailActivity.this, HomeActivity.class));
            finishAffinity();
        });

        findViewById(R.id.tv_sign_in).setOnClickListener(v -> {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
        });

        btnNext.setOnClickListener(v -> {
            // go to page 3
            startActivity(new Intent(OnboardingDetailActivity.this, OnboardingPage3Activity.class)); // stays open so Back on page 3 returns here
        });
    }
}
