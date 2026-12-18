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

// One pair of cues serves both layouts. The player owns the artwork and draws
// it above the scene, so a transform, mask or later layer cannot hide it.
function checkTitles(film, source, views) {
  const { studio } = source;
  const first = film.filter(s => s.opening !== undefined);
  const last = film.filter(s => s.closing !== undefined);
  requireThat(first.length === 1 && last.length === 1, 'Place one Studio opening and one closing in the film');
  const open = first[0].opening, close = last[0].closing, duration = film.at(-1).end;
  const line = s => words(s) && s === s.trim() && !/[\r\n]/.test(s);
  const product = studio.product.toLowerCase();
  requireThat(only(open, ['start', 'end', 'title', 'position']) && line(open.title)
    && (!product || (' ' + open.title.toLowerCase() + ' ').includes(' ' + product + ' '))
    && ['top', 'center', 'rise'].includes(open.position)
    && interval(open.start, first[0]) && Number.isFinite(open.end) && open.end - open.start >= Math.min(1.5, duration / 3),
  'Give the Studio opening the approved product name and at least 1.5 seconds in view');
  requireThat(only(close, ['start', 'credit', 'action', 'address', 'fade']) && close.credit === studio.credit
    && interval(close.start, last[0]) && close.start >= open.end, 'Use the approved Studio credit after the introduction');
  const action = close.action !== undefined || close.address !== undefined;
  requireThat(studio.ending === 'approved' || action === (studio.ending !== 'credit'),
    'Keep the agreed ending, including whether it has an invitation');
  if (action) {
    requireThat(line(close.action) && (!studio.action || close.action === studio.action)
      && line(close.address) && !/\s/.test(close.address)
      && (!studio.address || close.address === studio.address), 'Use the approved action and exact address');
  }
  const fade = close.fade ?? 0;
  requireThat(Number.isFinite(fade) && fade >= 0 && (!action || !fade), 'Only a credit-only film can fade to black');
  if (studio.still) {
    const still = studio.still;
    requireThat(open.title === studio.product && open.position === 'top' &&
      first[0].number === still.reveal && open.end <= first[0].end &&
      open.end - open.start + 1e-6 >= still.visibility, 'Keep the full timed product reveal inside its signed scene');
    requireThat(last[0] === film.at(-1) && !fade && Math.abs(duration - close.start - still.hold) < 1e-6,
      'Keep the full signed hold through the last frame');
    requireThat(views.every(view => film.every(scene => displayCues(source, scene, view.name).every(
      ([a, b, , band]) => b <= close.start && !(band === 'upper' && a < open.end && b > open.start)
    ))), 'Keep the title and still invitation clear of visible captions');
    const spoken = last[0].captions;
    requireThat(spoken.filter(([a]) => a >= close.start).map(([, , word]) => word.replaceAll('\n', ' ')).join(' ') === close.action,
      'Time the signed last words over the invitation');
  }
  if (fade) {
    const clear = views.every(view => film.every(scene =>
      displayCues(source, scene, view.name).every(([, end]) => end <= duration - fade)));
    requireThat(clear, 'Finish the last visible caption before the fade to black');
  }
  // A signed short can be as little as one second. Share the available
  // frames between the two titles without extending the member’s cut.
  requireThat(duration - close.start - fade + 1e-6 >= Math.min(action ? 3 : 2, duration * 2 / 3),
    'Allow 2 seconds for a credit or 3 with an invitation');
}

