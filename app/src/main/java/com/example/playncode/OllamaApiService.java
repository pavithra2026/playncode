package com.example.playncode;

import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Header;
import retrofit2.http.POST;

public interface OllamaApiService {

    @POST("api/chat")
    Call<ChatResponse> getChatResponse(
            @Header("Authorization") String authToken,
            @Body ChatRequest request
    );

    class ChatRequest {
        public String model;
        public List<Message> messages;
        public boolean stream = false;

        public ChatRequest(String model, List<Message> messages) {
            this.model = model;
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
        public Message message;
    }
}
