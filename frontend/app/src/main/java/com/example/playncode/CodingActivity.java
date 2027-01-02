package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.CodingQuestion;
import com.example.playncode.model.JDoodleResponse;
import com.example.playncode.model.LessonDetailResponse;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;
import com.google.android.material.button.MaterialButton;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CodingActivity extends AppCompatActivity {

    private TextView tvCodingQuestion, tvOutput, tvNextLessonName, tvExpectedOutput;
    private EditText etCode;
    private String expectedOutput;
    private int lessonId;
    private String language;
    private LinearLayout layoutSuccess;
    private MaterialButton btnNextLesson, btnSubmit;
    private ApiService apiService;
    private List<CodingQuestion> questions;
    private int currentQuestionIndex = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_coding);

        lessonId = getIntent().getIntExtra("LESSON_ID", -1);
        language = getIntent().getStringExtra("LANGUAGE");

        initViews();

        apiService = ApiClient.getClient().create(ApiService.class);
        
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        
        btnSubmit.setOnClickListener(v -> {
            String code = etCode.getText().toString().trim();

            if (code.isEmpty()) {
                Toast.makeText(this, "Write code first", Toast.LENGTH_SHORT).show();
                return;
            }

            tvOutput.setText("Running...");
            runOnJDoodle(code);
        });

        loadCodingQuestions();
    }

    private void initViews() {
        tvCodingQuestion = findViewById(R.id.tvInstruction);
        tvExpectedOutput = findViewById(R.id.tvExpectedOutput);
        etCode = findViewById(R.id.etCode);
        tvOutput = findViewById(R.id.tvOutput);
        layoutSuccess = findViewById(R.id.layoutSuccess);
        tvNextLessonName = findViewById(R.id.tvNextLessonName);
        btnNextLesson = findViewById(R.id.btnNextLesson);
        btnSubmit = findViewById(R.id.btnSubmit);
    }

    private void loadCodingQuestions() {
        apiService.getCodingQuestions(lessonId, language)
            .enqueue(new Callback<List<CodingQuestion>>() {
                @Override
                public void onResponse(Call<List<CodingQuestion>> call,
                                       Response<List<CodingQuestion>> response) {

                    if (response.isSuccessful() && response.body() != null && !response.body().isEmpty()) {
                        questions = response.body();
                        showQuestion(0);
                    } else {
                        // Handle the case where the list is empty or call fails
                        tvCodingQuestion.setText("No coding exercises available for this lesson.");
                        tvExpectedOutput.setText("");
                        etCode.setText("");
                    }
                }

                @Override
                public void onFailure(Call<List<CodingQuestion>> call, Throwable t) {
                    tvCodingQuestion.setText("Error loading data: " + t.getMessage());
                }
            });
    }

    private void showQuestion(int index) {
        currentQuestionIndex = index;
        CodingQuestion q = questions.get(index);
        tvCodingQuestion.setText(q.getQuestion());
        tvExpectedOutput.setText("Expected Output: " + q.getExpected_output());
        etCode.setText(q.getStarter_code());
        expectedOutput = q.getExpected_output();
        
        layoutSuccess.setVisibility(View.GONE);
        tvOutput.setText("");
    }

    private void runOnJDoodle(String code) {
        if (language == null) language = "python";

        // The backend holds the JDoodle keys and runs the code there.
        apiService.runCode(code, language).enqueue(new Callback<JDoodleResponse>() {
            @Override
            public void onResponse(Call<JDoodleResponse> call, Response<JDoodleResponse> response) {
                if (response.isSuccessful() && response.body() != null && !response.body().isSuccess()) {
                    tvOutput.setText(response.body().getMessage());
                } else if (response.isSuccessful() && response.body() != null) {
                    String actualOutput = response.body().getOutput();
                    tvOutput.setText(actualOutput);
                    if (actualOutput != null) {
                        validateOutput(actualOutput.trim());
                    } else {
                        Toast.makeText(CodingActivity.this, "No output from JDoodle", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    tvOutput.setText(response.code() == 429
                            ? "Too many runs. Please wait a minute and try again." : "Execution failed");
                }
            }

            @Override
            public void onFailure(Call<JDoodleResponse> call, Throwable t) {
                tvOutput.setText("Error: " + t.getMessage());
            }
        });
    }

    private void validateOutput(String actualOutput) {
        if (expectedOutput != null && actualOutput.equals(expectedOutput.trim())) {
            showSuccessOverlay();
        } else {
            Toast.makeText(this, "❌ Wrong Output.\nExpected: " + expectedOutput + "\nGot: " + actualOutput, Toast.LENGTH_LONG).show();
        }
    }

    private void showSuccessOverlay() {
        layoutSuccess.setVisibility(View.VISIBLE);
        
        if (currentQuestionIndex < questions.size() - 1) {
            // More questions in the current lesson
            tvNextLessonName.setText("Great! Next Coding Task...");
            btnNextLesson.setText("Next Task");
            btnNextLesson.setOnClickListener(v -> showQuestion(currentQuestionIndex + 1));
        } else {
            // End of coding questions for this lesson
            fetchNextLessonName();
        }
    }

    private void fetchNextLessonName() {
        apiService.getLessonDetail(lessonId + 1, language).enqueue(new Callback<LessonDetailResponse>() {
            @Override
            public void onResponse(Call<LessonDetailResponse> call, Response<LessonDetailResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().getData() != null) {
                    tvNextLessonName.setText("Completed! Next Lesson: " + response.body().getData().getTitle());
                    btnNextLesson.setText("Move to Next Lesson");
                    btnNextLesson.setOnClickListener(v -> {
                        Intent intent = new Intent(CodingActivity.this, LessonDetailActivity.class);
                        intent.putExtra("LESSON_ID", lessonId + 1);
                        intent.putExtra("LANGUAGE", language);
                        startActivity(intent);
                        finish();
                    });
                } else {
                    tvNextLessonName.setText("You've completed all lessons!");
                    btnNextLesson.setText("Finish Course");
                    btnNextLesson.setOnClickListener(v -> finish());
                }
            }

            @Override
            public void onFailure(Call<LessonDetailResponse> call, Throwable t) {
                tvNextLessonName.setText("Completed!");
                btnNextLesson.setOnClickListener(v -> finish());
            }
        });
    }
}
