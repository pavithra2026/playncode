package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.SystemClock;
import android.widget.TextView;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

/** Step 2: check the 6-digit code from the email. */
public class VerifyCodeActivity extends PasswordResetScreen {

    private static final long RESEND_WAIT_MS = 60_000; // same limit as the server
    private static final String STATE_RESEND_AT = "resend_at";

    private TextView tvResend;
    private CountDownTimer timer;
    private long resendAt;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_verify_code);

        String email = getIntent().getStringExtra(EXTRA_EMAIL);
        TextInputLayout tilCode = findViewById(R.id.tilCode);
        TextInputEditText etCode = findViewById(R.id.etCode);
        MaterialButton btnVerify = findViewById(R.id.btnVerify);
        tvResend = findViewById(R.id.tvResend);

        ((TextView) findViewById(R.id.tvSubtitle)).setText(
                "Enter the 6-digit code we sent to\n" + email + "\nIt works for 10 minutes. Check your spam folder too.");
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        submitOnDone(etCode, btnVerify);

        btnVerify.setOnClickListener(v -> {
            String code = etCode.getText().toString();
            if (!check(tilCode, code.length() == 6, "Please enter all 6 digits")) return;

            send(api.verifyResetCode(email, code), btnVerify, "Checking…", body -> {
                startActivity(new Intent(this, ResetPasswordActivity.class)
                        .putExtra(EXTRA_EMAIL, email)
                        .putExtra(EXTRA_RESET_TOKEN, body.getResetToken()));
                finish(); // the code is used up: Back returns to the email screen
            });
        });

        tvResend.setOnClickListener(v -> send(api.sendResetCode(email), btnVerify, "Sending…", body -> {
            etCode.setText("");
            toast(body.getMessage());
            startResendWait(SystemClock.elapsedRealtime() + RESEND_WAIT_MS);
        }));

        startResendWait(savedInstanceState != null
                ? savedInstanceState.getLong(STATE_RESEND_AT)
                : SystemClock.elapsedRealtime() + RESEND_WAIT_MS);
    }

    private void startResendWait(long until) {
        resendAt = until;
        if (timer != null) timer.cancel();
        tvResend.setEnabled(false);
        tvResend.setTextColor(0xFF64748B);
        timer = new CountDownTimer(Math.max(0, until - SystemClock.elapsedRealtime()), 1000) {
            @Override
            public void onTick(long left) {
                tvResend.setText("Send a new code in " + (left / 1000 + 1) + "s");
            }

            @Override
            public void onFinish() {
                tvResend.setText("Send a new code");
                tvResend.setTextColor(0xFF007F6E);
                tvResend.setEnabled(true);
            }
        }.start();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putLong(STATE_RESEND_AT, resendAt);
    }

    @Override
    protected void onDestroy() {
        timer.cancel();
        super.onDestroy();
    }
}
