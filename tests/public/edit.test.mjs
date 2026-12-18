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

test('One supplied coin on the approved test sheet in both layouts', () => {
  const flat = layers => layers.flatMap(layer => layer.group ? flat(layer.group) : [layer]);
  const frames = read('source/edit.json').scenes.map((_,i) => read('film/' + (i + 1) + '.json'));
  for (const [field, dir] of [['layers', ''], ['landscapeLayers', 'landscape/']]) {
    const coin = flat([read('design/' + dir + 'ubai-token.json')]);
    assert.equal(coin.length, 7);
    for (const [i, scene] of frames.entries()) {
      const layers = flat(scene[field]);
      for (const part of coin) {
        const matches = layers.filter(l => l.path === part.path);
        assert.equal(matches.length, i === 6 ? 1 : 0, 'Keep exactly one complete UBAI coin in scene 7 only');
        for (const layer of matches) {
          assert.equal(layer.fill, part.fill);
          assert.equal(layer.stroke, part.stroke);
        }
      }
    }
  }
});
