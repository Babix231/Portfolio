// The frog on the desk. It asked not to be touched.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, WORDS = ['Please', 'don’t', 'touch', 'me.'];

export function setupPlush(el, desk) {
  const pic = el.querySelector('.in'), img = pic.querySelectorAll('img'), sky = document.createElement('canvas'), g = sky.getContext('2d');
  sky.className = 'frogs'; sky.setAttribute('aria-hidden', 'true'); desk.root.after(sky);
  let hits = 0, idle = 0, frogs = [], raf = 0, last = 0, gone = false, ctx = null, minis = null;
  document.fonts.load('40px Bodoni').catch(() => {});
  const squeak = (k) => {
    try {
      ctx ||= new AudioContext(); ctx.resume(); const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime, f = 420 + Math.min(k, 13) * 55; o.type = 'triangle';
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.06); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.17);
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.07, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.19); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + 0.2);
    } catch { /* silent frog */ }
  };
  const say = (text, x, y, size, long) => {
    document.querySelectorAll('.shout').forEach((e) => e.remove()); const s = document.createElement('b'); s.className = 'shout'; s.textContent = text; s.style.fontSize = size + 'px'; s.style.left = x + 'px'; s.style.top = y + 'px'; desk.root.after(s);
    // The frogs panic, the words never do
    s.animate([{ opacity: 0, transform: 'translate(-50%,-70%)' }, { opacity: 1, transform: 'translate(-50%,-100%)', offset: 0.16 }, { opacity: 1, transform: 'translate(-50%,-100%)', offset: 0.7 }, { opacity: 0, transform: 'translate(-50%,-108%)' }], { duration: long || 950, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = () => s.remove();
  };
  const tick = (t) => {
    const W = innerWidth, H = innerHeight, dt = Math.min(0.04, Math.max(0, (t - last) / 1000)); last = t;
    g.clearRect(0, 0, W, H);
    for (const f of frogs) {
      f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; f.t += dt;
      if (f.y > H - f.s * 0.45 && f.vy > 0 && f.n > 0) { f.y = H - f.s * 0.45; f.vy *= -0.52; f.vx *= 0.8; f.n--; }
      const c = Math.cos(f.a), n = Math.sin(f.a); g.setTransform(c, n, -n, c, f.x, f.y); g.drawImage(minis[f.m], -f.s / 2, -f.s / 2, f.s, f.s);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); frogs = frogs.filter((f) => f.y < H + 90);
    if (frogs.length) raf = requestAnimationFrame(tick); else raf = 0;
  };
  const burst = (x, y, n, force) => {
    if (calm) return;
    minis ||= [...img].map((i) => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(i, 0, 0, 128, 128); return c; });
    if (sky.width !== innerWidth || sky.height !== innerHeight) { sky.width = innerWidth; sky.height = innerHeight; }
    for (let i = 0; i < n && frogs.length < 460; i++) { const a = Math.random() * Math.PI * 2, v = force * (0.3 + Math.random()); frogs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - force * 0.75, a: a, w: (Math.random() - 0.5) * 12, s: 26 + Math.random() * 40, n: 1 + Math.floor(Math.random() * 2), t: 0, m: hits > 7 ? 1 : 0 }); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  const finale = (x, y) => {
    gone = true; const veil = document.createElement('div'); veil.className = 'hush'; desk.root.after(veil); veil.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.12 }, { opacity: 0.95, offset: 0.75 }, { opacity: 0 }], { duration: 2700, easing: 'ease-out' }).onfinish = () => veil.remove();
    say('I said don’t touch me.', innerWidth / 2, innerHeight * 0.56, Math.min(innerWidth * 0.098, 150), 2700); squeak(18);
    burst(x, y, 260, 1250); desk.shove(x, y);
    pic.animate([{ transform: 'none' }, { transform: 'translateY(-60px) rotate(-14deg)', offset: 0.25 }, { transform: 'translateY(120vh) rotate(260deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.7,.4)', fill: 'forwards' }).onfinish = (e) => {
      setTimeout(() => {
        desk.tidy(); hits = 0; el.classList.remove('mad', 'hit'); e.target.cancel();
        pic.animate([{ transform: 'translateY(120vh)' }, { transform: 'translateY(38%)', offset: 0.45 }, { transform: 'translateY(38%)', offset: 0.72 }, { transform: 'none' }], { duration: 2200, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = () => { gone = false; const b = el.getBoundingClientRect(); say('…', b.left + b.width / 2, b.top, 40); };
      }, 1300);
    };
  };
  return () => {
    if (gone) return;
    hits++; el.classList.add('hit'); clearTimeout(idle); idle = setTimeout(() => { if (!gone) { hits = 0; el.classList.remove('mad', 'hit'); } }, 3500);
    const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    if (hits >= 13 && !calm) return finale(x, y);
    squeak(hits); el.classList.toggle('mad', hits > 7);
    say(WORDS[(hits - 1) % 4], x, b.top - 8, 40 + hits * 3);
    burst(x, y, 5 + hits * 5, 480 + hits * 45);
    if (!calm) pic.animate([{ transform: 'none' }, { transform: 'scale(1.18,.78) translateY(12%)', offset: 0.25 }, { transform: `scale(.92,1.12) rotate(${hits % 2 ? 6 : -6}deg)`, offset: 0.6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  };
}
