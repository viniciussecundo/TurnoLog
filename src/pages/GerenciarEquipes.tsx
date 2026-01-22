import { useState, useEffect } from "react";
import { EquipeCompleta, Area, Turno, Pessoa, Supervisor } from "@/types";
import {
  getEquipesCompletas,
  saveEquipeCompleta,
  updateEquipeCompleta,
  deleteEquipeCompleta,
  getPessoasAtivas,
  getPessoaById,
  getAreaNome,
  getTurnoNome,
  getColaboradoresDaEquipe,
  getSupervisores,
  getSupervisorById,
} from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Wrench,
  Zap,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface EquipeFormData {
  nome: string;
  area: Area;
  turno: Turno;
  supervisorId: string;
  colaboradoresIds: string[];
}

const areasConfig = [
  {
    value: "mecanica" as Area,
    label: "Mecânica",
    icon: Wrench,
    color: "bg-orange-500",
  },
  {
    value: "eletrica" as Area,
    label: "Elétrica",
    icon: Zap,
    color: "bg-blue-500",
  },
];

const turnosConfig = [
  { value: "A" as Turno, label: "Turno A (Dia)" },
  { value: "B" as Turno, label: "Turno B (Dia)" },
  { value: "C" as Turno, label: "Turno C (Noite)" },
  { value: "D" as Turno, label: "Turno D (Noite)" },
];

