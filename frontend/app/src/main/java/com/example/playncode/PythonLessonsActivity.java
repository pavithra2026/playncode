package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class PythonLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_python_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        // Updated with IDs, Language "python", and descriptive content statuses
        lessonList.add(new LessonModel(1, "Introduction to Python", "Getting Started", "python"));
        lessonList.add(new LessonModel(2, "Python Basics & Syntax", "First Steps", "python"));
        lessonList.add(new LessonModel(3, "Variables & Data Types", "Data Storage", "python"));
        lessonList.add(new LessonModel(4, "User Input & Output", "Interaction", "python"));
        lessonList.add(new LessonModel(5, "Operators & Expressions", "From: Python Basics", "python"));
        lessonList.add(new LessonModel(6, "Conditional Statements", "if-else Logic", "python"));
        lessonList.add(new LessonModel(7, "Loops (for & while)", "Control Flow", "python"));
        lessonList.add(new LessonModel(8, "Functions", "Modular Code", "python"));
        lessonList.add(new LessonModel(9, "Lists & Tuples", "Data Structures", "python"));
        lessonList.add(new LessonModel(10, "Dictionaries & Sets", "Advanced Structures", "python"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
