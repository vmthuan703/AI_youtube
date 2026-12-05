// engine/vn42_props.js — 4.2.0 hand props for "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?" (mẫu: research MAU_VN.md).
//   import { caRo, oc, ocNam, batCanhDo, thiaDuong, loDuong, roRau, daoCun, dauChan, canCau, quatNan, vatAo } from '/engine/vn42_props.js';
// Mọi hàm trả một THREE.Group (userData.dynamic = true), đáy món ở y 0, mặt trước +z; món có trạng thái có g.update(...).
//   caRo({ dead, wet, size, side })   side: nằm nghiêng trên nền. Cá rô đồng dài ~12 cm (thân theo trục x, đầu ở +x). update(t, { flap: 0..1 }) quẫy đuôi, uốn thân.
//                               dead: ngửa bụng, mắt đục, nhạt màu (cá chết nổi ao).
//   oc({ kind: 'van' | 'nhoi', size })  ốc vặn (xoắn nhọn, sần) hoặc ốc nhồi (tròn, đen). ocNam(n, { r, seed }) một nắm ốc.
//   batCanhDo({ fill })         bát canh đỗ xanh (men trắng viền lam), hạt đỗ, nước vàng xanh. update({ sugar: 0..1, fill: 0..1 }).
//   thiaDuong({ sugar })        thìa nhôm, sugar: true = có ngọn đường. loDuong({ level })  lọ thủy tinh nắp nhôm, đường kính vàng.
//   roRau()                     rổ tre đan tròn, rau muống.   daoCun()  dao thái cũ, lưỡi gỉ mẻ (lưỡi theo +x, cán ở −x).
//   dauChan(points, { size, sheen, glint })   dấu chân trẻ con ướt trên nền: points [[x, z, yaw], ...] (trái/phải xen kẽ). update(k) hiện dần
//                               (k 0..1 theo thứ tự), update(k, dry) khô dần (dry 0..1).
import * as THREE from 'three';
const SRGB = THREE.SRGBColorSpace;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z, n = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const q = mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z); q.scale.set(sx, sy, sz); return q; };
const grp = (...a) => { const g = new THREE.Group(); a.forEach(x => g.add(x)); g.userData.dynamic = true; return g; };
const lathe = (pts, m, n = 32) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), m);
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = SRGB; t.anisotropy = 8; return t; };
const flat = (shape, m, depth = 0.002) => mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), m);
const shp = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };

