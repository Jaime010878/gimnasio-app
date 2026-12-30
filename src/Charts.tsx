import { useEffect, useState } from 'react';
import { historyOf, type SetLog } from './db.ts';
import type { Exercise } from './program.ts';
import { Screen } from './Screen.tsx';
import { fmt, inRange, metricsFor, series, shortDate, type Point, type Range } from './progress.ts';

const W = 320;
const H = 160;
const LEFT = 40;
const RIGHT = 10;
const TOP = 10;
const BOTTOM = 22;

const time = (iso: string) => new Date(`${iso}T00:00`).getTime();

export function LineChart({ points, unit, title }: { points: Point[]; unit: string; title: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.15 || max * 0.1 || 1;
  const lo = Math.max(0, min - pad);
  const hi = max + pad;
  const t0 = time(points[0].date);
  const t1 = time(points.at(-1)!.date);
  const x = (p: Point) => (t1 === t0 ? (LEFT + W - RIGHT) / 2 : LEFT + ((time(p.date) - t0) / (t1 - t0)) * (W - LEFT - RIGHT));
  const y = (v: number) => TOP + (1 - (v - lo) / (hi - lo)) * (H - TOP - BOTTOM);
  const sel = picked !== null ? points[picked] : undefined;
  const shown = sel ?? points.at(-1)!;

  /** El dedo no necesita acertar al punto: se toma el más cercano. */
  function pick(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    points.forEach((p, i) => Math.abs(x(p) - px) < Math.abs(x(points[best]) - px) && (best = i));
    setPicked(best);
  }

  return (
    <div className="chart">
      <p className="picked">{shortDate(shown.date)}: {fmt(shown.value)} {unit}{shown.record ? ' ★ récord' : ''}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}, ${points.length} registros`} onPointerDown={pick} onPointerMove={pick}>
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}>
            <line className="grid" x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} />
            <text x={LEFT - 6} y={y(v) + 4} textAnchor="end">{fmt(Math.round(v))}</text>
          </g>
        ))}
        <text x={LEFT} y={H - 4}>{shortDate(points[0].date)}</text>
        {t1 !== t0 && <text x={W - RIGHT} y={H - 4} textAnchor="end">{shortDate(points.at(-1)!.date)}</text>}
        {sel && <line className="cross" x1={x(sel)} x2={x(sel)} y1={TOP} y2={H - BOTTOM} />}
        <polyline className="line" points={points.map((p) => `${x(p)},${y(p.value)}`).join(' ')} />
        {points.map((p) =>
          p.record ? (
            <path key={p.date} className="star" transform={`translate(${x(p)} ${y(p.value)})`} d="M0-7 7 0 0 7-7 0Z" />
          ) : (
            <circle key={p.date} className="dot" cx={x(p)} cy={y(p.value)} r={5} />
          ),
        )}
      </svg>
    </div>
  );
}

export const RANGES: [Range, string][] = [['1m', '1 mes'], ['3m', '3 meses'], ['todo', 'Todo']];

export function Charts({ exercise, today }: { exercise: Exercise; today: string }) {
  const [history, setHistory] = useState<SetLog[] | null>(null);
  const [range, setRange] = useState<Range>('3m');

  useEffect(() => {
    void historyOf(exercise.id).then(setHistory);
  }, [exercise.id]);

  return (
    <Screen title={exercise.name} label={`Gráficas de ${exercise.name}`}>
        <div className="filters">
          {RANGES.map(([id, label]) => (
            <button key={id} aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>
          ))}
        </div>
        {history && history.length === 0 && <p className="banner">Aún no hay series anotadas. Marca una y aquí verás tu progreso.</p>}
        {history && history.length > 0 && metricsFor(history, exercise).map((m) => {
          const all = series(history, m);
          const points = inRange(all, range, today);
          const best = all.reduce((a, b) => (b.value > a.value ? b : a));
          return (
            <section className="card" key={m.id} data-metric={m.id}>
              <h2>{m.title}</h2>
              <p className="record">Récord: <strong>{fmt(best.value)} {m.unit}</strong> ({shortDate(best.date)})</p>
              {points.length === 0 ? (
                <p className="note">No hay sesiones en este periodo.</p>
              ) : (
                <>
                  <LineChart key={range} points={points} unit={m.unit} title={m.title} />
                  <details>
                    <summary>Ver en tabla</summary>
                    <table>
                      <tbody>
                        {[...points].reverse().map((p) => (
                          <tr key={p.date}><td>{shortDate(p.date)}{p.record ? ' ★' : ''}</td><td>{fmt(p.value)} {m.unit}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                </>
              )}
            </section>
          );
        })}
    </Screen>
  );
}
