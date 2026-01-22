import { useState, useEffect } from "react";
import {
  Atendimento,
  AtendimentoFormData,
  Area,
  Turno,
  AreaOperacao,
  ManutencaoCorretiva,
  Pessoa,
  EquipeCompleta,
  Supervisor,
} from "@/types";
import {
  getSupervisores,
  getEquipeBySupervisorId,
  getColaboradoresDaEquipe,
  getPessoasAtivas,
} from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { X, Plus, Save, AlertTriangle, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface AtendimentoFormProps {
  initialData?: Atendimento;
  onSubmit: (data: AtendimentoFormData) => void;
  onCancel?: () => void;
  isEditing?: boolean;
  isExternal?: boolean;
}

const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};

// Configurações de áreas de operação
const areasOperacao: { value: AreaOperacao; label: string }[] = [
  { value: "patio_minerio", label: "PÁTIO DE MINÉRIO" },
  { value: "patio_carvao", label: "PÁTIO DE CARVÃO" },
  { value: "virador_vagoes", label: "VIRADOR DE VAGÕES" },
  { value: "pier", label: "PIER" },
];

// Tipos de manutenção corretiva
const manutencaoCorretivaOptions: {
  value: ManutencaoCorretiva;
  label: string;
}[] = [
  { value: "MV", label: "MV – MANUTENÇÃO VULCANIZAÇÃO" },
  { value: "ME", label: "ME – MANUTENÇÃO ELÉTRICA" },
  { value: "MM", label: "MM – MANUTENÇÃO MECÂNICA" },
  { value: "MA", label: "MA – MANUTENÇÃO AUTOMAÇÃO" },
];

// Equipamentos por área de operação
const equipamentosPorArea: Record<AreaOperacao, string[]> = {
  virador_vagoes: ["VV1", "VV2", "VV3", "ECV"],
  patio_carvao: ["E1", "R1A", "R5"],
  patio_minerio: ["E3", "E4", "R4", "ER2", "ER1A"],
  pier: ["CN1", "DN1", "DN2", "DN4"],
};

// Mapeia manutenção corretiva para área da equipe
const getAreaFromManutencao = (manutencao: ManutencaoCorretiva): Area => {
  switch (manutencao) {
    case "MM":
    case "MV":
      return "mecanica";
    case "ME":
    case "MA":
      return "eletrica";
    default:
      return "mecanica";
  }
};

// Configuração de horários por turno
// Turno A e B: Dia (06:00 às 18:00)
// Turno C e D: Noite (18:00 às 06:00)
const isTurnoDia = (turno: Turno): boolean => {
  return turno === "A" || turno === "B";
};

// Gera opções de horário para select
const gerarHorarios = (isDia: boolean): string[] => {
  const horarios: string[] = [];
  if (isDia) {
    // Turno Dia: 06:00 às 18:00
    for (let h = 6; h <= 18; h++) {
      horarios.push(`${h.toString().padStart(2, "0")}:00`);
      if (h < 18) {
        horarios.push(`${h.toString().padStart(2, "0")}:30`);
      }
    }
  } else {
    // Turno Noite: 18:00 às 06:00 (do dia seguinte)
    for (let h = 18; h <= 23; h++) {
      horarios.push(`${h.toString().padStart(2, "0")}:00`);
      horarios.push(`${h.toString().padStart(2, "0")}:30`);
    }
    for (let h = 0; h <= 6; h++) {
      horarios.push(`${h.toString().padStart(2, "0")}:00`);
      if (h < 6) {
        horarios.push(`${h.toString().padStart(2, "0")}:30`);
      }
    }
  }
  return horarios;
};

