package com.example.playncode;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.material.chip.ChipGroup;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

public class BookmarksActivity extends AppCompatActivity {

    private BookmarksAdapter adapter;
    private EditText searchEt;
    private ChipGroup chipGroup;
    private Bookmark.Category selectedCategory = Bookmark.Category.ALL;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_bookmarks);

        searchEt = findViewById(R.id.search_input);
        chipGroup = findViewById(R.id.chip_group);

        RecyclerView rv = findViewById(R.id.recycler_view_bookmarks);
        rv.setLayoutManager(new LinearLayoutManager(this));

        List<Bookmark> data = createSample();
        adapter = new BookmarksAdapter(data, item -> {
            Toast.makeText(this, "Open: " + item.getTitle(), Toast.LENGTH_SHORT).show();
        });
        rv.setAdapter(adapter);

        findViewById(R.id.back_arrow).setOnClickListener(v -> finish());

        // search logic
        searchEt.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s,int st,int c,int a){}
            @Override public void onTextChanged(CharSequence s,int st,int b,int c){
                adapter.filter(s.toString(), selectedCategory);
            }
            @Override public void afterTextChanged(Editable s){}
        });

        chipGroup.setOnCheckedChangeListener((group, checkedId) -> {
            if (checkedId == R.id.chip_all) selectedCategory = Bookmark.Category.ALL;
            else if (checkedId == R.id.chip_facts) selectedCategory = Bookmark.Category.FACTS;
            else if (checkedId == R.id.chip_code) selectedCategory = Bookmark.Category.CODE;
            adapter.filter(searchEt.getText().toString(), selectedCategory);
        });

        // bottom nav wiring
        BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
        if (bottomNav != null) {
            bottomNav.setSelectedItemId(R.id.nav_profile); // Highlighting Account since bookmarks is under profile
            bottomNav.setOnItemSelectedListener(item -> {
                int id = item.getItemId();
                if (id == R.id.nav_home) {
                    startActivity(new Intent(this, HomeActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_library) {
                    startActivity(new Intent(this, LibraryActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_profile) {
                    startActivity(new Intent(this, ProfileActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                } else if (id == R.id.nav_facts) {
                    startActivity(new Intent(this, FactsChatActivity.class));
                    overridePendingTransition(0,0);
                    return true;
                }
                return false;
            });
        }
    }

    private List<Bookmark> createSample() {
        List<Bookmark> l = new ArrayList<>();
        l.add(new Bookmark("What is a variable?", "Python Basics", Bookmark.Category.FACTS, R.drawable.ic_tip));
        l.add(new Bookmark("print(\"Hello, World!\")", "Python Basics", Bookmark.Category.CODE, R.drawable.ic_code));
        l.add(new Bookmark("The difference between == and ==", "Advance Python", Bookmark.Category.FACTS, R.drawable.ic_tip));
        l.add(new Bookmark("for i in range(5):", "Python Basics", Bookmark.Category.CODE, R.drawable.ic_code));
        return l;
    }
}
