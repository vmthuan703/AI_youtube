// engine/ink37_people.js — 3.7.0 what each flat inked person wears. specOf(outfit) reads the outfit every role already has (cast.js,
// roles_new.js, people30), so the whole roster can be drawn with the pen. outfit.ink = 'MINH' | 'ME' picks a hand-made design,
// outfit.ink = { ... } overrides single values. Hair = one hairline (longitude -> latitude on the head) plus a back mass, tails or a swept front.
import { extrasOf, tankCloth, EXTRA_KEYS, wetTone } from './vn42_people.js';
const zig = (knots) => (a) => { const x = ((a + 540) % 360) - 180; for (let i = 0; i < knots.length - 1; i++) { const [a0, l0] = knots[i], [a1, l1] = knots[i + 1]; if (x >= a0 && x <= a1) return l0 + (l1 - l0) * (x - a0) / ((a1 - a0) || 1); } return -50; };
const smooth = (knots) => { const z = zig(knots); return (a) => (z(a - 4) + z(a) * 2 + z(a + 4)) / 4; };
const MINH = {
  arm: [0.235, 0.215], top: '#f4f3ee', sleeveC: '#f4f3ee', legs: '#39456b', shoe: '#f2f0ea', sole: '#b4402e', hem: 0.05, browW: 1.9,
  hair: { c: '#332e3c', d: '#211d2a', s: '#5f586e', h: '#7d758c',
    // kiểu tóc học sinh rẽ ngôi lệch, vuốt chéo: the parting is on the character's left, the fringe sweeps down to the other temple
    line: smooth([[-180, -58], [-130, -50], [-100, -28], [-86, -14], [-80, -12], [-73, -8], [-68, 4], [-62, 11], [-50, 14], [-34, 21], [-16, 30], [4, 40], [22, 50], [32, 57], [37, 54], [44, 42], [54, 28], [64, 15], [70, 2], [76, -8], [84, -13], [100, -28], [130, -50], [180, -58]]),
    front: (g, { hpt, blob, iw, thin, line }) => { // the swept front: one soft volume from the parting to the other temple, its tip just past the hairline
      const P = (a, b, r) => hpt(a, b, r), p0 = P(33, 60, 1.05), c1 = P(12, 72, 1.24), c2 = P(-42, 58, 1.22), tip = P(-70, 6, 1.1), c3 = P(-48, 24, 1.06), c4 = P(4, 44, 1.06); if (P(-8, 40, 1).n < 0.25) return;
      g.beginPath(); g.moveTo(p0.x, p0.y); g.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, tip.x, tip.y); g.bezierCurveTo(c3.x, c3.y, c4.x, c4.y, p0.x, p0.y); blob(g, '#3b3646', iw);
      for (const k of [0.3, 0.62]) { const m = (u, v) => ({ x: u.x + (v.x - u.x) * k, y: u.y + (v.y - u.y) * k }), a = m(c4, c1), b = m(c3, c2); g.beginPath(); g.moveTo(p0.x + (a.x - p0.x) * 0.3, p0.y + (a.y - p0.y) * 0.3); g.bezierCurveTo(a.x, a.y, b.x, b.y, tip.x + (b.x - tip.x) * 0.45, tip.y + (b.y - tip.y) * 0.45); g.strokeStyle = '#6a6378'; g.lineWidth = thin; g.stroke(); } },
    strands: [[[33, 84], [36, 70], [33, 58]], [[20, 78], [-30, 72], [-62, 48], [-74, 22]], [[44, 64], [56, 48], [66, 28]], [[180, 50], [178, 20], [180, -14]], [[140, 40], [146, 10], [152, -16]], [[-140, 40], [-146, 10], [-152, -16]]] },
  cloth: ({ g, px, seam, patch, thin, INK, dark }) => { // school uniform: placket, pocket with badge, belt line
    seam(g, [[-0.04, 0.1], [-0.04, 0.4], [-0.04, 0.7], [-0.04, 1.12]]); seam(g, [[0.07, 0.1], [0.07, 0.4], [0.07, 0.7], [0.07, 1.12]], thin * 0.6, '#8a90c0');
    patch(g, [[0.3, 0.42], [0.62, 0.42], [0.62, 0.66], [0.46, 0.71], [0.3, 0.66]], '#fbfaf6', thin); patch(g, [[0.34, 0.3], [0.58, 0.3], [0.58, 0.37], [0.34, 0.37]], '#3f6fd0', thin * 0.7);
    for (const t of [0.5, 0.75, 1]) seam(g, [[0.015, t], [0.03, t + 0.005]], thin * 1.8, '#7a80b0'); },
  collar: ({ g, cloth, line, blob, thin, px }) => { // red scarf of the Pioneers + shirt collar
    const c = (u, t) => cloth(u, t); if (c(0, 0.1).n < -0.1) { const a = c(1, 0.04), b = c(-1, 0.04), m = c(2, 0.36); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y - 0.02 * px, m.x, m.y); g.quadraticCurveTo(m.x, m.y - 0.02 * px, b.x, b.y); g.closePath(); blob(g, '#e02f2a', thin * 1.2); return; }
    const L = [[-0.75, 0.02], [-0.5, 0.2], [-0.1, 0.16], [0, 0.06]], R = L.map(([a, b]) => [-a, b]); for (const s of [L, R]) { const q = s.map(p => c(...p)); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); blob(g, '#ffffff', thin * 1.2); }
    const T = (pts, col) => { const q = pts.map(p => c(...p)); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); blob(g, col, thin * 1.2); };
    T([[-0.6, 0.02], [-0.42, 0.06], [0.02, 0.17], [-0.06, 0.27]], '#e8362f'); T([[0.6, 0.02], [0.42, 0.06], [-0.02, 0.17], [0.06, 0.27]], '#e8362f'); T([[-0.04, 0.24], [-0.26, 0.6], [-0.08, 0.64], [0.04, 0.27]], '#c9241f'); T([[0.0, 0.25], [0.1, 0.66], [0.27, 0.58], [0.07, 0.23]], '#e8362f'); T([[-0.1, 0.16], [0.1, 0.16], [0.08, 0.28], [-0.08, 0.28]], '#f04a40'); },
};
const ME = {
  arm: [0.235, 0.215], sleevePat: ['flowers', '#fbe9ee'], top: '#d98aa0', sleeveC: '#d98aa0', sleeve: 'short', legs: '#2c2a3c', shoe: '#8a5a3a', sole: '#4a2c20', hem: 0.13, hemW: 1.06, lashes: true, legW: 1.06, armW: 0.95, browW: 1.15,
  hair: { c: '#3b2a3c', d: '#291c2c', s: '#6a5268', h: '#7c647a',
    line: smooth([[-180, -66], [-110, -52], [-84, -12], [-70, 4], [-52, 26], [-28, 44], [-6, 55], [0, 58], [6, 55], [28, 44], [52, 26], [70, 4], [84, -12], [110, -52], [180, -66]]),
    strands: [[[-2, 88], [0, 74], [0, 58]], [[-40, 72], [-56, 52], [-74, 24]], [[40, 72], [56, 52], [74, 24]], [[-78, 60], [-88, 34], [-98, 0]], [[78, 60], [88, 34], [98, 0]], [[180, 70], [180, 30], [180, -10]], [[150, 50], [160, 10], [172, -20]], [[-150, 50], [-160, 10], [-172, -20]]], hi: [[-40, 62], [-52, 52], [-62, 40]],
    under: (g, { hpt, blob, iw, R, line, thin }) => { const b = hpt(180, -14, 1.3); if (b.n < 0) bun(g, b, R, blob, iw, line, thin); },
    front: (g, { hpt, blob, iw, R, line, thin }) => { const b = hpt(180, -14, 1.3); if (b.n >= 0) bun(g, b, R, blob, iw, line, thin);
      for (const s of [-1, 1]) { const a = hpt(s * 66, 10, 1.03), m = hpt(s * 73, -14, 1.07), e = hpt(s * 66, -34, 1.1), c = hpt(s * 80, -4, 1.05); if (a.n < 0.02) continue; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y, e.x, e.y); g.quadraticCurveTo(m.x + (c.x - m.x) * 1.5, m.y, c.x, c.y); g.closePath(); blob(g, '#3b2a3c', iw * 0.75); } } },
  cloth: ({ g, px, seam, patch, thin, cloth, INK }) => { // áo sơ mi hoa nhí: small flowers, placket, side tucks
    for (let i = 0; i < 60; i++) { const u = ((i * 0.5698403) % 1) * 4 - 2, t = 0.14 + ((i * 0.7548777 + 0.31) % 1) * 1.05, p = cloth(u, t); if (p.n < 0.12) continue; const r = 0.011 * px; g.fillStyle = '#fbe9ee'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(p.x + Math.cos(k * 1.571 + i) * r * 0.9 * Math.max(0.4, p.n), p.y + Math.sin(k * 1.571 + i) * r * 0.9, r * 0.75, 0, 7); g.fill(); } g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(p.x, p.y, r * 0.55, 0, 7); g.fill(); }
    seam(g, [[-0.05, 0.1], [-0.05, 0.5], [-0.05, 0.9], [-0.05, 1.22]]); for (const t of [0.34, 0.56, 0.78, 1]) seam(g, [[0.02, t], [0.035, t + 0.004]], thin * 2, '#ffffff'); },
  collar: ({ g, cloth, blob, thin }) => { if (cloth(0, 0.1).n < -0.05) return; for (const s of [-1, 1]) { const q = [[0, 0.1], [0.1, 0.2], [0.34, 0.24], [0.6, 0.16], [0.72, 0.0]].map(([u, t]) => cloth(s * u, t)); g.beginPath(); g.moveTo(q[0].x, q[0].y); g.quadraticCurveTo(q[1].x, q[1].y, q[2].x, q[2].y); g.quadraticCurveTo(q[3].x, q[3].y, q[4].x, q[4].y); g.closePath(); blob(g, '#fff6f4', thin * 1.2); } },
};
function bun(g, b, R, blob, iw, line, thin) { g.beginPath(); g.ellipse(b.x, b.y, R * 0.36, R * 0.32, 0, 0, 7); blob(g, '#3b2a3c', iw); line(g, [{ x: b.x - R * 0.16, y: b.y - R * 0.12 }, { x: b.x + R * 0.04, y: b.y - R * 0.02 }, { x: b.x + R * 0.17, y: b.y + R * 0.12 }], thin, '#6a5268'); }

