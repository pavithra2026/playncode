package com.example.playncode;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class OnboardingPage3Activity extends AppCompatActivity {

    static final String PREFS = "app_prefs";
    static final String KEY_ONBOARDING_DONE = "onboarding_done";

    private TextView btnFinish;
    private TextView btnSkip;
    private ImageView btnBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.item_onboarding_page3); // your page3 layout

        btnFinish = findViewById(R.id.btn_next); // or btn_finish in layout
        btnSkip = findViewById(R.id.btn_skip);
        btnBack = findViewById(R.id.btn_back);

        btnBack.setOnClickListener(v -> finish()); // go back to page2

        btnSkip.setOnClickListener(v -> {
            // If user skips at final page, still mark done and proceed
            markDoneAndOpenMain();
        });

        findViewById(R.id.tv_sign_in).setOnClickListener(v -> markDoneAndOpenMain());

        btnFinish.setOnClickListener(v -> {
            markDoneAndOpenMain();
        });
    }

    private void markDoneAndOpenMain() {
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        prefs.edit().putBoolean(KEY_ONBOARDING_DONE, true).apply();

        Intent i = new Intent(OnboardingPage3Activity.this, LoginActivity.class);
        // clear onboarding from back stack
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(i);
    }
}
