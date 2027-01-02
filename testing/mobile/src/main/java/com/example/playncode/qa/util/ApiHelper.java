package com.example.playncode.qa.util;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Talks to the PlayNCode API directly (outside the UI) to prepare test data.
 * Every test user is unique and uses the reserved .test domain; no real credentials are used.
 */
public final class ApiHelper {
    private ApiHelper() {}

    public static final class TestUser {
        public final String name;
        public final String email;
        public String password;

        TestUser(String name, String email, String password) {
            this.name = name;
            this.email = email;
            this.password = password;
        }

        @Override public String toString() { return name + " <" + email + ">"; }
    }

    /** A user that does not exist yet (not registered). */
    public static TestUser newUserData() {
        String tag = System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6);
        return new TestUser("QA Learner " + tag.substring(tag.length() - 6),
                "qa-" + tag + "@playncode.test",
                "Qa-" + UUID.randomUUID().toString().substring(0, 10));
    }

    /** Registers a brand-new unique user through register.php and returns it. */
    public static TestUser createUser() {
        TestUser u = newUserData();
        register(u.name, u.email, u.password);
        return u;
    }

    public static JSONObject register(String name, String email, String password) {
        Map<String, String> f = new LinkedHashMap<>();
        f.put("name", name);
        f.put("email", email);
        f.put("password", password);
        JSONObject r = postForm("register.php", f);
        if (!"success".equals(r.optString("status"))) {
            throw new IllegalStateException("register.php refused test user " + email + ": " + r);
        }
        return r;
    }

    public static JSONObject login(String email, String password) {
        Map<String, String> f = new LinkedHashMap<>();
        f.put("email", email);
        f.put("password", password);
        return postForm("login.php", f);
    }

    /**
     * Code from the last email sent to this address, or null when testing/tools/fake_smtp.py is not
     * running on the PC (real emails cannot be read by the tests).
     */
    public static String emailedCode(String email) {
        try {
            String host = new URL(TestConfig.apiBase()).getHost();
            HttpURLConnection c = (HttpURLConnection) new URL("http://" + host + ":2580/" + email).openConnection();
            c.setConnectTimeout(3000);
            c.setReadTimeout(3000);
            if (c.getResponseCode() != 200) return null;
            Matcher m = Pattern.compile("code is: (\\d{6})").matcher(read(c.getInputStream()));
            return m.find() ? m.group(1) : null;
        } catch (Exception e) {
            return null;
        }
    }

    /** True if testing/tools/fake_smtp.py is running on the PC. */
    public static boolean fakeInboxRunning() {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL("http://" + new URL(TestConfig.apiBase()).getHost() + ":2580/").openConnection();
            c.setConnectTimeout(3000);
            c.setReadTimeout(3000);
            return c.getResponseCode() == 404;
        } catch (Exception e) {
            return false;
        }
    }

    /** False when the backend has no JDoodle keys. Sends no code, so no quota is used. */
    public static boolean codeRunnerReady() {
        return !postForm("run_code.php", new LinkedHashMap<>()).optString("message").startsWith("Code runner is not set up");
    }

    /** True if GET / answers 200 within the timeout. */
    public static boolean isReachable(int timeoutMs) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(TestConfig.apiBase()).openConnection();
            c.setConnectTimeout(timeoutMs);
            c.setReadTimeout(timeoutMs);
            int code = c.getResponseCode();
            c.disconnect();
            return code == 200;
        } catch (Exception e) {
            return false;
        }
    }

    public static JSONObject postForm(String path, Map<String, String> fields) {
        try {
            StringBuilder body = new StringBuilder();
            for (Map.Entry<String, String> e : fields.entrySet()) {
                if (body.length() > 0) body.append('&');
                body.append(URLEncoder.encode(e.getKey(), "UTF-8")).append('=')
                        .append(URLEncoder.encode(e.getValue(), "UTF-8"));
            }
            HttpURLConnection c = (HttpURLConnection) new URL(TestConfig.apiBase() + path).openConnection();
            c.setRequestMethod("POST");
            c.setConnectTimeout(8000);
            c.setReadTimeout(15000);
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            try (OutputStream os = c.getOutputStream()) {
                os.write(body.toString().getBytes(StandardCharsets.UTF_8));
            }
            int code = c.getResponseCode();
            InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
            String text = read(in);
            c.disconnect();
            return new JSONObject(text);
        } catch (Exception e) {
            throw new IllegalStateException("API call " + path + " failed against " + TestConfig.apiBase()
                    + " - is the backend running?", e);
        }
    }

    private static String read(InputStream in) throws Exception {
        if (in == null) return "{}";
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return out.toString("UTF-8");
    }
}
