package com.example.playncode;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class BookmarksAdapter extends RecyclerView.Adapter<BookmarksAdapter.VH> {

    private final List<Bookmark> original;
    private final List<Bookmark> items;
    private final OnItemClickListener listener;

    public interface OnItemClickListener {
        void onItemClick(Bookmark item);
    }

    public BookmarksAdapter(List<Bookmark> data, OnItemClickListener listener) {
        this.original = new ArrayList<>(data);
        this.items = new ArrayList<>(data);
        this.listener = listener;
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_bookmark, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        Bookmark b = items.get(position);
        holder.title.setText(b.getTitle());
        holder.from.setText("From : " + b.getFrom());
        holder.icon.setImageResource(b.getIconRes());
        holder.itemView.setOnClickListener(v -> {
            if (listener != null) listener.onItemClick(b);
        });
    }

    @Override
    public int getItemCount() { return items.size(); }

    public void filter(String query, Bookmark.Category cat) {
        String q = (query == null) ? "" : query.trim().toLowerCase();
        items.clear();
        for (Bookmark b : original) {
            boolean matchesCat = (cat == Bookmark.Category.ALL) || (b.getCategory() == cat);
            boolean matchesQuery = q.isEmpty() || b.getTitle().toLowerCase().contains(q) || b.getFrom().toLowerCase().contains(q);
            if (matchesCat && matchesQuery) items.add(b);
        }
        notifyDataSetChanged();
    }

    static class VH extends RecyclerView.ViewHolder {
        ImageView icon;
        TextView title;
        TextView from;
        ImageView chev;

        VH(@NonNull View itemView) {
            super(itemView);
            icon = itemView.findViewById(R.id.item_icon);
            title = itemView.findViewById(R.id.item_title);
            from = itemView.findViewById(R.id.item_subtitle);
            chev = itemView.findViewById(R.id.item_arrow);
        }
    }
}
