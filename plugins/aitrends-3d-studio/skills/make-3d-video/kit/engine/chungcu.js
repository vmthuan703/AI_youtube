// engine/chungcu.js — Vietnamese apartment-block sets: street, courtyard, lobby, corridor, balcony, square.
// Every builder adds to the stage and returns anchors. Parts that move (doors) are userData.dynamic.
//   import { duongPho, sanChungCu, sanhChungCu, hanhLang, banCong, quangTruong } from '/engine/chungcu.js';
import * as THREE from 'three';
import { mat, glowMat, box, rbox, cyl, sphere, plane, group, ground, tiles, asphalt, canvasTex, lamp, contactShadow } from './kit3d.js';
import { tubeHouse, phuongTree, cub90, ceilingFan, plasticStool, wire } from './vn90.js';
import { textPlane } from './props_vn.js';
import { rng } from './core.js';

const R2 = Math.PI / 2;
const BIKES = ['#7a2a2a', '#2c3e6e', '#3a3a40', '#c8c0b0', '#2f5a4a'];
const put = (st, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; st.add(o); return o; };

function bikeRow(st, n, x0, z, dx, yaw, seed = 3) { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const b = cub90({ color: BIKES[(r() * 5) | 0] }); put(st, b, x0 + i * dx, 0, z, yaw + (r() - 0.5) * 0.2); st.add(contactShadow(b)); out.push(b); } return out; }
// a motorbike lying on its side
export function xeDo(st, x, z, yaw = 0, color = '#7a2a2a', y = 0) { const b = cub90({ color }); const g = group(b); b.rotation.x = R2 * 0.92; b.position.y = 0.2; put(st, g, x, y, z, yaw); return g; }

export function duongPho(st, o = {}) {
  const r = rng(o.seed || 4), W = o.w || 60;
  st.add(ground(W, 8, '#4a4852', asphalt('#4a4852', [14, 2]), { y: 0.002 }));
  for (const s of [-1, 1]) { const walk = ground(W, 3, '#b8a898', tiles('#b8a898', 8, [W / 3, 1], 'rgba(0,0,0,.18)'), { y: 0.004 }); walk.position.z = s * 5.5; st.add(walk); st.add(box(W, 0.1, 0.16, mat('#d8d0c0'), 0, 0.05, s * 4.05)); }
  for (let x = -W / 2 + 1; x < W / 2; x += 3.2) st.add(box(1.4, 0.005, 0.14, mat('#e8e4d8'), x, 0.008, 0));
  if (o.crosswalk !== false) for (let i = 0; i < 9; i++) st.add(box(2.2, 0.006, 0.4, mat('#f0ece0'), o.crossX ?? -6, 0.009, -3.4 + i * 0.85));
  const shops = ['TẠP HOÁ', 'PHỞ BÒ', 'TRÀ SỮA', 'SỬA XE', 'NHÀ THUỐC', 'CƠM TẤM', 'VĂN PHÒNG PHẨM', 'CẮT TÓC'];
  for (const s of [-1, 1]) { if (s > 0 && o.front === false) continue; let x = -W / 2, i = 0; while (x < W / 2) { const w = 3.2 + r() * 1.2; const h = tubeHouse({ w, floors: 2 + ((r() * 3) | 0), shop: shops[(i + (s > 0 ? 3 : 0)) % shops.length], seed: i * 7 + s + 9 }); put(st, h, x + w / 2, 0, s * 11, s > 0 ? Math.PI : 0); x += w + 0.06; i++; } }
  for (let x = -22; x <= 22; x += 9) { put(st, phuongTree({ s: 1.1, seed: x + 40, bloom: 0.1, leaf: '#4f7a3e' }), x + 2.5, 0, -5.8); }
  for (let k = 0; k < 6; k++) st.add(wire({ from: [-30, 5.6 + r(), -4.6], to: [30, 5.6 + r(), -4.4 + r()], sag: 0.9 + r(), n: 24 }));
  if (o.bikes !== false) bikeRow(st, 7, -12, -6.3, 1.1, 0, 5);
  return { road: 0, sidewalk: 0.004, far: -5.5, near: 5.5 };
}

