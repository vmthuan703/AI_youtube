// engine/topics30.js — 3.0 topic sets (T.topic.<name>(st, o)). One builder per world the channel's scripts keep visiting, so a
// new topic starts from a tested set instead of from zero. Every set: floor at y 0, the open side faces +z, the subject spot
// is near [0, 0, 0], and o.seed changes the scatter. Recommended look per set: TOPIC_LOOK[name] (T.cine.stage(T, { look })).
//
//   nature      desert · jungle · cave · volcano · arctic · canyon
//   history     egyptTemple · castleHall · medievalVillage · wildWest · romanForum · trench
//   life        office · courtroom · airplaneCabin · carInterior · subwayCar · prisonCell · operatingRoom
//   sci / dark  spaceStation · bloodVessel · hauntedHouse · ruinedCity
import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';
import { rng, shade, mix } from './core.js';
import { mat, box, rbox, cyl, sphere, cone, torus, plane, group, at, lamp, glow, ground } from './kit3d.js';

export const TOPIC_LOOK = { desert: 'clearDay', jungle: 'fogMorning', cave: 'night', volcano: 'dusk', arctic: 'snowDay', canyon: 'goldenHour',
  egyptTemple: 'goldenHour', castleHall: 'interiorWarm', medievalVillage: 'overcast', wildWest: 'goldenHour', romanForum: 'clearDay', trench: 'overcast',
  office: 'interiorCool', courtroom: 'interiorWarm', airplaneCabin: 'interiorCool', carInterior: 'clearDay', subwayCar: 'interiorCool', prisonCell: 'interiorCool', operatingRoom: 'interiorCool',
  spaceStation: 'interiorCool', bloodVessel: 'night', hauntedHouse: 'night', ruinedCity: 'overcast' };
export const TOPICS = Object.keys(TOPIC_LOOK);

