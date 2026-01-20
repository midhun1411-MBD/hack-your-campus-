@echo off
echo ========================================
echo   Project Portal Backend Server
echo ========================================
echo.
echo Starting MongoDB...
net start MongoDB 2>nul
if %errorlevel% neq 0 (
    echo MongoDB is already running or not installed as service
)
echo.
echo Starting Node.js server...
echo Server will run on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.
node server.js
