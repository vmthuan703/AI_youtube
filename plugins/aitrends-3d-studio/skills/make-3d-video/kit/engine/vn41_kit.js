// engine/vn41_kit.js (4.1.0): helpers, poses and props first built for the video con_tu_tuong_lai, kept for every video.
//   import * as K from '/engine/vn41_kit.js'; K.usePoses(T) in init. Props: K.PR.<name> (engine/vn41_props.js).
import * as THREE from 'three';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const glow = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; return q; };

// roi mây: thanh mây mảnh, có đốt, hơi cong, dài ~0,7 m; tay cầm ở gốc
export function roiMay(o = {}) {
  const L = o.len || 0.72, g = new THREE.Group(), pts = [0, 0.3, 0.6, 0.85, 1].map(k => new THREE.Vector3(0, -k * L, 0.05 * k * k));
  const c = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(c, 24, 0.012, 8), M('#c9974a')));
  for (let i = 1; i < 8; i++) { const r = mesh(new THREE.TorusGeometry(0.0135, 0.003, 6, 12), M('#7a4f1c')); r.position.copy(c.getPoint(i / 8)); r.rotation.x = Math.PI / 2; g.add(r); }
  g.userData.dynamic = true; return g;
}
// tai nghe chụp tai kiểu quán net 2000s: quai nhựa đen, hai chụp tròn mút. R = bán kính đầu
export function taiNghe(R = 0.3) {
  const g = new THREE.Group(), blk = M('#24222c'), foam = M('#3c3a48', { roughness: 1 });
  g.add(mesh(new THREE.TorusGeometry(R * 1.12, R * 0.06, 10, 40, Math.PI), blk));
  for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(R * 0.36, R * 0.36, R * 0.22, 24), foam, s * R * 1.08, -R * 0.06, 0); c.rotation.z = Math.PI / 2; const p = mesh(new THREE.CylinderGeometry(R * 0.26, R * 0.3, R * 0.14, 24), blk, s * R * 1.22, -R * 0.06, 0); p.rotation.z = Math.PI / 2; g.add(c, p); }
  g.userData.dynamic = true; return g;
}
// đồng hồ điện tử trẻ em (mẫu đồng hồ thể thao bán ở Việt Nam): dây cao su, mặt tròn, vòng sáng
export function dongHo(o = {}) {
  const g = new THREE.Group(), face = new THREE.Group();
  const strap = mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 28), M('#1f4f8a')); strap.rotation.x = Math.PI / 2; g.add(strap);
  face.add(mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.03, 28), M('#16304f')), mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.034, 28), glow(o.c || '#42e8ff', 1.3)));
  const ring = mesh(new THREE.TorusGeometry(0.056, 0.006, 8, 32), glow('#b6f8ff', 1.5), 0, 0.016, 0); ring.rotation.x = Math.PI / 2; face.add(ring);
  face.rotation.x = Math.PI / 2; face.position.z = 0.075; g.add(face); g.userData.dynamic = true; return g;
}
const V = () => new THREE.Vector3();
// gắn đồ theo người mỗi khung (gọi sau pose)
export function wearHead(ch, obj) { ch.updateMatrixWorld(true); const s = ch.parts.skull || ch.parts.head, q = new THREE.Quaternion(); const J = ch.joints(), c = s.getWorldPosition(V()); ch.parts.head.getWorldQuaternion(q); const n = J.neck.clone(); c.sub(n).multiplyScalar(0.94).add(n); obj.position.copy(c); obj.quaternion.copy(q); }
export function wearWrist(ch, obj, cam, side = 'L') { ch.updateMatrixWorld(true); const w = ch.joints()[side].wr.clone(), e = ch.joints()[side].el; w.lerp(e, 0.16); const d = cam.position.clone().sub(w).normalize(); obj.position.copy(w).addScaledVector(d, 0.09); obj.lookAt(cam.position); }
export const headR = (ch) => (ch.parts.skull?.geometry?.parameters?.radius ?? 0.27) * ch.getWorldScale(V()).x;

// viền sáng theo nét vẽ: mỗi tấm vẽ của nhân vật có một tấm sau lưng loang màu cyan
export function rim(st, ch, o = {}) {
  const r0 = st.render, done = new WeakSet();
  const cards = () => { const all = []; st.scene.children.forEach(m => { if (m.isMesh && m.material.alphaTest === 0.04 && m.userData.noDepth) all.push(m); }); const people = []; st.scene.traverse(q => { if (q.userData.inkSpec) people.push(q); }); const i = people.indexOf(ch); return all.slice(i * 6, i * 6 + 6); };
  const tie = () => { for (const c of cards()) { if (done.has(c)) continue; done.add(c);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: null }, sz: { value: new THREE.Vector2(1, 1) }, rad: { value: o.r || 0.055 }, col: { value: new THREE.Color(o.color || '#29d8ff') }, k: { value: o.k ?? 1 } },
      vertexShader: 'varying vec2 vU; uniform vec2 sz; uniform float rad; void main(){ vec2 m = 1.0 + 2.4*rad/sz; vU = (uv-0.5)*m+0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position.xy*m, 0.0, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform sampler2D map; uniform vec2 sz; uniform float rad,k; uniform vec3 col; float a(vec2 u){ return (u.x<0.0||u.y<0.0||u.x>1.0||u.y>1.0)?0.0:texture2D(map,u).a; } void main(){ float s=0.0; for(int i=0;i<20;i++){ float t=float(i)*0.314159; vec2 d=vec2(cos(t),sin(t))/sz; s=max(s,a(vU+d*rad*0.3)); s=max(s,a(vU+d*rad*0.6)*0.55); s=max(s,a(vU+d*rad)*0.25); } gl_FragColor=vec4(col, s*k); }' });
    const h = new THREE.Mesh(c.geometry, mat); h.frustumCulled = false; h.renderOrder = 1; h.userData.noDepth = h.userData.dynamic = true; h.position.z = -0.02; c.add(h);
    h.onBeforeRender = () => { mat.uniforms.map.value = c.material.map; mat.uniforms.sz.value.set(c.scale.x, c.scale.y); }; } };
  st.render = (...a) => { const r = r0(...a); const n = cards().length; tie(); if (n) return r0(...a); return r; };
}
// "mad": brows down, mouth turned down (the stock 'angry' mouth reads as a smile)
import { EXPR } from '/engine/ink37.js';
import { NHIP } from '/engine/nguoi2d_nhip.js';
import { CHUYEN, chuyenCua } from '/engine/nguoi2d_khung.js';
EXPR.mad = { e: 'dot', b: [-0.07, 0.05], m: 'frown' };

