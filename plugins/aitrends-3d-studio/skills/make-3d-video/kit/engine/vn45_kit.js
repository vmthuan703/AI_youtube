// engine/vn45_kit.js — 4.5.0 (for "Mẹ dọa" tập 2): the me-doa-1 project helpers promoted into the kit, plus the new acting of tập 2.
// Every action is a pure function of t and returns a pose (or { pos, pose }), so frames match in every worker.
//
// Promoted from projects/me-doa-1/scenes/_kit.js (same behaviour, now shared):
//   GHEP.{nhatRau, kyCo, ruaChan, xoaChan, lauNen, cangDay, cuaDay, loiMo, tiGiuCan}(t) → pose;  GHEP.tayRun(base, t, k) → base + hand tremble
//   ruoi(st, {at, n, r}) flies;  bongSong(st, win, o) a kid's shadow behind barred window;  moHoi(ch) sweat beads;  chieu(o) sedge mat;
//   chau(o) aluminium basin with water;  cocTre(h);  dayCuoc(o).update(a, b, sag);  cuonCuoc(r) small coil of line;
//   daTimes(wordTime, info, t, word) local times of a repeated word;  camRoll(cam, t, o);  closeFace(st, ch, k, o) / eyeMacro(st, ch);
//   headCam(st, ch, k, a, b, fov, la, lb) camera in a character's head frame;  atHead(ch, dx, dy, dz) world point in that frame;
//   rodAt(ch, rod, o);  greens() rau muống bunch;  redHands(st, ch).update(k)
// New for tập 2:
//   POSES3 khoanhTayIm, namThang, voRau, ngoiXomVo, nhinTay, giatDau          (registered, usable by name)
//   ACT45.khoanhTay(t, o)      the double standing too still: arms crossed, head bowed, no sway (o.bow 0..1)
//   ACT45.namThang(t, o)       lying dead straight, hands folded on the belly, chest barely moves (o.breath 0..1)
//   ACT45.voRau(t, o)          squatting on the step, washing greens in the water, hunched (old woman)
//   ACT45.nhinTay(t, o)        raise a hand slowly and stare at it like someone else's (o.t0, o.dur, o.side)
//   ACT45.dem(t, o)            count on a hand: fingers rise one by one from a fist (returns { pose, fold:[5] } for ghostGrab fingers)
//   ACT45.hoBo(ch, t, o)       cough + crawl up the steps (A42.crawlOut with cough jerks); returns pose, o.coughs = [t...]
//   fearStep(t, o)             "sợ mà vẫn bước" (scene 58): one step down per stepDur (≥ 2.5 s), lead foot hovers ≥ 1 s over the next step,
//                              body leans back, toes curl, the free hand grips, the other trembles. Returns { pos, pose, phase, hover, lean }
//   quatRun(fan, t, k)         a held quạt nan trembling fast and small (call after holdFix every frame)
//   mudPuff(st, o)             mud clouds rising round a foot pulled out of the bottom; update(t)
//   dryPrints(pts, o)          wet footprints that dry from the rim inward; update(k 0 wet .. 1 dry)
//   cuocTroi(st, o)            a broken nylon line drifting near the surface (one end loose); update(t)
//   raoTre(o)                  bamboo fence panel with a kid-size hole (lỗ rào)
import * as THREE from 'three';
import './kit3d.js';
import { clamp } from './core.js';
import { POSES3 } from './rig3d.js';
import { A42 } from './vn42_acts.js';
import { ikPose } from './vn41_kit.js';

const PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const P = (o) => ({ ...POSES3.stand, ...o });
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const mixPose = (a, b, k) => { const o = { ...a }; for (const key of Object.keys(b)) { const x = a[key], y = b[key]; if (Array.isArray(x) && Array.isArray(y)) o[key] = x.map((v, i) => v + (y[i] - v) * k); else if (typeof x === 'number' && typeof y === 'number') o[key] = x + (y - x) * k; else if (k >= 0.5) o[key] = y; } return o; };
const H = (i) => { const x = Math.sin(i * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
const XEP_BANG = P({ y: -0.56, spine: [4, 0, 0], legL: [86, 34, 150, 0], legR: [86, 34, 150, 0], armL: [28, 8, 60, 0], armR: [28, 8, 60, 0], handL: 'open', handR: 'open' });

// ------------------------------------------------------------------ promoted "ghép" actions (me-doa-1, approved on the final video)
export const GHEP = {
  nhatRau: (t) => { const s = Math.max(0, Math.sin(t * 3.2)); return P({ ...POSES3.sit, spine: [26, 0, 0], head: [24, 0, 0], armL: [45, -20, 62, 0], armR: [50 + 14 * s, -25, 72 - 14 * s, 0], handL: 'fist', handR: 'fist' }); },
  kyCo: (t) => { const a = Math.sin(t * 9); return P({ ...POSES3.crouch, spine: [34, 0, 0], head: [10, 0, 0], armL: [62, -38, 96 + 10 * a, 0], armR: [56, -40, 86 - 12 * a, 0], handL: 'fist', handR: 'open' }); },
  cangDay: (t) => { const a = Math.sin(t * 2); return P({ spine: [-10, 8, 0], head: [-4, -10, 0], legL: [22, 6, 12, 0], legR: [-16, 6, 10, 0], armL: [82, -4, 14, 0], armR: [70, -10, 42 + 8 * a, 0], handL: 'fist', handR: 'fist' }); },
  cuaDay: (t) => { const a = Math.sin(t * 8); return P({ spine: [18, 0, 0], head: [26, 0, 0], armL: [56, -30, 82, 0], armR: [52, -14, 70 + 18 * a, 0], handL: 'fist', handR: 'fist' }); },
  loiMo: (t) => { const a = Math.sin(t * 2.6); return P({ y: -0.08, spine: [52, 0, 0], head: [-22, 0, 0], legL: [30, 6, 40, 0], legR: [18, 6, 30, 0], armL: [72 + 10 * a, 12, 22, 0], armR: [76 - 10 * a, 12, 26, 0], handL: 'open', handR: 'open' }); },
  xoaChan: (t) => { const a = Math.sin(t * 2.2); return P({ ...XEP_BANG, spine: [30, 0, 0], head: [22, 0, 0], armR: [55, -22, 40 + 16 * a, 0], armL: [40, -10, 62, 0], handR: 'open', handL: 'open' }); },
  lauNen: (t) => { const a = Math.sin(t * 2.4); return P({ ...POSES3.kneel, spine: [56, 0, 0], head: [-26, 0, 0], armR: [72 + 14 * a, -10 + 18 * a, 20, 0], armL: [48, 12, 42, 0], handR: 'open', handL: 'open' }); },
  tiGiuCan: (t) => { const j = 2 * Math.sin(t * 14); return P({ y: -0.06, spine: [-18 + j, 0, 0], head: [10, 0, 0], legL: [35, 6, 35, 0], legR: [-15, 6, 20, 0], armL: [76 + j, -16, 26, 0], armR: [70 + j, -10, 32, 0], handL: 'fist', handR: 'fist' }); },
  ruaChan: (t) => { const a = Math.sin(t * 5); return P({ ...POSES3.crouch, spine: [42, 0, 0], head: [16, 0, 0], armL: [70, -10, 60 + 10 * a, 0], armR: [66, -16, 56 - 10 * a, 0], handL: 'open', handR: 'open' }); },
  // tremble on any pose's arm(s): k 1 = mẹ cầm roi run; side 'R' | 'L' | 'both'
  tayRun: (pose, t, k = 1, side = 'R') => { const b = typeof pose === 'string' ? POSES3[pose] : pose, j = 2.2 * k * Math.sin(t * 41) + 1.2 * k * Math.sin(t * 67), o = { ...b };
    for (const s of side === 'both' ? ['L', 'R'] : [side]) { const a = b['arm' + s]; if (Array.isArray(a)) o['arm' + s] = a.map((v, i) => (i < 3 ? v + j * (s === 'L' ? 0.8 : 1) : v)); } return o; },
};

// ------------------------------------------------------------------ new poses (registered by name)
Object.assign(POSES3, {
  khoanhTayIm: P({ spine: [1, 0, 0], head: [14, 0, 0], armL: [40, -60, 110, 0], armR: [38, -60, 105, 0], legL: [0, 1, 0, 0], legR: [0, 1, 0, 0] }),
  namThang: P({ y: -0.5, hips: [-90, 0, 0], head: [0, 0, 0], armL: [4, 6, 6, 0], armR: [4, 6, 6, 0], legL: [0, 1, 0, 0], legR: [0, 1, 0, 0], handL: 'relaxed', handR: 'relaxed' }),
  voRau: P({ y: -0.36, spine: [48, 0, 0], head: [-24, 0, 0], legL: [100, 14, 150, 0], legR: [100, 14, 150, 0], armL: [74, -8, 30, 0], armR: [70, -12, 34, 0], handL: 'open', handR: 'open' }),
  ngoiXomVo: P({ y: -0.36, spine: [40, 0, 0], head: [-12, 0, 0], legL: [100, 14, 150, 0], legR: [100, 14, 150, 0], armL: [50, -10, 60, 0], armR: [50, -10, 60, 0], handL: 'relaxed', handR: 'relaxed' }),
  nhinTay: P({ spine: [2, 0, 0], head: [22, -8, 0], armR: [58, -10, 58, 0], armL: [6, 8, 10, 0], handR: 'open' }),
  giatDau: P({ spine: [-4, 0, 0], head: [-26, 0, 0], armL: [14, 18, 20, 0], armR: [14, 18, 20, 0] }),
});

// ------------------------------------------------------------------ tập 2 acting (pure in t)
export const ACT45 = {
  // nó đứng im tuyệt đối: no sway, no weight shift, only the bow (o.bow 0..1, o.t0 when it bows)
  khoanhTay(t, o = {}) { const b = (o.bow ?? 1) * sm((t - (o.t0 ?? 0)) / 0.8); return P({ ...POSES3.khoanhTayIm, head: [2 + 14 * b, 0, 0], spine: [1 + 3 * b, 0, 0] }); },
  // nằm thẳng đơ: chest barely moves (o.breath 0 = none); hands stay folded
  namThang(t, o = {}) { const br = (o.breath ?? 0.15) * Math.sin(t * 1.6); return P({ ...POSES3.namThang, spine: [br, 0, 0] }); },
  // vo rau: squat at the water, hands rinse back and forth (o.rate), a slow nod of the hunched back
  voRau(t, o = {}) { const a = Math.sin(t * (o.rate ?? 3.4)), n = Math.sin(t * 0.7); return P({ ...POSES3.voRau, spine: [48 + 2 * n, 0, 0], armL: [74 + 8 * a, -8, 30 + 10 * a, 0], armR: [70 - 8 * a, -12, 34 - 10 * a, 0] }); },
  // nhìn tay: the hand rises over dur, then holds; side 'R' | 'L'
  nhinTay(t, o = {}) { const k = sm((t - (o.t0 ?? 0)) / (o.dur ?? 2.4)), s = o.side || 'R', rest = P({ armL: [6, 8, 10, 0], armR: [6, 8, 10, 0], head: [4, 0, 0] }), up = { ...POSES3.nhinTay };
    if (s === 'L') { up.armL = [58, -10, 58, 0]; up.armR = [6, 8, 10, 0]; up.handL = 'open'; up.head = [12, 8, 0]; } return mixPose(rest, up, k); },
  // đếm: counted on the fingers from a fist — index, middle, ring … rise one every o.each s from o.t0 (thumb stays folded over);
  // o.stopAt: that finger stops half-way. fold[i] 0 open .. 1 folded (index, middle, ring, pinky, thumb) for ghostGrab.update({ fold }).
  // Shoot it from the palm side (group yaw 0 faces +z). Never fold an open hand down to one finger: from behind it reads as a rude sign.
  dem(t, o = {}) { const n = o.n ?? 3, each = o.each ?? 1.6, t0 = o.t0 ?? 0, stopAt = o.stopAt ?? 99, fold = [1, 1, 1, 1, 1];
    for (let i = 0; i < Math.min(n, 4); i++) { const k = sm((t - t0 - i * each) / 0.6); fold[i] = 1 - (i === stopAt ? Math.min(k, 0.45) : k); }
    return { pose: ACT45.nhinTay(t, { t0: 0, dur: 0.01, side: o.side }), fold }; },
  // ho sặc + bò lên: crawlOut with cough jerks at o.coughs (spine snaps forward, head drops)
  hoBo(ch, t, o = {}) { const p = A42.crawlOut(ch, t, o); let j = 0; for (const c of o.coughs || [0.3, 0.9, 1.7, 2.6]) { const d = t - c; if (d >= 0 && d < 0.35) j = Math.max(j, Math.sin(d / 0.35 * PI)); }
    return { ...p, spine: [(p.spine?.[0] || 0) + 16 * j, 0, 0], head: [(p.head?.[0] || 0) + 20 * j, 0, 0] }; },
};

// ------------------------------------------------------------------ fearStep: "sợ mà vẫn bước" (tập 2 scene 58)
// o.steps: [[x, y, z], ...] standing points of the steps, top first (y = tread height); o.yaw facing down the stairs
// o.stepDur ≥ 2.5 (clamped), o.hover ≥ 1 (clamped): the lead foot hangs over the next tread before it lands.
// Returns { pos:[x,y,z], pose, phase: 'lift'|'hover'|'lower'|'settle', hover: 0..1, lean: 0..1, i (step index), ankle: 'L'|'R' }.
// Rule: never shorten by stepping faster — give fewer steps to the shot instead.
export function fearStep(t, o = {}) {
  const st = o.steps || [[0, 0, 0], [0, -0.2, 0.3]], dur = Math.max(2.5, o.stepDur ?? 2.8), hov = Math.max(1, o.hover ?? 1.1), t0 = o.t0 ?? 0;
  const tt = Math.max(0, t - t0), i = Math.min(st.length - 2, Math.floor(tt / dur)), u = tt - i * dur, a = st[i], b = st[i + 1];
  const lead = (o.lead || 'L') === 'L' ? (i % 2 ? 'R' : 'L') : (i % 2 ? 'L' : 'R'), other = lead === 'L' ? 'R' : 'L';
  const tLift = 0.5, tHov = tLift + hov, tLow = tHov + 0.55, done = tt >= (st.length - 1) * dur;
  let phase, kLift = 0, kHover = 0, kLow = 0, kSettle = 0;
  if (done) { phase = 'settle'; kLift = kHover = kLow = kSettle = 1; }
  else if (u < tLift) { phase = 'lift'; kLift = sm(u / tLift); }
  else if (u < tHov) { phase = 'hover'; kLift = 1; kHover = (u - tLift) / hov; }
  else if (u < tLow) { phase = 'lower'; kLift = 1; kHover = 1; kLow = sm((u - tHov) / (tLow - tHov)); }
  else { phase = 'settle'; kLift = kHover = kLow = 1; kSettle = sm((u - tLow) / Math.max(0.2, dur - tLow)); }
  const A = done ? st[st.length - 1] : a, B = done ? st[st.length - 1] : b, wk = done ? 1 : 0.5 * kLow + 0.5 * kSettle;   // weight moves on landing, then settles
  const pos = lerp3(A, B, wk), drop = Math.max(0, A[1] - B[1]), dz = Math.hypot(B[0] - A[0], B[2] - A[2]);
  if (!done) pos[1] = A[1] + (B[1] - A[1]) * kSettle;   // the hips only come down once the lead foot is on the lower tread (the back shin stays clear of the upper step)
  // the body wants to go back: lean back strongest while hovering, relaxes a little once the foot is down
  const lean = done ? 0.5 : clamp(0.55 + 0.45 * Math.max(kLift * (1 - kLow), 0) - 0.2 * kSettle);
  const tr = (o.tremble ?? 1) * (1.4 * Math.sin(t * 43) + 0.9 * Math.sin(t * 71));   // whole-body shiver, small
  const reach = done ? 0 : kLift * (1 - kSettle);   // lead leg forward/down over the next tread
  const legLead = [lerp(4, 34 + 40 * dz, reach) - 18 * kLow * (1 - kSettle) + tr * 0.4, 6, lerp(6, 30, reach) * (1 - kLow) + 6, 0];
  const legBack = [lerp(2, -6, reach), 6, lerp(4, 18 + 60 * drop, reach * (1 - kSettle)), 0];   // the standing knee bends to lower the body
  const pose = P({ y: -0.08 * drop * reach * (1 - kSettle) * 2, plant: false,
    hips: [0, 0, 0], spine: [-10 * lean + tr * 0.2, 0, 0], head: [22 - 8 * lean, 0, 0],   // body leans back, eyes stay on the water
    ['leg' + lead]: legLead, ['leg' + other]: legBack,
    // grip side (o.grip 'L'): hand down on the step wall; fan side trembles (quatRun does the fan itself)
    armL: [24 + tr, (o.grip || 'L') === 'L' ? 34 : 10, 30, 0], armR: [38 + tr, -6, 74 + tr, 0], handL: 'fist', handR: 'fist' });
  return { pos, pose, phase, hover: phase === 'hover' ? kHover : phase === 'lift' ? 0 : 1, lean, i, ankle: lead, done };
}
// quạt nan run lẩy bẩy: small, fast, never stops while held (k 0..1)
export function quatRun(fan, t, k = 1) { fan.rotation.x += k * (0.05 * Math.sin(t * 37) + 0.03 * Math.sin(t * 61 + 1.3)); fan.rotation.z += k * (0.06 * Math.sin(t * 43 + 0.7) + 0.025 * Math.sin(t * 89)); return fan; }

// ------------------------------------------------------------------ promoted small FX and props (me-doa-1)
export function ruoi(st, o = {}) {
  const at = o.at || [0, 0, 0], n = o.n || 6, g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.4 }), wing = new THREE.MeshBasicMaterial({ color: '#d8dde0', transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const fl = []; for (let i = 0; i < n; i++) { const f = new THREE.Group(); f.add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), body)); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.008), wing); w.position.y = 0.006; f.add(w); f.userData.w = w; g.add(f); fl.push(f); }
  g.userData.dynamic = true; st.add(g);
  g.update = (t) => fl.forEach((f, i) => { const a = t * (2.2 + i * 0.37) + i * 1.9, r = (o.r || 0.18) * (0.6 + 0.4 * Math.sin(i * 2.3 + t * 0.7)); f.position.set(at[0] + r * Math.cos(a), at[1] + 0.06 + 0.05 * Math.sin(t * 3.1 + i) + 0.02 * i / n, at[2] + r * Math.sin(a)); f.rotation.y = -a; f.userData.w.rotation.x = Math.sin(t * 90 + i) * 0.8; });
  return g;
}
export function bongSong(st, win, o = {}) {
  const m = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false }), g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), m); head.position.y = 0.2; const sh = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24, 0, PI), m); sh.position.y = -0.02;
  g.add(head, sh); g.rotation.y = PI / 2; g.position.set(win[0] - 0.35, win[1] - 0.15, win[2]); g.userData.dynamic = true; st.add(g);
  g.update = (t) => { g.position.z = win[2] + 0.12 * Math.sin(t * 0.8) + (o.dz || 0); head.position.x = 0.02 * Math.sin(t * 2.1); };
  return g;
}
export function moHoi(ch, o = {}) {
  const hd = ch.parts.skull || ch.parts.head, mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.75 }), g = new THREE.Group();
  for (const [x, y, z, r] of o.at || [[0.09, 0.13, 0.24, 0.016], [-0.05, 0.16, 0.23, 0.013], [0.02, 0.11, 0.26, 0.012], [-0.12, 0.1, 0.22, 0.011]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat); d.position.set(x, y, z); d.scale.y = 1.3; g.add(d); }
  hd.add(g); return g;
}
export function chieu(o = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d9c48c'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = y % 8 ? 'rgba(120,90,40,.18)' : 'rgba(255,240,200,.15)'; g.fillRect(0, y, 256, 2); }
  for (const y of [40, 56, 456, 472]) { g.fillStyle = '#9a3a2a'; g.fillRect(0, y, 256, 8); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(o.w || 1.0, 0.012, o.d || 1.95), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }));
  m.receiveShadow = true; m.position.y = 0.006; const gr = new THREE.Group(); gr.add(m); return gr;
}
// chậu nhôm with water; o.r radius (0.26), o.water false = dry. g.water = the water disc (W1 uses its spot)
export function chau(o = {}) {
  const al = new THREE.MeshStandardMaterial({ color: '#b9bfc4', metalness: 0.65, roughness: 0.38, side: THREE.DoubleSide }), R = o.r || 0.26;
  const pts = [[0, 0], [R * 0.72, 0], [R * 0.78, 0.01], [R, 0.12], [R + 0.015, 0.125]].map(([x, y]) => new THREE.Vector2(x, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), al); b.castShadow = true; b.receiveShadow = true; const g = new THREE.Group(); g.add(b);
  if (o.water !== false) { const w = new THREE.Mesh(new THREE.CircleGeometry(R * 0.93, 40), new THREE.MeshStandardMaterial({ color: '#7a8a78', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.8 })); w.rotation.x = -PI / 2; w.position.y = 0.09; g.add(w); g.water = w; }
  g.userData.dynamic = true; return g;
}
export function cocTre(h = 0.6) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 8), new THREE.MeshStandardMaterial({ color: '#b89a5a', roughness: 0.7 })); m.position.y = h / 2; m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; }
export function dayCuoc(o = {}) {
  const n = o.n || 24, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: o.color || '#f4f4ee' })); line.frustumCulled = false; line.userData.dynamic = true;
  line.update = (a, b, sag = 0) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); pos[i * 3] = lerp(a[0], b[0], k); pos[i * 3 + 1] = lerp(a[1], b[1], k) - sag * 4 * k * (1 - k); pos[i * 3 + 2] = lerp(a[2], b[2], k); } geo.attributes.position.needsUpdate = true; };
  return line;
}
export function cuonCuoc(r = 0.05) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - i * 0.08), r * 0.1, 6, 24), new THREE.MeshStandardMaterial({ color: '#f4f4ee', roughness: 0.5 })); m.position.z = (i - 1.5) * r * 0.22; g.add(m); } g.userData.dynamic = true; return g; }
// local times of every `word` spoken inside this shot (repeated "Dạ" lines, water rings on each word)
export function daTimes(wordTime, info, t = 0, word = 'Dạ') { const g0 = info.globalT - t, out = []; let from = g0 - 0.2; for (let i = 0; i < 6; i++) { const w = wordTime(word, from); if (w == null || w > g0 + info.dur) break; out.push(w - g0); from = w + 0.05; } return out; }
export function camRoll(cam, t, o) { const k = sm((t - (o.t0 ?? 0)) / ((o.t1 ?? 1) - (o.t0 ?? 0))), r = lerp(o.r0 ?? 0, o.r1 ?? PI, k); cam.position.set(...lerp3(o.pos, o.pos1 || o.pos, k)); cam.up.set(Math.sin(r), Math.cos(r), 0); cam.lookAt(...lerp3(o.look, o.look1 || o.look, k)); if (o.fov) { cam.fov = o.fov; cam.updateProjectionMatrix(); } }
export function closeFace(st, ch, k = 0.55, o = {}) { ch.updateMatrixWorld(true); const h = ch.headWorld(), c = st.camera; c.fov = o.fov || 40; c.updateProjectionMatrix(); c.up.set(0, 0, -1); c.position.set(h.x + (o.dx ?? -0.12), h.y + k, h.z + 0.1); c.lookAt(h.x + (o.dx ?? -0.12), h.y, h.z + 0.1); st.focusOn?.(h); }
export const eyeMacro = (st, ch) => closeFace(st, ch, 0.75, { fov: 24, dx: 0 });
export function headCam(st, ch, k, a, b, fov = 38, la = [0, 0, 0], lb = la) {
  ch.updateMatrixWorld(true); const h = ch.headWorld(), y = ch.rotation.y, c = st.camera, cs = Math.cos(y), sn = Math.sin(y), u = sm(k);
  const w = (o) => [h.x + o[0] * cs + o[2] * sn, h.y + o[1], h.z - o[0] * sn + o[2] * cs];
  const p = lerp3(a, b, u), l = lerp3(la, lb, u); c.fov = fov; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.position.set(...w(p)); c.lookAt(...w(l));
}
export function atHead(ch, dx = 0, dy = 0, dz = 0) { ch.updateMatrixWorld(true); const h = ch.headWorld(), y = ch.rotation.y, c = Math.cos(y), s = Math.sin(y); return V3(h.x + dx * c + dz * s, h.y + dy, h.z - dx * s + dz * c); }
export function rodAt(ch, rod, o = {}) {
  ch.updateMatrixWorld(true); const h = ch.handWorld(o.side || 'R'), p = o.pitch ?? 1.0, y = o.yaw ?? ch.rotation.y, g = o.grip ?? 0.35, d = V3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));
  rod.scale.set(o.k ?? 5, o.k ?? 5, 1); rod.rotation.order = 'YXZ'; rod.rotation.set(-p, y, 0); rod.position.copy(h).addScaledVector(d, -g); rod.userData.dynamic = true; rod.updateMatrixWorld(true);
}
export function greens() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#5f9a3a', roughness: 0.8 }), l = new THREE.MeshStandardMaterial({ color: '#2f7a24', roughness: 0.8 }); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), m); s.position.set((i - 2.5) * 0.012, 0.1, 0); s.rotation.z = (i - 2.5) * 0.12; g.add(s); const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), l); f.scale.set(1.2, 0.4, 1); f.position.set((i - 2.5) * 0.04, 0.22, 0); g.add(f); } g.userData.dynamic = true; return g; }
export function redHands(st, ch, color = '#e0261a') { const mk = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); m.userData.dynamic = true; m.renderOrder = 5; st.add(m); return m; }, sp = { L: mk(), R: mk() };
  return { update(k) { ch.updateMatrixWorld(true); for (const s of ['L', 'R']) { const p = ch.handWorld(s); sp[s].position.set(p.x, p.y, p.z); sp[s].scale.set(0.085, 0.07, 0.095); sp[s].material.opacity = 0.62 * k; } } }; }