const nz = (seed) => { const r = rng(seed); return createNoise2D(r); };
function heightField(w, d, seg, fn, col, o = {}) {
  const g = new THREE.PlaneGeometry(w, d, seg, seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, fn(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(col, { rough: o.rough ?? 0.95, flat: o.flat })); m.receiveShadow = true; m.castShadow = !!o.cast; return m;
}
const clear = (x, z, r = 3) => Math.max(0, Math.min(1, (Math.hypot(x, z) - r) / 6));   // flat near the subject spot
function room(st, w, d, h, o = {}) {
  const wm = mat(o.wall, { rough: 0.9 }); st.add(ground(w, d, o.floor, null, { rough: o.floorRough ?? 0.6 }));
  st.add(box(w, h, 0.2, wm, 0, h / 2, -d / 2)); for (const s of [-1, 1]) st.add(box(0.2, h, d, wm, s * w / 2, h / 2, 0));
  if (o.ceiling !== false) st.add(box(w, 0.12, d, mat(shade(o.wall, 0.08)), 0, h + 0.06, 0));
}
const scatter = (n, seed, fn) => { const r = rng(seed); for (let i = 0; i < n; i++) fn(r, i); };

// ---------------------------------------------------------------- nature
export function desert(st, o = {}) { const n = nz(o.seed || 3);
  st.add(heightField(160, 160, 120, (x, z) => (n(x * 0.03, z * 0.03) * 2.2 + n(x * 0.1, z * 0.1) * 0.3) * clear(x, z, 4) + 0.02, o.sand || '#e0b878'));
  scatter(18, 7, (r) => { const x = (r() - 0.5) * 60, z = -8 - r() * 40; st.add(at(cactus(r), x, 0, z)); });
  scatter(10, 9, (r) => st.add(at(sphere(0.4 + r() * 0.8, mat('#b08a5a', { flat: true }), 0, 0, 0, 7, 5), (r() - 0.5) * 40, 0.1, -4 - r() * 30))); }
function cactus(r) { const c = mat('#4a8a4a', { rough: 0.7 }), g = group(at(cyl(0.18, 0.2, 2.2, c), 0, 1.1, 0)); for (const s of [-1, 1]) if (r() > 0.3) g.add(at(cyl(0.12, 0.12, 0.8, c), s * 0.38, 1.2 + r() * 0.5, 0), at(cyl(0.12, 0.12, 0.4, c), s * 0.2, 1.0 + r() * 0.3, 0)); g.children.forEach((m, i) => { if (i % 2 === 0 && i) m.rotation.z = Math.PI / 2; }); return g; }
export function jungle(st, o = {}) { const n = nz(o.seed || 5);
  st.add(heightField(120, 120, 90, (x, z) => n(x * 0.05, z * 0.05) * 1.2 * clear(x, z, 3), '#3a5a2a'));
  scatter(70, 11, (r) => { const x = (r() - 0.5) * 50, z = -3 - r() * 40; if (Math.abs(x) < 2.5 && z > -6) return; st.add(at(tree(r, '#2a6a3a'), x, 0, z)); });
  scatter(60, 13, (r) => { const x = (r() - 0.5) * 24, z = 2 - r() * 16; if (Math.hypot(x, z) < 2) return; const f = cone(0.5 + r() * 0.5, 0.9, mat(mix('#3a8a3a', '#5aa04a', r()), { rough: 0.8 }), x, 0.45, z, 6); f.rotation.x = Math.PI; f.position.y = 0.5; st.add(f); }); }
function tree(r, c) { const h = 6 + r() * 6, g = group(at(cyl(0.18, 0.3, h, mat('#5a4030')), 0, h / 2, 0)); for (let i = 0; i < 4; i++) g.add(at(sphere(1.2 + r(), mat(shade(c, (r() - 0.5) * 0.3), { rough: 0.85 }), 0, 0, 0, 10, 8), (r() - 0.5) * 2, h + (r() - 0.3), (r() - 0.5) * 2)); return g; }
export function cave(st, o = {}) { const n = nz(o.seed || 8), r = rng(o.seed || 8);
  st.add(heightField(40, 40, 60, (x, z) => n(x * 0.2, z * 0.2) * 0.15, '#4a4248'));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(9, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a3238', { side: THREE.BackSide, rough: 1, flat: true })); const p = shell.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + n(v.x * 0.3, v.z * 0.3 + v.y * 0.2) * 0.18; p.setXYZ(i, v.x * k, v.y * 0.55 * k, v.z * k); } shell.geometry.computeVertexNormals(); st.add(shell);
  for (let i = 0; i < 24; i++) { const x = (r() - 0.5) * 12, z = -r() * 8, h = 0.5 + r() * 1.4; st.add(cone(0.15 + r() * 0.2, h, mat('#5a5058'), x, 4.6 - h / 2, z, 7)).rotation.x = Math.PI; if (r() > 0.5) st.add(cone(0.2, h * 0.7, mat('#5a5058'), x + 0.2, h * 0.35, z, 7)); }
  for (let i = 0; i < 8; i++) st.add(at(glow('#5ad8ff', 0.25, 0.9), (r() - 0.5) * 10, 0.3 + r() * 2, -r() * 7));
  if (o.torch !== false) st.add(at(lamp('#ffa040', 6, 9), 1.2, 1.6, 1)); }
export function volcano(st, o = {}) { const n = nz(o.seed || 4);
  st.add(heightField(200, 200, 140, (x, z) => { const d = Math.hypot(x, z + 60); return Math.max(0, 26 - d * 0.75) * (d < 9 ? d / 9 : 1) + n(x * 0.06, z * 0.06) * 1.2 * clear(x, z, 4); }, '#3a2a2a', { flat: true }));
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 60), mat('#ff6a1a', { emissive: new THREE.Color('#ff4a0a'), toon: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = (i - 3) * 0.35; m.position.set((i - 3) * 2.5, 0.08, -32); st.add(m); }
  st.add(at(lamp('#ff5a1a', 30, 40), 0, 14, -60), at(glow('#ff6a2a', 14, 0.6), 0, 26, -60)); }
export function arctic(st, o = {}) { const n = nz(o.seed || 6);
  st.add(heightField(160, 160, 100, (x, z) => n(x * 0.02, z * 0.02) * 1.5 * clear(x, z, 5), '#eef4fa', { rough: 0.5 }));
  scatter(14, 3, (r) => { const s = 2 + r() * 6, m = at(cone(s, s * 1.6, mat('#d8e8f8', { flat: true, rough: 0.3 }), 0, 0, 0, 5), (r() - 0.5) * 120, s * 0.6, -30 - r() * 50); st.add(m); }); }
export function canyon(st, o = {}) { const n = nz(o.seed || 9);
  st.add(heightField(160, 160, 140, (x, z) => { const wall = Math.max(0, Math.abs(x) - 6 - n(z * 0.05, 1) * 3); return Math.min(22, wall * wall * 0.35) + n(x * 0.2, z * 0.2) * 0.25; }, '#c0703a', { flat: true })); }

// ---------------------------------------------------------------- history
export function egyptTemple(st, o = {}) { const sand = '#e2c086';
  desert(st, { ...o, sand });
  for (const [x, z, s] of [[-28, -60, 22], [10, -80, 30], [42, -66, 16]]) st.add(at(cone(s, s * 0.95, mat('#d8b070', { flat: true }), 0, 0, 0, 4), x, s * 0.47, z)).rotation.y = Math.PI / 4;
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) st.add(group(at(cyl(0.45, 0.5, 6, mat('#d8bc88')), 0, 3, 0), at(box(1.2, 0.4, 1.2, mat('#c8a870')), 0, 6.2, 0)).translateX(s * 3.4).translateZ(-3 - i * 3.2));
  st.add(at(box(9, 0.6, 22, mat('#cdb080')), 0, 6.6, -11)); }
export function castleHall(st, o = {}) { room(st, 14, 18, 7, { wall: '#8a8078', floor: '#5a4a40' });
  st.add(at(box(2.4, 0.02, 14, mat('#8a1a2a', { rough: 0.9 })), 0, 0.012, -2));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { st.add(at(cyl(0.45, 0.55, 7, mat('#9a9088')), s * 4.5, 3.5, -7 + i * 4)); st.add(at(lamp('#ffa040', 3, 6), s * 6.6, 3, -7 + i * 4), at(glow('#ffb060', 0.5, 0.9), s * 6.75, 3, -7 + i * 4)); }
  st.add(group(at(box(1.6, 0.25, 1.2, mat('#7a1a2a')), 0, 0.55, 0), at(box(1.3, 2.2, 0.25, mat('#c8a040', { metal: 0.6, rough: 0.3 })), 0, 1.6, -0.5), at(box(1.3, 0.5, 1, mat('#c8a040', { metal: 0.6, rough: 0.3 })), 0, 0.25, 0)).translateZ(-8.2));
  for (const s of [-1, 1]) st.add(at(box(1.4, 3.6, 0.05, mat(s < 0 ? '#8a1a2a' : '#1a3a8a')), s * 3, 4.2, -8.9)); }
export function medievalVillage(st, o = {}) { const r = rng(o.seed || 2); st.add(ground(120, 120, '#6a6a48'));
  st.add(at(box(4, 0.03, 60, mat('#8a7a60', { rough: 1 })), 0, 0.015, -10));
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const w = 4 + r() * 1.5, h = 3 + r() * 1.5, g = group(at(box(w, h, 4, mat('#e8dcc0')), 0, h / 2, 0), at(cone(w * 0.78, 2.4, mat(r() > 0.5 ? '#8a4a2a' : '#6a5a3a', { flat: true }), 0, h + 1.2, 0, 4), 0, h + 1.2, 0));
    g.children[1].rotation.y = Math.PI / 4; for (let k = -1; k <= 1; k += 2) g.add(at(box(0.15, h, 0.08, mat('#4a3020')), k * w / 2.2, h / 2, 2.02)); g.add(at(box(0.9, 1.7, 0.06, mat('#5a3a22')), 0, 0.85, 2.03)); g.position.set(s * (5 + r()), 0, -4 - i * 6); g.rotation.y = -s * Math.PI / 2; st.add(g); }
  st.add(group(at(box(10, 12, 10, mat('#8a8480')), 0, 6, 0), ...[-1, 1].flatMap(s => [at(cyl(2.2, 2.4, 16, mat('#8a8480')), s * 6, 8, 0), at(cone(2.6, 4, mat('#3a4a6a')), s * 6, 18, 0)])).translateZ(-70)); }
