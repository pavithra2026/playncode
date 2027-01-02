<?php
// POST code, language -> {status, message, output}. Runs a coding exercise on JDoodle.
// The JDoodle keys stay on the server (includes/run_config.php), never inside the app.
require __DIR__ . '/includes/bootstrap.php';
require_post();

// Language name used by the app => [JDoodle language, JDoodle version]
const RUNNERS = [
    'python' => ['python3', '0'], 'java' => ['java', '4'], 'c' => ['c', '0'], 'cpp' => ['cpp17', '0'],
    'javascript' => ['nodejs', '0'], 'php' => ['php', '0'], 'kotlin' => ['kotlin', '2'], 'sql' => ['sql', '0'],
];

$file = __DIR__ . '/includes/run_config.php';
$config = is_file($file) && getenv('PLAYNCODE_RUN_CODE') !== 'off' ? require $file : [];
if (empty($config['clientId']) || empty($config['clientSecret'])) {
    status('error', 'Code runner is not set up. Add your JDoodle keys to backend/playncode_api/includes/run_config.php.');
}

limit_per_minute('run-code', 20); // every run uses the account's daily JDoodle credits
$code = input('code', false) ?? '';
$runner = RUNNERS[normalise_language(input('language'))] ?? null;
if (trim($code) === '') status('error', 'Write code first');
if (strlen($code) > 20000) status('error', 'The code is too long');
if (!$runner) status('error', 'This language cannot be run');

// JDoodle starts a class called JDoodle, so Kotlin's main() has to be compiled into that name.
if ($runner[0] === 'kotlin' && !str_contains($code, '@file:')) $code = "@file:JvmName(\"JDoodle\")\n" . $code;

$curl = curl_init('https://api.jdoodle.com/v1/execute');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode([
        'clientId' => $config['clientId'], 'clientSecret' => $config['clientSecret'],
        'script' => $code, 'language' => $runner[0], 'versionIndex' => $runner[1],
    ]),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 6,
    CURLOPT_TIMEOUT => 14, // shorter than the app's own 15 s limit
]);
$answer = curl_exec($curl);
$http = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
if ($answer === false) error_log('[playncode_api] JDoodle failed: ' . curl_strerror(curl_errno($curl)));
curl_close($curl);

$result = json_decode((string)$answer, true);
if ($http === 429) status('error', 'The daily limit of the code runner is used up. Try again tomorrow.');
if ($http !== 200 || !is_array($result)) {
    if ($answer !== false) error_log('[playncode_api] JDoodle answered HTTP ' . $http);
    status('error', 'Execution failed. Please try again.');
}
status('success', 'Code ran', ['output' => (string)($result['output'] ?? '')]);
