@echo off
REM ============================================================================
REM Start Both Backend and Frontend Servers
REM ============================================================================

setlocal enabledelayedexpansion
title Student Life AI Dashboard - Server Launcher

echo.
echo ============================================================================
echo Student Life AI Dashboard - Starting Servers
echo ============================================================================
echo.

cd /d "%~dp0"
set "PROJECT_DIR=%CD%"

REM Check if installation was completed
echo Checking installation...
if not exist ".venv" (
    echo ❌ Virtual environment not found!
    echo Please run install.bat first
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

if not exist "connection\.env" (
    echo ❌ .env file not found!
    echo Please run install.bat first or manually create connection\.env
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

if not exist "connection\frontendL\node_modules" (
    echo ❌ Frontend dependencies not installed!
    echo Please run install.bat first
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo ✅ Installation check passed!
echo.
echo Starting servers...
echo - Backend: http://127.0.0.1:8000
echo - Frontend: http://localhost:8080
echo.
echo Press Ctrl+C in either window to stop the servers
echo Both servers will open in separate windows
echo.
echo ============================================================================

echo.

REM Start backend in a new window
echo [1/2] Starting Backend Server...
start "Backend Server - Student Life AI" cmd /k "cd /d "%PROJECT_DIR%" && call .venv\Scripts\activate.bat && cd connection && echo Backend starting... && python -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000"

REM Wait for backend to initialize
echo Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

REM Start frontend in a new window  
echo [2/2] Starting Frontend Server...
start "Frontend Server - Student Life AI" cmd /k "cd /d "%PROJECT_DIR%\connection\frontendL" && echo Frontend starting... && echo Please wait, this may take a moment... && npm run dev"

REM Wait a moment for frontend to start
timeout /t 3 /nobreak >nul

echo.
echo ============================================================================
echo 🚀 Both servers are starting!
echo ============================================================================
echo.
echo ✅ Backend Server: http://127.0.0.1:8000
echo ✅ Frontend Server: http://localhost:8080
echo.
echo The servers are running in separate windows.
echo.
echo 📝 Next Steps:
echo 1. Wait for both servers to fully start (may take 1-2 minutes)
echo 2. Open http://localhost:8080 in your browser
echo 3. Make sure your Google API key is set in connection\.env
echo.
echo To stop servers: Close the server windows or press Ctrl+C in them
echo.
echo Press any key to exit this launcher...
pause >nul
