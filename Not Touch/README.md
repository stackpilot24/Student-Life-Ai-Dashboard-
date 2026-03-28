# Student Life AI Dashboard

An AI-powered dashboard for managing expenses, recipes, travel planning, and code analysis - all powered by Google Gemini AI.

## 📋 Features

- 💰 **Expense Analyzer** - Track expenses, set budgets, get AI-powered financial insights with rupee currency support
- 🍳 **Recipe Maker** - Get recipe suggestions based on ingredients, chat about cooking
- ✈️ **Travel Planner** - Plan trips with AI recommendations for destinations
- 💻 **Code Analyzer** - Analyze code for improvements and best practices

## 🚀 Quick Start

### Prerequisites

1. **Python 3.8+** - [Download](https://www.python.org/downloads/)
   - ⚠️ Check "Add Python to PATH" during installation
2. **Node.js (LTS)** - [Download](https://nodejs.org/)
3. **Google Gemini API Key** - [Get it here](https://makersuite.google.com/app/apikey)

### Installation

1. **Run the installer:**
   ```bash
   install.bat
   ```

2. **Configure API Key:**
   - Open `connection\.env`
   - Replace `your_api_key_here` with your actual Google API key

3. **Start the application:**
   ```bash
   start_all.bat
   ```
   This will open two windows:
   - Backend server (http://127.0.0.1:8000)
   - Frontend server (http://localhost:8080)

## 📁 What to Share

When sharing this project, include these files/folders:

### ✅ INCLUDE:
```
connection/
├── install.bat              ⭐ Main installer
├── start_all.bat           ⭐ Start both servers
├── start_backend.bat       ⭐ Start backend only
├── start_frontend.bat      ⭐ Start frontend only
├── INSTALLATION.md         ⭐ Setup guide
├── README.md               ⭐ This file
├── .gitignore              ⭐ Git ignore rules
└── connection/
    ├── recipe_maker.py     ⭐ Recipe agent
    ├── travel_planner.py   ⭐ Travel agent
    ├── code_analyzer.py    ⭐ Code agent
    ├── expense_analyzer.py ⭐ Expense agent
    ├── backend/
    │   └── main.py         ⭐ FastAPI server
    └── frontendL/
        ├── package.json    ⭐ Dependencies
        ├── src/            ⭐ All source code
        ├── public/         ⭐ Static files
        ├── index.html
        ├── vite.config.ts
        ├── tailwind.config.ts
        └── tsconfig.json
```

### ❌ DO NOT INCLUDE:
```
.venv/                    # Python virtual environment (recreated by install.bat)
node_modules/             # Node packages (recreated by npm install)
__pycache__/              # Python cache
.env                      # API keys (users create their own)
dist/                     # Build outputs
*.log                     # Log files
```

## 🛠️ Manual Setup (If batch files don't work)

### Backend:
```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
.venv\Scripts\activate.bat

# Install dependencies
pip install fastapi uvicorn pydantic python-dotenv google-generativeai

# Start backend
cd connection
python -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

### Frontend:
```bash
# Install dependencies
cd connection\frontendL
npm install

# Start frontend
npm run dev
```

## 📖 Usage

### Expense Analyzer
- Add expenses with category and amount (stored in rupee ₹)
- Set a budget to track spending
- Get AI-powered financial insights
- Data persists across sessions (stored in browser localStorage)
- Reset all data using the "Danger Zone" button

### Recipe Maker
- Add ingredients to get recipe suggestions
- Click suggestions for detailed recipes (2-column format)
- Chat with AI: "I want to make maggie" for instant recipes

### Travel Planner
- Enter destination for travel recommendations
- Get places to visit, things to see, and food to eat
- Chat for more specific travel advice

### Code Analyzer
- Paste code for AI analysis
- Get suggestions for improvements
- Learn best practices

## 🔧 Troubleshooting

### Python not found
- Reinstall Python and check "Add Python to PATH"
- Restart terminal/command prompt

### Node.js not found
- Reinstall Node.js from nodejs.org
- Restart terminal/command prompt

### Port already in use
- Backend (8000): Stop other apps using this port
- Frontend (8080): Change port in `vite.config.ts`

### API Key errors
- Verify `.env` file exists in `connection/` folder
- Check API key has no extra spaces
- Ensure API key is active at Google AI Studio

## 🌐 Access Points

- **Frontend:** http://localhost:8080
- **Backend API:** http://127.0.0.1:8000
- **API Docs:** http://127.0.0.1:8000/docs

## 📦 Technology Stack

**Backend:**
- FastAPI - Web framework
- Uvicorn - ASGI server
- Google Generative AI (Gemini 2.0 Flash)
- Pydantic - Data validation
- Python-dotenv - Environment management

**Frontend:**
- React 18 + TypeScript
- Vite - Build tool
- Tailwind CSS - Styling
- shadcn/ui - UI components
- Recharts - Data visualization
- React Router - Navigation

## 📄 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

This is a student project. Feel free to fork and improve!

## 📞 Support

If you encounter issues:
1. Check the Troubleshooting section
2. Verify all prerequisites are installed
3. Ensure your Google API key is valid
4. Check that ports 8000 and 8080 are available

---

Made with ❤️ for students