// ============================================================ biểu cảm mới (nét mực)
EXPR.meuGia = { e: 'squeeze', b: [0.09, -0.04], m: 'wavy' };                       // mếu giả: nhăn mặt, miệng méo, không nước mắt
EXPR.meuTo = { e: 'closed', b: [0.12, -0.08], m: 'o', tears: 1, sweat: 1 };       // mếu to: há miệng khóc, nước mắt
EXPR.phongMa = { e: 'closed', b: [0.03, 0.01], m: 'o', blush: 1 };                // phồng má thổi (thêm hoiThoi() trước miệng)
EXPR.thienThan = { e: 'happy', b: [0.08, 0.08], m: 'smile', blush: 1 };          // cười thiên thần giả (thêm haoQuang trên đầu)

// ============================================================ động tác (pose + đích tay/chân theo toạ độ thế giới)
// POSES3 lấy lúc chạy (import rig3d sớm gây vòng import): K.usePoses(T) trong init, hoặc tự lấy từ T.POSES3 lần đầu ch.pose
let POSES3 = null; export const usePoses = (T) => { POSES3 = T.POSES3; };
const W3 = (a) => Array.isArray(a) ? new THREE.Vector3(...a) : a.clone();
// ikPose(ch, base, { armL, armR, legL, legR: world [x,y,z] | Vector3 }, { armL: worldPole, ... }) → đặt pose, tay/chân tới điểm đó
export function ikPose(ch, base, tg = {}, poles = {}) {
  ch.pose(base); ch.updateMatrixWorld(true); const B = ch.parts.body, p = { ...base };
  for (const k of ['armL', 'armR', 'legL', 'legR']) if (tg[k]) { const to = B.worldToLocal(W3(tg[k])); p[k] = { to: to.toArray() }; if (poles[k]) p[k].pole = B.worldToLocal(W3(poles[k])).toArray(); }
  ch.pose(p); return p;
}
// đặt hông ngồi đúng điểm thế giới (yaw = hướng mặt). trả base đã dùng
export function seatAt(ch, base, at, yaw) { ch.place(at.x, 0, at.z, yaw); ch.pose(base); ch.updateMatrixWorld(true); const h = ch.parts.pelvis.getWorldPosition(V()); ch.position.y += at.y - h.y; ch.updateMatrixWorld(true); return base; }
const RIDE_ = () => ({ ...POSES3.sit, spine: [14, 0, 0], head: [-10, 0, 0], handL: 'fist', handR: 'fist' });
// đạp xe: người lái trên bicycle90 (bike đã đặt trong cảnh), chân theo bàn đạp quay. o.cad vòng/giây
export function dapXe(ch, bike, t, o = {}) {
  bike.updateMatrixWorld(true); const L = (x, y, z) => bike.localToWorld(new THREE.Vector3(x, y, z)), yaw = bike.rotation.y + Math.PI / 2, a = t * (o.cad ?? 1.1) * Math.PI * 2;
  const RIDE = RIDE_(); seatAt(ch, RIDE, L(bike.seat[0] - 0.02, bike.seat[1] + 0.02, 0), yaw);
  const ped = (s, ph) => L(Math.cos(ph) * 0.15, 0.33 + Math.sin(ph) * 0.15 + 0.03, s * 0.12), fw = L(0.6, 0.9, 0);
  return ikPose(ch, RIDE, { armL: L(0.36, 1.08, -0.25), armR: L(0.36, 1.08, 0.25), legL: ped(-1, a), legR: ped(1, a + Math.PI) }, { legL: fw.clone().setY(fw.y + 0.3).add(L(0, 0, -0.1).sub(L(0, 0, 0))), legR: fw.clone().setY(fw.y + 0.3).add(L(0, 0, 0.1).sub(L(0, 0, 0))) });
}
// ngồi sau baga (xe đạp) hoặc yên sau (xe máy): hai tay ôm eo người lái. rack = 'rack' | 'back'
const PASS_ = () => ({ ...POSES3.sit, spine: [8, 0, 0], legL: [60, 18, 50, 0], legR: [60, 18, 50, 0], handL: 'open', handR: 'open' });
export function ngoiSau(ch, veh, rider, t, o = {}) {
  veh.updateMatrixWorld(true); const PASS = PASS_(), s = veh[o.at || 'rack'] || veh.rack || veh.back, at = veh.localToWorld(new THREE.Vector3(s[0] - 0.04, s[1] + 0.03, 0)); seatAt(ch, PASS, at, veh.rotation.y + Math.PI / 2);
  rider.updateMatrixWorld(true); const c = rider.parts.pelvis.getWorldPosition(V()), side = veh.localToWorld(new THREE.Vector3(0, 0, 1)).sub(veh.localToWorld(new THREE.Vector3())).multiplyScalar(0.16), up = new THREE.Vector3(0, 0.14 + 0.01 * Math.sin(t * 7), 0);
  return ikPose(ch, PASS, { armL: c.clone().sub(side).add(up), armR: c.clone().add(side).add(up) });
}
// lái xe máy cub90: stop 0..1 chống chân trái xuống đất, look 0..1 ngoái đầu ra sau (bên phải)
export function laiCub(ch, cub, t, o = {}) {
  cub.updateMatrixWorld(true); const L = (x, y, z) => cub.localToWorld(new THREE.Vector3(x, y, z)), st = o.stop || 0, lk = o.look || 0;
  const base = { ...POSES3.sit, spine: [8, -lk * 35, 0], head: [-6 + lk * 4, -lk * 70, 0], handL: 'fist', handR: 'fist' };
  seatAt(ch, base, L(cub.seat[0], cub.seat[1] + 0.02, 0), cub.rotation.y + Math.PI / 2);
  const footL = L(0.02, 0.3, -0.2).lerp(L(0.08, 0.02, -0.42), st);
  return ikPose(ch, base, { armL: L(0.5, 1.03, -0.34).lerp(L(0.1, 0.95, -0.2), lk * 0.3), armR: L(0.5, 1.03, 0.34), legL: footL, legR: L(0.02, 0.3, 0.2) }, { legL: L(0.5, 0.8, -0.3), legR: L(0.5, 0.8, 0.3) });
}
// bịt tai co rúm: hai tay ép tai, cúi, khuỵu gối; k 0..1 vào dáng
export const BIT_TAI = () => ({ ...POSES3.stand, y: -0.06, spine: [20, 0, 0], head: [14, 0, 0], armL: [75, 55, 150, 0], armR: [75, 55, 150, 0], handL: 'open', handR: 'open', legL: [18, 8, 34, 0], legR: [14, 8, 30, 0] });
// thổi vào chỗ đau: cúi về điểm đau (world), hai tay đỡ quanh. Dùng với face 'phongMa' + hoiThoi(). from = POSES3.kneel | stand
export function thoi(ch, at, o = {}) { const b = { ...(o.base || POSES3.stand), spine: [o.bend ?? 34, 0, 0], head: [14, 0, 0], handL: 'open', handR: 'open' }; ch.pose(b); ch.updateMatrixWorld(true); const side = new THREE.Vector3(1, 0, 0).applyQuaternion(ch.quaternion).multiplyScalar(0.07), p = W3(at); return ikPose(ch, b, { armL: p.clone().add(side).setY(p.y - 0.03), armR: p.clone().sub(side).setY(p.y - 0.03) }); }
// đếm tiền: tay trái cầm xấp trước ngực, tay phải lật tờ (flick 0..1). Gắn xấp: ch.hold(xapTien(), 'L')
export function demTien(ch, base, t, o = {}) { ch.pose(base); ch.updateMatrixWorld(true); const c = ch.chestWorld(), q = ch.quaternion, f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sx = new THREE.Vector3(1, 0, 0).applyQuaternion(q), fl = 0.5 - 0.5 * Math.cos(t * 7);
  const hL = c.clone().addScaledVector(f, 0.3).addScaledVector(sx, 0.05).add(new THREE.Vector3(0, -0.14, 0)), hR = hL.clone().addScaledVector(sx, -0.08 - 0.04 * fl).add(new THREE.Vector3(0, 0.03 + 0.03 * fl, 0.0));
  return ikPose(ch, { ...base, head: [22, 0, 0], handL: 'grip', handR: 'pinch' }, { armL: hL, armR: hR }); }
