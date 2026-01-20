@echo off
cls
color 0A
title Project Portal - Full Stack Launch

echo.
echo ========================================
echo   PROJECT SUBMISSION PORTAL
echo   Full Stack Application
echo ========================================
echo.

echo [STEP 1] Checking MongoDB...
echo.
sc query MongoDB | find "RUNNING" >nul
if %errorlevel%==0 (
    echo    ✅ MongoDB is already running
) else (
    echo    ⚠️  MongoDB is not running
    echo    Starting MongoDB...
    net start MongoDB 2>nul
    if %errorlevel%==0 (
        echo    ✅ MongoDB started successfully
    ) else (
        echo    ⚠️  Could not start MongoDB service
        echo    Please start MongoDB manually with: mongod
        echo.
        echo    Or download MongoDB from:
        echo    https://www.mongodb.com/try/download/community
        echo.
        echo    Press any key to continue without MongoDB...
        pause >nul
    )
)
echo.

echo [STEP 2] Starting Backend Server...
echo.
cd backend
echo    Starting Node.js server on port 5000...
start "Backend Server - DO NOT CLOSE" cmd /k "echo ========================================  && echo    PROJECT PORTAL - BACKEND SERVER && echo    Running on: http://localhost:5000 && echo    Press Ctrl+C to stop && echo ======================================== && echo. && node server.js"
cd ..
timeout /t 3 /nobreak >nul
echo    ✅ Backend server started
echo.

echo [STEP 3] Testing Backend Connection...
echo.
curl.exe http://localhost:5000/api/health >nul 2>&1
if %errorlevel%==0 (
    echo    ✅ Backend is responding
) else (
    echo    ⚠️  Backend might still be starting...
    echo    Waiting a bit longer...
    timeout /t 3 /nobreak >nul
)
echo.

echo [STEP 4] Opening Frontend...
echo.
start "" "index.html"
echo    ✅ Frontend opened in browser
echo.

echo ========================================
echo   🎉 APPLICATION LAUNCHED!
echo ========================================
echo.
echo   Frontend: Opened in your browser
echo   Backend:  http://localhost:5000
echo   Test:     test-connection.html
echo.
echo ========================================
echo   IMPORTANT:
echo   - Keep the Backend Server window OPEN
echo   - Close it to stop the backend
echo   - Refresh browser if connection fails
echo ========================================
echo.
echo Press any key to open test connection page...
pause >nul
start "" "test-connection.html"
echo.
echo All done! Press any key to exit...
pause >nul
