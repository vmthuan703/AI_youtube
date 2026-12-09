// engine/vn42_pond.js — 4.2.0 pond things (4.3.0: ghostGrab, a 3D hand that grabs an ankle) for "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?" (ma da: the drowned who pull the living down).
//   import { ghostHand } from '/engine/vn42_pond.js';
//   const h = ghostHand(st, { size: 0.55, skin: '#dfe7de' }); h.place(x, y, z);  each frame: h.update(t, { grip: 0..1, reach: 0..1, sway: 1 })
// The hand is drawn with the same pen as the people (ink line, two flat tones) on a card that faces the camera.
// It is white-grey and bloated, the fingers too long, the nails dark; the forearm fades into the murk below.
// 4.3.0: FAR / SILHOUETTE ONLY (a hand rising in murk, seen from afar). It cannot hold anything: to grab a leg use ghostGrab (below),
// a real 3D hand that wraps the ankle and yanks it. The card now has room round the fingers and soft edges (no rectangle shows).
import * as THREE from 'three';
import { splash } from './vn42_fx.js';

const INK = '#070b3e';
const lerp = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;

export function ghostHand(st, o = {}) {
  const W = 512, Hh = 896, PX = 96, PT = 300, CW = W + 2 * PX, CH = Hh + PT, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;   // 4.3.0: padded, the fingers never leave the card
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const size = o.size || 0.55, skin = o.skin || '#dce5dc', shade = o.shade || '#9fb3a5', nail = o.nail || '#4f5a48';
  const pg = new THREE.PlaneGeometry(size * CW / W, size * CH / W); pg.translate(0, size * (PT / 2) / W, 0);   // same origin as the 4.2.0 card (callers' place() unchanged)
  const mesh = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.03, depthWrite: true, fog: o.fog ?? true, toneMapped: true }));
  mesh.userData.noDepth = true; mesh.renderOrder = 9; mesh.frustumCulled = false; st.scene.add(mesh);
  let last = null;
  const stroke = (g, pts, w, fill, dark) => { g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = INK; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = dark; g.lineWidth = w; g.stroke(); g.save(); g.translate(-w * 0.12, -w * 0.06); g.strokeStyle = fill; g.lineWidth = w * 0.7; g.stroke(); g.restore(); };
  function paint(grip, reach) {
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.translate(PX, PT);
    const wx = 256, wy = 600 - reach * 40, pc = { x: 252, y: wy - 120 };
    // forearm: thin, fading into the murk below
    stroke(g, [{ x: 270, y: Hh + 40 }, { x: 258, y: lerp(Hh, wy, 0.55) }, { x: wx, y: wy }], 78, skin, shade);
    // the palm: narrow, a little swollen at the heel
    const palm = () => { g.beginPath(); g.moveTo(wx - 40, wy + 4); g.bezierCurveTo(wx - 86, wy - 40, wx - 92, pc.y - 70, wx - 70, pc.y - 108); g.lineTo(wx + 74, pc.y - 112); g.bezierCurveTo(wx + 92, pc.y - 60, wx + 80, wy - 40, wx + 40, wy + 4); g.closePath(); };
    palm(); g.fillStyle = shade; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.save(); palm(); g.clip(); g.translate(-10, -6); palm(); g.fillStyle = skin; g.fill(); g.restore();
    // fingers: long, bony, curling by grip; three bones with knuckle bumps
    const F = [[-128, 0.6, 17, -66, pc.y - 30], [-102, 1.08, 15, -60, pc.y - 104], [-88, 1.22, 15, -18, pc.y - 112], [-74, 1.14, 14, 26, pc.y - 112], [-58, 0.92, 13, 64, pc.y - 108]];
    const fingers = F.map(([a, len, w, bx, by], i) => { let ang = a * D, p = { x: wx + bx, y: by }; const pts = [p], L = 270 * len;
      [0.44, 0.31, 0.25].forEach((k, n) => { ang += (grip * (i ? 52 : 26) * (n ? 1 : 0.5) + Math.sin(i * 2.3 + n * 1.7) * 7) * D * (i === 0 ? 0.6 : 1); p = { x: p.x + Math.cos(ang) * L * k, y: p.y + Math.sin(ang) * L * k }; pts.push(p); }); return { pts, w }; });
    for (const f of fingers) { stroke(g, f.pts, f.w * 2, skin, shade); for (const k of [1, 2]) { const p = f.pts[k]; g.beginPath(); g.arc(p.x, p.y, f.w * 1.12, 0, 7); g.fillStyle = shade; g.fill(); g.beginPath(); g.arc(p.x - 2, p.y - 2, f.w * 0.95, 0, 7); g.fillStyle = skin; g.fill(); } }
    for (const f of fingers) { const e = f.pts[f.pts.length - 1], b = f.pts[f.pts.length - 2], a = Math.atan2(e.y - b.y, e.x - b.x); g.save(); g.translate(e.x, e.y); g.rotate(a); g.beginPath(); g.moveTo(-f.w * 1.1, -f.w * 0.62); g.quadraticCurveTo(f.w * 0.9, -f.w * 0.5, f.w * 1.25, 0); g.quadraticCurveTo(f.w * 0.9, f.w * 0.5, -f.w * 1.1, f.w * 0.62); g.closePath(); g.fillStyle = nail; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.restore();
      for (const k of [1, 2]) { const p = f.pts[k], q = f.pts[k + 1], aa = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; for (const o of [-3, 4]) { g.beginPath(); g.moveTo(p.x + Math.cos(aa) * f.w * 0.6 + o, p.y + Math.sin(aa) * f.w * 0.6); g.lineTo(p.x - Math.cos(aa) * f.w * 0.6 + o, p.y - Math.sin(aa) * f.w * 0.6); g.strokeStyle = '#7f9083'; g.lineWidth = 3; g.stroke(); } } }
    // veins and wrinkles of a hand long in water
    g.strokeStyle = '#8ea395'; g.lineWidth = 4; for (const [x0, y0, x1, y1] of [[wx - 50, pc.y - 30, wx + 40, pc.y - 50], [wx - 46, pc.y + 4, wx + 30, pc.y - 6], [wx - 30, pc.y + 40, wx + 20, pc.y + 36]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 12, x1, y1); g.stroke(); }
    g.strokeStyle = 'rgba(70,110,110,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(262, Hh - 120); g.quadraticCurveTo(248, wy + 120, 236, wy + 10); g.stroke();
    const fade = g.createLinearGradient(0, wy + 80, 0, Hh); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(-PX, wy + 80, CW, Hh); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'destination-out';   // soft margin on all four sides: alpha 0 at the card's edge
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 40, 0, 0, 0, 40, CH], [CW, 0, CW - 40, 0, CW - 40, 0, 40, CH], [0, 0, 0, 40, 0, 0, CW, 40], [0, CH, 0, CH - 40, 0, CH - 40, CW, 40]]) { const e = g.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(rx, ry, rw, rh); }
    g.restore(); tex.needsUpdate = true;
  }
  const api = {
    mesh,
    place(x, y, z) { mesh.position.set(x, y, z); return api; },
    update(t = 0, q = {}) {
      const grip = Math.round((q.grip ?? 0.15) * 40) / 40, reach = q.reach ?? 0, key = grip + '|' + reach; if (key !== last) { paint(grip, reach); last = key; }
      mesh.quaternion.copy(st.camera.quaternion); if (q.sway !== 0) mesh.rotateZ(Math.sin(t * 1.3) * 0.04 * (q.sway ?? 1));
      if (q.roll) mesh.rotateZ(q.roll); return api;
    },
    gone() { st.scene.remove(mesh); tex.dispose(); },
  };
  return api.update(0);
}

