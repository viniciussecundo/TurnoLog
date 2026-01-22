// Simple in-memory store with localStorage persistence
import {
  Atendimento,
  Reserva,
  AtendimentoFormData,
  ReservaStatus,
  ConfiguracaoSistema,
  Supervisor,
  EquipeTipo,
  Turno,
  Pessoa,
  PessoaStatus,
  Area,
  EquipeCompleta,
} from "@/types";

const ATENDIMENTOS_KEY = "manutencao_atendimentos";
const RESERVAS_KEY = "manutencao_reservas";
const CONFIG_KEY = "manutencao_config";
const SUPERVISORES_KEY = "manutencao_supervisores";
const PESSOAS_KEY = "manutencao_pessoas";
const EQUIPES_COMPLETAS_KEY = "manutencao_equipes_completas";

// Helpers
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function calculateTotal(inicio: string, fim: string): string {
  if (!inicio || !fim) return "";

  const [hI, mI] = inicio.split(":").map(Number);
  const [hF, mF] = fim.split(":").map(Number);

  let totalMinutes = hF * 60 + mF - (hI * 60 + mI);

  if (totalMinutes < 0) {
    totalMinutes += 24 * 60; // Handle overnight
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

// Configurações
export function getConfig(): ConfiguracaoSistema {
  const stored = localStorage.getItem(CONFIG_KEY);
  return stored
    ? JSON.parse(stored)
    : {
        supervisores: {
          turnoA: "",
          turnoB: "",
          turnoC: "",
          turnoD: "",
        },
      };
}

export function saveConfig(config: ConfiguracaoSistema): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function getSupervisorByTurno(turno: "A" | "B" | "C" | "D"): string {
  const config = getConfig();
  return config.supervisores[`turno${turno}`] || "N/A";
}

// Atendimentos
export function getAtendimentos(): Atendimento[] {
  const stored = localStorage.getItem(ATENDIMENTOS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveAtendimento(data: AtendimentoFormData): Atendimento {
  const atendimentos = getAtendimentos();

  const newAtendimento: Atendimento = {
    ...data,
    id: generateId(),
    total: calculateTotal(data.inicio, data.fim),
    criadoEm: new Date().toISOString(),
  };

  atendimentos.push(newAtendimento);
  localStorage.setItem(ATENDIMENTOS_KEY, JSON.stringify(atendimentos));

  return newAtendimento;
}

export function updateAtendimento(
  id: string,
  data: AtendimentoFormData,
): Atendimento | null {
  const atendimentos = getAtendimentos();
  const index = atendimentos.findIndex((a) => a.id === id);

  if (index === -1) return null;

  const updated: Atendimento = {
    ...atendimentos[index],
    ...data,
    total: calculateTotal(data.inicio, data.fim),
  };

  atendimentos[index] = updated;
  localStorage.setItem(ATENDIMENTOS_KEY, JSON.stringify(atendimentos));

  return updated;
}

export function deleteAtendimento(id: string): boolean {
  const atendimentos = getAtendimentos();
  const filtered = atendimentos.filter((a) => a.id !== id);

  if (filtered.length === atendimentos.length) return false;

  localStorage.setItem(ATENDIMENTOS_KEY, JSON.stringify(filtered));
  return true;
}

export function duplicateAtendimento(id: string): Atendimento | null {
  const atendimentos = getAtendimentos();
  const original = atendimentos.find((a) => a.id === id);

  if (!original) return null;

  const duplicate: Atendimento = {
    ...original,
    id: generateId(),
    criadoEm: new Date().toISOString(),
  };

  atendimentos.push(duplicate);
  localStorage.setItem(ATENDIMENTOS_KEY, JSON.stringify(atendimentos));

  return duplicate;
}

// Reservas
export function getReservas(): Reserva[] {
  const stored = localStorage.getItem(RESERVAS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveReserva(data: Omit<Reserva, "id" | "criadoEm">): Reserva {
  const reservas = getReservas();

  const newReserva: Reserva = {
    ...data,
    id: generateId(),
    criadoEm: new Date().toISOString(),
  };

  reservas.push(newReserva);
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(reservas));

  return newReserva;
}

export function updateReservaStatus(
  id: string,
  status: ReservaStatus,
): Reserva | null {
  const reservas = getReservas();
  const index = reservas.findIndex((r) => r.id === id);

  if (index === -1) return null;

  reservas[index].status = status;
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(reservas));

  return reservas[index];
}

export function updateReserva(
  id: string,
  data: Partial<Reserva>,
): Reserva | null {
  const reservas = getReservas();
  const index = reservas.findIndex((r) => r.id === id);

  if (index === -1) return null;

  reservas[index] = { ...reservas[index], ...data };
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(reservas));

  return reservas[index];
}

export function deleteReserva(id: string): boolean {
  const reservas = getReservas();
  const filtered = reservas.filter((r) => r.id !== id);

  if (filtered.length === reservas.length) return false;

  localStorage.setItem(RESERVAS_KEY, JSON.stringify(filtered));
  return true;
}

// Supervisores e Equipes
export function getSupervisores(): Supervisor[] {
  const stored = localStorage.getItem(SUPERVISORES_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveSupervisor(
  data: Omit<Supervisor, "id" | "criadoEm">,
): Supervisor {
  const supervisores = getSupervisores();

  const newSupervisor: Supervisor = {
    ...data,
    id: generateId(),
    criadoEm: new Date().toISOString(),
  };

  supervisores.push(newSupervisor);
  localStorage.setItem(SUPERVISORES_KEY, JSON.stringify(supervisores));

  return newSupervisor;
}

export function updateSupervisor(
  id: string,
  data: Partial<Supervisor>,
): Supervisor | null {
  const supervisores = getSupervisores();
  const index = supervisores.findIndex((s) => s.id === id);

  if (index === -1) return null;

  supervisores[index] = { ...supervisores[index], ...data };
  localStorage.setItem(SUPERVISORES_KEY, JSON.stringify(supervisores));

  return supervisores[index];
}

export function deleteSupervisor(id: string): boolean {
  const supervisores = getSupervisores();
  const filtered = supervisores.filter((s) => s.id !== id);

  if (filtered.length === supervisores.length) return false;

  localStorage.setItem(SUPERVISORES_KEY, JSON.stringify(filtered));
  return true;
}

export function getSupervisorById(id: string): Supervisor | null {
  const supervisores = getSupervisores();
  return supervisores.find((s) => s.id === id) || null;
}

export function getSupervisoresByEquipe(equipe: EquipeTipo): Supervisor[] {
  const supervisores = getSupervisores();
  return supervisores.filter((s) => s.equipe === equipe && s.ativo);
}

export function getSupervisorByEquipeETurno(
  equipe: EquipeTipo,
  turno: Turno,
): Supervisor | null {
  const supervisores = getSupervisores();
  return (
    supervisores.find(
      (s) => s.equipe === equipe && s.turno === turno && s.ativo,
    ) || null
  );
}

export function getEquipeNome(tipo: EquipeTipo): string {
  return tipo === "mecanica" ? "Mecânica" : "Elétrica";
}

export function getEspecialidadeNome(especialidade?: string): string {
  switch (especialidade) {
    case "vulcanizacao":
      return "Vulcanização";
    case "automacao":
      return "Automação";
    case "mecanica":
      return "Mecânica";
    case "eletrica":
      return "Elétrica";
    default:
      return "";
  }
}

// ========== PESSOAS (COLABORADORES) ==========

export function getPessoas(): Pessoa[] {
  const stored = localStorage.getItem(PESSOAS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function getPessoasAtivas(): Pessoa[] {
  return getPessoas().filter((p) => p.status === "ativo");
}

export function getPessoasPorArea(area: Area): Pessoa[] {
  return getPessoasAtivas().filter((p) => p.area === area);
}

export function getPessoaById(id: string): Pessoa | null {
  const pessoas = getPessoas();
  return pessoas.find((p) => p.id === id) || null;
}

export function savePessoa(data: Omit<Pessoa, "id" | "criadoEm">): Pessoa {
  const pessoas = getPessoas();

  const newPessoa: Pessoa = {
    ...data,
    id: generateId(),
    criadoEm: new Date().toISOString(),
  };

  pessoas.push(newPessoa);
  localStorage.setItem(PESSOAS_KEY, JSON.stringify(pessoas));

  return newPessoa;
}

export function updatePessoa(id: string, data: Partial<Pessoa>): Pessoa | null {
  const pessoas = getPessoas();
  const index = pessoas.findIndex((p) => p.id === id);

  if (index === -1) return null;

  pessoas[index] = { ...pessoas[index], ...data };
  localStorage.setItem(PESSOAS_KEY, JSON.stringify(pessoas));

  return pessoas[index];
}

export function deletePessoa(id: string): boolean {
  const pessoas = getPessoas();
  const filtered = pessoas.filter((p) => p.id !== id);

  if (filtered.length === pessoas.length) return false;

  localStorage.setItem(PESSOAS_KEY, JSON.stringify(filtered));
  return true;
}

// ========== EQUIPES COMPLETAS ==========

export function getEquipesCompletas(): EquipeCompleta[] {
  const stored = localStorage.getItem(EQUIPES_COMPLETAS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function getEquipeCompletaById(id: string): EquipeCompleta | null {
  const equipes = getEquipesCompletas();
  return equipes.find((e) => e.id === id) || null;
}

export function getEquipeBySupervisorId(
  supervisorId: string,
): EquipeCompleta | null {
  const equipes = getEquipesCompletas();
  return equipes.find((e) => e.supervisorId === supervisorId) || null;
}

export function getEquipesByArea(area: Area): EquipeCompleta[] {
  const equipes = getEquipesCompletas();
  return equipes.filter((e) => e.area === area);
}

export function getEquipesByTurno(turno: Turno): EquipeCompleta[] {
  const equipes = getEquipesCompletas();
  return equipes.filter((e) => e.turno === turno);
}

export function saveEquipeCompleta(
  data: Omit<EquipeCompleta, "id" | "criadoEm">,
): EquipeCompleta {
  const equipes = getEquipesCompletas();

  const newEquipe: EquipeCompleta = {
    ...data,
    id: generateId(),
    criadoEm: new Date().toISOString(),
  };

  equipes.push(newEquipe);
  localStorage.setItem(EQUIPES_COMPLETAS_KEY, JSON.stringify(equipes));

  return newEquipe;
}

export function updateEquipeCompleta(
  id: string,
  data: Partial<EquipeCompleta>,
): EquipeCompleta | null {
  const equipes = getEquipesCompletas();
  const index = equipes.findIndex((e) => e.id === id);

  if (index === -1) return null;

  equipes[index] = { ...equipes[index], ...data };
  localStorage.setItem(EQUIPES_COMPLETAS_KEY, JSON.stringify(equipes));

  return equipes[index];
}

export function deleteEquipeCompleta(id: string): boolean {
  const equipes = getEquipesCompletas();
  const filtered = equipes.filter((e) => e.id !== id);

  if (filtered.length === equipes.length) return false;

  localStorage.setItem(EQUIPES_COMPLETAS_KEY, JSON.stringify(filtered));
  return true;
}

// Retorna os colaboradores de uma equipe com os dados completos
export function getColaboradoresDaEquipe(equipeId: string): Pessoa[] {
  const equipe = getEquipeCompletaById(equipeId);
  if (!equipe) return [];

  const pessoas = getPessoas();
  return equipe.colaboradoresIds
    .map((id) => pessoas.find((p) => p.id === id))
    .filter((p): p is Pessoa => p !== undefined && p.status === "ativo");
}

// Retorna o supervisor de uma equipe com os dados completos
export function getSupervisorDaEquipe(equipeId: string): Pessoa | null {
  const equipe = getEquipeCompletaById(equipeId);
  if (!equipe) return null;

  return getPessoaById(equipe.supervisorId);
}

// Retorna todos os supervisores (pessoas que estão como supervisor de alguma equipe)
export function getTodosSupervisores(): Pessoa[] {
  const equipes = getEquipesCompletas();
  const supervisorIds = [...new Set(equipes.map((e) => e.supervisorId))];
  const pessoas = getPessoas();

  return supervisorIds
    .map((id) => pessoas.find((p) => p.id === id))
    .filter((p): p is Pessoa => p !== undefined && p.status === "ativo");
}

// Retorna supervisores por área
export function getSupervisoresPorArea(area: Area): Pessoa[] {
  const equipes = getEquipesCompletas().filter((e) => e.area === area);
  const supervisorIds = [...new Set(equipes.map((e) => e.supervisorId))];
  const pessoas = getPessoas();

  return supervisorIds
    .map((id) => pessoas.find((p) => p.id === id))
    .filter((p): p is Pessoa => p !== undefined && p.status === "ativo");
}

// Helpers de nomes
export function getAreaNome(area: Area): string {
  return area === "mecanica" ? "Mecânica" : "Elétrica";
}

export function getTurnoNome(turno: Turno): string {
  switch (turno) {
    case "A":
      return "Turno A (Dia)";
    case "B":
      return "Turno B (Dia)";
    case "C":
      return "Turno C (Noite)";
    case "D":
      return "Turno D (Noite)";
    default:
      return turno;
  }
}
