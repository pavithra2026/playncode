@echo off
rem Start the PlayNCode website locally. Keep this window open while you browse; close it to stop.
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules (
  echo Installing packages ^(first run only^)...
  call npm install || (pause & exit /b 1)
)
echo Starting http://localhost:5173 ...
start "" http://localhost:5173
call npm run dev -- --port 5173
pause
