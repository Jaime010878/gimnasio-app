import { useEffect, useState } from 'react';
import { deleteSet, historyOf, saveSet, type SetLog } from './db.ts';
import type { Exercise } from './program.ts';
import { fmt, nextStep, shortDate } from './progress.ts';
import { clock } from './timer.ts';

interface Props {
  exercise: Exercise;
  date: string;
  sets: number;
  rirDefault: number;
  deload: boolean;
  onOpen: (screen: 'tecnica' | 'cambiar' | 'graficas') => void;
  onSetDone: (exercise: Exercise) => void;
}

type Field = 'weight' | 'reps' | 'rir';
type Draft = Partial<Record<Field, string>>;

const parse = (s: string) => Number(s.replace(',', '.'));

export function ExerciseCard({ exercise, date, sets, rirDefault, deload, onOpen, onSetDone }: Props) {
  const [history, setHistory] = useState<SetLog[] | null>(null);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    void historyOf(exercise.id).then(setHistory);
  }, [exercise.id]);

  if (!history) return null;

  const today = new Map(history.filter((l) => l.date === date).map((l) => [l.set, l]));
  const lastDate = history.filter((l) => l.date < date).map((l) => l.date).sort().pop();
  const last = history.filter((l) => l.date === lastDate).sort((a, b) => a.set - b.set);
  // Si hoy ya hay más series anotadas (p. ej. se cambió de semana), no se ocultan.
  const rows = Math.max(sets, ...today.keys());

  const up = deload ? null : nextStep(exercise, history, date);

  /** Lo que se guarda si la casilla queda vacía. */
  function suggestion(n: number): Draft {
    const prevToday = today.get(n - 1);
    const prevLast = last.find((l) => l.set === n) ?? last.at(-1);
    const weight = prevToday?.weight ?? up?.weight ?? prevLast?.weight ?? (exercise.bodyweight ? 0 : undefined);
    const reps = up ? exercise.repMin : prevLast?.reps;
    return {
      weight: weight === undefined ? undefined : fmt(weight),
      reps: reps === undefined ? undefined : String(reps),
      rir: exercise.athletic ? '0' : String(rirDefault),
    };
  }

  async function toggle(n: number) {
    setError('');
    const done = today.get(n);
    if (done) {
      await deleteSet(date, exercise.id, n);
      setDrafts((d) => ({ ...d, [n]: { weight: fmt(done.weight), reps: String(done.reps), rir: String(done.rir) } }));
    } else {
      const hint = suggestion(n);
      const value = (f: Field) => parse(drafts[n]?.[f]?.trim() || hint[f] || '');
      const filled = (f: Field) => !!(drafts[n]?.[f]?.trim() || hint[f]);
      const weight = value('weight');
      const reps = value('reps');
      const rir = value('rir');
      if (!filled('weight') || !(weight >= 0)) return setError(`Serie ${n}: anota el peso en kg.`);
      if (!filled('reps') || !Number.isInteger(reps) || reps < 1) return setError(`Serie ${n}: anota ${exercise.unit ? `los ${exercise.unit}` : 'las repeticiones'}.`);
      if (!Number.isInteger(rir) || rir < 0) return setError(`Serie ${n}: la reserva es un número desde 0.`);
      await saveSet({ date, exerciseId: exercise.id, set: n, weight, reps, rir, deload, ts: Date.now() });
      onSetDone(exercise);
    }
    setHistory(await historyOf(exercise.id));
  }

  const input = (n: number, field: Field, label: string) => {
    const done = today.get(n);
    return (
      <input
        type="text"
        inputMode={field === 'weight' ? 'decimal' : 'numeric'}
        aria-label={`${label}, serie ${n}`}
        value={done ? fmt(done[field]) : (drafts[n]?.[field] ?? '')}
        placeholder={suggestion(n)[field] ?? '–'}
        readOnly={!!done}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDrafts((d) => ({ ...d, [n]: { ...d[n], [field]: e.target.value } }))}
      />
    );
  };

  const complete = Array.from({ length: sets }, (_, i) => today.has(i + 1)).every(Boolean);

  return (
    <section className={`card${complete ? ' complete' : ''}`} data-exercise={exercise.id}>
      <h2>{exercise.name}</h2>
      <div className="actions">
        <button onClick={() => onOpen('tecnica')} aria-label={`Técnica de ${exercise.name}`}>Técnica</button>
        <button onClick={() => onOpen('cambiar')} aria-label={`Cambiar ${exercise.name}`}>Cambiar</button>
        <button onClick={() => onOpen('graficas')} aria-label={`Gráficas de ${exercise.name}`}>Gráficas</button>
      </div>
      <p className="target">
        {sets} × {exercise.repMin}{exercise.repMax > exercise.repMin ? ` a ${exercise.repMax}` : ''}{exercise.unit ? ` ${exercise.unit}` : ''}
        {exercise.perLeg ? ' por pierna' : ''} · descanso {clock(exercise.rest)}
      </p>
      {exercise.note && <p className="note">{exercise.note}</p>}
      <p className="last">
        {lastDate
          ? <>Última vez ({shortDate(lastDate)}): <strong>{last.map((l) => `${fmt(l.weight)}×${l.reps}${exercise.athletic ? '' : ` (${l.rir})`}`).join(' · ')}</strong></>
          : exercise.bodyweight ? 'Primera vez.' : 'Primera vez: anota tu peso.'}
      </p>
      {up && (
        <p className="up">
          {up.weight === undefined
            ? 'Llegaste al tope: añade 1 kg de lastre o haz la versión más difícil.'
            : `Sube a ${fmt(up.weight)} kg y vuelve a ${exercise.repMin} repeticiones.`}
        </p>
      )}
      <div className={`row head${exercise.athletic ? ' short' : ''}`} aria-hidden="true">
        <span>Serie</span><span>Kg</span><span>{exercise.unit === 'metros' ? 'Metros' : exercise.unit === 'segundos' ? 'Seg' : 'Reps'}</span>
        {!exercise.athletic && <span>Reserva</span>}<span />
      </div>
      {Array.from({ length: rows }, (_, i) => i + 1).map((n) => (
        <div className={`row${today.has(n) ? ' done' : ''}${exercise.athletic ? ' short' : ''}`} key={n}>
          <span className="n">{n}</span>
          {input(n, 'weight', 'Peso en kg')}
          {input(n, 'reps', exercise.unit ?? 'Repeticiones')}
          {!exercise.athletic && input(n, 'rir', 'Repeticiones en reserva')}
          <button className="check" aria-label={`Marcar serie ${n}`} aria-pressed={today.has(n)} onClick={() => void toggle(n)}>✓</button>
        </div>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
