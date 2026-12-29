<?php
// Step 1 of password reset. POST email -> {status, message}
// Emails a 6-digit code to the account. Reached as /forgot-password via .htaccess.
require __DIR__ . '/includes/bootstrap.php';
require __DIR__ . '/includes/mailer.php';
require_post();

const RESEND_SECONDS = 60;
const MAX_CODES_PER_HOUR = 5;
// Same answer whether or not the account exists, so the form does not list our users.
const SENT_MESSAGE = 'If this email has an account, we have sent a 6-digit code to it.';

$email = strtolower(input('email') ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    status('error', 'Please enter a valid email address');
}
if (!mail_ready()) {
    status('error', 'Email is not set up on the server yet');
}

$code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);

$pdo = db();
$pdo->beginTransaction();
// Locking the user row makes two quick requests wait for each other, so the limits hold.
$stmt = $pdo->prepare('SELECT id, name, email FROM users WHERE email = ? FOR UPDATE');
$stmt->execute([$email]);
$user = $stmt->fetch();
if (!$user) {
    $pdo->rollBack();
    status('success', SENT_MESSAGE);
}

$stmt = $pdo->prepare('SELECT sends,
        last_sent_at > NOW() - INTERVAL ' . RESEND_SECONDS . ' SECOND AS too_soon,
        window_started_at > NOW() - INTERVAL 1 HOUR AS same_hour
    FROM password_resets WHERE user_id = ?');
$stmt->execute([$user['id']]);
$last = $stmt->fetch();
if ($last && $last['too_soon']) {
    $pdo->rollBack();
    status('success', SENT_MESSAGE); // the code sent a moment ago is still valid
}
if ($last && $last['same_hour'] && $last['sends'] >= MAX_CODES_PER_HOUR) {
    $pdo->rollBack();
    status('error', 'Too many codes requested. Please try again in an hour.');
}

$sends = $last && $last['same_hour'] ? $last['sends'] + 1 : 1;
$pdo->prepare('REPLACE INTO password_resets
        (user_id, code_hash, code_expires_at, attempts, token_hash, token_expires_at, sends, window_started_at, last_sent_at)
    SELECT ?, ?, NOW() + INTERVAL 10 MINUTE, 0, NULL, NULL, ?,
        IF(? = 1, NOW(), (SELECT window_started_at FROM password_resets WHERE user_id = ?)), NOW()')
    ->execute([$user['id'], password_hash($code, PASSWORD_DEFAULT), $sends, $sends, $user['id']]);
$pdo->commit();

$sent = send_mail($user['email'], 'Your PlayNCode password code',
    "Hi {$user['name']},\n\n"
    . "Your PlayNCode code is: $code\n\n"
    . "Type it in the app to choose a new password. It works for 10 minutes.\n"
    . "Never share this code. If you did not ask for it, ignore this email: your password has not changed.\n\n"
    . "PlayNCode\n");
if (!$sent) {
    // Let the user try again at once, without counting this one: no code reached them.
    $pdo->prepare('UPDATE password_resets SET code_hash = NULL, last_sent_at = NULL, sends = sends - 1 WHERE user_id = ?')->execute([$user['id']]);
    status('error', "We couldn't send the email. Please try again.");
}
status('success', SENT_MESSAGE);