// ---------------------------------------------------------------- 4.3.0 ghostGrab: a real 3D hand that closes round an ankle
// ghostGrab(st, { target, foot: 'L'|'R', from: 'water'|'below', size, skin, nail, leg, turn, side, above, water, splashAt, pull: [x,y,z], bodyK })
//   A drowned hand (wrist, palm, four long 3-bone fingers, a thumb, dark nails, pale wet skin with a cold rim, the ink line of the people
//   as a back-face hull) and a forearm that fades into the murk. It is depth-tested like any object: the fingers that cross the front of
//   the shin draw over the inked leg, the palm and the fingertips behind it are hidden by it.
//   const h = ghostGrab(st, { target: teo, foot: 'L', water: set.water, splashAt: 2.1 });
//   each frame (pose the target THROUGH the hand, so the grabbed foot follows the yank):
//     h.update(t, { reach: 0..1, grip: 0..1, pull: 0..1, pose: T.POSES3.stand })
//   reach: comes up out of the depth along the arm (0 = 0.55 m back, fingers spread); grip: fingers wrap the ankle (solved so they
//   lie on the leg); pull: snaps hand + foot down/back (eased with a little overshoot), the body follows by bodyK (0.6) of it.
//   The target must be placed in init (h.base keeps that position; the hand moves it while pulling). Without q.pose the hand only
//   follows the ankle (no yank of the leg). leg: shin radius the fingers wrap (0.062 m, the inked kid's leg); turn: degrees the palm
//   sits round the leg from the camera side (70); side ±1 mirrors it (auto with armDir); armDir: [x,y,z] world direction the forearm runs
//   to (where the thing comes from: the deep, the mud), also the way the hand rises in; above: grip height over the ankle joint (0.09 m: the foot stays visible under the hand).
//   water: a pondWater api → a ring where the leg goes under at splashAt (+ drops if splashAt is given). h.group, h.hand, h.ankle().
const GH_INK = new THREE.Color('#070b3e');
function ghLathe(len, r0, r1, seg = 12) {   // tapered capsule from y 0 to y len
  const P = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI / 2; P.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r0), Math.sin(a) * r0)); }
  for (let i = 1; i <= 4; i++) { const k = i / 5; P.push(new THREE.Vector2(r0 + (r1 - r0) * k, len * k)); }
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; P.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r1), len + Math.sin(a) * r1)); }
  const g = new THREE.LatheGeometry(P, seg); g.computeVertexNormals(); return g;
}
function ghOutline(mesh, w, mat) { const o = new THREE.Mesh(mesh.geometry, mat); o.userData.ow = w; o.castShadow = false; mesh.add(o); return o; }
// 4.5.0: ghostGrab(st, { free: true, skin, nail, glow, line }) is a hand on its own (place api.group yourself; update(t, { long, fold, white, shake, grip })).
//   Living hand (W2, mẹ siết bậc đá): { free: true, skin: '#e8c4a4', nail: '#d8a890', glow: '#1a0c06', rimC: '0.9, 0.72, 0.58', size: 1.05 }.
export function ghostGrab(st, o = {}) {
  const S = o.size ?? 1.7, ch = o.target, side = o.foot || 'L', R = o.leg ?? 0.062, turn = (o.turn ?? 70) * D, above = o.above ?? 0.09, bodyK = o.bodyK ?? 0.6;
  const skin = new THREE.MeshPhysicalMaterial({ color: o.skin || '#b8c6ba', roughness: 0.55, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.18, emissive: new THREE.Color(o.glow || '#0c1410') });
  skin.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(' + (o.rimC || '0.55, 0.68, 0.62') + ') * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * 0.3;'); };
  const nailM = new THREE.MeshStandardMaterial({ color: o.nail || '#2f382c', roughness: 0.35 });
  const ow = (o.line ?? 0.0042) / S, line = new THREE.MeshBasicMaterial({ color: GH_INK, side: THREE.BackSide });
  line.onBeforeCompile = (sh) => { sh.uniforms.ow = { value: ow }; sh.vertexShader = 'uniform float ow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * ow;'); };
  const add = (parent, geo, mat = skin, x = 0, y = 0, z = 0, outl = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); if (outl) ghOutline(m, ow, line); return m; };
  // hand space: wrist at 0, fingers +y, palm faces +z, knuckle line along x (thumb at +x). Real metres, then the whole group scales by S.
  const PW = 0.084, PL = 0.098, TH = 0.03, group = new THREE.Group(), hand = new THREE.Group(); group.add(hand); group.userData.dynamic = true; st.add(group);
  { const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map(c => Math.sign(c) * Math.abs(c) ** 0.62); p.setXYZ(i, v[0] * PW / 2, PL / 2 + v[1] * PL / 2, v[2] * TH / 2 * (1 - 0.25 * (v[1] + 1) / 2)); } g.computeVertexNormals(); add(hand, g); }
  add(hand, ghLathe(0.05, 0.026, 0.03, 16), skin, 0, -0.035, -0.002).scale.set(1.25, 1, 0.75);   // the heel of the hand / wrist
  // fingers: [x, length, r0, splay°], index → pinky; ghosts' fingers are a little too long
  const FING = [[0.03, 0.104, 0.0122, 7], [0.0105, 0.116, 0.0126, 2], [-0.0105, 0.108, 0.012, -3], [-0.03, 0.088, 0.0108, -8]], K3 = [0.46, 0.31, 0.23];
  const chains = FING.map(([x, len, r, spl]) => { const root = new THREE.Group(); root.position.set(x, PL - 0.006, 0); hand.add(root); const segs = []; let par = root, rr = r;
    K3.forEach((k, i) => { const s = new THREE.Group(); if (i) s.position.y = len * K3[i - 1]; par.add(s); const r1 = rr * 0.86; add(s, ghLathe(len * k, rr, r1)); if (i === 2) { const n = add(s, new THREE.SphereGeometry(1, 12, 8), nailM, 0, len * k * 0.62, -r1 * 0.7, false); n.scale.set(r1 * 0.85, len * k * 0.36, r1 * 0.32); } segs.push(s); par = s; rr = r1; });
    return { root, segs, lens: K3.map(k => len * k), r, spl, y0: PL - 0.006, z0: 0, s: 1 }; });
  { const root = new THREE.Group(); root.position.set(PW * 0.46, PL * 0.22, 0.008); root.rotation.z = Math.PI; hand.add(root); const segs = []; let par = root, rr = 0.0142; const L3 = [0.05, 0.036, 0.03];
    L3.forEach((l, i) => { const s = new THREE.Group(); if (i) s.position.y = L3[i - 1]; par.add(s); const r1 = rr * 0.88; add(s, ghLathe(l, rr, r1)); if (i === 2) { const n = add(s, new THREE.SphereGeometry(1, 12, 8), nailM, 0, l * 0.6, -r1 * 0.7, false); n.scale.set(r1 * 0.9, l * 0.38, r1 * 0.32); } segs.push(s); par = s; rr = r1; });
    chains.push({ root, segs, lens: L3, r: 0.0142, spl: 0, y0: PL * 0.22, z0: 0.008, s: -1, thumb: true }); }
  // forearm + upper arm: they fade into the murk (dithered alpha, still depth-correct)
  const armM = new THREE.MeshPhysicalMaterial({ color: o.skin || '#b8c6ba', roughness: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.18, emissive: new THREE.Color(o.glow || '#0c1410'), vertexColors: true, alphaHash: true }); armM.onBeforeCompile = skin.onBeforeCompile;
  const armL = new THREE.MeshBasicMaterial({ color: GH_INK, side: THREE.BackSide, vertexColors: true, alphaHash: true }); armL.onBeforeCompile = line.onBeforeCompile;
  const arm = new THREE.Group(); hand.add(arm);
  const limb = (len, r0, r1, a0, a1) => { const g = ghLathe(len, r0, r1, 14), p = g.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const k = Math.max(0, Math.min(1, p.getY(i) / len)); c.set([1, 1, 1, a0 + (a1 - a0) * k], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g; };
  const fore = new THREE.Mesh(limb(0.27, 0.027, 0.036, 1, 0.75), armM); fore.castShadow = true; ghOutline(fore, ow, armL); arm.add(fore);
  const upper = new THREE.Mesh(limb(0.3, 0.036, 0.045, 0.75, 0), armM); upper.position.y = 0.27; ghOutline(upper, ow, armL); fore.add(upper);
  const dev = (o.from === 'below' ? 62 : 48) * D; arm.rotation.set(0.32, 0, Math.PI - dev);   // default: the forearm leaves the wrist downward along the leg and a little back
  upper.rotation.set(0.25, 0, (o.from === 'below' ? -0.35 : -0.15));
  const armDir = o.armDir ? new THREE.Vector3(...o.armDir).normalize() : null, qInv = new THREE.Quaternion(), UPY = new THREE.Vector3(0, 1, 0), NEGY = new THREE.Vector3(0, -1, 0);
  group.scale.setScalar(S);
  // grip solver in the hand's y-z plane: the leg axis runs along x at (PL/2, TH/2 + R/S); each segment bends just enough to touch it
  const C = new THREE.Vector2(PL / 2, TH / 2 + R / S);
  const solve = (ch0) => { let p = new THREE.Vector2(ch0.y0, ch0.z0), a = ch0.s > 0 ? 0 : Math.PI; const out = [];
    ch0.lens.forEach((l, i) => { const rc = R / S + ch0.r * 0.9, end = (th) => { const b = a + ch0.s * th; return new THREE.Vector2(p.x + Math.cos(b) * l, p.y + Math.sin(b) * l); };
      let best = 0, bd = 1e9, hit = null; for (let th = 0; th <= 2.1; th += 0.02) { const d = end(th).distanceTo(C) - rc; if (Math.abs(d) < bd) { bd = Math.abs(d); best = th; } if (d <= 0) { hit = th; break; } }
      const th = hit ?? best; out.push(th); p = end(th); a += ch0.s * th; });
    return out; };
  chains.forEach(c => { c.shut = solve(c); });
  // world frame of the grip
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), n = new THREE.Vector3(), cv = new THREE.Vector3(), basis = new THREE.Matrix4(), A0 = new THREE.Vector3(), Dv = new THREE.Vector3();
  const base = ch ? ch.position.clone() : null;
  const backOut = (x) => { x = Math.max(0, Math.min(1, x)); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const drops = o.splashAt != null && o.water ? splash(st, { at: [0, o.water.y ?? o.water.surfaceY ?? 0, 0], t0: o.splashAt, n: 18, up: 1.2, spread: 0.7, size: 0.012, r: 0.45 }) : null; let ringDone = false;
  const ankleOf = () => { ch.updateMatrixWorld(true); const J = ch.joints()[side]; return { an: J.an, kn: J.kn }; };
  // 4.5.0 finger control shared by the grab and the free hand:
  //   q.long 0..1   fingers grow one after another, index → pinky (+35 %), "ngón dài ra thấy rõ" (scene 7)
  //   q.fold [5]    per finger 0 open .. 1 folded into the palm (index, middle, ring, pinky, thumb): counting (ACT45.dem)
  //   q.white 0..1  knuckles whiten (a living hand gripping hard, W2); q.shake 0..1 fast small tremble
  const skin0 = skin.color.clone(), white = new THREE.Color('#f4f1ea');
  function fingers45(t, q, grip, reach) {
    const tr = (1 - grip) * reach * 0.06 * Math.sin(t * 23) + (q.shake ?? 0) * (0.05 * Math.sin(t * 41) + 0.03 * Math.sin(t * 67));
    chains.forEach((c, fi) => { c.root.rotation.y = 0; const fdS = q.fold ? q.fold[c.thumb ? 4 : fi] ?? 0 : null; if (!c.thumb) c.root.rotation.z = (c.spl * D) * (fdS != null ? 4.5 * (1 - fdS) + 0.4 : 1.6 - 1.4 * grip);   // counting: raised fingers fan out so each one reads
      const L = q.long != null ? 1 + 0.35 * sm(q.long * 4.2 - fi * 0.8) : 1; if (!c.thumb) c.root.scale.set(1, L, 1);
      const fd = q.fold ? q.fold[c.thumb ? 4 : fi] ?? 0 : null;
      c.segs.forEach((s, i) => { const open = i === 0 ? -0.22 : 0.12; let th = open + (c.shut[i] - open) * grip + tr; if (fd != null) th = open + ((c.thumb ? [0.7, 0.6, 0.4] : [1.45, 1.6, 1.1])[i] - open) * fd + tr * 0.5; s.rotation.x = th; }); });
    if (q.white != null) skin.color.copy(skin0).lerp(white, 0.55 * q.white);
  }
  const api = { group, hand, base, ankle: () => (ch ? ankleOf().an : null),
    update(t = 0, q = {}) {
      const reach = sm(q.reach ?? 1), grip = Math.max(0, Math.min(1, q.grip ?? 0)), pull = q.pull ?? 0, pk = pull > 0 ? backOut(pull) : 0;
      if (o.free) { fingers45(t, q, grip, reach); return api; }   // 4.5.0: a hand on its own — the caller places api.group (close-ups: nhìn tay, đếm, siết)
      // 1. where the ankle is in the target's own pose
      if (ch && q.pose) { ch.position.copy(base); ch.pose(q.pose); }
      const J = ch ? ankleOf() : { an: new THREE.Vector3(...(o.at || [0, 0, 0])), kn: new THREE.Vector3(...(o.at || [0, 0, 0])).add(new THREE.Vector3(0, 0.4, 0)) };
      const frame = (an, kn) => { X.copy(kn).sub(an).normalize(); A0.copy(an).addScaledVector(X, above);
        cv.copy(st.camera.position).sub(A0); cv.addScaledVector(X, -cv.dot(X)).normalize();
        let mir = o.side ?? 1; if (armDir && o.side == null) { const h = armDir.clone().addScaledVector(X, -armDir.dot(X)); let best = -9; for (const m of [1, -1]) { const nn = cv.clone().applyAxisAngle(X, turn * m), yy = new THREE.Vector3().crossVectors(nn.clone().negate(), X); const d = -yy.dot(h); if (d > best) { best = d; mir = m; } } }   // the palm side that lets the forearm run toward armDir
        n.copy(cv).applyAxisAngle(X, turn * mir); Z.copy(n).negate(); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y).normalize(); };
      frame(J.an, J.kn);
      // 2. the yank: down and toward the depth the arm comes from; the leg is pulled by IK, the body follows by bodyK
      const armW = armDir ? armDir.clone() : new THREE.Vector3(0, -1, 0).addScaledVector(n, 0.25).addScaledVector(Y, -0.35).normalize();
      if (o.pull) Dv.set(...o.pull); else Dv.set(0, -0.3, 0).addScaledVector(armW.clone().setY(0).normalize(), 0.16); Dv.multiplyScalar(pk);
      if (ch && q.pose && pk > 0) { ch.position.copy(base).addScaledVector(Dv, bodyK); ch.pose(q.pose); ch.updateMatrixWorld(true);
        const loc = ch.parts.body.worldToLocal(J.an.clone().add(Dv)); ch.pose({ ...q.pose, ['leg' + side]: { to: loc.toArray() } });
        const J2 = ankleOf(); frame(J2.an, J2.kn); }
      else if (pk > 0) A0.add(Dv);
      // 3. the hand: on the leg (where the IK really put the ankle), or back in the murk along its arm while reaching
      basis.makeBasis(X, Y, Z); group.quaternion.setFromRotationMatrix(basis);
      if (armDir) { const l = armDir.clone().applyQuaternion(qInv.copy(group.quaternion).invert()); const a = l.angleTo(NEGY), lim = 75 * D; if (a > lim) l.lerp(NEGY, 1 - lim / a).normalize(); arm.quaternion.setFromUnitVectors(UPY, l); }
      group.position.copy(A0).addScaledVector(Y, -PL / 2 * S).addScaledVector(Z, -(TH / 2 * S + R)).addScaledVector(armW, (1 - reach) * 0.55);
      // 4. fingers: spread and bent back while reaching, wrapped on the leg when gripping; a tremble before the grip
      fingers45(t, q, grip, reach);
      if (o.water && o.splashAt != null && !ringDone) { o.water.ring(A0.x, A0.z, o.splashAt); ringDone = true; }
      if (drops) { drops.position.set(A0.x, 0, A0.z); drops.update(t); }
      return api;
    },
    gone() { st.scene.remove(group); },
  };
  return api;
}

