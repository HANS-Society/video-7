// Shared by the browser and pinned public tests. The cut is data throughout.
function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}

const words = (s) => typeof s === 'string' && !!s.trim();
const color = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
const numbers = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
const only = (item, keys) => item && typeof item === 'object' && Object.keys(item).every((k) => keys.includes(k));
const interval = (t, scene) => Number.isFinite(t) && t >= scene.start && t < scene.end;

// Old edits have no format and use the original portrait coordinate system.
export function layouts(format = 'portrait') {
  const portrait = { name: 'portrait', width: 1080, height: 1920, layers: 'layers' };
  const landscape = { name: 'landscape', width: 1920, height: 1080, layers: 'layers' };
  if (format === 'portrait') return [portrait];
  if (format === 'landscape') return [landscape];
  if (format === 'both') return [portrait, { ...landscape, layers: 'landscapeLayers' }];
  throw new Error('Choose portrait, landscape or both');
}

function drawing(node, scene, depth = 0) {
  const check = (ok, what) => requireThat(ok, 'Scene ' + scene.number + ' needs ' + what);
  check(depth <= 12 && only(node, ['group', 'path', 'text', 'size', 'title', 'clip', 'keys', 'fill', 'stroke', 'pen']),
    'a supported drawing');
  const { group, path, text, clip, keys, fill, stroke, pen, size, title } = node;
  check([group, path, text].filter((v) => v !== undefined).length === 1, 'one drawing per layer');
  check(clip === undefined || (numbers(clip, 4) && clip[2] > 0 && clip[3] > 0), 'a rectangular clip');
  check((fill === undefined || color(fill)) && (stroke === undefined || color(stroke)), 'six-digit hex colors');
  check(pen === undefined || (Number.isFinite(pen) && pen > 0), 'a positive stroke width');
  check(Array.isArray(keys) && keys.length > 0, 'position keys');
  let moves = false;
  for (const [i, key] of keys.entries()) {
    check(numbers(key, 7) && key[0] >= scene.start && key[0] <= scene.end && key[6] >= 0 && key[6] <= 1
      && (!i || key[0] > keys[i - 1][0]), 'ordered transform keys inside the scene');
    if (i && key.some((v, k) => k > 0 && v !== keys[0][k])) moves = true;
  }
  if (group !== undefined) {
    check(Array.isArray(group) && group.length, 'a nonempty drawing group');
    for (const child of group) if (drawing(child, scene, depth + 1)) moves = true;
  } else if (text !== undefined) {
    check(words(text) && Number.isFinite(size) && size > 0 && (title === undefined || typeof title === 'boolean'),
      'visible type and a size');
  } else {
    check(words(path) && /^[Mm][MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(path), 'SVG path data');
  }
  return moves && keys.some((k) => k[6] > 0 && k[3] && k[4]);
}

function cueSheet(cues, scene, voice) {
  requireThat(Array.isArray(cues) && (voice || cues.length), 'Include caption and sound lists with timed sound cues');
  let last = scene.start;
  for (const cue of cues) {
    requireThat(Array.isArray(cue) && cue.length === 3 && interval(cue[0], scene) && cue[0] >= last
      && Number.isFinite(cue[1]) && cue[1] > cue[0] && cue[1] <= scene.end && words(cue[2]),
    'Check cue order, words and duration in scene ' + scene.number);
    if (voice) requireThat(cue[2].length <= 200, 'Break long captions into short readable cues');
    last = voice ? cue[1] : cue[0];
  }
}

// The signed cue sheet is the transcript. An optional, operator-reviewed layout
// describes when and where those same words appear. It cannot change the words.
export function checkDisplays(source) {
  const plan = source.displays;
  requireThat(plan?.signed === source.commit && source.direction?.limit === null && source.format === 'both',
    'Check the display sheet against the signed, flexible two-layout storyboard');
  for (const { name } of layouts(source.format)) {
    const rows = plan[name];
    requireThat(Array.isArray(rows) && rows.every(r => Number.isInteger(r?.scene) &&
      r.scene > 0 && r.scene <= source.scenes.length && only(r, ['scene', 'start', 'end', 'band', 'lines'])), 'Check the display scene numbers');
    source.scenes.forEach(({ cut, captions }, i) => {
      const shown = rows.filter(r => r.scene === i + 1);
      requireThat(numbers(cut, 2) && Array.isArray(captions) && shown.every((r, index) =>
        (!index || r.start >= shown[index - 1].start) && (r.band !== 'end card only' || i === source.scenes.length - 1) &&
        Number.isFinite(r.start) && Number.isFinite(r.end) && cut[0] <= r.start && r.start < r.end && r.end <= cut[1]
        && ['upper', 'lower', 'lower first line', 'lower second line', 'end card only'].includes(r.band)
        && Array.isArray(r.lines) && r.lines.length >= 1 && r.lines.length <= 2 && r.lines.every(words))
        && shown.flatMap(r => r.lines).join(' ') === captions.map(c => c[2]).join(' '),
      'Check ' + name + ' display times and signed words in scene ' + (i + 1));
    });
  }
}

// Map the board's caption splits and holds to the current read. Each boundary
// follows its two nearest voice or scene boundaries. Audio is never retimed.
export function displayCues(source, scene, layout) {
  if (!source.displays) return scene.captions;
  const original = source.scenes[scene.number - 1];
  const anchors = (cut, cues) => [cut[0], ...cues.flatMap(c => c.slice(0, 2)), cut[1]];
  const before = anchors(original.cut, original.captions);
  const after = anchors([scene.start, scene.end], scene.captions);
  function time(t) {
    const i = before.findIndex(v => v >= t);
    if (before[i] === t) return after[i];
    const f = (t - before[i - 1]) / (before[i] - before[i - 1]);
    return Number((after[i - 1] + f * (after[i] - after[i - 1])).toFixed(6));
  }
  return source.displays[layout].filter(r => r.scene === scene.number && r.band !== 'end card only')
    .map(r => [time(r.start), time(r.end), r.lines.join('\n'), r.band]);
}

export function checkFilm(film, source) {
  if (source.displays) checkDisplays(source);
  requireThat(Array.isArray(film) && film.length === source.scenes.length, 'Include every signed scene');
  const views = layouts(source.format);
  const fields = ['number', 'start', 'end', 'background', 'captions', 'sound', ...views.map((v) => v.layers)];
  let cut = 0;
  for (const [i, scene] of film.entries()) {
    const original = source.scenes[i];
    requireThat(only(scene, fields)
      && scene.number === i + 1 && scene.start === cut && Number.isFinite(scene.end) && scene.end > cut
      && (source.displays || !original.cut || (scene.start === original.cut[0] && scene.end === original.cut[1])),
    'Check the signed cut into and out of scene ' + (i + 1));
    cut = scene.end;
    requireThat(color(scene.background), 'Include a backdrop');
    for (const { name, layers } of views) {
      requireThat(Array.isArray(scene[layers]), 'Include ' + name + ' layers in scene ' + scene.number);
      let moves = false;
      for (const node of scene[layers]) if (drawing(node, scene)) moves = true;
      requireThat(moves, 'Animate the ' + name + ' artwork in scene ' + scene.number);
      for (const row of source.displays?.[name] ?? []) {
        if (row.scene !== scene.number || row.band !== 'end card only') continue;
        const texts = nodes => nodes.flatMap(node => node.group ? texts(node.group) : node.text ?? []);
        requireThat(texts(scene[layers]).join(' ').includes(row.lines.join(' ')), 'Keep the approved invitation in the ' + name + ' end card');
      }
    }
    cueSheet(scene.captions, scene, true);
    cueSheet(scene.sound, scene, false);
    const captions = scene.captions.map(([a, b, text]) => [a, b, text.replaceAll('\n', ' ')]);
    const transcript = cues => JSON.stringify(source.displays ? cues.map(c => c[2]) : cues);
    requireThat(original.captions ? transcript(captions) === transcript(original.captions) : captions.length > 0,
      (source.displays ? 'Keep the signed words in scene ' : 'Keep the signed caption text and timing in scene ') + scene.number);
  }
  requireThat(cut >= source.min && cut <= source.max, 'Check the total duration');
  if (views.length > 1) requireThat(film.some((s) => JSON.stringify(s.layers) !== JSON.stringify(s.landscapeLayers)),
    'Compose a separate landscape layout');
  return cut;
}

// Hash parsed data so line-ending conversions on checkout cannot invalidate a review.
export async function cutId(film, source) {
  const data = source.format === undefined ? [source.commit, film] : [source.commit, source.format, film];
  if (source.displays) data.push(source.scenes, source.displays);
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
}

export async function checkReview(review, film, source) {
  requireThat(review?.cut === await cutId(film, source), 'Watch the current cut in /site/ and use its ID');
  requireThat(['ready', 'changes'].includes(review.verdict) && words(review.tldr)
    && review.tldr.trim().split(/\s+/).length <= 60, 'Give a verdict and a short TL;DR');
  requireThat(words(review.browser) && Number.isInteger(review.width) && review.width >= 320 && review.width <= 430,
    'Give the actual browser and phone viewport width');
  requireThat(Array.isArray(review.notes) && review.notes.length === film.length,
    'Record one timed observation per scene');
  const seen = new Set();
  review.notes.forEach((note, i) => {
    requireThat(interval(note?.at, film[i]) && words(note.saw) && !seen.has(note.saw.trim()) && words(note.check),
      'Give a distinct observation and check at a time in scene ' + (i + 1));
    if (source.format === 'both') requireThat(words(note.landscapeCheck),
      'Include a landscape check in scene ' + (i + 1));
    seen.add(note.saw.trim());
  });
  requireThat(Array.isArray(review.corrections) && review.corrections.every((fix) => Number.isFinite(fix?.at)
    && fix.at >= 0 && fix.at < film.at(-1).end && words(fix.change))
    && (review.verdict === 'ready') === (review.corrections.length === 0),
  'List each change with a time, or use an empty list for a ready cut');
}