const tone = (c, f) => { const n = parseInt(String(c).slice(1), 16), k = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => k(v).toString(16).padStart(2, '0')).join(''); };
const lum = (c) => { const n = parseInt(String(c).slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
const hexOk = (c, d) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d);
// ------------------------------------------------------------ hair
const curve = (g, q) => { g.beginPath(); g.moveTo(q[0].x, q[0].y); for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(q[i].x, q[i].y, (q[i].x + q[i + 1].x) / 2, (q[i].y + q[i + 1].y) / 2); const e = q[q.length - 1]; g.lineTo(e.x, e.y); };
const LINES = {
  boy: smooth([[-180, -56], [-125, -48], [-98, -24], [-84, -12], [-72, 0], [-62, 20], [-44, 30], [-20, 26], [0, 31], [22, 25], [44, 30], [62, 20], [72, 0], [84, -12], [98, -24], [125, -48], [180, -56]]),
  messy: zig([[-180, -58], [-110, -44], [-86, -14], [-72, 0], [-60, 20], [-46, 13], [-34, 32], [-16, 15], [-4, 34], [14, 17], [28, 36], [44, 16], [60, 22], [72, 0], [86, -14], [110, -44], [180, -58]]),
  bangs: smooth([[-180, -60], [-110, -50], [-84, -30], [-72, -16], [-64, 8], [-54, 17], [-30, 22], [0, 23], [30, 22], [54, 17], [64, 8], [72, -16], [84, -30], [110, -50], [180, -60]]),
  girl: smooth([[-180, -66], [-110, -52], [-84, -14], [-70, 4], [-52, 26], [-28, 44], [-6, 55], [0, 58], [6, 55], [28, 44], [52, 26], [70, 4], [84, -14], [110, -52], [180, -66]]),
  balding: smooth([[-180, -54], [-110, -44], [-86, -8], [-74, 24], [-60, 70], [60, 70], [74, 24], [86, -8], [110, -44], [180, -54]]),
};
// pulled back into a low bun: strands run from the crown and the temples toward the bun
const BUN_STRANDS = [[[180, 78], [180, 40], [180, 6]], [[140, 52], [156, 22], [170, -6]], [[-140, 52], [-156, 22], [-170, -6]], [[112, 30], [138, 6], [160, -12]], [[-112, 30], [-138, 6], [-160, -12]]];
const strandsBack = [[[180, 60], [180, 25], [180, -14]], [[145, 48], [150, 12], [156, -18]], [[-145, 48], [-150, 12], [-156, -18]]];
// hair falling behind, `len` head radii long: drawn behind the body, or over the head and back when the person faces away (over = true).
// 4.3.0: a real silhouette instead of a slab: it hangs from the back of the head (shifted toward the nape in 3/4 and side views, narrower there),
// tapers and splits into 5–7 locks at the tips, darker under-tone toward the tips, jittered light strands and dark lock partings, a crown
// whorl from behind, and it moves: every point follows ctx.flow (run swing with lag, bob, streaming back), the tips most.
const hrand = (i, s = 0) => { const v = Math.sin(i * 91.7 + s * 47.3 + 3.1) * 43758.5453; return v - Math.floor(v); };
const mass = (len, w, c, o = {}) => (g, x, over) => {
  const { HC, R, iw, thin, INK } = x, d = { x: -x.up.x, y: x.up.y }, hb = x.hb || { x: 0, y: 0, z: 1 }, side = 1 - Math.min(1, Math.abs(hb.z) * 1.3), sd = x.seed || 1;
  const we = w * (1 - 0.4 * side), nape = { x: hb.x * R * 0.55, y: Math.max(0, hb.y) * R * 0.2 }, N = o.locks || Math.max(5, Math.min(7, Math.round(3.6 + len * 1.5))), notch = Math.min(0.32, 0.1 + len * 0.1);
  const fl = x.flow || (() => ({ x: x.sway * R * 0.04, y: 0 }));
  const P = (u, v, i = 0) => { const k = Math.max(0, v) / len, f = fl(k, i), a = 1 - 0.25 * Math.min(1, k); return { x: HC.x + x.rt.x * u * R + d.x * v * R + nape.x * a + f.x, y: HC.y + x.rt.y * u * R + d.y * v * R + nape.y * a + f.y }; };
  const bw = we * 0.86;   // the tips gather a little: width at the bottom
  const lockU = (i) => -bw + (2 * bw) * (i + 0.5) / N + (hrand(i, sd) - 0.5) * bw * 0.12, edgeU = (i) => -bw + (2 * bw) * i / N;
  const tipV = (i) => len * (0.96 + 0.08 * hrand(i + 7, sd) - (N > 5 && (i === 0 || i === N - 1) ? 0.07 : 0)), nV = (i) => len - notch * (0.75 + 0.5 * hrand(i + 3, sd));
  const shape = () => {
    g.beginPath(); const s0 = P(-we, -0.15); g.moveTo(s0.x, s0.y);
    const L1 = P(-we * 1.05, len * 0.3), L2 = P(-we * 1.0, len * 0.62), L3 = P(-bw - 0.02, len * 0.86, 0); g.quadraticCurveTo(L1.x, L1.y, (L1.x + L2.x) / 2, (L1.y + L2.y) / 2); g.quadraticCurveTo(L2.x, L2.y, L3.x, L3.y);
    for (let i = 0; i < N; i++) { const tp = P(lockU(i), tipV(i), i), a = P(edgeU(i) + bw * 0.25 / N, len * 0.9, i), b = P(edgeU(i + 1) - bw * 0.1 / N, (tipV(i) + nV(i)) / 2, i), nx = i < N - 1 ? P(edgeU(i + 1), nV(i), i) : P(bw + 0.02, len * 0.86, i);
      const cx = lerp2(a, tp, 0.55); g.quadraticCurveTo(cx.x, cx.y, tp.x, tp.y); g.quadraticCurveTo(b.x, b.y, nx.x, nx.y); }
    const R2 = P(we * 1.0, len * 0.62), R1 = P(we * 1.05, len * 0.3), e = P(we, -0.15); g.quadraticCurveTo(R2.x, R2.y, (R2.x + R1.x) / 2, (R2.y + R1.y) / 2); g.quadraticCurveTo(R1.x, R1.y, e.x, e.y);
    if (over) { const a1 = Math.atan2(e.y - HC.y, e.x - HC.x), a0 = Math.atan2(s0.y - HC.y, s0.x - HC.x); g.arc(HC.x, HC.y, R * 1.1, a1, a0, true); } else { const m = P(0, -0.35); g.quadraticCurveTo(m.x, m.y, s0.x, s0.y); }
    g.closePath(); };
  const base = over ? c : tone(c, -0.12), under = tone(c, -0.42), hi = tone(c, 0.3), sep = tone(c, -0.55);
  shape(); g.fillStyle = under; g.fill(); g.strokeStyle = INK; g.lineWidth = iw * 2; g.lineJoin = 'round'; g.stroke();
  g.save(); shape(); g.clip(); const top = P(0, -0.6), bot = P(0, len * 1.02), gr = g.createLinearGradient(top.x, top.y, bot.x, bot.y); gr.addColorStop(0, tone(base, 0.06)); gr.addColorStop(0.55, base); gr.addColorStop(0.9, under);
  g.translate(-0.05 * R, -0.03 * R); shape(); g.fillStyle = gr; g.fill(); g.translate(0.05 * R, 0.03 * R);
  // lock partings: dark lines up from each notch; strands: light, jittered, following the lock they end in
  for (let i = 0; i < N - 1; i++) { const u = edgeU(i + 1), v0 = len * (0.35 + 0.25 * hrand(i + 11, sd)); x.line(g, [P(u * 0.95, v0, i), P(u, (v0 + nV(i)) / 2, i), P(u, nV(i), i)], thin * 1.1, sep); }
  const S = 9 + N; for (let j = 0; j < S; j++) { const r = hrand(j + 20, sd), r2 = hrand(j + 40, sd), u0 = (-0.88 + 1.76 * (j + 0.5) / S + (r - 0.5) * 0.08) * we, li = Math.max(0, Math.min(N - 1, Math.floor((u0 / bw + 1) / 2 * N))), u1 = lerp(u0 * 0.95, lockU(li), 0.6);
    const v0 = (over ? -0.35 : 0.2) + r2 * 0.5, v1 = len * (0.5 + 0.38 * hrand(j + 60, sd)); x.line(g, [P(u0, v0, li), P(lerp(u0, u1, 0.5) + (r - 0.5) * 0.1, (v0 + v1) / 2, li), P(u1, v1, li)], thin * (0.7 + 0.5 * r2), j % 3 === 2 ? sep : hi); }
  g.restore(); shape(); g.strokeStyle = INK; g.lineWidth = iw; g.stroke();
  if (over && !o.noCrown) { const cr = x.hpt(180, 58, 1.08); if (cr.n > 0.1) { for (const [lo, la] of [[150, 22], [168, 14], [190, 16], [208, 24], [128, 34], [232, 34]]) { const q = x.hpt(lo, la, 1.1); if (q.n > 0) x.line(g, [cr, { x: (cr.x + q.x) / 2 + (q.y - cr.y) * 0.08, y: (cr.y + q.y) / 2 - (q.x - cr.x) * 0.08 }, q], thin * 0.9, hi); }
    g.beginPath(); g.arc(cr.x, cr.y, R * 0.07, 0.3, 4.6); g.strokeStyle = sep; g.lineWidth = thin; g.stroke(); } }
};
const lerp2 = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const lerp = (a, b, k) => a + (b - a) * k;
// loose strands (tóc con / tóc xổ): thin tapered locks hanging from points of the head, moving with ctx.flow. list: [lon, lat, length R, curl]
const wisps = (list, c) => (g, x) => { const { hpt, R, iw, INK } = x, fl = x.flow || (() => ({ x: 0, y: 0 })), d = { x: -x.up.x, y: x.up.y };
  list.forEach(([lon, lat, len, curl = 0.2], i) => { const a = hpt(lon, lat, 1.04); if (a.n < -0.6) return; const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6, f = fl(u * len / 2, i + 2), side = Math.sin(u * Math.PI * 1.2) * curl * R * (i % 2 ? 1 : -1);
      pts.push({ x: a.x + d.x * u * len * R + x.rt.x * side + f.x, y: a.y + d.y * u * len * R + x.rt.y * side + f.y }); }
    const wd = R * 0.05; for (const [w, col] of [[wd + iw * 0.7, INK], [wd, tone(c, 0.12)]]) { for (let k = 0; k < 6; k++) x.line(g, [pts[k], pts[k + 1]], Math.max(0.6, w * (1 - k / 6.5)), col); } }); };
