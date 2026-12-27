// The games, played by the real Spine rigs: one canvas draws the scenery and the character.
import { GAMES } from './content.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DIR = 'assets/spine/';
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function setupWorlds($) {
  const root = $('worlds'), stage = $('stage'), canvas = $('g-canvas'), wipe = $('g-wipe'), motes = $('motes'), g = motes.getContext('2d');
  const cache = {}; let S, gl, ctx, r, shade, boot = null, current = null, scene = null, bits = [], mx = 0, my = 0, sx = 0, sy = 0, quality = 1, pace = 16, nextIdle = 0;

  const start = () => (boot ||= (async () => {
    S = await import('../vendor/spine-webgl.js');
    ctx = new S.ManagedWebGLRenderingContext(canvas, { alpha: false, antialias: false }); gl = ctx.gl; r = new S.SceneRenderer(canvas, ctx, false);
    const c = document.createElement('canvas'); c.width = 128; c.height = 32; const k = c.getContext('2d'); k.scale(1, 0.25); const d = k.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, 'rgba(8,6,20,.5)'); d.addColorStop(1, 'rgba(8,6,20,0)'); k.fillStyle = d; k.fillRect(0, 0, 128, 128);
    shade = new S.GLTexture(ctx, c);
  })());
  const bitmap = async (f) => { const res = await fetch(DIR + f); if (!res.ok) throw new Error(f); return createImageBitmap(await res.blob(), { premultiplyAlpha: 'none' }); };
  async function rig(name, tracks) {
    const [text, json] = await Promise.all([fetch(DIR + name + '.atlas').then((x) => x.text()), fetch(DIR + name + '.json').then((x) => x.json())]);
    const atlas = new S.TextureAtlas(text);
    await Promise.all(atlas.pages.map(async (p) => p.setTexture(new S.GLTexture(ctx, await bitmap(p.name)))));
    const data = new S.SkeletonJson(new S.AtlasAttachmentLoader(atlas)).readSkeletonData(json), sk = new S.Skeleton(data), mix = new S.AnimationStateData(data); mix.defaultMix = 0.18;
    const st = new S.AnimationState(mix); sk.setToSetupPose(); tracks.forEach((a, i) => st.setAnimation(i, a, true));
    return { sk, st };
  }
  const load = (w) => (cache[w.id] ||= (async () => {
    await start();
    const [back, host] = await Promise.all([Promise.all(w.back.map(async (b) => (b.img ? { tex: new S.GLTexture(ctx, await bitmap(b.img)), box: b.box } : rig(b.rig, b.play)))), rig(w.host.rig, ['idle'])]);
    return { w, back, host };
  })().catch((e) => { delete cache[w.id]; throw e; }));

  const draw = (dt) => {
    const W = root.clientWidth, H = root.clientHeight, px = Math.min(devicePixelRatio, 1.5, Math.sqrt(2.6e6 / (W * H))) * quality, cw = Math.round(W * px), ch = Math.round(H * px);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const { w, back, host } = scene, [vx, vy, vw, vh] = w.view, wide = W > H, cam = r.camera;
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const pose = (o) => { o.st.update(dt); o.st.apply(o.sk); o.sk.update(dt); o.sk.updateWorldTransform(S.Physics.update); };
    const look = (s, x, y) => { cam.setViewport(cw / s, ch / s); cam.position.x = x; cam.position.y = y; cam.zoom = 1; cam.update(); };
    const s = Math.max(cw / vw, ch / vh) * 1.07;
    look(s, vx + vw / 2 + (sx * 0.05 * cw) / s, vy + vh / 2 - (sy * 0.04 * ch) / s);
    r.begin();
    for (const b of back) { if (b.tex) r.drawTexture(b.tex, ...b.box); else { pose(b); r.drawSkeleton(b.sk, false); } }
    r.end();
    const tall = (wide ? 0.7 : 0.42) * ch, z = tall / w.host.h, fx = (wide ? 0.72 : 0.5) * cw - sx * 0.055 * cw, fy = (wide ? 0.91 : 0.6) * ch - sy * 0.02 * ch;
    look(z, -(fx - cw / 2) / z, (fy - ch / 2) / z);
    pose(host); r.begin(); const q = w.host.w; r.drawTexture(shade, -q / 2 + (w.host.dx || 0), -q * 0.075, q, q * 0.15); r.drawSkeleton(host.sk, false); r.end();
  };
  const poke = () => { if (!scene) return; const st = scene.host.st; st.setAnimation(0, pick(scene.w.host.react), false); st.addAnimation(0, 'idle', true, 0); nextIdle = performance.now() + 9000; };

  const tabs = GAMES.map((w) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<img src="assets/logo-${w.id}.webp" alt="${w.name}">`; b.onclick = (e) => (w.id === current ? poke() : go(w.id, e)); $('picker').append(b); return b; });

  async function go(id, e) {
    const w = GAMES.find((x) => x.id === id), first = !scene; current = id;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', GAMES[i].id === id));
    if (first) stage.style.backgroundImage = `url(assets/bg-${id}.webp)`;
    let next;
    try { next = await load(w); } catch (err) { console.error(err); scene = null; canvas.style.opacity = 0; stage.style.backgroundImage = `url(assets/bg-${id}.webp)`; caption(w, first); return; }
    if (current !== id) return; // another one was picked meanwhile
    if (scene && !calm && root.seen) {
      // Keep a picture of the old world and let it shrink into the button
      draw(0); wipe.width = canvas.width; wipe.height = canvas.height; wipe.getContext('2d').drawImage(canvas, 0, 0); wipe.hidden = false;
      const x = e?.clientX || innerWidth / 2, y = e?.clientY || innerHeight / 2, a = wipe.animate({ clipPath: [`circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' });
      a.onfinish = () => { wipe.hidden = true; a.cancel(); };
    }
    scene = next; canvas.style.opacity = 1; caption(w, first); setTimeout(() => { if (scene === next) poke(); }, first ? 250 : 420);
    for (const o of GAMES) if (!cache[o.id]) await load(o).catch(() => {}); // the others, quietly, for the next click
  }
  function caption(w, first) {
    $('g-logo').src = `assets/logo-${w.id}.webp`; $('g-logo').alt = w.name; $('g-text').textContent = w.text;
    if (!calm) $('g-logo').parentElement.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 420, delay: first ? 60 : 160, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' });
    const kind = w.motes, n = calm ? 0 : { petals: 30, snow: 0, confetti: 26, fireflies: 40 }[kind];
    bits = Array.from({ length: n }, () => ({ kind, x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.9, a: Math.random() * 7, c: Math.floor(Math.random() * 4) }));
  }
  root.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  $('g-poke').onclick = poke;

  const glow = document.createElement('canvas'); glow.width = glow.height = 32; { const k = glow.getContext('2d'), d = k.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, 'rgba(220,255,140,1)'); d.addColorStop(0.25, 'rgba(150,240,60,.5)'); d.addColorStop(1, 'rgba(120,240,40,0)'); k.fillStyle = d; k.fillRect(0, 0, 32, 32); }
  const PETAL = ['#f39a1f', '#ee7b12', '#ffc04a', '#e4572e'], PAPER = ['#d8232a', '#f4ead2', '#2b9aa0', '#f2b632'];
  let last = 0;
  const tick = (t) => {
    requestAnimationFrame(tick);
    if (!root.seen) { last = 0; return; }
    const gap = last ? t - last : 16, dt = Math.min(0.05, Math.max(0, gap / 1000)); last = t;
    if (!calm) { sx += (mx - sx) * 0.07; sy += (my - sy) * 0.07; }
    if (scene) {
      if (!calm && t > nextIdle && nextIdle) { const st = scene.host.st, i = scene.w.host.idles; if (i.length) { st.setAnimation(0, pick(i), false); st.addAnimation(0, 'idle', true, 0); } nextIdle = t + 9000; }
      // Fewer pixels before fewer frames
      pace = pace * 0.95 + gap * 0.05; if (pace > 26 && quality > 0.5) { quality *= 0.85; pace = 16; }
      draw(calm ? 0 : dt);
    }
    const W = root.clientWidth, H = root.clientHeight, s = t / 1000;
    if (motes.width !== W || motes.height !== H) { motes.width = W; motes.height = H; } else g.clearRect(0, 0, W, H);
    for (const b of bits) {
      if (b.kind === 'fireflies') {
        const x = (b.x + Math.sin(s * 0.23 * b.z + b.a) * 0.05) * W - sx * 60 * b.z, y = (0.35 + b.y * 0.62 + Math.cos(s * 0.31 * b.z + b.a * 2) * 0.03) * H, q = 9 * b.z;
        g.globalAlpha = 0.5 + 0.5 * Math.sin(s * 1.6 * b.z + b.a * 5); g.drawImage(glow, x - q, y - q, q * 2, q * 2); g.globalAlpha = 1; continue;
      }
      b.y += dt * 0.075 * b.z; b.x += dt * 0.012 * Math.sin(s * 0.7 + b.a); if (b.y > 1.04) { b.y = -0.04; b.x = Math.random(); }
      g.save(); g.translate(b.x * W - sx * 80 * b.z, b.y * H); g.rotate(b.a + s * 0.9 * b.z); g.scale(1, Math.cos(s * 2 * b.z + b.a * 3)); g.fillStyle = (b.kind === 'petals' ? PETAL : PAPER)[b.c];
      if (b.kind === 'petals') { g.beginPath(); g.ellipse(0, 0, 11 * b.z, 6 * b.z, 0, 0, 7); g.fill(); } else g.fillRect(-6 * b.z, -4 * b.z, 12 * b.z, 8 * b.z);
      g.restore();
    }
  };
  requestAnimationFrame(tick);
  root.closest('dialog').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) go(GAMES[(GAMES.findIndex((w) => w.id === current) + d + GAMES.length) % GAMES.length].id); });
  return (id) => {
    const to = id || current || GAMES[0].id;
    if (to === current && scene) return poke();
    if (scene && scene.w.id !== to) { scene = cache[to] ? scene : null; if (!scene) canvas.style.opacity = 0; }
    scene = null; go(to);
  };
}
