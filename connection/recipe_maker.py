"""
Recipe Maker Agent - Clean Implementation
Provides recipe suggestions, detailed recipes, and chat support using Google Gemini AI
"""
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv, find_dotenv
from typing import List, Dict, Any, Optional

# ============================================================================
# ENVIRONMENT SETUP
# ============================================================================

def _load_environment():
    """Load environment variables with multiple fallback paths"""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    env_paths = [
        os.path.join(script_dir, ".env"),
        os.path.join(os.path.dirname(script_dir), ".env"),
        find_dotenv()
    ]
    
    for path in env_paths:
        if path and os.path.exists(path):
            load_dotenv(path)
            return
    
    load_dotenv()  # Final fallback

_load_environment()
API_KEY = os.getenv("GOOGLE_API_KEY")

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def _get_model():
    """Get configured Gemini model instance"""
    if API_KEY:
        genai.configure(api_key=API_KEY)
    return genai.GenerativeModel(model_name="gemini-2.5-flash")

def _parse_json_response(text: str) -> Any:
    """Parse JSON from AI response, handling markdown code blocks"""
    text = text.strip()
    # Remove markdown code blocks if present
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        if text.startswith("json"):
            text = text[4:].strip()
    
    return json.loads(text)

def _build_ingredient_list(ingredients: List[Dict[str, str]]) -> List[Dict[str, str]]:
    """Normalize ingredient list from user input"""
    result = []
    for i, ing in enumerate(ingredients):
        # Handle both dict and object-like structures
        if hasattr(ing, '__dict__'):
            ing = ing.__dict__
        elif hasattr(ing, 'name') and hasattr(ing, 'quantity'):
            ing = {'name': ing.name, 'quantity': ing.quantity}
        
        result.append({
            "name": ing.get("name", f"ingredient-{i+1}").strip(),
            "quantity": ing.get("quantity", "to taste").strip()
        })
    return [r for r in result if r["name"] and r["name"] != f"ingredient-{len(result)}"]

def _format_ingredients_string(ingredients: List[Dict[str, str]]) -> str:
    """Format ingredients for AI prompts"""
    result = []
    for ing in ingredients:
        # Handle both dict and object-like structures
        if hasattr(ing, '__dict__'):
            ing = ing.__dict__
        elif hasattr(ing, 'name') and hasattr(ing, 'quantity'):
            ing = {'name': ing.name, 'quantity': ing.quantity}
        
        name = ing.get("name", "item")
        qty = ing.get("quantity", "some")
        result.append(f"{name} ({qty})")
    return ", ".join(result)

# ============================================================================
# FALLBACK GENERATORS
# ============================================================================

def _generate_fallback_recipes(ingredients: List[Dict[str, str]]) -> List[Dict[str, Any]]:
    """Generate deterministic recipe suggestions when AI is unavailable"""
    ing_list = _build_ingredient_list(ingredients)
    names = [ing["name"] for ing in ing_list]
    
    first = names[0].title() if len(names) > 0 else "Mixed"
    second = names[1].title() if len(names) > 1 else "Herb"
    third = names[2].title() if len(names) > 2 else "Spice"
    
    base_steps = [
        "Wash and prepare all ingredients by chopping or slicing as needed.",
        "Heat a pan or pot over medium heat with a small amount of oil or butter.",
        "Add aromatics first (if any), then add remaining ingredients.",
        "Cook until ingredients are tender and fully cooked, stirring occasionally.",
        "Season to taste with salt, pepper, or other available spices.",
        "Serve warm and enjoy!"
    ]
    
    return [
        {
            "name": f"Simple {first} Stir-Fry",
            "time": "20-25 minutes",
            "difficulty": "Easy",
            "ingredients": ing_list,
            "steps": base_steps
        },
        {
            "name": f"Hearty {first} & {second} Bowl",
            "time": "30-35 minutes",
            "difficulty": "Medium",
            "ingredients": ing_list,
            "steps": base_steps
        },
        {
            "name": f"{third} Comfort One-Pot",
            "time": "35-45 minutes",
            "difficulty": "Medium",
            "ingredients": ing_list,
            "steps": base_steps
        }
    ]

