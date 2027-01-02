package com.example.playncode;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.adapter.LessonAdapter;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;

public class HtmlLessonsActivity extends AppCompatActivity {

    RecyclerView recyclerView;
    LessonAdapter adapter;
    ArrayList<LessonModel> lessonList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_html_lessons);

        recyclerView = findViewById(R.id.recyclerLessons);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        lessonList = new ArrayList<>();

        lessonList.add(new LessonModel(1, "Introduction to HTML", "Getting Started", "html"));
        lessonList.add(new LessonModel(2, "HTML Document Structure", "First Steps", "html"));
        lessonList.add(new LessonModel(3, "Text Formatting & Headings", "Data Storage", "html"));
        lessonList.add(new LessonModel(4, "Links & Images", "Interaction", "html"));
        lessonList.add(new LessonModel(5, "Lists (Ordered & Unordered)", "Content Elements", "html"));
        lessonList.add(new LessonModel(6, "Tables", "Data Presentation", "html"));
        lessonList.add(new LessonModel(7, "Forms & Input Elements", "Interactive Elements", "html"));
        lessonList.add(new LessonModel(8, "HTML Attributes & Media", "Advanced Elements", "html"));
        lessonList.add(new LessonModel(9, "Semantic HTML", "Page Structure", "html"));

        adapter = new LessonAdapter(this, lessonList);
        recyclerView.setAdapter(adapter);
        adapter.searchWith(findViewById(R.id.etSearch));

        ImageView back = findViewById(R.id.btnBack);
        back.setOnClickListener(v -> finish());
    }
}