export function wildWest(st, o = {}) { const r = rng(o.seed || 4); desert(st, { ...o, sand: '#d8b07a' });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const w = 5, h = 4 + r() * 2, c = ['#a8784a', '#8a5a3a', '#c0905a'][(i + (s > 0 ? 1 : 0)) % 3], g = group(at(box(w, h, 5, mat(c)), 0, h / 2, 0), at(box(w, 1.2, 0.15, mat(shade(c, -0.15))), 0, h + 0.6, 2.5), at(box(w, 0.12, 1.8, mat('#6a4a30')), 0, 2.8, 3.3), at(box(w, 0.15, 1.8, mat('#7a5a3a')), 0, 0.15, 3.3));
    for (const k of [-1, 1]) g.add(at(cyl(0.06, 0.06, 2.8, mat('#6a4a30')), k * (w / 2 - 0.2), 1.4, 4.1)); g.add(at(box(1.2, 1.8, 0.06, mat('#4a3020')), 0, 1.2, 2.53)); g.position.set(s * 8, 0, -4 - i * 6); g.rotation.y = -s * Math.PI / 2; st.add(g); } }
export function romanForum(st, o = {}) { st.add(ground(100, 100, '#d8ccb0'));
  for (let i = 0; i < 8; i++) st.add(at(cyl(0.5, 0.55, 8, mat('#efe8d8')), -7 + i * 2, 4, -12)); st.add(at(box(17, 1, 3, mat('#efe8d8')), 0, 8.5, -12), at(box(17, 1.6, 2.6, mat('#e8e0cc')), 0, 9.8, -12));
  st.add(at(box(18, 0.6, 6, mat('#e0d8c4')), 0, 0.3, -12), at(box(18, 0.3, 7, mat('#e0d8c4')), 0, 0.15, -11.5)); }
