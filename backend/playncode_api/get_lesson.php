<?php
// Older endpoint name kept for compatibility: same as getLessonDetail.php.
// language defaults to python when not given.
if (!isset($_GET['language']) || $_GET['language'] === '') {
    $_GET['language'] = 'python';
}
require __DIR__ . '/getLessonDetail.php';
