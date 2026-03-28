
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, ChefHat } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

const RecipeAgent = () => {
  // Ingredient list state
  const [ingredients, setIngredients] = useState<{ name: string; quantity: string }[]>([]);
  const [ingredientName, setIngredientName] = useState("");
  const [ingredientQty, setIngredientQty] = useState("");
  // Recipes and selection
  const [recipes, setRecipes] = useState<any[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<any | null>(null);
  const [recipeError, setRecipeError] = useState<string>("");
  // Chat state
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your Recipe Maker. Add your ingredients and I'll suggest dishes!" }
  ]);
  const [input, setInput] = useState("");

  // Add ingredient to list
  const handleAddIngredient = () => {
    if (!ingredientName.trim() || !ingredientQty.trim()) return;
    setIngredients([...ingredients, { name: ingredientName, quantity: ingredientQty }]);
    setIngredientName("");
    setIngredientQty("");
  };

  // Remove ingredient
  const handleRemoveIngredient = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  // Get recipes from backend
  const handleGetRecipes = async () => {
    if (ingredients.length === 0) return;
    setRecipeError("");
    try {
      const res = await fetch(`${API_BASE}/recipes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });
      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }
      const data = await res.json();
      if (!data.recipes || !Array.isArray(data.recipes)) {
        setRecipeError("No recipes found or invalid response from server.");
        setRecipes([]);
      } else {
        setRecipes(data.recipes);
        setSelectedRecipe(null);
      }
    } catch (err: any) {
      setRecipes([]);
      setRecipeError("Failed to fetch recipes. Please check your connection or try again later.");
      console.error("Recipe fetch error:", err);
    }
  };

  // Select a recipe to view details
  const handleSelectRecipe = async (recipe: any) => {
    // If recipe already has details, just select it; otherwise fetch from backend
    if (recipe?.ingredients && recipe?.steps) {
      setSelectedRecipe(recipe);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/recipe_details`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe_name: recipe.name, ingredients }),
      });
      const data = await res.json();
      setSelectedRecipe(data.recipe || null);
    } catch (err) {
      setSelectedRecipe(null);
    }
  };

  // Chat support
    const [sendingMessage, setSendingMessage] = useState(false);
    const handleSendMessage = async () => {
      const userMessage = input.trim();
      if (!userMessage) return;
  
      const newMessage: any = { role: "user", content: userMessage };
      setMessages((prev) => [...prev, newMessage]);
      setInput("");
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
  
        // Check if the response is a recipe or text
        if (data.type === "recipe" && data.recipe) {
          // AI returned a recipe - add it to suggestions and select it
          const newRecipe: any = data.recipe;
          
          // Add assistant message explaining the recipe was created
          const assistantMessage: any = {
            role: "assistant",
            content: `I've created a recipe for "${newRecipe.name}"! You can see the full details below with ingredients and cooking steps.`,
          };
          setMessages((prev) => [...prev, assistantMessage]);
          
          // Add recipe to suggestions if not already there
          setRecipes((prev) => {
            const exists = prev.some((r: any) => r.name === newRecipe.name);
            return exists ? prev : [...prev, newRecipe];
          });
          
          // Select the new recipe to show details
          setSelectedRecipe(newRecipe);
        } else {
          // Regular text response
          const assistantMessage: any = {
            role: "assistant",
            content: data.content || data.message || data.error || "Sorry, I couldn't process your message.",
          };
          setMessages((prev) => [...prev, assistantMessage]);
        }
      } catch (error) {
        console.error("Chat error:", error);
        const errorMsg: any = {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting. Please try again.",
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setSendingMessage(false);
      }
    };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-600/10" />
      <div className="relative z-10 container mx-auto px-4 py-8">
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
          {/* Ingredient input and recipe suggestions */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-card p-6 mb-6">
              <h3 className="text-xl font-semibold mb-4">Add Ingredients</h3>
              <div className="flex gap-2 mb-4">
                <Input value={ingredientName} onChange={e => setIngredientName(e.target.value)} placeholder="Ingredient" />
                <Input value={ingredientQty} onChange={e => setIngredientQty(e.target.value)} placeholder="Quantity" />
                <Button onClick={handleAddIngredient}>Add</Button>
              </div>
              <div className="mb-4">
                {ingredients.length === 0 ? (
                  <p className="text-muted-foreground">No ingredients added yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {ingredients.map((ing, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span>{ing.name} ({ing.quantity})</span>
                        <Button size="sm" variant="outline" onClick={() => handleRemoveIngredient(i)}>Remove</Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Button onClick={handleGetRecipes} disabled={ingredients.length === 0}>Suggest Recipes</Button>
            </Card>
            {/* Recipe suggestions */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Possible Dishes</h3>
              {recipeError && (
                <p className="text-red-500 mb-2">{recipeError}</p>
              )}
              <div className="grid md:grid-cols-3 gap-4">
                {recipes.length === 0 && !recipeError ? (
                  <p className="text-muted-foreground">No suggestions yet. Add ingredients and click Suggest Recipes.</p>
                ) : (
                  recipes.slice(0, 3).map((recipe, i) => (
                    <div key={i} className="glass-card p-4 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => handleSelectRecipe(recipe)}>
                      <h4 className="font-semibold mb-2">{recipe.name}</h4>
                      <div className="text-sm text-muted-foreground space-y-1 mb-2">
                        <p>⏱️ {recipe.time}</p>
                        {recipe.difficulty && <p>📊 {recipe.difficulty}</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
            {/* Selected recipe details */}
            {selectedRecipe && (
              <Card className="glass-card p-6 mt-6">
                <h3 className="text-xl font-semibold mb-6">{selectedRecipe.name}</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Left: Steps */}
                  <div>
                    <h4 className="font-semibold mb-2">Steps</h4>
                    <ol className="list-decimal ml-6 space-y-2">
                      {selectedRecipe.steps?.map((step: string, i: number) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  {/* Right: Ingredients + Meta */}
                  <div>
                    <div className="mb-3 text-sm text-muted-foreground">Estimated Time: {selectedRecipe.time}</div>
                    <div className="mb-4 text-sm text-muted-foreground">Difficulty: {selectedRecipe.difficulty}</div>
                    <h4 className="font-semibold mb-2">Ingredients</h4>
                    <ul className="space-y-1 list-none">
                      {selectedRecipe.ingredients?.map((ing: any, i: number) => (
                        <li key={i} className="flex items-start">
                          <span className="mr-2">•</span>
                          <span>{ing.name} - {ing.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            )}
          </div>
          {/* Chat support */}
          <div className="lg:col-span-1">
            <Card className="glass-card p-6 h-[600px] flex flex-col">
              <h3 className="text-xl font-semibold mb-4">Chat with AI</h3>
              
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg ${
                      msg.role === "assistant"
                        ? "bg-white/5 border border-white/10"
                        : "bg-primary/20 ml-8"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{msg.content}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Ask about the recipe, steps, or ingredients..."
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
