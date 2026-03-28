import os
import re
import json
from dotenv import load_dotenv, find_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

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

# Initialize Gemini model (direct API)
API_KEY = os.getenv("GOOGLE_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash")

def build_analysis_prompt(code_snippet: str) -> str:
    return (
        "You are an expert code reviewer and senior software engineer. "
        "Analyze the following code snippet and produce a STRICT JSON object only.\n\n"
        f"CODE:\n{code_snippet}\n\n"
        "Your response MUST be a single valid JSON object with EXACTLY these keys: \n"
        "- \"bugs\": list of strings\n"
        "- \"Suggestion\": list of strings\n"
        "- \"Explanation\": list of strings\n\n"
        "Example (structure only):\n"
        "{\n"
        "  \"bugs\": [\"Bug 1 description\"],\n"
        "  \"Suggestion\": [\"Suggestion 1 description\"],\n"
        "  \"Explanation\": [\"Concept explanation\"]\n"
        "}\n"
        "Do not add markdown, comments, or prose outside the JSON."
    )


# --- HELPER FUNCTIONS ---

def clean_json_response(response_text: str):
    """
    Extracts the first valid JSON object from a string.
    Handles markdown fences (```json) and other surrounding text.
    """
    start_index = response_text.find('{')
    end_index = response_text.rfind('}')
    
    if start_index != -1 and end_index != -1 and end_index > start_index:
        json_str = response_text[start_index:end_index + 1]
        return json_str
    
    print("⚠️ Could not find JSON object in the response.")
    return response_text

def get_multiline_input():
    """Helper function to get multi-line code from the user."""
    print("📋 Paste your code. Type 'DONE' on a new, empty line to analyze (or 'quit' to exit).")
    lines = []
    while True:
        line = input()
        if line.strip().upper() == 'DONE':
            break
        if line.strip().upper() == 'QUIT':
            return "QUIT" # Special signal to exit
        lines.append(line)
    return "\n".join(lines)


# --- API CALL FUNCTION ---

def get_code_analysis(code_snippet: str):
    """Generates code analysis for a given snippet using Gemini directly."""
    raw_text = ""
    try:
        prompt = build_analysis_prompt(code_snippet)
        resp = model.generate_content(prompt)
        raw_text = resp.text if resp else ""
        cleaned = clean_json_response(raw_text)
        return json.loads(cleaned)
    except Exception as e:
        # Try to salvage JSON object from raw_text
        try:
            cleaned = clean_json_response(raw_text)
            return json.loads(cleaned)
        except Exception:
            print("⚠️ Analysis failed:", str(e))
            return {
                "bugs": ["Analysis failed. The AI response was not valid JSON."],
                "Suggestion": ["Please check the server logs for details."],
                "Explanation": ["No explanation available due to JSON parsing error."]
            }


# --- MAIN EXECUTION LOOP ---

def main():
    print("👨‍💻 Welcome to the AI Code Analyzer Agent 👨‍💻")
    print("---------------------------------------------")

    while True:
        code_snippet = get_multiline_input()
        
        # Check for quit signal
        if code_snippet == "QUIT":
            print("\n👋 Goodbye!")
            break

        if not code_snippet:
            print("❌ No code provided. Please paste some code or type 'quit' to exit.")
            continue
        
        print("\n🔍 Analyzing your code...\n")
        analysis = get_code_analysis(code_snippet)

        print("--- 🐛 BUGS ---")
        for item in analysis.get("bugs", []):
            print(f" • {item}")
            print("\n")

        print("\n--- ✨ SUGGESTIONS ---")
        for item in analysis.get("Suggestion", []):
            print(f" • {item}")
            print("\n")

        #print("\n--- 💻 FRESH CODE ---")
        print("\n--- ✨ EXPLAINATION ---")
        for item in analysis.get("Explanation", []):
            print(f" • {item}")
            print("\n")
        #print(analysis.get("fresh_code", "No fresh code generated."))
        
        print("---------------------------------------------") # Separator


if __name__ == "__main__":
    main()