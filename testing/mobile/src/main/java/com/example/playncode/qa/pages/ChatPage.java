package com.example.playncode.qa.pages;

import com.example.playncode.R;

public class ChatPage extends Page {
    public ChatPage assertShown() { shows(R.id.btnSend); return this; }
    public ChatPage message(String s) { type(R.id.etUserInput, s); return this; }
    public void send() { tap(R.id.btnSend); }
    public String transcript() { return text(R.id.tvChatOutput); }
    public String input() { return text(R.id.etUserInput); }
    public void back() { tap(R.id.btn_back); }
}
