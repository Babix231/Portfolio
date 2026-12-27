// Worlds over the desk. The thing you click grows into its world, and shrinks back when you leave.
// Each world has its own address (#games), so Back closes it and it can be shared.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupViews(onOpen) {
  let wear = null;
  const view = (id) => document.getElementById('v-' + id);
  const hash = () => location.hash.slice(1);
  let from = null, pushed = false, run = null;

  const morph = (before, change, after) => {
    if (!document.startViewTransition || calm || document.hidden) return change();
    run?.skipTransition();
    const a = before(); if (a) a.style.viewTransitionName = 'hero';
    let b = null;
    const vt = run = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; change(); b = after(); if (b) b.style.viewTransitionName = 'hero'; });
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { if (a) a.style.viewTransitionName = ''; if (b) b.style.viewTransitionName = ''; if (run === vt) run = null; });
  };
  const hero = (d) => d.querySelector('[data-hero]');
  const thing = () => (from?.isConnected && from.offsetWidth ? from.querySelector('.in') : null);
  const show = (d, arg) => {
    for (const o of document.querySelectorAll('dialog[open]')) if (o !== d) o.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0; onOpen(d.id.slice(2), arg);
  };
  const hide = () => { for (const o of document.querySelectorAll('dialog[open]')) o.close(); };

  const open = (id, el, arg) => {
    const d = view(id); if (wear?.busy) return; from = el || null;
    history.pushState(null, '', '#' + id); pushed = true;
    if (el?.dataset.wear && wear && !calm) { // you put it on, and the world opens behind it
      wear.on(el, () => { if (hash() !== id) return false; d.classList.add('worn'); show(d, arg); }).then((ok) => { if (!ok) show(d, arg); });
      return;
    }
    morph(thing, () => show(d, arg), () => (el ? hero(d) : null));
  };
  const close = () => {
    const d = document.querySelector('dialog[open]');
    if (!d) return;
    if (d.classList.contains('worn')) { if (d.leaving) return; d.leaving = true; wear.off((ms) => { d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => { d.close(); d.classList.remove('worn'); d.leaving = false; e.target.cancel(); }; }); return; }
    morph(() => (from ? hero(d) : null), hide, thing);
  };
  const leave = () => {
    if (pushed) { pushed = false; history.back(); } // popstate closes it
    else { history.replaceState(null, '', location.pathname + location.search); close(); }
  };
  const sync = () => {
    const d = hash() && view(hash());
    if (d && !d.open) { from = null; morph(() => null, () => show(d), () => null); } else if (!d) { pushed = false; close(); }
  };
  for (const d of document.querySelectorAll('dialog.view')) {
    d.querySelector('.close').onclick = leave;
    d.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]:not(.thing)');
    if (a && view(a.hash.slice(1))) { e.preventDefault(); open(a.hash.slice(1)); }
  });
  addEventListener('popstate', sync);
  return { open, set wear(w) { wear = w; }, start() { if (view(hash())) sync(); } };
}
