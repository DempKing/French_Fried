import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ICONS, icon } from '../src/art/icons.js';
import { arenaScene, backdrop } from '../src/art/backdrops.js';

const clean = (svg, what) => {
  assert.match(svg, /^<svg/, what);
  assert.doesNotMatch(svg, /NaN|undefined/, what);
};

test('every icon draws, and an unknown name is an error', () => {
  for (const name of ICONS) clean(icon(name), name);
  assert.throws(() => icon('no-such-icon'));
});

test('every icon named in the interface exists', () => {
  const files = ['src/main.js', ...readdirSync('src/ui').map((f) => `src/ui/${f}`)];
  for (const file of files)
    for (const [, name] of readFileSync(file, 'utf8').matchAll(/\bicon\('([\w-]+)'/g))
      assert.ok(ICONS.includes(name), `${file} uses icon "${name}"`);
});

test('every screen has a backdrop', () => {
  for (const s of ['title', 'kitchen', 'book', 'deck', 'shop', 'thrift', 'lab', 'fryer', 'worlds', 'hall'])
    clean(backdrop(s), s);
  clean(arenaScene(), 'arena');
});
