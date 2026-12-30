// Resumen semanal: series por músculo y días cumplidos.
import { mondayOf, toISO } from './block.ts';
import { lookup } from './catalog.ts';
import type { SetLog } from './db.ts';

/** Se identifica cada grupo del catálogo por su primera variación. */
const MUSCLE: Record<string, string> = {
  'sentadilla-barra': 'Cuádriceps', prensa: 'Cuádriceps', 'extension-cuadriceps': 'Cuádriceps',
  'curl-femoral-sentado': 'Femorales', 'curl-femoral-acostado': 'Femorales', 'peso-muerto-rumano': 'Femorales',
  'hip-thrust': 'Glúteos', 'sentadilla-bulgara': 'Glúteos',
  'pantorrilla-pie': 'Pantorrillas', 'pantorrilla-sentado': 'Pantorrillas',
  'crunch-polea': 'Abdomen', 'piernas-colgado': 'Abdomen', 'rueda-abdominal': 'Abdomen',
  'press-hombro-mancuernas': 'Hombro', 'elevacion-lateral-polea': 'Hombro', 'pajaros-maquina': 'Hombro', 'face-pull': 'Hombro',
  'press-inclinado-mancuernas': 'Pecho', 'press-pecho-maquina': 'Pecho',
  'dominadas-jalon': 'Espalda', 'jalon-neutro': 'Espalda', 'remo-pecho-apoyado': 'Espalda',
  'curl-inclinado': 'Bíceps', 'curl-martillo': 'Bíceps', 'curl-polea': 'Bíceps',
  'triceps-sobre-cabeza': 'Tríceps', 'triceps-abajo': 'Tríceps',
  'salto-cajon': 'Atlético', 'lanzamiento-balon': 'Atlético', 'cuerdas-batalla': 'Atlético',
  'swing-pesa': 'Atlético', granjero: 'Atlético', 'thruster-mancuernas': 'Atlético',
};

export const MUSCLES = ['Hombro', 'Pecho', 'Espalda', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Femorales', 'Glúteos', 'Pantorrillas', 'Abdomen', 'Atlético'];

export const muscleOf = (exerciseId: string) => MUSCLE[lookup(exerciseId).group.variations[0].id];

/** Lunes a domingo de la semana que está `back` semanas atrás. */
export function weekDates(today: string, back: number): string[] {
  const monday = mondayOf(new Date(`${today}T00:00`));
  return Array.from({ length: 7 }, (_, i) =>
    toISO(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() - back * 7 + i)),
  );
}

export function summarize(sets: SetLog[], dates: string[]) {
  const week = sets.filter((l) => dates.includes(l.date));
  const perMuscle = MUSCLES.map((muscle) => ({ muscle, sets: week.filter((l) => muscleOf(l.exerciseId) === muscle).length }));
  return { perMuscle, trained: new Set(week.map((l) => l.date)) };
}
