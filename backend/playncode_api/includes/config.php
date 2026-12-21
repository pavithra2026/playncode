<?php
// Database settings for the local XAMPP MySQL/MariaDB server.
// XAMPP's default MySQL user is "root" with an empty password.
// Override any of these with environment variables if needed.
define('DB_HOST', getenv('PLAYNCODE_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('PLAYNCODE_DB_PORT') ?: '3306');
define('DB_NAME', getenv('PLAYNCODE_DB_NAME') ?: 'playncode');
define('DB_USER', getenv('PLAYNCODE_DB_USER') ?: 'root');
define('DB_PASS', getenv('PLAYNCODE_DB_PASS') !== false ? getenv('PLAYNCODE_DB_PASS') : '');
