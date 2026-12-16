// Lớp chi tiết cho mặt quay cận (2026-12-16, đã chốt: B cận thường, C cận cao trào). Cùng mặt đã duyệt, chỉ vẽ thêm.
// Dùng: n.mat('meu', { can: 'B' }). Không có kh.can thì không đổi gì. Đã làm cho Tèo, mẹ, Tí, bà Tư, bố, góc 'truoc'.
import * as DAU from './dau_net.js';
const K = DAU.K;
const e = (x, y, a, b, f, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" opacity="${o}"/>`;
const ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fs = (d, f, c, w = 2.2) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const giot = (x, y, k = 1) => fs(`M${x},${y} C${x + 7 * k},${y + 11 * k} ${x + 7 * k},${y + 19 * k} ${x},${y + 20 * k} C${x - 7 * k},${y + 19 * k} ${x - 7 * k},${y + 11 * k} ${x},${y}Z`, '#d8efff', '#6ca9ee') + e(x - 2 * k, y + 13 * k, 1.5 * k, 2.4 * k, '#fff');
const gach = ln('M-62,43 l7,-13 M-50,45 l7,-13 M-38,46 l7,-13 M33,46 l7,-13 M45,45 l7,-13 M57,43 l7,-13', '#f58b86', 3.6);
const dom = [-27, 27].map((x) => e(x - 2.6, -4.6, 2.9, 3.8, '#fff') + e(x + 3, 3.6, 1.5, 1.9, '#fff', .9)).join('');
const ngan = [-27, 27].map((x) => fs(`M${x - 13},10 Q${x},28 ${x + 13},10 Q${x},16 ${x - 13},10Z`, '#bfe3ff', '#6ca9ee') + e(x - 4, 17, 2.6, 1.3, '#fff')).join('');
const le1 = fs('M-35,19 C-41,32 -45,42 -46,52 C-52,66 -45,72 -40,69 C-33,66 -34,58 -39,51 C-38,41 -35,31 -31,21Z', '#bfe3ff', '#6ca9ee') + e(-45, 61, 1.8, 3, '#fff');
const le2 = fs('M37,21 C41,33 39,42 41,51 C35,62 41,69 47,66 C54,63 52,55 47,50 C46,40 47,31 43,20Z', '#bfe3ff', '#6ca9ee') + e(43, 58, 1.6, 2.8, '#fff');
const miMo = ln('M-41,-9 l-7,-7 M-37,-14 l-4,-9 M-31,-16 l-1,-9 M41,-9 l7,-7 M37,-14 l4,-9 M31,-16 l1,-9', K, 2.8);
const miNham = ln('M-38,6 l-3,8 M-29,8 l0,9 M-20,6 l3,8 M20,4 l-3,8 M29,6 l0,9 M38,4 l3,8', K, 2.8);
const mui = e(8, 30, 19, 16, '#ff6b6b', .3);
const vien = [-27, 27].map((x) => e(x, 3, 19, 19, '#ff6b6b', .22)).join('');
const lon = (x0, y0, x1, y1, tx, ty) => { const m = (y0 + ty) / 2; return `M${x0},${y0} C${x0 - 2},${m - 4} ${tx - 3},${m + 4} ${tx},${ty} C${tx + 1},${m + 4} ${x1 - 1},${m - 4} ${x1},${y1}Z`; };
const toc = fs([lon(-17, -80, -6, -90, -9, -43), lon(-2, -105, 9, -112, 5, -50), lon(29, -108, 41, -94, 27, -48)].join(' '), '#1f3f68', '#132a4f', 1.2);
const moi = ln('M-8,90 q8,5 16,0', '#8a8f9c', 2.2);
const vang = `<g transform="translate(-43,1) rotate(115)">${giot(0, 0, .85)}</g><g transform="translate(43,-1) rotate(-115)">${giot(0, 0, .85)}</g>`;
const vachSo = ln('M-7,-40 v17 M0,-43 v21 M7,-40 v17', '#8f74cf', 3);
const nguoiCo = [-25, 30.5].map((x) => e(x, 0, 8.5, 9, '#fff') + e(x, 0, 2.9, 3.3, K) + e(x - 1, -1.3, 1, 1.2, '#fff')).join('');
// riêng từng người: tóc bết theo chân tóc của họ; bố không gạch má, không mi; bà Tư và bố không nét dưới môi
const tocCua = (ds, f = '#1f3f68', c = '#132a4f') => fs(ds.map((a) => lon(...a)).join(' '), f, c, 1.2);
const RIENG = {
  teo: {},
  me: { toc: tocCua([[-27, -106, -15, -118, -19, -55], [-7, -128, 5, -130, -2, -63], [13, -120, 25, -107, 16, -56]]) },
  ti: { toc: tocCua([[-14, -82, -2, -92, -7, -45], [3, -108, 16, -116, 9, -51], [20, -108, 34, -92, 26, -40]]) },
  batu: { gach: '', vien: '', moi: '', toc: tocCua([[-27, -108, -15, -120, -19, -68], [-7, -130, 5, -132, -2, -76], [13, -122, 25, -109, 16, -69]], '#a3a8b4', '#6d6a94') },
  bo: { gach: '', vien: '', moi: '', mi: '', toc: tocCua([[-19, -98, -7, -112, -12, -58], [-1, -125, 11, -125, 4, -68], [17, -116, 29, -103, 20, -60]]) },
};
// mỗi nét mặt: [duoi (nằm dưới nét), tren (nằm trên nét)] cho B, rồi phần C thêm
const BO = {
  meu: { B: [gach, dom + ngan + le1 + moi], C: [mui + vien, miMo + le2 + giot(-60, -12, .9) + toc] },
  khoc: { B: [gach, vang], C: [mui, miNham + toc] },
  so: { B: ['', dom + giot(-61, -14, .9) + vachSo], C: ['', ngan + giot(58, -26, .8) + giot(-48, 24, .65) + toc] },
  soc: { B: ['', nguoiCo + giot(-61, -18, .95)], C: ['', giot(59, -28, .85) + giot(-55, 26, .65)] },
  cuoi: { B: [gach, ''], C: [mui, giot(-43, 0, .75) + giot(44, -2, .75)] },
};
export function canMat(svg, ex, muc, ten = 'teo') {
  const R = RIENG[ten]; if (!R) throw new Error(`can: chưa làm cho '${ten}'`);
  const b = BO[ex]; if (!b || !'BC'.includes(muc)) throw new Error(`can: chưa có '${ex}' mức '${muc}'`);
  if (ex === 'meu') svg = svg.replace('M8,78 Q20,64 36,74', 'M5,79 Q10,69 16,71 Q21,64 27,69 Q33,66 39,76');
  let [d, t] = b.B; if (muc === 'C') { d += b.C[0]; t += b.C[1]; }
  if ('gach' in R && ex !== 'cuoi') d = d.replaceAll(gach, R.gach);
  if ('vien' in R) d = d.replaceAll(vien, R.vien);
  if ('moi' in R) t = t.replaceAll(moi, R.moi);
  if ('mi' in R) t = t.replaceAll(miMo, R.mi).replaceAll(miNham, R.mi);
  if (R.toc) t = t.replaceAll(toc, R.toc);
  return d + svg + t;
}
