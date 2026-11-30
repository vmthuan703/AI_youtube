// engine/act30.js — 3.0 complex actions (T.act3.*): falls, pushes, parkour, crawling, ladders, two-person moves.
// Every helper is a pure function of t (call it in draw() every frame), places the character itself and returns the pose
// (two-person helpers return [poseA, poseB]). Times are shot-local seconds. Facing: yaw 0 = +z.
//
//   falls      fall(ch, t, {t0, dir:'back'|'front'|'left'|'right', from:[x,z], yaw, y, getUp})   impact at t0 + 0.38
//              slip(ch, t, {t0, from, yaw, speed})        walk, feet fly forward, land on the back
//              stumble(ch, t, {t0, from, yaw, speed})     walk, catch a toe, windmill, recover, walk on
//              getUp(t, {t0, from:'back'|'front'})        pose only: lying → sit / hands and knees → kneel → stand
//   two people push(a, b, t, {t0, power, fall})          a shoves b in the chest; b staggers back (fall: true → falls)
//              drag(a, b, t, {from, yaw, t0, t1, dist})   a walks backwards dragging b (lying) by the wrists
//              piggyback(a, b, t, {from, to, t0, t1})     a walks carrying b on the back
//   parkour    speedVault / kongVault(ch, t, {from, yaw, wall, h, t0, speed})   wall = distance to the obstacle, h = its height
//              wallClimb(ch, t, {from, yaw, wall, h, t0})  run, jump, hang, pull up, swing over, drop down the far side
//              jumpDownRoll(ch, t, {from, yaw, h, t0})     step off a ledge of height h, land, forward roll, stand
//              slideUnder(ch, t, {from, yaw, t0, speed})   run, baseball slide, back up running
//   moving     crawl(ch, t, {from, yaw, speed, t0, t1})   hands and knees
//              ladder(ch, t, {at:[x,z], yaw, t0, speed, h})  climb a ladder facing it (rungs every 0.3 m)
//              pushHeavy(ch, obj, t, {from, yaw, t0, t1, dist})  lean in, drive with the legs; obj moves with the hands
//   reactions  dodge(ch, t, {t0, side}) · hitReact(ch, t, {t0, dir, power}) · kick(ch, t, {t0}) (front kick, contact t0 + 0.32)
//   camera     impacts(name, o) → [times] of hits for T.cam3.shake
import * as THREE from 'three';
import { clamp, lerp, ease } from './core.js';
import { POSES3, flow3, blendPose3, walkPose3 } from './rig3d.js';
import { idle3, reachTo } from './motion3d.js';

const PI = Math.PI;
const P = (o) => ({ ...POSES3.stand, ...o });
const sm = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const fwd = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
const home = (ch) => (ch.userData.home ??= [ch.position.x, ch.position.z, ch.rotation.y, ch.position.y]);
function put(ch, from, yaw, d, y = 0, side = 0) { const [fx, fz] = fwd(yaw); ch.position.set(from[0] + fx * d + fz * side, y, from[1] + fz * d - fx * side); ch.rotation.set(0, yaw, 0); }
const run = (t, sp) => { const ph = t * PI * 2 * 1.35; return walkPose3(ph, { run: true }); };
const walk = (t) => walkPose3(t * PI * 2 * 0.9);

