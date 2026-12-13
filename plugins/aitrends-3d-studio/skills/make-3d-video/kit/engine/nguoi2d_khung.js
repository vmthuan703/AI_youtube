// engine/nguoi2d_khung.js — 5.4.0: approved FRAMES for the hard poses. One whole drawing per pose, composed after the reference film's own framing
// (camera level with the person, body 3/4 to us, hands resting on something), never bent from the 3D puppet.
// Units of the figure: hips at 0,0, y down, facing screen right. veKhung(ten, p) → { thu, layers…, san (y of the ground), hop [x0,y0,x1,y1] }
//   p: { nv, ln, ex, kh, t, vet, tho, tay: { g|x: { wr:[x,y], el?, k } } real hand targets, chanTran (bare feet) }
import { K, chonNV, ho, lop, phang, noi, ong, NVS, ve, khung, depN, depT } from './nguoi2d_rig.js';
import { S, X, T } from './nguoi2d_dau.js';
import { veNam } from './nguoi2d_nam.js'; import { nhipThan } from './nguoi2d_song.js';
const f1 = (x) => +x.toFixed(1), D = 180 / Math.PI, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]) || 1;
// ---- one leg as a soft drawn shape. h hip, g knee, m ankle, f foot angle (+ = toes up), ch 'n' side foot | 't' foot toward us | 0 none, lat mirrored foot
function chan(C, c, p) {
  const { h, g, m } = c, rb = C.rb, W = 0.45 + 0.55 * C.wb, bp = mix(g, m, 0.28), r = c.r || 1;
  let s = lop([{ d: ong([h, mix(h, g, 0.55), g, bp, mix(g, m, 0.72), m], [46, 43, 35, 33, 24, 19].map((x) => x * rb)) }], C.sk);
  if (p.vet) s += vetChan(C, g, m, p.vet, c.ben);
  if (C.bang && c.xa) { const o = mix(g, m, 0.24); s += T(`translate(${f1(o[0])},${f1(o[1])}) rotate(${f1(Math.atan2(m[1] - g[1], m[0] - g[0]) * D - 90 + 8)})`, `<rect x="-19" y="-9" width="38" height="18" rx="8" fill="#fff" stroke="${K}" stroke-width="2.8"/>` + S('M-6,-9 v18 M6,-9 v18', 2)); }   // the plaster under the far knee
  const bg = c.ch === 0 ? '' : T(`translate(${f1(m[0])},${f1(m[1])}) rotate(${f1(-(c.f || 0))}) scale(${c.lat ? -0.92 : 0.92},0.96)`, c.ch === 't' ? depT() : depN());
  const u = (a, b) => { const d = sub(b, a), l = len(d); return [d[0] / l, d[1] / l]; }, z = (o, v, a, t = 0) => [o[0] + v[1] * a + v[0] * t, o[1] - v[0] * a + v[1] * t];
  let q, nep = '';
  if (C.quan === 'dui' || C.quan === 'vay') { const e = mix(h, g, 0.76), v = u(h, g), b = 51 * W * r; q = [ong([h, mix(h, e, 0.5), mix(h, e, 0.85)], [50, 50, 49].map((x) => x * W * r)), noi([z(mix(h, e, 0.4), v, -46 * W * r), z(e, v, -b), z(e, v, -b * 0.4, 8), z(e, v, b * 0.4, 8), z(e, v, b), z(mix(h, e, 0.4), v, 46 * W * r)])]; }
  else { const t = C.quan === 'xan' ? 0.5 : 0.86, e = mix(g, m, t), v = u(g, m), a = mix(g, m, t - 0.3), b = 45 * W; q = [ong([h, mix(h, g, 0.5), mix(h, g, 0.9), mix(g, m, 0.1), a], [52 * r, 50 * r, 45, 42, 39].map((x) => x * W)), noi([z(a, v, -39 * W), z(e, v, -b), z(e, v, -b * 0.4, 7), z(e, v, b * 0.4, 7), z(e, v, b), z(a, v, 39 * W)])]; }
  const a = u(h, g), b = u(g, m), tr = [b[0] - a[0], b[1] - a[1]], l = len(tr);   // the crease behind a bent knee
  if (l > 0.8 && C.quan === 'dai') { const n = [tr[0] / l, tr[1] / l], o = [g[0] + n[0] * 50 * W, g[1] + n[1] * 50 * W], k = (v, i, j) => S(noi([o, [o[0] - n[0] * i + v[0] * j, o[1] - n[1] * i + v[1] * j]], false), 2.6, '#2f4059'); nep = k([-a[0], -a[1]], 16, 12) + k(b, 14, 14); }
  return { da: s + bg, q, nep };
}
function vetChan(C, g, m, V, ben) { const n = [m[1] - g[1], g[0] - m[0]], l = len(n), z = (t, u) => { const o = mix(g, m, t); return [o[0] + n[0] / l * u * C.rb, o[1] + n[1] / l * u * C.rb]; }; let t = '';
  if (V.scar && V.scar === ben) t += X(noi([[0.8, -13], [0.76, -3], [0.8, 8], [0.87, 14], [0.94, 9], [0.97, -4], [0.9, -15]].map((q) => z(...q))), '#d98f7e', 2.2);
  for (let i = 0; i < (V.welts || 0); i++) t += S(noi([z(0.2 + i * 0.42 / V.welts, -19), z(0.27 + i * 0.42 / V.welts, 19)], false), 5, '#d9605c');
  if (V.marks && V.marks === ben) for (let i = 0; i < 5; i++) t += S(noi([z(0.66 + i * 0.07, -16), z(0.69 + i * 0.07, 12)], false), 7.5, '#8fb0b0') + S(noi([z(0.66 + i * 0.07, -16), z(0.69 + i * 0.07, 12)], false), 5, '#f4faf6');
  if (V.mud) t += X(noi([[0.45, -12], [0.55, 2], [0.5, 12], [0.64, 10], [0.7, -4], [0.6, -16]].map((q) => z(...q))), '#8a6a44', 0.1) + X(noi([[0.78, -16], [0.84, -2], [0.8, 10], [0.96, 12], [1, -14]].map((q) => z(...q))), '#8a6a44', 0.1);
  return t; }
