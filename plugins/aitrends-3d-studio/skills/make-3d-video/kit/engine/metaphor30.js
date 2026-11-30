// engine/metaphor30.js — 3.0 visual metaphors (T.meta.*): props for ideas that have no body (time, chance, size, money,
// feelings, progress). Each builder returns a Group with .set(k, t) that animates it as a pure function of k (0..1) or t.
// Recipes (which metaphor for which idea) live in packs/metaphors.json.
//
//   hourglass({sand})        .set(k): sand runs from top to bottom          clock({c})       .set(hours): hands turn
//   dice({n})                .set(t, {t0, face}): tumble and land on face   scale({})        .set(k): -1 left heavy .. 1 right heavy
//   bigNumber(text, {c})     a 3D standing number/word                       battery({})      .set(k): charge level, colour red→green
//   barChart([v...], {c})    .set(k): bars grow                              arrow({c})       .set(k): stock arrow rising (k<0 falling)
//   globe({sea, land})       spinning Earth with simplex continents          calendar({})     .set(day): page number flips
//   moneyStack({n})          .set(k): stack grows                            heart({})        .set(t, bpm): beating heart
//   lightbulb({})            .set(k): idea lights up                        question({})     a big 3D question mark
//   sizeLine([{h, c, label}])  objects lined up by height (size comparisons)   timeline(n, {labels})  rail with year markers; .set(k) marker
import * as THREE from 'three';
import { createNoise3D } from 'simplex-noise';
import { rng, clamp, lerp, ease } from './core.js';
import { mat, box, rbox, cyl, sphere, cone, torus, plane, group, at, glow, textTex } from './kit3d.js';

const M = (c, o) => mat(c, { rough: 0.45, rim: 0.5, clearcoat: 0.3, ...o });
const label = (txt, o = {}) => { const tx = textTex(String(txt), { w: 512, h: 160, size: o.size || 110, color: o.color || '#ffffff', font: o.font || 'Fredoka' }); const p = plane(o.w || 1, (o.w || 1) * 0.31, mat('#ffffff', { map: tx, transparent: true, toon: false })); p.material.toneMapped = false; return p; };
const dyn = (g) => { g.userData.dynamic = true; return g; };

