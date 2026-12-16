// engine/vn43_kit.js — 4.3.0 helpers promoted from the me-doa-1 batches (scenes/_kit_m02/m04/m05/m06/k02/_kit_fix.js) so the next video
// does not copy them again. Neutral names, no project numbers. Load it like the vn42 files: import { ... } from '/engine/vn43_kit.js'.
//   sm(k) smoothstep 0..1 · mix3(a, b, k) lerp of [x,y,z]
//   stagePlace(T, info, PLACES, key, mood, fov)   T.stage + the project's place builder (same set as the template shots) → { st, set, pl }
//   camAB(st, A, B, k, up)          camera from A to B ({ pos, look, fov }), k already eased
//   solidCard(card, order)          a camera-facing card (ghostHand, ghostWoman) as a depth-writing cut-out (cine fog stops swallowing it)
//   nightTint(st, k)                day-only baked set → night: every lit colour × k, dark blue sky and fog
//   warmLamp(st, at, o)             warm point light (lamp / oil lamp fill)
//   wetPrints(pts, o)               wet footprints [x, y, z, yaw, side] (toes to −z at yaw 0); o.k size, o.color, o.opacity
//   waterRings(st, y, events, o)    bright expanding rings on the water; events [[x, z, t0], ...]; o.n rings per event, o.life, o.r, o.light. update(t)
//   waterPops(st, y, pts, o)        bubbles that pop on the surface with a ring, repeating every o.per s; pts [[x, z, t0]]. update(t)
//   lowStool(st, x, z, h, y0)       three-legged low wooden stool (ghế đẩu)
import * as THREE from 'three';

const clamp01 = (k) => Math.max(0, Math.min(1, k));
export const sm = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
export const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function stagePlace(T, info, PLACES, key, mood = 'day', fov = 42) { const st = T.stage({ mood, fov }), pl = PLACES[key], set = pl.build.call(pl, T, st, {}, info.shot); return { st, set, pl }; }
export function camAB(st, A, B, k, up = [0, 1, 0]) {
  const c = st.camera; B = B || A; c.fov = A.fov + ((B.fov ?? A.fov) - A.fov) * k; c.updateProjectionMatrix(); c.up.set(...up);
  c.position.set(...mix3(A.pos, B.pos, k)); c.lookAt(...mix3(A.look, B.look ?? A.look, k));
}
export function solidCard(card, order = 9) { const m = card.mesh; m.userData.noDepth = false; m.userData.dynamic = true; m.material.transparent = false; m.material.depthWrite = true; m.material.depthTest = true; m.material.alphaTest = 0.4; m.renderOrder = order; m.material.needsUpdate = true; return card; }
export function nightTint(st, k = [0.24, 0.34, 0.62], sky = '#070b1c') {
  st.inkNight = k;   // 4.9: flat cards darken with the set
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
export function lowStool(st, x, z, h = 0.3, y0 = 0) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#7a5a38', roughness: 0.9 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14), m); top.position.y = h - 0.02; g.add(top);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 6), m); l.position.set(Math.cos(a) * 0.11, h / 2, Math.sin(a) * 0.11); g.add(l); }
  g.position.set(x, y0, z); g.userData.dynamic = true; st.add(g); return g;
}
