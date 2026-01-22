import { useState, useEffect } from "react";
import { Atendimento, AtendimentoFormData, Turno } from "@/types";
import {
  getAtendimentos,
  updateAtendimento,
  deleteAtendimento,
  duplicateAtendimento,
  getSupervisorByTurno,
} from "@/lib/store";
import { AtendimentoCard } from "@/components/AtendimentoCard";
import { AtendimentoForm } from "@/components/AtendimentoForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Calendar, Filter, Wrench, Zap } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Atendimentos() {
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [editingAtendimento, setEditingAtendimento] =
    useState<Atendimento | null>(null);
  const [filterDate, setFilterDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [filterTurno, setFilterTurno] = useState<Turno | "todos">("todos");

  const loadAtendimentos = () => {
    setAtendimentos(getAtendimentos());
  };

  useEffect(() => {
    loadAtendimentos();
  }, []);

  const handleEdit = (atendimento: Atendimento) => {
    setEditingAtendimento(atendimento);
  };

  const handleUpdate = (data: AtendimentoFormData) => {
    if (editingAtendimento) {
      updateAtendimento(editingAtendimento.id, data);
      toast.success("Atendimento atualizado!");
      loadAtendimentos();
      setEditingAtendimento(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Deseja realmente excluir este atendimento?")) {
      deleteAtendimento(id);
      toast.success("Atendimento excluído");
      loadAtendimentos();
    }
  };

  const handleDuplicate = (id: string) => {
    duplicateAtendimento(id);
    toast.success("Atendimento duplicado!");
    loadAtendimentos();
  };

  // Filter atendimentos
  const filtered = atendimentos.filter((a) => {
    const matchDate = a.data === filterDate;
    const matchTurno = filterTurno === "todos" || a.turno === filterTurno;
    return matchDate && matchTurno;
  });

  // Separate by area
  const mecanica = filtered.filter((a) => a.area === "mecanica");
  const eletrica = filtered.filter((a) => a.area === "eletrica");

  // Get supervisor for current turno from config
  const getSupervisor = (turno: Turno | "todos") => {
    if (turno === "todos") return "Vários";
    return getSupervisorByTurno(turno);
  };

  const displayDate = format(new Date(filterDate + "T12:00:00"), "dd/MM/yyyy", {
    locale: ptBR,
  });
  const displayTurno = filterTurno === "todos" ? "TODOS" : filterTurno;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4 p-4 bg-card rounded-lg border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filtros:</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-40"
          />
        </div>
        <div className="w-36">
          <Select
            value={filterTurno}
            onValueChange={(v) => setFilterTurno(v as Turno | "todos")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Turno" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os turnos</SelectItem>
              <SelectItem value="A">Turno A (Dia)</SelectItem>
              <SelectItem value="B">Turno B (Dia)</SelectItem>
              <SelectItem value="C">Turno C (Noite)</SelectItem>
              <SelectItem value="D">Turno D (Noite)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mecânica Section */}
      <section className="space-y-4">
        <div className="section-header-mechanical flex items-center gap-2">
          <Wrench className="h-4 w-4" />
          <span>ATENDIMENTO TURNO {displayTurno} – MECÂNICA/VULCANIZAÇÃO</span>
          <span className="ml-auto font-normal text-xs opacity-80">
            {displayDate} | Supervisor: {getSupervisor(filterTurno)}
          </span>
        </div>

        {mecanica.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-mechanical-light/20 rounded-lg border border-dashed">
            Nenhum atendimento de Mecânica para esta data/turno
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {mecanica.map((atendimento) => (
              <AtendimentoCard
                key={atendimento.id}
                atendimento={atendimento}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
            ))}
          </div>
        )}
      </section>

      {/* Elétrica Section */}
      <section className="space-y-4">
        <div className="section-header-electrical flex items-center gap-2">
          <Zap className="h-4 w-4" />
          <span>ATENDIMENTO TURNO {displayTurno} – ELÉTRICA/AUTOMAÇÃO</span>
          <span className="ml-auto font-normal text-xs opacity-80">
            {displayDate} | Supervisor: {getSupervisor(filterTurno)}
          </span>
        </div>

        {eletrica.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-electrical-light/20 rounded-lg border border-dashed">
            Nenhum atendimento de Elétrica para esta data/turno
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {eletrica.map((atendimento) => (
              <AtendimentoCard
                key={atendimento.id}
                atendimento={atendimento}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
            ))}
          </div>
        )}
      </section>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingAtendimento}
        onOpenChange={() => setEditingAtendimento(null)}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {editingAtendimento && (
            <AtendimentoForm
              initialData={editingAtendimento}
              onSubmit={handleUpdate}
              onCancel={() => setEditingAtendimento(null)}
              isEditing
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
