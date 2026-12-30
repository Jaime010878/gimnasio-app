import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseBackup, serialize } from './backup.ts';
import { GROUPS } from './catalog.ts';
import { muscleOf, summarize, weekDates } from './summary.ts';

test('todo ejercicio cuenta para un músculo', () => {
  for (const g of GROUPS) for (const v of g.variations) assert.ok(muscleOf(v.id), v.id);
});

test('resumen de la semana', () => {
  const dates = weekDates('2026-12-30', 0);
  assert.equal(dates[0], '2026-12-28');
  assert.equal(weekDates('2026-12-30', 1)[0], '2026-12-21');
  const log = (date: string, exerciseId: string) => ({ date, exerciseId, set: 1, weight: 1, reps: 1, rir: 1, ts: 0 });
  const s = summarize([log('2026-12-28', 'hack'), log('2026-12-29', 'press-banca'), log('2026-12-20', 'hack')], dates);
  assert.equal(s.perMuscle.find((m) => m.muscle === 'Cuádriceps')!.sets, 1);
  assert.equal(s.perMuscle.find((m) => m.muscle === 'Pecho')!.sets, 1);
  assert.equal(s.trained.size, 2);
});

test('la copia va y vuelve, y rechaza archivos ajenos', async () => {
  const data = {
    sets: [], cardio: [], settings: [['a', 'b']] as [string, string][], body: [{ date: '2026-12-30', weight: 80 }],
    photos: [{ id: 'x', date: '2026-12-30', blob: new Blob([new Uint8Array([1, 2, 255])]) }],
  };
  const back = parseBackup(await serialize(data));
  assert.deepEqual(back.body, data.body);
  assert.deepEqual([...new Uint8Array(await back.photos[0].blob.arrayBuffer())], [1, 2, 255]);
  assert.throws(() => parseBackup('{"app":"otra"}'));
  assert.throws(() => parseBackup('no es json'));
});
