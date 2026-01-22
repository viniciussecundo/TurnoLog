import { useState, useEffect } from "react";
import { Pessoa, Area, PessoaStatus } from "@/types";
import {
  getPessoas,
  savePessoa,
  updatePessoa,
  deletePessoa,
  getAreaNome,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  UserPlus,
  Pencil,
  Trash2,
  Wrench,
  Zap,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";

interface PessoaFormData {
  nome: string;
  area: Area;
  status: PessoaStatus;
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

const statusConfig = [
  { value: "ativo" as PessoaStatus, label: "Ativo", color: "bg-green-500" },
  { value: "inativo" as PessoaStatus, label: "Inativo", color: "bg-gray-500" },
];

export default function Pessoas() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPessoa, setEditingPessoa] = useState<Pessoa | null>(null);
  const [formData, setFormData] = useState<PessoaFormData>({
    nome: "",
    area: "mecanica",
    status: "ativo",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterArea, setFilterArea] = useState<Area | "todas">("todas");
  const [filterStatus, setFilterStatus] = useState<PessoaStatus | "todos">(
    "todos",
  );

  useEffect(() => {
    loadPessoas();
  }, []);

  const loadPessoas = () => {
    setPessoas(getPessoas());
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      area: "mecanica",
      status: "ativo",
    });
    setEditingPessoa(null);
  };

  const handleOpenDialog = (pessoa?: Pessoa) => {
    if (pessoa) {
      setEditingPessoa(pessoa);
      setFormData({
        nome: pessoa.nome,
        area: pessoa.area,
        status: pessoa.status,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome.trim()) {
      toast.error("O nome é obrigatório");
      return;
    }

    if (editingPessoa) {
      const updated = updatePessoa(editingPessoa.id, formData);
      if (updated) {
        toast.success("Colaborador atualizado com sucesso!");
        loadPessoas();
        handleCloseDialog();
      } else {
        toast.error("Erro ao atualizar colaborador");
      }
    } else {
      savePessoa(formData);
      toast.success("Colaborador cadastrado com sucesso!");
      loadPessoas();
      handleCloseDialog();
    }
  };

  const handleDelete = (id: string) => {
    const deleted = deletePessoa(id);
    if (deleted) {
      toast.success("Colaborador removido com sucesso!");
      loadPessoas();
    } else {
      toast.error("Erro ao remover colaborador");
    }
  };

  const handleToggleStatus = (pessoa: Pessoa) => {
    const newStatus: PessoaStatus =
      pessoa.status === "ativo" ? "inativo" : "ativo";
    const updated = updatePessoa(pessoa.id, { status: newStatus });
    if (updated) {
      toast.success(
        `Colaborador ${newStatus === "ativo" ? "ativado" : "desativado"} com sucesso!`,
      );
      loadPessoas();
    }
  };

  // Filtrar pessoas
  const filteredPessoas = pessoas.filter((pessoa) => {
    const matchesSearch = pessoa.nome
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesArea = filterArea === "todas" || pessoa.area === filterArea;
    const matchesStatus =
      filterStatus === "todos" || pessoa.status === filterStatus;
    return matchesSearch && matchesArea && matchesStatus;
  });

  // Estatísticas
  const totalPessoas = pessoas.length;
  const pessoasAtivas = pessoas.filter((p) => p.status === "ativo").length;
  const pessoasMecanica = pessoas.filter((p) => p.area === "mecanica").length;
  const pessoasEletrica = pessoas.filter((p) => p.area === "eletrica").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Colaboradores</h1>
          <p className="text-muted-foreground">
            Cadastre e gerencie os colaboradores da manutenção
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <UserPlus className="h-4 w-4 mr-2" />
              Novo Colaborador
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPessoa ? "Editar Colaborador" : "Novo Colaborador"}
              </DialogTitle>
              <DialogDescription>
                {editingPessoa
                  ? "Altere os dados do colaborador."
                  : "Preencha os dados para cadastrar um novo colaborador."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  placeholder="Nome do colaborador"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Área Principal *</Label>
                <Select
                  value={formData.area}
                  onValueChange={(v) =>
                    setFormData({ ...formData, area: v as Area })
                  }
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
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) =>
                    setFormData({ ...formData, status: v as PessoaStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusConfig.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  {editingPessoa ? "Salvar Alterações" : "Cadastrar"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <p className="text-2xl font-bold">{totalPessoas}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-sm text-muted-foreground">Ativos</span>
            </div>
            <p className="text-2xl font-bold">{pessoasAtivas}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-orange-500" />
              <span className="text-sm text-muted-foreground">Mecânica</span>
            </div>
            <p className="text-2xl font-bold">{pessoasMecanica}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">Elétrica</span>
            </div>
            <p className="text-2xl font-bold">{pessoasEletrica}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={filterArea}
              onValueChange={(v) => setFilterArea(v as Area | "todas")}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filtrar por área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as áreas</SelectItem>
                {areasConfig.map((area) => (
                  <SelectItem key={area.value} value={area.value}>
                    {area.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filterStatus}
              onValueChange={(v) =>
                setFilterStatus(v as PessoaStatus | "todos")
              }
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                {statusConfig.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Pessoas */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Colaboradores</CardTitle>
          <CardDescription>
            {filteredPessoas.length} colaborador(es) encontrado(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPessoas.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPessoas.map((pessoa) => {
                  const areaConfig = areasConfig.find(
                    (a) => a.value === pessoa.area,
                  );
                  const AreaIcon = areaConfig?.icon || Wrench;

                  return (
                    <TableRow key={pessoa.id}>
                      <TableCell className="font-medium">
                        {pessoa.nome}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`${areaConfig?.color} text-white`}
                        >
                          <AreaIcon className="h-3 w-3 mr-1" />
                          {getAreaNome(pessoa.area)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            pessoa.status === "ativo" ? "default" : "secondary"
                          }
                          className={
                            pessoa.status === "ativo"
                              ? "bg-green-500 hover:bg-green-600"
                              : "bg-gray-400"
                          }
                        >
                          {pessoa.status === "ativo" ? "Ativo" : "Inativo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleStatus(pessoa)}
                          >
                            {pessoa.status === "ativo" ? "Desativar" : "Ativar"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(pessoa)}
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
                                  Tem certeza que deseja excluir o colaborador "
                                  {pessoa.nome}"? Esta ação não pode ser
                                  desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(pessoa.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum colaborador encontrado</p>
              <p className="text-sm">
                {pessoas.length === 0
                  ? "Clique em 'Novo Colaborador' para começar"
                  : "Tente ajustar os filtros de busca"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
