# API test report

Generated 2026-12-21 09:26 by `backend/tests/api_test.php` against `http://localhost:8080/playncode_api`.

**69 checks: 69 passed, 0 failed.**

## Health check  GET /

| Result | Check |
|---|---|
| PASS | returns 200 with status ok |
| PASS | reports 92 lessons / 276 quiz / 77 coding |
| PASS | Content-Type is JSON |
| PASS | CORS preflight OPTIONS -> 204 |

## Register  POST /register.php

| Result | Check |
|---|---|
| PASS | new account  [HTTP 200, success] |
| PASS | same email again  [HTTP 200, error] |
| PASS | missing name  [HTTP 200, error] |
| PASS | missing email  [HTTP 200, error] |
| PASS | missing password  [HTTP 200, error] |
| PASS | invalid email  [HTTP 200, error] |
| PASS | password under 6 chars  [HTTP 200, error] |
| PASS | name over 100 chars  [HTTP 200, error] |
| PASS | GET not allowed  [HTTP 405, error] |

## Login  POST /login.php

| Result | Check |
|---|---|
| PASS | correct email + password  [HTTP 200, success] |
| PASS | returns user {id, name, email} |
| PASS | never returns the password hash |
| PASS | email is case-insensitive  [HTTP 200, success] |
| PASS | accepts JSON body too  [HTTP 200, success] |
| PASS | wrong password  [HTTP 200, error] |
| PASS | unknown email (same message, no account probing)  [HTTP 200, error] |
| PASS | missing password  [HTTP 200, error] |
| PASS | missing everything  [HTTP 200, error] |
| PASS | SQL injection attempt is rejected  [HTTP 200, error] |
| PASS | GET not allowed  [HTTP 405, error] |

## Reset password  POST /reset-password

| Result | Check |
|---|---|
| PASS | existing account  [HTTP 200, success] |
| PASS | old password no longer works  [HTTP 200, error] |
| PASS | new password works  [HTTP 200, success] |
| PASS | unknown email  [HTTP 200, error] |
| PASS | new password under 6 chars  [HTTP 200, error] |
| PASS | missing fields  [HTTP 200, error] |
| PASS | GET not allowed  [HTTP 405, error] |
| PASS | also reachable as reset_password.php  [HTTP 200, success] |

## Lesson detail  GET /getLessonDetail.php

| Result | Check |
|---|---|
| PASS | python lesson 1  [HTTP 200, success] |
| PASS | data has id,title,description,content,code_block,lesson_badge |
| PASS | lesson_badge is "LESSON 1" |
| PASS | past the last lesson  [HTTP 404, error] |
| PASS | ...and data is null (app shows "completed all lessons") |
| PASS | unknown language  [HTTP 404, error] |
| PASS | lesson_id missing  [HTTP 400, error] |
| PASS | lesson_id 0  [HTTP 400, error] |
| PASS | lesson_id not a number  [HTTP 400, error] |
| PASS | language missing  [HTTP 400, error] |
| PASS | language is case-insensitive (PYTHON)  [HTTP 200, success] |
| PASS | alias c++ -> cpp  [HTTP 200, success] |
| PASS | alias js -> javascript  [HTTP 200, success] |
| PASS | legacy get_lesson.php (defaults to python)  [HTTP 200, success] |

## Quiz  GET /get_quiz.php

| Result | Check |
|---|---|
| PASS | java lesson 3 -> 200 with 3 questions |
| PASS | each item has question, option_a..d, correct_option |
| PASS | unknown lesson -> 200 with empty list (app: "No questions found") |
| PASS | no parameters -> 200 with empty list |

## Coding  GET /get_coding.php

| Result | Check |
|---|---|
| PASS | cpp lesson 1 -> 200 with 1 exercise |
| PASS | item has question, starter_code, expected_output |
| PASS | html lesson -> 200 with empty list (no runnable exercise) |
| PASS | unknown lesson -> 200 with empty list |

## Security

| Result | Check |
|---|---|
| PASS | includes/ folder is blocked -> 403 |
| PASS | no directory listing -> 403 |
| PASS | SQL injection in language -> 404, no data leak |

## All lesson content (92 lessons x detail + quiz + coding)

| Result | Check |
|---|---|
| PASS | python     10 lessons: detail, 3 quiz each, 1 coding each; lesson 11 is 404 |
| PASS | java       12 lessons: detail, 3 quiz each, 1 coding each; lesson 13 is 404 |
| PASS | c           7 lessons: detail, 3 quiz each, 1 coding each; lesson 8 is 404 |
| PASS | cpp        11 lessons: detail, 3 quiz each, 1 coding each; lesson 12 is 404 |
| PASS | javascript 10 lessons: detail, 3 quiz each, 1 coding each; lesson 11 is 404 |
| PASS | kotlin      9 lessons: detail, 3 quiz each, 1 coding each; lesson 10 is 404 |
| PASS | php        10 lessons: detail, 3 quiz each, 1 coding each; lesson 11 is 404 |
| PASS | sql         8 lessons: detail, 3 quiz each, 1 coding each; lesson 9 is 404 |
| PASS | html        9 lessons: detail, 3 quiz each, no coding; lesson 10 is 404 |
| PASS | css         6 lessons: detail, 3 quiz each, no coding; lesson 7 is 404 |

## Database unavailable -> 500

| Result | Check |
|---|---|
| PASS | login when MySQL is down  [HTTP 500, error] |
| PASS | lesson when MySQL is down  [HTTP 500, error] |
