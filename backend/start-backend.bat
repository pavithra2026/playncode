@echo off
rem Start MySQL + Apache for PlayNCode after a reboot.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-backend.ps1" -StartOnly %*
pause
