// engine/rig3d.js — the hidden puppet of every person: joints, poses (forward kinematics or IK), seats, shadows and QC all live here;
// what the viewer sees is drawn over it by the pen (ink37.js, 4.0.0).
// Posed with forward kinematics (angles) or IK (hand/foot targets); face = expression + talk + blink + look.
//
//   const hero = T.character(HERO);              // outfit from scenes/cast.js
//   st.add(hero); hero.place(0, 0, 0, 0);       // x, y, z, yaw (radians; 0 = facing +z, toward the default camera)
//   hero.pose(T.posesAt3(t, [[0, 'stand'], [0.6, 'point']]));   // or a pose object, or T.walkPose3(phase, {run})
//   hero.face({ expr: 'smirk', talk: talkAmount(info.globalT, a, b), blink: true, t, look: [0.3, 0] });
//   hero.lookAt3([x, y, z])                      // turn the head toward a world point (call after pose)
import * as THREE from 'three';
import { S, clamp, lerp, mixVal, ease, prog, noise, talkShape } from './core.js';
import { mat, LEGACY } from './kit3d.js';
import { heldProp } from './costume3d.js';
import { ageSpec, agePoses } from './age3d.js';
import * as INK from './ink37.js';

const D2R = Math.PI / 180;
// body proportions (metres). Head is big on purpose (cartoon stick figure).
export const BODY = { hipY: 0.62, headR: 0.27, neck: 0.085, chestH: 0.47, shoulderX: 0.175, shoulderY: 0.40, hipX: 0.085, upperArm: 0.26, foreArm: 0.24, thigh: 0.29, shin: 0.27, ankleY: 0.06, limbR: 0.03 };
// 2.0.1 body: the same head and face on a taller, more natural figure: legs 12 cm longer, a longer neck, wider shoulders, a waist,
// hips a little wider apart. About 3.45 heads tall (was 3.2). Seated poses keep their seat height (see pose()).
export const BODY2 = { ...BODY, hipY: 0.74, neck: 0.11, shoulderX: 0.2, shoulderY: 0.41, hipX: 0.1, thigh: 0.35, shin: 0.33 };
// which body a character gets: outfit.build 1 | 2; otherwise 2 on the film style (cine), 1 on older styles and with --legacy
export const build2 = (outfit = {}) => outfit.build ? outfit.build >= 2 : (!LEGACY && !!S().cine);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const smin = (a, b, k = 0.02) => { const m = Math.min(a, b); return m - k * Math.log(Math.exp((m - a) / k) + Math.exp((m - b) / k)); };

