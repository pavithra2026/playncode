<?php
// POST email, password -> {status, message, user:{id,name,email}}
require __DIR__ . '/includes/bootstrap.php';
require_post();

$email = strtolower(input('email') ?? '');
$password = input('password', false) ?? '';

if ($email === '' || $password === '') {
    status('error', 'Please enter email and password');
}

// 10 wrong passwords for one email from one address lock that pair for 10 minutes.
const MAX_FAILURES = 10;
const LOCK_SECONDS = 600;
$bucket = rate_bucket('login', $email . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
$limited = rate_limits_on();
if ($limited && rate_count($bucket, LOCK_SECONDS) >= MAX_FAILURES) {
    too_many(LOCK_SECONDS);
}

$stmt = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

// Unknown emails are checked against a dummy hash, so both answers take the same time.
// bcrypt reads only 72 bytes, so a longer password can never be the right one.
// nosemgrep: detected-bcrypt-hash -- made from random text, it belongs to no account
$hash = $user['password_hash'] ?? '$2y$10$30EVzN72LEe4BiZagTiZne9mVkOnCp4FQ/7OtJgplxzuPsDgM95EC';
$matches = password_verify(substr($password, 0, 72), $hash) && strlen($password) <= 72;
if (!$user || !$matches) {
    if ($limited) rate_hit($bucket, LOCK_SECONDS);
    status('error', 'Invalid email or password');
}

if ($limited) db()->prepare('DELETE FROM rate_limits WHERE bucket = ?')->execute([$bucket]);
db()->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([$user['id']]);

status('success', 'Login successful', [
    'user' => ['id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email']],
]);
