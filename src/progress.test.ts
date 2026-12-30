import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SetLog } from './db.ts';
import { DAYS, resolve } from './program.ts';
import { inRange, metricsFor, nextStep, series } from './progress.ts';

const sq = resolve(DAYS[0].exercises.find((e) => e.id === 'sentadilla-barra')!); // 4 × 6 a 8, sube 2,5
const session = (date: string, weight: number, reps: number[], deload = false): SetLog[] =>
  reps.map((r, i) => ({ date, exerciseId: sq.id, set: i + 1, weight, reps: r, rir: 2, deload, ts: 0 }));

test('sube peso solo si todas las series llegan al tope', () => {
  assert.deepEqual(nextStep(sq, session('2026-12-01', 80, [8, 8, 8, 8]), '2026-12-08'), { weight: 82.5 });
  assert.equal(nextStep(sq, session('2026-12-01', 80, [8, 8, 8, 7]), '2026-12-08'), null);
  assert.equal(nextStep(sq, session('2026-12-01', 80, [8, 8]), '2026-12-08'), null);
});

test('la descarga y el día de hoy no cuentan', () => {
  const h = [...session('2026-12-01', 80, [8, 8, 8, 8]), ...session('2026-12-08', 60, [6, 6], true), ...session('2026-12-15', 82.5, [6])];
  assert.deepEqual(nextStep(sq, h, '2026-12-15'), { weight: 82.5 });
});

test('métricas, récords y filtro', () => {
  const h = [...session('2026-08-01', 70, [8]), ...session('2026-12-01', 80, [6, 6]), ...session('2026-12-08', 75, [8])];
  const [peso, volumen, fuerza] = metricsFor(h);
  assert.deepEqual(series(h, peso).map((p) => [p.value, p.record]), [[70, false], [80, true], [75, false]]);
  assert.deepEqual(series(h, volumen).map((p) => p.value), [560, 960, 600]);
  assert.equal(series(h, fuerza)[1].value, 101.3);
  assert.equal(inRange(series(h, peso), '1m', '2026-12-10').length, 2);
  assert.equal(inRange(series(h, peso), 'todo', '2026-12-10').length, 3);
});

test('sin peso: gráficas de repeticiones', () => {
  assert.deepEqual(metricsFor(session('2026-12-01', 0, [10])).map((m) => m.id), ['reps-max', 'reps-total']);
});
