import { PHOTOS, GAMES } from './content.js';
import { setupDesk } from './desk.js';
import { mascot, snake, raytracer } from './toys.js';
import { player } from './player.js';

const $ = (id) => document.getElementById(id);

// Photos, larger
const dialog = $('photo');
const openPhoto = (p) => {
  const i = dialog.querySelector('img'); i.src = p.src; i.alt = p.where;
  dialog.querySelector('p').textContent = `${p.where}, ${p.when}`;
  dialog.showModal();
};
dialog.addEventListener('click', () => dialog.close());

setupDesk($('things'), openPhoto);

// Things only run while they are on screen
const watch = (el, first) => {
  let done = false; el.seen = false;
  new IntersectionObserver(([e]) => { el.seen = e.isIntersecting; if (el.seen && !done) { done = true; first?.(); } }, { rootMargin: '80px' }).observe(el);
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
const pause = player($('deck'), $('crate'), $('now'));
new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); }).observe($('deck'));

for (const p of PHOTOS) {
  const b = document.createElement('button'); b.type = 'button';
  b.innerHTML = `<img src="${p.src}" alt="" loading="lazy" style="aspect-ratio:${p.r}"><p></p>`;
  b.lastChild.textContent = `${p.where}, ${p.when}`;
  b.onclick = () => openPhoto(p); $('strip').append(b);
}