export function hourglass(o = {}) {
  const glass = mat('#dff0ff', { transparent: true, opacity: 0.25, rough: 0.05 }), wood = M('#6a4228'), sand = M(o.sand || '#e8c070', { clearcoat: 0 });
  const g = dyn(group(at(cyl(0.42, 0.42, 0.08, wood), 0, 0, 0), at(cyl(0.42, 0.42, 0.08, wood), 0, 1.3, 0), ...[0, 1, 2].map(i => at(cyl(0.03, 0.03, 1.3, wood), Math.sin(i * 2.1) * 0.36, 0.65, Math.cos(i * 2.1) * 0.36)),
    at(cone(0.3, 0.6, glass), 0, 0.95, 0), at(cone(0.3, 0.6, glass), 0, 0.35, 0)));
  g.children.at(-2).rotation.x = Math.PI; const top = at(cone(0.26, 0.5, sand), 0, 0.9, 0), bot = at(cone(0.26, 0.5, sand), 0, 0.3, 0), stream = at(cyl(0.012, 0.012, 0.6, sand), 0, 0.65, 0); top.rotation.x = Math.PI; g.add(top, bot, stream);
  g.set = (k) => { k = clamp(k); top.scale.setScalar(Math.max(0.001, Math.cbrt(1 - k))); top.position.y = 0.68 + 0.22 * Math.cbrt(1 - k); bot.scale.setScalar(Math.max(0.001, Math.cbrt(k))); bot.position.y = 0.06 + 0.24 * Math.cbrt(k); stream.visible = k > 0.01 && k < 0.99; return g; };
  return g.set(0);
}
export function clock(o = {}) {
  const face = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#2a2230'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(256 + Math.sin(a) * 210 - 8, 256 - Math.cos(a) * 210 - 24, 16, 48); } return c; })());
  face.colorSpace = THREE.SRGBColorSpace;
  const g = dyn(group(at(cyl(0.62, 0.62, 0.12, M(o.c || '#c03a3a')), 0, 0, 0), at(cyl(0.56, 0.56, 0.02, mat('#ffffff', { map: face, toon: false })), 0, 0.065, 0)));
  g.children.forEach(m => { m.rotation.x = Math.PI / 2; }); g.children[1].rotation.y = Math.PI;
  const hand = (l, w, c) => { const p = new THREE.Group(), m = box(w, l, 0.02, M(c), 0, l / 2, 0.09); p.add(m); g.add(p); return p; };
  const hh = hand(0.3, 0.05, '#2a2230'), mh = hand(0.45, 0.03, '#2a2230');
  g.set = (hours) => { hh.rotation.z = -hours / 12 * Math.PI * 2; mh.rotation.z = -(hours % 1) * Math.PI * 2; return g; };
  return g.set(o.time ?? 3);
}
export function dice(o = {}) {
  const g = dyn(group(rbox(0.5, 0.5, 0.5, 0.08, M(o.c || '#f4f0ea'))));
  const pip = M('#1a1a22'), P = [[0, 0]], faces = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  const dirs = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
  for (const [n, d] of Object.entries(dirs)) for (const [a, b] of faces[n]) { const s = sphere(0.045, pip, 0, 0, 0, 10, 8), v = new THREE.Vector3(...d), u = Math.abs(d[1]) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), w = v.clone().cross(u); s.position.copy(v.multiplyScalar(0.25)).addScaledVector(u, a * 0.13).addScaledVector(w, b * 0.13); g.children[0].add(s); }
  const land = { 1: [0, 0], 6: [Math.PI, 0], 2: [-Math.PI / 2, 0], 5: [Math.PI / 2, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2] };
  g.set = (t, q = {}) => { const t0 = q.t0 ?? 0, k = clamp((t - t0) / 1.1), e = ease.out ? ease.out(k) : k, [lx, lz] = land[q.face || 6], c = g.children[0];
    c.rotation.set(lx + (1 - e) * 9, 0, lz + (1 - e) * 7); c.position.set(0, 0.25 + Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 0.8, -(1 - e) * 1.5); return g; };
  return g.set(9);
}
export function scale(o = {}) {
  const gold = M('#d8b040', { metal: 0.7, rough: 0.3 }), g = dyn(group(at(cyl(0.3, 0.4, 0.1, gold), 0, 0.05, 0), at(cyl(0.04, 0.04, 1.4, gold), 0, 0.75, 0)));
  const beam = new THREE.Group(); beam.position.y = 1.45; beam.add(box(1.6, 0.05, 0.05, gold)); g.add(beam);
  const pans = [-1, 1].map(s => { const p = new THREE.Group(); p.add(at(cyl(0.005, 0.005, 0.5, gold), 0, -0.25, 0), at(cyl(0.3, 0.22, 0.06, gold), 0, -0.52, 0)); g.add(p); return [p, s]; });
  g.set = (k) => { const a = clamp(k, -1, 1) * 0.3; beam.rotation.z = -a; for (const [p, s] of pans) p.position.set(s * 0.78 * Math.cos(a), 1.45 + s * 0.78 * Math.sin(-a) * -1, 0); return g; };
  g.pan = (side) => pans[side < 0 ? 0 : 1][0];
  return g.set(0);
}
export function bigNumber(text, o = {}) { const p = label(text, { w: o.w || 3, color: o.c || '#ffd84a', size: 130 }); const g = dyn(group(p)); p.position.y = (o.w || 3) * 0.155; return g; }
export function battery(o = {}) {
  const shell = mat('#dff0ff', { transparent: true, opacity: 0.3, rough: 0.05 }), g = dyn(group(at(rbox(0.6, 1.2, 0.6, 0.08, shell), 0, 0.6, 0), at(cyl(0.12, 0.12, 0.1, M('#9aa0a8', { metal: 0.6 })), 0, 1.25, 0)));
  const cell = at(rbox(0.5, 1.1, 0.5, 0.06, M('#5ad84a', { emissive: new THREE.Color('#2a8a2a').multiplyScalar(0.4) })), 0, 0.6, 0); g.add(cell);
  g.set = (k) => { k = clamp(k); cell.scale.y = Math.max(0.02, k); cell.position.y = 0.05 + 0.55 * k; cell.material.color.setHSL(k * 0.33, 0.75, 0.5); cell.material.emissive.setHSL(k * 0.33, 0.75, 0.2); return g; };
  return g.set(o.k ?? 1);
}
export function barChart(vals = [0.3, 0.6, 1], o = {}) {
  const cols = o.c || ['#5aa8ff', '#ffb84a', '#ff5a7a', '#5ad88a', '#b07aff'], max = Math.max(...vals), g = dyn(group(at(box(vals.length * 0.6 + 0.3, 0.05, 0.7, M('#e8e4dc')), 0, 0.025, 0)));
  const bars = vals.map((v, i) => { const b = at(rbox(0.42, 1, 0.42, 0.05, M(cols[i % cols.length])), (i - (vals.length - 1) / 2) * 0.6, 0.5, 0); g.add(b); return [b, v / max * (o.h || 2)]; });
  g.set = (k) => { bars.forEach(([b, h], i) => { const kk = ease.inOut(clamp(k * 1.4 - i * 0.12)); b.scale.y = Math.max(0.01, h * kk); b.position.y = 0.05 + h * kk / 2; }); return g; };
  return g.set(1);
}
export function arrow(o = {}) {
  const c = M(o.c || '#4ad86a'), g = dyn(group()), shaft = at(box(1, 0.16, 0.16, c), 0, 0, 0), head = at(cone(0.22, 0.4, c, 0, 0, 0, 4), 0, 0, 0); head.rotation.z = -Math.PI / 2; g.add(shaft, head);
  g.set = (k) => { const up = k >= 0, len = Math.abs(k) * 3 + 0.01, ang = up ? 0.6 : -0.6; shaft.scale.x = len; shaft.position.set(Math.cos(ang) * len / 2, Math.sin(ang) * len / 2 + 1, 0); shaft.rotation.z = ang; head.position.set(Math.cos(ang) * len, Math.sin(ang) * len + 1, 0); head.rotation.z = ang - Math.PI / 2; c.color.set(up ? (o.c || '#4ad86a') : '#ff4a5a'); return g; };
  return g.set(1);
}
export function globe(o = {}) {
  const n = createNoise3D(rng(o.seed || 7)), geo = new THREE.SphereGeometry(o.r || 1, 96, 64), p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const sea = new THREE.Color(o.sea || '#2a6ad8'), land = new THREE.Color(o.land || '#5ab84a'), sand = new THREE.Color('#d8c078'), ice = new THREE.Color('#f4f8ff'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize(), h = n(v.x * 1.6, v.y * 1.6, v.z * 1.6) + 0.5 * n(v.x * 4, v.y * 4, v.z * 4);
    if (Math.abs(v.y) > 0.88) c.copy(ice); else if (h > 0.12) c.copy(land).lerp(new THREE.Color('#3a7a3a'), clamp(h - 0.3)); else if (h > 0.05) c.copy(sand); else c.copy(sea).lerp(new THREE.Color('#1a3a8a'), clamp(-h)); c.toArray(col, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = mat('#ffffff', { rough: 0.6, vertexColors: true }); const earth = new THREE.Mesh(geo, m); earth.castShadow = true;
  const g = dyn(group(earth, at(new THREE.Mesh(new THREE.SphereGeometry((o.r || 1) * 1.04, 48, 32), new THREE.MeshBasicMaterial({ color: '#8ac8ff', transparent: true, opacity: 0.14, side: THREE.BackSide })), 0, 0, 0)));
  g.set = (t) => { earth.rotation.y = t * (o.spin ?? 0.25); return g; }; return g.set(0);
}
export function calendar(o = {}) { const g = dyn(group(at(rbox(1, 1.2, 0.08, 0.04, M('#fbf8f0')), 0, 0.6, 0), at(box(1, 0.3, 0.09, M(o.c || '#d83a3a')), 0, 1.1, 0.005))); let cur = null;
  g.set = (day) => { const d = Math.floor(day); if (cur?.userData.d === d) return g; if (cur) g.remove(cur); cur = label(d, { w: 0.9, color: '#2a2230', size: 120 }); cur.userData.d = d; cur.position.set(0, 0.5, 0.05); g.add(cur); return g; };
  return g.set(o.day ?? 1); }
export function moneyStack(o = {}) { const g = dyn(group()), bills = []; for (let i = 0; i < (o.n || 30); i++) { const b = at(box(0.7, 0.03, 0.32, M('#6ab85a', { clearcoat: 0 })), (i % 3 - 1) * 0.02, 0.015 + i * 0.032, 0); b.rotation.y = Math.sin(i * 7) * 0.08; bills.push(b); g.add(b); }
  g.set = (k) => { const n = Math.round(clamp(k) * bills.length); bills.forEach((b, i) => { b.visible = i < n; }); return g; }; return g.set(1); }
export function heart(o = {}) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(0.6, 0, 0.5, 0.55, 0, 0.3); s.bezierCurveTo(-0.5, 0.55, -0.6, 0, 0, -0.5);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 }), M(o.c || '#ff3a5a')); m.geometry.center(); const g = dyn(group(m));
  g.set = (t, bpm = 70) => { const ph = (t * bpm / 60) % 1, b = 1 + 0.12 * Math.exp(-ph * 12) + 0.06 * Math.exp(-Math.max(0, ph - 0.18) * 14) * (ph > 0.18 ? 1 : 0); m.scale.setScalar(b); return g; }; return g.set(0); }
