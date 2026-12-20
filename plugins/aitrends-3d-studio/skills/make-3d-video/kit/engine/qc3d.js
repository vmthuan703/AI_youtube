// engine/qc3d.js — 1.0.2 automatic motion QC, run inside the player by `node render.mjs --project P --qc` (and before every full
// render). It probes sampled frames of every 3D shot and reports, with the shot and the time:
//   clip      a hand, elbow, knee, foot, head or chest inside a solid prop (chair, desk, podium, door, car…) or inside another body
//             1.0.4: or a limb SEGMENT (upper arm, forearm, thigh, shin) passing through a surface — a forearm through a thin tabletop
//             has no joint inside the top, so joints alone missed it. Red when the surface belongs to something big (table, wall, car).
//   occluded  the subject's face more than half hidden from the camera (a head, a hand, a prop in front of the lens)
//   camera    the camera inside a wall, a car, a locker or a person
//   slide     a planted foot skating over the floor
//   jerk      a joint snapping (angular speed or a sudden change of speed far above natural motion)
// 7.0.0: the 2.5D card people (engine/nguoi25d) are checked through joints() (label = TEO, ME, BA_TU…); finer rules: tools/kiem25d. Subject checks (framing,
//   face hidden, head out of frame) run only for the shot's "qcSubject": "TEO" (default 'YOU' matches nobody). New: floating, head out.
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
    for (let p = m; p; p = p.parent) if (p.name === 'character' || p.userData?.qcSkip || p.userData?.pillow) return;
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
const chars = (scene) => { const out = []; scene.traverse(o => { if (o.name === 'character' && o.visible && o.joints && o.userData.khungAn?.userData.khung?.voi !== o) out.push(o); }); return out; };

// body capsules of a character in world space (for body-vs-body tests): chest segment + head sphere
function capsules(ch) { const J = ch.joints(); return { a: J.pelvis, b: J.neck, r: 0.16 * J.k, head: J.head, hr: 0.25 * J.k }; }
const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };

