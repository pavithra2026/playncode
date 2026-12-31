package com.example.playncode.network;

import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class JDoodleClient {

    private static Retrofit retrofit;

    public static Retrofit getClient() {
        if (retrofit == null) {
            retrofit = new Retrofit.Builder()
                    .baseUrl("https://api.jdoodle.com/v1/")
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
}
