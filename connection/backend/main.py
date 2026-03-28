
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import sys
import os
from dotenv import load_dotenv

# FastAPI app initialization moved to top
app = FastAPI(title="Travel Planner API")

# Add the parent directory to Python path to import travel_planner
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from travel_planner import get_travel_data, get_chat_response
from code_analyzer import get_code_analysis
from recipe_maker import get_recipe_suggestions, get_recipe_details, get_recipe_chat_response
from expense_analyzer import (
    add_expense, remove_expense, reset_expenses, set_budget,
    get_expense_summary, get_expense_insights, get_expense_chat_response
)

class IngredientItem(BaseModel):
    name: str
    quantity: str

class RecipeSuggestRequest(BaseModel):
    ingredients: List[IngredientItem]

class RecipeDetailsRequest(BaseModel):
    recipe_name: str
    ingredients: List[IngredientItem]

class RecipeChatRequest(BaseModel):
    messages: List[Dict[str, Any]]
    context: Optional[Dict[str, Any]] = None
# --- Recipe Suggestion Endpoint ---
@app.post("/recipes")
async def suggest_recipes(request: RecipeSuggestRequest):
    try:
        recipes = get_recipe_suggestions(request.ingredients)
        return {"success": True, "recipes": recipes}
    except Exception as e:
        return {"success": False, "error": str(e), "recipes": []}

# --- Recipe Details Endpoint ---
@app.post("/recipe_details")
async def recipe_details(request: RecipeDetailsRequest):
    try:
        recipe = get_recipe_details(request.recipe_name, request.ingredients)
        return {"success": True, "recipe": recipe}
    except Exception as e:
        return {"success": False, "error": str(e), "recipe": None}

# --- Recipe Chat Endpoint ---
@app.post("/recipe_chat")
async def recipe_chat(request: RecipeChatRequest):
    try:
        response = get_recipe_chat_response(request.messages, request.context)
        # Response can be either text or a recipe object
        return {"success": True, **response}
    except Exception as e:
        return {"success": False, "error": str(e), "type": "text", "content": "Sorry, I couldn't process your message."}

# Load environment variables
load_dotenv()

class CodeAnalysisRequest(BaseModel):
    code: str

@app.post("/analyze_code")
async def analyze_code(request: CodeAnalysisRequest):
    try:
        if not request.code.strip():
            raise HTTPException(status_code=400, detail="Code cannot be empty")
        print(f"🔍 Analyzing code snippet...")
        result = get_code_analysis(request.code)
        return {"success": True, "analysis": result}
    except Exception as e:
        print(f"❌ Error in code analysis: {str(e)}")
        return {"success": False, "error": str(e), "analysis": {}}

origins = [
    "http://localhost:8080",
    "http://localhost:8081",
    "http://localhost:8082",
    "http://localhost:8083",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:8081",
    "http://127.0.0.1:8082",
    "http://127.0.0.1:8083",
    "http://[::1]:8080",
    "http://[::1]:8081",
    "http://[::1]:8082",
    "http://[::1]:8083",
]

# Enable CORS with specific origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    print("🚀 Server is starting up...")
    print("📍 Server will be available at http://localhost:8000")
    print("🔑 Checking environment variables...")
    if not os.getenv("GOOGLE_API_KEY"):
        print("⚠️ Warning: GOOGLE_API_KEY is not set!")

class DestinationRequest(BaseModel):
    destination: str

class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    context: Optional[str] = None

@app.post("/travel")
async def get_travel_recommendations(request: DestinationRequest):
    try:
        if not request.destination.strip():
            raise HTTPException(status_code=400, detail="Destination cannot be empty")
            
        print(f"🔍 Getting recommendations for {request.destination}...")
        data = get_travel_data(request.destination)
        
        return {
            "success": True,
            "data": data
        }
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return {
            "success": False,
            "error": str(e),
            "data": {
                "things_to_see": [],
                "places_to_be": [],
                "food_to_eat": []
            }
        }


@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        if not request.messages:
            raise HTTPException(status_code=400, detail="Messages cannot be empty")
        # If context is provided, prepend it to the chat history for better answers
        if request.context:
            context_message = {"role": "system", "content": f"Code analysis context: {request.context}"}
            chat_history = [context_message] + [msg.dict() for msg in request.messages]
        else:
            chat_history = [msg.dict() for msg in request.messages]
        response = get_chat_response(chat_history)
        return {
            "success": True,
            "message": response
        }
    except Exception as e:
        print(f"❌ Error in chat: {str(e)}")
        return {
            "success": False,
            "error": str(e),
            "message": "Sorry, I'm having trouble processing your message. Please try again."
        }

# ============================================================================
# EXPENSE ANALYZER ENDPOINTS
# ============================================================================

class ExpenseItem(BaseModel):
    id: Optional[int] = None
    category: str
    amount: float

class ExpenseRequest(BaseModel):
    expenses: List[Dict[str, Any]]
    budget: Optional[Dict[str, float]] = None

class AddExpenseRequest(BaseModel):
    expenses: List[Dict[str, Any]]
    category: str
    amount: float

class RemoveExpenseRequest(BaseModel):
    expenses: List[Dict[str, Any]]
    expense_id: int

class SetBudgetRequest(BaseModel):
    amount: float

class ExpenseChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    expenses: List[Dict[str, Any]]
    budget: Optional[Dict[str, float]] = None

@app.post("/expense_summary")
async def expense_summary(request: ExpenseRequest):
    try:
        summary = get_expense_summary(request.expenses, request.budget)
        return {"success": True, **summary}
    except Exception as e:
        print(f"❌ Error in expense summary: {str(e)}")
        return {"success": False, "error": str(e)}

@app.post("/expense_add")
async def expense_add(request: AddExpenseRequest):
    try:
        updated_expenses = add_expense(request.expenses, request.category, request.amount)
        return {"success": True, "expenses": updated_expenses}
    except Exception as e:
        print(f"❌ Error adding expense: {str(e)}")
        return {"success": False, "error": str(e), "expenses": request.expenses}

@app.post("/expense_remove")
async def expense_remove(request: RemoveExpenseRequest):
    try:
        updated_expenses = remove_expense(request.expenses, request.expense_id)
        return {"success": True, "expenses": updated_expenses}
    except Exception as e:
        print(f"❌ Error removing expense: {str(e)}")
        return {"success": False, "error": str(e), "expenses": request.expenses}

@app.post("/expense_reset")
async def expense_reset():
    try:
        expenses = reset_expenses()
        return {"success": True, "expenses": expenses}
    except Exception as e:
        print(f"❌ Error resetting expenses: {str(e)}")
        return {"success": False, "error": str(e), "expenses": []}

@app.post("/expense_insights")
async def expense_insights(request: ExpenseRequest):
    try:
        insights = get_expense_insights(request.expenses, request.budget)
        return {"success": True, "insights": insights}
    except Exception as e:
        print(f"❌ Error generating insights: {str(e)}")
        return {"success": False, "error": str(e), "insights": "Unable to generate insights."}

@app.post("/expense_chat")
async def expense_chat(request: ExpenseChatRequest):
    try:
        response = get_expense_chat_response(request.messages, request.expenses, request.budget)
        return {"success": True, "message": response}
    except Exception as e:
        print(f"❌ Error in expense chat: {str(e)}")
        return {"success": False, "error": str(e), "message": "Sorry, I couldn't process your message."}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}