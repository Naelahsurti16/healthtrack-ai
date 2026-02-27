@echo off
echo ========================================
echo HealthTrack - Starting Web App
echo ========================================
echo.

echo Step 1: Starting Backend Server (Port 5000)...
start /min cmd /k "cd server && npm start"
timeout /t 5 /nobreak >nul

echo Step 2: Starting Frontend (Port 3000)...
start /min cmd /k "cd client && npm start"
timeout /t 12 /nobreak >nul

echo Step 3: Opening browser...
start http://localhost:3000

echo.
echo ========================================
echo WEB APP RUNNING - BROWSER OPENED!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo Browser should open automatically!
echo Press any key to exit this window...
pause >nul