// ---------------------------------------------------------------- lying / getting up
export const LIE = {
  back: P({ y: -0.5, hips: [-86, 0, 0], spine: [-2, 0, 0], head: [16, 0, 0], armL: [95, 80, 25, 0], armR: [90, 85, 20, 0], legL: [10, 6, 28, 0], legR: [4, 8, 12, 0], handL: 'open', handR: 'open' }),
  front: P({ y: -0.5, hips: [88, 0, 0], spine: [4, 0, 0], head: [-40, 0, 0], armL: [165, 40, 25, 0], armR: [160, 45, 30, 0], legL: [-4, 6, 8, 0], legR: [-4, 6, 22, 0], handL: 'open', handR: 'open' }),
  left: P({ y: -0.52, hips: [0, 0, 84], spine: [0, 0, 4], head: [0, 0, -30], armL: [150, 90, 30, 0], armR: [40, 10, 60, 0], legL: [20, 4, 30, 0], legR: [30, 4, 50, 0], handL: 'open', handR: 'open' }),
  right: P({ y: -0.52, hips: [0, 0, -84], spine: [0, 0, -4], head: [0, 0, 30], armR: [150, 90, 30, 0], armL: [40, 10, 60, 0], legR: [20, 4, 30, 0], legL: [30, 4, 50, 0], handL: 'open', handR: 'open' }),
};
export function getUp(t, o = {}) {
  const t0 = o.t0 ?? 0, f = o.from || 'back', lie = LIE[f];
  const keys = f === 'front'
    ? [[t0, lie], [t0 + 0.45, P({ y: -0.42, hips: [80, 0, 0], spine: [0, 0, 0], head: [-50, 0, 0], armL: [95, 5, 10, 0], armR: [95, 5, 10, 0], legL: [88, 6, 95, 0], legR: [88, 6, 95, 0], handL: 'open', handR: 'open' })]]
    : [[t0, lie], [t0 + 0.4, P({ y: -0.42, hips: [-30, 0, 0], spine: [34, 0, 0], head: [4, 0, 0], armL: [20, 40, 10, 0], armR: [20, 40, 10, 0], legL: [70, 8, 60, 0], legR: [80, 8, 90, 0], handL: 'open', handR: 'open' })]];
  return flow3(t, [...keys, [t0 + 0.85, P({ y: -0.29, spine: [22, 0, 0], legL: [85, 4, 90, 0], legR: [-10, 4, 100, 0], armL: [40, 20, 60, 0], armR: [20, 20, 30, 0], handL: 'open' })],
    [t0 + 1.35, P({ y: -0.06, spine: [10, 0, 0], legL: [30, 6, 30, 0], legR: [-6, 6, 14, 0], armL: [20, 15, 30, 0] })], [t0 + 1.75, 'stand']]);
}

