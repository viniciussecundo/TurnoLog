import { useState, useEffect } from 'react';
import { Reserva, ReservaStatus } from '@/types';
import { getReservas, saveReserva, updateReserva, updateReservaStatus, deleteReserva } from '@/lib/store';
import { ReservaCard } from '@/components/ReservaCard';
import { ReservaForm } from '@/components/ReservaForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Wrench, Zap, User } from 'lucide-react';
import { toast } from 'sonner';

// Simple user identification (stored in localStorage)
const USER_KEY = 'manutencao_usuario';

function getOrSetUser(): string {
  let user = localStorage.getItem(USER_KEY);
  if (!user) {
    user = prompt('Informe seu nome para identificação:') || 'Anônimo';
    localStorage.setItem(USER_KEY, user);
  }
  return user;
}

export default function Reservas() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [currentUser, setCurrentUser] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReserva, setEditingReserva] = useState<Reserva | null>(null);

  useEffect(() => {
    setCurrentUser(getOrSetUser());
    loadReservas();
  }, []);

  const loadReservas = () => {
    setReservas(getReservas());
  };

  const handleCreateReserva = (data: Omit<Reserva, 'id' | 'criadoEm'>) => {
    saveReserva(data);
    toast.success('Reserva criada!');
    loadReservas();
  };

  const handleUpdateReserva = (data: Omit<Reserva, 'id' | 'criadoEm'>) => {
    if (editingReserva) {
      updateReserva(editingReserva.id, data);
      toast.success('Reserva atualizada!');
      loadReservas();
      setEditingReserva(null);
    }
  };

  const handleUpdateStatus = (id: string, status: ReservaStatus) => {
    updateReservaStatus(id, status);
    toast.success(`Status atualizado para: ${status}`);
    loadReservas();
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja realmente excluir esta reserva?')) {
      deleteReserva(id);
      toast.success('Reserva excluída');
      loadReservas();
    }
  };

  const handleChangeUser = () => {
    const newUser = prompt('Informe seu nome:', currentUser);
    if (newUser) {
      localStorage.setItem(USER_KEY, newUser);
      setCurrentUser(newUser);
    }
  };

  // Separate by area and sort by status
  const sortByStatus = (items: Reserva[]) => {
    const order: Record<ReservaStatus, number> = { aberta: 0, pega: 1, concluida: 2 };
    return items.sort((a, b) => order[a.status] - order[b.status]);
  };

  const mecanica = sortByStatus(reservas.filter(r => r.area === 'mecanica'));
  const eletrica = sortByStatus(reservas.filter(r => r.area === 'eletrica'));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-card rounded-lg border">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Mural de Reservas</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>Logado como: <strong className="text-foreground">{currentUser}</strong></span>
            <button onClick={handleChangeUser} className="text-primary hover:underline text-xs">
              (alterar)
            </button>
          </div>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Reserva
        </Button>
      </div>

      {/* Mecânica Section */}
      <section className="space-y-4">
        <div className="section-header-mechanical flex items-center gap-2">
          <Wrench className="h-4 w-4" />
          <span>RESERVAS MECÂNICAS</span>
          <span className="ml-auto font-normal text-xs opacity-80">
            {mecanica.filter(r => r.status !== 'concluida').length} ativas
          </span>
        </div>
        
        {mecanica.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-mechanical-light/20 rounded-lg border border-dashed">
            Nenhuma reserva mecânica
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mecanica.map(reserva => (
              <ReservaCard
                key={reserva.id}
                reserva={reserva}
                isOwner={reserva.criadoPor === currentUser}
                onEdit={() => setEditingReserva(reserva)}
                onDelete={handleDelete}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </section>

      {/* Elétrica Section */}
      <section className="space-y-4">
        <div className="section-header-electrical flex items-center gap-2">
          <Zap className="h-4 w-4" />
          <span>RESERVAS ELÉTRICAS</span>
          <span className="ml-auto font-normal text-xs opacity-80">
            {eletrica.filter(r => r.status !== 'concluida').length} ativas
          </span>
        </div>
        
        {eletrica.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-electrical-light/20 rounded-lg border border-dashed">
            Nenhuma reserva elétrica
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {eletrica.map(reserva => (
              <ReservaCard
                key={reserva.id}
                reserva={reserva}
                isOwner={reserva.criadoPor === currentUser}
                onEdit={() => setEditingReserva(reserva)}
                onDelete={handleDelete}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </section>

      {/* Create Form */}
      <ReservaForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreateReserva}
        currentUser={currentUser}
      />

      {/* Edit Form */}
      {editingReserva && (
        <ReservaForm
          open={!!editingReserva}
          onClose={() => setEditingReserva(null)}
          onSubmit={handleUpdateReserva}
          initialData={editingReserva}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
