package com.example.playncode.api;

import com.google.gson.annotations.SerializedName;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Headers;
import retrofit2.http.POST;

public interface OpenRouterApiService {

    @Headers({
            "Content-Type: application/json",
            "HTTP-Referer: https://your-app.com",
            "X-Title: PlayNCode Chatbot"
    })
    @POST("v1/chat/completions")
    Call<ChatResponse> getChatResponse(@Body ChatRequest request);

    class ChatRequest {
        public String model = "openai/gpt-3.5-turbo";
        public List<Message> messages;

        public ChatRequest(List<Message> messages) {
            this.messages = messages;
        }
    }

    class Message {
        public String role;
        public String content;

        public Message(String role, String content) {
            this.role = role;
            this.content = content;
        }
    }

    class ChatResponse {
        public List<Choice> choices;

        public static class Choice {
            public Message message;
        }
    }
}
