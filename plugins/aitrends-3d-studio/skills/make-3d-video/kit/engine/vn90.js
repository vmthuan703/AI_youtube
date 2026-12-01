// engine/vn90.js — 3.3.0 Vietnam in the late 1990s (exposed as T.W.* through world3d.js). Built for "Nếu Bạn Xuyên Không Về Năm
// Bố Mẹ 18 Tuổi?" and reusable for any Vietnamese past-time story. Every set builds into the stage and returns anchors.
//
//   const c = T.W.classroom90(st, { board, banner, rows })  // lớp học 1998: bảng đen, bục giảng, bàn gỗ dài liền ghế (2 per desk),
//                                       // quạt trần, cửa chớp xanh; c.seat(row, col, side) → [x, z, yaw, seatY] (col 0 left / 1 right
//                                       // of the aisle, side 0|1), c.teacher [x, y, z] on the platform, c.board, c.fans (spin .blades)
//   const y = T.W.schoolYard90(st)     // sân trường: dãy lớp 2 tầng hành lang, cây phượng, nhà để xe đạp; y.trees[i] [x, z],
//                                       // y.shed [x, z] (bike rows), y.gate [x, z], y.corridor [x, y, z] (upper floor rail)
//   const a = T.W.alley90(st)          // phố/ngõ rạng sáng: nhà ống, chuồng cọp, cột điện dây chằng chịt, gánh xôi, xe đạp, Cub;
//                                       // a.vendor [x, z, yaw], a.stools[i] [x, z, yaw], a.walk [x0, x1, z], a.doors[i] [x, z]
//   const h = T.W.home90(st, { tv })    // nhà bà: tivi CRT trên tủ, bộ bàn ghế gỗ, ấm chén, phích, quạt cây, giường màn, cửa song sắt;
//                                       // h.sofa(i) [x, z, yaw, seatY], h.bed [x, y, z] (lie), h.tv (h.tv.screen.update(t)), h.table
//   const k = T.W.clinic90(st, { rain }) // trạm xá: giường sắt có màn, cột truyền dịch, quạt trần, đèn tuýp, ghế băng gỗ;
//                                       // k.bed(i) [x, y, z] (lie), k.side(i) [x, z, yaw] (stand by bed i), k.bench(i) seats, k.fan
// 3.3.0: woodStool, basin90, newspaper90, iceCreamBar, drawerCabinet; sets bedroom26vn, ruralRoad90; ceilingFan/standFan spin by themselves
// Props: bicycle90, cub90, crtTV, ceilingFan, standFan, thermos, teaSet, longDesk, xoiBaskets, plasticStool, nonLa, phuongTree,
//        tubeHouse, wire (sagging cable between two points), ironBed.
import * as THREE from 'three';
import { mix, shade, rng } from './core.js';
import { mat, box, rbox, cyl, sphere, plane, group, at, canvasTex, lamp, glow, glowMat, textTex, ground, cone, tiles, planks, asphalt, screen, contactShadow, spot } from './kit3d.js';
import { skyDome, shafts, aoStrip, mirror } from './look10.js';

const PI = Math.PI, R2 = PI / 2, SEAT = 0.42;
const isNight = (st) => /night|storm|dusk|arctic/.test(st.moodName);
const put = (st, obj, x, z, yaw = 0, y = 0, cs = true) => { obj.position.set(x, y, z); obj.rotation.y = yaw; st.add(obj); if (cs && y < 0.2) st.add(contactShadow(obj)); return obj; };
const sign = (txt, w, h, bg, fg, size = 64, font = 'Nunito') => mat('#ffffff', { map: textTex(txt, { w: 1024, h: Math.max(64, Math.round(1024 * h / w)), bg, color: fg, size, font, weight: 800 }), rough: 0.7 });
const torus = (R, r, m, seg = 28) => new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, seg), m);
// a straight rod from a to b (world or local points)
export function rod(a, b, r, m, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const c = cyl(r, r, len, m, 0, 0, 0, seg); c.position.copy(A.clone().add(B).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c;
}
// a sagging cable between two points (power lines, clothes lines)
export function wire(o = {}) {
  const a = o.from || [0, 5, 0], b = o.to || [5, 5, 0], sag = o.sag ?? 0.5, n = o.n || 10, m = mat(o.color || '#141218', { rough: 0.8 }), g = group();
  let prev = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (prev) g.add(rod(prev, p, o.r || 0.012, m, 4)); prev = p; }
  return g;
}

