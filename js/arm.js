// The Fasm Robotics arm: real CAD parts, real joint layout, solved with a two-link IK.
import * as THREE from 'three';
import { toCreasedNormals } from '../vendor/BufferGeometryUtils.js';

// [byte offset, vertices, triangles] of each piece in arm.json (base64) (positions int16, then indices uint16)
const PARTS = {
  base_link: {"black": [0, 5888, 11972]},
  link_1: {"black": [107160, 18186, 36500], "gold": [435276, 10396, 21000]},
  link_2: {"black": [623652, 18141, 36380], "gold": [950780, 13848, 28000]},
  link_3: {"black": [1201868, 12959, 25959], "gold": [1435376, 13849, 28000]},
  link_4: {"black": [1686472, 2710, 5165]},
};
const SCALE = 3.3 / 32767, SIDE = 1.15, UPPER = 2.5, FORE = 3.3;
const clamp = THREE.MathUtils.clamp;

export async function loadArm(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('arm model ' + res.status);
  const buf = Uint8Array.from(atob((await res.json()).data), (c) => c.charCodeAt(0)).buffer;
  const black = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.55, metalness: 0.1 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a23a, roughness: 0.32, metalness: 0.55 });

  const part = (name) => {
    const group = new THREE.Group();
    for (const [tone, [offset, nv, nf]] of Object.entries(PARTS[name])) {
      const src = new Int16Array(buf, offset, nv * 3), pos = new Float32Array(src.length);
      for (let i = 0; i < src.length; i++) pos[i] = src[i] * SCALE;
      let g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, offset + nv * 6, nf * 3), 1));
      g = toCreasedNormals(g, 0.6);
      const m = new THREE.Mesh(g, tone === 'gold' ? gold : black);
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    }
    return group;
  };

  const root = new THREE.Group(), yaw = new THREE.Group(), shoulder = new THREE.Group(),
    roll = new THREE.Group(), elbow = new THREE.Group(), tip = new THREE.Group();
  root.add(part('base_link'), yaw);
  yaw.add(part('link_1'), shoulder);
  shoulder.position.y = 1; shoulder.add(part('link_2'), roll);
  roll.position.set(SIDE, 0, 0.3); roll.add(part('link_3'), elbow);
  elbow.position.z = -2.8; elbow.add(part('link_4'), tip);
  tip.position.z = -FORE;

  const magnet = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.24, 28), gold);
  magnet.rotation.x = Math.PI / 2; magnet.castShadow = true; tip.add(magnet);

  const pose = { yaw: 0, shoulder: 0, roll: Math.PI / 2, elbow: 0 };
  const apply = () => {
    yaw.rotation.y = pose.yaw; shoulder.rotation.x = pose.shoulder;
    roll.rotation.z = pose.roll; elbow.rotation.y = pose.elbow;
  };
  // Tip target in cylinder coordinates around the base: a = angle (0 faces the viewer), r, y.
  const solve = (a, r, y) => {
    const reach = Math.sqrt(Math.max(0.2, r * r - SIDE * SIDE)), v = y - 1;
    const d = clamp(Math.hypot(reach, v), 1.2, UPPER + FORE - 0.02);
    const lift = Math.atan2(v, reach);
    const s = Math.acos(clamp((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d), -1, 1));
    const e = Math.acos(clamp((UPPER * UPPER + FORE * FORE - d * d) / (2 * UPPER * FORE), -1, 1));
    return { yaw: a - Math.atan2(SIDE, -reach), shoulder: lift + s, roll: Math.PI / 2, elbow: Math.PI - e };
  };
  // Pull the joints apart so the gears show. t from 0 to 1
  const explode = (t) => {
    yaw.position.y = t * 0.95; shoulder.position.x = t * 1.05; roll.position.z = 0.3 - t * 0.95; elbow.position.z = -2.8 - t * 0.75;
  };
  const tipWorld = (v) => tip.getWorldPosition(v);
  return { root, explode, pose, apply, solve, tipWorld };
}