// nhấc gối: đứng đầu giường, cúi, tay phải luồn dưới mép gối (r.pillow), a 0..1 = r.liftPillow(a). Tay trái cầm xấp tiền
export function nhacGoi(ch, r, a, o = {}) { r.liftPillow(a); r.pillow.updateMatrixWorld(true); const p = r.pillow.getWorldPosition(V()), b = { ...POSES3.stand, spine: [30, 0, 0], head: [16, 0, 0], legL: [14, 6, 20, 0], legR: [8, 6, 16, 0], handR: 'open', handL: 'grip' };
  ch.pose(b); ch.updateMatrixWorld(true); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(ch.quaternion), c = ch.chestWorld(); return ikPose(ch, b, { armR: p.clone().addScaledVector(f, -0.12).add(new THREE.Vector3(0, 0.05 + a * 0.04, 0)), armL: c.clone().addScaledVector(f, 0.25).add(new THREE.Vector3(0, -0.2, 0)) }); }
// xoay đồng hồ trên cổ tay: tay trái giơ ngang trước ngực, tay phải véo mặt đồng hồ; trả góc xoay (gắn vào dongHo.rotation)
export function xoayDongHo(ch, base, t, o = {}) { const spin = Math.sin(t * (o.speed ?? 5)) * 0.6, b = { ...base, armL: [72, -18, 105, 0], handL: 'open', head: [16, -8, 0] }; ch.pose(b); ch.updateMatrixWorld(true); const J = ch.joints().L, w = J.wr.clone().lerp(J.el, 0.18), up = new THREE.Vector3(0, 0.05, 0);
  ikPose(ch, { ...b, handR: 'pinch' }, { armR: w.add(up).add(new THREE.Vector3(Math.cos(spin) * 0.03, 0, Math.sin(spin) * 0.03).applyQuaternion(ch.quaternion)) }); return spin; }
// lắc đầu: body3 'shake' của engine trên một pose bất kỳ (T truyền vào). k = độ mạnh
export const lacDau = (T, pose, t, k = 1, t0 = 0) => T.body3(typeof pose === 'string' ? T.POSES3[pose] : pose, t, 'shake', k, { t0 });
// ngồi xếp bằng trên chiếu (mâm cơm bếp2006): hông ở mặt chiếu, hai bàn chân bắt chéo dưới đùi, không chạm mâm.
// at = [x, z, yaw, floorY] (bep2006 seats), trả pose. hands: 'lap' | 'eat' (tay phải cầm đũa trước ngực)
export function xepBang(ch, at, o = {}) { const base = { ...POSES3.sitFloor, spine: [4, 0, 0], legL: [70, 45, 140, 0], legR: [70, 45, 140, 0], armL: [20, 10, 60, 0], armR: [20, 10, 60, 0] };
  seatAt(ch, base, new THREE.Vector3(at[0], (at[3] ?? 0) + 0.12, at[1]), at[2]); ch.updateMatrixWorld(true); const q = ch.quaternion, f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sx = new THREE.Vector3(1, 0, 0).applyQuaternion(q), h = ch.parts.pelvis.getWorldPosition(V()), fy = (at[3] ?? 0) + 0.06;
  const foot = (s) => h.clone().addScaledVector(f, 0.2).addScaledVector(sx, -s * 0.12).setY(fy), knee = (s) => h.clone().addScaledVector(f, 0.3).addScaledVector(sx, s * 0.6).setY(fy);
  const c = ch.chestWorld(), tg = { legL: foot(1), legR: foot(-1) }; if (o.hands === 'eat') { tg.armL = c.clone().addScaledVector(f, 0.28).addScaledVector(sx, 0.08).add(new THREE.Vector3(0, -0.12, 0)); tg.armR = c.clone().addScaledVector(f, 0.3).addScaledVector(sx, -0.08).add(new THREE.Vector3(0, -0.05, 0)); } else { tg.armL = h.clone().addScaledVector(f, 0.22).addScaledVector(sx, 0.12).setY(h.y + 0.12); tg.armR = h.clone().addScaledVector(f, 0.22).addScaledVector(sx, -0.12).setY(h.y + 0.12); }
  return ikPose(ch, base, tg, { legL: knee(1), legR: knee(-1) }); }
export * as PR from './vn41_props.js';

