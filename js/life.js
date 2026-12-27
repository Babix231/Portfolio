// My life, played by the scroll. Every chapter is a poster on top of the last one, and a line sweeps across to uncover it.
// I am always at the same place on the poster, so the line changes my clothes, my hair and the country behind me.
import { LIFE, PHOTOS } from './content.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const FIRST = 2019, YEARS = 9, month = (d) => { const [y, m, day] = d.split('-').map(Number); return (y - FIRST) * 12 + m - 1 + ((day || 1) - 1) / 31; };
const CODE = `#include <unistd.h>

void my_putstr(char const *str)
{
    while (*str)
        write(1, str++, 1);
}

int main(void)
{
    my_putstr("Hello, Nancy\\n");
    return (0);
}`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

const SCENES = {
  school: () => `<img class="bag" data-src="assets/l-bag.webp" alt="">${[['#d11b28', '#fff', 'Sold'], ['#fff', '#171b3c', 'To let'], ['#1f46a8', '#f3ead2', 'Open house'], ['#171b3c', '#f0b72a', 'For sale']].map(([a, b, t], i) => `<div class="flyer f${i}" style="background:${a};color:${b}"><b>${t}</b><svg viewBox="0 0 100 70"><path fill="currentColor" d="${['M10 70V34L50 6l40 28v36H62V46H38v24z', 'M14 70V10h34v60zM54 70V28h32v42z', 'M4 70V40L30 18l26 22v30zM62 70V30h32v40z', 'M20 70V24h60v46zM12 20L50 0l38 20z'][i]}"/></svg></div>`).join('')}`,
  code: () => '<div class="laptop"><img data-src="assets/l-laptop.webp" alt=""><pre></pre></div>',
  badge: (c) => `<div class="badge"><img data-src="assets/l-badge.webp" alt=""><p><b>Sabri</b>${c.badge}<br>${c.word === 'Foyer' ? 'Foyer' : 'CACEIS'}</p></div>`,
  now: () => ['s-llama', 's-grump', 'o-cube', 'o-handheld', 's-dinky', 's-gorp'].map((n, i) => `<img class="pop p${i}" data-src="assets/${n}.webp" alt="">`).join(''),
};

