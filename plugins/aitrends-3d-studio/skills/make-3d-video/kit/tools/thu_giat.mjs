// tools/thu_giat.mjs — 7.3.0: chứng minh rung cú giật không lộ mép khung, và phép thử này đỏ được với kiểu rung cũ.   node tools/thu_giat.mjs
import { rung, cheKin, gioDanh, KIEU } from '../engine/giat.js';
let ok = true; const bao = (q, s) => { ok &&= q; console.log((q ? 'ĐÚNG  ' : 'SAI   ') + s); };
for (const [W, H] of [[1920, 1080], [2560, 1440], [1080, 1920]]) { let n = 0, lo = 0, manh = 0; for (let u = 0; u < 3; u += 1 / 240) for (const luc of [1, .25]) { const r = rung(u, W, H, luc); if (!r) continue; n++; if (!cheKin(r, W, H)) lo++; manh = Math.max(manh, Math.abs(r.dx) / W); } bao(lo === 0 && manh > .02, `${W}x${H}: ${n} khung rung, ${lo} khung lộ mép, dời xa nhất ${(manh * 100).toFixed(1)}% bề ngang`); }
bao(!cheKin({ dx: .09 * 2.2 * 1920 * .5, dy: 0, rz: .03, sc: 1.04 }, 1920, 1080), 'gài kiểu rung cũ (phóng 1,04): phép thử báo lộ mép');
bao(rung(-.1, 1920, 1080) === null && rung(3, 1920, 1080) === null, 'trước cú đánh và sau 3 giây: hình đứng yên');
bao(gioDanh({ kind: 'face' })[0] === 0 && gioDanh({ at: [.4, 2.1] }).length === 2 && KIEU.length === 8, 'cảnh cũ không ghi giờ đánh vẫn chạy; cú kép có hai giờ');
console.log(`RESULT ${ok ? 'ok' : 'fail'} thu_giat`); process.exit(ok ? 0 : 1);
