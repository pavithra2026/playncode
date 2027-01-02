<?php
// POST name, email, password -> {status, message}
require __DIR__ . '/includes/bootstrap.php';
require_post();
limit_per_minute('register', 15);

$name = input('name') ?? '';
$email = strtolower(input('email') ?? '');
$password = input('password', false) ?? '';

if ($name === '' || $email === '' || trim($password) === '') {
    status('error', 'All fields are required');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    status('error', 'Please enter a valid email address');
}
if ($problem = password_problem($password, $email)) {
    status('error', $problem);
}
if (!mb_check_encoding($name, 'UTF-8')) {
    status('error', 'Name has characters that cannot be saved'); // strict MySQL servers refuse them
}
if (mb_strlen($name) > 100) {
    status('error', 'Name is too long');
}

$exists = db()->prepare('SELECT 1 FROM users WHERE email = ?');
$exists->execute([$email]);
if ($exists->fetchColumn()) {
    status('error', 'An account with this email already exists');
}

try {
    db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
        ->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    status('error', 'An account with this email already exists'); // the same email was sent twice at once
}

status('success', 'Registration successful');
