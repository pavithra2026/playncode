package com.example.playncode.model;

public class LessonModel {
    private int id;
    private String title;
    private String status;
    private String language;

    public LessonModel(int id, String title, String status, String language) {
        this.id = id;
        this.title = title;
        this.status = status;
        this.language = language;
    }

    public int getId() { return id; }
    public String getTitle() { return title; }
    public String getStatus() { return status; }
    public String getLanguage() { return language; }
}
