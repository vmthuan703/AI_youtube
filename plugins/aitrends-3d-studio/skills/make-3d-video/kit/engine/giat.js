// engine/giat.js — 7.3.0: cú giật. Hàm thuần, không cần three, để tools/thu_giat.mjs chứng minh được: ảnh rung không bao giờ lộ mép khung.
// (me-doa-4: rung cũ dời tới 20% bề ngang mà chỉ phóng 1,04 lần, cả 3 cú giật lộ một bản hình thứ hai ở mép.)
//   shot.scare = { kind, at: 0 | [t1, t2], so, den }   at: giây ĐÁNH tính từ đầu cảnh (plan.txt scare=hand@1.2, cú kép scare=face@.4+2.1)
export const DANH = ['face', 'hand', 'sound'];            // có tiếng đập, có rung
export const KIEU = [...DANH, 'im', 'giong', 'hut', 'mat', 'nen'];  // im: hình đáng sợ, tắt sạch tiếng · giong (7.3.1): cú giật là MỘT CÂU NÓI trong im lặng, không tiếng đập, không rung · hut: doạ hụt · mat: giữ mặt người sợ, cảnh sau mới lộ · nen: đứng sẵn ở nền, không báo
/** các giây đánh trong cảnh; cảnh cũ không ghi `at` thì đánh ngay lúc cắt */
export const gioDanh = (sc) => (sc ? [].concat(sc.at ?? 0) : []);
const bam = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const nhieu = (x, s) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return (bam(i + s * 57) * (1 - k) + bam(i + 1 + s * 57) * k) * 2 - 1; };   // -1..1
const DX = .05, DY = .055, XOAY = 1.7 * Math.PI / 180;
/** u: giây sau cú đánh · W, H: cỡ khung · luc: 1 cú thật, .25 doạ hụt → { dx, dy, rz, sc } vẽ ảnh quanh tâm khung. sc luôn đủ lớn để ảnh che kín bốn góc */
export function rung(u, W, H, luc = 1) {
  if (u < 0) return null; const e = Math.exp(-u * 3.2) * luc; if (e < .003) return null;
  const f = 14, lac = (p, s) => .65 * Math.cos(u * 47 + p) + .35 * nhieu(u * f, s), dx = lac(.3, 1) * DX * W * e, dy = lac(2.6, 2) * DY * H * e, rz = nhieu(u * f, 3) * XOAY * e, s = Math.sin(XOAY * e);
  return { dx, dy, rz, sc: 1.004 + Math.max(s * H / W + 2 * DX * e, s * W / H + 2 * DY * e) + .05 * luc * Math.exp(-u * 7) };
}
/** bốn góc khung có nằm trong ảnh đã rung không (dùng để thử và để chặn lúc vẽ) */
export function cheKin({ dx, dy, rz, sc }, W, H) { const c = Math.cos(-rz), s = Math.sin(-rz); return [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => { const x = a * W / 2 - dx, y = b * H / 2 - dy; return Math.abs(x * c - y * s) / sc <= W / 2 + .01 && Math.abs(x * s + y * c) / sc <= H / 2 + .01; }); }
