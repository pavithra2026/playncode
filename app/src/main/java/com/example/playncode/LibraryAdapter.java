package com.example.playncode;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class LibraryAdapter extends RecyclerView.Adapter<LibraryAdapter.VH> {

    private final List<Course> items;
    private final OnItemClickListener listener;

    public interface OnItemClickListener {
        void onItemClick(Course course);
    }

    public LibraryAdapter(List<Course> items, OnItemClickListener listener) {
        this.items = items;
        this.listener = listener;
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_course, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        Course c = items.get(position);
        holder.title.setText(c.getTitle());
        holder.lessons.setText(c.getLessons());
        holder.icon.setImageResource(c.getIconRes());
        holder.itemView.setOnClickListener(v -> {
            if (listener != null) listener.onItemClick(c);
        });
    }

    @Override
    public int getItemCount() { return items.size(); }

    static class VH extends RecyclerView.ViewHolder {
        ImageView icon;
        TextView title, lessons;
        VH(@NonNull View itemView) {
            super(itemView);
            icon = itemView.findViewById(R.id.course_icon);
            title = itemView.findViewById(R.id.course_title);
            lessons = itemView.findViewById(R.id.course_lessons);
        }
    }
}
