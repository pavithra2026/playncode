<?php
// POST name, email, password -> {status, message}
require __DIR__ . '/includes/bootstrap.php';
require_post();

$name = input('name') ?? '';
$email = strtolower(input('email') ?? '');
$password = input('password') ?? '';

if ($name === '' || $email === '' || $password === '') {
    status('error', 'All fields are required');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    status('error', 'Please enter a valid email address');
}
if (strlen($password) < 6) {
    status('error', 'Password must be at least 6 characters');
}
if (mb_strlen($name) > 100) {
    status('error', 'Name is too long');
}

$exists = db()->prepare('SELECT 1 FROM users WHERE email = ?');
$exists->execute([$email]);
if ($exists->fetchColumn()) {
    status('error', 'An account with this email already exists');
}

db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    ->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);

status('success', 'Registration successful');
