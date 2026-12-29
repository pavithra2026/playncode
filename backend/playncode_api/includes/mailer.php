<?php
// Sends plain-text email over SMTP with PHP's curl extension.
// Settings: includes/mail_config.php (copy mail_config.example.php). That file is private and never committed.

function mail_settings(): array {
    static $settings = null;
    if ($settings === null) {
        $file = __DIR__ . '/mail_config.php';
        $settings = is_file($file) ? require $file : [];
        // Tests point this at a local fake mail server.
        if (getenv('PLAYNCODE_SMTP_URL')) {
            $settings = ['url' => getenv('PLAYNCODE_SMTP_URL'), 'username' => '', 'password' => '', 'from' => 'test@playncode.test'];
        }
    }
    return $settings;
}

function mail_ready(): bool {
    $s = mail_settings();
    return !empty($s['url']) && !empty($s['from']);
}

function send_mail(string $to, string $subject, string $body): bool {
    $s = mail_settings();
    $message = implode("\r\n", [
        'Date: ' . date(DATE_RFC2822),
        'From: PlayNCode <' . $s['from'] . '>',
        'To: <' . $to . '>',
        'Subject: ' . $subject,
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@playncode>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        chunk_split(base64_encode($body)),
    ]);
    $stream = fopen('php://temp', 'r+');
    fwrite($stream, $message);
    rewind($stream);

    $curl = curl_init($s['url']);
    curl_setopt_array($curl, [
        CURLOPT_MAIL_FROM => '<' . $s['from'] . '>',
        CURLOPT_MAIL_RCPT => ['<' . $to . '>'],
        CURLOPT_UPLOAD => true,
        CURLOPT_READFUNCTION => fn($c, $f, $length) => (string)fread($stream, $length),
        CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_TIMEOUT => 12, // shorter than the app's own 15 s limit
        CURLOPT_RETURNTRANSFER => true,
    ]);
    if ($s['username'] !== '') {
        // Gmail shows app passwords in groups of four; the spaces are not part of the password.
        curl_setopt($curl, CURLOPT_USERNAME, $s['username']);
        curl_setopt($curl, CURLOPT_PASSWORD, str_replace(' ', '', $s['password']));
    }
    $ok = curl_exec($curl) !== false;
    if (!$ok) error_log('[playncode_api] email failed: ' . curl_strerror(curl_errno($curl)) . ' ' . curl_error($curl)
        . ' (mail server answer ' . curl_getinfo($curl, CURLINFO_RESPONSE_CODE) . ')');
    curl_close($curl);
    fclose($stream);
    return $ok;
}
