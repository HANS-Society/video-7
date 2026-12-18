// Isolated reference reel. The signed timing and the original drawings are the
// only inputs. There is no film upload, playback credit or review ID here.
import { layouts, displayCues } from './film.mjs';
import { prepareTitles } from './studio.mjs';

async function local(path) {
  const response = await fetch(path, { cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw Error('The local art folder is incomplete.');
  return response.json();
}

const one = selector => document.querySelector(selector);
const status = one('#status');
async function start() {
  const [source, opening, closing] = await Promise.all([
    local('../source/edit.json'), local('../design/opening.json'), local('../design/hans-signoff.json'),
    document.fonts.load('600 52px "Space Grotesk"'),
  ]);
  const film = source.scenes.map(({cut:[start,end],captions},i) => ({number:i+1,start,end,captions}));
  const samples = [...source.studio.paper];
  for (const {scene,start,end} of samples) film[scene-1].shot = [start,end];
  film[source.studio.still.reveal - 1].opening = opening;
  film.at(-1).closing = closing;
  samples.push({scene:film.length,start:closing.start,end:film.at(-1).end,label:'End card'});

  const views = layouts(source.format);
  const captions = new Map();
  for (const view of views) {
    const byScene = new Map();
    for (const scene of film) byScene.set(scene,displayCues(source,scene,view.name).map(cue=>({cue})));
    captions.set(view,{byScene});
  }
  const draw = await prepareTitles(film,local,views,captions);
  const canvas = one('canvas'), c = canvas.getContext('2d'), slider = one('input');
  const layoutButtons = document.querySelectorAll('[data-layout]');
  const positions = [];
  let frame = 0, request, view, lastShot;
  const stop = () => {
    if (request != null) cancelAnimationFrame(request);
    request = null;
    one('#play').textContent = 'Play';
  };
  for (const shot of samples) {
    const button = document.createElement('button');
    button.textContent = shot.label;
    const from = positions.length;
    button.onclick = () => { stop(); render(from); };
    one('#shots').appendChild(button);
    for (let f = Math.round(shot.start*30); f < Math.round(shot.end*30); f++) {
      positions.push({ button, at:f/30, scene:film[shot.scene-1] });
    }
  }
  function render(index, scale=1) {
    frame = index;
    const {button,at,scene} = positions[index];
    c.fillStyle = '#071027';
    c.fillRect(0,0,view.width,view.height);
    draw(c,view,at,scale);
    c.fillStyle = '#eef4ff';
    const wide = view.name === 'landscape';
    const base = wide ? 928 : 1700, step = wide ? 76 : 67;
    for (const {cue:[a,b,text,band]} of captions.get(view).byScene.get(scene)) {
      if (at<a || at>=b) continue;
      const lines = text.split('\n');
      const y = band === 'upper' ? view.height-base : band === 'lower first line' ? base-step/2 :
        band === 'lower second line' ? base+step/2 : base;
      lines.forEach((line,i) => c.fillText(line,view.width/2,y+(i-(lines.length-1)/2)*step));
    }
    if (lastShot !== button) {
      lastShot = button;
      for (const item of one('#shots').children) item.setAttribute('aria-pressed',String(item===button));
    }
    one('output').textContent = 'Scene '+scene.number+' · '+at.toFixed(2)+'s';
    slider.value = frame;
    return canvas;
  }
  function select(name) {
    stop();
    view = views.find(v=>v.name===name);
    for (const btn of layoutButtons) btn.setAttribute('aria-pressed',String(btn.dataset.layout===name));
    canvas.width=view.width;
    canvas.height=view.height;
    canvas.setAttribute('aria-label',name+' art reference');
    c.textAlign='center';
    c.textBaseline='middle';
    c.lineCap=c.lineJoin='round';
    c.font='600 '+(name==='landscape'?64:52)+'px "Space Grotesk",sans-serif';
    render(frame);
  }
  for (const btn of layoutButtons) btn.onclick=()=>select(btn.dataset.layout);
  slider.max=positions.length-1;
  slider.oninput=()=>{stop();render(slider.valueAsNumber);};
  one('#play').onclick=()=>{
    if (request!=null) {stop();render(frame);return;}
    if (frame===positions.length-1) frame=0;
    const first=frame;
    let start;
    function tick(now) {
      start ??= now;
      const next=Math.min(first+Math.floor((now-start)*.03),positions.length-1);
      if (next===positions.length-1) {stop();render(next);return;}
      if (frame!==next) render(next,.5);
      request=requestAnimationFrame(tick);
    }
    one('#play').textContent='Pause';
    request=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop(); });
  one('#layouts').hidden=false;
  select('portrait');
  slider.disabled=one('#play').disabled=false;
  status.textContent='HANS Studio · Five silent excerpts · Original timings';
}

start().catch(e=>{status.textContent='Preview unavailable. '+e.message;});
