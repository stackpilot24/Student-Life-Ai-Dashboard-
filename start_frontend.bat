@echo off
REM ============================================================================
REM Start Frontend Server (Vite)
REM ============================================================================

setlocal enabledelayedexpansion
title Frontend Server - Student Life AI

echo.
echo ============================================================================
echo Starting Frontend Server...
echo ============================================================================
echo.

cd /d "%~dp0"

REM Check if frontend directory exists
if not exist "connection\frontendL" (
    echo ❌ Frontend directory not found!
    echo Expected: connection\frontendL
    echo.
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "connection\frontendL\node_modules" (
    echo ❌ Frontend dependencies not installed!
    echo Please run install.bat first
    echo.
    pause
    exit /b 1
)

echo Changing to frontend directory...
cd connection\frontendL

echo.
echo ✅ Frontend Server starting...
echo.
echo 🌐 Frontend will be available at: http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo Please wait, this may take a moment to start...
echo.
echo ============================================================================

call npm run dev
