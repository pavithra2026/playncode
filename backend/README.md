# PlayNCode backend

PHP 8 + MySQL API for the PlayNCode app, served by XAMPP on port **8080**.

| File | What it is |
|---|---|
| `setup-backend.bat` / `setup-backend.ps1` | One-step setup: Apache on 8080, link API into `htdocs`, start MySQL + Apache, load database, health check. Safe to re-run. Options: `-XamppPath D:\xampp`, `-StartOnly`, `-AllowPhone` |
| `start-backend.bat` | Start MySQL + Apache after a reboot |
| `playncode_api/` | The API. Published as `C:\xampp\htdocs\playncode_api` (a link back to this folder, so edits here are live) |
| `playncode_api/includes/config.php` | DB settings (XAMPP default `root`, no password). Override with env vars `PLAYNCODE_DB_HOST/PORT/NAME/USER/PASS` |
| `schema.sql` | Tables: `users`, `lessons`, `quiz_questions`, `coding_questions` |
| `seed/*.json` | Lesson content, one file per language |
| `setup_db.php` | Creates the DB and (re)loads `seed/*.json`. Users are kept |
| `tests/api_test.php` | End-to-end API tests (69 checks) |

Quick start, endpoint reference and HTTP codes: see the main [README](../README.md) and [docs/API.md](../docs/API.md).

## Manual setup (if you can't run the script)

1. In `C:\xampp\apache\conf\httpd.conf` set `Listen 8080` and `ServerName localhost:8080`.
2. Copy (or `mklink /J`) `backend\playncode_api` to `C:\xampp\htdocs\playncode_api`.
3. Start Apache and MySQL in the XAMPP Control Panel.
4. `C:\xampp\php\php.exe backend\setup_db.php`
5. Open http://localhost:8080/playncode_api/

## Forgot password emails

The backend sends the 6-digit codes from a Gmail address that you own. Do this once on each PC:

1. Turn on **2-Step Verification** for that Gmail account: https://myaccount.google.com/security
2. Create an **app password**: https://myaccount.google.com/apppasswords (name it "PlayNCode"). Google
   shows 16 letters. This is not your normal Gmail password.
3. In `backend\playncode_api\includes`, copy `mail_config.example.php` and name the copy `mail_config.php`.
4. Open `mail_config.php`, put your Gmail address in `username` and `from`, and the 16 letters in `password`. Save.

No restart is needed. Git ignores `mail_config.php`; never commit it or share it.

If an existing PC says "Database error" on the forgot-password screen, run `backend\setup-backend.bat` once:
it adds the new `password_resets` table and keeps all users.

If the email does not arrive, look in the spam folder first, then at the last lines of
`C:\xampp\apache\logs\error.log` (search for `email failed`).

To test without real emails, run `python testing\tools\fake_smtp.py`; the file explains how to use it.
