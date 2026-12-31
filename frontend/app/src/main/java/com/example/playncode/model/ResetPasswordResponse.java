package com.example.playncode.model;

import com.google.gson.annotations.SerializedName;

/** Answer of all three password-reset steps. resetToken is only set after the code is verified. */
public class ResetPasswordResponse {
    private String status;
    private String message;
    @SerializedName("reset_token")
    private String resetToken;

    public String getStatus() { return status; }
    public String getMessage() { return message; }
    public String getResetToken() { return resetToken; }
}