export function sanChungCu(st, o = {}) {
  st.add(ground(70, 50, '#b0a8a0', tiles('#b0a8a0', 8, [18, 12], 'rgba(0,0,0,.2)'), { rough: 0.85 }));
  const night = !!o.night;
  const face = canvasTex(1024, 768, (g, W, H) => { g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, W, H); const r = rng(8);
    for (let f = 0; f < 8; f++) for (let k = 0; k < 8; k++) { const x = 20 + k * 124, y = 24 + f * 90; g.fillStyle = night ? (r() < (o.lit ?? 0.25) ? '#ffd27a' : '#2a2c44') : ['#6a8aa8', '#7a9ab0', '#5a7a98'][(r() * 3) | 0]; g.fillRect(x, y, 96, 58);
      g.strokeStyle = '#5a5048'; g.lineWidth = 3; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x + q * 19, y + 30); g.lineTo(x + q * 19, y + 66); g.stroke(); } g.fillStyle = '#c8b89c'; g.fillRect(x - 8, y + 62, 112, 10);
      if (r() < 0.25) { g.fillStyle = ['#c8342c', '#2f8f86', '#f2d060'][(r() * 3) | 0]; g.fillRect(x + 12, y + 40, 26, 24); } } });
  const wall = mat('#ffffff', { map: face, rough: 0.9, ...(night ? { emissive: new THREE.Color('#ffffff'), emissiveMap: face, emissiveIntensity: 0.55 } : {}) });
  for (const [x, w, z] of [[0, 20, -13], [-19, 12, -10], [19, 12, -10]]) { const b = plane(w, 15, wall, x, 7.5, z); st.add(b); st.add(box(w + 0.2, 15, 1.5, mat('#d8c8ac'), x, 7.5, z - 0.8)); }
  put(st, textPlane(6.5, 0.8, 'CHUNG CƯ HOA SEN', { bg: '#a8242c', fg: '#ffe680', size: 46 }), 0, 3.5, -12.9);
  st.add(box(2.6, 2.7, 0.1, mat('#33414e', { metal: 0.3, rough: 0.3 }), 0, 1.35, -12.95));
  for (const x of [-11, 11]) put(st, phuongTree({ s: 1.25, seed: x + 50, bloom: x < 0 ? 0.5 : 0.1 }), x, 0, -8);
  for (const x of [-6.5, 6.5]) { const bench = group(box(1.6, 0.07, 0.42, mat('#8a5a36'), 0, 0.42, 0), box(0.08, 0.42, 0.38, mat('#4a4a52'), -0.7, 0.21, 0), box(0.08, 0.42, 0.38, mat('#4a4a52'), 0.7, 0.21, 0)); put(st, bench, x, 0, -6); }
  bikeRow(st, 6, 7.2, -10.5, 0.85, 0, 11);
  return { door: [0, 0, -12.2], gate: [0, 0, 9] };
}

