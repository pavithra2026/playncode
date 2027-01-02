package com.example.playncode;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.playncode.model.QuizQuestion;
import com.example.playncode.network.ApiClient;
import com.example.playncode.network.ApiService;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class QuizActivity extends AppCompatActivity {

    private int lessonId;
    private String language;
    private ApiService apiService;
    private List<QuizQuestion> quizList;
    private int currentIndex = 0;
    private boolean answered = false; // the current question is done, the next one is about to show
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String selectedAnswer = null;

    private TextView tvQuestion, tvActivityCount, tvResult, tvTimer;
    private Button btn1, btn2, btn3, btn4;
    private LinearLayout layoutResult;

    private CountDownTimer countDownTimer;
    private final long TIME_LIMIT = 20000; // 20 seconds

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_quiz);

        lessonId = getIntent().getIntExtra("LESSON_ID", -1);
        language = getIntent().getStringExtra("LANGUAGE");

        if (lessonId == -1 || language == null) {
            finish();
            return;
        }

        if (savedInstanceState != null) currentIndex = savedInstanceState.getInt("currentIndex", 0);

        initViews();
        setupOptionClicks();

        apiService = ApiClient.getClient().create(ApiService.class);
        loadQuiz();

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
    }

    private void initViews() {
        tvQuestion = findViewById(R.id.tvQuestion);
        tvActivityCount = findViewById(R.id.tvActivityCount);
        tvTimer = findViewById(R.id.tvTimer);
        btn1 = findViewById(R.id.btn1);
        btn2 = findViewById(R.id.btn2);
        btn3 = findViewById(R.id.btn3);
        btn4 = findViewById(R.id.btn4);
        tvResult = findViewById(R.id.tvResult);
        layoutResult = findViewById(R.id.layoutResult);
    }

    private void setupOptionClicks() {
        btn1.setOnClickListener(v -> selectOption("A", btn1));
        btn2.setOnClickListener(v -> selectOption("B", btn2));
        btn3.setOnClickListener(v -> selectOption("C", btn3));
        btn4.setOnClickListener(v -> selectOption("D", btn4));
    }

    private void selectOption(String option, Button selectedBtn) {
        if (countDownTimer != null) countDownTimer.cancel();
        selectedAnswer = option;

        // Reset all buttons
        btn1.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn2.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn3.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn4.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));

        // Highlight selected (initially)
        selectedBtn.setBackgroundTintList(
                ColorStateList.valueOf(Color.parseColor("#E0E0E0")) // Light grey for selection
        );

        // Auto-validate on click
        validateAnswer();
    }

    private void validateAnswer() {
        // Disable buttons so user can't click during validation delay
        disableButtons();
        answered = true;

        QuizQuestion q = quizList.get(currentIndex);
        String correctOption = q.getCorrect_option();

        if (selectedAnswer != null && selectedAnswer.equalsIgnoreCase(correctOption)) {
            // CORRECT
            tvResult.setText("Nice! That's the correct answer.");
            setResultIcon(R.drawable.ic_check);
            layoutResult.setBackgroundColor(Color.parseColor("#0F7F6C")); // Teal Green
            highlightButton(selectedAnswer, "#C8F7DC"); // Green highlight
        } else {
            // WRONG or TIME UP
            String correctText = getOptionText(q, correctOption);
            if (selectedAnswer == null) {
                tvResult.setText("Time's up! Correct: " + correctText);
            } else {
                tvResult.setText("Oops! Correct: " + correctText);
                highlightButton(selectedAnswer, "#FFCDD2"); // Red highlight for wrong
            }
            layoutResult.setBackgroundColor(Color.parseColor("#C62828")); // Red
            setResultIcon(R.drawable.ic_cross);
            highlightButton(correctOption, "#C8F7DC"); // Green highlight for correct
        }

        layoutResult.setVisibility(View.VISIBLE);

        // Move to next question after 2 seconds so user can see the correction
        handler.postDelayed(() -> {
            currentIndex++;

            if (currentIndex < quizList.size()) {
                showQuestion(currentIndex);
            } else {
                goToCoding();
            }

        }, 2000);
    }

    private void startTimer() {
        if (countDownTimer != null) countDownTimer.cancel();

        countDownTimer = new CountDownTimer(TIME_LIMIT, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                tvTimer.setText((millisUntilFinished / 1000) + "s");
            }

            @Override
            public void onFinish() {
                tvTimer.setText("0s");
                selectedAnswer = null; // Mark as no answer selected
                validateAnswer();
            }
        }.start();
    }

    private void highlightButton(String option, String colorHex) {
        ColorStateList color = ColorStateList.valueOf(Color.parseColor(colorHex));
        if (option.equalsIgnoreCase("A")) btn1.setBackgroundTintList(color);
        else if (option.equalsIgnoreCase("B")) btn2.setBackgroundTintList(color);
        else if (option.equalsIgnoreCase("C")) btn3.setBackgroundTintList(color);
        else if (option.equalsIgnoreCase("D")) btn4.setBackgroundTintList(color);
    }

    private String getOptionText(QuizQuestion q, String option) {
        if (option.equalsIgnoreCase("A")) return q.getOption_a();
        if (option.equalsIgnoreCase("B")) return q.getOption_b();
        if (option.equalsIgnoreCase("C")) return q.getOption_c();
        if (option.equalsIgnoreCase("D")) return q.getOption_d();
        return "";
    }

    private void disableButtons() {
        btn1.setEnabled(false);
        btn2.setEnabled(false);
        btn3.setEnabled(false);
        btn4.setEnabled(false);
    }

    private void enableButtons() {
        btn1.setEnabled(true);
        btn2.setEnabled(true);
        btn3.setEnabled(true);
        btn4.setEnabled(true);
    }

    private void loadQuiz() {
        apiService.getQuiz(lessonId, language)
                .enqueue(new Callback<List<QuizQuestion>>() {
            @Override
            public void onResponse(Call<List<QuizQuestion>> call,
                                   Response<List<QuizQuestion>> response) {

                if (isFinishing() || isDestroyed()) return;
                if (response.isSuccessful() && response.body() != null) {
                    quizList = response.body();

                    if (currentIndex < quizList.size()) {
                        showQuestion(currentIndex);
                    } else if (!quizList.isEmpty()) {
                        goToCoding(); // the last question was already answered
                    } else {
                        Toast.makeText(QuizActivity.this, "No questions found", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(QuizActivity.this, "Failed to load quiz", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<List<QuizQuestion>> call, Throwable t) {
                if (isFinishing() || isDestroyed()) return;
                Toast.makeText(QuizActivity.this,
                        "Quiz load failed: " + t.getMessage(),
                        Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showQuestion(int index) {
        QuizQuestion q = quizList.get(index);

        tvQuestion.setText(q.getQuestion());
        btn1.setText(q.getOption_a());
        btn2.setText(q.getOption_b());
        btn3.setText(q.getOption_c());
        btn4.setText(q.getOption_d());

        tvActivityCount.setText("Question " + (index + 1) + " of " + quizList.size());
        
        selectedAnswer = null;
        answered = false;
        layoutResult.setVisibility(View.GONE);
        enableButtons();
        
        // Reset button colors
        btn1.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn2.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn3.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));
        btn4.setBackgroundTintList(ColorStateList.valueOf(Color.WHITE));

        startTimer();
    }

    private void goToCoding() {
        if (countDownTimer != null) countDownTimer.cancel();
        
        Intent intent = new Intent(this, CodingActivity.class);
        intent.putExtra("LESSON_ID", lessonId);
        intent.putExtra("LANGUAGE", language);
        startActivity(intent);
        finish();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putInt("currentIndex", answered ? currentIndex + 1 : currentIndex);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        handler.removeCallbacksAndMessages(null); // a closed quiz must not open the next screen
        if (countDownTimer != null) countDownTimer.cancel();
    }

    private void setResultIcon(int drawableRes) {
        android.widget.ImageView icon = findViewById(R.id.ivResultIcon);
        if (icon != null) icon.setImageResource(drawableRes);
    }
}
