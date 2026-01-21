import { useState, useEffect } from 'react';
import { ConfiguracaoSistema } from '@/types';
import { getConfig, saveConfig } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Save, Users, Link2, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Configuracoes() {
  const [config, setConfig] = useState<ConfiguracaoSistema>({
    supervisores: {
      turnoA: '',
      turnoB: '',
      turnoC: '',
    }
  });
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    setConfig(getConfig());
  }, []);

  const handleSave = () => {
    saveConfig(config);
    toast.success('Configurações salvas com sucesso!');
  };

  const handleSupervisorChange = (turno: 'A' | 'B' | 'C', value: string) => {
    setConfig(prev => ({
      ...prev,
      supervisores: {
        ...prev.supervisores,
        [`turno${turno}`]: value,
      }
    }));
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
      path: '/colaborador/registrar',
      name: 'Registrar Atendimento',
      description: 'Link para colaboradores registrarem atendimentos',
    },
    {
      path: '/colaborador/reserva',
      name: 'Solicitar Reserva',
      description: 'Link para colaboradores solicitarem reservas',
    },
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Configurações</h1>
      </div>

      {/* Supervisores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Supervisores por Turno
          </CardTitle>
          <CardDescription>
            Configure os supervisores de cada turno. Essas informações aparecerão automaticamente nos relatórios.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="turnoA">Turno A</Label>
              <Input
                id="turnoA"
                value={config.supervisores.turnoA}
                onChange={(e) => handleSupervisorChange('A', e.target.value)}
                placeholder="Nome do supervisor"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="turnoB">Turno B</Label>
              <Input
                id="turnoB"
                value={config.supervisores.turnoB}
                onChange={(e) => handleSupervisorChange('B', e.target.value)}
                placeholder="Nome do supervisor"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="turnoC">Turno C</Label>
              <Input
                id="turnoC"
                value={config.supervisores.turnoC}
                onChange={(e) => handleSupervisorChange('C', e.target.value)}
                placeholder="Nome do supervisor"
              />
            </div>
          </div>
          <Button onClick={handleSave} className="w-full sm:w-auto">
            <Save className="h-4 w-4 mr-2" />
            Salvar Configurações
          </Button>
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
            Compartilhe estes links com a equipe. São páginas simplificadas para registro rápido.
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
                <p className="text-sm text-muted-foreground">{link.description}</p>
                <code className="text-xs text-primary mt-1 block">
                  {window.location.origin}{link.path}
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