// bịt mũi: pinch the nose (call every frame with the base pose; also sets the pose)
export function bitMui(ch, base, o = {}) {
  ch.pose(base); ch.updateMatrixWorld(true); const h = ch.headWorld(), y = ch.rotation.y, r = (ch.parts.skull?.geometry?.parameters?.radius ?? 0.27) * ch.getWorldScale(V3()).x, f = r + (o.fwd ?? 0.03), tg = {};
  const side = o.side || 'R'; tg[side === 'R' ? 'armR' : 'armL'] = V3(h.x + Math.sin(y) * f, h.y - r * 0.8, h.z + Math.cos(y) * f);
  return ikPose(ch, { ...base, ['hand' + side]: 'count2' }, tg);
}

// ------------------------------------------------------------------ new small FX and props (tập 2)
// bùn bốc lên: soft brown clouds that swell and drift up from o.at between o.t0 and o.t0 + o.dur; several puffs per pull (o.times)
export function mudPuff(st, o = {}) {
  // 4.5.0 fix: opaque lumpy silt (not a glowing sprite): dark brown, big, half the puffs roll low along the bottom (skirt), half rise as a column
  const at = o.at || [0, 0, 0], n = o.n || 16, times = o.times || [o.t0 ?? 0.3], life = o.life ?? 3.2, g = new THREE.Group(), list = [], big = o.size ?? 1;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; { const c = cv.getContext('2d');
    for (let k = 0; k < 9; k++) { const x = 64 + (H(k * 5 + 1) - 0.5) * 50, y = 64 + (H(k * 9 + 2) - 0.5) * 50, r = 22 + H(k * 13 + 3) * 22, gr = c.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); } }
  const tex = new THREE.CanvasTexture(cv), col = new THREE.Color(o.color || '#6e6048');
  times.forEach((t0, j) => { for (let i = 0; i < n; i++) { const low = i % 2 === 0;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    m.material.rotation = H(i * 17 + j) * PI * 2;
    m.userData = { t0: t0 + H(i + j * 31) * 0.4, a: H(i * 3 + j) * PI * 2, r: (low ? 0.18 + H(i * 7 + j) * 0.3 : 0.04 + H(i * 7 + j) * 0.12) * big, up: (low ? 0.03 + H(i * 11 + j) * 0.06 : 0.2 + H(i * 11 + j) * 0.45) * big, s: (0.14 + H(i * 13 + j) * 0.16) * big, spin: (H(i * 19 + j) - 0.5) * 0.6 };
    g.add(m); list.push(m); } });
  g.userData.dynamic = true; st.add(g);
  g.update = (t) => { for (const m of list) { const d = m.userData, u = (t - d.t0) / life; if (u < 0 || u > 1) { m.material.opacity = 0; continue; } const e = 1 - (1 - u) ** 3;
    m.position.set(at[0] + Math.cos(d.a) * d.r * e, at[1] + 0.04 + d.up * e, at[2] + Math.sin(d.a) * d.r * e); m.scale.setScalar(d.s * (0.5 + 1.9 * e));
    m.material.opacity = (o.opacity ?? 0.9) * Math.min(1, u * 8) * (1 - u) ** 0.7; } };
  return g;
}
// dấu chân ướt khô dần từ mép: each print keeps a wet core that shrinks; the dried rim is a pale chalky ring. update(k 0..1)
export function dryPrints(pts, o = {}) {
  const g = new THREE.Group(), k0 = o.k ?? 1.3, wetC = new THREE.Color(o.color || '#1c1812'), dryC = new THREE.Color(o.dry || '#d8d0bc'), items = [];
  const sole = (mat, s = 1) => { const f = new THREE.Group(), so = new THREE.Mesh(new THREE.CircleGeometry(0.06 * s, 20), mat); so.scale.set(1, 2.2, 1); f.add(so); for (let i = 0; i < 5; i++) { const toe = new THREE.Mesh(new THREE.CircleGeometry(0.016 * s, 10), mat); toe.position.set((-0.05 + i * 0.025) * s, 0.15 - Math.abs(i - 1.5) * 0.004, 0.0004); f.add(toe); } return f; };
  pts.forEach(([x, y, z, yaw, side = 1], i) => {
    const ring = new THREE.MeshBasicMaterial({ color: dryC, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const wet = new THREE.MeshBasicMaterial({ color: wetC, transparent: true, opacity: o.opacity ?? 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    const a = sole(ring, 1.06), b = sole(wet, 1); b.position.z = 0.0008; const f = new THREE.Group(); f.add(a, b); f.scale.x = side; f.rotation.x = -PI / 2;
    const w = new THREE.Group(); w.add(f); w.scale.setScalar(k0); w.position.set(x, y + 0.012, z); w.rotation.y = yaw; g.add(w); items.push({ ring, wet, b, lag: (o.order === false ? 0 : i * (o.lag ?? 0.08)) });
  });
  g.userData.dynamic = true;
  g.update = (k) => { for (const it of items) { const u = clamp((k - it.lag) / Math.max(0.2, 1 - it.lag)); it.b.scale.setScalar(Math.max(0.001, 1 - 0.92 * sm(u))); it.wet.opacity = (o.opacity ?? 0.85) * (1 - 0.5 * sm(u)); it.ring.opacity = 0.55 * sm(u * 1.4) * (1 - 0.6 * sm((u - 0.85) / 0.15)); } return g; };
  return g.update(0);
}
// sợi cước trôi: one end loose near the surface, drifting with a slow wave; o.from anchor, o.dir, o.len, o.y surface
export function cuocTroi(st, o = {}) {
  const n = 40, pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: o.color || '#eef0ea', transparent: true, opacity: o.opacity ?? 0.9 })); line.frustumCulled = false; line.userData.dynamic = true; st.add(line);
  const f = o.from || [0, 0, 0], d = new THREE.Vector3(...(o.dir || [1, 0, 0])).normalize(), side = new THREE.Vector3(-d.z, 0, d.x), L = o.len ?? 1.4, y = o.y ?? f[1];
  line.update = (t) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), w = Math.sin(k * 7 - t * 0.9) * 0.06 * k + Math.sin(k * 13 + t * 0.6) * 0.02 * k, drift = (o.drift ?? 0.08) * Math.sin(t * 0.25) * k;
    pos[i * 3] = f[0] + d.x * L * k + side.x * (w + drift); pos[i * 3 + 1] = lerp(f[1], y - 0.03, k) + 0.01 * Math.sin(k * 9 + t); pos[i * 3 + 2] = f[2] + d.z * L * k + side.z * (w + drift); } geo.attributes.position.needsUpdate = true; line.tip = V3(pos[(n - 1) * 3], pos[(n - 1) * 3 + 1], pos[(n - 1) * 3 + 2]); };
  line.update(0); return line;
}
// rào tre with a hole a kid can crawl through (lỗ rào): o.w width, o.h height, o.hole [cx, w, h] in panel metres (null = none)
export function raoTre(o = {}) {
  const W = o.w ?? 2.4, Hh = o.h ?? 1.3, hole = o.hole === null ? null : (o.hole || [0, 0.55, 0.62]), g = new THREE.Group(), cane = new THREE.MeshStandardMaterial({ color: o.color || '#b59a62', roughness: 0.75 }), dark = new THREE.MeshStandardMaterial({ color: '#7a6438', roughness: 0.8 });
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += 0.075) { const inHole = hole && Math.abs(x - hole[0]) < hole[1] / 2; const h0 = inHole ? hole[2] + 0.05 * Math.sin(x * 40) : 0, h = Hh * (0.92 + 0.08 * H(Math.round(x * 100)));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, h - h0, 6), cane); m.position.set(x, h0 + (h - h0) / 2, 0); m.rotation.z = (H(Math.round(x * 300)) - 0.5) * 0.05; m.castShadow = true; g.add(m);
    if (inHole) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, h0 * 0.35, 5), dark); s.position.set(x, h0 * 0.17, 0); s.rotation.z = (H(Math.round(x * 500)) - 0.5) * 0.7; g.add(s); } }
  for (const y of [0.35, Hh - 0.25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, W, 8), dark); r.rotation.z = PI / 2; r.position.set(0, y, 0.025); if (!(hole && y < hole[2])) g.add(r);
    else for (const [a, b] of [[-W / 2, hole[0] - hole[1] / 2], [hole[0] + hole[1] / 2, W / 2]]) { const rr = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, b - a, 8), dark); rr.rotation.z = PI / 2; rr.position.set((a + b) / 2, y, 0.025); g.add(rr); } }
  g.hole = hole ? V3(hole[0], hole[2] / 2, 0) : null; return g;
}
