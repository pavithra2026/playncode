package com.example.playncode;

import androidx.appcompat.app.AppCompatActivity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;

import com.example.playncode.api.OpenRouterApiService;

import java.util.ArrayList;
import java.util.List;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class FactsChatActivity extends AppCompatActivity {

    EditText etUserInput;
    Button btnSend;
    TextView tvChatOutput;
    ImageView btnBack;

    private OpenRouterApiService apiService;

    // 🔴 PUT YOUR OPENROUTER API KEY HERE
    // Key comes from local.properties (openrouter.apiKey), never from source.
    private static final String API_KEY = BuildConfig.OPENROUTER_API_KEY;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_facts_chat);

        etUserInput = findViewById(R.id.etUserInput);
        btnSend = findViewById(R.id.btnSend);
        tvChatOutput = findViewById(R.id.tvChatOutput);
        btnBack = findViewById(R.id.btn_back);

        btnBack.setOnClickListener(v -> {
            Intent intent = new Intent(FactsChatActivity.this, HomeActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(intent);
            finish();
        });

        OkHttpClient client = new OkHttpClient.Builder()
                .addInterceptor(chain -> {
                    Request request = chain.request().newBuilder()
                            .addHeader("Authorization", "Bearer " + API_KEY)
                            .build();
                    return chain.proceed(request);
                })
                .build();

        Retrofit retrofit = new Retrofit.Builder()
                .baseUrl("https://openrouter.ai/api/")
                .addConverterFactory(GsonConverterFactory.create())
                .client(client)
                .build();

        apiService = retrofit.create(OpenRouterApiService.class);

        btnSend.setOnClickListener(v -> sendMessage());
    }

    private void sendMessage() {
        String userMessage = etUserInput.getText().toString().trim();
        if (userMessage.isEmpty()) return;

        tvChatOutput.append("\n\nYou: " + userMessage);
        etUserInput.setText("");

        if (API_KEY.isEmpty()) {
            tvChatOutput.append("\n\n🤖 Bot: The chatbot isn't set up yet. Add openrouter.apiKey to local.properties and rebuild the app.");
            return;
        }

        List<OpenRouterApiService.Message> messages = new ArrayList<>();

        // 🧠 SYSTEM PROMPT
        messages.add(new OpenRouterApiService.Message(
                "system",
                "You are a programming expert. Answer doubts for all programming languages with clear explanations and examples."
        ));

        messages.add(new OpenRouterApiService.Message("user", userMessage));

        OpenRouterApiService.ChatRequest request =
                new OpenRouterApiService.ChatRequest(messages);

        apiService.getChatResponse(request).enqueue(new Callback<OpenRouterApiService.ChatResponse>() {
            @Override
            public void onResponse(Call<OpenRouterApiService.ChatResponse> call,
                                   Response<OpenRouterApiService.ChatResponse> response) {

                if (response.isSuccessful()
                        && response.body() != null
                        && !response.body().choices.isEmpty()) {

                    String reply = response.body().choices.get(0).message.content;
                    tvChatOutput.append("\n\nBot: " + reply);

                } else {
                    tvChatOutput.append("\n\nBot: ❌ No response");
                }
            }

            @Override
            public void onFailure(Call<OpenRouterApiService.ChatResponse> call, Throwable t) {
                tvChatOutput.append("\n\nBot: ❌ Error - " + t.getMessage());
            }

        });
    }
}
