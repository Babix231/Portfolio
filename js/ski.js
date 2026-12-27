// An endless slope drawn with letters. Jump, hold to flip, land on your skis.
// The hills are real curves; every frame they are written into a grid of characters, one row of text at a time.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const CW = 9, CH = 17, GAP = 1500, SLOPE = 0.24, ZONE = 13500; // one character, in world units; distance between kickers; length of a day
// Colours of the text: ink, middle, light, red, green, jacket, skin, lamp
const LIGHT = [
  { bg: '#f1f5fb', c: ['#171b3c', '#6176ab', '#8fa2cc', '#d11b28', '#1f6a55', '#2a46b0', '#a8663f', '#b06a00'] },
  { bg: '#f8cdb4', c: ['#38184a', '#8d4a78', '#bd7079', '#c0152f', '#4a3568', '#54329a', '#8a4527', '#a03c00'] },
  { bg: '#10163a', c: ['#eef2ff', '#8093d2', '#5766a8', '#ff6468', '#78bfa8', '#9fb3ff', '#e7ab84', '#ffcf6b'] },
];
const INK = 1, MID = 2, SOFT = 3, RED = 4, GREEN = 5, COAT = 6, SKIN = 7, LAMP = 8;
const art = (s) => s.split('\n').slice(1, -1);
const PINES = [String.raw`
  ^
 /^\
/^^^\
  |
`, String.raw`
   ^
  /*\
 /^^^\
  /^\
 /^^*\
/^*^^^\
   |
`, String.raw`
     ^
    /^\
   /*^^\
    /^\
   /^^*\
  /^*^^^\
   /^^^\
  /^^^*^\
 /*^^^^^^\
/^^^*^^^*^\
    | |
`].map(art);
const HUT = art(String.raw`
     ____________
    /*  *   *  * \
   /_*____*_____*_\
    |  _   ___   |
    | |:| |   |  |
____|_____|__.|__|____
`), SNOWMAN = art(String.raw`
   _
  [_]
  ('>
\(  : )/
 (  :  )
`), YETI = [art(String.raw`
   .---.
  ( o o )
\_/  O  \_/
  |     |
  |_/ \_|
`), art(String.raw`
   .---.
\ ( o o ) /
 \/  O  \/
  |     |
  |_/ \_|
`)], SIGN = art(String.raw`
 _________
| BIG AIR >
|_________|
    | |
`), CHAIR = art(String.raw`
  |
  | o o
 _|_|_|
   ' '
`), CLOUDS = [art(String.raw`
     .--.
  .-(    ).
 (___.__)__)
`), art(String.raw`
        .--.
   .---(    )--.
  (             ).
 (___.___.____.__)
`)], MOON = art(String.raw`
   _.._
 .' .-'
/  /
|  |
\  '.___.'
 '._   _.'
`), SUN = art(String.raw`
      \  |  /
    '  .---.  '
 --  .'     '.  --
     |       |
 --  '.     .'  --
    .  '---'  .
      /  |  \
`);

