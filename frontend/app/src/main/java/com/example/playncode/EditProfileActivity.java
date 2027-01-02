package com.example.playncode;

import android.os.Bundle;
import android.util.Patterns;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.network.PrefManager;
import com.google.android.material.button.MaterialButton;

public class EditProfileActivity extends AppCompatActivity {

    private EditText etName, etEmail, etBio;
    private PrefManager prefManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_profile);

        prefManager = new PrefManager(this);

        ImageView backArrow = findViewById(R.id.back_arrow);
        etName = findViewById(R.id.et_name);
        etEmail = findViewById(R.id.et_email);
        etBio = findViewById(R.id.et_bio);
        MaterialButton btnSave = findViewById(R.id.btn_save);
        TextView btnCancel = findViewById(R.id.btn_cancel);

        // Pre-fill with current data
        etName.setText(prefManager.getUserName());
        etEmail.setText(prefManager.getUserEmail());
        etBio.setText(prefManager.getUserBio());

        // Back arrow
        backArrow.setOnClickListener(v -> finish());

        // Cancel
        btnCancel.setOnClickListener(v -> finish());

        // Save
        btnSave.setOnClickListener(v -> {
            String newName = etName.getText().toString().trim();
            String newEmail = etEmail.getText().toString().trim();
            String newBio = etBio.getText().toString().trim();

            if (newName.isEmpty() || newEmail.isEmpty()) {
                Toast.makeText(this, "Fields cannot be empty", Toast.LENGTH_SHORT).show();
                return;
            }

            if (!Patterns.EMAIL_ADDRESS.matcher(newEmail).matches()) {
                Toast.makeText(this, "Please enter a valid email address", Toast.LENGTH_SHORT).show();
                return;
            }

            // Update local storage
            prefManager.saveProfile(newName, newEmail);
            prefManager.saveBio(newBio);

            Toast.makeText(this, "Profile Updated Successfully", Toast.LENGTH_SHORT).show();
            finish();
        });
    }
}
