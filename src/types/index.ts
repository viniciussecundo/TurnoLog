// Types for Maintenance Control System

export type Area = "mecanica" | "eletrica";

// Especialidades incluem as áreas principais e subdivisões
export type Especialidade =
  | "mecanica"
  | "eletrica"
  | "vulcanizacao"
  | "automacao";

export type Turno = "A" | "B" | "C" | "D";

// Equipes: mecânica inclui vulcanização, elétrica inclui automação
export type EquipeTipo = "mecanica" | "eletrica";

// Áreas de operação
export type AreaOperacao =
  | "patio_minerio"
  | "patio_carvao"
  | "virador_vagoes"
  | "pier";

// Tipos de Manutenção Corretiva
export type ManutencaoCorretiva = "MV" | "ME" | "MM" | "MA";

// Status de pessoa (colaborador)
export type PessoaStatus = "ativo" | "inativo";

// Pessoa/Colaborador
export interface Pessoa {
  id: string;
  nome: string;
  area: Area;
  status: PessoaStatus;
  criadoEm: string;
}

// Equipe completa (vincula supervisor a colaboradores)
export interface EquipeCompleta {
  id: string;
  nome: string;
  area: Area;
  turno: Turno;
  supervisorId: string; // ID da pessoa que é supervisor
  colaboradoresIds: string[]; // IDs das pessoas (colaboradores)
  criadoEm: string;
}

export interface Supervisor {
  id: string;
  nome: string;
  turno: Turno;
  equipe: EquipeTipo;
  especialidade?: Especialidade; // opcional: vulcanização, automação
  ativo: boolean;
  criadoEm: string;
}

export interface Equipe {
  tipo: EquipeTipo;
  nome: string;
  supervisores: {
    turnoA: Supervisor | null;
    turnoB: Supervisor | null;
    turnoC: Supervisor | null;
    turnoD: Supervisor | null;
  };
}

// Impacto: true = impactou processo (vermelho, pede NOTAS), false = não impactou (normal, pede OM)
export interface Atendimento {
  id: string;
  data: string;
  turno: Turno;
  area: Area; // área da equipe (mecanica/eletrica)
  areaOperacao: AreaOperacao; // área de operação (pátio, pier, etc)
  impacto: boolean; // true = parou processo
  manutencaoCorretiva: ManutencaoCorretiva; // MV, ME, MM, MA
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  total: string;
  notas?: string; // usado quando impacto = true
  om?: string; // usado quando impacto = false
  supervisorId?: string; // ID do supervisor selecionado
  equipeId?: string; // ID da equipe vinculada ao supervisor
  participantes: string[];
  criadoEm: string;
  // Campos legados (mantidos para compatibilidade)
  p?: string;
  mod?: string;
}

export type ReservaStatus = "aberta" | "pega" | "concluida";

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
  areaOperacao: AreaOperacao;
  impacto: boolean;
  manutencaoCorretiva: ManutencaoCorretiva;
  equip: string;
  descricao: string;
  inicio: string;
  fim: string;
  notas?: string;
  om?: string;
  supervisorId?: string;
  equipeId?: string;
  participantes: string[];
}

// Configurações globais do sistema
export interface ConfiguracaoSistema {
  supervisores: {
    turnoA: string;
    turnoB: string;
    turnoC: string;
    turnoD: string;
  };
}
