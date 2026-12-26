// The small things that run inside a panel. Each returns a stop function.

export function mascot(canvas, sheet, button) {
  const ctx = canvas.getContext('2d'), img = new Image();
  let raf, start = 0, react = false;
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    if (!img.naturalWidth || (button.seen === false)) return;
    const w = sheet.w, h = img.naturalHeight / 6;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    let f;
    const t = (now - start) / 1000;
    if (react && t < sheet.re * 2) f = 28 + Math.floor((t / sheet.re) * 20) % 20;
    else { react = false; f = Math.floor((t / sheet.idle) * 28) % 28; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, (f % 8) * w, (f >> 3) * h, w, h, 0, 0, w, h);
  };
  img.src = sheet.src;
  const poke = () => { react = true; start = performance.now(); };
  button.addEventListener('click', poke);
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}

export function snake(canvas, pad) {
  const W = 18, H = 16, S = 40, g = canvas.getContext('2d');
  const SKINS = ['ncurses', 'SFML', 'raylib'], DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  let skin = 0, body, dir, queue, food, state = 'ready', best = 0, timer;
  const place = () => { do food = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)]; while (body.some((b) => b[0] === food[0] && b[1] === food[1])); };
  const reset = () => { body = [[8, 8], [7, 8], [6, 8], [5, 8]]; dir = DIR.r; queue = []; place(); };
  const text = (t, y, size, color, font) => { g.fillStyle = color; g.font = `${size}px ${font}`; g.textAlign = 'center'; g.fillText(t, canvas.width / 2, y); };

  const draw = () => {
    const mono = 'ui-monospace,Menlo,Consolas,monospace';
    if (skin === 0) {
      g.fillStyle = '#050805'; g.fillRect(0, 0, 720, 640);
      g.font = `bold 34px ${mono}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const put = (c, x, y, col) => { g.fillStyle = col; g.fillText(c, x * S + S / 2, y * S + S / 2); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put('.', x, y, '#153d1b');
      put('$', food[0], food[1], '#ffe14d');
      body.forEach((b, i) => put(i ? 'o' : '@', b[0], b[1], '#4dff6a'));
      g.textBaseline = 'alphabetic';
    } else if (skin === 1) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = (x + y) % 2 ? '#a9b48a' : '#a3ae84'; g.fillRect(x * S, y * S, S, S); }
      g.fillStyle = '#5b2330'; g.beginPath(); g.arc(food[0] * S + 20, food[1] * S + 22, 14, 0, 7); g.fill();
      g.fillStyle = '#20281a'; g.fillRect(food[0] * S + 18, food[1] * S + 2, 4, 9);
      body.forEach((b, i) => { g.fillStyle = i ? '#4d5a3a' : '#20281a'; g.beginPath(); g.roundRect(b[0] * S + 2, b[1] * S + 2, S - 4, S - 4, 10); g.fill(); });
      g.fillStyle = '#a9b48a'; g.fillRect(body[0][0] * S + 9, body[0][1] * S + 12, 7, 9); g.fillRect(body[0][0] * S + 24, body[0][1] * S + 12, 7, 9);
    } else {
      g.fillStyle = '#14182b'; g.fillRect(0, 0, 720, 640);
      const P = (x, y, z) => [340 + (x - y) * 20, 130 + (x + y) * 11 - z];
      const quad = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.fill(); };
      quad('#2b3152', P(0, 0, 0), P(W, 0, 0), P(W, H, 0), P(0, H, 0));
      const cube = (x, y, h, a, b, c) => { quad(b, P(x, y + 1, h), P(x + 1, y + 1, h), P(x + 1, y + 1, 0), P(x, y + 1, 0)); quad(c, P(x + 1, y, h), P(x + 1, y + 1, h), P(x + 1, y + 1, 0), P(x + 1, y, 0)); quad(a, P(x, y, h), P(x + 1, y, h), P(x + 1, y + 1, h), P(x, y + 1, h)); };
      const all = body.map((b, i) => ({ b, c: i ? ['#e9ecf2', '#8d95ab', '#b9c0d0'] : ['#d11b28', '#7c0f18', '#a31520'], h: i ? 20 : 27 }));
      all.push({ b: food, c: ['#ffd34d', '#a37c12', '#d0a126'], h: 18 });
      all.sort((p, q) => p.b[0] + p.b[1] - q.b[0] - q.b[1]).forEach((o) => cube(...o.b, o.h, ...o.c));
    }
    const light = skin === 1 ? '#20281a' : '#fffdf7', font = skin ? 'RC, sans-serif' : mono;
    if (state !== 'play') {
      g.fillStyle = skin === 1 ? 'rgba(166,177,135,.86)' : 'rgba(5,5,16,.72)'; g.fillRect(0, 0, 720, 640);
      text(state === 'over' ? `${body.length - 4} eaten, best ${best}` : 'Snake', 300, 64, light, font);
      text('Tap or press an arrow key', 365, 30, light, skin ? 'RC, sans-serif' : mono);
    } else { text(`${SKINS[skin]}  ${body.length - 4}`, 44, 30, light, font); }
  };
  const step = () => {
    if (queue.length) dir = queue.shift();
    const head = [body[0][0] + dir[0], body[0][1] + dir[1]];
    if (head[0] < 0 || head[1] < 0 || head[0] >= W || head[1] >= H || body.slice(0, -1).some((b) => b[0] === head[0] && b[1] === head[1])) {
      state = 'over'; best = Math.max(best, body.length - 4); clearInterval(timer); return draw();
    }
    body.unshift(head);
    if (head[0] === food[0] && head[1] === food[1]) place(); else body.pop();
    draw();
  };
  const play = () => { if (state === 'play') return; reset(); state = 'play'; clearInterval(timer); timer = setInterval(step, 115); draw(); };
  const turn = (k) => {
    play();
    const d = DIR[k], last = queue[queue.length - 1] || dir;
    if (d[0] + last[0] || d[1] + last[1]) { if (d !== last && queue.length < 3) queue.push(d); }
  };
  const KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' };
  const key = (e) => { const k = KEYS[e.code]; if (k && canvas.seen && !/^(INPUT|DIALOG)$/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); turn(k); } };
  let from;
  addEventListener('keydown', key);
  canvas.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; play(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!from) return;
    const x = e.clientX - from[0], y = e.clientY - from[1];
    if (Math.max(Math.abs(x), Math.abs(y)) < 24) return;
    turn(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : (y > 0 ? 'd' : 'u')); from = [e.clientX, e.clientY];
  });
  const up = () => { from = null; };
  addEventListener('pointerup', up);
  pad.addEventListener('click', (e) => { const d = e.target.closest('[data-d]'); if (d?.dataset.d === 'skin') { skin = (skin + 1) % SKINS.length; draw(); } else if (d) turn(d.dataset.d); });
  reset(); draw(); document.fonts?.ready.then(draw);
  return () => { clearInterval(timer); removeEventListener('keydown', key); removeEventListener('pointerup', up); };
}

export function raytracer(canvas, note) {
  const W = canvas.width, H = canvas.height, g = canvas.getContext('2d'), img = g.createImageData(W, H), acc = new Float32Array(W * H * 3);
  const FACES = [[0.85, 0.05, 0.07], [1, 0.33, 0.02], [0.95, 0.95, 0.95], [1, 0.78, 0.02], [0.02, 0.55, 0.16], [0.03, 0.2, 0.75]];
  const L = [0.42, 0.78, 0.46], MAX = 48;
  let yaw = 0.7, pitch = 0.42, pass = 0, row = 0, raf, drag = null;
  // Nearest hit. kind: 0 sky, 1 cube, 2 mirror ball, 3 floor
  const hit = { t: 0, kind: 0, n: [0, 0, 0], c: [0, 0, 0] };
  const trace = (ox, oy, oz, dx, dy, dz, any) => {
    let t = 1e9, kind = 0, ax = 0;
    const o = [ox, oy, oz], d = [dx, dy, dz];
    let a = -1e9, b = 1e9, ia = 0;
    for (let i = 0; i < 3; i++) { const inv = 1 / (d[i] || 1e-9); let p = (-1 - o[i]) * inv, q = (1 - o[i]) * inv; if (p > q) [p, q] = [q, p]; if (p > a) { a = p; ia = i; } if (q < b) b = q; }
    if (a < b && a > 1e-3) { t = a; kind = 1; ax = ia; }
    const sx = ox + 1.9, sy = oy + 0.35, sz = oz - 0.9, B = sx * dx + sy * dy + sz * dz, C = sx * sx + sy * sy + sz * sz - 0.4225, D = B * B - C;
    if (D > 0) { const q = -B - Math.sqrt(D); if (q > 1e-3 && q < t) { t = q; kind = 2; } }
    if (dy < 0) { const q = (-1 - oy) / dy; if (q > 1e-3 && q < t) { t = q; kind = 3; } }
    if (any) return kind === 1 || kind === 2;
    hit.t = t; hit.kind = kind;
    const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    if (kind === 1) {
      const p = [x, y, z], s = d[ax] > 0 ? -1 : 1; hit.n = [0, 0, 0]; hit.n[ax] = s;
      const u = (p[(ax + 1) % 3] + 1) * 1.5, v = (p[(ax + 2) % 3] + 1) * 1.5, fu = Math.abs((u % 1) - 0.5), fv = Math.abs((v % 1) - 0.5);
      hit.c = fu > 0.43 || fv > 0.43 ? [0.015, 0.013, 0.03] : FACES[ax * 2 + (s < 0 ? 1 : 0)];
    } else if (kind === 2) hit.n = [(x + 1.9) / 0.65, (y + 0.35) / 0.65, (z - 0.9) / 0.65];
    else if (kind === 3) { hit.n = [0, 1, 0]; const k = (Math.floor(x) + Math.floor(z)) & 1; hit.c = k ? [0.8, 0.82, 0.83] : [0.035, 0.045, 0.16]; }
    return kind;
  };
  const shade = (ox, oy, oz, dx, dy, dz, depth) => {
    const kind = trace(ox, oy, oz, dx, dy, dz);
    const sky = 0.5 + 0.5 * dy, S = [0.86 - 0.42 * sky, 0.9 - 0.34 * sky, 0.94 - 0.18 * sky];
    if (!kind) return S;
    const { t } = hit, n = hit.n, c = hit.c, x = ox + dx * t + n[0] * 1e-3, y = oy + dy * t + n[1] * 1e-3, z = oz + dz * t + n[2] * 1e-3;
    const k = 2 * (dx * n[0] + dy * n[1] + dz * n[2]), rx = dx - k * n[0], ry = dy - k * n[1], rz = dz - k * n[2];
    if (kind === 2) { const r = depth ? shade(x, y, z, rx, ry, rz, depth - 1) : S; return [r[0] * 0.93, r[1] * 0.88, r[2] * 0.78]; }
    const j = 0.13; let lx = L[0] + (Math.random() - 0.5) * j, ly = L[1], lz = L[2] + (Math.random() - 0.5) * j;
    const dif = Math.max(0, n[0] * lx + n[1] * ly + n[2] * lz), sh = dif && trace(x, y, z, lx, ly, lz, true) ? 0 : 1;
    const e = 0.24 + 0.12 * n[1] + dif * sh * 0.95, far = kind === 3 ? Math.min(1, t / 26) ** 2 : 0;
    const spec = kind === 1 && sh ? Math.max(0, rx * lx + ry * ly + rz * lz) ** 40 * 0.5 : 0;
    const out = [c[0] * e + spec, c[1] * e + spec, c[2] * e + spec];
    if (depth) { const f = kind === 1 ? 0.035 : 0.06, r = shade(x, y, z, rx, ry, rz, depth - 1); for (let i = 0; i < 3; i++) out[i] = out[i] * (1 - f) + r[i] * f; }
    for (let i = 0; i < 3; i++) out[i] = out[i] * (1 - far) + S[i] * far;
    return out;
  };
  const tone = (v) => 255 * Math.min(1, v) ** (1 / 2.2);
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (pass >= MAX || !canvas.seen) return;
    const cp = Math.cos(pitch), E = [6.2 * Math.sin(yaw) * cp, 6.2 * Math.sin(pitch) - 0.3, 6.2 * Math.cos(yaw) * cp];
    const len = Math.hypot(...E), f = E.map((v) => -v / len), r = [f[2], 0, -f[0]], rl = Math.hypot(r[0], r[2]); r[0] /= -rl; r[2] /= -rl;
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const step = drag ? 4 : 1, end = performance.now() + (drag ? 40 : 11);
    if (drag) row = 0;
    while (row < H) {
      for (let x = 0; x < W; x += step) {
        const jx = drag ? 2 : Math.random(), jy = drag ? 2 : Math.random();
        const a = ((x + jx) / W - 0.5) * 1.5, b = -((row + jy) / H - 0.5) * 1.5 * H / W;
        const d = [f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b], l = 1 / Math.hypot(...d);
        const c = shade(E[0], E[1], E[2], d[0] * l, d[1] * l, d[2] * l, drag ? 1 : 3);
        for (let yy = row; yy < Math.min(H, row + step); yy++) for (let xx = x; xx < Math.min(W, x + step); xx++) {
          const i = yy * W + xx, q = i * 3;
          for (let k = 0; k < 3; k++) { acc[q + k] = pass && !drag ? acc[q + k] + c[k] : c[k]; img.data[i * 4 + k] = tone(acc[q + k] / (drag ? 1 : pass + 1)); }
          img.data[i * 4 + 3] = 255;
        }
      }
      row += step;
      if (!drag && performance.now() > end) break;
    }
    g.putImageData(img, 0, 0);
    if (row >= H && !drag) { row = 0; pass++; note.textContent = pass < MAX ? `Pass ${pass} of ${MAX}` : `Done, ${(W * H * MAX / 1e6).toFixed(0)} million rays later`; }
  };
  const restart = () => { pass = 0; row = 0; };
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); restart(); note.textContent = 'Moving'; });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.008; pitch = Math.min(1.35, Math.max(0.02, pitch + (e.clientY - drag[1]) * 0.006)); drag = [e.clientX, e.clientY]; });
  const up = () => { if (drag) { drag = null; restart(); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
