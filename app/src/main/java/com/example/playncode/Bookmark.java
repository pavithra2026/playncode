package com.example.playncode;

public class Bookmark {
    public enum Category { ALL, FACTS, CODE }

    private final String title;
    private final String from;
    private final Category category;
    private final int iconRes;

    public Bookmark(String title, String from, Category category, int iconRes) {
        this.title = title;
        this.from = from;
        this.category = category;
        this.iconRes = iconRes;
    }

    public String getTitle() { return title; }
    public String getFrom() { return from; }
    public Category getCategory() { return category; }
    public int getIconRes() { return iconRes; }
}