def _generate_fallback_recipe_details(recipe_name: str, ingredients: List[Dict[str, str]]) -> Dict[str, Any]:
    """Generate deterministic recipe details when AI is unavailable"""
    ing_list = _build_ingredient_list(ingredients)
    
    return {
        "name": recipe_name,
        "time": "30-40 minutes",
        "difficulty": "Medium",
        "ingredients": ing_list,
        "steps": [
            "Prepare all ingredients: wash, peel, and chop as needed.",
            "Heat cooking oil or butter in a large pan over medium heat.",
            "Add ingredients in order of cooking time (longest first).",
            "Stir frequently and cook until all ingredients are tender.",
            "Adjust seasoning with salt, pepper, and herbs to taste.",
            "Plate the dish and serve while hot."
        ]
    }

def _generate_fallback_chat_response(context: Optional[Dict[str, Any]]) -> str:
    """Generate deterministic chat response when AI is unavailable"""
    if not context:
        return (
            "I don't have a selected recipe yet. Please select a recipe from the suggestions "
            "or add ingredients and click 'Suggest Recipes' first."
        )
    
    lines = [f"**{context.get('name', 'Recipe')}**\n"]
    
    if context.get('time'):
        lines.append(f"⏱️ Time: {context['time']}")
    if context.get('difficulty'):
        lines.append(f"📊 Difficulty: {context['difficulty']}\n")
    
    ings = context.get("ingredients", [])
    if ings:
        lines.append("**Ingredients:**")
        for ing in ings:
            lines.append(f"• {ing.get('name', 'item')} - {ing.get('quantity', 'to taste')}")
        lines.append("")
    
    steps = context.get("steps", [])
    if steps:
        lines.append("**Steps:**")
        for i, step in enumerate(steps, 1):
            lines.append(f"{i}. {step}")
    
    return "\n".join(lines)

# ============================================================================
# MAIN API FUNCTIONS
# ============================================================================

def get_recipe_suggestions(ingredients: List[Dict[str, str]]) -> List[Dict[str, Any]]:
    """
    Get 3 recipe suggestions based on provided ingredients.
    
    Args:
        ingredients: List of dicts with 'name' and 'quantity' keys
        
    Returns:
        List of 3 recipe dicts with: name, time, difficulty, ingredients, steps
    """
    if not ingredients:
        return []
    
    # Try AI-powered generation
    if not API_KEY:
        return _generate_fallback_recipes(ingredients)
    
    try:
        model = _get_model()
        ing_str = _format_ingredients_string(ingredients)
        
        prompt = f"""You are an expert chef creating recipe suggestions.

Available ingredients: {ing_str}

IMPORTANT RULES:
1. Create exactly 3 realistic, well-known recipes that can be made with these ingredients
2. Each recipe MUST use at least some of the provided ingredients as the base
3. You MAY include common pantry staples (salt, pepper, oil, water) and other necessary ingredients to make the recipe complete and authentic
4. Do NOT hallucinate or make up exotic ingredients - stick to common, accessible items
5. Ensure recipes are practical and actually cookable

Return ONLY a valid JSON array (no markdown, no explanation) in this exact format:
[
  {{
    "name": "Accurate Recipe Name",
    "time": "XX-YY minutes",
    "difficulty": "Easy|Medium|Hard",
    "ingredients": [
      {{"name": "ingredient name", "quantity": "specific amount"}},
      {{"name": "ingredient name", "quantity": "specific amount"}}
    ],
    "steps": [
      "Detailed step 1 with specific instructions",
      "Detailed step 2 with specific instructions"
    ]
  }}
]

Make recipes authentic, detailed, and delicious."""

        response = model.generate_content(prompt)
        print(f"🍳 Recipe suggestions response:\n{response.text}\n")
        recipes = _parse_json_response(response.text)
        
        # Validate and normalize
        if not isinstance(recipes, list) or len(recipes) < 1:
            return _generate_fallback_recipes(ingredients)
        
        for recipe in recipes:
            recipe.setdefault("name", "Unnamed Recipe")
            recipe.setdefault("time", "30 minutes")
            recipe.setdefault("difficulty", "Medium")
            recipe.setdefault("ingredients", [])
            recipe.setdefault("steps", [])
        
        return recipes[:3]
        
    except Exception as e:
        print(f"⚠️ Recipe suggestion error: {e}")
        return _generate_fallback_recipes(ingredients)


