package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class KotlinLessonsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_kotlin_lessons);

        ImageView btnBack = findViewById(R.id.btn_back);
        TextView tvTitle = findViewById(R.id.tv_title);
        RecyclerView recyclerView = findViewById(R.id.recycler_lessons);

        tvTitle.setText("Kotlin Lessons");
        btnBack.setOnClickListener(v -> finish());

        ArrayList<LessonModel> lessons = new ArrayList<>();

        lessons.add(new LessonModel(1, "Introduction to Kotlin", "Getting Started", "kotlin"));
        lessons.add(new LessonModel(2, "Kotlin Program Structure & Syntax", "First Steps", "kotlin"));
        lessons.add(new LessonModel(3, "Variables & Data Types", "Data Storage", "kotlin"));
        lessons.add(new LessonModel(4, "Input & Output", "Interaction", "kotlin"));
        lessons.add(new LessonModel(5, "Operators & Expressions", "Math & Logic", "kotlin"));
        lessons.add(new LessonModel(6, "Conditional Statements", "Control Flow", "kotlin"));
        lessons.add(new LessonModel(7, "Loops & Control Flow", "Control Flow", "kotlin"));
        lessons.add(new LessonModel(8, "Functions", "Functional Basics", "kotlin"));
        lessons.add(new LessonModel(9, "Arrays & Collections", "Data Structures", "kotlin"));

        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        LessonAdapter adapter = new LessonAdapter(this, lessons);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));
    }
}
