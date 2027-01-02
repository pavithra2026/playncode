package com.example.playncode.qa.tests;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.Assume.assumeTrue;

import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.playncode.BuildConfig;
import com.example.playncode.FactsChatActivity;
import com.example.playncode.qa.base.BaseTest;
import com.example.playncode.qa.pages.ChatPage;
import com.example.playncode.qa.util.DeviceState;
import com.example.playncode.qa.util.Waits;

import org.junit.Test;
import org.junit.runner.RunWith;

/** Daily Facts chatbot screen. Replies from OpenRouter are not automated (external, needs a key). */
@RunWith(AndroidJUnit4.class)
public class ChatTest extends BaseTest {
    private final ChatPage chat = new ChatPage();

    private void open() {
        launch(FactsChatActivity.class);
        chat.assertShown();
    }

    @Test
    public void MOB_212_chatShowsReadyGreeting() {
        open();
        assertTrue(chat.transcript().contains("Programming Chatbot Ready!"));
    }

    @Test
    public void MOB_213_chatEmptyMessageIgnored() {
        open();
        String before = chat.transcript();
        chat.message("   ").send();
        Waits.pause(500);
        assertEquals(before, chat.transcript());
    }

    @Test
    public void MOB_214_chatSendAppendsAndClearsInput() {
        open();
        chat.message("What is a list?").send();
        Waits.until("message appended", UI, () -> chat.transcript().contains("You: What is a list?"));
        assertEquals("", chat.input());
    }

    @Test
    public void MOB_215_chatWithoutKeyExplainsSetup() {
        assumeTrue("Applies when openrouter.apiKey is not configured", BuildConfig.OPENROUTER_API_KEY.isEmpty());
        open();
        chat.message("Hello").send();
        Waits.until("setup hint shown", UI, () -> chat.transcript().contains("The chatbot isn't set up yet"));
    }

    /** Needs a build with any key in openrouter.apiKey. The device is offline, so nothing is sent. */
    @Test
    public void MOB_218_chatOfflineShowsError() {
        assumeTrue("Applies when openrouter.apiKey is configured", !BuildConfig.OPENROUTER_API_KEY.isEmpty());
        open();
        DeviceState.networkOff();
        try {
            chat.message("Hello").send();
            Waits.until("error shown", 30_000, () -> chat.transcript().contains("Error - "));
        } finally {
            DeviceState.networkOn();
        }
    }

    @Test
    public void MOB_216_chatMessagesKeepOrder() {
        assumeTrue("Avoids calling the paid API", BuildConfig.OPENROUTER_API_KEY.isEmpty());
        open();
        for (String m : new String[]{"first", "second", "third"}) chat.message(m).send();
        Waits.until("three messages shown", UI, () -> chat.transcript().contains("You: third"));
        String t = chat.transcript();
        assertTrue(t.indexOf("You: first") < t.indexOf("You: second") && t.indexOf("You: second") < t.indexOf("You: third"));
    }
}
