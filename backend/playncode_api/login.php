<?php
// POST email, password -> {status, message, user:{id,name,email}}
require __DIR__ . '/includes/bootstrap.php';
require_post();

$email = strtolower(input('email') ?? '');
$password = input('password') ?? '';

if ($email === '' || $password === '') {
    status('error', 'Please enter email and password');
}

$stmt = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    status('error', 'Invalid email or password');
}

db()->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([$user['id']]);

status('success', 'Login successful', [
    'user' => ['id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email']],
]);
