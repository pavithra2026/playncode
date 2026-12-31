package com.example.playncode.model;

import com.google.gson.annotations.SerializedName;

public class LessonDetailResponse {
    private String status;
    private String message;
    private LessonData data;

    public String getStatus() { return status; }
    public String getMessage() { return message; }
    public LessonData getData() { return data; }

    public static class LessonData {
        private int id;
        private String title;
        private String description;
        private String content;
        
        @SerializedName("code_block")
        private String codeBlock;
        
        @SerializedName("lesson_badge")
        private String lessonBadge;

        public int getId() { return id; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public String getContent() { return content; }
        public String getCodeBlock() { return codeBlock; }
        public String getLessonBadge() { return lessonBadge; }
    }
}
