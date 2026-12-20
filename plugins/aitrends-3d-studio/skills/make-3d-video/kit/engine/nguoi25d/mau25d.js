// engine/nguoi25d/mau25d.js — 7.0.0: động tác mẫu đã duyệt cho người thẻ 2.5D (clip Khoa, clip cả nhà, clip Mẹ dọa 4).
// Mỗi hàm nhận t (giây, tính từ lúc động tác bắt đầu) và tuỳ chọn, trả về tư thế để trộn vào n.dat():
//   TEO.dat({ at, huong: 45, ...MAU.tho(t), ...MAU.net(t) }, cam)
// GOC ghi góc nhìn mỗi mẫu đẹp nhất. Chuyển từ mẫu này sang mẫu kia: tron(a, b, k), k đi từ 0 tới 1 trong 0,3–0,8 giây, không cắt cứng.
import { rot } from './nguoi25d.js';
const { sin, cos, exp, PI } = Math, DI = await (await fetch('/engine/nguoi25d/di.json')).json(), ND = DI.length - 1;
export const e = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const L = (a, b, k) => Array.isArray(a) ? a.map((x, i) => L(x, b[i], k)) : a + (b - a) * k;
/** trộn hai tư thế (cùng góc nhìn). Nét mặt, bàn tay lấy theo bên nào k nghiêng về */
export const tron = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { if (q === 'gocDep') { o[q] = k < .5 ? a[q] : b[q]; continue; } const x = a[q], y = b[q]; if (typeof (x ?? y) === 'number' || Array.isArray(x ?? y)) { if (q in a && q in b) o[q] = L(x, y, k); else if (Array.isArray(x ?? y)) { if (k < .5 ? q in a : q in b) o[q] = x ?? y; } else o[q] = L(x ?? 0, y ?? 0, k); } else o[q] = (k < .5 ? x ?? y : y ?? x); } return o; };
/** lò xo: vọt quá đích rồi lắng */
export const lo = (t, w = 14, d = 6.5) => t > 0 ? 1 - exp(-d * t) * cos(w * t) : 0;
/** chớp mắt ở các mốc giây ds (mỗi lần 0,13 s) */
export const chop = (t, ...ds) => ds.some((d) => t >= d && t < d + .13);
/** góc nhìn nên dùng cho từng mẫu */
export const GOC = { tho: 'mọi góc', net: 'mọi góc', di: '90 (ngang)', dung: '90', quay: 'đi qua các góc', vai: '90', chi: '90', hoang: '0', nuc: '45 (0 được)', voi: '45', noi: '45', bo: '90', mo: '45 và 90', xach: '90', ngoi: '90' };

/** đứng thở. nhip rad/giây; bungdy = nhún gối nhẹ */
export const tho = (t, o = {}) => { const b = sin(t * (o.nhip ?? 2.2) + (o.lech || 0)), k = o.k ?? 1; return { dy: (o.dy ?? 0) + .9 * b * k, than2: (o.than2 ?? 1) + .5 * b * k, toc: (o.toc ?? 0) + .8 * k * sin(t * 1.9 - .5), duoitoc: -1 + 1.2 * k * sin(t * 1.7 - .5), khan: -2 + 1.4 * k * sin(t * 2.2 - .7) }; };
/** nét mặt sống: chớp mắt đều mà không máy móc. nen = nét nền */
export const net = (t, nen = 'thuong', o = {}) => { const g = (o.lech || 0) * 1.7; let x = .9 + (g % 1.3), i = 0; while (x < t + .2 && i < 400) { if (t >= x && t < x + .13) return { mat: 'nham', ...(o.mieng ? { mieng: o.mieng } : {}) }; x += 2.3 + 1.5 * Math.abs(sin(i++ * 2.7 + g)); } return { mat: nen, ...(o.mieng ? { mieng: o.mieng } : {}) }; };

