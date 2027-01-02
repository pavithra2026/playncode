package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class CppLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_cpp_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        lessonList.add(new LessonModel(1, "Introduction to C++", "Status: Completed", "cpp"));
        lessonList.add(new LessonModel(2, "C++ Program Structure & Syntax", "Status: Completed", "cpp"));
        lessonList.add(new LessonModel(3, "Variables & Data Types", "IN PROGRESS", "cpp"));
        lessonList.add(new LessonModel(4, "Input & Output (cin / cout)", "Status: Not Started", "cpp"));
        lessonList.add(new LessonModel(5, "Operators & Expressions", "Status: Not Started", "cpp"));
        lessonList.add(new LessonModel(6, "Conditional Statements", "Core Concepts", "cpp"));
        lessonList.add(new LessonModel(7, "Loops (for, while, do-while)", "Control Flow", "cpp"));
        lessonList.add(new LessonModel(8, "Functions", "Modular Code", "cpp"));
        lessonList.add(new LessonModel(9, "Arrays & Strings", "Data Structures", "cpp"));
        lessonList.add(new LessonModel(10, "Object-Oriented Programming (OOP Basics)", "OOP Fundamentals", "cpp"));
        lessonList.add(new LessonModel(11, "Inheritance & Polymorphism", "Advanced OOP", "cpp"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
