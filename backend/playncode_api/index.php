<?php
// Health check: http://localhost:8080/playncode_api/
require __DIR__ . '/includes/bootstrap.php';
$counts = [];
foreach (['users', 'lessons', 'quiz_questions', 'coding_questions'] as $t) {
    $counts[$t] = (int)db()->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
}
respond(['status' => 'ok', 'service' => 'playncode_api', 'counts' => $counts]);