// pondMurk(st, o) — 4.2.0 a first murky look for the pond bottom (S2 replaces it): brown-green water, mud floor, dark weeds, no fish, no coral.
import { underwater } from './nature3d.js';
export function pondMurk(st, o = {}) {
  underwater(st, { fish: false, coral: 0, rocks: 3, rays: o.rays ?? true, weeds: 22, seed: o.seed || 5 });
  const bg = new THREE.Color(o.water || '#2f3b25'); st.scene.background = bg; st.scene.fog = new THREE.Fog(new THREE.Color(o.fog || '#3a4529'), o.near ?? 0.6, o.far ?? 7.5);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#4a3e28'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 2 + Math.random() * 9; g.fillStyle = `rgba(${20 + Math.random() * 40},${18 + Math.random() * 30},${8 + Math.random() * 14},${0.15 + Math.random() * 0.3})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, Math.random() * 3, 0, 7); g.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(14, 14); tx.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tx, roughness: 1, color: '#8a7a5a' })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.03; floor.receiveShadow = true; st.scene.add(floor);
  st.scene.traverse(m => { if (m.isMesh && m.material?.color && m !== floor && m.geometry?.type === 'CapsuleGeometry') m.material.color.set(o.weed || '#2b4a22'); });
  if (st.hemi) { st.hemi.color.set('#8a9a6a'); st.hemi.intensity *= 0.6; } if (st.sun) st.sun.intensity *= 0.5;
  return { floor };
}