// ============================================================ G1 (fix 2026-12-04): nằm trên giường phòng ngủ (phongNgu2006 và mọi set có pillowAt + lieAt)
// namGiuong(ch, set, how, o) → pose đã đặt. how: 'back' (ngửa, mặt quay ra phòng) | 'side' (nghiêng, mặt ra phòng) | 'prone' (úp mặt vào gối) | 'chin' (úp, cằm trên gối, mặt ngẩng nghiêng ra phòng).
// Đầu luôn trên gối ở ĐẦU giường (pillowAt), thân dọc nệm về phía chân giường, không xuyên thành giường. Gọi mỗi khung (sau đó ch.face).
// o.head [x,y,z] độ quay đầu thêm (mặc định quay mặt về phía phòng +x để camera thường thấy mặt), o.out hướng mặt nghiêng (+1 ra phòng, -1 vào tường),
// o.dx dịch ngang trên nệm (m, + ra mép phòng), o.arms 'side' | 'pillow' (ôm gối) | 'chest' | 'chin' (hai tay đỡ cằm), o.knees độ co gối (nghiêng), o.breathe (t) thở nhẹ
export function namGiuong(ch, set, how = 'back', o = {}) {
  const P = set.pillowAt, L = set.lieAt || set.bed, top = (L[1] ?? 0.5) - 0.02, hp = new THREE.Vector3(P[0] + (o.dx || 0), 0, P[2]);
  const foot = new THREE.Vector3(L[0] + (o.dx || 0), 0, L[2]), U = hp.clone().sub(foot).setY(0).normalize(), out = o.out ?? 1, side = new THREE.Vector3(-U.z, 0, U.x).multiplyScalar(out);
  const up = new THREE.Vector3(0, 1, 0), tilt = (o.tilt ?? 10) * Math.PI / 180, Uw = U.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(up, Math.sin(tilt)).normalize();
  const pr = how === 'prone' || how === 'chin'; let F = how === 'chin' ? side.clone().addScaledVector(up, -0.55) : pr ? up.clone().negate() : how === 'side' ? side.clone() : up.clone(); F.addScaledVector(Uw, -F.dot(Uw)).normalize();
  const X = new THREE.Vector3().crossVectors(Uw, F), m = new THREE.Matrix4().makeBasis(X, Uw, F), e = new THREE.Euler().setFromRotationMatrix(m, 'YXZ'), D = 180 / Math.PI;
  const b = (o.breathe != null ? Math.sin(o.breathe * 1.6) * 1.5 : 0), kn = o.knees ?? 38;
  const legs = how === 'side' ? { legL: [kn, 4, kn * 1.4, 0], legR: [kn * 0.7, 2, kn * 1.1, 0] } : pr ? { legL: [0, 5, 14, 0], legR: [0, 5, 6, 0] } : { legL: [2, 5, 6, 0], legR: [6, 4, 12, 0] };
  const hd = o.head || (how === 'back' ? [-8, 38 * out, 0] : how === 'side' ? [-6, 0, 0] : how === 'chin' ? [-18, 0, 0] : [-38, 0, 0]);
  const base = { ...POSES3.lie, y: 0, hips: [e.x * D, e.y * D, e.z * D], spine: [b, 0, 0], head: hd, ...legs, handL: 'relaxed', handR: 'relaxed' };
  ch.rotation.set(0, 0, 0); ch.position.set(0, 0, 0); ch.pose(base); ch.updateMatrixWorld(true);
  const r = headR(ch), J = ch.joints(), hc = J.head.clone(), want = new THREE.Vector3(hp.x, P[1] + 0.125 + r * (pr ? 0.55 : 0.7), hp.z).addScaledVector(U, -0.04);
  ch.position.add(want.sub(hc)); ch.updateMatrixWorld(true);
  const pv = ch.parts.pelvis.getWorldPosition(V()), lift = top + 0.09 - pv.y; if (lift > 0) { ch.position.y += lift; ch.updateMatrixWorld(true); }
  const c = ch.chestWorld(), pw = new THREE.Vector3(hp.x, P[1] + 0.1, hp.z), tg = {}, arms = o.arms || (how === 'chin' ? 'chin' : pr ? 'pillow' : how === 'side' ? 'chest' : 'side');
  if (arms === 'pillow') { tg.armL = pw.clone().addScaledVector(X, 0.2).addScaledVector(U, -0.05); tg.armR = pw.clone().addScaledVector(X, -0.2).addScaledVector(U, -0.05); }
  else if (arms === 'chin') { const u = pw.clone().addScaledVector(U, -0.13).setY(P[1] + 0.16); tg.armL = u.clone().addScaledVector(X, 0.09); tg.armR = u.clone().addScaledVector(X, -0.09); }
  else if (arms === 'chest') { const fr = c.clone().addScaledVector(F, 0.16).setY(top + 0.08); tg.armL = fr.clone().addScaledVector(U, 0.12); tg.armR = fr.clone().addScaledVector(U, -0.1); }
  else { const pl = ch.parts.pelvis.getWorldPosition(V()); tg.armL = pl.clone().addScaledVector(X, 0.24).setY(top + 0.05); tg.armR = pl.clone().addScaledVector(X, -0.24).setY(top + 0.05); }
  return ikPose(ch, base, tg);
}
// camera đọc được mặt người nằm (đầu quay ra phòng): đứng ở lối giữa giường và tủ, ngang đầu giường, nhìn dọc thân về phía chân giường.
// Người ngồi mép giường (BED2, giữa giường) không che đầu. kind 'close' | 'med' | 'wide' → { pos, look, fov } dùng thẳng trong T.dolly. o.out như namGiuong
// 5.3.0 kind 'ngang' (2D people: use this one): level with the bed, straight from its open side, the sleeper lies across the frame. o.doc 0 = head .. 1 = feet (0.45), o.xa distance (3), o.fov (31), o.cao height of the aim (0.86)
export function camGiuong(set, kind = 'med', o = {}) { const P = set.pillowAt, L = set.lieAt, U = new THREE.Vector3(P[0] - L[0], 0, P[2] - L[2]).normalize(), S = new THREE.Vector3(-U.z, 0, U.x).multiplyScalar(o.out ?? 1);
  if (kind === 'ngang') { const a = new THREE.Vector3(P[0], 0, P[2]).addScaledVector(U, -1.6 * (o.doc ?? 0.45)).setY((L[1] ?? 0.5) - 0.5 + (o.cao ?? 0.86)); return { pos: a.clone().addScaledVector(S, o.xa ?? 3).setY(a.y + 0.14).toArray(), look: a.toArray(), fov: o.fov ?? 31 }; }
  const d = { close: [1.0, 0.05, 1.0, 30, 0.15], med: [2.0, 0.6, 1.45, 44, 0.55], wide: [2.5, 1.3, 1.65, 42, 0.5] }[kind], h = new THREE.Vector3(P[0], 0.62, P[2]), mid = h.clone().lerp(new THREE.Vector3(L[0], 0.6, L[2]), d[4]);
  const pos = h.clone().addScaledVector(S, d[0]).addScaledVector(U, -d[1]).setY(d[2]); return { pos: pos.toArray(), look: mid.toArray(), fov: d[3] }; }