// ---------------------------------------------------------------- falls (gravity timing: the drop accelerates, a small bounce on impact)
const FALL = {
  back: [P({ y: -0.1, spine: [-16, 0, 0], head: [18, 0, 0], armL: [105, 35, 30, 0], armR: [100, 30, 30, 0], legL: [24, 8, 44, 0], legR: [12, 8, 34, 0], handL: 'open', handR: 'open' }),
    P({ y: -0.4, hips: [-38, 0, 0], spine: [-8, 0, 0], head: [26, 0, 0], armL: [55, 75, 20, 0], armR: [55, 75, 20, 0], legL: [84, 8, 30, 0], legR: [70, 8, 40, 0], handL: 'open', handR: 'open' })],
  front: [P({ y: -0.06, spine: [26, 0, 0], head: [-12, 0, 0], armL: [110, 30, 20, 0], armR: [100, 34, 26, 0], legL: [-30, 6, 50, 0], legR: [40, 6, 10, 0], handL: 'open', handR: 'open' }),
    P({ y: -0.38, hips: [40, 0, 0], spine: [30, 0, 0], head: [-30, 0, 0], armL: [150, 30, 10, 0], armR: [150, 30, 10, 0], legL: [-20, 6, 30, 0], legR: [-10, 6, 40, 0], handL: 'open', handR: 'open' })],
  left: [P({ y: -0.1, hips: [0, 0, 20], spine: [0, 0, 12], head: [0, 0, -20], armL: [80, 95, 20, 0], armR: [120, 60, 30, 0], legL: [10, 20, 30, 0], legR: [10, 4, 40, 0], handL: 'open', handR: 'open' }),
    P({ y: -0.36, hips: [0, 0, 50], spine: [0, 0, 10], head: [0, 0, -28], armL: [110, 95, 10, 0], armR: [90, 40, 50, 0], legL: [30, 8, 50, 0], legR: [40, 4, 60, 0], handL: 'open', handR: 'open' })],
};
FALL.right = FALL.left.map(p => mirror(p));
export function mirror(p) {   // a pose seen in a mirror (left ↔ right)
  const m3 = (a) => a && [a[0], -a[1], -a[2]], o = { ...p, hips: m3(p.hips), spine: m3(p.spine), head: m3(p.head), chest2: m3(p.chest2), armL: p.armR, armR: p.armL, legL: p.legR, legR: p.legL, handL: p.handR, handR: p.handL, clavL: p.clavR, clavR: p.clavL };
  return o;
}
export function fall(ch, t, o = {}) {
  const t0 = o.t0 ?? 0.5, dir = o.dir || 'back', h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], k = sm(t, t0, t0 + 0.6);
  const slide = { back: -0.55, front: 0.45, left: 0, right: 0 }[dir], side = { left: 0.5, right: -0.5 }[dir] || 0;
  put(ch, from, yaw, slide * k, o.y ?? h[3], side * k);
  const [a, b] = FALL[dir], base = o.pose || 'stand', bounce = 0.05 * Math.exp(-(t - t0 - 0.5) * 9) * Math.sin(clamp(t - t0 - 0.5, 0, 9) * 30);
  if (o.getUp != null && t >= o.getUp) return getUp(t, { t0: o.getUp, from: dir === 'front' ? 'front' : 'back' });
  const p = flow3(t, [[t0, base], [t0 + 0.16, a], [t0 + 0.36, b], [t0 + 0.56, LIE[dir]], [t0 + 2, LIE[dir]]]);
  return t > t0 + 0.5 ? { ...p, y: (p.y || 0) + Math.max(0, bounce) } : p;
}
export function slip(ch, t, o = {}) {
  const t0 = o.t0 ?? 1, sp = o.speed ?? 1.2, h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2];
  const d = t < t0 ? sp * t : sp * t0 + (1 - Math.exp(-(t - t0) * 3)) * 0.7; put(ch, from, yaw, d, o.y ?? h[3]);
  if (t < t0) return walk(t);
  return flow3(t, [[t0, walk(t0)], [t0 + 0.14, P({ y: -0.02, spine: [-24, 0, 0], head: [14, 0, 0], armL: [130, 60, 20, 0], armR: [120, 70, 20, 0], legL: [75, 6, 10, 0], legR: [30, 6, 20, 0], handL: 'open', handR: 'open' })],
    [t0 + 0.34, P({ y: -0.4, hips: [-60, 0, 0], spine: [-6, 0, 0], head: [30, 0, 0], armL: [70, 80, 20, 0], armR: [70, 80, 20, 0], legL: [70, 6, 20, 0], legR: [40, 6, 30, 0], handL: 'open', handR: 'open' })],
    [t0 + 0.55, LIE.back], [t0 + 3, LIE.back]]);
}
export function stumble(ch, t, o = {}) {
  const t0 = o.t0 ?? 1, sp = o.speed ?? 1.3, h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2];
  const slow = (tt) => tt < t0 ? sp * tt : tt < t0 + 0.9 ? sp * t0 + (tt - t0) * sp * 1.25 : sp * t0 + 0.9 * sp * 1.25 + (tt - t0 - 0.9) * sp;
  put(ch, from, yaw, slow(t), o.y ?? h[3]);
  if (t < t0 || t > t0 + 1.2) return walk(t);
  return flow3(t, [[t0, walk(t0)], [t0 + 0.18, P({ y: -0.08, spine: [30, 0, 0], head: [-16, 0, 0], armL: [120, 50, 30, 0], armR: [30, 40, 40, 0], legL: [-34, 6, 60, 0], legR: [44, 6, 30, 0], handL: 'open', handR: 'open' })],
    [t0 + 0.45, P({ y: -0.12, spine: [22, 0, 0], head: [-10, 0, 0], armL: [40, 60, 30, 0], armR: [140, 60, 30, 0], legL: [50, 6, 40, 0], legR: [-30, 6, 50, 0], handL: 'open', handR: 'open' })],
    [t0 + 0.8, P({ y: -0.05, spine: [12, 0, 0], armL: [60, 50, 40, 0], armR: [50, 50, 40, 0], legL: [-10, 6, 30, 0], legR: [26, 6, 20, 0] })], [t0 + 1.2, walk(t0 + 1.2)]]);
}

