@echo off
rem One-time setup of the PlayNCode backend on XAMPP (safe to run again).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-backend.ps1" %*
pause
