// engine/qc3d.js — 1.0.2 automatic motion QC, run inside the player by `node render.mjs --project P --qc` (and before every full
// render). It probes sampled frames of every 3D shot and reports, with the shot and the time:
//   clip      a hand, elbow, knee, foot, head or chest inside a solid prop (chair, desk, podium, door, car…) or inside another body
//             1.0.4: or a limb SEGMENT (upper arm, forearm, thigh, shin) passing through a surface — a forearm through a thin tabletop
//             has no joint inside the top, so joints alone missed it. Red when the surface belongs to something big (table, wall, car).
//   occluded  the subject's face more than half hidden from the camera (a head, a hand, a prop in front of the lens)
//   camera    the camera inside a wall, a car, a locker or a person
//   slide     a planted foot skating over the floor
//   jerk      a joint snapping (angular speed or a sudden change of speed far above natural motion)
// Severity: 'red' blocks the final render (render.mjs refuses unless --force), 'amber' is a warning.
// Shots can silence a known, intended case: shots.json "qcIgnore": ["clip", "slide"] or def.qcIgnore.
import * as THREE from 'three';

const V = () => new THREE.Vector3();
const RAY = new THREE.Raycaster(); RAY.firstHitOnly = false;
const DIRS = [new THREE.Vector3(0.31, 0.95, 0.05).normalize(), new THREE.Vector3(-0.6, 0.2, 0.77).normalize(), new THREE.Vector3(0.7, -0.3, -0.65).normalize()];

// solid static meshes worth testing against: opaque, closed-ish, not characters, not FX, not floors/mirrors/sky
function solids(scene) {
  if (scene.userData.qcSolids) return scene.userData.qcSolids;
  const out = [];
  scene.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.isSprite || !m.visible) return;
    for (let p = m; p; p = p.parent) if (p.name === 'character' || p.userData?.qcSkip) return;
    const mt = m.material; if (!mt || mt.transparent || mt.isShaderMaterial || mt.isMeshBasicMaterial || mt.side === THREE.DoubleSide) return;
    if (m.name === 'mirror' || m.name === 'snow') return;
    const g = m.geometry; if (!g?.attributes?.position) return;
    if (g.type === 'PlaneGeometry' || g.type === 'CircleGeometry') return;
    if (mt.side !== THREE.DoubleSide) { mt.side = THREE.DoubleSide; mt.needsUpdate = true; }   // QC browser only: rays must see back faces
    out.push(m);
  });
  scene.userData.qcSolids = out; return out;
}
// inside test: from p, look along 6 axes; p is inside a solid when the nearest surface in most directions is seen from its back
// (we are behind that face). A room's walls, floor and ceiling are seen from the front, so open space inside a room stays outside.
const AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(a => new THREE.Vector3(...a));
const NM = new THREE.Matrix3();
function inside(p, meshes, reach = 3) {
  let back = 0, seen = 0;
  for (const d of AX) { RAY.set(p, d); RAY.near = 0; RAY.far = reach; const h = RAY.intersectObjects(meshes, false)[0]; if (!h || !h.face) continue; seen++;
    const n = h.face.normal.clone().applyMatrix3(NM.getNormalMatrix(h.object.matrixWorld)).normalize(); if (n.dot(d) > 0.05) back++; }
  return seen >= 4 && back >= 4;
}
const chars = (scene) => { const out = []; scene.traverse(o => { if (o.name === 'character' && o.visible && o.joints) out.push(o); }); return out; };

// body capsules of a character in world space (for body-vs-body tests): chest segment + head sphere
function capsules(ch) { const J = ch.joints(); return { a: J.pelvis, b: J.neck, r: 0.16 * J.k, head: J.head, hr: 0.25 * J.k }; }
const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };

