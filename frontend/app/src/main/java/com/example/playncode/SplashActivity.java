package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.network.PrefManager;

public class SplashActivity extends AppCompatActivity {

    private static final long SPLASH_DELAY_MS = 2000; // 2 seconds
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);
    }

    @Override
    protected void onStart() {
        super.onStart();
        handler.postDelayed(() -> {
            startActivity(new Intent(this, nextScreen()));
            finish();
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
        }, SPLASH_DELAY_MS);
    }

    /** Logged in: Home. Onboarding already seen: Login. First start: onboarding. */
    private Class<?> nextScreen() {
        if (new PrefManager(this).isLoggedIn()) return HomeActivity.class;
        boolean onboardingDone = getSharedPreferences(OnboardingPage3Activity.PREFS, MODE_PRIVATE)
                .getBoolean(OnboardingPage3Activity.KEY_ONBOARDING_DONE, false);
        return onboardingDone ? LoginActivity.class : OnboardingActivity.class;
    }

    @Override
    protected void onStop() {
        handler.removeCallbacksAndMessages(null); // after leaving the app nothing may pop up
        super.onStop();
    }
}