def get_recipe_details(recipe_name: str, ingredients: List[Dict[str, str]]) -> Dict[str, Any]:
    """
    Get detailed recipe information for a specific recipe.
    
    Args:
        recipe_name: Name of the recipe to detail
        ingredients: List of available ingredients
        
    Returns:
        Dict with: name, time, difficulty, ingredients, steps
    """
    if not API_KEY:
        return _generate_fallback_recipe_details(recipe_name, ingredients)
    
    try:
        model = _get_model()
        ing_str = _format_ingredients_string(ingredients)
        
        prompt = f"""You are an expert chef creating a complete, authentic recipe for "{recipe_name}".

User has these ingredients available: {ing_str}

IMPORTANT INSTRUCTIONS:
1. Create an authentic, traditional recipe for "{recipe_name}"
2. Include ALL ingredients needed for this dish - not just what the user provided
3. List the complete ingredient list with specific quantities (e.g., "2 cups flour", "3 large eggs", "1 teaspoon salt")
4. Include common pantry items like salt, pepper, oil, spices, etc. that are essential for the recipe
5. Be realistic - use standard measurements and common ingredients
6. Do NOT hallucinate rare or exotic ingredients
7. Make sure the recipe is authentic and actually works

Return ONLY a valid JSON object (no markdown, no explanation) in this exact format:
{{
  "name": "{recipe_name}",
  "time": "XX-YY minutes",
  "difficulty": "Easy|Medium|Hard",
  "ingredients": [
    {{"name": "ingredient name", "quantity": "specific amount with unit"}},
    {{"name": "ingredient name", "quantity": "specific amount with unit"}}
  ],
  "steps": [
    "Detailed step 1 with specific cooking instructions and timings",
    "Detailed step 2 with specific cooking instructions and timings"
  ]
}}

Make it a complete, cookable recipe with ALL necessary ingredients and clear step-by-step instructions."""

        response = model.generate_content(prompt)
        print(f"🍳 Recipe details response:\n{response.text}\n")
        recipe = _parse_json_response(response.text)
        
        # Validate
        if not isinstance(recipe, dict):
            return _generate_fallback_recipe_details(recipe_name, ingredients)
        
        recipe.setdefault("name", recipe_name)
        recipe.setdefault("time", "30 minutes")
        recipe.setdefault("difficulty", "Medium")
        recipe.setdefault("ingredients", [])
        recipe.setdefault("steps", [])
        
        return recipe
        
    except Exception as e:
        print(f"⚠️ Recipe details error: {e}")
        return _generate_fallback_recipe_details(recipe_name, ingredients)