export function trench(st, o = {}) { const n = nz(o.seed || 12);
  st.add(heightField(80, 80, 100, (x, z) => (Math.abs(x) < 1.4 ? -1.9 : 0) + n(x * 0.1, z * 0.1) * 0.3, '#5a4a3a'));
  for (let i = -20; i < 20; i++) for (const s of [-1, 1]) st.add(at(box(0.15, 1.9, 1.0, mat('#6a5038')), s * 1.35, -0.95, i * 1.05));
  scatter(30, 5, (r) => st.add(at(rbox(0.7, 0.35, 0.4, 0.1, mat('#a89a70')), (r() > 0.5 ? 1 : -1) * (1.8 + r() * 0.6), 0.15, (r() - 0.5) * 30)));
  st.add(at(box(2.7, 0.06, 80, mat('#4a3a2a')), 0, -1.88, 0)); }

// ---------------------------------------------------------------- everyday places
export function office(st, o = {}) { room(st, 16, 14, 3.2, { wall: '#d8dce0', floor: '#6a7078' });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -4.5 + j * 4.5, z = -5 + i * 3.2; if (Math.abs(x) < 1 && z > -2) continue;
    st.add(group(at(box(1.6, 0.05, 0.8, mat('#e8e4dc')), 0, 0.75, 0), at(box(1.6, 1.4, 0.06, mat('#7a8a9a')), 0, 0.7, -0.45), at(box(0.06, 1.4, 1.2, mat('#7a8a9a')), 0.8, 0.7, 0), at(box(0.5, 0.32, 0.03, mat('#1a1e24')), 0, 1.0, -0.2), at(box(0.42, 0.25, 0.01, mat('#8ac0ff', { emissive: new THREE.Color('#4a80c0') })), 0, 1.0, -0.18)).translateX(x).translateZ(z)); }
  for (let i = 0; i < 3; i++) st.add(at(box(2.4, 0.04, 0.5, mat('#ffffff', { emissive: new THREE.Color('#ffffff') })), -4 + i * 4, 3.18, -1)); st.add(at(lamp('#e8f0ff', 6, 12), 0, 3, 0)); }
