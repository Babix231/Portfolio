// The small things that run inside a panel. Each returns a stop function.

// Character sheets: 7 x 6 frames, 24 idle then 18 for the reaction.
export function mascot(canvas, sheet) {
  const ctx = canvas.getContext('2d'), img = new Image();
  let raf, start = 0, react = false, was = -1;
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    if (!img.naturalWidth) return;
    const w = sheet.w, h = img.naturalHeight / 6, t = (now - start) / 1000;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    if (react && t >= sheet.re * 2) react = false;
    const f = react ? 24 + Math.floor((t / sheet.re) * 18) % 18 : Math.floor((t / sheet.idle) * 24) % 24;
    if (f === was) return;
    was = f; ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, (f % 7) * w, Math.floor(f / 7) * h, w, h, 0, 0, w, h);
  };
  img.src = sheet.src; raf = requestAnimationFrame(draw);
  return { poke() { react = true; start = performance.now(); }, stop() { cancelAnimationFrame(raf); } };
}

export function snake(canvas, pad, onSkin) {
  const W = 18, H = 16, S = 40, g = canvas.getContext('2d');
  const SKINS = ['ncurses', 'SFML', 'raylib'], DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  let skin = 1, body, dir, queue, food, state = 'ready', best = 0, timer;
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
  const key = (e) => { const k = KEYS[e.code]; if (k && canvas.seen && !/^INPUT$/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); turn(k); } };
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
  pad.addEventListener('click', (e) => { const d = e.target.closest('[data-d]'); if (d?.dataset.d === 'skin') setSkin((skin + 1) % SKINS.length); else if (d) turn(d.dataset.d); });
  const setSkin = (i) => { skin = i; onSkin(i); draw(); };
  reset(); setSkin(1); document.fonts?.ready.then(draw);
  return { setSkin, names: SKINS };
}
