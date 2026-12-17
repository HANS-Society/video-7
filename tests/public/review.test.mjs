import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkFilm, checkReview } from '../../site/film.mjs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

test('The timed viewing notes and verdict belong to this cut', async () => {
  const source = read('source/edit.json');
  const film = source.scenes.map((s, i) => read('film/' + (i + 1) + '.json'));
  assert.deepEqual(readdirSync('review'), ['QC.json']);
  checkFilm(film, source);
  await checkReview(read('review/QC.json'), film, source);
});
