import { useState, useEffect } from "react";
import { Supervisor, EquipeTipo, Turno, Especialidade } from "@/types";
import {
  getSupervisores,
  saveSupervisor,
  updateSupervisor,
  deleteSupervisor,
  getEquipeNome,
  getEspecialidadeNome,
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
import { Users, UserPlus, Pencil, Trash2, Wrench, Zap } from "lucide-react";
import { toast } from "sonner";

interface SupervisorFormData {
  nome: string;
  turno: Turno;
  equipe: EquipeTipo;
  especialidade?: Especialidade;
}

const turnosConfig = [
  { value: "A", label: "Turno A (Dia)" },
  { value: "B", label: "Turno B (Dia)" },
  { value: "C", label: "Turno C (Noite)" },
  { value: "D", label: "Turno D (Noite)" },
] as const;

const equipesConfig = [
  {
    value: "mecanica",
    label: "Mecânica",
    icon: Wrench,
    color: "bg-orange-500",
  },
  { value: "eletrica", label: "Elétrica", icon: Zap, color: "bg-blue-500" },
] as const;

const especialidadesConfig: Record<
  EquipeTipo,
  { value: Especialidade; label: string }[]
> = {
  mecanica: [
    { value: "mecanica", label: "Mecânica Geral" },
    { value: "vulcanizacao", label: "Vulcanização" },
  ],
  eletrica: [
    { value: "eletrica", label: "Elétrica Geral" },
    { value: "automacao", label: "Automação" },
  ],
};

export default function Equipes() {
  const [supervisores, setSupervisores] = useState<Supervisor[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupervisor, setEditingSupervisor] = useState<Supervisor | null>(
    null,
  );
  const [formData, setFormData] = useState<SupervisorFormData>({
    nome: "",
    turno: "A",
    equipe: "mecanica",
    especialidade: "mecanica",
  });

  useEffect(() => {
    loadSupervisores();
  }, []);

  const loadSupervisores = () => {
    setSupervisores(getSupervisores());
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      turno: "A",
      equipe: "mecanica",
      especialidade: "mecanica",
    });
    setEditingSupervisor(null);
  };

  const handleOpenDialog = (supervisor?: Supervisor) => {
    if (supervisor) {
      setEditingSupervisor(supervisor);
      setFormData({
        nome: supervisor.nome,
        turno: supervisor.turno,
        equipe: supervisor.equipe,
        especialidade: supervisor.especialidade,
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

  const handleEquipeChange = (equipe: EquipeTipo) => {
    setFormData((prev) => ({
      ...prev,
      equipe,
      especialidade: equipe === "mecanica" ? "mecanica" : "eletrica",
    }));
  };

  const handleSubmit = () => {
    if (!formData.nome.trim()) {
      toast.error("Informe o nome do supervisor");
      return;
    }

    // Verificar se já existe supervisor para esta equipe/turno
    const existente = supervisores.find(
      (s) =>
        s.equipe === formData.equipe &&
        s.turno === formData.turno &&
        s.ativo &&
        s.id !== editingSupervisor?.id,
    );

    if (existente) {
      toast.error(
        `Já existe um supervisor ativo para ${getEquipeNome(formData.equipe)} no Turno ${formData.turno}`,
      );
      return;
    }

    if (editingSupervisor) {
      updateSupervisor(editingSupervisor.id, {
        nome: formData.nome,
        turno: formData.turno,
        equipe: formData.equipe,
        especialidade: formData.especialidade,
      });
      toast.success("Supervisor atualizado com sucesso!");
    } else {
      saveSupervisor({
        nome: formData.nome,
        turno: formData.turno,
        equipe: formData.equipe,
        especialidade: formData.especialidade,
        ativo: true,
      });
      toast.success("Supervisor cadastrado com sucesso!");
    }

    loadSupervisores();
    handleCloseDialog();
  };

  const handleDelete = (id: string) => {
    deleteSupervisor(id);
    toast.success("Supervisor removido com sucesso!");
    loadSupervisores();
  };

  const handleToggleAtivo = (supervisor: Supervisor) => {
    // Se está ativando, verificar se já existe outro ativo
    if (!supervisor.ativo) {
      const existente = supervisores.find(
        (s) =>
          s.equipe === supervisor.equipe &&
          s.turno === supervisor.turno &&
          s.ativo &&
          s.id !== supervisor.id,
      );

      if (existente) {
        toast.error(
          `Já existe um supervisor ativo para ${getEquipeNome(supervisor.equipe)} no Turno ${supervisor.turno}`,
        );
        return;
      }
    }

    updateSupervisor(supervisor.id, { ativo: !supervisor.ativo });
    toast.success(
      supervisor.ativo ? "Supervisor desativado" : "Supervisor ativado",
    );
    loadSupervisores();
  };

  const getSupervisoresByEquipeETurno = (equipe: EquipeTipo, turno: Turno) => {
    return supervisores.filter((s) => s.equipe === equipe && s.turno === turno);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">Equipes e Supervisores</h1>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <UserPlus className="h-4 w-4 mr-2" />
              Novo Supervisor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSupervisor
                  ? "Editar Supervisor"
                  : "Cadastrar Supervisor"}
              </DialogTitle>
              <DialogDescription>
                Cada equipe deve ter um supervisor por turno.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome do Supervisor</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, nome: e.target.value }))
                  }
                  placeholder="Nome completo"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Equipe</Label>
                  <Select
                    value={formData.equipe}
                    onValueChange={(value) =>
                      handleEquipeChange(value as EquipeTipo)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {equipesConfig.map((equipe) => (
                        <SelectItem key={equipe.value} value={equipe.value}>
                          <div className="flex items-center gap-2">
                            <equipe.icon className="h-4 w-4" />
                            {equipe.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Turno</Label>
                  <Select
                    value={formData.turno}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        turno: value as Turno,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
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

              <div className="space-y-2">
                <Label>Especialidade</Label>
                <Select
                  value={formData.especialidade}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      especialidade: value as Especialidade,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {especialidadesConfig[formData.equipe].map((esp) => (
                      <SelectItem key={esp.value} value={esp.value}>
                        {esp.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {formData.equipe === "mecanica"
                    ? "Vulcanização está vinculada à equipe Mecânica"
                    : "Automação está vinculada à equipe Elétrica"}
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleCloseDialog}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit}>
                {editingSupervisor ? "Salvar" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <p className="text-muted-foreground">
        Gerencie os supervisores de cada equipe. Cada turno deve ter um
        supervisor responsável.
      </p>

      {/* Cards por Equipe */}
      <div className="grid gap-6 md:grid-cols-2">
        {equipesConfig.map((equipeConfig) => {
          const Icon = equipeConfig.icon;

          return (
            <Card key={equipeConfig.value}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${equipeConfig.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  Equipe {equipeConfig.label}
                </CardTitle>
                <CardDescription>
                  {equipeConfig.value === "mecanica"
                    ? "Inclui especialidade de Vulcanização"
                    : "Inclui especialidade de Automação"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {turnosConfig.map((turno) => {
                    const supervisoresTurno = getSupervisoresByEquipeETurno(
                      equipeConfig.value as EquipeTipo,
                      turno.value,
                    );
                    const supervisorAtivo = supervisoresTurno.find(
                      (s) => s.ativo,
                    );

                    return (
                      <div
                        key={turno.value}
                        className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="font-mono">
                            {turno.label}
                          </Badge>
                          {supervisorAtivo ? (
                            <div>
                              <p className="font-medium">
                                {supervisorAtivo.nome}
                              </p>
                              {supervisorAtivo.especialidade &&
                                supervisorAtivo.especialidade !==
                                  equipeConfig.value && (
                                  <p className="text-xs text-muted-foreground">
                                    {getEspecialidadeNome(
                                      supervisorAtivo.especialidade,
                                    )}
                                  </p>
                                )}
                            </div>
                          ) : (
                            <p className="text-muted-foreground italic">
                              Sem supervisor definido
                            </p>
                          )}
                        </div>

                        {supervisorAtivo && (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(supervisorAtivo)}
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
                                    Remover Supervisor
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja remover{" "}
                                    {supervisorAtivo.nome}? Esta ação não pode
                                    ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>
                                    Cancelar
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDelete(supervisorAtivo.id)
                                    }
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Remover
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Lista completa de supervisores */}
      {supervisores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Todos os Supervisores</CardTitle>
            <CardDescription>
              Lista completa de supervisores cadastrados no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {supervisores.map((supervisor) => {
                const equipeConfig = equipesConfig.find(
                  (e) => e.value === supervisor.equipe,
                );
                const Icon = equipeConfig?.icon || Users;

                return (
                  <div
                    key={supervisor.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      supervisor.ativo
                        ? "bg-muted/30"
                        : "bg-muted/10 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 ${
                          supervisor.equipe === "mecanica"
                            ? "text-orange-500"
                            : "text-blue-500"
                        }`}
                      />
                      <div>
                        <p className="font-medium">{supervisor.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          {getEquipeNome(supervisor.equipe)} • Turno{" "}
                          {supervisor.turno}
                          {supervisor.especialidade &&
                            supervisor.especialidade !== supervisor.equipe &&
                            ` • ${getEspecialidadeNome(supervisor.especialidade)}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={supervisor.ativo ? "default" : "secondary"}
                      >
                        {supervisor.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleAtivo(supervisor)}
                      >
                        {supervisor.ativo ? "Desativar" : "Ativar"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(supervisor)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
