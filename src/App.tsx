import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminProvider } from "@/contexts/AdminContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollManager from "@/components/ScrollManager";
import Conocenos from "./pages/Conocenos";
import Vivero from "./pages/Vivero";
import Cafeteria from "./pages/Cafeteria";
import Actividades from "./pages/Actividades";
import Historia from "./pages/Historia";
import Anuncios from "./pages/Anuncios";
import Servicios from "./pages/Servicios";
import Ecobloque from "./pages/Ecobloque";
import Lombricomposta from "./pages/Lombricomposta";
import SalonUsosMultiples from "./pages/SalonUsosMultiples";
import Mantenimiento from "./pages/Mantenimiento";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Must match Vite `base` so routes match on GitHub Pages (project URL path).
const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AdminProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={routerBasename}>
          <ScrollManager />
          <Navbar />
          <Routes>
            <Route path="/" element={<Conocenos />} />
            <Route path="/anuncios" element={<Anuncios />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/servicios/ecobloque" element={<Ecobloque />} />
            <Route path="/servicios/lombricomposta" element={<Lombricomposta />} />
            <Route path="/servicios/salon" element={<SalonUsosMultiples />} />
            <Route path="/vivero" element={<Vivero />} />
            <Route path="/cafeteria" element={<Cafeteria />} />
            <Route path="/actividades" element={<Actividades />} />
            <Route path="/historia" element={<Historia />} />
            <Route path="/mantenimiento" element={<Mantenimiento />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </AdminProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
