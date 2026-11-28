@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting adaptive-lms-experiment dev server (http://localhost:5173/)...
echo Close this window or press Ctrl+C to stop the server.
echo.
call npm run dev -- --open
if errorlevel 1 (
  echo.
  echo Failed to start the dev server.
  pause
)