// ---------------------------------------------------------------- two people
// push(a, b, t, {t0, power, fall}): place a facing b about 0.7 m away first (in init). Hands meet b's chest at t0 + 0.12.
export function push(a, b, t, o = {}) {
  const t0 = o.t0 ?? 0.6, pw = o.power ?? 1, ha = home(a), hb = home(b), yawB = hb[2];
  const hit = t0 + 0.12, back = pw * 0.95 * (1 - Math.exp(-Math.max(0, t - hit) * 4));
  put(b, [hb[0], hb[1]], yawB, -back, hb[3]);
  const lunge = 0.22 * sm(t, t0 - 0.2, hit) * (1 - 0.6 * sm(t, hit + 0.3, hit + 1));
  put(a, [ha[0], ha[1]], ha[2], lunge, ha[3]);
  a.updateMatrixWorld(true); b.updateMatrixWorld(true);
  const chest = (s) => b.localToWorld(new THREE.Vector3(s * 0.16, 1.18, 0.12)), reach = sm(t, t0 - 0.25, hit) * (1 - sm(t, hit + 0.25, hit + 0.8));
  const restA = (s) => [s * 0.25, 0.95, 0.3];
  const pa = { ...flow3(t, [[t0 - 0.3, 'stand'], [hit, P({ y: -0.08, spine: [16, 0, 0], head: [-6, 0, 0], legL: [36, 8, 26, 0], legR: [-22, 8, 18, 0], clavL: [0, 1], clavR: [0, 1] })], [hit + 0.9, P({ spine: [4, 0, 0] })]]),
    armL: { to: lerp3(restA(1), reachTo(a, chest(1)), reach), pole: [0.9, 0.6, -0.4] }, armR: { to: lerp3(restA(-1), reachTo(a, chest(-1)), reach), pole: [-0.9, 0.6, -0.4] }, handL: 'open', handR: 'open' };
  if (o.fall) { const f = fall(b, t, { t0: hit + 0.18, dir: 'back', from: [hb[0] - Math.sin(yawB) * back, hb[1] - Math.cos(yawB) * back], yaw: yawB, y: hb[3], getUp: o.getUp }); if (t >= hit + 0.18) return [pa, f]; }
  const pb = flow3(t, [[hit, 'stand'], [hit + 0.12, P({ y: -0.04, spine: [-22, 0, 0], chest2: [-10, 0, 0], head: [20, 0, 0], armL: [70, 30, 30, 0], armR: [70, 30, 30, 0], legL: [30, 8, 30, 0], legR: [-30, 8, 30, 0], handL: 'open', handR: 'open' })],
    [hit + 0.45, P({ y: -0.08, spine: [-10, 0, 0], head: [8, 0, 0], armL: [50, 60, 30, 0], armR: [60, 60, 30, 0], legL: [-24, 8, 40, 0], legR: [20, 8, 30, 0], handL: 'open', handR: 'open' })], [hit + 1.1, 'stand']]);
  return [pa, pb];
}
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function drag(a, b, t, o = {}) {
  const ha = home(a), from = o.from || [ha[0], ha[1]], yaw = o.yaw ?? ha[2], t0 = o.t0 ?? 0.3, t1 = o.t1 ?? 4, dist = o.dist ?? 2.5, k = ease.inOut(clamp((t - t0) / (t1 - t0)));
  put(a, from, yaw, -dist * k, ha[3]);   // walks backwards (facing b)
  const [fx, fz] = fwd(yaw); b.position.set(a.position.x + fx * 1.55, ha[3], a.position.z + fz * 1.55); b.rotation.set(0, yaw + PI, 0);
  a.updateMatrixWorld(true);
  const step = (t - t0) * 2.2, legs = k > 0 && k < 1 ? Math.sin(step * PI) : 0;
  const grip = (s) => a.localToWorld(new THREE.Vector3(s * 0.12, 0.55, 0.6));
  const pa = { ...P({ y: -0.14, spine: [-18, 0, 0], head: [16, 0, 0], legL: [18 + 22 * legs, 8, 40, 0], legR: [18 - 22 * legs, 8, 40, 0] }),
    armL: { to: reachTo(a, grip(1)), pole: [0.8, 0.4, -0.3] }, armR: { to: reachTo(a, grip(-1)), pole: [-0.8, 0.4, -0.3] }, handL: 'fist', handR: 'fist' };
  const pb = { ...LIE.back, armL: [178, 10, 0, 0], armR: [178, -10, 0, 0], head: [10 + 6 * Math.sin(t * 7), 0, 0], handL: 'open', handR: 'open' };
  return [pa, pb];
}
export function piggyback(a, b, t, o = {}) {
  const ha = home(a), from = o.from || [ha[0], ha[1]], to = o.to || [from[0], from[1] + 3], t0 = o.t0 ?? 0.3, t1 = o.t1 ?? 4;
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]), d = Math.hypot(to[0] - from[0], to[1] - from[1]), k = clamp((t - t0) / (t1 - t0)), moving = k > 0 && k < 1;
  put(a, from, yaw, d * k, ha[3]);
  const base = moving ? walkPose3((t - t0) * PI * 2 * 0.8) : POSES3.stand;
  const pa = { ...base, y: (base.y || 0) - 0.05, spine: [22, 0, 0], head: [-14, 0, 0], armL: [30, -40, 100, 0], armR: [30, -40, 100, 0], handL: 'fist', handR: 'fist' };
  a.updateMatrixWorld(true); const back = a.localToWorld(new THREE.Vector3(0, 0.42 + (moving ? 0.03 * Math.abs(Math.sin((t - t0) * PI * 1.6)) : 0), -0.3));
  b.position.copy(back); b.rotation.set(0.35, yaw, 0);
  const pb = P({ y: -0.2, spine: [10, 0, 0], head: [-10, 0, 0], legL: [80, 36, 80, 0], legR: [80, 36, 80, 0], armL: [80, -30, 70, 0], armR: [80, -30, 70, 0], handL: 'open', handR: 'open' });
  return [pa, pb];
}

