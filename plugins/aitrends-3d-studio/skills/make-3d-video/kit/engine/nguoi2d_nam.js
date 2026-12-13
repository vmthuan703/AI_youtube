// engine/nguoi2d_nam.js — 5.2.0: lying people, drawn by hand (the bent standing figure looked like a plank on the bed, user 2026-12-13).
// One whole drawing per way of lying, in body units: hips at 0,0, head to the right (+x), y down, the mat line at y = 60 (near side).
//   ngua   on the back, seen from the side a little from above: chest up, one knee up, the near leg loose with the foot fallen outward, a hand on the belly
//   thang  on the back, both legs straight (a stiff or dead body)
//   nghieng on the side, facing the viewer, knees drawn up, hands by the cheek     lung  the same, back to the viewer
// veNam(p) → the same layers as ve(). p: { nv, ln, kieu, ex, kh, dap: { g, x } (kick of each leg 0..1), tho (breath −1..1), tg/tx: { wr, el, k } hands that really do something }
import { K, chonNV, ho, cap, lop, phang, noi, ong, TAY, NVS } from './nguoi2d_rig.js';
import { S, X, T, id, dau } from './nguoi2d_dau.js';
import { nhipThan } from './nguoi2d_song.js';
const f1 = (x) => +x.toFixed(1), D = 180 / Math.PI, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// a bare foot seen from the side: ankle at 0,0, sole down, toes to the right
const BAN = { d: 'M-15,-16 C-21,2 -27,16 -24,27 C-20,37 -4,37 12,36 C30,37 52,38 64,34 C74,30 72,17 60,13 C44,9 28,0 16,-16Z', n: ['M60,24 L70,25', 'M57,15 C61,17 64,19 66,21'] };
// the same foot fallen outward: the sole half turned to the viewer, five toes in a row
const NGA = { d: 'M-15,-14 C-22,4 -24,20 -17,28 C-8,36 8,33 22,29 C40,26 58,22 64,12 C70,2 64,-9 54,-11 C40,-12 28,-13 14,-18Z', n: ['M56,-9 C60,-5 61,-1 58,3', 'M62,0 C64,4 63,8 59,11'] };
const CDAU = { '34': -22, truoc: 0, nghieng: -26, sau34: -10, sau: 0 };
export function veNam(p) {
  chonNV({ ...(typeof p.nv === 'string' ? NVS[p.nv] : p.nv), non: null }, p.ln); const C = ho(); { const d0 = p.dau, q = nhipThan(p, C, 0); if (q !== p) p = { ...q, tho: p.tho ?? q.tho / 2.2, dau: d0 }; }   // a head on a pillow does not sway
  const rb = C.rb, W = 0.5 + 0.5 * C.wb, DC = (C.dui + C.ong) / 352, kieu = p.kieu || 'ngua', lung = kieu === 'lung', hong = kieu === 'nghieng' || lung, tho = p.tho || 0, dap = p.dap || {};
  const at = (o, g, gl = 1, k = 1) => { const a = g / D; return (x, y) => [o[0] + (x * Math.cos(a) - y * gl * Math.sin(a)) * k, o[1] + (x * Math.sin(a) + y * gl * Math.cos(a)) * k]; };
  const net = (d, f) => noi(phang(d).map((q) => f(...q))), ve1 = (d, f, w = 2.9, c) => S(noi(phang(d).map((q) => f(...q)), false), w, c), w0 = (d) => noi(phang(d).map(([x, y]) => [x, y * W]));
  // scars, welts, mud and finger marks on the shin, as on the standing legs
  const vet = (g, m, ben) => { const V = p.vet; if (!V) return ''; const n = [m[1] - g[1], g[0] - m[0]], l = Math.hypot(...n) || 1, z = (t, u) => { const o = mix(g, m, t); return [o[0] + n[0] / l * u * rb, o[1] + n[1] / l * u * rb]; }; let t = '';
    if (V.scar && V.scar === ben) t += X(noi([[0.8, -13], [0.76, -3], [0.8, 8], [0.87, 14], [0.94, 9], [0.97, -4], [0.9, -15]].map((q) => z(...q))), '#d98f7e', 2.2);
    for (let i = 0; i < (V.welts || 0); i++) t += S(noi([z(0.2 + i * 0.42 / V.welts, -19), z(0.27 + i * 0.42 / V.welts, 19)], false), 5, '#d9605c');
    if (V.marks && V.marks === ben) for (let i = 0; i < 5; i++) t += S(noi([z(0.66 + i * 0.07, -16), z(0.69 + i * 0.07, 12)], false), 7.5, '#8fb0b0') + S(noi([z(0.66 + i * 0.07, -16), z(0.69 + i * 0.07, 12)], false), 5, '#f4faf6');
    if (V.mud) { const k = 0.5 + 0.5 * V.mud, d = (ps) => { const q = ps.map(([a, b]) => z(a, b * k)), n = q.length, g = (i) => q[(i + n) % n]; let s = `M${mix(g(-1), g(0), 0.5).map(f1)}`; for (let i = 0; i < n; i++) s += ` Q${g(i).map(f1)} ${mix(g(i), g(i + 1), 0.5).map(f1)}`; return `<path d="${s}Z" fill="#8a6a44"/>`; };   // smears of dried mud, not dots
      t += d([[0.72, -19], [0.8, -4], [0.76, 8], [0.88, 2], [0.94, 14], [1.02, 8], [1.02, -18]]) + d([[0.42, 4], [0.5, 15], [0.58, 12], [0.54, 2]]) + d([[0.6, -14], [0.66, -5], [0.69, -13]]); }
    return t; };
  // ---- one leg: hip, knee, ankle, foot angle, shape of the foot, gl = -1 mirrors the foot
  const chan = (ben, h, g, m, goc, hinh, gl = 1, ngan = 1) => { const bp = mix(g, m, 0.3), f = at(m, goc, gl, rb ** 0.6);
    const da = lop([{ d: ong([h, mix(h, g, 0.55), g, bp, mix(g, m, 0.72), m], [46, 43, 33, 32, 23, 18].map((r) => r * rb)) }, { d: net(hinh.d, f) }], C.sk, hinh.n.map((d) => ve1(d, f, 2.4)).join('')); let q = [];
    if (C.quan === 'dui' || C.quan === 'vay') { const e = mix(h, g, 0.72 * ngan), n = [g[1] - h[1], h[0] - g[0]], l = Math.hypot(...n) || 1, u = [n[0] / l, n[1] / l], b = 49 * W, o = [(g[0] - h[0]) / l * 8, (g[1] - h[1]) / l * 8]; q = [ong([h, mix(h, e, 0.6), e], [47 * W, 47 * W, 46 * W]), noi([[h[0] + u[0] * 44 * W, h[1] + u[1] * 44 * W], [e[0] + u[0] * b, e[1] + u[1] * b], [e[0] + o[0] + u[0] * b * 0.4, e[1] + o[1] + u[1] * b * 0.4], [e[0] + o[0] - u[0] * b * 0.4, e[1] + o[1] - u[1] * b * 0.4], [e[0] - u[0] * b, e[1] - u[1] * b], [h[0] - u[0] * 44 * W, h[1] - u[1] * 44 * W]])]; }
    else { const t = C.quan === 'xan' ? 0.5 : 0.88, e = mix(g, m, t), a = mix(g, m, t - 0.12), n = [m[1] - g[1], g[0] - m[0]], l = Math.hypot(...n) || 1, u = [n[0] / l, n[1] / l], b = 37 * W; q = [ong([h, mix(h, g, 0.5), g, bp, a], [48, 46, 40, 39, 36].map((r) => r * W)), noi([[a[0] + u[0] * 35 * W, a[1] + u[1] * 35 * W], [e[0] + u[0] * b, e[1] + u[1] * b], [e[0] - u[0] * b, e[1] - u[1] * b], [a[0] - u[0] * 35 * W, a[1] - u[1] * 35 * W]])]; }
    return { da: da + vet(g, m, ben), q, h, g, m }; };
  // ---- one arm: shoulder, elbow, wrist, angle and shape of the hand
  const tay = (s, e, w, goc, k = 'tha', gl = 1) => { const f = at(w, goc, gl, rb ** 0.7), t = TAY[k] || TAY.tha, dai = C.tay > 1;
    let o = lop([{ d: ong([s, mix(s, e, 0.5), e, mix(e, w, 0.35), w], [27, 25, 22, 23, 17].map((r) => r * rb)) }, { d: net(t.d, f) }], C.sk, t.n.map((d) => ve1(d, f, 2.6)).join(''));
    const gay = Math.abs((Math.atan2(w[1] - e[1], w[0] - e[0]) - Math.atan2(e[1] - s[1], e[0] - s[0])) * D);
    if (C.tay > 0) { const q = dai ? mix(e, w, Math.min(0.9, C.tay - 1)) : mix(s, e, C.tay), tr = dai ? e : s, n = [q[1] - tr[1], tr[0] - q[0]], l = Math.hypot(...n) || 1, u = [n[0] / l, n[1] / l], r1 = (dai ? 29 : 37) * (0.3 + 0.7 * rb), v = [-u[1] * 5, u[0] * 5];
      o += lop([{ d: dai ? ong([s, mix(s, e, 0.5), e, q], [33, 32, 30, 27].map((r) => r * rb)) : ong([s, mix(s, q, 0.6)], [33 * rb, 34 * rb]) }, { d: noi([[(dai ? mix(e, w, 0.2) : s)[0] + u[0] * 30 * rb, (dai ? mix(e, w, 0.2) : s)[1] + u[1] * 30 * rb], [q[0] + u[0] * r1, q[1] + u[1] * r1], [q[0] + v[0] + u[0] * r1 * 0.4, q[1] + v[1] + u[1] * r1 * 0.4], [q[0] + v[0] - u[0] * r1 * 0.4, q[1] + v[1] - u[1] * r1 * 0.4], [q[0] - u[0] * r1, q[1] - u[1] * r1], [(dai ? mix(e, w, 0.2) : s)[0] - u[0] * 30 * rb, (dai ? mix(e, w, 0.2) : s)[1] - u[1] * 30 * rb]]) }], C.mau);
      const b = mix(q, tr, 9 / l); o += S(noi([[b[0] + u[0] * (r1 - 3), b[1] + u[1] * (r1 - 3)], [b[0] + v[0], b[1] + v[1]], [b[0] - u[0] * (r1 - 3), b[1] - u[1] * (r1 - 3)]], false), C.soc ? 7 : 2.8, C.soc || C.nep); if (dai && gay > 35) o += ''; }
    return o; };
  const A = (x) => -x * DC, H = C.hs / 1.075, kk = (q, d, s) => (d ? [q[0] + 70 * d * s, q[1] - 95 * d] : q);   // a kicking leg rises and shortens
  let xa = '', ch = '', th = '', ta = '', co = '', N, gocDau, vd = 'nghieng', lat = true, than, cg, cx, gau, giua, nep = '', k = {};
  if (!hong) {
    const tg = kieu === 'thang', y0 = -2 * tho;
    cx = tg ? chan(p.benX, [-2, -14], [A(178), -16], kk([A(338), -8], dap.x, 1), 248, NGA, 1) : chan(p.benX, [-4, -18], [A(112), -128], [A(206), -16], 180 - 8, BAN, -1);
    cg = chan(p.benG, [0, 20], kk([A(172), tg ? 24 : 30], (dap.g || 0) * 0.6, 0.6), kk([A(334), tg ? 34 : 42], dap.g, 1), tg ? 236 : 222, NGA, 1);
    than = w0(`M-50,-44 C-20,-58 40,${-52 + y0} 110,${-58 + y0 * 2} C190,${-66 + y0 * 2} 268,${-80 + y0} 330,-74 C366,-70 388,-54 394,-30 C397,-4 392,26 378,48 C330,62 200,60 110,58 C40,60 -20,66 -52,60 C-66,30 -66,-14 -50,-44Z`);
    gau = 'M-50,-44 C-66,-14 -66,30 -52,60'; giua = 'M392,-22 C300,-34 130,-24 -60,-16'; N = [386, p.ngang ? -34 : -18]; gocDau = p.ngang ? 82 : 72; if (!p.ngang) vd = '34';
    nep = ve1('M60,56 C66,40 76,30 90,26', (x, y) => [x, y * W], 2.8, C.nep) + ve1('M146,-56 C140,-44 138,-34 142,-24', (x, y) => [x, y * W], 2.6, C.nep);
  } else {
    cx = chan(p.benX, [-6, 22], [A(lung ? 150 : 122), lung ? 74 : 92], [A(lung ? 300 : 262), lung ? 34 : 64], lung ? 196 : 172, BAN, lung ? 1 : -1);
    cg = lung ? chan(p.benG, [0, -16], [A(128), -50], [A(262), 8], 190, BAN, 1) : chan(p.benG, [0, -12], [A(152), 76], [A(282), 26], 174, BAN, -1);
    than = w0(lung ? `M-54,-58 C-10,-74 50,-58 112,${-50 - 2 * tho} C180,${-42 - 2 * tho} 270,-80 346,-74 C376,-66 392,-40 392,-8 C390,24 380,46 362,54 C280,64 150,60 70,60 C20,62 -30,66 -56,58 C-68,24 -68,-24 -54,-58Z` : `M-54,-60 C-10,-74 50,-56 112,${-48 - 2 * tho} C180,${-40 - 2 * tho} 270,-80 346,-74 C376,-66 390,-42 388,-10 C388,20 384,48 366,58 C290,72 180,74 90,68 C30,66 -24,72 -54,62 C-68,26 -68,-26 -54,-60Z`);
    gau = 'M-54,-60 C-68,-26 -68,26 -54,62'; giua = 'M388,10 C300,26 130,30 -62,16'; N = [384, -6]; gocDau = lung ? 80 : 78; vd = lung ? 'sau' : '34'; lat = !lung;
    nep = ve1(lung ? 'M120,-44 C112,-30 110,-18 114,-8' : 'M96,66 C98,50 108,38 122,34', (x, y) => [x, y * W], 2.8, C.nep) + (lung ? ve1('M20,0 C110,-8 220,-8 330,-2', (x, y) => [x, y * W], 2.4, C.nep) : '');
  }
  // ---- arms: the drawn rest, or the puppet's own hand when it really does something
  const that = (q, s) => (q ? [s, q.el, q.wr, Math.atan2(q.wr[1] - q.el[1], q.wr[0] - q.el[0]) * D, q.k || 'tha', q.gl ?? 1] : null);
  const tx0 = kieu === 'ngua' || kieu === 'thang' ? [[336, -40], [256, -64], [168, -58], 172, 'tha', -1] : lung ? null : [[356, 40], [372, 84], [424, 66], -22, 'che', 1];
  const tg0 = kieu === 'thang' ? [[338, 20], [196, 50], [72, 54], 176, 'tha', -1] : kieu === 'ngua' ? [[338, 16], [212, 48], [126, -2], 204, 'tha', 1] : lung ? [[346, -44], [216, -34], [104, -42], 176, 'tha', 1] : [[342, -34], [232, 20], [276, 76], 24, 'chong', 1];
  if (p.xep) { tg0.splice(0, 5, [338, 16], [222, 50], [134, 2], 190, 'che'); tx0?.splice(0, 5, [336, -40], [246, -62], [166, -30], 172, 'che'); }   // folded hands, one over the other on the belly
  const ax = that(p.tx, [338, hong ? 30 : -40]) || tx0, ag = that(p.tg, [338, hong ? -40 : 16]) || tg0;
  const gan = (q) => q && Math.hypot(q.wr[0] - N[0] - 90, q.wr[1] - N[1]) < 190, tren = p.xep && !hong, dX = !hong && gan(p.tx), dG = !hong && gan(p.tg); if (ax && !tren && !dX && (!hong || lung || !p.tx)) xa += tay(...ax);
  // ---- clothes
  const q = (c) => lop(c.q.map((d) => ({ d })), C.mauQuan), mong = w0(hong ? 'M40,-58 C0,-68 -40,-56 -50,-20 C-56,20 -44,60 0,66 L50,64Z' : 'M40,-46 C0,-56 -36,-52 -44,-30 C-52,10 -46,52 -10,60 L50,60Z');
  if (hong && !lung) ch += cx.da + q(cx) + cg.da + lop([...cg.q, mong].map((d) => ({ d })), C.mauQuan); else ch += cx.da + q(cx) + cg.da + lop([...cg.q, mong].map((d) => ({ d })), C.mauQuan);
  if (C.bang && !lung) { const o = mix(cg.g, cg.m, 0.3); ch += T(`translate(${f1(o[0])},${f1(o[1] - 4)}) rotate(${f1(Math.atan2(cg.m[1] - cg.g[1], cg.m[0] - cg.g[0]) * D + 78)})`, `<rect x="-21" y="-10" width="42" height="20" rx="9" fill="#fff" stroke="${K}" stroke-width="2.8"/>` + S('M-7,-10 v20 M7,-10 v20', 2)); }
  // neck first, then the shirt with its trim, then the near arm
  const nk = ong([[352, hong ? 0 : -12], mix([352, -8], N, 0.7), [N[0] + 34, N[1] - (hong ? 0 : 8)]], [40, 33, 32].map((r) => r * (0.4 + 0.6 * W)));
  const ic = id(); th += lop([{ d: nk }], C.sk) + lop([{ d: than }], C.mau);
  let tr = ''; if (C.soc) tr += [10, 82, 154, 226, 298].map((x) => S(w0(`M${x},-96 C${x + 18},-40 ${x + 18},30 ${x - 2},90`).replace(/Z$/, ''), 15, C.soc)).join('');
  tr += S(noi(phang(gau).map(([x, y]) => [x + 10, y * W]), false), 2.4, C.nep);
  if (C.ao === 'canh' && !lung) { tr += S(noi(phang(giua).map(([x, y]) => [x, y * W]), false), 2.8); for (const t of [0.14, 0.32, 0.5, 0.68, 0.86]) { const P = phang(giua), o = P[Math.round(t * (P.length - 1))]; tr += `<circle cx="${f1(o[0])}" cy="${f1(o[1] * W + 11)}" r="4" fill="${C.vien}" stroke="${K}" stroke-width="1.8"/>`; } }
  th += `<clipPath id="${ic}"><path d="${than}"/></clipPath><g clip-path="url(#${ic})">${tr}</g>` + nep;
  // collar: a band around the neck hole
  const cb = hong ? 'M374,-40 C392,-26 396,14 378,44 C370,48 364,46 362,40 C376,14 374,-16 362,-32Z' : 'M372,-62 C394,-44 396,-6 384,22 C376,26 368,24 366,18 C376,-6 374,-36 358,-52Z'; th += X(w0(C.coBe ? cb.replace('362,40', '350,52').replace('366,18', '350,34') : cb), C.vien, 3.2);
  if (tren && ax) ta += tay(...ax); if (ag && !dG) ta += tay(...ag); if (hong && !lung && ax && p.tx) co += tay(...ax);
  if (dX) co += tay(...ax); if (dG) co += tay(...ag);   // a hand at the face is drawn over it
  // ---- head: sunk into the pillow
  const xoay = gocDau + (p.dau || 0), da = T(`translate(${f1(N[0] + 8)},${f1(N[1])}) rotate(${f1(xoay)}) scale(${lat ? -C.hs : C.hs},${C.hs}) translate(${-CDAU[p.vd || vd]},-112)`, dau(p.vd || vd, p.ex || 'thuong', p.kh || {}));
  // ---- the pillow gives under the head, and the thin blanket lies over the belly and the legs: both belong to the drawing, so nothing floats
  let goi = '', goi2 = '', chan2 = ''; const HX = N[0] + 8 + Math.sin(xoay / D) * 112 * C.hs, HY = N[1] - Math.cos(xoay / D) * 112 * C.hs;
  if (p.goi) { const x = HX + 6, y = 60, d = `M${f1(x - 168)},${y - 8} C${f1(x - 190)},${y - 50} ${f1(x - 146)},${y - 124} ${f1(x - 100)},${y - 112} C${f1(x - 60)},${y - 40} ${f1(x + 40)},${y - 38} ${f1(x + 96)},${y - 74} C${f1(x + 140)},${y - 92} ${f1(x + 190)},${y - 76} ${f1(x + 186)},${y - 38} C${f1(x + 196)},${y - 6} ${f1(x + 168)},${y + 14} ${f1(x + 120)},${y + 14} C${f1(x + 30)},${y + 20} ${f1(x - 80)},${y + 18} ${f1(x - 136)},${y + 12} C${f1(x - 160)},${y + 10} ${f1(x - 166)},${y + 4} ${f1(x - 168)},${y - 8}Z`, i2 = id();
    const hoa = (a, b, r) => [0, 72, 144, 216, 288].map((t) => `<circle cx="${f1(a + Math.cos(t / D) * r)}" cy="${f1(b + Math.sin(t / D) * r)}" r="${f1(r * 0.72)}" fill="#ee9fb0"/>`).join('') + `<circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(r * 0.55)}" fill="#f7d774"/>`;
    goi = X(d, '#fbe9e6', 3.4) + `<clipPath id="${i2}"><path d="${d}"/></clipPath><g clip-path="url(#${i2})">${hoa(x - 128, y - 24, 10)}${hoa(x + 148, y - 48, 12)}${hoa(x + 92, y - 8, 10)}${hoa(x - 60, y + 2, 9)}${hoa(x + 14, y + 4, 9)}</g>` + S(`M${f1(x + 92)},${y - 66} C${f1(x + 104)},${y - 56} ${f1(x + 108)},${y - 46} ${f1(x + 106)},${y - 36} `, 2.6, '#c98d92');
    const m = `M${f1(x - 104)},${y + 16} C${f1(x - 96)},${y - 10} ${f1(x - 60)},${y - 24} ${f1(x - 10)},${y - 18} C${f1(x + 50)},${y - 14} ${f1(x + 96)},${y - 34} ${f1(x + 150)},${y - 46}`;
    goi2 = `<clipPath id="${i2}b"><path d="${m} L${f1(x + 200)},${y - 40} L${f1(x + 180)},${y + 30} L${f1(x - 104)},${y + 30}Z"/></clipPath><g clip-path="url(#${i2}b)">${goi}</g>` + S(`M${f1(x - 66)},${y - 22} C${f1(x - 46)},${y - 22} ${f1(x - 28)},${y - 20} ${f1(x - 10)},${y - 18}` + m.slice(m.indexOf(' C', m.indexOf(' C') + 2)), 2.8); }
  if (p.dapChan && !hong) { const L = -352 * DC, c = Array.isArray(p.dapChan) ? p.dapChan : ['#9cc3d6', '#f6f0e0', '#6d97b2'], y0 = -2.5 * tho, g = (x) => x * DC;
    const E = L * 0.64, d = `M120,${f1(-64 * W + y0)} C70,${f1(-74 * W + y0)} 20,${f1(-70 * W)} -30,${f1(-62 * W)} C${f1(g(-80))},${f1(-68 * W)} ${f1(g(-120))},${f1(-74 * W)} ${f1(g(-160))},${f1(-72 * W)} C${f1(E + 40)},${f1(-66 * W)} ${f1(E + 16)},-56 ${f1(E)},-48 C${f1(E - 14)},-20 ${f1(E - 8)},0 ${f1(E - 20)},26 C${f1(E - 26)},44 ${f1(E - 22)},62 ${f1(E - 34)},78 C${f1(E + 10)},86 ${f1(E + 46)},72 ${f1(E + 84)},78 C${f1(g(-110))},84 -60,72 -10,80 C40,86 90,74 136,78 C150,50 152,20 146,-10 C142,-34 134,-54 120,${f1(-64 * W + y0)}Z`, i3 = id();
    const soc = [0.02, 0.2, 0.38, 0.56, 0.74, 0.92].map((t) => { const x = 70 + (E - 30 - 70) * t; return S(`M${f1(x)},-120 C${f1(x + 22)},-40 ${f1(x + 20)},30 ${f1(x - 4)},100`, 9, c[1]) + S(`M${f1(x - 13)},-120 C${f1(x + 9)},-40 ${f1(x + 7)},30 ${f1(x - 17)},100`, 3, c[1]); }).join('');
    const vien = `M120,${f1(-64 * W + y0)} C134,-54 142,-34 146,-10 C152,20 150,50 136,76 C122,82 108,80 96,78 C112,44 112,-30 84,${f1(-70 * W + y0)}Z`;
    chan2 = X(d, c[0], 3.4) + `<clipPath id="${i3}"><path d="${d}"/></clipPath><g clip-path="url(#${i3})">${soc}<path d="${vien}" fill="${c[1]}" stroke="${K}" stroke-width="2.6"/></g>` + `<path d="${d}" fill="none" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/>` + S(`M${f1(E + 22)},-40 C${f1(E + 34)},-14 ${f1(E + 28)},14 ${f1(E + 34)},44 M${f1(g(-120))},-48 C${f1(g(-106))},-26 ${f1(g(-104))},0 ${f1(g(-116))},26 M${f1(g(-70))},46 C${f1(g(-44))},34 ${f1(g(-20))},38 2,52`, 2.6, c[2]); }
  k = { N, cg, cx, dau: [N[0] + 130 * H, N[1] - 20] };
  return { goi, goi2, xa, chan: ch, than: th, tay: ta, co, dau: da, chan2, k, thu: hong && !lung ? ['goi', 'xa', 'chan', 'than', 'dau', 'co', 'tay'] : ['goi', 'xa', 'chan', 'than', 'dau', 'goi2', 'chan2', 'tay', 'co'] };
}
