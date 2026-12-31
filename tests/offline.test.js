import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const sw = readFileSync(new URL('sw.js', root), 'utf8');
const cached = [...sw.match(/FILES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

test('every app file is in the offline list', () => {
  const expected = ['./', 'manifest.webmanifest'];
  for (const dir of ['css', 'js', 'img', 'icons', 'audio']) {
    for (const file of readdirSync(new URL(dir, root))) {
      if (!file.startsWith('.')) expected.push(`${dir}/${file}`);
    }
  }
  assert.deepEqual([...cached].sort(), expected.sort());
});

test('manifest icons exist and URLs are relative', () => {
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
  assert.equal(manifest.start_url, './');
  for (const { src } of manifest.icons) assert.ok(existsSync(new URL(src, root)), src);
});
