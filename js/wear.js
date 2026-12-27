// Putting things on, seen through your own eyes. The photo on the desk gives way to a 3D copy, which comes up to your face.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
const { lerp, clamp, degToRad: rad } = THREE.MathUtils, PI = Math.PI;
const soft = (t) => t * t * t * (t * (6 * t - 15) + 10), part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const knit = (base, hole) => paint(32, 32, (g) => { g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = hole; for (const [x, y] of [[8, 8], [24, 8], [0, 24], [16, 24], [32, 24]]) { g.beginPath(); g.ellipse(x, y, 4.6, 5.4, 0, 0, 7); g.fill(); } });

// ---- the headphones: 1 = from the middle to a stem ----
function headphones() {
  const root = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xa9b6a3, metalness: .72, roughness: .36 }), steel = new THREE.MeshStandardMaterial({ color: 0xc8c8c4, metalness: 1, roughness: .2 }), rubber = new THREE.MeshStandardMaterial({ color: 0xc3ccb9, roughness: .55 });
  // Two arcs that meet above the ears, with a net between them
  const arc = (a, r, w) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * (r + .147), w * soft(clamp((Math.sin(a) - .42) / .5, 0, 1)));
  const band = new THREE.Group(); root.add(band);
  for (const s of [-1, 1]) band.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => arc((i / 40) * PI, 1, .2 * s).add(new THREE.Vector3(0, 0, .035 * s)))), 90, .068, 14), rubber));
  const net = new THREE.PlaneGeometry(1, 1, 50, 10), p = net.attributes.position, mesh = knit('#b9c2ae', '#8d9884');
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, e = arc(lerp(.42, PI - .42, u), 1 - .11 * (1 - v * v) * Math.sin(u * PI) ** .5, .2 * v); p.setXYZ(i, e.x, e.y, e.z); }
  net.computeVertexNormals(); mesh.repeat.set(44, 9); band.add(new THREE.Mesh(net, new THREE.MeshStandardMaterial({ map: mesh, side: THREE.DoubleSide, roughness: .95 })));
  // A cup is turned on a lathe, then squeezed into a rounded rectangle
  const turn = (pts) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 72); g.rotateX(PI / 2); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), r = Math.hypot(x, y) || 1, c = Math.abs(x / r), n = Math.abs(y / r), k = ((c / .5) ** 2.9 + (n / .61) ** 2.9) ** (-1 / 2.9); q.setXY(i, x * k, y * k); } g.computeVertexNormals(); return g; };
  const cloth = knit('#aeb7a4', '#7f8a78'); cloth.repeat.set(90, 16);
  const cups = [-1, 1].map((s) => {
    const pivot = new THREE.Group(), cup = new THREE.Group(); pivot.position.set(s, -.22, 0); cup.position.y = -.62; pivot.add(cup); root.add(pivot);
    cup.add(new THREE.Mesh(turn([[0, .2], [.25, .197], [.5, .183], [.7, .155], [.84, .115], [.93, .065], [.985, .01], [1, -.05], [.985, -.09], [.95, -.1]].reverse()), metal));
    const pad = new THREE.Mesh(turn([[.94, -.08], [.985, -.13], [1, -.2], [.985, -.29], [.93, -.35], [.84, -.375], [.74, -.36], [.66, -.31], [.62, -.23], [.61, -.13]]), new THREE.MeshStandardMaterial({ map: cloth, roughness: 1, side: THREE.DoubleSide })); cup.add(pad);
    const name = paint(256, 256, (g) => { g.fillStyle = '#4c544a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#59624f'; for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { g.beginPath(); g.arc(i * 8 + (j % 2) * 4, j * 8, 1.7, 0, 7); g.fill(); } g.fillStyle = '#a9b59d'; g.font = '700 150px RC, sans-serif'; g.textAlign = 'center'; g.fillText(s < 0 ? 'L' : 'R', 128, 182); });
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(.7, .86), new THREE.MeshStandardMaterial({ map: name, roughness: 1 })); inside.rotation.y = PI; inside.position.z = -.15; cup.add(inside);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .3, 20), steel); rod.position.set(s, -.1, 0); const ring = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .05, 28), steel); ring.position.set(s, .0, 0); root.add(rod, ring);
    if (s > 0) { const crown = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .06, 24), steel); crown.position.set(-.22, .59, .02); cup.add(crown); }
    return { s, pivot, cup };
  });
  // worn 0: flat on the desk. 1: around a head. wide: pulled open
  return { root, set(worn, wide) { band.scale.x = 1 + wide * .1; for (const { s, pivot, cup } of cups) { pivot.position.x = s * (1 + wide * .1); pivot.rotation.z = -s * lerp(rad(30), -wide * .16, worn); cup.rotation.y = s * lerp(rad(14), rad(84), worn); } } };
}

