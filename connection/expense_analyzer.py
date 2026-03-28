"""
Expense Analyzer - AI-powered expense tracking and budget management
"""

import os
import json
from typing import List, Dict, Any, Optional
from decimal import Decimal
from dotenv import load_dotenv, find_dotenv
import google.generativeai as genai

# ============================================================================
# ENVIRONMENT & MODEL SETUP
# ============================================================================

API_KEY = None

def _load_environment():
    """Load environment variables from .env file"""
    global API_KEY
    
    # Try multiple paths for .env file
    env_paths = [
        find_dotenv(),
        os.path.join(os.path.dirname(__file__), '.env'),
        os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env'),
    ]
    
    for env_path in env_paths:
        if env_path and os.path.exists(env_path):
            load_dotenv(env_path)
            break
    
    API_KEY = os.getenv('GOOGLE_API_KEY')

_load_environment()

def _get_model():
    """Get configured Gemini model instance"""
    if not API_KEY:
        raise ValueError("GOOGLE_API_KEY not found in environment")
    genai.configure(api_key=API_KEY)
    return genai.GenerativeModel('gemini-2.5-flash')

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def _calculate_category_totals(expenses: List[Dict[str, Any]]) -> Dict[str, Decimal]:
    """Calculate total amount per category"""
    category_totals = {}
    for exp in expenses:
        cat = exp['category']
        amt = Decimal(str(exp['amount']))
        category_totals[cat] = category_totals.get(cat, Decimal('0')) + amt
    return category_totals

def _calculate_chart_data(expenses: List[Dict[str, Any]], total: Decimal) -> List[Dict[str, Any]]:
    """Calculate chart data with percentages"""
    category_totals = _calculate_category_totals(expenses)
    
    chart_data = []
    for cat, amt in category_totals.items():
        percentage = (float(amt) / float(total) * 100) if total > 0 else 0
        chart_data.append({
            'category': cat,
            'amount': float(amt),
            'percentage': round(percentage, 1)
        })
    
    chart_data.sort(key=lambda x: x['amount'], reverse=True)
    return chart_data

# ============================================================================
# MAIN API FUNCTIONS
# ============================================================================

def add_expense(expenses: List[Dict[str, Any]], category: str, amount: float) -> List[Dict[str, Any]]:
    """
    Add a new expense to the list
    
    Args:
        expenses: Current list of expenses
        category: Expense category
        amount: Expense amount
        
    Returns:
        Updated expenses list
    """
    new_expense = {
        'id': len(expenses) + 1,
        'category': category.strip(),
        'amount': float(amount)
    }
    expenses.append(new_expense)
    return expenses

def remove_expense(expenses: List[Dict[str, Any]], expense_id: int) -> List[Dict[str, Any]]:
    """
    Remove an expense by ID
    
    Args:
        expenses: Current list of expenses
        expense_id: ID of expense to remove
        
    Returns:
        Updated expenses list
    """
    return [exp for exp in expenses if exp['id'] != expense_id]

def reset_expenses() -> List[Dict[str, Any]]:
    """Reset all expenses"""
    return []

def set_budget(budget_amount: float) -> Dict[str, float]:
    """
    Set budget amount
    
    Args:
        budget_amount: Budget amount
        
    Returns:
        Budget object
    """
    return {'amount': float(budget_amount)}

def get_expense_summary(expenses: List[Dict[str, Any]], budget: Optional[Dict[str, float]] = None) -> Dict[str, Any]:
    """
    Get comprehensive expense summary
    
    Args:
        expenses: List of expenses
        budget: Optional budget object
        
    Returns:
        Summary dict with totals, chart data, budget info
    """
    total = sum(Decimal(str(exp['amount'])) for exp in expenses) if expenses else Decimal('0')
    
    budget_amount = Decimal(str(budget['amount'])) if budget else None
    exceeded = (budget_amount is not None) and (total > budget_amount)
    remaining = budget_amount - total if budget_amount else None
    
    chart_data = _calculate_chart_data(expenses, total)
    top_three = chart_data[:3]
    
    category_totals = _calculate_category_totals(expenses)
    categories_list = list(category_totals.keys())
    
    return {
        'expenses': expenses,
        'total': float(total),
        'budget': float(budget_amount) if budget_amount else None,
        'exceeded': exceeded,
        'remaining': float(remaining) if remaining else None,
        'chart_data': chart_data,
        'top_three': top_three,
        'categories_list': categories_list,
        'category_totals': {k: float(v) for k, v in category_totals.items()}
    }