// ---------------------------------------------------------------- parkour
const TUCK = P({ y: -0.1, spine: [30, 0, 0], head: [-20, 0, 0], legL: [100, 10, 120, 0], legR: [100, 10, 120, 0], armL: [70, 20, 60, 0], armR: [70, 20, 60, 0], handL: 'open', handR: 'open' });
const LAND = P({ y: -0.2, spine: [26, 0, 0], head: [-14, 0, 0], legL: [60, 12, 90, 0], legR: [50, 12, 80, 0], armL: [50, 30, 40, 0], armR: [50, 30, 40, 0], handL: 'open', handR: 'open' });
function runLine(ch, t, o, extraY = () => 0) {
  const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 4.2, t0 = o.t0 ?? 0, d = Math.max(0, t - t0) * sp;
  put(ch, from, yaw, d, (o.y ?? h[3]) + extraY(d)); ch.userData.mo = { v: sp, phase: t * PI * 2 * 1.35 }; return d;
}
function vaultOver(ch, t, o, kind) {
  const wall = o.wall ?? 3, H = o.h ?? 0.9, sp = o.speed ?? 4.2, t0 = o.t0 ?? 0, span = kind === 'kong' ? 1.5 : 1.2, a = wall - 0.75, b = a + span;
  const arc = (d) => (d < a || d > b) ? 0 : (H + 0.12) * Math.sin(PI * (d - a) / span) * (kind === 'kong' ? 0.9 : 0.75);
  const d = runLine(ch, t, o, arc), k = clamp((d - a) / span);
  if (d < a - 0.6 || d > b + 1.2) return run(t, sp);
  const air = kind === 'kong'
    ? P({ y: -0.05, hips: [60, 0, 0], spine: [20, 0, 0], head: [-50, 0, 0], legL: [110, 14, 125, 0], legR: [110, 14, 125, 0] })
    : P({ y: -0.05, hips: [10, 0, 34], spine: [10, 0, -20], head: [-10, 0, -16], legL: [80, 40, 70, 0], legR: [90, 30, 90, 0] });
  let p = d < a ? blendPose3(run(t, sp), TUCK, sm(d, a - 0.6, a)) : d <= b ? blendPose3(air, TUCK, Math.abs(k - 0.45) * 1.2) : blendPose3(LAND, run(t, sp), sm(d, b + 0.2, b + 1.2));
  const touch = Math.sin(PI * clamp((k - 0.1) / 0.55));
  if (touch > 0) { ch.updateMatrixWorld(true); const [fx, fz] = fwd(o.yaw ?? home(ch)[2]), f = o.from || home(ch), top = (s) => new THREE.Vector3(f[0] + fx * wall + fz * s * 0.2, (o.y ?? home(ch)[3]) + H, f[1] + fz * wall - fx * s * 0.2);
    const rest = (s) => [s * 0.25, 0.9, 0.35], one = kind !== 'kong';
    p = { ...p, armL: { to: lerp3(rest(1), reachTo(ch, top(1)), touch), pole: [0.8, 1, -0.3] }, armR: one ? [150, 70, 30, 0] : { to: lerp3(rest(-1), reachTo(ch, top(-1)), touch), pole: [-0.8, 1, -0.3] }, handL: 'open', handR: 'open' }; }
  return p;
}
export const speedVault = (ch, t, o = {}) => vaultOver(ch, t, o, 'speed');
export const kongVault = (ch, t, o = {}) => vaultOver(ch, t, o, 'kong');
export function wallClimb(ch, t, o = {}) {
  const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], wall = o.wall ?? 3, H = o.h ?? 2, t0 = o.t0 ?? 0, y0 = o.y ?? h[3], sp = 3.6;
  const tr = Math.max(0.1, (wall - 0.35) / sp), tj = t0 + tr, hang = Math.max(0, H - 2.05);
  // root keys: [time, d, y]
  const K = [[t0, 0, 0], [tj, wall - 0.35, 0], [tj + 0.3, wall - 0.44, hang], [tj + 0.7, wall - 0.42, hang - 0.05], [tj + 1.15, wall - 0.36, H - 1.05], [tj + 1.6, wall + 0.15, H - 0.25], [tj + 1.9, wall + 0.35, H], [tj + 2.25, wall + 0.85, 0], [tj + 2.6, wall + 0.95, 0]];
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [ta, da, ya] = K[i], [tb, db, yb] = K[i + 1], k = clamp((t - ta) / (tb - ta)), g = i === 6 ? k * k : ease.inOut(k);
  put(ch, from, yaw, lerp(da, db, i === 0 ? k : g), y0 + Math.max(0, lerp(ya, yb, g)));
  if (t < tj - 0.1) return run(t, sp);
  const HANG = P({ y: 0, spine: [6, 0, 0], head: [-30, 0, 0], legL: [10, 6, 30, 0], legR: [20, 6, 50, 0] });
  const PULL = P({ y: 0, spine: [30, 0, 0], head: [-20, 0, 0], legL: [60, 8, 90, 0], legR: [20, 6, 50, 0] });
  const OVER = P({ y: -0.15, hips: [20, 0, 20], spine: [30, 0, -10], legL: [100, 30, 100, 0], legR: [40, 20, 60, 0] });
  let p = flow3(t, [[tj - 0.1, run(tj - 0.1, sp)], [tj + 0.3, HANG], [tj + 0.7, HANG], [tj + 1.15, PULL], [tj + 1.6, OVER], [tj + 1.9, TUCK], [tj + 2.25, P({ y: -0.04, spine: [6, 0, 0], legL: [30, 8, 20, 0], legR: [10, 8, 20, 0], armL: [60, 40, 20, 0], armR: [60, 40, 20, 0] })], [tj + 2.4, LAND], [tj + 2.9, 'stand']]);
  const grip = sm(t, tj + 0.05, tj + 0.3) * (1 - sm(t, tj + 1.6, tj + 1.85));
  if (grip > 0) { ch.updateMatrixWorld(true); const [fx, fz] = fwd(yaw), top = (s) => new THREE.Vector3(from[0] + fx * wall + fz * s * 0.22, y0 + H, from[1] + fz * wall - fx * s * 0.22), rest = (s) => [s * 0.25, 1.1, 0.3];
    p = { ...p, armL: { to: lerp3(rest(1), reachTo(ch, top(1)), grip), pole: [0.9, 0.5, -0.4] }, armR: { to: lerp3(rest(-1), reachTo(ch, top(-1)), grip), pole: [-0.9, 0.5, -0.4] }, handL: 'open', handR: 'open' }; }
  return p;
}
export function jumpDownRoll(ch, t, o = {}) {
  const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], H = o.h ?? 1.5, t0 = o.t0 ?? 0.3, y0 = o.y ?? h[3];   // place ch on the ledge top in init
  const tf = Math.sqrt(2 * H / 9.81), tl = t0 + 0.25 + tf, tr = tl + 0.12;
  const d = t < t0 ? 0 : t < tl ? (t - t0) * 1.6 : t < tr + 0.7 ? (tl - t0) * 1.6 + (t - tl) * 1.5 : (tl - t0) * 1.6 + 0.82 * 1.5 + (t - tr - 0.7) * 0.4;
  const fallY = t < t0 + 0.25 ? 0 : Math.min(H, 0.5 * 9.81 * Math.pow(t - t0 - 0.25, 2));
  put(ch, from, yaw, d, y0 - fallY);
  const roll = sm(t, tr, tr + 0.6) * PI * 2;
  if (roll > 0 && roll < PI * 2) { const piv = new THREE.Vector3(0, 0.45, 0), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, 0, 'YXZ')), off = piv.clone().applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0))).sub(piv.clone().applyQuaternion(q));
    ch.quaternion.copy(q); ch.position.add(off); }
  return flow3(t, [[t0, 'stand'], [t0 + 0.25, P({ spine: [10, 0, 0], legL: [40, 8, 40, 0], legR: [-10, 8, 10, 0], armL: [60, 40, 30, 0], armR: [60, 40, 30, 0] })], [tl - 0.05, P({ y: -0.02, legL: [30, 10, 30, 0], legR: [30, 10, 30, 0], armL: [100, 50, 20, 0], armR: [100, 50, 20, 0], handL: 'open', handR: 'open' })],
    [tr, LAND], [tr + 0.15, TUCK], [tr + 0.55, TUCK], [tr + 0.8, LAND], [tr + 1.3, 'stand']]);
}
export function slideUnder(ch, t, o = {}) {
  const sp = o.speed ?? 4, t0 = o.t0 ?? 0.8, h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2];
  const d = t < t0 ? sp * t : t < t0 + 0.9 ? sp * t0 + sp * (t - t0) * (1 - 0.35 * (t - t0)) : sp * t0 + sp * 0.9 * (1 - 0.35 * 0.9) + (t - t0 - 0.9) * sp * 0.8;
  put(ch, from, yaw, d, o.y ?? h[3]);
  if (t < t0 - 0.12 || t > t0 + 1.4) return run(t, sp);
  const SLIDE = P({ y: -0.46, hips: [-58, 0, 0], spine: [20, 0, 0], head: [-6, 0, 0], legL: [75, 6, 6, 0], legR: [50, 6, 100, 0], armL: [60, 70, 30, 0], armR: [30, 60, 30, 0], handL: 'open', handR: 'open' });
  return flow3(t, [[t0 - 0.12, run(t0 - 0.12, sp)], [t0 + 0.12, SLIDE], [t0 + 0.8, SLIDE], [t0 + 1.1, LAND], [t0 + 1.4, run(t0 + 1.4, sp)]]);
}

