import { CROSS, GlassShape, LOOKS, PETALS } from '../dist/index.js';
const $ = (q) => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 700px)');
const SHAPES = {
  Petals: PETALS,
  Cross: CROSS,
  Heart: { path: 'M50 91C20 68 4 50 4 30C4 15 15 6 27 6C37 6 45 11 50 20C55 11 63 6 73 6C85 6 96 15 96 30C96 50 80 68 50 91Z', box: [4, 6, 92, 85] },
  Star: { path: 'M50 2C55 32 68 45 98 50C68 55 55 68 50 98C45 68 32 55 2 50C32 45 45 32 50 2Z', box: [2, 2, 96, 96] },
  Ring: { path: 'M50 4A46 46 0 1 1 49.9 4ZM50 27A23 23 0 1 0 50.1 27Z', box: [4, 4, 92, 92], rule: 'evenodd' },
  Bolt: { path: 'M60 2 16 56 45 56 36 98 84 40 54 40Z', box: [16, 2, 68, 96] },
};
let glass; const wide = () => (0.8 * innerWidth) / Math.min(innerWidth, innerHeight), fit = () => (small.matches ? 0.74 : 0.6), base = { fit: fit(), maxRatio: matchMedia('(pointer: coarse)').matches ? 1.75 : 2 };
try { glass = new GlassShape($('#glass'), { ...base, shape: PETALS }); } catch { $('#note').textContent = 'This browser cannot draw the glass. It needs WebGL 2.'; }
if (glass) {
  window.glass = glass; // to try things in the console: glass.set({ depth: 0.3 })
  const start = glass.get(); if (calm) glass.render(0); else glass.play(); small.addEventListener('change', () => glass.set({ fit: fit() }));
  const press = (box, one) => box.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b === one)));
  const shapes = $('#shapes'), use = (shape, name, one) => { const long = typeof shape === 'string' && shape.length > 2; glass.reset(); glass.set({ shape, turn: long ? [-8, 14, 2] : start.turn, depth: long ? 0.055 : start.depth, bevel: long ? 0.01 : start.bevel, sway: long ? 10 : start.sway, fit: long ? wide() : fit() }); $('#glass').setAttribute('aria-label', `${name}, made of coloured glass`); press(shapes, one); sync(); };
  for (const [name, shape] of Object.entries(SHAPES)) { const b = document.createElement('button'); b.textContent = name; b.setAttribute('aria-pressed', String(name === 'Petals')); b.onclick = () => use(shape, name, b); shapes.append(b); }
  const word = document.createElement('input'); word.type = 'text'; word.placeholder = 'Type a word'; word.maxLength = 14; word.ariaLabel = 'Type a word'; let late = 0; word.oninput = () => { clearTimeout(late); late = setTimeout(() => { if (word.value.trim()) use(word.value.trim(), word.value.trim(), null); }, 160); }; shapes.append(word);
  const file = document.createElement('label'); file.className = 'file'; file.innerHTML = 'Use your logo<input type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg">'; shapes.append(file);
  const load = async (one) => { if (!one) return; const url = URL.createObjectURL(one), image = new Image(); image.src = url; try { await image.decode(); if (!image.naturalWidth) throw 0; use({ image }, 'Your logo', null); $('#hint').textContent = 'Drag to turn it'; } catch { $('#hint').textContent = 'That file is not a picture. Try an SVG or PNG.'; } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); } };
  file.firstElementChild.onchange = (e) => { void load(e.target.files[0]); e.target.value = ''; }; addEventListener('dragover', (e) => e.preventDefault()); addEventListener('drop', (e) => { e.preventDefault(); void load(e.dataTransfer.files[0]); });
  const wear = (name) => glass.set({ glow: start.glow, ...LOOKS[name] });
  for (const [name, look] of Object.entries(LOOKS)) { const b = document.createElement('button'); const said = name === 'red' ? 'deep red' : name; b.ariaLabel = said; b.title = said; b.dataset.look = name; b.setAttribute('aria-pressed', String(name === 'violet')); b.innerHTML = `<span style="background:linear-gradient(135deg,${look.room[0]},${look.room[2]} 55%,${look.room[3]})"></span>`; b.onclick = () => { wear(name); press($('#looks'), b); sync(); }; $('#looks').append(b); }
  const LIST = [['depth', 'Thickness', 0.03, 0.5, 0.01], ['bevel', 'Round edges', 0.002, 0.07, 0.002], ['opacity', 'Solid', 0.25, 1, 0.01], ['glow', 'Light from the edges', 0, 1.6, 0.05], ['edge', 'Light on the right side', 0, 2, 0.05], ['reach', 'How far it reaches', 0.3, 2.5, 0.05], ['soft', 'Blur of the colours', 0, 8, 0.05], ['light', 'Brightness', 0.4, 2, 0.05], ['sway', 'Movement', 0, 40, 1]], panel = $('#panel'), rows = [];
  for (const [key, name, min, max, step] of LIST) { const l = document.createElement('label'), o = document.createElement('output'), i = document.createElement('input'); Object.assign(i, { type: 'range', min, max, step }); l.append(name, o, i); i.oninput = () => { glass.set({ [key]: +i.value }); o.textContent = i.value; }; panel.append(l); rows.push([key, i, o]); }
  const sync = () => { const now = glass.get(); for (const [key, i, o] of rows) { i.value = now[key]; o.textContent = String(+(+i.value).toFixed(3)); } }; sync();
  const back = document.createElement('button'); back.textContent = 'Reset';
  const copy = document.createElement('button'); copy.textContent = 'Copy settings'; copy.onclick = async () => { const { shape, maxRatio, ...now } = glass.get(); try { await navigator.clipboard.writeText(`const settings = ${JSON.stringify(now, null, 2)};`); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy was blocked'; } setTimeout(() => { copy.textContent = 'Copy settings'; }, 1600); }; back.onclick = () => { glass.set(Object.fromEntries(LIST.map(([k]) => [k, start[k]]))); wear($('#looks [aria-pressed=true]').dataset.look); glass.reset(); sync(); }; const acts = document.createElement('div'); acts.className = 'acts'; acts.append(copy, back); panel.append(acts);
  $('#tweak').onclick = () => { panel.hidden = !panel.hidden; $('#tweak').setAttribute('aria-expanded', String(!panel.hidden)); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) $('#tweak').click(); });
}