def get_expense_insights(expenses: List[Dict[str, Any]], budget: Optional[Dict[str, float]] = None) -> str:
    """
    Get AI-powered insights about expenses
    
    Args:
        expenses: List of expenses
        budget: Optional budget object
        
    Returns:
        AI-generated insights text
    """
    if not expenses:
        return "You haven't added any expenses yet. Start tracking to get personalized insights!"
    
    if not API_KEY:
        summary = get_expense_summary(expenses, budget)
        insights = [
            f"💰 Total Spending: ₹{summary['total']:.2f}",
            f"📊 Categories: {len(summary['categories_list'])}",
        ]
        
        if summary['top_three']:
            insights.append(f"🔝 Top Category: {summary['top_three'][0]['category']} (₹{summary['top_three'][0]['amount']:.2f})")
        
        if budget:
            if summary['exceeded']:
                insights.append(f"⚠️ Over Budget by ₹{abs(summary['remaining']):.2f}")
            else:
                insights.append(f"✅ ₹{summary['remaining']:.2f} remaining in budget")
        
        return "\n\n".join(insights)
    
    try:
        model = _get_model()
        summary = get_expense_summary(expenses, budget)
        
        prompt = f"""You are a financial advisor analyzing expense data.

Expense Summary:
- Total Spent: ₹{summary['total']:.2f}
- Number of Categories: {len(summary['categories_list'])}
- Categories: {', '.join(summary['categories_list'])}

Category Breakdown:
{json.dumps(summary['chart_data'], indent=2)}

{'Budget: ₹' + str(summary['budget']) if summary['budget'] else 'No budget set'}
{('Budget Status: ' + ('EXCEEDED by ₹' + str(abs(summary['remaining'])) if summary['exceeded'] else 'Remaining: ₹' + str(summary['remaining']))) if budget else ''}

Provide a brief, actionable financial analysis. Format your response EXACTLY like this:

FINANCIAL ANALYSIS

SPENDING PATTERNS
• [First spending pattern observation]
• [Second spending pattern observation]
• [Third spending pattern observation]

AREAS OF CONCERN
• [First area of concern]
• [Second area of concern]

RECOMMENDATIONS
• [First recommendation]
• [Second recommendation]
• [Third recommendation]

BUDGET ADVICE
• [Budget advice point 1]
• [Budget advice point 2]

IMPORTANT: 
- Do NOT use asterisks (*) for formatting
- Use bullet points (•) for all lists
- Use ALL CAPS for section headers
- Keep each point concise and actionable
- Use ₹ symbol for currency"""

        response = model.generate_content(prompt)
        print(f"💡 Expense insights generated:\n{response.text}\n")
        return response.text.strip()
        
    except Exception as e:
        print(f"⚠️ Insights error: {e}")
        return get_expense_insights([], budget)  # Fallback

def get_expense_chat_response(messages: List[Dict[str, str]], expenses: List[Dict[str, Any]], budget: Optional[Dict[str, float]] = None) -> str:
    """
    Get chat response about expenses
    
    Args:
        messages: Chat message history
        expenses: Current expenses list
        budget: Optional budget
        
    Returns:
        AI response text
    """
    if not messages:
        return "Please ask me a question about your expenses!"
    
    user_message = messages[-1].get('content', '').lower()
    
    if not API_KEY:
        # Fallback responses
        if 'total' in user_message or 'spent' in user_message:
            summary = get_expense_summary(expenses, budget)
            return f"Your total spending is ₹{summary['total']:.2f}"
        elif 'budget' in user_message:
            if budget:
                summary = get_expense_summary(expenses, budget)
                status = f"over budget by ₹{abs(summary['remaining']):.2f}" if summary['exceeded'] else f"₹{summary['remaining']:.2f} remaining"
                return f"Your budget is ₹{summary['budget']:.2f}. You are {status}."
            return "You haven't set a budget yet."
        elif 'category' in user_message or 'categories' in user_message:
            summary = get_expense_summary(expenses, budget)
            if summary['top_three']:
                top_cat = summary['top_three'][0]
                return f"Your top spending category is {top_cat['category']} with ₹{top_cat['amount']:.2f} ({top_cat['percentage']}%)"
            return "No expense categories yet."
        else:
            return "I can help you analyze your expenses, track spending by category, and manage your budget. What would you like to know?"
    
    try:
        model = _get_model()
        summary = get_expense_summary(expenses, budget)
        
        # Build conversation history
        history_text = "\n".join([
            f"{msg.get('role', 'user')}: {msg.get('content', '')}"
            for msg in messages[:-1]
        ])
        
        prompt = f"""You are a helpful financial assistant for expense tracking and budgeting.

Current Expense Data:
- Total Spent: ₹{summary['total']:.2f}
- Budget: {'₹' + str(summary['budget']) if summary['budget'] else 'Not set'}
- Budget Status: {('EXCEEDED by ₹' + str(abs(summary['remaining'])) if summary['exceeded'] else 'Remaining: ₹' + str(summary['remaining'])) if budget else 'No budget'}
- Categories: {', '.join(summary['categories_list']) if summary['categories_list'] else 'None'}

Category Breakdown:
{json.dumps(summary['chart_data'], indent=2)}

Previous conversation:
{history_text}

User question: {user_message}

Provide a helpful, conversational response. Be specific with numbers and data. Give actionable advice when relevant.

IMPORTANT FORMATTING RULES:
- Do NOT use asterisks (*) for emphasis or formatting
- Use bullet points (•) for lists
- Keep responses concise and friendly
- Use ₹ symbol for currency
- Use proper line breaks between sections
- If providing multiple points, format like:
  • Point 1
  • Point 2
  • Point 3"""

        response = model.generate_content(prompt)
        print(f"💬 Expense chat response:\n{response.text}\n")
        return response.text.strip()
        
    except Exception as e:
        print(f"⚠️ Chat error: {e}")
        return "I'm having trouble processing your request. Please try asking about your total spending, budget, or expense categories."
