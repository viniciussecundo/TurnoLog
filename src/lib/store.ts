// Simple in-memory store with localStorage persistence
import { Atendimento, Reserva, AtendimentoFormData, ReservaStatus, ConfiguracaoSistema } from '@/types';

const ATENDIMENTOS_KEY = 'manutencao_atendimentos';
const RESERVAS_KEY = 'manutencao_reservas';
const CONFIG_KEY = 'manutencao_config';

// Helpers
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function calculateTotal(inicio: string, fim: string): string {
  if (!inicio || !fim) return '';
  
  const [hI, mI] = inicio.split(':').map(Number);
  const [hF, mF] = fim.split(':').map(Number);
  
  let totalMinutes = (hF * 60 + mF) - (hI * 60 + mI);
  
  if (totalMinutes < 0) {
    totalMinutes += 24 * 60; // Handle overnight
  }
  
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Configurações
export function getConfig(): ConfiguracaoSistema {
  const stored = localStorage.getItem(CONFIG_KEY);
  return stored ? JSON.parse(stored) : {
    supervisores: {
      turnoA: '',
      turnoB: '',
      turnoC: '',
    }
  };
}

export function saveConfig(config: ConfiguracaoSistema): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function getSupervisorByTurno(turno: 'A' | 'B' | 'C'): string {
  const config = getConfig();
  return config.supervisores[`turno${turno}`] || 'N/A';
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

export function updateAtendimento(id: string, data: AtendimentoFormData): Atendimento | null {
  const atendimentos = getAtendimentos();
  const index = atendimentos.findIndex(a => a.id === id);
  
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
  const filtered = atendimentos.filter(a => a.id !== id);
  
  if (filtered.length === atendimentos.length) return false;
  
  localStorage.setItem(ATENDIMENTOS_KEY, JSON.stringify(filtered));
  return true;
}

export function duplicateAtendimento(id: string): Atendimento | null {
  const atendimentos = getAtendimentos();
  const original = atendimentos.find(a => a.id === id);
  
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

export function saveReserva(data: Omit<Reserva, 'id' | 'criadoEm'>): Reserva {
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

export function updateReservaStatus(id: string, status: ReservaStatus): Reserva | null {
  const reservas = getReservas();
  const index = reservas.findIndex(r => r.id === id);
  
  if (index === -1) return null;
  
  reservas[index].status = status;
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(reservas));
  
  return reservas[index];
}

export function updateReserva(id: string, data: Partial<Reserva>): Reserva | null {
  const reservas = getReservas();
  const index = reservas.findIndex(r => r.id === id);
  
  if (index === -1) return null;
  
  reservas[index] = { ...reservas[index], ...data };
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(reservas));
  
  return reservas[index];
}

export function deleteReserva(id: string): boolean {
  const reservas = getReservas();
  const filtered = reservas.filter(r => r.id !== id);
  
  if (filtered.length === reservas.length) return false;
  
  localStorage.setItem(RESERVAS_KEY, JSON.stringify(filtered));
  return true;
}
