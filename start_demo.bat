@echo off
echo ===================================================
echo     SMART ATTENDANCE SYSTEM - TECH FEST EDITION
echo ===================================================
echo.
echo Please wait while the application starts...
echo.

echo [1/2] Starting Flask Backend Server...
cd backend
start cmd /k "pip install -r requirements.txt && python app.py"

echo [2/2] Starting React Frontend...
cd ../frontend
start cmd /k "npm install && npm run dev"

echo.
echo Servers are starting in the background!
echo Look for the browser window opening locally soon.
echo ===================================================
pause
