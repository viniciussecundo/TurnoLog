import { Link, useLocation } from "react-router-dom";
import {
  ClipboardList,
  LayoutGrid,
  MessageSquare,
  Plus,
  Settings,
  Users,
  UserCircle,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { path: "/registrar", label: "Registrar", icon: Plus },
  { path: "/", label: "Atendimentos", icon: LayoutGrid },
  { path: "/reservas", label: "Reservas", icon: MessageSquare },
  { path: "/pessoas", label: "Colaboradores", icon: UserCircle },
  { path: "/gerenciar-equipes", label: "Equipes", icon: UsersRound },
  { path: "/configuracoes", label: "Config", icon: Settings },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <ClipboardList className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Controle de Manutenção
              </h1>
              <p className="text-xs text-muted-foreground">
                Sistema de Atendimentos e Reservas
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">{children}</main>
    </div>
  );
}
