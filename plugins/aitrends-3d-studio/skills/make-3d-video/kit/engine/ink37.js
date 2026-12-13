// engine/ink37.js — 3.7.0 flat inked people. Every role keeps its 3D rig as a hidden puppet: poses, seats, walking,
// props in the hand, shadows and the motion QC work as before. What the viewer sees is drawn with a pen each frame: one card per body part
// (back hair, legs, torso, head, two arms), each standing at its own depth in the 3D room, so tables and doors cover it correctly.
// Nothing to call: T.character and T.stage do it. outfit.ink picks a hand-made design (ink37_people.js);
// Size: people are 1.12x so shoulders and seats fit real furniture (a big head eats the height); props keep their real size.
import * as THREE from 'three';
import { E } from './core.js';
import { specOf } from './ink37_people.js';
import { ageSpec } from './age3d.js';
import { nvOf, bodyOf, lopCua, namCua, paint, bu, tayMat, tayTen } from './nguoi2d.js';
import { goiCua } from './rig3d.js';
// 5.0.0: the flat 2D village people (nguoi2d.js) are drawn instead of the round ones when the style asks for them; config "people": "miko" keeps the 4.9 look
export const la2D = (o = {}) => o.nguoi2d ?? (E.cfg?.people ? E.cfg.people !== 'miko' : !!E.style?.nguoi2d);
export const INK_SCALE = 1.12;
// rig3d asks before it builds a person: size (adults differ less than in the 3D look) and shorter arms
export function fit(outfit, opts = {}) {
  if (la2D(outfit)) { const scale = (outfit.scale ? 1 + (outfit.scale - 1) * 0.7 : 1) * INK_SCALE, b = bodyOf(outfit, scale); return { ...outfit, scale, nvUnit: b.unit, body: { ...b.body, ...(outfit.body || {}) } }; }
  const sp = specOf(outfit), ab = outfit.age != null ? ageSpec(outfit.age).body : null, arm = ab ? [ab.upperArm * 0.8, ab.foreArm * 0.8] : outfit.kid ? null : sp.arm;
  return { ...outfit, scale: (outfit.scale ? 1 + (outfit.scale - 1) * 0.7 : 1) * INK_SCALE, ...(arm ? { body: { upperArm: arm[0], foreArm: arm[1], ...(outfit.body || {}) } } : {}) };
}
const INK = '#070b3e', FACE = '#1c0b38', SKIN0 = '#f6eee0', SKIN20 = '#ddd2cc';
const V = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const mixc = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const dark = (c) => { const h = {}; const k = new THREE.Color(c); k.getHSL(h); return '#' + new THREE.Color().setHSL(h.h, Math.min(1, h.s * 1.12 + 0.03), h.l * 0.72).getHexString(); };
const light = (c) => mixc(c, '#ffffff', 0.35);

// ------------------------------------------------------------ expressions: eyes, brows [inner, outer lift], mouth, extras
export const EXPR = {
  neutral: { e: 'dot', b: [0, 0], m: 'flat' }, smile: { e: 'dot', b: [0.02, 0.03], m: 'smile' }, happy: { e: 'happy', b: [0.05, 0.03], m: 'grin' }, worried: { e: 'dot', b: [0.07, -0.05], m: 'frown' },
  sad: { e: 'half', b: [0.09, -0.07], m: 'frown' }, shocked: { e: 'wide', b: [0.1, 0.07], m: 'o' }, stunned: { e: 'wide', b: [0.08, 0.02], m: 'flat', blush: 1 }, smug: { e: 'half', b: [0, 0.03], m: 'smirk' },
  angry: { e: 'dot', b: [-0.07, 0.05], m: 'teeth' }, squeeze: { e: 'squeeze', b: [0.03, 0.03], m: 'wavy', sweat: 1 }, cry: { e: 'closed', b: [0.1, -0.06], m: 'wavy', tears: 1 }, tender: { e: 'closed', b: [0.04, 0], m: 'smile', blush: 1 },
};

Object.assign(EXPR, { joy: { e: 'happy', b: [0.07, 0.05], m: 'grin', blush: 1 }, smirk: { e: 'dot', b: [0, 0.05], m: 'smirk' }, determined: { e: 'dot', b: [-0.06, 0.04], m: 'flat' }, surprised: { e: 'wide', b: [0.09, 0.07], m: 'o' },
  scared: { e: 'wide', b: [0.11, -0.03], m: 'wavy', sweat: 1 }, nervous: { e: 'dot', b: [0.08, -0.03], m: 'wavy', sweat: 1 }, sleepy: { e: 'half', b: [0.02, -0.02], m: 'flat' }, thinking: { e: 'dot', b: [0.0, 0.06], m: 'smirk' }, confused: { e: 'dot', b: [0.08, -0.02], m: 'wavy' },
  awe: { e: 'dot', b: [0.09, 0.07], m: 'o', blush: 1 }, evil: { e: 'half', b: [-0.07, 0.06], m: 'grin' }, dead: { e: 'squeeze', b: [0, 0], m: 'flat' }, deadpan: { e: 'half', b: [-0.01, -0.01], m: 'flat' }, unimpressed: { e: 'half', b: [-0.03, 0.02], m: 'frown' } });
// 4.2.0 the pond double: a fixed wide stare, a slow closed smile, a slow smile with the eyes still wide
Object.assign(EXPR, { stare: { e: 'wide', b: [0.0, -0.02], m: 'flat' }, eerie: { e: 'wide', b: [-0.03, 0.02], m: 'smile' }, maMi: { e: 'ghost', b: [0.03, 0.0], m: 'creep' }, sly: { e: 'half', b: [-0.02, 0.04], m: 'smile' }, sleepyKid: { e: 'half', b: [0.04, -0.04], m: 'o' } });
EXPR.mad = EXPR.mad || { e: 'dot', b: [-0.07, 0.05], m: 'frown' };   // 4.1.0: brows down, mouth turned down (the stock 'angry' mouth reads as a smile)
// 4.1.0 Vietnamese faces the audits kept asking for (mếu, khóc to, cười rạng rỡ, mắt rưng, bĩu môi, ngượng): read at medium shot size
// 4.3.0 angry faces read angry: 'angry' = glaring lids (inner corners down), brows pulled down and in, clenched teeth in a downturned mouth
// (the 4.1 'teeth' mouth is a D shape = a grin). gao / tucGian / hetHot / hoang come from video me-doa-1 (audit refix 06/12).
Object.assign(EXPR, { angry: { e: 'glare', b: [-0.1, 0.07], m: 'grit' }, gao: { e: 'dot', b: [-0.09, 0.07], m: 'wail' }, tucGian: { e: 'dot', b: [-0.09, 0.07], m: 'frown' },
  hetHot: { e: 'wide', b: [0.12, 0.08], m: 'wail', sweat: 1 }, hoang: { e: 'wide', b: [0.12, -0.04], m: 'o', sweat: 1 }, furious: { e: 'glare', b: [-0.11, 0.08], m: 'wail' } });
Object.assign(EXPR, { meu: { e: 'half', b: [0.11, -0.08], m: 'wavy', tears: 1 }, khocTo: { e: 'closed', b: [0.12, -0.08], m: 'wail', tears: 1 }, cuoiRangRo: { e: 'happy', b: [0.08, 0.06], m: 'grin', blush: 1 }, matRung: { e: 'dot', b: [0.08, -0.03], m: 'flat', tears: 1 }, biuMoi: { e: 'half', b: [-0.03, 0], m: 'frown' }, nguong: { e: 'closed', b: [0.05, 0], m: 'wavy', blush: 1, sweat: 1 } });