// ---------------------------------------------------------------- cá rô đồng
const fishSkin = (dead) => tex(512, 256, (c, W, H) => {   // u dọc thân (đuôi -> đầu), v lưng (trên) -> bụng
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dead ? '#5a6058' : '#1c2620'); g.addColorStop(0.45, dead ? '#7c8278' : '#3a4634'); g.addColorStop(0.75, dead ? '#a8a898' : '#8a8a62'); g.addColorStop(1, dead ? '#c4c2b4' : '#c8c4a0');
  c.fillStyle = g; c.fillRect(0, 0, W, H); const R = rnd(7);
  for (let y = 8; y < H * 0.8; y += 14) for (let x = (y / 14 % 2) * 9; x < W; x += 18) { c.strokeStyle = `rgba(20,30,20,${dead ? 0.12 : 0.28})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0.3, Math.PI - 0.3); c.stroke(); }   // vảy
  for (let i = 0; i < 7; i++) { c.fillStyle = `rgba(20,28,20,${dead ? 0.1 : 0.25})`; c.fillRect(W * (0.15 + i * 0.1), H * 0.15, 10, H * 0.45); }   // vằn sẫm mờ
  c.fillStyle = dead ? '#3a3a36' : '#101410'; c.beginPath(); c.ellipse(W * 0.05, H * 0.45, 16, 20, 0, 0, 7); c.fill();   // đốm đen gốc đuôi
  c.beginPath(); c.ellipse(W * 0.7, H * 0.38, 12, 14, 0, 0, 7); c.fill();   // đốm sau mang
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,240,${R() * 0.15})`; c.fillRect(R() * W, R() * H * 0.9, 3, 2); } });
export function caRo(o = {}) {
  const L = o.size || 0.12, dead = !!o.dead, skin = M('#ffffff', { map: fishSkin(dead), roughness: o.wet === false ? 0.6 : 0.25 }), fin = M(dead ? '#7a7f70' : '#34402f', { side: THREE.DoubleSide, roughness: 0.4, transparent: true, opacity: 0.92 });
  const g = grp(), body = new THREE.Group(), tail = new THREE.Group(); g.add(body);
  // thân: elipxoit dẹt, đầu tù hơi to, khúc đuôi thon
  const geo = new THREE.SphereGeometry(1, 28, 18), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x > 0 ? 1 - 0.15 * x * x : 1 - 0.45 * x * x; p.setXYZ(i, x * L / 2, p.getY(i) * L * 0.2 * k, p.getZ(i) * L * 0.085 * k); uv.setXY(i, (x + 1) / 2, (1 - p.getY(i) / (L * 0.2 * Math.max(k, 0.01))) / 2); }
  geo.computeVertexNormals(); const b = mesh(geo, skin, 0, L * 0.2, 0); body.add(b);
  // mắt, miệng, nắp mang
  const eye = M(dead ? '#d8dcd0' : '#e8d070', { roughness: dead ? 0.9 : 0.2 }), pup = M(dead ? '#9aa098' : '#0a0a0a', { roughness: 0.1 });
  for (const s of [-1, 1]) { body.add(sph(L * 0.045, eye, L * 0.36, L * 0.25, s * L * 0.055)); body.add(sph(L * 0.026, pup, L * 0.37, L * 0.25, s * L * 0.075)); const gill = mesh(new THREE.TorusGeometry(L * 0.13, L * 0.006, 4, 12, 1.6), M('#2a3226'), L * 0.24, L * 0.2, s * L * 0.07); gill.rotation.z = -0.8; body.add(gill); }
  body.add(box(L * 0.05, L * 0.012, L * 0.07, M('#3a2a24'), L * 0.49, L * 0.17, 0));
  // vây lưng dài nhiều gai, vây hậu môn, vây ngực, vây bụng
  const top = (x) => { const u = x / (L / 2), k = u > 0 ? 1 - 0.15 * u * u : 1 - 0.45 * u * u; return L * 0.2 + L * 0.2 * Math.sqrt(Math.max(0, 1 - u * u)) * k; };   // mép lưng
  const sp = []; for (let i = 0; i <= 15; i++) { const x = L * 0.26 - i * L * 0.04; sp.push([x, top(x) + (i < 11 ? L * 0.1 : L * 0.13)]); sp.push([x - L * 0.02, top(x - L * 0.02) + (i < 11 ? L * 0.06 : L * 0.11)]); }   // gai cứng trước, tia mềm cao sau
  const dor = flat(shp([[L * 0.28, top(L * 0.28) - L * 0.03], ...sp, [-L * 0.36, top(-L * 0.36) - L * 0.02], [L * 0.28, top(L * 0.28) - L * 0.03]]), fin); dor.position.z = -0.001; body.add(dor);
  const anal = flat(shp([[L * 0.08, L * 0.08], [-L * 0.34, L * 0.12], [-L * 0.36, -L * 0.02], [-L * 0.1, -L * 0.03], [L * 0.08, L * 0.05]]), fin); body.add(anal);
  for (const s of [-1, 1]) { const pec = flat(shp([[0, 0], [-L * 0.14, L * 0.04], [-L * 0.13, -L * 0.03]]), fin); pec.position.set(L * 0.22, L * 0.14, s * L * 0.08); pec.rotation.y = s * 0.5; body.add(pec); }
  // đuôi tròn quạt
  const tl = []; for (let i = 0; i <= 10; i++) { const a = -0.9 + i * 0.18; tl.push([-Math.cos(a) * L * 0.2, Math.sin(a) * L * 0.16]); }
  const tf = flat(shp([[0, L * 0.05], ...tl, [0, -L * 0.05]]), fin); tail.add(tf); tail.position.set(-L * 0.42, L * 0.2, 0); body.add(tail);
  if (o.side) { body.rotation.x = -Math.PI / 2 * (dead ? -1 : 1); body.position.y = L * 0.09; body.position.z = (dead ? -1 : 1) * L * 0.2; }   // nằm nghiêng trên nền / trong tay
  else if (dead) { body.rotation.x = Math.PI * 0.92; body.position.y = L * 0.4; }   // ngửa bụng nổi trên nước
  g.body = body; g.tail = tail; g.L = L;
  g.update = (t = 0, { flap = 1 } = {}) => { if (dead) return; const w = Math.sin(t * 22) * flap; tail.rotation.y = w * 0.6; body.rotation.y = -w * 0.12; b.rotation.y = w * 0.05; };
  return g;
}

