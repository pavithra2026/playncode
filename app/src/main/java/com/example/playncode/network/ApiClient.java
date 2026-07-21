package com.example.playncode.network;

import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class ApiClient {

    // 🛑 STEP 1: Replace this with your computer's IP address (from 'ipconfig' in CMD)
    // Example: "192.168.1.15"
    private static final String PC_IP = "10.86.52.63";
    
    private static final String BASE_URL = "http://" + PC_IP + ":8080/playncode_api/";
    private static Retrofit retrofit;

    public static Retrofit getClient() {
        if (retrofit == null) {
            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
}
