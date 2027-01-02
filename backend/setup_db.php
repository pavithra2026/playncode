<?php
// Creates the playncode database and (re)loads lesson content from seed/*.json.
// Users are kept. Run with XAMPP's PHP:
//   C:\xampp\php\php.exe backend\setup_db.php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("CLI only\n"); }

require __DIR__ . '/playncode_api/includes/config.php';

$server = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';charset=utf8mb4', DB_USER, DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
foreach (array_filter(array_map('trim', explode(';', file_get_contents(__DIR__ . '/schema.sql')))) as $sql) {
    if (strpos(ltrim($sql), '--') === 0 && strpos($sql, "\n") === false) continue;
    $server->exec($sql);
}
$db = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
echo "Schema ready.\n";

$files = glob(__DIR__ . '/seed/*.json');
if (!$files) exit("No seed/*.json files found.\n");

$db->exec('DELETE FROM rate_limits'); // old counters are not needed
$db->beginTransaction();
$db->exec('DELETE FROM lessons'); // cascades to quiz_questions and coding_questions
$insLesson = $db->prepare('INSERT INTO lessons (language, lesson_no, title, description, content, code_block) VALUES (?,?,?,?,?,?)');
$insQuiz = $db->prepare('INSERT INTO quiz_questions (lesson_id, sort_order, question, option_a, option_b, option_c, option_d, correct_option) VALUES (?,?,?,?,?,?,?,?)');
$insCode = $db->prepare('INSERT INTO coding_questions (lesson_id, question, starter_code, expected_output) VALUES (?,?,?,?)');

$total = ['lessons' => 0, 'quiz' => 0, 'coding' => 0];
foreach ($files as $file) {
    $data = json_decode(file_get_contents($file), true);
    if (!is_array($data) || empty($data['language']) || !isset($data['lessons'])) {
        $db->rollBack();
        exit('Invalid seed file: ' . basename($file) . ' (' . json_last_error_msg() . ")\n");
    }
    $lang = strtolower($data['language']);
    foreach ($data['lessons'] as $l) {
        $insLesson->execute([$lang, (int)$l['id'], $l['title'], $l['description'] ?? '', $l['content'] ?? '', $l['code_block'] ?? '']);
        $lessonId = (int)$db->lastInsertId();
        $total['lessons']++;
        foreach (($l['quiz'] ?? []) as $i => $q) {
            $correct = strtoupper(trim($q['correct']));
            if (!in_array($correct, ['A', 'B', 'C', 'D'], true)) {
                $db->rollBack();
                exit("Bad correct option in $lang lesson {$l['id']}\n");
            }
            $insQuiz->execute([$lessonId, $i, $q['question'], $q['a'], $q['b'], $q['c'], $q['d'], $correct]);
            $total['quiz']++;
        }
        if (!empty($l['coding'])) {
            $c = $l['coding'];
            $insCode->execute([$lessonId, $c['question'], $c['starter_code'], $c['expected_output']]);
            $total['coding']++;
        }
    }
    printf("  %-11s %2d lessons\n", $lang, count($data['lessons']));
}
$db->commit();
printf("Loaded %d lessons, %d quiz questions, %d coding exercises.\n", $total['lessons'], $total['quiz'], $total['coding']);