export function setupSki(canvas, out) {
  const g = canvas.getContext('2d', { alpha: false }), stage = canvas.parentElement;
  const kick = (x) => { let y = 0; for (const k of [Math.floor(x / GAP), Math.floor(x / GAP) + 1]) { if (k < 1) continue; const at = k * GAP + rnd(k) * 420, up = 62 + rnd(k + 50) * 58, d = x - at; if (d > -230 && d <= 0) y -= up * ((d + 230) / 230) ** 2; else if (d > 0 && d < 54) y -= up * (1 - d / 54) ** 2; } return y; };
  const hill = (x) => x * SLOPE + Math.sin(x * 0.0031) * 74 + Math.sin(x * 0.0073 + 1.3) * 24, ground = (x) => hill(x) + kick(x);
  const steep = (x) => Math.atan2(ground(x + 5) - ground(x - 5), 10);

  // ---- the ride ----
  let s, snow = [], cut = [], hold = false, demo = true, score = 0, best = 0, shout = { t: 0 }, time = 0, hush = 0;
  try { best = +localStorage.getItem('ski') || 0; } catch { /* no storage */ } out.best.textContent = best;
  const reset = (x) => { s = { x, y: ground(x), vx: 520, vy: 0, a: steep(x), w: 0, air: false, turn: 0, down: 0, squat: 0 }; };
  reset(300);
  const puff = (n, x, y, vx, vy) => { if (calm) n = Math.ceil(n / 4); for (let i = 0; i < n && snow.length < 260; i++) snow.push({ x: x + (Math.random() - .5) * 20, y: y - Math.random() * 8, vx: vx * Math.random() + (Math.random() - .5) * 120, vy: -vy * Math.random(), t: 0, l: .45 + Math.random() * .7 }); };
  const jump = () => { if (s.down || s.air) return; s.air = true; s.vy = Math.tan(steep(s.x)) * s.vx - 570; s.y -= 2; s.w = 0; s.turn = 0; puff(12, s.x, s.y, -60, 200); };
  const press = () => { if (demo) { demo = false; score = 0; out.score.textContent = '0'; } hush = 0; if (!s.air) jump(); hold = true; };
  const say = (text, c = RED) => { shout = { t: 1.6, text, c, bits: letters(text) }; };
  const step = (dt) => {
    if (s.down > 0) { s.down -= dt; s.vx *= Math.exp(-2.4 * dt); s.x += s.vx * dt; s.y = ground(s.x); s.a += s.vx * dt * .02; if (Math.random() < .5) puff(2, s.x, s.y, 40, 160); if (s.down <= 0) { reset(s.x); s.vx = 300; } return; }
    if (demo) { // rides by itself until someone takes over
      if (!s.air && kick(s.x + 6) < -48 && rnd(Math.floor(s.x / GAP)) < .8) jump();
      let t = 0, y = s.y, vy = s.vy, x = s.x; if (s.air) while (y < ground(x) && t < 3) { t += .04; vy += 1150 * .04; y += vy * .04; x += s.vx * .04; }
      hold = s.air && Math.abs(s.turn) < 4.7 && (Math.abs(s.turn) > .6 || t > 1.05);
    }
    if (!s.air) {
      const a = steep(s.x); s.vx = clamp(s.vx + (980 * Math.sin(a) * Math.cos(a) - (s.vx - 330) * .42) * dt, 300, 980);
      const from = Math.tan(a) * s.vx; s.x += s.vx * dt; const y = ground(s.x), fall = s.y + from * dt + 575 * dt * dt;
      if (y - fall > 1.2 && from < 60) { s.air = true; s.vy = Math.min(from, 0) * 1.12 - 90; s.y = fall; s.w = 0; s.turn = 0; }
      else { s.y = y; s.a += (a - s.a) * (1 - Math.exp(-16 * dt)); s.squat *= Math.exp(-6 * dt); if (Math.random() < s.vx / 1500) puff(1, s.x - 40, s.y, -s.vx * .25, 90 + s.vx * .1); }
    } else {
      s.vy += 1150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.w += ((hold ? -7.8 : 0) - s.w) * (1 - Math.exp(-(hold ? 9 : 5) * dt));
      if (!hold) { const a = steep(s.x + s.vx * .15); s.a += Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a)) * (1 - Math.exp(-3.4 * dt)); }
      s.a += s.w * dt; s.turn += s.w * dt; const y = ground(s.x);
      if (s.y >= y) {
        const a = steep(s.x), off = Math.abs(Math.atan2(Math.sin(a - s.a), Math.cos(a - s.a))), flips = Math.round(Math.abs(s.turn) / 6.283); s.y = y; s.air = false; hold = false; cut.push([s.x, 1e9]);
        if (off > 1.2) { s.down = 1.35; s.vx *= .7; cut.pop(); puff(60, s.x, y, 260, 480); canvas.falls = (canvas.falls || 0) + 1; if (!demo) { say('ouch'); score = 0; out.score.textContent = '0'; } }
        else { s.squat = 1; s.vx += 50 * flips; puff(20, s.x, y, -160, 260); if (flips) { say(['', 'backflip', 'double', 'triple', 'quad?!'][Math.min(4, flips)]); if (!demo) { score += flips * flips; if (score > best) { best = score; try { localStorage.setItem('ski', best); } catch { /* no storage */ } } out.score.textContent = score; out.best.textContent = best; } } }
      }
      if (s.air && cut.length && cut[cut.length - 1][1] === 1e9) cut[cut.length - 1][1] = s.x;
    }
  };
  cut.push([s.x - 400, 1e9]);

  // ---- the page of text ----
  let cols = 0, rows = 0, ch, co, z = 1, blank = [];
  const put = (x, y, c, k) => { if (x >= 0 && y >= 0 && x < cols && y < rows) { const i = y * cols + x; ch[i] = c; co[i] = k; } };
  // Drawings: the inside of a line hides what is behind it
  const stamp = (a, x, y, k, pick) => { for (let j = 0; j < a.length; j++) { const l = a[j], from = l.search(/\S/); for (let i = from; i < l.length; i++) { const c = l[i]; put(x + i, y + j, c === ' ' ? 0 : c.charCodeAt(0), pick ? pick(c, i, j) : k); } } };
  const text = (t, x, y, k) => { for (let i = 0; i < t.length; i++) if (t[i] !== ' ') put(x + i, y, t.charCodeAt(i), k); };

  // Anything can become letters: cut it in cells of 2 x 3 zones and take the character with the closest shape
  const SW = 6, SH = 12, GLYPHS = '.\'`,-_=+~:;"^!/\\|()[]{}<>LJ7Tvxoczsnu0OCDQXSZUYVAHKNMWB8%#&$@'; let shapes = null;
  const zones = (d, at, w, get) => { const v = [0, 0, 0, 0, 0, 0]; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) v[(y >> 2) * 2 + (x > 2 ? 1 : 0)] += get(d, at + (y * w + x) * 4) / 12; return v; };
  const learn = () => {
    const c = document.createElement('canvas'); c.width = SW * GLYPHS.length; c.height = SH; const q = c.getContext('2d', { willReadFrequently: true }); q.font = `500 ${SW / .6}px Mono`; q.textBaseline = 'alphabetic'; q.fillStyle = '#000';
    [...GLYPHS].forEach((t, i) => q.fillText(t, i * SW, SH * .76)); const d = q.getImageData(0, 0, c.width, SH).data, all = [...GLYPHS].map((t, i) => zones(d, i * SW * 4, c.width, (a, k) => a[k + 3] / 255)), top = [0, 1, 2, 3, 4, 5].map((i) => Math.max(...all.map((v) => v[i])));
    shapes = all.map((v) => v.map((n, i) => n / (top[i] || 1)));
  };
  const nearest = (v) => { let b = 0, m = 1e9; for (let i = 0; i < shapes.length; i++) { let e = 0; const p = shapes[i]; for (let k = 0; k < 6; k++) e += (p[k] - v[k]) ** 2; if (e < m) { m = e; b = i; } } return GLYPHS.charCodeAt(b); };
  const pad = document.createElement('canvas'), pg = pad.getContext('2d', { willReadFrequently: true });
  const KEY = { [INK]: '#ff0000', [RED]: '#00ff00', [COAT]: '#0000ff', [SKIN]: '#ffff00', [LAMP]: '#ff00ff' };
  const FILL = { [INK]: 64, [RED]: 35, [COAT]: 37, [SKIN]: 58, [LAMP]: 61 }; // solid parts: @ # % : =
  const scan = (w, h, each) => { // reads the pad, cell by cell
    const d = pg.getImageData(0, 0, w * SW, h * SH).data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const at = (j * SH * w * SW + i * SW) * 4, v = zones(d, at, w * SW, (a, k) => a[k + 3] / 255), sum = v[0] + v[1] + v[2] + v[3] + v[4] + v[5]; if (sum < .3) continue;
      const n = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let y = 0; y < SH; y += 2) for (let x = 0; x < SW; x++) { const p = at + (y * w * SW + x) * 4; if (d[p + 3] < 90) continue; const r = d[p] > 127, gg = d[p + 1] > 127, b = d[p + 2] > 127; n[r && gg ? SKIN : r && b ? LAMP : r ? INK : gg ? RED : COAT] += r && b || gg ? 1.4 : 1; }
      const k = n.indexOf(Math.max(...n)); each(i, j, sum > 5.1 ? FILL[k] : nearest(v), k, sum);
    }
  };
  const letters = (t) => {
    const h = cols < 70 ? 7 : 10, size = h * SH * .92; pg.font = `500 ${size}px RC`; const w = Math.min(cols - 2, Math.ceil((pg.measureText(t).width * .86) / SW) + 1), l = []; pad.width = w * SW; pad.height = h * SH; pg.font = `500 ${size}px RC`; pg.fillStyle = KEY[RED]; pg.textBaseline = 'alphabetic'; pg.scale(.86, 1); pg.fillText(t, 0, h * SH * .76);
    scan(w, h, (i, j, c, k, sum) => { if (sum > 2.5) l.push([i, j, 35]); }); return { l, w, h };
  };
  const skier = (cx, cy) => {
    const w = 30, h = 18, K = 2.3, ox = Math.floor(s.x / CW) - 15, oy = Math.floor(s.y / CH) - 11; pad.width = w * SW; pad.height = h * SH;
    pg.setTransform(SW / CW, 0, 0, SH / CH, (s.x / CW - ox) * SW, (s.y / CH - oy) * SH); pg.rotate(s.a); pg.scale(K, K); pg.lineCap = 'round'; pg.lineJoin = 'round';
    const q = s.squat * 9 + (s.air && hold ? 9 : 0) + 3, L = (c, wd, ...p) => { pg.strokeStyle = KEY[c]; pg.lineWidth = wd; pg.beginPath(); p.forEach((v, i) => pg[i ? 'lineTo' : 'moveTo'](...v)); pg.stroke(); };
    const hip = [-7, -27 + q], knee = [9, -18 + q * .5], neck = [5, -53 + q * 1.5], hx = neck[0] + 4, hy = neck[1] - 12;
    L(RED, 4, [-40, -8], [-32, -2], [28, -2], [42, -10]); L(INK, 9, [3, -7], knee, hip); L(COAT, 18, hip, neck); L(RED, 5, [hip[0] + 8, hip[1] - 2], [neck[0] + 7, neck[1] + 5]); L(COAT, 7, [neck[0], neck[1] + 6], [12, -39 + q * 1.2], [23, -41 + q]); L(INK, 2.4, [23, -43 + q], [-20, -12 + q * .5]);
    for (let n = 0; n < 3; n++) { const v = Math.sin(time * 13 + n * 1.6) * 4; L(INK, 4.5, [hx - 5, hy + n * 3], [hx - 14, hy + 3 + n * 4 + v], [hx - 25, hy + 2 + n * 6 - v]); }
    pg.fillStyle = KEY[SKIN]; pg.beginPath(); pg.arc(hx + 1, hy + 1, 9.5, 0, 7); pg.fill(); pg.fillStyle = KEY[INK]; pg.beginPath(); pg.arc(hx, hy - 3, 11, Math.PI, 0); pg.fill(); L(LAMP, 5, [hx + 3, hy + 1.5], [hx + 11, hy + 1.5]); L(INK, 4, [hx - 1, hy + 9], [hx + 7, hy + 9]);
    pg.setTransform(1, 0, 0, 1, 0, 0); scan(w, h, (i, j, c, k) => put(ox + i - cx, oy + j - cy, c, k));
  };

  const line = (y0, y1, y2) => { const d = y2 - y0, f = y1 - Math.floor(y1); return d > .62 ? 92 : d < -.62 ? 47 : f < .3 ? 175 : f < .64 ? 45 : 95; }; // \ / ¯ - _
  // Mountains: one step of the slope is one character, so the edges stay clean
  const range = (par, camX, base, size, gap, wide, edge, shade) => {
    const off = Math.floor((camX * par) / CW), tops = [];
    for (let k = Math.floor(off / gap) - 3; k < (off + cols) / gap + 3; k++) tops.push([Math.round(k * gap + rnd(k + size) * gap * .6) - off, Math.round(size * (.5 + rnd(k * 7 + size) * .5)), k]);
    tops.sort((a, b) => a[1] - b[1]);
    for (const [px, tall, k] of tops) for (let j = 0; j < tall + 6; j++) {
      const y = base - tall + j, l = px - j * wide, r = px + 1 + j * wide, fold = px + Math.round((rnd(k * 31 + (j >> 2)) - .35) * Math.min(j, 9) + j * .22 * wide);
      for (let x = Math.max(0, l + 1); x < Math.min(cols, r); x++) { const dark = x > fold, h = rnd(x + off + (y + 400) * 733 + k); put(x, y, j < 2 ? 0 : dark ? (h < (j < tall * .4 ? .34 : .62) ? 58 : 46) : h > .985 ? 39 : 0, shade); }
      if (wide === 1) { put(l, y, 47, edge); put(r, y, 92, edge); } else { put(l, y, 46, edge); put(l + 1, y, 39, edge); put(r - 1, y, 39, edge); put(r, y, 46, edge); }
    }
  };
  const compose = (w, h) => {
    ch.fill(0); co.fill(0);
    const camX = s.x - w * (w < 700 ? .27 : .4), cx = Math.floor(camX / CW), cy = Math.floor((lerp(ground(s.x), s.y, .55) - h * .66) / CH), zone = Math.floor(s.x / ZONE) % 3, wx = (i) => (cx + i) * CW;
    for (let k = 0; k < cols; k++) { const y = Math.floor(rnd(k * 3.1) * rows * .55), lit = Math.floor((wx(k)) / ZONE) % 3; if (lit === 2 && rnd(k + 5) < .8) put(k, y, Math.sin(time * 2 + k) > .6 ? 43 : rnd(k + 2) < .3 ? 42 : 46, rnd(k) < .3 ? INK : MID); }
    if (zone === 2) stamp(MOON, Math.floor(cols * .76), 5, LAMP); else stamp(SUN, Math.floor(cols * (cols < 70 ? .5 : zone ? .68 : .74)), cols < 70 ? 14 : zone ? Math.floor(rows * .2) : 3, zone ? RED : LAMP);
    for (let k = 0; k < 4; k++) { const span = cols + 40, x = ((Math.floor(k * span * .27 + rnd(k) * 20 - (camX * .02) / CW - time * (.5 + k * .15)) % span) + span) % span - 20; stamp(CLOUDS[k % 2], x, 3 + Math.floor(rnd(k + 8) * rows * .16), SOFT); }
    const tall = Math.round(rows * .42); range(.035, camX, Math.floor(rows * .6), Math.round(tall * .9), Math.round(tall * 1.25), 2, MID, SOFT); range(.1, camX, Math.floor(rows * .88), Math.round(tall * 1.15), Math.round(tall * .95), 1, INK, SOFT);
    // The lift runs above the slope
    const rope = (x) => hill(x) - 395 + Math.abs(Math.sin((x * Math.PI) / 1080)) * -26;
    for (let i = 0; i < cols; i++) { const y = rope(wx(i)) / CH; put(i, Math.floor(y) - cy, line(rope(wx(i - .5)) / CH, y, rope(wx(i + .5)) / CH), MID); }
    for (let k = Math.floor(wx(0) / 1080); k <= wx(cols) / 1080; k++) { const i = Math.round((k * 1080) / CW) - cx, a = Math.floor(rope(k * 1080) / CH) - cy, b = Math.floor(ground(k * 1080) / CH) - cy; for (let y = a; y < b; y++) { put(i, y, 124, MID); put(i + 1, y, 124, MID); } text('[_oo_]', i - 2, a, INK); }
    for (let k = Math.floor((wx(0) + time * 60) / 430) - 1; k < (wx(cols) + time * 60) / 430 + 1; k++) { const x = k * 430 - time * 60, i = Math.floor(x / CW) - cx; stamp(rnd(k) < .6 ? CHAIR : CHAIR.map((l) => l.replace(/o/g, ' ')), i, Math.floor(rope(x) / CH) - cy + 1, MID, (c) => (c === 'o' ? (rnd(k + 3) < .5 ? RED : COAT) : MID)); }
    const stand = (a, x, k, pick) => { const half = Math.max(...a.map((l) => l.length)) >> 1, e = a.length > 4 && half > 8 ? half * CW : 0; stamp(a, Math.round(x / CW) - cx - half, Math.floor(Math.min(ground(x), ground(x - e * .6)) / CH) - cy - a.length + (e ? 1 : 0), k, pick); };
    for (let k = Math.floor(wx(-12) / 118); k < wx(cols + 12) / 118; k++) { const x = k * 118 + rnd(k) * 80; if (rnd(k * 3 + 7) < .46 && kick(x) > -4 && kick(x + 60) > -4 && kick(x + 260) > -4) stand(PINES[Math.floor(rnd(k + 9) * 3)], x, GREEN, (c) => (c === '*' ? SOFT : c === '|' ? MID : GREEN)); }
    for (let k = Math.max(1, Math.floor(wx(-30) / GAP)); k < wx(cols + 30) / GAP; k++) {
      const at = k * GAP + rnd(k) * 420; stand(SIGN, at - 300, INK, (c) => (/[A-Z>]/.test(c) ? RED : INK));
      const x = at + 560, what = k % 4; if (kick(x + 90) < -4) continue;
      if (what === 1) { stand(HUT, x, INK, (c, i, j) => (c === ':' ? LAMP : c === '*' ? SOFT : INK)); const i = Math.round(x / CW) - cx + 4, y = Math.floor(ground(x) / CH) - cy - 6; for (let n = 0; n < 7; n++) put(i + Math.round(Math.sin(time * 1.6 + n * .9) * n * .32) + (n >> 1), y - n, n < 2 ? 40 : n < 5 ? 126 : 39, MID); }
      else if (what === 3) stand(SNOWMAN, x, INK, (c) => (c === '>' ? LAMP : INK));
      else if (Math.floor(x / ZONE) % 3 === 2) stand(YETI[Math.floor(time * 3) % 2], x, INK, (c) => (c === 'O' ? RED : INK));
    }
    // The snow
    for (let i = 0; i < cols; i++) {
      const x = wx(i), g0 = ground(x), y = g0 / CH, r = Math.floor(y), on = x < s.x && cut.some(([a, b]) => x > a && x < b);
      for (let j = Math.max(0, r - cy); j < rows; j++) { const d = (j + cy) * CH - g0, n = rnd((cx + i) * 1.7 + (j + cy) * 311.3), wave = Math.abs(((d + Math.sin(x * .004 + d * .01) * 40) % 128) - 60) < 9; put(i, j, d < 20 ? 0 : wave && n < .55 ? 46 : n < .012 ? 42 : n < .05 ? 96 : n < .075 ? 44 : 0, SOFT); }
      const p = Math.floor(ground(x - CW) / CH); for (let y = p + 1; y < r; y++) put(i, y - cy, 92, INK);
      put(i, r - cy, on ? 61 : line(ground(x - CW / 2) / CH, y, ground(x + CW / 2) / CH), INK);
    }
    for (const [x0, y0, x1, y1] of blank) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(x, y, 0, 0);
    page.forEach((t, j) => text(t, lx, ly + j, j === 1 ? RED : INK));
    if (s.air) for (let i = -4; i < 5; i++) { const x = s.x + i * CW; put(Math.floor(x / CW) - cx, Math.floor(ground(x) / CH) - cy + 1, 58, MID); }
    if (s.vx > 560) for (let n = 0; n < 4; n++) { const i = Math.floor(s.x / CW) - cx - 15 - Math.floor(rnd(n + Math.floor(time * 9)) * 9), y = Math.floor(s.y / CH) - cy - 1 - n * 2; text('-'.repeat(3 + n), i, y, SOFT); }
    skier(cx, cy);
    for (const q of snow) put(Math.floor(q.x / CW) - cx, Math.floor(q.y / CH) - cy, q.t / q.l < .3 ? 42 : q.t / q.l < .6 ? 111 : 46, MID);
    if (!calm) for (let k = 0; k < cols * .5; k++) { const i = Math.floor((((rnd(k) * cols - (camX / CW) * .6 + Math.sin(time + k) * 2) % cols) + cols) % cols), j = Math.floor((rnd(k + 90) * rows + time * (5 + rnd(k + 4) * 6)) % rows), f = Math.floor(wx(i) / ZONE) % 3; if (f && rnd(k + 60) < (f === 2 ? .9 : .4) && !ch[j * cols + i]) put(i, j, rnd(k + 7) < .25 ? 42 : 46, MID); }
    if (shout.t > 0) { const { l, w: lw, h: lh } = shout.bits, side = cols > 110, i = clamp(Math.floor(s.x / CW) - cx - (lw >> 1), side ? blank[0][2] + 2 : 1, Math.max(1, cols - lw - 1)), y = Math.max(side ? 2 : blank[0][3] + 1, Math.floor(s.y / CH) - cy - 14 - lh - Math.floor((1.6 - shout.t) * 3)); for (let b = -1; b <= lh; b++) for (let a = -1; a <= lw; a++) put(i + a, y + b, 0, 0); for (const [a, b, c] of l) if (shout.t > .4 || rnd(a * 7 + b) < shout.t / .4) put(i + a, y + b, c, shout.c); }
    { const t = ` tricks ${out.score.textContent}   best ${out.best.textContent} `, i = cols - t.length - 2; for (let k = 0; k < t.length; k++) put(i + k, rows - 4, 0, 0); text(t, i, rows - 4, INK); }
    return cx;
  };
  const print = (light, from, to) => {
    if (to <= from) return; const px = (n) => n * CW * z; g.save(); g.beginPath(); g.rect(px(from), 0, px(to - from), canvas.height); g.clip(); g.fillStyle = light.bg; g.fillRect(px(from), 0, px(to - from), canvas.height);
    for (let y = 0; y < rows; y++) {
      const row = y * cols; let has = 0; for (let x = from; x < to; x++) if (ch[row + x]) has |= 1 << co[row + x];
      for (let k = 1; k < 9; k++) if (has & (1 << k)) { let t = '', a = -1, gapc = 0; for (let x = from; x < to; x++) if (ch[row + x] && co[row + x] === k) { if (a < 0) a = x; if (gapc) t += ' '.repeat(gapc); gapc = 0; t += String.fromCharCode(ch[row + x]); } else if (a >= 0) gapc++; g.fillStyle = light.c[k - 1]; g.fillText(t, px(a), (y + .76) * CH * z); }
    }
    g.restore();
  };
  // The words of the page live in the same grid, so night can fall on them too
  let page = [], lx = 0, ly = 0;
  const write = () => {
    const wide = Math.min(44, cols - 13), say_ = [...stage.querySelectorAll('.side p')].map((p) => p.textContent).join(' ').split(' '); let l = ''; page = [stage.querySelector('h2').textContent, '=============', ''];
    for (const t of say_) { if ((l + ' ' + t).trim().length > wide) { page.push(l); l = t; } else l = (l + ' ' + t).trim(); } page.push(l);
    lx = cols < 70 ? 2 : 6; ly = 2; blank = [[lx - 1, ly - 1, lx + Math.max(...page.map((t) => t.length)) + 2, ly + page.length + 1]];
  };
  const draw = () => {
    const w = canvas.width / z, h = canvas.height / z, c = Math.ceil(w / CW) + 1, r = Math.ceil(h / CH) + 1;
    if (c !== cols || r !== rows) { cols = c; rows = r; ch = new Uint8Array(c * r); co = new Uint8Array(c * r); if (shout.t > 0) shout.t = 0; write(); }
    const cx = compose(w, h); g.font = `500 ${(CW * z) / .6}px Mono`; g.textBaseline = 'alphabetic';
    // You ski out of the day and into the evening: the light changes at a place, not at a time
    for (let a = 0; a < cols;) { const n = Math.floor(((cx + a) * CW) / ZONE), b = Math.min(cols, Math.ceil(((n + 1) * ZONE) / CW) - cx); print(LIGHT[((n % 3) + 3) % 3], a, Math.max(b, a + 1)); a = Math.max(b, a + 1); }
  };

  const dialog = canvas.closest('dialog');
  dialog.addEventListener('pointerdown', (e) => { if (!e.target.closest('button,a')) { e.preventDefault(); press(); } });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { if (!demo) hold = false; });
  dialog.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); } });
  dialog.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); hold = false; } });
  let last = 0, drawn = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!canvas.seen || !shapes) { last = 0; return; }
    const dt = last ? clamp((now - last) / 1000, 0, .05) : 0; last = now;
    if (!(calm && demo)) { time += dt; if (!demo && !hold && (hush += dt) > 14) demo = true; for (let i = 0; i < 2; i++) step(dt / 2); }
    shout.t -= dt; for (const q of snow) { q.t += dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } snow = snow.filter((q) => q.t < q.l); if (cut.length > 12) cut.shift();
    if (now - drawn < 30) return; drawn = now; // thirty pages a second, like a flip book
    const W = canvas.clientWidth, H = canvas.clientHeight, px = Math.min(devicePixelRatio, 2), cw = Math.round(W * px), hh = Math.round(H * px);
    if (canvas.width !== cw || canvas.height !== hh) { canvas.width = cw; canvas.height = hh; z = clamp(Math.min(H / 900, W / 1150), .74, 1.6) * px; cols = 0; }
    draw();
  };
  Promise.all([document.fonts.load('500 20px Mono'), document.fonts.load("500 20px RC")]).catch(() => {}).then(learn);
  requestAnimationFrame(tick);
}
