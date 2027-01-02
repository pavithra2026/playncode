package com.example.playncode.adapter;

import android.content.Context;
import android.content.Intent;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.playncode.LessonDetailActivity;
import com.example.playncode.R;
import com.example.playncode.model.LessonModel;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class LessonAdapter extends RecyclerView.Adapter<LessonAdapter.ViewHolder> {

    private Context context;
    private final List<LessonModel> allLessons;
    private final List<LessonModel> lessons; // the ones matching the search

    public LessonAdapter(Context context, List<LessonModel> lessons) {
        this.context = context;
        this.allLessons = lessons;
        this.lessons = new ArrayList<>(lessons);
    }

    /** Typing in the box keeps only the lessons whose title contains the text. */
    public void searchWith(EditText box) {
        box.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}
            @Override public void afterTextChanged(Editable s) { filter(s.toString()); }
        });
    }

    private void filter(String text) {
        String query = text.trim().toLowerCase(Locale.ROOT);
        lessons.clear();
        for (LessonModel l : allLessons) {
            if (l.getTitle().toLowerCase(Locale.ROOT).contains(query)) lessons.add(l);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context)
                .inflate(R.layout.item_lesson, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {

        LessonModel lesson = lessons.get(position);

        holder.tvTitle.setText(lesson.getTitle());
        holder.tvStatus.setText(lesson.getStatus());

        holder.itemView.setOnClickListener(v -> {
            Intent intent = new Intent(context, LessonDetailActivity.class);
            intent.putExtra("LESSON_ID", lesson.getId());
            intent.putExtra("LANGUAGE", lesson.getLanguage());
            intent.putExtra("lesson_title", lesson.getTitle());
            context.startActivity(intent);
        });
    }

    @Override
    public int getItemCount() {
        return lessons.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {

        TextView tvTitle, tvStatus;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvTitle = itemView.findViewById(R.id.tvTitle);
            tvStatus = itemView.findViewById(R.id.tvStatus);
        }
    }
}
