// The games: step into the scenery of each one.
import { GAMES } from './content.js';
import { mascot } from './toys.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupWorlds($) {
  const root = $('worlds'), stage = $('stage'), motes = $('motes'), g = motes.getContext('2d');
  let current = null, host = null, bits = [], mx = 0, my = 0, sx = 0, sy = 0;

  const tabs = GAMES.map((w) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<img src="assets/logo-${w.id}.webp" alt="${w.name}">`;
    b.onclick = (e) => go(w.id, e); $('picker').append(b); return b;
  });

  function go(id, e) {
    if (id === current) return host?.poke();
    const w = GAMES.find((x) => x.id === id) || GAMES[0], first = !current, old = [...stage.children], oldHost = host;
    current = w.id;
    const el = document.createElement('div'); el.className = 'world';
    el.innerHTML = `<div class="back" style="background-image:url(assets/bg-${w.id}.webp)"></div><button type="button" class="char" aria-label="Poke the character"><canvas></canvas></button>`;
    const canvas = el.querySelector('canvas'); canvas.width = w.sheet.w; canvas.height = 640;
    stage.append(el); host = mascot(canvas, w.sheet); const mine = host; el.querySelector('.char').onclick = () => mine.poke();
    if (!first && !calm) {
      const x = e?.clientX || innerWidth / 2, y = e?.clientY || innerHeight / 2;
      el.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.77,0,.175,1)' })
        .finished.catch(() => {}).then(() => { old.forEach((o) => o.remove()); oldHost?.stop(); });
    } else { old.forEach((o) => o.remove()); oldHost?.stop(); }
    setTimeout(() => mine.poke(), first ? 350 : 500);
    $('g-logo').src = `assets/logo-${w.id}.webp`; $('g-logo').alt = w.name; $('g-text').textContent = w.text;
    if (!calm) $('g-logo').parentElement.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 420, delay: first ? 120 : 260, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' });
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', GAMES[i].id === w.id));
    const kind = w.motes, n = calm ? 0 : { petals: 34, snow: 110, confetti: 30, fireflies: 46 }[kind];
    bits = Array.from({ length: n }, () => ({ kind, x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.9, a: Math.random() * 7, c: Math.floor(Math.random() * 4) }));
  }
  root.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  const PETAL = ['#f39a1f', '#ee7b12', '#ffc04a', '#e4572e'], PAPER = ['#d8232a', '#f4ead2', '#2b9aa0', '#f2b632'];
  let last = performance.now();
  const tick = (t) => {
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); last = t;
    if (!root.seen) return;
    const W = root.clientWidth, H = root.clientHeight, s = t / 1000;
    if (motes.width !== W || motes.height !== H) { motes.width = W; motes.height = H; }
    if (!calm) {
      sx += (mx - sx) * 0.07; sy += (my - sy) * 0.07;
      for (const el of stage.children) { el.firstChild.style.transform = `scale(1.08) translate(${-sx * 2.4}%,${-sy * 2}%)`; el.lastChild.style.translate = `${-sx * 74}px ${-sy * 20}px`; }
    }
    g.clearRect(0, 0, W, H);
    for (const b of bits) {
      if (b.kind === 'fireflies') {
        const x = (b.x + Math.sin(s * 0.23 * b.z + b.a) * 0.05) * W - sx * 60 * b.z, y = (0.35 + b.y * 0.62 + Math.cos(s * 0.31 * b.z + b.a * 2) * 0.03) * H, o = 0.5 + 0.5 * Math.sin(s * 1.6 * b.z + b.a * 5), r = 9 * b.z;
        const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(214,255,120,${o})`); k.addColorStop(0.25, `rgba(150,240,60,${o * 0.5})`); k.addColorStop(1, 'rgba(120,240,40,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); continue;
      }
      b.y += dt * (b.kind === 'snow' ? 0.055 : 0.075) * b.z; b.x += dt * 0.012 * Math.sin(s * 0.7 + b.a);
      if (b.y > 1.04) { b.y = -0.04; b.x = Math.random(); }
      const x = b.x * W - sx * 80 * b.z, y = b.y * H;
      if (b.kind === 'snow') { g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * (b.z - 0.35)})`; g.beginPath(); g.arc(x, y, 3.2 * b.z, 0, 7); g.fill(); continue; }
      g.save(); g.translate(x, y); g.rotate(b.a + s * 0.9 * b.z); g.scale(1, Math.cos(s * 2 * b.z + b.a * 3)); g.fillStyle = (b.kind === 'petals' ? PETAL : PAPER)[b.c];
      if (b.kind === 'petals') { g.beginPath(); g.ellipse(0, 0, 11 * b.z, 6 * b.z, 0, 0, 7); g.fill(); } else g.fillRect(-6 * b.z, -4 * b.z, 12 * b.z, 8 * b.z);
      g.restore();
    }
  };
  requestAnimationFrame(tick);
  root.closest('dialog').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) go(GAMES[(GAMES.findIndex((w) => w.id === current) + d + GAMES.length) % GAMES.length].id); });
  return (id) => { if (id || !current) { if (id !== current) { current = null; stage.textContent = ''; host?.stop(); go(id || GAMES[0].id); } else host.poke(); } else host.poke(); };
}
