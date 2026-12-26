// The record player: a 30 s extract of each track over a little vinyl crackle, and the video on YouTube.
import { RECORDS } from './content.js';

// Ask Apple's public catalogue for the official extract and cover. Only an exact artist and title counts.
const flat = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
async function lookup(r) {
  for (const country of ['US', 'FR']) {
    try {
      const res = await fetch('https://itunes.apple.com/' + (r.apple ? 'lookup?' : 'search?') + new URLSearchParams(r.apple ? { id: r.apple, entity: 'song', country } : { term: `${r.artist} ${r.title}`, entity: 'song', limit: 25, country }));
      if (!res.ok) continue;
      const hits = (await res.json()).results.filter((x) => x.previewUrl && x.trackName && flat(x.artistName).includes(flat(r.artist)) && flat(x.trackName).startsWith(flat(r.title)));
      const hit = hits.find((x) => x.trackExplicitness !== 'cleaned') || hits[0];
      if (hit) { r.preview = hit.previewUrl; r.cover = hit.artworkUrl100.replace('100x100', '600x600'); return; }
    } catch { return; }
  }
}
const find = (r) => (r.found ||= lookup(r));

export function player(deck, crate, now) {
  const label = deck.querySelector('.label'), needle = deck.querySelector('.needle');
  const audio = new Audio(); audio.preload = 'none';
  let current = null, playing = false, ctx, noise, timer;

  const crackle = (on) => {
    if (!ctx) {
      ctx = new AudioContext();
      const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.004;
      for (let k = 0; k < 46; k++) { const p = Math.floor(Math.random() * (n - 200)), a = 0.05 + Math.random() ** 4 * 0.5; for (let i = 0; i < 120; i++) d[p + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / 14); }
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.5;
      noise = ctx.createGain(); noise.gain.value = 0; src.connect(f).connect(noise).connect(ctx.destination); src.start();
    }
    ctx.resume(); noise.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.08);
  };
  const note = (t) => { now.querySelector('.note').textContent = t; };
  const show = (r) => {
    now.innerHTML = '<strong></strong><span></span><a class="yt" target="_blank" rel="noopener">Watch on YouTube</a><span class="note" role="status"></span>';
    now.children[0].textContent = r.title; now.children[1].textContent = r.artist;
    now.children[2].href = `https://www.youtube.com/watch?v=${r.video}`;
  };
  const setPlaying = (on) => {
    playing = on; clearTimeout(timer);
    deck.classList.toggle('playing', on);
    needle.style.transform = `rotate(${on ? 47 : 0}deg)`;
    if (!on) { if (ctx) crackle(false); audio.pause(); return; }
    const r = current;
    // Started here, inside the click, because phones refuse sound that starts later. Heard once the needle is down.
    const start = () => { if (audio.src !== r.preview) audio.src = r.preview; audio.muted = true; return audio.play(); };
    let going = r.preview ? start() : null;
    going?.catch(() => {});
    timer = setTimeout(async () => {
      crackle(true);
      await find(r);
      if (current !== r || !playing) return;
      if (!r.preview) return note('The extract isn’t available here, the video has it all.');
      try { await (going ||= start()); if (current !== r || !playing) return; if (audio.currentTime < 2) audio.currentTime = 0; audio.muted = false; note('30 second extract, from Apple Music'); }
      catch (e) { if (e.name !== 'AbortError') note('The extract isn’t available here, the video has it all.'); }
    }, 850);
  };
  const load = (r, el) => {
    if (current === r) return setPlaying(!playing);
    [...crate.children].forEach((c) => { c.classList.toggle('on', c === el); c.setAttribute('aria-pressed', c === el); });
    const wait = current ? 420 : 40;
    setPlaying(false); deck.classList.remove('loaded'); current = r; show(r);
    setTimeout(() => {
      if (current !== r) return;
      label.style.setProperty('--c', r.color); label.style.backgroundImage = r.cover ? `url(${r.cover})` : '';
      deck.classList.add('loaded');
    }, wait);
    setPlaying(true);
  };
  for (const r of RECORDS) {
    const b = document.createElement('button'); b.className = 'sleeve'; b.type = 'button';
    b.setAttribute('aria-label', `${r.title}, ${r.artist}`); b.setAttribute('aria-pressed', false);
    b.style.setProperty('--c', r.color); b.style.setProperty('--ci', r.ink || 'var(--ink)');
    b.innerHTML = '<span></span>'; b.firstChild.textContent = r.title;
    r.el = b;
    b.onclick = () => load(r, b); crate.append(b);
  }
  audio.onended = () => setPlaying(false);
  deck.querySelector('#play').onclick = () => { if (current) setPlaying(!playing); else load(RECORDS[0], crate.firstChild); };
  // Covers and extracts, one after the other, once the player is in sight
  new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    for (const r of RECORDS) {
      await find(r);
      if (r.cover) { const i = new Image(); i.alt = ''; i.onerror = () => i.remove(); i.src = r.cover; r.el.append(i); if (r === current) label.style.backgroundImage = `url(${r.cover})`; }
    }
  }, { rootMargin: '300px' }).observe(deck);
  return () => { if (playing) setPlaying(false); };
}
