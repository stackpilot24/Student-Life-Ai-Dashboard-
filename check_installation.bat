@echo off
REM ============================================================================
REM Installation Status Check - For Shared Projects
REM ============================================================================

setlocal enabledelayedexpansion
title Installation Status Check

echo.
echo ============================================================================
echo Student Life AI Dashboard - Installation Status
echo ============================================================================
echo.
echo This script checks what needs to be installed in your shared project.
echo.

cd /d "%~dp0"
set "PROJECT_DIR=%CD%"

echo Project directory: %PROJECT_DIR%
echo.

set "NEEDS_INSTALL=0"
set "READY_TO_RUN=0"

echo Checking installation status...
echo.

REM Check 1: Prerequisites
echo [1/6] Checking Prerequisites...
python --version >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ Python not installed
    echo   → Install Python from: https://www.python.org/downloads/
    set /a NEEDS_INSTALL=1
) else (
    echo ✅ Python installed
)

node --version >nul 2>&1
if !errorlevel! neq 0 (
    echo ❌ Node.js not installed  
    echo   → Install Node.js from: https://nodejs.org/
    set /a NEEDS_INSTALL=1
) else (
    echo ✅ Node.js installed
)
echo.

REM Check 2: Virtual Environment
echo [2/6] Checking Python Virtual Environment...
if exist ".venv\Scripts\activate.bat" (
    echo ✅ Virtual environment exists
) else (
    echo ⚠️  Virtual environment not created
    echo   → Run install.bat to create it
    set /a NEEDS_INSTALL=1
)
echo.

REM Check 3: Python Dependencies
echo [3/6] Checking Python Dependencies...
if exist ".venv\Scripts\activate.bat" (
    call .venv\Scripts\activate.bat >nul 2>&1
    python -c "import fastapi, uvicorn, pydantic" >nul 2>&1
    if !errorlevel! neq 0 (
        echo ⚠️  Python packages not installed
        echo   → Run install.bat to install them
        set /a NEEDS_INSTALL=1
    ) else (
        echo ✅ Python packages installed
    )
) else (
    echo ⚠️  Cannot check - virtual environment missing
    set /a NEEDS_INSTALL=1
)
echo.

REM Check 4: Node.js Dependencies
echo [4/6] Checking Node.js Dependencies...
if exist "connection\frontendL\node_modules" (
    echo ✅ Node.js dependencies installed
) else (
    echo ⚠️  Node.js dependencies not installed
    echo   → Run install.bat to install them
    echo   → This is normal for shared projects
    set /a NEEDS_INSTALL=1
)
echo.

REM Check 5: .env file
echo [5/6] Checking Configuration...
if exist "connection\.env" (
    echo ✅ .env file exists
    findstr /c:"your_api_key_here" "connection\.env" >nul
    if !errorlevel! equ 0 (
        echo ⚠️  API key not configured
        echo   → Edit connection\.env and add your Google API key
        echo   → Get key from: https://makersuite.google.com/app/apikey
        set /a NEEDS_INSTALL=1
    ) else (
        echo ✅ API key configured
    )
) else (
    echo ⚠️  .env file missing
    echo   → Run install.bat or create_env.bat to create it
    set /a NEEDS_INSTALL=1
)
echo.

REM Check 6: Project Structure
echo [6/6] Checking Project Structure...
if exist "connection\backend\main.py" (
    echo ✅ Backend files present
) else (
    echo ❌ Backend files missing
    echo   → Check if connection\backend\main.py exists
)

if exist "connection\frontendL\package.json" (
    echo ✅ Frontend files present
) else (
    echo ❌ Frontend files missing  
    echo   → Check if connection\frontendL\package.json exists
)
echo.

echo ============================================================================
echo Installation Status Summary
echo ============================================================================
echo.

if !NEEDS_INSTALL! equ 0 (
    echo 🎉 READY TO RUN!
    echo.
    echo Everything is installed and configured.
    echo.
    echo ▶️  Run start_all.bat to start the application
    echo 🌐 Then open http://localhost:8080 in your browser
    echo.
) else (
    echo 📋 INSTALLATION NEEDED
    echo.
    echo Some components need to be installed or configured.
    echo.
    echo 🔧 Quick Setup:
    echo 1. Run install.bat (installs everything)
    echo 2. Edit connection\.env (add your API key)
    echo 3. Run start_all.bat (start the app)
    echo.
    echo 🛠️  Alternative fixes:
    echo • create_env.bat - Create .env file only
    echo • fix_issues.bat - Fix common problems
    echo • check_requirements.bat - Detailed diagnostics
    echo.
)

echo Press any key to exit...
pause >nul