import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Supervisor, EquipeTipo, Turno } from "@/types";
import { getSupervisores, getEquipeNome } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Users,
  Link2,
  Copy,
  CheckCircle,
  Wrench,
  Zap,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

const turnosConfig: Turno[] = ["A", "B", "C", "D"];
const equipesConfig: {
  value: EquipeTipo;
  label: string;
  icon: typeof Wrench;
  color: string;
}[] = [
  {
    value: "mecanica",
    label: "Mecânica",
    icon: Wrench,
    color: "text-orange-500",
  },
  { value: "eletrica", label: "Elétrica", icon: Zap, color: "text-blue-500" },
];

export default function Configuracoes() {
  const [supervisores, setSupervisores] = useState<Supervisor[]>([]);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    setSupervisores(getSupervisores());
  }, []);

  const getSupervisorAtivo = (
    equipe: EquipeTipo,
    turno: Turno,
  ): Supervisor | undefined => {
    return supervisores.find(
      (s) => s.equipe === equipe && s.turno === turno && s.ativo,
    );
  };

  const copyLink = (path: string, name: string) => {
    const baseUrl = window.location.origin;
    const fullUrl = `${baseUrl}${path}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(path);
    toast.success(`Link "${name}" copiado!`);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const externalLinks = [
    {
      path: "/colaborador/registrar",
      name: "Registrar Atendimento",
      description: "Link para colaboradores registrarem atendimentos",
    },
    {
      path: "/colaborador/reserva",
      name: "Solicitar Reserva",
      description: "Link para colaboradores solicitarem reservas",
    },
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Configurações</h1>
      </div>

      {/* Supervisores por Equipe */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Supervisores por Equipe e Turno
              </CardTitle>
              <CardDescription>
                Visualize os supervisores configurados. Cada equipe deve ter um
                supervisor por turno.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/equipes">
                <ExternalLink className="h-4 w-4 mr-2" />
                Gerenciar Equipes
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {equipesConfig.map((equipe) => {
            const Icon = equipe.icon;

            return (
              <div key={equipe.value} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${equipe.color}`} />
                  <span className="font-medium">{equipe.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {equipe.value === "mecanica"
                      ? "(+ Vulcanização)"
                      : "(+ Automação)"}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {turnosConfig.map((turno) => {
                    const supervisor = getSupervisorAtivo(equipe.value, turno);
                    return (
                      <div
                        key={turno}
                        className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30"
                      >
                        <Badge variant="outline" className="font-mono text-xs">
                          {turno}
                        </Badge>
                        <span
                          className={
                            supervisor
                              ? "text-sm"
                              : "text-sm text-muted-foreground italic"
                          }
                        >
                          {supervisor?.nome || "Não definido"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {supervisores.filter((s) => s.ativo).length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <p>Nenhum supervisor cadastrado ainda.</p>
              <Button asChild variant="link" className="mt-2">
                <Link to="/equipes">Cadastrar supervisores</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Links Externos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Links para Colaboradores
          </CardTitle>
          <CardDescription>
            Compartilhe estes links com a equipe. São páginas simplificadas para
            registro rápido.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {externalLinks.map((link) => (
            <div
              key={link.path}
              className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
            >
              <div>
                <p className="font-medium">{link.name}</p>
                <p className="text-sm text-muted-foreground">
                  {link.description}
                </p>
                <code className="text-xs text-primary mt-1 block">
                  {window.location.origin}
                  {link.path}
                </code>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyLink(link.path, link.name)}
              >
                {copiedLink === link.path ? (
                  <CheckCircle className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
