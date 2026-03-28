import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Code, Bug, Lightbulb } from "lucide-react";

const CodeAgent = () => {

  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your Code Analyzer. Paste your code and I'll help detect bugs, explain concepts, or suggest improvements!" }
  ]);
  const [input, setInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [analysis, setAnalysis] = useState<{ bugs?: string[]; Suggestion?: string[]; Explanation?: string[] } | null>(null);


  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    // If there is analysis context, send it along with the chat message
    try {
      const chatPayload = {
        messages: [...messages, userMsg],
        context: analysis ? JSON.stringify(analysis) : ""
      };
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatPayload)
      });
      const result = await response.json();
      if (result.success && result.message) {
        setMessages(prev => [...prev, { role: "assistant", content: result.message }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: `Error: ${result.error || 'Chat failed.'}` }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: `Error connecting to backend: ${err}` }]);
    }
  };

  const handleAnalyzeCode = async () => {
    if (!codeInput.trim()) return;
    setMessages(prev => [...prev, { role: "user", content: `Code submitted:\n${codeInput}` }]);
    setMessages(prev => [...prev, { role: "assistant", content: "Analyzing your code..." }]);
    setAnalysis(null);
    try {
      const response = await fetch('http://localhost:8000/analyze_code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput })
      });
      const result = await response.json();
      if (result.success && result.analysis) {
        setAnalysis(result.analysis);
        setMessages(prev => [...prev, { role: "assistant", content: "Code analysis complete! See results below." }]);
      } else {
        setAnalysis(null);
        setMessages(prev => [...prev, { role: "assistant", content: `Error: ${result.error || 'Analysis failed.'}` }]);
      }
    } catch (err) {
      setAnalysis(null);
      setMessages(prev => [...prev, { role: "assistant", content: `Error connecting to backend: ${err}` }]);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10" />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link to="/dashboard">
            <Button variant="outline" className="border-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Code className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold">Code Analyzer</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Paste Your Code</h3>
              <Textarea
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="// Paste your code here..."
                className="bg-white/5 border-white/10 font-mono min-h-[400px]"
              />
              <Button className="mt-4 w-full bg-primary hover:bg-primary/90" onClick={handleAnalyzeCode}>
                Analyze Code
              </Button>
            </Card>

            <div className="grid md:grid-cols-3 gap-4">
              <Card className="glass-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bug className="w-6 h-6 text-red-500" />
                  <h4 className="font-semibold">Bug Detection</h4>
                </div>
                {analysis?.bugs && analysis.bugs.length ? (
                  <ul className="list-disc ml-4 text-sm">
                    {analysis.bugs.map((bug, i) => (
                      <li key={i}>{bug}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No bugs detected or not analyzed yet.</p>
                )}
              </Card>
              <Card className="glass-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-6 h-6 text-yellow-500" />
                  <h4 className="font-semibold">Suggestions</h4>
                </div>
                {analysis?.Suggestion && analysis.Suggestion.length ? (
                  <ul className="list-disc ml-4 text-sm">
                    {analysis.Suggestion.map((sugg, i) => (
                      <li key={i}>{sugg}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No suggestions or not analyzed yet.</p>
                )}
              </Card>
              <Card className="glass-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Code className="w-6 h-6 text-blue-500" />
                  <h4 className="font-semibold">Explanations</h4>
                </div>
                {analysis?.Explanation && analysis.Explanation.length ? (
                  <ul className="list-disc ml-4 text-sm">
                    {analysis.Explanation.map((exp, i) => (
                      <li key={i}>{exp}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No explanations or not analyzed yet.</p>
                )}
              </Card>
            </div>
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
                        ? "bg-white/5 border border-white/10"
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
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask about your code analysis..."
                  className="bg-white/5 border-white/10"
                />
                <Button onClick={handleSend} size="icon">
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

export default CodeAgent;
