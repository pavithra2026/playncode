<?php
/**
 * End-to-end test of every PlayNCode API endpoint: success paths, every error path,
 * HTTP status codes, response shapes, and all 92 lessons' content.
 *
 * Run (backend must be running):
 *   C:\xampp\php\php.exe backend\tests\api_test.php
 *   C:\xampp\php\php.exe backend\tests\api_test.php --base=http://localhost:8080/playncode_api --report=docs\API_TEST_REPORT.md
 *
 * Creates one temporary user (apitest-<random>@playncode.test) and deletes it at the end.
 * Exit code 0 = all passed, 1 = something failed.
 */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }

$opts = getopt('', ['base::', 'report::']);
$BASE = rtrim($opts['base'] ?? 'http://localhost:8080/playncode_api', '/');
$REPORT = $opts['report'] ?? null;

$results = [];   // [section, name, pass, detail]
$section = '';
function section(string $s): void { global $section; $section = $s; echo "\n== $s\n"; }

/** HTTP request; returns [status, decodedJsonOrNull, rawBody] */
function req(string $method, string $path, array $form = null, string $rawBody = null, array $headers = []): array {
    global $BASE, $LAST_HEADERS;
    $hdr = $headers;
    $content = null;
    if ($form !== null) { $content = http_build_query($form); $hdr[] = 'Content-Type: application/x-www-form-urlencoded'; }
    if ($rawBody !== null) { $content = $rawBody; }
    $ctx = stream_context_create(['http' => [
        'method' => $method, 'header' => implode("\r\n", $hdr), 'content' => $content,
        'ignore_errors' => true, 'timeout' => 15, 'follow_location' => 0,
    ]]);
    $body = @file_get_contents($BASE . $path, false, $ctx);
    $status = 0;
    $LAST_HEADERS = $http_response_header ?? [];
    foreach ($LAST_HEADERS as $h) if (preg_match('#^HTTP/\S+ (\d{3})#', $h, $m)) $status = (int)$m[1];
    return [$status, json_decode((string)$body, true), (string)$body];
}

function check(string $name, bool $pass, string $detail = ''): void {
    global $results, $section;
    $results[] = [$section, $name, $pass, $detail];
    echo ($pass ? "  PASS " : "  FAIL ") . $name . ($pass || $detail === '' ? '' : "  -> $detail") . "\n";
}

/** Check HTTP code + status field + message. */
function expect(string $name, array $r, int $code, ?string $status = null, ?string $msgContains = null): void {
    [$c, $j] = $r;
    $ok = $c === $code;
    $why = "HTTP $c";
    if ($status !== null) { $ok = $ok && is_array($j) && ($j['status'] ?? null) === $status; $why .= ', status=' . json_encode($j['status'] ?? null); }
    if ($msgContains !== null) { $ok = $ok && is_array($j) && stripos($j['message'] ?? '', $msgContains) !== false; $why .= ', message=' . json_encode($j['message'] ?? null); }
    check($name . "  [HTTP $code" . ($status ? ", $status" : '') . ']', $ok, $why);
}

$email = 'apitest-' . bin2hex(random_bytes(4)) . '@playncode.test';
$pass1 = 'firstPass1';
$pass2 = 'secondPass2';

// ---------------------------------------------------------------------------
section('Health check  GET /');
[$c, $j] = $r = req('GET', '/');
check('returns 200 with status ok', $c === 200 && ($j['status'] ?? '') === 'ok', "HTTP $c");
check('reports 92 lessons / 276 quiz / 77 coding', ($j['counts']['lessons'] ?? 0) === 92 && ($j['counts']['quiz_questions'] ?? 0) === 276 && ($j['counts']['coding_questions'] ?? 0) === 77, json_encode($j['counts'] ?? null));
check('Content-Type is JSON', (bool)preg_grep('#^Content-Type: application/json#i', $LAST_HEADERS), '');
[$c] = req('OPTIONS', '/login.php');
check('CORS preflight OPTIONS -> 204', $c === 204, "HTTP $c");

