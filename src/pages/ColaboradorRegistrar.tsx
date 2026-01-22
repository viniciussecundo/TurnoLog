import { useState } from "react";
import { AtendimentoForm } from "@/components/AtendimentoForm";
import { AtendimentoFormData } from "@/types";
import { saveAtendimento } from "@/lib/store";
import { CheckCircle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ColaboradorRegistrar() {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (data: AtendimentoFormData) => {
    saveAtendimento(data);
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
          <h2 className="text-2xl font-bold">Atendimento Registrado!</h2>
          <p className="text-muted-foreground">
            Seu atendimento foi salvo com sucesso no sistema.
          </p>
          <Button onClick={handleNovo} className="mt-4">
            Registrar Novo Atendimento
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
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-semibold">Registro de Atendimento</h1>
            <p className="text-xs text-muted-foreground">
              Portal do Colaborador - Manutenção
            </p>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">
        <AtendimentoForm onSubmit={handleSubmit} isExternal />
      </main>
    </div>
  );
}
