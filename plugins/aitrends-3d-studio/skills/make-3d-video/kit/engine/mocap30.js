// engine/mocap30.js — 3.0 motion capture on the channel rig (T.mocap.*). Reads BVH files (CMU, 100STYLE, Mixamo exported to BVH,
// or your own) with three's BVHLoader and turns every frame into a normal pose: hands and feet become IK targets, the spine and
// head become angles, the hips give the root path. So a mocap move blends with flow3 / blendPose3 like any hand-made pose.
//
//   // top of the shot module:  const run = await T.mocap.load('/refs/mocap/run.bvh');   (files under the studio root)
//   draw: s.hero.pose(T.mocap.apply(s.hero, run, t, { from: [0, 0], yaw: 0, speed: 1, loop: true, t0: 0 }));
//   T.mocap.pose(clip, t, o) → { pose, root: [x, y, z], yaw }   (no placement)
//   Licences: CMU = free for any use; 100STYLE = CC BY 4.0 (credit); LAFAN1 / Bandai-Namco = non-commercial → not for the channel.
import * as THREE from 'three';
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js';
import { BODY2 } from './rig3d.js';

const NAMES = {
  hips: /^(hips|pelvis|root)$/i, chest: /^(spine2|spine1|chest|upperback|thorax|spine)$/i, neck: /^(neck|neck1|lowerneck)$/i, head: /^(head|upperneck)$/i,
  armL: /^(leftarm|l_?upperarm|lhumerus|left_?shoulder2?)$/i, foreL: /^(leftforearm|l_?forearm|lradius|lowerarm_?l)$/i, handL: /^(lefthand|l_?hand|lwrist|lhand)$/i,
  armR: /^(rightarm|r_?upperarm|rhumerus|right_?shoulder2?)$/i, foreR: /^(rightforearm|r_?forearm|rradius|lowerarm_?r)$/i, handR: /^(righthand|r_?hand|rwrist|rhand)$/i,
  legL: /^(leftupleg|l_?thigh|lfemur|leftupperleg)$/i, kneeL: /^(leftleg|l_?calf|ltibia|leftlowerleg)$/i, footL: /^(leftfoot|l_?foot|lfoot)$/i,
  legR: /^(rightupleg|r_?thigh|rfemur|rightupperleg)$/i, kneeR: /^(rightleg|r_?calf|rtibia|rightlowerleg)$/i, footR: /^(rightfoot|r_?foot|rfoot)$/i,
};
const cache = new Map();
export async function load(url) {
  if (cache.has(url)) return cache.get(url);
  const txt = await (await fetch(url)).text(); const clip = parse(txt); cache.set(url, clip); return clip;
}
export function parse(text) {
  const res = new BVHLoader().parse(text), bones = res.skeleton.bones, root = bones[0], map = {};
  for (const b of bones) for (const [k, re] of Object.entries(NAMES)) if (!map[k] && re.test(b.name.replace(/^mixamorig:?/i, ''))) map[k] = b;
  const miss = Object.keys(NAMES).filter(k => !map[k]); if (miss.length > 3) throw new Error('T.mocap: bones not found: ' + miss.join(', '));
  const mixer = new THREE.AnimationMixer(root); mixer.clipAction(res.clip).play();
  const holder = new THREE.Group(); holder.add(root);
  // leg length of the take vs the rig → one scale for the whole clip
  mixer.setTime(0); holder.updateMatrixWorld(true); const w = (b) => b.getWorldPosition(new THREE.Vector3());
  const legLen = map.legL && map.kneeL && map.footL ? w(map.legL).distanceTo(w(map.kneeL)) + w(map.kneeL).distanceTo(w(map.footL)) : 1;
  return { res, map, mixer, holder, dur: res.clip.duration, k: (BODY2.thigh + BODY2.shin) / legLen, hip0: w(map.hips), w };
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = 180 / Math.PI;
export function pose(clip, t, o = {}) {
  const tt = (t - (o.t0 || 0)) * (o.speed || 1), time = o.loop ? ((tt % clip.dur) + clip.dur) % clip.dur : Math.max(0, Math.min(clip.dur - 1e-3, tt));
  clip.mixer.setTime(time); clip.holder.updateMatrixWorld(true);
  const m = clip.map, w = clip.w, k = clip.k, hip = w(m.hips), L = w(m.legL), R = w(m.legR);
  // body frame of the take: x from right hip to left hip, y up, z = forward
  const x = L.clone().sub(R).setY(0).normalize(), y = V(0, 1, 0), z = x.clone().cross(y).negate().normalize(), yaw = Math.atan2(z.x, z.z);
  const loc = (p) => { const d = p.clone().sub(hip); return [d.dot(x) * k, d.y * k, d.dot(z) * k]; };
  const hipY = (hip.y - Math.min(w(m.footL).y, w(m.footR).y)) * k, groundY = BODY2.ankleY;
  const toBody = (p) => { const [a, b, c] = loc(p); return [a, b + BODY2.hipY + (hipY + groundY - BODY2.hipY), c]; };
  const ang = (from, to) => { const d = w(to).sub(w(from)); const lx = d.dot(x), ly = d.dot(y), lz = d.dot(z); return [Math.atan2(lz, ly) * D, Math.atan2(-lx, ly) * D]; };
  const [sp, sr] = m.neck ? ang(m.hips, m.neck) : [0, 0], [hp, hr] = m.head && m.neck ? ang(m.neck, m.head) : [0, 0];
  const p = { y: hipY + groundY - BODY2.hipY, hips: [0, 0, 0], spine: [sp, 0, sr], head: [hp - sp, 0, hr - sr], handL: 'relaxed', handR: 'relaxed', plant: false,
    armL: { to: toBody(w(m.handL)), pole: toBody(w(m.foreL).add(z.clone().multiplyScalar(-0.3))) }, armR: { to: toBody(w(m.handR)), pole: toBody(w(m.foreR).add(z.clone().multiplyScalar(-0.3))) },
    legL: { to: toBody(w(m.footL)), pole: toBody(w(m.kneeL).add(z.clone().multiplyScalar(0.4))) }, legR: { to: toBody(w(m.footR)), pole: toBody(w(m.kneeR).add(z.clone().multiplyScalar(0.4))) } };
  const h0 = clip.hip0; return { pose: p, root: [(hip.x - h0.x) * k, 0, (hip.z - h0.z) * k], yaw };
}
// apply(ch, clip, t, o): places ch along the take's own path (o.from [x,z], o.yaw turns the whole path, o.inPlace keeps it still)
export function apply(ch, clip, t, o = {}) {
  const r = pose(clip, t, o), Y = o.yaw || 0, f = o.from || [ch.userData.home?.[0] ?? ch.position.x, ch.userData.home?.[1] ?? ch.position.z];
  ch.userData.home ??= [ch.position.x, ch.position.z, ch.rotation.y, ch.position.y];
  const [rx, , rz] = o.inPlace ? [0, 0, 0] : r.root, c = Math.cos(Y), s = Math.sin(Y);
  ch.position.set(f[0] + rx * c + rz * s, o.y ?? ch.userData.home[3], f[1] - rx * s + rz * c); ch.rotation.set(0, Y + r.yaw, 0);
  return r.pose;
}