// ---------------------------------------------------------------------------
section('Register  POST /register.php');
expect('new account', req('POST', '/register.php', ['name' => 'API Tester', 'email' => $email, 'password' => $pass1]), 200, 'success', 'Registration successful');
expect('same email again', req('POST', '/register.php', ['name' => 'API Tester', 'email' => strtoupper($email), 'password' => $pass1]), 200, 'error', 'already exists');
expect('missing name', req('POST', '/register.php', ['email' => 'x@y.test', 'password' => $pass1]), 200, 'error', 'All fields are required');
expect('missing email', req('POST', '/register.php', ['name' => 'X', 'password' => $pass1]), 200, 'error', 'All fields are required');
expect('missing password', req('POST', '/register.php', ['name' => 'X', 'email' => 'x@y.test']), 200, 'error', 'All fields are required');
expect('invalid email', req('POST', '/register.php', ['name' => 'X', 'email' => 'not-an-email', 'password' => $pass1]), 200, 'error', 'valid email');
expect('password under 6 chars', req('POST', '/register.php', ['name' => 'X', 'email' => 'x@y.test', 'password' => '12345']), 200, 'error', 'at least 6');
expect('name over 100 chars', req('POST', '/register.php', ['name' => str_repeat('a', 101), 'email' => 'x@y.test', 'password' => $pass1]), 200, 'error', 'too long');
expect('GET not allowed', req('GET', '/register.php?name=a&email=a@b.test&password=123456'), 405, 'error', 'POST');

// ---------------------------------------------------------------------------
section('Login  POST /login.php');
$r = req('POST', '/login.php', ['email' => $email, 'password' => $pass1]);
expect('correct email + password', $r, 200, 'success', 'Login successful');
$u = $r[1]['user'] ?? null;
check('returns user {id, name, email}', is_array($u) && is_int($u['id']) && $u['name'] === 'API Tester' && $u['email'] === $email, json_encode($u));
check('never returns the password hash', strpos($r[2], 'password') === false, 'body mentions password');
expect('email is case-insensitive', req('POST', '/login.php', ['email' => strtoupper($email), 'password' => $pass1]), 200, 'success');
expect('accepts JSON body too', req('POST', '/login.php', null, json_encode(['email' => $email, 'password' => $pass1]), ['Content-Type: application/json']), 200, 'success');
expect('wrong password', req('POST', '/login.php', ['email' => $email, 'password' => 'wrongPass']), 200, 'error', 'Invalid email or password');
expect('unknown email (same message, no account probing)', req('POST', '/login.php', ['email' => 'nobody-' . $email, 'password' => $pass1]), 200, 'error', 'Invalid email or password');
expect('missing password', req('POST', '/login.php', ['email' => $email]), 200, 'error', 'Please enter email and password');
expect('missing everything', req('POST', '/login.php', []), 200, 'error', 'Please enter email and password');
expect('SQL injection attempt is rejected', req('POST', '/login.php', ['email' => "' OR '1'='1", 'password' => "' OR '1'='1"]), 200, 'error', 'Invalid email or password');
expect('GET not allowed', req('GET', '/login.php?email=a&password=b'), 405, 'error', 'POST');

// ---------------------------------------------------------------------------
section('Reset password  POST /reset-password');
expect('existing account', req('POST', '/reset-password', ['email' => $email, 'new_password' => $pass2]), 200, 'success', 'Password reset successful');
expect('old password no longer works', req('POST', '/login.php', ['email' => $email, 'password' => $pass1]), 200, 'error');
expect('new password works', req('POST', '/login.php', ['email' => $email, 'password' => $pass2]), 200, 'success');
expect('unknown email', req('POST', '/reset-password', ['email' => 'nobody-' . $email, 'new_password' => $pass2]), 200, 'error', 'No account found');
expect('new password under 6 chars', req('POST', '/reset-password', ['email' => $email, 'new_password' => '123']), 200, 'error', 'at least 6');
expect('missing fields', req('POST', '/reset-password', ['email' => $email]), 200, 'error', 'All fields are required');
expect('GET not allowed', req('GET', '/reset-password'), 405, 'error', 'POST');
expect('also reachable as reset_password.php', req('POST', '/reset_password.php', ['email' => $email, 'new_password' => $pass1]), 200, 'success');

