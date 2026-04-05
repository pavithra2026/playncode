package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.LoginResponse;
import com.example.playncode.model.User;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.example.playncode.network.PrefManager;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {

    private TextInputEditText etEmail, etPassword;
    private MaterialButton btnLogin;
    private ApiService apiService;
    private PrefManager prefManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        prefManager = new PrefManager(this);

        etEmail = findViewById(R.id.et_email);
        etPassword = findViewById(R.id.et_password);
        btnLogin = findViewById(R.id.btn_login);

        apiService = ApiClient.getClient().create(ApiService.class);

        // Back arrow
        findViewById(R.id.back_arrow).setOnClickListener(v -> finish());

        // Login button
        btnLogin.setOnClickListener(v -> loginUser());

        // 🔥 FORGOT PASSWORD → RESET PASSWORD PAGE
        findViewById(R.id.tv_forgot).setOnClickListener(v -> {
            Intent intent = new Intent(LoginActivity.this, ResetPasswordActivity.class);
            startActivity(intent);
        });

        // Sign up
        findViewById(R.id.tv_signup_link).setOnClickListener(v ->
                startActivity(new Intent(this, SignupActivity.class)));
    }

    private void loginUser() {

        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString().trim();

        if (email.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, "Please enter email and password", Toast.LENGTH_SHORT).show();
            return;
        }

        Call<LoginResponse> call = apiService.login(email, password);

        call.enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {

                if (response.isSuccessful() && response.body() != null) {

                    String message = response.body().getMessage();
                    if (message == null || message.isEmpty()) {
                        message = response.body().getStatus().equals("success")
                                ? "Login successful"
                                : "Login failed";
                    }

                    if ("success".equals(response.body().getStatus())) {

                        User user = response.body().getUser();
                        if (user != null) {
                            prefManager.saveUser(
                                    user.getId(),
                                    user.getName(),
                                    user.getEmail()
                            );
                        }

                        Toast.makeText(LoginActivity.this, message, Toast.LENGTH_SHORT).show();

                        Intent intent = new Intent(LoginActivity.this, HomeActivity.class);
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        startActivity(intent);

                    } else {
                        Toast.makeText(LoginActivity.this, message, Toast.LENGTH_SHORT).show();
                    }

                } else {
                    Toast.makeText(LoginActivity.this, "Server error", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                Toast.makeText(LoginActivity.this,
                        "Network error: " + t.getMessage(),
                        Toast.LENGTH_SHORT).show();
            }
        });
    }
}
