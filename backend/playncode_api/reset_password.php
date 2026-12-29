<?php
// Step 3 of password reset. POST email, reset_token, new_password -> {status, message}
// Reached as /reset-password via .htaccess. reset_token comes from verify_reset_code.php.
require __DIR__ . '/includes/bootstrap.php';
require_post();

$email = strtolower(input('email') ?? '');
$token = input('reset_token') ?? '';
$newPassword = input('new_password') ?? '';

if ($email === '' || $newPassword === '') {
    status('error', 'All fields are required');
}
if (strlen($newPassword) < 6) {
    status('error', 'Password must be at least 6 characters');
}
if ($token === '') {
    status('error', 'Please verify the code sent to your email first');
}

$pdo = db();
$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT r.user_id FROM password_resets r JOIN users u ON u.id = r.user_id
    WHERE u.email = ? AND r.token_hash = ? AND r.token_expires_at > NOW() FOR UPDATE');
$stmt->execute([$email, hash('sha256', $token)]);
$userId = $stmt->fetchColumn();
if (!$userId) {
    $pdo->rollBack();
    status('error', 'Your code has expired. Please request a new one.');
}
// A token changes the password only once.
$pdo->prepare('UPDATE password_resets SET token_hash = NULL WHERE user_id = ?')->execute([$userId]);
$pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($newPassword, PASSWORD_DEFAULT), $userId]);
$pdo->commit();

status('success', 'Password reset successful. Please log in.');
