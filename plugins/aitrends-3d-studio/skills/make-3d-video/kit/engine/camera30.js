// engine/camera30.js — 3.0 film camera moves (T.cam3.*). Same call shape as T.camShot; unknown names fall back to it, so
// T.cam3.shot works for every framing old and new.  shots.json "camera": "<name>" or "auto" (picked from the shot's tags).
//
//   dollyZoom   vertigo: the camera pulls back while the lens zooms in (o.in: true for the opposite); the subject keeps its size
//   arc         90° arc round a (or the pair a+b) at chest height        orbit360 / bulletTime: full turn (freeze moments)
//   rail        side tracking on a straight rail parallel to the subject's path (o.lead: metres ahead)
//   craneUp     starts low on the subject, rises high to reveal the place  ·  topDown: straight down, slow turn
//   groundTrack lens 25 cm above the floor, follows a runner from the front-side  ·  steadicam: behind the shoulder, following
//   snorricam   rig on the chest facing the face (the world moves, the face stays)  ·  heroLow: very low, wide lens, slow push
//   flyThrough  o.path [[x,y,z]...] spline flight, looking ahead (or at o.look)  ·  whipPan: fast pan from o.from look to a
//   fgPass      the lens slides past a foreground object o.fg [x,y,z] onto a (a natural wipe)  ·  overhead: high crane above two
//   dutchPush   tilted push-in for unease  ·  rackPush: push in while focus moves from o.b to a
//   shake(camera, t, times, profile)  profile 'impact' | 'land' | 'boom' | 'rumble'  (times: T.act3.impacts(...))
//   autoCam(shot) → a camera name from shot.tags / shot.mood / the words ("fall", "run", "reveal", "sad", ...)
//   flare(st, pos, color)  anamorphic horizontal streak on a bright light
import * as THREE from 'three';
import { clamp, lerp, ease, noise } from './core.js';
import { camShot } from './camera10.js';
import { glow } from './kit3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const where = (s) => (!s ? V(0, 1.4, 0) : Array.isArray(s) ? V(...s) : s.isVector3 ? s.clone() : s.headWorld ? s.headWorld() : s.getWorldPosition(V()));
const yawOf = (s) => (s && s.rotation && !Array.isArray(s) && !s.isVector3 ? s.rotation.y : 0);
export const CAMS3 = ['dollyZoom', 'arc', 'orbit360', 'bulletTime', 'rail', 'craneUp', 'topDown', 'groundTrack', 'steadicam', 'snorricam', 'heroLow', 'flyThrough', 'whipPan', 'fgPass', 'overhead', 'dutchPush', 'rackPush'];
const DOF = { snorricam: 0.0012, rackPush: 0.001, dutchPush: 0.0007, heroLow: 0.0005, steadicam: 0.0006, fgPass: 0.0009 };

