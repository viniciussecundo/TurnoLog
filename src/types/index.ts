// Types for Maintenance Control System

export type Area = 'mecanica' | 'eletrica';

export type Turno = 'A' | 'B' | 'C';

// Impacto: true = impactou processo (vermelho, pede NOTAS), false = não impactou (normal, pede OM)
export interface Atendimento {
  id: string;
  data: string;
  turno: Turno;
  area: Area;
  impacto: boolean; // true = parou processo
  p: string;
  mod: string;
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  total: string;
  notas?: string; // usado quando impacto = true
  om?: string; // usado quando impacto = false
  participantes: string[];
  criadoEm: string;
}

export type ReservaStatus = 'aberta' | 'pega' | 'concluida';

export interface Reserva {
  id: string;
  area: Area;
  titulo: string;
  destinadoPara: string;
  mensagem: string;
  dataAlvo?: string;
  status: ReservaStatus;
  criadoPor: string;
  criadoEm: string;
}

export interface AtendimentoFormData {
  data: string;
  turno: Turno;
  area: Area;
  impacto: boolean;
  p: string;
  mod: string;
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  notas?: string;
  om?: string;
  participantes: string[];
}

// Configurações globais do sistema
export interface ConfiguracaoSistema {
  supervisores: {
    turnoA: string;
    turnoB: string;
    turnoC: string;
  };
}
