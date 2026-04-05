package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.ResetPasswordResponse;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ResetPasswordActivity extends AppCompatActivity {

    EditText etEmail, etPassword, etConfirmPassword;
    Button btnReset;
    ImageView btnBack;
    TextView tvSignIn;

    ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_reset_password);

        etEmail = findViewById(R.id.etEmail);
        etPassword = findViewById(R.id.etPassword);
        etConfirmPassword = findViewById(R.id.etConfirmPassword);
        btnReset = findViewById(R.id.btnReset);
        btnBack = findViewById(R.id.btnBack);
        tvSignIn = findViewById(R.id.tv_sign_in);

        apiService = ApiClient.getClient().create(ApiService.class);

        btnBack.setOnClickListener(v -> finish());

        btnReset.setOnClickListener(v -> resetPassword());

        tvSignIn.setOnClickListener(v -> {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
        });
    }

    private void resetPassword() {

        String email = etEmail.getText().toString().trim();
        String pass = etPassword.getText().toString().trim();
        String confirm = etConfirmPassword.getText().toString().trim();

        if (email.isEmpty() || pass.isEmpty() || confirm.isEmpty()) {
            Toast.makeText(this, "All fields are required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!pass.equals(confirm)) {
            Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            return;
        }

        Call<ResetPasswordResponse> call =
                apiService.resetPassword(email, pass);

        call.enqueue(new Callback<ResetPasswordResponse>() {
            @Override
            public void onResponse(Call<ResetPasswordResponse> call,
                                   Response<ResetPasswordResponse> response) {

                if (response.isSuccessful() && response.body() != null) {

                    if ("success".equals(response.body().getStatus())) {

                        Toast.makeText(
                                ResetPasswordActivity.this,
                                "Password updated. Please login.",
                                Toast.LENGTH_SHORT
                        ).show();

                        startActivity(new Intent(
                                ResetPasswordActivity.this,
                                LoginActivity.class
                        ));
                        finish();

                    } else {
                        Toast.makeText(
                                ResetPasswordActivity.this,
                                response.body().getMessage(),
                                Toast.LENGTH_SHORT
                        ).show();
                    }
                } else {
                    Toast.makeText(
                            ResetPasswordActivity.this,
                            "Server error",
                            Toast.LENGTH_SHORT
                    ).show();
                }
            }

            @Override
            public void onFailure(Call<ResetPasswordResponse> call, Throwable t) {
                Toast.makeText(
                        ResetPasswordActivity.this,
                        "Network error",
                        Toast.LENGTH_SHORT
                ).show();
            }
        });
    }
}