export function setupLife(root) {
  const dialog = root.closest('dialog'), scene = root.querySelector('.scene'), ruler = root.querySelector('.ruler'), tape = ruler.querySelector('.tape'), tag = ruler.querySelector('.tag');
  const N = LIFE.length, unit = () => scene.clientHeight * 1.15;
  const posters = LIFE.map((c, i) => {
    const p = i ? el('section', 'poster') : root.querySelector('.poster'); p.style.cssText = `--bg:${c.bg};--ink:${c.ink};--big:${c.big};z-index:${i + 1}`;
    if (i) {
      const shot = c.photo && PHOTOS.find((x) => x.id === c.photo), me = c.cut && (c.cut[0] === 'me' ? '<img class="mirror" data-src="assets/me.webp" alt="Me, today">' : `<img class="cut" data-src="assets/l-${c.cut[0]}.webp" alt="Me in ${shot.where}" style="--h:${c.cut[1]};--x:${c.cut[2] * -100}%">`);
      p.innerHTML = `<div class="art"><p class="word" aria-hidden="true"><span>${c.word}</span></p>${shot ? `<img class="print" data-src="${shot.src}" alt="">` : ''}${c.scene === 'now' ? SCENES.now() + me : (me || '') + (c.scene ? SCENES[c.scene](c) : '')}${c.snow ? '<canvas class="flakes"></canvas>' : ''}</div><div class="told${shot ? ' slim' : ''}"><h2>${c.title}</h2><p>${c.text}</p>${c.mail ? '<p class="fine"><a href="mailto:sabri.ouadah@epitech.eu">sabri.ouadah@epitech.eu</a></p>' : ''}</div>`;
      scene.insertBefore(p, ruler);
    }
    const q = (s) => p.querySelector(s); return { c, p, art: q('.art'), word: q('.word'), span: q('.word span'), print: q('.print'), flyers: [...p.querySelectorAll('.flyer')], bag: q('.bag'), pre: q('pre'), badge: q('.badge'), pops: [...p.querySelectorAll('.pop')], snow: q('.flakes'), from: month(c.at), to: month(c.to || c.at), on: null };
  });
  root.style.setProperty('--n', N);
  for (let m = 0; m < YEARS * 12; m++) { const t = el('i', m % 12 ? '' : 'jan'); t.textContent = m % 12 ? MONTHS[m % 12] : FIRST + m / 12; tape.append(t); }
  for (const { c, from, to: read } of posters.slice(1)) { const to = c.end ? month(c.end) : read; const d = el('b', to > from ? 'span' : ''); d.style.left = `calc(${from} * var(--m))`; if (to > from) d.style.width = `calc(${to - from} * var(--m))`; tape.append(d); }

  // Words as wide as the screen, whatever their length
  const fit = () => { const W = scene.clientWidth, H = scene.clientHeight; for (const p of posters) if (p.span) { p.word.style.fontSize = '100px'; const w = p.span.offsetWidth; p.word.style.fontSize = Math.min((W * (W > H ? .97 : .94)) / w, (H * .58) / 100) * 100 + 'px'; } };
  let at = 0, last = 0, raf = 0, swing = 0, spin = 0, seen = 0, loaded = false; const flakes = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .4 + Math.random()]);
  const where = () => clamp(dialog.scrollTop / unit(), 0, N - 1);
  const wipe = (k, s) => { const t = clamp((s - (k - 1) - .24) / .52); return calm ? +(t > .5) : t; }; // how far poster k has come in
  const draw = (s, dt) => {
    let date = posters[0].from;
    posters.forEach((o, k) => {
      const inn = k ? wipe(k, s) : 1, out = k < N - 1 ? wipe(k + 1, s) : 0, on = inn > 0 && out < 1, d = clamp((s - k + .5)), live = clamp((s - k + .3) / .6);
      if (on !== o.on) { o.on = on; o.p.classList.toggle('off', !on); }
      if (inn > 0) date = k ? date + (o.from - date) * ease(inn) + (o.to - o.from) * (out > 0 || s > k ? clamp((s - k + .24) / .48) : clamp((s - k + .24) / .48)) : o.from;
      if (!on) { o.p.style.clipPath = 'inset(0 0 0 100%)'; return; }
      o.p.style.clipPath = inn < 1 ? `inset(0 0 0 ${((1 - ease(inn)) * 100).toFixed(2)}%)` : 'none';
      if (calm) { if (o.pre && !o.pre.textContent) o.pre.textContent = CODE; o.flyers.forEach((f) => { f.style.transform = ''; }); return; }
      if (o.word) o.word.style.transform = `translateX(${((.5 - d) * 5).toFixed(2)}vw)`;
      if (o.print) o.print.style.transform = `translateY(${((.5 - live) * 26).toFixed(1)}px) rotate(${(7 - live * 5).toFixed(2)}deg)`;
      o.flyers.forEach((f, i) => { const t = ease(clamp(live * 1.7 - i * .16)), a = [[-150, -30, -16], [-108, -118, 9], [104, -122, -8], [150, -22, 14]][i]; f.style.transform = `translate(${a[0] * t}%,${a[1] * t}%) rotate(${a[2] * t}deg) scale(${.3 + .7 * t})`; f.style.opacity = clamp(t * 6); });
      if (o.bag) o.bag.style.transform = `rotate(${Math.sin(live * 9) * 1.6 * (1 - live)}deg)`;
      if (o.pre) { const n = Math.floor(clamp((live - .12) / .62) * CODE.length); if (n !== o.n) { o.n = n; o.pre.textContent = CODE.slice(0, n) + '▮'; } }
      if (o.badge) o.badge.style.transform = `rotate(${swing.toFixed(2)}deg)`;
      o.pops.forEach((f, i) => { const t = clamp((s - k + .34 - i * .035) / .2), b = t < 1 ? 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 : 1; f.style.transform = `scale(${Math.max(0, b).toFixed(3)}) rotate(${((1 - t) * 40).toFixed(1)}deg)`; });
      if (o.snow) { const c = o.snow, W = c.clientWidth, H = c.clientHeight; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; for (const f of flakes) { f[1] += dt * .12 * f[2]; f[0] -= dt * (.03 * f[2] + spin * .02); g.beginPath(); g.arc((((f[0] % 1) + 1) % 1) * W, (f[1] % 1) * H, 1.4 + f[2] * 3, 0, 7); g.fill(); } }
    });
    tape.style.transform = `translate3d(calc(${(-date).toFixed(3)} * var(--m)),0,0)`;
    const m = Math.floor(date + .03), t = `${LONG[((m % 12) + 12) % 12]} ${FIRST + Math.floor(m / 12)}`; if (tag.textContent !== t) tag.textContent = t;
  };
  const tick = (now) => {
    raf = dialog.open ? requestAnimationFrame(tick) : 0; if (!raf) return;
    const dt = last ? clamp((now - last) / 1000, 0, .05) : 0, goal = where(), was = at; last = now;
    at = calm ? goal : at + (goal - at) * (1 - Math.exp(-11 * dt)); if (Math.abs(goal - at) < .0004) at = goal;
    const v = dt ? (at - was) / dt : 0; spin += ((-v * 26 - swing) * 38 - spin * 3.2) * dt; swing = clamp(swing + spin * dt, -16, 16);
    const still = at === was && Math.abs(spin) < .05 && Math.abs(swing) < .05 && seen === 2 && !(posters.some((o) => o.snow && o.on)); if (still) return;
    if (at === goal) seen = 2; else seen = 1; draw(at, dt);
  };
  const start = () => {
    if (!loaded) { loaded = true; for (const i of root.querySelectorAll('[data-src]')) i.src = i.dataset.src; }
    fit(); at = where(); last = 0; seen = 0; draw(at, 0); if (!raf) raf = requestAnimationFrame(tick);
  };
  addEventListener('resize', () => { if (dialog.open) { fit(); seen = 0; } });
  document.fonts?.ready.then(() => { if (dialog.open) fit(); });
  root.querySelector('.go').onclick = () => dialog.scrollTo({ top: unit(), behavior: calm ? 'instant' : 'smooth' });
  dialog.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d) return; e.preventDefault(); dialog.scrollTo({ top: clamp(Math.round(where()) + d, 0, N - 1) * unit(), behavior: calm ? 'instant' : 'smooth' }); });
  // Drag the ruler to travel in time
  let drag = null; ruler.addEventListener('pointerdown', (e) => { drag = [e.clientX, dialog.scrollTop]; ruler.setPointerCapture(e.pointerId); });
  ruler.addEventListener('pointermove', (e) => { if (drag) dialog.scrollTop = drag[1] - (e.clientX - drag[0]) * 2.4; }); for (const t of ['pointerup', 'pointercancel']) ruler.addEventListener(t, () => { drag = null; });
  return start;
}
