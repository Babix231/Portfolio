// The robot arm in the studio: follows the pointer, comes apart, or goes where the sliders say.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { loadArm } from './arm.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = THREE.MathUtils.clamp;

export async function armViewer(canvas, box, apart) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture; scene.environmentIntensity = 0.5;
  const key = new THREE.SpotLight(0xfff1dc, 520, 0, 0.62, 0.75); key.position.set(-6.5, 11, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight(0xffb45a, 3.4); rim.position.set(7, 4, -7);
  const cool = new THREE.DirectionalLight(0x9db8ff, 1.2); cool.position.set(-8, 3, -5);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x6b655d, roughness: 0.95, envMapIntensity: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.587; floor.receiveShadow = true;
  scene.fog = new THREE.Fog(0x1d1b1a, 15, 34); scene.background = new THREE.Color(0x1d1b1a);
  const arm = await loadArm('assets/arm.json');
  arm.root.traverse((o) => { if (o.isMesh) { const gold = o.material.color.r > 0.4; o.material.roughness = gold ? 0.24 : 0.42; o.material.metalness = gold ? 0.9 : 0.35; } });
  scene.add(key, key.target, rim, cool, floor, arm.root);

  const tip = { a: 0.5, r: 3.9, y: 2.1 }, goal = arm.solve(tip.a, tip.r, tip.y); Object.assign(arm.pose, goal);
  let hand = false, open = 0, openTo = 0, moved = -1e9, mx = 0, my = 0, view = 0.3, drag = null;
  const J = [['yaw', 'Base', -180, 180], ['shoulder', 'Shoulder', 10, 150], ['roll', 'Twist', -180, 180], ['elbow', 'Elbow', 0, 143]];
  const deg = (r) => ((Math.round((r * 180) / Math.PI) + 540) % 360) - 180;
  const rows = J.map(([k, name, min, max]) => {
    const l = document.createElement('label'); l.className = 'joint'; l.innerHTML = `<span>${name}</span><input type="range" id="j-${k}" min="${min}" max="${max}"><output></output>`;
    const i = l.querySelector('input'), o = l.querySelector('output');
    i.oninput = () => { hand = true; goal[k] = (i.value * Math.PI) / 180; o.textContent = i.value + '°'; };
    box.append(l); return [k, i, o];
  });
  apart.onclick = () => { openTo = openTo ? 0 : 1; apart.setAttribute('aria-pressed', !!openTo); apart.textContent = openTo ? 'Put it together' : 'Take it apart'; };
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height;
    if (drag !== null) { view -= (e.clientX - drag) * 0.006; drag = e.clientX; } else { hand = false; moved = performance.now(); }
  });
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });

  let last = performance.now();
  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (!canvas.seen) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, pr = renderer.getPixelRatio(), k = (s) => (calm ? 1 : 1 - Math.exp(-s * dt));
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const wide = w / h > 1;
    if (!hand) {
      const s = now / 1000, live = now - moved < 3500;
      const to = live ? { a: view + (mx - (wide ? 0.36 : 0.5)) * 3, r: 3.2 + my * 1.5, y: 4.6 - my * 4.6 } : { a: 0.5 + Math.sin(s * 0.5) * 0.8, r: 3.7 + Math.sin(s * 0.37) * 0.5, y: 1.9 + Math.sin(s * 0.8) * 0.9 };
      if (!calm || live) for (const c in to) tip[c] += (to[c] - tip[c]) * k(5);
      Object.assign(goal, arm.solve(clamp(tip.a, -2.2, 2.6), tip.r, tip.y));
    }
    for (const [n, i, o] of rows) { arm.pose[n] += (goal[n] - arm.pose[n]) * k(hand ? 7 : 14); if (!hand) { i.value = deg(arm.pose[n]); o.textContent = i.value + '°'; } }
    open += (openTo - open) * k(4); arm.explode(open); arm.apply();
    const d = (wide ? 14.5 : 19) + open * 4.5;
    camera.position.set(Math.sin(view) * d, d * 0.27, Math.cos(view) * d); camera.lookAt(0, 1.7 + open * 0.7, 0);
    camera.setViewOffset(w, h, wide ? w * 0.15 : 0, wide ? 0 : h * 0.17, w, h);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(tick);
}