// ghostWoman(st, o) — 4.2.0 the pond ghost, look B (approved 05/12: "ghê, dọa hơn"; may break the ink-people rules).
//   const m = ghostWoman(st, { height: 2.05, peek: false }); m.stand(x, floorY, z, lift); each frame: m.update(t, { peek: 0..1, drift: 1 })
// Drawn on a camera-facing card with the people's pen: a too-tall, too-thin woman floating above the mud, toes pointing down,
// head tilted, long arms hanging, an old faded áo cánh torn at the hem with weed on it. Long wet hair is the main shape:
// the back of it floats UP in the water, the front hangs over the whole face. `peek` opens a gap: one white eye.
// Use it only under water, far and murky; the closest shot is hair + one eye (camera near the head, peek 1).
export function ghostWoman(st, o = {}) {
  const BH = 1400, OX = 230, OY = 330, W = 640 + 2 * OX, Hh = BH + OY;   // body drawn in a 640x1400 box, room around it for floating hair
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const height = o.height || 2.05, k = height / BH, wide = W * k, planeH = Hh * k;
  const skin = o.skin || '#a9bab1', shade = o.shade || '#71857c', cloth = o.cloth || '#5d5a48', clothDk = o.clothDark || '#3d3b2f';
  const hair = o.hair || '#0a0d0c', hairHi = o.hairHi || '#26332e', murk = o.murk || '#2f3b25';
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: o.opacity ?? 1, alphaTest: 0.02, depthWrite: false, fog: o.fog ?? true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, planeH), mat);
  mesh.userData.noDepth = true; mesh.renderOrder = 8; mesh.frustumCulled = false; st.scene.add(mesh);
  let seed = o.seed || 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const head = { x: 312, y: 300, r: 64 }, tilt = (o.tilt ?? -22) * D, lean = (o.lean ?? 5) * D, hip = { x: 326, y: 830 };
  const back = Array.from({ length: 84 }, (_, i) => ({ a: lerp(-168, -12, i / 83) + (rnd() - 0.5) * 18, len: 300 + rnd() * 380, w: 5 + rnd() * 9, ph: rnd() * 6, amp: 18 + rnd() * 40, curl: (rnd() - 0.5) * 1.1, r0: 0.5 + rnd() * 0.5, alpha: rnd() < 0.25 ? 0.55 : 1 }));
  const side = Array.from({ length: 34 }, (_, i) => ({ s: i < 17 ? -1 : 1, k: (i % 17) / 16, len: 320 + rnd() * 460, w: 5 + rnd() * 8, ph: rnd() * 6, amp: 12 + rnd() * 30, curl: (rnd() - 0.5) * 0.5 }));
  const front = Array.from({ length: 46 }, (_, i) => ({ x: lerp(-80, 80, i / 45) + (rnd() - 0.5) * 6, len: 250 + rnd() * 300 + (Math.abs(i - 23) < 9 ? 90 : 0), w: 7 + rnd() * 7, ph: rnd() * 6, amp: 5 + rnd() * 14, curl: (rnd() - 0.5) * 0.25 }));
  const rot = (x, y) => { const dx = x - head.x, dy = y - head.y; return { x: head.x + dx * Math.cos(tilt) - dy * Math.sin(tilt), y: head.y + dx * Math.sin(tilt) + dy * Math.cos(tilt) }; };
  // a tapered, curling, waving strand (hair drifting in still water)
  const strand = (g, p0, a, s, t, col, pad, lenK = 1) => {
    const N = 18; let x = p0.x, y = p0.y, ang = a; const pts = [{ x, y }], step = s.len * lenK / N;
    for (let n = 1; n <= N; n++) { const u = n / N; ang = a + s.curl * Math.sin(u * 2.4 + s.ph * 0.5) + Math.sin(u * 6 + s.ph + t * 1.2) * s.amp * 0.004 * (1 + u * 2); x += Math.cos(ang) * step; y += Math.sin(ang) * step; pts.push({ x, y }); }
    g.lineCap = 'round'; for (let n = 0; n < N; n++) { g.beginPath(); g.moveTo(pts[n].x, pts[n].y); g.lineTo(pts[n + 1].x, pts[n + 1].y); g.strokeStyle = col; g.lineWidth = Math.max(1.2, s.w * (1 - 0.88 * n / N) + pad); g.stroke(); }
  };
  const shape = (g, pts, fill, line = 9) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = line; g.lineJoin = 'round'; g.stroke(); };
  const limb = (g, pts, w, fill, dark) => { g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = INK; g.lineWidth = w + 11; g.stroke(); g.strokeStyle = dark; g.lineWidth = w; g.stroke(); g.save(); g.translate(-w * 0.15, 0); g.strokeStyle = fill; g.lineWidth = w * 0.6; g.stroke(); g.restore(); };
  const upper = (g) => { g.translate(hip.x, hip.y); g.rotate(lean); g.translate(-hip.x, -hip.y); };   // everything above the hips leans
  function paint(t, peek) {
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, Hh); g.translate(OX, OY);
    const sway = Math.sin(t * 0.7) * 6;
    // 1. hair floating up behind the head (ink halo first so the mass reads as one shape)
    g.save(); upper(g);
    for (const [col, pad, al] of [[INK, 5, 0.9], [hair, 0, 1]]) for (const s of back) { const p = rot(head.x + Math.cos(s.a * D) * head.r * s.r0, head.y + Math.sin(s.a * D) * head.r * s.r0); g.globalAlpha = al * s.alpha; strand(g, p, s.a * D + tilt * 0.4, s, t, col, pad); }
    g.globalAlpha = 1; g.restore();
    // 2. legs: thin, too long, hanging; toes point down (floating)
    for (const sd of [-1, 1]) { const kn = { x: hip.x + sd * 40 + 8, y: 1040 + (sd > 0 ? 18 : 0) }, an = { x: hip.x + sd * 20 + sway * 0.6 + (sd > 0 ? 10 : 0), y: 1235 + (sd > 0 ? 25 : 0) }; limb(g, [{ x: hip.x + sd * 26, y: hip.y }, kn, an], 28, skin, shade);
      shape(g, [{ x: an.x - 14, y: an.y - 6 }, { x: an.x + 14, y: an.y - 6 }, { x: an.x + 9, y: an.y + 64 }, { x: an.x + 1, y: an.y + 76 }, { x: an.x - 8, y: an.y + 62 }], skin, 8); }
    g.save(); upper(g);
    // 3. the áo cánh: long, narrow, sloping shoulders (the left one lower), torn hem with weed and mud
    const sh = 104, top = 455;
    const blouse = [{ x: 320 - 40, y: top - 22 }, { x: 320 + 40, y: top - 26 }, { x: 320 + sh, y: top + 30 }, { x: 320 + 90, y: 640 }, { x: 320 + 94, y: 860 }];
    for (let i = 0; i <= 10; i++) { const x = 320 + 94 - i * 18.8; blouse.push({ x, y: 860 + (i % 2 ? 26 + (i * 37 % 29) : -8) + Math.sin(i * 2.1 + t * 0.8) * 5 }); }
    blouse.push({ x: 320 - 90, y: 640 }, { x: 320 - sh, y: top + 56 });
    shape(g, blouse, cloth, 10);
    g.strokeStyle = clothDk; g.lineWidth = 5; for (const [x0, y0, x1, y1] of [[320, top - 10, 322, 860], [270, 520, 300, 600], [372, 700, 350, 790], [250, 760, 282, 840]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1); g.stroke(); }
    g.fillStyle = 'rgba(45,40,25,.55)'; for (const [x, y, r] of [[262, 820, 34], [360, 855, 26], [300, 700, 18], [395, 780, 14]]) { g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0.3, 0, 7); g.fill(); }
    g.strokeStyle = '#3f5a2a'; g.lineWidth = 6; for (const [x, y] of [[250, 880], [338, 890], [392, 870]]) { g.beginPath(); g.moveTo(x, y - 10); g.bezierCurveTo(x - 10, y + 30, x + 14, y + 50, x + 2, y + 90 + Math.sin(t + x) * 6); g.stroke(); }
    // 4. arms: long, hanging a little away from the body, bent wrists, long fingers past the hips
    for (const sd of [-1, 1]) { const s0 = { x: 320 + sd * (sh - 8), y: top + (sd < 0 ? 56 : 30) }, el = { x: 320 + sd * 124, y: 690 + (sd < 0 ? 22 : 0) }, wr = { x: 320 + sd * 138 + sway * 0.4, y: 935 + (sd < 0 ? 22 : 0) };
      limb(g, [s0, el, { x: el.x + sd * 4, y: el.y + 140 }], 28, cloth, clothDk); limb(g, [{ x: el.x + sd * 4, y: el.y + 130 }, wr], 20, skin, shade);
      for (let f = 0; f < 4; f++) { const fx = wr.x + sd * (f - 1.5) * 7, len = 104 + (f === 1 || f === 2 ? 18 : 0), cu = (f - 1.5) * 5; limb(g, [{ x: fx, y: wr.y }, { x: fx + sd * cu, y: wr.y + len * 0.5 }, { x: fx + sd * cu * 0.4 - sd * 12, y: wr.y + len }], 7, skin, shade); } }
    // 5. long neck and the face under the hair
    limb(g, [{ x: 320, y: top - 8 }, rot(head.x + 8, head.y + head.r + 28)], 32, skin, shade);
    const hc = rot(head.x, head.y); g.save(); g.translate(hc.x, hc.y); g.rotate(tilt); g.beginPath(); g.ellipse(0, 6, head.r * 0.92, head.r * 1.2, 0, 0, 7); g.fillStyle = skin; g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
    g.restore();
    const eyeAt = () => {   // one eye through a slit in the hair: white, wide open, tiny pupil, dark sunken ring
      const ex = -27, ey = -6; g.save(); g.translate(hc.x, hc.y); g.rotate(tilt);
      g.beginPath(); g.moveTo(ex - 4, ey - 52); g.quadraticCurveTo(ex + 30, ey, ex - 2, ey + 56); g.quadraticCurveTo(ex - 32, ey, ex - 4, ey - 52); g.closePath();
      g.fillStyle = shade; g.fill(); g.lineWidth = 6; g.strokeStyle = hair; g.stroke(); g.clip(); g.fillStyle = 'rgba(30,40,38,.85)'; g.beginPath(); g.ellipse(ex, ey + 2, 27, 21, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(ex, ey, 19, 15 * peek + 1, 0, 0, 7); g.fillStyle = '#f2f5f0'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ex + 4, ey + 2, 3.4, 0, 7); g.fillStyle = INK; g.fill(); g.restore(); };
    // 6. hair over the shoulders, then the front curtain over the whole face (a gap where the eye peeks)
    for (const [col, pad] of [[INK, 5], [hair, 0]]) {
      for (const s of side) { const p = rot(head.x + s.s * head.r * (0.72 + s.k * 0.3), head.y - head.r * 0.55 + s.k * 50); strand(g, p, Math.PI / 2 + s.s * (0.12 + s.k * 0.28), s, t, col, pad); }
      for (const s of front) { const p = rot(head.x + s.x * 0.92, head.y - Math.sqrt(Math.max(0, head.r * head.r * 1.1 - s.x * s.x * 0.8)) - 4); strand(g, p, Math.PI / 2 + tilt * 0.6 + s.x * 0.008, s, t, col, pad); }
    }
    for (const s of front.filter((_, i) => i % 3 === 0)) { const p = rot(head.x + s.x * 0.92 + 3, head.y - head.r * 0.7); strand(g, p, Math.PI / 2 + tilt * 0.6 + s.x * 0.008, { ...s, w: 2 }, t, hairHi, 0, 0.8); }
    if (peek > 0.02) eyeAt();
    g.restore();
    // 7. dissolve into the murk: lower body tinted, feet fade out
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.save(); g.globalCompositeOperation = 'source-atop'; const tint = g.createLinearGradient(0, OY + 500, 0, Hh); tint.addColorStop(0, 'rgba(0,0,0,0)'); tint.addColorStop(1, murk); g.globalAlpha = 0.75; g.fillStyle = tint; g.fillRect(0, 0, W, Hh); g.restore();
    const fade = g.createLinearGradient(0, OY + 1150, 0, Hh); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, OY + 1150, W, Hh); g.restore();
    tex.needsUpdate = true;
  }
  let last = null;
  const api = {
    mesh,
    place(x, y, z) { mesh.position.set(x, y, z); return api; },
    stand(x, floorY = 0, z = 0, lift = 0.25) { mesh.position.set(x, floorY + lift + planeH / 2, z); return api; },   // toes `lift` m above the mud
    headPos() { mesh.updateMatrixWorld(); const v = new THREE.Vector3(((head.x + OX) / W - 0.5) * wide, (0.5 - (head.y + OY) / Hh) * planeH, 0); return v.applyMatrix4(mesh.matrixWorld); },
    update(t = 0, q = {}) {
      const tq = Math.round(t * 12) / 12, peek = q.peek ?? 0, key = tq + '|' + peek; if (key !== last) { paint(tq * (q.drift ?? 1), peek); last = key; }
      mesh.quaternion.copy(st.camera.quaternion); mesh.rotateZ(Math.sin(t * 0.5) * 0.03); if (q.opacity != null) mat.opacity = q.opacity; return api;
    },
    gone() { st.scene.remove(mesh); tex.dispose(); },
  };
  return api.update(0);
}

