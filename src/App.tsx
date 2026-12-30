import { useEffect, useState } from 'react';
import { BLOCK_WEEKS, mondayOf, setsForWeek, startForWeek, toISO, weekOfBlock, weekPlan } from './block.ts';
import { getSetting, hasCardio, setCardio, setSetting } from './db.ts';
import { Backup } from './Backup.tsx';
import { Body, useBodyDue } from './Body.tsx';
import { Week } from './Week.tsx';
import { Charts } from './Charts.tsx';
import { ExerciseCard } from './ExerciseCard.tsx';
import * as choose from './choices.ts';
import { DAYS, resolve, type Day, type Slot } from './program.ts';
import { Protein } from './Protein.tsx';
import { Swap } from './Swap.tsx';
import { Technique } from './Technique.tsx';
import { lookup } from './catalog.ts';
import { clock, useRestTimer } from './timer.ts';

/** Fecha de hoy; se actualiza al volver a la app otro día. */
function useToday() {
  const [today, setToday] = useState(() => toISO(new Date()));
  useEffect(() => {
    const update = () => setToday(toISO(new Date()));
    document.addEventListener('visibilitychange', update);
    const id = setInterval(update, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', update);
      clearInterval(id);
    };
  }, []);
  return today;
}

function Cardio({ date, day }: { date: string; day: Day }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    void hasCardio(date, day.id).then(setDone);
  }, [date, day.id]);
  return (
    <section className={`card cardio${done ? ' complete' : ''}`}>
      <div>
        <h2>Cardio</h2>
        <p className="target">{day.cardio}</p>
      </div>
      <button
        className="check"
        aria-label="Marcar cardio"
        aria-pressed={done}
        onClick={() => void setCardio(date, day.id, !done).then(() => setDone(!done))}
      >✓</button>
    </section>
  );
}

