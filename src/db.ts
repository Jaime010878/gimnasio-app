// Todo se guarda en el celular (IndexedDB).
import { openDB, type DBSchema } from 'idb';

export interface SetLog {
  date: string;
  exerciseId: string;
  set: number;
  weight: number;
  reps: number;
  rir: number;
  /** Anotada en semana de descarga: no cuenta para subir peso. */
  deload?: boolean;
  ts: number;
}

export interface CardioLog {
  date: string;
  dayId: string;
}

export interface BodyLog {
  date: string;
  weight?: number;
  waist?: number;
  shoulders?: number;
}

export interface Photo {
  id: string;
  date: string;
  blob: Blob;
}

interface GymDB extends DBSchema {
  sets: { key: [string, string, number]; value: SetLog; indexes: { byExercise: string } };
  cardio: { key: [string, string]; value: CardioLog };
  settings: { key: string; value: string };
  body: { key: string; value: BodyLog };
  photos: { key: string; value: Photo };
}

const db = openDB<GymDB>('gimnasio', 2, {
  upgrade(d, oldVersion) {
    if (oldVersion < 1) {
      d.createObjectStore('sets', { keyPath: ['date', 'exerciseId', 'set'] }).createIndex('byExercise', 'exerciseId');
      d.createObjectStore('cardio', { keyPath: ['date', 'dayId'] });
      d.createObjectStore('settings');
    }
    if (oldVersion < 2) {
      d.createObjectStore('body', { keyPath: 'date' });
      d.createObjectStore('photos', { keyPath: 'id' });
    }
  },
});

export const getSetting = async (key: string) => (await db).get('settings', key);
export const setSetting = async (key: string, value: string) => void (await (await db).put('settings', value, key));

export const historyOf = async (exerciseId: string) => (await db).getAllFromIndex('sets', 'byExercise', exerciseId);
export const saveSet = async (log: SetLog) => void (await (await db).put('sets', log));
export const deleteSet = async (date: string, exerciseId: string, set: number) =>
  (await db).delete('sets', [date, exerciseId, set]);

export const hasCardio = async (date: string, dayId: string) => !!(await (await db).get('cardio', [date, dayId]));
export async function setCardio(date: string, dayId: string, done: boolean) {
  if (done) await (await db).put('cardio', { date, dayId });
  else await (await db).delete('cardio', [date, dayId]);
}

export const allSets = async () => (await db).getAll('sets');
export const allCardio = async () => (await db).getAll('cardio');
export const allBody = async () => (await db).getAll('body');
export const allPhotos = async () => (await db).getAll('photos');
export const saveBody = async (log: BodyLog) => void (await (await db).put('body', log));
export const savePhoto = async (photo: Photo) => void (await (await db).put('photos', photo));
export const deletePhoto = async (id: string) => (await db).delete('photos', id);
export const deleteBody = async (date: string) => (await db).delete('body', date);

export async function allSettings(): Promise<[string, string][]> {
  const tx = (await db).transaction('settings');
  const [keys, values] = await Promise.all([tx.store.getAllKeys(), tx.store.getAll()]);
  return keys.map((k, i) => [k, values[i]]);
}

export interface Snapshot {
  sets: SetLog[];
  cardio: CardioLog[];
  settings: [string, string][];
  body: BodyLog[];
  photos: Photo[];
}

/** Reemplaza todo en una sola transacción: si algo falla, no se borra nada. */
export async function replaceAll(data: Snapshot) {
  const tx = (await db).transaction(['sets', 'cardio', 'settings', 'body', 'photos'], 'readwrite');
  const stores = ['sets', 'cardio', 'settings', 'body', 'photos'] as const;
  try {
    await Promise.all([
      ...stores.map((s) => tx.objectStore(s).clear()),
      ...data.sets.map((r) => tx.objectStore('sets').put(r)),
      ...data.cardio.map((r) => tx.objectStore('cardio').put(r)),
      ...data.settings.map(([k, v]) => tx.objectStore('settings').put(v, k)),
      ...data.body.map((r) => tx.objectStore('body').put(r)),
      ...data.photos.map((r) => tx.objectStore('photos').put(r)),
      tx.done,
    ]);
  } catch (error) {
    try { tx.abort(); } catch { /* ya estaba cancelada */ }
    throw error;
  }
}
