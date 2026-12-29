package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.util.Patterns;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

/** Step 1: ask for the email and send the code to it. */
public class ForgotPasswordActivity extends PasswordResetScreen {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        TextInputLayout tilEmail = findViewById(R.id.tilEmail);
        TextInputEditText etEmail = findViewById(R.id.etEmail);
        MaterialButton btnSend = findViewById(R.id.btnSendCode);

        if (savedInstanceState == null) etEmail.setText(getIntent().getStringExtra(EXTRA_EMAIL));
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        findViewById(R.id.tv_sign_in).setOnClickListener(v -> finish());
        submitOnDone(etEmail, btnSend);

        btnSend.setOnClickListener(v -> {
            String email = etEmail.getText().toString().trim();
            if (!check(tilEmail, Patterns.EMAIL_ADDRESS.matcher(email).matches(), "Please enter a valid email address")) return;

            send(api.sendResetCode(email), btnSend, "Sending…", body -> {
                toast(body.getMessage());
                startActivity(new Intent(this, VerifyCodeActivity.class).putExtra(EXTRA_EMAIL, email));
            });
        });
    }
}
