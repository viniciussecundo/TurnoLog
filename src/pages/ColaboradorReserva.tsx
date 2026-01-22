import { useState } from "react";
import { ReservaForm } from "@/components/ReservaForm";
import { Reserva } from "@/types";
import { saveReserva } from "@/lib/store";
import { CheckCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ColaboradorReserva() {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (data: Omit<Reserva, "id" | "criadoEm" | "status">) => {
    saveReserva({
      ...data,
      status: "aberta",
    });
    setSaved(true);
  };

  const handleNovo = () => {
    setSaved(false);
  };

  if (saved) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </div>
          <h2 className="text-2xl font-bold">Reserva Solicitada!</h2>
          <p className="text-muted-foreground">
            Sua solicitação de reserva foi registrada e será analisada pela
            equipe.
          </p>
          <Button onClick={handleNovo} className="mt-4">
            Fazer Nova Solicitação
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-semibold">Solicitar Reserva</h1>
            <p className="text-xs text-muted-foreground">
              Portal do Colaborador - Manutenção
            </p>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">
        <ReservaForm onSubmit={handleSubmit} isExternal />
      </main>
    </div>
  );
}