function inkify(st, ch, spec) {
  const k0 = spec, FAC0 = k0.facet ?? st.inkFacet, MIK = k0.miko ?? st.inkMiko ?? (!FAC0 && !!E.style?.inkMiko), SKIN = k0.skin || (MIK ? '#ebb48e' : FAC0 ? '#efc6a6' : SKIN0), SKIN2 = k0.skin ? dark(k0.skin) : MIK ? '#c4846e' : FAC0 ? '#c98f80' : SKIN20, layers = {}, R0 = (ch.parts.skull?.geometry?.parameters?.radius ?? 0.27) * (ch.parts.skull?.scale?.x ?? 1);
  const F = { expr: 'neutral', talk: 0, t: 0, look: [0, 0], blink: 0 };
  // keys: expr / look may be a list [[t, value], …]; blink, hair sway and the little head pop on a new face come from t alone (any frame can be drawn first)
  ch.ink = (o) => { Object.assign(F, o); const t = F.t, sd = spec.seed || (ch.id % 11) + 1; const K = (a) => { let i = 0; while (i + 1 < a.length && t >= a[i + 1][0]) i++; return i; };
    if (Array.isArray(o.expr)) { const i = K(o.expr); F.expr = o.expr[i][1]; F.pop = i ? t - o.expr[i][0] : 9; } else F.pop = 9;
    if (o.look && Array.isArray(o.look[0])) { const i = K(o.look), a = o.look[Math.max(0, i - 1)][1], b = o.look[i][1], k = clamp((t - o.look[i][0]) / 0.1); const e = k * k * (3 - 2 * k); F.look = i ? [lerp(a[0], b[0], e), lerp(a[1], b[1], e)] : b; }
    const per = 2.7 + sd % 5 * 0.37, u = (t + sd * 1.3) % per; F.blink = spec.noBlink ? 0 : o.blinkK ?? (u < 0.1 ? 1 : 0);
    const mo = ch.userData.inkMo || ch.userData.mo, sp = mo?.v || 0; hairSway.x = Math.sin(t * 1.7 + sd) * 0.5 + (sp > 0.05 ? Math.sin((mo.phase || t * 6) * 2 + 0.6) * Math.min(1.2, sp) : 0);
    F.talk = typeof o.say === 'object' ? (o.say.some(([a, b]) => t >= a && t < b) ? 0.35 + 0.6 * Math.abs(Math.sin(t * 8.3) * Math.sin(t * 3.1 + 1)) : 0) : (o.talk || 0); };
  const names = ['back', 'legs', 'torso', 'head', 'armA', 'armB'];
  for (const n of names) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: true, fog: false, toneMapped: spec.toneMapped ?? !spec.nv2, premultipliedAlpha: false })); mesh.userData.noDepth = true; mesh.userData.dynamic = true; mesh.castShadow = mesh.receiveShadow = false; mesh.frustumCulled = false; st.scene.add(mesh); layers[n] = { cv, tex, mesh }; }
  const hairSway = { x: 0, v: 0 };
  function draw() {
    for (let q = ch; q; q = q.parent) if (!q.visible) { for (const n of names) layers[n].mesh.visible = false; return; }
    const cam = st.camera; cam.updateMatrixWorld(); ch.updateMatrixWorld(true);
    const VM = cam.matrixWorldInverse, H = E.H * E.PX, W = E.W * E.PX, f = (H / 2) / Math.tan(cam.fov * D / 2), cx = W / 2, cy = H / 2;
    const P3 = (w) => { const v = w.clone().applyMatrix4(VM); const z = Math.max(0.05, -v.z); return { x: cx + f * v.x / z, y: cy - f * v.y / z, z, s: f / z }; };
    const J = ch.joints(), k = J.k, pe = P3(J.pelvis), root = P3(ch.getWorldPosition(V())); const eyes = !ch.parts.head.visible, px = eyes ? Math.max(1, (P3(J.L.wr).s + P3(J.R.wr).s) / 2) * k * 0.8 : pe.s * k;   // eyes: T.pov, seen through this person: only the two arms are drawn
      // pixels per metre at the body
    const iw = Math.max(1.6 * H / 1080, 0.0118 * px), thin = iw * 0.62;
    const head = ch.parts.head, hm = head.matrixWorld.clone().premultiply(VM), hq = new THREE.Quaternion(), hp = V(), hs = V(); hm.decompose(hp, hq, hs); const hc = P3(J.head), headUp = V(0, 1, 0).applyQuaternion(hq);
    const R = R0 * hs.y * hc.s, HC = { x: hc.x + headUp.x * 0 , y: hc.y };
    { const off = (ch.parts.skull || head).getWorldPosition(V()).sub(J.neck), L = off.length() || 1; const c = P3(J.neck.clone().add(off.multiplyScalar(R0 * hs.y * 0.85 / L))); HC.x = c.x; HC.y = c.y; }   // a pen head sits low, on the shoulders
    // a point of the head: lon (0 = face, + = the character's left), lat, radius factor → screen, n = how much it faces the viewer
    const hpt = (lon, lat, r = 1) => { const a = lon * D, b = lat * D, v = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).applyQuaternion(hq); return { x: HC.x + v.x * R * r, y: HC.y - v.y * R * r, n: v.z }; };
    const NV = spec.nv2 || null, FAC = k0.facet ?? st.inkFacet; let skullPath = null, noseLate = null;   // 4.9 trial: angular, planar head (học nét Miko) instead of the round one
    const jobs = {}; const bb = {}; const job = (n, fn, pts, pad) => { (jobs[n] ??= []).push(fn); const b = bb[n] ??= [1e9, 1e9, -1e9, -1e9]; for (const p of pts) { b[0] = Math.min(b[0], p.x - pad); b[1] = Math.min(b[1], p.y - pad); b[2] = Math.max(b[2], p.x + pad); b[3] = Math.max(b[3], p.y + pad); } };
    // ---- a limb: one smooth pen stroke through its joints
    const path = (g, p, rnd) => { g.beginPath(); g.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(b.x - a.x, b.y - a.y), lc = Math.hypot(c.x - b.x, c.y - b.y), q = Math.min(rnd, la * 0.5, lc * 0.5); const A = { x: b.x + (a.x - b.x) / (la || 1) * q, y: b.y + (a.y - b.y) / (la || 1) * q }, C = { x: b.x + (c.x - b.x) / (lc || 1) * q, y: b.y + (c.y - b.y) / (lc || 1) * q }; g.lineTo(A.x, A.y); g.quadraticCurveTo(b.x, b.y, C.x, C.y); } const e = p[p.length - 1]; g.lineTo(e.x, e.y); };
    const DK = (d) => MIK ? mixc(d, '#6a5a9a', 0.28) : d;   // 4.9 P7 (Miko): the shadow side of arms, legs and cloth leans cool violet, like the face
    const limb = (g, p, w, c, o = {}) => { g.lineJoin = 'round'; g.lineCap = o.cap || 'round'; path(g, p, w * 0.85); if (o.ao) { g.save(); g.shadowColor = 'rgba(10,10,50,.55)'; g.shadowBlur = w * 0.3; g.strokeStyle = INK; g.lineWidth = w + iw * 0.6; g.stroke(); g.restore(); } g.strokeStyle = INK; g.lineWidth = w + iw * 2; g.stroke(); g.strokeStyle = DK(o.dark || dark(c)); g.lineWidth = w; g.stroke();
      g.save(); const off = w * 0.11; g.translate(-off, -off * 0.6); g.strokeStyle = c; g.lineWidth = w * 0.74; g.stroke(); g.restore();
      // 4.3.0 hem: a cut end of cloth (cap 'butt': shorts, trousers, straps) is closed by an ink line across it; o.hem: false for skin, o.hem0 closes the start too
      const close = (e, f) => { const l = Math.hypot(e.x - f.x, e.y - f.y) || 1, ux = (e.x - f.x) / l, uy = (e.y - f.y) / l, h = w / 2 + iw * 0.95, b = { x: e.x - ux * iw * 0.45, y: e.y - uy * iw * 0.45 }; g.beginPath(); g.moveTo(b.x - uy * h, b.y + ux * h); g.lineTo(b.x + uy * h, b.y - ux * h); g.strokeStyle = INK; g.lineWidth = iw * 1.15; g.lineCap = 'round'; g.stroke(); };
      if (p.length > 1 && (o.hem ?? o.cap === 'butt')) close(p[p.length - 1], p[p.length - 2]); if (p.length > 1 && o.hem0) close(p[0], p[1]); };
    const blob = (g, c, stroke = iw, col = INK) => { g.fillStyle = c; g.fill(); if (stroke) { g.strokeStyle = col; g.lineWidth = stroke; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } };
    const line = (g, pts, w, col) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    // ---- legs
    const lw = 0.145 * px * (k0.legW || 1), aw = 0.142 * px * (k0.armW || 1);
    const sides = ['L', 'R'].map(s => { const j = J[s]; return { s, sh: P3(j.sh), el: P3(j.el), wr: P3(j.wr), hp: P3(j.hp), kn: P3(j.kn), an: P3(j.an) }; });
    const cq = new THREE.Quaternion(); ch.parts.chest.matrixWorld.clone().premultiply(VM).decompose(V(), cq, V()); const cR = V(1, 0, 0).applyQuaternion(cq), cF = V(0, 0, 1).applyQuaternion(cq), cU = V(0, 1, 0).applyQuaternion(cq);
    // 4.3.0 sandals (k0.sandalStyle): 'toOng' dép tổ ong (thick sole, one wide moulded band over the forefoot full of little holes, heel strap),
    // 'kep' dép kẹp / tông (V strap from the toe post), 'quaiHau' dép quai hậu (wide instep strap + heel strap), 'quaiNgang' (old: one strap)
    const straps = (g, ss, c, heel, toe) => { const fx = toe.x - heel.x, fy = toe.y - heel.y, fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl, end = fl < 0.07 * px, at = (q, up = 0) => ({ x: lerp(heel.x, toe.x, q), y: lerp(heel.y, toe.y, q) - up * px }),
        band = (pts, w, col = c) => { line(g, pts, w + iw * 2, INK); line(g, pts, w, col); }, hole = mixc(INK, c, 0.5), hex = (x, y, r) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.5; k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fillStyle = hole; g.fill(); };
      if (end) {   // seen from the front or the back: an arch over the foot
        const m = at(0.55), w = 0.052 * px, arch = (q, up) => { const a = at(q, up); return [{ x: a.x - w, y: a.y + 0.014 * px }, { x: a.x, y: a.y - 0.016 * px }, { x: a.x + w, y: a.y + 0.014 * px }]; };
        if (ss === 'toOng') { const o = at(0.5, 0.012), rx = 0.058 * px, ry = 0.034 * px; g.beginPath(); g.ellipse(o.x, o.y, rx, ry, 0, Math.PI, 0); g.lineTo(o.x + rx, o.y + ry * 0.35); g.lineTo(o.x - rx, o.y + ry * 0.35); g.closePath(); blob(g, c, iw);   // the moulded upper seen from the front
          for (let i = -2; i <= 2; i++) for (const r of [0, 1]) if (!(r && Math.abs(i) === 2)) hex(o.x + (i + r * 0.5) * rx * 0.34, o.y - ry * (0.52 - r * 0.42) + Math.abs(i) * ry * 0.1, 0.0058 * px); }
        else if (ss === 'kep') { const a = at(0.7, 0.02); for (const s2 of [-1, 1]) band([a, { x: a.x + s2 * w, y: a.y + 0.03 * px }], 0.018 * px); }
        else band(arch(0.6, 0), (ss === 'quaiHau' ? 0.04 : 0.034) * px);
        return; }
      const nx = uy > 0 ? uy : -uy, ny = uy > 0 ? -ux : ux;   // across the foot, pointing up on screen
      if (ss === 'toOng') { band([at(0.32, 0.01), at(0.08, 0.028), at(-0.08, 0.008)], 0.02 * px); const A = at(0.3, 0.006), B = at(1.0, 0.004); limb(g, [A, B], 0.1 * px, c, { cap: 'butt', hem0: true });
        for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) { const q = (i + 0.5 + (j & 1) * 0.5) / 5.6, x = lerp(A.x, B.x, q) + nx * j * 0.024 * px, y = lerp(A.y, B.y, q) + ny * j * 0.024 * px; hex(x, y, 0.0062 * px); } }
      else if (ss === 'kep') band([at(0.8, 0.03), at(0.62, 0.012), at(0.42, -0.02)], 0.02 * px);
      else if (ss === 'quaiHau') { band([at(0.3, -0.018), at(0.08, 0.025), at(-0.06, 0.012)], 0.018 * px); const c0 = at(0.58); band([{ x: c0.x - nx * 0.048 * px, y: c0.y - ny * 0.048 * px }, { x: c0.x + nx * 0.03 * px, y: c0.y + ny * 0.03 * px }], 0.042 * px); }
      else { const c0 = at(0.62), w = 0.045 * px; band([{ x: c0.x - nx * w, y: c0.y - ny * w }, { x: c0.x + nx * w, y: c0.y + ny * w }], 0.034 * px - iw * 0.4); } };
    if (NV) { draw2D({ J, k, px, pe, f, cx, cy, W, H, cam, sides, cq, hq, hc, headUp, eyes, P3, VM, layers, bb, job, jobs }); return; }
    const fq = new THREE.Quaternion(); const legOrder = [...sides].sort((a, b) => b.kn.z - a.kn.z);
    for (const j of legOrder) { const shoe = k0.shoe, ft = ch.parts.feet[j.s], fm = ft.matrixWorld.clone().premultiply(VM); fm.decompose(V(), fq, V()); const fd = V(0, 0, 1).applyQuaternion(fq), toe = { x: j.an.x + fd.x * 0.13 * px, y: j.an.y - fd.y * 0.13 * px + 0.03 * px }, heel = { x: j.an.x - fd.x * 0.03 * px, y: j.an.y + fd.y * 0.03 * px + 0.02 * px };
      if (ch.userData.lying) {   // 4.9 lying on the back, seen from above: the foot falls outward from the ankle, in one piece with the leg, the sandal right under it
        const ux = j.an.x - j.kn.x, uy = j.an.y - j.kn.y, ul = Math.hypot(ux, uy) || 1, vx = ux / ul, vy = uy / ul; let sx = -vy, sy = vx; if (sx * (j.an.x - pe.x) + sy * (j.an.y - pe.y) < 0) { sx = -sx; sy = -sy; }
        const dx = vx * 0.6 + sx * 0.8, dy = vy * 0.6 + sy * 0.8, dl = Math.hypot(dx, dy); heel.x = j.an.x + vx * 0.015 * px; heel.y = j.an.y + vy * 0.015 * px; toe.x = heel.x + dx / dl * 0.12 * px; toe.y = heel.y + dy / dl * 0.12 * px; }
      job('legs', (g) => { const LY = ch.userData.lying, sd = k0.sandal, ss = k0.sandalStyle || 'quaiNgang', so = LY ? 0 : ss === 'toOng' ? 0.032 : 0.018;   /* 4.9 lying: the sole is behind the foot, not below it on screen */ if (sd) limb(g, [{ x: heel.x, y: heel.y + so * px }, { x: toe.x, y: toe.y + so * px }], (ss === 'toOng' ? 0.112 : 0.1) * px, sd, { hem: false }); limb(g, [heel, toe], sd ? 0.09 * px : 0.105 * px, shoe || SKIN, { dark: shoe ? dark(shoe) : SKIN2 });
        if (sd) straps(g, ss, sd, heel, toe); const hip = { x: lerp(j.hp.x, pe.x, 0.12), y: j.hp.y }, an = { x: j.an.x, y: j.an.y - 0.02 * px };
        if (k0.bare || k0.shorts) { limb(g, [hip, j.kn, LY ? { x: lerp(an.x, heel.x, 0.6), y: lerp(an.y, heel.y, 0.6) } : an], lw * 0.68, SKIN, { dark: SKIN2, cap: LY ? 'round' : 'butt', hem: false }); if (k0.shorts) limb(g, [hip, { x: lerp(hip.x, j.kn.x, 0.75), y: lerp(hip.y, j.kn.y, 0.75) }], lw * 1.08, k0.legs, { cap: 'butt' }); } else { limb(g, [hip, j.kn, an], lw, k0.legs, { cap: 'butt' }); if (k0.legSide) { const o = Math.sign(j.hp.x - pe.x) * lw * 0.33 * Math.min(1, Math.abs(j.hp.x - pe.x) / (0.04 * px)); line(g, [0.1, 1, 1.93].map(q => { const p = alongLeg(j, q); return { x: p.x + o, y: p.y }; }), lw * 0.13, k0.legSide); } if (k0.legPat) for (let i = 0; i < 12; i++) { const q = alongLeg(j, 0.15 + i * 0.145), o = Math.sin(i * 2.4 + j.s.charCodeAt(0)) * lw * 0.28, r0 = 0.0115 * px; g.fillStyle = k0.legPat; for (let m = 0; m < 5; m++) { g.beginPath(); g.arc(q.x + o + Math.cos(m * 1.257 + i) * r0, q.y + Math.sin(m * 1.257 + i) * r0, r0 * 0.72, 0, 7); g.fill(); } g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(q.x + o, q.y, r0 * 0.5, 0, 7); g.fill(); } }
        k0.legDeco?.({ g, j, side: j.s, hip, an, toe, heel, alongLeg, px, lw, iw, thin, line, blob, INK, SKIN, t: F.t }); }, [j.hp, j.kn, j.an, toe, heel], lw); }   // 4.2.0 legDeco: marks on the skin, mud, welts
    const inkFlower = (g, X, Y, r0, c, i) => { g.fillStyle = c; for (let m = 0; m < 5; m++) { g.beginPath(); g.arc(X + Math.cos(m * 1.257 + i) * r0, Y + Math.sin(m * 1.257 + i) * r0, r0 * 0.72, 0, 7); g.fill(); } g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(X, Y, r0 * 0.5, 0, 7); g.fill(); };
    const alongLeg = (j, t) => t <= 1 ? { x: lerp(j.hp.x, j.kn.x, t), y: lerp(j.hp.y, j.kn.y, t) } : { x: lerp(j.kn.x, j.an.x, t - 1), y: lerp(j.kn.y, j.an.y, t - 1) };
    // ---- torso: the outline of a soft cylinder, so it stays right from every side
    const n3 = P3(J.neck), hem = k0.hem ?? 0.02, X = J.L.sh.distanceTo(J.R.sh) / 2 / k * 0.89 * (k0.chest || 1), Z = X * 0.7;
    const ax = { x: pe.x - n3.x, y: pe.y - n3.y }, al = Math.hypot(ax.x, ax.y) || 1, nx = { x: -ax.y / al, y: ax.x / al };
    const ring = (t, w, d) => { const c = { x: lerp(n3.x, pe.x, t), y: lerp(n3.y, pe.y, t) }, hw = Math.hypot((cR.x * nx.x - cR.y * nx.y) * w, (cF.x * nx.x - cF.y * nx.y) * d) * px; return { c, hw, w, d }; };
    const rows = [ring(0.03, X * 0.8, Z * 0.8), ring(0.16, X * 1.0, Z), ring(0.55, X * 0.94 * (k0.waist || 1), Z * 0.95 * (k0.waist || 1)), ring(1 + hem * 0.6, X * (k0.hemW || 1.0), Z), ring(1.1 + hem, X * (k0.hemW || 1.0) * 1.01, Z)];
    const E0 = (r, s) => ({ x: r.c.x - nx.x * s * r.hw, y: r.c.y - nx.y * s * r.hw });
    const tor = (g) => { g.beginPath(); const a = rows.map(r => E0(r, -1)), b = rows.map(r => E0(r, 1)).reverse(), p = [...a, ...b]; g.moveTo((p[0].x + p[p.length - 1].x) / 2, (p[0].y + p[p.length - 1].y) / 2); p.forEach((q, i) => { const n = p[(i + 1) % p.length]; g.quadraticCurveTo(q.x, q.y, (q.x + n.x) / 2, (q.y + n.y) / 2); }); g.closePath(); };
    // u: -1..1 around the front, t: 0 neck .. 1 hem → a point on the cloth; null when it has turned away
    const cloth = (u, t) => { let i = 0; const ts = [0.03, 0.16, 0.55, 1, 1.1 + hem]; while (i < 3 && t > ts[i + 1]) i++; const kk = clamp((t - ts[i]) / (ts[i + 1] - ts[i])), w = lerp(rows[i].w, rows[i + 1].w, kk), d = lerp(rows[i].d, rows[i + 1].d, kk); const ang = u * 90 * D, lx = Math.sin(ang) * w, lz = Math.cos(ang) * d; const n = cR.z * Math.sin(ang) + cF.z * Math.cos(ang); const c = { x: lerp(n3.x, pe.x, t), y: lerp(n3.y, pe.y, t) }; return { x: c.x + (cR.x * lx + cF.x * lz) * px, y: c.y - (cR.y * lx + cF.y * lz) * px, n }; };
    const seam = (g, pts, w = thin, col = INK) => { let run = []; for (const [u, t] of pts) { const p = cloth(u, t); if (p.n > 0.04) run.push(p); else { if (run.length > 1) line(g, run, w, col); run = []; } } if (run.length > 1) line(g, run, w, col); };
    const patch = (g, pts, c, w = thin) => { const q = pts.map(([u, t]) => cloth(u, t)); if (q.filter(p => p.n > 0.02).length < q.length * 0.6) return; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); blob(g, c, w); };
    const skirt = k0.skirt, gown = skirt || k0.panels;
    if (gown) { const l = sides.map(j => alongLeg(j, Math.min(1.9, gown.len))).sort((p, q) => p.x - q.x), w0 = Math.hypot(cR.x * X, cF.x * Z) * px, wb = skirt ? Math.max(w0 * skirt.w - Math.abs(l[0].x - l[1].x) / 2, lw * 0.75) : lw * 0.12, c = gown.c, [A, B] = l;
      const sk = (g) => { g.beginPath(); g.moveTo(pe.x - w0 * 0.98, pe.y - 0.04 * px); g.quadraticCurveTo(A.x - wb * 0.95, lerp(pe.y, A.y, 0.5), A.x - wb, A.y); g.quadraticCurveTo((A.x + B.x) / 2, Math.max(A.y, B.y) + 0.035 * px, B.x + wb, B.y); g.quadraticCurveTo(B.x + wb * 0.95, lerp(pe.y, B.y, 0.5), pe.x + w0 * 0.98, pe.y - 0.04 * px); g.closePath(); };
      job('legs', (g) => { sk(g); blob(g, dark(c), iw * 2); g.save(); sk(g); g.clip(); g.translate(-0.05 * px, -0.01 * px); sk(g); g.fillStyle = c; g.fill(); g.restore(); for (const u of skirt && !skirt.coat ? [0.28, 0.55, 0.78] : [0.5]) line(g, [{ x: lerp(pe.x - w0 * 0.8, pe.x + w0 * 0.8, u), y: pe.y + 0.1 * px }, { x: lerp(A.x - wb * 0.85, B.x + wb * 0.85, u), y: lerp(A.y, B.y, u) - 0.02 * px }], thin, INK); sk(g); g.strokeStyle = INK; g.lineWidth = iw; g.stroke(); }, [pe, A, B], wb + 0.12 * px); }
    job('torso', (g) => { tor(g); blob(g, dark(k0.top), iw * 2); g.save(); tor(g); g.clip(); g.translate(-0.045 * px, -0.01 * px); tor(g); g.fillStyle = k0.top; g.fill(); g.restore();
      g.save(); tor(g); g.clip(); k0.cloth?.({ g, px, seam, patch, cloth, line, thin, INK, light, dark, cR, cF, rows, E0, blob }); k0.bodyFx?.({ g, px, seam, patch, cloth, line, thin, INK, blob, t: F.t });
      const gr = g.createRadialGradient(n3.x, n3.y - 0.03 * px, 0.04 * px, n3.x, n3.y, 0.2 * px); gr.addColorStop(0, 'rgba(12,14,70,.5)'); gr.addColorStop(1, 'rgba(12,14,70,0)'); g.fillStyle = gr; g.fillRect(n3.x - px, n3.y - px, 2 * px, 2 * px); g.restore(); tor(g); g.strokeStyle = INK; g.lineWidth = iw; g.lineJoin = 'round'; g.stroke(); if (k0.panels) { const e = rows[4], A = E0(e, -1), B = E0(e, 1), q = (u) => ({ x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u) }), w = iw * 4.2, d = iw * 1.1 / Math.max(1, Math.hypot(A.x - B.x, A.y - B.y)); g.lineCap = 'butt'; for (const [u, v, c] of [[d * 1.6, 0.86, k0.top], [0.85, 1 - d * 1.6, dark(k0.top)]]) { const L = A.x < B.x ? [q(u), q(v)] : [q(1 - u), q(1 - v)]; g.beginPath(); g.moveTo(L[0].x, L[0].y); g.lineTo(L[1].x, L[1].y); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }   // áo dài: one cloth from the neck to the shins
      if (k0.bag) seam(g, [[-0.9, 0.05], [-0.4, 0.35], [0.2, 0.7], [0.8, 1.02]], 0.035 * px, k0.bag); k0.collar?.({ g, px, seam, patch, cloth, line, thin, INK, light, dark, blob, cF }); }, rows.flatMap(r => [E0(r, -1), E0(r, 1)]), 0.1 * px);
    // ---- arms
    const armZ = {}; const order = [...sides].sort((a, b) => b.wr.z - a.wr.z);
    // a soft arm: a round tube that bends through the elbow
    const soft = (p, n = 26) => { const [a, b, c] = p, L = (u, v) => Math.hypot(u.x - v.x, u.y - v.y) || 1, la = L(a, b), lc = L(b, c), q = 0.42 * Math.min(la, lc), A = { x: b.x + (a.x - b.x) / la * q, y: b.y + (a.y - b.y) / la * q }, C = { x: b.x + (c.x - b.x) / lc * q, y: b.y + (c.y - b.y) / lc * q }, out = [];
      const m = Math.max(2, Math.round(n * (la - q) / (la + lc))), e = Math.max(2, Math.round(n * (lc - q) / (la + lc))); for (let i = 0; i < m; i++) out.push({ x: lerp(a.x, A.x, i / m), y: lerp(a.y, A.y, i / m) }); for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u; out.push({ x: v * v * A.x + 2 * u * v * b.x + u * u * C.x, y: v * v * A.y + 2 * u * v * b.y + u * u * C.y }); } for (let i = 1; i <= e; i++) out.push({ x: lerp(C.x, c.x, i / e), y: lerp(C.y, c.y, i / e) });
      let s = 0; out.forEach((o, i) => { if (i) s += L(o, out[i - 1]); o.s = s; }); out.forEach((o, i) => { const u = out[Math.max(0, i - 1)], v = out[Math.min(out.length - 1, i + 1)], l = L(u, v); o.k = o.s / s; o.nx = -(v.y - u.y) / l; o.ny = (v.x - u.x) / l; }); return out; };
    // w: half widths at [share of the arm, half width]; the part from k0 to k1 is drawn
    const sleeve = (g, pts, w, ka, kb, c, o = {}) => { const W = (k) => { let i = 0; while (i < w.length - 2 && k > w[i + 1][0]) i++; const u = clamp((k - w[i][0]) / (w[i + 1][0] - w[i][0])); return lerp(w[i][1], w[i + 1][1], u * u * (3 - 2 * u)); }, q = pts.filter(p => p.k >= ka && p.k <= kb); if (q.length < 3) return;
      const shp = () => { g.beginPath(); q.forEach((p, i) => { const r = W(p.k); i ? g.lineTo(p.x + p.nx * r, p.y + p.ny * r) : g.moveTo(p.x + p.nx * r, p.y + p.ny * r); }); const e = q[q.length - 1], re = W(e.k), f = q[q.length - 2], el = Math.hypot(e.x - f.x, e.y - f.y) || 1, bu = o.bulge ?? 0.25; g.quadraticCurveTo(e.x + (e.x - f.x) / el * re * bu, e.y + (e.y - f.y) / el * re * bu, e.x - e.nx * re, e.y - e.ny * re); for (let i = q.length - 2; i >= 0; i--) { const p = q[i], r = W(p.k); g.lineTo(p.x - p.nx * r, p.y - p.ny * r); } const s = q[0], rs = W(s.k), a0 = Math.atan2(-s.ny, -s.nx); g.arc(s.x, s.y, rs, a0, a0 + Math.PI, true); g.closePath(); };
      g.lineJoin = g.lineCap = 'round'; shp(); if (o.ao) { g.save(); g.shadowColor = 'rgba(10,10,50,.5)'; g.shadowBlur = aw * 0.3; g.strokeStyle = INK; g.lineWidth = iw; g.stroke(); g.restore(); } g.save(); if (o.melt) { g.beginPath(); g.rect(o.melt.x - 4 * px, o.melt.y - 4 * px, 8 * px, 8 * px); g.arc(o.melt.x, o.melt.y, o.melt.r, 0, 7); g.clip('evenodd'); shp(); } g.strokeStyle = INK; g.lineWidth = iw * 2; g.stroke(); g.restore(); shp(); g.fillStyle = DK(o.dark || dark(c)); g.fill(); g.save(); g.clip(); g.translate(-aw * 0.13, -aw * 0.03); shp(); g.fillStyle = c; g.fill(); g.restore();
      if (o.deco) { g.save(); shp(); g.clip(); const [kd, dc] = o.deco, at = (k) => q.reduce((m, p) => (Math.abs(p.k - k) < Math.abs(m.k - k) ? p : m)); if (kd === 'flowers') for (let i = 0; i < 9; i++) { const k = 0.02 + i * 0.105; if (k > kb) break; const p = at(k), u = [0.45, -0.5, 0.1][i % 3] * W(k); inkFlower(g, p.x + p.nx * u, p.y + p.ny * u, 0.0125 * px, dc, i); } else if (kd === 'dots') for (let i = 0; i < 12; i++) for (const u of [-0.6, 0, 0.6]) { const p = at(Math.min(kb, i * 0.06)), e = (u + (i % 2) * 0.3) * W(p.k); g.beginPath(); g.arc(p.x + p.nx * e, p.y + p.ny * e, 0.011 * px, 0, 7); g.fillStyle = dc; g.fill(); } else { for (let k = 0.02; kd === 'checks' && k < kb; k += 0.11) { const p = at(k), e = W(k); line(g, [{ x: p.x + p.nx * e, y: p.y + p.ny * e }, { x: p.x - p.nx * e, y: p.y - p.ny * e }], 0.018 * px, dc); } for (const u of [-0.5, 0.15, 0.75]) line(g, q.map(p => ({ x: p.x + p.nx * u * W(p.k), y: p.y + p.ny * u * W(p.k) })), kd === 'checks' ? 0.014 * px : thin * 0.9, dc); } g.restore(); } };
    // the hand is a ball with a tiny thumb; short round fingers grow out of it only to point, wave or count (weights, so nothing pops)
    const HANDS = { point: { pt: 1 }, open: { fan: 1 }, thumbsUp: { up: 1 }, peace: { two: 1 }, count1: { pt: 1 }, count2: { two: 1 }, count3: { fan: 1, all: 1, n: 3 }, count4: { fan: 1, all: 1, n: 4 }, count5: { fan: 1, all: 1, n: 5 } };
    const ballHand = (g, o) => { const { x, y, a0, sg, r, tw, w } = o, nub = (ang, dist, wd, k) => { if (k < 0.02) return; const l = lerp(0.35, dist - wd / 2, k) * r, p = [{ x, y }, { x: x + Math.cos(ang) * l, y: y + Math.sin(ang) * l }]; list.push([p, wd * r]); }, list = [], A = (deg) => a0 + sg * deg * D;
      [-40, -13, 13, 38].forEach((v, i) => nub(A(v), 1.62 - Math.abs(i - 1.5) * 0.1, 0.56, w.n && i >= w.n - (w.n === 5 ? 1 : 0) ? 0 : w.fan)); nub(A(30), 2.0, 0.54, w.pt); [-6, -30, -54].forEach(v => nub(A(v), 1.28, 0.5, w.pt * (1 - w.fan) * (1 - w.two)));   /* 4.2.0: index from the thumb side, three curled fingers on the other side (never reads as the middle finger) */ nub(A(-17), 1.95, 0.52, w.two); nub(A(17), 1.95, 0.52, w.two);
      nub(A(lerp(58, 82, w.fan)), lerp(1.2, 1.48, w.fan), 0.54, Math.max(tw, w.pt || 0) * (1 - w.up) * (w.n && w.n < 5 ? 1 - w.fan : 1)); nub(-Math.PI / 2, 1.85, 0.58, w.up);
      const ng = (rr) => { g.beginPath(); if (!FAC) { g.arc(x, y, rr, 0, 7); return; } for (let i = 0; i < 7; i++) { const a = a0 + 0.2 + i * 2 * Math.PI / 7, q = i % 2 ? 0.9 : 1; g.lineTo(x + Math.cos(a) * rr * q * 1.05, y + Math.sin(a) * rr * q * 1.05); } g.closePath(); };   // 4.9 facet: an angular fist
      for (const [p, wd] of list) line(g, p, wd + iw * 2, INK); ng(r); blob(g, SKIN, iw); for (const [p, wd] of list) line(g, p, wd, SKIN);
      g.save(); ng(r - iw / 2); g.clip(); g.beginPath(); g.arc(x - r * 0.2, y - r * 0.16, r * 0.98, 0, 7); g.rect(x + 2 * r, y - 2 * r, -4 * r, 4 * r); g.globalAlpha = 0.75; g.fillStyle = SKIN2; g.fill('evenodd'); g.restore();
      const ta = 1 - Math.max(w.fan, w.two, w.pt || 0); /* 4.2.0: no knuckle lines beside a lone finger (it read as the middle finger) */ if (ta > 0.05) { g.globalAlpha = ta; const ux = Math.cos(a0), uy = Math.sin(a0); for (const q of [-0.28, 0.28]) { const a = { x: x + ux * r * 0.93 - uy * r * q, y: y + uy * r * 0.93 + ux * r * q }; line(g, [a, { x: a.x - ux * r * 0.42, y: a.y - uy * r * 0.42 }], thin, INK); } g.globalAlpha = 1; } };
    order.forEach((j, i) => { const n = i ? 'armB' : 'armA', behind = (j.wr.z + j.el.z) / 2 > pe.z + 0.16 * k || (Math.abs(cR.z) > 0.55 && j.sh.z > n3.z + 0.05); armZ[n] = behind ? 'behind' : 'front';
      const inx = { x: lerp(j.sh.x, n3.x, 0.1), y: j.sh.y + 0.03 * px }, mid = { x: (n3.x + pe.x) / 2, y: (n3.y + pe.y) / 2 }; let el = { x: j.el.x, y: j.el.y }; if (eyes) { inx.x = lerp(cx, j.wr.x, 2.1); inx.y = H * 1.25; el = { x: lerp(inx.x, j.wr.x, 0.55), y: lerp(inx.y, j.wr.y, 0.45) }; }
      { const vx = j.wr.x - inx.x, vy = j.wr.y - inx.y, vl = Math.hypot(vx, vy) || 1, nx0 = -vy / vl, ny0 = vx / vl, dd = nx0 * (el.x - mid.x) + ny0 * (el.y - mid.y), s = clamp(dd / (0.05 * px), -1, 1), bend = ((el.x - inx.x) * nx0 + (el.y - inx.y) * ny0) * Math.sign(s), add = clamp(0.032 * px - bend, 0, 0.032 * px) * clamp(vl / (0.3 * px)) * clamp((bend + 0.03 * px) / (0.02 * px)); el = { x: el.x + nx0 * s * add, y: el.y + ny0 * s * add }; }   // nobody's arm hangs like a ruler
      const dx = j.wr.x - el.x, dy = j.wr.y - el.y, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, hr = 0.063 * px * (k0.handW || 1), hand = { x: j.wr.x + ux * hr * 0.75, y: j.wr.y + uy * hr * 0.75 }, short = k0.sleeve === 'short', pts = soft([inx, el, j.wr]), ua = Math.hypot(el.x - inx.x, el.y - inx.y) / (pts[pts.length - 1].s || 1), sc = k0.sleeveC || k0.top;
      const want = -uy * ((mid.x - j.wr.x) / px + cF.x * 0.9) + ux * ((mid.y - j.wr.y) / px - cF.y * 0.9), far = clamp(dl / (0.1 * px)), [ha, hb, hk] = ch.userData.hand?.[j.s] || ['relaxed', 'relaxed', 0], lift = clamp((el.y - j.wr.y) / (0.1 * px)), wOf = (m) => { const q = HANDS[m] || {}; return { fan: (q.fan || 0) * (q.all ? 1 : lift * far), pt: (q.pt || 0) * lerp(0.4, 1, far), up: q.up || 0, two: q.two || 0 }; }, wa = wOf(ha), wb = wOf(hb), w = Object.fromEntries(Object.keys(wa).map(q => [q, lerp(wa[q], wb[q], hk)])); w.n = HANDS[hk < 0.5 ? ha : hb]?.n;
      const ms = Math.sign(n3.x - inx.x) || 1, melt = !behind && (k0.sleeve === 'none' || (sc === k0.top && !k0.armhole)) && el.y > inx.y + 0.03 * px && Math.abs(cR.z) < 0.5 ? { x: inx.x + ms * aw * 0.42, y: inx.y - aw * 0.02, r: aw * 0.44 } : null;   // the sleeve grows out of the shirt: no ink line across the shoulder
      const hd = { x: hand.x, y: hand.y, a0: Math.atan2(uy, ux), sg: want >= 0 ? 1 : -1, r: hr, tw: clamp(Math.abs(want) / 0.12) * far, w };
      job(n, (g) => {
        if (k0.prop && j.s === (k0.propSide || 'L')) k0.prop({ g, hand, px, iw, thin, INK, ux, uy, blob, line, t: F.t, before: true });
        if (k0.sleeve === 'none') { sleeve(g, pts, [[0, aw * 0.34], [1, aw * 0.29]], 0, 1, SKIN, { dark: SKIN2, ao: !behind && !melt, melt }); k0.armDeco?.({ g, pts, side: j.s, px, aw, line, blob, INK, thin, t: F.t }); }
        else if (short) { sleeve(g, pts, [[0, aw * 0.32], [1, aw * 0.29]], 0, 1, SKIN, { dark: SKIN2, ao: !behind }); const kb = ua * (k0.sleeveK || 0.74); sleeve(g, pts, [[0, aw * 0.5], [kb * 0.5, aw * 0.53], [kb, aw * 0.57]], 0, kb, sc, { bulge: 0.5, melt, deco: k0.sleevePat }); }
        else { sleeve(g, pts, [[0, aw * 0.5], [1, aw * 0.48]], 0, 1, sc, { ao: !behind && !melt, bulge: 0.3, melt, deco: k0.sleevePat }); const c = pts[Math.floor(pts.length * 0.86)], r = aw * 0.48; line(g, [{ x: c.x + c.nx * r, y: c.y + c.ny * r }, { x: c.x + ux * r * 0.2, y: c.y + uy * r * 0.2 }, { x: c.x - c.nx * r, y: c.y - c.ny * r }], thin, INK); }
        ballHand(g, hd);
        if (k0.prop && j.s === (k0.propSide || 'L')) k0.prop({ g, hand, px, iw, thin, INK, ux, uy, blob, line, t: F.t });
      }, [inx, el, j.wr, hand, { x: hand.x + ux * hr * 2, y: hand.y + uy * hr * 2 }, { x: hand.x, y: hand.y - hr * 2 }], k0.prop && j.s === (k0.propSide || 'L') ? 0.32 * px : aw + iw * 3); });
    // ---- head
    const Rh = k0.hair.rr ?? 1.1; const up = Math.atan2(-headUp.y, headUp.x);
    const hairline = k0.hair.line;   // lon → lat
    const pieces = [];
    const cover = (g, hairline, rr, col, shade, extra) => { const pts = []; for (let a = -180; a <= 180; a += 3) { const p = hpt(a, hairline(a), rr > 1.11 ? rr - 0.04 : 1.02); pts.push({ ...p, a }); }
      // the visible run of the hairline, left to right on screen, closed over the top of the skull
      const vis = pts.filter(p => p.n > 0); if (vis.length < 3) { g.beginPath(); g.arc(HC.x, HC.y, R * rr, 0, 7); blob(g, col, iw); return; }
      let run = vis; if (vis[0].a === -180 && vis[vis.length - 1].a === 180 && vis.length < pts.length) { const gap = vis.findIndex((p, i) => i && p.a - vis[i - 1].a > 3); run = gap > 0 ? [...vis.slice(gap), ...vis.slice(0, gap)] : vis; }
      const a0 = Math.atan2(run[0].y - HC.y, run[0].x - HC.x), a1 = Math.atan2(run[run.length - 1].y - HC.y, run[run.length - 1].x - HC.x);
      const back = hq && V(0, 0, 1).applyQuaternion(hq).z < -0.2;
      g.beginPath(); run.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); const ccw = (() => { let d = a0 - a1; const t = ((up - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), e = ((a0 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return t > e; })(); if (FAC) { let d = a0 - a1; if (ccw) { while (d > 0) d -= 2 * Math.PI; } else { while (d < 0) d += 2 * Math.PI; } const n = Math.max(2, Math.ceil(Math.abs(d) / 0.3)); for (let i = 0; i <= n; i++) { const a = a1 + d * i / n; g.lineTo(HC.x + Math.cos(a) * R * rr, HC.y + Math.sin(a) * R * rr); } } else g.arc(HC.x, HC.y, R * rr, a1, a0, ccw); g.closePath(); blob(g, col, iw);
      g.save(); g.clip(); g.beginPath(); g.arc(HC.x - R * 0.16, HC.y - R * 0.1, R * 1.06, 0, 7); g.rect(HC.x + 3 * R, HC.y - 3 * R, -6 * R, 6 * R); g.fillStyle = shade; g.fill('evenodd'); if (extra) k0.hair.strands?.forEach(s => { const q = s.map(([a, b, r]) => hpt(a, b, r ?? 1.06)); if (q.every(p => p.n > 0.05)) line(g, q, thin, k0.hair.s); }); if (extra && k0.hair.hi) { const q = k0.hair.hi.map(([a, b]) => hpt(a, b, 1.05)); if (q.every(p => p.n > 0.1)) line(g, q, iw * 1.1, k0.hair.h); } g.restore(); };
    const scalp = (g) => { if (k0.hair.none) return; cover(g, hairline, Rh, k0.hair.c, k0.hair.d, true); if (k0.hair.bald && hpt(0, 50).n > 0.05) { const q = []; for (let a = 0; a < 360; a += 8) q.push(hpt(a, 46, 1.06)); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); blob(g, SKIN, iw * 0.8); } };
    const spike = (g, s) => { const [lon, lat, w, len, dlon = 0, dlat = 0] = s, wind = hairSway.x * 6; const a = hpt(lon - w, lat, 1.0), b = hpt(lon + w, lat, 1.0), m1 = hpt(lon - w * 0.45 + dlon * 0.5, lat + dlat * 0.5, lerp(1.08, len, 0.55)), m2 = hpt(lon + w * 0.75 + dlon * 0.5, lat + dlat * 0.5, lerp(1.08, len, 0.5)), tip = hpt(lon + dlon + wind, lat + dlat, len);
      const o0 = hpt(lon, lat, 0.88), dl0 = Math.hypot(tip.x - o0.x, tip.y - o0.y) || 1, bw = R * w * 0.0125, pxn = -(tip.y - o0.y) / dl0 * bw, pyn = (tip.x - o0.x) / dl0 * bw, ba = { x: o0.x + pxn, y: o0.y + pyn }, bb = { x: o0.x - pxn, y: o0.y - pyn }, q1 = { x: lerp(ba.x, tip.x, 0.5) + (ba.x - bb.x) * 0.14, y: lerp(ba.y, tip.y, 0.5) + (ba.y - bb.y) * 0.14 }, q2 = { x: lerp(bb.x, tip.x, 0.5) + (bb.x - ba.x) * 0.06, y: lerp(bb.y, tip.y, 0.5) + (bb.y - ba.y) * 0.06 };
      const shp = () => { g.beginPath(); g.moveTo(ba.x, ba.y); g.quadraticCurveTo(q1.x, q1.y, tip.x, tip.y); g.quadraticCurveTo(q2.x, q2.y, bb.x, bb.y); }; shp(); g.fillStyle = k0.hair.c; g.fill(); g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo(q2.x, q2.y, bb.x, bb.y); g.lineTo(lerp(ba.x, bb.x, 0.6), lerp(ba.y, bb.y, 0.6)); g.closePath(); g.fillStyle = k0.hair.d; g.fill(); shp(); g.strokeStyle = INK; g.lineWidth = iw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const spikes = (k0.hair.spikes || []).map(s => ({ s, n: hpt(s[0], s[1], 1).n }));
    const pad = [{ x: HC.x - R * 1.9, y: HC.y - R * 1.9 }, { x: HC.x + R * 1.9, y: HC.y + R * 1.9 }];
    const away = V(0, 0, 1).applyQuaternion(hq).z < -0.15, ul = Math.hypot(headUp.x, headUp.y) || 1, rtv = { x: headUp.y / ul, y: headUp.x / ul }, sdK = spec.seed || (ch.id % 11) + 1;
    // 4.3.0 hair motion. run 0..1.2 and the gait phase come from the motion helpers (userData.mo, kept by attach() before pose() clears it) or, when a
    // shot moves the body itself (A42.chaseRoi, put + walkPose3), from the legs: stride along the body and knee lift give strength and phase.
    const mot = (() => { const mo = ch.userData.inkMo; if (mo && (mo.v || mo.yawRate)) return { run: clamp((mo.v || 0) / 2.2, 0, 1.2), ph: mo.phase ?? F.t * 7, yr: clamp((mo.yawRate || 0) / 4, -1, 1) };
      const q = new THREE.Quaternion(); ch.getWorldQuaternion(q); const fw = V(0, 0, 1).applyQuaternion(q); fw.y = 0; if (fw.lengthSq() < 1e-6) return { run: 0, ph: 0, yr: 0 }; fw.normalize();
      const ll = J.L.hp.distanceTo(J.L.an) || 0.8, st = J.L.an.clone().sub(J.R.an).dot(fw) / ll, kl = (J.L.kn.y - J.R.kn.y) / ll * 1.6, a = Math.hypot(st, kl), fl0 = J.floor ?? Math.min(J.L.an.y, J.R.an.y);
      return { run: clamp((a - 0.18) / 0.55) * (Math.max(J.L.an.y, J.R.an.y) > fl0 + 0.05 * k ? 1 : 0.5), ph: Math.atan2(kl, st), yr: 0 }; })();
    // flow(k, i): screen offset of a hair point k (0 root .. 1 tip) of lock i: swings across a beat behind the steps, bobs twice per stride, streams back
    // against the run (toward the lens and up when running away). Tips of long hair move ≥ 0.25 R in a run.
    const flow = (k, i = 0) => { const w = Math.pow(clamp(k), 1.5), ph = mot.ph - 1.1 - i * 0.35, lat = (mot.run * 0.5 * Math.sin(ph) + 0.06 * Math.sin(F.t * 1.7 + sdK + i * 0.9) - mot.yr * 0.5) * w, bob = mot.run * 0.12 * (1 + Math.sin(2 * mot.ph - 1.4 - i * 0.3)) * w, sr = mot.run * 0.45 * w;
      return { x: (rtv.x * lat - cF.x * sr) * R, y: (rtv.y * lat + cF.y * sr - Math.max(0, -cF.z) * sr * 0.8 - bob) * R }; };
    const hbv = V(0, 0, -1).applyQuaternion(hq), hb = { x: hbv.x, y: -hbv.y, z: hbv.z };   // the back of the head on screen (z > 0: it faces the lens)
    function mikoSkull(g) { const d = R * 0.045;
      g.beginPath(); g.arc(HC.x + d, HC.y + d * 1.2, R + iw * 1.1, 0, 7); g.fillStyle = INK; g.fill();   // viền dày phía tối (dưới-phải), mỏng phía sáng
      g.beginPath(); g.arc(HC.x, HC.y, R, 0, 7); g.fillStyle = SKIN; g.fill(); g.lineWidth = iw * 1.3; g.strokeStyle = INK; g.stroke();
      g.save(); g.beginPath(); g.arc(HC.x, HC.y, R - iw * 0.6, 0, 7); g.clip(); g.filter = `blur(${Math.max(1, R * 0.05)}px)`;
      const ring = (ox, oy, rr, col, a) => { g.globalAlpha = a; g.beginPath(); g.arc(HC.x + ox * R, HC.y + oy * R, rr * R, 0, 7); g.rect(HC.x + 3 * R, HC.y - 3 * R, -6 * R, 6 * R); g.fillStyle = col; g.fill('evenodd'); };
      ring(-0.16, -0.14, 1.0, mixc(SKIN, '#c87868', 0.5), 0.75);   // tông trung
      ring(-0.36, -0.3, 1.04, mixc(SKIN, '#7e5a92', 0.55), 0.85);     // tông bóng ngả tím
      g.globalAlpha = 0.35; g.beginPath(); g.ellipse(HC.x + R * 0.55, HC.y + R * 0.72, R * 0.5, R * 0.16, -0.6, 0, 7); g.fillStyle = '#9fb0d8'; g.fill();   // phản quang lạnh dưới hàm
      g.globalAlpha = 0.55; g.lineWidth = R * 0.07; g.strokeStyle = '#fff4e6'; g.beginPath(); g.arc(HC.x, HC.y, R * 0.9, Math.PI * 1.05, Math.PI * 1.45); g.stroke();   // viền sáng mép trên-trái
      g.restore(); }
    const ctx = { cover, sway: hairSway.x, up: { x: headUp.x / ul, y: headUp.y / ul }, rt: rtv, hpt, line, blob, iw, thin, INK, R, HC, px, n3, dark, light, hq, cF, flow, mot, hb, t: F.t, seed: sdK, away };
    if (k0.hair.back && !away) job('back', (g) => k0.hair.back(g, ctx, false), [...pad, { x: n3.x, y: n3.y + 0.5 * px }], 0.1 * px);
    job('head', (g) => {
      spikes.filter(q => q.n <= 0.4).sort((a, b) => a.n - b.n).forEach(q => spike(g, q.s)); k0.hair.under?.(g, ctx);
      // neck + skull
      const pk = F.pop < 0.28 ? Math.sin(F.pop / 0.28 * Math.PI * 1.5) * Math.exp(-F.pop * 7) * 0.05 : 0; g.save(); g.translate(HC.x, HC.y + R); g.scale(1 - pk * 0.6, 1 + pk); g.translate(-HC.x, -HC.y - R); if (FAC) facetSkull(g); else if (MIK) mikoSkull(g); else { g.beginPath(); g.arc(HC.x, HC.y, R, 0, 7); blob(g, SKIN, iw * 2); g.save(); g.beginPath(); g.arc(HC.x, HC.y, R, 0, 7); g.clip(); const sh = g.createRadialGradient(HC.x - R * 0.25, HC.y - R * 0.25, R * 0.72, HC.x - R * 0.2, HC.y - R * 0.2, R * 1.3); sh.addColorStop(0, 'rgba(170,140,150,0)'); sh.addColorStop(1, 'rgba(170,140,150,.42)'); g.fillStyle = sh; g.fillRect(HC.x - R, HC.y - R, 2 * R, 2 * R); g.restore(); }
      if (!k0.faceless) { if (FAC && skullPath) { g.save(); skullPath(); g.clip(); face(g, ctx); g.restore(); } else face(g, ctx); } scalp(g); if (k0.hair.back && away) k0.hair.back(g, ctx, true); k0.hair.front?.(g, ctx); if (noseLate) { noseLate(); noseLate = null; }
      spikes.filter(q => q.n > 0.4 && q.s[1] < 40).sort((a, b) => a.n - b.n).forEach(q => spike(g, q.s)); if (!ch.userData.noHat) k0.hat?.(g, ctx); marks(g, ctx); k0.headFx?.(g, { ...ctx, R, HC, t: F.t, n3, hairAt: hairline }); g.restore();
    }, k0.hat ? [...pad, { x: HC.x, y: HC.y - R * 2.5 }, { x: HC.x, y: HC.y + R * 2.3 }] : k0.hair.back ? [...pad, { x: HC.x, y: HC.y + R * 2.3 }] : pad, iw * 2);
    // 4.9 facet head: a low-poly skull (brow, cheekbone, jaw corner, chin) projected with the head's rotation; silhouette = hull,
    // planes shaded by a light from upper-left-front in 3 tones (lit, mid, cool shadow) with softly blended edges, a wedge nose.
    function facetSkull(g) {
      const P = (lon, lat, r = 1) => { const a = lon * D, b = lat * D; return V(Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r, Math.cos(a) * Math.cos(b) * r).applyQuaternion(hq); };
      const sc = (v) => ({ x: HC.x + v.x * R, y: HC.y - v.y * R });
      const top = [0, 90, 1], cr = (l) => [l, 42, 1.0], br = (l) => [l, 4, Math.abs(l) > 100 ? 0.98 : 1.0], ck = (l) => [l, -26, Math.abs(l) > 70 ? 0.93 : 1.0], jw = (l) => (Math.abs(l) > 70 ? [l, -30, 0.9] : [l, -46, 0.97]), ch0 = (l) => [l, -62, l ? 0.97 : 0.98], bk = (l) => [l, -48, 0.8];
      const pt = (q) => P(q[0], q[1], q[2]);
      const patches = [];
      for (const s of [-1, 1]) patches.push(
        [top, cr(0), cr(s * 60)], [top, cr(s * 60), cr(s * 120)], [top, cr(s * 120), cr(180)],
        [cr(0), cr(s * 60), br(s * 40), br(0)], [cr(s * 60), cr(s * 120), br(s * 130), br(s * 80), br(s * 40)], [cr(s * 120), cr(180), br(180), br(s * 130)],
        [br(0), br(s * 40), ck(s * 50), jw(s * 55), ch0(s * 26), ch0(0)], [br(s * 40), br(s * 80), ck(s * 92), ck(s * 50)], [ck(s * 50), ck(s * 92), jw(s * 100), jw(s * 55)],
        [jw(s * 55), jw(s * 100), ch0(s * 26)], [br(s * 80), br(s * 130), bk(s * 140), jw(s * 100), ck(s * 92)], [br(s * 130), br(180), bk(180), bk(s * 140)],
        [[0, 22, 1.0], cr(0), br(0)], [[0, -27, 1.02], [0, -34, 1.045], [s * 14, -36, 1.0]], [[0, -38, 1.02], [0, -48, 1.04], [s * 18, -54, 0.99], ch0(0)]);   // profile: a low nose bump and a round chin, so the side view has a face
      const L = V(-0.55, 0.6, 0.58).normalize(), SH = mixc(SKIN, '#94709a', 0.42), MID = mixc(SKIN, '#d0907c', 0.32);
      const all = []; for (const pq of patches) for (const q of pq) all.push(sc(pt(q)));
      // hull → silhouette
      const hp = all.slice().sort((a, b) => a.x - b.x || a.y - b.y), cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], hi = [];
      for (const p of hp) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of hp.slice().reverse()) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      const hull = [...lo.slice(0, -1), ...hi.slice(0, -1)], path = () => { const n = hull.length, mid = (i) => { const a = hull[i % n], b = hull[(i + 1) % n]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }; g.beginPath(); const m0 = mid(n - 1); g.moveTo(m0.x, m0.y); for (let i = 0; i < n; i++) { const p = hull[i], m = mid(i), q = { x: lerp(p.x, m0.x, 0.35), y: lerp(p.y, m0.y, 0.35) }; g.lineTo(lerp(p.x, (hull[(i + n - 1) % n].x + p.x) / 2, 0.45), lerp(p.y, (hull[(i + n - 1) % n].y + p.y) / 2, 0.45)); g.quadraticCurveTo(p.x, p.y, lerp(p.x, m.x, 0.45), lerp(p.y, m.y, 0.45)); } g.closePath(); };   // soft corners: a hint of planes, not a gem
      skullPath = path; path(); g.lineJoin = 'round'; blob(g, SKIN, iw * 2);
      g.save(); path(); g.clip(); g.filter = `blur(${Math.max(1.5, R * 0.06).toFixed(1)}px)`;
      const vis = patches.map(pq => { const v = pq.map(pt), c = v.reduce((a, b) => a.clone().add(b), V(0, 0, 0)).multiplyScalar(1 / v.length), n = V(0, 0, 0);
          for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); }
          n.normalize(); if (n.dot(c) < 0) n.negate(); return { v, n }; }).filter(q => q.n.z > -0.05).sort((a, b) => a.n.z - b.n.z);
      for (const q of vis) { const b = q.n.dot(L); if (b > 0.12) continue; g.globalAlpha = b > -0.12 ? 0.5 : 0.85; g.fillStyle = b > -0.12 ? MID : SH; g.beginPath(); q.v.forEach((v, i) => { const p = sc(v); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.closePath(); g.fill(); }
      g.filter = 'none'; g.globalAlpha = 1;
      // rim light on the edge facing the light, under-chin shadow
      g.restore();
      // wedge nose: the bridge goes down toward the side away from the light, a short shade under it
      const turn = P(0, 0, 1).x, side = turn > 0 ? 1 : -1, nt = P(0, -21, 1.1);
      const inHull = (q) => { let o = false; for (let i = 0, j = hull.length - 1; i < hull.length; j = i++) { const A = hull[i], B = hull[j]; if ((A.y > q.y) !== (B.y > q.y) && q.x < (B.x - A.x) * (q.y - A.y) / (B.y - A.y) + A.x) o = !o; } return o; };
      const edgeX = (y) => { let best = null; for (let i = 0, j = hull.length - 1; i < hull.length; j = i++) { const A = hull[i], B = hull[j]; if ((A.y > y) !== (B.y > y)) { const x = A.x + (B.x - A.x) * (y - A.y) / (B.y - A.y); if (best === null || (x - best) * side > 0) best = x; } } return best; };
      const tip0 = sc(nt), prof = Math.abs(turn) > 0.72 && nt.z > -0.3, ex = prof ? edgeX(tip0.y) : null, base0 = sc(P(0, -21, 1.0)), dxn = ex !== null && (ex - base0.x) * side > 0 ? ex - base0.x - side * R * 0.02 : 0;   // cartoon rule: past ~45° the nose breaks the cheek line
      const sh = (q) => ({ x: q.x + dxn, y: q.y }), tip = sh(tip0), out = prof;
      if (Math.abs(turn) > 0.45 && !out && nt.z > 0) {   // 3/4: a thin line down the far side of the nose, round tip, nostril
        const a = sc(P(0, -17, 1.05)), t = sc(P(0, -22, 1.08)), b = sc(P(-side * 3, -24, 1.0)); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(t.x, t.y, b.x, b.y); g.strokeStyle = FACE; g.lineWidth = thin * 0.85; g.lineCap = 'round'; g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
      } else if (out) { noseLate = () => {   // turned: the nose sticks out past the outline (low bridge, round tip); drawn after the hair so a side lock cannot hide it
        const yA = sc(P(0, -4, 1)).y, yT = tip0.y, yB = sc(P(0, -28, 1)).y, eA = edgeX(yA) ?? tip0.x, eT = edgeX(yT) ?? tip0.x, eB = edgeX(yB) ?? tip0.x, pr = clamp((Math.abs(turn) - 0.72) / 0.25, 0.4, 1);   // drawn in screen space on the outline: a low, round nose
        const a = { x: eA - side * iw * 0.5, y: yA }, t = { x: eT + side * R * 0.12 * pr, y: yT + R * 0.02 }, b = { x: eB + side * R * 0.015, y: yB }, c = { x: eT - side * R * 0.12, y: yT };
        g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(lerp(a.x, t.x, 0.6), lerp(a.y, t.y, 0.35), t.x, t.y); g.quadraticCurveTo(lerp(t.x, b.x, 0.2), b.y, b.x, b.y); g.lineTo(c.x, c.y); g.closePath(); g.fillStyle = SKIN; g.fill();
        g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(lerp(a.x, t.x, 0.6), lerp(a.y, t.y, 0.35), t.x, t.y); g.quadraticCurveTo(lerp(t.x, b.x, 0.2), b.y, b.x, b.y); g.strokeStyle = INK; g.lineWidth = iw * 1.6; g.lineCap = g.lineJoin = 'round'; g.stroke();
        const w = { x: eT + side * R * 0.02, y: yT + R * 0.045 }; g.beginPath(); g.arc(w.x, w.y, R * 0.02, 0, 7); g.fillStyle = FACE; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1; };   // nostril
      } else if (nt.z > 0.25) { const un = sc(P(0, -27, 1.0));
        g.save(); g.filter = `blur(${Math.max(1, R * 0.03).toFixed(1)}px)`; g.globalAlpha = 0.45; g.fillStyle = SH; g.beginPath(); g.ellipse(un.x, un.y, R * 0.09, R * 0.035, 0, 0, 7); g.fill(); g.restore();   // soft shade under the nose
        const h1 = sc(P(side * 3, -15, 1.02)), h2 = sc(P(side * 8, -21, 1.03)), h3 = sc(P(side * 2, -24, 1.02)); g.beginPath(); g.moveTo(h1.x, h1.y); g.quadraticCurveTo(h2.x, h2.y, h3.x, h3.y);   // a small hook on the shade side
        g.strokeStyle = FACE; g.lineWidth = thin * 0.8; g.lineCap = 'round'; g.globalAlpha = 0.8; g.stroke(); g.globalAlpha = 1; }
    }
    function eyeXY(s) { return hpt(s * 22 + F.look[0] * 3, -4 + F.look[1] * 3); }
    function face(g) { const X = EXPR[F.expr] || EXPR.neutral, fl = thin * 1.12; const ux = { x: Math.cos(up + Math.PI / 2), y: Math.sin(up + Math.PI / 2) }, uy = { x: -Math.cos(up), y: -Math.sin(up) };   // head axes on screen: right, down
      for (const s of [-1, 1]) { const p = eyeXY(s); if (p.n < 0.12) continue; const sq = clamp(p.n * 1.15, 0.35, 1), er = R * 0.07, at = (x, y) => ({ x: p.x + ux.x * x * sq * R + uy.x * y * R, y: p.y + ux.y * x * sq * R + uy.y * y * R }), ell = (x, y, a, b) => { g.beginPath(); const c = at(x, y); g.ellipse(c.x, c.y, a * sq, b, up + Math.PI / 2, 0, 7); };
        const curve = (pts, w = fl, c = FACE) => { const q = pts.map(a => at(...a)); g.beginPath(); g.moveTo(q[0].x, q[0].y); if (q.length === 3) g.quadraticCurveTo(2 * q[1].x - (q[0].x + q[2].x) / 2, 2 * q[1].y - (q[0].y + q[2].y) / 2, q[2].x, q[2].y); else q.slice(1).forEach(a => g.lineTo(a.x, a.y)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
        const st0 = F.blink > 0.5 && !['happy', 'closed', 'squeeze'].includes(X.e) ? 'closed' : X.e, lash = () => { if (k0.lashes) { curve([[s * 0.115, -0.085], [s * 0.18, -0.12]], fl * 0.9); curve([[s * 0.12, -0.06], [s * 0.19, -0.07]], fl * 0.9); } };
        if (st0 === 'dot') { ell(0, 0, er, er * 1.42); g.fillStyle = FACE; g.fill(); ell(-0.022, -0.04, er * 0.34, er * 0.34); g.fillStyle = '#fff'; g.fill(); ell(0.018, 0.042, er * 0.17, er * 0.17); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); curve([[-0.115, -0.092], [0, -0.128], [0.115, -0.092]], fl * 1.15); lash(); curve([[-0.06, 0.135], [0.06, 0.135]], fl * 0.6, 'rgba(28,11,56,.22)'); }
        else if (st0 === 'half') { g.save(); g.beginPath(); const a = at(-0.2, -0.015), b = at(0.2, -0.015), c = at(0.2, 0.25), d = at(-0.2, 0.25); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.clip(); ell(0, 0.015, er * 1.05, er * 1.35); g.fillStyle = FACE; g.fill(); ell(-0.02, 0.03, er * 0.3, er * 0.3); g.fillStyle = '#fff'; g.fill(); g.restore(); curve([[-0.115, -0.025], [0, -0.035], [0.115, -0.025]], fl * 1.3); if (k0.lashes) { curve([[s * 0.115, -0.025], [s * 0.18, -0.06]], fl); } curve([[-0.06, 0.13], [0.06, 0.13]], fl * 0.6, 'rgba(28,11,56,.25)'); }
        else if (st0 === 'glare') { g.save(); const a = at(-s * 0.16, 0.0), b = at(s * 0.17, -0.085), c = at(s * 0.2, 0.3), d = at(-s * 0.2, 0.3); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.clip(); ell(0, 0, er, er * 1.42); g.fillStyle = FACE; g.fill(); ell(-0.02, 0.01, er * 0.3, er * 0.3); g.fillStyle = '#fff'; g.fill(); g.restore();   // 4.3.0 angry: a hard lid slants down to the nose
          curve([[-s * 0.14, 0.004], [0, -0.04], [s * 0.15, -0.078]], fl * 1.45); }
        else if (st0 === 'wide') { ell(0, -0.01, er * 1.7, er * 2.1); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = FACE; g.lineWidth = fl * 0.95; g.stroke(); ell(0, 0, er * 0.34, er * 0.4); g.fillStyle = FACE; g.fill(); }
        else if (st0 === 'ghost') { ell(0, -0.01, er * 1.9, er * 2.25); g.fillStyle = '#f2f4f0'; g.fill(); g.strokeStyle = FACE; g.lineWidth = fl * 1.1; g.stroke(); ell(0, 0.03, er * 0.2, er * 0.22); g.fillStyle = FACE; g.fill();   /* 4.2.0 ma: tròng trắng to, con ngươi đầu kim, quầng thâm */
          curve([[-0.11, 0.15], [0, 0.2], [0.11, 0.15]], fl * 1.6, 'rgba(70,62,96,.5)'); curve([[-0.09, 0.2], [0, 0.245], [0.09, 0.2]], fl * 1.1, 'rgba(70,62,96,.28)'); }
        else if (st0 === 'happy') { curve([[-0.095, 0.02], [0, -0.06], [0.095, 0.02]], fl * 1.25); if (k0.lashes) curve([[s * 0.09, 0.012], [s * 0.155, -0.02]], fl); }
        else if (st0 === 'closed') { curve([[-0.095, 0], [0, 0.05], [0.095, 0]], fl * 1.25); if (k0.lashes) curve([[s * 0.09, 0.01], [s * 0.15, 0.045]], fl); }
        else if (st0 === 'squeeze') curve([[s * 0.09, -0.07], [-s * 0.07, 0], [s * 0.09, 0.07]], fl * 1.25);
        const [bi, bo] = X.b; curve([[-s * 0.1, -0.27 - bi], [0.0, -0.3 - (bi + bo) / 2], [s * 0.13, -0.262 - bo]], fl * (k0.browW || 1.5), k0.brow || FACE);
        if (X.blush || k0.blush) for (const q of [-0.055, 0, 0.055]) curve([[s * 0.14 + q + 0.02, 0.17], [s * 0.14 + q - 0.02, 0.24]], fl * 0.75, 'rgba(236,84,96,.75)');
        if (k0.glasses) { const gc = '#2a2030'; ell(0, 0, R * 0.17, R * 0.165); if (k0.glasses === 'sunglasses') { g.fillStyle = '#1a1626'; g.fill(); } g.strokeStyle = gc; g.lineWidth = fl * 1.1; g.stroke(); if (s < 0) { curve([[0.16, -0.01], [0.21, -0.03], [0.26, -0.01]], fl * 1.1, gc); curve([[-0.16, -0.02], [-0.3, -0.05], [-0.4, -0.06]], fl * 1.1, gc); } else curve([[0.16, -0.02], [0.3, -0.05], [0.4, -0.06]], fl * 1.1, gc); }
        if (X.tears) { const c = at(s * 0.02, 0.1); g.beginPath(); g.moveTo(at(-0.05, 0.06).x, at(-0.05, 0.06).y); g.lineTo(at(0.05, 0.06).x, at(0.05, 0.06).y); g.lineTo(at(0.06, 0.42).x, at(0.06, 0.42).y); g.lineTo(at(-0.06, 0.42).x, at(-0.06, 0.42).y); g.closePath(); g.fillStyle = 'rgba(126,196,240,.75)'; g.fill(); } }
      if (k0.beard && hpt(0, -40).n > 0) { const q = []; for (let a = -62; a <= 62; a += 6) q.push(hpt(a, -8 - 38 * Math.cos(a / 62 * 1.57), 1.01)); for (let a = 62; a >= -62; a -= 6) q.push(hpt(a, -78 + Math.abs(a) * 0.5, 1.02)); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); blob(g, k0.beard, thin); }
      const m = hpt(0, -37); if (m.n < -0.02) return; const sq = clamp(m.n * 1.2, 0.35, 1), at = (x, y) => ({ x: m.x + ux.x * x * sq * R + uy.x * y * R, y: m.y + ux.y * x * sq * R + uy.y * y * R }); let type = X.m; const tk = F.talk; if (tk > 0.06) { const q = Math.floor(F.t * 11); type = tk < 0.22 ? 'flat' : (q * 7) % 3 === 0 ? 'o' : 'D'; }
      const c2 = (pts, w = fl * 1.15, col = FACE) => { const q = pts.map(a => at(...a)); g.beginPath(); g.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length - 1; i++) { const n = q[i + 1], e = i === q.length - 2; g.quadraticCurveTo(q[i].x, q[i].y, e ? n.x : (q[i].x + n.x) / 2, e ? n.y : (q[i].y + n.y) / 2); } if (q.length === 2) g.lineTo(q[1].x, q[1].y); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
      if (k0.mustache) c2([[-0.2, -0.1], [-0.1, -0.19], [0, -0.15], [0.1, -0.19], [0.2, -0.1]], fl * 3, k0.mustache);
      if (type === 'flat') c2([[-0.06, 0], [0.06, 0]]); else if (type === 'smile') c2([[-0.1, -0.02], [0, 0.085], [0.1, -0.02]]); else if (type === 'smirk') c2([[-0.09, 0.02], [0.03, 0.07], [0.11, -0.04]]); else if (type === 'frown') c2([[-0.09, 0.04], [0, -0.05], [0.09, 0.04]]);
      else if (type === 'wavy') c2([[-0.13, 0.02], [-0.07, -0.06], [0, 0.03], [0.07, 0.07], [0.13, -0.01]]);
      else if (type === 'wail') { const a = at(-0.13, 0.07), b = at(0.13, 0.07), c = at(0.12, -0.16), d = at(-0.12, -0.16); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.bezierCurveTo(c.x, c.y, d.x, d.y, a.x, a.y); g.closePath(); blob(g, '#6a1026', fl, FACE); }   // 4.1.0: open mouth turned down (khóc to)
      else if (type === 'creep') { c2([[-0.21, -0.08], [-0.12, 0.04], [0, 0.075], [0.12, 0.04], [0.21, -0.08]], fl * 1.2); c2([[-0.21, -0.08], [-0.235, -0.04]], fl); c2([[0.21, -0.08], [0.235, -0.04]], fl); }   // 4.2.0 nụ cười kéo quá rộng
      else if (type === 'grit') { const w = 0.15, sh = () => { const a = at(-w, 0.04), b = at(w, 0.04), t0 = at(0, -0.075), b0 = at(0, 0.05); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(t0.x, t0.y, b.x, b.y); g.quadraticCurveTo(b0.x, b0.y, a.x, a.y); g.closePath(); };   // 4.3.0 clenched teeth, corners down
        sh(); g.fillStyle = '#fff'; g.fill(); g.save(); sh(); g.clip(); c2([[-w, 0.025], [0, -0.03], [w, 0.025]], fl * 0.7); for (const u of [-0.075, 0, 0.075]) c2([[u, -0.07], [u, 0.07]], fl * 0.55); g.restore(); sh(); g.strokeStyle = FACE; g.lineWidth = fl * 1.15; g.lineJoin = 'round'; g.stroke(); }
      else if (type === 'o') { g.beginPath(); g.ellipse(m.x, m.y, R * 0.055 * sq, R * 0.08, up + Math.PI / 2, 0, 7); blob(g, '#6a1026', fl, FACE); }
      else { const w = type === 'grin' ? 0.17 : type === 'teeth' ? 0.14 : 0.12, h = type === 'grin' ? 0.2 : type === 'teeth' ? 0.1 : lerp(0.1, 0.17, clamp(tk)); const sh = () => { const a = at(-w, -0.05), b = at(w, -0.05), c = at(w * 0.9, h), d = at(-w * 0.9, h); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.bezierCurveTo(c.x, c.y, d.x, d.y, a.x, a.y); g.closePath(); }; sh(); g.fillStyle = type === 'teeth' ? '#fff' : '#7a1228'; g.fill(); g.save(); sh(); g.clip(); if (type !== 'teeth') { const t0 = at(0, h * 0.72); g.beginPath(); g.ellipse(t0.x, t0.y, w * R * 0.6, h * R * 0.36, 0, 0, 7); g.fillStyle = '#f0808e'; g.fill(); const a = at(-w, -0.06), b = at(w, -0.06), c = at(w, 0.0), d = at(-w, 0.0); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.fillStyle = '#fff'; g.fill(); } g.restore(); sh(); g.strokeStyle = FACE; g.lineWidth = fl; g.lineJoin = 'round'; g.stroke(); } }
    function marks(g) { const X = EXPR[F.expr] || EXPR.neutral; if (X.sweat) { const p = hpt(38, 20, 1.02); if (p.n > 0) { const s = R * 0.12; g.beginPath(); g.moveTo(p.x, p.y - s * 1.2); g.bezierCurveTo(p.x + s * 0.9, p.y + s * 0.3, p.x + s * 0.5, p.y + s, p.x, p.y + s); g.bezierCurveTo(p.x - s * 0.5, p.y + s, p.x - s * 0.9, p.y + s * 0.3, p.x, p.y - s * 1.2); blob(g, '#bfe4f7', thin, '#4a8fc0'); } } }
    // ---- put every layer on its own card, at its own depth
    const zT = Math.min(n3.z, pe.z), depth = { back: zT + 0.1, legs: (sides[0].kn.z + sides[1].kn.z) / 2, torso: zT - 0.05, head: Math.min(hc.z, zT) - 0.08, armA: 0, armB: 0 };
    for (const [i, n] of ['armA', 'armB'].entries()) { const j = order[i], m = Math.min(j.wr.z, (j.wr.z + j.el.z) / 2); depth[n] = armZ[n] === 'behind' ? Math.min(Math.max(m, zT + 0.02), zT + 0.03) : Math.min(m - 0.04, zT - 0.06 - i * 0.004); }
    depth.legs = (sides[0].kn.z + sides[1].kn.z) / 2 < pe.z - 0.17 * k ? Math.min(depth.legs, zT - 0.055) : Math.min(depth.legs, zT + 0.02);   // sitting toward the lens: the lap covers the shirt
    if (ch.userData.lying) depth.legs = zT + 0.02;   // 4.9 lying on the back: the shirt lies over the top of the trousers, never the other way
    const handHi = (n) => { const j = order[n === 'armA' ? 0 : 1]; return j.wr.y < HC.y + R * 1.5 && Math.abs(j.wr.x - HC.x) < R * 1.6 && j.wr.z < hc.z + 0.02; };   // 4.2.0: 0.9 → 1.5, a hand at the chin (suỵt, húp) stays in front of the face
    for (const n of ['armA', 'armB']) if (armZ[n] === 'front' && !handHi(n)) depth[n] = Math.max(depth[n], depth.head + 0.004); else if (armZ[n] === 'front') depth[n] = Math.min(depth[n], depth.head - 0.01);
    if (handHi('armA') === false && handHi('armB') === false) { /* the head stays on top, like a pen drawing */ depth.head = Math.min(depth.head, depth.armA - 0.004, depth.armB - 0.004); }
    const tint = st.inkTint || lightTint(st);
    putCards({ jobs, bb, depth, tint, f, cx, cy, W, H, cam, eyes, order });
  }
  function putCards({ jobs, bb, depth, tint, f, cx, cy, W, H, cam, eyes, order }) {
    for (const n of names) { const L = layers[n]; if (!jobs[n] || (eyes && !n.startsWith('arm'))) { L.mesh.visible = false; continue; } if (eyes) depth[n] = Math.max(0.12, order[n === 'armA' ? 0 : 1].wr.z - 0.06); let [x0, y0, x1, y1] = bb[n]; x0 = Math.floor(Math.max(x0, -8)); y0 = Math.floor(Math.max(y0, -8)); x1 = Math.ceil(Math.min(x1, W + 8)); y1 = Math.ceil(Math.min(y1, H + 8)); if (x1 - x0 < 2 || y1 - y0 < 2) { L.mesh.visible = false; continue; } L.mesh.visible = true;
      const SS = 2, cw = Math.min(4096, (x1 - x0) * SS), chh = Math.min(4096, (y1 - y0) * SS); if (L.cv.width !== cw || L.cv.height !== chh) { L.cv.width = cw; L.cv.height = chh; L.tex.dispose(); } const g = L.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, chh); g.setTransform(cw / (x1 - x0), 0, 0, chh / (y1 - y0), -x0 * cw / (x1 - x0), -y0 * chh / (y1 - y0)); for (const fn of jobs[n]) fn(g); L.tex.needsUpdate = true;
      const d = depth[n], mx = ((x0 + x1) / 2 - cx) / f * d, my = -((y0 + y1) / 2 - cy) / f * d; L.mesh.position.set(mx, my, -d).applyMatrix4(cam.matrixWorld); L.mesh.quaternion.setFromRotationMatrix(cam.matrixWorld); L.mesh.scale.set((x1 - x0) / f * d, (y1 - y0) / f * d, 1); L.mesh.renderOrder = 10 - d * 0.1; L.mesh.material.color.copy(tint); L.mesh.material.opacity = ch.userData.inkA ?? 1; L.mesh.material.depthTest = !ch.userData.inkOver; /* 4.2.0: a pond reflection draws over the pond floor */ L.mesh.updateMatrixWorld(); }
  }
  // 5.0.0: the same cards, filled by the 2D rig. back = far arm, legs, torso, armA = arms in front, armB = collar (and a forearm over it), head
  function draw2D({ J, k, px, pe, f, cx, cy, W, H, cam, sides, cq, hq, hc, headUp, eyes, P3, VM, bb, job, jobs }) {
    const nv = spec.nv2, u = px * spec.nvUnit, view = V(0, 0, 1), chest = view.clone().applyQuaternion(cq.clone().invert()), head = view.clone().applyQuaternion(hq.clone().invert()), nkAt = P3(ch.parts.neck.getWorldPosition(V())), fq = new THREE.Quaternion(), bq = new THREE.Quaternion(), S2 = {};
    if (eyes) {   // T.pov: only the two forearms, rising from the bottom edge to where the puppet's wrists are
      const depth = {}; sides.forEach((j, i) => { const n = i ? 'armB' : 'armA', S = { x: lerp(cx, j.wr.x, 2.1), y: H * 1.25 }, el = { x: lerp(S.x, j.wr.x, 0.3), y: lerp(S.y, j.wr.y, 0.2) }, m = ch.userData.hand?.[j.s] || ['relaxed', 'relaxed', 0], o = [(el.x - j.wr.x) / u, (el.y - j.wr.y) / u];
        const svg = tayMat(nv, Math.max(1, Math.min(2.4, 1.7 * H / 1080 / (3.5 * nv.ln * u))), o, [0, 0], tayTen(m[2] < 0.5 ? m[0] : m[1], false), j.wr.x < cx ? 1 : -1); job(n, (g) => { g.save(); g.translate(j.wr.x, j.wr.y); g.scale(u, u); paint(g, svg, E.style?.lens ? bu : null); g.restore(); }, [el, j.wr], 115 * u); });
      for (const n of names) layers[n].mesh.userData.aoK = 0;
      return putCards({ jobs, bb, depth, tint: st.inkTint || lightTint(st), f, cx, cy, W, H, cam, eyes, order: sides }); }
    for (const j of sides) { const m = ch.parts.feet[j.s].matrixWorld; m.clone().premultiply(VM).decompose(V(), fq, V()); const fd = V(0, 0, 1).applyQuaternion(fq); m.decompose(V(), bq, V()); const w = V(0, 0, 1).applyQuaternion(bq); S2[j.s] = { ...j, toe: { x: j.an.x + fd.x * 0.1 * px, y: j.an.y - fd.y * 0.1 * px }, pitch: Math.asin(clamp(w.y, -1, 1)) / D }; }
    const giu = (q) => ch.parts.hands[q].g.children.length > (ch.userData.handKids?.[q] ?? 99);   // something is held: the drawn hand stays on it
    const lw = Math.max(1, Math.min(2.4, 1.7 * H / 1080 / (3.5 * nv.ln * u))), o = spec.nvOut || {}, vet = o.scar || o.welts || o.mud || o.marks5 ? { scar: o.scar, welts: +o.welts || 0, mud: +o.mud || 0, marks: o.marks5 } : null;
    const dang = ch.userData.dang, qi = ch.getWorldQuaternion(new THREE.Quaternion()).invert(), um = k * spec.nvUnit, loc = (v) => { const d = v.clone().sub(J.pelvis).applyQuaternion(qi); return [d.z / um, -d.y / um, d.x / um]; };   // 5.1.0: the joints seen exactly from the side, in drawing units
    const L2 = { L: {}, R: {} }; for (const s of ['L', 'R']) for (const n of ['sh', 'el', 'wr', 'hp', 'kn', 'an']) L2[s][n] = loc(J[s][n]); const hu = V(0, 1, 0).applyQuaternion(ch.parts.head.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(qi);
    const cqi = ch.parts.chest.getWorldQuaternion(new THREE.Quaternion()).invert(), ng1 = (v) => { const d = v.clone().sub(J.pelvis).applyQuaternion(cqi); return [d.z / um, -d.y / um, d.x / um]; }, nguc = {}; for (const s of ['L', 'R']) nguc[s] = { sh: ng1(J[s].sh), wr: ng1(J[s].wr), hp: ng1(J[s].hp), kn: ng1(J[s].kn) };
    const Q = { dang, nguc, loc: { ...L2, neck: loc(ch.parts.neck.getWorldPosition(V())), head: loc(ch.parts.head.getWorldPosition(V())), up: [hu.z, hu.y] }, nv: ch.userData.noHat ? { ...nv, non: null } : nv, unitPx: u, ln: lw, k, hip: pe, neck: nkAt, headAt: hc, sides: S2, chest, head, headUp, cham: { L: ch.userData.armTo?.L || giu('L'), R: ch.userData.armTo?.R || giu('R') }, spine: ch.parts.chest.rotation.x / D, F, hand: ch.userData.hand, lying: (ch.userData.lying || ch.userData.nam), ngoi: ['L', 'R'].every(q => J[q].hp.y - J[q].kn.y < 0.6 * J[q].hp.distanceTo(J[q].kn)), vet, giu: { L: giu('L'), R: giu('R') }, cho: { L: P3(ch.parts.hands.L.g.localToWorld(V(0, -0.1, 0.04))), R: P3(ch.parts.hands.R.g.localToWorld(V(0, -0.1, 0.04))) } }; Q.ngucLen = V(0, 0, 1).applyQuaternion(ch.parts.chest.getWorldQuaternion(new THREE.Quaternion())).y; Q.namKieu = ch.userData.namKieu; Q.mui = P3(ch.parts.head.getWorldPosition(V()).add(V(0, -0.1, 0.95).multiplyScalar(138 * nv.hs * um).applyQuaternion(hq)));
    const goi = Q.lying ? goiCua(st.scene).find((g) => Math.hypot(g.getWorldPosition(V()).x - ch.parts.head.getWorldPosition(V()).x, g.getWorldPosition(V()).z - ch.parts.head.getWorldPosition(V()).z) < 0.5) : null;   // 5.3.0: the pillow under a drawn sleeper is drawn with the sleeper (it gives under the head), the toy one steps aside
    Q.goiVe = !!goi && ch.userData.goiVe !== false; Q.chanMong = ch.userData.chanMong; Q.nin = ch.userData.nin;
    const nam = Q.lying && namCua(Q); if (goi) goi.visible = !(nam && Q.goiVe); if (nam) {   // 5.2.0: one hand-made drawing for the whole lying person
      const c = Math.cos(nam.goc), s = Math.sin(nam.goc), L = (x, y) => ({ x: pe.x + (x * nam.sx * nam.fl * c - y * s) * u, y: pe.y + (x * nam.sx * nam.fl * s + y * c) * u });
      job('torso', (g) => { g.save(); g.translate(pe.x, pe.y); g.rotate(nam.goc); g.scale(u * nam.fl * nam.sx, u); paint(g, nam.svg, E.style?.lens ? bu : null); g.restore(); }, [L(-470 * nv.dui / 186, -190), L(-470 * nv.dui / 186, 130), L(660, -230), L(660, 150), L(0, 0)], 60 * u);
      const zs = [pe.z, nkAt.z, hc.z, ...['L', 'R'].flatMap(q => [S2[q].kn.z, S2[q].an.z])], d = Math.max(0.05, Math.min(...zs) - 0.38 * k); for (const n of names) layers[n].mesh.userData.aoK = 0; return putCards({ jobs, bb, depth: { torso: d }, tint: st.inkTint || lightTint(st), f, cx, cy, W, H, cam, eyes, order: sides }); }
    const r = lopCua(Q);
    const ox = pe.x + r.off[0] * u * r.fl, oy = pe.y + r.off[1] * u, at = (p) => ({ x: ox + p[0] * u * r.fl, y: oy + p[1] * u }), K = r.k, put = (n, svg, pts, pad) => { if (svg) job(n, (g) => { g.save(); g.translate(ox, oy); g.scale(u * r.fl, u); paint(g, svg, E.style?.lens ? bu : null); g.restore(); }, pts.map(at), pad * u); };
    const arm = (c) => [c.s, c.e, c.ct], hN = K.N, hp = [hN, [hN[0] - 10, hN[1] - 150 * nv.hs]]; if (!eyes) { const a = headUp.x * r.fl, b = -headUp.y, l = Math.hypot(a, b) || 1; hp[1] = [hN[0] + a / l * 130 * nv.hs, hN[1] + b / l * 130 * nv.hs]; }
    put('back', r.xa, arm(K.tx), 105); put('legs', r.chan, [[0, 0], K.cg.h, K.cg.g, K.cg.m, K.cx.h, K.cx.g, K.cx.m, ...(K.xa || [])].concat(arm(K.tx)), 115); put('torso', r.than, [[0, 0], K.M(0, 112), K.cg.g, K.cg.m, K.cx.g, ...arm(K.tg), ...arm(K.tx)], 115);
    put('armA', r.tay, [...arm(K.tg), ...arm(K.tx)], 110); put('armB', r.co, [K.M(0, 150), ...arm(K.tg), ...arm(K.tx)], 105); put('head', r.dau, hp, 235 * nv.hs);
    // 5.1.0: a flat card standing at the hips cuts into the seat, the mat or the ground when the legs or the head come toward the camera: the whole figure steps forward just enough
    const keoGan = () => { const zs = [pe.z, nkAt.z, hc.z, ...['L', 'R'].flatMap(s => [S2[s].kn.z, S2[s].an.z])], m = Math.min(nkAt.z, pe.z) - Math.min(...zs); return (ch.userData.lying || ch.userData.nam) || dang?.san > 0.5 ? m + (ch.userData.nam ? 0.24 : 0.12) * k : dang?.ghe && !r.v.startsWith('sau') ? 0.16 * k * dang.ghe : 0; };
    const zT = Math.min(nkAt.z, pe.z), a = S2[r.g], b = S2[r.x], zA = (j) => Math.min(j.wr.z, (j.wr.z + j.el.z) / 2) - 0.04, depth = { back: zT + 0.025, torso: zT - 0.05 }, kz = (a.kn.z + b.kn.z) / 2;
    depth.legs = !(ch.userData.lying || ch.userData.nam) && r.v !== 'nghieng' && kz < pe.z - 0.17 * k ? Math.min(kz, zT - 0.055) : zT + 0.02;
    const fr = r.v === 'nghieng' ? [a] : [a, b].filter((j, i) => r.truoc.includes(i ? 'x' : 'g')); depth.armA = Math.min(zT - 0.06, ...fr.map(zA)); if (depth.legs < zT) depth.armA = Math.min(depth.armA, depth.legs - 0.01); const gan = keoGan(); depth.armB = Math.min(zT - 0.066, depth.armA - 0.004);
    depth.head = Math.min(hc.z, zT) - 0.08; if (r.hi) { depth.armB = zT - 0.066; depth.armA = Math.min(depth.armA, depth.head - 0.01); } else depth.head = Math.min(depth.head, depth.armB - 0.004);
    if (gan > 0) for (const n of names) if (n !== 'back') depth[n] = Math.max(0.05, depth[n] - gan);
    for (const n of names) layers[n].mesh.userData.aoK = n === 'legs' && dang?.ghe && r.v.startsWith('sau') ? 0 : depth[n] > zT - 0.6 ? (zT - 0.05) / depth[n] : 0;   // the room's contact shade sees one flat figure: no dark smear between its own layers
    putCards({ jobs, bb, depth, tint: st.inkTint || lightTint(st), f, cx, cy, W, H, cam, eyes, order: [b, a] });
  }
  // ink cards join the film look's depth picture (room edges must not be shaded through a person)
  if (st.cine && !st.inkScene) { st.inkScene = new THREE.Scene(); st.scene.userData.stage = st; const A = st.cine.ao, a0 = A.render.bind(A); st.inkCards = [];
    A.render = (r) => { const rt = r.getRenderTarget(), ac = r.autoClear; for (const [m, d] of st.inkCards) { d.visible = m.visible; d.position.copy(m.position); d.quaternion.copy(m.quaternion); d.scale.copy(m.scale); const k = m.userData.aoK; if (k) { d.position.sub(st.camera.position).multiplyScalar(k).add(st.camera.position); d.scale.multiplyScalar(k); } } r.autoClear = false; r.setRenderTarget(st.cine.depthRT); r.render(st.inkScene, st.camera); r.autoClear = ac; r.setRenderTarget(rt); a0(r); }; }
  if (st.cine) for (const n of names) { const m = layers[n].mesh, d = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ map: layers[n].tex, alphaTest: 0.5, colorWrite: false })); d.frustumCulled = false; st.inkScene.add(d); st.inkCards.push([m, d]); }
  const cb = document.createElement('canvas'); cb.width = cb.height = 128; { const g = cb.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(26,12,12,.75)'); gr.addColorStop(0.5, 'rgba(26,12,12,.42)'); gr.addColorStop(1, 'rgba(26,12,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const floorT = new THREE.CanvasTexture(cb), feet = ['L', 'R'].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.7), new THREE.MeshBasicMaterial({ map: floorT, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.userData.noDepth = true; m.renderOrder = 2; st.scene.add(m); return m; });
  // 5.1.0 a lying body hides the middle of its shadow: this one is flat and dark almost to the rim, so the mat is dark along the whole back
  let namT = null; const bongNam = () => { if (namT) return namT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(26,12,12,.55)'); gr.addColorStop(0.62, 'rgba(26,12,12,.42)'); gr.addColorStop(1, 'rgba(26,12,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return namT = new THREE.CanvasTexture(c); };
  const placeFeet = () => { const J = ch.joints(); ['L', 'R'].forEach((s, i) => { const a = J[s].an, lift = Math.max(0, a.y - J.floor - 0.12); feet[i].position.set(a.x, J.floor + 0.012, a.z); feet[i].material.opacity = clamp(1 - lift * 2.5); feet[i].scale.set(1, 1, 1); });
    if (namT) for (const f of feet) { f.material.map = floorT; }
    if (ch.userData.lying || ch.userData.nam && spec.nv2) { const P = J.pelvis, N = J.neck; (spec.nv2 ? [[P.clone().lerp(N, -0.75), 1.7, 1.15], [P.clone().lerp(N, 0.95), 1.7, 1.3]] : [[P, 2.2, 1.6], [N, 2.0, 1.4]]).forEach(([q, sx, sz], i) => { feet[i].position.set(q.x, J.floor + 0.012, q.z); const along = Math.abs(N.z - P.z) > Math.abs(N.x - P.x); feet[i].scale.set(along ? sz : sx, along ? sx : sz, 1); feet[i].material.opacity = spec.nv2 ? 1 : 0.8; if (spec.nv2) { feet[i].material.map = bongNam(); } }); } };   // 4.9 lying: the shadow lies under the body, not under the feet
  (st.freeList ??= []).push(() => { for (const n of names) { const L = layers[n]; L.tex.dispose(); L.mesh.material.dispose(); L.mesh.geometry.dispose(); L.cv.width = L.cv.height = 0; } floorT.dispose(); namT?.dispose(); cb.width = cb.height = 0; for (const [, d] of st.inkCards || []) d.material.dispose(); });   // 5.1.0: big card canvases live on the GPU until they are shrunk: a 240-shot sheet ran out of memory after ~150 shots
  return { cards: names.map(n => layers[n].mesh), draw: () => { draw(); placeFeet(); const v = layers.torso.mesh.visible || layers.head.mesh.visible; for (const f of feet) f.visible = v; },
    gone: () => { for (const n of names) { st.scene.remove(layers[n].mesh); layers[n].tex.dispose(); layers[n].mesh.visible = false; } for (const f of feet) st.scene.remove(f); } };
}
// the cards are unlit: take the room's brightness and a little of its colour, so a night scene has night people
function lightTint(st) {
  const L = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11, h = st.hemi, s = st.sun, m = new THREE.Color(1, 1, 1); if (!h) return m;
  const e = h.intensity * L(h.color) + (s?.visible ? 0.3 * s.intensity * L(s.color) : 0), k = clamp(0.5 + 0.42 * e, 0.5, 1);
  m.lerp(h.color.clone().multiplyScalar(1 / Math.max(0.2, L(h.color))), 0.12); m.multiplyScalar(k / Math.max(1, m.r, m.g, m.b));
  if (st.inkNight) { const n = st.inkNight; m.multiply(new THREE.Color(1 - 0.6 * (1 - n[0]), 1 - 0.6 * (1 - n[1]), 1 - 0.6 * (1 - n[2]))); }   // 4.9 P8: a night (or rainy) set darkens its people too, a little less than the set so they still read
  return m;
}

// rig3d, at the end of character(): hide the puppet and send face() to the pen. Things put in a hand or on the head later stay 3D.
export function attach(root, outfit, talkShape) {
  const hide = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), contact = root.parts.contact, named = (e) => (typeof e === 'string' && EXPR[e] ? e : 'neutral');
  (function walk(o) { if (o === contact || o.name === 'prop') return; if (o.isMesh) { o.material = hide; o.userData.noDepth = true; o.receiveShadow = false; } else if (o.isSprite) o.visible = false; for (const c of o.children) walk(c); })(root);
  root.userData.handKids = { L: root.parts.hands.L.g.children.length, R: root.parts.hands.R.g.children.length }; const pose0 = root.pose; if (pose0 && !pose0.inkWrap) { root.pose = function (...a) { root.userData.inkMo = root.userData.mo; return pose0.apply(this, a); }; root.pose.inkWrap = true; }   // 4.3.0: pose() clears userData.mo; the hair still needs it
  const state = root.userData.inkFace = { expr: 'neutral', t: 0 }; { const sp = specOf(outfit); root.userData.inkSpec = la2D(outfit) ? { ...sp, nv2: nvOf(outfit, sp), nvUnit: outfit.nvUnit, nvOut: outfit } : sp; }
  root.face = (o = {}) => {
    const t = o.t ?? 0, spk = o.speaker ?? (o.gt != null && o.talk == null ? outfit.speaker : null); let talk = spk && o.gt != null ? talkShape(spk, o.gt) : o.talk || 0; if (typeof talk === 'object') talk = talk.open || 0;
    Object.assign(state, { t, talk, expr: Array.isArray(o.expr) ? o.expr.map(([a, e]) => [a, named(e)]) : named(o.expr), look: o.look ? [o.look[0] * 1.4, -o.look[1]] : glance(t, root.id), blinkK: o.blink === true ? undefined : typeof o.blink === 'number' ? o.blink : o.blink ? 1 : 0 }); return root;
  };
  root.setOpacity = (a) => { root.userData.inkA = a; if (contact) contact.material.opacity = 0.42 * a; return root; };
}
// eyes rest, then jump: a new direction about every 1.3 s
function glance(t, id) {
  const h = (n) => { const x = Math.sin(n * 127.1 + (id % 17) * 3.7) * 43758.5453; return x - Math.floor(x); }, at = (i) => (h(i) < 0.55 ? [0, 0] : [(h(i + 0.3) - 0.5) * 1.6, (h(i + 0.6) - 0.5) * 0.7]);
  const i = Math.floor(t / 1.3), a = at(i), p = at(i - 1), k = clamp((t - i * 1.3) / 0.08); return [lerp(p[0], a[0], k), lerp(p[1], a[1], k)];
}
// kit3d, once per stage: every inked person found in the scene is drawn before each picture
export function watch(st) {
  const pens = new Map(), r0 = st.render;
  st.render = (...args) => {
    st.scene.traverse(o => { if (o.userData.inkSpec && !pens.has(o)) pens.set(o, null); });
    for (const [o, p] of pens) { let q = o; while (q.parent) q = q.parent; if (q !== st.scene) { p?.gone(); pens.delete(o); continue; } let pen = p; if (!pen) pens.set(o, pen = inkify(st, o, o.userData.inkSpec)); o.ink(o.userData.inkFace); pen.draw(); }
    // lens blur reads the hidden body, never the card rectangles
    if (st.bokeh && !st.bokeh.inkSafe) { const b0 = st.bokeh.render.bind(st.bokeh); st.bokeh.inkSafe = true; st.bokeh.render = (...q) => { const off = []; for (const p of pens.values()) for (const m of p?.cards || []) if (m.visible) { m.visible = false; off.push(m); } b0(...q); for (const m of off) m.visible = true; }; }
    return r0(...args);
  };
}
