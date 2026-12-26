import { PHOTOS, GAMES } from './content.js';
import { setupDesk } from './desk.js';
import { setupViews } from './views.js';
import { mascot, snake, raytracer } from './toys.js';
import { setupPlayer } from './player.js';

const $ = (id) => document.getElementById(id);
const views = setupViews();

setupDesk($('things'), (id, e, photo) => {
  views.open(id, e);
  if (photo) requestAnimationFrame(() => requestAnimationFrame(() => $('p-' + photo.id).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' })));
});

// Things only run while they are on screen
const watch = (el, first) => {
  let done = false; el.seen = false;
  new IntersectionObserver(([e]) => { el.seen = e.isIntersecting; if (el.seen && !done) { done = true; first?.(); } }).observe(el);
};

for (const g of GAMES) {
  const b = document.createElement('button');
  b.type = 'button'; b.style.backgroundImage = `url(assets/bg-${g.id}.webp)`;
  b.innerHTML = `<img src="assets/logo-${g.id}.webp" alt="${g.name}" loading="lazy"><canvas></canvas>`;
  $('cast').append(b);
  watch(b, () => mascot(b.querySelector('canvas'), g.sheet, b));
}

watch($('arm3d'), () => import('./arm3d.js').then((m) => m.armViewer($('arm3d'), $('joints'))).catch((e) => {
  console.error(e); $('arm3d').hidden = true; $('joints').textContent = 'The 3D view could not start on this device.';
}));
watch($('snake')); snake($('snake'), $('pad'));
watch($('rays')); raytracer($('rays'), $('passes'));

for (const p of PHOTOS) {
  const f = document.createElement('figure'); f.id = 'p-' + p.id;
  f.innerHTML = `<img src="${p.src}" alt="" loading="lazy" style="aspect-ratio:${p.r}"><figcaption></figcaption>`;
  f.lastChild.textContent = `${p.where}, ${p.when}`;
  $('strip').append(f);
}

setupPlayer();
views.start();