// ---- the glasses: 1 = from the nose to a hinge ----
function glasses() {
  const root = new THREE.Group(), black = new THREE.MeshPhysicalMaterial({ color: 0x08080a, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 });
  const lens = (s) => { const c = new THREE.Shape(), P = [[.13, .13], [.24, .225], [.76, .235], [.89, .16], [.86, -.12], [.7, -.27], [.34, -.27], [.19, -.1]].map(([x, y]) => new THREE.Vector2(x * s, y)); const at = (i) => P[(i + 8) % 8]; c.moveTo((at(0).x + at(1).x) / 2, (at(0).y + at(1).y) / 2); for (let i = 1; i <= 8; i++) c.quadraticCurveTo(at(i).x, at(i).y, (at(i).x + at(i + 1).x) / 2, (at(i).y + at(i + 1).y) / 2); return c; };
  const f = new THREE.Shape(); f.moveTo(0, .2); f.quadraticCurveTo(.1, .2, .17, .28); f.quadraticCurveTo(.55, .34, 1.0, .29); f.lineTo(1.03, .14); f.quadraticCurveTo(.95, .1, .93, -.02); f.quadraticCurveTo(.88, -.3, .69, -.31); f.lineTo(.35, -.31); f.quadraticCurveTo(.19, -.29, .11, -.04); f.quadraticCurveTo(.07, .07, 0, .075);
  f.quadraticCurveTo(-.07, .07, -.11, -.04); f.quadraticCurveTo(-.19, -.29, -.35, -.31); f.lineTo(-.69, -.31); f.quadraticCurveTo(-.88, -.3, -.93, -.02); f.quadraticCurveTo(-.95, .1, -1.03, .14); f.lineTo(-1.0, .29); f.quadraticCurveTo(-.55, .34, -.17, .28); f.quadraticCurveTo(-.1, .2, 0, .2);
  const holes = [lens(1), lens(-1)]; f.holes.push(...holes);
  const bend = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * .07); g.computeVertexNormals(); return g; };
  root.add(new THREE.Mesh(bend(new THREE.ExtrudeGeometry(f, { depth: .05, bevelSize: .01, bevelThickness: .014, bevelSegments: 4, curveSegments: 18 })), black));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .03, metalness: .1, side: THREE.DoubleSide, depthWrite: false }); for (const h of holes) { const m = new THREE.Mesh(bend(new THREE.ShapeGeometry(h, 18)), glass); m.position.z = .025; root.add(m); }
  for (const s of [-1, 1]) {
    const path = new THREE.CatmullRomCurve3([[1.0, .2, .1], [1.03, .2, .5], [1.03, .19, 1.1], [.98, .14, 1.55], [.88, -.1, 2.02]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z))), side = new THREE.Shape(); side.absellipse(0, 0, .058, .024, 0, PI * 2);
    const g = new THREE.ExtrudeGeometry(side, { steps: 60, extrudePath: path, curveSegments: 14 }); root.add(new THREE.Mesh(g, black));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.044, 18, 12), black); tip.scale.set(.5, 1.35, .9); tip.position.copy(path.getPoint(1)); root.add(tip);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .09), new THREE.MeshStandardMaterial({ color: 0xcfcfd2, metalness: 1, roughness: .25 })); hinge.position.set(s * .95, .2, .16); root.add(hinge);
  }
  return { root, set() {}, rims: holes.map((h) => h.getPoints(8).map((p) => new THREE.Vector3(p.x, p.y, .025 + p.x ** 2 * .07))) };
}

