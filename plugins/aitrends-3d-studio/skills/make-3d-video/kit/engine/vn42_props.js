// engine/vn42_props.js — 4.2.0 hand props for "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?" (mẫu: research MAU_VN.md).
//   import { caRo, fishJump, oc, ocNam, batCanhDo, thiaDuong, loDuong, roRau, daoCun, dauChan, canCau, quatNan, vatAo } from '/engine/vn42_props.js';
// Mọi hàm trả một THREE.Group (userData.dynamic = true), đáy món ở y 0, mặt trước +z; món có trạng thái có g.update(...).
//   caRo({ dead, wet, size, lay, belly })   4.3.0: con cá tự giữ hướng (xem chú thích trên caRo). lay 'ground' nằm nghiêng trên nền + g.flop(t),
//                               'held' | 'jump' | 'swim' | 'float'. Dài 0.12–0.16 m (mặc định 0.14). Chỉ xoay g quanh trục đứng (yaw).
//                               dead: ngửa bụng, mắt đục, nhạt màu (cá chết nổi ao).
//   fishJump(fish, { from, to, t0, dur, h, flop, water, st })   cá vọt khỏi nước đầu đi trước, nghiêng mình trên không, rơi nằm nghiêng rồi giãy.
//   oc({ kind: 'van' | 'nhoi', size })  ốc vặn (xoắn nhọn, sần) hoặc ốc nhồi (tròn, đen). ocNam(n, { r, seed }) một nắm ốc.
//   batCanhDo({ fill })         bát canh đỗ xanh (men trắng viền lam), hạt đỗ, nước vàng xanh. update({ sugar: 0..1, fill: 0..1 }).
//   thiaDuong({ sugar })        thìa nhôm, sugar: true = có ngọn đường. loDuong({ level })  lọ thủy tinh nắp nhôm, đường kính vàng.
//   roRau()                     rổ tre đan tròn, rau muống.   daoCun()  dao thái cũ, lưỡi gỉ mẻ (lưỡi theo +x, cán ở −x).
//   dauChan(points, { size, sheen, glint })   dấu chân trẻ con ướt trên nền: points [[x, z, yaw], ...] (trái/phải xen kẽ). update(k) hiện dần
//                               (k 0..1 theo thứ tự), update(k, dry) khô dần (dry 0..1).
import * as THREE from 'three';
import { splash } from './vn42_fx.js';
import { E } from './core.js';
import { bu } from './nguoi2d.js';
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
// caRo(o) — 4.3.0 the fish owns its orientation. Nested groups: g (YOURS: position + yaw only) → g.hop (flop drift / turn)
// → g.piv (lay + roll + pitch) → g.body (the fish: long axis x, head +x, back +y). Pitch/roll you put on g itself are
// wiped in update() while the fish lies on the ground (a caller once cancelled "side" with g.rotation.x and the fish stood on its tail).
//   lay: 'ground' lying on its side on the surface (centre 0.09 L above y 0; belly: 'front' toward g's +z | 'back')
//        'held' upright, centred on 0 (put g at the hand) · 'jump' upright, centred (fishJump drives it) · 'swim' upright, belly on y 0
//        'float' dead, belly up on the water. Old: side → 'ground', dead without side → 'float'.
//   size: body length in metres; a cá rô đồng is ~3 fingers wide: 0.12–0.16 (default 0.14). Larger than 0.24 is clamped unless giant: true.
//   update(t, { flap }) tail beat (swim / held / jump). On the ground update(t, { flop: { t0, dur, hops, seed } }) or g.flop(t, {...}):
//   arching (head and tail lift off the ground), tail whips, a slight roll, 2–3 small hops that turn it, then it lies still, gills
//   twitching. Pure in t. g.setLay(lay, { belly }), g.set({ pitch, roll }) (radians, about the fish's own axes).
const FISH_Y = { swim: 0.2, held: 0, jump: 0, float: 0.2, ground: 0.09 };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function caRo(o = {}) {
  const asked = o.size || 0.14, L = o.giant ? asked : Math.min(asked, 0.24), dead = !!o.dead;
  if (asked > 0.24 && !o.giant) console.warn(`caRo: size ${asked} m is not a cá rô (0.12–0.16); clamped to 0.24 (giant: true to keep it)`);
  const skin = M('#ffffff', { map: fishSkin(dead), roughness: o.wet === false ? 0.6 : 0.25 }), fin = M(dead ? '#7a7f70' : '#34402f', { side: THREE.DoubleSide, roughness: 0.4, transparent: true, opacity: 0.92 });
  const g = grp(), hop = new THREE.Group(), piv = new THREE.Group(), body = new THREE.Group(), tail = new THREE.Group(); g.add(hop); hop.add(piv); piv.add(body); body.position.y = -L * 0.2; piv.rotation.order = 'YZX';
  // thân: elipxoit dẹt, đầu tù hơi to, khúc đuôi thon
  const geo = new THREE.SphereGeometry(1, 28, 18), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x > 0 ? 1 - 0.15 * x * x : 1 - 0.45 * x * x; p.setXYZ(i, x * L / 2, p.getY(i) * L * 0.2 * k, p.getZ(i) * L * 0.085 * k); uv.setXY(i, (x + 1) / 2, (1 - p.getY(i) / (L * 0.2 * Math.max(k, 0.01))) / 2); }
  geo.computeVertexNormals(); const b = mesh(geo, skin, 0, L * 0.2, 0); body.add(b);
  // mắt, miệng, nắp mang
  const eye = M(dead ? '#d8dcd0' : '#e8d070', { roughness: dead ? 0.9 : 0.2 }), pup = M(dead ? '#9aa098' : '#0a0a0a', { roughness: 0.1 }), gills = [];
  for (const s of [-1, 1]) { body.add(sph(L * 0.045, eye, L * 0.36, L * 0.25, s * L * 0.055)); body.add(sph(L * 0.026, pup, L * 0.37, L * 0.25, s * L * 0.075)); const gill = mesh(new THREE.TorusGeometry(L * 0.13, L * 0.006, 4, 12, 1.6), M('#2a3226'), L * 0.24, L * 0.2, s * L * 0.07); gill.rotation.z = -0.8; body.add(gill); gills.push(gill); }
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
  // arch: the body bends in its own side plane (z ∝ x²): on the ground the head and the tail lift while the middle stays down
  const bendable = [b, dor, anal].map(m => ({ m, base: Float32Array.from(m.geometry.attributes.position.array) })), movers = body.children.filter(m => m.isMesh && ![b, dor, anal].includes(m)).map(m => ({ m, z: m.position.z }));
  const off = (x, a) => a * 0.7 * x * x / L;
  let archNow = 0; const arch = (a) => { if (Math.abs(a - archNow) < 1e-4) return; archNow = a;
    for (const { m, base } of bendable) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, base[i * 3 + 2] + off(m.position.x + base[i * 3], a)); q.needsUpdate = true; m.geometry.computeVertexNormals(); }
    for (const v of movers) v.m.position.z = v.z + off(v.m.position.x, a); tail.position.z = off(-L * 0.42, a); };
  // orientation state (lives on piv / hop, never on g)
  const S = { lay: 'swim', rx: 0, roll: 0, pitch: 0, belly: o.belly || (dead ? 'back' : 'front') };
  const apply = () => { piv.rotation.set(S.rx + S.roll, 0, S.pitch); piv.position.y = L * FISH_Y[S.lay]; };
  g.setLay = (lay, q = {}) => { if (q.belly) S.belly = q.belly; S.lay = lay; S.rx = lay === 'ground' ? (S.belly === 'back' ? 1 : -1) * Math.PI / 2 : lay === 'float' ? Math.PI * 0.92 : 0; S.roll = 0; S.pitch = 0; if (lay !== 'ground') { hop.position.set(0, 0, 0); hop.rotation.set(0, 0, 0); } apply(); return g; };
  g.set = (q = {}) => { if (q.pitch != null) S.pitch = q.pitch; if (q.roll != null) S.roll = q.roll; apply(); return g; };
  g.setLay(o.lay || (o.side ? 'ground' : dead ? 'float' : 'swim'));
  g.body = body; g.tail = tail; g.piv = piv; g.hop = hop; g.L = L; g.groundRx = () => (S.belly === 'back' ? 1 : -1) * Math.PI / 2;
  Object.defineProperty(g, 'lay', { get: () => S.lay });
  // flop on the ground: pure in t (any frame can be drawn first)
  g.flop = (t = 0, f = {}) => {
    if (S.lay !== 'ground') g.setLay('ground'); g.rotation.x = 0; g.rotation.z = 0;
    const t0 = f.t0 ?? 0, dur = f.dur ?? 3.2, n = Math.min(f.hops ?? 3, 4), sd = f.seed ?? 1, k = f.k ?? 1, u = t - t0;
    const up = S.belly === 'back' ? -1 : 1;   // the fish's +z points up when the belly faces front
    if (u < 0) { arch(0); S.roll = 0; apply(); return g; }
    const E = Math.max(0, 1 - u / dur) ** 1.3 * k;
    let yaw = 0, dx = 0, dz = 0, lift = 0, ar = 0.55 * E * Math.sin(u * 2 * Math.PI * 3.1 + sd), roll = 0.12 * E * Math.sin(u * 2 * Math.PI * 1.7 + sd * 2), tw = 0.7 * E * Math.sin(u * 2 * Math.PI * 4.6 + sd * 3);
    for (let i = 0; i < n; i++) { const th = dur * (0.06 + 0.24 * i) * (1 + 0.2 * (hash(sd * 9 + i) - 0.5)), hl = 0.3 - 0.04 * i, h = L * (0.7 - 0.18 * i) * k, turn = (hash(sd * 7 + i) - 0.5) * 1.1, dist = L * (0.45 - 0.08 * i), dir = hash(sd * 5 + i) * 6.283;
      const q = clamp01((u - th) / hl);
      yaw += turn * sm01(q); dx += Math.cos(dir) * dist * sm01(q); dz += Math.sin(dir) * dist * sm01(q);
      if (q > 0 && q < 1) { const s = Math.sin(Math.PI * q); lift += 4 * h * q * (1 - q); ar = (i % 2 ? -0.5 : 1.0) * s * k; roll = 0.45 * s * (hash(sd + i) < 0.5 ? -1 : 1) * k; tw = 0.9 * Math.sin(q * Math.PI * 3) * k; }
      else if (q >= 1) { const v = u - th - hl; if (v < 0.4) { const d = Math.exp(-v * 7) * Math.sin(v * 40); ar += 0.5 * d * k; tw += 0.5 * d * k; } } }   // the slap: a quick damped shiver on landing
    if (E < 0.05) { const tr = (0.5 + 0.5 * Math.sin(u * 0.9 + sd)) ** 6; tw = 0.12 * tr * Math.sin(u * 2 * Math.PI * 2.2); ar = 0.08 * tr * Math.sin(u * 2 * Math.PI * 2.2 + 1); }   // settled: now and then a tremble
    lift += Math.max(0, -ar) * 0.175 * L + 0.2 * L * Math.abs(Math.sin(roll));   // ends bent down or a rolled edge must not dig into the ground
    hop.position.set(dx, lift, dz); hop.rotation.set(0, yaw, 0); S.roll = roll; apply(); arch(ar * up);
    tail.rotation.y = Math.atan(0.59 * ar * up) + tw; body.rotation.y = 0; b.rotation.y = 0;
    const gl = 0.25 + 0.25 * Math.sin(u * 9); gills.forEach(m => { m.rotation.y = (m.position.z > 0 ? 1 : -1) * gl * 0.5 * (dead ? 0 : 1); });
    return g;
  };
  g.update = (t = 0, q = {}) => {
    if (dead) { if (S.lay === 'ground') { g.rotation.x = 0; g.rotation.z = 0; } return g; }
    if (S.lay === 'ground') return g.flop(t, q.flop || { t0: -1, dur: 1e9, k: Math.min(1, (q.flap ?? 1) * 0.6) });   // old side:true callers: an endless gentle flop
    const w = Math.sin(t * 22) * (q.flap ?? 1); arch(0); tail.rotation.y = w * 0.6; body.rotation.y = -w * 0.12; b.rotation.y = w * 0.05; return g;
  };
  return g;
}
const clamp01 = (x) => Math.max(0, Math.min(1, x)), sm01 = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

