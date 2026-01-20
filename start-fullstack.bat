@echo off
title Project Portal - Full Stack Application
color 0A

echo ==========================================
echo   PROJECT SUBMISSION PORTAL
echo   Full Stack Application Launcher
echo ==========================================
echo.

REM Check if MongoDB is running
echo [1/4] Checking MongoDB...
net start MongoDB 2>nul
if %errorlevel% neq 0 (
    echo    - MongoDB is already running or not installed as service
) else (
    echo    - MongoDB started successfully
)
echo.

REM Start Backend Server
echo [2/4] Starting Backend Server...
cd backend
start "Backend Server" cmd /k "echo Backend running on http://localhost:5000 && node server.js"
cd ..
echo    - Backend server started on PORT 5000
echo.

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start Frontend
echo [3/4] Starting Frontend...
start "Frontend" "index.html"
echo    - Frontend opened in browser
echo.

echo [4/4] Application Ready!
echo.
echo ==========================================
echo   ACCESS YOUR APPLICATION
echo ==========================================
echo   Frontend:  index.html (opened in browser)
echo   Backend:   http://localhost:5000
echo   API Docs:  http://localhost:5000/api/health
echo ==========================================
echo.
echo Press any key to view backend logs...
pause >nul

REM Show backend window
echo Opening backend console...