export function AtendimentoForm({
  initialData,
  onSubmit,
  onCancel,
  isEditing,
  isExternal,
}: AtendimentoFormProps) {
  const [formData, setFormData] = useState<AtendimentoFormData>({
    data: initialData?.data || getTodayDate(),
    turno: initialData?.turno || "A",
    area: initialData?.area || "mecanica",
    areaOperacao: initialData?.areaOperacao || ("" as AreaOperacao),
    impacto: initialData?.impacto || false,
    manutencaoCorretiva:
      initialData?.manutencaoCorretiva ||
      (initialData?.mod as ManutencaoCorretiva) ||
      "MM",
    equip: initialData?.equip || "",
    descricao: initialData?.descricao || "",
    inicio: initialData?.inicio || "",
    fim: initialData?.fim || "",
    notas: initialData?.notas || "",
    om: initialData?.om || "",
    supervisorId: initialData?.supervisorId || "",
    equipeId: initialData?.equipeId || "",
    participantes: initialData?.participantes || [],
  });

  const [novoParticipante, setNovoParticipante] = useState("");
  const [supervisores, setSupervisores] = useState<Supervisor[]>([]);
  const [equipeAtual, setEquipeAtual] = useState<EquipeCompleta | null>(null);
  const [todasPessoas, setTodasPessoas] = useState<Pessoa[]>([]);

  // Carrega supervisores e pessoas disponíveis
  useEffect(() => {
    // Carrega supervisores ativos do cadastro de supervisores
    const supervisoresAtivos = getSupervisores().filter((s) => s.ativo);
    setSupervisores(supervisoresAtivos);
    setTodasPessoas(getPessoasAtivas());
  }, []);

  // Atualiza área da equipe quando manutenção corretiva muda
  useEffect(() => {
    if (formData.manutencaoCorretiva) {
      const novaArea = getAreaFromManutencao(formData.manutencaoCorretiva);
      if (novaArea !== formData.area) {
        setFormData((prev) => ({ ...prev, area: novaArea }));
      }
    }
  }, [formData.manutencaoCorretiva]);

  // Quando supervisor muda, atualiza equipe e participantes
  useEffect(() => {
    if (formData.supervisorId) {
      const equipe = getEquipeBySupervisorId(formData.supervisorId);
      setEquipeAtual(equipe);

      if (equipe) {
        const colaboradores = getColaboradoresDaEquipe(equipe.id);
        const nomesColaboradores = colaboradores.map((c) => c.nome);

        setFormData((prev) => ({
          ...prev,
          equipeId: equipe.id,
          participantes: nomesColaboradores,
        }));
      }
    } else {
      setEquipeAtual(null);
    }
  }, [formData.supervisorId]);

  const handleChange = (
    field: keyof AtendimentoFormData,
    value: string | boolean,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Quando área de operação muda, limpa o equipamento
  const handleAreaOperacaoChange = (value: AreaOperacao) => {
    setFormData((prev) => ({
      ...prev,
      areaOperacao: value,
      equip: "", // Limpa equipamento ao mudar área
    }));
  };

  const addParticipante = () => {
    if (novoParticipante.trim()) {
      setFormData((prev) => ({
        ...prev,
        participantes: [...prev.participantes, novoParticipante.trim()],
      }));
      setNovoParticipante("");
    }
  };

  const removeParticipante = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      participantes: prev.participantes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  // Obtém lista de equipamentos disponíveis baseado na área selecionada
  const equipamentosDisponiveis = formData.areaOperacao
    ? equipamentosPorArea[formData.areaOperacao]
    : [];

  return (
    <Card
      className={cn(
        "w-full max-w-3xl mx-auto",
        formData.impacto && "border-impact border-2",
      )}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {formData.impacto && (
            <AlertTriangle className="h-5 w-5 text-impact" />
          )}
          {isEditing ? "Editar Atendimento" : "Registrar Novo Atendimento"}
          {isExternal && (
            <span className="text-xs font-normal text-muted-foreground ml-2">
              (Registro Colaborador)
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Impacto Switch */}
          <div
            className={cn(
              "flex items-center justify-between p-4 rounded-lg border-2 transition-colors",
              formData.impacto
                ? "bg-impact-light border-impact"
                : "bg-muted/50 border-transparent",
            )}
          >
            <div className="space-y-0.5">
              <Label
                htmlFor="impacto"
                className={cn(
                  "text-base font-medium",
                  formData.impacto && "text-impact",
                )}
              >
                Impactou o Processo?
              </Label>
              <p className="text-sm text-muted-foreground">
                {formData.impacto
                  ? "Atendimento causou parada ou impacto na produção (requer NOTAS)"
                  : "Atendimento sem impacto no processo (requer OM)"}
              </p>
            </div>
            <Switch
              id="impacto"
              checked={formData.impacto}
              onCheckedChange={(checked) => handleChange("impacto", checked)}
            />
          </div>

          {/* Row 1: Data, Turno */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="data">Data *</Label>
              <Input
                id="data"
                type="date"
                value={formData.data}
                onChange={(e) => handleChange("data", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="turno">Turno *</Label>
              <Select
                value={formData.turno}
                onValueChange={(v) => {
                  handleChange("turno", v as Turno);
                  // Limpa horários ao mudar turno se não forem compatíveis
                  const novoDia = v === "A" || v === "B";
                  const atualDia =
                    formData.turno === "A" || formData.turno === "B";
                  if (novoDia !== atualDia) {
                    handleChange("inicio", "");
                    handleChange("fim", "");
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Turno A (Dia)</SelectItem>
                  <SelectItem value="B">Turno B (Dia)</SelectItem>
                  <SelectItem value="C">Turno C (Noite)</SelectItem>
                  <SelectItem value="D">Turno D (Noite)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: Área de Operação, Manutenção Corretiva */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="areaOperacao">Área *</Label>
              <Select
                value={formData.areaOperacao}
                onValueChange={(v) =>
                  handleAreaOperacaoChange(v as AreaOperacao)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a área" />
                </SelectTrigger>
                <SelectContent>
                  {areasOperacao.map((area) => (
                    <SelectItem key={area.value} value={area.value}>
                      {area.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manutencaoCorretiva">
                Manutenção Corretiva *
              </Label>
              <Select
                value={formData.manutencaoCorretiva}
                onValueChange={(v) =>
                  handleChange("manutencaoCorretiva", v as ManutencaoCorretiva)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {manutencaoCorretivaOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 3: Equipamento, OM ou NOTAS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="equip">Equipamento *</Label>
              <Select
                value={formData.equip}
                onValueChange={(v) => handleChange("equip", v)}
                disabled={!formData.areaOperacao}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      formData.areaOperacao
                        ? "Selecione o equipamento"
                        : "Selecione a área primeiro"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {equipamentosDisponiveis.map((equip) => (
                    <SelectItem key={equip} value={equip}>
                      {equip}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formData.impacto ? (
              <div className="space-y-2">
                <Label htmlFor="notas" className="text-impact font-medium">
                  NOTAS (Obrigatório para impacto) *
                </Label>
                <Input
                  id="notas"
                  value={formData.notas || ""}
                  onChange={(e) => handleChange("notas", e.target.value)}
                  placeholder="Ex: NT-2025-001"
                  className="border-impact focus-visible:ring-impact"
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="om">Ordem de Manutenção (OM) *</Label>
                <Input
                  id="om"
                  value={formData.om || ""}
                  onChange={(e) => handleChange("om", e.target.value)}
                  placeholder="Ex: 40003857002"
                  required
                />
              </div>
            )}
          </div>

          {/* Row 4: Descrição */}
          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição da Atividade *</Label>
            <Textarea
              id="descricao"
              value={formData.descricao}
              onChange={(e) => handleChange("descricao", e.target.value)}
              placeholder="Descreva detalhadamente a atividade realizada..."
              rows={4}
              required
            />
          </div>

          {/* Row 5: Supervisor */}
          <div className="space-y-2">
            <Label htmlFor="supervisor" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Supervisor Responsável
            </Label>
            {supervisores.length === 0 ? (
              <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
                Nenhum supervisor cadastrado. Configure equipes na área de
                Gerenciar Equipes.
              </p>
            ) : (
              <Select
                value={formData.supervisorId || ""}
                onValueChange={(v) => {
                  setFormData((prev) => ({ ...prev, supervisorId: v }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o supervisor" />
                </SelectTrigger>
                <SelectContent>
                  {supervisores.map((sup) => (
                    <SelectItem key={sup.id} value={sup.id}>
                      {sup.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {equipeAtual && (
              <div className="p-3 bg-muted/50 rounded-md mt-2">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-medium">Equipe:</span>
                  <span>{equipeAtual.nome}</span>
                </div>
              </div>
            )}
          </div>

          {/* Row 6: Horários */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inicio">
                Início *
                <span className="text-xs text-muted-foreground ml-1">
                  ({isTurnoDia(formData.turno) ? "06:00-18:00" : "18:00-06:00"})
                </span>
              </Label>
              <Select
                value={formData.inicio}
                onValueChange={(v) => handleChange("inicio", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {gerarHorarios(isTurnoDia(formData.turno)).map((hora) => (
                    <SelectItem key={hora} value={hora}>
                      {hora}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fim">
                Fim
                <span className="text-xs text-muted-foreground ml-1">
                  ({isTurnoDia(formData.turno) ? "06:00-18:00" : "18:00-06:00"})
                </span>
              </Label>
              <Select
                value={formData.fim}
                onValueChange={(v) => handleChange("fim", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {gerarHorarios(isTurnoDia(formData.turno)).map((hora) => (
                    <SelectItem key={hora} value={hora}>
                      {hora}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Total</Label>
              <div className="h-10 px-3 py-2 rounded-md border bg-muted/50 text-sm flex items-center">
                {formData.inicio && formData.fim
                  ? calculateTotal(formData.inicio, formData.fim)
                  : "—"}
              </div>
            </div>
          </div>

          {/* Row 7: Participantes */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Participantes da Atividade
              {equipeAtual && formData.participantes.length > 0 && (
                <span className="text-xs text-muted-foreground font-normal">
                  (preenchido automaticamente pela equipe)
                </span>
              )}
            </Label>
            <div className="flex gap-2">
              <Input
                value={novoParticipante}
                onChange={(e) => setNovoParticipante(e.target.value)}
                placeholder="Adicionar participante manualmente"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addParticipante();
                  }
                }}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={addParticipante}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.participantes.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.participantes.map((nome, i) => (
                  <span
                    key={i}
                    className="chip-primary flex items-center gap-1"
                  >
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
            <Button
              type="submit"
              className={cn(
                "flex-1",
                formData.impacto && "bg-impact hover:bg-impact/90",
              )}
            >
              <Save className="h-4 w-4 mr-2" />
              {isEditing ? "Salvar Alterações" : "Registrar Atendimento"}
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

// Helper function para calcular total
function calculateTotal(inicio: string, fim: string): string {
  if (!inicio || !fim) return "";

  const [hI, mI] = inicio.split(":").map(Number);
  const [hF, mF] = fim.split(":").map(Number);

  let totalMinutes = hF * 60 + mF - (hI * 60 + mI);

  if (totalMinutes < 0) {
    totalMinutes += 24 * 60;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}
