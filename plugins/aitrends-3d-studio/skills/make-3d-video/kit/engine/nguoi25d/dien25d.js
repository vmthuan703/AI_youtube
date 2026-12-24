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
const KIEU = { em: e, bat: (x) => bat(x <= 0 ? 0 : x * x / (x + .16), 5.2, 4.6) /* lấy đà một chút rồi mới bật */, nang: e5 }, U = 1.58 / 734;

/** tư thế đứng nghỉ, tay ghi bằng đích cổ tay trong hệ ngực */
export const NGHI = { hong: [0, 0, 0], hongQ: [0, 0, 0], lungQ: [3, 0, 0], dauQ: [0, 0, 0], nhunVai: 0, tayT: { den: [75, -223, 16], khuyu: [.7, -.1, -.8], coTay: [0, 0], ngua: 70, ban: 'relax' }, tayP: { den: [-75, -223, 16], khuyu: [-.7, -.1, -.8], coTay: [0, 0], ngua: 70, ban: 'relax' }, mat: { mo: 1, mi: 1.85, nhinX: 0, nhinY: 0, mayXoay: 0, mayCao: 0, dong: 3.4, moT: 1, moP: 1, le: 0, soc: 0 }, mieng: { rong: 9, mo: 0, cong: 0 } };
/** nét mặt dựng sẵn */
export const NET_MAT = {
  thuong: { mat: { mo: 1, mi: 1.85, mayXoay: 0, mayCao: 0, dong: 3.4 }, mieng: { rong: 9, mo: 0, cong: 0 } },
  lang_nghe: { mat: { mo: 1.12, mi: 1.1, mayXoay: 3, mayCao: 2.5, dong: 3 }, mieng: { rong: 7, mo: .04, cong: -.2 } },
  so: { mat: { mo: 1.22, mi: .55, mayXoay: 8, mayCao: 4, dong: 2.1 }, mieng: { rong: 6.5, mo: .32, cong: -.5 } },
  hoang: { mat: { mo: 1.36, mi: .3, mayXoay: 10, mayCao: 7, dong: 1.7 }, mieng: { rong: 6.5, mo: 1, cong: -.2 } },
  lo: { mat: { mo: 1.02, mi: 1.2, mayXoay: 11, mayCao: 1.5, dong: 2.9 }, mieng: { rong: 8, mo: .05, cong: -1 } },
  to_mo: { mat: { mo: 1.15, mi: 1, mayXoay: -2, mayCao: 4, dong: 3.6 }, mieng: { rong: 6, mo: .14, cong: 0 } },
  khoc: { mat: { mo: .62, mi: 1.7, mayXoay: 12, mayCao: 2, dong: 3.2, le: 1, soc: 0 }, mieng: { rong: 9, mo: .18, cong: -1.2 } },
  // kinh hãi tột độ / mặt ma: đồng tử đầu kim, gân máu, miệng há lộ răng, bóng đen đổ từ trán. Chỉ dùng ở cú giật
  kinh: { mat: { mo: 1.5, mi: .2, mayXoay: 10, mayCao: 8, dong: 1.3, soc: 1 }, mieng: { rong: 15, mo: 1.9, cong: 0 } },
  vo_hon: { mat: { mo: 1.18, mi: .9, mayXoay: 0, mayCao: 0, dong: 1.6, soc: 0 }, mieng: { rong: 8, mo: 0, cong: -.1 } },
  cuoi_ma: { mat: { mo: 1.22, mi: .7, mayXoay: -4, mayCao: 0, dong: 1.5, soc: 0 }, mieng: { rong: 17, mo: .12, cong: 2.2 } },
  mung: { mat: { mo: 1.05, mi: 1.2, mayXoay: 2, mayCao: 4, dong: 3.7 }, mieng: { rong: 10, mo: .22, cong: 1.3 } },
};
const soi = (b) => ({ ...b, den: [-b.den[0], b.den[1], b.den[2]], khuyu: [-b.khuyu[0], b.khuyu[1], b.khuyu[2]] });   // tay trái -> tay phải
/** tư thế dựng sẵn, dùng trong khoa(): khoa(t, [[0, TU_THE.so_co], [1, { ...TU_THE.chi, net: 'hoang' }, .3, 'bat']]). Tay trái T, tay phải P; đổi tay bằng doiTay() */
const T_ = (x, y, z, kx, ky, kz, ngua, ban) => ({ den: [x, y, z], khuyu: [kx, ky, kz], ngua, ban });
export const TU_THE = {
  nghi: { hong: [0, 0, 0], hongQ: [0, 0, 0], lungQ: [3, 0, 0], dauQ: [0, 0, 0], nhunVai: 0, tayT: NGHI.tayT, tayP: NGHI.tayP },
  nam_ngua: { nam: true, hong: [0, -300, 0], hongQ: [-90, 0, 0], lungQ: [3, 0, 0], dauQ: [12, 0, 0], chanT: { p: [20, 296], y: -14, mui: -62, xoay: 14 }, chanP: { p: [-20, 296], y: -14, mui: -62, xoay: -14 }, tayT: T_(22, -168, 58, 1, 0, -.2, 170), tayP: T_(-64, -206, 14, -1, 0, -.2, 90) },   // 7.4.0 nằm ngửa trên giường, trên đất, hoặc nổi dưới nước (nuoc: true)
  so_co: { hong: [0, -8, 0], lungQ: [11, 0, 0], dauQ: [3, 0, 0], nhunVai: 11, tayT: T_(6, -44, 50, 1, -1, 0, 150, 'fist'), tayP: T_(-12, -60, 54, -1, -1, 0, 150, 'fist') },
  giat_minh: { hong: [0, -18, -6], hongQ: [-3, 0, 0], lungQ: [-8, 0, 3], dauQ: [-5, 4, 3], nhunVai: 15, tayT: T_(38, -6, 60, 1, -1, .1, 165, 'spread'), tayP: T_(-32, -20, 64, -1, -1, .1, 165, 'spread') },
  bit_mieng: { hong: [0, -4, 0], lungQ: [6, 0, 0], dauQ: [5, 0, 0], nhunVai: 8, tayT: T_(8, 46, 66, 1, -1, .2, 170, 'spread'), tayP: T_(-30, -92, 50, -1, -.8, 0, 130, 'fist') },
  om_dau: { hong: [0, -14, 0], lungQ: [20, 0, 0], dauQ: [16, 0, 0], nhunVai: 14, tayT: T_(58, 74, 22, 1, -.3, .5, 150, 'spread'), tayP: T_(-58, 74, 22, -1, -.3, .5, 150, 'spread') },
  chi: { lungQ: [4, 8, 0], dauQ: [0, 4, 0], tayP: T_(-58, 6, 200, -1, -1, -.2, 60, 'point') },
  voi: { hong: [0, -4, 6], lungQ: [14, 12, 0], dauQ: [-8, 0, 0], tayP: T_(-40, -18, 205, -1, -1, 0, 40, 'spread') },
  xach: { lungQ: [6, 0, -3], tayP: T_(-86, -226, 14, -.6, 0, -1, 80, 'hold') },
  giu_den: { tayP: T_(-32, -122, 82, -.75, -1, -.2, 10, 'hold') },
  chap_tay: { lungQ: [7, 0, 0], dauQ: [14, 0, 0], tayT: T_(7, -38, 66, 1, -.7, 0, 170, 'relax'), tayP: T_(-7, -38, 66, -1, -.7, 0, 170, 'relax') },
  chong_hong: { lungQ: [-1, 0, 0], tayT: T_(66, -176, 22, 1, 0, -.3, 20, 'fist'), tayP: T_(-66, -176, 22, -1, 0, -.3, 20, 'fist') },
  khoanh_tay: { tayT: T_(-32, -78, 58, 1, -.9, 0, 130, 'relax'), tayP: T_(34, -92, 52, -1, -.9, 0, 130, 'relax') },
  ngoi_xom: { hong: [0, -200, -34], hongQ: [16, 0, 0], lungQ: [30, 0, 0], dauQ: [-30, 0, 0], chanT: { p: [28, 14] }, chanP: { p: [-28, 14] }, tayT: T_(44, -110, 108, 1, .1, -.3, 60, 'relax'), tayP: T_(-44, -110, 108, -1, .1, -.3, 60, 'relax') },
  quy: { hong: [0, -152, -8], hongQ: [4, 0, 0], lungQ: [12, 0, 0], dauQ: [6, 0, 0], chanT: { p: [26, -146], y: 10, mui: 62, xoay: 0 }, chanP: { p: [-26, -146], y: 10, mui: 62, xoay: 0 } },
  /** 7.1.0 quỳ ngồi lên gót (nhặt rau, vá áo, ngồi quanh mâm): hông lùi 128 đơn vị thì đầu gối vừa chạm sàn; chỉ hạ hông mà không lùi là gối lún xuống sàn */
  quy_got: { hong: [0, -196, -128], hongQ: [10, 0, 0], lungQ: [30, 0, 0], dauQ: [14, 0, 0], chanT: { p: [26, -146], y: 10, mui: 62, xoay: 0 }, chanP: { p: [-26, -146], y: 10, mui: 62, xoay: 0 } },
  vai_lay: { hong: [0, -190, -60], hongQ: [44, 0, 0], lungQ: [40, 0, 0], dauQ: [10, 0, 0], chanT: { p: [26, -146], y: 10, mui: 62, xoay: 0 }, chanP: { p: [-26, -146], y: 10, mui: 62, xoay: 0 }, tayT: T_(16, -60, 150, 1, -.6, 0, 170, 'relax'), tayP: T_(-16, -60, 150, -1, -.6, 0, 170, 'relax') },
};
/** ngồi ghế, chõng, bậc thềm: caoGhe = mặt ngồi cách sàn (mét), hs của vai (n.NET.hs) */
export const ngoiGhe = (caoGhe, hs = .8) => ({ hong: [0, caoGhe / (U * hs) + 16 - 344, -8], hongQ: [-4, 0, 0], lungQ: [8, 0, 0], chanT: { p: [26, 150] }, chanP: { p: [-26, 150] }, tayT: T_(40, -176, 104, 1, -.4, -.5, 60, 'relax'), tayP: T_(-40, -176, 104, -1, -.4, -.5, 60, 'relax') });
/** đặt khẩu hình theo lời thật lên tư thế: mieng(p, MAU.mieng(info.globalT, 'TÈO')); im lặng thì giữ miệng của nét mặt */
export const mieng = (p, m) => m ? { ...p, mieng: m } : p;
/** đổi tay trái phải của một tư thế */
export const doiTay = (q) => { const r = { ...q }, g = (b) => b?.den ? { ...b, den: soi(b).den, khuyu: b.khuyu ? soi(b).khuyu : undefined } : b; delete r.tayT; delete r.tayP; if (q.tayT) r.tayP = g(q.tayT); if (q.tayP) r.tayT = g(q.tayP); return r; };
const TRE = { mat: 0, mieng: .02, dauQ: .03, lungQ: .08, nhunVai: .04, hong: .07, hongQ: .07, tayT: .10, tayP: .13, chanT: .05, chanP: .05 };
export function khoa(t, ds, nen = NGHI) {
  let p = nen; for (const [t0, q0, dai = .45, kieu = 'em'] of ds) { if (t <= t0) break; const q = typeof q0 === 'string' ? NET_MAT[q0] : q0.net ? { ...NET_MAT[q0.net], ...q0 } : q0, r = { ...p };
    for (const c in q) { if (c === 'net') continue; const k = KIEU[kieu]((t - t0 - (TRE[c] ?? 0) * min(1, dai / .4)) / dai); let v = L(p[c], q[c], k); if (/^tay/.test(c) && q[c].den && p[c]?.den) { const u = kep((t - t0 - TRE[c]) / dai, 0, 1), d = hypot(...q[c].den.map((x, i) => x - p[c].den[i])), cg = sin(PI * u) * min(34, d * .16); v = { ...v, den: [v.den[0] + (c === 'tayT' ? 1 : -1) * cg * .55, v.den[1], v.den[2] + cg] }; } r[c] = v; } if (kieu === 'bat' && t - t0 < dai * 1.6) r.nhanh = true; else delete r.nhanh; p = r; }
  return p;
}
/** cộng hai lớp: hong, hongQ, lungQ, dauQ, nhunVai cộng; tay nền + phần lệch của lớp thêm so với tư thế nghỉ; mắt miệng lấy của lớp thêm */
export function gop(a, b) { const r = { ...a }, cong = (x, y) => Array.isArray(y) ? y.map((v, i) => v + (x?.[i] ?? 0)) : y + (x ?? 0); for (const c in b) { if (/^(hong|hongQ|dauQ|nhunVai)$/.test(c)) r[c] = cong(a[c], b[c]); else if (c === 'lungQ') r[c] = cong(a[c], [b[c][0] - 3, b[c][1], b[c][2]]); else if (/^tay/.test(c) && a[c]?.den) { const n = NGHI[c].den, w = e(hypot(...b[c].den.map((v, i) => v - n[i])) / 120); r[c] = { ...b[c], den: b[c].den.map((v, i) => v + (a[c].den[i] - n[i]) * (1 - w)) }; } else r[c] = b[c]; } return r; }

