@echo off
REM ============================================================================
REM Quick Fix Script - Common Installation Issues
REM ============================================================================

setlocal enabledelayedexpansion
title Quick Fix Script

echo.
echo ============================================================================
echo Student Life AI Dashboard - Quick Fix Script
echo ============================================================================
echo.
echo This script will attempt to fix common installation issues.
echo.

cd /d "%~dp0"

echo Choose an option:
echo.
echo 1. Clean installation (remove .venv and node_modules)
echo 2. Fix PATH issues (refresh environment variables)
echo 3. Clear npm cache
echo 4. Reset virtual environment only
echo 5. Exit
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" goto clean_install
if "%choice%"=="2" goto fix_path
if "%choice%"=="3" goto clear_npm
if "%choice%"=="4" goto reset_venv
if "%choice%"=="5" goto exit
goto invalid_choice

:clean_install
echo.
echo ============================================================================
echo Performing clean installation...
echo ============================================================================
echo.

if exist ".venv" (
    echo Removing Python virtual environment...
    rmdir /s /q ".venv"
    echo Virtual environment removed.
)

if exist "connection\frontendL\node_modules" (
    echo Removing Node.js modules...
    cd connection\frontendL
    rmdir /s /q "node_modules" 2>nul
    if exist "package-lock.json" del "package-lock.json"
    cd ..\..
    echo Node.js modules removed.
)

echo.
echo Clean installation complete!
echo Now run install.bat again.
goto end

:fix_path
echo.
echo ============================================================================
echo Refreshing environment variables...
echo ============================================================================
echo.

REM Refresh PATH from registry
for /f "tokens=2*" %%a in ('reg query "HKCU\Environment" /v PATH 2^>nul') do set "USER_PATH=%%b"
for /f "tokens=2*" %%a in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v PATH 2^>nul') do set "SYSTEM_PATH=%%b"

if defined USER_PATH (
    if defined SYSTEM_PATH (
        set "PATH=%SYSTEM_PATH%;%USER_PATH%"
    ) else (
        set "PATH=%USER_PATH%"
    )
) else (
    if defined SYSTEM_PATH (
        set "PATH=%SYSTEM_PATH%"
    )
)

echo PATH refreshed. Please close this window and try install.bat again.
goto end

:clear_npm
echo.
echo ============================================================================
echo Clearing npm cache...
echo ============================================================================
echo.

npm cache clean --force
if !errorlevel! neq 0 (
    echo Failed to clear npm cache. npm might not be installed.
) else (
    echo npm cache cleared successfully.
)
goto end

:reset_venv
echo.
echo ============================================================================
echo Resetting Python virtual environment...
echo ============================================================================
echo.

if exist ".venv" (
    echo Removing existing virtual environment...
    rmdir /s /q ".venv"
)

echo Creating new virtual environment...
python -m venv .venv
if !errorlevel! neq 0 (
    echo Failed to create virtual environment. Check if Python is installed.
) else (
    echo Virtual environment reset successfully.
)
goto end

:invalid_choice
echo Invalid choice. Please enter 1-5.
pause
goto exit

:end
echo.
echo Press any key to exit...
pause >nul

:exit