import { Reserva, ReservaStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Calendar, User, CheckCircle, HandMetal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ReservaCardProps {
  reserva: Reserva;
  isOwner: boolean;
  onEdit?: (reserva: Reserva) => void;
  onDelete?: (id: string) => void;
  onUpdateStatus: (id: string, status: ReservaStatus) => void;
}

const statusConfig: Record<ReservaStatus, { label: string; variant: 'default' | 'secondary' | 'success'; icon: React.ReactNode }> = {
  aberta: { label: 'Aberta', variant: 'default', icon: null },
  pega: { label: 'Pega', variant: 'secondary', icon: <HandMetal className="h-3 w-3" /> },
  concluida: { label: 'Concluída', variant: 'success', icon: <CheckCircle className="h-3 w-3" /> },
};

export function ReservaCard({ reserva, isOwner, onEdit, onDelete, onUpdateStatus }: ReservaCardProps) {
  const isMecanica = reserva.area === 'mecanica';
  const status = statusConfig[reserva.status];

  return (
    <Card className={cn(
      'transition-all hover:shadow-md',
      isMecanica ? 'card-mechanical' : 'card-electrical',
      reserva.status === 'concluida' && 'opacity-60'
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-semibold">{reserva.titulo}</CardTitle>
          <Badge 
            variant={status.variant as any}
            className={cn(
              'flex items-center gap-1',
              reserva.status === 'concluida' && 'bg-success text-success-foreground'
            )}
          >
            {status.icon}
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-3.5 w-3.5" />
          <span>Destinado para: <strong className="text-foreground">{reserva.destinadoPara}</strong></span>
        </div>

        <p className="text-sm leading-relaxed">{reserva.mensagem}</p>

        {reserva.dataAlvo && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {format(new Date(reserva.dataAlvo), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
          {reserva.status === 'aberta' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onUpdateStatus(reserva.id, 'pega')}
            >
              <HandMetal className="h-4 w-4 mr-1" />
              Pegar
            </Button>
          )}
          
          {reserva.status === 'pega' && (
            <Button
              variant="default"
              size="sm"
              onClick={() => onUpdateStatus(reserva.id, 'concluida')}
              className="bg-success hover:bg-success/90"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Concluir
            </Button>
          )}

          {isOwner && (
            <>
              {onEdit && reserva.status !== 'concluida' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(reserva)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  Editar
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(reserva.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Excluir
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