// one frame: geometry checks (clip, camera, occluded) and a joint snapshot for the motion checks
export function probe(stg, opts = {}) {
  const scene = stg.scene, cam = stg.camera, out = { issues: [], snap: {} }; if (!scene || !cam) return out;
  scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  const meshes = solids(scene), people = chars(scene);
  // camera inside something
  if (inside(cam.position.clone(), meshes)) out.issues.push({ kind: 'camera', sev: 'red', msg: 'camera inside a solid prop or wall' });
  for (const ch of people) { if (!ch.parts?.head?.visible) continue; /* T.pov: the lens is in this head on purpose */ const c = capsules(ch); if (segDist(cam.position, c.a, c.b) < c.r || cam.position.distanceTo(c.head) < c.hr) out.issues.push({ kind: 'camera', sev: 'red', msg: `camera inside ${ch.userData.label || 'a character'}` }); }
  // clipping: limb points inside solids or inside another body
  for (const ch of people) {
    const J = ch.joints(), who = ch.userData.label || ch.userData.speaker || 'character';
    const pts = { handL: J.L.wr, handR: J.R.wr, elbowL: J.L.el, elbowR: J.R.el, kneeL: J.L.kn, kneeR: J.R.kn, footL: J.L.an.clone().setY(J.L.an.y + 0.04), footR: J.R.an.clone().setY(J.R.an.y + 0.04), head: J.head, chest: J.chest };
    for (const [name, p] of Object.entries(pts)) {
      const deep = name === 'head' || name === 'chest' || inside(p.clone().setY(p.y + 0.04), meshes);   // 1.0.3: resting contact is not a clip
      if (deep && inside(p, meshes)) out.issues.push({ kind: 'clip', sev: name === 'head' || name === 'chest' ? 'red' : 'amber', msg: `${who}: ${name} inside a prop` });
      for (const o of people) { if (o === ch) continue; const c = capsules(o); if (segDist(p, c.a, c.b) < c.r * 0.8 || p.distanceTo(c.head) < c.hr * 0.85) out.issues.push({ kind: 'clip', sev: 'amber', msg: `${who}: ${name} inside ${o.userData.label || 'another character'}` }); }
    }
    // 1.0.4: limb segments crossing a surface (joints on both sides of a tabletop, a wall, a car door)
    for (const sd of ['L', 'R']) { const S = J[sd]; if (!S || !S.sh) continue;
      for (const [nm, a, b] of [['upper arm', S.sh, S.el], ['forearm', S.el, S.wr], ['thigh', S.hp, S.kn], ['shin', S.kn, S.an]]) {
        if (!a || !b) continue; const d = b.clone().sub(a), L = d.length(); if (L < 0.05) continue; RAY.set(a, d.normalize()); RAY.near = 0.03; RAY.far = L - 0.03;
        const h = RAY.intersectObjects(meshes, false)[0]; if (!h || !h.face) continue;
        // a real crossing: the two ends lie on opposite sides of the surface, each more than 2 cm away (lying along it is contact)
        const n = h.face.normal.clone().applyMatrix3(NM.getNormalMatrix(h.object.matrixWorld)).normalize(), sa = a.clone().sub(h.point).dot(n), sb = b.clone().sub(h.point).dot(n);
        const m = nm === 'thigh' || nm === 'shin' ? 0.05 : 0.02; if (!(sa * sb < 0 && Math.abs(sa) > m && Math.abs(sb) > m)) continue;   // a hip sunk a few cm into a seat is hidden
        // depth: lifted by the limb's own thickness it must still cut the same object (a thigh 1 cm under a bench top does not)
        const up = V().set(0, m + 0.02, 0), a2 = a.clone().add(up), b2 = b.clone().add(up); RAY.set(a2, b2.clone().sub(a2).normalize()); RAY.far = L - 0.03;
        if (!RAY.intersectObjects([h.object], false).length) continue;
        if (!h.object.geometry.boundingBox) h.object.geometry.computeBoundingBox(); const sz = h.object.geometry.boundingBox.getSize(V()).multiply(h.object.getWorldScale(V()));
        const big = Math.max(sz.x, sz.y, sz.z) >= 0.5;
        out.issues.push({ kind: 'clip', sev: big ? 'red' : 'amber', msg: `${who}: ${sd === 'L' ? 'left' : 'right'} ${nm} passes through a ${big ? 'surface (table, wall, car…)' : 'small prop'}` }); } }
    out.snap[ch.uuid] = { who, J };
  }
  out.snap.__cam = { pos: cam.position.clone(), q: cam.quaternion.clone() };
  // occlusion of faces on screen: 5 rays from the camera to points on the face
  const subj = opts.subject ? people.filter(p => p.userData.speaker === opts.subject || p.userData.label === opts.subject) : people;
  const others = []; scene.traverse(m => { if (m.isMesh && m.visible && !(m.material?.transparent) && m.name !== 'mirror') others.push(m); });
  // 4.1.0 framing (con_tu_tuong_lai audit: heads cut at the top edge, subject tiny or not in frame, camera aimed at an empty set)
  { const vis = []; const sev = opts.subject ? 'red' : 'amber';
    for (const ch of subj) { if (!ch.visible || ch.userData.noFrameCheck || !ch.parts?.head?.visible) continue; const J = ch.joints(), who = ch.userData.label || ch.userData.speaker || 'character';
      const P = (v) => v.clone().project(cam), hd = P(J.head), top = P(J.head.clone().add(new THREE.Vector3(0, 0.3 * J.k, 0))), feet = P(new THREE.Vector3((J.L.an.x + J.R.an.x) / 2, Math.min(J.L.an.y, J.R.an.y), (J.L.an.z + J.R.an.z) / 2));
      const inF = (n) => n.z <= 1 && Math.abs(n.x) <= 1 && Math.abs(n.y) <= 1; if (inF(hd) || inF(P(J.pelvis))) vis.push(ch);
      if (inF(hd) && hd.y > 0.55 && top.y > 1.02) out.issues.push({ kind: 'frame', sev, msg: `${who}: head cut by the top edge` });
      // 4.7.0 (me-doa-2: heads touching the top edge in the audit): under 6% of the frame height above the head is red for everyone, not only the subject
      else if (inF(hd) && hd.y > 0.55 && top.y > 0.88) out.issues.push({ kind: 'frame', sev: 'red', msg: `${who}: head within ${Math.max(0, Math.round((1 - top.y) * 50))}% of the top edge (keep 6% or more)` });
      if (inF(hd) && hd.z <= 1 && Math.abs(hd.y - feet.y) < 0.22 && !ch.userData.seated && !opts.wide) out.issues.push({ kind: 'frame', sev: 'amber', msg: `${who}: small in frame (${Math.round(Math.abs(hd.y - feet.y) * 50)}% of the height)` }); }
    // 4.7.0: the subject of a non-wide shot must fill at least a quarter of the frame height (me-doa-2: tiny Tí in a close shot)
    if (opts.subject && !opts.wide) for (const ch of subj) { if (!ch.visible || ch.userData.noFrameCheck || ch.userData.seated || !ch.parts?.head?.visible) continue; const J = ch.joints(), P = (v) => v.clone().project(cam), hd = P(J.head), feet = P(new THREE.Vector3((J.L.an.x + J.R.an.x) / 2, Math.min(J.L.an.y, J.R.an.y), (J.L.an.z + J.R.an.z) / 2));
      if (Math.abs(hd.x) <= 1 && hd.z <= 1 && Math.abs(hd.y - feet.y) < 0.5 && Math.abs(hd.y - feet.y) >= 0.22) out.issues.push({ kind: 'frame', sev: 'red', msg: `${opts.subject}: the subject is only ${Math.round(Math.abs(hd.y - feet.y) * 50)}% of the frame height (needs 25% or more, or mark the shot wide)` }); }
    if (opts.subject && subj.length && !vis.length) out.issues.push({ kind: 'frame', sev: 'red', msg: `${opts.subject}: the subject is not in frame` }); }
  for (const ch of subj) {
    const J = ch.joints(), h = J.head, ndc = h.clone().project(cam); if (ndc.z > 1 || Math.abs(ndc.x) > 0.95 || Math.abs(ndc.y) > 0.95) continue;
    const toCam = cam.position.clone().sub(h).normalize(), side = new THREE.Vector3().crossVectors(toCam, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(side, toCam);
    const face = [h, h.clone().addScaledVector(side, 0.12 * J.k), h.clone().addScaledVector(side, -0.12 * J.k), h.clone().addScaledVector(up, 0.1 * J.k), h.clone().addScaledVector(up, -0.1 * J.k)].map(p => p.addScaledVector(toCam, 0.2 * J.k));
    let blocked = 0;
    for (const p of face) { const d = p.clone().sub(cam.position), L = d.length(); RAY.set(cam.position, d.normalize()); RAY.near = 0.02; RAY.far = L - 0.02;
      const hit = RAY.intersectObjects(others, false).find(x => { for (let q = x.object; q; q = q.parent) if (q === ch) return false; return true; }); if (hit) blocked++; }
    if (blocked >= 3) out.issues.push({ kind: 'occluded', sev: opts.subject || blocked >= 4 ? 'red' : 'amber', msg: `${ch.userData.label || ch.userData.speaker || 'character'}: face ${Math.round(blocked / 5 * 100)}% hidden` });
  }
  // 3.3.0 support: a body whose pelvis is low (sitting, kneeling, lying) needs a surface right under the pelvis; standing feet need
  // the floor under them. Catches "sitting on air", "lying above the bed", "standing in mid-air" in any set, not only known ones.
  const floorish = []; scene.traverse(m => { if (m.isMesh && m.visible && !(m.material?.transparent) && m.name !== 'mirror') floorish.push(m); });
  const down = new THREE.Vector3(0, -1, 0);
  const surfaceBelow = (p, far, self) => { RAY.set(p, down); RAY.near = 0; RAY.far = far;
    return RAY.intersectObjects(floorish, false).find(x => { for (let q = x.object; q; q = q.parent) if (q === self) return false; return !x.face || x.face.normal.y > -0.2; }); };
  for (const ch of people) {
    if (ch.userData.noSupportCheck) continue;
    const J = ch.joints(), who = ch.userData.label || ch.userData.speaker || 'character', feetY = Math.min(J.L.an.y, J.R.an.y), low = J.pelvis.y - feetY < 0.55 * J.k;
    const fx = (J.L.an.x + J.R.an.x) / 2, fz = (J.L.an.z + J.R.an.z) / 2, onFeet = Math.hypot(J.pelvis.x - fx, J.pelvis.z - fz) < 0.3 && J.pelvis.y - feetY > 0.15;   // crouching/kneeling: the feet carry it
    if ((low || ch.userData.seated) && !onFeet) { const hit = surfaceBelow(J.pelvis.clone().setY(J.pelvis.y + 0.05), 0.62 * J.k + 0.05, ch);   // the toy body is thick: a seat sits ~0.42·k under the pelvis joint; nothing within 0.62·k = sitting on air
      if (!hit) out.issues.push({ kind: 'support', sev: 'red', msg: `${who}: sitting or lying on nothing (no seat/bed under the hips)` }); }
    else if (!ch.userData.moving) { const hit = surfaceBelow(new THREE.Vector3((J.L.an.x + J.R.an.x) / 2, feetY + 0.1, (J.L.an.z + J.R.an.z) / 2), 0.28, ch);
      if (!hit) out.issues.push({ kind: 'support', sev: 'amber', msg: `${who}: feet not on any floor` }); }
    // 3.3.0 action visibility: during a hand action (template cast `do`) both hands must be inside the frame
    if (ch.userData.acting) { const off = [J.L.wr, J.R.wr].filter(p => { const n = p.clone().project(cam); return n.z > 1 || Math.abs(n.x) > 0.96 || Math.abs(n.y) > 0.96; });
      if (off.length) out.issues.push({ kind: 'action', sev: 'red', msg: `${who}: ${ch.userData.acting} — ${off.length === 2 ? 'both hands' : 'a hand'} out of frame, the action is not visible` }); }
  }
  // props the shot is about (an insert's prop, a prop held during an action) must be on screen and not hidden behind something
  scene.traverse(o => { if (!o.userData?.mustShow || !o.visible) return; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()), n = c.clone().project(cam);
    if (n.z > 1 || Math.abs(n.x) > 0.98 || Math.abs(n.y) > 0.98) { out.issues.push({ kind: 'prop', sev: 'red', msg: `${o.userData.mustShow}: the prop the shot is about is out of frame` }); return; }
    const d = c.clone().sub(cam.position), L = d.length(); RAY.set(cam.position, d.normalize()); RAY.near = 0.02; RAY.far = L - 0.03;
    const hit = RAY.intersectObjects(floorish, false).find(x => { for (let q = x.object; q; q = q.parent) if (q === o) return false; return true; });
    if (hit) out.issues.push({ kind: 'prop', sev: 'amber', msg: `${o.userData.mustShow}: the prop is hidden behind ${hit.object.name || 'something'}` }); });
  return out;
}
// motion checks from snapshots at consecutive frames (a, b, c = f-1, f, f+1), dt = 1/fps
export function motion(a, b, c, dt) {
  const issues = [];
  if (a?.__cam && b?.__cam && c?.__cam) { const j = (x, y) => [x.pos.distanceTo(y.pos), x.q.angleTo(y.q) * 57.3]; const [d1, r1] = j(a.__cam, b.__cam), [d2, r2] = j(b.__cam, c.__cam);
    if (Math.max(d1, d2) > 0.35 || Math.max(r1, r2) > 12) issues.push({ kind: 'camera', sev: 'red', msg: `camera jumps ${Math.max(d1, d2).toFixed(2)} m / ${Math.round(Math.max(r1, r2))}° in one frame` }); }
  for (const id of Object.keys(b)) { if (id === '__cam') continue;
    const A = a?.[id]?.J, B = b[id].J, C = c?.[id]?.J, who = b[id].who; if (!A || !C) continue;
    for (const s of ['L', 'R']) {
      // slide: foot on the floor in all three frames but moving sideways
      const f0 = A[s].an, f1 = B[s].an, f2 = C[s].an, low = (p) => p.y - B.floor < 0.075;
      if (low(f0) && low(f1) && low(f2)) { const v = Math.hypot(f2.x - f0.x, f2.z - f0.z) / (2 * dt); if (v > 0.45 && !B.moving) issues.push({ kind: 'slide', sev: v > 1.5 ? 'red' : 'amber', msg: `${who}: ${s === 'L' ? 'left' : 'right'} foot slides ${v.toFixed(2)} m/s` }); }
      // jerk: segment direction speed and its change
      for (const [j0, j1, name] of [['sh', 'el', 'upper arm'], ['el', 'wr', 'forearm'], ['hp', 'kn', 'thigh'], ['kn', 'an', 'shin']]) {
        const d = (J) => J[s][j1].clone().sub(J[s][j0]).normalize(), da = d(A), db = d(B), dc = d(C);
        const w1 = Math.acos(Math.min(1, da.dot(db))) / dt, w2 = Math.acos(Math.min(1, db.dot(dc))) / dt, acc = Math.abs(w2 - w1) / dt;
        const hi = Math.max(w1, w2), lo = Math.min(w1, w2);
        // a snap: a joint jumps in one frame and is still in the next (or the reverse) — not a fast but smooth swing like a throw
        if (hi > 9 && lo < hi * 0.2) issues.push({ kind: 'jerk', sev: 'red', msg: `${who}: ${name} ${s} snaps (${Math.round(hi * 57.3)}°/s in one frame)` });
        else if (acc > 1400 && hi > 8 && lo < hi * 0.45) issues.push({ kind: 'jerk', sev: 'amber', msg: `${who}: ${name} ${s} jolts (speed change ${Math.round(acc * 57.3)}°/s²)` });
      }
    }
  }
  return issues;
}
