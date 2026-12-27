// The music player: covers you flick through, a background made of the cover, and light that follows the sound.
// It keeps playing when the window closes, and the sleeve of the song lies on the desk.
import { RECORDS } from './content.js';
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The covers go round in a circle: distance the short way
const wrap = (d) => d - Math.round(d / N) * N;
const N = RECORDS.length, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function setupPlayer() {
  const audio = new Audio(); audio.preload = 'none'; audio.crossOrigin = 'anonymous';
  const app = $('app'), flow = $('flow'), jacket = document.querySelector('.jacket'), seek = $('m-seek'), wave = $('m-wave');
  let now = 0, playing = false, dragging = false, pos = 0, ctx, analyser, bins, beat = 0, grab = null;

  // One request to Apple's public catalogue: official 30 s extracts and covers
  const ready = fetch('https://itunes.apple.com/lookup?' + new URLSearchParams({ id: RECORDS.map((r) => r.apple).join(), country: 'US' }))
    .then((r) => r.json()).then(({ results }) => {
      for (const r of RECORDS) { const hit = results.find((x) => x.trackId === r.apple); if (hit) { r.preview = hit.previewUrl; r.cover = hit.artworkUrl100.replace('100x100', '800x800'); } }
    }).catch(() => {}).then(() => RECORDS.forEach((r, i) => {
      if (!r.cover) return;
      const img = new Image(); img.alt = ''; img.draggable = false;
      img.onload = () => { r.img = img; sleeves[i].firstChild.hidden = true; sleeves[i].prepend(img); const m = img.cloneNode(); m.className = 'mirror'; sleeves[i].append(m); if (i === now) { show(); from = null; } };
      img.src = r.cover;
    }));

  const sleeves = RECORDS.map((r, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sleeve'; b.style.setProperty('--c', r.color); b.style.color = r.ink;
    b.setAttribute('aria-label', `${r.title}, ${r.artist}`); b.innerHTML = '<span></span>'; b.firstChild.textContent = r.title;
    b.onclick = () => { if (grab?.moved) return; if (i === now) toggle(); else play(i); };
    flow.append(b); return b;
  });

  const show = () => {
    const r = RECORDS[now];
    $('m-title').textContent = r.title; $('m-artist').textContent = r.artist; $('m-yt').href = `https://www.youtube.com/watch?v=${r.video}`;
    jacket.style.setProperty('--c', r.color); jacket.style.backgroundImage = r.cover ? `url(${r.cover})` : ''; jacket.nextElementSibling.textContent = `${r.title}, ${r.artist}`;
    sleeves.forEach((b, i) => { if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    drawWave(); peaks(r);
  };
  const state = (on) => { playing = on; for (const el of [app, jacket]) el.classList.toggle('playing', on); if (on) started = true; $('m-play').setAttribute('aria-label', on ? 'Pause' : 'Play'); };
  const note = (t) => { $('m-note').textContent = t; };

  // The real shape of the extract
  async function peaks(r) {
    if (r.peaks || r.asked) return; r.asked = true; await ready;
    if (!r.preview) return;
    try {
      const raw = await (await fetch(r.preview)).arrayBuffer();
      const buf = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(raw), d = buf.getChannelData(0), n = 110, step = Math.floor(d.length / n);
      const p = Array.from({ length: n }, (_, i) => { let s = 0; for (let k = i * step; k < (i + 1) * step; k += 8) s += d[k] * d[k]; return Math.sqrt(s / (step / 8)); });
      const lo = Math.min(...p), hi = Math.max(...p); r.peaks = p.map((v) => (v - lo) / (hi - lo || 1));
      if (r === RECORDS[now]) drawWave();
    } catch { /* the plain line stays */ }
  }
  const drawWave = () => {
    const w = wave.clientWidth, h = wave.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    if (!w) return;
    if (wave.width !== w * dpr) { wave.width = w * dpr; wave.height = h * dpr; }
    const g = wave.getContext('2d'), p = RECORDS[now].peaks, bw = 2.5, n = Math.min(110, Math.floor(w / 4.5)), gap = w / n, t = (dragging ? +seek.value : audio.currentTime || 0) / (audio.duration || 30);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const v = p ? p[Math.floor((i / n) * p.length)] : 0, bh = 3 + v * (h - 6);
      g.fillStyle = `rgba(255,255,255,${i / n < t ? 1 : 0.34})`; g.beginPath(); g.roundRect(i * gap, (h - bh) / 2, bw, bh, 1.3); g.fill();
    }
  };

  // Volume. It goes through the sound graph because iPhones ignore audio.volume
  let vol = 35, before = 35, gain = null, started = false;
  try { const v = localStorage.getItem('volume'); if (v !== null) vol = clamp(+v || 0, 0, 100); } catch { /* private mode */ }
  const setVol = (v) => {
    vol = v; const k = (v / 100) ** 2; if (gain) gain.gain.setTargetAtTime(k, ctx.currentTime, 0.02); else audio.volume = k;
    $('m-vol').value = v; $('m-vol').style.setProperty('--p', v + '%'); $('m-mute').dataset.level = v === 0 ? 0 : v < 50 ? 1 : 2; $('m-mute').setAttribute('aria-label', v ? 'Mute' : 'Unmute');
    try { localStorage.setItem('volume', v); } catch { /* private mode */ }
  };
  $('m-vol').oninput = (e) => setVol(+e.target.value); $('m-mute').onclick = () => { if (vol) { before = vol; setVol(0); } else setVol(before || 35); };
  // The sleeve lands on the desk once a song has been chosen
  app.closest('dialog').addEventListener('close', () => { const t = jacket.closest('.thing'); if (!started || !t.classList.contains('waiting')) return; setTimeout(() => { t.classList.remove('waiting'); if (!calm) jacket.animate([{ opacity: 0, transform: 'translateY(-90px) scale(1.25) rotate(9deg)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.23,1,.32,1)' }); }, 420); });

  const listen = () => {
    if (ctx) return ctx.resume();
    try { ctx = new AudioContext(); analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.72; bins = new Uint8Array(analyser.frequencyBinCount); ctx.createMediaElementSource(audio).connect(analyser); gain = ctx.createGain(); analyser.connect(gain).connect(ctx.destination); setVol(vol); } catch { ctx = null; }
  };
  async function play(i = now) {
    if (i !== now || !audio.src) { audio.pause(); audio.removeAttribute('src'); now = i; seek.value = 0; progress(); show(); }
    listen();
    const r = RECORDS[i];
    if (!r.preview) await ready;
    if (now !== i) return;
    if (!r.preview) { state(false); return note('The extract can’t play here'); }
    if (audio.src !== r.preview) audio.src = r.preview;
    state(true); note('');
    try { await audio.play(); note('Extract from Apple Music'); }
    catch (e) { if (e.name !== 'AbortError' && now === i) { state(false); note('The extract can’t play here'); } }
  }
  const toggle = () => { if (playing) { state(false); audio.pause(); } else play(); };
  const step = (d) => play((now + d + N) % N);
  const progress = () => {
    const d = audio.duration || 30, t = dragging ? +seek.value : audio.currentTime || 0;
    seek.max = d; if (!dragging) seek.value = t;
    $('m-t').textContent = mmss(t); $('m-d').textContent = mmss(d);
  };
  $('m-play').onclick = toggle; $('m-prev').onclick = () => step(-1); $('m-next').onclick = () => step(1);
  seek.oninput = () => { dragging = true; progress(); drawWave(); };
  seek.onchange = () => { if (audio.src) audio.currentTime = +seek.value; dragging = false; };
  audio.ontimeupdate = progress; audio.onended = () => step(1);
  app.closest('dialog').addEventListener('keydown', (e) => {
    if (e.target === seek || e.target === $('m-vol')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); toggle(); }
  });

  // Flick through the covers
  flow.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, pos, moved: false, v: 0, last: e.clientX }; });
  addEventListener('pointermove', (e) => {
    if (!grab?.pos && grab?.pos !== 0 || grab.done) return;
    const dx = e.clientX - grab.x; if (Math.abs(dx) > 6) grab.moved = true;
    if (!grab.moved) return;
    grab.v = grab.v * 0.6 + (e.clientX - grab.last) * 0.4; grab.last = e.clientX;
    pos = grab.pos - dx / (flow.clientHeight * 0.42);
  });
  const drop = () => {
    if (!grab || grab.done) return;
    const g = grab; g.done = true;
    if (g.moved) { const to = ((Math.round(pos - g.v * 0.035) % N) + N) % N; if (to !== now) play(to); }
    setTimeout(() => { if (grab === g) grab = null; }, 0);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  // Background: the cover, enlarged, turning slowly, blurred by CSS
  const bg = $('m-bg').getContext('2d'); let from = null, to = null, mix = 1, time = 0;
  const paint = (r, a) => {
    bg.globalAlpha = a; bg.fillStyle = r.color; bg.fillRect(0, 0, 96, 60);
    if (!r.img) return;
    for (const [x, y, s, k] of [[48, 30, 122, 0.11], [18, 8, 74, -0.17], [80, 52, 66, 0.23]]) {
      const z = s * (1 + beat * 0.22); bg.save(); bg.translate(x + Math.sin(time * k * 2.2) * 14, y + Math.cos(time * k * 1.7) * 9); bg.rotate(time * k); bg.drawImage(r.img, -z / 2, -z / 2, z, z); bg.restore();
    }
  };
  let last = performance.now();
  const tick = (t) => {
    requestAnimationFrame(tick);
    const dt = clamp((t - last) / 1000, 0, 0.05); last = t;
    if (analyser && playing) { analyser.getByteFrequencyData(bins); let s = 0; for (let i = 1; i < 7; i++) s += bins[i]; beat += (clamp((s / 6 / 255 - 0.45) * 1.9, 0, 1) - beat) * 0.35; } else beat *= 0.93;
    if (playing) jacket.style.setProperty('--b', (calm ? 0 : beat).toFixed(3));
    if (!app.seen) return;
    if (!grab?.moved || grab.done) pos += wrap(now - pos) * (calm ? 1 : 1 - Math.exp(-9 * dt));
    const size = sleeves[0].offsetWidth, narrow = flow.clientWidth < 700;
    sleeves.forEach((b, i) => {
      const d = wrap(i - pos), a = Math.abs(d), s = Math.sign(d), n = Math.min(a, 1), far = Math.max(a - 1, 0);
      const zoom = 1 - n * 0.16 + (1 - n) * ((playing ? 0 : -0.09) + (calm ? 0 : beat * 0.03));
      b.z = (b.z ?? zoom) + (zoom - (b.z ?? zoom)) * 0.18;
      b.style.transform = `translate(-50%,-50%) translateX(${s * (n * size * (narrow ? 0.62 : 0.8) + far * size * 0.36)}px) translateZ(${-n * size * 0.42 - far * 40}px) rotateY(${-s * n * 56}deg) scale(${b.z})`;
      b.style.zIndex = 50 - Math.round(a * 5); b.style.opacity = clamp((N / 2 - a) * 3, 0, 1); b.style.setProperty('--dim', Math.min(0.62, a * 0.2)); b.tabIndex = a < 0.5 ? 0 : -1;
    });
    if (!calm) time += dt * (playing ? 1 + beat * 1.6 : 0.35);
    const r = RECORDS[now]; if (r !== to) { from = to; to = r; mix = from ? 0 : 1; }
    mix = Math.min(1, mix + dt / 0.9); if (from && mix < 1) paint(from, 1); paint(to, mix);
    if (playing) drawWave();
  };
  requestAnimationFrame(tick);
  new ResizeObserver(drawWave).observe(wave);
  setVol(vol);
  show();
}
