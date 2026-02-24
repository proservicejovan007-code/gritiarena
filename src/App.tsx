import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import Predictions from "./pages/Predictions";
import History from "./pages/History";
import FighterProfiles from "./pages/FighterProfiles";
<<<<<<< HEAD
import FighterProfilePage from "./pages/FighterProfilePage";
=======
>>>>>>> 834ec9abf9032fee93aa4ae1bd7b454221a194c6
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Predictions />} />
            <Route path="/history" element={<History />} />
            <Route path="/fighters" element={<FighterProfiles />} />
<<<<<<< HEAD
            <Route path="/fighters/:id" element={<FighterProfilePage />} />
=======
>>>>>>> 834ec9abf9032fee93aa4ae1bd7b454221a194c6
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
