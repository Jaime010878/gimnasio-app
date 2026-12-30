import { useEffect, useState } from 'react';
import { allCardio, allSets, type CardioLog, type SetLog } from './db.ts';
import { shortDate } from './progress.ts';
import { Screen } from './Screen.tsx';
import { summarize, weekDates } from './summary.ts';

export function Week({ today }: { today: string }) {
  const [data, setData] = useState<[SetLog[], CardioLog[]] | null>(null);
  const [back, setBack] = useState(0);
  useEffect(() => void Promise.all([allSets(), allCardio()]).then(setData), []);
  if (!data) return null;

  const dates = weekDates(today, back);
  const { perMuscle, trained } = summarize(data[0], dates);
  const cardio = new Set(data[1].filter((c) => dates.includes(c.date)).map((c) => c.date));
  const max = Math.max(10, ...perMuscle.map((m) => m.sets));

  return (
    <Screen title="Mi semana" label="Mi semana">
      <div className="scope">
        <button onClick={() => setBack(back + 1)}>← Anterior</button>
        <button disabled={back === 0} onClick={() => setBack(back - 1)}>Siguiente →</button>
      </div>
      <p className="banner">{shortDate(dates[0])} a {shortDate(dates[6])}</p>
      <section className="card">
        <h2>Días cumplidos: {dates.slice(0, 5).filter((d) => trained.has(d)).length} de 5</h2>
        <div className="week">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie'].map((name, i) => (
            <span key={name} className={trained.has(dates[i]) ? 'yes' : ''}>{name}{trained.has(dates[i]) ? ' ✓' : ''}</span>
          ))}
        </div>
        <p className="note">Cardio: {cardio.size} {cardio.size === 1 ? 'día' : 'días'}</p>
      </section>
      <section className="card">
        <h2>Series por músculo</h2>
        <p className="note">Meta orientativa: unas 10 por semana.</p>
        {perMuscle.map((m) => (
          <div className="muscle" key={m.muscle} data-muscle={m.muscle}>
            <span>{m.muscle}</span>
            <span className="track"><span style={{ width: `${(m.sets / max) * 100}%` }} /></span>
            <strong>{m.sets}</strong>
          </div>
        ))}
      </section>
    </Screen>
  );
}
