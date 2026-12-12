// engine/vn43_kit.js — 4.3.0 helpers promoted from the me-doa-1 batches (scenes/_kit_m02/m04/m05/m06/k02/_kit_fix.js) so the next video
// does not copy them again. Neutral names, no project numbers. Load it like the vn42 files: import { ... } from '/engine/vn43_kit.js'.
//   sm(k) smoothstep 0..1 · mix3(a, b, k) lerp of [x,y,z]
//   stagePlace(T, info, PLACES, key, mood, fov)   T.stage + the project's place builder (same set as the template shots) → { st, set, pl }
//   camAB(st, A, B, k, up)          camera from A to B ({ pos, look, fov }), k already eased
//   withArms(T, body, arms, extra)  a body pose wearing the arms + hands of another pose (sit + crossArms)
//   panicArms(pose, t, cad)         running arms of a panicked kid (bent, swinging, fists), head forward
//   sitLegsOut(ch, x, z, yaw, floorY, o)   sit on the floor with straight legs, feet ON the floor (IK); returns the pose
//   holdCane(ch, side, { len, rot })        a readable roi mây in the hand (thick, real length; group scale reset by holdFix)
//   rodPickup(rod, ch, from, u, aimGround, aimHeld, bend)   a canCau lying on the ground (u 0) that ends in the right hand (u 1)
//   solidCard(card, order)          a camera-facing card (ghostHand, ghostWoman) as a depth-writing cut-out (cine fog stops swallowing it)
//   nightTint(st, k)                day-only baked set → night: every lit colour × k, dark blue sky and fog
//   warmLamp(st, at, o)             warm point light (lamp / oil lamp fill)
//   wetPrints(pts, o)               wet footprints [x, y, z, yaw, side] (toes to −z at yaw 0); o.k size, o.color, o.opacity
//   waterRings(st, y, events, o)    bright expanding rings on the water; events [[x, z, t0], ...]; o.n rings per event, o.life, o.r, o.light. update(t)
//   waterPops(st, y, pts, o)        bubbles that pop on the surface with a ring, repeating every o.per s; pts [[x, z, t0]]. update(t)
//   handSplash(st, ch, o)           drops flying round both hands (washing, scrubbing in water). update(t)
//   lowStool(st, x, z, h, y0)       three-legged low wooden stool (ghế đẩu)
import * as THREE from 'three';
import { POSES3 } from './rig3d.js';
import { ikPose, seatAt, roiMay } from './vn41_kit.js';
import { holdFix } from './vn42_acts.js';

