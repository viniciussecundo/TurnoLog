import { Atendimento } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Pencil,
  Trash2,
  Clock,
  User,
  AlertTriangle,
  FileText,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AtendimentoCardProps {
  atendimento: Atendimento;
  onEdit: (atendimento: Atendimento) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

// Labels para área de operação
const areaOperacaoLabels: Record<string, string> = {
  patio_minerio: "Pátio de Minério",
  patio_carvao: "Pátio de Carvão",
  virador_vagoes: "Virador de Vagões",
  pier: "Pier",
};

// Labels para manutenção corretiva
const manutencaoCorretivaLabels: Record<string, string> = {
  MV: "MV",
  ME: "ME",
  MM: "MM",
  MA: "MA",
};

export function AtendimentoCard({
  atendimento,
  onEdit,
  onDelete,
  onDuplicate,
}: AtendimentoCardProps) {
  const isMecanica = atendimento.area === "mecanica";
  const hasImpact = atendimento.impacto;

  // Usa o novo campo ou fallback para o antigo
  const manutencao = atendimento.manutencaoCorretiva || atendimento.mod || "";
  const areaOp = atendimento.areaOperacao
    ? areaOperacaoLabels[atendimento.areaOperacao]
    : "";

  return (
    <Card
      className={cn(
        "transition-all hover:shadow-md",
        hasImpact
          ? "card-impact"
          : isMecanica
            ? "card-mechanical"
            : "card-electrical",
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {hasImpact && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-impact text-impact-foreground text-xs font-semibold">
                <AlertTriangle className="h-3 w-3" />
                IMPACTO
              </span>
            )}
            <span className="equipment-tag">{atendimento.equip}</span>
            <span className="chip-default">
              {manutencaoCorretivaLabels[manutencao] || manutencao}
            </span>
            {hasImpact && atendimento.notas ? (
              <span className="inline-flex items-center gap-1 om-tag bg-impact/10 text-impact border border-impact/30">
                <FileText className="h-3 w-3" />
                NOTAS: {atendimento.notas}
              </span>
            ) : (
              atendimento.om && (
                <span className="om-tag">OM: {atendimento.om}</span>
              )
            )}
          </div>
          {areaOp && (
            <span className="inline-flex items-center gap-1 chip-warning text-xs">
              <MapPin className="h-3 w-3" />
              {areaOp}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p
          className={cn(
            "text-sm leading-relaxed",
            hasImpact ? "text-impact font-medium" : "text-foreground",
          )}
        >
          {atendimento.descricao}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="time-badge">{atendimento.inicio}</span>
            <span className="text-muted-foreground">→</span>
            <span className="time-badge">{atendimento.fim || "—"}</span>
          </div>
          {atendimento.total && (
            <span
              className={cn(
                "font-mono",
                hasImpact
                  ? "chip bg-impact/15 text-impact font-semibold"
                  : "chip-success",
              )}
            >
              Total: {atendimento.total}
            </span>
          )}
        </div>

        {atendimento.participantes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
            {atendimento.participantes.map((nome, i) => (
              <span key={i} className="chip-primary">
                {nome}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(atendimento)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-4 w-4 mr-1" />
            Editar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDuplicate(atendimento.id)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Copy className="h-4 w-4 mr-1" />
            Duplicar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(atendimento.id)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Excluir
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