const tail = (lon, lat, len, w, c) => (g, x) => {
  const { hpt, R, iw, blob, line, thin, sway } = x, a = hpt(lon, lat, 1.02), o = hpt(lon, lat, 1.34), ox = o.x - a.x, f = x.flow ? x.flow(1, 0) : { x: sway * R * 0.12, y: 0 }, dn = { x: o.x + ox * 0.5 + f.x, y: o.y + R * len + f.y }, W = w * R;   // 4.3.0 swings with the run
  g.beginPath(); g.moveTo(a.x - W * 0.5, a.y); g.bezierCurveTo(o.x - W * 1.1, o.y, o.x - W * 1.1, dn.y - R * 0.35, dn.x, dn.y); g.bezierCurveTo(o.x + W * 1.2, dn.y - R * 0.35, o.x + W * 1.2, o.y - W * 0.3, a.x + W * 0.5, a.y - W * 0.2); g.closePath(); blob(g, c, iw);
  line(g, [{ x: o.x, y: o.y + R * 0.1 }, { x: o.x + ox * 0.2, y: o.y + R * len * 0.5 }, { x: dn.x, y: dn.y - R * 0.2 }], thin, tone(c, 0.22));
};
const knot = (lon, lat, r, size, c, messy = 0) => (g, x) => { const b = x.hpt(lon, lat, r), k = x.R * size, f = x.flow ? x.flow(0.25, 1) : { x: 0, y: 0 }; b.x += f.x * 0.4; b.y += f.y * 0.4;
  for (let i = 0; i < messy * 4; i++) { const a = -0.6 + i * 1.1 + hrand(i, 5) * 0.5, o = { x: b.x + Math.cos(a) * k * 0.95, y: b.y + Math.sin(a) * k * 0.85 }; g.beginPath(); g.ellipse(o.x, o.y, k * 0.32, k * 0.2, a, 0, 7); x.blob(g, tone(c, -0.1), x.thin); }   // xổ: loops slipping out
  g.beginPath(); g.ellipse(b.x, b.y, k, k * 0.9, 0, 0, 7); x.blob(g, c, x.iw); g.save(); g.beginPath(); g.ellipse(b.x, b.y, k, k * 0.9, 0, 0, 7); g.clip(); g.beginPath(); g.ellipse(b.x + k * 0.25, b.y + k * 0.3, k, k * 0.8, 0, 0, 7); g.rect(b.x - 3 * k, b.y - 3 * k, 6 * k, 6 * k); g.fillStyle = tone(c, -0.3); g.fill('evenodd'); g.restore();
  for (const q of [-0.4, 0.05, 0.5]) x.line(g, [{ x: b.x - k * 0.75, y: b.y + k * (q - 0.25) }, { x: b.x, y: b.y + k * (q - 0.05) }, { x: b.x + k * 0.72, y: b.y + k * (q + 0.2) }], x.thin, tone(c, 0.24)); };   // 4.3.0 wrapped coils