const clamp01 = (k) => Math.max(0, Math.min(1, k));
export const sm = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
export const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export function stagePlace(T, info, PLACES, key, mood = 'day', fov = 42) { const st = T.stage({ mood, fov }), pl = PLACES[key], set = pl.build.call(pl, T, st, {}, info.shot); return { st, set, pl }; }
export function camAB(st, A, B, k, up = [0, 1, 0]) {
  const c = st.camera; B = B || A; c.fov = A.fov + ((B.fov ?? A.fov) - A.fov) * k; c.updateProjectionMatrix(); c.up.set(...up);
  c.position.set(...mix3(A.pos, B.pos, k)); c.lookAt(...mix3(A.look, B.look ?? A.look, k));
}
export function withArms(T, body, arms, extra = {}) { const b = T.POSES3[body], a = T.POSES3[arms]; return { ...b, armL: a.armL, armR: a.armR, handL: a.handL, handR: a.handR, ...extra }; }
export function panicArms(p, t, cad = 1.2) { const s = Math.sin(t * Math.PI * 2 * cad); return { ...p, armL: [50 + 38 * s, 12, 28, 0], armR: [50 - 38 * s, -12, 28, 0], head: [-4, 0, 0], handL: 'fist', handR: 'fist' }; }
export function sitLegsOut(ch, x, z, yaw, floor = 0, o = {}) {
  const base = { ...POSES3.stand, ...POSES3.sitFloor, ...(o.pose || {}) };
  seatAt(ch, base, V3([x, floor + 0.1, z]), yaw); ch.updateMatrixWorld(true);
  const q = ch.quaternion, f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sx = new THREE.Vector3(1, 0, 0).applyQuaternion(q), h = ch.parts.pelvis.getWorldPosition(new THREE.Vector3());
  const L = o.len ?? 0.62, fy = floor + 0.07;
  const foot = (s) => h.clone().addScaledVector(f, L).addScaledVector(sx, s * 0.13).setY(fy), knee = (s) => h.clone().addScaledVector(f, L * 0.5).addScaledVector(sx, s * 0.14).setY(floor + 0.28);
  return ikPose(ch, base, { legL: foot(1), legR: foot(-1) }, { legL: knee(1), legR: knee(-1) });
}
export function holdCane(ch, side = 'R', o = {}) {
  const g = new THREE.Group(), r = roiMay({ len: o.len || 1.0 }); r.scale.set(o.thick ?? 2.6, 1, o.thick ?? 2.6); g.add(r); g.userData.dynamic = true;
  return holdFix(ch, g, side, { pos: [0, -0.04, 0.01], rot: o.rot || [-0.5, 0, 0.1] });
}
export function rodPickup(r, ch, from, u, aimGround, aimHeld, bend = 0.05) {
  ch.updateMatrixWorld(true); const h = ch.handWorld('R');
  r.position.set(from[0] + (h.x - from[0]) * u, from[1] + (h.y - from[1]) * u, from[2] + (h.z - from[2]) * u);
  const a = aimGround.map((v, i) => v + (aimHeld[i] - v) * u);
  r.lookAt(r.position.x + a[0], r.position.y + a[1], r.position.z + a[2]); r.updateMatrixWorld(true);
  r.update({ bend, to: [r.position.x + a[0] * 2, r.position.y + a[1] * 2, r.position.z + a[2] * 2], sag: 0.05 });
}
export function solidCard(card, order = 9) { const m = card.mesh; m.userData.noDepth = false; m.userData.dynamic = true; m.material.transparent = false; m.material.depthWrite = true; m.material.depthTest = true; m.material.alphaTest = 0.4; m.renderOrder = order; m.material.needsUpdate = true; return card; }
export function nightTint(st, k = [0.24, 0.34, 0.62], sky = '#070b1c') {
  st.inkNight = k;   // 4.9: the pen people darken with the set (ink37 lightTint), they used to stay in daylight
  st.scene.traverse((o) => { if (!o.isMesh || o.userData.nt) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    const nm = ms.map((m) => { if (!m || !m.color || (m.transparent && m.opacity < 0.9) || m.isShaderMaterial) return m; const c = m.clone(); c.color.setRGB(c.color.r * k[0], c.color.g * k[1], c.color.b * k[2]); if (c.lightMapIntensity) c.lightMapIntensity *= 0.6; return c; });
    o.material = Array.isArray(o.material) ? nm : nm[0]; o.userData.nt = 1; });
  st.scene.background = new THREE.Color(sky); if (st.scene.fog) st.scene.fog.color.set(sky);
}
export function warmLamp(st, at, o = {}) { const l = new THREE.PointLight(o.color || '#ffb870', o.i ?? 9, o.d ?? 12, 1.6); l.position.set(...at); st.add(l); return l; }
export function wetPrints(pts, o = {}) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: o.color || '#1c1812', transparent: true, opacity: o.opacity ?? 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), k = o.k ?? 1.3;
  for (const [x, y, z, yaw, side = 1] of pts) {
    const f = new THREE.Group(), sole = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mat); sole.scale.set(1.0, 2.2, 1); f.add(sole);
    for (let i = 0; i < 5; i++) { const toe = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), mat); toe.position.set(side * (-0.05 + i * 0.025), 0.15 - Math.abs(i - 1.5) * 0.004, 0); f.add(toe); }
    f.rotation.x = -Math.PI / 2; const w = new THREE.Group(); w.add(f); w.scale.setScalar(k); w.position.set(x, y + 0.012, z); w.rotation.y = yaw; g.add(w);
  }
  g.userData.dynamic = true; return g;
}
export function waterRings(st, y, events, o = {}) {
  const life = o.life ?? 1.6, rs = o.r ?? 0.8, n = o.n ?? 2, all = [];
  for (const [x, z, t0] of events) for (let j = 0; j < n; j++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: o.color || '#f0f8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.012, z); m.userData.dynamic = true; m.userData.t0 = t0 + j * (o.gap ?? 0.25); st.add(m); all.push(m); }
  if (o.light && events[0]) { const l = new THREE.PointLight(o.light, o.li ?? 6, 9); l.position.set(events[0][0], y + 1.5, events[0][1] + 1); st.add(l); }
  return { update(t) { for (const m of all) { const u = (t - m.userData.t0) / life; m.visible = u >= 0 && u <= 1; if (!m.visible) continue; const k = 0.04 + rs * u; m.scale.set(k, k, k); m.material.opacity = 0.9 * (1 - u); } } };
}
export function waterPops(st, y, pts, o = {}) {
  const per = o.per ?? 1.3, bm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 }), rm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
  const it = pts.map(([x, z, t0]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(o.r ?? 0.1, 12, 10), bm), r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 28), rm); r.rotation.x = -Math.PI / 2; b.position.set(x, y + 0.04, z); r.position.set(x, y + 0.02, z); b.userData.dynamic = r.userData.dynamic = true; st.add(b); st.add(r); return { b, r, t0 }; });
  return { update(t) { it.forEach(({ b, r, t0 }) => { const u = (((t - t0) % per) + per) % per / per, on = t >= t0; b.visible = on && u < 0.45; r.visible = on && u > 0.2; const s = 1 + 0.5 * Math.min(1, u / 0.45); b.scale.set(s, 0.6 * (1 - u * 0.6), s); const k = 0.15 + 0.55 * u * (o.rr ?? 1); r.scale.set(k, k, k); }); } };
}
export function handSplash(st, ch, o = {}) {
  const drop = new THREE.MeshBasicMaterial({ color: o.color || '#f2fbff', transparent: true, opacity: 0.95 }), n = o.n ?? 10, R = o.r ?? 0.1, H = o.h ?? 0.2;
  const drops = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.006 * (i % 3), 10, 8), drop); m.userData.dynamic = true; st.add(m); return m; });
  return { update(t) { ch.updateMatrixWorld(true); const hp = { L: ch.handWorld('L'), R: ch.handWorld('R') };
    drops.forEach((d, i) => { const h = hp[i % 2 ? 'L' : 'R'], ph = (t * 1.8 + i * 0.37) % 1, a = i * 2.4 + Math.floor(t * 1.8 + i * 0.37) * 1.3; d.position.set(h.x + Math.cos(a) * R * ph, h.y + 0.02 + H * 4 * ph * (1 - ph), h.z + Math.sin(a) * R * ph); d.visible = ph < 0.95; }); } };
}
export function lowStool(st, x, z, h = 0.3, y0 = 0) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#7a5a38', roughness: 0.9 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14), m); top.position.y = h - 0.02; g.add(top);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 6), m); l.position.set(Math.cos(a) * 0.11, h / 2, Math.sin(a) * 0.11); g.add(l); }
  g.position.set(x, y0, z); g.userData.dynamic = true; st.add(g); return g;
}
