# PlayNCode API reference

Base URL: `http://<host>:8080/playncode_api/`

| Who is calling | `<host>` |
|---|---|
| Browser / tests on the PC | `localhost` |
| Android emulator | `10.0.2.2` |
| Real phone on the same Wi-Fi | the PC's IPv4 address (`ipconfig`) |

All responses are JSON (`Content-Type: application/json; charset=utf-8`).
POST endpoints accept `application/x-www-form-urlencoded` (what the app sends) or a JSON body.

## How errors are reported

There are two layers, and the app relies on both:

1. **`status` field** – `"success"` or `"error"`, with a human-readable `message`.
   Login, register and the forgot-password steps answer **HTTP 200 even when the request is refused**
   (wrong password, duplicate email, …). The app's Retrofit code only reads the body of 2xx
   responses, so this is how it can show the server's message to the user.
2. **HTTP status code** – used for problems with the request itself or the server:

| HTTP | Meaning | When |
|---|---|---|
| 200 | OK | Request handled (check `status` for success/error) |
| 204 | No Content | `OPTIONS` request |
| 429 | Too Many Requests | Login: 10 wrong passwords for one email lock it for 10 minutes. Register and reset-password: 15 requests a minute per address. `Retry-After` says how long to wait |
| 400 | Bad Request | Lesson endpoint called without a valid `lesson_id` / `language` |
| 403 | Forbidden | Trying to open `includes/` (config and helpers) |
| 404 | Not Found | Lesson does not exist, e.g. one past the last lesson of a course |
| 405 | Method Not Allowed | GET on a POST-only endpoint |
| 500 | Server Error | Database not reachable or unexpected error (details go to Apache's error log, never to the client) |

`get_quiz.php` and `get_coding.php` return a plain JSON **list**, and an empty list `[]`
(HTTP 200) when there is nothing for that lesson.

---

## `GET /` – health check

```json
{"status":"ok","service":"playncode_api","counts":{"lessons":92,"quiz_questions":276,"coding_questions":77}}
```

## `POST /register.php`

| Field | Rules |
|---|---|
| `name` | required, max 100 characters |
| `email` | required, valid email, unique (case-insensitive) |
| `password` | required, 6–72 characters, not only numbers, not the email itself, not a very common password |

| Case | HTTP | Response |
|---|---|---|
| Created | 200 | `{"status":"success","message":"Registration successful"}` |
| Missing field | 200 | `{"status":"error","message":"All fields are required"}` |
| Bad email | 200 | `{"status":"error","message":"Please enter a valid email address"}` |
| Short password | 200 | `{"status":"error","message":"Password must be at least 6 characters"}` |
| Name too long | 200 | `{"status":"error","message":"Name is too long"}` |
| Email taken | 200 | `{"status":"error","message":"An account with this email already exists"}` |
| GET request | 405 | `{"status":"error","message":"Use POST for this endpoint"}` |

## `POST /login.php`

| Field | |
|---|---|
| `email` | case-insensitive |
| `password` | |

| Case | HTTP | Response |
|---|---|---|
| Correct | 200 | `{"status":"success","message":"Login successful","user":{"id":4,"name":"Test Learner","email":"learner@playncode.test"}}` |
| Wrong password **or** unknown email | 200 | `{"status":"error","message":"Invalid email or password"}` (same message, so accounts can't be probed) |
| Missing field | 200 | `{"status":"error","message":"Please enter email and password"}` |
| GET request | 405 | `{"status":"error","message":"Use POST for this endpoint"}` |

The password hash is never returned.

## Forgot password (3 steps)

The app calls these in order. Each is also reachable under its file name (`forgot_password.php`, …);
`.htaccess` maps the short names.

### 1. `POST /forgot-password`

Emails a 6-digit code. Needs the email settings from [backend/README.md](../README.md).

| Field | Rules |
|---|---|
| `email` | required, valid email |

| Case | HTTP | Response |
|---|---|---|
| Any valid email, **with or without** an account | 200 | `{"status":"success","message":"If this email has an account, we have sent a 6-digit code to it."}` |
| Bad or missing email | 200 | `{"status":"error","message":"Please enter a valid email address"}` |
| Email settings missing on the server | 200 | `{"status":"error","message":"Email is not set up on the server yet"}` |
| Mail server refused or not reachable | 200 | `{"status":"error","message":"We couldn't send the email. Please try again."}` |
| More than 5 codes in an hour | 200 | `{"status":"error","message":"Too many codes requested. Please try again in an hour."}` |

A code works for 10 minutes. Asking again within 60 seconds sends nothing; the earlier code stays valid.

### 2. `POST /verify-reset-code`

| Field | |
|---|---|
| `email` | |
| `code` | the 6 digits from the email |

| Case | HTTP | Response |
|---|---|---|
| Correct | 200 | `{"status":"success","message":"Code verified","reset_token":"<64 characters>"}` |
| Wrong, expired, already used, or 5 tries used up | 200 | `{"status":"error","message":"Wrong or expired code. Check it, or request a new one."}` |
| Missing field | 200 | `{"status":"error","message":"All fields are required"}` |

### 3. `POST /reset-password`

| Field | Rules |
|---|---|
| `email` | same email as in step 2 |
| `reset_token` | from step 2; works once, for 10 minutes |
| `new_password` | same rules as `password` in register |

| Case | HTTP | Response |
|---|---|---|
| Changed | 200 | `{"status":"success","message":"Password reset successful. Please log in."}` |
| No token | 200 | `{"status":"error","message":"Please verify the code sent to your email first"}` |
| Wrong, used or expired token | 200 | `{"status":"error","message":"Your code has expired. Please request a new one."}` |
| Short password | 200 | `{"status":"error","message":"Password must be at least 6 characters"}` |
| Missing field | 200 | `{"status":"error","message":"All fields are required"}` |

A GET request to any of the three answers 405. Codes and tokens are stored hashed, in `password_resets`.

## `GET /getLessonDetail.php?lesson_id=<n>&language=<lang>`

`lesson_id` is the lesson **number inside the course** (1, 2, 3…), the same numbers the app's lesson lists use.
`language`: `python, java, c, cpp, javascript, kotlin, php, sql, html, css` (case-insensitive; `c++`, `js`, `py`, `kt` also work).

| Case | HTTP | Response |
|---|---|---|
| Found | 200 | `{"status":"success","message":"Lesson loaded","data":{"id":1,"title":"Introduction to Python","description":"…","content":"…","code_block":"print(\"Hello, Python!\")…","lesson_badge":"LESSON 1"}}` |
| No such lesson / past the end | 404 | `{"status":"error","message":"Lesson not found","data":null}` |
| `lesson_id` / `language` missing or invalid | 400 | `{"status":"error","message":"lesson_id and language are required","data":null}` |

`GET /get_lesson.php?lesson_id=<n>[&language=<lang>]` is an older alias; language defaults to `python`.

## `GET /get_quiz.php?lesson_id=<n>&language=<lang>`

200 with 3 questions per lesson, or `[]`:

```json
[{"question":"Which type stores 4.5?","option_a":"int","option_b":"double","option_c":"boolean","option_d":"char","correct_option":"B"}]
```

`correct_option` is always `A`–`D`.

## `GET /get_coding.php?lesson_id=<n>&language=<lang>`

200 with one exercise per lesson (none for `html`/`css`, which can't be run), or `[]`:

```json
[{"question":"Fix the code so it prints exactly: Hello, World!","starter_code":"#include <iostream>\n…","expected_output":"Hello, World!"}]
```

The app runs the learner's code on JDoodle and compares the trimmed output with `expected_output` exactly.

---

## `POST /run_code.php`

Runs a coding exercise on [JDoodle](https://www.jdoodle.com/compiler-api). The JDoodle keys stay in `includes/run_config.php`.

| Field | Rules |
|---|---|
| `code` | required, at most 20,000 bytes |
| `language` | `python`, `java`, `c`, `cpp`, `javascript`, `php`, `kotlin` or `sql` |

| Case | HTTP | Body |
|---|---|---|
| Code ran | 200 | `{"status":"success","message":"Code ran","output":"Hello, Python!"}` |
| No code | 200 | `{"status":"error","message":"Write code first"}` |
| Keys missing | 200 | `{"status":"error","message":"Code runner is not set up. Add your JDoodle keys to ..."}` |
| More than 20 requests a minute | 429 | `{"status":"error","message":"Too many attempts. Please wait and try again."}` |

## Testing

```powershell
C:\xampp\php\php.exe backend\tests\api_test.php --report=backend\docs\API_TEST_REPORT.md
```

69 checks: every success and error case above with its HTTP code, security checks, all 92 lessons
(detail + 3 quiz questions + coding exercise each, and a 404 one past the end), and HTTP 500 when
MySQL is down (simulated with PHP's built-in server on a closed port). It creates one temporary user
and deletes it afterwards. Latest results: [API_TEST_REPORT.md](API_TEST_REPORT.md).