const khungDi = (f) => { const n = Math.floor(f / ND), i = f - n * ND, a = Math.floor(i), k = i - a, A = DI[a], B = DI[Math.min(ND, a + 1)], q = A.map((x, j) => x + (B[j] - x) * k), X = n * DI[ND][0]; return { dx: q[0] + X, dy: q[1], than1: q[2], than2: q[3], co: q[4], dau: q[5], khan: q[6], toc: q[7], chanA: [q[8] + X, q[9]], chanB: [q[10] + X, q[11]], footA: q[12], footB: q[13], tayA: [q[14] + X, q[15]], tayB: [q[16] + X, q[17]], banA: q[18], banB: q[19] }; };
export const BUOC = DI[ND][0] / 2;   // một vòng (hai bước) = 220 đơn vị; mét = BUOC * U * n.cao
/** đi bộ bước thật: chân bám sàn, thân tự tiến theo dx. vong = số vòng (2 bước), nhip 1 = 1,25 s/vòng. Hết đường thì khép chân đứng.
 *  Đặt: n.dat({ at: điểm xuất phát, huong: hướng đi, ngang: true, ...di(t) }) — at đứng yên, KHÔNG tự dời at. xach: tay A cầm đèn/xô phía trước */
export function di(t, o = {}) {
  const nhip = o.nhip ?? 1, vong = o.vong ?? 2, T1 = vong * ND / 2 / 30 / nhip, f = t * 30 * nhip, het = khungDi(vong * ND / 2), G0 = het.dx + 55, XD = G0 - 4, b = sin(t * 2.2); let p;
  if (t < T1) p = khungDi(f); else {
    const u = (t - T1) / (o.khep ?? .7), dung = { dx: XD, dy: 1 + .8 * b, than1: .8, than2: 2.6 + .5 * b, co: -1, dau: 0, khan: -2, toc: -1, chanA: [G0, 646], footA: 0, chanB: [G0 - 18, 646], footB: 0, tayA: [XD + 16, 355 + b], tayB: [XD + 26, 352 + b], banA: 2, banB: 2 }; p = tron(het, dung, e(u));
    const a = het.footA * (1 - e(u * 3)), v = rot(a, [16, -34]), k = e((u - .04) / .8), q = Math.min(1, Math.max(0, (u - .04) / .8)); p.footA = a; p.chanA = [G0 - 16 + v[0], 680 + v[1]]; p.chanB = [L(het.chanB[0], G0 - 18, k), L(het.chanB[1], 646, k) - 16 * sin(PI * q)]; p.footB = L(het.footB, 0, k);
    const l = Math.max(0, u - .7); p.khan += 5 * exp(-2.5 * l) * sin(9 * l); p.duoitoc = 7 * exp(-2.6 * l) * sin(9 * l); p.dung = u > 1; }
  if (t < T1) p.duoitoc = -2 - 4 * sin(t * nhip / 1.25 * 2 * PI - .9);
  if (o.xach) { const g = e((t - T1 - .65) / .8); p.than1 += 2 * g; p.than2 += 2.5 + 2 * g; p.dau = L(p.dau, 5, g); p.tayA = [p.dx + 84 + 1.5 * sin(t * 5.1) * (1 - g) + 26 * g, 252 + p.dy + 2 * sin(t * 5.1 + 1) * (1 - g) - 22 * g]; p.A = 'hold'; delete p.banA; }
  return p; }
