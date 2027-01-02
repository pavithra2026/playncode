package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class CssLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_css_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        lessonList.add(new LessonModel(1, "Introduction to CSS", "Getting Started", "css"));
        lessonList.add(new LessonModel(2, "CSS Syntax & Selectors", "First Steps", "css"));
        lessonList.add(new LessonModel(3, "Colors, Text & Fonts", "Data Storage", "css"));
        lessonList.add(new LessonModel(4, "Box Model (Margin, Border, Padding)", "Interaction", "css"));
        lessonList.add(new LessonModel(5, "Layout Basics (Display & Position)", "Layout Fundamentals", "css"));
        lessonList.add(new LessonModel(6, "Responsive Design Basics", "Adaptable Designs", "css"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