// ---------------------------------------------------------------- ốc
const shellTex = (dark) => tex(256, 256, (c, W, H) => { const R = rnd(dark ? 3 : 11); c.fillStyle = dark ? '#2a2620' : '#5a5236'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${dark ? '90,80,60' : '140,130,90'},${R() * 0.4})`; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 4, 0, 7); c.fill(); }
  for (let y = 0; y < H; y += 10) { c.fillStyle = 'rgba(20,18,10,0.35)'; c.fillRect(0, y, W, 2); } });
export function oc(o = {}) {
  const kind = o.kind || 'van', s = o.size || (kind === 'van' ? 0.032 : 0.055), m = M('#ffffff', { map: shellTex(kind === 'nhoi'), roughness: 0.7 }), g = grp(), sh = new THREE.Group();
  // vỏ: lathe; ốc vặn xoắn nhọn cao (các vòng xoắn là gờ trên profile), ốc nhồi tròn, chóp thấp
  const P = []; if (kind === 'van') { const n = 6; P.push([0, 0]); for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4), r = s * 0.45 * (1 - t) * (0.82 + 0.18 * Math.abs(Math.sin(t * n * Math.PI))); P.push([Math.max(r, 0.0005), s * 0.1 + t * s * 1.0]); } P.push([0, s * 1.12]); }
  else { P.push([0, 0]); for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI * 0.85; P.push([Math.max(0.0005, Math.cos(a) * s * 0.5 * (i > 18 ? 0.6 + (24 - i) / 15 : 1)), s * 0.45 + Math.sin(a) * s * 0.45 + (i > 18 ? (i - 18) * s * 0.03 : 0)]); } P.push([0, s * 1.02]); }
  const shell = lathe(P, m, 20); sh.add(shell);
  const mouth = sph(s * (kind === 'van' ? 0.22 : 0.3), M(kind === 'van' ? '#b8a888' : '#2a221c', { roughness: 0.5 }), 0, s * 0.2, s * (kind === 'van' ? 0.3 : 0.38), 1, 1.3, 0.35); sh.add(mouth);   // miệng + nắp ốc
  sh.rotation.x = 1.25; sh.position.y = s * 0.42; g.add(sh); return g;
}
export function ocNam(n = 7, o = {}) { const R = rnd(o.seed || 5), r = o.r || 0.06, g = grp(); for (let i = 0; i < n; i++) { const q = oc({ kind: i === 2 ? 'nhoi' : 'van', size: i === 2 ? 0.042 : 0.03 + R() * 0.008 }); q.position.set((R() - 0.5) * r * 2, (i > n * 0.6 ? 0.025 : 0), (R() - 0.5) * r * 2); q.rotation.y = R() * 6.3; g.add(q); } return g; }

// ---------------------------------------------------------------- bát canh đỗ, thìa, lọ đường
const PORC = () => M('#f6f6f2', { roughness: 0.3 }), BLUE = () => M('#3a5aa0');
export function batCanhDo(o = {}) {
  const g = grp(lathe([[0, 0], [0.035, 0], [0.037, 0.01], [0.075, 0.06], [0.078, 0.066], [0.073, 0.066], [0.032, 0.014], [0, 0.014]], PORC(), 36));
  g.add(mesh(new THREE.TorusGeometry(0.076, 0.003, 6, 36), BLUE(), 0, 0.063, 0).rotateX(Math.PI / 2)); g.add(mesh(new THREE.TorusGeometry(0.036, 0.003, 6, 24), BLUE(), 0, 0.006, 0).rotateX(Math.PI / 2));
  const soup = cyl(0.068, 0.04, 0.002, M('#c8b858', { roughness: 0.08, transparent: true, opacity: 0.88 }), 0, 0.054, 0, 32); g.add(soup);
  const beans = new THREE.Group(), R = rnd(17), bm = M('#9ab04a', { roughness: 0.5 }), sg = new THREE.SphereGeometry(0.0055, 8, 6);
  for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.062; const q = new THREE.Mesh(sg, i % 5 ? bm : M('#c8b85a')); q.position.set(Math.cos(a) * r, 0.05 + R() * 0.005, Math.sin(a) * r); q.scale.set(1, 0.75, 1.25); q.rotation.y = R() * 6; beans.add(q); }
  g.add(beans);
  const sugar = new THREE.Group(), sm = M('#fff4d8', { roughness: 0.4 }), cg = new THREE.BoxGeometry(0.003, 0.003, 0.003);
  for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.03; const q = new THREE.Mesh(cg, sm); q.position.set(0.01 + Math.cos(a) * r, 0.0565, Math.sin(a) * r); q.rotation.set(R() * 3, R() * 3, 0); sugar.add(q); }
  g.add(sugar); g.soup = soup; g.beans = beans; g.sugar = sugar;
  g.update = ({ sugar: s = 0, fill = o.fill ?? 1 } = {}) => { const y = 0.02 + 0.034 * fill; soup.position.y = y; soup.scale.setScalar(0.65 + 0.35 * fill); beans.position.y = y - 0.054; beans.scale.setScalar(0.65 + 0.35 * fill); beans.visible = fill > 0.05; soup.visible = fill > 0.02;
    sugar.children.forEach((q, i) => { q.visible = i / sugar.children.length < s; }); sugar.position.y = y - 0.054; };
  g.update({}); return g;
}
export function thiaDuong(o = {}) {
  const al = M('#c4c8ca', { metalness: 0.6, roughness: 0.35 }), g = grp(), bowl = sph(0.02, al, 0.07, 0.006, 0, 1.4, 0.3, 1); g.add(bowl);
  const h = box(0.09, 0.003, 0.012, al, 0.005, 0.009, 0); h.rotation.z = 0.12; g.add(h);
  if (o.sugar !== false) g.add(sph(0.017, M('#fff2d0', { roughness: 0.5 }), 0.07, 0.012, 0, 1.3, 0.45, 0.95));
  return g;
}
export function loDuong(o = {}) {
  const lv = o.level ?? 0.55, glass = new THREE.MeshPhysicalMaterial({ color: '#e8f2ec', roughness: 0.05, transmission: 0.9, thickness: 0.01, transparent: true, opacity: 0.45, depthWrite: false });
  const g = grp(lathe([[0, 0], [0.05, 0], [0.055, 0.01], [0.055, 0.11], [0.04, 0.125], [0.038, 0.135], [0, 0.135]], glass, 32));
  g.add(cyl(0.051, 0.051, 0.11 * lv, M('#f0dca0', { roughness: 0.95 }), 0, 0.006 + 0.055 * lv, 0, 28));
  g.add(cyl(0.043, 0.043, 0.022, M('#b8bcbe', { metalness: 0.6, roughness: 0.4 }), 0, 0.144, 0, 28)); g.children.forEach(m => { if (m.material === glass) m.renderOrder = 3; });
  return g;
}

// ---------------------------------------------------------------- rổ rau, dao cùn
const weave = () => { const t = tex(256, 256, (c, W, H) => { c.fillStyle = '#7a6a38'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) { const k = ((x + y) / 16) % 2; c.fillStyle = k ? '#c8b06a' : '#b09a58'; c.fillRect(x + 1, y + 1, k ? 14 : 6, k ? 6 : 14); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t; };
export function roRau() {
  const T = M('#ffffff', { map: weave(), side: THREE.DoubleSide, roughness: 0.8 }), g = grp(lathe([[0, 0], [0.1, 0], [0.16, 0.05], [0.18, 0.1], [0.172, 0.1], [0.152, 0.052], [0.095, 0.006], [0, 0.006]], T, 32));
  g.add(mesh(new THREE.TorusGeometry(0.178, 0.008, 6, 32), M('#8a7a40'), 0, 0.1, 0).rotateX(Math.PI / 2));
  const R = rnd(23), st = M('#5f8f3a'), lf = M('#2f6a24', { side: THREE.DoubleSide }), leaf = new THREE.ShapeGeometry(shp([[0, 0], [0.025, 0.012], [0.065, 0], [0.025, -0.012], [0, 0], [-0.008, 0.008], [0, 0], [-0.008, -0.008]]));
  for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = R() * 0.11, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 0.04 + R() * 0.07, yaw = R() * 6.28, len = 0.12 + R() * 0.1;
    const s = mesh(new THREE.CylinderGeometry(0.003, 0.003, len, 5), st, x, y, z); s.rotation.set(Math.PI / 2 - 0.15 + R() * 0.3, yaw, 0, 'YXZ'); g.add(s);
    for (const f of [0.25, 0.55, 0.85]) if ((i + f * 10) % 3 < 2) { const l = mesh(leaf, lf, x + Math.sin(yaw) * len * (f - 0.5), y + 0.006, z + Math.cos(yaw) * len * (f - 0.5)); l.rotation.set(-Math.PI / 2 + R() * 0.5, yaw + (R() - 0.5) * 2, 0, 'YXZ'); g.add(l); } }
  return g;
}
export function daoCun() {
  const rust = tex(512, 128, (c, W, H) => { const R = rnd(31); c.fillStyle = '#5e605c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${110 + R() * 50},${50 + R() * 25},20,${0.25 + R() * 0.55})`; c.beginPath(); c.arc(R() * W, R() * H, 3 + R() * 14, 0, 7); c.fill(); }
    c.fillStyle = '#9a9c96'; c.fillRect(0, H - 14, W, 14); c.fillStyle = '#3a3a36'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + R() * (W - 60), H - 4, 5 + R() * 9, 0, 7); c.fill(); } });   // mép lưỡi sáng, chỗ mẻ
  const g = grp(), bl = box(0.2, 0.003, 0.06, M('#ffffff', { map: rust, metalness: 0.35, roughness: 0.6 }), 0.1, 0.004, 0); g.add(bl);
  const wood = M('#4a3220', { roughness: 0.85 }), h = cyl(0.012, 0.014, 0.11, wood, -0.06, 0.013, -0.018, 10); h.rotation.z = Math.PI / 2; g.add(h);
  const ring = cyl(0.016, 0.016, 0.014, M('#5a5a56', { metalness: 0.5 }), -0.004, 0.013, -0.018, 12); ring.rotation.z = Math.PI / 2; g.add(ring);
  return g;
}