export function App() {
  const today = useToday();
  const now = new Date(`${today}T00:00`);
  const todayDay = DAYS.find((d) => d.weekday === now.getDay());
  const [chosen, setChosen] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [blockStart, setBlockStart] = useState<string | null>(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme!);
  const timer = useRestTimer();
  const [screen, setScreen] = useState<
    { type: 'tecnica' | 'cambiar' | 'graficas'; slot: Slot } | { type: 'semana' | 'cuerpo' | 'copia' } | null
  >(null);
  const [choices, setChoices] = useState<choose.Choices | null>(null);
  const [firstWeek, setFirstWeek] = useState('');

  // El botón "atrás" del celular cierra la pantalla abierta.
  useEffect(() => {
    const close = () => setScreen(null);
    addEventListener('popstate', close);
    return () => removeEventListener('popstate', close);
  }, []);

  useEffect(() => {
    void getSetting('blockStart').then(async (saved) => {
      const start = saved ?? startForWeek(1, new Date());
      if (!saved) await setSetting('blockStart', start);
      setBlockStart(start);
    });
    void Promise.all([getSetting('choices'), getSetting('firstWeek')]).then(async ([saved, first]) => {
      const monday = first ?? toISO(mondayOf(new Date()));
      if (!first) await setSetting('firstWeek', monday);
      setFirstWeek(monday);
      setChoices(choose.parseChoices(saved));
    });
    // Pide al navegador que no borre los datos si falta espacio.
    void navigator.storage?.persist?.();
  }, []);

  const bodyDue = useBodyDue(today, screen === null);

  if (!blockStart || !choices) return null;

  const day = DAYS.find((d) => d.id === chosen) ?? todayDay ?? DAYS[0];
  const week = weekOfBlock(blockStart, now);
  const plan = weekPlan(week);
  const blockId = startForWeek(week, now);
  const monday = toISO(mondayOf(now));
  const proposals = choose.proposals(day, choices, { blockId, week, monday, firstWeek });
  const current = (slot: Slot) => resolve(slot, choose.currentId(choices, slot.id, today, blockId));

  function updateChoices(next: choose.Choices) {
    setChoices(next);
    void setSetting('choices', JSON.stringify(next));
  }

  function changeWeek(w: number) {
    const start = startForWeek(w, now);
    setBlockStart(start);
    void setSetting('blockStart', start);
    updateChoices(choose.moveBlock(choices!, blockId, start));
  }

  function open(next: NonNullable<typeof screen>) {
    history.pushState(null, '');
    setScreen(next);
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('tema', next);
    setTheme(next);
  }

  return (
    <>
      <header>
        <div className="title">
          <h1>{day.name}</h1>
          <p>{day.focus}</p>
        </div>
        <button className="icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Usar modo claro' : 'Usar modo oscuro'}>
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      <main>
        <div className="toolbar">
          <button className="primary" aria-expanded={picking} onClick={() => setPicking(!picking)}>Cambiar día</button>
          <select aria-label="Semana del bloque" value={week} onChange={(e) => changeWeek(Number(e.target.value))}>
            {Array.from({ length: BLOCK_WEEKS }, (_, i) => (
              <option key={i} value={i + 1}>Semana {i + 1} de {BLOCK_WEEKS}</option>
            ))}
          </select>
        </div>
        <nav className="nav">
          <button onClick={() => open({ type: 'semana' })}>Mi semana</button>
          <button onClick={() => open({ type: 'cuerpo' })}>Mi cuerpo</button>
          <button onClick={() => open({ type: 'copia' })}>Copia</button>
        </nav>
        {bodyDue && <button className="due" onClick={() => open({ type: 'cuerpo' })}>Toca medirte y tomarte fotos</button>}
        {picking && (
          <div className="days">
            {DAYS.map((d) => (
              <button key={d.id} aria-pressed={d.id === day.id} onClick={() => { setChosen(d.id); setPicking(false); }}>
                <strong>{d.name}</strong> <span>{d.focus}</span>
              </button>
            ))}
          </div>
        )}
        {!todayDay && !chosen && <p className="banner">Hoy descansas. Te muestro el lunes.</p>}
        <p className={`banner${plan.deload ? ' deload' : ''}`}>{plan.rirLabel}</p>
        {proposals.length > 0 && (
          <section className="card rotation" aria-label="Cambios de la semana">
            <h2>Cambios de esta semana</h2>
            <p className="note">Tú decides cada uno.</p>
            {proposals.map((p) => (
              <div className="proposal" key={p.slot}>
                <p>{lookup(p.from).variation.name} → <strong>{lookup(p.to).variation.name}</strong></p>
                <button className="primary" onClick={() => updateChoices(choose.decide(choices, p, monday, true))}>Cambiar</button>
                <button onClick={() => updateChoices(choose.decide(choices, p, monday, false))}>Dejar igual</button>
              </div>
            ))}
          </section>
        )}
        {day.exercises.map((slot) => {
          const e = current(slot);
          return (
            <ExerciseCard
              key={`${today}-${e.id}`}
              exercise={e}
              date={today}
              sets={setsForWeek(slot, week)}
              rirDefault={plan.rirDefault}
              deload={plan.deload}
              onOpen={(type) => open({ type, slot })}
              onSetDone={(x) => timer.start(x.rest, x.name)}
            />
          );
        })}
        <Cardio key={`${today}-${day.id}`} date={today} day={day} />
        <Protein key={today} date={today} />
      </main>
      {screen?.type === 'semana' && <Week today={today} />}
      {screen?.type === 'cuerpo' && <Body today={today} />}
      {screen?.type === 'copia' && <Backup today={today} />}
      {screen?.type === 'graficas' && <Charts exercise={current(screen.slot)} today={today} />}
      {screen?.type === 'tecnica' && <Technique exercise={current(screen.slot)} />}
      {screen?.type === 'cambiar' && (
        <Swap
          current={current(screen.slot)}
          onPick={(id, scope) => {
            updateChoices(choose.pick(choices, screen.slot.id, id, scope, today, blockId));
            history.back();
          }}
        />
      )}
      {timer.rest && (
        <div className="timer" role="timer">
          <div className="bar" style={{ width: `${(timer.remaining / timer.rest.total) * 100}%` }} />
          <div className="info">
            <strong>{clock(timer.remaining)}</strong>
            <span>{timer.rest.label}</span>
          </div>
          <button onClick={() => timer.add(15)}>+15 s</button>
          <button onClick={timer.skip}>Saltar</button>
        </div>
      )}
    </>
  );
}
