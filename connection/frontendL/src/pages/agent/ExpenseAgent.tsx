import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, TrendingUp, TrendingDown, IndianRupee, PieChart, Plus, Trash2, RefreshCw, Target, Lightbulb } from "lucide-react";
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const API_BASE = "http://127.0.0.1:8000";

const COLORS = ['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#6366f1', '#14b8a6'];

interface Expense {
  id: number;
  category: string;
  amount: number;
}

interface Message {
  role: string;
  content: string;
}

interface Budget {
  amount: number;
}

const ExpenseAgent = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });
  const [budget, setBudget] = useState<Budget | null>(() => {
    const saved = localStorage.getItem('budget');
    return saved ? JSON.parse(saved) : null;
  });
  const [summary, setSummary] = useState<any>(null);
  const [insights, setInsights] = useState<string>("");
  
  const [newCategory, setNewCategory] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [budgetInput, setBudgetInput] = useState("");
  
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your Expense Analyzer. I can help you track spending, categorize expenses, manage your budget, and provide financial insights. Add some expenses to get started!" }
  ]);
  const [chatInput, setChatInput] = useState("");

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Save budget to localStorage whenever it changes
  useEffect(() => {
    if (budget) {
      localStorage.setItem('budget', JSON.stringify(budget));
    } else {
      localStorage.removeItem('budget');
    }
  }, [budget]);

  // Fetch summary whenever expenses or budget changes
  useEffect(() => {
    fetchSummary();
  }, [expenses, budget]);

  const fetchSummary = async () => {
    try {
      const response = await fetch(`${API_BASE}/expense_summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, budget })
      });
      const data = await response.json();
      if (data.success) {
        setSummary(data);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleAddExpense = async () => {
    if (!newCategory.trim() || !newAmount || parseFloat(newAmount) <= 0) return;

    try {
      const response = await fetch(`${API_BASE}/expense_add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expenses,
          category: newCategory.trim().toUpperCase(),
          amount: parseFloat(newAmount)
        })
      });
      const data = await response.json();
      if (data.success) {
        setExpenses(data.expenses);
        setNewCategory("");
        setNewAmount("");
      }
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleRemoveExpense = async (expenseId: number) => {
    try {
      const response = await fetch(`${API_BASE}/expense_remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, expense_id: expenseId })
      });
      const data = await response.json();
      if (data.success) {
        setExpenses(data.expenses);
      }
    } catch (error) {
      console.error('Error removing expense:', error);
    }
  };

  const handleResetExpenses = async () => {
    if (!confirm('⚠️ Are you sure you want to reset ALL expenses and budget? This action cannot be undone.')) return;
    
    try {
      const response = await fetch(`${API_BASE}/expense_reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (data.success) {
        setExpenses(data.expenses);
        setBudget(null);
        setInsights("");
        localStorage.removeItem('expenses');
        localStorage.removeItem('budget');
      }
    } catch (error) {
      console.error('Error resetting expenses:', error);
    }
  };

  const handleSetBudget = () => {
    if (!budgetInput || parseFloat(budgetInput) <= 0) return;
    setBudget({ amount: parseFloat(budgetInput) });
    setBudgetInput("");
  };

  const handleGetInsights = async () => {
    try {
      const response = await fetch(`${API_BASE}/expense_insights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, budget })
      });
      const data = await response.json();
      if (data.success) {
        setInsights(data.insights);
      }
    } catch (error) {
      console.error('Error getting insights:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const newMessage: Message = { role: "user", content: chatInput };
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setChatInput("");

    try {
      const response = await fetch(`${API_BASE}/expense_chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          expenses,
          budget
        })
      });
      const data = await response.json();
      if (data.success) {
        setMessages([...updatedMessages, { role: "assistant", content: data.message }]);
      }
    } catch (error) {
      console.error('Error in chat:', error);
      setMessages([...updatedMessages, { role: "assistant", content: "Sorry, I'm having trouble connecting. Please try again." }]);
    }
  };

  const chartData = summary?.chart_data?.map((item: any, index: number) => ({
    ...item,
    fill: COLORS[index % COLORS.length]
  })) || [];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10" />
      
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
            <IndianRupee className="w-8 h-8 text-green-500" />
            <h1 className="text-3xl font-bold">Expense Analyzer</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                    <p className="text-2xl font-bold">₹{summary?.total?.toFixed(2) || '0.00'}</p>
                  </div>
                  <IndianRupee className="w-8 h-8 text-green-500" />
                </div>
              </Card>
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Budget</p>
                    <p className="text-2xl font-bold">
                      {budget ? `₹${budget.amount.toFixed(2)}` : 'Not Set'}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-blue-500" />
                </div>
              </Card>
              <Card className="glass-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {summary?.exceeded ? 'Over Budget' : 'Remaining'}
                    </p>
                    <p className={`text-2xl font-bold ${summary?.exceeded ? 'text-red-500' : 'text-green-500'}`}>
                      {summary?.remaining !== null && summary?.remaining !== undefined 
                        ? `₹${Math.abs(summary.remaining).toFixed(2)}` 
                        : '-'}
                    </p>
                  </div>
                  {summary?.exceeded ? (
                    <TrendingDown className="w-8 h-8 text-red-500" />
                  ) : (
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  )}
                </div>
              </Card>
            </div>

            {/* Add Expense */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Add Expense</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Category (e.g., Food, Transport)"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="bg-white/5 border-white/10"
                />
                <Input
                  type="number"
                  placeholder="Amount"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="bg-white/5 border-white/10"
                  step="0.01"
                />
                <Button onClick={handleAddExpense}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
            </Card>

            {/* Set Budget */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Set Budget</h3>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Budget amount"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="bg-white/5 border-white/10"
                  step="0.01"
                />
                <Button onClick={handleSetBudget}>
                  <Target className="w-4 h-4 mr-2" />
                  Set Budget
                </Button>
              </div>
              {budget && (
                <p className="text-sm text-muted-foreground mt-2">
                  Current budget: ₹{budget.amount.toFixed(2)}
                </p>
              )}
            </Card>

            {/* Expense List */}
            <Card className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-4">Expenses</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-white/5">
                {expenses.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No expenses yet. Add one above!</p>
                ) : (
                  expenses.slice().reverse().map((expense, index) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                      <div>
                        <p className="font-medium">{expense.category}</p>
                        <p className="text-sm text-muted-foreground">₹{expense.amount.toFixed(2)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveExpense(expense.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Category Breakdown Chart */}
            {chartData.length > 0 && (
              <Card className="glass-card p-6">
                <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RePieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category} ${percentage}%`}
                      outerRadius={100}
                      dataKey="amount"
                    >
                      {chartData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #ffffff20' }}
                      formatter={(value: number) => `₹${value.toFixed(2)}`}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </Card>
            )}

            {/* AI Insights */}
            <Card className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  AI Insights
                </h3>
                <Button onClick={handleGetInsights} disabled={expenses.length === 0}>
                  Generate Insights
                </Button>
              </div>
              {insights ? (
                <div className="whitespace-pre-line text-sm">{insights}</div>
              ) : (
                <p className="text-muted-foreground">Click "Generate Insights" to get AI-powered financial advice</p>
              )}
            </Card>

            {/* Reset Button at Bottom */}
            <Card className="glass-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-red-500">Danger Zone</h3>
                  <p className="text-sm text-muted-foreground">Reset all expenses and budget data permanently</p>
                </div>
                <Button 
                  variant="destructive" 
                  onClick={handleResetExpenses}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/50"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset All Data
                </Button>
              </div>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-1">
            <Card className="glass-card p-6 h-[800px] flex flex-col">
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
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Ask about expenses..."
                  className="bg-white/5 border-white/10"
                />
                <Button onClick={handleSendMessage} size="icon">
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

export default ExpenseAgent;
