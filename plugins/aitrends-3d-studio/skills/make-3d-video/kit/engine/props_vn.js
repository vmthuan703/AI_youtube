// engine/props_vn.js — Vietnamese props described as DATA (shape list + anchor points), built from kit3d primitives.
//   import { prop, anchor, give, PROPS_VN } from '/engine/props_vn.js';
//   const c = prop('xeKeo'); st.add(c);               // build by name (options: { color, text, s })
//   anchor(c, 'handle')  → world position of a grip / seat point, so hands and sitters are solved from the prop, not by eye
//   give(ch, prop('tashirt'), 'R')                    // put it in a hand with the spec's own offset
// A spec: { size: 'hand' | 'body' | 'big', parts: [[shape, dims, color, pos, rotDeg, matOpts]], grips, seats, hold: { pos, rot } }
// shapes: box [w,h,d] · rbox [w,h,d,r] · cyl [rTop,rBot,h] · sph [r] · cap [r,len] · cone [r,h] · tor [R,tube] · text [w,h,'CHỮ',fg,bg]
// build() measures the finished prop against its size class (a head is 0.54 m, a hand about 0.1 m) and logs a warning when off.
import * as THREE from 'three';
import { mat, glowMat, box, rbox, cyl, sphere, capsule, cone, torus, plane, group, canvasTex } from './kit3d.js';

const D2R = Math.PI / 180;
const SIZE = { hand: [0.04, 0.5], body: [0.25, 1.4], big: [0.8, 7] };

export function textPlane(w, h, str, o = {}) {
  const px = 512, H = Math.max(16, Math.round(px * h / w));
  const tex = canvasTex(px, H, (g, W, Hh) => {
    if (o.bg !== null) { g.fillStyle = o.bg || '#f6f1e4'; g.fillRect(0, 0, W, Hh); }
    g.fillStyle = o.fg || '#1c1830'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(str).split('\n'); let fs = o.size || Math.min(Hh / lines.length * 0.72, W * 0.2);
    g.font = `800 ${fs}px "Nunito"`; const widest = Math.max(...lines.map((l) => g.measureText(l).width)); if (widest > W * 0.94) { fs *= W * 0.94 / widest; g.font = `800 ${fs}px "Nunito"`; }
    lines.forEach((l, i) => g.fillText(l, W / 2, Hh * (i + 0.5) / lines.length));
  });
  const m = o.glow ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: o.bg === null, side: THREE.DoubleSide })
    : mat('#ffffff', { map: tex, rough: 0.9, side: THREE.DoubleSide, transparent: o.bg === null });
  return plane(w, h, m);
}

function part([s, d, c, p = [0, 0, 0], r = [0, 0, 0], m = {}]) {
  let o;
  const M = s === 'text' ? null : m.glow ? glowMat(c, m.glow) : mat(c, { rough: 0.55, ...m });
  if (s === 'box') o = box(...d, M); else if (s === 'rbox') o = rbox(d[0], d[1], d[2], d[3] ?? 0.02, M);
  else if (s === 'cyl') o = cyl(d[0], d[1], d[2], M); else if (s === 'sph') o = sphere(d[0], M);
  else if (s === 'cap') o = capsule(d[0], d[1], M); else if (s === 'cone') o = cone(d[0], d[1], M);
  else if (s === 'tor') o = torus(d[0], d[1], M); else if (s === 'text') o = textPlane(d[0], d[1], d[2], { fg: d[3] || c, bg: d[4] === undefined ? null : d[4] });
  else throw new Error('props_vn: unknown shape ' + s);
  o.position.set(...p); o.rotation.set(r[0] * D2R, r[1] * D2R, r[2] * D2R); return o;
}

