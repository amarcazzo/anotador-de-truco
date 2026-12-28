import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THEMES, DEFAULT_THEME, validTheme, PENS, validPen } from '../js/theme.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('green felt is the default, also for missing or unknown choices', () => {
  assert.equal(DEFAULT_THEME, 'verde');
  for (const raw of [null, undefined, '', 'toString', 'violeta']) assert.equal(validTheme(raw), 'verde');
});

test('every theme is kept, styled and offered in the menu', () => {
  assert.deepEqual(THEMES, ['verde', 'azul', 'bordo', 'madera', 'papel']);
  const offered = [...read('index.html').matchAll(/name="mesa" value="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(offered, THEMES);
  for (const theme of THEMES) {
    assert.equal(validTheme(theme), theme);
    assert.ok(read('css/styles.css').includes(`[data-mesa="${theme}"]`), theme);
  }
});

test('pens are blue by default, styled and offered in the menu', () => {
  assert.deepEqual(PENS, ['azul', 'negra']);
  for (const raw of [null, '', 'roja']) assert.equal(validPen(raw), 'azul');
  const offered = [...read('index.html').matchAll(/name="lapicera" value="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(offered, PENS);
  for (const pen of PENS) {
    assert.equal(validPen(pen), pen);
    assert.ok(read('css/styles.css').includes(`[data-lapicera="${pen}"]`), pen);
  }
});
