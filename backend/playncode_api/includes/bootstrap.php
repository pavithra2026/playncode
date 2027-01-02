<?php
// Shared helpers: DB connection, JSON output, request input.
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header('Referrer-Policy: no-referrer');
header_remove('X-Powered-By');
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
    header('Strict-Transport-Security: max-age=31536000');
}
// No CORS headers: only the Android app calls this API, so other websites must not be able to.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

// Never leak PHP warnings into the JSON body.
ini_set('display_errors', '0');
error_reporting(E_ALL);

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            // Reuse connections: a new one per request runs Windows out of ports under load.
            PDO::ATTR_PERSISTENT => true,
            // Unused ones close after 20 s, or after a busy hour nobody else (phpMyAdmin) could connect.
            PDO::MYSQL_ATTR_INIT_COMMAND => 'SET SESSION wait_timeout = 20',
        ]);
    }
    return $pdo;
}

function respond($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** status/message response used by login, register and reset-password. */
function status(string $status, string $message, array $extra = [], int $code = 200): void {
    respond(array_merge(['status' => $status, 'message' => $message], $extra), $code);
}

/** Read a field from form-urlencoded POST, JSON body, or query string. Passwords are read with $trim = false. */
function input(string $key, bool $trim = true): ?string {
    static $json = null;
    $clean = fn($v) => $trim ? trim((string)$v) : (string)$v;
    if (isset($_POST[$key])) return $clean($_POST[$key]);
    if ($json === null) {
        $decoded = json_decode(file_get_contents('php://input') ?: '', true);
        $json = is_array($decoded) ? $decoded : [];
    }
    if (isset($json[$key])) return $clean($json[$key]);
    if (isset($_GET[$key])) return $clean($_GET[$key]);
    return null;
}

function require_post(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        status('error', 'Use POST for this endpoint', [], 405);
    }
    header('Cache-Control: no-store'); // answers about accounts must not be cached
}

/** Why a new password is refused, or null when it is fine. */
function password_problem(string $password, string $email): ?string {
    if (mb_strlen($password) < 6) return 'Password must be at least 6 characters';
    if (strlen($password) > 72) return 'Password is too long (72 characters at most)'; // bcrypt ignores the rest
    if (ctype_digit($password)) return 'Password cannot be only numbers. Add some letters.';
    if (strcasecmp(trim($password), $email) === 0) return 'Password cannot be the same as your email';
    $common = ['password', 'password1', 'passw0rd', 'qwerty', 'qwerty123', 'abc123', 'iloveyou', 'admin123', 'welcome', 'letmein'];
    if (in_array(strtolower($password), $common, true)) return 'That password is too common. Choose another one.';
    return null;
}

/** Load tests run with PLAYNCODE_RATE_LIMITS=off; everywhere else the limits are on. */
function rate_limits_on(): bool {
    return getenv('PLAYNCODE_RATE_LIMITS') !== 'off';
}

function rate_bucket(string $action, string $who): string {
    return hash('sha256', $action . '|' . $who);
}

/** Count one more hit in the bucket and return the total for the current window. */
function rate_hit(string $bucket, int $windowSeconds): int {
    db()->prepare('INSERT INTO rate_limits (bucket, hits, window_started_at) VALUES (?, 1, NOW())
        ON DUPLICATE KEY UPDATE
            hits = IF(window_started_at < NOW() - INTERVAL ? SECOND, 1, hits + 1),
            window_started_at = IF(window_started_at < NOW() - INTERVAL ? SECOND, NOW(), window_started_at)')
        ->execute([$bucket, $windowSeconds, $windowSeconds]);
    return rate_count($bucket, $windowSeconds);
}

function rate_count(string $bucket, int $windowSeconds): int {
    $stmt = db()->prepare('SELECT hits FROM rate_limits WHERE bucket = ? AND window_started_at >= NOW() - INTERVAL ? SECOND');
    $stmt->execute([$bucket, $windowSeconds]);
    return (int)$stmt->fetchColumn();
}

function too_many(int $retryAfter): void {
    header('Retry-After: ' . $retryAfter);
    status('error', 'Too many attempts. Please wait and try again.', [], 429);
}

/** At most $max requests per minute from one address. */
function limit_per_minute(string $action, int $max): void {
    if (rate_limits_on() && rate_hit(rate_bucket($action, $_SERVER['REMOTE_ADDR'] ?? ''), 60) > $max) too_many(60);
}

/** Normalise the language names the app sends ("cpp", "javascript", ...). */
function normalise_language(?string $lang): string {
    $lang = strtolower(trim((string)$lang));
    $aliases = ['c++' => 'cpp', 'js' => 'javascript', 'py' => 'python', 'kt' => 'kotlin'];
    return $aliases[$lang] ?? $lang;
}

/** Find a lesson row by language + lesson number (the ids the app's lesson lists use). */
function find_lesson(string $language, int $lessonNo): ?array {
    $stmt = db()->prepare('SELECT * FROM lessons WHERE language = ? AND lesson_no = ?');
    $stmt->execute([$language, $lessonNo]);
    $row = $stmt->fetch();
    return $row ?: null;
}

set_exception_handler(function (Throwable $e) {
    error_log('[playncode_api] ' . $e->getMessage());
    $msg = $e instanceof PDOException
        ? 'Database error. Is MySQL running and the playncode database set up?'
        : 'Server error';
    status('error', $msg, [], 500);
});
