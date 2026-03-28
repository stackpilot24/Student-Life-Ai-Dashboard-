import os
import json
import re
from typing import List, Dict
from dotenv import load_dotenv, find_dotenv
import google.generativeai as genai

# Robust environment variable loading
script_env = os.path.join(os.path.dirname(__file__), ".env")
if os.path.exists(script_env):
    load_dotenv(script_env)
else:
    env_path = find_dotenv()
    if env_path:
        load_dotenv(env_path)
    else:
        load_dotenv()

# Initialize Google Generative AI if API key present
API_KEY = os.getenv("GOOGLE_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

def build_travel_prompt(destination: str) -> str:
    return (
        "You are a travel expert. "
        f"Suggest top travel recommendations for {destination}. "
        "Generate exactly 5 items for each list."
        "Give the response strictly in the following JSON format only:\n"
        "{\n"
        "  \"things_to_see\": [\"item 1\", \"item 2\", \"item 3\", \"item 4\", \"item 5\"],\n"
        "  \"places_to_be\": [\"item 1\", \"item 2\", \"item 3\", \"item 4\", \"item 5\"],\n"
        "  \"food_to_eat\": [\"item 1\", \"item 2\", \"item 3\", \"item 4\", \"item 5\"]\n"
        "}\n"
        "Ensure it's valid JSON (use double quotes for all keys and values). "
        "Do not include any extra text, comments, or markdown formatting like ```json."
    )

def build_chat_prompt(context: str) -> str:
    return (
        "You are a friendly travel expert and guide. You help travelers plan their trips. "
        "and provide information about destinations, culture, customs, and travel tips. "
        "Keep your responses informative but concise. If asked about a specific destination, "
        "include interesting facts and practical advice.\n\n"
        f"Previous conversation context:\n{context}\n\n"
        "Provide your response in a natural, conversational way."
    )

# Helper function to get model response with prompt
def get_model_response(prompt):
    try:
        if not API_KEY:
            print("⚠️ GOOGLE_API_KEY not set. Returning empty response.")
            return ""
        response = model.generate_content(prompt)
        return response.text if response else ""
    except Exception as e:
        print(f"Error getting model response: {e}")
        return ""

def clean_json_response(response_text: str):
    """Clean markdown or invalid wrappers around JSON."""
    response_text = response_text.strip()
    # This regex is more robust: it removes ```json at the start
    # and ``` at the end, handling potential whitespace.
    response_text = re.sub(r"^\s*```json\s*|\s*```\s*$", "", response_text, flags=re.MULTILINE | re.DOTALL).strip()
    return response_text

def get_travel_data(destination: str):
    """Generate travel recommendations for a given destination."""
    try:
        prompt = build_travel_prompt(destination)
        text = get_model_response(prompt)
        print(f"Raw response: {text}")  # Debug print
        
        cleaned = clean_json_response(text)   
        print(f"Cleaned text: {cleaned}")  # Debug print

        if not cleaned:
            print("⚠️ Model returned an empty response after cleaning.")
            print("Raw Output:\n", text)
            return {"things_to_see": [], "places_to_be": [], "food_to_eat": []}
        
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            print("⚠️ Could not parse JSON output from model.\n")
            print("Raw Output:\n", text)
            print("\nCleaned Output Attempt:\n", cleaned)
            return {"things_to_see": [], "places_to_be": [], "food_to_eat": []}
    except Exception as e:
        print(f"❌ Error processing travel data: {e}")
        return {"things_to_see": [], "places_to_be": [], "food_to_eat": []}

def get_chat_response(messages: List[Dict[str, str]]) -> str:
    """Generate a response based on the chat history."""
    if not os.getenv("GOOGLE_API_KEY"):
        raise Exception("GOOGLE_API_KEY is not set in environment variables")
        
    # Format the conversation context
    context = "\n".join([f"{msg['role']}: {msg['content']}" for msg in messages])
    print(f"Chat context: {context}")  # Debug print
    
    try:
        prompt = build_chat_prompt(context)
        response_text = get_model_response(prompt)
        print(f"Chat response: {response_text}")  # Debug print
        return response_text
    except Exception as e:
        print(f"❌ An error occurred during chat: {e}")
        error_msg = str(e)
        if "API key" in error_msg.lower():
            raise Exception("Invalid or missing Google API key. Please check your configuration.")
        raise Exception(f"Chat error: {error_msg}")

def main():
    print("🌏 Welcome to the AI Travel Planner Agent")
    print("-----------------------------------------------------------")
    while True:
        destination = input("✈️ Enter your destination (or 'quit' to exit): ").strip()

        if destination.lower() == 'quit':
            print("\n👋 Goodbye! Happy travels!")
            break

        if not destination:
            print("❌ Please enter a valid destination name.")
            continue

        print(f"\n🔍 Generating recommendations for {destination}...\n")
        data = get_travel_data(destination)

        print("🏞️ Things to See:\n")
        for item in data.get("things_to_see", []):
            print(f" • {item}")

        print("\n📍 Places to Be:\n")
        for item in data.get("places_to_be", []):
            print(f" • {item}")

        print("\n🍴 Food to Eat:\n")
        for item in data.get("food_to_eat", []):
            print(f" • {item}")
        print("\n")    

if __name__ == "__main__":
    main()