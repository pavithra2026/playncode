<?php
// Shared helpers: DB connection, JSON output, request input.
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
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

/** Read a field from form-urlencoded POST, JSON body, or query string. */
function input(string $key): ?string {
    static $json = null;
    if (isset($_POST[$key])) return trim((string)$_POST[$key]);
    if ($json === null) {
        $decoded = json_decode(file_get_contents('php://input') ?: '', true);
        $json = is_array($decoded) ? $decoded : [];
    }
    if (isset($json[$key])) return trim((string)$json[$key]);
    if (isset($_GET[$key])) return trim((string)$_GET[$key]);
    return null;
}

function require_post(): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        status('error', 'Use POST for this endpoint', [], 405);
    }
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
