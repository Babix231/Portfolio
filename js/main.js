import { setupDesk } from './desk.js';
import { setupPlush } from './plush.js';
import { setupViews } from './views.js';
import { setupPlayer } from './player.js';
import { setupWorlds } from './worlds.js';
import { setupTrip } from './globe.js';
import { setupSki } from './ski.js';
import { setupName } from './name.js';
import { setupLife } from './life.js';
import { snake } from './toys.js';
import { tracer } from './tracer.js';

const $ = (id) => document.getElementById(id);

// Things only run while they are on screen
const watch = (el, first) => {
  let done = false; el.seen = false;
  new IntersectionObserver(([e]) => { el.seen = e.isIntersecting; if (el.seen && !done) { done = true; first?.(); } }).observe(el);
};

let world, trip, life;
const views = setupViews((id, arg) => { if (id === 'games') world(arg); if (id === 'places') trip.show(arg); if (id === 'about') life(); });
const desk = setupDesk($('things'), views.open);
desk.poke = setupPlush(desk.frog, desk);
setupPlayer();
world = setupWorlds($); trip = setupTrip($); life = setupLife(document.querySelector('.life'));
watch($('app')); watch($('worlds'));
watch($('globe'), () => trip.start().catch((e) => { console.error(e); $('globe').hidden = true; }));
watch($('arm3d'), () => import('./arm3d.js').then((m) => m.armViewer($('arm3d'), $('joints'), $('apart'))).catch((e) => {
  console.error(e); $('arm3d').hidden = $('apart').hidden = true; $('joints').textContent = 'The 3D view could not start on this device.';
}));
// The ray tracer gets ready while you are still at the desk, so it opens already lit
let lit = false;
const light = () => {
  if (lit) return; lit = true;
  let ok = false; try { ok = tracer($('rays'), { note: $('passes'), mats: $('mats'), sun: $('sun') }); } catch (e) { console.error(e); }
  if (!ok) $('passes').textContent = 'This graphics card can’t run it';
};
watch($('rays'), light);
addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(light), 1200));

// Snake: the whole room takes the look of the renderer
const skins = [];
const game = snake($('snake'), $('pad'), (i) => { $('arcade').dataset.skin = i; skins.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); });
game.names.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = n; b.setAttribute('aria-pressed', i === 1); b.onclick = () => game.setSkin(i); skins.push(b); $('skins').append(b); });
watch($('snake'));
watch($('ski'), () => setupSki($('ski'), { score: $('k-score'), best: $('k-best') }));
setupName(document.querySelector('.poster .name'));
$('arcade').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { $('arcade').style.setProperty('--tx', (0.5 - e.clientY / innerHeight) * 9 + 'deg'); $('arcade').style.setProperty('--ty', (e.clientX / innerWidth - 0.3) * 13 + 'deg'); } });

// Headphones and glasses go on your head before they open their world
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) import('./wear.js').then(({ setupWear }) => { const w = setupWear(); if (!w) return; views.wear = w; setTimeout(() => (window.requestIdleCallback || setTimeout)(() => w.warm()), 2200); }).catch((e) => console.error(e));

views.start();