// ---------------------------------------------------------------- dấu chân ướt
const footTex = (left) => tex(128, 256, (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H); c.save(); if (left) { c.translate(W, 0); c.scale(-1, 1); }
  c.fillStyle = 'rgba(90,100,110,0.8)'; c.beginPath(); c.ellipse(W * 0.52, H * 0.42, W * 0.3, H * 0.22, 0.08, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.47, H * 0.8, W * 0.2, H * 0.13, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(W * 0.47, H * 0.62, W * 0.16, H * 0.12, 0, 0, 7); c.fill();
  [[0.32, 0.15, 0.1], [0.5, 0.12, 0.075], [0.64, 0.14, 0.065], [0.75, 0.18, 0.055], [0.83, 0.23, 0.05]].forEach(([x, y, r]) => { c.beginPath(); c.arc(W * x, H * y, W * r, 0, 7); c.fill(); });
  c.restore(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(80,60,40,${Math.random() * 0.3})`; c.fillRect(Math.random() * W, Math.random() * H, 4, 4); } });
// nước loáng: sẫm ở nền sáng, ánh lên ở nền tối
export function dauChan(points = [], o = {}) {
  const s = o.size || 0.17, L = footTex(true), Rt = footTex(false), g = grp(), list = [];
  points.forEach(([x, z, yaw = 0], i) => { const m = new THREE.MeshStandardMaterial({ map: i % 2 ? Rt : L, color: o.sheen || '#c8d8e8', emissive: new THREE.Color(o.glint || '#1c2a3a'), emissiveMap: i % 2 ? Rt : L, metalness: 0.2, roughness: 0.05, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); const q = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.5, s), m); q.rotation.set(-Math.PI / 2, 0, yaw); q.position.set(x, 0.004, z); q.receiveShadow = true; q.renderOrder = 2; g.add(q); list.push(q); });
  g.update = (k = 1, dry = 0) => list.forEach((q, i) => { const a = THREE.MathUtils.clamp(k * list.length - i, 0, 1); q.visible = a > 0; q.material.opacity = a * (1 - dry * 0.9); });
  g.update(1); return g;
}

// ---------------------------------------------------------------- 4b: cần câu tre, quạt nan
//   canCau({ len })   cần trúc ~2 m, gốc ở 0 (chỗ cầm), ngọn theo +z. update({ bend: 0..1, to: [x,y,z] thế giới | null, sag })
//                     bend: ngọn cong xuống (cá giật); to: dây cước từ ngọn tới điểm đó (phao / cá), không có thì dây rủ thẳng 0.6 m. tipWorld(): vị trí ngọn.
//   quatNan({ r })    quạt nan tròn đan tre, cán tre; cán theo −y từ chỗ cầm (0), mặt quạt trong mặt phẳng xy.
export function canCau(o = {}) {
  const L = o.len || 2.1, n = 6, seg = L / n, bam = M('#b8a462', { roughness: 0.7 }), knot = M('#8a7440'), g = grp(), segs = [];
  let parent = g;
  for (let i = 0; i < n; i++) { const r0 = 0.013 - i * 0.0019, r1 = r0 - 0.0019, s = new THREE.Group(); if (i) s.position.z = seg; parent.add(s);
    const c = cyl(r1, r0, seg, bam, 0, 0, seg / 2, 8); c.rotation.x = Math.PI / 2; s.add(c); s.add(cyl(r0 + 0.002, r0 + 0.002, 0.012, knot, 0, 0, 0.01, 8).rotateX(Math.PI / 2)); segs.push(s); parent = s; }
  const tip = new THREE.Object3D(); tip.position.z = seg; parent.add(tip);
  const lm = new THREE.LineBasicMaterial({ color: '#e8eef0', transparent: true, opacity: 0.85 }), lg = new THREE.BufferGeometry().setFromPoints(new Array(12).fill(0).map(() => new THREE.Vector3()));
  const line = new THREE.Line(lg, lm); line.frustumCulled = false; g.add(line);
  const phao = sph(0.012, M('#d84a2a'), 0, 0, 0, 1, 1.6, 1); g.add(phao);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), P0 = new THREE.Vector3();
  g.update = (q = {}) => { const b = q.bend || 0; segs.forEach((s, i) => { s.rotation.x = i ? b * 0.12 * (0.6 + i * 0.25) : 0; });
    g.updateMatrixWorld(true); tip.getWorldPosition(A); if (q.to) B.set(...q.to); else B.copy(A).add(new THREE.Vector3(0, -0.6, 0));
    const sag = q.sag ?? (q.to ? 0.15 : 0), pos = lg.attributes.position;
    for (let i = 0; i < 12; i++) { const k = i / 11; P0.lerpVectors(A, B, k); P0.y -= Math.sin(k * Math.PI) * sag; g.worldToLocal(P0); pos.setXYZ(i, P0.x, P0.y, P0.z); }
    pos.needsUpdate = true; phao.position.copy(P0); phao.visible = q.float !== false; return g; };
  g.tipWorld = () => { g.updateMatrixWorld(true); return tip.getWorldPosition(new THREE.Vector3()); };
  return g.update({});
}
export function quatNan(o = {}) {
  const r = o.r || 0.15, wv = M('#ffffff', { map: weave(), side: THREE.DoubleSide, roughness: 0.85 }), rim = M('#8a7a40'), g = grp();
  const face = cyl(r, r, 0.006, wv, 0, 0.1 + r, 0, 28); face.rotation.x = Math.PI / 2; g.add(face);
  const t = mesh(new THREE.TorusGeometry(r, 0.006, 6, 32), rim, 0, 0.1 + r, 0); g.add(t);
  g.add(box(0.022, 0.24 + r, 0.012, rim, 0, (0.24 + r) / 2 - 0.12, 0.006));
  return g;
}

// ---------------------------------------------------------------- vạt áo ba lỗ túm lại đựng ốc (cảnh 84)
// vatAo({ w, color, rib, n })   túi vải võng (màu áo ba lỗ của Tèo, sọc gân dọc), miệng túi ở y 0 rộng w (khoảng hai tay), đầy ốc.
// Đặt giữa hai bàn tay sau khi tạo dáng: g.fit(ch) — tự lấy handWorld L/R, xoay theo hướng người, võng xuống.
export function vatAo(o = {}) {
  const w = o.w || 0.3, c = o.color || '#f2e3a0', rib = o.rib || '#e2cf80', t = tex(256, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.strokeStyle = rib; x.lineWidth = 3; for (let i = 0; i < W; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    x.fillStyle = 'rgba(120,90,40,.18)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(Math.random() * W, H * (0.5 + Math.random() * 0.5), 14, 8, 0, 0, 7); x.fill(); } });   // vệt bùn
  const geo = new THREE.SphereGeometry(0.5, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); geo.scale(w, 1.1 * w, 0.62 * w);
  const bag = mesh(geo, M('#ffffff', { map: t, roughness: 0.95, side: THREE.DoubleSide })), rim = mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 40), M(rib, { roughness: 0.9 })); rim.scale.set(w, 0.62 * w, 1); rim.rotation.x = Math.PI / 2;
  const g = grp(bag, rim), pile = ocNam(o.n || 14, { r: w * 0.32, seed: 11 }); pile.position.y = -0.06 * w; pile.scale.setScalar(w / 0.3); g.add(pile);
  g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 12; } });   // ink cards are flat planes at one depth: drawn over them, or the legs card hides the pouch from above
  g.fit = (ch, drop = 0.03) => { ch.updateMatrixWorld(true); const L = ch.handWorld('L'), R = ch.handWorld('R'), mid = L.clone().add(R).multiplyScalar(0.5), d = L.distanceTo(R);
    g.position.set(mid.x, mid.y - drop, mid.z); g.rotation.set(0, Math.atan2(R.x - L.x, R.z - L.z) + Math.PI / 2, 0); g.scale.setScalar(Math.max(1, d / w)); return g; };
  return g;
}
