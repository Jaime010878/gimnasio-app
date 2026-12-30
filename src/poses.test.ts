import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUPS } from './catalog.ts';
import { ARTS } from './poses.ts';

test('toda variación tiene dibujo', () => {
  for (const g of GROUPS) for (const v of g.variations) assert.ok(ARTS[v.art], `${v.id}: ${v.art}`);
});
