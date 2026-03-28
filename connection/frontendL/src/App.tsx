import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import ExpenseAgent from "./pages/agent/ExpenseAgent";
import RecipeAgent from "./pages/agent/RecipeAgent";
import CodeAgent from "./pages/agent/CodeAgent";
import TravelAgent from "./pages/agent/TravelAgent";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/agent/expense" element={<ExpenseAgent />} />
          <Route path="/agent/recipe" element={<RecipeAgent />} />
          <Route path="/agent/code" element={<CodeAgent />} />
          <Route path="/agent/travel" element={<TravelAgent />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
