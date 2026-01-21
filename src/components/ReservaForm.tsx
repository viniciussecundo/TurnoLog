import { useState } from 'react';
import { Reserva, Area, ReservaStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, MessageSquare } from 'lucide-react';

interface ReservaFormProps {
  open?: boolean;
  onClose?: () => void;
  onSubmit: (data: Omit<Reserva, 'id' | 'criadoEm'>) => void;
  initialData?: Reserva;
  currentUser?: string;
  isExternal?: boolean;
}

export function ReservaForm({ open, onClose, onSubmit, initialData, currentUser, isExternal }: ReservaFormProps) {
  const [formData, setFormData] = useState({
    area: initialData?.area || 'mecanica' as Area,
    titulo: initialData?.titulo || '',
    destinadoPara: initialData?.destinadoPara || '',
    mensagem: initialData?.mensagem || '',
    dataAlvo: initialData?.dataAlvo || '',
    status: initialData?.status || 'aberta' as ReservaStatus,
    criadoPor: initialData?.criadoPor || currentUser || 'Colaborador',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    if (onClose) onClose();
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="area">Área</Label>
          <Select value={formData.area} onValueChange={(v) => handleChange('area', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mecanica">Mecânica</SelectItem>
              <SelectItem value="eletrica">Elétrica</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="dataAlvo">Data/Hora Alvo (opcional)</Label>
          <Input
            id="dataAlvo"
            type="datetime-local"
            value={formData.dataAlvo}
            onChange={(e) => handleChange('dataAlvo', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="titulo">Título</Label>
        <Input
          id="titulo"
          value={formData.titulo}
          onChange={(e) => handleChange('titulo', e.target.value)}
          placeholder="Título da reserva"
          required
        />
      </div>

      {isExternal && (
        <div className="space-y-2">
          <Label htmlFor="criadoPor">Seu Nome</Label>
          <Input
            id="criadoPor"
            value={formData.criadoPor}
            onChange={(e) => handleChange('criadoPor', e.target.value)}
            placeholder="Digite seu nome"
            required
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="destinadoPara">Destinado para</Label>
        <Input
          id="destinadoPara"
          value={formData.destinadoPara}
          onChange={(e) => handleChange('destinadoPara', e.target.value)}
          placeholder="Pessoa ou equipe responsável"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="mensagem">Mensagem</Label>
        <Textarea
          id="mensagem"
          value={formData.mensagem}
          onChange={(e) => handleChange('mensagem', e.target.value)}
          placeholder="Detalhes da reserva..."
          rows={4}
          required
        />
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <Button type="submit" className="flex-1">
          <Save className="h-4 w-4 mr-2" />
          {initialData ? 'Salvar Alterações' : 'Solicitar Reserva'}
        </Button>
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );

  // External mode: render as card
  if (isExternal) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Solicitar Reserva
          </CardTitle>
        </CardHeader>
        <CardContent>
          {formContent}
        </CardContent>
      </Card>
    );
  }

  // Internal mode: render as dialog
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Editar Reserva' : 'Nova Reserva'}
          </DialogTitle>
        </DialogHeader>
        {formContent}
      </DialogContent>
    </Dialog>
  );
}
