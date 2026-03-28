@echo off
REM ============================================================================
REM Student Life AI Dashboard - Complete Installation Script
REM ============================================================================
REM This script will:
REM 1. Check for Python and Node.js installation
REM 2. Create Python virtual environment
REM 3. Install Python dependencies
REM 4. Install Node.js frontend dependencies
REM 5. Create .env file if it doesn't exist
REM ============================================================================

REM Enable delayed variable expansion
setlocal enabledelayedexpansion

REM Set console title
title Student Life AI Dashboard - Installation

echo.
echo ============================================================================
echo Student Life AI Dashboard - Installation
echo ============================================================================
echo.
echo This window will remain open to show any errors.
echo Please wait while the installation completes...
echo.

REM Change to the script directory
cd /d "%~dp0"
set "PROJECT_DIR=%CD%"
echo Project directory: %PROJECT_DIR%
echo.

REM ============================================================================
REM Step 1: Check for Python
REM ============================================================================
echo [1/6] Checking for Python...
python --version >nul 2>&1
if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Python is not installed or not in PATH
    echo ============================================================================
    echo.
    echo Please follow these steps:
    echo 1. Download Python 3.8 or higher from https://www.python.org/downloads/
    echo 2. During installation, make sure to check "Add Python to PATH"
    echo 3. Restart your computer after installation
    echo 4. Run this script again
    echo.
    echo Press any key to open the Python download page...
    pause >nul
    start https://www.python.org/downloads/
    echo.
    echo After installing Python, press any key to exit...
    pause >nul
    exit /b 1
)

REM Get Python version for display
for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
echo Python !PYTHON_VERSION! found!
echo.

REM ============================================================================
REM Step 2: Check for Node.js
REM ============================================================================
echo [2/6] Checking for Node.js...
node --version >nul 2>&1
if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Node.js is not installed or not in PATH
    echo ============================================================================
    echo.
    echo Please follow these steps:
    echo 1. Download Node.js LTS from https://nodejs.org/
    echo 2. Install Node.js with default settings
    echo 3. Restart your computer after installation
    echo 4. Run this script again
    echo.
    echo Press any key to open the Node.js download page...
    pause >nul
    start https://nodejs.org/
    echo.
    echo After installing Node.js, press any key to exit...
    pause >nul
    exit /b 1
)

REM Get Node.js and npm versions for display
for /f "tokens=1" %%i in ('node --version 2^>^&1') do set NODE_VERSION=%%i
for /f "tokens=1" %%i in ('npm --version 2^>^&1') do set NPM_VERSION=%%i
echo Node.js !NODE_VERSION! found!
echo npm !NPM_VERSION! found!
echo.

REM ============================================================================
REM Step 3: Create Python Virtual Environment
REM ============================================================================
echo [3/6] Creating Python virtual environment...
if exist ".venv" (
    echo Virtual environment already exists, skipping creation...
) else (
    echo Creating virtual environment...
    python -m venv .venv
    if !errorlevel! neq 0 (
        echo.
        echo ============================================================================
        echo ERROR: Failed to create virtual environment
        echo ============================================================================
        echo.
        echo This could be due to:
        echo 1. Insufficient permissions - try running as administrator
        echo 2. Antivirus software blocking the operation
        echo 3. Corrupted Python installation
        echo.
        echo Press any key to exit...
        pause >nul
        exit /b 1
    )
    echo Virtual environment created successfully!
)
echo.

REM ============================================================================
REM Step 4: Install Python Dependencies
REM ============================================================================
echo [4/6] Installing Python dependencies...
echo Activating virtual environment...
call .venv\Scripts\activate.bat
if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Failed to activate virtual environment
    echo ============================================================================
    echo.
    echo The virtual environment may be corrupted. Try deleting the .venv folder
    echo and running this script again.
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo Upgrading pip...
python -m pip install --upgrade pip
if !errorlevel! neq 0 (
    echo WARNING: Failed to upgrade pip, continuing anyway...
)

echo Installing Python packages...
echo - fastapi
echo - uvicorn
echo - pydantic
echo - python-dotenv
echo - google-generativeai
echo.
pip install fastapi uvicorn pydantic python-dotenv google-generativeai

if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Failed to install Python dependencies
    echo ============================================================================
    echo.
    echo This could be due to:
    echo 1. No internet connection
    echo 2. Firewall blocking pip
    echo 3. Proxy settings
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo Python dependencies installed successfully!
echo.

REM ============================================================================
REM Step 5: Install Node.js Dependencies
REM ============================================================================
echo [5/6] Installing Node.js dependencies for frontend...
echo Changing to frontend directory...
cd connection\frontendL
if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Frontend directory not found
    echo ============================================================================
    echo.
    echo Expected path: %PROJECT_DIR%\connection\frontendL
    echo Current path: %CD%
    echo.
    echo The project structure may be incorrect or incomplete.
    echo.
    cd /d "%PROJECT_DIR%"
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo Installing npm packages (this may take a few minutes)...
echo Please be patient, this step can take 5-10 minutes...
echo.
call npm install
if !errorlevel! neq 0 (
    echo.
    echo ============================================================================
    echo ERROR: Failed to install Node.js dependencies
    echo ============================================================================
    echo.
    echo This could be due to:
    echo 1. No internet connection
    echo 2. Firewall blocking npm
    echo 3. Proxy settings
    echo 4. Node.js version compatibility issues
    echo.
    echo Try the following:
    echo 1. Check your internet connection
    echo 2. Clear npm cache: npm cache clean --force
    echo 3. Try running: npm install --verbose
    echo.
    cd /d "%PROJECT_DIR%"
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo Node.js dependencies installed successfully!
cd /d "%PROJECT_DIR%"
echo.

REM ============================================================================
REM Step 6: Create .env file if it doesn't exist
REM ============================================================================
echo [6/6] Checking for .env file...

REM Ensure connection directory exists
if not exist "connection" (
    echo ERROR: connection directory not found!
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

if exist "connection\.env" (
    echo .env file already exists
) else (
    echo Creating .env file template...
    echo # Google Generative AI Configuration > "connection\.env"
    echo GOOGLE_API_KEY=your_api_key_here >> "connection\.env"
    echo. >> "connection\.env"
    echo # Replace 'your_api_key_here' with your actual Google API key >> "connection\.env"
    echo # Get your API key from: https://makersuite.google.com/app/apikey >> "connection\.env"
    
    if exist "connection\.env" (
        echo ✅ .env file created successfully!
        echo 📝 Please edit connection\.env and add your Google API key
    ) else (
        echo ❌ Failed to create .env file
        echo Check folder permissions and try running as administrator
    )
)
echo.

REM ============================================================================
REM Installation Complete
REM ============================================================================
echo.
echo ============================================================================
echo Installation Complete!
echo ============================================================================
echo.
echo Next steps:
echo 1. Edit connection\.env and add your Google API key
echo    Get it from: https://makersuite.google.com/app/apikey
echo.
echo 2. To start the backend server, run:
echo    start_backend.bat
echo.
echo 3. To start the frontend server, run:
echo    start_frontend.bat
echo.
echo Or use start_all.bat to start both servers at once!
echo.
echo ============================================================================
echo.
echo Installation completed successfully!
echo This window will remain open so you can see any messages.
echo.
echo Press any key to exit...
pause >nul
