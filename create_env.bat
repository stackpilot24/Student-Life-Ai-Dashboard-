@echo off
REM ============================================================================
REM Create .env file - Quick Fix
REM ============================================================================

setlocal enabledelayedexpansion
title Create .env File

echo.
echo ============================================================================
echo Create .env File for Student Life AI Dashboard
echo ============================================================================
echo.

cd /d "%~dp0"

REM Check if connection directory exists
if not exist "connection" (
    echo ❌ connection directory not found!
    echo Make sure you're running this from the project root directory
    echo.
    pause
    exit /b 1
)

REM Check if .env already exists
if exist "connection\.env" (
    echo ✅ .env file already exists!
    echo.
    echo Current content:
    echo ----------------------------------------
    type "connection\.env"
    echo ----------------------------------------
    echo.
    set /p recreate="Do you want to recreate it? (y/N): "
    if /i not "!recreate!"=="y" (
        echo Keeping existing .env file
        goto end
    )
)

echo Creating .env file...
echo.

REM Create .env file
echo # Google Generative AI Configuration > "connection\.env"
echo GOOGLE_API_KEY=your_api_key_here >> "connection\.env"
echo. >> "connection\.env"
echo # Replace 'your_api_key_here' with your actual Google API key >> "connection\.env"
echo # Get your API key from: https://makersuite.google.com/app/apikey >> "connection\.env"
echo. >> "connection\.env"
echo # Backend Configuration >> "connection\.env"
echo BACKEND_URL=http://127.0.0.1:8000 >> "connection\.env"
echo. >> "connection\.env"
echo # Frontend Configuration >> "connection\.env"
echo FRONTEND_URL=http://localhost:8080 >> "connection\.env"

if exist "connection\.env" (
    echo ✅ .env file created successfully!
    echo.
    echo Created: connection\.env
    echo.
    echo Content:
    echo ----------------------------------------
    type "connection\.env"
    echo ----------------------------------------
    echo.
    echo 📝 Next Steps:
    echo 1. Get your Google API key from: https://makersuite.google.com/app/apikey
    echo 2. Edit connection\.env and replace 'your_api_key_here' with your actual API key
    echo 3. Run start_all.bat to start the servers
    echo.
) else (
    echo ❌ Failed to create .env file!
    echo Check folder permissions and try running as administrator
    echo.
)

:end
echo Press any key to exit...
pause >nul