export function sanhChungCu(st, o = {}) {
  const w = 12, d = 9, h = 3.6;
  st.add(ground(w + 6, d + 8, '#d8d2c8', tiles('#d8d2c8', 8, [6, 5], 'rgba(0,0,0,.14)'), { rough: 0.25 }));
  const wm = mat('#e6dccb', { rough: 0.9 });
  st.add(box(w, h, 0.2, wm, 0, h / 2, -d / 2), box(0.2, h, d, wm, -w / 2, h / 2, 0), box(0.2, h, d, wm, w / 2, h / 2, 0), box(w, 1.0, 0.04, mat('#a8927a'), 0, 0.5, -d / 2 + 0.12));
  for (const x of [-1.5, 1.5]) { st.add(box(1.5, 2.45, 0.08, mat('#b8bec8', { metal: 0.85, rough: 0.28 }), x, 1.22, -d / 2 + 0.13), box(0.02, 2.4, 0.02, mat('#5a606a'), x, 1.2, -d / 2 + 0.19), box(1.62, 0.1, 0.12, mat('#6a6e78'), x, 2.52, -d / 2 + 0.14));
    put(st, textPlane(0.42, 0.18, x < 0 ? '▲ 7' : '▼ 3', { bg: '#14141c', fg: '#ff7a3a', glow: 1 }), x, 2.75, -d / 2 + 0.14); }
  put(st, textPlane(3.4, 0.4, 'SẢNH A  ·  CHUNG CƯ HOA SEN', { bg: '#a8242c', fg: '#ffe680' }), 0, 3.15, -d / 2 + 0.14);
  const boxes = group(); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) boxes.add(box(0.34, 0.24, 0.1, mat('#8a929c', { metal: 0.6, rough: 0.4 }), i * 0.36, j * 0.26, 0), box(0.12, 0.02, 0.02, mat('#2a2a30'), i * 0.36, j * 0.26 + 0.05, 0.06));
  put(st, boxes, -5.2, 1.0, -d / 2 + 0.16);
  const desk = group(box(1.7, 0.78, 0.7, mat('#7a5032', { rough: 0.5 }), 0, 0.39, 0), box(1.8, 0.05, 0.8, mat('#4a3020'), 0, 0.8, 0)); put(st, desk, 4.0, 0, -2.4); st.add(contactShadow(desk));
  put(st, textPlane(1.2, 0.26, 'BẢO VỆ', { bg: '#1c3a6a', fg: '#ffffff' }), 4.0, 0.45, -2.03);
  put(st, plasticStool({ color: '#2f6fe0' }), 4.9, 0, -3.0);
  st.add(box(2.0, 2.6, 0.05, glowMat('#dff0ff', 1.15), -3.6, 1.3, -d / 2 + 0.11));
  for (const x of [-3, 3]) { const L = lamp('#fff2dc', 5, 8, { bulb: false }); L.position.set(x, h - 0.4, 0); st.add(L); st.add(box(1.2, 0.04, 0.3, glowMat('#fff6ea', 1.0), x, h - 0.05, 0)); }
  return { desk: [4.0, 0.8, -2.4], lift: [-1.5, 0, -d / 2 + 0.5], w, d };
}

// long apartment corridor along -z. doors[i] = pivot group; set doors[i].rotation.y (0 closed, ±1.4 open)
export function hanhLang(st, o = {}) {
  const w = 3.4, len = 22, h = 3.0;
  st.add(ground(w + 0.2, len + 8, '#c8bca8', tiles('#c8bca8', 6, [2, 12], 'rgba(0,0,0,.18)'), { rough: 0.3 }));
  const wm = mat(o.wall || '#e4dac6', { rough: 0.92 });
  const doors = [];
  for (const s of [-1, 1]) { st.add(box(0.16, h, len, wm, s * (w / 2 + 0.08), h / 2, -len / 2 + 4), box(0.02, 1.0, len, mat('#9a8a72'), s * (w / 2 - 0.005), 0.5, -len / 2 + 4));
    for (let i = 0; i < 6; i++) { const z = 1.6 - i * 3.0 - (s > 0 ? 1.4 : 0); const x = s * (w / 2 - 0.04);
      st.add(box(0.05, 2.25, 1.08, mat('#3a2418'), x + s * 0.01, 1.12, z)); st.add(box(0.03, 2.1, 0.94, glowMat(o.dark ? '#1c1830' : '#ffd8a0', o.dark ? 0.6 : 0.85), x - s * 0.005, 1.06, z));
      const pivot = group(); const leaf = group(rbox(0.05, 2.12, 0.95, 0.01, mat(['#7a4a2c', '#8a5a36', '#6a3a24'][(i + (s > 0 ? 1 : 0)) % 3], { rough: 0.45, clearcoat: 0.3 }), 0, 1.06, -0.475), sphere(0.035, mat('#d8c070', { metal: 0.85, rough: 0.25 }), -s * 0.05, 1.0, -0.82));
      pivot.add(leaf); pivot.position.set(x - s * 0.03, 0, z + 0.475); pivot.userData.dynamic = true; pivot.userData.side = s; st.add(pivot); doors.push(pivot);
      const num = textPlane(0.28, 0.12, `${s < 0 ? 5 : 6}0${i + 1}`, { bg: '#d8b860', fg: '#241808' }); put(st, num, x - s * 0.04, 2.42, z, -s * R2); } }
  st.add(box(w, h, 0.2, wm, 0, h / 2, -len + 4)); st.add(box(1.2, 1.1, 0.05, glowMat('#cfe8ff', 1.2), 0, 1.7, -len + 4.12));
  for (let z = 1; z > -16; z -= 4.5) { st.add(box(0.9, 0.04, 0.2, glowMat('#fff2dc', o.dark ? 0.5 : 1.2), 0, h - 0.03, z)); const L = lamp('#ffe8c8', o.dark ? 1.5 : 3, 6, { bulb: false }); if (z > -8) { L.position.set(0, h - 0.4, z); st.add(L); } }
  st.add(box(w + 0.4, 0.1, len, mat('#f0eae0'), 0, h + 0.05, -len / 2 + 4));
  return { doors, w, len };
}

