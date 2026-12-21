<?php
// GET lesson_id (lesson number within the language), language
// -> {status, message, data:{id,title,description,content,code_block,lesson_badge}}
require __DIR__ . '/includes/bootstrap.php';

$lessonNo = (int)(input('lesson_id') ?? 0);
$language = normalise_language(input('language'));

if ($lessonNo < 1 || $language === '') {
    status('error', 'lesson_id and language are required', ['data' => null], 400);
}

$lesson = find_lesson($language, $lessonNo);
if (!$lesson) {
    // The app shows "No more lessons available" when data is missing.
    status('error', 'Lesson not found', ['data' => null], 404);
}

status('success', 'Lesson loaded', ['data' => [
    'id' => (int)$lesson['lesson_no'],
    'title' => $lesson['title'],
    'description' => $lesson['description'],
    'content' => $lesson['content'],
    'code_block' => $lesson['code_block'],
    'lesson_badge' => 'LESSON ' . (int)$lesson['lesson_no'],
]]);