// ================================================================ props
// bicycle90({ color, basket, rack }) — old city bike (khung ngang, giỏ trước, baga sau). Front = +x, stands on y 0. g.seat, g.rack (sit spots, local)
export function bicycle90(o = {}) {
  const fm = mat(o.color || '#2f5a4a', { rough: 0.45, clearcoat: 0.3 }), steel = mat('#c8ccd4', { metal: 0.8, rough: 0.3 }), blk = mat('#1a181e', { rough: 0.8 });
  const R = 0.33, fx = 0.55, bx = -0.52, g = group();
  for (const x of [fx, bx]) { const w = torus(R, 0.025, blk); w.position.set(x, R, 0); g.add(w); const rim = torus(R - 0.04, 0.008, steel, 24); rim.position.set(x, R, 0); g.add(rim);
    for (let k = 0; k < 8; k++) { const ang = k / 8 * PI * 2; g.add(rod([x, R, 0], [x + Math.cos(ang) * (R - 0.04), R + Math.sin(ang) * (R - 0.04), 0], 0.004, steel, 3)); } g.add(cyl(0.03, 0.03, 0.08, steel, x, R, 0).rotateX(R2)); }
  const seatP = [-0.22, 0.86, 0], head = [0.43, 0.9, 0], crank = [0.0, R, 0];
  g.add(rod([-0.2, 0.82, 0], crank, 0.022, fm), rod([-0.2, 0.8, 0], head, 0.022, fm), rod(crank, [0.43, 0.82, 0], 0.024, fm), rod([bx, R, 0.04], crank, 0.015, fm), rod([bx, R, -0.04], crank, 0.015, fm),
    rod([bx, R, 0.04], [-0.2, 0.8, 0], 0.013, fm), rod([bx, R, -0.04], [-0.2, 0.8, 0], 0.013, fm), rod([0.43, 0.95, 0], [fx, R, 0.04], 0.016, steel), rod([0.43, 0.95, 0], [fx, R, -0.04], 0.016, steel));
  g.add(rod([0.42, 0.92, 0], [0.38, 1.08, 0], 0.016, steel), rod([0.36, 1.08, -0.28], [0.36, 1.08, 0.28], 0.014, steel), cyl(0.022, 0.022, 0.09, blk, 0.36, 1.08, 0.27).rotateX(R2), cyl(0.022, 0.022, 0.09, blk, 0.36, 1.08, -0.27).rotateX(R2));
  g.add(rod([-0.2, 0.8, 0], seatP, 0.014, steel), rbox(0.24, 0.06, 0.15, 0.03, mat('#2a2024', { rough: 0.6 }), seatP[0], seatP[1] + 0.03, 0));
  g.add(cyl(0.09, 0.09, 0.02, steel, 0, R, 0.05).rotateX(R2), rod([0, R, 0.07], [0.08, R - 0.15, 0.07], 0.01, steel), box(0.09, 0.02, 0.05, blk, 0.08, R - 0.15, 0.1));
  g.add(box(0.36, 0.03, 0.3, mat('#5a5a64', { metal: 0.5 }), bx + 0.04, 0.72, 0), box(0.42, 0.06, 0.12, fm, bx, R + 0.36, 0));   // fender + mudguard, front light below
  g.add(cyl(0.035, 0.035, 0.05, steel, fx - 0.06, 0.82, 0).rotateZ(R2), at(glow('#ffe8b0', 0.08, 0.5), fx - 0.02, 0.82, 0));
  if (o.rack !== false) g.add(box(0.42, 0.025, 0.2, steel, bx + 0.02, 0.74, 0), rod([bx - 0.12, 0.74, 0.08], [bx, R, 0.06], 0.008, steel), rod([bx - 0.12, 0.74, -0.08], [bx, R, -0.06], 0.008, steel));
  if (o.basket !== false) { const bm = mat(o.basketColor || '#c8ccd4', { metal: 0.6, rough: 0.35, wireframe: false }); const bk = group(box(0.3, 0.02, 0.32, bm, 0, 0, 0)); for (const z of [-0.16, 0.16]) bk.add(box(0.3, 0.2, 0.01, bm, 0, 0.1, z)); for (const x of [-0.15, 0.15]) bk.add(box(0.01, 0.2, 0.32, bm, x, 0.1, 0)); bk.position.set(fx + 0.02, 0.88, 0); g.add(bk); }
  g.seat = [seatP[0], seatP[1] + 0.06, 0]; g.rack = [bx + 0.02, 0.76, 0]; return g;
}
// cub90({ color }) — the 1990s step-through motorbike (Cub). Front = +x. g.seat, g.back (sit spots, local)
export function cub90(o = {}) {
  const body = mat(o.color || '#7a2a2a', { rough: 0.4, clearcoat: 0.6 }), cream = mat(o.shield || '#e8e0cc', { rough: 0.45, clearcoat: 0.4 }), blk = mat('#18161c', { rough: 0.8 }), steel = mat('#c8ccd4', { metal: 0.85, rough: 0.25 });
  const g = group(), R = 0.27;
  for (const x of [0.62, -0.55]) { const w = torus(R - 0.05, 0.06, blk); w.position.set(x, R, 0); g.add(w); g.add(cyl(R - 0.1, R - 0.1, 0.06, steel, x, R, 0, 18).rotateX(R2)); }
  g.add(rbox(0.32, 0.62, 0.36, 0.1, cream, 0.38, 0.62, 0));          // leg shield
  g.add(rbox(0.6, 0.2, 0.26, 0.08, body, 0.05, 0.45, 0), rbox(0.6, 0.34, 0.34, 0.1, body, -0.38, 0.62, 0));   // step-through + rear body
  g.add(rbox(0.62, 0.1, 0.3, 0.05, mat('#1e1a20', { rough: 0.6 }), -0.32, 0.84, 0));   // long seat
  g.add(box(0.38, 0.03, 0.26, steel, -0.72, 0.8, 0));               // rear rack
  g.add(rod([0.5, 0.92, 0], [0.62, R, 0.07], 0.022, steel), rod([0.5, 0.92, 0], [0.62, R, -0.07], 0.022, steel), rbox(0.42, 0.12, 0.16, 0.05, cream, 0.6, R + 0.18, 0));
  g.add(rbox(0.2, 0.16, 0.6, 0.06, body, 0.5, 1.0, 0), cyl(0.07, 0.07, 0.04, glowMat('#fff2d0', 1.4), 0.61, 1.0, 0).rotateZ(R2), at(glow('#fff2d0', 0.25, 0.4), 0.66, 1.0, 0));
  for (const z of [-0.36, 0.36]) g.add(cyl(0.02, 0.02, 0.22, blk, 0.5, 1.02, z).rotateX(R2));
  g.add(cyl(0.035, 0.035, 0.5, steel, -0.3, 0.28, 0.17).rotateZ(R2 * 0.92));   // exhaust
  g.seat = [-0.22, 0.9, 0]; g.back = [-0.5, 0.9, 0]; return g;
}
// crtTV({ draw, shell }) — a boxy 1990s CRT with rabbit-ear antenna; g.screen (update(t) when draw is given). Bottom at y 0.
export function crtTV(o = {}) {
  const sh = mat(o.shell || '#2a2628', { rough: 0.45, clearcoat: 0.3 }), g = group(rbox(0.66, 0.52, 0.5, 0.05, sh, 0, 0.26, 0), rbox(0.5, 0.4, 0.2, 0.06, sh, 0, 0.26, -0.3));
  const draw = o.draw || ((c, W, H, t) => { const gr = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.7); gr.addColorStop(0, '#9ab4e8'); gr.addColorStop(1, '#2a3a6a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); });
  const scr = screen(0.48, 0.36, draw, { px: 320, power: 1.15 }); scr.position.set(-0.04, 0.27, 0.252); g.add(scr); g.screen = scr;
  g.add(box(0.1, 0.36, 0.01, mat('#18161a'), 0.27, 0.27, 0.251)); for (let i = 0; i < 3; i++) g.add(cyl(0.015, 0.015, 0.02, mat('#c8c0b0'), 0.27, 0.38 - i * 0.07, 0.26).rotateX(R2));
  const steel = mat('#c8ccd4', { metal: 0.8, rough: 0.3 }); g.add(cyl(0.05, 0.06, 0.04, sh, 0, 0.54, -0.05), rod([0, 0.55, -0.05], [-0.25, 0.98, -0.12], 0.006, steel), rod([0, 0.55, -0.05], [0.22, 1.0, -0.1], 0.006, steel));
  g.userData.dynamic = !!o.draw; return g;
}
// ceilingFan({ color, drop }) — hang from the ceiling at y = ceiling; g.blades rotates around y (g.blades.rotation.y = t * 6)
export function ceilingFan(o = {}) {
  const m = mat(o.color || '#e8e2d4', { rough: 0.5 }), drop = o.drop ?? 0.6, g = group(cyl(0.012, 0.012, drop, mat('#3a3a40'), 0, -drop / 2, 0, 6), cyl(0.1, 0.12, 0.12, m, 0, -drop - 0.04, 0, 20));
  const bl = group(); for (let k = 0; k < 3; k++) { const b = rbox(0.62, 0.012, 0.11, 0.004, mat(o.blade || '#8ab0c8', { rough: 0.45 }), 0.4, 0, 0); const p = group(b); p.rotation.y = k * PI * 2 / 3; p.rotation.x = 0.06; bl.add(p); }
  bl.position.y = -drop - 0.1; g.add(bl); g.blades = bl; g.userData.dynamic = true;
  const spin = o.speed ?? 5.5; bl.children[0].children[0].onBeforeRender = () => { if (o.spin !== false) bl.rotation.y = (globalThis.E3D_T || 0) * spin; };   // 3.3.0: turns by itself
  return g;
}
// standFan({ color }) — quạt cây; g.head turns (g.head.rotation.y), g.blades spin around z. Bottom at y 0.
export function standFan(o = {}) {
  const m = mat(o.color || '#3a6a9a', { rough: 0.45, clearcoat: 0.3 }), wh = mat('#e8e4dc', { rough: 0.5 }), g = group(cyl(0.2, 0.22, 0.05, m, 0, 0.025, 0, 20), cyl(0.02, 0.02, 1.0, wh, 0, 0.55, 0, 8));
  const head = group(rbox(0.14, 0.14, 0.18, 0.05, m, 0, 0, -0.08)); const cage = torus(0.22, 0.008, wh, 32); head.add(cage); for (let k = 0; k < 6; k++) { const s = rod([0, 0, 0.03], [Math.cos(k * PI / 3) * 0.22, Math.sin(k * PI / 3) * 0.22, 0], 0.003, wh, 3); head.add(s); }
  const bl = group(); for (let k = 0; k < 3; k++) { const p = group(rbox(0.09, 0.17, 0.008, 0.004, mat('#6a9ac8', { rough: 0.4, transparent: true, opacity: 0.85 }), 0, 0.1, 0)); p.rotation.z = k * PI * 2 / 3; bl.add(p); }
  bl.position.z = -0.01; head.add(bl, cyl(0.04, 0.04, 0.03, m, 0, 0, 0).rotateX(R2)); head.position.y = 1.1; g.add(head); g.head = head; g.blades = bl; g.userData.dynamic = true;
  bl.children[0].children[0].onBeforeRender = () => { if (o.spin !== false) { const T3 = globalThis.E3D_T || 0; bl.rotation.z = T3 * (o.speed ?? 14); head.rotation.y = Math.sin(T3 * 0.5) * 0.6; } };   // 3.3.0: blades spin, head sweeps
  return g;
}
// thermos({ color }) — phích nước hoa văn. Bottom at y 0.
export function thermos(o = {}) {
  const c = o.color || '#c8443a'; const tex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,240,210,.85)'; const r = rng(o.seed || 3); for (let i = 0; i < 14; i++) { const x = r() * W, y = 60 + r() * 140; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 6, 4, k * 1.26, 0, 7); g.fill(); } } });
  return group(cyl(0.075, 0.08, 0.36, mat('#ffffff', { map: tex, rough: 0.35, clearcoat: 0.5 }), 0, 0.18, 0, 20), cyl(0.06, 0.075, 0.06, mat('#c8ccd4', { metal: 0.7, rough: 0.3 }), 0, 0.39, 0, 18), cyl(0.045, 0.045, 0.05, mat('#3a3a40'), 0, 0.445, 0, 14));
}
// teaSet() — khay ấm chén (tray, teapot, four cups). Bottom at y 0.
export function teaSet(o = {}) {
  const cer = mat(o.color || '#e8e6dc', { rough: 0.25, clearcoat: 0.6 }), blue = mat('#3a5a9a', { rough: 0.3 }), g = group(rbox(0.42, 0.025, 0.3, 0.02, mat(o.tray || '#7a3a2a', { rough: 0.4, clearcoat: 0.5 }), 0, 0.012, 0));
  const pot = group(sphere(0.075, cer, 0, 0.08, 0, 18, 12), cyl(0.03, 0.04, 0.03, cer, 0, 0.15, 0, 12), sphere(0.015, blue, 0, 0.17, 0, 8, 6), rod([0.06, 0.08, 0], [0.12, 0.13, 0], 0.012, cer)); pot.scale.y = 0.9; pot.position.set(-0.08, 0.02, 0); g.add(pot);
  g.add(torus(0.04, 0.008, cer, 16).rotateY(R2).translateX(0).translateY(0.1).translateZ(0.075));
  for (const [x, z] of [[0.08, -0.08], [0.14, 0.0], [0.08, 0.08], [0.02, 0.1]]) g.add(cyl(0.025, 0.018, 0.035, cer, x, 0.043, z, 12), cyl(0.0255, 0.0255, 0.004, blue, x, 0.06, z, 12));
  return g;
}
// longDesk({ color }) — bàn gỗ dài liền ghế cho 2 học sinh; front edge of the top faces -z (the board). g.seats = [[x, z], [x, z]] local
export function longDesk(o = {}) {   // 3.3.0: taller desk (0.80), solid bench (top 0.47) with an apron, sized to the rig
  const w = o.w || 1.35, wood = mat(o.color || '#9a6a42', { map: planks(o.color || '#9a6a42', 6, [1, 1]), rough: 0.55, clearcoat: 0.25 }), dark = mat(shade(o.color || '#9a6a42', -0.3), { rough: 0.6 });
  const g = group(box(w, 0.05, 0.48, wood, 0, 0.8, 0), box(w, 0.26, 0.03, dark, 0, 0.64, -0.23), box(0.04, 0.26, 0.46, dark, -w / 2 + 0.02, 0.64, 0), box(0.04, 0.26, 0.46, dark, w / 2 - 0.02, 0.64, 0));
  g.add(box(w, 0.06, 0.32, wood, 0, 0.44, 0.5), box(w - 0.04, 0.3, 0.03, dark, 0, 0.26, 0.36), box(w, 0.12, 0.03, wood, 0, 0.6, 0.66));   // bench seat, apron under its front, backrest bar
  for (const sx of [-1, 1]) { const x = sx * (w / 2 - 0.05); g.add(box(0.06, 0.8, 0.06, dark, x, 0.4, -0.2), box(0.06, 0.8, 0.06, dark, x, 0.4, 0.2), box(0.06, 0.62, 0.06, dark, x, 0.31, 0.64), box(0.06, 0.06, 0.9, dark, x, 0.08, 0.22)); }
  g.seats = [[-w / 4, 0.5], [w / 4, 0.5]]; g.seatY = 0.47; return g;
}
// plasticStool({ color }) — ghế nhựa thấp. Bottom at y 0, top at 0.3.
export function plasticStool(o = {}) { const m = mat(o.color || '#d8343a', { rough: 0.35, clearcoat: 0.4 }); const g = group(rbox(0.3, 0.035, 0.3, 0.06, m, 0, 0.3, 0), box(0.24, 0.06, 0.24, m, 0, 0.26, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(rod([sx * 0.1, 0.26, sz * 0.1], [sx * 0.15, 0, sz * 0.15], 0.022, m, 6)); for (const sx of [-1, 1]) g.add(box(0.03, 0.025, 0.26, m, sx * 0.13, 0.1, 0), box(0.26, 0.025, 0.03, m, 0, 0.1, sx * 0.13)); return g; }
// nonLa() — conical hat; put it on a head (y at the head top) or on a stool
export function nonLa(o = {}) { const m = mat(o.color || '#e2c98e', { rough: 0.8 }); const g = group(cone(0.24, 0.16, m, 0, 0.08, 0, 24)); for (let i = 1; i < 4; i++) g.add(torus(0.24 * (1 - i / 4), 0.003, mat(shade(o.color || '#e2c98e', -0.25)), 24).rotateX(R2).translateZ(-(i / 4) * 0.16 + 0.0)); return g; }
// xoiBaskets({ cloth }) — gánh xôi: two flat baskets with cloth and sticky rice, a carrying pole lying across. Bottom at y 0. g.serve [x, y, z]
export function xoiBaskets(o = {}) {
  const rattan = mat('#b08a52', { rough: 0.85 }), cloth = mat(o.cloth || '#3a6a4a', { rough: 0.9 }), rice = mat('#f4ecd4', { rough: 0.95 }), gac = mat('#c8452e', { rough: 0.9 }), g = group();
  const basket = (x, top) => { const b = group(cyl(0.3, 0.26, 0.16, rattan, 0, 0.08, 0, 22), torus(0.3, 0.018, rattan, 26).rotateX(R2).translateZ(-0.16), cyl(0.29, 0.29, 0.01, cloth, 0, 0.165, 0, 22));
    const mound = sphere(0.22, top, 0, 0.16, 0, 18, 10); mound.scale.y = 0.35; b.add(mound); b.position.set(x, 0, 0); return b; };
  g.add(basket(-0.42, rice), basket(0.42, gac));
  g.add(rod([-0.9, 0.24, 0.05], [0.95, 0.2, -0.05], 0.022, mat('#c8a45a', { rough: 0.6 })));   // the carrying pole resting across
  g.add(box(0.24, 0.005, 0.18, mat('#5a8a4a', { rough: 0.8 }), 0.0, 0.01, 0.4));                 // banana leaves for wrapping
  g.serve = [0, 0.3, 0]; return g;
}
// phuongTree({ s, seed }) — cây phượng: wide umbrella crown, red-orange flower clusters. Trunk at the origin.
export function phuongTree(o = {}) {
  const s = o.s || 1, r = rng(o.seed || 9), g = group(cyl(0.16 * s, 0.24 * s, 2.6 * s, mat('#4a3a32', { rough: 0.95 }), 0, 1.3 * s, 0, 10));
  for (const [dx, dz] of [[0.9, 0.2], [-0.8, 0.3], [0.1, -0.9]]) g.add(rod([0, 2.3 * s, 0], [dx * s, 3.1 * s, dz * s], 0.08 * s, mat('#4a3a32', { rough: 0.95 })));
  const leaf = mat(o.leaf || '#4a7a3a', { rough: 0.95, flat: true }), fl = mat(o.flower || '#e0452a', { rough: 0.85, flat: true, keepSat: true }), fl2 = mat('#f06a30', { rough: 0.85, flat: true, keepSat: true });
  const bloom = o.bloom ?? 0.7;
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + r(), rr = (0.6 + r() * 1.5) * s, cr = (0.75 + r() * 0.4) * s, cx = Math.cos(a) * rr, cy = (3.2 + r() * 0.5) * s, cz = Math.sin(a) * rr;
    const c = sphere(cr, leaf, cx, cy, cz, 10, 7); c.scale.y = 0.55; g.add(c);
    for (let k = 0; k < 7; k++) { if (r() > bloom) continue; const b = r() * PI * 2, up = 0.25 + r() * 0.6; const f = sphere((0.2 + r() * 0.16) * s, r() < 0.65 ? fl : fl2, cx + Math.cos(b) * cr * 0.8 * (1 - up * 0.5), cy + cr * 0.55 * up, cz + Math.sin(b) * cr * 0.8 * (1 - up * 0.5), 8, 6); f.scale.y = 0.55; g.add(f); } }
  return g;
}
// tubeHouse({ w, floors, color, shop, seed }) — nhà ống: ground-floor shop (shutter, hand-painted sign), balconies with an iron cage
// (chuồng cọp), green shutters, clothes on a rod. Front faces +z, origin = front-centre at street level. g.door [x, z] local, g.H
export function tubeHouse(o = {}) {
  const w = o.w || 3.6, n = o.floors || 3, fh = 3.0, r = rng(o.seed || 1), H = n * fh, wallC = o.color || '#e2c86a', g = group();
  const wm = mat(wallC, { rough: 0.95, map: canvasTex(256, 256, (c, W, Hh) => { c.fillStyle = wallC; c.fillRect(0, 0, W, Hh); const rr = rng(o.seed || 1); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(60,40,20,${0.03 + rr() * 0.06})`; c.beginPath(); c.ellipse(rr() * W, rr() * Hh, 20 + rr() * 50, 6 + rr() * 30, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(40,30,20,.12)'; c.fillRect(0, Hh - 30, W, 30); }) });
  g.add(box(w, H, 8, wm, 0, H / 2, -4), box(w + 0.1, 0.5, 0.3, mat(shade(wallC, -0.1)), 0, H + 0.25, -0.1));
  // ground floor: open shop with a half-up roller shutter and a sign board
  const shopW = w - 0.6; g.add(box(shopW, 2.6, 0.05, mat('#2a2220', { rough: 0.9 }), 0, 1.3, 0.01));
  const inside = canvasTex(256, 192, (c, W, Hh) => { const gr = c.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#3a2c26'); gr.addColorStop(1, '#5a463a'); c.fillStyle = gr; c.fillRect(0, 0, W, Hh); const rr = rng((o.seed || 1) + 5);
    for (const y of [50, 100, 150]) { c.fillStyle = '#6a4a32'; c.fillRect(10, y, W - 20, 6); for (let x = 16; x < W - 20; x += 10 + rr() * 8) { c.fillStyle = ['#c8a070', '#e8d8b0', '#5a6a8a', '#a84a3a', '#3a6a4a'][(rr() * 5) | 0]; const hh = 12 + rr() * 22; c.fillRect(x, y - hh, 7 + rr() * 6, hh); } }
    c.fillStyle = 'rgba(255,214,150,.18)'; c.beginPath(); c.arc(W / 2, 20, 70, 0, 7); c.fill(); });
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(shopW - 0.1, 1.5), new THREE.MeshBasicMaterial({ map: inside, color: new THREE.Color(o.lit ? 1.2 : 0.75, o.lit ? 1.1 : 0.72, o.lit ? 0.95 : 0.7), toneMapped: false })), 0, 0.78, 0.04));
  g.add(box(shopW, 0.8, 0.08, mat('#8a8c94', { map: tiles('#8a8c94', 1, [1, 10], 'rgba(0,0,0,.35)'), rough: 0.5, metal: 0.4 }), 0, 1.98, 0.06));
  if (o.shop !== false) { const txt = o.shop || ['SỬA XE ĐẠP', 'CẮT TÓC', 'TẠP HOÁ', 'BÁNH MÌ', 'PHỞ', 'GIẢI KHÁT', 'MAY ĐO'][(r() * 7) | 0];
    const [bg, fg] = [['#1f4a8a', '#ffffff'], ['#b8302e', '#ffe680'], ['#2f6a3a', '#ffffff'], ['#f2d04a', '#b8302e']][(r() * 4) | 0]; g.add(plane(shopW, 0.46, sign(txt, shopW, 0.46, bg, fg, 84), 0, 2.66, 0.12)); }
  // upper floors: balcony + cage or shutters
  for (let f = 1; f < n; f++) { const y = f * fh, cage = r() < 0.6;
    g.add(box(w - 0.3, 0.12, 0.9, mat(shade(wallC, -0.15)), 0, y, 0.45));
    const wnd = group(box(w * 0.6, 1.9, 0.04, mat('#3a2a2a'), 0, 0, 0)); for (const sx of [-1, 1]) { const leaf = box(w * 0.15, 1.85, 0.04, mat(o.shutter || '#3f7a5a', { rough: 0.6 }), 0, 0, 0); leaf.position.set(sx * w * 0.31, 0, 0.18); leaf.rotation.y = sx * -0.9; wnd.add(leaf); for (let k = 0; k < 8; k++) wnd.add(box(w * 0.14, 0.03, 0.05, mat(shade(o.shutter || '#3f7a5a', -0.2)), sx * w * 0.31, -0.85 + k * 0.24, 0.2).rotateY(sx * -0.9)); }
    wnd.position.set(0, y + 1.25, 0.02); g.add(wnd);
    if (cage) { const iron = mat('#2a2a2e', { metal: 0.5, rough: 0.5 }); const cw = w - 0.3, cd = 0.9, ch = 2.3; for (let i = 0; i <= 12; i++) g.add(box(0.025, ch, 0.025, iron, -cw / 2 + i * cw / 12, y + ch / 2, cd)); for (const yy of [0.1, 1.0, 2.25]) g.add(box(cw, 0.03, 0.03, iron, 0, y + yy, cd)); for (const sx of [-1, 1]) g.add(box(0.03, ch, cd, iron, sx * cw / 2, y + ch / 2, cd / 2)); g.add(box(cw, 0.03, cd, iron, 0, y + ch, cd / 2)); }
    else for (let i = 0; i <= 10; i++) g.add(box(0.02, 0.9, 0.02, mat('#2a2a2e', { metal: 0.5 }), -(w - 0.3) / 2 + i * (w - 0.3) / 10, y + 0.5, 0.88));
    if (r() < 0.6) { g.add(rod([-w / 2 + 0.3, y + 2.0, 0.6], [w / 2 - 0.3, y + 2.0, 0.6], 0.008, mat('#c8ccd4', { metal: 0.6 }))); for (let k = 0; k < 4; k++) { const cl = box(0.32, 0.45 + r() * 0.2, 0.02, mat(['#c8443a', '#2f6fe0', '#e8e2d4', '#f2b632', '#3a8a5a'][(r() * 5) | 0], { rough: 0.9 }), -w / 2 + 0.7 + k * (w - 1.2) / 3, y + 1.72, 0.6); g.add(cl); } }
    if (r() < 0.5) g.add(group(cyl(0.16, 0.12, 0.25, mat('#a8583a'), 0, 0.12, 0, 12), sphere(0.22, mat('#4a8a4a', { flat: true }), 0, 0.4, 0, 8, 6)).translateX(w / 2 - 0.45).translateY(y + 0.06).translateZ(0.7));
  }
  g.door = [0, 0.4]; g.H = H; return g;
}
// ironBed({ net, color }) — trạm xá / nhà bà: thin iron frame bed with a white mattress, optional mosquito net. g.lie [x, y, z] local
export function ironBed(o = {}) {
  const iron = mat(o.color || '#5a7a8a', { rough: 0.45, metal: 0.4 }), g = group(rbox(0.9, 0.12, 1.9, 0.04, mat(o.sheet || '#eef0f0', { rough: 0.9 }), 0, 0.5, 0), rbox(0.5, 0.1, 0.3, 0.05, mat('#f6f6f2', { rough: 0.9 }), 0, 0.6, -0.72));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.02, 0.02, sz < 0 ? 1.0 : 0.75, iron, sx * 0.44, sz < 0 ? 0.5 : 0.375, sz * 0.94, 6));
  for (const sz of [-1, 1]) { const top = sz < 0 ? 1.0 : 0.75; g.add(rod([-0.44, top, sz * 0.94], [0.44, top, sz * 0.94], 0.02, iron), rod([-0.44, 0.44, sz * 0.94], [0.44, 0.44, sz * 0.94], 0.016, iron)); for (let i = 1; i < 5; i++) g.add(rod([-0.44 + i * 0.176, 0.44, sz * 0.94], [-0.44 + i * 0.176, top, sz * 0.94], 0.008, iron)); }
  for (const sx of [-1, 1]) g.add(rod([sx * 0.44, 0.44, -0.94], [sx * 0.44, 0.44, 0.94], 0.016, iron));
  if (o.net) { const nm = mat('#ffffff', { transparent: true, opacity: 0.22, rough: 1, side: THREE.DoubleSide, depthWrite: false }); g.add(box(0.98, 1.45, 2.0, nm, 0, 1.28, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.008, 0.008, 1.5, mat('#e8e2d4'), sx * 0.49, 1.3, sz * 1.0, 4)); }
  g.lie = [0, 0.58, 0.05]; return g;
}

// ================================================================ interiors shell (walls with a painted dado, the 1990s look)
function shell90(st, w, d, h, o = {}) {
  const top = mat(o.wall || '#e8d48a', { rough: 0.95 }), dado = mat(o.dado || '#4f7a5a', { rough: 0.8 }), dh = o.dadoH ?? 1.2;
  st.add(ground(w + 0.4, d + 0.4, o.floor || '#b0705a', o.floorTex || tiles(o.floor || '#b0705a', 10, [w / 2.5, d / 2.5], 'rgba(0,0,0,.18)'), { rough: o.floorRough ?? 0.55 }));
  const wall = (W, x, z, ry) => { const p = group(box(W, h - dh, 0.2, top, 0, dh + (h - dh) / 2, 0), box(W, dh, 0.2, dado, 0, dh / 2, 0), box(W, 0.05, 0.24, mat(shade(o.dado || '#4f7a5a', -0.2)), 0, dh, 0)); p.position.set(x, 0, z); p.rotation.y = ry; st.add(p); };
  wall(w + 0.4, 0, -d / 2 - 0.1, 0); if (o.front !== false) wall(w + 0.4, 0, d / 2 + 0.1, PI);
  if (o.left !== false) wall(d + 0.4, -w / 2 - 0.1, 0, R2); if (o.right !== false) wall(d + 0.4, w / 2 + 0.1, 0, -R2);
  st.add(box(w + 0.4, 0.12, d + 0.4, mat(o.ceiling || '#efe8d8', { rough: 1 }), 0, h + 0.06, 0));
  aoStrip(st, { from: [-w / 2, 0, -d / 2], to: [w / 2, 0, -d / 2] }); aoStrip(st, { from: [-w / 2, 0, d / 2], to: [-w / 2, 0, -d / 2], yaw: R2 }); aoStrip(st, { from: [w / 2, 0, -d / 2], to: [w / 2, 0, d / 2], yaw: -R2 });
}
// a window opening in a side wall with outward-open green louvred shutters, iron bars and the view behind (+x is inside → the wall at x)
function sideWindow(st, x, z, o = {}) {
  const ww = o.w || 1.3, wh = o.h || 1.5, y = o.y || 1.75, night = o.night, sx = Math.sign(x) || -1, g = group();
  const view = canvasTex(512, 512, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); (night ? ['#0e1430', '#1e2a5a', '#2a3a6a'] : ['#9cc4ee', '#cfe2f4', '#eef2e4']).forEach((cc, i) => gr.addColorStop(i / 2, cc)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = night ? '#141a30' : '#5a8a4a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(i * 90 + 20, H * 0.75, 70 + (i % 3) * 25, 0, 7); c.fill(); }
    if (o.rain) { c.strokeStyle = 'rgba(200,220,255,.35)'; c.lineWidth = 2; const r = rng(3); for (let i = 0; i < 220; i++) { const xx = r() * W, yy = r() * H; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - 6, yy + 26); c.stroke(); } } });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: view, toneMapped: false, color: new THREE.Color(night ? 0.8 : 1.1, night ? 0.8 : 1.1, night ? 0.9 : 1.1) })); g.add(pane);
  const fr = mat(o.frame || '#3f7a5a', { rough: 0.6 }); g.add(box(ww + 0.12, 0.08, 0.12, fr, 0, wh / 2, 0.02), box(ww + 0.16, 0.08, 0.2, fr, 0, -wh / 2, 0.06), box(0.08, wh, 0.12, fr, -ww / 2, 0, 0.02), box(0.08, wh, 0.12, fr, ww / 2, 0, 0.02));
  const iron = mat('#2a2a30', { metal: 0.5, rough: 0.5 }); for (let i = 1; i < 7; i++) g.add(box(0.018, wh, 0.018, iron, -ww / 2 + i * ww / 7, 0, 0.06));
  for (const s of [-1, 1]) { const leaf = group(box(ww / 2, wh, 0.03, fr, s * ww / 4, 0, 0)); for (let k = 0; k < 10; k++) leaf.add(box(ww / 2 - 0.06, 0.03, 0.06, mat(shade(o.frame || '#3f7a5a', 0.12)), s * ww / 4, -wh / 2 + 0.1 + k * (wh - 0.2) / 9, 0.03).rotateX(0.5)); leaf.position.set(s * ww / 2, 0, -0.06); leaf.rotation.y = s * (PI - 0.5); g.add(leaf); }
  g.position.set(x - sx * 0.02, y, z); g.rotation.y = -sx * R2; st.add(g); return g;
}
const tubeLight = (st, x, y, z, ry = 0, on = true) => { const g = group(box(1.22, 0.05, 0.08, mat('#e8e4dc'), 0, 0, 0), cyl(0.018, 0.018, 1.18, on ? glowMat('#f2f6ff', 1.6) : mat('#e8eef4'), 0, -0.03, 0.02, 8).rotateZ(R2)); g.position.set(x, y, z); g.rotation.y = ry; st.add(g); return g; };
const chalkBoard = (lines, w = 3.6, h = 1.3) => canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = '#1f3a2c'; g.fillRect(0, 0, W, H); const r = rng(6); for (let i = 0; i < 50; i++) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(r() * W, r() * H, 80 + r() * 160, 16 + r() * 40); }
  g.fillStyle = '#f2efe4'; lines.forEach((l, i) => { g.font = i === 0 ? '600 38px "Nunito"' : '700 58px "Nunito"'; g.textAlign = i === 0 ? 'right' : 'left'; g.fillText(l, i === 0 ? W - 40 : 60, i === 0 ? 56 : 90 + i * 84); }); });

// ================================================================ LỚP HỌC 1998 (classroom90)
// Board on the back wall (z = -d/2), platform in front of it, long desks in rows facing -z with an aisle at x = 0, windows on the left.
export function classroom90(st, o = {}) {
  const w = o.w || 9, d = o.d || 9, h = o.h || 3.6, night = isNight(st), rows = o.rows || 4;
  shell90(st, w, d, h, { wall: o.wall || '#ead690', dado: o.dado || '#4f7a5a', floor: o.floor || '#a8584a', floorTex: tiles(o.floor || '#a8584a', 8, [w / 1.6, d / 1.6], 'rgba(40,10,0,.25)') });
  const bw = 3.8, bh = 1.3, bz = -d / 2 + 0.03;
  st.add(group(box(bw + 0.14, bh + 0.14, 0.05, mat('#5a3a22', { rough: 0.6 }), 0, 0, 0), at(plane(bw, bh, mat('#ffffff', { map: chalkBoard(o.board || ['Thứ Hai, ngày 20 tháng 4 năm 1998', 'Bài 12: Đạo hàm', "y = x²  →  y' = 2x"], bw, bh), rough: 0.95 })), 0, 0, 0.03), box(bw, 0.04, 0.09, mat('#5a3a22'), 0, -bh / 2 - 0.04, 0.05)).translateY(1.7).translateZ(bz));
  st.add(plane(5.2, 0.42, sign(o.banner || 'TIÊN HỌC LỄ  ·  HẬU HỌC VĂN', 5.2, 0.42, '#b8282a', '#ffe680', 64), 0, 2.85, bz + 0.02));
  st.add(box(4.6, 0.22, 1.3, mat('#7a4a2e', { map: planks('#7a4a2e', 6, [2, 1]), rough: 0.6 }), 0, 0.11, -d / 2 + 0.65));   // bục giảng
  put(st, group(box(1.2, 0.05, 0.6, mat('#6a3e26', { rough: 0.5, clearcoat: 0.3 }), 0, 0.78, 0), box(1.15, 0.72, 0.04, mat('#5a3420'), 0, 0.4, 0.28), box(0.04, 0.76, 0.58, mat('#5a3420'), -0.58, 0.38, 0), box(0.04, 0.76, 0.58, mat('#5a3420'), 0.58, 0.38, 0)), -1.5, -d / 2 + 0.8, 0, 0.22, false);
  st.add(at(box(0.3, 0.04, 0.22, mat('#2a4a8a'), 0, 0, 0), -1.4, 1.02, -d / 2 + 0.8));   // sổ đầu bài
  for (let i = 0; i < 3; i++) sideWindow(st, -w / 2, -d / 2 + 2.0 + i * 2.6, { night });
  for (let i = 0; i < 2; i++) sideWindow(st, w / 2, -d / 2 + 2.0 + i * 3.4, { night });
  const sunC = night ? '#a8b8ff' : '#fff0d0'; st.add(spot(sunC, night ? 20 : 85, { pos: [-w / 2 - 1.6, 4.0, 0.3], target: [1.0, 0, 0.6], angle: 0.85, penumbra: 0.6, dist: 22 }));
  shafts(st, { pos: [-w / 2 + 0.1, 2.45, -d / 2 + 2.0], dir: [0.8, -0.58, 0.12], len: 6, w: 1.2, h: 1.4, n: 3, gap: 2.6, along: [0, 0, 1], color: sunC, opacity: night ? 0.06 : 0.12, motes: 120 });
  const fans = []; for (const z of [-1.2, 1.8]) { const f = ceilingFan({}); f.position.set(0, h, z); st.add(f); fans.push(f); }
  for (const z of [-2.6, 0.4, 3.0]) for (const x of [-2.6, 2.6]) tubeLight(st, x, h - 0.05, z);
  for (const z of [-1.2, 1.8]) { const L = lamp('#fff4e4', o.lamp ?? 3.5, 10, { bulb: false }); L.position.set(0, h - 0.5, z); st.add(L); }
  // long desks: two columns either side of the aisle
  const seats = [], r = rng(o.seed || 4), dz = 1.25, z0 = -d / 2 + 2.3;
  for (let ri = 0; ri < rows; ri++) for (let ci = 0; ci < 2; ci++) { const x = ci === 0 ? -1.75 : 1.75, z = z0 + ri * dz; const dk = put(st, longDesk({}), x, z);
    for (const [sx, sz] of dk.seats) seats.push([x + sx, z + sz, PI, dk.seatY]);
    if (r() < 0.8) put(st, rbox(0.34, 0.24, 0.08, 0.03, mat(['#3a3a5a', '#5a3a2a', '#2a4a3a'][(r() * 3) | 0], { rough: 0.8 }), 0, 0, 0), x + (r() - 0.5) * 0.6, z + 0.02, 0.1, 0.88, false);
    if (r() < 0.7) put(st, box(0.2, 0.015, 0.28, mat('#e8e2d0'), 0, 0, 0), x - 0.3 + r() * 0.2, z - 0.05, r() * 0.5, 0.77, false); }
  // back wall: notice board, a red flag-free wall clock; door at the front right
  put(st, group(box(1.6, 1.0, 0.04, mat('#a07a50'), 0, 0, 0), plane(1.4, 0.8, sign('BẢNG TIN LỚP 12A', 1.4, 0.8, '#f4ead0', '#7a2a2a', 70), 0, 0, 0.025)), -2.4, d / 2 - 0.03, PI, 1.7, false);
  put(st, group(box(1.0, 2.2, 0.06, mat('#3f7a5a', { rough: 0.6 }), 0, 1.1, 0)), w / 2 - 0.04, d / 2 - 1.2, -R2, 0, false);
  return { seat: (row, col = 0, side = 0) => seats[(Math.min(row, rows - 1) * 2 + (col ? 1 : 0)) * 2 + (side ? 1 : 0)], seats, teacher: [-0.6, 0.22, -d / 2 + 0.9], board: [0, 1.7, -d / 2], fans, w, d, h };
}

// ================================================================ SÂN TRƯỜNG 1998 (schoolYard90)
// Two-storey classroom block with open corridors at z ≈ -9, phượng trees in the yard, bike shed on the right.
export function schoolYard90(st, o = {}) {
  const M = st.M, night = isNight(st), r = rng(o.seed || 12);
  st.add(ground(120, 80, '#c4ab92', tiles('#c4ab92', 6, [40, 26], 'rgba(70,40,20,.16)'), { rough: 0.85 }));
  const yellow = mat('#e8cc72', { rough: 0.95 }), trim = mat('#f2ead8', { rough: 0.8 }), green = mat('#3f7a5a', { rough: 0.6 }), L = 26, bz = -10;
  const block = group(box(L, 7, 4, yellow, 0, 3.5, -2), box(L + 0.6, 0.25, 2.2, trim, 0, 3.4, 1.1), box(L + 1, 0.35, 6.6, mat('#9a4a36', { rough: 0.8 }), 0, 7.1, -0.3));
  for (let i = 0; i <= 13; i++) { const x = -L / 2 + i * L / 13; block.add(box(0.35, 7, 0.35, trim, x, 3.5, 2.1)); }
  for (let i = 0; i < 26; i++) block.add(box(0.05, 0.9, 0.05, mat('#2a2a30', { metal: 0.4 }), -L / 2 + 0.5 + i * (L - 1) / 25, 3.95, 2.15)); block.add(box(L, 0.06, 0.08, mat('#2a2a30'), 0, 4.42, 2.15));
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const x = -L / 2 + 2.2 + i * (L - 4.4) / 5, y = f * 3.4; block.add(box(1.0, 2.2, 0.06, green, x - 0.9, y + 1.1, 0.02)); const wv = group(box(1.4, 1.2, 0.05, mat('#2a3440', { rough: 0.2, metal: 0.3 }), 0, 0, 0)); for (let k = 0; k < 5; k++) wv.add(box(1.4, 0.04, 0.08, green, 0, -0.5 + k * 0.25, 0.04)); wv.position.set(x + 0.6, y + 1.6, 0.03); block.add(wv); }
  block.add(plane(6, 0.7, sign(o.name || 'TRƯỜNG THPT', 6, 0.7, '#1f4a8a', '#ffffff', 120), 0, 6.3, 0.03));
  block.position.set(0, 0, bz); st.add(block); aoStrip(st, { from: [-L / 2, 0, bz + 0.02], to: [L / 2, 0, bz + 0.02] });
  // trees with tiled planters, petals on the ground
  const trees = [[-6, -3], [2.5, -4.5], [-1, 3]]; for (const [x, z] of trees) { put(st, phuongTree({ s: 1.15, seed: (x * 7 + z) | 0 }), x, z, r() * 6); st.add(at(group(cyl(0.9, 0.9, 0.35, mat('#d8d0c0', { rough: 0.8 }), 0, 0.175, 0, 18), cyl(0.8, 0.8, 0.36, mat('#5a4a3a'), 0, 0.18, 0, 18)), x, 0, z)); }
  const pet = mat('#e0452a', { rough: 0.9, keepSat: true }); for (let i = 0; i < 260; i++) { const [tx, tz] = trees[i % 3], a = r() * PI * 2, rr = 0.8 + r() * 3.2; st.add(box(0.06, 0.004, 0.05, pet, tx + Math.cos(a) * rr, 0.004, tz + Math.sin(a) * rr).rotateY(r() * 3)); }
  // bike shed: corrugated roof on posts, two rows of bicycles
  const sx = o.shedX ?? 9, sz = -2; const shed = group(box(7, 0.06, 3.2, mat('#7a8a96', { metal: 0.5, rough: 0.5, map: tiles('#7a8a96', 1, [1, 14], 'rgba(0,0,0,.25)') }), 0, 2.5, 0));
  for (const x of [-3.4, 0, 3.4]) for (const z of [-1.5, 1.5]) shed.add(cyl(0.05, 0.05, 2.5, mat('#3a3a40', { metal: 0.5 }), x, 1.25, z, 8));
  shed.position.set(sx, 0, sz); st.add(shed);
  const bikeCols = ['#2f5a4a', '#7a2a2a', '#2c3e6e', '#3a3a40', '#8a6a2a', '#5a3a6a']; for (let i = 0; i < 9; i++) for (const row of [-0.7, 0.7]) { if (r() < 0.2) continue; put(st, bicycle90({ color: bikeCols[(r() * 6) | 0], basket: r() < 0.6 }), sx - 3.1 + i * 0.75, sz + row, R2 + (r() - 0.5) * 0.12); }
  for (const [x, z] of [[-11, 2], [12, 4]]) put(st, group(cyl(0.05, 0.06, 2.6, mat('#3a3a40', { metal: 0.5 }), 0, 1.3, 0, 8), box(0.3, 0.3, 0.3, mat('#c8c8c8'), 0, 2.6, 0)), x, z);
  skyDome(st, { clouds: 10 }); if (night) st.add(at(glow('#ffe0a0', 0.6, 0.5), 0, 4, bz + 2.4));
  return { trees, shed: [sx, sz], gate: [0, 8], corridor: [0, 3.65, bz + 1.6], w: L };
}

// ================================================================ PHỐ / NGÕ 1998 (alley90)
// Street along x: houses face +z at z = -3.2, pavement z ∈ [-3.2, -1.2] (y 0.12), road beyond. Power poles on the pavement.
export function alley90(st, o = {}) {
  const night = isNight(st), r = rng(o.seed || 21), M = st.M;
  st.add(ground(140, 80, '#5a5660', asphalt('#4a4650', [20, 12]), { rough: 0.85 }));
  st.add(box(60, 0.12, 2.0, mat('#a89a8a', { map: tiles('#a89a8a', 8, [30, 1], 'rgba(0,0,0,.2)'), rough: 0.8 }), 0, 0.06, -2.2), box(60, 0.14, 0.12, mat('#8a8278'), 0, 0.07, -1.18));
  const cols = ['#e2c86a', '#d89a7a', '#a8c8b0', '#e8dcc0', '#c8a8c8', '#e8b86a', '#b8c8d8', '#d8c07a'], doors = []; let x = -16;
  while (x < 16) { const w = 3.2 + r() * 1.4, n = 2 + ((r() * 3) | 0); const hs = tubeHouse({ w, floors: n, color: cols[(r() * cols.length) | 0], seed: (x * 13) | 0, lit: night }); put(st, hs, x + w / 2, -3.2, 0, 0, false); doors.push([x + w / 2, -2.8]); x += w + 0.02; }
  aoStrip(st, { from: [-16, 0.12, -3.18], to: [16, 0.12, -3.18] });
  // power poles with a tangle of cables, some dropping to the houses
  const poles = [-9, 0, 9].map(px => { const p = group(box(0.22, 8.5, 0.22, mat('#9a968e', { rough: 0.9 }), 0, 4.25, 0), box(1.6, 0.12, 0.12, mat('#8a867e'), 0, 7.6, 0), box(1.2, 0.12, 0.12, mat('#8a867e'), 0, 6.8, 0)); for (let k = 0; k < 3; k++) p.add(cyl(0.18, 0.18, 0.4, mat('#5a5a5e'), -0.5 + k * 0.5, 6.3 - k * 0.3, 0.2, 10)); put(st, p, px, -1.5); return px; });
  for (let i = 0; i < poles.length - 1; i++) for (let k = 0; k < 7; k++) st.add(wire({ from: [poles[i] + (r() - 0.5) * 0.6, 6.2 + r() * 1.5, -1.5 + (r() - 0.5) * 0.3], to: [poles[i + 1] + (r() - 0.5) * 0.6, 6.2 + r() * 1.5, -1.5 + (r() - 0.5) * 0.3], sag: 0.4 + r() * 0.9 }));
  for (const px of poles) for (let k = 0; k < 4; k++) st.add(wire({ from: [px, 6.4 + r(), -1.5], to: [px + (r() - 0.5) * 8, 4.5 + r() * 2, -3.25], sag: 0.3 + r() * 0.4 }));
  for (const px of poles) { const cl = group(); for (let k = 0; k < 6; k++) cl.add(at(torus(0.18 + r() * 0.1, 0.012, mat('#141218'), 12), 0, 0, 0).rotateY(r() * 3)); cl.position.set(px, 6.0, -1.3); st.add(cl); }
  // the xôi seller's corner: baskets, stools, a hat; parked bikes and Cubs
  const vx = o.vendorX ?? -2.6, vz = -2.3; put(st, xoiBaskets({}), vx, vz, 0, 0.12, false); put(st, plasticStool({ color: '#2f6fe0' }), vx - 0.85, vz + 0.1, 0, 0.12, false); put(st, nonLa({}), vx - 0.85, vz + 0.1, 0.4, 0.45, false);
  const stools = []; for (let k = 0; k < 3; k++) { const sx2 = vx + 1.0 + k * 0.55; put(st, plasticStool({ color: ['#d8343a', '#2f6fe0', '#d8343a'][k] }), sx2, -1.6, r(), 0.12, false); stools.push([sx2, -1.6, PI]); }
  put(st, bicycle90({ color: '#2f5a4a' }), 3.2, -2.0, 0.2, 0.12); put(st, bicycle90({ color: '#7a2a2a', basket: false }), 4.0, -2.3, 0.15, 0.12);
  put(st, cub90({ color: '#7a2a2a' }), 6.0, -2.1, -0.25, 0.12); put(st, cub90({ color: '#2c3e6e' }), -7.0, -2.0, 0.3, 0.12); put(st, bicycle90({ color: '#3a3a40' }), 1.0, 1.6, 0.4);
  // morning: lit shop bulbs, low warm sun from the left; across the road a low wall and trees close the view
  st.add(box(60, 1.4, 0.3, mat('#d8ccb8', { rough: 0.95 }), 0, 0.7, 8), box(60, 0.1, 0.4, mat('#b8ac98'), 0, 1.42, 8));
  for (let i = 0; i < 6; i++) put(st, phuongTree({ s: 0.9 + r() * 0.3, seed: 40 + i, flower: i % 2 ? '#e0452a' : '#4a7a3a' }), -15 + i * 6 + r() * 2, 9.5);
  for (const [lx, lz] of doors.filter((_, i) => i % 2 === 0)) { const b = lamp('#ffcf8a', night ? 2.2 : 0.8, 4); b.position.set(lx, 2.4, lz + 0.3); st.add(b); }
  skyDome(st, { clouds: 8 }); if (o.wet) mirror(st, { w: 140, d: 80, strength: 0.35 });
  return { vendor: [vx, vz, 0], stools, walk: [-14, 14, -0.5], pavement: [-14, 14, -2.2], doors, poles };
}

// ================================================================ NHÀ BÀ 1998 (home90)
// Back wall: cabinet with the CRT, calendar, family photo. Wooden armchairs + bench round a low table on the right, bed with a net
// in the back-left corner, barred window on the left wall.
export function home90(st, o = {}) {
  const w = o.w || 7, d = o.d || 6, h = o.h || 3.2, night = isNight(st);
  const tileTex = canvasTex(256, 256, (g, W, H) => { const c1 = '#d2c0a4', c2 = '#a8665a', c3 = '#6a8a78'; g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = c3; for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { g.beginPath(); g.arc(x, y, 44, 0, 7); g.fill(); } g.fillStyle = c2; for (let k = 0; k < 4; k++) { g.save(); g.translate(W / 2, H / 2); g.rotate(k * PI / 2); g.beginPath(); g.ellipse(0, -38, 16, 34, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = c1; g.beginPath(); g.arc(W / 2, H / 2, 12, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 3; g.strokeRect(0, 0, W, H); }, [w / 0.4, d / 0.4]);
  shell90(st, w, d, h, { wall: o.wall || '#d8e2c4', dado: o.dado || '#6a8a7a', dadoH: 0.9, floor: '#c8b49a', floorTex: tileTex, floorRough: 0.35 });
  // cabinet + CRT
  const cab = group(box(1.6, 0.8, 0.5, mat('#6a3a22', { map: planks('#6a3a22', 5, [1, 1]), rough: 0.5, clearcoat: 0.4 }), 0, 0.4, 0), box(0.74, 0.6, 0.02, mat('#4a2814'), -0.39, 0.42, 0.26), box(0.74, 0.6, 0.02, mat('#4a2814'), 0.39, 0.42, 0.26));
  put(st, cab, 0.6, -d / 2 + 0.3); const tv = crtTV({ draw: o.tv }); tv.position.set(0.6, 0.8, -d / 2 + 0.35); st.add(tv);
  const cal = group(box(0.42, 0.6, 0.02, mat('#ffffff', { map: canvasTex(256, 360, (g, W, H) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#b8282a'; g.fillRect(0, 0, W, 70); g.fillStyle = '#ffe680'; g.font = '800 36px Nunito'; g.textAlign = 'center'; g.fillText('THÁNG 4', W / 2, 48); g.fillStyle = '#b8282a'; g.font = '900 170px Nunito'; g.fillText('20', W / 2, 230); g.fillStyle = '#3a3a40'; g.font = '700 30px Nunito'; g.fillText('1998', W / 2, 300); }), rough: 0.8 }), 0, 0, 0));
  put(st, cal, -0.7, -d / 2 + 0.02, 0, 1.65, false);
  put(st, group(box(0.7, 0.5, 0.04, mat('#4a2a1a'), 0, 0, 0), plane(0.6, 0.4, mat('#ffffff', { map: canvasTex(256, 170, (g, W, H) => { g.fillStyle = '#c8b89a'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a5a4a'; for (const [x, s] of [[70, 1], [128, 1.15], [186, 0.9]]) { g.beginPath(); g.arc(x, 70, 22 * s, 0, 7); g.fill(); g.fillRect(x - 26 * s, 92, 52 * s, 70); } }), rough: 0.9 }), 0, 0, 0.025)), 1.9, -d / 2 + 0.02, 0, 1.9, false);
  // salon: low table, two armchairs, a bench; tea set + thermos
  const tx = 1.4, tz = 0.6; put(st, group(box(1.1, 0.05, 0.6, mat('#6a3a22', { rough: 0.4, clearcoat: 0.5 }), 0, 0.46, 0), box(1.0, 0.03, 0.5, mat('#5a3018'), 0, 0.16, 0), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => box(0.05, 0.46, 0.05, mat('#4a2814'), a * 0.5, 0.23, b * 0.25))), tx, tz);
  const armchair = () => { const wd = mat('#6a3a22', { rough: 0.45, clearcoat: 0.4 }); const g = group(box(0.6, 0.05, 0.55, wd, 0, 0.42, 0), box(0.6, 0.5, 0.05, wd, 0, 0.7, -0.26)); for (const sx of [-1, 1]) g.add(box(0.05, 0.22, 0.55, wd, sx * 0.3, 0.56, 0), ...[-1, 1].map(sz => box(0.05, 0.42, 0.05, wd, sx * 0.28, 0.21, sz * 0.25))); return g; };
  const seats = []; for (const [x, z, yaw] of [[tx - 0.95, tz, R2], [tx + 0.95, tz, -R2]]) { put(st, armchair(), x, z, yaw); seats.push([x, z, yaw, SEAT + 0.02]); }
  put(st, group(box(1.5, 0.05, 0.42, mat('#6a3a22', { rough: 0.45, clearcoat: 0.4 }), 0, 0.42, 0), box(1.5, 0.35, 0.04, mat('#6a3a22'), 0, 0.7, -0.2), ...[-0.7, 0.7].map(x => box(0.05, 0.42, 0.38, mat('#4a2814'), x, 0.21, 0))), tx, tz + 0.95, PI); seats.push([tx - 0.4, tz + 0.95, PI, SEAT + 0.02], [tx + 0.4, tz + 0.95, PI, SEAT + 0.02]);
  put(st, teaSet({}), tx - 0.15, tz, 0.3, 0.485, false); put(st, thermos({}), tx + 0.35, tz - 0.12, 0, 0.485, false);
  // bed with a net in the back-left corner, barred window, stand fan, tube light, wall clock
  const bed = put(st, ironBed(o.bamboo ? { net: !!o.net, color: '#c8a45a', sheet: '#d8c49a' } : { net: o.net ?? true, color: '#4a3a2a', sheet: '#e8dcc8' }), -w / 2 + 0.75, -d / 2 + 1.25); bed.scale.x = 1.4;   // o.bamboo: giường tre
  sideWindow(st, -w / 2, 0.9, { night, w: 1.2, h: 1.4, frame: '#5a7a9a', y: 1.6 });
  put(st, standFan({}), -0.6, 1.2, 0.6); tubeLight(st, 0, h - 0.4, -d / 2 + 0.06, 0); const L = lamp('#f4f6ff', o.lamp ?? (night ? 4 : 2), 9, { bulb: false }); L.position.set(0, h - 0.6, 0); st.add(L);
  st.add(at(group(cyl(0.18, 0.18, 0.04, mat('#5a3a22'), 0, 0, 0).rotateX(R2), plane(0.3, 0.3, mat('#ffffff', { map: canvasTex(128, 128, (g, W) => { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2, 20); g.moveTo(W / 2, W / 2); g.lineTo(W - 30, W / 2 + 10); g.stroke(); }), transparent: true }), 0, 0, 0.025)), -0.7, 2.45, -d / 2 + 0.04));
  if (!night) st.add(spot('#fff0d0', 50, { pos: [-w / 2 - 1.5, 3.2, 0.9], target: [0.5, 0, 0.9], angle: 0.6, penumbra: 0.7, dist: 14 }));
  return { sofa: (i = 0) => seats[i % seats.length], seats, bed: [-w / 2 + 0.75, 0.58, -d / 2 + 1.3], tv, table: [tx, 0.49, tz], fan: [-0.6, 1.2], w, d, h };
}

// ================================================================ TRẠM XÁ 1998 (clinic90)
// Three iron beds along the back wall, IV pole by bed 0, wooden bench by the door (front right), window on the left wall.
export function clinic90(st, o = {}) {
  const w = o.w || 8, d = o.d || 7, h = o.h || 3.4, night = o.night ?? isNight(st);
  shell90(st, w, d, h, { wall: o.wall || '#eef0ea', dado: o.dado || '#8ab0c0', dadoH: 1.4, floor: '#b8bcbc', floorTex: tiles('#b8bcbc', 10, [w / 1.2, d / 1.2], 'rgba(0,0,0,.14)'), floorRough: 0.3 });
  const beds = []; for (let i = 0; i < 3; i++) { const x = -2.6 + i * 2.6, z = -d / 2 + 1.1; put(st, ironBed({ net: i !== 0, color: '#5a7a8a' }), x, z); beds.push([x, 0.58, z + 0.05]); }
  const iv = group(cyl(0.015, 0.015, 1.95, mat('#c8ccd4', { metal: 0.6, rough: 0.35 }), 0, 0.98, 0, 8), cyl(0.22, 0.22, 0.03, mat('#3a3e48'), 0, 0.02, 0, 16), rod([-0.15, 1.92, 0], [0.15, 1.92, 0], 0.008, mat('#c8ccd4', { metal: 0.6 })),
    cyl(0.06, 0.06, 0.22, mat('#e8f4f8', { transparent: true, opacity: 0.7, rough: 0.1 }), 0.12, 1.75, 0, 12), wire({ from: [0.12, 1.63, 0], to: [-0.4, 0.7, 0.3], sag: 0.15, r: 0.004, color: '#e8eef2', n: 8 }));
  put(st, iv, beds[0][0] + 0.75, beds[0][2] + 0.1);
  for (let i = 0; i < 3; i++) put(st, group(box(0.4, 0.6, 0.38, mat('#e8e4dc', { rough: 0.6 }), 0, 0.3, 0), box(0.3, 0.02, 0.01, mat('#8a8a8a'), 0, 0.45, 0.2), cyl(0.04, 0.04, 0.12, mat('#f4f4f0'), 0.08, 0.66, 0, 10)), beds[i][0] + 0.72, -d / 2 + 0.3);
  const fan = ceilingFan({ blade: '#c8c8c0' }); fan.position.set(0, h, 0); st.add(fan);
  for (const x of [-2.6, 2.6]) tubeLight(st, x, h - 0.05, 0.2); const L = lamp('#f2f6ff', night ? 6 : 3, 12, { bulb: false }); L.position.set(0, h - 0.6, 0.4); st.add(L);
  sideWindow(st, -w / 2, 0.8, { night, rain: o.rain ?? night, frame: '#8ab0c0' });
  st.add(plane(2.4, 0.5, sign('TRẠM Y TẾ', 2.4, 0.5, '#ffffff', '#b8282a', 110), w / 2 - 0.03, 2.5, 0.0).rotateY(-R2));
  st.add(at(group(box(0.03, 0.4, 0.4, mat('#ffffff'), 0, 0, 0), box(0.035, 0.28, 0.08, mat('#c8282a', { keepSat: true }), 0, 0, 0), box(0.035, 0.08, 0.28, mat('#c8282a', { keepSat: true }), 0, 0, 0)), w / 2 - 0.03, 3.0, 1.5));
  const bench = group(box(1.8, 0.05, 0.4, mat('#7a5a3a', { rough: 0.6 }), 0, 0.44, 0), box(1.8, 0.3, 0.04, mat('#7a5a3a'), 0, 0.7, -0.18), ...[-0.8, 0.8].map(x => box(0.05, 0.44, 0.36, mat('#5a3e26'), x, 0.22, 0)));
  put(st, bench, 1.4, d / 2 - 0.5, PI);
  put(st, group(box(0.9, 2.2, 0.06, mat('#8ab0c0', { rough: 0.6 }), 0, 1.1, 0)), w / 2 - 0.04, d / 2 - 1.3, -R2, 0, false);
  return { bed: (i = 0) => beds[i % 3], beds, side: (i = 0) => [beds[i % 3][0] + 0.75, beds[i % 3][2] + 0.75, PI * 0.85], bench: (i = 0) => [1.0 + (i % 3) * 0.4, d / 2 - 0.5, PI, SEAT + 0.02], fan, iv, w, d, h };
}

// ================================================================ 3.3.0 props for hand actions and Vietnamese homes
// woodStool({ h }) — ghế đẩu gỗ, seat top at h (templates add one under a seated character with nothing to sit on)
export function woodStool(o = {}) { const h = o.h ?? 0.44, m = mat(o.color || '#7a5032', { rough: 0.6 }); const g = group(box(0.34, 0.04, 0.34, m, 0, h - 0.02, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.04, h - 0.04, 0.04, m, sx * 0.13, (h - 0.04) / 2, sz * 0.13)); g.add(box(0.28, 0.03, 0.03, m, 0, 0.12, 0.13), box(0.28, 0.03, 0.03, m, 0, 0.12, -0.13)); return g; }
// basin90({ color }) — chậu nhựa: red/blue plastic basin, rolled lip, rippling water and rising bubbles; g.water
export function basin90(o = {}) { const c = o.color || '#c8343a', m = mat(c, { rough: 0.35, clearcoat: 0.4 }), g = group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.2, 28, 1, true), m); body.position.y = 0.1; g.add(body, cyl(0.24, 0.24, 0.01, m, 0, 0.005, 0, 28), torus(0.34, 0.022, m, 30).rotateX(R2).translateZ(-0.2));
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.32, 28), new THREE.MeshStandardMaterial({ color: '#7ab4d8', transparent: true, opacity: 0.72, roughness: 0.05, metalness: 0.1 })); water.rotation.x = -R2; water.position.y = 0.17; g.add(water); g.water = water;
  water.onBeforeRender = () => { const t = globalThis.E3D_T || 0; water.position.y = 0.17 + Math.sin(t * 3) * 0.004; };
  for (let i = 0; i < 6; i++) { const b = sphere(0.012 + (i % 3) * 0.004, mat('#eef8ff', { transparent: true, opacity: 0.85 }), 0.08 + (i % 2) * 0.03, 0.18, 0.02 * i - 0.04, 8, 6); b.onBeforeRender = () => { const t = (globalThis.E3D_T || 0) * 0.8 + i * 0.37; b.position.y = 0.17 + ((t % 1) * 0.08); }; g.add(b); }
  return g; }
// newspaper90({ open }) — tờ báo
export function newspaper90(o = {}) { const tex = canvasTex(512, 360, (c, W, H) => { c.fillStyle = '#ece6d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '900 54px Nunito'; c.fillText('BÁO MỚI', 24, 62); c.fillRect(24, 76, W - 48, 4); for (let i = 0; i < 9; i++) { c.fillStyle = i % 4 === 0 ? '#555' : '#9a9a9a'; c.fillRect(24 + (i % 2) * 245, 100 + Math.floor(i / 2) * 50, 220, i % 4 === 0 ? 26 : 12); } });
  return group(plane(o.open ? 0.56 : 0.28, 0.38, mat('#ffffff', { map: tex, rough: 0.95, side: THREE.DoubleSide }))); }
// iceCreamBar({ n, melt }) — que kem, n side by side
export function iceCreamBar(o = {}) { const g = group(); for (let i = 0; i < (o.n || 1); i++) { const q = group(rbox(0.05, 0.1, 0.022, 0.014, mat(['#f4e0b0', '#c8783a', '#e8a0b8'][i % 3], { rough: 0.5 }), 0, 0.11, 0), box(0.014, 0.08, 0.007, mat('#e8d0a0'), 0, 0.028, 0)); if (o.melt) q.add(sphere(0.013, mat('#f4e0b0'), 0.017, 0.055, 0.01, 8, 6)); q.position.x = (i - ((o.n || 1) - 1) / 2) * 0.065; g.add(q); } return g; }
// drawerCabinet({ open }) — tủ gỗ có ngăn kéo; g.drawer slides out along +z (set g.drawer.position.z = 0.226 … 0.55); g.slot inside it
export function drawerCabinet(o = {}) { const wood = mat(o.color || '#6a3a22', { map: planks(o.color || '#6a3a22', 5, [1, 1]), rough: 0.45, clearcoat: 0.4 }), dark = mat('#4a2814');
  const g = group(box(0.9, 0.9, 0.45, wood, 0, 0.45, 0), box(0.86, 0.02, 0.02, dark, 0, 0.62, 0.226));
  const dr = group(box(0.8, 0.2, 0.42, wood, 0, 0, -0.2), box(0.82, 0.22, 0.02, wood, 0, 0, 0.01), box(0.14, 0.03, 0.03, mat('#c8a45a', { metal: 0.6 }), 0, 0, 0.035)); dr.position.set(0, 0.74, 0.226); g.add(dr); g.drawer = dr;
  if (o.open) dr.position.z = 0.226 + 0.32; g.slot = [0, 0.78, 0.1]; return g; }

// ================================================================ PHÒNG NGỦ CHUNG CƯ 2026 (bedroom26vn)
// Vietnamese apartment bedroom today: bed with a blanket on the left, study desk + lamp, wardrobe, air-con over a grilled window
// that looks onto tube houses and power lines, a drawer cabinet by the door. b.bedTop (lie), b.sitBed [x, y, z, yaw] (bed edge),
// b.desk, b.chair [x, z, yaw, seatY], b.door, b.drawer (drawerCabinet; slide b.drawer.drawer.position.z), b.drawerAt [x, y, z]
export function bedroom26vn(st, o = {}) {
  const w = o.w || 6.5, d = o.d || 6, h = 3.0, night = o.night ?? isNight(st);
  shell90(st, w, d, h, { wall: o.wall || '#e8e0d0', dado: o.dado || '#d8ccb8', dadoH: 0.12, floor: '#c8a57a', floorTex: planks('#c8a57a', 12, [w / 2.2, d / 2.2]), floorRough: 0.4, ceiling: '#f4f0e8' });
  const view = canvasTex(1024, 512, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); (night ? ['#0e1430', '#24305e', '#3a4070'] : ['#9cc4ee', '#cfe2f4', '#f2ecdc']).forEach((cc, i) => gr.addColorStop(i / 2, cc)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const r = rng(12); let x = 0; while (x < W) { const bw = 60 + r() * 60, bh = H * (0.35 + r() * 0.4); c.fillStyle = night ? '#1a1a30' : ['#e2c86a', '#d89a7a', '#a8c8b0', '#e8dcc0', '#c8a8c8'][(r() * 5) | 0]; c.fillRect(x, H - bh, bw, bh);
      for (let yy = H - bh + 14; yy < H - 20; yy += 34) { c.fillStyle = night ? (r() < 0.5 ? '#ffcf80' : '#2a2a40') : '#3a4a5a'; c.fillRect(x + 10, yy, bw - 20, 14); } x += bw + 2; }
    c.strokeStyle = night ? 'rgba(10,10,20,.9)' : 'rgba(30,30,40,.8)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, 90 + k * 12); c.quadraticCurveTo(W / 2, 150 + k * 16, W, 80 + k * 14); c.stroke(); } });
  const win = group(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshBasicMaterial({ map: view, toneMapped: false, color: new THREE.Color(night ? 0.9 : 1.1, night ? 0.9 : 1.1, night ? 1.0 : 1.1) })));
  const fr = mat('#f4f2ee', { rough: 0.5 }); win.add(box(2.1, 0.06, 0.1, fr, 0, 0.68, 0.02), box(2.1, 0.06, 0.14, fr, 0, -0.68, 0.04), box(0.06, 1.4, 0.1, fr, -1.03, 0, 0.02), box(0.06, 1.4, 0.1, fr, 1.03, 0, 0.02), box(0.04, 1.3, 0.08, fr, 0, 0, 0.02));
  for (let i = 1; i < 8; i++) win.add(box(0.015, 1.3, 0.015, mat('#3a3a40', { metal: 0.5 }), -1 + i * 0.25, 0, 0.09));
  win.position.set(0.6, 1.6, -d / 2 + 0.02); st.add(win);
  st.add(box(0.9, 0.3, 0.22, mat('#f4f4f2', { rough: 0.3 }), 0.6, 2.62, -d / 2 + 0.12), box(0.8, 0.02, 0.02, mat('#c8c8cc'), 0.6, 2.5, -d / 2 + 0.23));
  st.add(box(0.06, 2.2, 1.0, mat(o.curtain || '#6a8aa8', { rough: 0.9 }), -0.5, 1.55, -d / 2 + 0.12), box(0.06, 2.2, 1.0, mat(o.curtain || '#6a8aa8', { rough: 0.9 }), 1.7, 1.55, -d / 2 + 0.12));
  const bx = -w / 2 + 1.0, bz = -0.6, bed = group(box(1.4, 0.32, 2.05, mat('#8a6a4a', { rough: 0.5 }), 0, 0.16, 0), rbox(1.36, 0.16, 1.98, 0.06, mat('#f2eee6', { rough: 0.95 }), 0, 0.4, 0),
    rbox(0.6, 0.12, 0.34, 0.06, mat('#ffffff', { rough: 0.95 }), 0, 0.54, -0.76), box(1.42, 0.8, 0.07, mat('#8a6a4a'), 0, 0.5, -1.04));
  bed.add(rbox(1.38, 0.08, 1.1, 0.04, mat(o.blanket || '#d88a6a', { rough: 0.95 }), 0, 0.52, 0.42)); bed.position.set(bx, 0, bz); st.add(bed); st.add(contactShadow(bed));
  put(st, group(box(1.3, 0.05, 0.6, mat('#e8dcc8', { rough: 0.4 }), 0, 0.75, 0), box(0.05, 0.75, 0.56, mat('#c8b8a0'), -0.62, 0.375, 0), box(0.05, 0.75, 0.56, mat('#c8b8a0'), 0.62, 0.375, 0)), w / 2 - 0.9, -d / 2 + 0.45);
  const L = lamp('#ffd8a0', night ? 2.6 : 1.0, 4); L.position.set(w / 2 - 0.5, 1.15, -d / 2 + 0.4); st.add(L);
  put(st, woodStool({ h: 0.46 }), w / 2 - 0.9, -d / 2 + 1.05);
  put(st, group(box(1.1, 2.1, 0.58, mat('#d8c8a8', { rough: 0.5 }), 0, 1.05, 0), box(0.02, 2.0, 0.02, mat('#9a8a70'), 0, 1.05, 0.3)), w / 2 - 0.35, 0.9, -R2);
  const dc = drawerCabinet({}); put(st, dc, -w / 2 + 1.0, d / 2 - 0.5, PI);
  const fan = standFan({}); put(st, fan, 0.6, 0.9, PI * 0.8);
  const cl = lamp('#fff4e4', night ? 3.0 : 1.2, 8, { bulb: false }); cl.position.set(0, h - 0.4, 0); st.add(cl);
  st.add(box(1.2, 0.04, 0.3, glowMat('#fff6ea', night ? 1.3 : 0.6), 0, h - 0.03, 0));
  return { bedTop: [bx, 0.5, bz + 0.1], lieAt: [bx, 0.5, bz + 0.1], sitBed: [bx + 0.72, 0.42, bz + 0.2, R2], desk: [w / 2 - 0.9, 0.78, -d / 2 + 0.45], chair: [w / 2 - 0.9, -d / 2 + 1.05, PI, 0.46],
    door: [w / 2 - 0.6, 0, d / 2 - 0.4], drawer: dc, drawerAt: [-w / 2 + 1.0, 0.78, d / 2 - 0.75], fan, w, d, h };
}

// ================================================================ ĐƯỜNG ĐẤT NÔNG THÔN 1998 (ruralRoad90)
// Dirt road along x with puddles, rice paddies both sides, bamboo clumps, power poles, tube houses far off.
// o.wet: dark mud and reflective puddles (default on rain/storm moods). r.road [x0, x1, z], r.poles
export function ruralRoad90(st, o = {}) {
  const r = rng(o.seed || 33), wet = o.wet ?? /rain|storm|night/.test(st.moodName || ''), Lx = o.length || 80;
  st.add(ground(220, 140, wet ? '#3a4a2a' : '#5a7a3a', tiles(wet ? '#3a4a2a' : '#5a7a3a', 1, [60, 40], 'rgba(0,0,0,.08)'), { rough: 0.9 }));
  const mud = mat(wet ? '#4a3626' : '#8a6a46', { rough: wet ? 0.35 : 0.95, map: canvasTex(512, 256, (c, W, H) => { c.fillStyle = wet ? '#4a3626' : '#8a6a46'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${wet ? '30,20,10' : '60,40,20'},${0.08 + r() * 0.14})`; c.beginPath(); c.ellipse(r() * W, r() * H, 6 + r() * 26, 3 + r() * 10, 0, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(30,20,10,.35)'; c.lineWidth = 6; for (const y of [H * 0.32, H * 0.68]) { c.beginPath(); c.moveTo(0, y); for (let x = 0; x < W; x += 40) c.lineTo(x, y + Math.sin(x * 0.05) * 6); c.stroke(); } }, [Lx / 8, 1]) });
  const road = plane(Lx, 3.2, mud); road.rotation.x = -Math.PI / 2; road.position.y = 0.012; st.add(road);
  for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.4 + r() * 0.5, 18), new THREE.MeshStandardMaterial({ color: wet ? '#2a3448' : '#6a5a4a', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 })); p.rotation.x = -Math.PI / 2; p.scale.y = 0.5 + r() * 0.4; p.position.set(-Lx / 2 + r() * Lx, 0.016, (r() - 0.5) * 2.4); st.add(p); }
  for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const fx = -Lx / 2 + 8 + k * 14, fz = side * 9; const f = plane(12, 12, mat(k % 2 ? '#6a9a4a' : '#7aa858', { rough: 0.8, map: tiles(k % 2 ? '#6a9a4a' : '#7aa858', 14, [1, 1], 'rgba(40,80,30,.35)') })); f.rotation.x = -Math.PI / 2; f.position.set(fx, 0.02, fz); st.add(f);
    st.add(box(12.2, 0.18, 0.4, mat('#7a5a3a', { rough: 0.95 }), fx, 0.09, side * 3.1)); }
  for (let i = 0; i < 9; i++) { const bx = -Lx / 2 + 5 + i * 9 + r() * 3, bz = (i % 2 ? 1 : -1) * (4.2 + r() * 2), g = group(); for (let k = 0; k < 9; k++) { const a = r() * 6.28, rr = r() * 0.6, hh = 5 + r() * 3; const c = cyl(0.04, 0.05, hh, mat('#6a8a3a', { rough: 0.7 }), Math.cos(a) * rr, hh / 2, Math.sin(a) * rr, 6); c.rotation.z = (r() - 0.5) * 0.25; g.add(c); }
    for (let k = 0; k < 10; k++) { const s2 = sphere(0.7 + r() * 0.6, mat('#4a7a2e', { flat: true, rough: 0.9 }), (r() - 0.5) * 1.6, 4.5 + r() * 2.5, (r() - 0.5) * 1.6, 7, 5); s2.scale.y = 0.6; g.add(s2); } g.position.set(bx, 0, bz); st.add(g); }
  const poles = []; for (let i = 0; i < 6; i++) { const px = -Lx / 2 + 6 + i * 14; const p = group(box(0.18, 7.5, 0.18, mat('#9a968e', { rough: 0.9 }), 0, 3.75, 0), box(1.2, 0.1, 0.1, mat('#8a867e'), 0, 7.0, 0)); p.rotation.z = (r() - 0.5) * 0.08; p.position.set(px, 0, -2.3); st.add(p); poles.push(px); }
  for (let i = 0; i < poles.length - 1; i++) for (let k = 0; k < 3; k++) st.add(wire({ from: [poles[i] - 0.5 + k * 0.5, 7.0, -2.3], to: [poles[i + 1] - 0.5 + k * 0.5, 7.0, -2.3], sag: 0.8, n: 16 }));
  for (let i = 0; i < 6; i++) { const hs = tubeHouse({ w: 3.4, floors: 2, color: ['#e2c86a', '#d89a7a', '#e8dcc0'][i % 3], seed: 70 + i, shop: false, lit: wet }); hs.position.set(-Lx / 2 + 10 + i * 12, 0, -26 - r() * 6); st.add(hs); }
  skyDome(st, { clouds: wet ? 18 : 8 }); if (wet) mirror(st, { w: Lx, d: 3.2, strength: 0.3 });
  return { road: [-Lx / 2, Lx / 2, 0], poles };
}

// 3.3.0 the objects actions imply (act33 ACTION_PROPS): a pen, a food item, a book with pressed flowers; and an open notebook for desks
export function actionProp(kind) {
  if (kind === 'pen') return group(cyl(0.006, 0.006, 0.14, mat('#2a4a9a', { rough: 0.4 }), 0, 0.07, 0, 8), cone(0.006, 0.02, mat('#d8d0c0'), 0, -0.01, 0, 8).rotateX(Math.PI));
  if (kind === 'food') return iceCreamBar({});
  if (kind === 'flowerBook') { const g = notebook90(); for (let i = 0; i < 3; i++) g.add(sphere(0.018, mat('#e0452a', { keepSat: true }), -0.05 + i * 0.05, 0.02, 0.02 * i, 8, 6)); return g; }
  return group();
}
export function notebook90(o = {}) { const g = group(box(0.34, 0.012, 0.24, mat('#f4f0e4', { rough: 0.9 }), 0, 0.006, 0), box(0.006, 0.014, 0.24, mat('#8a8a9a'), 0, 0.007, 0));
  for (let i = 0; i < 6; i++) g.add(box(0.13, 0.002, 0.004, mat('#7a8ac8'), -0.08, 0.013, -0.09 + i * 0.035), box(0.13, 0.002, 0.004, mat('#7a8ac8'), 0.08, 0.013, -0.09 + i * 0.035)); return g; }
