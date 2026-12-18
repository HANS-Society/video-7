import { checkFilm, cutId, displayCues, layouts } from './film.mjs';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scrub = document.querySelector('input');
const button = document.querySelector('#play');
const status = document.querySelector('#status');

function pose(keys, at) {
  const i = keys.findIndex((k) => k[0] >= at);
  if (i < 1) return keys[i < 0 ? keys.length - 1 : 0];
  const a = keys[i - 1], b = keys[i];
  const t = (at - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + t * (b[j] - v));
}

function paint(node, at) {
  const [, x, y, sx, sy, angle, opacity] = pose(node.keys, at);
  if (!opacity || !sx || !sy) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * Math.PI / 180);
  ctx.scale(sx, sy);
  ctx.globalAlpha *= opacity;
  if (node.clip) {
    ctx.beginPath();
    ctx.rect(...node.clip);
    ctx.clip();
  }
  ctx.fillStyle = node.fill ?? '#eef4ff';
  if (node.group) {
    for (const layer of node.group) paint(layer, at);
  } else if (node.text) {
    ctx.font = (node.title ? '700 ' : '500 ') + node.size + 'px "' +
      (node.title ? 'Unbounded' : 'Space Grotesk') + '",sans-serif';
    ctx.fillText(node.text, 0, 0);
  } else {
    const path = new Path2D(node.path);
    if (node.fill || !node.stroke) ctx.fill(path);
    if (node.stroke) {
      ctx.lineWidth = node.pen ?? 4;
      ctx.strokeStyle = node.stroke;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

// Balance captions by rendered width. A hand-set line break takes priority over automatic wrapping.
function captionLines(words, limit) {
  const width = (line) => ctx.measureText(line).width;
  if (words.includes('\n')) return words.split('\n');
  if (width(words) <= limit) return [words];
  const tokens = words.split(/\s+/);
  let lines = [words], best = Infinity;
  for (let i = 1; i < tokens.length; i++) {
    const pair = [tokens.slice(0, i).join(' '), tokens.slice(i).join(' ')];
    const widest = Math.max(...pair.map(width));
    if (widest < best) { lines = pair; best = widest; }
  }
  return lines;
}

async function local(path) {
  const result = await fetch(path, { cache: 'no-store', redirect: 'error' });
  if (!result.ok) throw new Error('Missing source file');
  return result.json();
}

async function start() {
  await Promise.all([document.fonts.load('700 52px Unbounded'), document.fonts.load('600 52px "Space Grotesk"')]);
  const source = await local('../source/edit.json');
  const film = await Promise.all(source.scenes.map((_, i) => local('../film/' + (i + 1) + '.json')));
  const seconds = checkFilm(film, source);
  const fps = 30, frames = Math.ceil(seconds * fps);
  const digest = await cutId(film, source);
  const views = layouts(source.format);
  const switches = document.querySelectorAll('[data-layout]');
  const watched = new Set();
  let view;
  const captions = new Map();
  // Voice cues stay shared. Optional display cues can break, overlap or linger independently.
  for (const layout of views) {
    const wide = layout.name === 'landscape';
    const font = '600 ' + (wide ? 64 : 52) + 'px "Space Grotesk",sans-serif';
    ctx.font = font;
    const byScene = new Map();
    const base = wide ? 928 : 1700, spacing = wide ? 76 : 67;
    for (const scene of film) byScene.set(scene, displayCues(source, scene, layout.name).map(cue => {
      const lines = cue[3] ? cue[2].split('\n') : captionLines(cue[2], layout.width - 130);
      if (lines.length > 3 || lines.some((line) => ctx.measureText(line).width > layout.width - 100)) {
        throw new Error('Adjust the ' + layout.name + ' caption line breaks at ' + cue[0] + 's');
      }
      const y = cue[3] === 'upper' ? layout.height - base
        : cue[3] === 'lower first line' ? base - spacing / 2
        : cue[3] === 'lower second line' ? base + spacing / 2 : base;
      return { cue, lines, y };
    }));
    captions.set(layout, { font, byScene, spacing });
  }
  const titles = source.studio ? await (await import('./studio.mjs')).prepareTitles(film, local, views, captions) : null;

  function renderFrame(frame) {
    if (!Number.isInteger(frame) || frame < 0 || frame >= frames) throw new RangeError('Frame outside the film');
    const at = frame / fps;
    const scene = film.find((s) => at < s.end);
    ctx.fillStyle = scene.background;
    ctx.fillRect(0, 0, view.width, view.height);
    for (const layer of scene[view.layers]) paint(layer, at);
    titles?.(ctx, view, at);
    const active = ([a, b]) => a <= at && at < b;
    const { byScene, spacing } = captions.get(view);
    for (const { cue, lines, y } of byScene.get(scene)) {
      if (!active(cue)) continue;
      ctx.fillStyle = '#eef4ff';
      lines.forEach((line, i) => ctx.fillText(line, view.width / 2, y + (i - (lines.length - 1) / 2) * spacing));
    }
    document.querySelector('#cue').textContent = scene.sound.filter(active).map((s) => s[2]).join(' · ');
    document.querySelector('output').textContent = 'Scene ' + scene.number + ' · ' + at.toFixed(2) + 's';
    scrub.value = frame;
    return canvas;
  }

  let request = null, from = 0, continuous = false;
  status.textContent = views.length > 1 ? 'Play both layouts from the start for the review ID.'
    : 'Silent preview · Play from the beginning to see the review ID.';
  function pause() {
    cancelAnimationFrame(request);
    request = null;
    button.textContent = 'Play';
  }
  function selectLayout(name) {
    const next = views.find((v) => v.name === name);
    if (!next) throw new Error('Layout unavailable');
    if (next === view) return;
    pause();
    continuous = false;
    view = next;
    canvas.width = view.width;
    canvas.height = view.height;
    canvas.setAttribute('aria-label', view.name + ' film preview');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.font = captions.get(view).font;
    for (const tab of switches) tab.setAttribute('aria-pressed', String(tab.dataset.layout === name));
    renderFrame(scrub.valueAsNumber);
  }
  function play(now) {
    const frame = Math.min(frames - 1, Math.floor((now - from) * fps / 1000));
    renderFrame(Math.max(0, frame));
    if (frame < frames - 1) request = requestAnimationFrame(play);
    else {
      pause();
      if (continuous) watched.add(view.name);
      if (watched.size === views.length) {
        status.textContent = 'Review ID';
        document.querySelector('code').textContent = digest;
      } else if (continuous) {
        const next = views.find((v) => !watched.has(v.name));
        status.textContent = 'Play ' + next.name + ' from the start to finish the review.';
      }
    }
  }
  button.onclick = () => {
    if (request !== null) return pause();
    const frame = scrub.valueAsNumber;
    if (frame === frames - 1 || frame === 0) continuous = true;
    from = performance.now() - (frame === frames - 1 ? 0 : frame) * 1000 / fps;
    button.textContent = 'Pause';
    request = requestAnimationFrame(play);
  };
  scrub.oninput = () => { continuous = false; pause(); renderFrame(scrub.valueAsNumber); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  scrub.max = frames - 1;
  scrub.disabled = button.disabled = false;
  for (const tab of switches) tab.onclick = () => selectLayout(tab.dataset.layout);
  document.querySelector('#layouts').hidden = views.length === 1;
  selectLayout(views[0].name);
  window.videoMaster = { frames, fps, renderFrame, pause, selectLayout };
}

start().catch((e) => { status.textContent = 'Preview unavailable. ' + e.message; });
