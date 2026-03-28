# Installation Troubleshooting Guide

## Why install.bat Opens and Closes Immediately

The `install.bat` file may open and close immediately on other laptops due to several common issues. Here's how to fix them:

## Prerequisites

Before running `install.bat`, make sure you have:

1. **Python 3.8 or higher**
   - Download from: https://www.python.org/downloads/
   - ⚠️ **IMPORTANT**: Check "Add Python to PATH" during installation
   - Restart your computer after installation

2. **Node.js LTS**
   - Download from: https://nodejs.org/
   - Install with default settings
   - Restart your computer after installation

## Step-by-Step Installation

### Step 1: Check Requirements
Run `check_requirements.bat` first to diagnose any issues:
```
double-click check_requirements.bat
```

This will tell you exactly what's missing or wrong.

### Step 2: Fix Any Issues
If you see ❌ marks in the requirements check:

1. **Python not found**: Install Python and check "Add to PATH"
2. **Node.js not found**: Install Node.js
3. **Permission issues**: Right-click `install.bat` → "Run as administrator"
4. **Internet issues**: Check your firewall/antivirus settings

### Step 3: Run Installation
After fixing requirements:
```
double-click install.bat
```

## Common Issues and Solutions

### Issue 1: "Python is not recognized"
**Solution**: 
1. Reinstall Python from python.org
2. Check "Add Python to PATH" during installation
3. Restart computer
4. Open Command Prompt and type `python --version` to verify

### Issue 2: "Node is not recognized"
**Solution**:
1. Install Node.js from nodejs.org
2. Restart computer
3. Open Command Prompt and type `node --version` to verify

### Issue 3: Virtual Environment Creation Fails
**Solution**:
```
double-click fix_issues.bat
Choose option 4 (Reset virtual environment only)
```

### Issue 4: npm install fails
**Solution**:
```
double-click fix_issues.bat
Choose option 3 (Clear npm cache)
```

### Issue 5: Complete Clean Installation
If nothing works:
```
double-click fix_issues.bat
Choose option 1 (Clean installation)
Then run install.bat again
```

## Running as Administrator

If you get permission errors:
1. Right-click on `install.bat`
2. Select "Run as administrator"
3. Click "Yes" when prompted

## Alternative Manual Installation

If the batch file still doesn't work, you can install manually:

1. **Create Virtual Environment**:
   ```cmd
   cd "path\to\your\project"
   python -m venv .venv
   .venv\Scripts\activate
   ```

2. **Install Python Dependencies**:
   ```cmd
   pip install fastapi uvicorn pydantic python-dotenv google-generativeai
   ```

3. **Install Node.js Dependencies**:
   ```cmd
   cd connection\frontendL
   npm install
   ```

4. **Create .env file**:
   - Copy the `.env` template from the install.bat output
   - Add your Google API key

## Getting Help

If you're still having issues:

1. Run `check_requirements.bat` and share the output
2. Check Windows Event Viewer for error details
3. Try running `install.bat` from Command Prompt to see full error messages:
   ```cmd
   cd "path\to\project"
   install.bat
   ```

## System Requirements

- Windows 10/11
- Python 3.8 or higher
- Node.js 16 or higher
- At least 2GB free disk space
- Internet connection for downloading packages

## After Installation

1. Edit `connection\.env` and add your Google API key
2. Run `start_all.bat` to start both servers
3. Access the application at http://localhost:8080