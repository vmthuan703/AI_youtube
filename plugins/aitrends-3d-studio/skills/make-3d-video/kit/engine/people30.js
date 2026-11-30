// engine/people30.js — 3.0 people for any topic (T.ppl.*). Everything starts from a roster role (cast rule): these helpers
// only change age, build, costume or turn the role into a creature, so the channel look stays one family.
//
//   T.ppl.age(ROLE, 'baby'|'kid'|'teen'|'adult'|'elder')    proportions + scale (+ grey hair for elder)
//   T.ppl.build(ROLE, 'big'|'slim'|'muscle'|'tall'|'short')  girth / shoulders / limbs / height
//   T.ppl.creature(ROLE, 'robot'|'alien'|'zombie'|'ghost'|'skeleton'|'monster')  skin, eyes and outfit for the creature
//   T.ppl.costume(ch, name)   puts a costume kit on a built character (head piece + chest piece). Names: knight, astronaut,
//                             cowboy, pharaoh, soldier, wizard, viking, pirate, surgeon, king, queen, ninja, scientist, firefighter,
//                             chef, police, roman, caveman, superhero, detective
//   T.ppl.agePose(pose, age)  elder stoop / kid bounce on any pose (call on the pose before ch.pose)
//   T.ppl.ghostOpts           pass as character(ROLE, { ghost: T.ppl.ghostOpts }) for see-through spirits
import * as THREE from 'three';
import { mat, box, cyl, sphere, cone, torus, group, at, glow } from './kit3d.js';
import { BODY2 } from './rig3d.js';

const B = BODY2, HR = 0.27;
export const AGES = {
  baby: { scale: 0.5, body: { headR: 0.3, thigh: 0.2, shin: 0.17, upperArm: 0.17, foreArm: 0.15, chestH: 0.36, hipY: 0.42, shoulderX: 0.16 }, girth: 0.95 },
  kid: { kid: true },
  teen: { scale: 0.93 },
  adult: {},
  elder: { scale: 0.95, hairColor: '#8e8a94', body: { shoulderX: B.shoulderX * 0.93 } },
};
export function age(role, a = 'adult') { const m = AGES[a] || {}; return { ...role, ...m, body: { ...(role.body || {}), ...(m.body || {}) }, age: a }; }
export const BUILDS = {
  big: { girth: 1.28, body: { shoulderX: B.shoulderX * 1.18, hipX: B.hipX * 1.25 } },
  slim: { girth: 0.84, body: { shoulderX: B.shoulderX * 0.92 } },
  muscle: { girth: 1.12, body: { shoulderX: B.shoulderX * 1.3, upperArm: B.upperArm * 1.05 } },
  tall: { scale: 1.12 }, short: { scale: 0.88 },
};
export function build(role, b = 'big') { const m = BUILDS[b] || {}; return { ...role, ...m, scale: (role.scale || 1) * (m.scale || 1), body: { ...(role.body || {}), ...(m.body || {}) } }; }
export function agePose(p, a) {
  if (a === 'elder') return { ...p, chest2: [(p.chest2?.[0] || 0) + 14, p.chest2?.[1] || 0, p.chest2?.[2] || 0], head: [(p.head?.[0] || 0) - 8, p.head?.[1] || 0, p.head?.[2] || 0], legL: Array.isArray(p.legL) ? [p.legL[0], p.legL[1], p.legL[2] + 8, p.legL[3]] : p.legL, legR: Array.isArray(p.legR) ? [p.legR[0], p.legR[1], p.legR[2] + 8, p.legR[3]] : p.legR };
  return p;
}
export const ghostOpts = { color: '#bfe4ff', opacity: 0.38 };
export const CREATURES = {
  robot: { skin: '#b8c2cc', eyes: 'big', top: 'tshirt', color: '#6a7a8a', legs: '#4a5560', shoes: '#30363c', hair: 'none', kit: 'robot' },
  alien: { skin: '#8fd46a', eyes: 'big', top: 'tshirt', color: '#5a3a8a', legs: '#3a2a5a', hair: 'none', kit: 'alien' },
  zombie: { skin: '#9aae8a', top: 'tshirt', color: '#6a5a4a', legs: '#3a3a44', hair: 'messy', hairColor: '#3a3028', kit: 'zombie' },
  ghost: { skin: '#e8f4ff', top: 'none', hair: 'none', kit: 'ghost' },
  skeleton: { skin: '#efeae0', eyes: 'big', top: 'none', legs: '#efeae0', hair: 'none', kit: 'skeleton' },
  monster: { skin: '#6a4aa8', eyes: 'big', top: 'none', legs: '#4a3088', hair: 'none', girth: 1.3, scale: 1.2, kit: 'monster' },
};
export function creature(role, kind = 'robot') { const c = CREATURES[kind] || {}; return { ...role, ...c, creature: kind }; }

