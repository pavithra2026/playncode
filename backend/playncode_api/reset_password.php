<?php
// POST email, new_password -> {status, message}
// Reached as /reset-password via .htaccess (that's the path the app calls).
// NOTE: the app has no email/OTP verification step, so anyone who knows an
// email can reset its password. Fine for a local demo; add verification
// before using this with real users.
require __DIR__ . '/includes/bootstrap.php';
require_post();

$email = strtolower(input('email') ?? '');
$newPassword = input('new_password') ?? '';

if ($email === '' || $newPassword === '') {
    status('error', 'All fields are required');
}
if (strlen($newPassword) < 6) {
    status('error', 'Password must be at least 6 characters');
}

$stmt = db()->prepare('UPDATE users SET password_hash = ? WHERE email = ?');
$stmt->execute([password_hash($newPassword, PASSWORD_DEFAULT), $email]);

if ($stmt->rowCount() === 0) {
    status('error', 'No account found with this email');
}
status('success', 'Password reset successful. Please log in.');
