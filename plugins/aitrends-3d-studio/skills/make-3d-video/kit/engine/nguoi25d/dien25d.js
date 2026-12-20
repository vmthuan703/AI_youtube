// engine/nguoi25d/dien25d.js — 7.0.0: diễn xuất 3D cho người vẽ theo từng khung (net25d.js). Mọi hàm là hàm thuần của t (tua tới đâu cũng đúng).
//   khoa(t, [[giây, tư thế, dài, kiểu], …])  đặt tư thế nối nhau: mỗi khoá chỉ ghi phần ĐỔI. Mắt đi trước, rồi đầu, ngực, hông, tay (chồng nhịp). kiểu: 'em' | 'bat' (bật, vọt lố) | 'nang' (chậm vào, chậm ra)
//   quayNguoi(t, o) quay người có bước chân ghim sàn: đầu dẫn, ngực theo, hông và bàn chân sau cùng, trọng tâm dồn sang chân trụ
//   diBo(t, o)      đi bộ theo đường thẳng, bàn chân ghim sàn, dừng có thu chân
//   gop(nền, thêm)  cộng góc và dịch; tay, mắt, miệng của `thêm` thay cho nền     song(t, p, o) thở, run, chớp mắt, đảo mắt      tre(f, t) tóc và tay trễ theo người
const { sin, cos, PI, abs, min, max, exp, hypot, round, sign } = Math, R = PI / 180, kep = (x, a, b) => min(b, max(a, x));
export const e = (x) => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); }, e5 = (x) => { x = kep(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
export const L = (a, b, k) => a === undefined ? b : b === undefined ? a : Array.isArray(b) ? b.map((x, i) => L(a[i] ?? 0, x, k)) : typeof b === 'number' ? a + (b - a) * k : typeof b === 'object' && b ? Object.fromEntries([...new Set([...Object.keys(a || {}), ...Object.keys(b)])].map((q) => [q, L(a?.[q], b[q], k)])) : k < .5 ? a : b;
/** bật tới đích, vọt lố rồi tắt: 0 -> 1 */
export const bat = (x, w = 7.5, d = 5.2) => x <= 0 ? 0 : 1 - exp(-d * x) * cos(w * x);
const KIEU = { em: e, bat: (x) => bat(x, 5.2, 4.6), nang: e5 }, U = 1.58 / 734;

/** tư thế đứng nghỉ, tay ghi bằng đích cổ tay trong hệ ngực */
export const NGHI = { hong: [0, 0, 0], hongQ: [0, 0, 0], lungQ: [3, 0, 0], dauQ: [0, 0, 0], nhunVai: 0, tayT: { den: [75, -223, 16], khuyu: [.7, -.1, -.8], coTay: [0, 0], ngua: 70, ban: 'relax' }, tayP: { den: [-75, -223, 16], khuyu: [-.7, -.1, -.8], coTay: [0, 0], ngua: 70, ban: 'relax' }, mat: { mo: 1, mi: 1.85, nhinX: 0, nhinY: 0, mayXoay: 0, mayCao: 0, dong: 3.4, moT: 1, moP: 1 }, mieng: { rong: 9, mo: 0, cong: 0 } };
/** nét mặt dựng sẵn */
export const NET_MAT = {
  thuong: { mat: { mo: 1, mi: 1.85, mayXoay: 0, mayCao: 0, dong: 3.4 }, mieng: { rong: 9, mo: 0, cong: 0 } },
  lang_nghe: { mat: { mo: 1.12, mi: 1.1, mayXoay: 3, mayCao: 2.5, dong: 3 }, mieng: { rong: 7, mo: .04, cong: -.2 } },
  so: { mat: { mo: 1.22, mi: .55, mayXoay: 8, mayCao: 4, dong: 2.1 }, mieng: { rong: 6.5, mo: .32, cong: -.5 } },
  hoang: { mat: { mo: 1.36, mi: .3, mayXoay: 10, mayCao: 7, dong: 1.7 }, mieng: { rong: 6.5, mo: 1, cong: -.2 } },
  lo: { mat: { mo: 1.02, mi: 1.2, mayXoay: 11, mayCao: 1.5, dong: 2.9 }, mieng: { rong: 8, mo: .05, cong: -1 } },
  to_mo: { mat: { mo: 1.15, mi: 1, mayXoay: -2, mayCao: 4, dong: 3.6 }, mieng: { rong: 6, mo: .14, cong: 0 } },
  mung: { mat: { mo: 1.05, mi: 1.2, mayXoay: 2, mayCao: 4, dong: 3.7 }, mieng: { rong: 10, mo: .22, cong: 1.3 } },
};
const TRE = { mat: 0, mieng: .02, dauQ: .03, lungQ: .08, nhunVai: .04, hong: .07, hongQ: .07, tayT: .10, tayP: .13, chanT: .05, chanP: .05 };
export function khoa(t, ds, nen = NGHI) {
  let p = nen; for (const [t0, q0, dai = .45, kieu = 'em'] of ds) { if (t <= t0) break; const q = typeof q0 === 'string' ? NET_MAT[q0] : q0.net ? { ...NET_MAT[q0.net], ...q0 } : q0, r = { ...p };
    for (const c in q) { if (c === 'net') continue; const k = KIEU[kieu]((t - t0 - (TRE[c] ?? 0) * min(1, dai / .4)) / dai); let v = L(p[c], q[c], k); if (/^tay/.test(c) && q[c].den && p[c]?.den) { const u = kep((t - t0 - TRE[c]) / dai, 0, 1), d = hypot(...q[c].den.map((x, i) => x - p[c].den[i])), cg = sin(PI * u) * min(34, d * .16); v = { ...v, den: [v.den[0] + (c === 'tayT' ? 1 : -1) * cg * .55, v.den[1], v.den[2] + cg] }; } r[c] = v; } p = r; }
  return p;
}
/** cộng hai lớp: hong, hongQ, lungQ, dauQ, nhunVai cộng; tay nền + phần lệch của lớp thêm so với tư thế nghỉ; mắt miệng lấy của lớp thêm */
export function gop(a, b) { const r = { ...a }, cong = (x, y) => Array.isArray(y) ? y.map((v, i) => v + (x?.[i] ?? 0)) : y + (x ?? 0); for (const c in b) { if (/^(hong|hongQ|dauQ|nhunVai)$/.test(c)) r[c] = cong(a[c], b[c]); else if (c === 'lungQ') r[c] = cong(a[c], [b[c][0] - 3, b[c][1], b[c][2]]); else if (/^tay/.test(c) && a[c]?.den) { const n = NGHI[c].den, w = e(hypot(...b[c].den.map((v, i) => v - n[i])) / 120); r[c] = { ...b[c], den: b[c].den.map((v, i) => v + (a[c].den[i] - n[i]) * (1 - w)) }; } else r[c] = b[c]; } return r; }

const chanNghi = (at, g, s, k, rong = 26) => { const x = (s === 'T' ? 1 : -1) * rong * k, a = g * R; return [at[0] + x * cos(a), at[1] - x * sin(a)]; };
const goc = (a, b) => ((b - a) % 360 + 540) % 360 - 180;
/** một bàn chân đi qua các dấu [t0, dài, [X,Z], góc]: nhấc, đưa, đặt */
function buocChan(t, dau, cacBuoc, nhac = 15) { let p = dau.p, g = dau.g, y = 0, m = 0; for (const [t0, d, q, h] of cacBuoc) { const u = kep((t - t0) / d, 0, 1); if (u <= 0) break; const k = e(u), xa = hypot(q[0] - p[0], q[1] - p[1]) / U; y = sin(PI * u) * (nhac + xa * .05); m = u < 1 ? 24 * sin(PI * min(1, u * 1.7)) * (u < .6 ? 1 : 0) - 14 * sin(PI * kep((u - .55) / .45, 0, 1)) * min(1, xa / 60) : 0; p = [L(p[0], q[0], k), L(p[1], q[1], k)]; g = g + goc(g, h) * k; } return { w: p, goc: g, y: max(0, y), mui: m }; }

/** quay người tại chỗ. o: { at:[x,y,z], tu, den, s = giây, hs, manh (1 thường, 1.6 giật mình), dau (độ đầu dừng lại so với thân, mặc định 0) } */
export function quayNguoi(t, o) {
  const { at, tu, den, s = 1.1, hs = .8, manh = 1 } = o, d = den - tu, gg = sign(d) || 1, k = U * hs, P = [at[0], at[2]], n = max(2, round(abs(d) / 62)), truoc = gg > 0 ? 'T' : 'P', sau = gg > 0 ? 'P' : 'T', mo = 13, B = { T: [], P: [] };
  const dT = s / (n + .35); for (let i = 0; i < n; i++) { const c = i % 2 ? sau : truoc, cuoi = i >= n - 2, g = cuoi ? den : tu + d * (i + 1.3) / n; B[c].push([.10 * s + i * dT * .92, dT * .98, chanNghi(P, g, c, k), g + (c === 'T' ? mo : -mo)]); }
  const chan = (c) => buocChan(t, { p: chanNghi(P, tu, c, k), g: tu + (c === 'T' ? mo : -mo) }, B[c], 11 * manh);
  const q = (a, b) => e5((t - a * s) / (b * s)), hh = tu + d * q(.12, .88), hn = tu + d * q(.03, .84), hd = tu + d * q(-.04, .58) , dx = (x, y) => kep(y - x, -68, 68);
  const cT = chan('T'), cP = chan('P'), nang = (cT.y - cP.y) / 12, u = kep(t / s, 0, 1), v = sin(PI * u), l = t - s * .92, rung = l > 0 ? exp(-5 * l) * sin(9 * l) : 0, vg = (tu + d * q(.03 - .10, .84) - hn);   // vg: tay chạy trễ sau ngực
  const w = (a, x, z) => [x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a)], xo = (x, y, z) => { const [a, b] = w(-vg * .55 * R * 0 + (hn - (tu + d * e5((t - .13 * s) / (.84 * s)))) * -.6 * R, x, z); const m = 1 + .12 * v * manh; return [a * m, y + 16 * v * manh, b * m]; };
  return { at, huong: hh, chanT: cT, chanP: cP, hong: [kep(-nang, -1, 1) * 9, -5 * v * manh - 5 * sin(PI * kep(u * n, 0, n) % PI) * v, 0], hongQ: [2 * v, 0, gg * -3 * v], lungQ: [3 + 5 * v * manh, dx(hh, hn) + rung * gg * 4, gg * 3 * v], dauQ: [4 * v * (1 - u), dx(hn, hd) + (o.dau || 0) * q(.2, .7) + rung * gg * -3, gg * -5 * v], tayT: { ...NGHI.tayT, den: xo(...NGHI.tayT.den) }, tayP: { ...NGHI.tayP, den: xo(...NGHI.tayP.den) }, dangDi: u < 1 };
}
/** đi thẳng từ tu [x,z] tới den [x,z]. o: { y, buoc (số bước), nhip (giây một bước), truoc: chân bước đầu, hs, tay (biên độ vung tay), nhac } ; trả thêm .xong (giây) */
export function diBo(t, o) {
  const { tu, den, y = 0, hs = .8, nhip = .46, truoc = 'T' } = o, k = U * hs, dx = den[0] - tu[0], dz = den[1] - tu[1], D = hypot(dx, dz), g = Math.atan2(dx, dz) / R, n = o.buoc ?? max(2, round(D / (118 * k))), at = (u) => [tu[0] + dx * u, tu[1] + dz * u], khac = { T: 'P', P: 'T' };
  // dấu chân: bước i chạm đất ở u_i, bước cuối thu chân ngang nhau
  const ui = (i) => min(1, (i + .5) / (n - .5)), B = { T: [], P: [] }; let c = truoc; const tb = []; for (let i = 0; i <= n; i++) { const t0 = i * nhip; B[c].push([t0, nhip * (i === n ? .9 : .86), chanNghi(at(i === n ? 1 : ui(i)), g, c, k, 17 + (i >= n - 1 ? 7 : 0)), g + (c === 'T' ? 6 : -6)]); tb.push(t0); c = khac[c]; }
  const het = (n + .9) * nhip, chan = (s) => buocChan(t, { p: chanNghi(tu, g, s, k, 24), g: g + (s === 'T' ? 8 : -8) }, B[s], 13);
  // thân: qua giữa hai dấu chân, nối mượt
  const M = [[-.12, 0]]; for (let i = 0; i < n; i++) M.push([(i + .93) * nhip, (ui(i) + (i ? ui(i - 1) : 0)) / 2]); M.push([het + .05, 1]); let u = t <= M[0][0] ? 0 : 1; for (let i = 1; i < M.length; i++) if (t < M[i][0] && t >= M[i - 1][0]) { const [a, b] = [M[i - 1], M[i]], vt = (j) => j <= 0 || j >= M.length - 1 ? 0 : (M[j + 1][1] - M[j - 1][1]) / (M[j + 1][0] - M[j - 1][0]), h = b[0] - a[0], x = (t - a[0]) / h, x2 = x * x, x3 = x2 * x; u = (2 * x3 - 3 * x2 + 1) * a[1] + (x3 - 2 * x2 + x) * h * vt(i - 1) + (3 * x2 - 2 * x3) * b[1] + (x3 - x2) * h * vt(i); }
  const v = e(t / (nhip * 1.2)) * (1 - e((t - (het - nhip * 1.3)) / (nhip * 1.4))), f = (t / nhip + (truoc === 'T' ? 0 : 1)) * PI, s = sin(f - .35), nh = cos(2 * f - PI * .1), A = (o.tay ?? 1) * 46 * v, [X, Z] = at(u), l = t - het, rung = l > 0 ? exp(-4.5 * l) * sin(8 * l) : 0;
  const sw = -cos(f - .35), tay = (x, w) => [x * (76 - 3 * abs(w)), -223 + 13 * w * w * v + 5 * v, 16 + w * A + (w > 0 ? w * 10 * v : 0)];
  return { at: [X, y, Z], huong: g, chanT: chan('T'), chanP: chan('P'), hong: [(s > 0 ? -1 : 1) * 5 * abs(s) * v, (-4 - 4.5 * nh) * v - 2.5 * rung, 0], hongQ: [2 * v, sw * 5 * v, s * 2 * v], lungQ: [3 + 3 * v + 3 * rung, -sw * 11 * v, -s * 2 * v], dauQ: [-2 * v + 1.6 * nh * v + 3 * rung, sw * 6 * v, 0], tayT: { ...NGHI.tayT, den: tay(1, sw) }, tayP: { ...NGHI.tayP, den: tay(-1, -sw) }, dangDi: t > 0 && t < het, xong: het };
}
const ngau = (n) => { const x = sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
/** lớp sống: thở, đung đưa, run, chớp mắt. o: { lech, tho (1), run (0..1), chop: [giây…] | false, dao (mắt đảo nhỏ) } */
export function song(t, p, o = {}) {
  const z = (o.lech || 0) * 2.3, h = o.tho ?? 1, b = sin(t * 2.3 + z), b2 = sin(t * 2.3 + z - .6), r = o.run || 0, n1 = r * (sin(t * 61) * .6 + sin(t * 47 + 1) * .4), n2 = r * (sin(t * 55 + 2) * .6 + sin(t * 71) * .4), d = sin(t * .9 + z) * .6 + sin(t * .53 + z * 2) * .4, q = { ...p };
  q.hong = [(p.hong?.[0] || 0) + 1.8 * d, (p.hong?.[1] || 0) - 1.2 + .8 * b, (p.hong?.[2] || 0)]; q.lungQ = [(p.lungQ?.[0] || 0) + 1.1 * b * h + n1 * .5, (p.lungQ?.[1] || 0) + .6 * d, (p.lungQ?.[2] || 0) - .8 * d + n2 * .3]; q.dauQ = [(p.dauQ?.[0] || 0) - .8 * b2 * h + n2 * .5, (p.dauQ?.[1] || 0) + .7 * sin(t * .7 + z) + n1 * .7, (p.dauQ?.[2] || 0) + .7 * d]; q.nhunVai = (p.nhunVai || 0) + 1.3 * b * h;
  for (const [c, s] of [['tayT', 1], ['tayP', -1]]) if (p[c]?.den) q[c] = { ...p[c], den: [p[c].den[0] + s * 1.2 * b2 + n1 * 1.6, p[c].den[1] + 1.2 * b + n2 * 1.8, p[c].den[2] + 1.5 * d + n1 * 1.2] };
  let m = 1; const ch = o.chop; if (ch !== false) { const ds = Array.isArray(ch) ? ch : (() => { const a = []; let x = .7 + ngau(z + 1) * 1.6, i = 0; while (x < t + .3 && i < 300) { a.push(x); x += 1.7 + ngau(z + i++ * 1.7) * 2.6; } return a; })(); for (const x of ds) { const u = t - x; if (u > 0 && u < .22) m = min(m, u < .06 ? 1 - u / .06 : u < .10 ? 0 : (u - .10) / .12); } }
  const mt = { ...NGHI.mat, ...(p.mat || {}) }, i = Math.floor(t / .9 + z); q.mat = { ...mt, mo: mt.mo * m, nhinX: mt.nhinX + (o.dao ?? .5) * (ngau(i + 9) - .5) * 1.6, nhinY: mt.nhinY + (o.dao ?? .5) * (ngau(i + 5) - .5) * .8 }; return q;
}
/** tóc (và tay) trễ theo vòng quay của đầu: gọi với hàm tư thế f(t) */
export function tre(f, t, kt = .75) { const p = f(t), y = (q) => (q.huong || 0) + (q.lungQ?.[1] || 0) + (q.dauQ?.[1] || 0), a = y(p), b = y(f(t - .07)), c = y(f(t - .15)); return { ...p, treToc: kep(((b - a) * .7 + (c - a) * .3) * kt, -16, 16) }; }
