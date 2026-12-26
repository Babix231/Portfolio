// The desk: things you can pick up, move and open.
import { THINGS, PHOTOS } from './content.js';

export function setupDesk(root, openPhoto) {
  const desk = root.parentElement;
  let top = 1;
  const items = THINGS.map((t) => {
    const photo = t.photo && PHOTOS.find((p) => p.id === t.photo);
    const el = document.createElement(t.to ? 'a' : 'button');
    el.className = 'thing';
    if (t.to) el.href = '#' + t.to; else el.type = 'button';
    const name = photo ? photo.where : t.name;
    el.setAttribute('aria-label', name);
    const inner = photo ? `<div class="in print"><img src="${photo.src}" alt="" draggable="false"></div>`
      : t.phone ? `<div class="in handy"><img src="${t.phone}" alt="" draggable="false"></div>`
      : `<img class="in" src="assets/${t.img}.webp" alt="" draggable="false">`;
    el.innerHTML = `${inner}<span></span>`;
    el.lastChild.textContent = name;
    root.append(el);
    const it = { t, el, x: 0, y: 0, r: 0, dx: 0, dy: 0 };
    let from = null, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      from = { x: e.clientX - it.dx, y: e.clientY - it.dy, sx: e.clientX, sy: e.clientY }; moved = false;
      el.style.zIndex = ++top;
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      if (!moved && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 5) return;
      if (!moved) { moved = true; el.classList.add('held'); el.setPointerCapture(e.pointerId); }
      it.dx = e.clientX - from.x; it.dy = e.clientY - from.y; put(it);
    });
    const end = () => { from = null; el.classList.remove('held'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } else if (photo) openPhoto(photo); });
    return it;
  });
  const put = (it) => { it.el.style.transform = `translate(${it.x + it.dx}px,${it.y + it.dy}px) rotate(${it.r}deg)`; };
  let was = null;
  const layout = () => {
    const W = desk.clientWidth, H = desk.clientHeight, tall = innerWidth <= innerHeight, u = tall ? W / 100 : Math.min(W / 100, (H * 1.72) / 100);
    for (const it of items) {
      const p = tall ? it.t.tall : it.t.wide;
      it.el.hidden = !p; it.el.style.display = p ? '' : 'none';
      if (!p) continue;
      if (was !== tall) it.dx = it.dy = 0;
      it.x = (p[0] / 100) * W; it.y = (p[1] / 100) * H; it.r = p[3]; it.el.style.width = p[2] * u + 'px'; it.el.style.setProperty('--r', p[3] + 'deg');
      it.el.classList.toggle('up', p[1] > 60);
      put(it);
    }
    was = tall;
  };
  new ResizeObserver(layout).observe(desk); layout();
}
