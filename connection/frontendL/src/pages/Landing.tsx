import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const Landing = () => {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 animate-gradient-shift" style={{ backgroundSize: "200% 200%" }} />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6bS0yOCAwYzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6bTE0IDE0YzAtNC40MTggMy41ODItOCA4LThzOCAzLjU4MiA4IDgtMy41ODIgOC04IDgtOC0zLjU4Mi04LTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
      
      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Navigation */}
        <nav className="flex justify-between items-center mb-20 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold gradient-text">Student Life AI</span>
          </div>
          <Link to="/dashboard">
            <Button className="bg-primary hover:bg-primary/90">
              Get Started
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </nav>

        {/* Hero Section */}
        <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">AI-Powered Student Assistant</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold leading-tight">
            Your AI-Powered <br />
            <span className="gradient-text">Life Assistant</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage finances, food, travel, and coding tasks — all in one intelligent platform
          </p>

          <div className="flex flex-wrap gap-4 justify-center pt-8">
            <Link to="/dashboard">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg px-8 py-6">
                Launch Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-32 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          {[
            { emoji: "💰", title: "Expense Analyzer", desc: "Track and forecast spending" },
            { emoji: "🍳", title: "Recipe Maker", desc: "Smart meal planning" },
            { emoji: "💻", title: "Code Analyzer", desc: "Debug and improve code" },
            { emoji: "🍴✈", title: "Travel Planner", desc: "Plan trips & find spots" }
          ].map((feature, i) => (
            <div key={i} className="glass-card p-6 text-center space-y-3" style={{ animationDelay: `${0.5 + i * 0.1}s` }}>
              <div className="text-5xl mb-4">{feature.emoji}</div>
              <h3 className="text-xl font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Section 
        <div className="glass-card p-12 text-center mt-32 space-y-6 animate-fade-in" style={{ animationDelay: "0.8s" }}>
          <h2 className="text-4xl font-bold gradient-text">Ready to transform your student life?</h2>
          <p className="text-muted-foreground text-lg">Join thousands of students already using AI to level up</p>
          <Link to="/dashboard">
            <Button size="lg" className="bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-lg px-8 py-6">
              Start Free Today
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div> */}
      </div>
    </div>
  );
};

export default Landing;
