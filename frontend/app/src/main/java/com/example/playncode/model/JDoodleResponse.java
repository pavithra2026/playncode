package com.example.playncode.model;

public class JDoodleResponse {
    private String status;
    private String message;
    private String output;

    public String getOutput() {
        return output;
    }

    /** True when the code ran; otherwise getMessage() says why not. */
    public boolean isSuccess() {
        return "success".equals(status);
    }

    public String getMessage() {
        return message;
    }
}