// ---------------------------------------------------------------- poses
// Pose = { y, hips:[pitch,yaw,roll], spine:[pitch,yaw,roll], head:[pitch,yaw,roll],
//          armL/armR: [raise, az, bend, twist] | {to:[x,y,z], pole?:[x,y,z]},     (character space, metres)
//          legL/legR: [lift, side, knee, twist] | {to:[x,y,z], pole?:[x,y,z]},
//          handL/handR: 'fist'|'open'|'point'|'relaxed', foot?,
//          3.0: chest2:[pitch,yaw,roll] upper-back bend (max 40), clavL/clavR:[up,fwd] shoulder shrug/reach (-1..1) }
// Skeleton map (3.0, names used by mocap30 and docs): hips=pelvis, spine=chest, chest2=upper back, neck, head, clav/upperArm/foreArm/hand,
// thigh/shin/foot per side. Outfit: body:{...BODY keys} overrides proportions, girth scales the torso width.
// Degrees. pitch + = lean/nod forward; yaw + = turn to the character's LEFT; arm raise 0 = hanging, 90 = horizontal,
// 180 = straight up; az 0 = forward, 90 = out to the side, negative = across the body; bend = elbow flex.
// Leg lift + = thigh forward, side + = outward, knee + = bend. L = character's left (+x side when facing +z).
const P = (o) => ({ y: 0, hips: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], armL: [6, 12, 12, 0], armR: [6, 12, 12, 0], legL: [0, 3, 2, 0], legR: [0, 3, 2, 0], handL: 'relaxed', handR: 'relaxed', ...o });
// 1.0.3 finger gestures (hand modes): f = which of index, middle, ring, pinky stand up; thumb 'out' | 'up' | 'in' (folded over
// the palm); palm 'front' (to the viewer) or 'mid' (toward the body's middle, for thumbs up / down).
// 1.0.3: furniture tops a hand can rest on, [minX, maxX, minZ, maxZ, topY] in world space, collected once per scene (before the
// static meshes are merged; kit3d optimize() calls this first). Thin legs, walls, floors and tall cabinets are left out.
export function restBoxes(scene) {
  if (scene.userData.restBoxes) return scene.userData.restBoxes;
  const out = [], bb = new THREE.Box3(); scene.updateMatrixWorld(true);
  scene.traverse(m => { if (!m.isMesh || !m.visible || m.isInstancedMesh || m.material?.transparent) return;
    for (let q = m; q; q = q.parent) if (q.name === 'character' || q.userData?.dynamic || q.userData?.noRest) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
    const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
    if (bb.max.y < 0.3 || bb.max.y > 1.35 || sx > 5 || sz > 5 || sy > 1.4 || sx < 0.08 || sz < 0.08) return;
    out.push([bb.min.x, bb.max.x, bb.min.z, bb.max.z, bb.max.y]); });
  return (scene.userData.restBoxes = out);
}
// 5.1.0 low poses for the 2D people. The old numbers were tuned on the toy body: on drawn legs a "squat" left the knees under the hips (one blob of
// cloth) and a lotus seat turned into a squat. Each low pose is recognised from its own numbers and gets the approved body of the pose board:
//   xom  squat: knees well above the hips, soles flat, back ≤ 34°      om  knees hugged, seated on the floor
//   xep  cross-legged                                                   bet seated on the floor, legs out          ghe  on a chair or stool
// → { p: the pose to use, kieu, k: how far into it (0..1, smooth, so sitting down never snaps), san: hips on the floor 0..1, ghe: on a seat 0..1 }
function dang2D(p, u) {
  const L = p.legL, R = p.legR, out = { p, kieu: null, k: 0, san: 0, ghe: 0 }, tilt = Math.abs((p.hips || [0])[0]);
  if (p.that || !Array.isArray(L) || !Array.isArray(R)) return out;   // pose.that: take my numbers as they are
  if (tilt > 45) {   // lying flat on the back with loose legs: one knee up (a plank reads as a doll). namThang (legs together) stays straight
    if (p.hips[0] < -45 && Math.min(L[1], R[1]) >= 6 && Math.max(L[0], L[2], R[0], R[2]) < 12) out.p = { ...p, legL: [44, 3, 84, 0], legR: [6, 4, 12, R[3]] }; return out; }
  if (tilt > 25) return out;
  const gap = Math.min(L[2], R[2]), dui = Math.min(L[0], R[0]), y = p.y || 0, f = smooth((-y - 0.42) / 0.06), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i] ?? v, k));
  if (dui > 50 && gap > 92) { const k = smooth((gap - 92) / 22) * smooth((dui - 50) / 18), ab = (q) => clamp(q[1], 8, 16);
    out.k = k; out.kieu = f < 0.5 ? 'xom' : Math.min(L[1], R[1]) > 24 ? 'xep' : 'om'; out.san = f * k;
    if (out.kieu === 'xep') { const v = (s) => ({ to: [s * 6 * u, 30 * u, (s > 0 ? 112 : 92) * u], pole: [s * 320 * u, 60 * u, 210 * u] });
      out.p = { ...p, legL: k > 0.99 ? v(1) : { mix: [L, v(1)], k }, legR: k > 0.99 ? v(-1) : { mix: [R, v(-1)], k }, footL: 0, footR: 0 };
      // idle hands lie on the knees (leaning back on the arms, or forearms in the air, read as broken arms)
      const tay = (a, h, s) => { if (p[h] && !['relaxed', 'open'].includes(p[h])) return a; const t = { to: [s * 80 * u, 74 * u, 58 * u], pole: [s * 150 * u, 40 * u, -60 * u] }; if (a?.to) return a.to[2] < 0 && a.to[1] < 0.15 ? t : a;
        if (!Array.isArray(a)) return a; const w = 1 - smooth((Math.max(Math.abs(a[0] - 20), Math.abs(a[1] - 10), Math.abs(a[2] - 60)) - 8) / 10); return w <= 0 ? a : w * k > 0.99 ? t : { mix: [a, t], k: w * k }; };
      out.p.armL = tay(p.armL, 'handL', 1); out.p.armR = tay(p.armR, 'handR', -1); if (out.p.armL !== p.armL) out.p.handL = 'relaxed'; if (out.p.armR !== p.armR) out.p.handR = 'relaxed'; return out; }
    const a = mix([130, ab(L), 148, L[3]], [150, 6, 135, L[3]], f), b = mix([122, ab(R), 141, R[3]], [146, 6, 130, R[3]], f), sp = p.spine || [0, 0, 0], m = f > 0.5 ? 24 : 34, cui = sp[0] > m ? m + (sp[0] - m) * 0.35 : sp[0];
    out.p = { ...p, legL: mix(L, a, k), legR: mix(R, b, k), spine: [lerp(sp[0], cui, k), sp[1], sp[2]] }; return out; }
  if (f > 0 && dui > 70 && Math.max(L[2], R[2]) < 60) { out.kieu = 'bet'; out.k = out.san = f; out.p = { ...p, legL: mix(L, [97, L[1], 20, L[3]], f), legR: mix(R, [95, R[1], 15, R[3]], f) }; return out; }
  if (f < 1 && dui > 55 && gap > 45) { out.kieu = 'ghe'; out.k = out.ghe = smooth((dui - 55) / 20) * smooth((gap - 45) / 15) * smooth(-y / 0.03) * (1 - f);
    // idle hands on a seat lie on the thighs (the old numbers held both forearms out in the air)
    const tay = (a, h) => { if (!Array.isArray(a) || (p[h] && p[h] !== 'relaxed')) return a; const gan = (c) => 1 - smooth((Math.max(...c.map((v, i) => Math.abs(a[i] - v))) - 8) / 10), w1 = gan([30, 10, 50]), w2 = gan([20, 40, 20]), w = Math.max(w1, w2) * out.k; return w > 0 ? mix(a, w1 >= w2 ? [14, 2, 14, 0] : [2, 14, 8, 0], w) : a; };
    out.p = { ...p, armL: tay(p.armL, 'handL'), armR: tay(p.armR, 'handR') }; }
  return out;
}
// the seat under the hips: the highest upward face within reach below them (stool, chair, bed, step). Looked up once per place, so a frame costs nothing
const RGHE = new THREE.Raycaster();
// lying on the back near a pillow: slide so the head is on it. Along the body always; sideways too when nobody else lies in this scene
export const goiCua = (sc) => { if (sc.userData.goiN !== sc.children.length) { sc.userData.goiN = sc.children.length; sc.userData.goi = []; sc.traverse(o => { if (o.userData?.pillow) sc.userData.goi.push(o); }); } return sc.userData.goi; };
function lenGoi(root, pelvis, body, B, p) {
  if (!((p.hips || [0])[0] < -60)) return; let sc = root; while (sc.parent) sc = sc.parent; if (!sc.isScene) return; const gs = goiCua(sc); if (!gs.length) return;
  body.updateMatrixWorld(true); const u = new THREE.Vector3(0, 1, 0).transformDirection(pelvis.matrixWorld), s = body.getWorldScale(new THREE.Vector3()).y, h = pelvis.getWorldPosition(new THREE.Vector3()).addScaledVector(u, (B.chestH + B.neck + B.headR) * s); let best = null, bd = 0.6;
  for (const g of gs) { const q = g.getWorldPosition(new THREE.Vector3()), d = Math.hypot(q.x - h.x, q.z - h.z); if (d < bd && Math.abs(q.y - h.y) < 0.45) { bd = d; best = q; } } if (!best) return;
  const v = best.sub(h).setY(0), n = u.clone().setY(0).normalize(), along = v.dot(n), alone = !sc.children.some(o => o !== root && o.visible && o.name === 'character' && o.userData.nam), k = smooth((0.6 - bd) / 0.12), m = alone ? v : n.multiplyScalar(along);
  const a = body.worldToLocal(pelvis.getWorldPosition(new THREE.Vector3()).addScaledVector(m, k)); pelvis.position.copy(a); body.updateMatrixWorld(true);
}
function matGhe(root, pelvis) {
  let sc = root; while (sc.parent) sc = sc.parent; if (!sc.isScene) return null; const w = pelvis.getWorldPosition(new THREE.Vector3()), c = (sc.userData.matGhe ??= new Map()), key = [w.x, w.y, w.z].map(v => v.toFixed(2)).join();
  const c0 = c.get(key); if (c0 && (!c0.o || c0.o.matrixWorld.elements.every((v, i) => Math.abs(v - c0.m[i]) < 1e-4))) return c0.v;   // a loose stool is remembered too, until it moves
  if (sc.userData.gheN !== sc.children.length) { sc.userData.gheN = sc.children.length; sc.userData.gheMeshes = null; c.clear(); }
  const ms = (sc.userData.gheMeshes ??= (() => { const o = []; sc.updateMatrixWorld(true); sc.traverse(m => { if (!m.isMesh || !m.visible || !m.geometry?.attributes?.position || (m.material?.transparent && m.material.opacity < 0.5)) return; for (let q = m; q; q = q.parent) if (q.name === 'character' || q.name === 'prop' || q.userData?.noDepth || q.userData?.noSeat) return; o.push(m); }); return o; })());
  RGHE.set(w.clone().setY(w.y + 0.12), new THREE.Vector3(0, -1, 0)); RGHE.near = 0; RGHE.far = 0.55;
  const h = RGHE.intersectObjects(ms, false).find(x => x.face && x.face.normal.clone().transformDirection(x.object.matrixWorld).y > 0.6), v = h && h.point.y > root.position.y + 0.1 ? h.point.y : null; let dy = false; for (let q = h?.object; q; q = q.parent) dy ||= q.userData?.dynamic; if (c.size > 400) c.clear(); c.set(key, { v, o: dy && v != null ? h.object : null, m: h ? h.object.matrixWorld.elements.slice() : null }); return v;
}
export const FINGERS = {
  count1: { f: [1, 0, 0, 0], thumb: 'in' }, count2: { f: [1, 1, 0, 0], thumb: 'in' }, count3: { f: [1, 1, 1, 0], thumb: 'in' },
  count4: { f: [1, 1, 1, 1], thumb: 'in' }, count5: { f: [1, 1, 1, 1], thumb: 'out', spread: 0.12 }, spread: { f: [1, 1, 1, 1], thumb: 'out', spread: 0.2 },
  peace: { f: [1, 1, 0, 0], thumb: 'in', spread: 0.5 }, pointUp: { f: [1, 0, 0, 0], thumb: 'in' }, rock: { f: [1, 0, 0, 1], thumb: 'in' },
  thumbsUp: { f: [0, 0, 0, 0], thumb: 'up', palm: 'mid', thumbTo: 'up' }, thumbsDown: { f: [0, 0, 0, 0], thumb: 'up', palm: 'mid', thumbTo: 'down' },
};
export const POSES3 = {
  stand: P({}),
  relaxed: P({ spine: [-2, 0, 0], armL: [8, 20, 18, 0], armR: [6, 10, 10, 0], legL: [2, 5, 3, 0], legR: [-3, 2, 4, 0] }),
  confident: P({ spine: [-4, 0, 0], head: [-6, 0, 0], armL: [12, 30, 25, 0], armR: [12, 30, 25, 0], legL: [0, 8, 0, 0], legR: [0, 8, 0, 0] }),
  handsInPockets: P({ spine: [-3, 0, 0], armL: [10, 25, 70, -20], armR: [10, 25, 70, -20], legL: [0, 5, 0, 0], legR: [0, 5, 0, 0] }),
  talk: P({ armL: [30, 30, 70, 0], armR: [10, 15, 20, 0], handL: 'open' }),
  explain: P({ spine: [3, 0, 0], armL: [45, 35, 55, 0], armR: [40, 30, 50, 0], handL: 'open', handR: 'open' }),
  point: P({ spine: [2, -8, 0], armL: [88, 8, 4, 0], armR: [6, 10, 12, 0], handL: 'point' }),
  pointUp: P({ armL: [160, 45, 8, 0], armR: [6, 12, 12, 0], handL: 'point' }),
  pointAtViewer: P({ spine: [6, -6, 0], armL: [80, -5, 10, 0], handL: 'point' }),
  wave: P({ armL: [135, 75, 40, 0], handL: 'open' }),
  cheer: P({ spine: [-6, 0, 0], head: [-8, 0, 0], armL: [150, 70, 15, 0], armR: [150, 70, 15, 0], handL: 'fist', handR: 'fist' }),
  fistPump: P({ spine: [2, 0, 0], armL: [30, 20, 130, 0], handL: 'fist' }),
  handsOnHead: P({ armL: [150, 70, 120, 10], armR: [150, 70, 120, 10], handL: 'open', handR: 'open' }),
  facepalm: P({ spine: [12, 0, 0], head: [18, 0, 0], armL: [70, -20, 135, 0], handL: 'open' }),
  think: P({ head: [-6, 10, 6], armL: [45, -25, 140, 0], armR: [25, -40, 95, 0], handL: 'fist' }),
  crossArms: P({ armL: [40, -60, 110, 0], armR: [38, -60, 105, 0] }),
  stiff: P({ spine: [1, 0, 0], head: [0, 0, 0], armL: [2, 4, 2, 0], armR: [2, 4, 2, 0], legL: [0, 1, 0, 0], legR: [0, 1, 0, 0] }),   // 4.2.0 the pond double: too straight, arms flat to the sides
  stiffCross: P({ spine: [1, 0, 0], armL: [40, -60, 110, 0], armR: [38, -60, 105, 0], legL: [0, 1, 0, 0], legR: [0, 1, 0, 0] }),   // too straight, arms crossed (khoanh tay xin lỗi)
  shrug: P({ head: [0, 0, 8], armL: [30, 65, 95, 30], armR: [30, 65, 95, 30], handL: 'open', handR: 'open' }),
  scared: P({ y: -0.04, spine: [-6, 0, 0], head: [-6, 0, 0], armL: [60, 25, 110, 0], armR: [60, 25, 110, 0], handL: 'open', handR: 'open', legL: [8, 8, 14, 0], legR: [-4, 8, 14, 0] }),
  shocked: P({ spine: [-10, 0, 0], head: [-8, 0, 0], armL: [35, 50, 40, 0], armR: [35, 50, 40, 0], handL: 'open', handR: 'open' }),
  sad: P({ spine: [14, 0, 0], head: [22, 0, 0], armL: [2, 5, 5, 0], armR: [2, 5, 5, 0] }),
  phone: P({ head: [18, 0, 0], armL: [38, -10, 105, 0], armR: [20, 10, 30, 0], handL: 'open' }),
  phoneEar: P({ head: [0, 0, 8], armL: [75, 55, 150, 0], handL: 'open' }),
  holdFront: P({ armL: [45, 10, 70, 0], armR: [45, 10, 70, 0], handL: 'open', handR: 'open' }),
  reach: P({ spine: [12, 0, 0], armL: [80, 15, 5, 0], armR: [20, 15, 20, 0], handL: 'open' }),
  ready: P({ y: -0.06, spine: [10, 0, 0], armL: [45, 25, 90, 0], armR: [45, 25, 90, 0], handL: 'fist', handR: 'fist', legL: [18, 12, 30, 0], legR: [-12, 12, 26, 0] }),
  fight: P({ y: -0.07, spine: [8, 20, 0], head: [0, -18, 0], armL: [70, 0, 120, 0], armR: [55, 10, 130, 0], handL: 'fist', handR: 'fist', legL: [22, 10, 28, 0], legR: [-18, 10, 25, 0] }),
  punch: P({ spine: [10, -25, 0], head: [0, 20, 0], armL: [88, -5, 2, 0], armR: [50, 20, 130, 0], handL: 'fist', handR: 'fist', legL: [25, 8, 20, 0], legR: [-25, 8, 15, 0] }),
  kick: P({ spine: [-14, 0, 0], armL: [60, 60, 40, 0], armR: [50, 40, 60, 0], legL: [85, 5, 5, 0], legR: [-5, 5, 6, 0] }),
  crouch: P({ y: -0.22, spine: [28, 0, 0], head: [-18, 0, 0], armL: [40, 15, 50, 0], armR: [40, 15, 50, 0], legL: [70, 10, 120, 0], legR: [70, 10, 120, 0] }),
  kneel: P({ y: -0.29, spine: [5, 0, 0], legL: [85, 4, 90, 0], legR: [-10, 4, 100, 0], armL: [20, 15, 30, 0], armR: [20, 15, 30, 0] }),
  sit: P({ y: -0.2, spine: [4, 0, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [30, 10, 50, 0], armR: [30, 10, 50, 0] }),
  sitBack: P({ y: -0.22, spine: [-14, 0, 0], legL: [80, 10, 70, 0], legR: [92, 4, 95, 0], armL: [20, 40, 20, 0], armR: [20, 40, 20, 0] }),
  sitDesk: P({ y: -0.2, spine: [16, 0, 0], head: [8, 0, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [50, -5, 80, 0], armR: [50, -5, 80, 0], handL: 'open', handR: 'open' }),
  // 1.0: at a school desk (T.W.classroom, top 0.645): forearms lie flat on the desk top, elbows on it, hands together
  sitStudy: P({ y: -0.2, spine: [14, 0, 0], head: [6, 0, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [72, -12, 20, 0], armR: [72, -12, 20, 0], handL: 'open', handR: 'open' }),
  // 0.2.8: kneeling, sitting on a bed / the floor, folded arms, lifting. sitBed puts the hips at 0.58 (T.W.bed top); sitFloor and hugKnees at the floor.
  kneelBoth: P({ y: -0.33, spine: [4, 0, 0], legL: [0, 5, 98, 0], legR: [0, 5, 98, 0], armL: [14, 14, 24, 0], armR: [14, 14, 24, 0] }),
  kneelSad: P({ y: -0.36, spine: [28, 0, 0], head: [24, 0, 0], legL: [-4, 5, 110, 0], legR: [-4, 5, 110, 0], armL: { to: [0.16, 0.36, 0.22] }, armR: { to: [-0.16, 0.36, 0.22] }, handL: 'open', handR: 'open' }),
  kneelPlead: P({ y: -0.33, spine: [-4, 0, 0], head: [-10, 0, 0], legL: [0, 5, 98, 0], legR: [0, 5, 98, 0], armL: { to: [0.05, 0.92, 0.32] }, armR: { to: [-0.05, 0.92, 0.32] }, handL: 'open', handR: 'open' }),
  sitBed: P({ y: -0.04, spine: [6, 0, 0], legL: [82, 7, 84, 0], legR: [82, 7, 84, 0], armL: { to: [0.15, 0.62, 0.3] }, armR: { to: [-0.15, 0.62, 0.3] }, handL: 'open', handR: 'open' }),
  sitBedSad: P({ y: -0.04, spine: [30, 0, 0], head: [18, 0, 0], legL: [82, 7, 84, 0], legR: [82, 7, 84, 0], armL: { to: [0.12, 0.68, 0.36] }, armR: { to: [-0.12, 0.68, 0.36] }, handL: 'relaxed', handR: 'relaxed' }),
  sitBedPhone: P({ y: -0.04, spine: [18, 0, 0], head: [22, 0, 0], legL: [82, 7, 84, 0], legR: [82, 7, 84, 0], armL: { to: [0.06, 0.88, 0.3] }, armR: { to: [-0.06, 0.86, 0.3] }, handL: 'open', handR: 'open' }),
  sitFloor: P({ y: -0.56, spine: [-8, 0, 0], legL: [86, 8, 14, 0], legR: [86, 8, 14, 0], armL: { to: [0.2, 0.06, -0.2] }, armR: { to: [-0.2, 0.06, -0.2] }, handL: 'open', handR: 'open' }),
  hugKnees: P({ y: -0.5, spine: [22, 0, 0], head: [14, 0, 0], legL: [118, 4, 150, 0], legR: [118, 4, 150, 0], armL: { to: [0.04, 0.36, 0.34] }, armR: { to: [-0.04, 0.36, 0.34] }, handL: 'fist', handR: 'fist' }),
  crossArmsAngry: P({ spine: [-4, 0, 0], head: [-6, 0, 0], armL: [44, -64, 116, 0], armR: [42, -64, 110, 0], legL: [0, 9, 2, 0], legR: [0, 9, 2, 0] }),
  crossArmsLean: P({ hips: [0, 0, 4], spine: [-6, 0, -6], head: [0, 0, 6], armL: [40, -60, 110, 0], armR: [38, -60, 105, 0], legL: [8, 4, 4, 0], legR: [-4, 12, 2, 0] }),
  armsBehindHead: P({ spine: [-6, 0, 0], armL: [160, 70, 140, 0], armR: [160, 70, 140, 0] }),
  liftSquat: P({ y: -0.25, spine: [30, 0, 0], head: [-16, 0, 0], legL: [60, 12, 90, 0], legR: [60, 12, 90, 0], armL: { to: [0.3, 0.55, 0.35] }, armR: { to: [-0.3, 0.55, 0.35] }, handL: 'fist', handR: 'fist' }),
  liftOverhead: P({ spine: [-6, 0, 0], legL: [10, 14, 10, 0], legR: [-6, 14, 10, 0], armL: { to: [0.3, 2.0, 0.05] }, armR: { to: [-0.3, 2.0, 0.05] }, handL: 'fist', handR: 'fist' }),
  pushHeavy: P({ spine: [34, 0, 0], head: [-24, 0, 0], legL: [40, 6, 40, 0], legR: [-30, 6, 10, 0], armL: { to: [0.22, 1.2, 0.6] }, armR: { to: [-0.22, 1.2, 0.6] }, handL: 'open', handR: 'open' }),
  lie: P({ y: -0.5, hips: [-90, 0, 0], armL: [6, 30, 12, 0], armR: [6, 30, 12, 0], legL: [2, 9, 4, -18], legR: [2, 9, 4, 18] }),   // 4.9: lying on the back: legs straight and a little apart, feet fall outward, arms loose at the sides
  jump: P({ y: 0.22, spine: [-6, 0, 0], armL: [145, 65, 20, 0], armR: [145, 65, 20, 0], legL: [40, 8, 70, 0], legR: [20, 8, 90, 0] }),
  fall: P({ y: -0.1, spine: [-25, 0, 10], armL: [120, 80, 30, 0], armR: [130, 70, 20, 0], handL: 'open', handR: 'open', legL: [40, 15, 30, 0], legR: [10, 15, 50, 0] }),
  superLand: P({ y: -0.3, spine: [35, 0, 0], head: [-25, 0, 0], armL: [60, -10, 10, 0], armR: [30, 60, 20, 0], handL: 'open', handR: 'fist', legL: [80, 12, 120, 0], legR: [-20, 15, 120, 0] }),
  flexL: P({ armL: [90, 85, 120, -90], handL: 'fist' }),
  // role poses (costume3d.js): an older body, a cane in the right hand (outfit.prop 'cane'), hands on hips, hands on the belt, a microphone
  hunch: P({ spine: [16, 0, 0], head: [-14, 0, 0], armL: [10, 5, 30, 0], armR: [10, 5, 30, 0], legL: [6, 4, 10, 0], legR: [6, 4, 10, 0] }),
  hunchCane: P({ spine: [16, 0, 0], head: [-14, 0, 0], armL: [10, 5, 30, 0], armR: { to: [-0.27, 0.68, 0.14] }, handR: 'fist', legL: [6, 4, 10, 0], legR: [6, 4, 10, 0] }),
  handsOnHips: P({ spine: [-4, 0, 0], armL: { to: [0.23, 0.64, 0.0], pole: [0.6, 0.9, -0.3] }, armR: { to: [-0.23, 0.64, 0.0], pole: [-0.6, 0.9, -0.3] }, handL: 'fist', handR: 'fist', legL: [0, 8, 0, 0], legR: [0, 8, 0, 0] }),
  handsOnBelt: P({ spine: [-3, 0, 0], armL: { to: [0.2, 0.6, 0.06] }, armR: { to: [-0.2, 0.6, 0.06] }, handL: 'fist', handR: 'fist' }),
  holdMic: P({ armL: [62, 12, 118, 0], handL: 'fist' }),
  // 1.0.1 US high school: class, lockers, cafeteria, sports, weather. Seated ones match T.W.classroom / library chairs (hips 0.42).
  // 1.0.3 gesture poses (right hand; for the left hand set armL / handL yourself). Pass the count with handR: 'count3'…
  showCount: P({ spine: [-2, 0, 0], head: [-3, -6, 0], armR: { to: [-0.44, 1.12, 0.36], pole: [-0.8, 0.7, -0.2] }, handR: 'count1', armL: [8, 18, 14, 0] }),
  thumbsUp: P({ spine: [-3, 0, 0], head: [-4, -4, 0], armR: { to: [-0.3, 1.0, 0.46], pole: [-0.7, 0.55, 0.0] }, handR: 'thumbsUp', armL: [8, 18, 14, 0] }),
  peaceSign: P({ spine: [-2, 0, 4], head: [-2, -8, 6], armR: { to: [-0.42, 1.2, 0.34], pole: [-0.8, 0.75, -0.2] }, handR: 'peace', armL: [8, 18, 14, 0] }),
  raiseHand: P({ spine: [-2, 0, 6], head: [-4, 0, -4], armL: [162, 42, 0, 0], handL: 'open' }),   // big heads: the hand goes out beside the head, not over it
  sitRaiseHand: P({ y: -0.2, spine: [6, 0, 6], head: [-4, 0, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [160, 44, 0, 0], armR: [72, -12, 20, 0], handL: 'open', handR: 'open' }),
  sleepDesk: P({ y: -0.2, spine: [52, 0, 0], head: [26, 18, 8], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [86, -42, 122, 0], armR: [86, -42, 122, 0], handL: 'relaxed', handR: 'relaxed' }),
  passNote: P({ y: -0.2, spine: [12, -14, 0], head: [6, 22, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [72, -12, 20, 0], armR: [72, 82, 8, 0], handL: 'open', handR: 'open' }),
  copyPeek: P({ y: -0.2, spine: [16, 10, 0], head: [10, 38, 4], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: [72, -12, 20, 0], armR: [72, -12, 20, 0], handL: 'open', handR: 'open' }),
  sitSlouch: P({ y: -0.25, spine: [-20, 0, 0], head: [-4, 0, 8], legL: [68, 12, 34, 0], legR: [72, 8, 40, 0], armL: [10, 30, 10, 0], armR: [12, 26, 12, 0] }),
  writeBoard: P({ spine: [-2, 14, 0], head: [-8, 10, 0], armL: [118, 8, 46, 0], armR: [8, 12, 14, 0], handL: 'fist' }),
  holdBooks: P({ head: [4, 0, 0], armL: { to: [0.08, 1.02, 0.2], pole: [0.6, 0.7, -0.2] }, armR: { to: [-0.08, 0.94, 0.22], pole: [-0.6, 0.7, -0.2] }, handL: 'open', handR: 'open' }),
  holdTray: P({ head: [8, 0, 0], armL: { to: [0.17, 0.86, 0.38], pole: [0.6, 0.6, -0.3] }, armR: { to: [-0.17, 0.86, 0.38], pole: [-0.6, 0.6, -0.3] }, handL: 'open', handR: 'open' }),
  // oneStrap: only with a backpack on (outfit bag); without one the folded arm reads as broken
  oneStrap: P({ spine: [-2, 0, 0], armR: { to: [-0.11, 1.12, 0.12], pole: [-0.6, 0.8, -0.2] }, handR: 'fist', armL: [8, 16, 14, 0] }),
  dialLocker: P({ spine: [6, 0, 0], head: [14, 0, 0], armL: { to: [0.04, 1.2, 0.42] }, armR: [12, 14, 20, 0], handL: 'point' }),
  slamLocker: P({ spine: [4, 24, 0], head: [-4, -12, 0], armL: [84, 52, 6, 0], armR: [16, 20, 30, 0], handL: 'open', legL: [12, 8, 8, 0], legR: [-8, 8, 6, 0] }),
  holdUmbrella: P({ armR: { to: [-0.04, 1.22, 0.24], pole: [-0.6, 0.8, -0.2] }, handR: 'fist', armL: [8, 14, 14, 0] }),
  shareUmbrella: P({ head: [-6, 0, 0], armL: { to: [0.06, 1.5, 0.16], pole: [0.6, 1.0, -0.2] }, handL: 'fist', armR: [8, 14, 14, 0] }),
  throwWind: P({ spine: [-8, -28, 0], head: [0, 26, 0], armR: [150, 62, 96, 0], armL: [70, 10, 20, 0], handR: 'fist', handL: 'open', legL: [22, 8, 10, 0], legR: [-14, 8, 12, 0] }),
  throwRelease: P({ spine: [14, 22, 0], head: [-4, -16, 0], armR: [96, -12, 6, 0], armL: [40, 40, 40, 0], handR: 'open', legL: [28, 8, 16, 0], legR: [-24, 8, 10, 0] }),
  carryBall: P({ spine: [6, 0, 0], armR: { to: [-0.15, 0.96, 0.13], pole: [-0.6, 0.5, -0.3] }, handR: 'fist', armL: [24, 20, 40, 0] }),
  pomHigh: P({ spine: [-6, 0, 0], head: [-10, 0, 0], armL: [158, 48, 4, 0], armR: [158, 48, 4, 0], handL: 'fist', handR: 'fist', legL: [0, 12, 0, 0], legR: [0, 12, 0, 0] }),
  pomLow: P({ spine: [2, 0, 0], armL: [42, 66, 4, 0], armR: [42, 66, 4, 0], handL: 'fist', handR: 'fist', legL: [0, 12, 0, 0], legR: [0, 12, 0, 0] }),
  capToss: P({ y: 0.04, spine: [-12, 0, 0], head: [-22, 0, 0], armL: [172, 26, 4, 0], armR: [172, 26, 4, 0], handL: 'open', handR: 'open', legL: [6, 6, 6, 0], legR: [-4, 6, 6, 0] }),
  duckCover: P({ y: -0.4, spine: [62, 0, 0], head: [24, 0, 0], legL: [96, 10, 128, 0], legR: [96, 10, 128, 0], armL: [150, 68, 128, 10], armR: [150, 68, 128, 10], handL: 'open', handR: 'open' }),
  sitBleacher: P({ y: -0.2, spine: [8, 0, 0], legL: [80, 10, 80, 0], legR: [80, 10, 80, 0], armL: { to: [0.16, 0.5, 0.36] }, armR: { to: [-0.16, 0.5, 0.36] }, handL: 'fist', handR: 'fist' }),
  atPodium: P({ spine: [6, 0, 0], head: [-4, 0, 0], armL: { to: [0.2, 1.1, 0.3], pole: [0.6, 0.7, -0.3] }, armR: { to: [-0.2, 1.1, 0.3], pole: [-0.6, 0.7, -0.3] }, handL: 'open', handR: 'open' }),   // hands on a lectern 0.25 m ahead (T.W.auditorium podium)
  sitBooth: P({ y: -0.2, spine: [6, 0, 0], legL: [88, 6, 88, 0], legR: [88, 6, 88, 0], armL: { to: [0.16, 0.78, 0.4] }, armR: { to: [-0.16, 0.78, 0.4] }, handL: 'open', handR: 'open' }),
};

for (const [n, p] of Object.entries(POSES3)) for (const k of ['armL', 'armR']) if (p[k] && p[k].to && !['atPodium', 'dialLocker'].includes(n)) p[k].rel = 1;   // 2.0.1
Object.assign(POSES3, agePoses(P));   // 3.4.0: baby, toddler, carry poses

// ---------------------------------------------------------------- cycles
// walkPose3(phase, {run, sprint, swing}) — one stride per 2π. Move the character at ~1.3 m/s (walk), 4 m/s (run), 9 m/s (sprint)
// with phase = t * 2π * cadence (walk 0.9 Hz, run 1.4 Hz, sprint 1.9 Hz). Includes the vertical bob (pose.y).
// 2.0.1 gait: the feet are placed, not swung. Each foot follows a path in body space: on the floor it slides back at exactly
// the walking speed (so it stays put in the world), rolls heel -> flat -> heel up -> toe-off, then swings forward clear of the
// floor and reaches out heel first. The hips ride as high as the legs allow (they dip as the feet spread), drop on the swing
// side and sway over the standing foot; the chest turns against the hips; the head stays level; the arms swing from the
// shoulder a beat behind the legs, elbows trailing. o.stride = metres per cycle in body units (walkTo sets it from the speed).
const ARMH = {};
export function walkPose2(ph, o = {}) {
  const B = o.body || BODY2, Lg = B.thigh + B.shin, kl = Lg / 0.68, sprint = !!o.sprint, run = sprint || !!o.run;
  const beta = sprint ? 0.27 : run ? 0.32 : 0.6, stride = o.stride ?? (sprint ? 3.4 : run ? 2.4 : 1.3) * Lg, D = stride * beta;
  const am = clamp(o.amp ?? 1, 0.3, 1), lift = kl * (sprint ? 0.3 : run ? 0.24 : 0.075) * (run ? am * am : am), toeOff = (run ? 38 : 30) * am, heel = (run ? 6 : 15) * am, zc = run ? (sprint ? 0.22 : 0.2) * kl - D / 2 : 0;   // a runner lands just ahead of the hips and pushes off far behind   // amp < 1: shorter, flatter steps while speeding up / slowing down
  const raise = (a) => kl * (a < 0 ? 0.12 * Math.sin(-a * D2R) : 0.095 * Math.sin(a * D2R));
  const leg = (q, s) => {
    const u = ((q / (2 * Math.PI)) % 1 + 1) % 1; let z, y, pitch, st = 0, g = 1;   // g: how much this foot limits the hips (on the floor 1, mid-swing 0)
    if (u < beta) { const v = u / beta; st = Math.sin(Math.PI * v); z = zc + D * (0.5 - v);
      pitch = run ? heel * (1 - smooth(v / 0.25)) - toeOff * smooth((v - 0.45) / 0.55) : heel * (1 - smooth(v / 0.16)) - toeOff * smooth((v - 0.55) / 0.45);
      y = B.ankleY + raise(pitch); }
    else { const v = (u - beta) / (1 - beta), e = 0.5 - 0.5 * Math.cos(Math.PI * v); g = Math.max(1 - smooth(v / 0.3), smooth((v - 0.75) / 0.25));
      z = zc + D * (e - 0.5) - (run ? 0.18 * kl * am * am * Math.sin(Math.PI * Math.min(1, v * 1.5)) * (1 - v) : 0);
      pitch = lerp(-toeOff, heel, smooth(v * 1.2)) + (run ? 0 : 6 * Math.sin(Math.PI * v));
      y = B.ankleY + raise(pitch) + lift * Math.pow(Math.sin(Math.PI * (1 - Math.pow(1 - v, run ? 1.45 : 1.25))), 1.3); }
    return { x: s * (run ? 0.72 : 0.9) * B.hipX, y, z, pitch, st, g };
  };
  const fL = leg(ph, 1), fR = leg(ph + Math.PI, -1), stMax = Math.max(fL.st, fR.st);
  let H = B.hipY - kl * (run ? 0.035 + 0.04 * stMax - 0.035 * (1 - stMax) : 0.008);
  for (const [f, s] of [[fL, 1], [fR, -1]]) { const dx = f.x - s * B.hipX, r2 = (0.972 * Lg) ** 2 - dx * dx - f.z * f.z; H = smin(H, f.y + Math.sqrt(Math.max(r2, 0)) + (1 - f.g) * 0.6, 0.012); }
  const fz = (fL.z - fR.z) / Math.max(D, 0.05), w = fL.st - fR.st;
  // arms: a beat behind the legs (shoulder 0.3 rad, elbow 0.6 rad)
  // arms swing like a pendulum: only the first harmonic of the feet's fore-aft motion (no kinks from heel strike / toe-off),
  // the upper arm a beat behind the legs, the forearm later still (follow-through). Style B: lively, elbow folds going forward.
  const key = sprint ? 2 : run ? 1 : 0; let hm = ARMH[key];
  if (!hm) { let c = 0, s = 0; const N = 48; for (let i = 0; i < N; i++) { const q = 2 * Math.PI * i / N, a = leg(q, 1), b = leg(q + Math.PI, -1), v = (a.z - b.z) / Math.max(D, 0.05); c += v * Math.cos(q); s += v * Math.sin(q); }
    hm = ARMH[key] = Math.atan2(s, c); }
  const sw = (d) => -am * Math.cos(ph - d - hm), a1 = sw(0.35), a2 = sw(0.8), lean = (sprint ? 22 : run ? 12 : 3) * (o.lean ?? 1);
  // human gait numbers: walking shoulder about +15° forward / -20° back with the elbow 12–32°; running elbow near 90°, the
  // hand swings from the hip pocket to chest height (not the chin), more behind the body than in front
  const arm = (a, b) => run ? [(sprint ? 8 : 4) + (sprint ? 46 : 40) * a, 10 - 4 * a, 84 + 14 * b, 0]
    : [-2 + 18 * a, 6 - 2 * a, 20 + 11 * b, 0];
  return P({ gait: { ph, o }, y: H - B.hipY, sx: (run ? 0.008 : 0.02) * w,
    hips: [run ? 4 : 1, -6 * fz * (run ? 1.3 : 1), (run ? 2.5 : 4) * w],
    spine: [lean + (run ? 0 : 1.2 * Math.cos(2 * ph)), 10 * fz * (run ? 1.3 : 1), -2.5 * w],
    head: [-lean * 0.7 - 2, -4 * fz, -1.2 * w],
    armL: arm(a1, a2), armR: arm(-a1, -a2), handL: run ? 'fist' : 'relaxed', handR: run ? 'fist' : 'relaxed',
    legL: { to: [fL.x, fL.y, fL.z], pole: [0.2, 0.45, 1.3] }, legR: { to: [fR.x, fR.y, fR.z], pole: [-0.2, 0.45, 1.3] }, footL: fL.pitch, footR: fR.pitch });
}
export function walkPose3(ph, o = {}) {
  if (o.v2 ?? build2()) return walkPose2(ph, o);   // 2.0.1
  const run = o.sprint ? 1.35 : o.run ? 1 : 0, s = Math.sin(ph), c = Math.cos(ph), s2 = Math.abs(Math.sin(ph));
  // 1.0 walk: a looser gait. The swinging knee folds up to ~65°, the landing knee gives a little (loading), the stance leg
  // pushes off behind, the pelvis turns and rolls, the chest counter-turns, the head stays steady, the arms swing from the shoulder.
  if (!run) { const sw = (x) => Math.pow(clamp(x), 1.35), load = (x) => Math.pow(clamp(x), 6);
    const knee = (q) => 7 + 58 * sw(-Math.sin(q - 1.15)) + 12 * load(Math.cos(q - 2.05)), thigh = (q) => 3 + 27 * Math.sin(q) - 6 * load(-Math.sin(q + 0.5));
    return P({ y: -0.028 + 0.034 * Math.abs(c) ** 1.5, spine: [4, 7 * s, -1.5 * c], head: [-3, -5 * s, 1.2 * c], hips: [0, -7 * s, 2.5 * c],
      armL: [8 + 28 * Math.max(0, -s), 10 - 26 * s, 20 + 22 * Math.max(0, -s), 0], armR: [8 + 28 * Math.max(0, s), 10 + 26 * s, 20 + 22 * Math.max(0, s), 0],
      legL: [thigh(ph), 3, knee(ph), 0], legR: [thigh(ph + Math.PI), 3, knee(ph + Math.PI), 0] }); }
  const lean = (o.sprint ? 32 : 18) * (o.lean ?? 1);
  return P({ y: -0.05 * run + 0.07 * s2 * run, hips: [0, -8 * s, 0], spine: [lean, 8 * s, 0], head: [-lean * 0.75, -8 * s, 0],
    armL: [10 + 60 * Math.max(0, -s) * run - 20 * Math.max(0, s), 18, 95, 0], armR: [10 + 60 * Math.max(0, s) * run - 20 * Math.max(0, -s), 18, 95, 0], handL: 'fist', handR: 'fist',
    legL: [lerp(-35, 70, (s + 1) / 2) * run, 4, 25 + 95 * clamp(-Math.sin(ph - 0.9)) * run, 0], legR: [lerp(-35, 70, (-s + 1) / 2) * run, 4, 25 + 95 * clamp(Math.sin(ph - 0.9)) * run, 0] });
}
// subtle idle motion on top of any pose (breathing, weight shift). Never leave a figure frozen.
export function breathe3(pose, t, k = 1, seed = 1) {
  const p = typeof pose === 'string' ? POSES3[pose] : pose; const b = Math.sin(t * 1.9 + seed) * k, n = noise(t * 0.35, seed) * k;
  const out = { ...p, spine: [p.spine[0] + 1.2 * b, p.spine[1] + 1.5 * n, p.spine[2]], head: [p.head[0] - 1 * b, p.head[1] + 3 * n, p.head[2] + 1.5 * noise(t * 0.3, seed + 4) * k], y: (p.y || 0) + 0.004 * b };
  if (Array.isArray(p.armL)) out.armL = [p.armL[0] + 2 * b, p.armL[1], p.armL[2] + 3 * b, p.armL[3]];
  if (Array.isArray(p.armR)) out.armR = [p.armR[0] + 2 * b, p.armR[1], p.armR[2] + 3 * b, p.armR[3]];
  return out;
}
// posesAt3(t, [[0,'stand'], [0.8,'point'], [2.4, poseObj]], blend=0.3, { lively }) — hold each pose, blend into the next.
// Acting, not tweening: each change dips back a little first and settles past the target (ease.back), and the body moves in
// order: hips and legs lead, the spine follows 35 ms later, the arms 60 ms, the head 90 ms. lively 0 = the old even blend,
// 1 = default, up to 1.5 for cartoon snap. _prev (the pose 0.1 s earlier) drives the hair lag and the body stretch.
const LAG3 = { spine: 0.035, armL: 0.06, armR: 0.06, handL: 0.06, handR: 0.06, head: 0.09 };
export function posesAt3(t, keys, blend = 0.3, o = {}) {
  const lv = o.lively ?? 1;
  if (!lv) return { ...poseAt3(t, keys, blend, ease.inOut), _prev: poseAt3(t - 0.1, keys, blend, ease.inOut) };
  const fn = ease.backK(0.9 * lv);
  const at = (tt) => { const out = { ...poseAt3(tt, keys, blend, fn) }; for (const [j, lag] of Object.entries(LAG3)) { const p = poseAt3(tt - lag * lv, keys, blend, fn); if (p[j] !== undefined) out[j] = p[j]; if (j[0] === 'h' && j !== 'head') out.inkHand = { ...(out.inkHand || {}), [j]: p.inkHand?.[j] }; } return out; };
  return { ...at(t), _prev: at(t - 0.1) };
}
function poseAt3(t, keys, blend, fn = ease.inOut) {
  const get = (p) => (typeof p === 'string' ? POSES3[p] || POSES3.stand : p);
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = get(keys[i][1]); const prev = i > 0 ? get(keys[i - 1][1]) : null;
  const x = i > 0 ? prog(t, keys[i][0], keys[i][0] + blend) : 1;
  return prev && x < 1 ? blendPose3(prev, cur, fn(x)) : cur;
}
// exprAt(t, [[0,'deadpan'], [1.2,'shocked']], blend=0.16) — the expression at t, blended into each new one (eyes close down
// and open up through a squint, the mouth eases). face({ expr: [[t, name], …], t }) calls this for you.
// flow3(t, [[t0, pose], [t1, pose], …], { ease }) — 1.0.1: one continuous movement through key poses. posesAt3 holds each pose
// and eases in and out of it, so the body stops at every key (robotic for throws, swings, reaches). flow3 runs a smooth spline
// (cubic Hermite, Catmull-Rom tangents) through the keys: speed carries through each key and only the first and last ease.
// Angle limbs spline their angles, IK limbs ({ to }) spline the hand/foot target; a limb that changes kind between two keys
// blends over that stretch. Returns the pose with _prev (hair follow-through).
export function flow3(t, keys, o = {}) {
  const at = (tt) => {
    const K = keys.map(([kt, p]) => [kt, typeof p === 'string' ? POSES3[p] || POSES3.stand : p]), n = K.length;
    if (tt <= K[0][0]) return K[0][1]; if (tt >= K[n - 1][0]) return K[n - 1][1];
    let i = 0; while (i + 2 < n && tt >= K[i + 1][0]) i++;
    const [t0, A] = K[i], [t1, B] = K[i + 1], h = t1 - t0, u = (tt - t0) / h;
    const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
    const val = (P, k) => { const v = P[k]; return v === undefined ? undefined : v; };
    const tan = (j, k, get) => { if (j <= 0 || j >= n - 1) return null; const a = get(K[j - 1][1], k), b = get(K[j + 1][1], k); if (a == null || b == null) return null; const dt = K[j + 1][0] - K[j - 1][0];
      return Array.isArray(a) ? a.map((x, m) => (b[m] - x) / dt) : (b - a) / dt; };
    const herm = (a, b, ma, mb) => Array.isArray(a) ? a.map((x, m) => h00 * x + h10 * h * (ma ? ma[m] : 0) + h01 * b[m] + h11 * h * (mb ? mb[m] : 0)) : h00 * a + h10 * h * (ma ?? 0) + h01 * b + h11 * h * (mb ?? 0);
    const out = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      if (k === '_prev' || k === 'inkHand') continue; const a = val(A, k) ?? val(B, k), b = val(B, k) ?? a;
      const num = (x) => typeof x === 'number' || Array.isArray(x);
      if (num(a) && num(b) && (typeof a === 'number') === (typeof b === 'number') && (!Array.isArray(a) || a.length === b.length)) {
        const g = (P, kk) => { const v = P[kk]; return num(v) && (typeof v === typeof a) ? v : null; };
        out[k] = herm(a, b, tan(i, k, g), tan(i + 1, k, g)); }
      else if (a && b && a.to && b.to) {
        const g = (P, kk) => (P[kk] && P[kk].to ? P[kk].to : null), gp = (P, kk) => (P[kk] && P[kk].pole ? P[kk].pole : null);
        const to = herm(a.to, b.to, tan(i, k, g), tan(i + 1, k, g)), pole = a.pole && b.pole ? herm(a.pole, b.pole, tan(i, k, gp), tan(i + 1, k, gp)) : b.pole || a.pole;
        out[k] = pole ? { to, pole } : { to }; if (a.rel || b.rel) out[k].rel = 1; }
      else { const e = u * u * (3 - 2 * u); out[k] = blendPose3({ [k]: a }, { [k]: b }, e)[k]; if ((k === 'handL' || k === 'handR') && a !== b) out.inkHand = { ...(out.inkHand || {}), [k]: [a, b, e] }; }
    }
    return out;
  };
  return { ...at(t), _prev: at(t - 0.1) };
}
export function exprAt(t, keys, blend = 0.16) {
  const get = (e) => (typeof e === 'string' ? EXPRESSIONS[e] || EXPRESSIONS.neutral : e);
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = get(keys[i][1]); if (i === 0) return cur;
  const k = Math.round(ease.out(prog(t, keys[i][0], keys[i][0] + blend)) * 8) / 8;
  return k >= 1 ? cur : mixExpr(get(keys[i - 1][1]), cur, k);
}
const EYE0 = { open: 0.82, lid: 0, low: 0, pupil: 0.5, lookUp: 0, squintR: 0 };
function mixExpr(a, b, k) {
  const num = (x, y, d) => { const o = { ...x, ...y }; for (const key of Object.keys(o)) { const va = x[key] ?? d[key], vb = y[key] ?? d[key]; o[key] = typeof va === 'number' && typeof vb === 'number' ? lerp(va, vb, k) : (k < 0.5 ? x[key] : y[key]); } return o; };
  const ea = a.eye, eb = b.eye; let eye;
  if ((ea.closed || null) === (eb.closed || null)) eye = ea.closed ? (k < 0.5 ? ea : eb) : num(ea, eb, EYE0);
  else if (k < 0.5) eye = ea.closed ? ea : { ...ea, open: (ea.open ?? 0.82) * (1 - 2 * k) };
  else eye = eb.closed ? eb : { ...eb, open: (eb.open ?? 0.82) * (2 * k - 1) };
  const ma = a.mouth, mb = b.mouth, M0 = { w: 0.45, open: 0, curve: 0 };
  const wc = { w: lerp(ma.w ?? 0.45, mb.w ?? 0.45, k), curve: lerp(ma.curve ?? 0, mb.curve ?? 0, k) };
  const mouth = ma.type === mb.type ? num(ma, mb, M0) : k < 0.5 ? { ...ma, ...wc } : { ...mb, ...wc };
  return { eye, mouth };
}
// blinks that don't tick like a clock: 2.2–5.5 s apart, one in five doubled, plus one on every expression change (extra = key times)
export function blendPose3(a, b, k) {
  a = typeof a === 'string' ? POSES3[a] : a; b = typeof b === 'string' ? POSES3[b] : b; const o = {};
  for (const kk of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[kk] ?? b[kk], vb = b[kk] ?? a[kk];
    if (kk === 'inkHand' || kk === 'gait') continue; if (kk === 'handL' || kk === 'handR') { if (va !== vb) (o.inkHand ??= {})[kk] = [va, vb, Math.min(1, Math.max(0, k))]; }
    if (typeof va === 'number' || (Array.isArray(va) && Array.isArray(vb))) o[kk] = mixVal(va, vb, k);
    else if (va && vb && va.to && vb.to) o[kk] = { ...vb, to: mixVal(va.to, vb.to, k), pole: va.pole && vb.pole ? mixVal(va.pole, vb.pole, k) : vb.pole };
    else if (/^(arm|leg)[LR]$/.test(kk) && va && vb) o[kk] = k <= 0 ? va : k >= 1 ? vb : { mix: [va, vb], k };   // 1.0.1: angle <-> IK limbs blend smoothly
    else o[kk] = k < 0.5 ? va : vb;
  }
  return o;
}

// ---------------------------------------------------------------- faces (drawn on a canvas, mapped on the front of the head)
// eye: open (0..1.3), lid (top-lid slant: + = angry/inner-down, - = worried/inner-up), low (lower lid / smile squint 0..1),
// pupil (size), closed: 'happy' arcs; mouth: type smile|grin|open|o|flat|frown|smirk|teeth|wavy|tongue, w, open, curve
export const EXPRESSIONS = {
  neutral:    { eye: { open: 0.82, lid: 0, low: 0.05, pupil: 0.5 }, mouth: { type: 'flat', w: 0.45, curve: 0.08 } },
  smile:      { eye: { open: 0.78, lid: 0, low: 0.3, pupil: 0.5 }, mouth: { type: 'smile', w: 0.6, curve: 0.55 } },
  happy:      { eye: { closed: 'happy' }, mouth: { type: 'grin', w: 0.72, open: 0.55 } },
  joy:        { eye: { closed: 'happy' }, mouth: { type: 'open', w: 0.7, open: 0.9 } },
  smirk:      { eye: { open: 0.5, lid: 0.12, low: 0.22, pupil: 0.55 }, mouth: { type: 'smirk', w: 0.6, curve: 0.5 } },
  smug:       { eye: { open: 0.42, lid: -0.05, low: 0.2, pupil: 0.55 }, mouth: { type: 'smirk', w: 0.62, curve: 0.55 } },
  determined: { eye: { open: 0.62, lid: 0.35, low: 0.18, pupil: 0.55 }, mouth: { type: 'flat', w: 0.5, curve: -0.05 } },
  angry:      { eye: { open: 0.7, lid: 0.6, low: 0.15, pupil: 0.45 }, mouth: { type: 'teeth', w: 0.62, open: 0.45, curve: -0.35 } },
  surprised:  { eye: { open: 1.15, lid: -0.15, low: 0, pupil: 0.38 }, mouth: { type: 'o', w: 0.3, open: 0.6 } },
  shocked:    { eye: { open: 1.3, lid: -0.25, low: 0, pupil: 0.22 }, mouth: { type: 'open', w: 0.55, open: 1.0 } },
  scared:     { eye: { open: 1.2, lid: -0.45, low: 0, pupil: 0.24 }, mouth: { type: 'wavy', w: 0.6, open: 0.45 } },
  worried:    { eye: { open: 0.9, lid: -0.45, low: 0.05, pupil: 0.42 }, mouth: { type: 'frown', w: 0.4, curve: -0.3 } },
  nervous:    { eye: { open: 0.95, lid: -0.35, low: 0.05, pupil: 0.3 }, mouth: { type: 'teeth', w: 0.6, open: 0.35, curve: 0.15 } },
  sad:        { eye: { open: 0.7, lid: -0.55, low: 0.1, pupil: 0.48 }, mouth: { type: 'frown', w: 0.45, curve: -0.5 } },
  cry:        { eye: { open: 0.6, lid: -0.6, low: 0.15, pupil: 0.48, tears: true }, mouth: { type: 'wavy', w: 0.55, open: 0.55 } },
  sleepy:     { eye: { open: 0.18, lid: -0.1, low: 0, pupil: 0.5 }, mouth: { type: 'o', w: 0.18, open: 0.25 } },
  thinking:   { eye: { open: 0.72, lid: 0.15, low: 0.15, pupil: 0.45, lookUp: 0.6, squintR: 0.4 }, mouth: { type: 'smirk', w: 0.35, curve: -0.2 } },
  confused:   { eye: { open: 0.85, lid: -0.2, low: 0.05, pupil: 0.4, squintR: 0.5 }, mouth: { type: 'wavy', w: 0.45, open: 0.1 } },
  awe:        { eye: { open: 1.1, lid: -0.2, low: 0, pupil: 0.62, sparkle: true }, mouth: { type: 'o', w: 0.32, open: 0.75 } },
  evil:       { eye: { open: 0.55, lid: 0.7, low: 0.3, pupil: 0.3 }, mouth: { type: 'grin', w: 0.85, open: 0.35, curve: 0.7 } },
  dead:       { eye: { closed: 'x' }, mouth: { type: 'tongue', w: 0.5, open: 0.4 } },
  deadpan:    { eye: { closed: 'flat' }, mouth: { type: 'flat', w: 0.26, curve: 0 } },      // two flat dashes: the hero's resting comedy face
  unimpressed: { eye: { open: 0.34, lid: 0.02, low: 0.1, pupil: 0.55 }, mouth: { type: 'flat', w: 0.3, curve: -0.04 } },   // heavy upper lids
};
const _faceTex = new Map();
export function character(outfit = {}, opts = {}) {
  outfit = INK.fit(outfit, opts);   // 3.7.0 flat inked people (config "people": "ink")
  const st = S();
  const skin = '#f6eee0', dark = false;   // 4.0: the 3D body is a hidden puppet (shadows, seats, motion QC); the viewer sees the ink (ink37.js)
  const olC = outfit.outline ?? st.outline ?? (dark ? false : '#1b1430'), olW = st.outlineW ?? 0.012;
  const root = new THREE.Group(); root.name = 'character'; { const who = opts.speaker || outfit.speaker; if (who) root.userData.speaker = String(who).toUpperCase(); }
  const AG = outfit.age != null ? ageSpec(outfit.age) : null;   // 3.4.0: outfit.age (years) sets height, proportions and girth
  const scale = (outfit.scale || 1) * (AG ? AG.scale : outfit.kid ? 0.74 : 1) * (opts.s || 1);
  const body = new THREE.Group(); body.scale.setScalar(scale); root.add(body);
  // soft contact shadow on the floor under the feet (outfit.contact: false to drop it; style.contact = opacity)
  const contact = outfit.contact === false || opts.ghost ? null : new THREE.Mesh(new THREE.PlaneGeometry(0.78 * scale, 0.62 * scale), new THREE.MeshBasicMaterial({ map: contactTex(), color: 0x000000, transparent: true, opacity: S().contact ?? 0.42, depthWrite: false, fog: true }));
  if (contact) { contact.rotation.x = -Math.PI / 2; contact.position.y = 0.006; contact.renderOrder = 1; contact.castShadow = contact.receiveShadow = false; contact.name = 'contact'; root.add(contact); }
  const ghost = opts.ghost ? new THREE.MeshBasicMaterial({ color: new THREE.Color(opts.ghost.color || '#9fd0ff'), transparent: true, opacity: opts.ghost.opacity ?? 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }) : null;
  // 1.0 gloss: cloth gets a soft sheen, skin a vinyl-toy clearcoat (style.gloss 0..1.5 scales both; 0 = the matte 0.2 look)
  const G = st.gloss ?? 1, MAT = (c, o = {}) => ghost || mat(c, { rim: 1, rough: 0.6, ...(G > 0 && !(o.metal > 0.3) && !o.clearcoat ? { sheen: 0.7 * G, sheenRough: 0.5 } : {}), ...o });
  // pale skin glows faintly (as in the references: heads never go muddy, even back-lit); style.skinGlow 0..0.3
  const glowK = dark ? 0 : (st.skinGlow ?? 0.16);
  const skinM = MAT(skin, dark ? { rough: 0.55, rim: 1.0 } : { rough: 0.58, rim: 0.85, limit: st.skinLimit ?? 0.95, emissive: new THREE.Color(skin).multiplyScalar(glowK), ...(G > 0 ? { clearcoat: 0.55 * G, clearcoatRough: 0.32, sheen: 0 } : {}) });
  const olM = olC && !ghost ? new THREE.MeshBasicMaterial({ color: new THREE.Color(olC), side: THREE.BackSide, fog: true }) : null;
  const V2 = build2(outfit), B0 = V2 ? BODY2 : BODY;   // 2.0.1
  const AK = outfit.arms ?? S().arms ?? (LEGACY ? 1 : V2 ? 1.2 : 1.25);   // 1.0.2: arm length factor (1.25 = a raised hand clears the big head)
  const B = { ...(AK === 1 ? B0 : { ...B0, upperArm: B0.upperArm * AK, foreArm: B0.foreArm * AK }), ...(AG ? AG.body : {}), ...(outfit.body || {}) };   // 3.0: outfit.body overrides proportions (ages, builds)
  root.userData.build = V2 ? 2 : 1; root.userData.bodyScale = scale; if (outfit.nvUnit) root.userData.body2d = B;   // 5.0.0: walks and turns use the drawn legs
  // 2.0.1 waist: every top narrows toward the hem and fills out at the chest (x and z scaled by height); hem bands and rows follow
  const waist = (y) => V2 ? 0.9 + 0.15 * smooth((y + 0.08) / 0.46) : 1;
  const warp = (geo) => { if (!V2) return geo; const ps = geo.attributes.position; for (let i = 0; i < ps.count; i++) { const f = waist(ps.getY(i)); ps.setX(i, ps.getX(i) * f); ps.setZ(i, ps.getZ(i) * f); } geo.computeVertexNormals(); return geo; };
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true), unitSph = new THREE.SphereGeometry(1, 22, 16);
  const add = (m, parent = body) => { m.castShadow = !ghost; m.receiveShadow = !ghost; parent.add(m); return m; };
  // outline hull: a back-face copy pushed out by olW (scaled for spheres/lathes, or an explicit radius for segments)
  const hull = (m, k = 1.06) => { if (!olM) return null; const h = new THREE.Mesh(m.geometry, olM); h.castShadow = false; h.receiveShadow = false; h.scale.setScalar(k); m.add(h); return h; };
  // frames
  const pelvis = new THREE.Group(); body.add(pelvis);
  const chest = new THREE.Group(); pelvis.add(chest);
  const neck = new THREE.Group(); neck.position.set(0, B.chestH, 0); chest.add(neck);
  const head = new THREE.Group(); head.position.set(0, B.headR + B.neck, 0); neck.add(head);
  const neckM = add(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, B.neck + 0.06, 14), skinM), neck); neckM.position.y = (B.neck + 0.06) / 2 - 0.02; hull(neckM, 1 + olW / 0.034);
  const top = outfit.top ?? 'hoodie', chunky = top === 'hoodie' || top === 'jacket' || top === 'puffer', sleeveLong = chunky || top === 'suit' || top === 'labcoat' || top === 'aodai', sleeveShort = !sleeveLong;
  // torso (lathe profile, elliptical section). Hoodies are boxy and generous, like a 3D cartoon.
  const prof = top === 'none' ? [[0.001, -0.02], [0.06, 0], [0.065, 0.2], [0.07, 0.4], [0.05, 0.47], [0.001, 0.48]]
    : chunky ? [[0.001, -0.17], [0.19, -0.17], [0.205, -0.13], [0.2, 0.05], [0.205, 0.28], [0.205, 0.38], [0.18, 0.45], [0.11, 0.5], [0.06, 0.52], [0.001, 0.52]]
    : [[0.001, -0.07], [0.16, -0.07], [0.172, -0.03], [0.165, 0.12], [0.172, 0.28], [0.178, 0.37], [0.15, 0.44], [0.09, 0.49], [0.055, 0.51], [0.001, 0.51]];
  const torsoGeo = warp(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32)); { const g = outfit.girth || (AG ? AG.girth : 1); torsoGeo.scale(g, 1, (top === 'none' ? 1 : 0.7) * g); }   // 3.0 girth
  // 1.0: a "seated" morph of the torso: the hem below the hips gathers up to the hip line and bunches out a little, so a
  // jacket or hoodie rests on the seat instead of passing through it (driven by the sit amount in pose()).
  { const pos = torsoGeo.attributes.position, sitP = new Float32Array(pos.array.length), lowY = prof[0][1];
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = y < 0 && lowY < 0 ? clamp(y / lowY) : 0;
      sitP[i * 3] = x * (1 + 0.1 * k); sitP[i * 3 + 1] = y < 0 ? y * 0.1 : y; sitP[i * 3 + 2] = z * (1 + 0.18 * k) + (z > 0 ? 0.02 * k : 0); }
    torsoGeo.morphAttributes.position = [new THREE.Float32BufferAttribute(sitP, 3)]; }
  const torso = add(new THREE.Mesh(torsoGeo, skinM), chest); hull(torso, 1 + olW / 0.2);
  const skirt = null;
  // --- head
  const skull = add(new THREE.Mesh(new THREE.SphereGeometry(B.headR, 48, 32), skinM), head); hull(skull, 1 + (olW * 1.15) / B.headR);
  const hairG = new THREE.Group(); head.add(hairG);
  // --- limbs: segments (cylinder + joint spheres) re-oriented every frame; outlines follow with a bigger radius
  const segs = [];
  // 2.0.1: k < 1 tapers a segment toward its end (thigh: full at the hip, slimmer at the knee)
  const seg = (r, m, capEnd = true, k = 1) => { const geo = k === 1 ? unitCyl : new THREE.CylinderGeometry(k, 1, 1, 18, 1, true); const c = add(new THREE.Mesh(geo, m), body); const j = capEnd ? add(new THREE.Mesh(unitSph, m), body) : null; const s = { r, c, j, k }; if (olM) { s.oc = new THREE.Mesh(geo, olM); s.oj = capEnd ? new THREE.Mesh(unitSph, olM) : null; body.add(s.oc); if (s.oj) body.add(s.oj); } segs.push(s); return s; };
  const bareLegs = !outfit.legs, pantsM = skinM, sleeveM = skinM;
  const limbR = dark ? B.limbR : B.limbR * 0.85;
  const armR = sleeveLong ? (chunky ? 0.068 : 0.058) : limbR;
  const L = {};
  const RA = sleeveLong ? { up: armR * 1.04, upK: 0.86, lo: armR * 0.92, loK: 0.8 } : { up: 0.04, upK: 0.8, lo: 0.033, loK: 0.68 };
  for (const side of ['L', 'R']) {
    L['up' + side] = seg(RA.up, skinM, true, RA.upK); L['lo' + side] = seg(RA.lo, skinM, false, RA.loK);
    L['th' + side] = V2 ? seg(bareLegs ? limbR * 1.25 : 0.074, pantsM, true, bareLegs ? 0.8 : 0.76) : seg(bareLegs ? limbR : 0.062, pantsM);
    L['sh' + side] = V2 ? seg(bareLegs ? limbR : 0.057, pantsM, true, bareLegs ? 0.85 : 0.8) : seg(bareLegs ? limbR : 0.056, pantsM);
  }
  // hands: balls (mittens) in the skin colour unless gloves are given
  const handR = dark ? 0.055 : 0.074;   // ball hands are big in the pale look
  const gloveM = skinM;
  const hands = {};
  for (const side of ['L', 'R']) {
    const h = new THREE.Group(); add(h);
    const palm = add(new THREE.Mesh(unitSph, gloveM), h);
    const thumb = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.035, 4, 8), gloveM), h);
    const fing = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.06, 4, 8), gloveM), h);
    hull(palm, 1 + olW / handR); hull(fing, 1.3); hull(thumb, 1.3);
    const f4 = [0, 1, 2, 3].map(i => { const m = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.075 - (i === 3 ? 0.018 : 0) + (i === 1 ? 0.008 : 0), 4, 8), gloveM), h); m.visible = false; hull(m, 1.3); return m; });   // 1.0.3 fingers
    hands[side] = { g: h, palm, thumb, fing, f4, mode: '' };
  }
  // feet: sneakers if shoes given, else round stick-figure feet
  const feet = {};
  for (const side of ['L', 'R']) { const f = new THREE.Group(); add(f); const ft = add(new THREE.Mesh(unitSph, skinM), f); ft.scale.set(0.05, 0.04, 0.09); ft.position.set(0, 0.03, 0.04); feet[side] = f; }
  const prop = heldProp(outfit, { MAT, add, body });
  // ---------------------------------------------------------------- posing
  const tmp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const place = (s, A, Bp, r) => {
    const len = A.distanceTo(Bp); s.c.position.copy(A).add(Bp).multiplyScalar(0.5); tmp.copy(Bp).sub(A); if (len > 1e-6) s.c.quaternion.setFromUnitVectors(up, tmp.normalize()); s.c.scale.set(r, len, r);
    const re = r * (s.k || 1); if (s.j) { s.j.position.copy(Bp); s.j.scale.setScalar(re); }
    if (s.oc) { s.oc.position.copy(s.c.position); s.oc.quaternion.copy(s.c.quaternion); s.oc.scale.set(r + olW, len, r + olW); if (s.oj) { s.oj.position.copy(Bp); s.oj.scale.setScalar(re + olW); } }
  };
  const eul = (a) => new THREE.Euler(a[0] * D2R, a[1] * D2R, a[2] * D2R, 'YXZ');
  const toBody = (frame, v) => { frame.updateWorldMatrix(true, false); const w = v.clone().applyMatrix4(frame.matrixWorld); return body.worldToLocal(w); };
  const fkArm = (a, s) => { const [raise, az, bend0, twist] = a, bend = Math.max(0, Math.min(165, bend0)); /* 1.0.2: no reverse elbow */ const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * az * D2R, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-raise * D2R, 0, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(up, -s * (twist || 0) * D2R)); const d = new THREE.Vector3(0, -1, 0).applyQuaternion(Q), b = new THREE.Vector3(0, 0, 1).applyQuaternion(Q); const d2 = d.clone().multiplyScalar(Math.cos(bend * D2R)).addScaledVector(b, Math.sin(bend * D2R)); return [d, d2, b]; };
  const fkLeg = (a, s) => { const [lift, side, knee0, twist] = a, knee = Math.max(0, Math.min(165, knee0)); /* 1.0.2: no reverse knee */ const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * side * D2R)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-lift * D2R, 0, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(up, s * (twist || 0) * D2R)); const d = new THREE.Vector3(0, -1, 0).applyQuaternion(Q), b = new THREE.Vector3(0, 0, -1).applyQuaternion(Q); const d2 = d.clone().multiplyScalar(Math.cos(knee * D2R)).addScaledVector(b, Math.sin(knee * D2R)); return [d, d2, b]; };
  const ik = (A, T, l1, l2, pole) => { const dv = T.clone().sub(A); let d = dv.length(); d = clamp(d, Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999); const u = dv.normalize(); const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); const pv = pole.clone().sub(A); pv.addScaledVector(u, -pv.dot(u)); if (pv.lengthSq() < 1e-8) pv.set(0, 0, 1); pv.normalize(); return A.clone().addScaledVector(u, Math.cos(a) * l1).addScaledVector(pv, Math.sin(a) * l1); };
  const setHand = (H, mode, A, Bp, s = 1) => {
    H.g.position.copy(Bp); tmp.copy(Bp).sub(A).normalize();
    const G = FINGERS[mode];
    if (G) {   // 1.0.3 finger gestures: a real hand frame so the palm faces where the gesture needs it (count / peace: palm to the
      // viewer; thumbs up: palm toward the body's middle, thumb to the sky) and the thumb sits on the correct side for each hand
      const fd = G.palm === 'mid' ? tmp.clone() : new THREE.Vector3(0, 1, 0).multiplyScalar(0.9).addScaledVector(tmp, 0.25).normalize();   // count / peace: the wrist bends so the fingers stand up
      const yL = fd.negate(), pn = (G.palm === 'mid' ? new THREE.Vector3(-s, 0, 0) : new THREE.Vector3(0, 0, 1));
      let zL = pn.addScaledVector(yL, -pn.dot(yL)); if (zL.lengthSq() < 1e-4) zL = new THREE.Vector3(0, 1, 0).addScaledVector(yL, -yL.y); zL.normalize();
      const xL = new THREE.Vector3().crossVectors(yL, zL).normalize(); H.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xL, yL, zL));
      const hint = G.thumbTo === 'up' ? new THREE.Vector3(0, 1, 0) : G.thumbTo === 'down' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(-s, 0, 0);
      const sg = xL.dot(hint) >= 0 ? 1 : -1, key = mode + sg; if (H.mode === key) return; H.mode = key;
      H.palm.scale.set(handR * 0.95, handR * 1.0, handR * 0.8); H.palm.position.set(0, -handR * 0.75, 0); H.fing.visible = false;
      H.thumb.visible = true;
      if (G.thumb === 'out') { H.thumb.position.set(sg * handR * 0.95, -handR * 0.75, 0); H.thumb.rotation.set(0, 0, Math.atan2(-sg * 0.85, -0.5)); }
      else if (G.thumb === 'up') { H.thumb.position.set(sg * handR * 1.05, -handR * 0.55, handR * 0.1); H.thumb.rotation.set(0, 0, -sg * Math.PI / 2); }
      else { H.thumb.position.set(sg * handR * 0.25, -handR * 1.05, handR * 0.62); H.thumb.rotation.set(0, 0, sg * 1.25); }
      const spread = G.spread || 0;
      H.f4.forEach((m, i) => { const on = G.f[i]; m.visible = !!on; if (!on) return; const x = sg * handR * (0.48 - i * 0.32), a = sg * (1.5 - i) * spread;
        m.position.set(x - Math.sin(a) * handR * 1.1, -handR * (i === 1 ? 2.25 : i === 3 ? 2.0 : 2.15), 0); m.rotation.set(0, 0, a); });
      return;
    }
    H.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), tmp);
    if (H.mode === mode) return; H.mode = mode; H.f4.forEach(m => { m.visible = false; });
    const open = mode === 'open', point = mode === 'point';
    if (mode === 'grip' || mode === 'pinch' || mode === 'cup') {   // 1.0.2 grips
      const g = mode === 'grip', pc = mode === 'pinch';
      H.palm.scale.set(handR * (g ? 1.0 : 1.05), handR * (pc ? 1.0 : 1.1), handR * (g ? 1.0 : 0.8)); H.palm.position.set(0, -handR * 0.75, 0);
      H.thumb.visible = true; H.thumb.position.set(handR * (g ? 0.55 : 0.7), -handR * (g ? 1.0 : 0.9), handR * (g ? 0.75 : 0.5)); H.thumb.rotation.set(g ? 0.9 : 0.4, 0, g ? 1.2 : 0.7);
      H.fing.visible = true; H.fing.position.set(0, -handR * (pc ? 1.75 : 1.55), handR * (g ? 0.55 : 0.4)); H.fing.scale.set(pc ? 0.8 : 2.4, pc ? 0.85 : 0.55, g ? 0.9 : 0.75); return;
    }
    H.palm.scale.set(handR, open ? handR * 1.25 : handR * 1.05, open ? handR * 0.55 : handR * 0.95); H.palm.position.set(0, -handR * 0.75, 0);
    H.thumb.position.set(handR * 0.75, -handR * 0.55, handR * 0.35); H.thumb.rotation.set(0, 0, open ? 0.9 : 0.4); H.thumb.visible = open || point;
    H.fing.visible = point || open; H.fing.position.set(0, -handR * 2.1, 0); H.fing.scale.set(1, point ? 1 : 0.9, open ? 0.6 : 1);
    if (open) { H.fing.scale.set(2.8, 0.75, 0.55); H.fing.position.set(0, -handR * 1.9, 0); }
  };
  const setFoot = (F, ankle, d2, flat, yawFwd, pitch) => {
    F.position.copy(ankle).add(new THREE.Vector3(0, V2 ? -B.ankleY + 0.012 : -B.ankleY * 0.15, 0));   // 2.0.1: the sole touches the floor
    const fwd = yawFwd.clone();
    if (pitch != null) { const a = pitch * D2R, dir = fwd.clone().multiplyScalar(Math.cos(a)).add(new THREE.Vector3(0, Math.sin(a), 0)).normalize(), x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), y = new THREE.Vector3().crossVectors(dir, x).normalize(); F.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir)); return; } const hinge = new THREE.Vector3().crossVectors(d2, fwd); const natural = new THREE.Vector3().crossVectors(hinge.lengthSq() > 1e-6 ? hinge.normalize() : new THREE.Vector3(1, 0, 0), d2).normalize().negate();
    const dir = natural.lerp(fwd, flat).normalize(); const m = new THREE.Matrix4(); const x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(); const y = new THREE.Vector3().crossVectors(dir, x).normalize(); m.makeBasis(x, y, dir); F.quaternion.setFromRotationMatrix(m);
  };
  // 1.0: clothes on a seat. sitK (0..1) from the thigh lift and the dropped hips: the torso hem gathers up (morph), trims and
  // bands below the hips follow it, and a skirt or dress spreads over the seat at hip level instead of hanging through it.
  const seated = (p) => {
    const lift = ((Array.isArray(p.legL) ? p.legL[0] : 0) + (Array.isArray(p.legR) ? p.legR[0] : 0)) / 2;
    const k = clamp((lift - 40) / 40) * clamp(-(p.y || 0) / 0.12);
    if (torso.morphTargetInfluences) { torso.morphTargetInfluences[0] = k; for (const h of torso.children) if (h.morphTargetInfluences) h.morphTargetInfluences[0] = k; }
  };
  // 1.0 secondary motion: motion helpers (walkTo, climb, jump3, turn3) leave root.userData.mo = { v, phase, vy, yawRate } for this
  // frame; the hair bounces and sweeps back, hoodie strings and the bag swing a beat behind the steps. Pure function of time.
  const secondary = (p) => {
    const mo = root.userData.mo || {}; root.userData.mo = null;
    const sp = clamp((mo.v || 0) / 2.6), ph = mo.phase || 0, bob = Math.sin(2 * ph - 0.9), vy = clamp((mo.vy || 0) / 3, -1, 1), yr = clamp((mo.yawRate || 0) / 6, -1, 1);
    const q = p._prev, dSp = q ? clamp(((p.spine?.[0] || 0) - (q.spine?.[0] || 0)) / 20, -1, 1) : 0;
    hairG.rotation.x += (-0.09 * sp + 0.035 * bob * sp + 0.1 * vy) ; hairG.rotation.z += 0.03 * Math.sin(ph) * sp - 0.08 * yr; hairG.position.y = 0.006 * bob * sp;
  };
  // 1.0.1: limb points for any spec. armPts / legPts → [joint, end] in body space; limbMix blends two specs (nested mixes too)
  // by lerping the joint and end points and restoring the bone lengths, so a pose blend never jumps between solvers.
  const armPts = (a, sh, s) => { if (a.mix) return limbMix(a, sh, s, armPts, B.upperArm, B.foreArm);
    if (Array.isArray(a)) { const [d, dd] = fkArm(a, s); const bq = body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(chest.getWorldQuaternion(new THREE.Quaternion())); d.applyQuaternion(bq); dd.applyQuaternion(bq); const el = sh.clone().addScaledVector(d, B.upperArm); return [el, el.clone().addScaledVector(dd, B.foreArm)]; }
    const T = new THREE.Vector3(...a.to), el = ik(sh, T, B.upperArm, B.foreArm, a.pole ? new THREE.Vector3(...a.pole) : sh.clone().add(new THREE.Vector3(s * 0.4, -0.3, -0.5))); return [el, el.clone().add(T.clone().sub(el).setLength(B.foreArm))]; };
  const legPts = (lg, hp, s) => { if (lg.mix) return limbMix(lg, hp, s, legPts, B.thigh, B.shin);
    if (Array.isArray(lg)) { const [d, dd] = fkLeg(lg, s); const bq = body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(pelvis.getWorldQuaternion(new THREE.Quaternion())); d.applyQuaternion(bq); dd.applyQuaternion(bq); const kn = hp.clone().addScaledVector(d, B.thigh); return [kn, kn.clone().addScaledVector(dd, B.shin)]; }
    const T = new THREE.Vector3(...lg.to), kn = ik(hp, T, B.thigh, B.shin, lg.pole ? new THREE.Vector3(...lg.pole) : hp.clone().add(new THREE.Vector3(s * 0.05, 0, 1))); return [kn, kn.clone().add(T.clone().sub(kn).setLength(B.shin))]; };
  const limbMix = (m, base, s, pts, l1, l2) => { const [j0, e0] = pts(m.mix[0], base, s), [j1, e1] = pts(m.mix[1], base, s), k = m.k;
    const e = e0.clone().lerp(e1, k), jGuess = j0.clone().lerp(j1, k), j = ik(base, e, l1, l2, jGuess.clone().multiplyScalar(2).sub(base.clone().add(e).multiplyScalar(0.5)));
    return [j, j.clone().add(e.clone().sub(j).setLength(l2))]; };
  // 1.0.3 hand rest: a hand that would sink into a desk, table, podium, counter or seat top (static furniture tops between 0.3 and
  // 1.35 m, found once per scene) is lifted onto the surface and the arm re-solved, so resting hands lie on the top
  const restHand = (el, wr, sh) => {
    let sc = root; while (sc.parent) sc = sc.parent; if (!sc.isScene) return null; const boxes = restBoxes(sc); if (!boxes.length) return null;
    // the lift fades in over the last 6 cm inside the top's edges and fades out deep below it, so an arm sweeping past a desk
    // edge never snaps (a hard on / off made forearms jump in one frame)
    const w = body.localToWorld(wr.clone()), lift = handR * 0.85 * (root.scale.y || 1); let best = 0, goal = 0;
    for (const b of boxes) { if (w.y >= b[4] + lift || w.y <= b[4] - 0.3) continue;
      const edge = Math.min(w.x - b[0], b[1] - w.x, w.z - b[2], b[3] - w.z); if (edge <= -0.02) continue;
      const sm = (u) => u * u * (3 - 2 * u), k = sm(clamp((edge + 0.02) / 0.08)) * sm(clamp((w.y - (b[4] - 0.3)) / 0.1));
      if (k > best) { best = k; goal = b[4] + lift; } }
    if (best < 0.01) return null;
    w.y += (goal - w.y) * best; const T = body.worldToLocal(w), e = ik(sh, T, B.upperArm, B.foreArm, el.clone().multiplyScalar(2).sub(sh.clone().add(T).multiplyScalar(0.5)));
    return [e, e.clone().add(T.clone().sub(e).setLength(B.foreArm))];
  };
  const JB = { L: {}, R: {} };   // 1.0.2: last solved joint points in body space (root.joints() → world)
  root.pose = (p) => {
    p = typeof p === 'string' ? POSES3[p] : p;
    // follow-through: hair lags the head and the body stretches a little when it rises or drops fast (poses from posesAt3 carry _prev)
    const q = p._prev; let sy = 1;
    if (q) { const dp = (p.head?.[0] || 0) + (p.spine?.[0] || 0) - (q.head?.[0] || 0) - (q.spine?.[0] || 0), dyw = (p.head?.[1] || 0) + (p.spine?.[1] || 0) - (q.head?.[1] || 0) - (q.spine?.[1] || 0);
      hairG.rotation.set(clamp(-dp * 0.35, -9, 9) * D2R, clamp(-dyw * 0.3, -9, 9) * D2R, 0); sy = 1 + clamp(((p.y || 0) - (q.y || 0)) * 0.9, -0.06, 0.06); }
    else hairG.rotation.set(0, 0, 0);
    secondary(p);
    body.scale.set(scale / Math.sqrt(sy), scale * sy, scale / Math.sqrt(sy));
    if (contact) { const lying = Math.abs((p.hips || [0])[0]) > 45, up = Math.max(0, p.y || 0); contact.visible = !lying; const k = clamp(1 - up * 1.6, 0.35, 1); contact.scale.set(k, k, 1); contact.material.opacity = (S().contact ?? 0.42) * k * (contact.userData.fade ?? 1); }
    root.userData.pose0 = p; let dang = null; if (outfit.nvUnit && !p.gait) { dang = dang2D(p, outfit.nvUnit); p = dang.p; } root.userData.dang = dang; root.userData.nam = Math.abs((p.hips || [0])[0]) > 45;   // 5.1.0: low poses get a real squat / hugged knees / lotus / flat-legged body
    seated(p);
    // 2.0.1: hips lower than a crouch (sitting, kneeling, lying) keep their old height above the floor, so chairs, beds and desks
    // still fit; standing poses rise with the longer legs. Built-in hand targets (rel) move up with the body when standing.
    if (outfit.nvUnit && p.gait && !p.gait.o.body) { const q = walkPose2(p.gait.ph, { ...p.gait.o, body: B }); p = { ...p, gait: q.gait, y: q.y, sx: q.sx, legL: q.legL, legR: q.legR, footL: q.footL, footR: q.footR }; }   // 5.0.0: a walk made without the character (T.walkPose3) is re-paced for these legs
    const dH = B.hipY - BODY.hipY, kSeat = V2 && !(p.gait && outfit.nvUnit) ? smooth((-(p.y || 0) - 0.06) / 0.08) : 0, yy = (p.y || 0) - dH * kSeat, up2 = dH * (1 - kSeat);
    if (V2 && up2 > 1e-4) { const sh = (a) => !a || Array.isArray(a) ? a : a.mix ? { ...a, mix: a.mix.map(sh) } : a.rel && a.to ? { ...a, to: [a.to[0], a.to[1] + up2, a.to[2]], pole: a.pole && [a.pole[0], a.pole[1] + up2, a.pole[2]] } : a; p = { ...p, armL: sh(p.armL), armR: sh(p.armR) }; }
    pelvis.position.set(V2 ? p.sx || 0 : 0, dang?.san ? lerp(B.hipY + yy, 52 * outfit.nvUnit, dang.san) : B.hipY + yy, 0); pelvis.rotation.copy(eul(p.hips || [0, 0, 0]));
    if (outfit.nvUnit && (p.hips || [0])[0] < -60 && (p.y || 0) < -0.4) pelvis.position.y = 42 * outfit.nvUnit + (p.y || 0) + 0.5;   // 5.1.0: the drawn back is thinner than the toy's: lie on the mat, not above it
    if (outfit.nvUnit && root.userData.nam) pelvis.position.z += Math.max(0, 0.85 - B.chestH - B.neck - B.headR) * Math.sin(p.hips[0] * D2R) * smooth((-(p.y || 0) - 0.2) / 0.15), lenGoi(root, pelvis, body, B, p);   // 5.1.0: lying spots were measured on the taller toy body: slide up so the head lies on the pillow
    if (dang?.ghe) { body.updateMatrixWorld(true); const g = matGhe(root, pelvis); if (g != null) { const h = body.worldToLocal(pelvis.getWorldPosition(new THREE.Vector3()).setY(g)).y + 46 * outfit.nvUnit; pelvis.position.y += (h - pelvis.position.y) * dang.ghe; } }   // 5.1.0: the hips come down (or up) onto the seat that is really there
    chest.rotation.copy(eul(p.spine || [0, 0, 0])); head.rotation.copy(eul(p.head || [0, 0, 0]));
    // 3.0 upper spine: p.chest2 [pitch, yaw, roll] bends the upper back (neck, head and shoulders) about a pivot mid-chest
    const c2 = p.chest2 && p.chest2.map(v => clamp(v, -40, 40)), PV = new THREE.Vector3(0, B.chestH * 0.55, 0);
    if (c2) { neck.position.set(0, B.chestH, 0).sub(PV).applyEuler(eul(c2)).add(PV); neck.rotation.copy(eul(c2)); } else { neck.position.set(0, B.chestH, 0); neck.rotation.set(0, 0, 0); }
    body.updateMatrixWorld(true);
    if (V2 && kSeat > 0 && !(dang?.san > 0.5) && !(outfit.nvUnit && (p.hips || [0])[0] < -45)) {   // floor guard (not lying on the back: a kicking leg lifted the whole sleeper half a metre): longer legs must not sink through the floor (kneeling, crouching, squatting)
      let low = 1; for (const [side, s] of [['L', 1], ['R', -1]]) { const lg = p['leg' + side] || [0, 3, 2, 0]; if (!Array.isArray(lg) && !lg.mix) continue; const [kn, an] = legPts(lg, toBody(pelvis, new THREE.Vector3(s * B.hipX, 0, 0)), s); low = Math.min(low, kn.y - 0.06, an.y - B.ankleY); }
      if (low < 0) { pelvis.position.y -= low * kSeat; body.updateMatrixWorld(true); }
      else if (outfit.nvUnit && low > 0 && low < 0.3 && ['L', 'R'].every(q => Array.isArray(p['leg' + q]) && p['leg' + q][2] >= 105)) { pelvis.position.y -= low * kSeat; body.updateMatrixWorld(true); } }   // 5.0.0: the drawn people have shorter legs: a squat comes down until the feet stand
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const shL = new THREE.Vector3(s * (chunky ? B.shoulderX + 0.02 : B.shoulderX), B.shoulderY, 0), cl = p['clav' + side];   // 3.0 clavicle: clavL/R [up, fwd] -1..1
      if (cl) shL.add(new THREE.Vector3(0, clamp(cl[0] || 0, -1, 1) * 0.05, clamp(cl[1] || 0, -1, 1) * 0.05));
      if (c2) shL.sub(PV).applyEuler(eul(c2)).add(PV);
      const sh = toBody(chest, shL);
      const a = p['arm' + side] || [6, 12, 12, 0]; let el, wr, d2;
      if (a && a.mix) { [el, wr] = limbMix(a, sh, s, armPts, B.upperArm, B.foreArm); d2 = wr.clone().sub(el).normalize(); }
      else if (Array.isArray(a)) { const [d, dd] = fkArm(a, s); const bq = body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(chest.getWorldQuaternion(new THREE.Quaternion())); d.applyQuaternion(bq); dd.applyQuaternion(bq); el = sh.clone().addScaledVector(d, B.upperArm); wr = el.clone().addScaledVector(dd, B.foreArm); d2 = dd; }
      else { const T = new THREE.Vector3(...a.to); el = ik(sh, T, B.upperArm, B.foreArm, a.pole ? new THREE.Vector3(...a.pole) : sh.clone().add(new THREE.Vector3(s * 0.4, -0.3, -0.5))); wr = el.clone().add(T.clone().sub(el).setLength(B.foreArm)); d2 = wr.clone().sub(el).normalize(); }
      if (outfit.rest !== false && !p.noRest) { const r = restHand(el, wr, sh); if (r) { [el, wr] = r; d2 = wr.clone().sub(el).normalize(); } }   // 1.0.3
      { const to = (q) => (q?.mix ? q.mix.some(to) : !!q && !Array.isArray(q)); (root.userData.armTo ??= {})[side] = to(a); }   // 5.0.0: a hand with a target must land on it in the 2D drawing too
      place(L['up' + side], sh, el, L['up' + side].r); place(L['lo' + side], el, wr, L['lo' + side].r);
      { const hk = 'hand' + side, m = p.inkHand?.[hk], now = p[hk] || 'relaxed'; (root.userData.hand ??= {})[side] = m && (m[2] < 0.5 ? m[0] : m[1]) === now ? m : [now, now, 0]; }   // 3.7.0: the pen grows fingers with the blend
      setHand(hands[side], p['hand' + side] || 'relaxed', el, wr, s);
      const hp = toBody(pelvis, new THREE.Vector3(s * B.hipX, 0, 0)); const lg = p['leg' + side] || [0, 3, 2, 0]; let kn, an, ld2;
      if (lg && lg.mix) { [kn, an] = limbMix(lg, hp, s, legPts, B.thigh, B.shin); ld2 = an.clone().sub(kn).normalize(); }
      else if (Array.isArray(lg)) { const [d, dd] = fkLeg(lg, s); const bq = body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(pelvis.getWorldQuaternion(new THREE.Quaternion())); d.applyQuaternion(bq); dd.applyQuaternion(bq); kn = hp.clone().addScaledVector(d, B.thigh); an = kn.clone().addScaledVector(dd, B.shin); ld2 = dd; }
      else { const T = new THREE.Vector3(...lg.to); kn = ik(hp, T, B.thigh, B.shin, lg.pole ? new THREE.Vector3(...lg.pole) : hp.clone().add(new THREE.Vector3(s * 0.05, 0, 1))); an = kn.clone().add(T.clone().sub(kn).setLength(B.shin)); ld2 = an.clone().sub(kn).normalize(); }
      let plant = 0;
      if (V2 && Array.isArray(lg) && p.plant !== false) {   // 2.0.1: a standing leg keeps its foot on the floor: the knee gives instead
        plant = smooth((0.1 - Math.abs(p.y || 0)) / 0.04) * smooth((32 - Math.abs(lg[0])) / 10) * smooth((50 - lg[2]) / 12);
        if (plant > 0.001) { const goal = an.clone(); goal.y = lerp(an.y, B.ankleY, plant); kn = ik(hp, goal, B.thigh, B.shin, kn.clone().add(new THREE.Vector3(s * 0.05, 0, 0.5))); an = kn.clone().add(goal.clone().sub(kn).setLength(B.shin)); ld2 = an.clone().sub(kn).normalize(); } }
      if (outfit.nvUnit && kSeat > 0 && Array.isArray(lg) && lg[0] > 55 && lg[2] > 50 && lg[2] < 105 && Math.abs((p.hips || [0])[0]) < 30) {   // 5.0.0: on a chair the feet reach for the floor when it is close
        const gap = an.y - B.ankleY, k = gap < 0 ? 1 : kSeat * smooth((0.2 - gap) / 0.06); if (Math.abs(gap) > 0.002 && k > 0) { const goal = an.clone(); goal.y -= gap * k; kn = ik(hp, goal, B.thigh, B.shin, kn.clone().add(new THREE.Vector3(0, 0.1, 0.5))); an = kn.clone().add(goal.clone().sub(kn).setLength(B.shin)); ld2 = an.clone().sub(kn).normalize(); } }
      place(L['th' + side], hp, kn, L['th' + side].r); place(L['sh' + side], kn, an, L['sh' + side].r);
      JB[side] = { sh: sh.clone(), el: el.clone(), wr: wr.clone(), hp: hp.clone(), kn: kn.clone(), an: an.clone() };
      const yaw = (p.hips?.[1] || 0) + (Array.isArray(lg) ? s * (lg[3] || 0) : 0) + s * 6 + (p['footYaw' + side] || 0);
      setFoot(feet[side], an, ld2, Array.isArray(lg) ? lerp(p.flatFeet ?? 0.55, 1, Math.max(plant, outfit.nvUnit && lg[0] > 55 && lg[2] > 50 && Math.abs((p.hips || [0])[0]) < 30 ? kSeat : 0)) : 1, new THREE.Vector3(Math.sin(yaw * D2R), 0, Math.cos(yaw * D2R)), V2 ? p['foot' + side] ?? (plant > 0.5 || !Array.isArray(lg) ? 0 : null) : null);
    }
    return root;
  };
  // lookAt3(point, k = 1): turn the head toward a world point; k < 1 blends from the pose's own head angle (smooth turns)
  root.lookAt3 = (pt, k = 1) => {
    const a = root.lookAngles(pt); if (!a) return root;
    head.rotation.set(lerp(head.rotation.x, a[0], k), lerp(head.rotation.y, a[1], k), head.rotation.z, 'YXZ'); return root;
  };
  root.lookAngles = (pt) => {   // [pitch, yaw] the head would need to face pt (radians, clamped)
    if (!pt) return null; const p = pt.isVector3 ? pt : new THREE.Vector3(...pt); root.updateMatrixWorld(true);
    const hw = head.getWorldPosition(new THREE.Vector3()); const local = neck.worldToLocal(p.clone()).sub(neck.worldToLocal(hw.clone()));
    return [clamp(-Math.atan2(local.y, Math.hypot(local.x, local.z)), -0.6, 0.6), clamp(Math.atan2(local.x, local.z), -1.1, 1.1)];
  };
  // 5.1.0: roll a lying person about the long axis (r rad). The pose is worked out again at that roll, so hips and head stay on the bed and the pillow
  root.lan = (r) => { root.rotation.z = r; if (root.userData.pose0) root.pose(root.userData.pose0); return root; };
  root.place = (x = 0, y = 0, z = 0, yaw = 0) => { root.position.set(x, y, z); root.rotation.y = yaw; return root; };
  root.faceTo = (x, z) => { root.rotation.y = Math.atan2(x - root.position.x, z - root.position.z); return root; };
  root.headWorld = () => head.getWorldPosition(new THREE.Vector3());
  root.joints = () => { body.updateWorldMatrix(true, false); const w = (v) => body.localToWorld(v.clone()), side = (s) => { const o = {}; for (const k in JB[s]) o[k] = w(JB[s][k]); return o; };
    const sx = root.scale?.y || 1; return { L: side('L'), R: side('R'), pelvis: pelvis.getWorldPosition(new THREE.Vector3()), neck: toW(chest, 0.47), chest: toW(chest, 0.25), head: head.getWorldPosition(new THREE.Vector3()), k: sx * scale, floor: root.position.y, moving: (root.userData.mo?.v || 0) > 0.2 }; };
  const toW = (frame, y) => frame.localToWorld(new THREE.Vector3(0, y, 0));
  // 1.0.1: put something on the head (T.W.gradCap(), a crown, a party hat): sits on top, tilted back a little; o.pos / o.rot override
  root.wear = (obj, o = {}) => { head.add(obj); obj.position.set(...(o.pos || [0, BODY.headR * 1.12, -0.03])); obj.rotation.set(...(o.rot || [-0.18, 0, 0])); return obj; };
  root.handWorld = (side = 'L') => hands[side].g.getWorldPosition(new THREE.Vector3());
  root.chestWorld = () => chest.localToWorld(new THREE.Vector3(0, 0.3, 0));
  root.parts = { body, pelvis, chest, head, neck, hands, feet, skull, torso, skirt, hair: hairG, contact };
  root.hold = (obj, side = 'L', o = {}) => { const h = hands[side].g; h.add(obj); obj.position.set(...(o.pos || [0, -0.1, 0.04])); obj.rotation.set(...(o.rot || [0, 0, 0])); return obj; };
  root.setOpacity = (a) => { root.traverse(m => { if (m === contact) { m.userData.fade = a; m.material.opacity = (S().contact ?? 0.42) * a; return; } if (m.material) [].concat(m.material).forEach(mm => { mm.transparent = a < 1; mm.opacity = a; }); }); };   // the contact shadow stays see-through
  root.outfit = outfit; root.look = { skin };
  INK.attach(root, outfit, talkShape);
  if (opts.ghost) root.setOpacity(opts.ghost.opacity ?? 0.35);
  if (prop) root.hold(prop.obj, prop.side, { pos: prop.pos, rot: prop.rot });
  root.pose(opts.pose || outfit.pose || 'stand'); root.face({ expr: opts.expr || 'neutral' });
  return root;
}
let _contactTex = null;
function contactTex() { if (_contactTex) return _contactTex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _contactTex = new THREE.CanvasTexture(c); return _contactTex; }
