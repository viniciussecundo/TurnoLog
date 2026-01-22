import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import Index from "./pages/Index";
import RegistrarAtendimento from "./pages/RegistrarAtendimento";
import Reservas from "./pages/Reservas";
import Configuracoes from "./pages/Configuracoes";
import Equipes from "./pages/Equipes";
import Pessoas from "./pages/Pessoas";
import GerenciarEquipes from "./pages/GerenciarEquipes";
import ColaboradorRegistrar from "./pages/ColaboradorRegistrar";
import ColaboradorReserva from "./pages/ColaboradorReserva";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Páginas externas para colaboradores (sem Layout) */}
          <Route
            path="/colaborador/registrar"
            element={<ColaboradorRegistrar />}
          />
          <Route path="/colaborador/reserva" element={<ColaboradorReserva />} />

          {/* Páginas internas com Layout */}
          <Route
            path="/"
            element={
              <Layout>
                <Index />
              </Layout>
            }
          />
          <Route
            path="/registrar"
            element={
              <Layout>
                <RegistrarAtendimento />
              </Layout>
            }
          />
          <Route
            path="/reservas"
            element={
              <Layout>
                <Reservas />
              </Layout>
            }
          />
          <Route
            path="/pessoas"
            element={
              <Layout>
                <Pessoas />
              </Layout>
            }
          />
          <Route
            path="/gerenciar-equipes"
            element={
              <Layout>
                <GerenciarEquipes />
              </Layout>
            }
          />
          <Route
            path="/equipes"
            element={
              <Layout>
                <Equipes />
              </Layout>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <Layout>
                <Configuracoes />
              </Layout>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
