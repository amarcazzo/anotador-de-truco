import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THEMES, DEFAULT_THEME, validTheme, PENS, validPen, WOODS, validWood, COUNTERS, validCounter, BEANS, validBean } from '../js/theme.js';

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

const offeredIn = (html, name) =>
  [...html.matchAll(new RegExp(`name="${name}" value="(\\w+)"`, 'g'))].map((m) => m[1]);

test('oak is the default wood, and every wood is styled and offered in the menu', () => {
  assert.deepEqual(WOODS, ['roble', 'cedro', 'clasica']);
  for (const raw of [null, '', 'pino']) assert.equal(validWood(raw), 'roble');
  assert.deepEqual(offeredIn(read('index.html'), 'madera'), WOODS);
  for (const wood of WOODS) {
    assert.equal(validWood(wood), wood);
    assert.ok(read('css/styles.css').includes(`img/madera-${wood}.svg`), wood);
  }
});

test('beans are the default counter, and matches and fernet are available', () => {
  assert.deepEqual(COUNTERS, ['porotos', 'fosforos', 'fernet']);
  for (const raw of [null, '', 'fichas']) assert.equal(validCounter(raw), 'porotos');
  for (const kind of ['fosforos', 'fernet']) assert.equal(validCounter(kind), kind);
  assert.deepEqual(offeredIn(read('index.html'), 'tantos'), COUNTERS);
});

test('beans default to white for us and black for them, and every kind is drawn and offered', () => {
  assert.equal(validBean(0)(null), 'blanco');
  assert.equal(validBean(1)('verde'), 'negro');
  const html = read('index.html');
  for (const side of [0, 1]) {
    assert.deepEqual(offeredIn(html, `porotos-${side}`), BEANS);
    for (const bean of BEANS) assert.equal(validBean(side)(bean), bean);
  }
  for (const bean of BEANS) assert.ok(html.includes(`id="poroto-${bean}"`), bean);
});

test('no CSS animations: on iPhone, animating a drawn point misplaces its whole group', () => {
  assert.doesNotMatch(read('css/styles.css'), /@keyframes|animation(-name)?:(?! none)/);
});