/** giờ đi xong (giây) và quãng đường (mét) của di() với cùng tuỳ chọn */
export const doDi = (n, o = {}) => ({ s: (o.vong ?? 2) * ND / 60 / (o.nhip ?? 1), m: ((o.vong ?? 2) * BUOC + 51) * 1.58 / 734 * n.cao });
/** đứng nghiêng (90) sau khi đi hoặc trước khi làm việc */
export const dung = (t) => { const b = sin(t * 2.2); return { dy: 1 + .8 * b, than1: .6, than2: 2.4 + .6 * b, co: -1, chanA: [6, 646], chanB: [-12, 646], tayA: [14, 356 + b], tayB: [24, 352 + b], banA: 2, banB: 2, gocDep: '90' }; };
/** quay người tại chỗ từ hướng a sang b trong s giây: { huong, …nhún, tóc văng }. Đừng đổi vị trí tay chân trong lúc quay */
export const quay = (t, a, b, s = .9) => { const q = e(t / s), l = Math.max(0, t - s); return { huong: L(a, b, q), xoay: q < 1, dy: 4 * sin(PI * q), dau: 0, toc: -5 * sin(PI * q) + 3 * exp(-3 * l) * sin(9 * l), duoitoc: -8 * sin(PI * q) + 9 * exp(-3.5 * l) * sin(10 * l), khan: -6 * sin(PI * q) + 6 * exp(-4 * l) * sin(11 * l) }; };
/** nửa bề rộng vùng hòa hình theo tốc độ quay (độ mỗi khung): đứng yên = 0 */
const tocDo = (d, f, n, s) => { const v = Math.abs(d * (f(n + 1 / 60 / s) - f(n - 1 / 60 / s))); return v > .25 ? Math.min(9, Math.max(2, v * .9)) : 0; };
/** máy đi vòng quanh người: hòa hình theo tốc độ vòng (độ/giây) */
export const vongMay = (doGiay) => ({ muot: true, hoa: Math.min(11, Math.max(0, Math.abs(doGiay) * .075)) });
/** quay người liền mạch (kiểu mới): mắt và đầu đi trước, vai theo sau, chân bước đổi trụ, tay và tóc văng trễ rồi lắng. Chớp mắt giữa cú quay (trả về mat khi đang chớp) */
export const quayMuot = (t, a, b, s = 1, q = {}) => { const d = b - a, g = Math.sign(d) || 1, n = t / s, m = Math.min(1, Math.abs(d) / 120), hd = e((n - .06) / .56), th = e((n - .22) / .68), l = Math.max(0, t - .9 * s), da = L(0, d, hd) + g * 5 * m * exp(-5 * Math.max(0, n - .62)) * sin(9 * Math.max(0, n - .62)), bo = L(0, d, th), lech = Math.max(-72, Math.min(72, da - bo)), v = sin(PI * Math.min(1, Math.max(0, (n - .22) / .68))), nhun = sin(PI * Math.min(1, Math.max(0, n / .24)));
  const o = { muot: true, huong: a + bo, ngoai: lech, hoa: [tocDo(d, (x) => e((x - .22) / .68), n, s), tocDo(d, (x) => e((x - .06) / .56), n, s)], gat: 11 * m * sin(PI * Math.min(1, Math.max(0, (n - .06) / .56))), dy: n > 0 && n < 1.15 ? 5 * nhun - 5 * e(n / .25) * (1 - e((n - .95) / .2)) : 0, nhacA: 13 * sin(PI * Math.min(1, Math.max(0, (n - .24) / .32))), nhacB: 13 * sin(PI * Math.min(1, Math.max(0, (n - .56) / .32))), vang: g * m * (-16 * v + 13 * exp(-4 * l) * sin(9 * l)), toc: g * m * (-5 * v + 4 * exp(-3.4 * l) * sin(10 * l)), duoitoc: g * m * (-9 * v + 9 * exp(-3.5 * l) * sin(10 * l)), dau: 0 }; if (n > .16 && n < .34) o.mat = 'nham'; else if (q.nen && t > -.7 && t < s + .5) o.mat = q.nen; return o; };