// balcony on a high floor looking down at the street: call after duongPho; floor at y = o.y (default 4.2), railing at z = edge
export function banCong(st, o = {}) {
  const y = o.y ?? 4.2, z = o.z ?? 8.2;
  st.add(box(4.4, 0.2, 2.2, mat('#c8b8a0', { map: tiles('#c8b8a0', 6, [3, 2]) }), 0, y - 0.1, z + 0.9));
  const rail = mat('#3a4a52', { metal: 0.6, rough: 0.35 });
  st.add(box(4.4, 0.07, 0.09, rail, 0, y + 0.86, z - 0.15)); for (let x = -2.1; x <= 2.11; x += 0.3) st.add(box(0.03, 0.86, 0.03, rail, x, y + 0.43, z - 0.15));
  for (const x of [-1.8, 1.7]) { st.add(cyl(0.16, 0.12, 0.28, mat('#b8603a'), x, y + 0.14, z + 0.25)); for (let i = 0; i < 6; i++) st.add(sphere(0.09, mat('#3f7a3e'), x + Math.cos(i) * 0.11, y + 0.38 + (i % 3) * 0.06, z + 0.25 + Math.sin(i) * 0.11, 10, 8)); }
  return { y, z, stand: [0, y, z + 0.35] };
}

export function quangTruong(st, o = {}) {
  st.add(ground(80, 60, '#c8b8a4', tiles('#c8b8a4', 8, [20, 15], 'rgba(0,0,0,.16)'), { rough: 0.7 }));
  st.add(cyl(2.8, 3.0, 0.45, mat('#d8d0c4'), 0, 0.22, -6, 48), cyl(2.55, 2.55, 0.06, mat('#5ac0e8', { rough: 0.05, metal: 0.2 }), 0, 0.46, -6, 48), cyl(0.25, 0.35, 1.5, mat('#d8d0c4'), 0, 1.1, -6), cyl(0.8, 0.5, 0.18, mat('#d8d0c4'), 0, 1.9, -6));
  const r = rng(21); let x = -30, i = 0; while (x < 30) { const w = 3.4 + r() * 1.4; put(st, tubeHouse({ w, floors: 3 + ((r() * 3) | 0), shop: ['KEM', 'TRÀ SỮA', 'NHÀ SÁCH', 'BÁNH MÌ', 'ĐỒ CHƠI', 'CÀ PHÊ'][i % 6], seed: i * 5 + 2 }), x + w / 2, 0, -22); x += w + 0.1; i++; }
  for (const px of [-12, -7, 8, 13]) put(st, phuongTree({ s: 1.2, seed: px + 60, bloom: 0.55 }), px, 0, -11);
  bikeRow(st, 5, -15, -5, 1.0, 0.3, 31);
  return { fountain: [0, 0.5, -6] };
}
