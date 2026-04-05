package com.example.playncode;

public class Course {
    private final int iconRes;
    private final String title;
    private final String lessons;

    public Course(int iconRes, String title, String lessons) {
        this.iconRes = iconRes;
        this.title = title;
        this.lessons = lessons;
    }

    public int getIconRes() { return iconRes; }
    public String getTitle() { return title; }
    public String getLessons() { return lessons; }
}
