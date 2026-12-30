// Copia de seguridad en un archivo JSON, fotos incluidas.
import type { Photo, Snapshot } from './db.ts';

type SavedPhoto = Omit<Photo, 'blob'> & { data: string };

const toBase64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
};

export async function serialize(data: Snapshot): Promise<string> {
  const photos = await Promise.all(data.photos.map(async ({ blob, ...p }) => ({ ...p, data: await toBase64(blob) })));
  return JSON.stringify({ app: 'gimnasio', version: 1, ...data, photos });
}

/** Lanza un error si el archivo no es una copia válida. */
export function parseBackup(text: string): Snapshot {
  const raw = JSON.parse(text);
  const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const list = <T>(value: unknown, ok: (item: any) => boolean): T[] => {
    if (!Array.isArray(value) || !value.every((v) => v && ok(v))) throw new Error('copia no válida');
    return value as T[];
  };
  if (raw?.app !== 'gimnasio' || raw.version !== 1) throw new Error('copia no válida');
  return {
    sets: list(raw.sets, (s) => isDate(s.date) && typeof s.exerciseId === 'string' &&
      [s.set, s.weight, s.reps, s.rir].every(Number.isFinite)),
    cardio: list(raw.cardio, (c) => isDate(c.date) && typeof c.dayId === 'string'),
    settings: list(raw.settings, (s) => Array.isArray(s) && typeof s[0] === 'string' && typeof s[1] === 'string'),
    body: list(raw.body, (b) => isDate(b.date)),
    photos: list<SavedPhoto>(raw.photos, (p) => isDate(p.date) && typeof p.id === 'string' && typeof p.data === 'string')
      .map(({ data, id, date }) => ({
        id, date,
        blob: new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }),
      })),
  };
}
