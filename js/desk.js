// The desk: things you can pick up, throw and open.
import { THINGS, PHOTOS } from './content.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupDesk(root, open) {
  const desk = root.parentElement;
  let top = 1;
  const pic = (cls, src) => `<div class="in ${cls}"><img src="${src}" alt="" draggable="false"></div>`;
  const items = THINGS.map((t, n) => {
    const photo = t.photo && PHOTOS.find((p) => p.id === t.photo);
    const el = document.createElement(t.plush ? 'button' : 'a'), id = photo ? 'places' : t.open;
    el.className = 'thing' + (t.sleeve ? ' waiting' : t.plush ? ' plush' : ''); if (id) el.href = '#' + id; if (t.wear) el.dataset.wear = t.wear;
    const name = photo ? photo.where : t.name;
    el.setAttribute('aria-label', name);
    const inner = photo ? pic('print', photo.src) : t.print ? pic('print', t.print)
      : t.sleeve ? '<div class="in jacket"></div>' : t.plush ? '<div class="in"><img src="assets/frog.webp" alt="" draggable="false"><img src="assets/frog-mad.webp" alt="" draggable="false"></div>'
      : `<img class="in" src="assets/${t.img}.webp" alt="" draggable="false">`;
    el.innerHTML = `${inner}<span></span>`; el.lastChild.textContent = name;
    if (!calm) el.firstChild.style.animation = `land .5s cubic-bezier(.23,1,.32,1) ${n * 38}ms backwards`;
    root.append(el);
    const it = { t, el, x: 0, y: 0, r: 0, dx: 0, dy: 0, vx: 0, vy: 0, spin: 0, raf: 0 };
    let from = null, moved = false, last = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      cancelAnimationFrame(it.raf); it.vx = it.vy = 0;
      from = { x: e.clientX - it.dx, y: e.clientY - it.dy, sx: e.clientX, sy: e.clientY }; moved = false; last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      el.style.zIndex = ++top;
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!from) return;
      if (!moved && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 5) return;
      if (!moved) { moved = true; el.classList.add('held'); el.setPointerCapture(e.pointerId); }
      const dt = Math.max(1, e.timeStamp - last.t);
      it.vx = it.vx * 0.6 + ((e.clientX - last.x) / dt) * 0.4; it.vy = it.vy * 0.6 + ((e.clientY - last.y) / dt) * 0.4;
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      it.dx = e.clientX - from.x; it.dy = e.clientY - from.y; put(it);
    });
    const end = (e) => {
      if (!from) return;
      from = null; el.classList.remove('held');
      if (moved && !calm && e.timeStamp - last.t < 60) slide(it);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { e.preventDefault(); if (moved) moved = false; else if (t.plush) api.poke?.(); else open(id, el, photo ? photo.id : t.arg); });
    return it;
  });
  const put = (it) => { it.el.style.transform = `translate(${it.x + it.dx}px,${it.y + it.dy}px) rotate(${it.r + it.spin}deg)`; };
  // Let go while moving and it slides, turning a little, off the edges and back
  const slide = (it) => {
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(32, now - last); last = now;
      const f = Math.exp(-dt / 260); it.vx *= f; it.vy *= f;
      it.dx += it.vx * dt; it.dy += it.vy * dt; it.spin += it.vx * dt * 0.035;
      const w = it.el.offsetWidth, h = it.el.offsetHeight, cx = it.x + it.dx + w / 2, cy = it.y + it.dy + h / 2;
      if ((cx < 0 && it.vx < 0) || (cx > desk.clientWidth && it.vx > 0)) it.vx *= -0.5;
      if ((cy < 0 && it.vy < 0) || (cy > desk.clientHeight && it.vy > 0)) it.vy *= -0.5;
      put(it);
      if (Math.hypot(it.vx, it.vy) > 0.01) it.raf = requestAnimationFrame(step);
    };
    it.raf = requestAnimationFrame(step);
  };
  let was = null;
  const layout = () => {
    const W = desk.clientWidth, H = desk.clientHeight, tall = innerWidth <= innerHeight, u = tall ? W / 100 : Math.min(W / 100, (H * 1.72) / 100);
    for (const it of items) {
      const p = tall ? it.t.tall : it.t.wide;
      it.el.style.display = p ? '' : 'none';
      if (!p) continue;
      if (was !== tall) it.dx = it.dy = it.spin = 0;
      it.x = (p[0] / 100) * W; it.y = (p[1] / 100) * H; it.r = p[3]; it.el.style.width = p[2] * u + 'px'; it.el.style.setProperty('--r', p[3] + 'deg');
      it.el.classList.toggle('up', p[1] > 60);
      put(it);
    }
    was = tall;
  };
  new ResizeObserver(layout).observe(desk); layout();

  const api = {
    root, frog: root.querySelector('.plush'), poke: null,
    // Everything gets pushed away from a point
    shove(x, y) {
      for (const it of items) {
        if (it.t.plush || !it.el.offsetWidth) continue;
        const cx = it.x + it.dx + it.el.offsetWidth / 2 - x, cy = it.y + it.dy + it.el.offsetHeight / 2 - y, d = Math.hypot(cx, cy) || 1, f = 2.6 * Math.exp(-d / 900);
        cancelAnimationFrame(it.raf); it.vx = (cx / d) * f; it.vy = (cy / d) * f - 0.2; slide(it);
      }
    },
    // And comes back to its place
    tidy() {
      const t0 = performance.now(), from = items.map((it) => { cancelAnimationFrame(it.raf); return [it.dx, it.dy, it.spin]; });
      const step = (now) => { const p = Math.min(1, Math.max(0, (now - t0) / 1000)), k = 1 - (p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2); items.forEach((it, i) => { [it.dx, it.dy, it.spin] = from[i].map((v) => v * k); put(it); }); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
  };
  return api;
}
