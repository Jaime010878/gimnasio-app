// Progresión, métricas para las gráficas y récords.
import type { SetLog } from './db.ts';
import type { Exercise } from './program.ts';

export const fmt = (n: number) => n.toLocaleString('es-CO', { maximumFractionDigits: 2, useGrouping: false });

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

/**
 * Sugerencia de subida: la última sesión completa (sin contar descargas ni hoy) llegó
 * al tope de repeticiones en todas las series. `weight` sin definir = ejercicio sin peso.
 */
export function nextStep(exercise: Exercise, history: SetLog[], today: string): { weight?: number } | null {
  const past = history.filter((l) => l.date < today && !l.deload);
  const lastDate = past.map((l) => l.date).sort().pop();
  const sets = past.filter((l) => l.date === lastDate);
  if (exercise.athletic && sets.every((l) => l.weight === 0)) return null;
  if (sets.length < exercise.sets || sets.some((l) => l.reps < exercise.repMax)) return null;
  const top = Math.max(...sets.map((l) => l.weight));
  return { weight: top === 0 ? undefined : top + exercise.step };
}

/** Fuerza máxima estimada (Epley), contando las repeticiones en reserva. */
export const estimatedMax = (l: SetLog) => l.weight * (1 + (l.reps + l.rir) / 30);

export interface Metric {
  id: string;
  title: string;
  unit: string;
  value: (sets: SetLog[]) => number;
}

const WEIGHTED: Metric[] = [
  { id: 'peso', title: 'Peso máximo', unit: 'kg', value: (s) => Math.max(...s.map((l) => l.weight)) },
  { id: 'volumen', title: 'Volumen total', unit: 'kg', value: (s) => s.reduce((t, l) => t + l.weight * l.reps, 0) },
  { id: 'fuerza', title: 'Fuerza máxima estimada', unit: 'kg', value: (s) => Math.round(Math.max(...s.map(estimatedMax)) * 10) / 10 },
];

const UNWEIGHTED: Metric[] = [
  { id: 'reps-max', title: 'Máximo de repeticiones', unit: 'reps', value: (s) => Math.max(...s.map((l) => l.reps)) },
  { id: 'reps-total', title: 'Repeticiones totales', unit: 'reps', value: (s) => s.reduce((t, l) => t + l.reps, 0) },
];

export function metricsFor(history: SetLog[], exercise?: Exercise): Metric[] {
  const weighted = history.some((l) => l.weight > 0);
  if (!exercise?.athletic) return weighted ? WEIGHTED : UNWEIGHTED;
  // En lo atlético no tiene sentido calcular volumen ni fuerza máxima.
  const unit = exercise.unit ?? 'reps';
  const name = exercise.unit ?? 'repeticiones';
  const counts = UNWEIGHTED.map((m) => ({ ...m, unit, title: m.title.replace('repeticiones', name).replace('Repeticiones', name[0].toUpperCase() + name.slice(1)) }));
  if (name !== 'repeticiones') counts[0].title = `Máximo de ${name}`;
  return weighted ? [WEIGHTED[0], counts[1]] : counts;
}

export interface Point {
  date: string;
  value: number;
  /** Superó todo lo anterior. */
  record: boolean;
}

export function series(history: SetLog[], metric: Metric): Point[] {
  const byDate = new Map<string, SetLog[]>();
  for (const l of history) byDate.set(l.date, [...(byDate.get(l.date) ?? []), l]);
  let best: number | undefined;
  return [...byDate.keys()].sort().map((date) => {
    const value = metric.value(byDate.get(date)!);
    const record = best !== undefined && value > best;
    best = Math.max(best ?? value, value);
    return { date, value, record };
  });
}

export type Range = '1m' | '3m' | 'todo';

export function inRange(points: Point[], range: Range, today: string): Point[] {
  if (range === 'todo') return points;
  const from = new Date(`${today}T00:00`);
  from.setMonth(from.getMonth() - (range === '1m' ? 1 : 3));
  return points.filter((p) => new Date(`${p.date}T00:00`) >= from);
}
