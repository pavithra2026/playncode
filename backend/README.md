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
