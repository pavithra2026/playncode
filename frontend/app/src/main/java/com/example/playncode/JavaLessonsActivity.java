package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class JavaLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_java_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        lessonList.add(new LessonModel(1, "Introduction to Java", "Getting Started", "java"));
        lessonList.add(new LessonModel(2, "Java Basics & Program Structure", "First Steps", "java"));
        lessonList.add(new LessonModel(3, "Variables & Data Types", "Data Storage", "java"));
        lessonList.add(new LessonModel(4, "Operators", "Math & Logic", "java"));
        lessonList.add(new LessonModel(5, "User Input (Scanner)", "Interactive Coding", "java"));
        lessonList.add(new LessonModel(6, "Conditional Statements", "Logic Flow", "java"));
        lessonList.add(new LessonModel(7, "Loops", "Iteration", "java"));
        lessonList.add(new LessonModel(8, "Arrays", "Data Collections", "java"));
        lessonList.add(new LessonModel(9, "Methods (Functions)", "Modular Code", "java"));
        lessonList.add(new LessonModel(10, "Object-Oriented Programming (OOP Basics)", "Core Concepts", "java"));
        lessonList.add(new LessonModel(11, "Inheritance & Polymorphism", "Advanced OOP", "java"));
        lessonList.add(new LessonModel(12, "Exception Handling", "Error Management", "java"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