// ============================================================ 5.4.0 KHUNG MẪU (the approved frames of the 2D people, engine/nguoi2d_khung.js)
// vaoKhung(ch, ten, o): puts a person into an approved frame. ten: xom | voRau | bet | boGoi | xepBang | ngoiGhe | quy | guc | om | be. Call it every frame before face().
//   o.voi = the other person of om / be (a child: it is drawn inside this frame, place it at the same spot), o.mat = { ex, kh } the child's face, o.lat -1 | 1 = which way the drawing looks on screen,
//   o.chanTran bare feet, o.t seconds (breathing)
// camKhung(ch, o): the camera that belongs to it, level with the body: o.goc degrees from the front (50; + = the person looks to screen right), o.xa metres (4), o.fov (26), o.cao height of the aim, o.lech [side, up] moves the person off the centre
const XEPB = { y: -0.56, spine: [4, 0, 0], legL: [86, 34, 150, 0], legR: [86, 34, 150, 0], armL: [28, 8, 60, 0], armR: [28, 8, 60, 0] }, KH_DANG = { xom: 'crouch', voRau: 'crouch', bet: 'sitFloor', boGoi: 'hugKnees', xepBang: XEPB, ngoiGhe: 'sit', quy: 'kneelBoth', guc: 'kneelBoth', om: 'stand', be: XEPB };
export function vaoKhung(ch, ten, o = {}) { const d = KH_DANG[ten]; if (!d) throw new Error('vaoKhung: no frame ' + ten + ' (' + Object.keys(KH_DANG).join(', ') + ')'); const b = typeof d === 'string' ? POSES3[d] : { ...POSES3.stand, ...d }; ch.pose({ ...b, spine: [(b.spine?.[0] || 0) + Math.sin((o.t || 0) * 1.7) * 0.6, 0, 0] });
  ch.userData.khung = { ten, voi: o.voi, mat: o.mat, lat: o.lat, chanTran: o.chanTran }; if (ten === 'ngoiGhe') ch.userData.seated = true; if (o.voi) { o.voi.pose(POSES3.stand); o.voi.userData.noSupportCheck = true; } return ch; }
// 5.5.0 dongTac(st, ch, ten, t, o): the same frames WITH the way in and out. ten: xom | voRau | boGoi | ngoiGhe | quy | xepBang | bet. Place ch where it SITS (as for vaoKhung) and call this every frame before face():
//   standing until o.xuong (s, default 0.4), then down (1.3–1.9 s); up again from o.len (s; leave it out to stay). o.bat = 'ngoi' starts already in the pose. o.ghe = seat height in metres (ngoiGhe, 0.4). o.nhanh speeds it up (1), o.lat as in vaoKhung. Returns { k: 0 standing … 1 in the pose, xong: end of the last move }
// Film it with ONE camera: K.camDongTac(ch, ten, o) once in init after placing (o as in camKhung + o.ghe). The sandals stay off the whole time for quy and xepBang: pass chanTran: false to keep them on
const lech = (v, i) => (Array.isArray(v) ? v[i] : 0) || 0, tron = (a, b, k) => { const r = {}; for (const n of ['y', 'spine', 'head', 'armL', 'armR', 'legL', 'legR']) r[n] = n === 'y' ? (a.y || 0) * (1 - k) + (b.y || 0) * k : [0, 1, 2, 3].map((i) => lech(a[n], i) * (1 - k) + lech(b[n], i) * k); return r; };
export function dongTac(st, ch, ten, t, o = {}) { const c = CHUYEN[ten]; if (!c) throw new Error('dongTac: no way into ' + ten + ' (' + Object.keys(CHUYEN).join(', ') + '); cut into that frame with vaoKhung'); const n = NHIP[c.nhip], v = 60 * (o.nhanh || 1), kenh = (m, s) => { const L = m.cao.length - 1, x = Math.max(0, Math.min(L, s * v)), i = Math.min(L - 1, Math.floor(x)), u = x - i, r = {}; for (const q in m) r[q] = m[q][i] * (1 - u) + m[q][i + 1] * u; return r; };
  const t0 = o.bat === 'ngoi' ? -99 : o.xuong ?? 0.4, a = o.len != null && t >= o.len ? kenh(n.len, t - o.len) : kenh(n.xuong, t - t0), k = Math.max(0, Math.min(1, a.cao)), D = KH_DANG[ten], dich = typeof D === 'string' ? POSES3[D] : { ...POSES3.stand, ...D };
  const g = ch.userData.choNgoi ||= ch.position.clone(); ch.position.copy(g); ch.updateMatrixWorld(true); const bat = { ...tron(POSES3.stand, dich, k) }; if (ten === 'ngoiGhe') bat.y = -k * 0.2; ch.pose(bat); ch.userData.seated = ten === 'ngoiGhe' && k > 0.97 && false;
  const J = ch.joints(), sp = ch.userData.inkSpec, um = J.k * sp.nvUnit, fw = new THREE.Vector3(0, 0, 1).applyQuaternion(ch.getWorldQuaternion(new THREE.Quaternion())), r = new THREE.Vector3(1, 0, 0).applyQuaternion(st.camera.getWorldQuaternion(new THREE.Quaternion())), fl = o.lat ?? (fw.dot(r) >= 0 ? 1 : -1), den = { ten, a }, gheCao = ten === 'ngoiGhe' ? (o.ghe ?? 0.4) / um + 12 : undefined;
  const q = chuyenCua({ d: sp.nv2.dui, o: sp.nv2.ong, C: { lung: [0], cao: sp.nv2.cao }, p: { den, gheCao, t } }); ch.position.addScaledVector(r.setY(0).normalize(), q.hip * um * fl); ch.updateMatrixWorld(true);
  ch.userData.khung = { ten: 'chuyen', den, gheCao, lat: fl, tayNghi: 1, chanTran: o.chanTran }; return { k, xong: (o.len != null ? o.len + (n.len.cao.length - 1) / v : t0 + (n.xuong.cao.length - 1) / v) }; }
export function camDongTac(ch, ten, o = {}) { ch.updateMatrixWorld(true); const sp = ch.userData.inkSpec, p = ch.getWorldPosition(new THREE.Vector3()), um = ch.joints().k * sp.nvUnit, cao = (sp.nv2.dui + sp.nv2.ong + 760) * um; return camKhung(ch, { xa: cao * 3.1, fov: 27, cao: cao * 0.46, ...o }); }
export function camKhung(ch, o = {}) { ch.updateMatrixWorld(true); const J = ch.joints(), q = ch.getWorldQuaternion(new THREE.Quaternion()), f = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -(o.goc ?? 50) / 57.3);
  const a = J.pelvis.clone().setY(J.floor + (o.cao ?? Math.max(0.5, (J.pelvis.y - J.floor) * 0.6 + 0.35))), r = new THREE.Vector3(f.z, 0, -f.x); if (o.lech) a.addScaledVector(r, -o.lech[0]).add(new THREE.Vector3(0, -(o.lech[1] || 0), 0)); return { pos: a.clone().addScaledVector(f, o.xa ?? 4).setY(a.y + 0.12).toArray(), look: a.toArray(), fov: o.fov ?? 26 }; }

