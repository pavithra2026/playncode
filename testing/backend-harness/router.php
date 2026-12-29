<?php
/**
 * Router for PHP's built-in server so the real API runs without Apache (CI, quick local runs).
 * Mirrors backend/playncode_api/.htaccess:
 *   /playncode_api/reset-password  -> reset_password.php (same for forgot-password, verify-reset-code)
 *   /playncode_api/includes/...    -> 403
 *   directory listing              -> 403
 * Usage (from the repo root):
 *   php -S 0.0.0.0:8080 testing/backend-harness/router.php
 */
$api = realpath(__DIR__ . '/../../backend/playncode_api');
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';

if (!preg_match('#^/playncode_api(/.*)?$#', $path, $m)) {
    http_response_code(404);
    header('Content-Type: text/plain');
    echo "Not found";
    return true;
}
$rel = $m[1] ?? '/';
if ($rel === '' || $rel === '/') $rel = '/index.php';
if (preg_match('#^/(forgot-password|verify-reset-code|reset-password)/?$#', $rel, $m)) $rel = '/' . strtr($m[1], '-', '_') . '.php';
if (preg_match('#^/includes(/|$)#', $rel) || substr($rel, -1) === '/') {
    http_response_code(403);
    header('Content-Type: text/plain');
    echo "Forbidden";
    return true;
}
$file = realpath($api . $rel);
if ($file === false || strpos($file, $api) !== 0 || !is_file($file) || substr($file, -4) !== '.php') {
    http_response_code(404);
    header('Content-Type: text/plain');
    echo "Not found";
    return true;
}
$_SERVER['SCRIPT_FILENAME'] = $file;
$_SERVER['SCRIPT_NAME'] = '/playncode_api' . $rel;
chdir(dirname($file));
require $file;
return true;
