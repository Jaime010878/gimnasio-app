// Bloque de 8 semanas.
import type { Slot } from './program.ts';

export const BLOCK_WEEKS = 8;

/** Fecha local en formato AAAA-MM-DD. */
export function toISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function mondayOf(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
}

/** Semana del bloque (1 a 8) según el lunes en que empezó. */
export function weekOfBlock(blockStart: string, today: Date): number {
  const [y, m, d] = blockStart.split('-').map(Number);
  const days = Math.round((mondayOf(today).getTime() - new Date(y, m - 1, d).getTime()) / 86_400_000);
  const weeks = Math.floor(days / 7);
  return (((weeks % BLOCK_WEEKS) + BLOCK_WEEKS) % BLOCK_WEEKS) + 1;
}

/** Lunes de inicio para que `today` caiga en la semana indicada. */
export function startForWeek(week: number, today: Date): string {
  const m = mondayOf(today);
  return toISO(new Date(m.getFullYear(), m.getMonth(), m.getDate() - (week - 1) * 7));
}

export interface WeekPlan {
  rirLabel: string;
  /** Reserva sugerida al anotar. */
  rirDefault: number;
  deload: boolean;
}

export function weekPlan(week: number): WeekPlan {
  if (week === 1) return { rirLabel: '3 en reserva', rirDefault: 3, deload: false };
  if (week <= 3) return { rirLabel: '2 en reserva', rirDefault: 2, deload: false };
  if (week <= 5) return { rirLabel: '1 o 2 en reserva', rirDefault: 2, deload: false };
  if (week <= 7) return { rirLabel: '1 en reserva', rirDefault: 1, deload: false };
  return { rirLabel: 'Descarga: lejos del fallo', rirDefault: 4, deload: true };
}

export function setsForWeek(exercise: Slot, week: number): number {
  if (week === BLOCK_WEEKS) return Math.ceil(exercise.sets / 2);
  if (exercise.lateralRaise && week >= 6) return exercise.sets + 1;
  return exercise.sets;
}
