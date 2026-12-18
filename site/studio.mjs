// Still invitation. Only the official tile lights up. The editor supplies
// the paper beneath the introduction. The final shot replaces all layers.
function tile(c, image, x, y, size) {
  const edge = size * .98;
  c.save();
  c.translate(x, y);
  // All light is attached to the tile, leaving the rest of the field flat.
  const halo = c.createRadialGradient(0, 0, size * .37, 0, 0, size * .98);
  halo.addColorStop(0, '#85caff66');
  halo.addColorStop(.38, '#246dd63a');
  halo.addColorStop(1, '#154abe00');
  c.fillStyle = halo;
  c.fillRect(-size, -size, size * 2, size * 2);
  c.beginPath();
  c.roundRect(-edge / 2, -edge / 2, edge, edge, size * .23);
  // WebKit clips the shadow of an SVG to its image bounds.
  c.shadowColor = '#468cffb8';
  c.shadowBlur = size * .20;
  c.fillStyle = '#0d142b';
  c.fill();
  c.shadowBlur = 0;
  c.shadowColor = 'transparent';
  c.drawImage(image, -size / 2, -size / 2, size, size);
  const rim = c.createLinearGradient(0, -size / 2, 0, size / 2);
  rim.addColorStop(0, '#d5efff');
  rim.addColorStop(.48, '#80c7ff');
  rim.addColorStop(1, '#3884ed');
  c.strokeStyle = rim;
  c.shadowColor = '#7ecbff';
  c.shadowBlur = size * .04;
  c.lineWidth = size * .012;
  c.stroke();
  c.restore();
}

function divider(c, x, y, width, wide) {
  c.save();
  c.translate(x, y);
  const a = wide ? 0 : -width / 2, b = a + width;
  const beam = c.createLinearGradient(a, 0, b, 0);
  beam.addColorStop(0, wide ? '#a1d4ff' : '#76b6ff00');
  beam.addColorStop(wide ? .17 : .5, '#90cbff');
  beam.addColorStop(1, '#76b6ff00');
  c.fillStyle = beam;
  c.fillRect(a, -1.5, width, 3);
  c.translate(wide ? 10 : 0, 0);
  c.rotate(Math.PI / 4);
  c.shadowColor = '#60baff';
  c.shadowBlur = 18;
  c.fillStyle = '#d3edff';
  c.fillRect(-7, -7, 14, 14);
  c.restore();
}

// All lettering is supplied as outlines, including the two approved lines.
function lettering({ paths, labels }) {
  const glyphs = paths.map(d => new Path2D(d));
  const lines = new Map();
  for (const [name, [[l, t, r, b], run]] of Object.entries(labels)) {
    const path = new Path2D();
    for (let i = 0; i < run.length; i += 2) path.addPath(glyphs[run[i]], new DOMMatrix().translate(run[i + 1], 0));
    lines.set(name, { l, t, r, b, path });
  }
  return (c, text, x, y, size, max, left = false, kind = 'ice') => {
    const { l, t, r, b, path } = lines.get(text);
    const scale = Math.min(size / 1000, max / (r - l));
    if (scale < .05) throw new Error('Check title legibility in both layouts');
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.translate(left ? -l : -(l + r) / 2, -(t + b) / 2);
    const ice = c.createLinearGradient(0, t, 0, b);
    ice.addColorStop(0, '#ffffff');
    ice.addColorStop(.52, '#eff7ff');
    ice.addColorStop(1, '#9ecaff');
    c.fillStyle = kind === 'ice' ? ice : kind;
    c.fill(path);
    c.restore();
  };
}

export async function prepareTitles(film, local, views, captions) {
  const opening = film.find(s => s.opening).opening;
  const closing = film.find(s => s.closing).closing;
  const { product, lines, address, credit, hold, brand, display, paper } = await local('./lettering.json');
  const paint = paper && await (await import('./paper.mjs')).paper(local, film, paper);
  if (opening.title !== product || opening.position !== 'top' || closing.action !== lines.join(' ') ||
      closing.address !== address || closing.credit !== credit || closing.fade ||
      Math.abs(film.at(-1).end - closing.start - hold) > 1e-6) {
    throw new Error('Use the supplied introduction, invitation, address and full still hold');
  }
  for (const view of views) {
    for (const rows of captions.get(view).byScene.values()) {
      if (rows.some(({ cue: [a, b, , band] }) => b > closing.start ||
          (band === 'upper' && a < opening.end && b > opening.start))) {
        throw new Error('Keep captions clear of the approved titles');
      }
    }
  }
  const mark = new Image();
  const svg = new XMLSerializer().serializeToString(document.querySelector('#emblem').content.firstElementChild);
  mark.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { await mark.decode(); } finally { URL.revokeObjectURL(mark.src); }
  const title = lettering(brand), text = lettering(display);
  const cards = new Map();
  for (const view of views) {
    const { width: w, height: h } = view;
    const wide = w > h;
    const card = document.createElement('canvas');
    card.width = w;
    card.height = h;
    const c = card.getContext('2d');
    c.fillStyle = '#071027';
    c.fillRect(0, 0, w, h);
    tile(c, mark, wide ? 372 : 540, wide ? 540 : 465, wide ? 416 : 378);
    const x = wide ? 695 : 540, width = wide ? 1120 : 954;
    text(c, lines[0], x, wide ? 342 : 815, wide ? 85 : 73, width, wide);
    text(c, lines[1], x, wide ? 456 : 921, wide ? 85 : 73, width, wide);
    title(c, address, x, wide ? 600 : 1113, 82, width, wide, '#dfedff');
    divider(c, x, wide ? 691 : 1240, wide ? 800 : 750, wide);
    text(c, credit, x, wide ? 779 : 1360, wide ? 65 : 57, width, wide);
    cards.set(view, card);
  }
  return (c, view, at, scale = 1) => {
    if (at >= closing.start) return c.drawImage(cards.get(view), 0, 0);
    paint?.(c, view, at, scale);
    if (at < opening.start || at >= opening.end) return;
    const wide = view.width > view.height;
    const u = Math.min(1, Math.max(0, (at - opening.start - (paper ? .12 : 0)) / (paper ? .28 : .4)));
    const opacity = u * u * (3 - 2 * u);
    c.save();
    c.globalAlpha = opacity;
    c.translate(wide ? 1566 + 52 * (1 - opacity) : 540, wide ? 0 : -52 * (1 - opacity));
    tile(c, mark, 0, wide ? 321 : 247, wide ? 232 : 258);
    title(c, product, 0, wide ? 554 : 508, wide ? 74 : 91, wide ? 592 : 870);
    c.restore();
  };
}