// quạt cây không che mặt: ẩn quạt cây có sẵn của set (quanh set.fan) và dựng quạt cây quay ở chỗ an toàn (phongNgu2006: góc tường phía chân giường)
// quatDung(T, st, set, { at: [x, z], yaw, keep }) → quạt (spin tự chạy). QUAT_AN_TOAN = chỗ mặc định
export const QUAT_AN_TOAN = { phongNgu2006: [-1.95, 0.45, 2.75] };
export function quatDung(T, st, set, o = {}) { const F = set.fan; if (F && !o.keep) { const c = new THREE.Vector3(F[0], 0.7, F[2]), bb = new THREE.Box3(), sz = V();
    set.root?.traverse(m => { if (!m.isMesh || m.name === 'solid') return; bb.setFromObject(m); bb.getSize(sz); const ct = bb.getCenter(V()); if (sz.x < 0.7 && sz.z < 0.7 && sz.y < 1.6 && Math.hypot(ct.x - c.x, ct.z - c.z) < 0.4) m.visible = false; }); }
  const at = o.at || QUAT_AN_TOAN.phongNgu2006, f = T.W.standFan({ color: o.color || '#3a6a9a' }); f.position.set(at[0], 0, at[1]); f.rotation.y = o.yaw ?? at[2] ?? 0; st.add(f); return f; }

// ============================================================ G2 (fix 2026-12-04): camera theo xe đạp ngang tầm mắt, 3/4 phía trước
// camXe(cam, bike, t, o): đặt camera đi cùng xe (bike đã đặt + đã gọi dapXe/ngoiSau trong khung này). Khung lấy đủ người lái + người ngồi baga, không cắt mép.
// o.ang độ lệch khỏi hướng xe chạy (62°; 0 = chính diện, 90 = ngang), o.side +1 phía phải xe (bike local +z) | -1, o.dist (4.8 có người sau / 4.0), o.h cao camera (1.3),
// o.fov (32), o.pass true khi có người ngồi sau (tâm khung lùi về baga), o.arc độ xoay thêm cả shot (8°), o.dur thời lượng (cho arc). Trả { pos, look }
export function camXe(cam, bike, t, o = {}) { bike.updateMatrixWorld(true); const W = (x, y, z) => bike.localToWorld(new THREE.Vector3(x, y, z)), g = bike.position.y, sd = o.side ?? 1, pass = o.pass ?? true;
  const a = ((o.ang ?? 62) + (o.arc ?? 8) * Math.min(1, t / (o.dur || 3))) * Math.PI / 180, d = o.dist ?? (pass ? 4.8 : 4.0), c = W(pass ? -0.18 : 0.05, 0, 0), f = W(1, 0, 0).sub(W(0, 0, 0)).normalize(), s = W(0, 0, 1).sub(W(0, 0, 0)).normalize();
  const pos = c.clone().addScaledVector(f, Math.cos(a) * d).addScaledVector(s, Math.sin(a) * d * sd).setY(g + (o.h ?? 1.3)), look = c.clone().setY(g + (o.lookY ?? 1.0));
  cam.position.copy(pos); cam.lookAt(look); if (cam.fov !== (o.fov ?? 32)) { cam.fov = o.fov ?? 32; cam.updateProjectionMatrix(); } return { pos, look }; }
// ngồi sau baga đung đưa chân (trẻ con ngồi dạng chân hai bên): như ngoiSau, chân vung so le. o.swing độ (22), o.rate (5)
export function ngoiSauDung(ch, veh, rider, t, o = {}) { const p = ngoiSau(ch, veh, rider, t, o), k = o.swing ?? 22, w = t * (o.rate ?? 5), q = { ...p, legL: [58 + Math.sin(w) * k * 0.4, 20, 52 + Math.sin(w) * k, 0], legR: [58 - Math.sin(w) * k * 0.4, 20, 52 - Math.sin(w) * k, 0] }; ch.pose(q); return q; }

// ============================================================ G4 (fix 2026-12-04): tay rút tờ tiền từ túi quần (và cất vào: chạy k ngược)
// rutTien(ch, base, k, o): k 0 tay trong túi quần, 1 tờ tiền giơ trước ngực. o.note = PR.tienCam() (đã st.add) đặt theo tay, hiện khi tay ra khỏi túi.
// o.side 'R' | 'L', o.cam (camera) để tờ tiền quay mặt số về camera, o.up độ cao giơ (0 ngực, 0.25 ngang mặt). Trả pose
export function rutTien(ch, base, k, o = {}) { const sd = o.side || 'R', sg = sd === 'R' ? -1 : 1; ch.pose(base); ch.updateMatrixWorld(true); const q = ch.quaternion, f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sx = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const pv = ch.parts.pelvis.getWorldPosition(V()), pocket = pv.clone().addScaledVector(sx, sg * 0.17).addScaledVector(f, 0.05).add(new THREE.Vector3(0, -0.07, 0)), show = ch.chestWorld().addScaledVector(f, 0.3).addScaledVector(sx, sg * 0.06).add(new THREE.Vector3(0, -0.08 + (o.up || 0), 0));
  const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, out = pocket.clone().addScaledVector(f, 0.12 * Math.sin(Math.PI * Math.min(1, k * 1.4))), hand = out.lerp(show, e);
  const p = ikPose(ch, { ...base, ['hand' + sd]: k < 0.1 ? 'relaxed' : 'pinch', head: [12 + 10 * (1 - e), 0, 0] }, { ['arm' + sd]: hand });
  if (o.note) { const n = o.note; ch.updateMatrixWorld(true); const h = ch.handWorld(sd); n.visible = k > 0.14; n.position.copy(h).addScaledVector(f, 0.02).add(new THREE.Vector3(0, 0.03, 0)); if (o.cam) n.lookAt(o.cam.position); else n.quaternion.copy(q); n.scale.setScalar(Math.min(1, 0.4 + k * 1.2)); }
  return p; }

