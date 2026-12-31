package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

/**
 * Onboarding page 1 — should open OnboardingDetailActivity (page 2)
 */
public class OnboardingActivity extends AppCompatActivity {

    private TextView btnSkip;
    private TextView btnGetStarted;
    private TextView tvSignIn;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_onboarding_single);

        btnSkip = findViewById(R.id.btn_skip);
        btnGetStarted = findViewById(R.id.btn_get_started);
        tvSignIn = findViewById(R.id.tv_sign_in);

        // Skip: go to auth check (or Main if you prefer)
        btnSkip.setOnClickListener(v -> {
            startActivity(new Intent(OnboardingActivity.this, HomeActivity.class));
            finish();
        });

        // Get Started: go to onboarding page 2 (do NOT mark onboarding done here)
        btnGetStarted.setOnClickListener(v -> {
            Intent i = new Intent(OnboardingActivity.this, OnboardingDetailActivity.class);
            startActivity(i);
            // optionally finish this activity if you don't want it on back stack:
            // finish();
        });

        tvSignIn.setOnClickListener(v -> {
            startActivity(new Intent(OnboardingActivity.this, LoginActivity.class));
            finish();
        });
    }
}
