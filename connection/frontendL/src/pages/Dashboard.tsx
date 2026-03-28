import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageSquare, Sparkles, DollarSign, ChefHat, Code, Plane } from "lucide-react";
import { useState } from "react";

const agentCards = [
  {
    id: "expense",
    title: "Expense Analyzer",
    icon: DollarSign,
    emoji: "💰",
    description: "Track spending, categorize expenses, forecast budgets",
    gradient: "from-green-500 to-emerald-600",
    route: "/agent/expense"
  },
  {
    id: "recipe",
    title: "Recipe Maker",
    icon: ChefHat,
    emoji: "🍳",
    description: "Get recipe suggestions based on available ingredients",
    gradient: "from-orange-500 to-red-600",
    route: "/agent/recipe"
  },
  {
    id: "code",
    title: "Code Analyzer",
    icon: Code,
    emoji: "💻",
    description: "Detect bugs, get explanations, improve your code",
    gradient: "from-blue-500 to-purple-600",
    route: "/agent/code"
  },
  {
    id: "travel",
    title: "Travel Planner",
    icon: Plane,
    emoji: "🍴✈️",
    description: "Plan trips, find food spots, create itineraries",
    gradient: "from-pink-500 to-rose-600",
    route: "/agent/travel"
  }
];

const Dashboard = () => {
  const [showChat, setShowChat] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE4YzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6bS0yOCAwYzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6bTE0IDE0YzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-12 animate-fade-in">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold gradient-text">Student Life AI</span>
          </Link>
        </header>

        {/* Welcome Section */}
        <div className="max-w-4xl mx-auto text-center mb-16 space-y-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <h1 className="text-5xl md:text-6xl font-bold">
            Your <span className="gradient-text">AI Dashboard</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            {/*Ask me anything - I'll route you to the right agent*/}
          </p>
          
          {/* Quick Actions */}
          <div className="glass-card p-6 max-w-4xl mx-auto overflow-x-auto">
            <div className="flex gap-3 justify-center items-center text-sm whitespace-nowrap">
              <span className="text-muted-foreground">Try:</span>
              <button className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                "Budget for groceries"
              </button>
              <button className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                "Recipe with eggs"
              </button>
              <button className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                "Review Code"
              </button>
              <button className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                "Travel Itenary"
              </button>
            </div>
          </div>
        </div>

        {/* Agent Cards */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Specialized AI Agents
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            {agentCards.map((agent, i) => (
              <Link key={agent.id} to={agent.route} className="group">
                <div 
                  className="glass-card-hover p-6 h-full flex flex-col"
                  style={{ animationDelay: `${0.4 + i * 0.1}s` }}
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${agent.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <span className="text-3xl">{agent.emoji}</span>
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-2">{agent.title}</h3>
                  <p className="text-sm text-muted-foreground flex-grow mb-4">
                    {agent.description}
                  </p>
                  
                  <Button 
                    variant="outline" 
                    className="w-full border-white/20 hover:bg-white/10"
                  >
                    Open Agent
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center mt-20 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: "0.8s" }}>
          Powered by LangChain orchestration, Gemini AI, and modern frameworks
        </div>
      </div>

      {/* Floating Chatbot */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary shadow-2xl flex items-center justify-center hover:scale-110 transition-transform animate-float z-50"
      >
        <MessageSquare className="w-6 h-6 text-white" />
      </button>

      {/* Chat Interface (Mock) */}
      {showChat && (
        <div className="fixed bottom-28 right-8 w-96 h-[500px] glass-card p-6 animate-scale-in z-50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">AI Orchestrator</h3>
            <button onClick={() => setShowChat(false)} className="text-muted-foreground hover:text-foreground">
              ✕
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Chat interface coming soon...
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
