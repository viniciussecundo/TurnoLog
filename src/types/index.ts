// Types for Maintenance Control System

export type Area = 'mecanica' | 'eletrica';

export type Turno = 'A' | 'B' | 'C';

export interface Atendimento {
  id: string;
  data: string;
  turno: Turno;
  area: Area;
  supervisor: string;
  p: string;
  mod: string;
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  total: string;
  om: string;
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
  supervisor: string;
  p: string;
  mod: string;
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  om: string;
  participantes: string[];
}
