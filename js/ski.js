// An endless slope: jump, hold to flip, land on your skis.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Day, end of the day, night. Then day again
const LIGHT = [
  { top: '#2c74d6', low: '#d8ecff', far: ['#bcd5f2', '#92b4e0'], near: ['#eef5ff', '#a5c1e8'], snow: '#ffffff', deep: '#c9dcf6', tree: '#24476b' },
  { top: '#4a3a8c', low: '#ffb27c', far: ['#e79a94', '#9d6ea4'], near: ['#ffd9bd', '#a87fae'], snow: '#fff0e4', deep: '#c9a3c4', tree: '#3a2c5e' },
  { top: '#0d1638', low: '#3d5a9c', far: ['#3f5a94', '#2c4276'], near: ['#7f9bd0', '#435f9b'], snow: '#c9d9f7', deep: '#6c87bf', tree: '#131f42' },
].map((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v.map(hex) : hex(v)])));

export function setupSki(canvas, out) {
  const g = canvas.getContext('2d'), GAP = 1500, SLOPE = 0.24;
  const kick = (x) => { let y = 0; for (const k of [Math.floor(x / GAP), Math.floor(x / GAP) + 1]) { if (k < 1) continue; const at = k * GAP + rnd(k) * 420, up = 62 + rnd(k + 50) * 58, d = x - at; if (d > -230 && d <= 0) y -= up * ((d + 230) / 230) ** 2; else if (d > 0 && d < 54) y -= up * (1 - d / 54) ** 2; } return y; };
  const ground = (x) => x * SLOPE + Math.sin(x * 0.0031) * 74 + Math.sin(x * 0.0073 + 1.3) * 24 + kick(x);
  const steep = (x) => Math.atan2(ground(x + 5) - ground(x - 5), 10);
  let s, track = [], snow = [], hold = false, demo = true, best = 0, shout = { t: 0, text: '' }, time = 0, hush = 0;
  const reset = (x = 200) => { s = { x, y: ground(x), vx: 520, vy: 0, a: steep(x), w: 0, air: false, turn: 0, down: 0, squat: 0 }; track.push(null); };
  reset(); let score = 0;
  const puff = (n, x, y, vx, vy, big = 1) => { if (calm) n = Math.ceil(n / 4); for (let i = 0; i < n && snow.length < 420; i++) snow.push({ x: x + (Math.random() - .5) * 16, y: y - Math.random() * 6, vx: vx * Math.random() + (Math.random() - .5) * 90, vy: -vy * Math.random(), r: (1.5 + Math.random() * 4.5) * big, t: 0, l: .5 + Math.random() * .6 }); };
  const jump = () => { if (s.down || s.air) return; s.air = true; s.vy = Math.tan(steep(s.x)) * s.vx - 570; s.y -= 2; s.w = 0; s.turn = 0; puff(14, s.x, s.y, -60, 160); };
  const press = () => { if (demo) { demo = false; score = 0; out.score.textContent = '0'; hold = false; } hush = 0; if (!s.air) jump(); hold = true; };
  const say = (t) => { shout = { t: 1.7, text: t }; };

  const step = (dt) => {
    if (s.down) { s.down -= dt; s.x += s.vx * dt; s.vx *= Math.exp(-2.4 * dt); s.y = ground(s.x); s.a += s.vx * dt * .02; if (Math.random() < .7) puff(3, s.x, s.y, 40, 140, 1.4); if (s.down <= 0) { const x = s.x; reset(x); s.vx = 300; } return; }
    if (demo) { // plays by itself until someone takes over
      if (!s.air && kick(s.x + 6) < -48 && rnd(Math.floor(s.x / GAP)) < .75) jump(); // off the kickers
      let t = 0, y = s.y, vy = s.vy, x = s.x; if (s.air) while (y < ground(x) && t < 3) { t += .04; vy += 1150 * .04; y += vy * .04; x += s.vx * .04; }
      hold = s.air && Math.abs(s.turn) < 4.7 && (Math.abs(s.turn) > .6 || t > 1.05);
    }
    if (!s.air) {
      const a = steep(s.x); s.vx += (980 * Math.sin(a) * Math.cos(a) - (s.vx - 330) * .42) * dt; s.vx = clamp(s.vx, 300, 980);
      const from = Math.tan(a) * s.vx; s.x += s.vx * dt; const y = ground(s.x), fall = s.y + from * dt + .5 * 1150 * dt * dt;
      if (y - fall > 1.2 && from < 60) { s.air = true; s.vy = Math.min(from, 0) * 1.12 - 90; s.y = fall; s.w = 0; s.turn = 0; }
      else { s.y = y; s.a += (a - s.a) * (1 - Math.exp(-16 * dt)); s.squat *= Math.exp(-6 * dt); track.push([s.x, y]); if (Math.random() < s.vx / 900) puff(2, s.x - 24, s.y, -s.vx * .25, 70 + s.vx * .08); }
    } else {
      s.vy += 1150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const to = hold ? -7.8 : 0; s.w += (to - s.w) * (1 - Math.exp(-(hold ? 9 : 5) * dt));
      if (!hold) { const a = steep(s.x + s.vx * .15), d = Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a)); s.a += d * (1 - Math.exp(-3.4 * dt)); }
      s.a += s.w * dt; s.turn += s.w * dt; const y = ground(s.x);
      if (s.y >= y) {
        const a = steep(s.x), off = Math.abs(Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a))); s.y = y; s.air = false; const flips = Math.round(Math.abs(s.turn) / 6.283); hold = false;
        if (off > 1.2) { s.down = 1.35; canvas.falls = (canvas.falls || 0) + 1; s.vx *= .7; puff(70, s.x, y, 260, 420, 1.7); if (!demo) { say('Ouch'); score = 0; out.score.textContent = '0'; } }
        else { s.squat = 1; s.vx += 50 * flips; puff(26, s.x, y, -160, 220, 1.3); track.push(null); if (flips) { say(['', 'Backflip', 'Double backflip', 'Triple backflip', 'Quad. Really?'][Math.min(4, flips)]); if (!demo) { score += flips * flips; best = Math.max(best, score); out.score.textContent = score; out.best.textContent = best; } } }
      }
    }
  };

  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
  const pines = (x0, x1) => { const l = []; for (let k = Math.floor(x0 / 90); k < x1 / 90; k++) if (rnd(k * 3 + 7) < .4) l.push([k * 90 + rnd(k) * 60, 34 + rnd(k + 9) * 62, rnd(k + 4)]); return l; };
  const draw = () => {
    const W = canvas.width, H = canvas.height, z = Math.min(H / 900, 1.4 * W / 900) || 1, w = W / z, h = H / z, p = (time / 46) % 3, i = Math.floor(p), t = clamp((p - i - .55) / .45, 0, 1), A = LIGHT[i], B = LIGHT[(i + 1) % 3], c = (k, n) => (n === undefined ? mix(A[k], B[k], t) : mix(A[k][n], B[k][n], t));
    g.setTransform(z, 0, 0, z, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, h * .8); sky.addColorStop(0, c('top')); sky.addColorStop(1, c('low')); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const night = (i === 2 ? 1 - t : i === 1 ? t : 0); if (night > .05) { g.fillStyle = `rgba(255,255,255,${night * .8})`; for (let k = 0; k < 90; k++) g.fillRect(rnd(k) * w, rnd(k + 200) * h * .55, 1 + rnd(k + 9) * 1.6, 1 + rnd(k + 9) * 1.6); }
    const cx = s.x - w * (w < 700 ? .3 : .42), cy = lerp(ground(s.x), s.y, .55) - h * .64;
    const range = (key, par, base, size, gap) => { const off = cx * par; for (let k = Math.floor(off / gap) - 2; k < (off + w) / gap + 2; k++) { const x = k * gap + rnd(k + size) * gap * .5 - off, tall = size * (.55 + rnd(k * 7 + size) * .75), y = base - tall, l = tall * (.75 + rnd(k + 3) * .35), r = tall * (.8 + rnd(k + 5) * .4), m = tall * .16;
      g.fillStyle = c(key, 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x - l, base + 60); g.lineTo(x + m, base + 60); g.lineTo(x - m * .6, y + tall * .62); g.lineTo(x + m * .9, y + tall * .34); g.fill();
      g.fillStyle = c(key, 1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + m * .9, y + tall * .34); g.lineTo(x - m * .6, y + tall * .62); g.lineTo(x + m, base + 60); g.lineTo(x + r, base + 60); g.fill(); } };
    range('far', .035, h * .6, h * .4, h * .27); const haze = g.createLinearGradient(0, h * .32, 0, h * .66); haze.addColorStop(0, 'rgba(255,255,255,0)'); haze.addColorStop(1, c('low')); g.globalAlpha = .75; g.fillStyle = haze; g.fillRect(0, h * .3, w, h * .5); g.globalAlpha = 1; range('near', .1, h * .82, h * .36, h * .36); g.fillStyle = c('near', 1); g.fillRect(0, h * .82 + 58, w, h);
    g.save(); g.translate(-cx, -cy);
    for (const [x, tall, v] of pines(cx - 60, cx + w + 60)) { const y = ground(x) + 5, k = tall; g.fillStyle = c('tree'); g.globalAlpha = .75 + v * .25; for (let n = 0; n < 3; n++) { g.beginPath(); g.moveTo(x, y - k * (1.35 - n * .3)); g.lineTo(x - k * (.18 + n * .1), y - k * (.72 - n * .3)); g.lineTo(x + k * (.18 + n * .1), y - k * (.72 - n * .3)); g.fill(); } g.fillRect(x - 2, y - k * .2, 4, k * .2); } g.globalAlpha = 1;
    const line = () => { g.beginPath(); g.moveTo(cx - 20, ground(cx - 20)); for (let x = cx - 10; x < cx + w + 20; x += 9) g.lineTo(x, ground(x)); };
    line(); g.lineTo(cx + w + 20, cy + h + 20); g.lineTo(cx - 20, cy + h + 20); const f = g.createLinearGradient(0, cy + h * .55, 0, cy + h); f.addColorStop(0, c('snow')); f.addColorStop(1, c('deep')); g.fillStyle = f; g.fill();
    g.strokeStyle = c('deep'); g.lineWidth = 3.5; g.beginPath(); let pen = false; for (const q of track) { if (!q) { pen = false; continue; } if (pen) g.lineTo(q[0], q[1] + 2.5); else g.moveTo(q[0], q[1] + 2.5); pen = true; } g.stroke();
    while (track.length && (!track[0] || track[0][0] < cx - 60)) track.shift();
    if (s.air) { const d = ground(s.x) - s.y, k = clamp(1 - d / 420, .25, 1); g.fillStyle = `rgba(20,40,90,${.2 * k})`; g.save(); g.translate(s.x, ground(s.x) + 2); g.rotate(steep(s.x)); g.beginPath(); g.ellipse(0, 0, 40 * k, 5 * k, 0, 0, 7); g.fill(); g.restore(); }
    skier();
    g.fillStyle = '#fff'; for (const q of snow) { g.globalAlpha = clamp(1 - q.t / q.l, 0, 1) * .92; g.beginPath(); g.arc(q.x, q.y, q.r * (1 + q.t), 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
    if (shout.t > 0) { const k = clamp(shout.t / .5, 0, 1), up = (1.7 - shout.t) * 26; g.globalAlpha = k; g.font = `700 ${w < 700 ? 44 : 64}px RC, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#d11b28'; g.fillText(shout.text, clamp(s.x - cx, 210, w - 210), s.y - cy - 160 - up); g.globalAlpha = 1; }
  };
  const skier = () => {
    const q = s.squat * 9 + (s.air && hold ? 9 : 0) + 3, wind = time * 13; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.scale(1.5, 1.5); g.lineCap = 'round'; g.lineJoin = 'round';
    const L = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.stroke(); };
    for (const [d, c] of [[-4, '#8f1019'], [0, '#e02430']]) { g.strokeStyle = c; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-38 + d, -7); g.quadraticCurveTo(-32 + d, -2, -24 + d, -2 + d * .4); g.lineTo(26 + d, -2 + d * .4); g.quadraticCurveTo(35 + d, -2, 41 + d, -9); g.stroke(); }
    const hip = [-7, -27 + q], knee = [9, -18 + q * .5], neck = [5, -53 + q * 1.5];
    L('#10142b', 9, [-1, -5], [knee[0] - 4, knee[1]], [hip[0] - 1, hip[1]]); L('#1d2447', 10, [3, -5], knee, hip); L('#0c0d14', 9, [-4, -5], [6, -5]);
    L('#5d6478', 2, [17, -38 + q], [-16, -14 + q * .5]); L('#1c2550', 19, hip, neck); L('#d11b28', 5, [hip[0] + 7, hip[1] - 2], [neck[0] + 6, neck[1] + 5]); L('#28336b', 8, [neck[0], neck[1] + 5], [10, -39 + q * 1.2], [19, -40 + q]); L('#0c0d14', 7, [19, -40 + q], [20, -40 + q]);
    const hx = neck[0] + 4, hy = neck[1] - 12; g.strokeStyle = '#1a1412'; g.lineWidth = 5; for (let n = 0; n < 4; n++) { const v = Math.sin(wind + n * 1.3) * 3; g.beginPath(); g.moveTo(hx - 4, hy + n * 2); g.quadraticCurveTo(hx - 13, hy + 5 + n * 3 + v, hx - 20 - n * 1.5, hy + 5 + n * 5 - v); g.stroke(); }
    g.fillStyle = '#c98f6b'; g.beginPath(); g.arc(hx, hy, 9, 0, 7); g.fill(); g.fillStyle = '#1a1412'; g.beginPath(); g.arc(hx + 1, hy + 3, 7.6, .1, 2.6); g.fill(); g.fillStyle = '#111218'; g.beginPath(); g.arc(hx - .5, hy - 2.5, 10, 3.05, 6.35); g.fill(); g.fillRect(hx - 10.5, hy - 4.5, 20.5, 4); g.fillStyle = '#f0a63a'; g.fillRect(hx + 1, hy - 4, 4, 3.4); L('#0b0c12', 5.5, [hx + 3, hy + 1.6], [hx + 9, hy + 1.6]); L('#f5b13d', 2.5, [hx + 5, hy + 1.2], [hx + 9, hy + 1.2]);
    g.restore();
  };

  const dialog = canvas.closest('dialog');
  dialog.addEventListener('pointerdown', (e) => { if (!e.target.closest('button,a')) { e.preventDefault(); press(); } });
  addEventListener('pointerup', () => { if (!demo) hold = false; }); addEventListener('pointercancel', () => { if (!demo) hold = false; });
  dialog.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); } });
  dialog.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); hold = false; } });
  let last = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!canvas.seen) { last = 0; return; }
    const dt = last ? clamp((now - last) / 1000, 0, .05) : 0; last = now;
    const W = canvas.clientWidth, H = canvas.clientHeight, px = Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (W * H))), cw = Math.round(W * px), ch = Math.round(H * px); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    if (!(calm && demo)) { time += dt; if (!demo && !hold && (hush += dt) > 14) demo = true; for (let i = 0; i < 2; i++) step(dt / 2); }
    shout.t -= dt; for (const q of snow) { q.t += dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } snow = snow.filter((q) => q.t < q.l);
    draw();
  };
  requestAnimationFrame(tick);
}
