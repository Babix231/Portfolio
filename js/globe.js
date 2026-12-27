// The trip: a globe of dots that turns to each place while the photo changes.
import * as THREE from 'three';
import { PHOTOS } from './content.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const spot = ([lat, lon], r = 1) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return new THREE.Vector3(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r); };

export function setupTrip($) {
  const canvas = $('globe'); let i = PHOTOS.length - 1, turn = null, drawArc = null;
  const tabs = PHOTOS.map((p, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.where; b.onclick = () => go(k); $('t-list').append(b); return b; });
  function go(k, quiet) {
    const back = k < i, was = i; i = (k + PHOTOS.length) % PHOTOS.length; const p = PHOTOS[i], img = $('t-photo');
    img.src = p.src; img.alt = `Me in ${p.where}`; img.style.aspectRatio = p.r; $('t-where').textContent = p.where; $('t-when').textContent = p.when;
    tabs.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('t-list').scrollTo({ left: tabs[i].offsetLeft - $('t-list').clientWidth / 2 + tabs[i].offsetWidth / 2, behavior: quiet || calm ? 'instant' : 'smooth' });
    if (!quiet && !calm) {
      img.animate({ opacity: [0, 1], transform: [`translateX(${back ? -70 : 70}px) rotate(${back ? -5 : 5}deg) scale(.94)`, 'none'] }, { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' });
      img.nextElementSibling.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { duration: 480, delay: 120, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' });
    }
    turn?.(i, was, quiet);
  }
  $('t-prev').onclick = () => go(i - 1); $('t-next').onclick = () => go(i + 1);
  canvas.closest('dialog').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); else if (e.key === 'ArrowLeft') go(i - 1); });

  async function start() {
    const bits = Uint8Array.from(atob((await (await fetch('assets/land.txt')).text()).trim()), (c) => c.charCodeAt(0));
    const land = (lat, lon) => { const n = Math.min(179, Math.floor(90 - lat)) * 360 + Math.min(359, Math.floor(lon + 180)); return (bits[n >> 3] >> (7 - (n & 7))) & 1; };
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20), world = new THREE.Group(); scene.add(world);
    world.add(new THREE.Mesh(new THREE.SphereGeometry(0.992, 64, 48), new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 n; void main(){ float l=clamp(dot(n,normalize(vec3(-.5,.6,.7))),0.,1.), e=pow(1.-n.z,2.5); gl_FragColor=vec4(mix(vec3(.035,.13,.36),vec3(.09,.29,.66),l)+e*vec3(.25,.42,.6),1.); }' })));
    const pts = [], n = 26000, gold = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < n; k++) { const y = 1 - (2 * (k + 0.5)) / n, r = Math.sqrt(1 - y * y), a = gold * k, x = Math.sin(a) * r, z = Math.cos(a) * r; if (land((Math.asin(y) * 180) / Math.PI, (Math.atan2(x, z) * 180) / Math.PI)) pts.push(x, y, z); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const dots = new THREE.ShaderMaterial({ transparent: true, uniforms: { s: { value: 5 } }, vertexShader: 'uniform float s; varying float f; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); f=normalize(normalMatrix*position).z; gl_PointSize=s*(.55+.45*f)/-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying float f; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||f<0.) discard; gl_FragColor=vec4(1.,1.,1.,smoothstep(0.,.35,f)*.95*smoothstep(.5,.38,d)); }' });
    world.add(new THREE.Points(geo, dots));
    const red = new THREE.MeshBasicMaterial({ color: 0xff3b3f });
    const pins = PHOTOS.map((p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 20, 14), red); m.position.copy(spot(p.at, 1.006)); world.add(m); return m; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff3b3f, transparent: true, side: THREE.DoubleSide })); world.add(ring);
    const arcs = PHOTOS.slice(1).map((p, k) => {
      const a = spot(PHOTOS[k].at), b = spot(p.at), w = a.angleTo(b), way = [];
      for (let s = 0; s <= 64; s++) { const t = s / 64; way.push(a.clone().multiplyScalar(Math.sin((1 - t) * w)).add(b.clone().multiplyScalar(Math.sin(t * w))).divideScalar(Math.sin(w)).multiplyScalar(1.006 + Math.sin(Math.PI * t) * w * 0.16)); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way), 96, 0.0042, 8), red); m.count = m.geometry.index.count; m.t = 0; world.add(m); return m;
    });
    const face = (at) => { const x = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), ((at[0] - 8) * Math.PI) / 180), y = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (-at[1] * Math.PI) / 180); return x.multiply(y); };
    const goal = face(PHOTOS[i].at); world.quaternion.copy(goal);
    turn = (k, was, quiet) => { goal.copy(face(PHOTOS[k].at)); if (quiet) world.quaternion.copy(goal); ring.position.copy(spot(PHOTOS[k].at, 1.008)); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), spot(PHOTOS[k].at)); };
    turn(i, i, true);
    let drag = null, free = 0; const q = new THREE.Quaternion();
    canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; const k = 2.4 / canvas.clientHeight; q.setFromEuler(new THREE.Euler((e.clientY - drag[1]) * k, (e.clientX - drag[0]) * k, 0)); world.quaternion.premultiply(q); drag = [e.clientX, e.clientY]; free = performance.now(); });
    for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });
    let last = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (!canvas.seen) return;
      const w = canvas.clientWidth, h = canvas.clientHeight, pr = renderer.getPixelRatio();
      if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dots.uniforms.s.value = h * pr * 0.031; }
      camera.position.z = 4.25;
      if (!drag && now - free > 2500) world.quaternion.slerp(goal, calm ? 1 : 1 - Math.exp(-3.4 * dt));
      arcs.forEach((m, k) => { const to = k < i ? 1 : 0; m.t += (to - m.t) * (calm ? 1 : 1 - Math.exp(-3 * dt)); m.geometry.setDrawRange(0, Math.floor((m.count * m.t) / 6) * 6); });
      const s = calm ? 0.5 : (now / 1700) % 1; ring.scale.setScalar(0.018 + s * 0.075); ring.material.opacity = 1 - s; pins.forEach((m, k) => m.scale.setScalar(k === i ? 1.5 : 1));
      renderer.render(scene, camera);
    };
    requestAnimationFrame(tick);
  }
  go(i, true);
  return { start, show: (id) => go(Math.max(0, id ? PHOTOS.findIndex((p) => p.id === id) : i), true) };
}
