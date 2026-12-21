<?php
// GET lesson_id, language -> [{question, starter_code, expected_output}]
require __DIR__ . '/includes/bootstrap.php';

$lessonNo = (int)(input('lesson_id') ?? 0);
$language = normalise_language(input('language'));

$lesson = ($lessonNo > 0 && $language !== '') ? find_lesson($language, $lessonNo) : null;
if (!$lesson) respond([]);

$stmt = db()->prepare(
    'SELECT question, starter_code, expected_output
       FROM coding_questions WHERE lesson_id = ? ORDER BY id'
);
$stmt->execute([$lesson['id']]);
respond($stmt->fetchAll());