export function shot(camera, t, name = 'medium', o = {}) {
  if (!CAMS3.includes(name)) return camShot(camera, t, name, o);
  const dur = o.dur || 3, k = ease.inOut(clamp(t / dur)), kl = clamp(t / dur), side = o.side ?? 1, ds = o.dist ?? 1;
  const A = where(o.a), B = o.b ? where(o.b) : null, mid = B ? A.clone().lerp(B, 0.5) : A.clone(), yaw = yawOf(o.a) + (o.yaw ?? 0);
  const ring = (c, ang, r, h) => V(c.x + Math.sin(ang) * r, h, c.z + Math.cos(ang) * r);
  let pos, look = A.clone().setY(A.y - 0.3), fov = o.fov || 35, roll = 0;
  switch (name) {
    case 'dollyZoom': { const w = 0.9 * ds, f0 = o.in ? 22 : 50, f1 = o.in ? 50 : 22, f = lerp(f0, f1, k), d = w / (2 * Math.tan(f * Math.PI / 360));
      pos = ring(A, yaw + side * 0.15, d, A.y - 0.1); fov = f; look = A.clone().setY(A.y - 0.1); break; }
    case 'arc': { const span = (B ? A.distanceTo(B) : 0) * 0.7; pos = ring(mid, yaw + side * lerp(-0.8, 0.8, k), (3 + span) * ds, mid.y - 0.25); look = mid.clone().setY(mid.y - 0.35); fov = o.fov || 32; break; }
    case 'orbit360': case 'bulletTime': { const turn = name === 'bulletTime' ? (o.turn ?? Math.PI) : Math.PI * 2; pos = ring(mid, yaw + side * turn * (name === 'bulletTime' ? ease.inOut(kl) : kl), 3.2 * ds, mid.y - 0.2); look = mid.clone().setY(mid.y - 0.4); fov = o.fov || 30; break; }
    case 'rail': { const fx = Math.sin(yaw), fz = Math.cos(yaw), lead = o.lead ?? 0.4; pos = V(A.x + fz * 4.2 * ds * side + fx * lead, 1.1, A.z - fx * 4.2 * ds * side + fz * lead); look = V(A.x + fx * lead, A.y - 0.5, A.z + fz * lead); fov = o.fov || 30; break; }
    case 'craneUp': pos = ring(A, yaw + side * 0.4, lerp(2.4, 7.5, k) * ds, lerp(0.6, 7, k)); look = V(A.x, lerp(A.y, A.y - 1.2, k), A.z); fov = o.fov || lerp(32, 40, k); break;
    case 'topDown': { const h = (o.height ?? 7) * ds, a = yaw + kl * 0.35 * side; pos = V(mid.x + 0.01, mid.y - 1.3 + h, mid.z + 0.01); look = V(mid.x, 0, mid.z); camera.up.set(Math.sin(a), 0, Math.cos(a)); fov = o.fov || 40; break; }
    case 'groundTrack': pos = ring(V(A.x, 0, A.z), yaw + side * 0.55, 2.6 * ds, 0.25); look = V(A.x, A.y - 0.5, A.z); fov = o.fov || 30; roll = side * 0.03; break;
    case 'steadicam': { const back = yaw + Math.PI + side * 0.25; pos = ring(A, back, 1.7 * ds, A.y + 0.05 + Math.sin(t * 4.4) * 0.015); look = ring(A, yaw, 3, A.y - 0.25); fov = o.fov || 38; break; }
    case 'snorricam': { const ch = o.a; ch.updateMatrixWorld(true); pos = ch.localToWorld(V(0, 1.25, 0.75)); look = where(ch); fov = o.fov || 44; roll = (ch.rotation.z || 0); break; }
    case 'heroLow': pos = ring(V(A.x, 0, A.z), yaw + side * 0.3, lerp(2.6, 1.9, k) * ds, 0.35); look = A.clone().setY(A.y - 0.15); fov = o.fov || 26; break;
    case 'flyThrough': { const pts = (o.path || [[0, 6, 12], [0, 3, 5], [A.x, A.y, A.z + 2]]).map(p => V(...p)), cur = new THREE.CatmullRomCurve3(pts);
      pos = cur.getPointAt(k); look = o.look ? where(o.look) : cur.getPointAt(Math.min(1, k + 0.05)).add(cur.getTangentAt(Math.min(1, k + 0.05)).multiplyScalar(2)); fov = o.fov || 40; break; }
    case 'whipPan': { const from = o.from ? where(o.from) : ring(A, yaw + 1.6, 4, A.y), w = ease.inOut(clamp((t - (o.at ?? dur * 0.4)) / 0.22));
      pos = o.pos ? V(...o.pos) : ring(A, yaw + side * 0.4, 3.2 * ds, A.y - 0.15); look = from.clone().lerp(A, w); fov = o.fov || 34; break; }
    case 'fgPass': { const fg = V(...(o.fg || [A.x + 1, 1, A.z + 2])), dir = fg.clone().sub(A).setY(0).normalize(), sideV = V(dir.z, 0, -dir.x).multiplyScalar(side);
      pos = fg.clone().addScaledVector(dir, 0.6).addScaledVector(sideV, lerp(-0.9, 0.9, k)).setY(A.y - 0.2); look = A.clone().setY(A.y - 0.3); fov = o.fov || 34; break; }
    case 'overhead': pos = ring(mid, yaw + side * 0.25, 2.2 * ds, mid.y + lerp(4.2, 3.4, k)); look = mid.clone().setY(0.4); fov = o.fov || 36; break;
    case 'dutchPush': pos = ring(A, yaw + side * 0.3, lerp(3, 1.8, k) * ds, A.y - 0.2); look = A.clone().setY(A.y - 0.2); roll = side * 0.22; fov = o.fov || 34; break;
    case 'rackPush': pos = ring(A, yaw + side * 0.45, lerp(2.4, 1.5, k) * ds, A.y - 0.1); look = A.clone().setY(A.y - 0.15); fov = o.fov || 34; break;
  }
  if (name !== 'topDown') camera.up.set(0, 1, 0);
  camera.position.copy(pos); camera.lookAt(look); if (roll) camera.rotateZ(roll);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const stg = camera.userData.stage; if (stg && stg.bokeh && stg.autoDof && DOF[name] && o.dof !== false) { stg.bokeh.enabled = true; stg.bokeh.uniforms.aperture.value = DOF[name] * (typeof o.dof === 'number' ? o.dof : 1);
    stg.focusOn(name === 'rackPush' && B ? B.clone().lerp(A, ease.inOut(clamp(t / (dur * 0.6)))) : A); }
  return { pos, look };
}