// ============================================================ fix round B (2026-12-04): màn hình CRT có nhân vật game phẳng + holo gắn trên người nhân vật
// crtNhanVat({ s, w, h, y0 }) → group (mặt màn hình nhìn +z local, gốc ở tâm màn). Nhân vật cao ~1,1 m * s, chân ở y0 (local). grp.anchor = nơi gắn holo (add holo làm con, holo cùng s).
// grp.update(t): nền game + nhân vật thở nhẹ. Holo (giáp, cánh) là con của group nên luôn nằm trên người nhân vật.
export function crtNhanVat(o = {}) {
  const s = o.s ?? 0.28, w = o.w ?? 0.5, h = o.h ?? 0.38, y0 = o.y0 ?? -0.16, W = 640, H = Math.round(640 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const pm = W / w, P = (ux, uy) => [W / 2 + ux * s * pm, H / 2 - (y0 + uy * s) * pm], R = (a) => a * s * pm;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), bez = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.03), new THREE.MeshStandardMaterial({ color: '#18181e' })); bez.position.z = -0.018;
  const grp = new THREE.Group(); grp.add(bez, face); grp.userData.dynamic = true; grp.anchor = new THREE.Vector3(0, y0, 0.03);
  const rc = (x0, ya, x1, yb, c) => { const a = P(x0, yb), b = P(x1, ya); g.fillStyle = c; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }, ci = (x, y, r, c) => { const a = P(x, y); g.fillStyle = c; g.beginPath(); g.arc(a[0], a[1], R(r), 0, 7); g.fill(); };
  grp.update = (t = 0) => { const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1a0f3a'); sk.addColorStop(0.6, '#4a2a6e'); sk.addColorStop(1, '#14222e'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,240,200,${0.25 + 0.3 * Math.abs(Math.sin(t * 2 + i))})`; g.fillRect((i * 97) % W, (i * 53) % (H * 0.55), 3, 3); }
    g.fillStyle = '#1c3a32'; g.fillRect(0, H * 0.84, W, H * 0.16); const sh = P(0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(sh[0], sh[1], R(0.2), R(0.04), 0, 0, 7); g.fill();
    const b = Math.sin(t * 3) * 0.006; g.save(); g.translate(0, -b * s * pm * 4);
    rc(-0.115, 0.05, -0.03, 0.38, '#2a3a6a'); rc(0.03, 0.05, 0.115, 0.38, '#2a3a6a'); rc(-0.14, 0, -0.02, 0.08, '#3a2a20'); rc(0.02, 0, 0.14, 0.08, '#3a2a20');
    rc(-0.16, 0.36, 0.16, 0.84, '#3a5ab0'); rc(-0.16, 0.48, 0.16, 0.54, '#7a5a24'); rc(-0.25, 0.5, -0.16, 0.82, '#3a5ab0'); rc(0.16, 0.5, 0.25, 0.82, '#3a5ab0'); ci(-0.205, 0.48, 0.035, '#f0c9a0'); ci(0.205, 0.48, 0.035, '#f0c9a0');
    ci(0, 0.94, 0.1, '#f0c9a0'); g.fillStyle = '#2a1a14'; const hp = P(0, 0.94); g.beginPath(); g.arc(hp[0], hp[1], R(0.108), Math.PI, 0); g.fill(); ci(-0.035, 0.935, 0.012, '#222'); ci(0.035, 0.935, 0.012, '#222'); g.restore();
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1); tex.needsUpdate = true; };
  grp.update(0); return grp;
}

// ---- fix round K (2026-12-04)
// khung chat kiểu cũ ~2006 (hư cấu, tiếng Việt đủ dấu) vẽ lên mặt màn hình. chatCu2006({ w, h }) → mesh (mặt nhìn +z local).
// mesh.update({ n 0..3, typed 0..1 (dòng cuối gõ dần), hl 0..1 (tô vàng dòng cuối) }): chỉ vẽ lại khi trạng thái đổi.
export const CHAT_CU = [['Khách', 'Nick đẹp quá, anh trả giá cao.'], ['Khách', 'Bán gấp đi em.'], ['Khách', 'Đưa mật khẩu trước đi, anh chuyển tiền liền.']];
export function chatCu2006(o = {}) {
  const w = o.w ?? 0.335, h = o.h ?? 0.262, W = 800, H = Math.round(800 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.dynamic = true;
  const F = (px, wt = 700) => `${wt} ${px}px Tahoma, "Segoe UI", Arial, sans-serif`;
  const wrap = (s, maxW) => { const out = []; let cur = ''; for (const wd of s.split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > maxW && cur) { out.push(cur); cur = wd; } else cur = tr; } if (cur) out.push(cur); return out; };
  let key = '';
  mesh.update = (q = {}) => { const n = q.n ?? 2, ty = q.typed ?? 1, hl = q.hl ?? 0, k = `${n}|${Math.round(ty * 60)}|${Math.round(hl * 10)}`; if (k === key) return; key = k;
    g.fillStyle = '#3a6ea5'; g.fillRect(0, 0, W, H);                                          // desktop
    const x0 = W * 0.03, y0 = H * 0.03, ww = W * 0.94, wh = H * 0.94; g.fillStyle = '#d4d0c8'; g.fillRect(x0, y0, ww, wh);
    const tb = g.createLinearGradient(x0, 0, x0 + ww, 0); tb.addColorStop(0, '#0a246a'); tb.addColorStop(1, '#a6caf0'); g.fillStyle = tb; g.fillRect(x0 + 4, y0 + 4, ww - 8, H * 0.085);
    g.fillStyle = '#fff'; g.font = F(H * 0.05); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Chat Vui — Khách', x0 + 18, y0 + 4 + H * 0.043);
    for (let i = 0; i < 3; i++) { const bx = x0 + ww - 16 - (3 - i) * H * 0.07; g.fillStyle = '#d4d0c8'; g.fillRect(bx, y0 + 10, H * 0.06, H * 0.06); g.fillStyle = '#000'; g.font = F(H * 0.045, 900); g.textAlign = 'center'; g.fillText(['_', '□', '×'][i], bx + H * 0.03, y0 + 10 + H * 0.032); }
    g.textAlign = 'left'; g.fillStyle = '#000'; g.font = F(H * 0.038, 400); g.fillText('Tệp    Sửa    Xem    Bạn bè    Trợ giúp', x0 + 16, y0 + H * 0.125);
    const mx = x0 + 12, my = y0 + H * 0.16, mw = ww - 24, mh = wh * 0.6; g.fillStyle = '#fff'; g.fillRect(mx, my, mw, mh); g.strokeStyle = '#808080'; g.lineWidth = 3; g.strokeRect(mx, my, mw, mh);
    const fs = H * 0.052; let y = my + fs * 1.1;
    for (let i = 0; i < Math.min(n, 3); i++) { const [who, s0] = CHAT_CU[i], last = i === n - 1 && n === 3, s = last ? s0.slice(0, Math.round(s0.length * ty)) : s0;
      g.font = F(fs, 700); const lab = who + ': ', lw = g.measureText(lab).width; g.font = F(fs, 400); const ls = wrap(s, mw - 30 - lw);
      if (last && hl > 0) { g.fillStyle = `rgba(255,230,90,${0.85 * hl})`; g.fillRect(mx + 6, y - fs * 0.72, mw - 12, fs * 1.25 * Math.max(1, ls.length) + fs * 0.2); }
      g.fillStyle = '#c00000'; g.font = F(fs, 700); g.fillText(lab, mx + 14, y); g.fillStyle = '#000'; g.font = F(fs, 400);
      ls.forEach((l, j) => g.fillText(l, mx + 14 + lw, y + j * fs * 1.25)); y += fs * 1.25 * Math.max(1, ls.length) + fs * 0.45; }
    const iy = my + mh + H * 0.03, ih = wh - (iy - y0) - H * 0.07; g.fillStyle = '#fff'; g.fillRect(mx, iy, mw * 0.76, ih); g.strokeRect(mx, iy, mw * 0.76, ih);
    g.fillStyle = '#d4d0c8'; g.fillRect(mx + mw * 0.79, iy, mw * 0.21, ih); g.strokeStyle = '#404040'; g.strokeRect(mx + mw * 0.79, iy, mw * 0.21, ih); g.fillStyle = '#000'; g.font = F(H * 0.05, 700); g.textAlign = 'center'; g.fillText('Gửi', mx + mw * 0.895, iy + ih / 2);
    g.textAlign = 'left'; g.font = F(H * 0.034, 400); g.fillStyle = '#202020'; g.fillText('Đang trò chuyện với: Khách', x0 + 14, y0 + wh - H * 0.03);
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let yy = 0; yy < H; yy += 4) g.fillRect(0, yy, W, 1); tex.needsUpdate = true; };
  mesh.update({ n: 2 }); return mesh;
}
// đặt bàn chân xuống sàn (y floor) sau khi pose: kéo cẳng chân bằng ik, không đổi gì khác. Gọi sau ch.pose(base).
export function chanXuongSan(ch, base, floor = 0) { ch.pose(base); ch.updateMatrixWorld(true); const f = ch.parts.feet, arr = Array.isArray(f) ? f : f ? [f.L || f.l || f[0], f.R || f.r || f[1]] : [];
  const tg = {}; ['legL', 'legR'].forEach((k, i) => { const o = arr[i]; if (!o) return; const bb = new THREE.Box3().setFromObject(o), p = o.getWorldPosition(new THREE.Vector3()); p.y -= bb.min.y - floor; tg[k] = p; });
  return ikPose(ch, base, tg); }