export function courtroom(st, o = {}) { room(st, 14, 14, 4.2, { wall: '#c8a878', floor: '#6a4a32' }); const wood = mat('#5a3a24', { rough: 0.5, clearcoat: 0.3 });
  st.add(group(at(box(4, 1.3, 1.2, wood), 0, 0.65, 0), at(box(4.4, 0.6, 1.4, wood), 0, 0.3, 0.1), at(box(1.2, 1.8, 0.1, mat('#3a2418')), 0, 2.3, -0.6)).translateZ(-5.6));
  for (const s of [-1, 1]) st.add(at(box(2.4, 0.9, 0.8, wood), s * 3, 0.45, -1.5)); for (let i = 0; i < 3; i++) st.add(at(box(9, 0.9, 0.5, wood), 0, 0.45, 2 + i * 1.3));
  st.add(at(box(1.4, 0.9, 0.04, mat('#1a3a8a')), -1.4, 3.2, -6.9), at(box(1.4, 0.9, 0.04, mat('#d8d0c0')), 1.4, 3.2, -6.9), at(lamp('#ffe0b0', 5, 10), 0, 3.8, -2)); }
export function airplaneCabin(st, o = {}) { const L = 18; st.add(ground(3.6, L, '#4a5a7a'));
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, L, 32, 1, true, -Math.PI * 0.62, Math.PI * 1.24), mat('#eceae4', { side: THREE.BackSide })); hull.rotation.x = Math.PI / 2; hull.rotation.z = Math.PI; hull.position.set(0, 1.0, -L / 2 + 2); st.add(hull);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) for (const k of [0, 1]) { const x = s * (0.75 + k * 0.52), z = -i * 0.85 - 0.5; st.add(group(at(rbox(0.46, 0.12, 0.46, 0.04, mat('#2a3a6a')), 0, 0.45, 0), at(rbox(0.46, 0.72, 0.12, 0.04, mat('#2a3a6a')), 0, 0.85, -0.22), at(box(0.46, 0.06, 0.13, mat('#e8e8ee')), 0, 1.2, -0.22)).translateX(x).translateZ(z)); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) st.add(at(rbox(0.28, 0.4, 0.05, 0.1, mat('#bfe0ff', { emissive: new THREE.Color('#8ac0ff') })), s * 1.75, 1.35, -i * 0.85 - 0.5)).rotation.y = s * Math.PI / 2;
  st.add(at(lamp('#f0f4ff', 4, 8), 0, 2.2, -2), at(lamp('#f0f4ff', 4, 8), 0, 2.2, -7)); }
export function carInterior(st, o = {}) { const c = o.color || '#2a2e36';
  st.add(group(at(box(1.8, 0.1, 2.6, mat(c)), 0, 0.3, 0), ...[-1, 1].map(s => at(rbox(0.6, 0.55, 0.6, 0.08, mat('#3a3e48')), s * 0.42, 0.62, 0.2)), ...[-1, 1].map(s => at(rbox(0.6, 0.8, 0.15, 0.06, mat('#3a3e48')), s * 0.42, 1.05, 0.55)),
    at(box(1.8, 0.4, 0.6, mat('#1e2228')), 0, 0.85, -0.75), at(torus(0.18, 0.025, mat('#14161a')), 0.42, 1.1, -0.4), at(box(1.8, 0.05, 1.2, mat(c)), 0, 1.55, 0)));
  const sky = at(box(1.7, 0.6, 0.02, mat('#bfe0ff', { transparent: true, opacity: 0.25 })), 0, 1.3, -1.05); sky.rotation.x = -0.4; st.add(sky);
  st.add(ground(400, 400, '#5a5a5e'), at(box(6, 0.02, 400, mat('#3a3a40')), 0, 0.01, 0)); }