// the knee between a hip and an ankle (thigh a, shin b), bent upward
export function goi(h, m, a, b) { const dx = m[0] - h[0], dy = m[1] - h[1], q = Math.min(a + b - 1, Math.max(Math.abs(a - b) + 1, Math.hypot(dx, dy))), g = Math.atan2(dy, dx), u = Math.acos((a * a + q * q - b * b) / (2 * a * q)); return [h[0] + Math.cos(g - u) * a, h[1] + Math.sin(g - u) * a]; }
const con = (p) => ({ ...(p.con || {}), nv: typeof p.con?.nv === 'object' ? p.con.nv : NVS[p.con?.nv || 'teo'] });
// ---- the frames. d thigh, o shin of this person. g = near leg / the arm on the left of the picture, x = far leg / the arm on the right
// tay: [target x, y, hand shape, elbow side, hand angle from the forearm]
export const KHUNG = {
  // squat: after the film's girl by the fire: back round, forearms folded over the knees
  xom: ({ d, o }) => { const a = 0.4 * o, kn = [0.66 * d, a - 0.94 * o]; return { san: a + 50, lean: 20, bend: 22, dau: 2,
    g: { h: [-34, 12], g: kn, m: [0.36 * d, a], f: 0, ch: 'n' }, x: { h: [34, 6], g: [kn[0] + 82, kn[1] - 4], m: [0.36 * d + 108, a - 12], f: 0, ch: 'n' },
    tg: [kn[0] + 66, kn[1] - 34, 'ru', 1], tx: [kn[0] + 18, kn[1] - 52, 'tha', -1], thu: ['chanX', 'than', 'co', 'chanG', 'tay', 'dau'] }; },
  // squat and work with the hands low in front: washing vegetables, the basket, the fire
  voRau: ({ d, o, p }) => { const a = 0.4 * o, kn = [0.6 * d, a - 0.93 * o]; return { san: a + 50, lean: 34, bend: 24, dau: 10,
    g: { h: [-34, 12], g: kn, m: [0.34 * d, a], f: 0, ch: 'n' }, x: { h: [34, 6], g: [kn[0] + 104, kn[1] + 6], m: [0.34 * d + 126, a - 14], f: 0, ch: 'n' },
    tg: [kn[0] + 150 + 12 * Math.sin((p.t || 0) * 5), a - 26 + 6 * Math.cos((p.t || 0) * 5), 'ru', 1], tx: [kn[0] + 196 - 12 * Math.sin((p.t || 0) * 5), a - 40 - 6 * Math.cos((p.t || 0) * 5), 'ru', 1], thu: ['chanX', 'than', 'co', 'chanG', 'tay', 'dau'] }; },
  // sitting on the ground, one leg out, one knee up, leaning back on a hand
  bet: ({ d, o }) => { const h = [34, 8], m = [0.98 * d, 4]; return { san: 56, lean: -11, bend: 10, dau: -2, tl: 0.94,
    g: { h: [-24, 12], g: [0.92 * d, 14], m: [0.92 * d + 0.93 * o, 22], f: 66, ch: 'n' }, x: { h, g: goi(h, m, 0.95 * d, 0.97 * o), m, f: 0, ch: 'n' },
    tg: [-168, 22, 'chong', -1, { a: -86 }], lg: 1, tx: (({ g }) => [g[0] + 66, g[1] + 34, 'ru', -1])({ g: goi(h, m, 0.95 * d, 0.97 * o) }), thu: ['chanX', 'than', 'co', 'chanG', 'tay', 'dau'] }; },
  // both knees drawn up, arms around the shins
  boGoi: ({ d, o }) => { const h = [-30, 10], m = [0.66 * d, 6], k = goi(h, m, 0.96 * d, 0.97 * o); return { san: 56, lean: 12, bend: 18, dau: 4,
    g: { h, g: k, m, f: 0, ch: 'n' }, x: { h: [30, 6], g: [k[0] + 60, k[1] + 2], m: [m[0] + 70, m[1] - 8], f: 0, ch: 'n' },
    tg: [k[0] + 84, k[1] + 62, 'nam', 1], tx: [k[0] + 62, k[1] + 34, 'tha', -1], thu: ['chanX', 'than', 'co', 'chanG', 'tay', 'dau'] }; },
  // cross-legged on the mat, hands resting in the lap
  xepBang: ({ d, o }) => ({ san: 92, lean: 4, bend: 14, dau: 4, tl: 0.9,
    g: { h: [-34, 14], g: [-0.74 * d, 44], m: [-0.74 * d + 0.92 * o, 66], f: -4, ch: 'n' }, x: { h: [34, 12], g: [0.86 * d, 40], m: [0.86 * d - 0.95 * o, 58], f: 0, ch: 'n', lat: 1 },
    tg: [-0.4 * d, -22, 'tha', 1, 8], tx: [0.52 * d, -24, 'tha', -1, -8], thu: ['than', 'chanX', 'chanG', 'co', 'tay', 'dau'] }),
  // on a chair, a stool or the bed edge, 3/4 to us: thighs come toward the viewer, hands in the lap. gheCao = seat height in units
  ngoiGhe: ({ d, o, p }) => { const H = p.gheCao ?? o + 52, y = Math.min(48 + H - 51, 44 + 0.97 * o), k = Math.min(52, y - 0.93 * o); return { san: 48 + H, ghe: 48, lean: 4, bend: 14, dau: 4, tl: 0.92,
    g: { h: [-34, 2], g: [0.2 * d, k + 6], m: [0.16 * d, y], f: 0, ch: 'n' }, x: { h: [38, -2], g: [0.2 * d + 92, k], m: [0.2 * d + 112, y - 12], f: 0, ch: 'n' },
    tg: [0.2 * d + 14, 2, 'tha', 1], tx: [0.2 * d + 44, 0, 'tha', -1], thu: ['than', 'chanX', 'chanG', 'co', 'tay', 'dau'] }; },
  // kneeling, sitting back on the heels
  quy: ({ d, o }) => ({ san: 84, lean: 8, bend: 18, dau: 8, tl: 0.94, ex: 'lo',
    g: { h: [-30, 6], g: [0.84 * d, 40], m: [0.84 * d - 0.97 * o - 30, 58], f: 8, ch: 'n', lat: 1 }, x: { h: [34, 2], g: [0.84 * d + 62, 32], m: [0.84 * d + 20 - 0.9 * o, 48], f: 8, ch: 0 },
    tg: [0.42 * d, -22, 'tha', 1], tx: [0.42 * d + 74, -26, 'tha', -1], thu: ['chanX', 'than', 'chanG', 'co', 'tay', 'dau'] }),
  // two people in ONE drawing (p.con = { nv, ex, kh }): the child pressed against the chest, the grown-up bends the head over it, a hand on its back and one on its hair
  om: ({ d, o, C, p }) => { const c = con(p), k = c.nv.cao / C.cao, X0 = 158 * k; return { san: d + o + 51, lean: 5, bend: 6, dau: 15, ex: 'hien', matNham: 1,
    tg: [X0 + 44, -30, 'che', 1, { a: 78 }], tx: [X0 + 74 * k, d + o + 51 - 690 * k, 'che', -1, { a: -70 }], doi: { X0, k }, thu: ['chanR', 'than', 'co', 'dau', 'tayX', 'con', 'conTay', 'tayG', 'conDau'] }; },
  // the child lying across the lap of the mother who sits on the mat: one hand on its belly, the other arm under its head
  be: ({ d, o }) => ({ san: 92, lean: 8, bend: 22, dau: 21, tl: 0.92, ex: 'lo', nhin: [0.8, 1],
    g: { h: [-34, 14], g: [-0.74 * d, 44], m: [-0.74 * d + 0.92 * o, 66], f: -4, ch: 'n' }, x: { h: [34, 12], g: [0.86 * d, 40], m: [0.86 * d - 0.95 * o, 58], f: 0, ch: 'n', lat: 1 },
    tx: [170, -70, 'tha', -1], tg: [24, -92, 'che', 1], thu: ['than', 'chanX', 'chanG', 'co', 'dau', 'tayX', 'con', 'tayG'] }),
  // collapsed on hands and knees, head hanging
  guc: ({ d, o, C }) => ({ san: 0.8 * d + 34, v: 'nghieng', vd: '34', lean: 70 + (d - 186) * 0.5 - C.lung[0], bend: 38, dau: 36, ex: 'khoc', truoc: 'g', mong: 'M-40,-58 C-74,-40 -78,10 -56,40 C-30,56 20,52 50,40 L54,-50Z',
    g: { h: [0, 0], g: [0.22 * d, 0.8 * d], m: [0.22 * d - o, 0.8 * d + 6], f: 0, ch: 'n', lat: 1 }, x: { h: [10, 0], g: [0.22 * d + 46, 0.8 * d - 10], m: [0.22 * d + 46 - o, 0.8 * d - 6], f: 0, ch: 0 },
    tg: [300, 0.8 * d + 14, 'chong', 1, { a: 84 }], lg: -1, tx: [370, 0.8 * d, 'chong', 1, { a: 84 }], lx: -1, thu: ['xa', 'chanX', 'chanG', 'than', 'tay', 'co', 'dau'] }),
};
// ---- 5.5.0: the way into a frame and out of it. p.den = { ten, a } with a = the nine rhythm channels of one moment (engine/nguoi2d_nhip.js, made in Blender; 0 standing, 1 in the pose).
// Every in-between is a fresh drawing: planted feet stay where they are, the hips travel, the knees follow. neo = the foot that never moves, cui = degrees of forward lean on the way, vong = detour of the hips, theo = the hands ride on the knees
export const CHUYEN = { xom: { nhip: 'xom', neo: 'g', cui: 17, theo: 1 }, voRau: { nhip: 'xom', neo: 'g', cui: 8 }, boGoi: { nhip: 'san', neo: 'g', cui: 18, theo: 1 }, ngoiGhe: { nhip: 'ghe', neo: 'g', cui: 27 }, quy: { nhip: 'quy', neo: 'g', cui: 9, vong: 105 }, xepBang: { nhip: 'san', neo: 'm', cui: 24 }, bet: { nhip: 'san', neo: 'x', cui: 20 } };
const nho = (x) => Math.max(0, Math.min(1, x)), em = (x) => { x = nho(x); return x * x * (3 - 2 * x); }, so = (a, b, t) => a + (b - a) * t;
export function chuyenCua({ d, o, C, p }) {
  const { ten, a } = p.den, c = CHUYEN[ten], T1 = KHUNG[ten]({ d, o, C, p }), q = em(a.cao), w = T1.x.m[0] - T1.g.m[0], yen = c.neo === 'g', w0 = yen ? Math.max(66, Math.min(114, w)) : 96, dG = 8 - w0 / 2, dX = 8 + w0 / 2, sD = 59 + d + o;
  const hipT = c.neo === 'x' ? dX - T1.x.m[0] : c.neo === 'm' ? 8 - (T1.x.m[0] + T1.g.m[0]) / 2 : dG - T1.g.m[0], hx = hipT * a.ngang + (c.vong || 0) * a.vong, san = so(sD, T1.san, a.cao);
  const chanO = (n, x0) => { const t = T1[n], x1 = hipT + t.m[0], di = Math.abs(x1 - x0) > 24, cheo = c.neo === 'm', b = cheo ? em(a.cao * 1.1) : a.buoc, mui = t.lat && !cheo ? em(a.cao / 0.45) * (1 - em((a.cao - 0.55) / 0.3)) : 0, cao0 = n === 'g' ? 50 : 62, m = [so(x0, x1, b) - hx, san - so(cao0, T1.san - t.m[1], nho(Math.max(b, a.cao))) - (di ? 16 * Math.sin(Math.PI * nho(b)) : 0) - 24 * mui], h = mix(n === 'g' ? [-34, 12] : [34, 6], t.h, nho(a.cao));
    const thang = Math.min(1, len(sub(m, h)) / (d + o) * 1.0006), L1 = so(d * thang, len(sub(t.g, t.h)), q), L2 = so(o * thang, len(sub(t.m, t.g)), q), M = sub(t.m, t.h), G = sub(t.g, t.h), ben = M[0] * G[1] - M[1] * G[0] < 0 ? 1 : -1, k = sub(m, h), dd = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 1, len(k))), u = Math.atan2(k[1], k[0]) - ben * Math.acos((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd));
    const lat = t.lat && a.cao > (cheo ? 0.5 : 0.8); return { h, g: [h[0] + Math.cos(u) * L1, Math.min(san - 40, h[1] + Math.sin(u) * L1)], m: L1 + L2 < len(k) ? [h[0] + k[0] / len(k) * dd, h[1] + k[1] / len(k) * dd] : m, f: t.lat ? (cheo ? (lat ? t.f : 0) : lat ? so(34, t.f, nho((a.cao - 0.8) / 0.2)) : -44 * em(a.cao / 0.5)) : so(0, t.f, nho(b)), ch: t.ch === 0 && a.cao > 0.8 ? 0 : 'n', lat }; };
  const g = chanO('g', dG), x = chanO('x', dX), lean = T1.lean * a.than + c.cui * a.cui, tay = (n, w) => { const t = T1['t' + n], k = n === 'g' ? g : x, z = c.theo ? [k.g[0] + t[0] - T1[n].g[0], k.g[1] + t[1] - T1[n].g[1]] : t, r = n === 'g' ? [-100 + lean * 1.5, -44] : [118 + lean * 2.5, -46], v = mix(r, z, w), up = Math.sin(Math.PI * nho(w)); return [v[0] + up * 46, v[1] - up * 16, w > 0.5 ? t[2] : 'tha', t[3] ?? 1, t[4]?.a != null ? { a: t[4].a, w: nho(w) } : (t[4] || 0) * nho(w)]; };
  const xuong = a.cao > 0.5; return { san, hip: hx - hipT, lean, bend: so(2, T1.bend, a.than), dau: T1.dau * a.than + a.dau, tl: so(1, T1.tl ?? 1, a.than), g, x, tg: tay('g', a.tayG), tx: tay('x', a.tayX), lg: a.tayG > 0.6 ? T1.lg : undefined, lx: a.tayX > 0.6 ? T1.lx : undefined, ex: a.than > 0.6 ? T1.ex : undefined, mong: xuong ? T1.mong : 'M-48,-62 C-60,-40 -60,-34 -50,-24 C-30,-16 30,-16 50,-24 L56,-62Z',
    thu: xuong ? T1.thu : ['chanX', 'chanG', 'than', 'co', 'tay', 'dau'] };
}
KHUNG.chuyen = chuyenCua;
const TRAN = new Set(['xepBang', 'quy', 'guc', 'be']);   // nobody wears sandals on the mat
export function veKhung(ten, p = {}) {
  const nv = typeof p.nv === 'string' ? NVS[p.nv] : p.nv || NVS.teo, nv2 = p.chanTran ?? TRAN.has(p.den?.ten || ten) ? { ...nv, dep: null } : nv; chonNV(nv2, p.ln); p = nhipThan(p, nv2, 0); const C = ho(), B = KHUNG[ten]({ d: C.dui, o: C.ong, C, p }), W = 0.45 + 0.55 * C.wb;
  const goc = { nv: nv2, ln: p.ln, v: B.v || '34', vd: p.vd || B.vd || '34', latDau: p.latDau ?? B.latDau, lean: (B.lean || 0) + (p.tho || 0) * 0.5, bend: B.bend || 0, dau: (B.dau || 0) + (p.dau || 0), ex: p.ex || B.ex, kh: p.kh || (B.matNham ? { mat: 'nham' } : B.nhin ? { lx: B.nhin[0], ly: B.nhin[1] } : undefined), tl: B.tl, lop: 1, truoc: 'gx', dui: 0, _nhip: p._nhip };
  const K0 = khung({ ...goc, tg: { a: -20, b: 40 }, tx: { a: 20, b: -40 } }), arm = (n) => { const t = p.tay?.[n] ? [...p.tay[n].wr, p.tay[n].k || 'tha', p.tay[n].gap ?? (n === 'g' ? 1 : -1), 0, 1.12, 1.12] : B['t' + n]; if (!t) return undefined; const s = K0['t' + n].s, [x, y, k, gap = 1, h, lt = 1, ld = 1] = t;
    const l1 = (p.tay?.[n] && Math.hypot(x - s[0], y - s[1]) < 270 ? 1 : lt) * 150, l2 = (p.tay?.[n] && Math.hypot(x - s[0], y - s[1]) < 270 ? 1 : ld) * 128, dx = x - s[0], dy = y - s[1], dd = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), g = Math.atan2(dx, dy), u = Math.acos((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd)), q = g - gap * u, el = [s[0] + Math.sin(q) * l1, s[1] + Math.cos(q) * l1], wr = [s[0] + Math.sin(g) * dd, s[1] + Math.cos(g) * dd];
    return { P: { sh: s, el, wr }, k, h: h?.a != null ? (h.a - Math.atan2(wr[0] - el[0], wr[1] - el[1]) * D) * (h.w ?? 1) : h ?? 0, gl: B['l' + n] }; };
  const r = ve({ ...goc, tg: arm('g'), tx: arm('x'), truoc: B.truoc || 'gx' });
  const L = {}; for (const n of ['g', 'x']) if (B[n]) L[n] = chan(C, { xa: n === 'x', ben: n === 'g' ? p.benG : p.benX, ...B[n] }, p);
  const mong = B.mong || 'M-56,-62 C-82,-30 -86,20 -62,44 C-30,58 30,56 62,44 L64,-62Z', hong = noi(phang(mong).map(([x, y]) => [x * W, y])), v = (c) => lop(c.q.map((d) => ({ d })), C.mauQuan) + c.nep;
  const lp = { xa: '', chanR: r.chan, than: (B.g ? lop([{ d: hong }], C.mauQuan) : '') + r.than, tay: r.tay, co: r.co, dau: r.dau, chanG: L.g ? L.g.da + v(L.g) : '', chanX: L.x ? L.x.da + v(L.x) : '', do: B.ve ? B.ve(C, r.k) : '' };
  if (B.thu.includes('tayG')) { const e = { tg: arm('g'), tx: arm('x') }; chonNV(nv2, p.ln); lp.tayG = ve({ ...goc, ...e, truoc: 'g' }).tay; lp.tayX = ve({ ...goc, ...e, truoc: 'x' }).tay; }
  if (ten === 'be') { const c = con(p), s = c.nv.cao / C.cao, l = veNam({ nv: { ...c.nv, dep: null }, ln: p.ln, kieu: 'thang', ex: c.ex || 'thuong', kh: c.kh || { mat: 'nham' }, xep: 0, tho: p.tho == null ? 0 : p.tho / (p._nhip ? 2.2 : 1) }); lp.con = T(`translate(-150,-46) rotate(-5) scale(${f1(s * 100) / 100})`, ['xa', 'chan', 'than', 'dau', 'tay', 'co'].map((n) => l[n]).join('')); }
  if (ten === 'om') { const c = con(p), { X0, k } = B.doi, H = c.nv.dui + c.nv.ong + 51, g0 = { nv: c.nv, ln: p.ln, v: '34', lean: 6, bend: 4, dau: 10, ex: c.ex || 'hien', kh: c.kh || { mat: 'nham' }, lop: 1, truoc: 'g', cg: { a: -4, k: 0 }, cx: { a: 5, k: 0 }, tx: { a: -34, b: 0, k: 'nam', lt: 0.5, ld: 0.4 } }, q = khung(g0), sh = q.tg.s, wr = [sh[0] + 190, sh[1] + 128], el = [sh[0] + 84, sh[1] + 120], l = ve({ ...g0, tg: { P: { sh, el, wr }, k: 'che', h: 0, gl: 1 } }), o = (t) => T(`translate(${f1(X0)},${f1(B.san - H * k)}) scale(${-f1(k * 100) / 100},${f1(k * 100) / 100})`, t);
    lp.con = o(l.chan + l.than); lp.conDau = o(l.dau); lp.conTay = o(l.tay); }
  return { ...lp, thu: B.thu, san: B.san, B, k: r.k };
}
export const svgKhung = (r) => r.thu.map((n) => r[n]).join('');
