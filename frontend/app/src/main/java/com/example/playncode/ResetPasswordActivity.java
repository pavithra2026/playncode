package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

/** Step 3: choose the new password, using the token from the verified code. */
public class ResetPasswordActivity extends PasswordResetScreen {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_reset_password);

        TextInputLayout tilPassword = findViewById(R.id.tilPassword);
        TextInputLayout tilConfirm = findViewById(R.id.tilConfirmPassword);
        TextInputEditText etPassword = findViewById(R.id.etPassword);
        TextInputEditText etConfirm = findViewById(R.id.etConfirmPassword);
        MaterialButton btnReset = findViewById(R.id.btnReset);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        findViewById(R.id.tv_sign_in).setOnClickListener(v -> openLogin());
        submitOnDone(etConfirm, btnReset);

        btnReset.setOnClickListener(v -> {
            String password = etPassword.getText().toString().trim(); // Login trims it too
            String confirm = etConfirm.getText().toString().trim();
            boolean longEnough = check(tilPassword, password.length() >= 6, "Password must be at least 6 characters");
            boolean same = check(tilConfirm, password.equals(confirm), "Passwords do not match");
            if (!longEnough || !same) return;

            send(api.resetPassword(getIntent().getStringExtra(EXTRA_EMAIL),
                    getIntent().getStringExtra(EXTRA_RESET_TOKEN), password), btnReset, "Saving…", body -> {
                toast("Password changed. Please log in.");
                openLogin();
            });
        });
    }

    /** Back to the existing login screen, closing the reset screens on top of it. */
    private void openLogin() {
        startActivity(new Intent(this, LoginActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP));
        finish();
    }
}
