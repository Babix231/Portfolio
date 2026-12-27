// My name changes clothes while you point at it.
const FACES = ['anton', 'pacifico', 'press-start-2p', 'monoton', 'abril-fatface', 'permanent-marker', 'faster-one', 'unifrakturcook', 'bungee-inline', 'limelight', 'rubik-wet-paint', 'bowlby-one'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupName(el) {
  let faces = null, timer = 0, i = 0, base = 0;
  const load = () => (faces ||= Promise.all(FACES.map(async (f, n) => {
    const face = new FontFace('Name' + n, `url(assets/names/${f}.woff2)`); await face.load(); document.fonts.add(face);
    const g = document.createElement('canvas').getContext('2d'); g.font = '700 100px RC'; const w = g.measureText('Sabri').width; g.font = `100px Name${n}`; const m = g.measureText('Sabri');
    // Same width as the normal name, never taller than the letters allow
    return { family: 'Name' + n, k: Math.min((w * 0.93) / m.width, 78 / (m.actualBoundingBoxAscent || 78)), n };
  }).map((x) => x.catch(() => null))).then((l) => l.filter(Boolean)));
  const wear = (f) => { if (!f) { el.style.cssText = ''; return; } el.style.fontFamily = f.family; el.style.fontWeight = 400; el.style.letterSpacing = 0; el.style.fontSize = base * f.k + 'px'; el.style.lineHeight = base + 'px'; };
  const on = async () => { if (timer) return; timer = -1; const l = await load(); if (timer !== -1 || !l.length) return; el.style.cssText = ''; base = parseFloat(getComputedStyle(el).fontSize); const next = () => wear(l[i++ % l.length]); next(); timer = calm ? 1 : setInterval(next, 115); };
  const off = () => { clearInterval(timer); timer = 0; wear(null); };
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); }); el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') off(); });
  el.addEventListener('click', () => { if (timer) return; on(); setTimeout(off, 1700); });
  el.closest('dialog').addEventListener('close', off);
}
