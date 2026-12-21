<?php
// GET lesson_id, language -> [{question, option_a..option_d, correct_option}]
require __DIR__ . '/includes/bootstrap.php';

$lessonNo = (int)(input('lesson_id') ?? 0);
$language = normalise_language(input('language'));

$lesson = ($lessonNo > 0 && $language !== '') ? find_lesson($language, $lessonNo) : null;
if (!$lesson) respond([]);

$stmt = db()->prepare(
    'SELECT question, option_a, option_b, option_c, option_d, correct_option
       FROM quiz_questions WHERE lesson_id = ? ORDER BY sort_order, id'
);
$stmt->execute([$lesson['id']]);
respond($stmt->fetchAll());