export function lightbulb(o = {}) { const glass = mat('#fff8d8', { transparent: true, opacity: 0.5, rough: 0.1, emissive: new THREE.Color('#ffd84a').multiplyScalar(0) }), g = dyn(group(at(sphere(0.35, glass), 0, 0.55, 0), at(cyl(0.15, 0.15, 0.25, M('#a0a4a8', { metal: 0.7 })), 0, 0.15, 0)));
  const halo = at(glow('#ffe48a', 1.6, 0), 0, 0.55, 0); g.add(halo); g.set = (k) => { glass.emissive.set('#ffd84a').multiplyScalar(clamp(k) * 1.4); halo.material.opacity = clamp(k) * 0.8; return g; }; return g.set(o.k ?? 1); }
export function question(o = {}) { const c = M(o.c || '#ffd84a'), g = dyn(group()), arc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 12, 32, Math.PI * 1.4), c); arc.rotation.z = -Math.PI * 0.4; arc.position.y = 1.05; g.add(arc, at(cyl(0.09, 0.09, 0.3, c), 0.0, 0.62, 0), at(sphere(0.1, c), 0, 0.2, 0)); return g; }
export function sizeLine(items = [], o = {}) { const g = dyn(group()); let x = 0;
  for (const it of items) { const w = it.w || it.h * 0.4, m = it.obj || at(rbox(w, it.h, w, Math.min(0.1, w / 4), M(it.c || '#8ab0d8')), 0, it.h / 2, 0); m.position.x = x + w / 2; g.add(m); if (it.label) { const l = label(it.label, { w: Math.max(0.8, w * 1.4), color: '#ffffff', size: 90 }); l.position.set(x + w / 2, -0.25, w / 2 + 0.05); g.add(l); } x += w + (o.gap ?? 0.4); }
  g.children.forEach(c => { c.position.x -= x / 2; }); return g; }
export function timeline(n = 5, o = {}) { const g = dyn(group(at(box(n * 1.2, 0.06, 0.06, M('#e8e4dc')), 0, 0.03, 0))), labels = o.labels || [];
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.2; g.add(at(cyl(0.06, 0.06, 0.25, M('#e8e4dc')), x, 0.12, 0)); if (labels[i]) { const l = label(labels[i], { w: 1, size: 90 }); l.position.set(x, 0.45, 0); g.add(l); } }
  const mk = at(sphere(0.12, M(o.c || '#ff5a7a', { emissive: new THREE.Color(o.c || '#ff5a7a').multiplyScalar(0.4) })), 0, 0.1, 0); g.add(mk);
  g.set = (k) => { mk.position.x = lerp(-(n - 1) / 2 * 1.2, (n - 1) / 2 * 1.2, clamp(k)); return g; }; return g.set(0); }
