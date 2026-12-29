<?php
// Email account that sends the "forgot password" codes.
// 1. Copy this file to mail_config.php (same folder). Git ignores that copy: never commit it.
// 2. Use a Gmail address with 2-Step Verification turned on, and create an app password at
//    https://myaccount.google.com/apppasswords (your normal Gmail password does not work here).
return [
    'url'      => 'smtps://smtp.gmail.com:465',
    'username' => 'your-address@gmail.com',
    'password' => 'your 16 letter app password',
    'from'     => 'your-address@gmail.com',
];
