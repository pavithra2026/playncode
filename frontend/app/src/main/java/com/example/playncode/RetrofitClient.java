package com.example.playncode.api;

import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitClient {
    private static Retrofit retrofit;

    public static Retrofit getClient(String apiKey) {
        if (retrofit == null) {
            retrofit = new Retrofit.Builder()
                    .baseUrl("https://openrouter.ai/api/")  // OpenRouter base URL
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
}
