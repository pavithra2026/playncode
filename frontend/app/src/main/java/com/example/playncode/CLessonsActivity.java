package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class CLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_c_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        lessonList.add(new LessonModel(1, "Introduction to C", "Status: Completed", "c"));
        lessonList.add(new LessonModel(2, "C Program Structure & Syntax", "Status: Completed", "c"));
        lessonList.add(new LessonModel(3, "Variables & Data Types", "IN PROGRESS", "c"));
        lessonList.add(new LessonModel(4, "Operators & Expressions", "Status: Not Started", "c"));
        lessonList.add(new LessonModel(5, "Conditional Statements", "Core Concepts", "c"));
        lessonList.add(new LessonModel(6, "Loops (for, while, do-while)", "Control Flow", "c"));
        lessonList.add(new LessonModel(7, "Functions & Arrays", "Modular Code", "c"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
