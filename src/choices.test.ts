import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUPS, lookup } from './catalog.ts';
import { currentId, decide, emptyChoices, pick, proposals } from './choices.ts';
import { DAYS } from './program.ts';

test('cada ejercicio tiene 3 alternativas o más, con distinto equipo', () => {
  for (const slot of DAYS.flatMap((d) => d.exercises)) {
    const others = lookup(slot.id).group.variations.filter((v) => v.id !== slot.id);
    assert.ok(others.length >= 3, slot.id);
    assert.ok(new Set(others.map((v) => v.equipment)).size >= 3, slot.id);
  }
});

test('ids sin repetir y un grupo por ejercicio de cada día', () => {
  const ids = GROUPS.flatMap((g) => g.variations.map((v) => v.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const day of DAYS) {
    const groups = day.exercises.map((s) => lookup(s.id).group);
    assert.equal(new Set(groups).size, groups.length, day.id);
  }
});

const ctx = { blockId: '2026-12-28', week: 2, monday: '2027-01-04', firstWeek: '2026-12-28' };

test('la rotación solo propone secundarios y respeta lo decidido', () => {
  let c = emptyChoices();
  const list = proposals(DAYS[0], c, ctx);
  assert.deepEqual(list.map((p) => p.slot), DAYS[0].exercises.filter((s) => !s.main).map((s) => s.id));
  c = decide(c, list[0], ctx.monday, true);
  c = decide(c, list[1], ctx.monday, false);
  assert.equal(currentId(c, list[0].slot, '2027-01-04', ctx.blockId), list[0].to);
  assert.equal(currentId(c, list[1].slot, '2027-01-04', ctx.blockId), list[1].slot);
  assert.equal(proposals(DAYS[0], c, ctx).length, list.length - 2);
  assert.equal(proposals(DAYS[0], c, { ...ctx, monday: '2027-01-11' }).length, list.length);
  assert.equal(proposals(DAYS[0], c, { ...ctx, week: 8 }).length, 0);
  assert.equal(proposals(DAYS[0], c, { ...ctx, monday: ctx.firstWeek }).length, 0);
});

test('solo hoy frente a todo el bloque', () => {
  let c = pick(emptyChoices(), 'prensa', 'hack', 'hoy', '2027-01-04', 'b1');
  assert.equal(currentId(c, 'prensa', '2027-01-04', 'b1'), 'hack');
  assert.equal(currentId(c, 'prensa', '2027-01-11', 'b1'), 'prensa');
  c = pick(c, 'prensa', 'hack', 'bloque', '2027-01-04', 'b1');
  assert.equal(currentId(c, 'prensa', '2027-02-01', 'b1'), 'hack');
  assert.equal(currentId(c, 'prensa', '2027-03-01', 'b2'), 'prensa');
  assert.ok(!proposals(DAYS[0], c, { ...ctx, blockId: 'b1' }).some((p) => p.slot === 'prensa'));
});