export function checkFilm(film, source) {
  if (source.displays) checkDisplays(source);
  requireThat(Array.isArray(film) && film.length === source.scenes.length, 'Include every signed scene');
  const views = layouts(source.format);
  const fields = ['number', 'start', 'end', 'background', 'captions', 'sound', ...views.map((v) => v.layers)];
  if (source.studio) fields.push('opening', 'closing');
  if (source.studio?.paper) fields.push('shot');
  let cut = 0;
  for (const [i, scene] of film.entries()) {
    const original = source.scenes[i];
    requireThat(only(scene, fields)
      && scene.number === i + 1 && scene.start === cut && Number.isFinite(scene.end) && scene.end > cut
      && (source.displays || !original.cut || (scene.start === original.cut[0] && scene.end === original.cut[1])),
    'Check the signed cut into and out of scene ' + (i + 1));
    cut = scene.end;
    const plate = source.studio?.paper?.find(item => item.scene === i + 1);
    if (plate) {
      const range = scene.shot;
      requireThat(numbers(range, 2) && range[0] >= scene.start && range[1] <= scene.end &&
        range[1] - range[0] + 1e-6 >= plate.end - plate.start, 'Keep the full Studio shot in scene ' + (i + 1));
      if (i === 0) requireThat(range[0] === 0, 'Open on Liv and the ice');
      if (scene.opening) requireThat(range[0] === scene.opening.start && range[1] === scene.opening.end &&
        Math.abs(range[1] - range[0] - (plate.end - plate.start)) < 1e-6, 'Move the pen and title together');
      if (scene.closing) requireThat(range[1] <= scene.closing.start, 'Keep the pour clear of the invitation');
    } else requireThat(scene.shot === undefined, 'A Studio shot belongs only in its approved scene');
    requireThat(color(scene.background), 'Include a backdrop');
    for (const { name, layers } of views) {
      requireThat(Array.isArray(scene[layers]), 'Include ' + name + ' layers in scene ' + scene.number);
      let moves = false;
      for (const node of scene[layers]) if (drawing(node, scene)) moves = true;
      requireThat(moves, 'Animate the ' + name + ' artwork in scene ' + scene.number);
      for (const row of source.displays?.[name] ?? []) {
        if (row.scene !== scene.number || row.band !== 'end card only') continue;
        const texts = nodes => nodes.flatMap(node => node.group ? texts(node.group) : node.text ?? []);
        const card = film.find(s => s.closing)?.closing;
        const shown = card ? [card.action, card.address] : texts(scene[layers]);
        requireThat(shown.join(' ').includes(row.lines.join(' ')), 'Keep the approved invitation in the ' + name + ' end card');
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
  if (source.studio) checkTitles(film, source, views);
  if (views.length > 1) requireThat(film.some((s) => JSON.stringify(s.layers) !== JSON.stringify(s.landscapeLayers)),
    'Compose a separate landscape layout');
  return cut;
}

// Hash parsed data so line-ending conversions on checkout cannot invalidate a review.
export async function cutId(film, source) {
  const data = source.format === undefined ? [source.commit, film] : [source.commit, source.format, film];
  if (source.displays) data.push(source.scenes, source.displays);
  if (source.studio) data.push(source.studio);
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
  if (source.studio && review.verdict === 'ready') {
    const open = film.find(s => s.opening).opening;
    const close = film.find(s => s.closing).closing;
    const finish = film.at(-1).end - (close.fade ?? 0);
    const pad = Math.min(0.35, (open.end - open.start) * 0.25);
    // A single shot can contain both cues. Keep its one note for the credit
    // only when there is no earlier shot showing the readable product name.
    if (open.start + pad < film.at(-1).start && finish > film.at(-1).start) {
      requireThat(review.notes.some(n => n.at >= open.start + pad && n.at < open.end - pad),
        'Time one note while the product name is readable');
    }
    const hold = close.start + Math.min(1.2, (finish - close.start) * 0.35);
    requireThat(review.notes.some(n => n.at >= hold && n.at < finish), 'Time a note while the Studio credit is readable');
  }
  requireThat(Array.isArray(review.corrections) && review.corrections.every((fix) => Number.isFinite(fix?.at)
    && fix.at >= 0 && fix.at < film.at(-1).end && words(fix.change))
    && (review.verdict === 'ready') === (review.corrections.length === 0),
  'List each change with a time, or use an empty list for a ready cut');
}