// Where each one lies in its photo: middle x, middle y, one unit as a part of the width, and how it is turned
const KINDS = { headphones: { make: headphones, on: [.4366, .392, .35], turn: 0, time: 2050, show: .8 }, glasses: { make: glasses, on: [.514, .125, .284], turn: rad(50), time: 1900, show: .6 } };

export function setupWear() {
  const box = document.createElement('div'); if (!box.showPopover) return null;
  box.className = 'wear'; box.popover = 'manual'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<i></i><canvas></canvas>'; document.body.append(box);
  const canvas = box.lastChild, haze = box.firstChild; let gl = null, scene, camera, now = null, raf = 0, ctx = null; const made = {}, v = new THREE.Vector3();
  const ready = () => {
    if (gl) return; gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.05;
    scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .75; camera = new THREE.PerspectiveCamera(35, 1, .04, 60);
    const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-3, 5, 5); scene.add(key);
    for (const k in KINDS) { made[k] = KINDS[k].make(); made[k].root.visible = false; scene.add(made[k].root); } for (const k in made) { made[k].root.visible = true; gl.compile(scene, camera); made[k].root.visible = false; }
  };
  const size = () => { const W = innerWidth, H = innerHeight, r = Math.min(devicePixelRatio, 2); if (canvas.width !== Math.round(W * r) || canvas.height !== Math.round(H * r)) { gl.setPixelRatio(r); gl.setSize(W, H, false); } camera.aspect = W / H; };
  // A soft bump when it sits on your head
  const bump = (f, vol) => { try { ctx ||= new AudioContext(); ctx.resume(); const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .25); } catch { /* quiet */ } };

  // t: 0 = on the desk, 1 = on your face
  const draw = (t) => {
    const { kind, el } = now, K = KINDS[kind], o = made[kind], W = innerWidth, H = innerHeight, tan = Math.tan(rad(17.5)), it = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, turn = now.turn;
    // The photo, in pixels: the middle of the object after the desk has turned it
    const ox = (K.on[0] - .5) * w, oy = (K.on[1] - .5) * h, px = it.left + it.width / 2 + ox * Math.cos(turn) - oy * Math.sin(turn), py = it.top + it.height / 2 + ox * Math.sin(turn) + oy * Math.cos(turn), far = H / (2 * tan * K.on[2] * w);
    const a = soft(part(t, 0, .44)), b = part(t, .5, 1), c = b * b * (3 - 2 * b), away = Math.max(kind === 'headphones' ? 5.4 : 4.6, 1.5 / (tan * (W / H))), hang = Math.sin(part(t, .3, .7) * PI);
    let x = lerp(((px - W / 2) / H) * 2 * tan * far, 0, a), y = lerp((-(py - H / 2) / H) * 2 * tan * far, 0, a), z = -lerp(far, away, a), rx, rz = -turn * (1 - a), ry = 0, fov = lerp(35, 2 * Math.atan((Math.tan(rad(42)) * 1.45) / Math.max(1.45, W / H)) / rad(1), c); // a wider screen must not show more of the cups
    if (kind === 'headphones') { y = lerp(y, .86, c) - (1 - c) * a * -.12; z = lerp(z, -.095, c); rx = -.3 * hang; ry = Math.sin(part(t, .12, .75) * PI) * .32; o.set(soft(part(t, .16, .56)), Math.sin(part(t, .36, 1) * PI) * 1.3); }
    else { rx = lerp(K.turn, 0, soft(part(t, .12, .6))) - .1 * hang; ry = Math.sin(part(t, .1, .7) * PI) * -.2; y = lerp(y, -.03, c) + (1 - c) * a * .1; z = lerp(z, -.2, c); }
    o.root.position.set(x, y, z); o.root.rotation.set(rx, ry, rz, 'ZYX'); camera.fov = fov; camera.updateProjectionMatrix(); gl.render(scene, camera);
    const near = kind === 'glasses' ? part(t, .8, .97) : part(t, .86, 1); canvas.style.opacity = kind === 'glasses' ? 1 - near : part(t, 0, .05); canvas.style.filter = near > .01 ? `blur(${(near * (kind === 'glasses' ? 16 : 5)).toFixed(1)}px)` : '';
    if (kind === 'glasses') { // Without them the world is a blur, except through the lenses
      canvas.style.opacity = Math.min(part(t, 0, .05), 1 - near); const blur = 11 * soft(part(t, .06, .4)) * (1 - part(t, .84, 1)); haze.style.backdropFilter = haze.style.webkitBackdropFilter = blur > .1 ? `blur(${blur.toFixed(1)}px)` : 'none'; o.root.updateMatrixWorld();
      const holes = o.rims.map((l) => { const s = l.map((p) => { v.copy(p).applyMatrix4(o.root.matrixWorld).project(camera); return `${((v.x * .5 + .5) * W).toFixed(1)}px ${((.5 - v.y * .5) * H).toFixed(1)}px`; }); return [...s, s[0], '0 0'].join(','); });
      haze.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${holes.join(',')})`;
    }
  };
  const run = (from, to, ms, each) => new Promise((done) => { const t0 = performance.now(); cancelAnimationFrame(raf); const step = (n) => { const p = clamp((n - t0) / ms, 0, 1), t = lerp(from, to, p); draw(t); each?.(t); if (p < 1) raf = requestAnimationFrame(step); else done(); }; step(t0); });
  // Once worn it moves inside the window, under the close button. To fly it has to be above everything
  const settle = (d) => { box.hidePopover(); box.popover = null; d.append(box); };
  const raise = () => { if (!box.popover) { box.popover = 'manual'; document.body.append(box); } if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); };
  addEventListener('resize', () => { if (now?.rest) { size(); draw(1); } });

  return {
    warm() { try { ready(); } catch { /* no 3D here */ } }, get busy() { return !!now; },
    // open() is called when the thing is close enough to hide the change
    async on(el, open) {
      if (now) return true; try { ready(); } catch { return false; }
      const kind = el.dataset.wear, K = KINDS[kind], pic = el.firstChild, m = new DOMMatrix(getComputedStyle(el).transform);
      now = { kind, el, turn: Math.atan2(m.b, m.a) }; for (const k in made) made[k].root.visible = k === kind; haze.hidden = kind !== 'glasses'; size(); draw(0); raise();
      // The photo left behind turns into the shadow
      now.shade = pic.animate([{ filter: 'brightness(1) blur(0px)', opacity: 1 }, { filter: 'brightness(0) blur(8px)', opacity: .3, offset: .22 }, { filter: 'brightness(0) blur(26px)', opacity: 0 }], { duration: K.time * .5, fill: 'forwards', easing: 'linear', id: 'shade' });
      let shown = false, hit = false, keep = true;
      await run(0, 1, K.time, (t) => { if (!shown && t > K.show) { shown = true; keep = open() !== false; if (keep) raise(); } if (!hit && t > .9) { hit = true; bump(kind === 'glasses' ? 210 : 105, kind === 'glasses' ? .04 : .16); } });
      now.rest = true; if (!keep) await this.off(() => {}); else { const d = document.querySelector('dialog[open]'); if (d) settle(d); } return true;
    },
    async off(close) {
      if (!now) return close(); const { kind, el, shade } = now, K = KINDS[kind], mid = K.time * .55 * .5; now.rest = false; raise(); bump(kind === 'glasses' ? 160 : 80, .05); close(mid);
      await run(1, 0, K.time * .62, (t) => { shade.pause(); shade.currentTime = Math.min(1, t * 2) * K.time * .5; }); shade.cancel(); box.hidePopover(); now = null; el.firstChild.style.opacity = '';
    },
  };
}