// one frame: geometry checks (clip, camera, occluded) and a joint snapshot for the motion checks
// 4.9 P2: shirt vs what is right next to it on screen (CIE76 ΔE in Lab). Under 25 the body melts into the set (the Miko rule:
// a strong shirt colour against a calm set). Reads the 3D canvas beside the chest, both sides, keeps the larger ΔE (one clear side is
// enough). Only pen people (userData.inkSpec) big enough to matter (head-to-pelvis ≥ 12% of the frame height).
const lab = (r, g, b) => { const f = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; }, R = f(r), G = f(g), B = f(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883, h = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  return [116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z))]; };
export const deltaE = (a, b) => { const p = lab(...a), q = lab(...b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const hex3 = (h) => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
let CV = null, KIT = null;
import('./kit3d.js').then(m => { KIT = m; });   // the one WebGL renderer (preserveDrawingBuffer) draws the set
export const glCanvas = () => KIT?.renderer?.()?.domElement || null;
export function contrast(stg, canvas) {
  const out = []; if (!canvas || !stg?.scene || !stg.camera) return out; const W = canvas.width, H = canvas.height, cam = stg.camera;
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  CV = CV || document.createElement('canvas'); CV.width = 5; CV.height = 5; const g = CV.getContext('2d', { willReadFrequently: true });
  for (const ch of chars(stg.scene)) { const s0 = ch.userData.inkSpec ?? (ch.userData.ao ? { top: ch.userData.ao, ng25: 1 } : null), sp = s0?.nv2 ? { ...s0, top: s0.nv2.mau } : s0; if (!sp?.top || ch.userData.lying) continue;   /* specOf() keeps the shirt in .top */
    const J = ch.joints(), scr = (v) => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z }; };
    const c = scr(J.chest), top = scr(J.head), bot = scr(J.pelvis); if (c.z > 1 || c.x < 0 || c.x > W || c.y < 0 || c.y > H || Math.abs(bot.y - top.y) < H * 0.12) continue;
    if (s0.ng25 && Math.abs(bot.y - top.y) > H * 0.6) continue;   // 6.1.0: a close-up fills the frame with the body, there is no set beside it to melt into
    const off = s0.ng25 ? Math.max(J.k * 0.5, J.chest.distanceTo(J.L.sh) + J.k * 0.15) : J.k * 0.5, pts = [-1, 1].map(s => scr(J.chest.clone().addScaledVector(right, s * off))).filter(p => p.x > 2 && p.x < W - 3 && p.y > 2 && p.y < H - 3);
    if (!pts.length) continue;
    const px = (p) => { g.drawImage(canvas, Math.round(p.x) - 2, Math.round(p.y) - 2, 5, 5, 0, 0, 5, 5); const d = g.getImageData(0, 0, 5, 5).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return [r / n, gg / n, b / n]; };   // 5×5 only: copying the whole frame each sample was slow
    // night light darkens the pen people: when the chest pixel is the paint times one factor, judge that darker shirt, else the paint itself (something covers the chest)
    const paint = hex3(sp.top), seen = px(scr(J.chest.clone().lerp(J.pelvis, 0.35))), lum = (q) => q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11, f = Math.min(1, lum(seen) / (lum(paint) || 1));
    const shirt = deltaE(seen, paint.map(v => v * f)) < 12 ? seen : paint, dE = Math.max(...pts.map(p => deltaE(shirt, px(p))));
    const san = s0.nv2 || s0.ng25 ? 15 : 25;   // 5.0.0: the 2D people have an even navy outline around every shape, so a closer colour still reads (6.1.0: the 2.5D people too, userData.ao)
    if (dE < san) out.push({ kind: 'contrast', sev: s0.ng25 && dE >= 10 ? 'amber' : 'red', msg: `${ch.userData.label || ch.userData.speaker || 'character'}: shirt ${sp.top} vs the set beside it ΔE ${dE.toFixed(0)} < ${san} (melts into the set: change the shirt colour or the light)` }); }
  return out;
}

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
    out.snap[ch.uuid] = { dt: ch.userData.khungVe === 'chuyen', who, J };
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
      // 6.1.0: the subject's head wholly above the top edge while the body is in frame (a chest shot that lost the face); a hands insert: qcIgnore "frame"
      if (opts.subject && !inF(hd) && hd.z <= 1 && hd.y > 1 && Math.abs(hd.x) <= 1 && inF(P(J.chest))) out.issues.push({ kind: 'frame', sev: 'red', msg: `${who}: head out of frame above the top edge` });
      else if (inF(hd) && hd.y > 0.55 && top.y > 1.02) out.issues.push({ kind: 'frame', sev, msg: `${who}: head cut by the top edge` });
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
      if (!hit) { const duoi = surfaceBelow(J.pelvis.clone().setY(J.pelvis.y + 0.05), 0.62 * J.k + 0.05, ch);   // 6.1.0: nothing under the feet AND nothing under the hips = floating (a person sitting on air read as crouching)
        out.issues.push(duoi ? { kind: 'support', sev: 'amber', msg: `${who}: feet not on any floor` } : { kind: 'support', sev: 'red', msg: `${who}: floating (nothing under the feet or the hips)` }); } }
  }
  // 5.1.0 poses that read badly (user, 2026-12-13: "sitting and lying look unnatural; if it is hard to draw, use another camera angle"). Only the 2D people.
  for (const ch of people) { if (!ch.userData.inkSpec?.nv2 || ch.userData.noPoseCheck || !ch.parts?.head?.visible) continue;
    const J = ch.joints(), who = ch.userData.label || ch.userData.speaker || 'character', mid = J.pelvis.clone().lerp(J.neck, 0.5), p0 = J.pelvis.clone().project(cam), h0 = J.head.clone().project(cam), n0 = J.neck.clone().project(cam);
    if (p0.z > 1 || h0.z > 1 || Math.abs(p0.x) > 1 || Math.abs(p0.y) > 1.15 || Math.abs(h0.x) > 1 || Math.abs(h0.y) > 1) continue;   // a face close-up shows no pose
    const view = mid.clone().sub(cam.position).normalize(), dang = ch.userData.dang, q = ch.getWorldQuaternion(new THREE.Quaternion()), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q), away = Math.acos(Math.max(-1, Math.min(1, -fwd.dot(view.clone().setY(0).normalize())))) * 57.3;
    if (ch.userData.nam) { const ax = J.neck.clone().sub(J.pelvis).normalize(), doc = Math.abs(ax.dot(view)), cao = Math.asin(-view.y) * 57.3;
      if (doc > 0.87) out.issues.push({ kind: 'pose', sev: 'red', msg: `${who}: lying seen along the body (head or feet first, ${Math.round(Math.acos(doc) * 57.3)}° off its axis): film from the side (50–90°) or from above` });
      else if (doc > 0.77 && cao < 45) out.issues.push({ kind: 'pose', sev: 'amber', msg: `${who}: lying body is foreshortened (${Math.round(Math.acos(doc) * 57.3)}° off its axis; 50–90° reads best)` });
      else { const dx = Math.abs(n0.x - p0.x) * cam.aspect, dy = Math.abs(n0.y - p0.y), ngh = Math.atan2(dy, dx) * 57.3;   // 5.3.0 (user rejected the bed scene twice): a sleeper must lie level across the frame
        if (ngh > 15) out.issues.push({ kind: 'pose', sev: 'red', msg: `${who}: lying body runs ${Math.round(ngh)}° across the screen (it looks like floating or standing): film level from the open side of the bed, camGiuong(set, 'ngang')` }); }
      const gs = scene.userData.goi || [], hd = J.head, near = gs.map(g => { const w = g.getWorldPosition(V()); return [Math.hypot(w.x - hd.x, w.z - hd.z), Math.abs(w.y - hd.y)]; }).filter(d => d[1] < 0.45 && d[0] < 0.9).sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] > 0.24) out.issues.push({ kind: 'pose', sev: 'amber', msg: `${who}: head ${near[0].toFixed(2)} m beside the pillow (move the lying spot or the pillow)` }); }
    else if (ch.userData.khung !== false && Math.abs(p0.y) < 0.95 && (ch.userData.khungVe || ch.userData.khung || (dang?.kieu && dang.k > 0.9))) {   // 5.4.0: a hard pose is drawn only from an approved frame (khung mẫu), seen level
      const kv = ch.userData.khungVe, cao = Math.asin(-view.y) * 57.3, ten = kv || dang?.kieu || 'pose', voi = ch.userData.khung?.voi;
      if (!kv && dang?.kieu !== 'ghe') out.issues.push({ kind: 'pose', sev: dang?.kieu === 'xep' ? 'amber' : 'red', msg: `${who}: ${ten} is not inside an approved frame (seen from ${Math.round(away)}° off the front): vaoKhung + camKhung (goc 30–70), or another shot of the same line` });
      if (cao > 22) out.issues.push({ kind: 'pose', sev: cao > 30 ? 'red' : 'amber', msg: `${who}: ${ten} seen ${Math.round(cao)}° from above, the drawing is made for a level camera: camKhung, or lower the camera to the person's own height` });
      if (kv === 'om' && voi?.userData.inkSpec) { const r = voi.userData.inkSpec.nv2.cao / ch.userData.inkSpec.nv2.cao; if (r > 0.87) out.issues.push({ kind: 'pose', sev: 'red', msg: `${who}: om (hug) needs a child clearly shorter than the adult (${r.toFixed(2)}, at most 0.87): the hair hides the face. Put them side by side instead` }); }
    }
    if (!ch.userData.nam && dang?.kieu && dang.k > 0.9) {
      if (!ch.userData.khungVe && (dang.kieu === 'xom' || dang.kieu === 'om' || dang.kieu === 'bet') && away < 20) out.issues.push({ kind: 'pose', sev: dang.kieu === 'bet' ? 'red' : 'amber', msg: `${who}: ${dang.kieu === 'bet' ? 'legs stretched straight at the camera' : 'squat or hugged knees from the front'} (${Math.round(away)}°): turn the body or the camera to 30–120°` });
      if (dang.kieu === 'ghe') { const low = surfaceBelow(J.pelvis.clone().setY(J.pelvis.y + 0.05), 0.6, ch), gap = low ? J.pelvis.y - low.point.y : 9, can = 46 * ch.userData.inkSpec.nvUnit * J.k;
        if (gap > can + 0.07) out.issues.push({ kind: 'pose', sev: 'red', msg: `${who}: sits ${low ? Math.round((gap - can) * 100) + ' cm above the seat' : 'where there is no seat'}` }); } } }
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
    const A = a?.[id]?.J, B = b[id].J, C = c?.[id]?.J, who = b[id].who; if (!A || !C) continue; if (A.goc !== B.goc || B.goc !== C.goc) continue;   // 7.0.0: a 2.5D person changes to the next drawn view here (tools/kiem25d checks that the head stays put)
    for (const s of ['L', 'R']) {
      // slide: foot on the floor in all three frames but moving sideways
      const f0 = A[s].an, f1 = B[s].an, f2 = C[s].an, low = (p) => p.y - B.floor < 0.075;
      if (low(f0) && low(f1) && low(f2)) { const v = Math.hypot(f2.x - f0.x, f2.z - f0.z) / (2 * dt); if (v > 0.45 && !B.moving && !b[id].dt) issues.push({ kind: 'slide', sev: v > 1.5 ? 'red' : 'amber', msg: `${who}: ${s === 'L' ? 'left' : 'right'} foot slides ${v.toFixed(2)} m/s` }); }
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

// ---- 5.6.0: drawn people (cards of the2d.js and kind:'2d' shots). dau: heads in screen units 0..1, y down
export function dauVe(dau, nin = [], bar = 0) {
  const out = [], ve = Math.max(0.055, bar); for (const d of dau) {
    const [gx, gy] = d.giua, cao = Math.hypot(d.cam[0] - d.dinh[0], d.cam[1] - d.dinh[1]), ten = d.ten || 'drawn person', top = Math.min(d.dinh[1], d.trai[1], d.phai[1]), ra = [d.trai[0], d.phai[0]];
    if (cao < 0.02 || gx < -0.02 || gx > 1.02 || gy > 1) continue;   // nobody there: the drawing shows another part of the body
    if (gy < bar) { if (d.cam[1] > bar - cao) out.push({ kind: 'frame', sev: 'red', msg: `${ten} (drawn): face cut by the top edge` }); continue; }   // further up: a shot of feet or hands, the head is not meant to be seen
    if (top < bar) out.push({ kind: 'frame', sev: 'red', msg: `${ten} (drawn): head or hat cut by the top edge` });
    else if (top < ve) out.push({ kind: 'frame', sev: 'red', msg: `${ten} (drawn): head or hat within ${Math.round(top * 100)}% of the top edge (keep 6% or more)` });
    if (Math.min(...ra) < -0.01 || Math.max(...ra) > 1.01) out.push({ kind: 'frame', sev: 'amber', msg: `${ten} (drawn): head cut by the side edge` }); }
  for (const r of nin) if (String(r).length < 8) out.push({ kind: 'still', sev: 'red', msg: 'a drawn person has nin without a reason: write why this person does not breathe' });
  return out;
}
// stillness: every sample of a shot is kept small and grey; the share of the picture that ever changes tells a living shot from a frozen drawing
const YEN = new Map(), YW = 160, YH = 80; let yc = null;
export function demYen(shot, main, lt) {
  yc ??= Object.assign(document.createElement('canvas'), { width: YW, height: YH }); const g = yc.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(main, 0, main.height * 0.08, main.width, main.height * 0.76, 0, 0, YW, YH);
  const d = g.getImageData(0, 0, YW, YH).data, a = new Uint8Array(YW * YH); for (let i = 0; i < a.length; i++) a[i] = (d[i * 4] * 54 + d[i * 4 + 1] * 183 + d[i * 4 + 2] * 19) >> 8;
  let s = YEN.get(shot.id); if (!s) YEN.set(shot.id, s = { id: shot.id, dai: shot.end - shot.start, n: 0, im: 0, doi: new Uint8Array(YW * YH), cu: null, t: [], ly: shot.still });
  s.cuoi = +(shot.start + lt).toFixed(2);
  if (lt < (shot.in?.dur ?? 0.5) && shot.in && shot.in.type !== 'cut') return;   // a transition is not movement of the shot
  if (s.cu) { let k = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - s.cu[i]) > 8) { s.doi[i] = 1; k++; } s.n++; if (k / a.length < 0.002) { s.im++; s.t.push(+(shot.start + lt).toFixed(1)); } } else s.t0 = +(shot.start + lt).toFixed(1); s.cu = a;
}
export const ketYen = () => [...YEN.values()].map((s) => { let k = 0; for (const x of s.doi) k += x; return { id: s.id, dai: +s.dai.toFixed(2), n: s.n, vung: +(100 * k / s.doi.length).toFixed(1), im: s.n ? Math.round(100 * s.im / s.n) : 0, t: s.t.length ? s.t : [s.t0 ?? 0], ly: s.ly, cuoi: s.cuoi }; });
