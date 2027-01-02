package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

public class LibraryActivity extends AppCompatActivity {

    RecyclerView recycler;
    LibraryAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_library);

        recycler = findViewById(R.id.recycler_view);

        GridLayoutManager glm = new GridLayoutManager(this, 2);
        recycler.setLayoutManager(glm);

        // Fixing R.dimen.grid_spacing if it was missing or different
        int spacingPx = 16; 
        try {
             spacingPx = getResources().getDimensionPixelSize(R.dimen.grid_spacing);
        } catch (Exception e) {}
        
        recycler.addItemDecoration(new ItemOffsetDecoration(spacingPx));

        adapter = new LibraryAdapter(getSampleData(), course -> {

            // 🔥 NAVIGATION LOGIC
            if (course.getTitle().equals("Python")) {
                startActivity(new Intent(this, PythonLessonsActivity.class));
            } else if (course.getTitle().equals("Java")) {
                startActivity(new Intent(this, JavaLessonsActivity.class));
            } else if (course.getTitle().equals("C")) {
                startActivity(new Intent(this, CLessonsActivity.class));
            } else if (course.getTitle().equals("C++")) {
                startActivity(new Intent(this, CppLessonsActivity.class));
            } else if (course.getTitle().equals("JavaScript")) {
                startActivity(new Intent(this, JavaScriptLessonsActivity.class));
            } else if (course.getTitle().equals("HTML")) {
                startActivity(new Intent(this, HtmlLessonsActivity.class));
            } else if (course.getTitle().equals("CSS")) {
                startActivity(new Intent(this, CssLessonsActivity.class));
            } else if (course.getTitle().equals("SQL")) {
                startActivity(new Intent(this, SQLLessonsActivity.class));
            } else if (course.getTitle().equals("PHP")) {
                startActivity(new Intent(this, PhpLessonsActivity.class));
            }
            else if(course.getTitle().equals("Kotlin")) {
                startActivity(new Intent(this, KotlinLessonsActivity.class));
            }else {
                Toast.makeText(this, "Clicked " + course.getTitle(), Toast.LENGTH_SHORT).show();
            }
        });

        recycler.setAdapter(adapter);

        // Bottom Navigation
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav != null) {
            bottomNav.setSelectedItemId(R.id.nav_library);
            bottomNav.setOnItemSelectedListener(item -> {
                int id = item.getItemId();
                if (id == R.id.nav_home) {
                    startActivity(new Intent(this, HomeActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_library) {
                    return true;
                } else if (id == R.id.nav_profile) {
                    startActivity(new Intent(this, ProfileActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_facts) {
                    startActivity(new Intent(this, FactsChatActivity.class));
                    overridePendingTransition(0, 0);
                    return true;
                }
                return false;
            });
        }
    }

    private List<Course> getSampleData() {
        List<Course> list = new ArrayList<>();
        list.add(new Course(R.drawable.ic_python, "Python", "10 Lessons"));
        list.add(new Course(R.drawable.ic_java, "Java", "12 Lessons"));
        list.add(new Course(R.drawable.ic_c, "C", "7 Lessons"));
        list.add(new Course(R.drawable.ic_cpp, "C++", "11 Lessons"));
        list.add(new Course(R.drawable.ic_js, "JavaScript", "10 Lessons"));
        list.add(new Course(R.drawable.ic_html, "HTML", "9 Lessons"));
        list.add(new Course(R.drawable.ic_css, "CSS", "6 Lessons"));
        list.add(new Course(R.drawable.ic_sql, "SQL", "8 Lessons"));
        list.add(new Course(R.drawable.ic_php, "PHP", "10 Lessons"));
        list.add(new Course(R.drawable.ic_kotlin, "Kotlin", "9 Lessons"));
        return list;
    }
}
