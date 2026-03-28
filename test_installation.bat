@echo off
REM ============================================================================
REM Test Installation - Verify Everything Works
REM ============================================================================

setlocal enabledelayedexpansion
title Installation Test

echo.
echo ============================================================================
echo Student Life AI Dashboard - Installation Test
echo ============================================================================
echo.
echo This script will verify that everything is installed correctly.
echo.

cd /d "%~dp0"
set "PROJECT_DIR=%CD%"

set "ERRORS=0"

echo Testing installation...
echo.

REM Test 1: Check Python
echo [1/8] Testing Python...
python --version >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ Python not found
    set /a ERRORS+=1
) else (
    python --version
    echo ✅ Python working
)
echo.

REM Test 2: Check Node.js
echo [2/8] Testing Node.js...
node --version >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ Node.js not found
    set /a ERRORS+=1
) else (
    node --version
    echo ✅ Node.js working
)
echo.

REM Test 3: Check virtual environment
echo [3/8] Testing virtual environment...
if exist ".venv\Scripts\activate.bat" (
    echo ✅ Virtual environment exists
) else (
    echo ❌ Virtual environment not found
    set /a ERRORS+=1
)
echo.

REM Test 4: Check Python packages
echo [4/8] Testing Python packages...
call .venv\Scripts\activate.bat >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ Cannot activate virtual environment
    set /a ERRORS+=1
) else (
    python -c "import fastapi, uvicorn, pydantic" >nul 2>&1
    if !errorlevel! neq 0 (
        echo ❌ Python packages missing
        set /a ERRORS+=1
    ) else (
        echo ✅ Python packages installed
    )
)
echo.

REM Test 5: Check .env file
echo [5/8] Testing .env file...
if exist "connection\.env" (
    echo ✅ .env file exists
    findstr /c:"your_api_key_here" "connection\.env" >nul
    if !errorlevel! equ 0 (
        echo ⚠️  .env file still has placeholder API key
    ) else (
        echo ✅ .env file has been configured
    )
) else (
    echo ❌ .env file not found
    set /a ERRORS+=1
)
echo.

REM Test 6: Check frontend directory
echo [6/8] Testing frontend structure...
if exist "connection\frontendL\package.json" (
    echo ✅ Frontend directory structure correct
) else (
    echo ❌ Frontend directory structure incorrect
    set /a ERRORS+=1
)
echo.

REM Test 7: Check node_modules
echo [7/8] Testing Node.js dependencies...
if exist "connection\frontendL\node_modules" (
    echo ✅ Node.js dependencies installed
) else (
    echo ⚠️  Node.js dependencies not installed yet
    echo This is normal for a fresh installation.
    echo Run install.bat to install dependencies.
    echo Note: This is not an error for shared projects.
)
echo.

REM Test 8: Check backend files
echo [8/8] Testing backend structure...
if exist "connection\backend\main.py" (
    echo ✅ Backend files present
) else (
    echo ❌ Backend files missing
    set /a ERRORS+=1
)
echo.

echo ============================================================================
echo Test Results
echo ============================================================================
echo.

if !ERRORS! equ 0 (
    echo 🎉 ALL TESTS PASSED!
    echo.
    echo Your installation is complete and ready to use.
    echo.
    echo Next steps:
    echo 1. If you haven't already, add your Google API key to connection\.env
    echo 2. Run start_all.bat to start both servers
    echo 3. Open http://localhost:8080 in your browser
    echo.
) else (
    echo ❌ !ERRORS! ERRORS FOUND
    echo.
    echo Please fix the errors above and run this test again.
    echo.
    echo Common solutions:
    echo - Run install.bat to install missing components
    echo - Run create_env.bat to create missing .env file
    echo - Run fix_issues.bat for common problems
    echo.
)

echo Press any key to exit...
pause >nul