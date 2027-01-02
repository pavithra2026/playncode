package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.util.Patterns;
import android.view.inputmethod.EditorInfo;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.LoginResponse;
import com.example.playncode.model.User;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.example.playncode.network.PrefManager;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {

    private TextInputEditText etEmail, etPassword;
    private TextInputLayout tilEmail, tilPassword;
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
        tilEmail = findViewById(R.id.til_email);
        tilPassword = findViewById(R.id.til_password);

        // Clear field errors as soon as the user edits
        etEmail.setOnFocusChangeListener((v, hasFocus) -> { if (hasFocus) clearError(tilEmail); });
        etPassword.setOnFocusChangeListener((v, hasFocus) -> { if (hasFocus) clearError(tilPassword); });

        // Keyboard "Done" on password submits the form
        etPassword.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                loginUser();
                return true;
            }
            return false;
        });

        apiService = ApiClient.getClient().create(ApiService.class);

        // Back arrow
        findViewById(R.id.back_arrow).setOnClickListener(v -> finish());

        // Login button
        btnLogin.setOnClickListener(v -> loginUser());

        // Forgot password: email -> 6-digit code -> new password
        findViewById(R.id.tv_forgot).setOnClickListener(v -> {
            Intent intent = new Intent(this, ForgotPasswordActivity.class);
            intent.putExtra(ForgotPasswordActivity.EXTRA_EMAIL, etEmail.getText().toString().trim());
            startActivity(intent);
        });

        // Sign up
        findViewById(R.id.tv_signup_link).setOnClickListener(v ->
                startActivity(new Intent(this, SignupActivity.class)));
    }

    private void loginUser() {

        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString().trim();

        clearError(tilEmail);
        clearError(tilPassword);
        boolean valid = true;
        if (email.isEmpty()) {
            tilEmail.setError("Please enter your email");
            valid = false;
        } else if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            tilEmail.setError("Please enter a valid email address");
            valid = false;
        }
        if (password.isEmpty()) {
            tilPassword.setError("Please enter your password");
            valid = false;
        }
        if (!valid) return;

        setLoading(true);

        Call<LoginResponse> call = apiService.login(email, password);

        call.enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                setLoading(false);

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
                    Toast.makeText(LoginActivity.this, response.code() == 429
                            ? "Too many attempts. Please wait and try again." : "Server error", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                setLoading(false);
                Toast.makeText(LoginActivity.this,
                        "Can't reach the server. Check your connection and try again.",
                        Toast.LENGTH_LONG).show();
            }
        });
    }

    private void setLoading(boolean loading) {
        btnLogin.setEnabled(!loading);
        btnLogin.setText(loading ? "Logging in…" : "Login");
        etEmail.setEnabled(!loading);
        etPassword.setEnabled(!loading);
    }

    private void clearError(TextInputLayout til) {
        til.setError(null);
        til.setErrorEnabled(false); // collapse the reserved error space
    }
}