// ---------------------------------------------------------------- moving
export function crawl(ch, t, o = {}) {
  const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 0.45, t0 = o.t0 ?? 0, t1 = o.t1 ?? 99, tt = clamp(t, t0, t1) - t0;
  put(ch, from, yaw, tt * sp, o.y ?? h[3]);
  const s = t > t0 && t < t1 ? Math.sin(tt * PI * 2 * sp * 1.6) : 0;
  return P({ y: -0.4, hips: [78, 0, 4 * s], spine: [6, 0, 0], head: [-58, 0, 0], armL: [92 + 20 * s, 4, 12, 0], armR: [92 - 20 * s, 4, 12, 0], legL: [86 - 16 * s, 6, 96, 0], legR: [86 + 16 * s, 6, 96, 0], handL: 'open', handR: 'open', plant: false });
}
export function ladder(ch, t, o = {}) {
  const at = o.at || [0, 0], yaw = o.yaw ?? 0, t0 = o.t0 ?? 0, sp = o.speed ?? 0.6, H = o.h ?? 3, up = clamp((t - t0) * sp, 0, H - 1.2), [fx, fz] = fwd(yaw);
  ch.position.set(at[0] - fx * 0.38, up, at[1] - fz * 0.38); ch.rotation.set(0, yaw, 0);
  const c = up / 0.3, s = Math.sin(c * PI), moving = up > 0 && up < H - 1.2;
  const sw = moving ? s : 0;
  return P({ spine: [8, 0, 0], head: [-14, 0, 0], legL: [40 + 30 * sw, 8, 70 + 30 * sw, 0], legR: [40 - 30 * sw, 8, 70 - 30 * sw, 0], armL: [150 - 25 * sw, 20, 50 + 30 * sw, 0], armR: [150 + 25 * sw, 20, 50 - 30 * sw, 0], handL: 'fist', handR: 'fist', plant: false });
}
export function pushHeavy(ch, obj, t, o = {}) {
  const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], t0 = o.t0 ?? 0.4, t1 = o.t1 ?? 4, dist = o.dist ?? 1.6, k = clamp((t - t0) / (t1 - t0)), d = dist * (k - Math.sin(k * PI * 6) * 0.015);
  put(ch, from, yaw, d, o.y ?? h[3]);
  const [fx, fz] = fwd(yaw), gap = o.gap ?? 0.75, oh = obj.userData.home ??= [obj.position.x, obj.position.y, obj.position.z];
  obj.position.set(oh[0] + fx * d, oh[1], oh[2] + fz * d);
  const ph = (t - t0) * PI * 2 * 0.7, s = k > 0 && k < 1 ? Math.sin(ph) : 0;
  ch.updateMatrixWorld(true); const face = (sd) => ch.localToWorld(new THREE.Vector3(sd * 0.18, o.handY ?? 1.0, gap));
  const strain = sm(t, t0 - 0.3, t0);
  return { ...blendPose3('stand', P({ y: -0.14, spine: [34, 0, 0], head: [-26, 0, 0], legL: [44 + 22 * s, 8, 50, 0], legR: [-30 - 22 * s, 8, 26, 0], clavL: [0.4, 1], clavR: [0.4, 1] }), strain),
    armL: { to: reachTo(ch, face(1)), pole: [0.9, 0.3, -0.4] }, armR: { to: reachTo(ch, face(-1)), pole: [-0.9, 0.3, -0.4] }, handL: 'open', handR: 'open' };
}

