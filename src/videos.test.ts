import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAYS } from './program.ts';
import { VIDEOS } from './videos.ts';

test('cada ejercicio de la rutina tiene video', () => {
  for (const slot of DAYS.flatMap((d) => d.exercises)) assert.ok(VIDEOS[slot.id], slot.id);
});
