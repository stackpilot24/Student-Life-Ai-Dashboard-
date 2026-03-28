@echo off
REM ============================================================================
REM Start Backend Server (FastAPI/Uvicorn)
REM ============================================================================

setlocal enabledelayedexpansion
title Backend Server - Student Life AI

echo.
echo ============================================================================
echo Starting Backend Server...
echo ============================================================================
echo.

cd /d "%~dp0"

REM Check if virtual environment exists
if not exist ".venv" (
    echo ❌ Virtual environment not found!
    echo Please run install.bat first
    echo.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist "connection\.env" (
    echo ❌ .env file not found!
    echo Please run install.bat first or create connection\.env manually
    echo.
    pause
    exit /b 1
)

echo Activating virtual environment...
call .venv\Scripts\activate.bat

echo Changing to connection directory...
cd connection

echo.
echo ✅ Backend Server starting...
echo.
echo 🌐 Backend running at: http://127.0.0.1:8000
echo 📚 API docs at: http://127.0.0.1:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.
echo ============================================================================

python -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