const chanNghi = (at, g, s, k, rong = 26) => { const x = (s === 'T' ? 1 : -1) * rong * k, a = g * R; return [at[0] + x * cos(a), at[1] - x * sin(a)]; };
const goc = (a, b) => ((b - a) % 360 + 540) % 360 - 180;
/** một bàn chân đi qua các dấu [t0, dài, [X,Z], góc]: nhấc, đưa, đặt */
function buocChan(t, dau, cacBuoc, nhac = 15) { let p = dau.p, g = dau.g, y = 0, m = 0; for (const [t0, d, q, h] of cacBuoc) { const u = kep((t - t0) / d, 0, 1); if (u <= 0) break; const k = e(u), xa = hypot(q[0] - p[0], q[1] - p[1]) / U; y = sin(PI * u) * (nhac + xa * .05); m = u < 1 ? 24 * sin(PI * min(1, u * 1.7)) * (u < .6 ? 1 : 0) - 14 * sin(PI * kep((u - .55) / .45, 0, 1)) * min(1, xa / 60) : 0; p = [L(p[0], q[0], k), L(p[1], q[1], k)]; g = g + goc(g, h) * k; } return { w: p, goc: g, y: max(0, y) + (m > 0 ? 40 : 9) * sin(abs(m) * R), mui: m }; }   // nhấc thêm cho mũi (gót) không quét sàn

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
/** khóc nấc, hai tay che mặt. k: mức */
export const nuc = (t, k = 1) => { const g = .35 + .65 * e(sin(t * 1.7) * 2), n = sin(t * 12.5) * k * g, h = sin(t * 2.1); return { ...NGHI, ...NET_MAT.khoc, hong: [0, -8 + 1.2 * n, 0], lungQ: [15 + 1.6 * n + h, 0, 0], dauQ: [17 + 2.2 * n, 2 * h, 3], nhunVai: 10 + 4 * Math.max(0, n), tayT: T_(20, 18 + n, 62, 1, -1, .1, 165, 'relax'), tayP: T_(-16, 6 + n, 66, -1, -1, .1, 165, 'relax') }; };
/** lơ lửng (dưới nước, trên không): at[1] do cảnh đặt; chân buông, tay bồng bềnh */
export const troi = (t, o = {}) => { const z = o.lech || 0, a = sin(t * .9 + z), b = sin(t * .9 + z - .9), c = sin(t * .6 + z + 1); return { ...NGHI, noi: true, bong: o.bong ?? 0, hong: [4 * c, 5 * a, 0], hongQ: [6 + 3 * b, 4 * c, 3 * c], lungQ: [8 + 4 * a, 3 * b, -4 * c], dauQ: [14 + 5 * b, 4 * a, 5 + 4 * c], tayT: T_(128 + 8 * b, -70 + 22 * a, 30 + 14 * c, .3, -.6, -.8, 30, 'relax'), tayP: T_(-122 - 8 * a, -88 + 20 * b, 34 - 12 * c, -.3, -.6, -.8, 30, 'relax'), chanT: { p: [20, -24 + 12 * b], y: 6 + 5 * a, mui: 44, xoay: 8 }, chanP: { p: [-18, -52 + 14 * a], y: 24 + 6 * b, mui: 52, xoay: -6 }, treToc: 7 * c }; };
/** mò dưới nước: cúi gập, hai tay khua thay nhau */
export const mo = (t, o = {}) => { const w = t * (o.nhip || 2.6), c = (f) => [26 * sin(w + f), 10 * sin(2 * w + f), 22 * cos(w + f)], a = c(0), b = c(2.4); return { ...NGHI, ...NET_MAT.lo, hong: [5 * sin(w * .5), -46, -46], hongQ: [50, 0, 0], lungQ: [24 + 2 * sin(w), 6 * sin(w * .5), 0], dauQ: [-22, 5 * sin(w * .5), 0], chanT: { p: [38, 8] }, chanP: { p: [-38, -14] }, tayT: T_(40 + a[0], -78 + a[2], 188 + a[1], 1, -.2, -.5, 120, 'spread'), tayP: T_(-40 + b[0], -78 + b[2], 184 + b[1], -1, -.2, -.5, 120, 'spread') }; };
/** bò bằng hai tay hai gối, tay và gối ghim sàn. o: { tu [x, z], huong, y, hs, toc (m/giây), nhip (giây một vòng), dau (ngẩng: 0 cúi gằm, 1 nhìn thẳng), giat (0..1 bò giật cục kiểu ma) } */
export function boLe(t, o) { const { tu, huong = 0, y = 0, hs = .8, toc = .28, nhip = 1.1, dau = 1, giat = 0 } = o, k = U * hs, g = huong * R, tt = giat ? t - giat * nhip / 4 * sin(4 * 2 * PI * t / nhip) / (2 * PI) : t, di = toc * tt, at = [tu[0] + sin(g) * di, y, tu[1] + cos(g) * di];
  const bam = (f, x, z0) => { const n = tt / nhip + f, i = Math.floor(n), u = n - i, B = toc * nhip, m = e((u - .6) / .4), s = (i - f + .3 + m) * B; return { w: [tu[0] + sin(g) * (s + z0 * k) + cos(g) * x * k, tu[1] + cos(g) * (s + z0 * k) - sin(g) * x * k], nhac: Math.sqrt(sin(PI * kep((u - .6) / .4, 0, 1))) }; };
  const tT = bam(0, 46, 196), tP = bam(.5, -46, 196), cT = bam(.55, 30, -132), cP = bam(.05, -30, -132), s = sin(2 * PI * tt / nhip);
  const tay = (b, x) => ({ ...T_(x, -190, 40, Math.sign(x), .1, -.9, 85, 'spread'), coTay: [-62, 0], toi: { w: [b.w[0], y + (17 + 26 * b.nhac) * k, b.w[1]], k: 1 } }), chan = (b) => ({ w: b.w, goc: huong, y: 12 + 22 * b.nhac, mui: 62 });
  return { ...NGHI, at, huong, san: y, hong: [5 * s, -168 + 2 * abs(s), 0], hongQ: [74, 3 * s, 3 * s], lungQ: [6, -5 * s, -4 * s], dauQ: [L(-12, -70, dau), 4 * s, 4 * s], nhunVai: 8, tayT: tay(tT, 62), tayP: tay(tP, -62), chanT: chan(cT), chanP: chan(cP), nam: false, dangDi: true }; }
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