// fishJump(fish, o) — 4.3.0 "the fish flies out of the water": head first along an arc, turns onto its side in the air, lands on the
// bank and flops. o: { from: [x,y,z] (water surface), to: [x,y,z] (ground under the landing point), t0, dur (0.9 s), h (arc height above
// the straight line, 0.5 m), flop: { dur, hops, seed }, spinYaw (radians the fish turns in the air, so
// it lands broadside to the lens: 0), hideBefore (true), water: pondWater api (a ring where it leaves), st (+ drops) }.
// const j = fishJump(fish, { ... }); each frame j.update(t). j.landT = landing time. The caller never rotates the fish.
export function fishJump(fish, o = {}) {
  const A = new THREE.Vector3(...(o.from || [0, 0, 0])), B = new THREE.Vector3(...(o.to || [0.5, 0, 0.5])), t0 = o.t0 ?? 0, dur = o.dur ?? 0.9, h = o.h ?? 0.5, dy = B.y - A.y;
  const spin = o.spinYaw ?? 0, yaw = Math.atan2(-(B.z - A.z), B.x - A.x), hd = Math.hypot(B.x - A.x, B.z - A.z) || 1e-3;
  if (o.water) o.water.ring(A.x, A.z, t0);
  const drops = o.st ? splash(o.st, { at: [A.x, A.y, A.z], t0, n: 14, up: 1.6, spread: 0.5, size: 0.012 }) : null;
  const api = { landT: t0 + dur, update(t) {
    drops?.update(t); const u = (t - t0) / dur;
    if (u < 0) { fish.visible = !(o.hideBefore ?? true); return api; } fish.visible = true;
    if (u <= 1) { if (fish.lay !== 'jump') fish.setLay('jump');
      const y = A.y + dy * u + 4 * h * u * (1 - u), vy = dy + 4 * h * (1 - 2 * u);
      fish.position.set(A.x + (B.x - A.x) * u, y + fish.L * 0.09 * u, A.z + (B.z - A.z) * u); fish.rotation.set(0, yaw + spin * sm01((u - 0.4) / 0.6), 0);
      fish.set({ pitch: Math.atan2(vy, hd) * 0.9, roll: fish.groundRx() * sm01((u - 0.45) / 0.55) }); fish.update(t, { flap: 1.5 });
    } else { fish.position.set(B.x, B.y, B.z); fish.rotation.set(0, yaw + spin, 0); fish.flop(t, { t0: t0 + dur, dur: 3.2, hops: 3, ...(o.flop || {}) }); }
    return api; } };
  return api;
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
// 5.2.0: drawn by hand after photos of village fans: a leaf-shaped face with a blunt tip, woven strips, one red band, ribs that meet at a braided handle
export function veQuat(c, W, H, mau = (x) => x) {
  const N = mau('#173e5a'), u = W / 200; c.clearRect(0, 0, W, H); c.save(); c.scale(u, u); c.lineJoin = c.lineCap = 'round';
  const la = () => { c.beginPath(); c.moveTo(100, 6); c.bezierCurveTo(118, 22, 166, 34, 186, 78); c.bezierCurveTo(204, 122, 172, 164, 132, 172); c.bezierCurveTo(118, 175, 112, 180, 108, 190); c.lineTo(92, 190); c.bezierCurveTo(88, 180, 82, 175, 68, 172); c.bezierCurveTo(28, 164, -4, 122, 14, 78); c.bezierCurveTo(34, 34, 82, 22, 100, 6); c.closePath(); };
  // handle: split bamboo wrapped with a strip
  c.beginPath(); c.moveTo(92, 172); c.lineTo(94, 292); c.quadraticCurveTo(100, 300, 106, 292); c.lineTo(108, 172); c.closePath(); c.fillStyle = mau('#b9853f'); c.fill(); c.lineWidth = 4; c.strokeStyle = N; c.stroke();
  la(); c.fillStyle = mau('#ecd08c'); c.fill(); c.save(); la(); c.clip();
  const cung = (r, w, m) => { c.beginPath(); c.arc(100, 196, r, Math.PI * 1.03, Math.PI * 1.97); c.lineWidth = w; c.strokeStyle = mau(m); c.stroke(); };
  cung(112, 17, '#d2543b'); cung(88, 6, '#d2543b');
  for (let r = 30; r < 200; r += 13) { c.globalAlpha = 0.55; cung(r, 1.6, '#a3742f'); c.globalAlpha = 1; }
  for (let i = -8; i <= 8; i++) { const a = i * 0.148; c.beginPath(); c.moveTo(100 + Math.sin(a) * 14, 196 - Math.cos(a) * 14); c.lineTo(100 + Math.sin(a) * 210, 196 - Math.cos(a) * 210); c.globalAlpha = 0.75; c.lineWidth = 2.1; c.strokeStyle = mau('#a06f2c'); c.stroke(); c.globalAlpha = 1; }
  c.beginPath(); c.moveTo(186, 70); c.bezierCurveTo(196, 120, 160, 156, 122, 166); c.lineTo(150, 190); c.lineTo(210, 120); c.closePath(); c.fillStyle = 'rgba(150,100,40,.16)'; c.fill(); c.restore();
  la(); c.lineWidth = 5; c.strokeStyle = N; c.stroke();
  for (const y of [186, 194, 202]) { c.beginPath(); c.moveTo(91, y); c.quadraticCurveTo(100, y + 4, 109, y - 1); c.lineWidth = 2.6; c.stroke(); }
  c.restore();
}
const quatTex = {};
// quatNan({ r, phang }): drawn with the people's pen (an ink card: no paint smear, no lines of the room through it). The face turns around its handle toward the camera
// (a drawn fan seen edge-on is only a stick); phang: true = lying flat, never turns. The grip is at 0,0,0, the face along +y.
export function quatNan(o = {}) {
  const r = (o.r || 0.15) * 1.12, g = grp(), len = !!E.style?.lens, t = (quatTex[len] ??= tex(512, 768, (c, W, H) => veQuat(c, W, H, len ? bu : (x) => x))), k = r / 100;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(200 * k, 300 * k), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, alphaTest: 0.04, fog: false, toneMapped: false })), v = new THREE.Vector3(), m = new THREE.Matrix4();
  f.geometry.translate(0, 112 * k, 0); f.renderOrder = 9.7; f.frustumCulled = false; f.userData.noDepth = f.userData.dynamic = true; g.userData.dynamic = true; g.add(f);
  const P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), w = () => f.matrixWorld.decompose(P, Q, S), hien = () => { for (let q = f; q; q = q.parent) if (!q.visible) return false; return true; };
  const the = { userData: {}, get visible() { return hien(); }, get position() { w(); return P; }, get quaternion() { w(); return Q; }, get scale() { w(); return S; } }; let reg = null;
  f.onBeforeRender = (_r, sc, cam) => { if (!cam.isPerspectiveCamera) return; const st = sc.userData.stage; if (st?.inkScene && reg !== st) { reg = st; const d = new THREE.Mesh(f.geometry, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, colorWrite: false, side: THREE.DoubleSide })); d.frustumCulled = false; st.inkScene.add(d); st.inkCards.push([the, d]); }
    const n = st?.inkCards?.find((c) => c[0].isMesh && c[0].visible); if (n) f.material.color.copy(n[0].material.color);
    if (!o.phang) { v.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(m.copy(g.matrixWorld).invert()); let a = Math.atan2(v.x, v.z); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; f.rotation.y = a * 0.85; f.updateMatrix(); f.matrixWorld.multiplyMatrices(g.matrixWorld, f.matrix); } };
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