export function build(spec, o = {}) {
  const g = group();
  for (const q of spec.parts) g.add(part(q));
  g.userData.grips = spec.grips || {}; g.userData.seats = spec.seats || {}; g.userData.hold = spec.hold || {};
  const range = SIZE[spec.size];
  if (range) { const v = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()), L = Math.max(v.x, v.y, v.z); if (L < range[0] || L > range[1]) console.log(`[props_vn] ${spec.name || '?'}: longest side ${L.toFixed(2)} m outside the "${spec.size}" range ${range.join('–')} m`); }
  if (o.s) g.scale.setScalar(o.s);
  g.userData.dynamic = true; return g;
}
export function anchor(obj, name) { const p = obj.userData.grips[name] || obj.userData.seats[name]; if (!p) throw new Error('props_vn: no anchor ' + name); obj.updateMatrixWorld(true); return obj.localToWorld(new THREE.Vector3(...p)); }
export function give(ch, obj, hand = 'R', o = {}) { const h = obj.userData.hold || {}; ch.hold(obj, hand, { pos: o.pos || h.pos || [0, -0.08, 0.05], rot: o.rot || h.rot || [0, 0, 0] }); return obj; }

const W = '#f7f6f2', DARK = '#24222c', WOOD = '#8a5a36', RED = '#c8342c', STEEL = '#b9bfc8', TEAL = '#2f8f86';
const wheel = (x, y, z, r = 0.09) => [['cyl', [r, r, 0.06], DARK, [x, y, z], [90, 0, 0]], ['cyl', [r * 0.45, r * 0.45, 0.065], STEEL, [x, y, z], [90, 0, 0]]];