// a piece at (lon, lat): behind the skull when that spot faces away, in front when it faces the lens
const parts = (list) => ({ under: (g, x) => list.forEach(([lon, lat, f]) => { if (x.hpt(lon, lat).n < 0) f(g, x); }), front: (g, x) => list.forEach(([lon, lat, f]) => { if (x.hpt(lon, lat).n >= 0) f(g, x); }) });
const swoop = (c, lift = 1) => (g, x) => {
  const { hpt: P, blob, iw, thin } = x, p0 = P(33, 60, 1.05), c1 = P(12, 72, 1 + 0.24 * lift), c2 = P(-42, 58, 1 + 0.22 * lift), tip = P(-70, 6, 1.1), c3 = P(-48, 24, 1.06), c4 = P(4, 44, 1.06); if (P(-8, 40, 1).n < 0.25) return;
  g.beginPath(); g.moveTo(p0.x, p0.y); g.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, tip.x, tip.y); g.bezierCurveTo(c3.x, c3.y, c4.x, c4.y, p0.x, p0.y); blob(g, tone(c, 0.06), iw);
  for (const k of [0.3, 0.62]) { const m = (u, v) => ({ x: u.x + (v.x - u.x) * k, y: u.y + (v.y - u.y) * k }), a = m(c4, c1), b = m(c3, c2); g.beginPath(); g.moveTo(p0.x + (a.x - p0.x) * 0.3, p0.y + (a.y - p0.y) * 0.3); g.bezierCurveTo(a.x, a.y, b.x, b.y, tip.x + (b.x - tip.x) * 0.45, tip.y + (b.y - tip.y) * 0.45); g.strokeStyle = tone(c, 0.24); g.lineWidth = thin; g.stroke(); }
};
const bowAt = (g, x, lon, lat, r, c, size) => { const p = x.hpt(lon, lat, r), k = x.R * size; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x + s * k * 0.7, p.y - k * 0.9, p.x + s * k * 1.15, p.y - k * 0.45); g.quadraticCurveTo(p.x + s * k * 1.2, p.y + k * 0.5, p.x, p.y); g.closePath(); x.blob(g, c, x.thin * 1.2); } g.beginPath(); g.arc(p.x, p.y, k * 0.26, 0, 7); x.blob(g, tone(c, -0.12), x.thin); };
// a plait over the shoulder: four knots getting smaller, a ribbon, a tuft
const braid = (lon, c, bow) => (g, x) => { const a = x.hpt(lon, -22, 1.06), s = Math.sign(a.x - x.HC.x) || 1, R = x.R; for (let i = 4; i >= 0; i--) { const k = R * (0.15 - i * 0.008); g.beginPath(); const f = x.flow ? x.flow(i / 4, 0) : { x: x.sway * R * 0.02 * i, y: 0 }; g.ellipse(a.x + s * R * 0.02 * i + f.x, a.y + R * (0.06 + i * 0.17) + f.y, k, R * 0.125, s * (i % 2 ? 0.45 : -0.45), 0, 7); x.blob(g, i % 2 ? tone(c, 0.06) : c, x.iw * 0.8); } const fe = x.flow ? x.flow(1, 0) : { x: x.sway * R * 0.1, y: 0 }, e = { x: a.x + s * R * 0.1 + fe.x, y: a.y + R * 0.95 + fe.y }; g.beginPath(); g.ellipse(e.x, e.y + R * 0.12, R * 0.09, R * 0.15, 0, 0, 7); x.blob(g, c, x.iw * 0.8); g.beginPath(); g.ellipse(e.x, e.y - R * 0.02, R * 0.13, R * 0.06, 0, 0, 7); x.blob(g, bow, x.thin * 1.2); };
function hairOf(o) {
  const kind = o.hair && o.hair !== 'none' ? o.hair : o.head ? 'short' : 'none';   // nobody is bald under a hat
  if (kind === 'none') return { none: true, c: '#000000', d: '#000000', s: '#000000', line: () => 90 };
  let c = hexOk(o.hairColor, '#2a2420'); { const n = parseInt(c.slice(1), 16), q = [n >> 16, (n >> 8) & 255, n & 255]; if (lum(c) < 0.42 || Math.max(...q) - Math.min(...q) > 40) c = o.lashes ? '#2b2430' : '#26242e'; }   // black hair; grey stays grey
   const base = { c, d: tone(c, -0.35), s: tone(c, 0.22) }, top = [[[-34, 70], [-28, 56], [-22, 42]], [[18, 70], [20, 58], [22, 44]]];
  const mk = (line, st, extra = {}) => ({ ...base, line: LINES[line], strands: [...st, ...strandsBack], ...extra });
  switch (kind) {
    case 'sidePart': case 'slick': case 'anime': case 'animeLow': return { ...base, line: MINH.hair.line, strands: MINH.hair.strands, front: swoop(c) };
    case 'quiff': return { ...base, line: MINH.hair.line, strands: MINH.hair.strands, front: swoop(c, 1.5) };
    case 'buzz': return { ...base, c: '#6e6a78', d: '#56525f', s: '#8a8694', line: smooth([[-180, -30], [-100, -8], [-80, 8], [-60, 28], [-30, 38], [0, 40], [30, 38], [60, 28], [80, 8], [100, -8], [180, -30]]), strands: [] };   // 4.2.0 đầu đinh: shaved close, no front volume
    case 'messy': case 'spiky': case 'curls': return mk('messy', top);
    case 'balding': return mk('balding', [], { bald: true });
    case 'fringe': return mk('bangs', top, { back: mass(1.25, 1.0, c) });
    case 'long': return mk('bangs', top, { back: mass(2.0, 1.02, c) });
    case 'loose': return mk('girl', [], { back: mass(2.1, 1.12, c, { locks: 7 }) });   // tóc buông xõa: let down, no fringe (4.3.0: locks, sway)
    case 'bob': return mk('bangs', top, { back: mass(0.98, 1.08, c) });
    case 'ponytail': return mk('girl', [], parts([[180, 28, tail(180, 28, 1.2, 0.36, c)]]));
    case 'sidePony': return mk('girl', [], parts([[118, -2, tail(118, -2, 0.85, 0.24, c)]]));
    case 'pigtails': return mk('bangs', top, parts([[104, -4, tail(104, -4, 0.75, 0.2, c)], [-104, -4, tail(-104, -4, 0.75, 0.2, c)]]));
    case 'bun': return mk('girl', [], parts([[180, 52, knot(180, 52, 1.28, 0.36, c)]]));
    case 'lowTail': return mk(o.bangs ? 'bangs' : 'girl', o.bangs ? top : [], parts([[180, -20, (g, x) => { tail(180, -20, 1.5, 0.34, c)(g, x); bowAt(g, x, 180, -22, 1.16, o.hairBow || '#f4f2ea', 0.26); }]]));
    case 'braids': return mk(o.bangs ? 'bangs' : 'girl', o.bangs ? top : [], parts([100, -100].map(a => [a, -22, braid(a, c, o.hairBow || '#d8322e')])));
    case 'lowBun': return mk('girl', [], { strands: BUN_STRANDS, ...parts([[180, -14, knot(180, -14, 1.3, 0.36, c)]]), ...(o.wisps ? { back: wisps([[150, -30, 0.55, 0.15], [-128, -18, 0.6, 0.2]].slice(0, o.wisps), c) } : {}) });   // búi tóc thấp; wisps: n loose strands at the nape
    case 'bunXo': { const tl = tail(180, -26, 1.25, 0.3, c), ws = wisps([[146, -30, 0.8, 0.04], [-160, -34, 0.65, 0.05], [-92, -8, 0.55, 0.05]], c);   // 4.3.0 búi xổ: the bun slipped low, a loose hank falling from it, a few strands
      return mk('girl', [], { strands: BUN_STRANDS, ...parts([[180, -18, knot(180, -18, 1.3, 0.38, c, 1)]]), back: (g, x, over) => { tl(g, x); ws(g, x); } }); }   // 4.3.0 búi xổ: the bun half undone, strands falling at the nape and temples
    default: return mk('boy', top);
  }
}
// ------------------------------------------------------------ hats: a dome above a latitude, a strip, a brim
const ringPts = (x, lat, r) => { const q = []; for (let a = -180; a < 180; a += 6) q.push(x.hpt(a, lat, r)); return q; };
const trace = (g, q) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); };
const strip = (g, x, lo, hi, c, r = 1.1) => {
  const v = []; for (let a = 0; a < 360; a += 5) v.push([x.hpt(a, lo, r), x.hpt(a, hi, r)]);
  let s = v.findIndex(([p]) => p.n <= -0.02), run = []; if (s < 0) s = 0;
  const put = () => { if (run.length > 2) { trace(g, [...run.map(q => q[0]), ...run.map(q => q[1]).reverse()]); g.closePath(); x.blob(g, c, x.iw); } run = []; };
  for (let i = 0; i < v.length; i++) { const q = v[(s + i) % v.length]; if (q[0].n > -0.02) run.push(q); else put(); } put();
};
const disc = (g, x, lat, r, c) => { trace(g, ringPts(x, lat, r)); g.closePath(); x.blob(g, c, x.iw); };
const dome = (lat) => (g, x, c) => x.cover(g, () => lat, 1.13, c, tone(c, -0.25));
const visor = (g, x, c, lat = 22, at = 0) => { if (x.hpt(at, 0).n < -0.35) return; const q = []; for (let a = -58; a <= 58; a += 6) q.push(x.hpt(a + at, lat - 3 - 15 * Math.cos(a / 58 * 1.5708), 1.12 + 0.36 * Math.cos(a / 58 * 1.5708))); const m = x.hpt(at, lat + 6, 1.1); trace(g, q); g.quadraticCurveTo(m.x, m.y, q[0].x, q[0].y); g.closePath(); x.blob(g, c, x.iw); };
// 4.9 nón seen from above / below: from above the brim shows its rings and ribs around the peak; from below the dark inside of the brim
const nonView = (g, x, q, t, top, rim, under, rib) => {
  const c = { x: q.reduce((a, p) => a + p.x, 0) / q.length, y: q.reduce((a, p) => a + p.y, 0) / q.length };
  if (t.n > 0.55) { trace(g, q); g.closePath(); x.blob(g, rim, x.iw);
    g.save(); trace(g, q); g.closePath(); g.clip(); const sh = { x: t.x + (t.x - c.x) * 0.2 + x.R * 0.35, y: t.y + (t.y - c.y) * 0.2 + x.R * 0.3 }; const gr = g.createRadialGradient(sh.x, sh.y, x.R * 0.1, sh.x, sh.y, x.R * 1.6); gr.addColorStop(0, 'rgba(60,40,20,.35)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = gr; g.fillRect(c.x - x.R * 3, c.y - x.R * 3, x.R * 6, x.R * 6); g.restore();
    for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); q.forEach((p, i) => { const X = t.x + (p.x - t.x) * k, Y = t.y + (p.y - t.y) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.strokeStyle = rib; g.lineWidth = x.thin; g.stroke(); }
    for (let i = 0; i < q.length; i += 2) x.line(g, [t, { x: t.x + (q[i].x - t.x) * 0.96, y: t.y + (q[i].y - t.y) * 0.96 }], x.thin * 0.8, rib);
    g.beginPath(); g.arc(t.x, t.y, x.R * 0.06, 0, 7); g.fillStyle = rib; g.fill(); return true; }
  if (t.n < -0.08) { let l = q[0], r = q[0]; const at = (p) => p.x * x.rt.x + p.y * x.rt.y; for (const p of q) { if (at(p) < at(l)) l = p; if (at(p) > at(r)) r = p; }
    g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(t.x, t.y); g.lineTo(r.x, r.y); g.closePath(); x.blob(g, top, x.iw);   // the cone above the brim still hides the top of the head
    trace(g, q); g.closePath(); x.blob(g, under, x.iw);
    for (let i = 0; i < q.length; i += 2) x.line(g, [{ x: c.x + (q[i].x - c.x) * 0.55, y: c.y + (q[i].y - c.y) * 0.55 }, { x: c.x + (q[i].x - c.x) * 0.95, y: c.y + (q[i].y - c.y) * 0.95 }], x.thin * 0.8, rib);
    return true; }
  return false; };
const HATS = {
  headband: (c) => (g, x) => strip(g, x, 26, 38, c, 1.1),
  cap: (c) => (g, x) => { dome(24)(g, x, c); visor(g, x, tone(c, -0.2)); },
  capBack: (c) => (g, x) => { visor(g, x, tone(c, -0.2), 22, 180); dome(24)(g, x, c); },
  beanie: (c) => (g, x) => { dome(22)(g, x, c); strip(g, x, 18, 34, tone(c, -0.15), 1.17); },
  policeCap: (c) => (g, x) => { dome(26)(g, x, c); strip(g, x, 24, 34, tone(c, -0.35), 1.16); visor(g, x, '#16161c', 24); const p = x.hpt(0, 46, 1.14); if (p.n > 0.1) { g.beginPath(); g.arc(p.x, p.y, x.R * 0.09, 0, 7); x.blob(g, '#e2b84a', x.thin); } },
  hardhat: (c) => (g, x) => { disc(g, x, 22, 1.34, tone(c, -0.12)); dome(22)(g, x, c); strip(g, x, 16, 24, tone(c, -0.1), 1.2); },
  fireHelmet: (c) => (g, x) => { disc(g, x, 20, 1.4, tone(c, -0.2)); dome(20)(g, x, c); strip(g, x, 13, 22, tone(c, -0.2), 1.24); },
  tophat: (c) => (g, x) => { disc(g, x, 30, 1.35, c); dome(30)(g, x, c); },
  chefHat: () => (g, x) => { const a = x.hpt(0, 90, 1.28); for (const k of [-0.5, 0.5, 0]) { g.beginPath(); g.arc(a.x + x.rt.x * k * x.R, a.y + x.rt.y * k * x.R, x.R * 0.55, 0, 7); x.blob(g, '#f6f4ee', x.iw); } dome(24)(g, x, '#f6f4ee'); },
  nurseCap: () => (g, x) => strip(g, x, 52, 72, '#f8f6f2', 1.14),
  crown: () => (g, x) => strip(g, x, 40, 58, '#f2c21a', 1.16),
  kepi: (c) => (g, x) => { const P = (u, v) => ({ x: x.HC.x + (x.rt.x * u + x.up.x * v) * x.R, y: x.HC.y + (x.rt.y * u - x.up.y * v) * x.R }), q = [P(-1.02, 0.42), P(-1.2, 0.9), P(-1.05, 1.14), P(0, 1.36), P(1.05, 1.14), P(1.2, 0.9), P(1.02, 0.42)];
    g.beginPath(); g.moveTo(q[0].x, q[0].y); g.lineTo(q[1].x, q[1].y); g.quadraticCurveTo(q[2].x, q[2].y, q[3].x, q[3].y); g.quadraticCurveTo(q[4].x, q[4].y, q[5].x, q[5].y); g.lineTo(q[6].x, q[6].y); g.closePath(); x.blob(g, c, x.iw); g.beginPath(); g.moveTo(q[1].x, q[1].y); const m = P(0, 0.84); g.quadraticCurveTo(m.x, m.y, q[5].x, q[5].y); g.strokeStyle = x.INK; g.lineWidth = x.thin; g.stroke();
    strip(g, x, 26, 40, '#c5302a', 1.12); visor(g, x, '#8a6a48', 24); const p = x.hpt(0, 46, 1.2); if (p.n > 0.1) { g.beginPath(); g.arc(p.x, p.y, x.R * 0.13, 0, 7); x.blob(g, '#e2b84a', x.thin); g.beginPath(); g.arc(p.x, p.y, x.R * 0.065, 0, 7); g.fillStyle = '#c5302a'; g.fill(); } },
  muCoi: (c) => (g, x) => { disc(g, x, 22, 1.42, tone(c, -0.14)); dome(24)(g, x, c); strip(g, x, 24, 32, tone(c, -0.2), 1.17); },
  taiBeo: (c) => (g, x) => { disc(g, x, 22, 1.5, tone(c, -0.12)); dome(26)(g, x, c); strip(g, x, 26, 33, tone(c, -0.22), 1.16); },
  baoHiem: (c) => (g, x) => { dome(20)(g, x, c); strip(g, x, 20, 27, tone(c, -0.25), 1.14); visor(g, x, '#3a3a48', 28); },
  // khăn vấn: a velvet roll round the head
  khanVan: (c) => (g, x) => { strip(g, x, 30, 50, c, 1.08); for (const a of [-70, -40, -10, 20, 50, 80]) { const p = x.hpt(a, 33, 1.12), q = x.hpt(a + 14, 48, 1.12); if (p.n > 0.15 && q.n > 0.1) x.line(g, [p, q], x.thin, tone(c, 0.25)); } },
  khanLau: (c) => (g, x) => { dome(30)(g, x, c); strip(g, x, 26, 36, tone(c, -0.08), 1.14); },
  bangDo: (c) => (g, x) => strip(g, x, 38, 48, c, 1.1),
  // nón lá: a straw cone
  nonLa: () => (g, x) => {
    const q = ringPts(x, 17, 1.56), t = x.hpt(0, 90, 1.5); if (nonView(g, x, q, t, '#ecd9a4', '#e2cc90', '#9c824a', '#b89c5c')) return;
    let l = q[0], r = q[0]; const at = (p) => p.x * x.rt.x + p.y * x.rt.y; for (const p of q) { if (at(p) < at(l)) l = p; if (at(p) > at(r)) r = p; }
    trace(g, q); g.closePath(); x.blob(g, '#c9b070', x.iw); g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(t.x, t.y); g.lineTo(r.x, r.y); g.quadraticCurveTo((l.x + r.x) / 2, (l.y + r.y) / 2 + x.R * 0.12, l.x, l.y); g.closePath(); x.blob(g, '#ecd9a4', x.iw);
    for (const k of [0.35, 0.65]) x.line(g, [{ x: l.x + (t.x - l.x) * k, y: l.y + (t.y - l.y) * k }, { x: r.x + (t.x - r.x) * k, y: r.y + (t.y - r.y) * k }], x.thin, '#b89c5c');
  },
  // 4.5.0 nón mê: an old, sun-darkened nón lá with a frayed, torn brim (bà Tư, tập 2). Worn a little askew: the role's head tilt does that.
  nonMe: () => (g, x) => {
    const q = ringPts(x, 17, 1.52).map((p, i) => ({ ...p, x: p.x + (Math.sin(i * 2.9) * 0.5) * x.R * 0.05, y: p.y + (Math.sin(i * 5.3 + 1) * 0.5 + (i % 7 === 3 ? 0.9 : 0)) * x.R * 0.06 })), t = x.hpt(0, 90, 1.46);
    if (nonView(g, x, q, t, '#c2a468', '#b89a66', '#6a5232', '#7a5e34')) return;
    let l = q[0], r = q[0]; const at = (p) => p.x * x.rt.x + p.y * x.rt.y; for (const p of q) { if (at(p) < at(l)) l = p; if (at(p) > at(r)) r = p; }
    trace(g, q); g.closePath(); x.blob(g, '#8f7444', x.iw); g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(t.x, t.y); g.lineTo(r.x, r.y); g.quadraticCurveTo((l.x + r.x) / 2, (l.y + r.y) / 2 + x.R * 0.12, l.x, l.y); g.closePath(); x.blob(g, '#c2a468', x.iw);
    for (const k of [0.3, 0.55, 0.78]) x.line(g, [{ x: l.x + (t.x - l.x) * k, y: l.y + (t.y - l.y) * k }, { x: r.x + (t.x - r.x) * k, y: r.y + (t.y - r.y) * k }], x.thin, '#7a5e34');
    const tear = { x: l.x + (r.x - l.x) * 0.68, y: l.y + (r.y - l.y) * 0.68 }; x.line(g, [tear, { x: tear.x + (t.x - tear.x) * 0.22, y: tear.y + (t.y - tear.y) * 0.22 }], x.thin, '#5a4426');   // a split in the leaf
  },
};
// ------------------------------------------------------------ clothes, drawn on the curved front of the body: u -1..1 side to side, t 0 neck .. 1 hem
const poly = (x, pts, c, w) => { const { g, cloth, blob, thin } = x, q = pts.map(p => cloth(...p)); if (q.filter(p => p.n > 0).length < q.length * 0.6) return; trace(g, q); g.closePath(); blob(g, c, w ?? thin * 1.2); };
const both = (x, pts, c) => { for (const s of [-1, 1]) poly(x, pts.map(([u, t]) => [u * s, t]), c); };
const ringSeam = (x, t, w, c) => x.seam(x.g, Array.from({ length: 25 }, (_, i) => [-2 + i / 6, t]), w, c);
const shirtCollar = (x, c) => both(x, [[0.75, 0.02], [0.5, 0.2], [0.1, 0.16], [0, 0.06]], c);
const neckTie = (x, c) => { poly(x, [[-0.07, 0.12], [0.07, 0.12], [0.05, 0.2], [-0.05, 0.2]], tone(c, 0.1)); poly(x, [[-0.05, 0.2], [0.05, 0.2], [0.1, 0.6], [0, 0.7], [-0.1, 0.6]], c); };
const placket = (x, n) => { x.seam(x.g, [[-0.04, 0.12], [-0.04, 0.5], [-0.04, n > 2 ? 1.12 : 0.55]]); for (let i = 0; i < n; i++) x.seam(x.g, [[0.02, 0.3 + i * 0.2], [0.035, 0.305 + i * 0.2]], x.thin * 1.9, '#8a90a8'); };
const PAT = {
  flowers: (x, c, n = 60, u2 = 2) => { const { g, cloth, px } = x; for (let i = 0; i < n; i++) { const u = ((i * 0.5698403) % 1) * 4 - u2, t = 0.1 + ((i * 0.7548777 + 0.31) % 1) * 1.08, p = cloth(u, t); if (p.n < 0.12) continue; flower(g, p.x, p.y, 0.0125 * px, Math.max(0.4, p.n), c, i); } },
  dots: (x, c) => { const { g, cloth, px } = x; for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) { const p = cloth(-2 + (i + (j % 2) / 2) * 0.22, 0.12 + j * 0.125); if (p.n < 0.1) continue; g.beginPath(); g.ellipse(p.x, p.y, 0.011 * px * Math.max(0.4, p.n), 0.011 * px, 0, 0, 7); g.fillStyle = c; g.fill(); } },
  checks: (x, c) => { for (let t = 0.1; t < 1.2; t += 0.15) ringSeam(x, t, 0.018 * x.px, c); for (let u = -1.9; u < 2; u += 0.24) x.seam(x.g, [[u, 0.05], [u, 0.4], [u, 0.8], [u, 1.2]], 0.014 * x.px, c); },
  lines: (x, c) => { for (let u = -1.95; u < 2; u += 0.17) x.seam(x.g, [[u, 0.05], [u, 0.4], [u, 0.8], [u, 1.2]], x.thin * 0.9, c); },
};
const flower = (g, X, Y, r, sq, c, i) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(X + Math.cos(k * 1.257 + i) * r * sq, Y + Math.sin(k * 1.257 + i) * r, r * 0.72, 0, 7); g.fill(); } g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(X, Y, r * 0.5, 0, 7); g.fill(); };
function clothOf(o, top) {
  const c = hexOk(o.color, '#6a7088'), sh = hexOk(o.shirt, '#e8e4dc'), uniform = top === 'tshirt' && o.tie && o.collar && lum(c) > 0.7;
  const cloth = (x) => {
    const { g, seam, patch, thin, px } = x; if (hexOk(o.stripe)) for (const t of [0.42, 0.62]) ringSeam(x, t, 0.035 * px, o.stripe);
    if (o.pat) PAT[o.pat](x, hexOk(o.patC, '#fbe9ee'));
    if (uniform) { MINH.cloth(x); return; }
    if (top === 'shirt') { placket(x, 4); patch(g, [[0.32, 0.36], [0.66, 0.36], [0.66, 0.58], [0.49, 0.62], [0.32, 0.58]], c, thin); if (o.pen) seam(g, [[0.56, 0.31], [0.56, 0.44]], thin * 2.4, '#2c4fb0'); }
    if (top === 'baba' || top === 'dobo') { x.seam(g, [[0, 0.08], [0, 0.5], [0, 1], [0, 1.25]]); for (const q of [0.26, 0.46, 0.66, 0.86]) seam(g, [[0.03, q], [0.045, q + 0.004]], thin * 2, tone(c, lum(c) > 0.5 ? -0.4 : 0.5)); for (const s of [-1, 1]) { patch(g, [[0.26 * s, 0.84], [0.66 * s, 0.84], [0.66 * s, 1.04], [0.26 * s, 1.04]], tone(c, -0.05), thin); if (o.pat && top === 'dobo') { const p = x.cloth(0.46 * s, 0.94); if (p.n > 0.1) flower(g, p.x, p.y, 0.014 * px, 1, hexOk(o.patC, '#fbe9ee'), 2); } } for (const s of [-1, 1]) seam(g, [[0.98 * s, 1.0], [0.98 * s, 1.25]], thin * 1.4); }
    if (top === 'open') { poly(x, [[-0.3, 0.02], [0.3, 0.02], [0.24, 0.5], [0.24, 1.3], [-0.24, 1.3], [-0.24, 0.5]], sh); }
    if (o.side) for (const s of [-1, 1]) seam(g, [[s * 1.0, 0.1], [s * 1.0, 0.6], [s * 1.0, 1.2]], 0.03 * px, o.side);
    if (o.zip) { seam(g, [[0, 0.08], [0, 0.5], [0, 1.2]], thin * 1.6, '#d8d4c8'); }
    if (o.epaulettes) for (const s of [-1, 1]) patch(g, [[0.46 * s, 0.04], [0.84 * s, 0.06], [0.86 * s, 0.15], [0.5 * s, 0.13]], hexOk(o.epaulettes, '#b8302a'), thin);
    if (o.yem) poly(x, [[-0.62, 0.3], [0, 0.04], [0.62, 0.3], [0.5, 0.9], [0, 1.08], [-0.5, 0.9]], o.yem);
    if (top === 'tshirt' && (o.collar || o.buttons)) placket(x, o.buttons ? 4 : 2);
    else if (top === 'hoodie') { patch(g, [[-0.5, 0.66], [0.5, 0.66], [0.66, 0.98], [-0.66, 0.98]], tone(c, -0.1), thin); for (const s of [-0.13, 0.13]) seam(g, [[s, 0.12], [s, 0.3], [s * 1.1, 0.46]], thin * 2.4, hexOk(o.strings, '#f2ece0')); }
    else if (['suit', 'jacket', 'labcoat', 'vest'].includes(top)) {
      const w = top === 'suit' ? 0.2 : 0.26; poly(x, [[-w, 0.02], [w, 0.02], [w * 0.8, 0.5], [w * 0.8, 1.3], [-w * 0.8, 1.3], [-w * 0.8, 0.5]], sh);
      if (top === 'suit') { both(x, [[0.2, 0.02], [0.62, 0.04], [0.5, 0.3], [0.06, 0.6]], tone(c, 0.08)); for (const t of [0.74, 0.92]) seam(g, [[0.02, t], [0.035, t]], thin * 2.2, '#16161c'); }
      else for (const s of [-1, 1]) patch(g, [[0.42 * s, 0.76], [0.78 * s, 0.74], [0.78 * s, 0.96], [0.42 * s, 0.98]], tone(top === 'labcoat' ? '#eeecea' : c, -0.06), thin);
    } else if (top === 'scrubs') { poly(x, [[-0.24, 0.02], [0.24, 0.02], [0, 0.3]], '#f6eee0'); patch(g, [[0.28, 0.4], [0.6, 0.4], [0.6, 0.62], [0.28, 0.62]], c, thin); }
    else if (top === 'aodai') { seam(g, [[0.04, 0.08], [0.4, 0.2], [0.86, 0.3], [1.0, 0.36]]); for (const q of [[0.4, 0.2], [0.8, 0.29]]) seam(g, [q, [q[0] + 0.03, q[1] + 0.006]], thin * 2.2); }
    else if (top === 'dress' && !o.scarf) seam(g, [[0, 0.16], [0, 0.4], [0, 0.6]]);
    if (o.bands) for (const t of [0.5, 0.9]) ringSeam(x, t, 0.03 * px, hexOk(o.bands, '#c8c49a'));
    if (o.hiVis) for (const s of [-0.45, 0.45]) seam(g, [[s, 0.05], [s, 0.5], [s, 1]], 0.03 * px, '#f2e24a');
    if (o.apron) { poly(x, [[-0.5, 0.3], [0.5, 0.3], [0.72, 0.66], [0.72, 1.25], [-0.72, 1.25], [-0.72, 0.66]], hexOk(o.apron, '#3f6a58')); seam(g, [[-0.5, 0.3], [-0.5, 0.05]]); seam(g, [[0.5, 0.3], [0.5, 0.05]]); }
    if (o.nameTag || o.badge) patch(g, [[0.36, 0.34], [0.64, 0.34], [0.64, 0.43], [0.36, 0.43]], hexOk(o.badge || o.nameTag, '#d8d4cc'), thin);
    if (o.belt) ringSeam(x, 0.98, 0.035 * px, hexOk(o.belt, '#1e1e26'));
  };
  const collar = (x) => {
    const { g, seam, cloth: P, thin } = x, sc = hexOk(o.scarf); if (uniform) { MINH.collar(x); return; }
    if (P(0, 0.1).n < -0.05) { if (sc) both(x, [[1.95, 0.0], [1.2, 0.02], [1.2, 0.14], [1.95, 0.14]], sc); return; }
    if (top === 'aodai') poly(x, [[-0.5, -0.04], [0.5, -0.04], [0.5, 0.08], [0, 0.13], [-0.5, 0.08]], tone(c, 0.12));
    else if (top === 'hoodie') both(x, [[0.95, 0.0], [0.6, 0.16], [0.02, 0.2], [0.02, 0.06]], tone(c, 0.1));
    else if (o.collar) shirtCollar(x, hexOk(o.collar, '#f2f0ea'));
    else if (['suit', 'jacket', 'labcoat', 'vest'].includes(top)) shirtCollar(x, tone(sh, 0.12));
    else if (top === 'dress') both(x, [[0.6, 0.02], [0.45, 0.14], [0.1, 0.18], [0, 0.08]], tone(c, 0.25));
    else if (top === 'tshirt') poly(x, [[-0.4, 0.0], [0.4, 0.0], [0.28, 0.1], [0, 0.14], [-0.28, 0.1]], tone(c, -0.12));
    if ((top === 'shirt' || top === 'open') && !o.collar) shirtCollar(x, top === 'open' ? tone(c, 0.08) : tone(c, 0.3));
    if (top === 'baba' || top === 'dobo') { if (o.collarC) both(x, [[0.62, 0.0], [0.5, 0.18], [0.14, 0.2], [0, 0.08]], o.collarC); else poly(x, [[-0.34, 0.0], [0.34, 0.0], [0.2, 0.12], [0, 0.2], [-0.2, 0.12]], '#f6eee0'); }
    if (hexOk(o.tie)) neckTie(x, o.tie);
    if (o.towel) { poly(x, [[0.4, 0.0], [0.72, 0.02], [0.7, 0.6], [0.42, 0.58]], o.towel); }
    if (sc) { both(x, [[0.8, 0.0], [0.5, 0.2], [0, 0.26], [0, 0.04]], sc); poly(x, [[0.02, 0.2], [0.26, 0.22], [0.3, 0.6], [0.1, 0.62]], tone(sc, -0.1)); }
    if (hexOk(o.bow) && top === 'dress') both(x, [[0, 0.17], [0.24, 0.1], [0.24, 0.28]], o.bow);
    if (hexOk(o.lanyard)) { for (const s of [-1, 1]) seam(g, [[0.45 * s, 0.03], [0.2 * s, 0.3], [0, 0.52]], thin * 2, o.lanyard); poly(x, [[-0.1, 0.52], [0.1, 0.52], [0.1, 0.66], [-0.1, 0.66]], '#f4f2ec'); }
    if (o.whistle) { for (const s of [-1, 1]) seam(g, [[0.5 * s, 0.03], [0.26 * s, 0.24], [0, 0.44]], thin * 2, o.whistle); const p = P(0, 0.48), q = 0.03 * x.px; if (p.n > 0) { g.beginPath(); g.arc(p.x, p.y, q, 0, 7); x.blob(g, '#d8d8de', thin); g.beginPath(); g.rect(p.x, p.y - q, q * 1.7, q * 0.9); x.blob(g, '#d8d8de', thin); } }
    if (o.stethoscope) { seam(g, [[-0.45, 0.03], [-0.36, 0.36], [-0.2, 0.5]], thin * 2, '#3a3a44'); seam(g, [[0.45, 0.03], [0.36, 0.36], [0.3, 0.46]], thin * 2, '#3a3a44'); }
  };
  return { cloth, collar };
}
export const DESIGNS = { MINH, ME };
// ------------------------------------------------------------ the roster's wardrobe in Viet Nam (cast.js: ink: '<ROLE>'), after photos taken there:
// Hà Nội and Sài Gòn streets of the 1990s (white short sleeves tucked in, checks, nón lá, white áo dài, low tied hair), school uniforms, police and guard dress
const WHITE = '#f1f2f0', NAVY = '#2f3d66', SLACK = '#34343f', RED = '#d8322e';
const PUPIL = { top: 'tshirt', color: WHITE, collar: '#ffffff', tie: RED, buttons: '#9aa6ba', legs: NAVY, shoes: '#f2f0ea' }, GIRL = { ...PUPIL, lashes: true, legW: 0.98 };
const AODAI = { top: 'aodai', lashes: true, legs: '#dfe3ea', legW: 1.32, shoes: '#e8e0d4' };
const VN = {
  HERO: { ink: 'MINH' }, MOM: { ink: 'ME' },
  BESTIE: { ...GIRL, hair: 'braids', bangs: true, hairBow: RED },
  BRO: { ...AODAI, color: '#f4f3f0', hair: 'long', head: 'bangDo', headColor: '#f08aa8', blush: true, bag: '#e88aa6' },
  RIVAL: { top: 'open', color: '#8a4a3c', pat: 'checks', patC: '#5e2e2a', shirt: '#f0efe8', legs: '#4a5f8c', shoes: '#f0eee8', hair: 'quiff' },
  CLASSMATE: { ...GIRL, hair: 'fringe', head: 'bangDo', headColor: '#c83a5a' },
  CLASSMATE_2: { ...GIRL, legs: null, skirt: NAVY, hair: 'bob', sleeve: 'short' },
  CLASSMATE_3: { ...GIRL, hair: 'lowTail', hairBow: '#5a8ad0', face: 'glasses', sleeve: 'long' },
  BRO_2: { ...PUPIL, sandal: '#8a5a3a', hair: 'short' },
  RIVAL_2: { top: 'jacket2', color: '#3560a8', zip: true, side: '#f2f0ea', collar: '#f2f0ea', legs: '#2c4a86', shoes: '#f2f0ea', hair: 'sidePart' },
  STUDENT_1: { ...GIRL, hair: 'ponytail' }, STUDENT_2: { ...PUPIL, tie: null, top: 'shirt', hair: 'messy', sandal: '#3a3a48' }, STUDENT_3: { ...GIRL, hair: 'lowTail', bangs: true, hairBow: '#f2c24a' }, STUDENT_5: { ...GIRL, legs: null, skirt: NAVY, hair: 'pigtails' },
  LITTLE_SIB: { top: 'dobo', color: '#f2c84a', pat: 'dots', patC: '#e8663c', legs: '#f2c84a', lashes: true, hair: 'pigtails', sandal: '#f29ab8', sandalStyle: 'toOng', blush: true },
  DAD: { top: 'shirt', color: '#e9ecec', tuck: true, belt: '#5a3a24', legs: SLACK, pen: true, sandal: '#5a3a24', hair: 'sidePart' },
  GRANDPA: { top: 'baba', color: '#e6dcc6', legs: '#e6dcc6', legW: 1.15, sandal: '#4a3a30', face: 'glasses', hair: 'balding', hairColor: '#8e8a94', brows: '#8e8a94', mustache: '#9a96a0' },
  GRANDMA: { top: 'baba', color: '#7a4f3c', legs: '#23212b', legW: 1.2, sandal: '#4a3a30', hair: 'lowBun', hairColor: '#8e8a94', brows: '#8e8a94', lashes: true, face: 'glasses', head: 'khanVan', headColor: '#3a2a48', scarf: null },
  TEACHER_F: { ...AODAI, color: '#4f78b8', pat: 'flowers', patC: '#cfe0f4', hair: 'lowBun', face: 'glasses' },
  TEACHER_VN: { ...AODAI, color: '#a8446a', hair: 'long' },
  TEACHER_M: { top: 'shirt', sleeve: 'long', color: '#dfe7f0', tuck: true, belt: '#3a2a24', tie: '#7a2e34', legs: '#3a3d4c', shoes: '#2a2228', hair: 'sidePart', face: 'glasses', lanyard: null },
  PRINCIPAL: { top: 'suit', color: '#5a5f70', shirt: '#f0efe8', tie: '#b8302a', legs: '#5a5f70', shoes: '#18181e', hair: 'balding', hairColor: '#8e8a94', face: 'glasses', belly: 1.12 },
  COACH: { top: 'tshirt', color: '#f1f2f0', collar: '#2f5fa8', stripe: '#2f5fa8', sleeveK: 0.6, legs: '#23305c', legSide: '#f1f2f0', shoes: '#f0eee8', hair: 'short', whistle: '#d8322e' },
  DOCTOR: { top: 'labcoat', shirt: '#a9c8e0', legs: SLACK, shoes: '#2a2228', hair: 'sidePart', face: 'glasses', skirtLen: 0.72, stethoscope: true, nameTag: '#3f6fd0' },
  NURSE: { top: 'dobo', color: '#f3f3f1', collarC: '#f3f3f1', legs: '#f3f3f1', lashes: true, shoes: '#f2f0ea', hair: 'lowBun', head: 'nurseCap', nameTag: '#d8322e' },
  PARAMEDIC: { top: 'shirt', color: '#eef0ee', tuck: true, belt: '#2a2a34', legs: '#2f4f86', shoes: '#1e1e24', hair: 'short', badge: '#d8322e', epaulettes: '#2f4f86' },
  POLICE: { top: 'shirt', color: '#98a552', tuck: true, belt: '#5a3826', legs: '#8a9748', shoes: '#141418', hair: 'short', head: 'kepi', headColor: '#98a552', epaulettes: '#c5302a', badge: '#e2b84a' },
  FIREFIGHTER: { top: 'jacket2', color: '#2c3c5e', zip: true, bands: '#f0d24a', legs: '#2c3c5e', shoes: '#18181e', head: 'fireHelmet', headColor: '#d23a2e', collar: '#22304e', hair: 'short' },
  GUARD: { top: 'shirt', color: '#8fb4d8', tuck: true, belt: '#1e1e26', legs: '#26304c', shoes: '#141418', head: 'cap', headColor: '#26304c', hair: 'short', epaulettes: '#26304c', badge: '#e2b84a', mustache: '#2a2630' },
  CHEF: { top: 'tshirt', color: '#f0efea', legs: '#3a3640', sandal: '#4a3a30', hair: 'short', apron: '#3b5f8c', towel: '#f4e6c8', belly: 1.1 },
  CASHIER: { top: 'dobo', color: '#8a5aa0', pat: 'flowers', patC: '#f0d8f4', legs: '#8a5aa0', legW: 1.15, lashes: true, hair: 'lowBun', sandal: '#c86a4a', apron: null },
  SCIENTIST: { top: 'labcoat', shirt: '#d8e0c8', legs: SLACK, shoes: '#2a2228', hair: 'messy', face: 'glasses', skirtLen: 0.72 },
  WORKER: { top: 'shirt', sleeve: 'long', color: '#3f6296', legs: '#34527e', shoes: '#4a3626', head: 'hardhat', headColor: '#f0c23a', hiVis: '#e8863c', hair: 'short' },
  REPORTER: { top: 'suit', color: '#c8586a', shirt: '#f4f2ec', legs: SLACK, shoes: '#2a2228', hair: 'bob', lashes: true },
  SHADY: { top: 'jacket', color: '#2c2a34', shirt: '#b8b4ac', legs: '#2a2a34', shoes: '#141418', hair: 'slick', face: 'sunglasses' },
  PARENT: { top: 'baba', color: '#b8688a', legs: '#23212b', legW: 1.15, sandal: '#8a5a3a', hair: 'lowBun', lashes: true },
  TEACHER: { top: 'shirt', color: '#eceee8', tuck: true, belt: '#3a2a24', legs: '#4a4438', shoes: '#2a2228', hair: 'sidePart', hairColor: '#8e8a94', face: 'glasses', pen: true },
  BABY_VN: { top: 'tshirt', color: '#f6f0dc', legs: null, shoes: null, hair: 'short', blush: true, yem: RED },
  KID_VN: { ...PUPIL, sleeve: 'short', blush: true, hair: 'sidePart', sandal: '#8a5a3a' },
  DAD_VN: (o) => (o.age < 6 ? { top: 'tshirt', color: '#f6e7a8', hair: 'short', blush: true, legs: 'shorts:#4a6a9c', sandal: '#8a5a3a' } : o.age < 18 ? { ...PUPIL, sleeve: 'short', hair: 'sidePart', face: 'glasses' } : { top: 'shirt', color: '#e4eaf0', tuck: true, belt: '#4a3020', legs: SLACK, shoes: '#2e2a2a', hair: 'sidePart', hairColor: o.age > 55 ? '#8e8a94' : '#26242e', face: 'glasses', pen: true }),
  // extra people of a Vietnamese street: { ...WORKER, ink: 'XE_OM' }
  // 4.2.0 village summer (video "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?"): samples in research/me-doa-thanh-su-that/MAU_VN.md
  // 4.3.0 footwear: village kids wear dép tổ ong (white, sky blue, pink), village adults dép kẹp / quai hậu; chân đất only as a shot state
  // ({ ...TEO, barefoot: true } or wet ≥ 0.5: lội ao), never as a role default.
  TEO: { top: 'tank', color: '#f6d43c', rib: '#d8b42a', legs: 'shorts:#2f5aa8', sandal: '#5fb4e8', sandalStyle: 'toOng', hair: 'sidePart', blush: true, ink: { hair: MINH.hair } },   // the hero as a kid: áo ba lỗ, quần đùi, dép tổ ong xanh da trời; the hero's side part
  TEO_DEP: { top: 'tank', color: '#f6d43c', rib: '#d8b42a', legs: 'shorts:#2f5aa8', sandal: '#eeeee6', sandalStyle: 'toOng', hair: 'sidePart', blush: true, ink: { hair: MINH.hair } },   // + dép tổ ong trắng
  TI: { top: 'tshirt', color: '#5fb0aa', legs: 'shorts:#3c5a90', sandal: '#4f7fb8', sandalStyle: 'toOng', hair: 'buzz', blush: true },   // Tí: đầu đinh, faded old tee, blue dép tổ ong
  MOM_QUE: { top: 'baba', color: '#8a74b8', legs: '#22212a', legW: 1.18, sandal: '#3f5f8a', sandalStyle: 'quaiHau', hair: 'lowBun', lashes: true },   // mẹ ở quê: áo cánh nâu nhạt, quần lụa đen, búi thấp gọn (4.3.0: mẹ luôn búi, không sợi tóc con lắc)
  MOM_QUE_XO: { top: 'baba', color: '#8a74b8', legs: '#22212a', legW: 1.18, sandal: '#3f5f8a', sandalStyle: 'kep', hair: 'lowBun', lashes: true },   // 4.3.0: mẹ mặc định búi gọn; 'bunXo' (búi xổ) chỉ khi shot đặt hair:'bunXo', dép kẹp; chân đất only as a shot state
  DAD_QUE: { top: 'tank', color: '#eef1ec', legs: 'shorts:#4f6e52', sandal: '#3a5a8a', sandalStyle: 'kep', hair: 'short' },   // bố: áo may ô, quần đùi, dép tông
  XE_OM: { top: 'open', color: '#4f6a4a', shirt: '#e8e6dc', legs: '#3a3a46', sandal: '#4a3a30', hair: 'short', head: 'baoHiem', headColor: '#3f7a4a', mustache: '#2a2630' },
  XICH_LO: { top: 'shirt', color: '#b8a888', legs: 'shorts:#4a4438', sandal: '#4a3a30', hair: 'short', head: 'muCoi', headColor: '#7a7a48' },
  GANH_HANG: { top: 'baba', color: '#4f8a86', legs: '#23212b', legW: 1.15, sandal: '#8a5a3a', sandalStyle: 'kep', hair: 'lowTail', lashes: true, head: 'nonLa' },
  NONG_DAN: { top: 'baba', color: '#5a4636', legs: '#23212b', sandal: '#4a3a30', sandalStyle: 'kep', hair: 'short', head: 'nonLa' },
};
// what stays from the role's own outfit: body, name, voice
const bareOf = (o) => { const b = { age: o.age, kid: o.kid, scale: o.scale, girth: o.girth, belly: o.belly, speaker: o.speaker }; for (const k of EXTRA_KEYS) if (o[k] != null) b[k] = o[k]; return b; };   // 4.2.0: wet, mud, marks… ride along
// specOf(outfit): what the pen draws
export function specOf(o = {}) {
  if (o.skin) { const { skin, ...r } = o; return { ...specOf(r), skin: skin === 'ink' ? '#4a4468' : hexOk(skin, null) }; }   // creatures and shadow figures: the same pen, their own skin
  if (typeof o.ink === 'string' && VN[o.ink]) { const w = typeof VN[o.ink] === 'function' ? VN[o.ink](o) : VN[o.ink]; return w ? specOf({ ...bareOf(o), ...w, ink: w.ink || {} }) : specOf({ ...o, ink: {} }); }
  const own = typeof o.ink === 'string' ? DESIGNS[o.ink] : o.hair === 'anime' && o.ink == null ? MINH : null, over = o.ink && typeof o.ink === 'object' ? o.ink : {};
  if (own) { const ex = extrasOf(o); return Object.keys(ex).length ? { ...own, ...ex } : own; }
  const top = o.top || 'tshirt', c = hexOk(o.color, '#6a7088'), body = top === 'labcoat' ? '#f0eeea' : c, legs = o.legs ?? (top === 'scrubs' ? c : o.skirt || top === 'dress' || o.age < 4 || top === 'none' ? null : '#39456b'), shorts = /^shorts:/.test(legs || ''), girl = !!o.lashes;
  const s = { arm: [0.235, 0.215], top: body, sleeveC: hexOk(o.sleeves, body), sleeve: o.sleeve || (['tshirt', 'scrubs', 'dress', 'vest', 'shirt', 'dobo'].includes(top) ? 'short' : 'long'), armW: girl ? 0.94 : 1,
    chest: (o.girth || 1) * (o.belly ? (o.belly + 1) / 2 : 1) * (girl ? 0.96 : 1) * (o.age < 5 ? 1.25 : 1), hem: o.tuck ? -0.09 : top === 'suit' || top === 'jacket' || top === 'baba' || top === 'dobo' ? 0.14 : 0.05, legW: o.legW, sandal: hexOk(o.sandal, null), sandalStyle: o.sandalStyle || (o.kid || (o.age != null && o.age < 16) ? 'toOng' : 'quaiHau'), legSide: hexOk(o.legSide, null), sleeveK: o.sleeveK, legPat: top === 'dobo' && o.pat === 'flowers' ? hexOk(o.patC, '#fbe9ee') : null, hemW: o.belly || 1,
    legs: shorts ? hexOk(legs.slice(7), '#3a4a6a') : hexOk(legs, null), shorts, bare: !legs, shoe: o.sandal ? null : hexOk(o.shoes, o.age < 4 || top === 'none' ? null : '#f0eee8'), lashes: girl, blush: !!o.blush, brow: hexOk(o.brows, null), browW: girl ? 1.15 : 1.7, hair: hairOf(o),
    glasses: o.face === 'glasses' || o.face === 'sunglasses' ? o.face : null, mustache: hexOk(o.mustache, null), beard: hexOk(o.beard, null), bag: hexOk(o.bag, null), ...clothOf(o, top) };
  if (top === 'dress') s.skirt = { c, len: o.skirtLen || 1, w: 1.5 }; else if (o.skirt) s.skirt = { c: hexOk(o.skirt, '#3e3048'), len: 0.92 * (o.skirtLen || 1), w: 1.5 }; else if (top === 'labcoat') s.skirt = { c: body, len: 0.8 * (o.skirtLen || 1), w: 1.12, coat: true };
  if (top === 'aodai') { s.panels = { c, len: 1.7 }; s.waist = 0.86; }
  if (o.pat) s.sleevePat = [o.pat, hexOk(o.patC, '#fbe9ee')];
  if (top === 'none') Object.assign(s, { top: '#f6eee0', sleeve: 'long', sleeveC: '#f6eee0', cloth: null, collar: null });
  if (HATS[o.head]) s.hat = HATS[o.head](hexOk(o.headColor, { hardhat: '#e8b23c', fireHelmet: '#a83028', policeCap: '#2a3a60' }[o.head] || '#3a3a4a'));
  Object.assign(s, extrasOf(o));   // 4.2.0 tank top, barefoot, wet, mud, marks, weed (vn42_people.js)
  if (top === 'tank') { const c0 = s.cloth, rib = hexOk(o.rib, null); s.cloth = (x) => { c0?.(x); if (rib) for (let u = -1.9; u < 2; u += 0.13) x.seam(x.g, [[u, 0.2], [u, 0.7], [u, 1.2]], x.thin * 0.7, rib); tankCloth(x, hexOk(o.skin, '#f6eee0')); }; }
  if (s.wetK) { s.top = wetTone(s.top, s.wetK); s.sleeveC = wetTone(s.sleeveC, s.wetK); if (s.legs) s.legs = wetTone(s.legs, s.wetK); }
  return { ...s, ...over };
}