/** ngoái đầu: chỉ đầu quay (tối đa 72°), vai nhích theo một chút, thân và chân đứng yên */
export const ngoai = (t, goc, s = .5, o = {}) => { const q = e(t / s), l = Math.max(0, t - s), g = Math.max(-72, Math.min(72, goc)); return { muot: true, hoa: [0, tocDo(g, e, t / s, s)], gat: 8 * Math.min(1, Math.abs(g) / 60) * sin(PI * q), ngoai: g * q + Math.sign(g) * 5 * exp(-6 * l) * sin(11 * l) * (l > 0 ? 1 : 0), vang: -Math.sign(g) * 4 * sin(PI * q), toc: -Math.sign(g) * 5 * sin(PI * q), ...(t > .05 && t < .17 ? { mat: 'nham' } : o.nen && t > -.7 && t < s + .5 ? { mat: o.nen } : {}) }; };
/** nhìn quanh: ds = [[giây, góc đầu, thời gian quay], …]. Đầu quay từng nhịp, có cúi nhẹ giữa đường */
export const nhinQuanh = (t, ds) => { const f = (x) => { let g = ds[0][1]; for (let i = 1; i < ds.length; i++) g = L(g, ds[i][1], e((x - ds[i][0]) / (ds[i][2] || .45))); return g; }, v = Math.abs(f(t + 1 / 60) - f(t - 1 / 60)); return { muot: true, ngoai: f(t), hoa: [0, v > .25 ? Math.min(9, Math.max(2, v * .9)) : 0], gat: Math.min(8, v * 1.2) }; };
/** vái lạy chắp nhang, lan lần, mỗi lần 1,4 s */
export const vai = (t, lan = 2) => { let v = 0, r = 0; for (let i = 0; i < lan; i++) { const a = .35 + i * 1.42; v += e((t - a) / .5) - e((t - a - .72) / .57); r += e((t - a - .1) / .5) - e((t - a - .82) / .57); } return { dy: 1 + 3 * v, than1: 3 + 6 * v, than2: 3 + 9 * v + .4 * sin(t * 2.2), co: 6, dau: 6 + 6 * r, chanA: [12, 646], chanB: [-12, 646], tayA: [106 + 14 * v, 190 + 30 * v], tayB: [111 + 14 * v, 193 + 30 * v], A: 'hold', B: 'hold', mat: 'nham', gocDep: '90' }; };
/** chỉ tay thẳng ra trước (90). Vung nhanh, vọt nhẹ rồi lắng */
export const chi = (t, o = {}) => { const g = [o.bap ?? -86, o.cang ?? -95], k = (t0, w) => .06 * exp(-5 * Math.max(0, t - t0)) * sin(w * Math.max(0, t - t0)), u = e((t - .08) / .34) + k(.42, 13), u2 = e((t - .14) / .36) + k(.5, 11); return { dy: 2 + .6 * sin(t * 2), than1: 2 * u, than2: -1 + 2 * u + .4 * sin(t * 2), dau: 3 - 3 * u, chanA: [24, 646], chanB: [-26, 646], gocA: [L(10, g[0], u), L(-12, g[1], u2)], gocB: [14 - 4 * u, -12], A: u > .45 ? 'point' : 'halfFist', B: 'halfFist', gocDep: '90' }; };
/** hoảng: giật mình, hai tay bật lên, mắt mở to (0). manh 0.7–1.1; hat = số khác nhau cho mỗi người để cả nhóm không giật đều nhau */
export const hoang = (t, o = {}) => { const m = o.manh ?? 1, j = o.hat ?? 0, [g1, g2] = o.tay || [62, 214], v0 = o.ngang ? 0 : 360, u = lo(t - .02, 14 * m, 6.5), lay = 5 * sin(PI * Math.min(1, Math.max(0, t + .12) / .12)) * (t < 0), run = Math.min(1, Math.max(0, (t - .2) / .4)) * (1 - .45 * e((t - 1) / 1.2)), r = (w, p0 = 0) => sin(t * w + p0 + j) * run, T = .27 / m, k = (t1, w) => .06 * exp(-5 * Math.max(0, t - t1)) * sin(w * Math.max(0, t - t1)), a = e(t / T) + k(T, 13), b = e((t - .04) / (T + .04)) + k(T + .08, 11), d = j % 2 ? -1 : 1, x = Math.max(0, t), tr = t > .03;
  return { dy: -3 + lay - 3 * u + .7 * sin(t * 2.2 + j) * (1 - run), than2: (o.than2 ?? 0) - 1.5 * u + .3 * r(50), dau: 3 * u * d + .9 * r(60, 1), toc: .8 * r(46) - 3 * (t > .06 ? lo(t - .06, 12, 4) - .55 : 0), duoitoc: 10 * exp(-2.5 * x) * sin(10 * x) * d, khan: 6 * exp(-3 * x) * sin(12 * x), chanA: [-28, 646], chanB: [28, 646], banA: -12 * u + 3 * r(57), banB: 12 * u + 3 * r(64), gocA: [L(14, g1, a) + r(58), L(-9, g2 - v0, b) + 1.5 * r(66)], gocB: [L(-14, -g1 - 3, a) + r(63, 2), L(9, -g2 + 3 + v0, b) + 1.5 * r(55, 1)], mat: tr ? 'soc' : t > -.12 ? 'so' : 'thuong', mieng: tr ? 'soc' : undefined, A: a > .4 ? 'spread' : 'relax', B: b > .4 ? 'spread' : 'relax', gocDep: '0' }; };