export default function GerenciarEquipes() {
  const [equipes, setEquipes] = useState<EquipeCompleta[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [supervisoresCadastrados, setSupervisoresCadastrados] = useState<
    Supervisor[]
  >([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEquipe, setEditingEquipe] = useState<EquipeCompleta | null>(
    null,
  );
  const [formData, setFormData] = useState<EquipeFormData>({
    nome: "",
    area: "mecanica",
    turno: "A",
    supervisorId: "",
    colaboradoresIds: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  // Recarrega dados quando o diálogo abre
  useEffect(() => {
    if (isDialogOpen) {
      loadData();
    }
  }, [isDialogOpen]);

  const loadData = () => {
    const pessoasCarregadas = getPessoasAtivas();
    const supervisoresCarregados = getSupervisores().filter((s) => s.ativo);
    setEquipes(getEquipesCompletas());
    setPessoas(pessoasCarregadas);
    setSupervisoresCadastrados(supervisoresCarregados);
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      area: "mecanica",
      turno: "A",
      supervisorId: "",
      colaboradoresIds: [],
    });
    setEditingEquipe(null);
  };

  const handleOpenDialog = (equipe?: EquipeCompleta) => {
    if (equipe) {
      setEditingEquipe(equipe);
      setFormData({
        nome: equipe.nome,
        area: equipe.area,
        turno: equipe.turno,
        supervisorId: equipe.supervisorId,
        colaboradoresIds: [...equipe.colaboradoresIds],
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  // Filtra supervisores disponíveis (da mesma área e turno) - usa o modelo Supervisor
  const supervisoresDisponiveis = supervisoresCadastrados.filter(
    (s) => s.equipe === formData.area && s.turno === formData.turno,
  );

  // Filtra pessoas disponíveis como colaboradores (da mesma área)
  const colaboradoresDisponiveis = pessoas.filter(
    (p) => p.area === formData.area,
  );

  const handleAreaChange = (area: Area) => {
    setFormData({
      ...formData,
      area,
      supervisorId: "", // Limpa supervisor ao mudar área
      colaboradoresIds: [], // Limpa colaboradores ao mudar área
    });
  };

  const handleTurnoChange = (turno: Turno) => {
    setFormData({
      ...formData,
      turno,
      supervisorId: "", // Limpa supervisor ao mudar turno
    });
  };

  const handleSupervisorChange = (supervisorId: string) => {
    setFormData({
      ...formData,
      supervisorId,
    });
  };

  const handleToggleColaborador = (pessoaId: string) => {
    setFormData((prev) => {
      const isSelected = prev.colaboradoresIds.includes(pessoaId);
      return {
        ...prev,
        colaboradoresIds: isSelected
          ? prev.colaboradoresIds.filter((id) => id !== pessoaId)
          : [...prev.colaboradoresIds, pessoaId],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome.trim()) {
      toast.error("O nome da equipe é obrigatório");
      return;
    }

    if (!formData.supervisorId) {
      toast.error("Selecione um supervisor para a equipe");
      return;
    }

    // Verificar se já existe equipe com mesmo supervisor
    const equipeExistente = equipes.find(
      (e) =>
        e.supervisorId === formData.supervisorId && e.id !== editingEquipe?.id,
    );

    if (equipeExistente) {
      toast.error("Este supervisor já está vinculado a outra equipe");
      return;
    }

    // Verificar se já existe equipe para mesma área e turno
    const equipeMesmoTurno = equipes.find(
      (e) =>
        e.area === formData.area &&
        e.turno === formData.turno &&
        e.id !== editingEquipe?.id,
    );

    if (equipeMesmoTurno) {
      toast.error(
        `Já existe uma equipe de ${getAreaNome(formData.area)} para o ${getTurnoNome(formData.turno)}`,
      );
      return;
    }

    if (editingEquipe) {
      const updated = updateEquipeCompleta(editingEquipe.id, formData);
      if (updated) {
        toast.success("Equipe atualizada com sucesso!");
        loadData();
        handleCloseDialog();
      } else {
        toast.error("Erro ao atualizar equipe");
      }
    } else {
      saveEquipeCompleta(formData);
      toast.success("Equipe cadastrada com sucesso!");
      loadData();
      handleCloseDialog();
    }
  };

  const handleDelete = (id: string) => {
    const deleted = deleteEquipeCompleta(id);
    if (deleted) {
      toast.success("Equipe removida com sucesso!");
      loadData();
    } else {
      toast.error("Erro ao remover equipe");
    }
  };

  // Agrupa equipes por área
  const equipesPorArea = {
    mecanica: equipes.filter((e) => e.area === "mecanica"),
    eletrica: equipes.filter((e) => e.area === "eletrica"),
  };

  // Verifica quais turnos estão faltando por área
  const turnosFaltando = (area: Area) => {
    const turnosExistentes = equipes
      .filter((e) => e.area === area)
      .map((e) => e.turno);
    return turnosConfig.filter((t) => !turnosExistentes.includes(t.value));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Gerenciar Equipes
          </h1>
          <p className="text-muted-foreground">
            Configure equipes com supervisores e colaboradores por turno
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <UserPlus className="h-4 w-4 mr-2" />
              Nova Equipe
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEquipe ? "Editar Equipe" : "Nova Equipe"}
              </DialogTitle>
              <DialogDescription>
                Configure a equipe selecionando o supervisor e os colaboradores.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nome da Equipe */}
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Equipe *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  placeholder="Ex: Mecânica – Turno A"
                  required
                />
              </div>

              {/* Área e Turno */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="area">Área *</Label>
                  <Select
                    value={formData.area}
                    onValueChange={(v) => handleAreaChange(v as Area)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a área" />
                    </SelectTrigger>
                    <SelectContent>
                      {areasConfig.map((area) => (
                        <SelectItem key={area.value} value={area.value}>
                          <div className="flex items-center gap-2">
                            <area.icon className="h-4 w-4" />
                            {area.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="turno">Turno *</Label>
                  <Select
                    value={formData.turno}
                    onValueChange={(v) => handleTurnoChange(v as Turno)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o turno" />
                    </SelectTrigger>
                    <SelectContent>
                      {turnosConfig.map((turno) => (
                        <SelectItem key={turno.value} value={turno.value}>
                          {turno.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Supervisor */}
              <div className="space-y-2">
                <Label htmlFor="supervisor">Supervisor Responsável *</Label>
                {supervisoresDisponiveis.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
                    Nenhum supervisor de {getAreaNome(formData.area)} cadastrado
                    para o {getTurnoNome(formData.turno)}. Cadastre supervisores
                    primeiro na página de Equipes (antiga).
                  </p>
                ) : (
                  <Select
                    value={formData.supervisorId}
                    onValueChange={handleSupervisorChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {supervisoresDisponiveis.map((supervisor) => (
                        <SelectItem key={supervisor.id} value={supervisor.id}>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            {supervisor.nome}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Colaboradores */}
              <div className="space-y-2">
                <Label>Colaboradores da Equipe</Label>
                <p className="text-xs text-muted-foreground">
                  Selecione os colaboradores que farão parte desta equipe
                  (cadastrados na página de Colaboradores)
                </p>
                {colaboradoresDisponiveis.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
                    Nenhum colaborador de {getAreaNome(formData.area)}{" "}
                    cadastrado. Cadastre colaboradores primeiro na página de
                    Colaboradores.
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto border rounded-md p-2 space-y-1">
                    {colaboradoresDisponiveis.map((pessoa) => (
                      <div
                        key={pessoa.id}
                        className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md"
                      >
                        <Checkbox
                          id={`colaborador-${pessoa.id}`}
                          checked={formData.colaboradoresIds.includes(
                            pessoa.id,
                          )}
                          onCheckedChange={() =>
                            handleToggleColaborador(pessoa.id)
                          }
                        />
                        <label
                          htmlFor={`colaborador-${pessoa.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                        >
                          {pessoa.nome}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
                {formData.colaboradoresIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.colaboradoresIds.map((id) => {
                      const pessoa = pessoas.find((p) => p.id === id);
                      return pessoa ? (
                        <Badge
                          key={id}
                          variant="secondary"
                          className="flex items-center gap-1"
                        >
                          {pessoa.nome}
                          <button
                            type="button"
                            onClick={() => handleToggleColaborador(id)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingEquipe ? "Salvar Alterações" : "Criar Equipe"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Alerta de equipes faltando */}
      {(turnosFaltando("mecanica").length > 0 ||
        turnosFaltando("eletrica").length > 0) && (
        <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-amber-800 dark:text-amber-400">
                  Equipes Pendentes
                </p>
                <p className="text-sm text-amber-700 dark:text-amber-500">
                  {turnosFaltando("mecanica").length > 0 && (
                    <>
                      Mecânica: faltam{" "}
                      {turnosFaltando("mecanica")
                        .map((t) => t.label)
                        .join(", ")}
                      .{" "}
                    </>
                  )}
                  {turnosFaltando("eletrica").length > 0 && (
                    <>
                      Elétrica: faltam{" "}
                      {turnosFaltando("eletrica")
                        .map((t) => t.label)
                        .join(", ")}
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cards por Área */}
      <div className="grid gap-6 md:grid-cols-2">
        {areasConfig.map((areaConfig) => {
          const Icon = areaConfig.icon;
          const equipesArea = equipesPorArea[areaConfig.value];

          return (
            <Card key={areaConfig.value}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${areaConfig.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  Equipes {areaConfig.label}
                </CardTitle>
                <CardDescription>
                  {equipesArea.length} equipe(s) configurada(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {equipesArea.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    Nenhuma equipe de {areaConfig.label.toLowerCase()}{" "}
                    cadastrada.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {equipesArea
                      .sort((a, b) => a.turno.localeCompare(b.turno))
                      .map((equipe) => {
                        const supervisor = getSupervisorById(
                          equipe.supervisorId,
                        );
                        const colaboradores = getColaboradoresDaEquipe(
                          equipe.id,
                        );

                        return (
                          <div
                            key={equipe.id}
                            className="p-4 rounded-lg border bg-muted/30"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-medium">{equipe.nome}</h4>
                                <Badge variant="outline" className="mt-1">
                                  {getTurnoNome(equipe.turno)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleOpenDialog(equipe)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Confirmar exclusão
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza que deseja excluir a equipe
                                        "{equipe.nome}"? Esta ação não pode ser
                                        desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        Cancelar
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDelete(equipe.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Excluir
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>

                            {/* Supervisor */}
                            <div className="mb-2">
                              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                                Supervisor
                              </p>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-primary" />
                                <span className="font-medium">
                                  {supervisor?.nome || "Não definido"}
                                </span>
                              </div>
                            </div>

                            {/* Colaboradores */}
                            <div>
                              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                                Colaboradores ({colaboradores.length})
                              </p>
                              {colaboradores.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {colaboradores.map((colab) => (
                                    <Badge
                                      key={colab.id}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {colab.nome}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground italic">
                                  Nenhum colaborador vinculado
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info sobre comportamento */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Como funciona no Atendimento
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ul className="list-disc list-inside space-y-1">
            <li>
              Ao registrar um atendimento, selecione o supervisor responsável
            </li>
            <li>
              O sistema identificará automaticamente a equipe vinculada ao
              supervisor
            </li>
            <li>
              Os colaboradores da equipe serão preenchidos automaticamente como
              participantes
            </li>
            <li>
              Você pode adicionar ou remover participantes manualmente se
              necessário
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
