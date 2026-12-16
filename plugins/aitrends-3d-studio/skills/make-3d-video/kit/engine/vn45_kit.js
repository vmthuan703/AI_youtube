// engine/vn45_kit.js — 4.5.0 (for "Mẹ dọa" tập 2): props and effects promoted from the me-doa projects. 6.0.0: the old rig acting
// (GHEP, ACT45, fearStep, closeFace, headCam, ...) is gone with the rig people. Every helper is a pure function of t.
//   quatRun(fan, t, k) a held quạt nan trembling · ruoi(st, {at, n, r}) flies · bongSong(st, win, o) a kid's shadow behind a barred window
//   chieu(o) sedge mat · chau(o) aluminium basin with water · cocTre(h) · dayCuoc(o).update(a, b, sag) · cuonCuoc(r) coil of line
//   daTimes(wordTime, info, t, word) local times of a repeated word · camRoll(cam, t, o) · greens() rau muống bunch
//   mudPuff(st, o) mud clouds; update(t) · dryPrints(pts, o) wet footprints drying; update(k) · cuocTroi(st, o) a broken line drifting; update(t)
//   raoTre(o) bamboo fence panel with a kid-size hole (lỗ rào)
import * as THREE from 'three';
import './kit3d.js';
import { clamp } from './core.js';

const PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const H = (i) => { const x = Math.sin(i * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
// quạt nan run lẩy bẩy: small, fast, never stops while held (k 0..1)
export function quatRun(fan, t, k = 1) { fan.rotation.x += k * (0.05 * Math.sin(t * 37) + 0.03 * Math.sin(t * 61 + 1.3)); fan.rotation.z += k * (0.06 * Math.sin(t * 43 + 0.7) + 0.025 * Math.sin(t * 89)); return fan; }

// ------------------------------------------------------------------ promoted small FX and props (me-doa-1)
export function ruoi(st, o = {}) {
  const at = o.at || [0, 0, 0], n = o.n || 6, g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.4 }), wing = new THREE.MeshBasicMaterial({ color: '#d8dde0', transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const fl = []; for (let i = 0; i < n; i++) { const f = new THREE.Group(); f.add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), body)); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.008), wing); w.position.y = 0.006; f.add(w); f.userData.w = w; g.add(f); fl.push(f); }
  g.userData.dynamic = true; st.add(g);
  g.update = (t) => fl.forEach((f, i) => { const a = t * (2.2 + i * 0.37) + i * 1.9, r = (o.r || 0.18) * (0.6 + 0.4 * Math.sin(i * 2.3 + t * 0.7)); f.position.set(at[0] + r * Math.cos(a), at[1] + 0.06 + 0.05 * Math.sin(t * 3.1 + i) + 0.02 * i / n, at[2] + r * Math.sin(a)); f.rotation.y = -a; f.userData.w.rotation.x = Math.sin(t * 90 + i) * 0.8; });
  return g;
}
export function bongSong(st, win, o = {}) {
  const m = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false }), g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), m); head.position.y = 0.2; const sh = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24, 0, PI), m); sh.position.y = -0.02;
  g.add(head, sh); g.rotation.y = PI / 2; g.position.set(win[0] - 0.35, win[1] - 0.15, win[2]); g.userData.dynamic = true; st.add(g);
  g.update = (t) => { g.position.z = win[2] + 0.12 * Math.sin(t * 0.8) + (o.dz || 0); head.position.x = 0.02 * Math.sin(t * 2.1); };
  return g;
}
export function chieu(o = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d9c48c'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = y % 8 ? 'rgba(120,90,40,.18)' : 'rgba(255,240,200,.15)'; g.fillRect(0, y, 256, 2); }
  for (const y of [40, 56, 456, 472]) { g.fillStyle = '#9a3a2a'; g.fillRect(0, y, 256, 8); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(o.w || 1.0, 0.012, o.d || 1.95), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }));
  m.receiveShadow = true; m.position.y = 0.006; const gr = new THREE.Group(); gr.add(m); return gr;
}
// chậu nhôm with water; o.r radius (0.26), o.water false = dry. g.water = the water disc (W1 uses its spot)
export function chau(o = {}) {
  const al = new THREE.MeshStandardMaterial({ color: '#b9bfc4', metalness: 0.65, roughness: 0.38, side: THREE.DoubleSide }), R = o.r || 0.26;
  const pts = [[0, 0], [R * 0.72, 0], [R * 0.78, 0.01], [R, 0.12], [R + 0.015, 0.125]].map(([x, y]) => new THREE.Vector2(x, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), al); b.castShadow = true; b.receiveShadow = true; const g = new THREE.Group(); g.add(b);
  if (o.water !== false) { const w = new THREE.Mesh(new THREE.CircleGeometry(R * 0.93, 40), new THREE.MeshStandardMaterial({ color: '#7a8a78', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.8 })); w.rotation.x = -PI / 2; w.position.y = 0.09; g.add(w); g.water = w; }
  g.userData.dynamic = true; return g;
}
export function cocTre(h = 0.6) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 8), new THREE.MeshStandardMaterial({ color: '#b89a5a', roughness: 0.7 })); m.position.y = h / 2; m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; }
export function dayCuoc(o = {}) {
  const n = o.n || 24, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: o.color || '#f4f4ee' })); line.frustumCulled = false; line.userData.dynamic = true;
  line.update = (a, b, sag = 0) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); pos[i * 3] = lerp(a[0], b[0], k); pos[i * 3 + 1] = lerp(a[1], b[1], k) - sag * 4 * k * (1 - k); pos[i * 3 + 2] = lerp(a[2], b[2], k); } geo.attributes.position.needsUpdate = true; };
  return line;
}
export function cuonCuoc(r = 0.05) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - i * 0.08), r * 0.1, 6, 24), new THREE.MeshStandardMaterial({ color: '#f4f4ee', roughness: 0.5 })); m.position.z = (i - 1.5) * r * 0.22; g.add(m); } g.userData.dynamic = true; return g; }
// local times of every `word` spoken inside this shot (repeated "Dạ" lines, water rings on each word)
export function daTimes(wordTime, info, t = 0, word = 'Dạ') { const g0 = info.globalT - t, out = []; let from = g0 - 0.2; for (let i = 0; i < 6; i++) { const w = wordTime(word, from); if (w == null || w > g0 + info.dur) break; out.push(w - g0); from = w + 0.05; } return out; }
export function camRoll(cam, t, o) { const k = sm((t - (o.t0 ?? 0)) / ((o.t1 ?? 1) - (o.t0 ?? 0))), r = lerp(o.r0 ?? 0, o.r1 ?? PI, k); cam.position.set(...lerp3(o.pos, o.pos1 || o.pos, k)); cam.up.set(Math.sin(r), Math.cos(r), 0); cam.lookAt(...lerp3(o.look, o.look1 || o.look, k)); if (o.fov) { cam.fov = o.fov; cam.updateProjectionMatrix(); } }
export function greens() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#5f9a3a', roughness: 0.8 }), l = new THREE.MeshStandardMaterial({ color: '#2f7a24', roughness: 0.8 }); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), m); s.position.set((i - 2.5) * 0.012, 0.1, 0); s.rotation.z = (i - 2.5) * 0.12; g.add(s); const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), l); f.scale.set(1.2, 0.4, 1); f.position.set((i - 2.5) * 0.04, 0.22, 0); g.add(f); } g.userData.dynamic = true; return g; }
// ------------------------------------------------------------------ new small FX and props (tập 2)
// bùn bốc lên: soft brown clouds that swell and drift up from o.at between o.t0 and o.t0 + o.dur; several puffs per pull (o.times)
export function mudPuff(st, o = {}) {
  // 4.5.0 fix: opaque lumpy silt (not a glowing sprite): dark brown, big, half the puffs roll low along the bottom (skirt), half rise as a column
  const at = o.at || [0, 0, 0], n = o.n || 16, times = o.times || [o.t0 ?? 0.3], life = o.life ?? 3.2, g = new THREE.Group(), list = [], big = o.size ?? 1;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; { const c = cv.getContext('2d');
    for (let k = 0; k < 9; k++) { const x = 64 + (H(k * 5 + 1) - 0.5) * 50, y = 64 + (H(k * 9 + 2) - 0.5) * 50, r = 22 + H(k * 13 + 3) * 22, gr = c.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); } }
  const tex = new THREE.CanvasTexture(cv), col = new THREE.Color(o.color || '#6e6048');
  times.forEach((t0, j) => { for (let i = 0; i < n; i++) { const low = i % 2 === 0;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    m.material.rotation = H(i * 17 + j) * PI * 2;
    m.userData = { t0: t0 + H(i + j * 31) * 0.4, a: H(i * 3 + j) * PI * 2, r: (low ? 0.18 + H(i * 7 + j) * 0.3 : 0.04 + H(i * 7 + j) * 0.12) * big, up: (low ? 0.03 + H(i * 11 + j) * 0.06 : 0.2 + H(i * 11 + j) * 0.45) * big, s: (0.14 + H(i * 13 + j) * 0.16) * big, spin: (H(i * 19 + j) - 0.5) * 0.6 };
    g.add(m); list.push(m); } });
  g.userData.dynamic = true; st.add(g);
  g.update = (t) => { for (const m of list) { const d = m.userData, u = (t - d.t0) / life; if (u < 0 || u > 1) { m.material.opacity = 0; continue; } const e = 1 - (1 - u) ** 3;
    m.position.set(at[0] + Math.cos(d.a) * d.r * e, at[1] + 0.04 + d.up * e, at[2] + Math.sin(d.a) * d.r * e); m.scale.setScalar(d.s * (0.5 + 1.9 * e));
    m.material.opacity = (o.opacity ?? 0.9) * Math.min(1, u * 8) * (1 - u) ** 0.7; } };
  return g;
}
// dấu chân ướt khô dần từ mép: each print keeps a wet core that shrinks; the dried rim is a pale chalky ring. update(k 0..1)
export function dryPrints(pts, o = {}) {
  const g = new THREE.Group(), k0 = o.k ?? 1.3, wetC = new THREE.Color(o.color || '#1c1812'), dryC = new THREE.Color(o.dry || '#d8d0bc'), items = [];
  const sole = (mat, s = 1) => { const f = new THREE.Group(), so = new THREE.Mesh(new THREE.CircleGeometry(0.06 * s, 20), mat); so.scale.set(1, 2.2, 1); f.add(so); for (let i = 0; i < 5; i++) { const toe = new THREE.Mesh(new THREE.CircleGeometry(0.016 * s, 10), mat); toe.position.set((-0.05 + i * 0.025) * s, 0.15 - Math.abs(i - 1.5) * 0.004, 0.0004); f.add(toe); } return f; };
  pts.forEach(([x, y, z, yaw, side = 1], i) => {
    const ring = new THREE.MeshBasicMaterial({ color: dryC, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const wet = new THREE.MeshBasicMaterial({ color: wetC, transparent: true, opacity: o.opacity ?? 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    const a = sole(ring, 1.06), b = sole(wet, 1); b.position.z = 0.0008; const f = new THREE.Group(); f.add(a, b); f.scale.x = side; f.rotation.x = -PI / 2;
    const w = new THREE.Group(); w.add(f); w.scale.setScalar(k0); w.position.set(x, y + 0.012, z); w.rotation.y = yaw; g.add(w); items.push({ ring, wet, b, lag: (o.order === false ? 0 : i * (o.lag ?? 0.08)) });
  });
  g.userData.dynamic = true;
  g.update = (k) => { for (const it of items) { const u = clamp((k - it.lag) / Math.max(0.2, 1 - it.lag)); it.b.scale.setScalar(Math.max(0.001, 1 - 0.92 * sm(u))); it.wet.opacity = (o.opacity ?? 0.85) * (1 - 0.5 * sm(u)); it.ring.opacity = 0.55 * sm(u * 1.4) * (1 - 0.6 * sm((u - 0.85) / 0.15)); } return g; };
  return g.update(0);
}
// sợi cước trôi: one end loose near the surface, drifting with a slow wave; o.from anchor, o.dir, o.len, o.y surface
export function cuocTroi(st, o = {}) {
  const n = 40, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: o.color || '#eef0ea', transparent: true, opacity: o.opacity ?? 0.9 })); line.frustumCulled = false; line.userData.dynamic = true; st.add(line);
  const f = o.from || [0, 0, 0], d = new THREE.Vector3(...(o.dir || [1, 0, 0])).normalize(), side = new THREE.Vector3(-d.z, 0, d.x), L = o.len ?? 1.4, y = o.y ?? f[1];
  line.update = (t) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), w = Math.sin(k * 7 - t * 0.9) * 0.06 * k + Math.sin(k * 13 + t * 0.6) * 0.02 * k, drift = (o.drift ?? 0.08) * Math.sin(t * 0.25) * k;
    pos[i * 3] = f[0] + d.x * L * k + side.x * (w + drift); pos[i * 3 + 1] = lerp(f[1], y - 0.03, k) + 0.01 * Math.sin(k * 9 + t); pos[i * 3 + 2] = f[2] + d.z * L * k + side.z * (w + drift); } geo.attributes.position.needsUpdate = true; line.tip = V3(pos[(n - 1) * 3], pos[(n - 1) * 3 + 1], pos[(n - 1) * 3 + 2]); };
  line.update(0); return line;
}
// rào tre with a hole a kid can crawl through (lỗ rào): o.w width, o.h height, o.hole [cx, w, h] in panel metres (null = none)
export function raoTre(o = {}) {
  const W = o.w ?? 2.4, Hh = o.h ?? 1.3, hole = o.hole === null ? null : (o.hole || [0, 0.55, 0.62]), g = new THREE.Group(), cane = new THREE.MeshStandardMaterial({ color: o.color || '#b59a62', roughness: 0.75 }), dark = new THREE.MeshStandardMaterial({ color: '#7a6438', roughness: 0.8 });
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += 0.075) { const inHole = hole && Math.abs(x - hole[0]) < hole[1] / 2; const h0 = inHole ? hole[2] + 0.05 * Math.sin(x * 40) : 0, h = Hh * (0.92 + 0.08 * H(Math.round(x * 100)));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, h - h0, 6), cane); m.position.set(x, h0 + (h - h0) / 2, 0); m.rotation.z = (H(Math.round(x * 300)) - 0.5) * 0.05; m.castShadow = true; g.add(m);
    if (inHole) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, h0 * 0.35, 5), dark); s.position.set(x, h0 * 0.17, 0); s.rotation.z = (H(Math.round(x * 500)) - 0.5) * 0.7; g.add(s); } }
  for (const y of [0.35, Hh - 0.25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, W, 8), dark); r.rotation.z = PI / 2; r.position.set(0, y, 0.025); if (!(hole && y < hole[2])) g.add(r);
    else for (const [a, b] of [[-W / 2, hole[0] - hole[1] / 2], [hole[0] + hole[1] / 2, W / 2]]) { const rr = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, b - a, 8), dark); rr.rotation.z = PI / 2; rr.position.set((a + b) / 2, y, 0.025); g.add(rr); } }
  g.hole = hole ? V3(hole[0], hole[2] / 2, 0) : null; return g;
}