/** khóc nức, tay nắm trước ngực (45). k = 0 → 1 độ nức */
export const nuc = (t, k = 1) => { const n = sin(t * 13) * .7 * k, b = sin(t * 2.1); return { dy: -1 + .8 * b + .5 * n, than1: .5, than2: .5 + .5 * b + .5 * n, dau: 1 + .4 * n, tayA: [4, 216 + n], tayB: [34, 208 + n], A: 'hold', B: 'hold', mat: 'khoc', mieng: 'down', gocDep: '45 0' }; };
/** với một tay B ra trước về phía người đối diện, tay A vẫn ở ngực (45) */
export const voi = (t, o = {}) => { const x = e(t / (o.s ?? .95)), n = sin(t * 13) * .4; return { dy: -1 + .8 * sin(t * 2.1), than1: 4 * x, than2: -1 + 4 * x, dau: 5 * x, tayA: [4, 216 + n], tayB: L([34, 208 + n], o.dich || [128, 214 + n], x), A: 'hold', B: x > .45 ? 'spread' : 'hold', gocDep: '45' }; };
/** lơ lửng dưới nước, tay tóc trôi (45). Nhớ noi: true (đã kèm) */
export const noi = (t, o = {}) => { const a = sin(t * 1.5 + (o.lech || 0)), b = sin(t * 1.5 + 1.7 + (o.lech || 0)); return { dy: 6 * a, than1: 1.5 * b, than2: 2, dau: 3, toc: -9 + 4 * b, duoitoc: -9 + 5 * a, chanA: [-34 + 5 * b, 620 + 6 * a], chanB: [6 - 5 * b, 632 + 6 * a], footA: 22, footB: 20, tayA: [-96 + 6 * b, 300 + 8 * a], tayB: [132 + 6 * a, 214 + 9 * b], A: 'relax', B: 'spread', noi: true, bong: 0, gocDep: '45 0' }; };
/** bò dưới đất / đáy ao, vươn tay A về phía trước rồi khựng (90) */
export const bo = (t, o = {}) => { const k = e((t - .25) / 1.1), g = o.khung === false ? 0 : e((t - 1.45) / .22), b = sin(t * 2); return { dy: 196 + 2 * b, than1: 26, than2: 22 + 2 * k - 5 * g, co: -16, dau: -12 + 4 * k - 8 * g, toc: -8 + 4 * sin(t * 1.6), chanA: [-70, 660], chanB: [-110, 664], gA: 1, gB: 1, footA: 60, footB: 60, tayA: [L(168, 212, k) - 26 * g + .8 * sin(t * 19) * g, L(548, 520, k) - 8 * g], tayB: [130, 600], A: 'spread', B: 'relax', mieng: g > .3 ? 'soc' : 'oNho', nam: true, bong: o.bong ?? .3, gocDep: '90' }; };
/** lội nước khom lưng mò (90: tới trước chậm; 45: khom hai tay khua). Chân chìm dưới mặt nước: at.y = mặt nước − mực nước ngập, nuoc: true (đã kèm) */
export const mo = (t, o = {}) => { const a = sin(t * 3.6), b = sin(t * 3.6 + 2.2); if (o.goc === 45) return { dy: 12 + 2 * a, than1: 13 + a, than2: 16, co: 4, dau: 4, tayA: [62 + 16 * a, 412 + 8 * b], tayB: [112 + 16 * b, 404 + 8 * a], eA: 1, nuoc: true, bong: 0, gocDep: '45' }; const d = (o.toi ?? 46) * e(t / (o.s ?? 2.6)); return { dx: d, dy: 15 + 2.5 * sin(t * 4.6), than1: 15 + b, than2: 17 + .8 * a, co: -8, dau: -5 + 3 * sin(t * 1.9), chanA: [30 + d, 646], chanB: [-34 + d, 646], tayA: [158 + d + 22 * b, 398 + 9 * a], tayB: [118 + d + 22 * a, 404 + 9 * b], nuoc: true, bong: 0, gocDep: '90' }; };
/** ngồi ghế thấp nhìn nghiêng (90). ghe = chiều cao mặt ghế (mét), cao = n.cao của người ngồi */
export const ngoi = (t, o = {}) => { const b = sin(t * 2), dy = 680 - 336 - (o.ghe ?? .39) / (1.58 / 734) / (o.cao ?? 1) - 18 + b; return { dy, than1: 6, than2: 13 + .5 * b, co: 6, dau: 10, chanA: [158, 646], chanB: [134, 646], tayA: [112, 315 + dy], tayB: [100, 317 + dy], banA: -14, banB: -12, khan: -16, toc: -6, gocDep: '90' }; };
/** đứng nghiêng, tay A đưa đồ ra trước ngang ngực (cầm đèn, chén, nén nhang) */
export const xach = (t) => ({ ...dung(t), than1: 3, than2: 4, dau: 2, tayA: [86 + 1.5 * sin(t * 2.1), 250 + 2 * sin(t * 2.1 + 1)], A: 'hold' });
/** miệng nói theo nhịp âm tiết (khi chưa có mốc lời): nói từ a tới b giây */
export const noiMieng = (t, a, b, nhip = .135) => { const K = ['A', 'E', 'A', 'O', 'A', 'flat', 'E', 'A', 'O', 'E', 'A', 'down']; return t < a || t >= b ? undefined : K[Math.floor((t - a) / nhip) % K.length]; };
import { E as MOI } from '../core.js';
/** miệng khớp lời thật: info.globalT và tên người nói trong lời thoại (voice/words.json). Im lặng trả về undefined (dùng miệng nền) */
export function mieng(globalT, nguoiNoi) {
  const w = (MOI.words || []).find((x) => globalT >= x.start - .03 && globalT <= x.end + .02); if (!w || (nguoiNoi && String(w.speaker || 'NARRATOR').toUpperCase() !== String(nguoiNoi).toUpperCase())) return undefined;
  const s = String(w.word || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z]/g, ''), u = (globalT - w.start) / Math.max(.06, w.end - w.start), am = (s.match(/[aeiouy]+/) || ['a'])[0], c = am[am.length > 1 && 'uo'.includes(am[0]) ? 1 : 0];
  if (u < .2 && /^(m|b|p)/.test(s)) return 'flat'; if (u > .82) return /(m|p)$/.test(s) ? 'flat' : 'breath'; return c === 'a' ? 'A' : c === 'o' ? 'O' : c === 'u' ? 'oNho' : 'E'; }
