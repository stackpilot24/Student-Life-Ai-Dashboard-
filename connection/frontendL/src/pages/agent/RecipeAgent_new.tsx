import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, ChefHat, Plus, X } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

interface Ingredient {
  name: string;
  quantity: string;
}

interface Recipe {
  name: string;
  time: string;
  difficulty: string;
  ingredients: Ingredient[];
  steps: string[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

const RecipeAgent = () => {
  // Ingredient management
  const [ingredientName, setIngredientName] = useState("");
  const [ingredientQty, setIngredientQty] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  // Recipe suggestions and selection
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Chat
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your Recipe Assistant. Add ingredients and I'll suggest delicious recipes you can make!"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  // ============================================================================
  // INGREDIENT HANDLERS
  // ============================================================================

  const handleAddIngredient = () => {
    const name = ingredientName.trim();
    const qty = ingredientQty.trim();

    if (!name || !qty) {
      setErrorMessage("Please enter both ingredient name and quantity");
      return;
    }

    setIngredients([...ingredients, { name, quantity: qty }]);
    setIngredientName("");
    setIngredientQty("");
    setErrorMessage("");
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

  // ============================================================================
  // RECIPE SUGGESTION HANDLERS
  // ============================================================================

  const handleGetSuggestions = async () => {
    if (ingredients.length === 0) return;

    setLoadingSuggestions(true);
    setErrorMessage("");
    setRecipes([]);
    setSelectedRecipe(null);

    try {
      const response = await fetch(`${API_BASE}/recipes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !Array.isArray(data.recipes)) {
        throw new Error("Invalid response from server");
      }

      setRecipes(data.recipes);

      if (data.recipes.length === 0) {
        setErrorMessage("No recipes found. Try adding more ingredients!");
      }
    } catch (error: any) {
      console.error("Recipe fetch error:", error);
      setErrorMessage(
        error.message || "Failed to fetch recipes. Please check your connection and try again."
      );
      setRecipes([]);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    // Add assistant message about the selected recipe
    const msg: Message = {
      role: "assistant",
      content: `Great choice! I've selected "${recipe.name}" for you. You can ask me questions about the recipe, ingredients, or cooking techniques.`
    };
    setMessages([...messages, msg]);
  };

  // ============================================================================
  // CHAT HANDLERS
  // ============================================================================

  const handleSendMessage = async () => {
    const userMessage = chatInput.trim();
    if (!userMessage) return;

    const newMessage: Message = { role: "user", content: userMessage };
    setMessages([...messages, newMessage]);
    setChatInput("");
    setSendingMessage(true);

    try {
      const response = await fetch(`${API_BASE}/recipe_chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, newMessage],
          context: selectedRecipe,
        }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: "assistant",
        content: data.message || data.error || "Sorry, I couldn't process your message.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg: Message = {
        role: "assistant",
        content: "Sorry, I'm having trouble connecting. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setSendingMessage(false);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-600/10" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/dashboard">
            <Button variant="outline" className="border-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <ChefHat className="w-8 h-8 text-orange-500" />
            <h1 className="text-3xl font-bold">Recipe Maker</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left/Center Column - Ingredients & Recipes */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ingredient Input Card */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Your Ingredients</h3>

              {/* Input Row */}
              <div className="flex gap-2 mb-4">
                <Input
                  value={ingredientName}
                  onChange={(e) => setIngredientName(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleAddIngredient)}
                  placeholder="Ingredient (e.g., chicken)"
                  className="flex-1"
                />
                <Input
                  value={ingredientQty}
                  onChange={(e) => setIngredientQty(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleAddIngredient)}
                  placeholder="Quantity (e.g., 500g)"
                  className="w-32"
                />
                <Button onClick={handleAddIngredient} size="icon">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Ingredient List */}
              <div className="space-y-2">
                {ingredients.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No ingredients added yet. Add ingredients to get recipe suggestions!
                  </p>
                ) : (
                  <>
                    {ingredients.map((ing, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between bg-white/5 p-3 rounded-lg border border-white/10"
                      >
                        <span>
                          <span className="font-medium">{ing.name}</span>
                          <span className="text-muted-foreground ml-2">({ing.quantity})</span>
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveIngredient(i)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Get Suggestions Button */}
              <Button
                onClick={handleGetSuggestions}
                disabled={ingredients.length === 0 || loadingSuggestions}
                className="w-full mt-4"
                size="lg"
              >
                {loadingSuggestions ? "Finding Recipes..." : "Suggest Recipes"}
              </Button>
            </Card>

            {/* Recipe Suggestions Card */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Recipe Suggestions</h3>

              {errorMessage && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">{errorMessage}</p>
                </div>
              )}

              {recipes.length === 0 && !errorMessage && !loadingSuggestions && (
                <p className="text-muted-foreground text-center py-8">
                  Add ingredients and click "Suggest Recipes" to see what you can make!
                </p>
              )}

              {loadingSuggestions && (
                <div className="text-center py-8">
                  <div className="animate-pulse">Finding delicious recipes...</div>
                </div>
              )}

              {recipes.length > 0 && (
                <div className="grid md:grid-cols-3 gap-4">
                  {recipes.map((recipe, i) => (
                    <div
                      key={i}
                      className="glass-card p-4 hover:bg-white/10 transition-all cursor-pointer border-2 border-transparent hover:border-orange-500/50"
                      onClick={() => handleSelectRecipe(recipe)}
                    >
                      <h4 className="font-semibold mb-2 text-lg">{recipe.name}</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>⏱️ {recipe.time}</p>
                        <p>📊 {recipe.difficulty}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Selected Recipe Details - Two Column Layout */}
            {selectedRecipe && (
              <Card className="glass-card p-6">
                <h3 className="text-2xl font-bold mb-6">{selectedRecipe.name}</h3>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left Column - Steps */}
                  <div>
                    <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <span className="text-2xl">👨‍🍳</span>
                      Cooking Steps
                    </h4>
                    <ol className="space-y-3">
                      {selectedRecipe.steps.map((step, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center text-sm font-bold">
                            {i + 1}
                          </span>
                          <span className="flex-1">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Right Column - Ingredients + Info */}
                  <div>
                    {/* Time & Difficulty */}
                    <div className="mb-6 space-y-2">
                      <div className="flex items-center gap-2 text-lg">
                        <span>⏱️</span>
                        <span className="font-medium">Time:</span>
                        <span className="text-muted-foreground">{selectedRecipe.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-lg">
                        <span>📊</span>
                        <span className="font-medium">Difficulty:</span>
                        <span className="text-muted-foreground">{selectedRecipe.difficulty}</span>
                      </div>
                    </div>

                    {/* Ingredients List */}
                    <div>
                      <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">🥘</span>
                        Ingredients
                      </h4>
                      <ul className="space-y-2">
                        {selectedRecipe.ingredients.map((ing, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-orange-500 mt-1">•</span>
                            <span>
                              <span className="font-medium">{ing.name}</span>
                              <span className="text-muted-foreground ml-2">- {ing.quantity}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column - Chat */}
          <div className="lg:col-span-1">
            <Card className="glass-card p-6 h-[calc(100vh-12rem)] flex flex-col sticky top-8">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span>💬</span>
                Chat with AI
              </h3>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg ${
                      msg.role === "assistant"
                        ? "bg-white/5 border border-white/10"
                        : "bg-orange-500/20 ml-8 border border-orange-500/30"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))}
                {sendingMessage && (
                  <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground animate-pulse">Thinking...</p>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSendMessage)}
                  placeholder="Ask about recipes, ingredients, or cooking tips..."
                  className="bg-white/5 border-white/10"
                  disabled={sendingMessage}
                />
                <Button onClick={handleSendMessage} size="icon" disabled={sendingMessage}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeAgent;
