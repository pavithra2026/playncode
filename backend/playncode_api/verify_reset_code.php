<?php
// Step 2 of password reset. POST email, code -> {status, message, reset_token}
// Reached as /verify-reset-code via .htaccess. The token allows one password change within 10 minutes.
require __DIR__ . '/includes/bootstrap.php';
require_post();

const MAX_ATTEMPTS = 5;
const WRONG_CODE = 'Wrong or expired code. Check it, or request a new one.';

$email = strtolower(input('email') ?? '');
$code = input('code') ?? '';
if ($email === '' || $code === '') {
    status('error', 'All fields are required');
}

$stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
$userId = $stmt->fetchColumn();

// Count the attempt before checking it, so parallel guesses cannot pass the limit.
$claim = db()->prepare('UPDATE password_resets SET attempts = attempts + 1
    WHERE user_id = ? AND code_hash IS NOT NULL AND attempts < ' . MAX_ATTEMPTS . ' AND code_expires_at > NOW()');
$claim->execute([$userId ?: 0]);
if ($claim->rowCount() === 0) {
    status('error', WRONG_CODE);
}

$stmt = db()->prepare('SELECT code_hash FROM password_resets WHERE user_id = ?');
$stmt->execute([$userId]);
$codeHash = $stmt->fetchColumn();
if (!$codeHash || !password_verify($code, $codeHash)) {
    status('error', WRONG_CODE);
}

// The code works once: swap it for a token.
$token = bin2hex(random_bytes(32));
$swap = db()->prepare('UPDATE password_resets
    SET code_hash = NULL, token_hash = ?, token_expires_at = NOW() + INTERVAL 10 MINUTE
    WHERE user_id = ? AND code_hash = ?');
$swap->execute([hash('sha256', $token), $userId, $codeHash]);
if ($swap->rowCount() === 0) {
    status('error', WRONG_CODE);
}
status('success', 'Code verified', ['reset_token' => $token]);
