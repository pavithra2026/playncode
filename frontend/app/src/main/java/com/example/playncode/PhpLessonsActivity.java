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

public class PhpLessonsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_php_lessons);

        ImageView back = findViewById(R.id.btn_back);
        TextView title = findViewById(R.id.tv_title);
        RecyclerView recyclerView = findViewById(R.id.recycler_lessons);

        title.setText("PHP Lessons");
        back.setOnClickListener(v -> finish());

        ArrayList<LessonModel> lessons = new ArrayList<>();

        lessons.add(new LessonModel(1, "Introduction to PHP", "Getting Started", "php"));
        lessons.add(new LessonModel(2, "PHP Setup & Basic Syntax", "First Steps", "php"));
        lessons.add(new LessonModel(3, "Variables & Data Types", "Data Storage", "php"));
        lessons.add(new LessonModel(4, "Operators & Expressions", "Math & Logic", "php"));
        lessons.add(new LessonModel(5, "Conditional Statements", "Control Flow", "php"));
        lessons.add(new LessonModel(6, "Loops", "Iteration", "php"));
        lessons.add(new LessonModel(7, "Functions", "Modular Code", "php"));
        lessons.add(new LessonModel(8, "Arrays", "Data Structures", "php"));
        lessons.add(new LessonModel(9, "Forms & User Input", "Web Development", "php"));
        lessons.add(new LessonModel(10, "PHP with MySQL", "Database Interaction", "php"));

        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        LessonAdapter adapter = new LessonAdapter(this, lessons);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));
    }
}
