// The music player. It lives in a window and on the phone on the desk, and keeps playing when the window closes.
import { RECORDS } from './content.js';

const $ = (id) => document.getElementById(id);

export function setupPlayer() {
  const audio = new Audio(); audio.preload = 'none';
  const app = document.querySelector('.app'), mini = document.querySelector('.mini'), seek = $('m-seek');
  let now = 0, playing = false, dragging = false;

  // One request to Apple's public catalogue: official 30 s extracts and covers
  const ready = fetch('https://itunes.apple.com/lookup?' + new URLSearchParams({ id: RECORDS.map((r) => r.apple).join(), country: 'US' }))
    .then((r) => r.json()).then(({ results }) => {
      for (const r of RECORDS) {
        const hit = results.find((x) => x.trackId === r.apple);
        if (hit) { r.preview = hit.previewUrl; r.cover = hit.artworkUrl100.replace('100x100', '600x600'); }
      }
    }).catch(() => {}).then(() => { RECORDS.forEach((r, i) => art(rows[i].querySelector('.art'), r)); show(); });

  const art = (el, r) => {
    el.style.backgroundColor = r.color;
    if (!r.cover) return;
    const i = new Image(); i.onload = () => { el.style.backgroundImage = `url(${r.cover})`; }; i.src = r.cover;
  };
  const rows = RECORDS.map((r, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.innerHTML = '<i class="art"></i><span><b></b><em></em></span><i class="bars"><s></s><s></s><s></s></i>';
    b.querySelector('b').textContent = r.title; b.querySelector('em').textContent = r.artist;
    b.onclick = () => (i === now && audio.src ? toggle() : play(i));
    li.append(b); $('tracks').append(li); return b;
  });

  const show = () => {
    const r = RECORDS[now];
    $('m-title').textContent = r.title; $('m-artist').textContent = r.artist;
    $('m-yt').href = `https://www.youtube.com/watch?v=${r.video}`;
    mini.querySelector('b').textContent = r.title; mini.querySelector('em').textContent = r.artist;
    for (const el of [app, mini]) { el.style.setProperty('--c', r.color); el.style.setProperty('--i', r.ink); }
    for (const el of [$('cover'), mini.querySelector('.art')]) { el.style.backgroundImage = ''; art(el, r); }
    rows.forEach((b, i) => { b.classList.toggle('on', i === now); if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  };
  const state = (on) => {
    playing = on;
    for (const el of [app, mini]) el.classList.toggle('playing', on);
    $('m-play').setAttribute('aria-label', on ? 'Pause' : 'Play');
  };
  const note = (t) => { $('m-note').textContent = t; };

  async function play(i = now) {
    const fresh = i !== now || !audio.src;
    if (fresh) { audio.pause(); now = i; seek.value = 0; progress(); show(); }
    const r = RECORDS[i];
    if (!r.preview) await ready;
    if (now !== i) return;
    if (!r.preview) { audio.removeAttribute('src'); state(false); return note('The extract can’t play here. The video has it all.'); }
    if (audio.src !== r.preview) audio.src = r.preview;
    state(true); note('');
    try { await audio.play(); note('30 second extract from Apple Music'); }
    catch (e) { if (e.name !== 'AbortError' && now === i) { state(false); note('The extract can’t play here. The video has it all.'); } }
  }
  const toggle = () => { if (playing) { audio.pause(); state(false); } else play(); };
  const step = (d) => play((now + d + RECORDS.length) % RECORDS.length);
  const progress = () => {
    const d = audio.duration || 30, t = dragging ? +seek.value : audio.currentTime || 0;
    seek.max = d; if (!dragging) seek.value = t;
    for (const el of [seek, mini]) el.style.setProperty('--p', (t / d) * 100 + '%');
  };

  $('m-play').onclick = toggle; $('m-prev').onclick = () => step(-1); $('m-next').onclick = () => step(1);
  seek.oninput = () => { dragging = true; progress(); };
  seek.onchange = () => { if (audio.src) audio.currentTime = +seek.value; dragging = false; };
  audio.ontimeupdate = progress; audio.onended = () => step(1);
  audio.onpause = () => { if (!audio.ended && playing && audio.src) state(false); };
  show();
}
