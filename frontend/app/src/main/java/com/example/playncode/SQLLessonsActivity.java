package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;
import java.util.List;

public class SQLLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerLessons;
    ImageView btnBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_sql_lessons);

        btnBack = findViewById(R.id.btn_back);
        recyclerLessons = findViewById(R.id.recycler_lessons);

        btnBack.setOnClickListener(v -> finish());

        recyclerLessons.setLayoutManager(new LinearLayoutManager(this));
        LessonAdapter adapter = new LessonAdapter(this, getSqlLessons());
        recyclerLessons.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));
    }

    private List<LessonModel> getSqlLessons() {
        List<LessonModel> list = new ArrayList<>();

        list.add(new LessonModel(1, "Introduction to SQL & Databases", "Getting Started", "sql"));
        list.add(new LessonModel(2, "Database & Table Basics", "First Steps", "sql"));
        list.add(new LessonModel(3, "SELECT Statement", "Data Retrieval", "sql"));
        list.add(new LessonModel(4, "Filtering & Sorting Data", "Core Commands", "sql"));
        list.add(new LessonModel(5, "INSERT, UPDATE & DELETE", "Data Manipulation", "sql"));
        list.add(new LessonModel(6, "Aggregate Functions", "Data Analysis", "sql"));
        list.add(new LessonModel(7, "Joins (Basic)", "Relational Basics", "sql"));
        list.add(new LessonModel(8, "Constraints", "Data Integrity", "sql"));

        return list;
    }
}
