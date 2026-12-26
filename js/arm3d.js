// A small viewer for the robot arm, loaded when it scrolls into view.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { loadArm } from './arm.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function armViewer(canvas, box) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture; scene.environmentIntensity = 0.9;
  const sun = new THREE.DirectionalLight(0xffffff, 3.6);
  sun.position.set(-6, 10, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.28, color: 0x171b3c }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.587; floor.receiveShadow = true;
  const arm = await loadArm('assets/arm.json');
  scene.add(sun, floor, arm.root);

  const goal = arm.solve(0.5, 3.9, 2.1); Object.assign(arm.pose, goal);
  let hand = false, view = 0.35, drag = null;
  const J = [['yaw', 'Base', -180, 180], ['shoulder', 'Shoulder', 10, 150], ['roll', 'Twist', -180, 180], ['elbow', 'Elbow', 0, 143]];
  const deg = (r) => ((Math.round((r * 180) / Math.PI) + 540) % 360) - 180;
  const rows = J.map(([k, name, min, max]) => {
    const l = document.createElement('label'); l.className = 'joint';
    l.innerHTML = `<span>${name}</span><input type="range" id="j-${k}" min="${min}" max="${max}"><output></output>`;
    const i = l.querySelector('input'), o = l.querySelector('output');
    i.oninput = () => { hand = true; goal[k] = (i.value * Math.PI) / 180; o.textContent = i.value + '°'; };
    box.append(l); return [k, i, o];
  });
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag !== null) { view -= (e.clientX - drag) * 0.006; drag = e.clientX; } });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });

  let last = performance.now();
  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (!canvas.seen) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, pr = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    if (!hand && !still) { const s = now / 1000; Object.assign(goal, arm.solve(0.5 + Math.sin(s * 0.5) * 0.7, 3.7 + Math.sin(s * 0.37) * 0.5, 1.9 + Math.sin(s * 0.8) * 0.9)); }
    for (const [k, i, o] of rows) {
      arm.pose[k] += (goal[k] - arm.pose[k]) * (still ? 1 : 1 - Math.exp(-7 * dt));
      if (!hand) { i.value = deg(arm.pose[k]); o.textContent = i.value + '°'; }
    }
    arm.apply();
    const d = 15 / Math.min(1, camera.aspect * 0.95);
    camera.position.set(Math.sin(view) * d, d * 0.36, Math.cos(view) * d); camera.lookAt(0, 1.55, 0.3);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(tick);
}
