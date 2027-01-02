package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.RegisterResponse;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SignupActivity extends AppCompatActivity {

    private TextInputEditText etName, etEmail, etPassword, etConfirmPassword;
    private MaterialButton btnCreate;
    private ApiService apiService;
    private TextView tvLoginLink;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_signup);

        etName = findViewById(R.id.et_name);
        etEmail = findViewById(R.id.et_email);
        etPassword = findViewById(R.id.et_password);
        etConfirmPassword = findViewById(R.id.et_confirm_password);
        btnCreate = findViewById(R.id.btn_create);
        tvLoginLink = findViewById(R.id.tv_login_link);

        apiService = ApiClient.getClient().create(ApiService.class);

        btnCreate.setOnClickListener(v -> signupUser());

        // Redirect to Login screen
        tvLoginLink.setOnClickListener(v -> {
            startActivity(new Intent(SignupActivity.this, LoginActivity.class));
            finish();
        });
    }

    private void signupUser() {

        String name = etName.getText().toString().trim();
        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString().trim();
        String confirmPassword = etConfirmPassword.getText().toString().trim();

        if (name.isEmpty() || email.isEmpty() || password.isEmpty() || confirmPassword.isEmpty()) {
            Toast.makeText(this, "All fields are required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!password.equals(confirmPassword)) {
            Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            return;
        }

        btnCreate.setEnabled(false); // one tap, one account

        Call<RegisterResponse> call =
                apiService.register(name, email, password);

        call.enqueue(new Callback<RegisterResponse>() {
            @Override
            public void onResponse(Call<RegisterResponse> call,
                                   Response<RegisterResponse> response) {
                btnCreate.setEnabled(true);

                if (response.isSuccessful() && response.body() != null) {

                    String message = response.body().getMessage();
                    if (message == null || message.isEmpty()) {
                        message = response.body().getStatus().equals("success") ? "Registration successful" : "Registration failed";
                    }

                    Toast.makeText(SignupActivity.this,
                            message,
                            Toast.LENGTH_SHORT).show();

                    if (response.body().getStatus().equals("success")) {
                        finish(); // back to Login
                    }

                } else {
                    Toast.makeText(SignupActivity.this,
                            response.code() == 429
                                    ? "Too many attempts. Please wait and try again." : "Server error",
                            Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RegisterResponse> call, Throwable t) {
                btnCreate.setEnabled(true);
                Toast.makeText(SignupActivity.this,
                        "Network error: " + t.getMessage(),
                        Toast.LENGTH_SHORT).show();
            }
        });
    }
}