// ---------------------------------------------------------------------------
section('Lesson detail  GET /getLessonDetail.php');
$r = req('GET', '/getLessonDetail.php?lesson_id=1&language=python');
expect('python lesson 1', $r, 200, 'success');
$d = $r[1]['data'] ?? [];
$keys = ['id', 'title', 'description', 'content', 'code_block', 'lesson_badge'];
check('data has id,title,description,content,code_block,lesson_badge', $d && !array_diff($keys, array_keys($d)), implode(',', array_keys($d)));
check('lesson_badge is "LESSON 1"', ($d['lesson_badge'] ?? '') === 'LESSON 1', json_encode($d['lesson_badge'] ?? null));
$r = req('GET', '/getLessonDetail.php?lesson_id=11&language=python');
expect('past the last lesson', $r, 404, 'error', 'Lesson not found');
check('...and data is null (app shows "completed all lessons")', array_key_exists('data', $r[1] ?? []) && $r[1]['data'] === null, json_encode($r[1]));
expect('unknown language', req('GET', '/getLessonDetail.php?lesson_id=1&language=cobol'), 404, 'error', 'Lesson not found');
expect('lesson_id missing', req('GET', '/getLessonDetail.php?language=python'), 400, 'error', 'required');
expect('lesson_id 0', req('GET', '/getLessonDetail.php?lesson_id=0&language=python'), 400, 'error', 'required');
expect('lesson_id not a number', req('GET', '/getLessonDetail.php?lesson_id=abc&language=python'), 400, 'error', 'required');
expect('language missing', req('GET', '/getLessonDetail.php?lesson_id=1'), 400, 'error', 'required');
expect('language is case-insensitive (PYTHON)', req('GET', '/getLessonDetail.php?lesson_id=1&language=PYTHON'), 200, 'success');
expect('alias c++ -> cpp', req('GET', '/getLessonDetail.php?lesson_id=1&language=' . urlencode('c++')), 200, 'success');
expect('alias js -> javascript', req('GET', '/getLessonDetail.php?lesson_id=1&language=js'), 200, 'success');
expect('legacy get_lesson.php (defaults to python)', req('GET', '/get_lesson.php?lesson_id=2'), 200, 'success');

// ---------------------------------------------------------------------------
section('Quiz  GET /get_quiz.php');
[$c, $q] = req('GET', '/get_quiz.php?lesson_id=3&language=java');
check('java lesson 3 -> 200 with 3 questions', $c === 200 && is_array($q) && count($q) === 3, "HTTP $c, " . (is_array($q) ? count($q) : 'not a list'));
$qk = ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_option'];
check('each item has question, option_a..d, correct_option', is_array($q) && $q && !array_diff($qk, array_keys($q[0])), '');
[$c, $q] = req('GET', '/get_quiz.php?lesson_id=99&language=java');
check('unknown lesson -> 200 with empty list (app: "No questions found")', $c === 200 && $q === [], "HTTP $c " . json_encode($q));
[$c, $q] = req('GET', '/get_quiz.php');
check('no parameters -> 200 with empty list', $c === 200 && $q === [], "HTTP $c");

// ---------------------------------------------------------------------------
section('Coding  GET /get_coding.php');
[$c, $q] = req('GET', '/get_coding.php?lesson_id=1&language=cpp');
check('cpp lesson 1 -> 200 with 1 exercise', $c === 200 && is_array($q) && count($q) === 1, "HTTP $c");
check('item has question, starter_code, expected_output', is_array($q) && $q && !array_diff(['question', 'starter_code', 'expected_output'], array_keys($q[0])), '');
[$c, $q] = req('GET', '/get_coding.php?lesson_id=1&language=html');
check('html lesson -> 200 with empty list (no runnable exercise)', $c === 200 && $q === [], "HTTP $c " . json_encode($q));
[$c, $q] = req('GET', '/get_coding.php?lesson_id=99&language=python');
check('unknown lesson -> 200 with empty list', $c === 200 && $q === [], "HTTP $c");

// ---------------------------------------------------------------------------
section('Security');
[$c] = req('GET', '/includes/config.php');
check('includes/ folder is blocked -> 403', $c === 403, "HTTP $c");
[$c] = req('GET', '/includes/');
check('no directory listing -> 403', $c === 403, "HTTP $c");
[$c, , $raw] = req('GET', '/getLessonDetail.php?lesson_id=1&language=' . urlencode("python' OR 1=1 -- "));
check('SQL injection in language -> 404, no data leak', $c === 404, "HTTP $c");

