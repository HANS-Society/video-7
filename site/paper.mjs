// Original HANS drawings. Embedded only for the approved two-layout picnic film.
import freezer from './freezer.mjs';
import glance from './look.mjs';
import pour from './pour.mjs';

// Match the paper, morning light and cool shadows of the return to this table.
function paperLight(view) {
  const canvas = document.createElement('canvas');
  const wide = view === 'landscape';
  const w = canvas.width = wide ? 1920 : 1080;
  const h = canvas.height = wide ? 1080 : 1920;
  const c = canvas.getContext('2d');
  let seed = 436;
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pixels = c.createImageData(w, h);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = 128 + 46 * (r()+r()+r()-1.5);
    pixels.data[i] = grain;
    pixels.data[i+1] = grain;
    pixels.data[i+2] = grain + 2;
    pixels.data[i+3] = 200;
  }
  c.putImageData(pixels,0,0);
  for (let i = 0; i < 16000; i++) {
    const x = r()*w, y = r()*h, angle = r()*6.28;
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(x+4*Math.cos(angle),y+3*Math.sin(angle));
    c.strokeStyle = r()<.56 ? '#fffde948' : '#2539554a';
    c.stroke();
  }
  const light = c.createRadialGradient(w*.45,h*.46,120,w*.44,h*.46,wide ? 920 : 1020);
  light.addColorStop(0,'#eff3ff00');
  light.addColorStop(.32,'#2d619900');
  light.addColorStop(.8,'#03276baa');
  light.addColorStop(1,'#04205ded');
  c.fillStyle = light;
  c.fillRect(0,0,w,h);
  return canvas;
}

function sketch(node) {
  const layers = node.group?.map(sketch);
  const path = node.path && new Path2D(node.path);
  return (c, at) => {
    const i = node.keys.findIndex(key => key[0] >= at);
    const end = node.keys[i] ?? node.keys.at(-1);
    const start = i > 0 ? node.keys[i - 1] : end;
    const k = start === end ? 1 : (at - start[0]) / (end[0] - start[0]);
    const [, x, y, sx, sy, turn, opacity] = end.map((v, j) => start[j] + k * (v - start[j]));
    if (!opacity) return;
    c.save();
    c.translate(x, y);
    c.rotate(turn * Math.PI / 180);
    c.scale(sx, sy);
    c.globalAlpha *= opacity;
    if (layers) for (const draw of layers) draw(c, at);
    if (node.fill) {
      c.fillStyle = node.fill;
      c.fill(path);
    }
    if (node.stroke) {
      c.lineWidth = node.pen ?? 4;
      c.strokeStyle = node.stroke;
      c.stroke(path);
    }
    c.restore();
  };
}

export async function paper(local, film, shots) {
  async function drawing(view) {
    const { group: [table, navy] } = await local('./drawing-' + view + '.json');
    const paint = sketch(table), cover = sketch(navy);
    let light;
    return (c,t) => {
      paint(c,t);
      light ??= paperLight(view);
      c.save();
      c.globalCompositeOperation = 'soft-light';
      c.globalAlpha = .86;
      c.drawImage(light, 0, 0);
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = .15;
      c.drawImage(light, 0, 0);
      c.restore();
      cover(c,t);
    };
  }
  const drawings = { portrait: await drawing('portrait'), landscape: await drawing('landscape') };
  const makers = { 1: freezer, 9: glance, 10: pour };
  const sources = shots.map(({ scene, start, end }) => {
    const [first, last] = film[scene - 1].shot;
    return { scene, start, end, first, last };
  });
  // Hold a single high-resolution set at a time. Seeking always uses the same seed.
  let active;
  return (c, view, at, scale = 1) => {
    const match = sources.find(({ first, last }) => at >= first && at < last);
    if (!match) return;
    const { scene, start, end, first, last } = match;
    const t = start === first && end === last ? at : start + (at - first) * (end - start) / (last - first);
    if (scene === 2) return drawings[view.name](c, t);
    if (active?.scene !== scene || active.view !== view || active.scale !== scale) {
      const shot = makers[scene]();
      shot.start(view.name === 'portrait', scale);
      active = { view, scene, shot, scale };
    }
    c.drawImage(active.shot.draw(t), 0, 0, view.width, view.height);
  };
}