// pondWater(st, { cx, cz, ax, az, y, p, color, opacity }) — 4.2.0 the pond's surface for the baked set aoLang: murky green-brown,
// a superellipse the size of the pond, small ripples that move the sun's sheen, a few glints. w.ring(x, z, t0) adds a spreading ring
// (a bubble coming up, a line cast in); w.still(k) 0..1 calms the ripples (the "mặt ao phẳng lì" beats).
export function pondWater(st, o = {}) {
  const { cx = 0, cz = -5.5, ax = 6.2, az = 4.2, y = -0.62, p = 4 } = o, W = ax * 2.2, D = az * 2.2;
  const geo = new THREE.PlaneGeometry(W, D, 90, 64); geo.rotateX(-Math.PI / 2); geo.translate(cx, y, cz);
  const mask = document.createElement('canvas'); mask.width = mask.height = 256; { const g = mask.getContext('2d'), im = g.createImageData(256, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const x = ((i + 0.5) / 256 - 0.5) * W, z = ((j + 0.5) / 256 - 0.5) * D, r = Math.pow(Math.pow(Math.abs(x) / ax, p) + Math.pow(Math.abs(z) / az, p), 1 / p), a = r < 1.0 ? 255 : 0, k = (j * 256 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = a; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }
  const alphaMap = new THREE.CanvasTexture(mask); alphaMap.flipY = false;
  const mat = new THREE.MeshStandardMaterial({ color: o.color || '#4a5226', roughness: 0.22, metalness: 0.3, transparent: true, opacity: o.opacity ?? 0.97, alphaMap, depthWrite: true, envMapIntensity: 0.6 });
  const m = new THREE.Mesh(geo, mat); m.name = 'pondWater'; m.renderOrder = 2; m.receiveShadow = true; m.userData.dynamic = true; m.userData.noDepth = true; st.add(m);
  const pos = geo.attributes.position, base = Float32Array.from(pos.array), rings = []; let calm = 1;
  const glints = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 0.85; s.position.set(cx + Math.cos(a) * ax * q, y + 0.01, cz + Math.sin(a) * az * q); s.rotation.x = -Math.PI / 2; s.userData.ph = i * 1.7; st.add(s); glints.push(s); }
  const api = {
    mesh: m, y,
    ring(x, z, t0 = 0) { rings.push({ x, z, t0 }); return api; },
    still(k = 1) { calm = 1 - Math.max(0, Math.min(1, k)); return api; },
    tick(t) {
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; let h = calm * (0.008 * Math.sin(x * 2.1 + t * 1.1) + 0.006 * Math.sin(z * 2.7 - t * 0.8) + 0.004 * Math.sin((x - z) * 4.3 + t * 1.9));
        for (const r of rings) { const dt = t - r.t0; if (dt < 0 || dt > 3) continue; const d = Math.hypot(x - r.x, z - r.z), front = dt * 0.55; h += 0.025 * Math.exp(-((d - front) ** 2) / 0.01) * (1 - dt / 3) * Math.cos((d - front) * 30); }
        pos.setY(i, y + h); }
      pos.needsUpdate = true; geo.computeVertexNormals();
      glints.forEach(s => { s.material.opacity = calm * Math.max(0, Math.sin(t * 2.3 + s.userData.ph)) ** 8 * 0.9; });
    },
  };
  st.onTick?.((t) => api.tick(t)); api.tick(0); return api;
}

