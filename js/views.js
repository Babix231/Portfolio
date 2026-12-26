// Windows over the desk. Each one has its own address (#games), so Back closes it and it can be shared.
export function setupViews() {
  const view = (id) => document.getElementById('v-' + id);
  const hash = () => location.hash.slice(1);
  let pushed = false;

  const sync = () => {
    const next = hash() && view(hash());
    for (const d of document.querySelectorAll('dialog[open]')) if (d !== next) d.close();
    if (next && !next.open) { next.showModal(); next.scrollTop = 0; }
  };
  const close = (d) => {
    d.close();
    if (view(hash()) !== d) return;
    if (pushed) { pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search);
  };
  const open = (id, e) => {
    const d = view(id);
    // Grows out of the thing that was clicked
    d.style.setProperty('--fx', (e?.clientX ? e.clientX - innerWidth / 2 : 0) + 'px');
    d.style.setProperty('--fy', (e?.clientY ? e.clientY - innerHeight / 2 : 0) + 'px');
    if (hash() === id) return sync();
    pushed = true; location.hash = id;
  };
  for (const d of document.querySelectorAll('dialog.view')) {
    d.querySelector('.close').onclick = () => close(d);
    d.addEventListener('cancel', (e) => { e.preventDefault(); close(d); });
    let down = false;
    d.addEventListener('pointerdown', (e) => { down = e.target === d; });
    d.addEventListener('click', (e) => { if (e.target === d && down) close(d); });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]:not(.thing)');
    if (a && view(a.hash.slice(1))) { e.preventDefault(); open(a.hash.slice(1), e); }
  });
  addEventListener('hashchange', sync);
  return { open, start: sync };
}