// ---------------------------------------------------------------------------
section('All lesson content (92 lessons x detail + quiz + coding)');
$langs = ['python' => 10, 'java' => 12, 'c' => 7, 'cpp' => 11, 'javascript' => 10, 'kotlin' => 9, 'php' => 10, 'sql' => 8, 'html' => 9, 'css' => 6];
foreach ($langs as $lang => $n) {
    $bad = [];
    for ($i = 1; $i <= $n; $i++) {
        [$c, $j] = req('GET', "/getLessonDetail.php?lesson_id=$i&language=$lang");
        if ($c !== 200 || empty($j['data']['title']) || empty($j['data']['content']) || empty($j['data']['code_block'])) $bad[] = "detail $i";
        [$c, $q] = req('GET', "/get_quiz.php?lesson_id=$i&language=$lang");
        if ($c !== 200 || !is_array($q) || count($q) !== 3) { $bad[] = "quiz $i"; }
        else foreach ($q as $x) if (!in_array($x['correct_option'], ['A', 'B', 'C', 'D'], true)) $bad[] = "quiz $i answer";
        [$c, $q] = req('GET', "/get_coding.php?lesson_id=$i&language=$lang");
        $want = in_array($lang, ['html', 'css'], true) ? 0 : 1;
        if ($c !== 200 || !is_array($q) || count($q) !== $want) $bad[] = "coding $i";
    }
    [$c] = req('GET', '/getLessonDetail.php?lesson_id=' . ($n + 1) . "&language=$lang");
    if ($c !== 404) $bad[] = 'lesson ' . ($n + 1) . " should be 404, got $c";
    check(sprintf('%-10s %2d lessons: detail, 3 quiz each, %s; lesson %d is 404', $lang, $n,
        in_array($lang, ['html', 'css'], true) ? 'no coding' : '1 coding each', $n + 1), !$bad, implode('; ', $bad));
}

// ---------------------------------------------------------------------------
section('Database unavailable -> 500');
// Serve the API with PHP's built-in server pointed at a closed MySQL port.
$php = PHP_BINARY;
$port = 8099;
$env = array_merge(getenv(), ['PLAYNCODE_DB_PORT' => '1', 'PLAYNCODE_DB_HOST' => '127.0.0.1']);
$proc = proc_open([$php, '-S', "127.0.0.1:$port", '-t', dirname(__DIR__) . '/playncode_api'],
    [1 => ['file', 'NUL', 'w'], 2 => ['file', 'NUL', 'w']], $pipes, null, $env);
usleep(800000);
$saved = $BASE; $BASE = "http://127.0.0.1:$port";
expect('login when MySQL is down', req('POST', '/login.php', ['email' => $email, 'password' => $pass1]), 500, 'error', 'Database error');
expect('lesson when MySQL is down', req('GET', '/getLessonDetail.php?lesson_id=1&language=python'), 500, 'error', 'Database error');
$BASE = $saved;
if (is_resource($proc)) { proc_terminate($proc); proc_close($proc); }

// ---------------------------------------------------------------------------
// Clean up the temporary user
require dirname(__DIR__) . '/playncode_api/includes/config.php';
try {
    $pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME, DB_USER, DB_PASS);
    $pdo->prepare('DELETE FROM users WHERE email = ?')->execute([$email]);
} catch (Throwable $e) { echo "\n(note: could not delete test user $email: {$e->getMessage()})\n"; }

$total = count($results);
$failed = array_values(array_filter($results, fn($r) => !$r[2]));
printf("\n%d checks, %d passed, %d failed\n", $total, $total - count($failed), count($failed));

if ($REPORT) {
    $md = "# API test report\n\nGenerated " . date('Y-m-d H:i') . " by `backend/tests/api_test.php` against `$BASE`.\n\n";
    $md .= sprintf("**%d checks: %d passed, %d failed.**\n", $total, $total - count($failed), count($failed));
    $cur = null;
    foreach ($results as [$sec, $name, $ok, $detail]) {
        if ($sec !== $cur) { $md .= "\n## $sec\n\n| Result | Check |\n|---|---|\n"; $cur = $sec; }
        $md .= '| ' . ($ok ? 'PASS' : 'FAIL') . ' | ' . str_replace('|', '\\|', $name) . ($ok ? '' : ' — ' . str_replace('|', '\\|', $detail)) . " |\n";
    }
    file_put_contents($REPORT, $md);
    echo "Report written to $REPORT\n";
}
exit($failed ? 1 : 0);
