// Peso, cintura, hombros y fotos cada dos semanas. Todo se queda en el celular.
import { useEffect, useState } from 'react';
import { LineChart, RANGES } from './Charts.tsx';
import { allBody, allPhotos, deleteBody, deletePhoto, saveBody, savePhoto, setSetting, type BodyLog, type Photo } from './db.ts';
import { fmt, inRange, shortDate, type Range } from './progress.ts';
import { Screen } from './Screen.tsx';

const FIELDS = [
  { key: 'weight', label: 'Peso', unit: 'kg' },
  { key: 'waist', label: 'Cintura', unit: 'cm' },
  { key: 'shoulders', label: 'Hombros', unit: 'cm' },
] as const;

export function useBodyDue(today: string, active: boolean) {
  const [due, setDue] = useState(false);
  useEffect(() => {
    if (!active) return;
    void allBody().then((logs) => {
      const last = logs.at(-1)?.date;
      setDue(!last || Date.parse(today) - Date.parse(last) >= 14 * 86_400_000);
    });
  }, [today, active]);
  return due;
}

/** Reduce la foto para que no llene el celular. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('foto'))), 'image/jpeg', 0.85));
}

function Picture({ photo, onDelete }: { photo: Photo; onDelete: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(photo.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [photo.blob]);
  return (
    <figure>
      {url && <img src={url} alt={`Foto del ${shortDate(photo.date)}`} />}
      <figcaption>{shortDate(photo.date)}</figcaption>
      <button onClick={() => confirm('¿Borrar esta foto?') && onDelete()}>Borrar</button>
    </figure>
  );
}

export function Body({ today }: { today: string }) {
  const [logs, setLogs] = useState<BodyLog[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [range, setRange] = useState<Range>('3m');
  const [message, setMessage] = useState('');

  const reload = () =>
    Promise.all([allBody(), allPhotos()]).then(([b, p]) => {
      setLogs(b);
      setPhotos(p.sort((a, z) => z.id.localeCompare(a.id)));
    });
  useEffect(() => void reload(), []);

  const todayLog = logs.find((l) => l.date === today);

  async function save() {
    const next: BodyLog = { ...todayLog, date: today };
    for (const { key, label } of FIELDS) {
      const text = draft[key]?.trim();
      if (!text) continue;
      const value = Number(text.replace(',', '.'));
      if (!(value > 20 && value < 300)) return setMessage(`Revisa el dato de ${label.toLowerCase()}.`);
      next[key] = value;
    }
    if (FIELDS.every((f) => next[f.key] === undefined)) return setMessage('Anota al menos una medida.');
    await saveBody(next);
    if (next.weight) await setSetting('bodyWeight', String(next.weight));
    setDraft({});
    setMessage('Guardado.');
    await reload();
  }

  async function addPhotos(files: FileList | null) {
    try {
      const list = [...(files ?? [])];
      for (const [i, file] of list.entries()) {
        await savePhoto({ id: `${today}-${Date.now()}-${i}`, date: today, blob: await shrink(file) });
      }
      setMessage('');
    } catch {
      setMessage('No pude guardar la foto. Prueba con otra.');
    }
    await reload();
  }

  return (
    <Screen title="Mi cuerpo" label="Mi cuerpo">
      <section className="card measure">
        <h2>Medidas de hoy</h2>
        {FIELDS.map(({ key, label, unit }) => (
          <label className="field" key={key}>
            {label} ({unit})
            <input
              type="text"
              inputMode="decimal"
              value={draft[key] ?? ''}
              placeholder={todayLog?.[key] !== undefined ? fmt(todayLog[key]!) : '–'}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
        <button className="primary" onClick={() => void save()}>Guardar medidas</button>
        {message && <p className="note" role="status">{message}</p>}
      </section>

      <section className="card">
        <h2>Fotos</h2>
        <p className="note">Cada dos semanas, misma luz y misma postura. No salen de tu celular.</p>
        <label className="file">
          Agregar fotos
          <input type="file" accept="image/*" multiple onChange={(e) => { void addPhotos(e.target.files); e.target.value = ''; }} />
        </label>
        <div className="photos">
          {photos.map((p) => <Picture key={p.id} photo={p} onDelete={() => void deletePhoto(p.id).then(reload)} />)}
        </div>
      </section>

      {logs.length > 0 && (
        <div className="filters">
          {RANGES.map(([id, label]) => (
            <button key={id} aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>
          ))}
        </div>
      )}
      {FIELDS.map(({ key, label, unit }) => {
        const points = inRange(
          logs.filter((l) => l[key] !== undefined).map((l) => ({ date: l.date, value: l[key]!, record: false })),
          range,
          today,
        );
        return points.length === 0 ? null : (
          <section className="card" key={key} data-body={key}>
            <h2>{label}</h2>
            <LineChart key={range} points={points} unit={unit} title={label} />
          </section>
        );
      })}
      {logs.length > 0 && (
        <details>
          <summary>Ver o borrar registros</summary>
          {[...logs].reverse().map((l) => (
            <button
              className="option"
              key={l.date}
              onClick={() => confirm(`¿Borrar las medidas del ${shortDate(l.date)}?`) && void deleteBody(l.date).then(reload)}
            >
              {shortDate(l.date)}
              <span>{FIELDS.filter((f) => l[f.key] !== undefined).map((f) => `${f.label} ${fmt(l[f.key]!)} ${f.unit}`).join(' · ')} · tocar para borrar</span>
            </button>
          ))}
        </details>
      )}
    </Screen>
  );
}
