import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, Plane, MapPin, UtensilsCrossed, Eye, Loader2 } from "lucide-react";

interface TravelData {
  things_to_see: string[];
  places_to_be: string[];
  food_to_eat: string[];
}

const TravelAgent = () => {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your Travel Planner. Tell me where you want to go, and I'll help plan your trip with recommendations!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [travelData, setTravelData] = useState<TravelData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const popularDestinations = [
    { name: "Jaipur", description: "Pink City of India" },
    { name: "Varanasi", description: "Spiritual Capital" },
    { name: "Goa", description: "Beach Paradise" },
    { name: "Agra", description: "Home of the Taj Mahal" },
    { name: "Kerala", description: "God's Own Country" },
  ];

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = { role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setError(null);
    
    // First check if backend is available
    try {
      const healthCheck = await fetch('http://localhost:8000/health');
      if (!healthCheck.ok) {
        throw new Error('Backend server is not responding');
      }
    } catch (error) {
      console.error('Backend health check failed:', error);
      setError('Cannot connect to backend server. Please make sure it is running at http://localhost:8000');
      setLoading(false);
      return;
    }
    
    try {
      // First, try to extract a city/destination name from the message
      const destination = input.trim();
      const isDestinationQuery = /^[A-Za-z\s,]+$/.test(destination) && 
        !destination.toLowerCase().includes('what') && 
        !destination.toLowerCase().includes('how') &&
        !destination.toLowerCase().includes('why') &&
        !destination.toLowerCase().includes('when');

      if (isDestinationQuery) {
        // Get travel recommendations from Python backend
        const response = await fetch('http://localhost:8000/travel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ destination }),
        });
        
        if (!response.ok) {
          throw new Error('Failed to get travel recommendations');
        }

        const result = await response.json();
        
        if (result.success && result.data) {
          setTravelData(result.data);
          setMessages(prev => [...prev, { 
            role: "assistant", 
            content: `Here are my recommendations for ${destination}! Check out the details!` 
          }]);
          return;
        }
      }

      // If not a destination query or if travel recommendations failed, use chat
      const chatResponse = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      if (!chatResponse.ok) {
        throw new Error('Failed to get chat response');
      }

      const chatResult = await chatResponse.json();
      
      if (chatResult.success) {
        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: chatResult.message
        }]);
      } else {
        throw new Error(chatResult.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(`Connection error: ${errorMessage}. Please check if the backend server is running at http://localhost:8000`);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Sorry, I'm having trouble connecting to the backend service. Please make sure the server is running at http://localhost:8000"
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleDestinationClick = (destination: string) => {
    setInput(destination);
    handleSend();
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link to="/dashboard">
            <Button variant="outline" className="border-border">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Plane className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Travel Planner</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Popular Destinations</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {popularDestinations.map((dest, i) => (
                  <div 
                    key={i} 
                    className="glass-card p-4 hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => handleDestinationClick(dest.name)}
                  >
                    <MapPin className="w-8 h-8 text-primary mb-2" />
                    <h4 className="font-semibold">{dest.name}</h4>
                    <p className="text-sm text-muted-foreground">{dest.description}</p>
                  </div>
                ))}
              </div>
            </Card>

            {error && (
              <Card className="glass-card p-4 border-destructive/50 bg-destructive/10">
                <p className="text-sm text-destructive">{error}</p>
              </Card>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : travelData && (
              <div className="space-y-6 animate-fade-in">
                <Card className="glass-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Eye className="w-6 h-6 text-primary" />
                    <h3 className="text-xl font-semibold">Things to See</h3>
                  </div>
                  <div className="space-y-2">
                    {travelData.things_to_see.map((item, i) => (
                      <div key={i} className="p-3 glass-card hover:bg-muted transition-colors">
                        <p className="text-sm">{item}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="glass-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-6 h-6 text-secondary" />
                    <h3 className="text-xl font-semibold">Places to Be</h3>
                  </div>
                  <div className="space-y-2">
                    {travelData.places_to_be.map((item, i) => (
                      <div key={i} className="p-3 glass-card hover:bg-muted transition-colors">
                        <p className="text-sm">{item}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="glass-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <UtensilsCrossed className="w-6 h-6 text-accent" />
                    <h3 className="text-xl font-semibold">Food to Eat</h3>
                  </div>
                  <div className="space-y-2">
                    {travelData.food_to_eat.map((item, i) => (
                      <div key={i} className="p-3 glass-card hover:bg-muted transition-colors">
                        <p className="text-sm">{item}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="glass-card p-6 h-[600px] flex flex-col">
              <h3 className="text-xl font-semibold mb-4">Chat with AI</h3>
              
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg ${
                      msg.role === "assistant"
                        ? "bg-muted border border-border"
                        : "bg-primary/20 ml-8"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && !loading && handleSend()}
                  placeholder="Enter a destination or ask me anything about travel..."
                  className="bg-muted/50 border-border"
                  disabled={loading}
                />
                <Button onClick={handleSend} size="icon" disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TravelAgent;