import { useState } from 'react';
import { AtendimentoForm } from '@/components/AtendimentoForm';
import { AtendimentoFormData } from '@/types';
import { saveAtendimento } from '@/lib/store';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RegistrarAtendimento() {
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
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </div>
          <h2 className="text-2xl font-bold">Atendimento Registrado!</h2>
          <p className="text-muted-foreground">
            O atendimento foi salvo com sucesso no sistema.
          </p>
          <Button onClick={handleNovo} className="mt-4">
            Registrar Novo Atendimento
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <AtendimentoForm onSubmit={handleSubmit} />
    </div>
  );
}