export const PROPS_VN = {
  // tã giấy: white pad with side wings and blue tabs
  diaper: (o) => ({ name: 'diaper', size: 'hand', parts: [['rbox', [0.2, 0.17, 0.05, 0.024], W, [0, 0, 0]], ['rbox', [0.3, 0.05, 0.045, 0.02], W, [0, 0.065, 0]], ['box', [0.04, 0.034, 0.05], '#5aa7e0', [-0.13, 0.065, 0]], ['box', [0.04, 0.034, 0.05], '#5aa7e0', [0.13, 0.065, 0]], ['rbox', [0.11, 0.06, 0.056, 0.02], '#e8e4d8', [0, -0.05, 0]]], grips: { L: [0.14, 0.06, 0], R: [-0.14, 0.06, 0] } }),
  bottle: (o) => ({ name: 'bottle', size: 'hand', parts: [['cyl', [0.038, 0.038, 0.13], '#cfe8f6', [0, 0.065, 0], [0, 0, 0], { transparent: true, opacity: 0.8, rough: 0.15 }], ['cyl', [0.032, 0.032, 0.07], '#fbf3dc', [0, 0.038, 0]], ['cyl', [0.04, 0.04, 0.025], o.color || '#f08aa8', [0, 0.142, 0]], ['cone', [0.02, 0.05], '#e8c090', [0, 0.178, 0]]], grips: { body: [0, 0.07, 0] }, hold: { pos: [0, -0.12, 0.05] } }),
  teddy: (o) => { const c = o.color || '#c8945a'; return { name: 'teddy', size: 'body', parts: [['sph', [0.1], c, [0, 0.11, 0]], ['sph', [0.09], c, [0, 0.27, 0.01]], ['sph', [0.032], c, [-0.07, 0.345, 0]], ['sph', [0.032], c, [0.07, 0.345, 0]], ['sph', [0.035], '#f1d9b4', [0, 0.25, 0.085]], ['sph', [0.012], DARK, [-0.03, 0.29, 0.085]], ['sph', [0.012], DARK, [0.03, 0.29, 0.085]], ['cap', [0.032, 0.08], c, [-0.11, 0.14, 0.02], [0, 0, 55]], ['cap', [0.032, 0.08], c, [0.11, 0.14, 0.02], [0, 0, -55]], ['cap', [0.038, 0.08], c, [-0.07, 0.035, 0.08], [90, 0, 0]], ['cap', [0.038, 0.08], c, [0.07, 0.035, 0.08], [90, 0, 0]]], grips: { body: [0, 0.14, 0] } }; },
  // xe kéo hàng đỏ của bác bảo vệ: bed 1.25 x 0.7, rails, 4 wheels, T handle at +x
  xeKeo: (o) => ({ name: 'xeKeo', size: 'big', parts: [['rbox', [1.3, 0.07, 0.72, 0.02], o.color || RED, [0, 0.24, 0]],
    ...[[-0.62, -0.33], [-0.62, 0.33], [0.62, -0.33], [0.62, 0.33], [0, -0.33], [0, 0.33]].map(([x, z]) => ['cyl', [0.018, 0.018, 0.22], o.color || RED, [x, 0.38, z]]),
    ['box', [1.3, 0.035, 0.035], o.color || RED, [0, 0.49, -0.33]], ['box', [1.3, 0.035, 0.035], o.color || RED, [0, 0.49, 0.33]], ['box', [0.035, 0.035, 0.7], o.color || RED, [-0.62, 0.49, 0]],
    ...wheel(-0.45, 0.11, -0.4, 0.11), ...wheel(-0.45, 0.11, 0.4, 0.11), ...wheel(0.45, 0.11, -0.4, 0.11), ...wheel(0.45, 0.11, 0.4, 0.11),
    ['cyl', [0.022, 0.022, 0.78], STEEL, [0.98, 0.48, 0], [0, 0, -55]], ['cyl', [0.024, 0.024, 0.42], DARK, [1.3, 0.7, 0], [90, 0, 0]]],
    grips: { handle: [1.3, 0.7, 0], bed: [0, 0.28, 0] }, seats: { s0: [-0.42, 0.28, -0.16], s1: [0, 0.28, -0.16], s2: [0.4, 0.28, -0.16], s3: [-0.42, 0.28, 0.18], s4: [0, 0.28, 0.18], s5: [0.4, 0.28, 0.18] } }),
  // thùng kem dạo: open insulated box on a bicycle-height stand
  thungKem: (o) => ({ name: 'thungKem', size: 'body', parts: [['box', [0.66, 0.04, 0.5], '#dfeefa', [0, 0.04, 0]], ['rbox', [0.7, 0.34, 0.05, 0.02], '#2f7fd0', [0, 0.2, 0.26]], ['rbox', [0.7, 0.34, 0.05, 0.02], '#2f7fd0', [0, 0.2, -0.26]], ['rbox', [0.05, 0.34, 0.5, 0.02], '#2f7fd0', [-0.35, 0.2, 0]], ['rbox', [0.05, 0.34, 0.5, 0.02], '#2f7fd0', [0.35, 0.2, 0]], ['text', [0.5, 0.16, 'KEM DẠO', '#ffffff'], '#fff', [0, 0.21, 0.29]], ['rbox', [0.7, 0.05, 0.52, 0.02], '#e8f4ff', [0, 0.42, -0.5], [-60, 0, 0]]], seats: { in: [0, 0.07, 0] } }),
  kemQue: (o) => ({ name: 'kemQue', size: 'hand', parts: [['rbox', [0.055, 0.11, 0.028, 0.014], o.color || '#f0b8c8', [0, 0.12, 0]], ['box', [0.014, 0.085, 0.008], '#e8d0a0', [0, 0.035, 0]], ['sph', [0.014], o.color || '#f0b8c8', [0.02, 0.062, 0.012]]], hold: { pos: [0, -0.1, 0.05] } }),
  thungHang: (o) => ({ name: 'thungHang', size: 'body', parts: [['rbox', [0.42, 0.34, 0.36, 0.015], o.color || '#2fa86a', [0, 0.17, 0]], ['box', [0.06, 0.345, 0.365], '#e8d6a0', [0, 0.17, 0]], ['text', [0.34, 0.1, o.text || 'GIAO NHANH', '#ffffff'], '#fff', [0, 0.18, 0.186]]] }),
  helmet: (o) => ({ name: 'helmet', size: 'body', parts: [['sph', [0.15], o.color || '#2fa86a', [0, 0.08, 0], [0, 0, 0], { rough: 0.25, clearcoat: 0.6 }], ['cyl', [0.155, 0.155, 0.03], DARK, [0, 0.04, 0]]] }),
  // cái mũ bảo vệ rơi dưới sàn
  capFloor: (o) => ({ name: 'capFloor', size: 'body', parts: [['cyl', [0.13, 0.14, 0.09], o.color || '#26304a', [0, 0.05, 0]], ['rbox', [0.2, 0.02, 0.12, 0.01], DARK, [0, 0.015, 0.16]], ['sph', [0.022], '#d8b050', [0, 0.06, 0.14]]] }),
  // bộ đồ người lớn nằm xẹp + đôi dép tổ ong
  doXep: (o) => ({ name: 'doXep', size: 'body', parts: [['rbox', [0.46, 0.04, 0.5, 0.02], o.shirt || '#dfe6ef', [0, 0.02, 0]], ['rbox', [0.3, 0.032, 0.14, 0.014], o.shirt || '#dfe6ef', [-0.32, 0.018, -0.15], [0, 35, 0]], ['rbox', [0.3, 0.032, 0.14, 0.014], o.shirt || '#dfe6ef', [0.32, 0.018, -0.15], [0, -35, 0]], ['rbox', [0.18, 0.03, 0.5, 0.014], o.legs || '#3a3a46', [-0.11, 0.015, 0.46], [0, -8, 0]], ['rbox', [0.18, 0.03, 0.5, 0.014], o.legs || '#3a3a46', [0.12, 0.015, 0.46], [0, 10, 0]]] }),
  depToOng: (o) => ({ name: 'depToOng', size: 'hand', parts: [['rbox', [0.11, 0.03, 0.27, 0.014], '#e8c94a', [-0.09, 0.015, 0]], ['rbox', [0.11, 0.03, 0.27, 0.014], '#e8c94a', [0.09, 0.015, 0.03], [0, 14, 0]], ['tor', [0.055, 0.016], '#c8a830', [-0.09, 0.04, 0.03]], ['tor', [0.055, 0.016], '#c8a830', [0.09, 0.04, 0.06]]] }),
  clock: (o) => ({ name: 'clock', size: 'body', parts: [['cyl', [0.24, 0.24, 0.05], DARK, [0, 0, 0], [90, 0, 0]], ['cyl', [0.215, 0.215, 0.052], W, [0, 0, 0.002], [90, 0, 0]], ['text', [0.3, 0.11, o.text || '07:00', '#1c1830'], '#000', [0, 0, 0.032]]] }),
  plate: (o) => ({ name: 'plate', size: 'hand', parts: [['cyl', [0.13, 0.1, 0.022], W, [0, 0.012, 0]], ...(o.egg === false ? [] : [['cyl', [0.085, 0.09, 0.02], '#f8f0d8', [0, 0.028, 0]], ['sph', [0.035], '#f2a81e', [0.015, 0.035, 0.005]], ['cyl', [0.03, 0.035, 0.012], '#8a5a20', [-0.05, 0.032, -0.02]]])], hold: { pos: [0, -0.06, 0.12] } }),
  bowl: (o) => ({ name: 'bowl', size: 'hand', parts: [['cyl', [0.085, 0.045, 0.065], o.color || W, [0, 0.033, 0]], ['cyl', [0.078, 0.078, 0.006], o.soup || '#e8e0c0', [0, 0.065, 0]], ['tor', [0.082, 0.006], '#3a6ac0', [0, 0.055, 0], [90, 0, 0]]] }),
  chaoPot: (o) => ({ name: 'chaoPot', size: 'body', parts: [['cyl', [0.19, 0.17, 0.2], STEEL, [0, 0.1, 0], [0, 0, 0], { metal: 0.8, rough: 0.3 }], ['cyl', [0.175, 0.175, 0.012], '#ece6d2', [0, 0.2, 0]], ['sph', [0.05], '#e4dcc0', [0.06, 0.2, 0.02]], ['sph', [0.035], '#e4dcc0', [-0.07, 0.2, -0.03]], ['cap', [0.016, 0.07], DARK, [-0.22, 0.17, 0], [0, 0, 90]], ['cap', [0.016, 0.07], DARK, [0.22, 0.17, 0], [0, 0, 90]]] }),
  ginger: (o) => ({ name: 'ginger', size: 'hand', parts: [['cyl', [0.065, 0.065, 0.15], '#dceee4', [0, 0.075, 0], [0, 0, 0], { transparent: true, opacity: 0.45, rough: 0.1 }], ['cap', [0.025, 0.05], '#d8b06a', [0, 0.04, 0], [0, 0, 80]], ['cap', [0.022, 0.04], '#c89a54', [0.01, 0.085, 0.01], [0, 0, 100]], ['cyl', [0.07, 0.07, 0.022], RED, [0, 0.162, 0]], ['text', [0.1, 0.04, 'GỪNG', '#7a3a10', '#f6ead0'], '#000', [0, 0.1, 0.068]]] }),
  waterJug: (o) => ({ name: 'waterJug', size: 'body', parts: [['cyl', [0.09, 0.1, 0.24], '#9fd4ee', [0, 0.12, 0], [0, 0, 0], { transparent: true, opacity: 0.75, rough: 0.1 }], ['cyl', [0.04, 0.05, 0.05], '#2f7fd0', [0, 0.265, 0]], ['tor', [0.06, 0.016], '#2f7fd0', [0.11, 0.14, 0]]] }),
  dishRack: (o) => ({ name: 'dishRack', size: 'body', parts: [['box', [0.72, 0.03, 0.26], STEEL, [0, 0.015, 0], [0, 0, 0], { metal: 0.7, rough: 0.3 }], ...Array.from({ length: o.n || 6 }, (_, i) => ['cyl', [0.032, 0.036, 0.13], '#cfe8f6', [-0.28 + i * 0.112, 0.095, 0], [0, 0, 0], { transparent: true, opacity: 0.7 }]), ...Array.from({ length: o.n || 6 }, (_, i) => ['cyl', [0.034, 0.034, 0.025], ['#f08aa8', '#7ac0f0', '#f2d060'][i % 3], [-0.28 + i * 0.112, 0.172, 0]])] }),
  iceTray: (o) => ({ name: 'iceTray', size: 'hand', parts: [['rbox', [0.3, 0.06, 0.13, 0.012], '#7ac8e8', [0, 0.03, 0]], ...Array.from({ length: 8 }, (_, i) => ['rbox', [0.055, 0.03, 0.045, 0.008], '#e8f8ff', [-0.105 + (i % 4) * 0.07, 0.065, i < 4 ? -0.03 : 0.03], [0, 0, 0], { transparent: true, opacity: 0.85, rough: 0.05 }])] }),
  keys: (o) => ({ name: 'keys', size: 'hand', parts: [['tor', [0.032, 0.006], STEEL, [0, 0, 0], [0, 0, 0], { metal: 0.9, rough: 0.2 }], ['box', [0.016, 0.075, 0.006], STEEL, [-0.012, -0.065, 0], [0, 0, -10], { metal: 0.9 }], ['box', [0.016, 0.065, 0.006], '#d8b050', [0.018, -0.058, 0], [0, 0, 18], { metal: 0.9 }], ['rbox', [0.04, 0.06, 0.016, 0.012], DARK, [0.045, -0.055, 0.006], [0, 0, 40]]], hold: { pos: [0, -0.09, 0.05] } }),
  guitar: (o) => ({ name: 'guitar', size: 'body', parts: [['cyl', [0.16, 0.16, 0.08], o.color || '#c8803a', [0, 0, 0], [90, 0, 0], { rough: 0.3, clearcoat: 0.5 }], ['cyl', [0.12, 0.12, 0.081], o.color || '#c8803a', [0.17, 0.03, 0], [90, 0, 0], { rough: 0.3, clearcoat: 0.5 }], ['cyl', [0.045, 0.045, 0.084], DARK, [0.07, 0.012, 0], [90, 0, 0]], ['box', [0.46, 0.045, 0.035], WOOD, [0.48, 0.07, 0.012], [0, 0, 8]], ['box', [0.09, 0.075, 0.03], DARK, [0.74, 0.108, 0.012], [0, 0, 8]], ...[-0.012, 0, 0.012].map((y) => ['box', [0.78, 0.0022, 0.0022], '#f0f0f0', [0.31, 0.04 + y, 0.045], [0, 0, 6]])], grips: { neck: [0.5, 0.075, 0.03], strum: [0.02, 0, 0.05] } }),
  drum: (o) => ({ name: 'drum', size: 'body', parts: [['cyl', [0.17, 0.17, 0.2], o.color || RED, [0, 0.3, 0], [0, 0, 0], { rough: 0.3 }], ['cyl', [0.172, 0.172, 0.012], W, [0, 0.405, 0]], ['cyl', [0.012, 0.012, 0.2], STEEL, [-0.09, 0.1, 0.06], [0, 0, -12]], ['cyl', [0.012, 0.012, 0.2], STEEL, [0.09, 0.1, 0.06], [0, 0, 12]], ['cyl', [0.012, 0.012, 0.2], STEEL, [0, 0.1, -0.1], [14, 0, 0]]] }),
  mic: (o) => ({ name: 'mic', size: 'body', parts: [['cyl', [0.075, 0.085, 0.02], DARK, [0, 0.01, 0]], ['cyl', [0.01, 0.01, 0.2], STEEL, [0, 0.12, 0], [0, 0, 0], { metal: 0.8 }], ['cap', [0.045, 0.07], DARK, [0, 0.27, 0], [0, 0, 0], { rough: 0.3, metal: 0.5 }], ['tor', [0.048, 0.007], o.led || '#ff5ac8', [0, 0.25, 0], [90, 0, 0], { glow: 2.2 }]] }),
  suitcase: (o) => ({ name: 'suitcase', size: 'body', parts: [['rbox', [0.34, 0.46, 0.18, 0.04], o.color || '#c8484a', [0, 0.27, 0], [0, 0, 0], { rough: 0.35, clearcoat: 0.4 }], ['box', [0.02, 0.18, 0.02], STEEL, [-0.08, 0.59, 0]], ['box', [0.02, 0.18, 0.02], STEEL, [0.08, 0.59, 0]], ['rbox', [0.2, 0.035, 0.035, 0.012], DARK, [0, 0.69, 0]], ['sph', [0.024], DARK, [-0.12, 0.025, 0]], ['sph', [0.024], DARK, [0.12, 0.025, 0]]], grips: { handle: [0, 0.69, 0] } }),
  paperHat: (o) => ({ name: 'paperHat', size: 'body', parts: [['cone', [0.17, 0.24], o.color || '#f2c83a', [0, 0.1, 0]], ['tor', [0.15, 0.018], RED, [0, 0.0, 0], [90, 0, 0]], ['sph', [0.03], RED, [0, 0.23, 0]]] }),
  numberBib: (o) => ({ name: 'numberBib', size: 'hand', parts: [['rbox', [0.18, 0.13, 0.012, 0.012], W, [0, 0, 0]], ['text', [0.16, 0.11, o.text || '42', RED], '#000', [0, 0, 0.012]]] }),
  clayLump: (o) => ({ name: 'clayLump', size: 'hand', parts: [['sph', [0.055], o.color || '#5ac88a', [0, 0.045, 0]], ['sph', [0.038], '#f08ab0', [0.07, 0.03, 0.02]], ['cap', [0.018, 0.1], '#6ab0f0', [-0.07, 0.02, 0.03], [0, 30, 90]], ['sph', [0.028], '#f2d060', [0.02, 0.1, -0.01]]] }),
  landline: (o) => ({ name: 'landline', size: 'hand', parts: [['rbox', [0.24, 0.07, 0.18, 0.03], o.color || RED, [0, 0.035, 0]], ['cyl', [0.045, 0.045, 0.012], W, [0, 0.076, 0.02]], ...[0, 1, 2, 3, 4, 5].map((i) => ['sph', [0.007], DARK, [Math.cos(i) * 0.03, 0.085, 0.02 + Math.sin(i) * 0.03]])] }),
  handset: (o) => ({ name: 'handset', size: 'hand', parts: [['rbox', [0.05, 0.2, 0.04, 0.018], o.color || RED, [0, 0, 0]], ['sph', [0.035], o.color || RED, [0, 0.09, 0.02]], ['sph', [0.035], o.color || RED, [0, -0.09, 0.02]]], hold: { pos: [0, -0.06, 0.03] } }),
  milkTea: (o) => ({ name: 'milkTea', size: 'hand', parts: [['cyl', [0.052, 0.038, 0.16], '#d8b088', [0, 0.08, 0], [0, 0, 0], { transparent: true, opacity: 0.88 }], ['cyl', [0.055, 0.055, 0.015], W, [0, 0.167, 0]], ['cyl', [0.007, 0.007, 0.14], RED, [0.012, 0.21, 0], [0, 0, -10]], ...[0, 1, 2, 3, 4].map((i) => ['sph', [0.012], DARK, [Math.cos(i * 2.2) * 0.026, 0.018, Math.sin(i * 2.2) * 0.026]])] }),
  fireHose: (o) => ({ name: 'fireHose', size: 'body', parts: [['cyl', [0.06, 0.07, 0.34], '#d8b050', [0, 0, 0.16], [90, 0, 0], { metal: 0.7, rough: 0.3 }], ['cyl', [0.09, 0.06, 0.1], '#d8b050', [0, 0, 0.37], [90, 0, 0], { metal: 0.7 }], ['cyl', [0.065, 0.065, 0.9], '#e8e0d0', [0, -0.02, -0.46], [90, 0, 0]], ['tor', [0.32, 0.06], '#e8e0d0', [0.1, -0.3, -0.9], [90, 0, 0]]], grips: { front: [0, 0, 0.18], back: [0, -0.02, -0.14] } }),
  waterBalloon: (o) => ({ name: 'waterBalloon', size: 'hand', parts: [['sph', [0.075], o.color || '#3ac8f0', [0, 0, 0], [0, 0, 0], { rough: 0.1, clearcoat: 1 }], ['cone', [0.022, 0.035], o.color || '#3ac8f0', [0, 0.085, 0], [180, 0, 0]]], hold: { pos: [0, -0.1, 0.05] } }),
  pencil: (o) => ({ name: 'pencil', size: 'hand', parts: [['cyl', [0.012, 0.012, 0.19], '#f2c83a', [0, 0, 0.06], [90, 0, 0]], ['cone', [0.012, 0.035], '#e8c090', [0, 0, 0.17], [90, 0, 0]], ['cyl', [0.013, 0.013, 0.025], '#f08aa8', [0, 0, -0.045], [90, 0, 0]]] }),
  stickyNote: (o) => ({ name: 'stickyNote', size: 'hand', parts: [['box', [0.3, 0.24, 0.006], o.color || '#f8e478', [0, 0, 0]], ['text', [0.28, 0.2, o.text || 'Bống đã ăn\nchưa?', '#2a3a8a'], '#000', [0, -0.005, 0.006]], ['cyl', [0.022, 0.022, 0.016], RED, [0, 0.1, 0.012], [90, 0, 0]]] }),
  reportCard: (o) => ({ name: 'reportCard', size: 'hand', parts: [['box', [0.28, 0.2, 0.006], W, [0, 0, 0]], ['text', [0.26, 0.17, o.text || 'THÔNG BÁO ĐIỂM\nHọc sinh: Bống\nPhụ huynh ký: ✓', '#1c1830'], '#000', [0, 0, 0.005]]] }),
  coffee: (o) => ({ name: 'coffee', size: 'hand', parts: [['cyl', [0.045, 0.038, 0.1], W, [0, 0.05, 0]], ['cyl', [0.04, 0.04, 0.005], '#4a2a16', [0, 0.1, 0]], ['tor', [0.028, 0.009], W, [0.055, 0.052, 0]]] }),
  crib: (o) => { const c = o.color || '#e8dcc0'; return { name: 'crib', size: 'big', parts: [['rbox', [1.0, 0.1, 0.62, 0.02], c, [0, 0.4, 0]], ['rbox', [0.94, 0.07, 0.56, 0.03], '#f8f6f0', [0, 0.47, 0]], ...Array.from({ length: 9 }, (_, i) => ['cyl', [0.014, 0.014, 0.42], c, [-0.47 + i * 0.1175, 0.65, -0.3]]), ...Array.from({ length: 9 }, (_, i) => ['cyl', [0.014, 0.014, 0.42], c, [-0.47 + i * 0.1175, 0.65, 0.3]]), ['box', [1.0, 0.04, 0.04], c, [0, 0.86, -0.3]], ['box', [1.0, 0.04, 0.04], c, [0, 0.86, 0.3]], ...[[-0.47, -0.3], [-0.47, 0.3], [0.47, -0.3], [0.47, 0.3]].map(([x, z]) => ['box', [0.05, 0.9, 0.05], c, [x, 0.45, z]]), ['rbox', [0.26, 0.07, 0.34, 0.03], '#f6b8c8', [-0.3, 0.52, 0]]], seats: { in: [0, 0.5, 0] } }; },
  potty: (o) => ({ name: 'potty', size: 'body', parts: [['cyl', [0.17, 0.13, 0.19], o.color || '#f2c83a', [0, 0.095, 0], [0, 0, 0], { rough: 0.3, clearcoat: 0.5 }], ['tor', [0.15, 0.03], o.color || '#f2c83a', [0, 0.2, 0], [90, 0, 0], { clearcoat: 0.5 }], ['rbox', [0.14, 0.2, 0.05, 0.025], o.color || '#f2c83a', [0, 0.24, -0.16]]], seats: { sit: [0, 0.2, 0.02] } }),
  trafficLight: (o) => ({ name: 'trafficLight', size: 'big', parts: [['cyl', [0.06, 0.07, 3.0], '#4a4a52', [0, 1.5, 0]], ['rbox', [0.28, 0.76, 0.2, 0.05], DARK, [0, 3.3, 0]], ...['#ff3a30', '#ffd030', '#30e060'].map((c, i) => ['sph', [0.085], (o.on ?? 0) === i ? c : '#2a2a30', [0, 3.55 - i * 0.25, 0.09], [0, 0, 0], (o.on ?? 0) === i ? { glow: 2.4 } : {}])] }),
  cityBus: (o) => ({ name: 'cityBus', size: 'big', parts: [['rbox', [5.0, 1.9, 2.0, 0.2], o.color || '#2f9a5a', [0, 1.35, 0], [0, 0, 0], { rough: 0.3, clearcoat: 0.5 }], ['box', [4.5, 0.65, 2.02], '#8ac0e0', [-0.05, 1.75, 0]], ...[-1.7, -0.6, 0.5, 1.6].map((x) => ['box', [0.07, 0.65, 2.04], o.color || '#2f9a5a', [x, 1.75, 0]]), ['text', [3.0, 0.34, 'XE BUÝT  ·  SỐ 08', '#ffffff'], '#fff', [0, 1.0, 1.012]], ...[[-1.6, 1.0], [1.6, 1.0], [-1.6, -1.0], [1.6, -1.0]].flatMap(([x, z]) => wheel(x, 0.42, z, 0.42))] }),
  // chăn: soft slab used to cover a sleeper or build a fort
  blanket: (o) => ({ name: 'blanket', size: 'body', parts: [['rbox', [o.w || 0.9, 0.09, o.d || 0.62, 0.045], o.color || '#e89a6a', [0, 0, 0], [0, 0, 0], { rough: 0.95 }], ['box', [(o.w || 0.9) * 0.96, 0.092, 0.05], '#f6e0c0', [0, 0, (o.d || 0.62) * 0.3]], ['box', [(o.w || 0.9) * 0.96, 0.092, 0.05], '#f6e0c0', [0, 0, -(o.d || 0.62) * 0.3]]] }),
};
export function prop(name, o = {}) { const f = PROPS_VN[name]; if (!f) throw new Error('props_vn: unknown prop ' + name); return build(f(o), o); }