def get_recipe_chat_response(messages: List[Dict[str, str]], context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Generate chat response about recipes. Can return either text or a recipe object.
    
    Args:
        messages: List of message dicts with 'role' and 'content'
        context: Optional selected recipe context
        
    Returns:
        Dict with 'type' ('text' or 'recipe'), 'content' (text) or 'recipe' (recipe dict)
    """
    if not messages:
        return {"type": "text", "content": "Please ask me a question about recipes!"}
    
    user_message = messages[-1].get('content', '').lower()
    
    # Check if user is asking for a recipe (expanded detection)
    recipe_keywords = [
        'how to make', 'recipe for', 'how do i make', 'how do you make',
        'i want to make', 'want to make', 'make a', 'make some',
        'cook a', 'cook some', 'prepare a', 'prepare some',
        'how to cook', 'how to prepare', 'show me how to make',
        'can you make', 'give me a recipe', 'i want a recipe'
    ]
    is_recipe_request = any(keyword in user_message for keyword in recipe_keywords)
    
    if not API_KEY:
        if is_recipe_request:
            # Extract recipe name from request
            recipe_name = user_message
            for keyword in recipe_keywords:
                if keyword in recipe_name:
                    recipe_name = recipe_name.split(keyword)[-1].strip()
                    break
            recipe_name = recipe_name.rstrip('?').strip()
            if not recipe_name:
                recipe_name = "Requested Dish"
            else:
                recipe_name = recipe_name.title()
            
            # Generate fallback recipe
            recipe = {
                "name": recipe_name,
                "time": "30-40 minutes",
                "difficulty": "Medium",
                "ingredients": [
                    {"name": "main ingredient", "quantity": "as needed"},
                    {"name": "seasonings", "quantity": "to taste"}
                ],
                "steps": [
                    "Gather all required ingredients.",
                    "Prepare ingredients by washing and chopping.",
                    "Cook according to standard methods for this dish.",
                    "Season to taste and serve hot."
                ]
            }
            return {"type": "recipe", "recipe": recipe}
        else:
            return {"type": "text", "content": _generate_fallback_chat_response(context)}
    
    try:
        model = _get_model()
        
        # Build conversation history
        history_text = "\n".join([
            f"{msg.get('role', 'user')}: {msg.get('content', '')}"
            for msg in messages[:-1]
        ])
        
        context_text = ""
        if context:
            context_text = f"\n\nCurrent Recipe Context:\n{json.dumps(context, indent=2)}"
        
        if is_recipe_request:
            # User wants a recipe - return structured recipe object
            prompt = f"""You are an expert chef. The user asked: "{user_message}"

{context_text}

IMPORTANT INSTRUCTIONS:
1. Create an authentic, complete recipe for what the user requested
2. Include ALL ingredients needed - provide the COMPLETE ingredient list with specific quantities
3. Use realistic measurements (cups, tablespoons, teaspoons, grams, etc.)
4. Include all necessary pantry staples (salt, pepper, oil, spices, etc.)
5. Do NOT hallucinate rare ingredients - stick to common, accessible items
6. Make sure the recipe is authentic and actually works

Return ONLY a valid JSON object (no markdown, no explanation) in this exact format:
{{
  "name": "Accurate Recipe Name",
  "time": "XX-YY minutes",
  "difficulty": "Easy|Medium|Hard",
  "ingredients": [
    {{"name": "ingredient name", "quantity": "specific amount with unit"}},
    {{"name": "ingredient name", "quantity": "specific amount with unit"}}
  ],
  "steps": [
    "Detailed step 1 with specific instructions and timings",
    "Detailed step 2 with specific instructions and timings"
  ]
}}

Make it a practical, authentic, and complete recipe."""

            response = model.generate_content(prompt)
            print(f"💬 Chat recipe response:\n{response.text}\n")
            recipe = _parse_json_response(response.text)
            
            if not isinstance(recipe, dict):
                raise ValueError("Invalid recipe format")
            
            recipe.setdefault("name", "Requested Recipe")
            recipe.setdefault("time", "30 minutes")
            recipe.setdefault("difficulty", "Medium")
            recipe.setdefault("ingredients", [])
            recipe.setdefault("steps", [])
            
            return {"type": "recipe", "recipe": recipe}
        else:
            # Regular chat question - return text response
            prompt = f"""You are a helpful cooking assistant. Answer questions about recipes, cooking techniques, and ingredients.

Previous conversation:
{history_text}

{context_text}

User question: {user_message}

Provide a helpful, conversational response. When listing ingredients, use bullet points with • symbol like:
• ingredient name - quantity
• ingredient name - quantity

When listing steps, use numbered format like:
1. Step description
2. Step description

Keep it concise and friendly."""

            response = model.generate_content(prompt)
            print(f"💬 Chat text response:\n{response.text}\n")
            return {"type": "text", "content": response.text.strip()}
        
    except Exception as e:
        print(f"⚠️ Chat error: {e}")
        if is_recipe_request:
            # Fallback recipe for error case
            return {
                "type": "recipe", 
                "recipe": {
                    "name": "Recipe",
                    "time": "30 minutes",
                    "difficulty": "Medium",
                    "ingredients": [{"name": "ingredients", "quantity": "as needed"}],
                    "steps": ["Prepare ingredients", "Cook as desired", "Serve"]
                }
            }
        else:
            return {"type": "text", "content": _generate_fallback_chat_response(context)}