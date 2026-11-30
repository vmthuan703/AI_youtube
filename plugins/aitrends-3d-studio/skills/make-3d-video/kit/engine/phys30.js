// engine/phys30.js — 3.0 baked rigid-body physics (T.phys.*) with Rapier (@dimforge/rapier3d-compat, Apache-2.0).
// The whole simulation runs once in init() and is stored per frame, so draw(t) only reads it back: renders stay a pure
// function of t, any worker can start at any frame, and the same input always gives the same motion.
//
//   // top of the shot module (once):  await T.phys.ready();
//   const sim = T.phys.bake({ dur: 4, ground: 0, bodies: [{ obj: crate, shape: 'box', size: [0.5, 0.5, 0.5], vel: [2, 3, 0] },
//                                                      { obj: ball, shape: 'ball', r: 0.2, restitution: 0.8 }],
//                             static: [{ box: [1, 1, 0.2], pos: [0, 1, -2] }], start: 0.5 });
//   draw: sim.apply(t)        // obj.position / quaternion from the baked track (before start: the objects stay put)
//   T.phys.debris(st, { at, n, color, dur, power, start })  a burst of bricks/chunks (walls breaking, explosions, crashes)
import * as THREE from 'three';
import { rng } from './core.js';
import { box, mat } from './kit3d.js';

let R = null;
export async function ready() { if (R) return R; const mod = await import('@dimforge/rapier3d-compat'); R = mod.default || mod; await R.init(); return R; }

export function bake(o = {}) {
  if (!R) throw new Error('T.phys: call `await T.phys.ready()` at the top of the shot module first');
  const fps = o.fps || 120, n = Math.ceil((o.dur || 4) * fps) + 1, world = new R.World({ x: 0, y: -(o.gravity ?? 9.81), z: 0 });
  if (o.ground !== false) world.createCollider(R.ColliderDesc.cuboid(200, 0.5, 200).setTranslation(0, (o.ground ?? 0) - 0.5, 0).setFriction(0.8));
  for (const s of o.static || []) { const c = s.ball ? R.ColliderDesc.ball(s.ball) : R.ColliderDesc.cuboid(...s.box); c.setTranslation(...(s.pos || [0, 0, 0])); if (s.rot) c.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.rot))); world.createCollider(c); }
  const items = (o.bodies || []).map(b => {
    const p = b.pos || b.obj.position.toArray(), q = b.obj.quaternion, d = R.RigidBodyDesc.dynamic().setTranslation(...p).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setLinvel(...(b.vel || [0, 0, 0])).setAngvel({ x: (b.spin || [0, 0, 0])[0], y: (b.spin || [0, 0, 0])[1], z: (b.spin || [0, 0, 0])[2] });
    const body = world.createRigidBody(d), size = b.size || [0.5, 0.5, 0.5];
    const c = b.shape === 'ball' ? R.ColliderDesc.ball(b.r || 0.25) : b.shape === 'capsule' ? R.ColliderDesc.capsule(b.half || 0.3, b.r || 0.15) : R.ColliderDesc.cuboid(size[0] / 2, size[1] / 2, size[2] / 2);
    c.setRestitution(b.restitution ?? 0.25).setFriction(b.friction ?? 0.7).setDensity(b.density ?? 1); world.createCollider(c, body);
    b.obj.userData.dynamic = true; return { b, body, track: new Float32Array(n * 7), home: [...p, q.x, q.y, q.z, q.w] };
  });
  world.timestep = 1 / fps;
  for (let f = 0; f < n; f++) { for (const it of items) { const t = it.body.translation(), r = it.body.rotation(); it.track.set([t.x, t.y, t.z, r.x, r.y, r.z, r.w], f * 7); } world.step(); }
  world.free();
  const start = o.start || 0;
  return { items, apply(t) { const tt = t - start; for (const it of items) { const o3 = it.b.obj; if (tt < 0) { o3.position.set(it.home[0], it.home[1], it.home[2]); o3.quaternion.set(it.home[3], it.home[4], it.home[5], it.home[6]); continue; }
    const fl = Math.min(n - 1, tt * fps), i = Math.floor(fl), j = Math.min(n - 1, i + 1), k = fl - i, A = it.track, a = i * 7, b = j * 7;
    o3.position.set(A[a] + (A[b] - A[a]) * k, A[a + 1] + (A[b + 1] - A[a + 1]) * k, A[a + 2] + (A[b + 2] - A[a + 2]) * k);
    const qa = new THREE.Quaternion(A[a + 3], A[a + 4], A[a + 5], A[a + 6]), qb = new THREE.Quaternion(A[b + 3], A[b + 4], A[b + 5], A[b + 6]); o3.quaternion.copy(qa.slerp(qb, k)); } } };
}
export function debris(st, o = {}) {
  const r = rng(o.seed || 3), at = o.at || [0, 1, 0], n = o.n || 24, pw = o.power ?? 4, bodies = [];
  for (let i = 0; i < n; i++) { const s = [0.12 + r() * 0.25, 0.08 + r() * 0.15, 0.1 + r() * 0.2], m = box(...s, mat(o.color || '#8a8480', { flat: true }));
    m.position.set(at[0] + (r() - 0.5) * (o.spread || 0.8), at[1] + (r() - 0.5) * 0.8, at[2] + (r() - 0.5) * 0.4); m.rotation.set(r() * 3, r() * 3, r() * 3); st.add(m);
    const dir = new THREE.Vector3(r() - 0.5, r() * 0.8 + 0.2, (o.dir ?? 1) * (r() * 0.8 + 0.2)).normalize().multiplyScalar(pw * (0.5 + r()));
    bodies.push({ obj: m, size: s, vel: dir.toArray(), spin: [r() * 10 - 5, r() * 10 - 5, r() * 10 - 5] }); }
  return bake({ dur: o.dur || 3, bodies, start: o.start || 0, ground: o.ground ?? 0 });
}