// keoGoi({ s }) → viên kẹo bọc giấy (thân kẹo vàng, giấy gói đỏ sọc trắng xoắn hai đầu), dài ~0,15 m ở s 1, dọc trục x local.
// .update(split 0..1): bẻ đôi ở giữa, hai nửa tách ra (lộ mặt gãy màu kẹo). .halves = [trái, phải]
export function keoGoi(o = {}) { const s = o.s || 1, g = new THREE.Group(), wrap = new THREE.MeshStandardMaterial({ color: '#d8262e', roughness: 0.35, metalness: 0.15 }), stripe = new THREE.MeshStandardMaterial({ color: '#fff6e8', roughness: 0.4 }), core = new THREE.MeshStandardMaterial({ color: '#ffd04a', roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.2 });
  const halves = [-1, 1].map((d) => { const h = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.036, 20), wrap); body.rotation.z = Math.PI / 2; body.position.x = d * 0.018; h.add(body);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 12), wrap); cap.scale.set(0.7, 1, 1); cap.position.x = d * 0.036; h.add(cap);
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.0262, 0.004, 6, 20), stripe); st.rotation.y = Math.PI / 2; st.position.x = d * 0.02; h.add(st);
    const tw = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.022, 10), wrap); tw.rotation.z = -d * Math.PI / 2; tw.position.x = d * 0.058; h.add(tw);
    const fr = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.026, 10, 1, true), wrap); fr.material = wrap; fr.rotation.z = d * Math.PI / 2; fr.position.x = d * 0.077; h.add(fr);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.025, 20), core); face.rotation.y = -d * Math.PI / 2; face.position.x = d * 0.0005; h.add(face); h.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.add(h); return h; });
  g.scale.setScalar(s); g.halves = halves; g.userData.dynamic = true;
  g.update = (k = 0) => { halves.forEach((h, i) => { const d = i ? 1 : -1; h.position.x = d * 0.03 * k; h.rotation.z = d * 0.5 * k; h.position.y = 0.01 * k; }); };
  g.update(o.split || 0); return g; }

// ============================================================ 4.1.0: kho cử chỉ + biểu cảm (Vietnamese words -> what the body shows)
// The plan's face= / hands= words (and the narration) map here, so a shot uses a tested shape instead of inventing one.
// expr: ink face (engine/ink37.js EXPR) · hand: hand shape (rig3d HANDS: count1-5, thumbsUp, peace, point, open, fist)
// pose: POSES3 name · act: T.act.<name>(a, b, t) for two people · frame: the smallest camera that still shows it.
export const CU_CHI = {
  'giơ 3 ngón': { hand: 'count3', arm: 'up', frame: 'medium' }, 'giơ 2 ngón': { hand: 'count2', arm: 'up', frame: 'medium' }, 'giơ 1 ngón': { hand: 'count1', arm: 'up', frame: 'medium' },
  'like': { hand: 'thumbsUp', arm: 'front', frame: 'medium' }, 'giơ ngón cái': { hand: 'thumbsUp', arm: 'front', frame: 'medium' }, 'chữ V': { hand: 'peace', arm: 'up', frame: 'medium' },
  'chỉ tay': { hand: 'point', arm: 'front', frame: 'medium' }, 'xoè tay': { hand: 'open', arm: 'front', frame: 'medium' }, 'nắm tay': { hand: 'fist', arm: 'front', frame: 'medium' },
  'đập tay': { act: 'highFive', frame: 'two-shot' }, 'ôm': { act: 'hug', frame: 'two-shot' }, 'khoác vai': { act: 'armAround', frame: 'two-shot' },
  'nhún vai': { pose: 'shrug', expr: 'smug', frame: 'medium' }, 'bịt tai': { pose: 'BIT_TAI', frame: 'medium' }, 'ôm gối': { pose: 'hugKnees', frame: 'full' },
  'mếu': { expr: 'meu', frame: 'close' }, 'khóc to': { expr: 'khocTo', frame: 'close' }, 'cười rạng rỡ': { expr: 'cuoiRangRo', frame: 'close' }, 'mắt rưng': { expr: 'matRung', frame: 'close' },
  'bĩu môi': { expr: 'biuMoi', frame: 'close' }, 'ngượng': { expr: 'nguong', frame: 'close' }, 'giận': { expr: 'mad', frame: 'close' }, 'sốc': { expr: 'shocked', frame: 'close' },
};
// cuChi(word) -> the entry (accents and case ignored), or null: the shot-builder then builds it by hand and adds it here afterwards
export function cuChi(word) { const n = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().trim(); const w = n(word); for (const k in CU_CHI) if (n(k) === w || w.includes(n(k))) return { name: k, ...CU_CHI[k] }; return null; }

// 4.1.0 giuKhoang(a, b, min = 0.55): two people standing closer than min metres (hips, on the floor plane) -> b steps back along
// the line between them. Call after placing both, before the pose of the frame. Stops arms and bodies passing through each other.
// (Walking: always T.walkTo(ch, t, {...}) — its stride follows the distance, so feet do not slide; never move ch.position by hand.)
export function giuKhoang(a, b, min = 0.55) { const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z, d = Math.hypot(dx, dz); if (d >= min) return false; const k = d > 1e-4 ? min / d : 0; if (k) { b.position.x = a.position.x + dx * k; b.position.z = a.position.z + dz * k; } else b.position.x = a.position.x + min; return true; }