// pondBottom(st, o) — 4.2.0 S2, the bottom of the village pond (replaces pondMurk). Not the sea: thick green-brown water you can see
// 2-3 m into, a soft mud floor with sunken bricks, a branch, rotting leaves and snail shells, dark rong swaying, the bright rippling
// surface overhead with floating hyacinth seen from below (black rafts, roots hanging down), slanted shafts of noon sun, silt in the water.
//   const b = pondBottom(st, { depth: 2.4 }); floor y = 0, surface y = b.surfaceY. Use T.stage({ mood: 'underwater' }).
//   b.ring(x, z, t0) a bright ring on the surface (someone stepping in), b.murk(k) 0..1 thicker water (a struggle stirs the mud).
// Camera ideas: G1 lie at y 0.3 and look up (lookAt y = depth); wide: y 0.9 looking level; the ghost stands 3-5 m away.
import { dust } from './fx3d.js';
export function pondBottom(st, o = {}) {
  const depth = o.depth ?? 2.4, seed = o.seed ?? 4; let sd = seed * 7919 + 1; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const fogC = new THREE.Color(o.fog || '#3b4626'), dens = o.density ?? 0.17, scene = st.scene;
  scene.fog = new THREE.FogExp2(fogC, dens);
  scene.background = fogC.clone();   // the same as the fog, so no seam shows where the floor and the surface end
  if (st.hemi) { st.hemi.color.set('#b8c27a'); st.hemi.groundColor?.set('#2a2414'); st.hemi.intensity *= 0.7; }
  if (st.sun) { st.sun.color.set('#e8e2a0'); st.sun.intensity *= 0.55; }
  // 1. the mud floor: soft lumps, darker hollows, silt and rotting leaves painted on
  const mud = document.createElement('canvas'); mud.width = mud.height = 1024; { const g = mud.getContext('2d'); g.fillStyle = '#4b3d27'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2200; i++) { const x = r() * 1024, y = r() * 1024, rr = 3 + r() * 22, k = r(); g.fillStyle = k < 0.45 ? `rgba(30,24,14,${0.12 + r() * 0.2})` : k < 0.8 ? `rgba(110,96,66,${0.1 + r() * 0.18})` : `rgba(70,80,40,${0.12 + r() * 0.2})`; g.beginPath(); g.ellipse(x, y, rr * 1.7, rr, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, s = 8 + r() * 16, a = r() * 6.3; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, s, s * 0.42, 0, 0, 7); g.fillStyle = ['#3a2c18', '#5a4626', '#2e3418'][i % 3]; g.globalAlpha = 0.75; g.fill(); g.strokeStyle = 'rgba(20,14,6,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore(); } }
  const mt = new THREE.CanvasTexture(mud); mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(5, 5); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
  const fg = new THREE.PlaneGeometry(90, 90, 180, 180); fg.rotateX(-Math.PI / 2); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.09 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.5) + 0.05 * Math.sin(x * 3.7 + 1) * Math.sin(z * 3.1) - 0.15 * Math.exp(-((x - 2.5) ** 2 + (z + 3) ** 2) / 6)); } fg.computeVertexNormals(); }
  const floor = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: mt, roughness: 1, color: '#e6d6b0' })); floor.receiveShadow = true; floor.name = 'pondFloor'; st.add(floor);
  // 2. things that sank: broken bricks, a branch, snail shells, a cracked clay pot
  const brick = new THREE.MeshStandardMaterial({ color: '#6e3e2a', roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: '#3a2c1c', roughness: 1 }), shell = new THREE.MeshStandardMaterial({ color: '#6a6250', roughness: 0.8 }), pot = new THREE.MeshStandardMaterial({ color: '#7a5034', roughness: 0.9, side: THREE.DoubleSide });
  const put = (m, x, y, z, ry = 0, rx = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; st.add(m); return m; };
  for (const [x, z] of (o.bricks || [[-1.6, -1.2], [-1.35, -1.0], [2.2, -2.4], [0.8, -4.2], [-3, -3.6], [3.4, 0.2]])) put(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.105), brick), x, 0.02, z, r() * 3, (r() - 0.5) * 0.3, (r() - 0.5) * 0.4);
  { const b = put(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 2.4, 7), wood), -0.6, 0.06, -2.8, 0.6, 0, Math.PI / 2 - 0.06); for (const [k, a] of [[0.3, 0.8], [-0.5, -0.9], [0.8, 1.6]]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.025, 0.7, 5), wood); tw.position.set(0, k, 0); tw.rotation.set(0, 0, a); tw.translateY(0.3); b.add(tw); } }
  for (let i = 0; i < 18; i++) { const c = put(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.055, 7), shell), (r() - 0.5) * 7, 0.02, -r() * 6 + 1.2, r() * 6, Math.PI / 2 + (r() - 0.5), 0); c.scale.setScalar(0.8 + r() * 0.6); }
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14, 1, true, 0, 3.6), pot), 2.6, 0.06, -1.5, 1.2, 0.3, 1.35);
  // 3. rong (pond weed): ribbons in clumps, swaying slowly; o.weeds = count
  const ribbons = [], rib = (x, z, h, w, col, hang = false, y0 = 0) => {
    const g = new THREE.PlaneGeometry(w, h, 1, 10); g.translate(0, h / 2, 0); { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getY(i) / h; q.setX(i, q.getX(i) * (1 - 0.8 * u)); q.setZ(i, 0.12 * h * Math.sin(u * 2.4 + x * 3) * u); } } if (hang) g.rotateX(Math.PI);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })); m.position.set(x, y0, z); m.rotation.y = r() * 3;
    m.userData = { base: Float32Array.from(g.attributes.position.array), ph: r() * 9, amp: 0.08 + r() * 0.12, h, hang }; m.userData.dynamic = true; st.add(m); ribbons.push(m); return m; };
  const clumps = o.clumps || [[-2.4, -2.0], [1.6, -3.2], [-0.8, -5.2], [3.2, -4.6], [-3.6, -0.4], [2.8, -0.6], [-1.4, 0.6], [0.4, -7.5], [-4.6, -6], [4.8, -7]];
  const nW = o.weeds ?? 90; for (let i = 0; i < nW; i++) { const [cx, cz] = clumps[i % clumps.length]; rib(cx + (r() - 0.5) * 0.9, cz + (r() - 0.5) * 0.9, 0.5 + r() * 1.5, 0.025 + r() * 0.035, ['#2f4a1e', '#3d5524', '#4a5a26', '#25381a'][i % 4]); }
  // 4. the surface from below: bright, rippling, darker far away (only the window overhead lets the noon through)
  const sg = new THREE.PlaneGeometry(200, 200, 1, 1); sg.rotateX(Math.PI / 2);
  const rings = [];
  const surfU = { t: { value: 0 }, c1: { value: new THREE.Color(o.sky || '#f4f0b8') }, c2: { value: new THREE.Color('#9aa65a') }, fogC: { value: fogC }, dens: { value: dens }, rp: { value: new THREE.Vector4(0, 0, -9, 0) } };
  const surf = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: surfU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t, dens; uniform vec3 c1, c2, fogC; uniform vec4 rp; varying vec3 vW;
      float wav(vec2 p){ return sin(p.x*3.1+t*1.3)+sin(p.y*2.7-t*1.1)+sin((p.x+p.y)*4.3+t*1.9)*0.7+sin((p.x-p.y)*5.9-t*2.3)*0.5; }
      void main(){ vec2 p = vW.xz; float w = wav(p); float c = pow(clamp(1.0-abs(w)*0.55,0.0,1.0), 5.0);
        float d = length(p - rp.xy), age = t - rp.z; if (age > 0.0 && age < 3.0) c += 1.2*exp(-pow(d - age*0.6, 2.0)/0.004)*(1.0-age/3.0);
        vec3 col = mix(c2, c1, 0.45 + 0.55*c); float dist = length(vW - cameraPosition); float f = 1.0 - exp(-pow(dist*dens*0.8, 2.0));
        gl_FragColor = vec4(mix(col, fogC, clamp(f,0.0,1.0)), 1.0); }` }));
  surf.position.y = depth; surf.renderOrder = 1; surf.userData.dynamic = true; surf.userData.noDepth = true; st.add(surf);
  // 5. hyacinth rafts seen from below: dark leafy shapes on the surface, a beard of black-purple roots under each
  const rafts = o.rafts || [[-1.8, -2.6, 0.9], [1.2, -1.0, 0.55], [2.4, -5.2, 1.1], [-2.8, -6.4, 0.8], [0.2, -4.0, 0.45]];
  const lc = document.createElement('canvas'); lc.width = lc.height = 256; { const g = lc.getContext('2d'); g.fillStyle = '#1d2410';
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 70; g.beginPath(); g.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 26 + r() * 22, 20 + r() * 16, r() * 3, 0, 7); g.fill(); } }
  const lt = new THREE.CanvasTexture(lc);
  for (const [x, z, s] of rafts) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s * 2.6, s * 2.6), new THREE.MeshBasicMaterial({ map: lt, transparent: true, alphaTest: 0.1, depthWrite: false, fog: true, side: THREE.DoubleSide, color: '#2a3418' }));
    m.rotation.x = Math.PI / 2; m.rotation.z = r() * 6; m.position.set(x, depth - 0.01, z); m.renderOrder = 2; st.add(m);
    for (let k = 0; k < Math.round(s * 80); k++) { const a = r() * 6.3, d = Math.sqrt(r()) * s * 0.85; rib(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.2 + r() * 0.6 * s + 0.12, 0.012 + r() * 0.016, ['#1a1410', '#2a1c24', '#241a12'][k % 3], true, depth - 0.02); } }
  // 6. shafts of noon light, silt drifting, a few bubbles
  // soft slanted bands (camera-facing around their own axis): bright under the surface, fading to nothing before the mud
  const shc = document.createElement('canvas'); shc.width = 64; shc.height = 256; { const g = shc.getContext('2d'), im = g.createImageData(64, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = (i + 0.5) / 64, v = j / 255, a = Math.sin(Math.PI * u) ** 3 * (1 - v) ** 1.6, k = (j * 64 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = a * 255; } g.putImageData(im, 0, 0); }
  const sht = new THREE.CanvasTexture(shc), shafts = [];
  for (let i = 0; i < (o.shafts ?? 7); i++) { const w = 0.35 + r() * 0.6, h = depth * 1.05, g = new THREE.PlaneGeometry(w, h); g.translate(0, -h / 2, 0);
    const c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: sht, color: o.shaft || '#e6e8a0', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    const piv = new THREE.Object3D(); piv.position.set(-4 + i * 1.4 + r(), depth, -0.5 - r() * 6); piv.rotation.z = 0.3; piv.add(c); c.userData = { ph: r() * 9 }; piv.userData.dynamic = true; st.add(piv); shafts.push(c); }
  const silt = dust(st, { n: o.silt ?? 520, area: [-5, 5, 0, depth, -8, 3], c: '#c8c08a', size: 0.022, speed: 0.05, seed: seed + 3, opacity: 0.55, additive: false });
  const bub = o.bubbles === false ? null : dust(st, { n: 26, area: [-2, 2, 0, depth, -3, 1], c: '#eef6d8', size: 0.035, speed: 0.3, seed: seed + 9, rise: 0.5, opacity: 0.7 });
  let murkK = 0;
  st.onTick((t) => {
    surfU.t.value = t; const last = rings[rings.length - 1]; if (last) surfU.rp.value.set(last.x, last.z, last.t0, 0);
    for (const m of ribbons) { const p = m.geometry.attributes.position, b = m.userData.base, { ph, amp, h, hang } = m.userData;
      for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1], u = Math.abs(y) / h, s = amp * u * u; p.setX(i, b[i * 3] + s * Math.sin(t * 0.8 + ph + u * 2.2)); p.setZ(i, b[i * 3 + 2] + s * 0.7 * Math.sin(t * 0.6 + ph * 1.3 + u * 1.8)); } p.needsUpdate = true; }
    shafts.forEach(c => { c.material.opacity = (0.17 + 0.05 * Math.sin(t * 0.7 + c.userData.ph)) * (1 - murkK * 0.7); c.parent.rotation.z = 0.3 + 0.03 * Math.sin(t * 0.4 + c.userData.ph);
      const p = c.parent.position; c.rotation.y = Math.atan2(st.camera.position.x - p.x, st.camera.position.z - p.z); });
    silt.update(t); bub?.update(t);
  });
  const api = {
    surfaceY: depth, floor, surface: surf,
    ring(x, z, t0 = 0) { rings.push({ x, z, t0 }); return api; },
    murk(k = 1) { murkK = Math.max(0, Math.min(1, k)); scene.fog.density = dens * (1 + murkK * 1.6); surfU.dens.value = scene.fog.density; return api; },
  };
  return api;
}

// pondSplit(st, w, o) — 4.2.0 G2 / G4 on the village pond set (T.W.aoLang): the water you can look into.
//   const u = pondSplit(st, w);  w = the aoLang result. The surface turns see-through and two-sided, a murky green-brown body of water
//   fills the basin under it, silt floats in it. G2: put the camera 1-3 cm above w.water.y and look level (the frame splits at the
//   waterline: dry world above, murk and legs below). G4: put the camera 10-40 cm under w.water.y (everything goes green, the surface
//   glows overhead; call u.dive(true) in init). o.murk 0..1 (0.55), o.color, o.depth (1.4 m), o.far (fog end under water, 2.6 m).
export function pondSplit(st, w, o = {}) {
  const P = w.pond || {}, { cx = 0, cz = -5.5, ax = 6.2, az = 4.2, y = -0.62 } = P, dep = o.depth ?? 1.4, k = o.murk ?? 0.55;
  const wm = w.water.mesh.material; wm.opacity = 0.45; wm.side = THREE.DoubleSide; wm.depthWrite = false; wm.needsUpdate = true;
  const g = new THREE.Group(); g.userData.dynamic = true;
  const vol = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, dep, 48, 1, true), new THREE.MeshBasicMaterial({ color: o.color || '#3c4a2a', transparent: true, opacity: k, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  vol.scale.set(ax * 0.98, 1, az * 0.98); vol.position.set(cx, y - dep / 2 - 0.004, cz); vol.renderOrder = 1; g.add(vol);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(1, 48), vol.material); lid.rotation.x = -Math.PI / 2; lid.scale.set(ax * 0.98, az * 0.98, 1); lid.position.set(cx, y - 0.006, cz); lid.renderOrder = 1; g.add(lid);   // the murk seen from above starts at the surface
  const sg = new THREE.SphereGeometry(0.006, 5, 4), sm = new THREE.MeshBasicMaterial({ color: '#b8b890', transparent: true, opacity: 0.6, fog: false }); let s = 9;
  const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 260; i++) { const q = new THREE.Mesh(sg, sm), a = R() * 6.28, r = Math.sqrt(R()); q.position.set(cx + Math.cos(a) * r * ax * 0.9, y - 0.05 - R() * (dep - 0.1), cz + Math.sin(a) * r * az * 0.9); g.add(q); }   // silt
  st.add(g); const sc = st.scene, keep = { fog: sc.fog, bg: sc.background };
  // dive(true): the camera is under the surface: thick green fog over everything (legs, steps), murk colour as the background
  const dive = (on = true) => { if (on) { sc.fog = new THREE.Fog(o.color || '#3c4a2a', 0.1, o.far ?? 2.0); sc.background = new THREE.Color(o.color || '#3c4a2a'); vol.material.opacity = 0.85; wm.opacity = 0.88; wm.fog = false; wm.emissive?.set('#5a6a3a'); wm.needsUpdate = true; }   // the surface glows overhead
    else { sc.fog = keep.fog; sc.background = keep.bg; vol.material.opacity = k; wm.opacity = 0.45; wm.fog = true; wm.emissive?.set('#000000'); wm.needsUpdate = true; } };
  return { group: g, volume: vol, y, dive };
}
