// engine/motion3d.js — camera moves and prop motion (all re-exported on T). 6.0.0: the old rig acting (walkTo, idle3, speak3,
// sitDown, jump3, pov ...) is gone with the rig people; the 3D people (engine/nguoi3d) move with their own keys (see quy-tac-nguoi-3d.md).
// Everything here is a pure function of time, so render workers that start on different frames agree.
//   T.handheld(cam, t, 0.6); T.crashZoom(cam, t, { at: 1.2, to: 18 }); T.punch(cam, t, 2.1); T.rackFocus(st, t, [[0, a], [1.6, b]]);
import * as THREE from 'three';
import { clamp, lerp, ease, prog, noise } from './core.js';

const D2R = Math.PI / 180;

// ---------------------------------------------------------------- camera
// handheld(camera, t, amount = 1, seed) — a person holding the camera: slow drift plus a faint fast tremor, mostly as
// rotation (scaled down on long lenses so close-ups don't swim). Call after the camera is placed. The player adds a light
// one to every 3D shot by itself (config.handheld, default 0.35; shots.json "handheld": 0 turns it off for one shot).
export function handheld(camera, t, amount = 1, seed = 1) {
  if (!amount) return; const f = clamp(camera.fov / 38, 0.45, 1.2) * amount;
  const yaw = (noise(t * 0.32, seed) * 0.0035 + noise(t * 1.7, seed + 2) * 0.0006) * f, pitch = (noise(t * 0.27, seed + 4) * 0.0026 + noise(t * 1.9, seed + 6) * 0.0005) * f, roll = noise(t * 0.21, seed + 8) * 0.0022 * f;
  camera.rotateY(yaw); camera.rotateX(pitch); camera.rotateZ(roll);
  camera.translateX(noise(t * 0.25, seed + 10) * 0.006 * amount); camera.translateY(noise(t * 0.3, seed + 12) * 0.005 * amount);
}
// chase(camera, t, tt => [x, y, z], { offset, look, lag, ahead }) — follow a moving subject like a camera operator: the
// position trails the subject by about `lag` seconds (smoothed), the aim leads it a little. posFn gives the subject at any time.
export function chase(camera, t, posFn, o = {}) {
  const off = o.offset || [0, 1.6, 5], lk = o.look || [0, 1.1, 0], lag = o.lag ?? 0.35, N = 8; const p = [0, 0, 0]; let wsum = 0;
  for (let i = 0; i < N; i++) { const w = 1 - i / N, q = posFn(t - (lag * 2 * i) / N); p[0] += q[0] * w; p[1] += q[1] * w; p[2] += q[2] * w; wsum += w; }
  const a = posFn(t + (o.ahead ?? 0.12)); camera.position.set(p[0] / wsum + off[0], p[1] / wsum + off[1], p[2] / wsum + off[2]); camera.up.set(0, 1, 0);
  camera.lookAt(a[0] + lk[0], a[1] + lk[1], a[2] + lk[2]);
}
// crashZoom(camera, t, { at, dur, to, from, push }) — a fast zoom onto the subject on a word (at = shot-local time, e.g.
// wordTime('million') - info.shot.start). Narrows the lens to `to` in `dur` s and pushes `push` m along the view. Call after
// the camera is placed. Pair with a whoosh/hit SFX.
export function crashZoom(camera, t, o = {}) {
  const k = ease.out(prog(t, o.at ?? 0, (o.at ?? 0) + (o.dur ?? 0.2))); if (k <= 0) return 0;
  const from = o.from ?? camera.fov, fov = lerp(from, o.to ?? from * 0.55, k); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.translateZ(-(o.push ?? 0.25) * k); return k;
}
// punch(camera, t, at, { amp, dur }) — an impact: a quick bump toward the subject and a shake that dies away (hits, slams, landings)
export function punch(camera, t, at, o = {}) {
  const d = t - at, dur = o.dur ?? 0.4; if (d < 0 || d > dur) return; const amp = o.amp ?? 1, k = 1 - d / dur, decay = k * k;
  camera.translateZ(-0.12 * amp * Math.sin(Math.PI * clamp(d / 0.12)) * (d < 0.12 ? 1 : 0));
  camera.rotateZ(Math.sin(d * 55) * 0.012 * amp * decay); camera.translateX(Math.sin(d * 47 + 1) * 0.03 * amp * decay); camera.translateY(Math.cos(d * 61) * 0.02 * amp * decay);
}
// dutch(camera, deg) — tilt the horizon (tension, something is wrong). Call after the camera is placed.
export const dutch = (camera, deg) => { camera.rotateZ(deg * D2R); };
// rackFocus(st, t, [[0, objOrPoint], [1.6, objOrPoint]], dur = 0.45) — move the focus from one subject to the next
// (characters → their head, Object3D → its position, or [x, y, z]). Needs a stage with dof.
export function rackFocus(st, t, keys, dur = 0.45) {
  const pt = (x) => (Array.isArray(x) ? new THREE.Vector3(...x) : x.headWorld ? x.headWorld() : x.isVector3 ? x.clone() : x.getWorldPosition(new THREE.Vector3()));
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = pt(keys[i][1]); if (i === 0) { st.focusOn(cur); return; }
  st.focusOn(pt(keys[i - 1][1]).lerp(cur, ease.inOut(prog(t, keys[i][0], keys[i][0] + dur))));
}

// toss(obj, t, { from, to, h, t0, dur, spin, hide }) — an object flying on an arc (snowball, football, a cap, a note). Before t0 it sits at
// `from` (or is hidden: hide true); after landing it stays at `to`. spin: [x, y, z] turns per second. Returns progress 0..1.
export function toss(obj, t, o = {}) { const t0 = o.t0 ?? 0, dur = o.dur ?? 0.8, k = clamp((t - t0) / dur), f = o.from || [0, 1, 0], to = o.to || f, h = o.h ?? 1;
  obj.visible = !(o.hide && t < t0); obj.position.set(lerp(f[0], to[0], k), lerp(f[1], to[1], k) + 4 * h * k * (1 - k), lerp(f[2], to[2], k));
  const sp = o.spin || [0, 0, 0], u = Math.max(0, Math.min(t, t0 + dur) - t0); obj.rotation.set(sp[0] * u * Math.PI * 2, sp[1] * u * Math.PI * 2, sp[2] * u * Math.PI * 2); return k; }
// lockerDoor(door, t, { t0, open, dur, slam }) — swing a T.W.lockerHall locker door (its pivot): opens to `open` rad (default 1.9);
// slam: a time when it is slammed shut with a rattle. Returns the angle.
export function lockerDoor(door, t, o = {}) { const t0 = o.t0 ?? 0, op = o.open ?? 1.9, dur = o.dur ?? 0.5; let a = op * ease.out(clamp((t - t0) / dur));
  if (o.slam != null && t >= o.slam) { const u = t - o.slam; a = u < 0.12 ? op * (1 - u / 0.12) ** 2 : 0.08 * Math.exp(-(u - 0.12) * 9) * Math.abs(Math.sin((u - 0.12) * 40)); }
  door.rotation.y = -a * (o.dir ?? 1); return a; }
