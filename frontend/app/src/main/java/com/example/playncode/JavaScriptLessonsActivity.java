package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class JavaScriptLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_javascript_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        // Updated with integer IDs and language "javascript"
        lessonList.add(new LessonModel(1, "Introduction to JavaScript", "Status: Completed", "javascript"));
        lessonList.add(new LessonModel(2, "JavaScript Basics & Syntax", "Status: Completed", "javascript"));
        lessonList.add(new LessonModel(3, "Variables (var, let, const)", "IN PROGRESS", "javascript"));
        lessonList.add(new LessonModel(4, "Data Types", "Status: Not Started", "javascript"));
        lessonList.add(new LessonModel(5, "Operators & Expressions", "Status: Not Started", "javascript"));
        lessonList.add(new LessonModel(6, "Conditional Statements", "Control Flow", "javascript"));
        lessonList.add(new LessonModel(7, "Loops", "Control Flow", "javascript"));
        lessonList.add(new LessonModel(8, "Functions", "Modular Code", "javascript"));
        lessonList.add(new LessonModel(9, "Arrays", "Data Structures", "javascript"));
        lessonList.add(new LessonModel(10, "Objects", "Data Structures", "javascript"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
