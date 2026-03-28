# Student Life AI Dashboard - Installation Guide

## Prerequisites

Before running the installation, make sure you have:

1. **Python 3.8 or higher**
   - Download from: https://www.python.org/downloads/
   - ✅ Check "Add Python to PATH" during installation

2. **Node.js (LTS version recommended)**
   - Download from: https://nodejs.org/

3. **Google Generative AI API Key**
   - Get from: https://makersuite.google.com/app/apikey

## Quick Start

### 1. Run Installation Script

Double-click `install.bat` or run from command prompt:

```bash
install.bat
```

This will:
- ✅ Check for Python and Node.js
- ✅ Create Python virtual environment
- ✅ Install Python dependencies (FastAPI, Uvicorn, Google AI)
- ✅ Install Node.js dependencies (React, Vite, Tailwind, etc.)
- ✅ Create `.env` template file

### 2. Configure API Key

Edit `connection\.env` and add your Google API key:

```env
GOOGLE_API_KEY=your_actual_api_key_here
```

### 3. Start the Application

**Option A: Start Both Servers Together**
```bash
start_all.bat
```

**Option B: Start Servers Separately**
```bash
# Terminal 1 - Backend
start_backend.bat

# Terminal 2 - Frontend
start_frontend.bat
```

### 4. Access the Application

- **Frontend**: http://localhost:8080
- **Backend API**: http://127.0.0.1:8000
- **API Docs**: http://127.0.0.1:8000/docs

## Project Structure

```
connection/
├── install.bat                 # Main installation script
├── start_all.bat              # Start both servers
├── start_backend.bat          # Start backend only
├── start_frontend.bat         # Start frontend only
├── .venv/                     # Python virtual environment
└── connection/
    ├── .env                   # Environment variables (API keys)
    ├── recipe_maker.py        # Recipe agent backend
    ├── travel_planner.py      # Travel agent backend
    ├── code_analyzer.py       # Code analysis agent backend
    ├── backend/
    │   └── main.py           # FastAPI server
    └── frontendL/
        ├── package.json       # Node.js dependencies
        └── src/              # React frontend code
```

## Python Dependencies

The installation script installs:
- `fastapi` - Web framework for backend API
- `uvicorn` - ASGI server for FastAPI
- `pydantic` - Data validation
- `python-dotenv` - Environment variable management
- `google-generativeai` - Google Gemini AI SDK

## Frontend Dependencies

Key packages installed:
- React 18.3
- Vite (build tool)
- Tailwind CSS (styling)
- shadcn/ui (UI components)
- React Router (navigation)
- Lucide React (icons)

## Troubleshooting

### Python not found
- Install Python from python.org
- Make sure to check "Add Python to PATH" during installation
- Restart your terminal/command prompt

### Node.js not found
- Install Node.js from nodejs.org
- Restart your terminal/command prompt

### Port already in use
- Backend (8000): Change port in `start_backend.bat`
- Frontend (8080): Change port in `vite.config.ts`

### API Key errors
- Make sure `connection\.env` exists
- Verify your Google API key is valid
- Check there are no extra spaces in the .env file

## Manual Installation

If the batch script doesn't work, follow these steps:

### Backend Setup
```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
.venv\Scripts\activate.bat

# Install Python packages
pip install fastapi uvicorn pydantic python-dotenv google-generativeai
```

### Frontend Setup
```bash
# Navigate to frontend directory
cd connection\frontendL

# Install Node.js packages
npm install
```

### Start Servers Manually
```bash
# Terminal 1 - Backend
.venv\Scripts\activate.bat
cd connection
python -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000

# Terminal 2 - Frontend
cd connection\frontendL
npm run dev
```

## Features

This AI Dashboard includes:
- 🍳 **Recipe Maker** - AI-powered recipe suggestions and cooking instructions
- ✈️ **Travel Planner** - Travel itinerary planning and recommendations
- 💻 **Code Analyzer** - Code review and analysis with AI
- 💰 **Expense Tracker** - (Coming soon)

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Verify all prerequisites are installed
3. Make sure your API key is valid
4. Check that ports 8000 and 8080 are available

## License

MIT License
