// Qué variación toca en cada hueco: hoy > todo el bloque > rotación semanal > original.
import { BLOCK_WEEKS } from './block.ts';
import { lookup } from './catalog.ts';
import type { Day } from './program.ts';

export interface Choices {
  today: Record<string, { date: string; id: string }>;
  block: Record<string, { block: string; id: string }>;
  rotation: Record<string, string>;
  /** Lunes de la última semana en que se respondió la propuesta. */
  decided: Record<string, string>;
}

export interface Proposal {
  slot: string;
  from: string;
  to: string;
}

export const emptyChoices = (): Choices => ({ today: {}, block: {}, rotation: {}, decided: {} });

export function parseChoices(saved: string | undefined): Choices {
  return { ...emptyChoices(), ...(saved ? (JSON.parse(saved) as Partial<Choices>) : {}) };
}

export function currentId(c: Choices, slot: string, date: string, blockId: string): string {
  if (c.today[slot]?.date === date) return c.today[slot].id;
  if (c.block[slot]?.block === blockId) return c.block[slot].id;
  return c.rotation[slot] ?? slot;
}

/** Cambios semanales de los secundarios. No hay en la primera semana ni en la descarga. */
export function proposals(
  day: Day,
  c: Choices,
  { blockId, week, monday, firstWeek }: { blockId: string; week: number; monday: string; firstWeek: string },
): Proposal[] {
  if (week === BLOCK_WEEKS || monday <= firstWeek) return [];
  return day.exercises
    .filter((s) => !s.main && c.block[s.id]?.block !== blockId && c.decided[s.id] !== monday)
    .map((s) => {
      const from = c.rotation[s.id] ?? s.id;
      const ids = lookup(from).group.variations.map((v) => v.id);
      return { slot: s.id, from, to: ids[(ids.indexOf(from) + 1) % ids.length] };
    });
}

export function decide(c: Choices, p: Proposal, monday: string, accept: boolean): Choices {
  return {
    ...c,
    rotation: accept ? { ...c.rotation, [p.slot]: p.to } : c.rotation,
    decided: { ...c.decided, [p.slot]: monday },
  };
}

export function pick(c: Choices, slot: string, id: string, scope: 'hoy' | 'bloque', date: string, blockId: string): Choices {
  if (scope === 'hoy') return { ...c, today: { ...c.today, [slot]: { date, id } } };
  const today = { ...c.today };
  delete today[slot];
  return { ...c, today, block: { ...c.block, [slot]: { block: blockId, id } } };
}

/** Al corregir la semana a mano, lo elegido para el bloque se conserva. */
export function moveBlock(c: Choices, from: string, to: string): Choices {
  const block = Object.fromEntries(
    Object.entries(c.block).map(([slot, v]) => [slot, v.block === from ? { ...v, block: to } : v]),
  );
  return { ...c, block };
}
