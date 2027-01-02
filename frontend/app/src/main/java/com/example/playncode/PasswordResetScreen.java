package com.example.playncode;

import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.ResetPasswordResponse;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputLayout;

import java.util.function.Consumer;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/** What the three password-reset screens (email, code, new password) share. */
abstract class PasswordResetScreen extends AppCompatActivity {

    static final String EXTRA_EMAIL = "email";
    static final String EXTRA_RESET_TOKEN = "reset_token";

    protected final ApiService api = ApiClient.getClient().create(ApiService.class);

    /** Sends the request with the button disabled. onSuccess runs only when the server accepts it. */
    protected void send(Call<ResetPasswordResponse> call, MaterialButton button, String busyText,
                        Consumer<ResetPasswordResponse> onSuccess) {
        CharSequence normalText = button.getText();
        button.setEnabled(false);
        button.setText(busyText);

        call.enqueue(new Callback<ResetPasswordResponse>() {
            @Override
            public void onResponse(Call<ResetPasswordResponse> call, Response<ResetPasswordResponse> response) {
                if (isFinishing() || isDestroyed()) return;
                button.setEnabled(true);
                button.setText(normalText);

                ResetPasswordResponse body = response.body();
                if (response.code() == 429) {
                    toast("Too many attempts. Please wait and try again.");
                } else if (!response.isSuccessful() || body == null) {
                    toast("Server error");
                } else if ("success".equals(body.getStatus())) {
                    onSuccess.accept(body);
                } else {
                    toast(body.getMessage());
                }
            }

            @Override
            public void onFailure(Call<ResetPasswordResponse> call, Throwable t) {
                if (isFinishing() || isDestroyed()) return;
                button.setEnabled(true);
                button.setText(normalText);
                toast("Can't reach the server. Check your connection and try again.");
            }
        });
    }

    /** Keyboard "Done" presses the main button. */
    protected void submitOnDone(EditText field, MaterialButton button) {
        field.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId != EditorInfo.IME_ACTION_DONE) return false;
            if (button.isEnabled()) button.performClick();
            return true;
        });
    }

    /** Shows or clears a field error. Returns true when the field is fine. */
    protected boolean check(TextInputLayout field, boolean ok, String error) {
        field.setError(ok ? null : error);
        field.setErrorEnabled(!ok); // collapse the reserved error space
        return ok;
    }

    protected void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }
}