export function subwayCar(st, o = {}) { const L = 14; st.add(ground(3, L, '#8a8a8e'), at(box(3, 0.1, L, mat('#e8eaee')), 0, 2.3, -L / 2 + 2));
  for (const s of [-1, 1]) { st.add(at(box(0.1, 2.3, L, mat('#c8ccd4')), s * 1.5, 1.15, -L / 2 + 2)); st.add(at(box(0.4, 0.45, L - 2, mat(s < 0 ? '#3a7ac0' : '#c03a5a')), s * 1.2, 0.45, -L / 2 + 2)); for (let i = 0; i < 6; i++) st.add(at(box(0.02, 0.7, 1.4, mat('#1a2030', { emissive: new THREE.Color('#0a1020') })), s * 1.44, 1.45, -i * 2.2 + 1)); }
  for (let i = 0; i < 6; i++) st.add(at(cyl(0.025, 0.025, 2.3, mat('#d8dce0', { metal: 0.9, rough: 0.2 })), 0, 1.15, -i * 2.2 + 1)); st.add(at(lamp('#eef4ff', 5, 10), 0, 2.1, -3)); }
export function prisonCell(st, o = {}) { room(st, 5, 5, 3, { wall: '#9a9a94', floor: '#6a6a68' });
  for (let i = 0; i < 13; i++) st.add(at(cyl(0.025, 0.025, 3, mat('#3a3a40', { metal: 0.8, rough: 0.3 })), -2.4 + i * 0.4, 1.5, 2.45)); st.add(at(box(5, 0.08, 0.08, mat('#3a3a40', { metal: 0.8 })), 0, 2.9, 2.45));
  st.add(at(box(1, 0.4, 2, mat('#8a8070')), -1.9, 0.35, -1), at(box(0.6, 0.4, 0.08, mat('#bfe0ff', { emissive: new THREE.Color('#8ab0d0') })), 0, 2.3, -2.48), at(lamp('#dde8ff', 3, 6), 0, 2.6, -1.8)); }
export function operatingRoom(st, o = {}) { room(st, 9, 9, 3.2, { wall: '#bfe0d8', floor: '#8aa8a0' });
  st.add(group(at(box(2.1, 0.1, 0.8, mat('#e8eef0')), 0, 0.95, 0), at(cyl(0.1, 0.18, 0.9, mat('#a0a8b0', { metal: 0.7 })), 0, 0.45, 0)).translateZ(-1.3));
  st.add(group(at(cyl(0.45, 0.35, 0.15, mat('#e8eef0')), 0, 2.4, 0), at(cyl(0.38, 0.38, 0.02, mat('#ffffff', { emissive: new THREE.Color('#ffffff') })), 0, 2.32, 0)).translateZ(-1.3), at(lamp('#ffffff', 14, 5, { cast: true }), 0, 2.3, -1.3));
  st.add(at(box(0.5, 0.8, 0.4, mat('#4a5058')), 1.6, 1.3, -1), at(box(0.42, 0.3, 0.02, mat('#0a1a10', { emissive: new THREE.Color('#2aff8a').multiplyScalar(0.3) })), 1.6, 1.5, -0.79)); }

// ---------------------------------------------------------------- science / dark
export function spaceStation(st, o = {}) { const L = 16; st.add(ground(4, L, '#5a6270'));
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, L, 12, 1, true), mat('#d8dce4', { side: THREE.BackSide, flat: true })); tube.rotation.x = Math.PI / 2; tube.position.set(0, 1.6, -L / 2 + 3); st.add(tube);
  for (let i = 0; i < 6; i++) { st.add(at(torus(2.15, 0.08, mat('#8a96a8', { metal: 0.6 })), 0, 1.6, -i * 2.6 + 2)); for (const s of [-1, 1]) st.add(at(box(0.6, 0.35, 0.05, mat('#0a1a2a', { emissive: new THREE.Color(['#2ad8ff', '#ff9a2a', '#5aff8a'][i % 3]).multiplyScalar(0.5) })), s * 1.7, 1.6, -i * 2.6 + 1).rotateY(s * -Math.PI / 2)); }
  st.add(at(sphere(1.2, mat('#2a1a3a', { transparent: true, opacity: 0.5 })), 0, 1.6, -L + 3), at(lamp('#dde8ff', 5, 12), 0, 3, -2)); }