// ---------------------------------------------------------------- costume pieces (head pieces sit on the head centre)
const M = (c, o) => mat(c, { rough: 0.55, rim: 0.4, ...o }), metal = (c) => mat(c, { metal: 0.85, rough: 0.28, rim: 0.5 });
const ring = (r, h, m, y = 0) => at(cyl(r, r, h, m), 0, y, 0);
const HEAD = {
  knight: () => { const g = group(at(sphere(HR * 1.1, metal('#9aa4b0'), 0, 0.02, 0), 0, 0.02, 0), box(0.36, 0.04, 0.05, mat('#1a1a1e'), 0, 0.02, HR * 1.04), cone(0.05, 0.22, M('#c03a3a'), 0, HR * 1.2, -0.02)); return g; },
  astronaut: () => group(sphere(HR * 1.32, mat('#cfe6ff', { transparent: true, opacity: 0.28, rough: 0.05, metal: 0.2 })), ring(HR * 0.9, 0.08, M('#e8e8ec'), -HR * 1.1)),
  cowboy: () => group(at(cyl(0.42, 0.42, 0.02, M('#8a5a32')), 0, HR * 0.55, 0), at(cyl(0.17, 0.2, 0.2, M('#8a5a32')), 0, HR * 0.72, 0), at(cyl(0.205, 0.205, 0.035, M('#3a2418')), 0, HR * 0.62, 0)),
  pharaoh: () => { const g = group(at(sphere(HR * 1.08, M('#e8c040', { metal: 0.4 })), 0, 0.03, -0.02)); for (const s of [-1, 1]) g.add(at(box(0.12, 0.42, 0.06, M('#2a5ac0')), s * 0.26, -0.18, 0.02)); g.add(cone(0.04, 0.1, M('#e8c040', { metal: 0.6 }), 0, HR * 1.05, HR * 0.7)); return g; },
  soldier: () => group(at(sphere(HR * 1.12, M('#5a6a3a', { rough: 0.8 }), 0, 0, 0, 24, 10, ), 0, 0.05, 0), at(cyl(HR * 1.2, HR * 1.2, 0.03, M('#4a5a30')), 0, 0.02, 0)),
  wizard: () => group(at(cone(0.24, 0.62, M('#3a2a8a')), 0, HR + 0.28, -0.02), at(cyl(0.4, 0.4, 0.02, M('#3a2a8a')), 0, HR * 0.6, 0), at(glow('#ffe68a', 0.12, 0.9), 0.08, HR + 0.3, 0.17)),
  viking: () => { const g = group(at(sphere(HR * 1.1, metal('#8a8a92')), 0, 0.03, 0)); for (const s of [-1, 1]) { const h = cone(0.05, 0.26, M('#f0e8d8'), s * 0.3, 0.12, 0); h.rotation.z = -s * 0.7; g.add(h); } return g; },
  pirate: () => group(at(cyl(0.36, 0.36, 0.03, M('#1a1a20')), 0, HR * 0.62, 0), at(cyl(0.2, 0.26, 0.18, M('#1a1a20')), 0, HR * 0.78, 0), at(sphere(0.04, M('#f4f0e8')), 0, HR * 0.8, 0.24)),
  surgeon: () => group(at(sphere(HR * 1.04, M('#4aa8a0')), 0, 0.06, -0.03), at(box(0.3, 0.13, 0.05, M('#9ad8d0')), 0, -0.1, HR * 0.95)),
  king: () => { const g = group(ring(0.2, 0.1, metal('#e8c040'), HR * 0.78)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(cone(0.035, 0.1, metal('#e8c040'), Math.sin(a) * 0.19, HR * 0.9, Math.cos(a) * 0.19)); } return g; },
  ninja: () => group(at(sphere(HR * 1.05, M('#1a1a22')), 0, 0.01, 0), at(box(0.3, 0.06, 0.04, M('#c02a2a')), 0, 0.1, HR * 1.0)),
  roman: () => { const g = group(at(sphere(HR * 1.08, metal('#c8a040')), 0, 0.04, 0)); g.add(at(box(0.05, 0.16, 0.42, M('#c02a2a')), 0, HR * 1.12, 0)); return g; },
  caveman: () => group(),
  detective: () => group(at(cyl(0.3, 0.3, 0.02, M('#6a5a48')), 0, HR * 0.6, 0), at(cyl(0.17, 0.19, 0.16, M('#6a5a48')), 0, HR * 0.72, 0), at(cyl(0.192, 0.192, 0.035, M('#2a2420')), 0, HR * 0.64, 0)),
};
const CHEST = {
  knight: () => group(at(box(0.46, 0.42, 0.34, metal('#9aa4b0')), 0, 0.26, 0)),
  astronaut: () => group(at(box(0.36, 0.42, 0.2, M('#e8e8ec')), 0, 0.26, -0.24)),
  roman: () => group(at(box(0.44, 0.36, 0.32, metal('#c8a040')), 0, 0.28, 0)),
  superhero: () => cape('#c02a3a'), king: () => cape('#7a1a3a'), queen: () => cape('#5a2a8a'), wizard: () => cape('#3a2a8a'),
  soldier: () => group(at(box(0.44, 0.34, 0.32, M('#5a6a3a', { rough: 0.85 })), 0, 0.24, 0)),
  caveman: () => group(at(box(0.44, 0.5, 0.3, M('#a8743a', { rough: 1 })), 0, 0.16, 0)),
};
export function cape(c = '#c02a3a') { const g = group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.95, 4, 8), M(c, { side: THREE.DoubleSide })); m.position.set(0, -0.05, -0.2); m.rotation.x = 0.12; m.castShadow = true; g.add(m); g.userData.cape = m; return g; }
export const COSTUMES = { knight: 1, astronaut: 1, cowboy: 1, pharaoh: 1, soldier: 1, wizard: 1, viking: 1, pirate: 1, surgeon: 1, king: 1, queen: 1, ninja: 1, scientist: 1, firefighter: 1, chef: 1, police: 1, roman: 1, caveman: 1, superhero: 1, detective: 1 };
export function costume(ch, name) {
  const parts = ch.parts, out = {};
  const head = HEAD[name === 'queen' ? 'king' : name]; if (head) { out.head = head(); parts.head.add(out.head); }
  const chest = CHEST[name]; if (chest) { out.chest = chest(); parts.chest.add(out.chest); }
  if (name === 'zombie' || ch.outfit?.kit === 'zombie') {}
  return out;
}
// creature extras: costume(ch, ch.outfit.kit) after character(): antennae, robot panel, zombie wounds, horns
export function creatureKit(ch) {
  const k = ch.outfit?.kit, P = ch.parts; if (!k) return null; const g = group();
  if (k === 'alien') for (const s of [-1, 1]) { const a = cyl(0.012, 0.012, 0.22, M('#6ab44a'), s * 0.1, HR + 0.1, 0); a.rotation.z = -s * 0.3; g.add(a, at(sphere(0.04, mat('#c8ff8a', { emissive: new THREE.Color('#7aff3a').multiplyScalar(0.6) })), s * 0.14, HR + 0.21, 0)); }
  if (k === 'robot') { g.add(at(cyl(0.01, 0.01, 0.16, metal('#8a96a0')), 0, HR + 0.08, 0), at(sphere(0.03, mat('#ff5a3a', { emissive: new THREE.Color('#ff3a1a') })), 0, HR + 0.17, 0)); for (const s of [-1, 1]) g.add(at(cyl(0.06, 0.06, 0.05, metal('#8a96a0')), s * HR, 0, 0)); g.children.slice(-2).forEach(m => { m.rotation.z = Math.PI / 2; }); }
  if (k === 'monster') for (const s of [-1, 1]) { const h = cone(0.05, 0.18, M('#f0e0c0'), s * 0.15, HR * 0.95, 0); h.rotation.z = -s * 0.4; g.add(h); }
  P.head.add(g);
  if (k === 'zombie') { const c = group(at(box(0.12, 0.08, 0.01, M('#5a2a2a')), 0.08, 0.3, 0.2), at(box(0.06, 0.1, 0.01, M('#5a2a2a')), -0.1, 0.18, 0.2)); P.chest.add(c); }
  return g;
}
// zombie walk: arms forward, head tilted, slow shuffle — use with walkTo poses: T.ppl.zombify(pose, t)
export function zombify(p, t = 0) {
  return { ...p, armL: [88, 6, 8 + 6 * Math.sin(t * 2), 0], armR: [84, 4, 12 + 6 * Math.sin(t * 2 + 1), 0], head: [12, 0, 18 + 4 * Math.sin(t * 1.3)], chest2: [10, 0, 0], handL: 'relaxed', handR: 'relaxed' };
}
// cape sway (call in draw with the character's speed)
export function capeSway(costumeOut, t, speed = 0) { const m = costumeOut?.chest?.userData?.cape; if (m) m.rotation.x = 0.12 + Math.min(1.1, speed * 0.25) + Math.sin(t * 3) * 0.05; }