// ---------------------------------------------------------------- reactions
export function dodge(ch, t, o = {}) {
  const t0 = o.t0 ?? 0.5, s = o.side ?? 1, k = sm(t, t0, t0 + 0.18) * (1 - sm(t, t0 + 0.55, t0 + 0.95));
  return blendPose3(o.pose || idle3('stand', t), P({ y: -0.16, hips: [0, 0, -14 * s], spine: [22, 10 * s, -22 * s], head: [-10, 0, 10 * s], legL: [40, 20, 50, 0], legR: [20, 16, 60, 0], armL: [70, 30, 100, 0], armR: [70, 30, 100, 0], handL: 'open', handR: 'open' }), k);
}
export function hitReact(ch, t, o = {}) {
  const t0 = o.t0 ?? 0.5, pw = o.power ?? 1, dir = o.dir || 'front', s = dir === 'left' ? 1 : dir === 'right' ? -1 : 0;
  const k = sm(t, t0, t0 + 0.08) * (1 - sm(t, t0 + 0.25, t0 + 0.9)) * pw;
  const hit = s ? P({ spine: [0, -24 * s, 10 * s], head: [0, -40 * s, 16 * s], armL: [40, 50, 40, 0], armR: [40, 50, 40, 0], legL: [10, 14, 20, 0], legR: [-6, 14, 20, 0], handL: 'open', handR: 'open' })
    : P({ y: -0.06, spine: [26, 0, 0], chest2: [18, 0, 0], head: [20, 0, 0], armL: [40, -10, 90, 0], armR: [40, -10, 90, 0], legL: [20, 8, 30, 0], legR: [-14, 8, 30, 0] });
  return blendPose3(o.pose || idle3('stand', t), hit, Math.min(1, k));
}
export function kick(ch, t, o = {}) {
  const t0 = o.t0 ?? 0.3;
  return flow3(t, [[t0, 'stand'], [t0 + 0.2, P({ spine: [-8, 0, 0], legL: [95, 6, 110, 0], armL: [50, 40, 70, 0], armR: [60, 40, 80, 0], handL: 'fist', handR: 'fist' })],
    [t0 + 0.32, P({ spine: [-18, 0, 0], legL: [95, 4, 6, 0], legR: [-6, 6, 14, 0], armL: [40, 60, 40, 0], armR: [70, 30, 90, 0], handL: 'fist', handR: 'fist' })], [t0 + 0.55, P({ spine: [-6, 0, 0], legL: [70, 6, 100, 0] })], [t0 + 0.9, 'stand']]);
}

// impact times for camera shake / SFX: impacts('fall', {t0}) etc.
export function impacts(name, o = {}) {
  const t0 = o.t0 ?? 0.5;
  return ({ fall: [t0 + 0.36, t0 + 0.56], slip: [t0 + 0.5], push: o.fall ? [t0 + 0.12, t0 + 0.86] : [t0 + 0.12], kick: [t0 + 0.32], hit: [t0] })[name] || [t0];
}
