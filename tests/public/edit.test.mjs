import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkFilm } from '../../site/film.mjs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

test('The cut contains only the numbered scenes, with motion and timed captions and sound', () => {
  const source = read('source/edit.json');
  const paths = source.scenes.map((s, i) => (i + 1) + '.json');
  assert.deepEqual(readdirSync('film').sort(), [...paths].sort());
  checkFilm(paths.map((name) => read('film/' + name)), source);
});

test('The approved test carries the official UBAI coin and the last card carries the address and credit', () => {
  const flatten = layers => layers.flatMap(node => node.group ? flatten(node.group) : [node]);
  const coin = flatten([read('design/ubai-token.json')]).map(node => node.path);
  assert.equal(coin.length, 7);
  for (const field of ['layers', 'landscapeLayers']) {
    const emblem = read('design/hans-mark.json').path;
    assert.ok(flatten(read('film/2.json')[field]).some(n => n.path === emblem), 'Keep the HANS emblem when the agent joins');
    const reward = flatten(read('film/7.json')[field]);
    assert.ok(coin.every(path => reward.some(n => n.path === path)), 'Keep the supplied UBAI symbol and badge in scene 7');
    const end = flatten(read('film/10.json')[field]);
    assert.ok(end.some(n => n.path === emblem), 'Keep the HANS emblem');
    assert.ok(['www.joinhans.io', 'A HANS Society film'].every(line => end.some(n => n.text === line)));
  }
});
