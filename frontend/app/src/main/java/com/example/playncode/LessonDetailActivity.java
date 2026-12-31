package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.LessonDetailResponse;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.google.android.material.button.MaterialButton;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LessonDetailActivity extends AppCompatActivity {

    private TextView tvLessonBadge, tvTitle, tvDescription, tvContent, tvCode;
    private MaterialButton btnNext;
    private int lessonId;
    private String language;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_python_lesson_detail);

        // Get extras from Intent
        lessonId = getIntent().getIntExtra("LESSON_ID", -1);
        language = getIntent().getStringExtra("LANGUAGE");

        initViews();

        apiService = ApiClient.getClient().create(ApiService.class);
        fetchLessonDetails();

        findViewById(R.id.btn_back).setOnClickListener(v -> finish());

        findViewById(R.id.card_quiz).setOnClickListener(v -> {
            Intent intent = new Intent(LessonDetailActivity.this, QuizActivity.class);
            intent.putExtra("LESSON_ID", lessonId);
            intent.putExtra("LANGUAGE", language);
            startActivity(intent);
        });

        // Next Lesson navigation logic
        btnNext.setOnClickListener(v -> {
            Intent intent = new Intent(LessonDetailActivity.this, LessonDetailActivity.class);
            intent.putExtra("LESSON_ID", lessonId + 1);
            intent.putExtra("LANGUAGE", language);
            startActivity(intent);
            finish(); // Replace current screen with the next lesson
        });
    }

    private void initViews() {
        tvLessonBadge = findViewById(R.id.tv_lesson_badge);
        tvTitle = findViewById(R.id.tv_title);
        tvDescription = findViewById(R.id.tv_desc);
        tvContent = findViewById(R.id.tv_content);
        tvCode = findViewById(R.id.tv_code_block);
        btnNext = findViewById(R.id.btn_next);
    }

    private void fetchLessonDetails() {
        if (lessonId == -1 || language == null) return;

        apiService.getLessonDetail(lessonId, language)
                .enqueue(new Callback<LessonDetailResponse>() {
            @Override
            public void onResponse(Call<LessonDetailResponse> call,
                                   Response<LessonDetailResponse> response) {

                if (response.isSuccessful()
                        && response.body() != null
                        && response.body().getData() != null) {

                    LessonDetailResponse.LessonData data = response.body().getData();

                    tvTitle.setText(data.getTitle());
                    tvDescription.setText(data.getDescription());
                    tvContent.setText(data.getContent());
                    tvCode.setText(data.getCodeBlock());

                    if (data.getLessonBadge() != null) {
                        tvLessonBadge.setText(data.getLessonBadge());
                    }

                } else {
                    // Lesson not found: past the last lesson of this course.
                    // Close this screen instead of showing the layout's placeholder text.
                    Toast.makeText(LessonDetailActivity.this,
                            "You've completed all lessons in this course!",
                            Toast.LENGTH_SHORT).show();
                    btnNext.setVisibility(View.GONE);
                    finish();
                }
            }

            @Override
            public void onFailure(Call<LessonDetailResponse> call, Throwable t) {
                Toast.makeText(LessonDetailActivity.this,
                        "Can't reach the server. Check your connection and try again.",
                        Toast.LENGTH_LONG).show();
            }
        });
    }
}
