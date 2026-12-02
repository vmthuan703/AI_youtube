// engine/age3d.js (3.4.0) — body shape by age, so every age is the same big-head chibi figure at a believable build.
//   outfit.age: years (0.5 baby, 1-2 toddler, 10 child, 30-45 adult). Anything between two keys is blended, so one father can be
//   2, 13 and 29 in the same video with one line each:  { ...DAD_VN, age: 13 }.
// The spec has two parts: `scale` (overall height) and `body` (absolute metres for rig3d BODY keys, applied before outfit.body).
// Design rules, so actions and contacts stay smooth:
//   1. The head keeps the channel's size and gets bigger relative to the body the younger the figure is (baby ~2 heads tall,
//      child ~2.9, adult 3.45).
//   2. Every limb length is stored as a ratio of the adult one, so IK reaches (hands to head, to a table, to another person) stay
//      in proportion and a pose written for an adult still lands on the right place at every age.
//   3. hipY is the only height that changes the resting hip; rig3d already keeps the seat height constant for seated poses.
// Keys are the 3 shipped in 3.4.0; add more (teen 15, elder 70) by adding a row to KEYS, nothing else changes.
const ADULT = { hipY: 0.74, headR: 0.27, neck: 0.11, chestH: 0.47, shoulderX: 0.2, shoulderY: 0.41, hipX: 0.1, upperArm: 0.312, foreArm: 0.288, thigh: 0.35, shin: 0.33, ankleY: 0.06, limbR: 0.03 };

// ratio of each measure to the adult one, plus the overall scale and the torso girth (chubbier when younger)
const KEYS = [
  { age: 1,  scale: 0.52, girth: 1.18, r: { hipY: 0.42, headR: 1.22, neck: 0.5, chestH: 0.78, shoulderX: 0.68, shoulderY: 0.82, hipX: 0.8, upperArm: 0.62, foreArm: 0.6, thigh: 0.56, shin: 0.5, ankleY: 0.8, limbR: 1.2 } },
  { age: 10, scale: 0.74, girth: 1.0,  r: { hipY: 0.86, headR: 1.07, neck: 0.8, chestH: 0.92, shoulderX: 0.88, shoulderY: 0.94, hipX: 0.9, upperArm: 0.9, foreArm: 0.9, thigh: 0.88, shin: 0.88, ankleY: 1, limbR: 1.02 } },
  { age: 30, scale: 1.0,  girth: 1.0,  r: { hipY: 1, headR: 1, neck: 1, chestH: 1, shoulderX: 1, shoulderY: 1, hipX: 1, upperArm: 1, foreArm: 1, thigh: 1, shin: 1, ankleY: 1, limbR: 1 } },
];

const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k);

// returns { scale, girth, body } for an age in years; ages outside the keys are held at the nearest key
export function ageSpec(age) {
  const a = Math.min(KEYS[KEYS.length - 1].age, Math.max(KEYS[0].age, +age || KEYS[KEYS.length - 1].age));
  let i = 0; while (i < KEYS.length - 2 && a > KEYS[i + 1].age) i++;
  const A = KEYS[i], B = KEYS[i + 1], k = smooth((a - A.age) / (B.age - A.age));
  const body = {}; for (const m of Object.keys(ADULT)) body[m] = +(ADULT[m] * lerp(A.r[m], B.r[m], k)).toFixed(4);
  return { scale: lerp(A.scale, B.scale, k), girth: lerp(A.girth, B.girth, k), body };
}

// how tall the figure is in head-heights; used by the QC and by the preview label
export function headsTall(age) { const s = ageSpec(age), b = s.body; return (b.hipY + b.chestH + b.neck + 2 * b.headR) / (2 * b.headR); }

// ---------------------------------------------------------------- poses for little ones and for carrying (registered in rig3d POSES3)
// babySit  sits on the floor, legs forward, arms up asking to be picked up      toddle  wide, wobbly steps, arms raised for balance
// babyCrawl  on hands and knees                                                  heldSit  sitting in someone's arms, arms round the neck
// carryChest  adult cradles a baby at the chest                                   carryHip  adult carries a child on one hip (the usual way at home in Vietnam)
export function agePoses(P) {
  const rel = (o) => { for (const k of ['armL', 'armR']) if (o[k] && o[k].to) o[k].rel = 1; return o; };
  return {
    babySit: P({ y: -0.56, spine: [8, 0, 0], head: [-8, 0, 0], legL: [86, 14, 6, 0], legR: [86, 14, 6, 0], armL: [100, 32, 28, 0], armR: [100, 32, 28, 0], handL: 'open', handR: 'open' }),
    toddle: P({ y: -0.02, spine: [6, 0, 0], head: [-4, 0, 0], armL: [115, 40, 70, 0], armR: [115, 40, 70, 0], handL: 'open', handR: 'open', legL: [10, 14, 10, 0], legR: [-8, 14, 14, 0] }),
    babyCrawl: P({ y: -0.24, hips: [52, 0, 0], spine: [-12, 0, 0], head: [-72, 0, 0], armL: { to: [0.14, 0.04, 0.3] }, armR: { to: [-0.14, 0.04, 0.3] }, legL: [54, 10, 96, 0], legR: [54, 10, 96, 0], handL: 'open', handR: 'open' }),
    heldSit: P({ y: 0, spine: [-4, 0, 0], head: [-6, 0, 0], legL: [78, 14, 24, 0], legR: [78, 14, 24, 0], armL: [150, 22, 60, 0], armR: [150, 22, 60, 0], handL: 'open', handR: 'open' }),
    carryChest: P(rel({ spine: [-4, 0, 0], armL: { to: [0.17, 1.02, 0.34], pole: [0.6, 0.7, -0.2] }, armR: { to: [-0.17, 0.9, 0.34], pole: [-0.6, 0.6, -0.2] }, handL: 'open', handR: 'open' })),
    carryHip: P(rel({ spine: [-3, 0, -8], hips: [0, 0, 6], armL: { to: [0.34, 0.86, 0.2], pole: [0.8, 0.6, -0.1] }, armR: { to: [0.2, 0.78, 0.26], pole: [0.2, 0.5, -0.4] }, handL: 'open', handR: 'open' })),
  };
}

// carry(adult, baby, { mode: 'chest' | 'hip', side: 1 | -1 }): call every frame after both are posed. Moves the baby so its hips sit where the
// adult's arms are, and turns it (chest: facing the adult; hip: facing outward). The adult must be posed carryChest / carryHip.
import * as THREE from 'three';
export function carry(adult, baby, o = {}) {
  const mode = o.mode || 'chest', side = o.side || 1, sc = adult.userData.bodyScale || 1, yaw = adult.rotation.y;
  const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), l = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  adult.updateMatrixWorld(true);
  const p = adult.parts.pelvis.getWorldPosition(new THREE.Vector3());
  const a = mode === 'hip' ? p.clone().addScaledVector(l, 0.27 * sc * side).addScaledVector(f, 0.17 * sc).add(new THREE.Vector3(0, 0.12 * sc, 0))
    : p.clone().addScaledVector(f, 0.26 * sc).add(new THREE.Vector3(0, 0.2 * sc, 0));
  baby.rotation.y = yaw + (mode === 'hip' ? (side > 0 ? 0.9 : -0.9) : Math.PI);
  baby.position.set(a.x, 0, a.z); baby.updateMatrixWorld(true);
  const bp = baby.parts.pelvis.getWorldPosition(new THREE.Vector3());
  baby.position.y += a.y - bp.y; baby.updateMatrixWorld(true);
  return baby;
}
