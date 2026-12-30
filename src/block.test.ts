import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mondayOf, setsForWeek, startForWeek, toISO, weekOfBlock } from './block.ts';
import { DAYS } from './program.ts';

const wed = new Date(2026, 11, 30);

test('el lunes de la semana', () => {
  assert.equal(toISO(mondayOf(wed)), '2026-12-28');
  assert.equal(toISO(mondayOf(new Date(2027, 0, 3))), '2026-12-28'); // domingo
});

test('la semana avanza y vuelve a 1 tras la 8', () => {
  assert.equal(weekOfBlock('2026-12-28', wed), 1);
  assert.equal(weekOfBlock('2026-12-28', new Date(2027, 0, 4)), 2);
  assert.equal(weekOfBlock('2026-12-28', new Date(2027, 1, 15)), 8);
  assert.equal(weekOfBlock('2026-12-28', new Date(2027, 1, 22)), 1);
});

test('elegir semana', () => {
  for (let w = 1; w <= 8; w++) assert.equal(weekOfBlock(startForWeek(w, wed), wed), w);
});

test('series extra y descarga', () => {
  const [polea] = DAYS[1].exercises.filter((e) => e.lateralRaise);
  const monday = (id: string) => DAYS[0].exercises.find((e) => e.id === id)!;
  const sentadilla = monday('sentadilla-barra');
  const prensa = monday('prensa');
  assert.equal(setsForWeek(polea, 5), 4);
  assert.equal(setsForWeek(polea, 6), 5);
  assert.equal(setsForWeek(polea, 7), 5);
  assert.equal(setsForWeek(polea, 8), 2);
  assert.equal(setsForWeek(sentadilla, 6), 4);
  assert.equal(setsForWeek(prensa, 8), 2);
});