export function bloodVessel(st, o = {}) { const L = 30, r = rng(o.seed || 7);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, L, 28, 20, true), mat('#a8283a', { side: THREE.BackSide, rough: 0.4, clearcoat: 0.6 })); tube.rotation.x = Math.PI / 2; tube.position.set(0, 2.5, -L / 2 + 4); st.add(tube);
  for (let i = 0; i < 50; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.14, 10, 18), mat('#e03a4a', { rough: 0.35, clearcoat: 0.6 })); c.position.set((r() - 0.5) * 4, 1 + r() * 3, 3 - r() * (L - 2)); c.rotation.set(r() * 3, r() * 3, 0); c.userData.dynamic = true; st.add(c); }
  for (let i = 0; i < 6; i++) st.add(at(sphere(0.45, mat('#f0eef4', { rough: 0.6 })), (r() - 0.5) * 3, 1.5 + r() * 2, -r() * (L - 4)));
  st.add(at(lamp('#ff8a8a', 6, 14), 0, 3, 0), at(lamp('#ff5a6a', 6, 14), 0, 3, -12)); }
export function hauntedHouse(st, o = {}) { room(st, 10, 10, 3.6, { wall: '#4a3a4a', floor: '#3a2a24' });
  st.add(at(box(2.2, 2.4, 0.1, mat('#2a1a1a')), 2.5, 1.6, -4.9), at(box(1.6, 2, 0.04, mat('#1a2a3a', { emissive: new THREE.Color('#2a4a6a').multiplyScalar(0.4) })), -2.5, 1.7, -4.93));
  st.add(group(at(box(1.4, 0.06, 0.8, mat('#3a2418')), 0, 0.78, 0), ...[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([x, z]) => at(cyl(0.03, 0.03, 0.78, mat('#3a2418')), x, 0.39, z)), at(cyl(0.03, 0.04, 0.25, mat('#efe8d8')), 0, 0.93, 0), at(glow('#ffb04a', 0.3, 0.9), 0, 1.1, 0)).translateX(-2).translateZ(-2.5));
  st.add(at(lamp('#ffa04a', 2.5, 5), -2, 1.2, -2.5)); for (let i = 0; i < 5; i++) st.add(at(box(0.5, 0.02, 0.02, mat('#d8d8d8', { transparent: true, opacity: 0.4 })), -4.6 + i * 0.1, 3.5 - i * 0.12, -4.8)); }
export function ruinedCity(st, o = {}) { const r = rng(o.seed || 9); st.add(ground(160, 160, '#6a6460'));
  for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, w = 5 + r() * 4, h = 6 + r() * 18, x = s * (7 + r() * 8), z = -6 - Math.floor(i / 2) * 8, g = group(at(box(w, h, 6, mat(mix('#7a7470', '#5a5450', r()))), 0, h / 2, 0));
    for (let k = 0; k < h / 3; k++) for (let j = -1; j <= 1; j++) if (r() > 0.25) g.add(at(box(1, 1.2, 0.05, mat('#1a1a1c')), j * w / 3.2, 2 + k * 3, 3.02)); g.position.set(x, 0, z); g.rotation.z = (r() - 0.5) * 0.1; st.add(g); }
  scatter(70, 4, (r) => st.add(at(box(0.3 + r() * 1.4, 0.2 + r() * 0.7, 0.3 + r(), mat('#8a8480', { flat: true })), (r() - 0.5) * 16, 0.15, -r() * 60)).rotation.set(r(), r(), r()));
  scatter(5, 6, (r) => { const car = group(at(rbox(1.8, 0.7, 4, 0.2, mat('#5a4a3a', { rough: 0.9 })), 0, 0.55, 0), at(rbox(1.6, 0.5, 2, 0.2, mat('#4a3a2a')), 0, 1.1, -0.2)); car.position.set((r() - 0.5) * 7, 0, -6 - r() * 30); car.rotation.y = r() * 3; st.add(car); }); }
