package com.example.playncode.qa.util;

import android.graphics.Bitmap;
import android.util.Log;

import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.rules.TestWatcher;
import org.junit.runner.Description;

import java.io.File;
import java.io.FileOutputStream;

/**
 * Saves a PNG of the screen when a test fails, to
 * /sdcard/Android/data/com.example.playncode/files/qa-screenshots/ (the app's own external files
 * dir, so no storage permission is needed). run-mobile-tests.* pulls them into reports/screenshots.
 */
public class ScreenshotOnFailure extends TestWatcher {
    @Override
    protected void failed(Throwable e, Description d) {
        try {
            Bitmap bmp = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
            if (bmp == null) return;
            File dir = new File(AppState.app().getExternalFilesDir(null), "qa-screenshots");
            //noinspection ResultOfMethodCallIgnored
            dir.mkdirs();
            File f = new File(dir, d.getTestClass().getSimpleName() + "_" + d.getMethodName() + ".png");
            try (FileOutputStream out = new FileOutputStream(f)) {
                bmp.compress(Bitmap.CompressFormat.PNG, 90, out);
            }
            Log.i("PlayNCodeQA", "Failure screenshot: " + f.getAbsolutePath());
        } catch (Throwable t) {
            Log.w("PlayNCodeQA", "Could not save failure screenshot", t);
        }
    }
}
