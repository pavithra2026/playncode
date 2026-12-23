package com.example.playncode.qa.util;

import static androidx.test.espresso.Espresso.onView;

import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.view.View;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import androidx.test.espresso.matcher.BoundedMatcher;

import com.google.android.material.textfield.TextInputLayout;

import org.hamcrest.Description;
import org.hamcrest.Matcher;
import org.hamcrest.TypeSafeMatcher;

/** Custom matchers and readers used by the page objects. */
public final class ViewUtils {
    private ViewUtils() {}

    /** Reads the text of a TextView/EditText. */
    public static String textOf(Matcher<View> matcher) {
        final String[] out = {null};
        onView(matcher).check((view, noView) -> {
            if (noView != null) throw noView;
            out[0] = ((TextView) view).getText().toString();
        });
        return out[0];
    }

    /** TextInputLayout whose error text equals {@code expected} (null = no error shown). */
    public static Matcher<View> hasInputError(final String expected) {
        return new BoundedMatcher<View, TextInputLayout>(TextInputLayout.class) {
            @Override public void describeTo(Description d) { d.appendText("TextInputLayout with error: " + expected); }
            @Override protected boolean matchesSafely(TextInputLayout til) {
                CharSequence e = til.getError();
                if (expected == null) return e == null || e.length() == 0;
                return e != null && expected.contentEquals(e);
            }
        };
    }

    public static Matcher<View> hasBackgroundColor(final int argb) {
        return new TypeSafeMatcher<View>() {
            @Override public void describeTo(Description d) { d.appendText("background color #" + Integer.toHexString(argb)); }
            @Override protected boolean matchesSafely(View v) {
                Drawable bg = v.getBackground();
                return bg instanceof ColorDrawable && ((ColorDrawable) bg).getColor() == argb;
            }
        };
    }

    public static Matcher<View> recyclerItemCount(final int count) {
        return new BoundedMatcher<View, RecyclerView>(RecyclerView.class) {
            @Override public void describeTo(Description d) { d.appendText("RecyclerView with " + count + " items"); }
            @Override protected boolean matchesSafely(RecyclerView rv) {
                return rv.getAdapter() != null && rv.getAdapter().getItemCount() == count;
            }
        };
    }

    public static int recyclerCount(Matcher<View> rv) {
        final int[] n = {-1};
        onView(rv).check((view, noView) -> {
            if (noView != null) throw noView;
            RecyclerView r = (RecyclerView) view;
            n[0] = r.getAdapter() == null ? 0 : r.getAdapter().getItemCount();
        });
        return n[0];
    }

    /** Text of {@code childId} inside the RecyclerView row at {@code position} (row must be laid out). */
    public static String recyclerRowText(Matcher<View> rv, final int position, final int childId) {
        final String[] out = {null};
        onView(rv).check((view, noView) -> {
            if (noView != null) throw noView;
            RecyclerView.ViewHolder vh = ((RecyclerView) view).findViewHolderForAdapterPosition(position);
            if (vh == null) throw new AssertionError("Row " + position + " is not laid out");
            out[0] = ((TextView) vh.itemView.findViewById(childId)).getText().toString();
        });
        return out[0];
    }

    /** Matches the n-th view among siblings that match {@code matcher}; useful for duplicated ids. */
    public static Matcher<View> first(@NonNull final Matcher<View> matcher) {
        return new TypeSafeMatcher<View>() {
            boolean found = false;
            @Override public void describeTo(Description d) { d.appendText("first "); matcher.describeTo(d); }
            @Override protected boolean matchesSafely(View v) {
                if (found) return false;
                if (matcher.matches(v)) { found = true; return true; }
                return false;
            }
        };
    }
}
