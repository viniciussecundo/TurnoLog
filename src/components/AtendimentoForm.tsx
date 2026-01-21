import { useState, useEffect } from 'react';
import { Atendimento, AtendimentoFormData, Area, Turno } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Plus, Save } from 'lucide-react';

interface AtendimentoFormProps {
  initialData?: Atendimento;
  onSubmit: (data: AtendimentoFormData) => void;
  onCancel?: () => void;
  isEditing?: boolean;
}

const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

export function AtendimentoForm({ initialData, onSubmit, onCancel, isEditing }: AtendimentoFormProps) {
  const [formData, setFormData] = useState<AtendimentoFormData>({
    data: initialData?.data || getTodayDate(),
    turno: initialData?.turno || 'A',
    area: initialData?.area || 'mecanica',
    supervisor: initialData?.supervisor || '',
    p: initialData?.p || '',
    mod: initialData?.mod || 'MM',
    equip: initialData?.equip || '',
    descricao: initialData?.descricao || '',
    inicio: initialData?.inicio || '',
    fim: initialData?.fim || '',
    om: initialData?.om || '',
    participantes: initialData?.participantes || [],
  });

  const [novoParticipante, setNovoParticipante] = useState('');

  const handleChange = (field: keyof AtendimentoFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addParticipante = () => {
    if (novoParticipante.trim()) {
      setFormData(prev => ({
        ...prev,
        participantes: [...prev.participantes, novoParticipante.trim()],
      }));
      setNovoParticipante('');
    }
  };

  const removeParticipante = (index: number) => {
    setFormData(prev => ({
      ...prev,
      participantes: prev.participantes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditing ? 'Editar Atendimento' : 'Registrar Novo Atendimento'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Data, Turno, Área */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="data">Data</Label>
              <Input
                id="data"
                type="date"
                value={formData.data}
                onChange={(e) => handleChange('data', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="turno">Turno</Label>
              <Select value={formData.turno} onValueChange={(v) => handleChange('turno', v as Turno)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Turno A</SelectItem>
                  <SelectItem value="B">Turno B</SelectItem>
                  <SelectItem value="C">Turno C</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="area">Área</Label>
              <Select value={formData.area} onValueChange={(v) => handleChange('area', v as Area)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mecanica">Mecânica/Vulcanização</SelectItem>
                  <SelectItem value="eletrica">Elétrica/Automação</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: Supervisor, P, MOD */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="supervisor">Supervisor</Label>
              <Input
                id="supervisor"
                value={formData.supervisor}
                onChange={(e) => handleChange('supervisor', e.target.value)}
                placeholder="Nome do supervisor"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p">P</Label>
              <Input
                id="p"
                value={formData.p}
                onChange={(e) => handleChange('p', e.target.value)}
                placeholder="Ex: X"
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mod">MOD</Label>
              <Select value={formData.mod} onValueChange={(v) => handleChange('mod', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MM">MM - Mecânica</SelectItem>
                  <SelectItem value="ME">ME - Elétrica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 3: EQUIP, OM */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="equip">Equipamento</Label>
              <Input
                id="equip"
                value={formData.equip}
                onChange={(e) => handleChange('equip', e.target.value)}
                placeholder="Ex: VV1, TC10, TM112"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="om">Ordem de Manutenção (OM)</Label>
              <Input
                id="om"
                value={formData.om}
                onChange={(e) => handleChange('om', e.target.value)}
                placeholder="Ex: 40003857002"
              />
            </div>
          </div>

          {/* Row 4: Descrição */}
          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição da Atividade</Label>
            <Textarea
              id="descricao"
              value={formData.descricao}
              onChange={(e) => handleChange('descricao', e.target.value)}
              placeholder="Descreva detalhadamente a atividade realizada..."
              rows={4}
              required
            />
          </div>

          {/* Row 5: Horários */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inicio">Início</Label>
              <Input
                id="inicio"
                type="time"
                value={formData.inicio}
                onChange={(e) => handleChange('inicio', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fim">Fim</Label>
              <Input
                id="fim"
                type="time"
                value={formData.fim}
                onChange={(e) => handleChange('fim', e.target.value)}
              />
            </div>
          </div>

          {/* Row 6: Participantes */}
          <div className="space-y-2">
            <Label>Participantes da Atividade</Label>
            <div className="flex gap-2">
              <Input
                value={novoParticipante}
                onChange={(e) => setNovoParticipante(e.target.value)}
                placeholder="Nome do participante"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addParticipante();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addParticipante}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.participantes.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.participantes.map((nome, i) => (
                  <span key={i} className="chip-primary flex items-center gap-1">
                    {nome}
                    <button
                      type="button"
                      onClick={() => removeParticipante(i)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="submit" className="flex-1">
              <Save className="h-4 w-4 mr-2" />
              {isEditing ? 'Salvar Alterações' : 'Registrar Atendimento'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