// shake(camera, t, times, profile, amount): call after the framing. Deterministic (noise of t).
const PROF = { impact: { a: 0.05, r: 0.035, f: 26, d: 7 }, land: { a: 0.035, r: 0.015, f: 18, d: 9 }, boom: { a: 0.09, r: 0.05, f: 14, d: 3 }, rumble: { a: 0.012, r: 0.006, f: 9, d: 0 } };
export function shake(camera, t, times = [], profile = 'impact', amount = 1) {
  const P = PROF[profile] || PROF.impact; let e = 0;
  if (profile === 'rumble') e = 1; else for (const t0 of [].concat(times)) if (t >= t0) e = Math.max(e, Math.exp(-(t - t0) * P.d));
  if (e < 0.002) return camera; const s = e * amount, f = P.f;
  camera.position.x += (noise(t * f, 1) - 0.5) * 2 * P.a * s; camera.position.y += (noise(t * f, 2) - 0.5) * 2 * P.a * s;
  camera.rotateZ((noise(t * f, 3) - 0.5) * 2 * P.r * s); camera.rotateX((noise(t * f, 4) - 0.5) * 2 * P.r * 0.6 * s); return camera;
}

// autoCam(shot): a framing from tags / mood / words. Rules a film editor would use; the first match wins.
const RULES = [[/vertigo|realis|shock|horror|dawns on/i, 'dollyZoom'], [/fall|trip|slip|crash|knock/i, 'groundTrack'], [/push|shove|fight|punch|kick/i, 'arc'],
  [/run|chase|race|escape|sprint/i, 'rail'], [/vault|jump|climb|parkour|leap/i, 'heroLow'], [/reveal|arrive|enter|first time|welcome/i, 'craneUp'],
  [/follow|walk(s|ing)? (in|into|through)/i, 'steadicam'], [/panic|dizzy|drunk|spin/i, 'snorricam'], [/freeze|slow motion|time stops/i, 'bulletTime'],
  [/map|plan|maze|from above|bird/i, 'topDown'], [/wrong|uneasy|creepy|suspic/i, 'dutchPush'], [/notice|suddenly|turns? to/i, 'rackPush'],
  [/talk|tell|ask|say/i, 'ots'], [/sad|cry|alone|lonely|tears/i, 'closeup'], [/power|strong|win|champion|hero/i, 'lowHero']];
export function autoCam(sh = {}) {
  const text = [].concat(sh.tags || [], sh.mood || '', sh.action || '', sh.scene || '', sh.line || '').join(' ');
  for (const [re, name] of RULES) if (re.test(text)) return name;
  return 'medium';
}

// anamorphic flare: a long thin horizontal streak + a soft core on a light (add once in init; it faces the camera)
export function flare(st, pos, color = '#9fc8ff', o = {}) {
  const g = new THREE.Group(), core = glow(color, o.size ?? 0.5, 0.8), streak = glow(color, o.size ?? 0.5, o.opacity ?? 0.55);
  streak.scale.set((o.length ?? 9) * (o.size ?? 0.5), (o.size ?? 0.5) * 0.12, 1); g.add(core, streak); g.position.set(...pos); g.userData.dynamic = true; st.add(g); return g;
}
