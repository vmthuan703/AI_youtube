// examples/chen-net — ẢNH CHÈN TOÀN KHUNG bằng người 2,5D (7.1.0), thay cho người 2D phẳng cũ: tay nhặt rau, ôm con, vết sẹo cổ chân, nắm tay run, nước mắt.
// Vẫn là người và bối cảnh của shot rộng, chỉ đổi máy: chen(st, người, tư thế, 'tayP' | 'mat' | …). Trình tự: tính tư thế -> đặt MÁY (chen) -> đặt NGƯỜI (dat).
import { registerShot } from '/engine/core.js'; import { vao } from '/engine/nguoi25d/nguoi25d.js'; import { net } from '/engine/nguoi25d/net25d.js'; import * as D from '/engine/nguoi25d/dien25d.js'; import { chen } from '/engine/nguoi25d/may25d.js';
const { khoa, song, tre, TU_THE } = D, F = .30, V = {}; for (const id of ['me', 'teo', 'ba_tu']) V[id] = await net(id);
const hien = (id, ids, ve) => registerShot(id, { init(T) { const st = T.stage({ mood: 'day', fov: 24, ground: false }), set = T.W.nhaBaTu(st), nguoi = Object.fromEntries(ids.map((k) => [k, V[k]])); vao(st, Object.values(nguoi)); return { st, set, nguoi }; }, draw(s, t) { vao(s.st, Object.values(s.nguoi)); ve(s, t, s.nguoi); } });
const T = (x, y, z, kx, ky, kz, ngua, ban) => ({ den: [x, y, z], khuyu: [kx, ky, kz], ngua, ban });

// 1. Bà Tư nhặt rau, nhìn qua vai: máy ở phía SAU người thì tay mới nằm trước rổ (người là một mặt giấy, đồ đứng gần máy hơn người sẽ che tay)
hien('nhat_rau', ['ba_tu'], (s, t, N) => { const at = [-.27, F, -.42], nhip = (q) => .5 - .5 * Math.cos(Math.max(0, q - .3) * 2 * Math.PI / 1.2), tay = (w, x, ban) => ({ ...T(x, -90, 150, Math.sign(x), -.2, -.4, 150, ban), toi: { w, k: 1 } });
  const f = (q) => { const n = nhip(q); return song(q, { at, huong: 90, ...TU_THE.quy_got, ...D.NET_MAT.thuong, tayT: tay([-.05, F + .21, -.50], 30, 'hold'), tayP: tay([-.06 - .05 * n, F + .20 + .07 * n, -.36], -30, 'hold') }, { lech: 1 }); }, p = f(t);
  N.ba_tu.dat(tre(f, t), chen(s.st, N.ba_tu, p, [-.12, F + .17, -.42], { cao: [.56, .49], az: [-132, -122], el: [40, 36], u: t / 3 })); });
// 2. Ôm con, nhìn ngang: mẹ đứng gần máy hơn một chút nên tay mẹ nằm TRƯỚC lưng con (mỗi người một mặt giấy: ai gần máy hơn thì che người kia)
hien('om_con', ['me', 'teo'], (s, t, N) => { const M = [-.79, F, -1.06], C = [-.93, F, -.74];
  const g = (q) => song(q, { at: C, huong: 180, ...khoa(q, [[-1, { net: 'khoc', lungQ: [9, 0, 0], dauQ: [10, 0, 0], tayT: T(40, -60, 90, 1, -.6, 0, 120, 'fist'), tayP: T(-40, -60, 90, -1, -.6, 0, 120, 'fist') }, .1]]) }, { lech: 2, run: .5 });
  const f = (q) => song(q, { at: M, huong: 0, ...khoa(q, [[-1, { ...TU_THE.quy, net: 'khoc', hong: [0, -150, 0], lungQ: [12, 0, 0], dauQ: [2, 0, 0], tayT: T(34, -60, 176, 1, -.5, .1, 60, 'spread'), tayP: T(-30, -30, 170, -1, -.5, .1, 60, 'spread') }, .1], [.8, { lungQ: [17, 0, 0], dauQ: [14, 0, 0], tayT: T(30, -52, 158, 1, -.5, .1, 60, 'spread'), mat: { mo: .1 } }, .9, 'nang']]) }, { lech: 0, run: .3 }), p = f(t);
  const c = chen(s.st, N.me, p, [-.86, F + .96, -.84], { cao: [.86, .74], az: [70, 62], el: [6, 4], u: t / 3 }); N.teo.dat(tre(g, t), c); N.me.dat(tre(f, t), c); });
// 3. Vết sẹo cổ chân trái của mẹ, mẹ ngồi mép hiên, tay xoa xuống
hien('vet_seo', ['me'], (s, t, N) => { const at = [1.75, 0, .02], ng = D.ngoiGhe(F, .96), xoa = (q) => ({ w: [1.835, .30 - .07 * D.e((q - .5) / .8) + .015 * Math.sin(Math.max(0, q - 1.3) * 5), .25], k: 1 }), f = (q) => song(q, { at, huong: 0, ...khoa(q, [[-1, { ...ng, net: 'lo', lungQ: [62, 0, 0], dauQ: [4, 0, 0], chanT: { p: [28, 104] }, chanP: { p: [-28, 96] }, }, .1]]), tayT: { ...T(16, -196, 118, 1, .1, -.4, 90, 'relax'), toi: xoa(q) } }, { lech: 0 }), p = f(t);
  N.me.dat(tre(f, t), chen(s.st, N.me, p, 'chanT', { cao: [.46, .38], az: [38, 30], el: [14, 12], u: t / 2.6, lech: [-.06, .22] })); });
// 4. Tèo co hai tay trước ngực, giật mình rồi siết chặt, run
hien('nam_tay', ['teo'], (s, t, N) => { const f = (q) => song(q, { at: [.5, F, -.9], huong: 10, ...khoa(q, [[-1, { net: 'so', lungQ: [5, 0, 0], tayT: T(16, -70, 54, 1, -1, 0, 150, 'relax'), tayP: T(-20, -84, 58, -1, -1, 0, 150, 'relax') }, .1], [.5, TU_THE.so_co, .25, 'bat']]) }, { lech: 1, run: t > .6 ? .9 : 0 }), p = f(t);
  N.teo.dat(tre(f, t), chen(s.st, N.teo, p, 'haiTay', { p0: f(0), cao: [.36, .29], az: [30, 24], el: [8, 5], u: t / 2.4 })); });
// 5. Nước mắt: nửa mặt mẹ, máy tiến rất chậm
hien('nuoc_mat', ['me'], (s, t, N) => { const f = (q) => song(q, { at: [-.6, F, -.8], huong: 0, ...khoa(q, [[-1, { net: 'lo', dauQ: [6, 0, 0] }, .1], [.8, { net: 'khoc', dauQ: [10, -4, 3] }, .7, 'nang']]) }, { lech: 3 }), p = f(t);
  N.me.dat(tre(f, t), chen(s.st, N.me, p, 'mat', { p0: f(0), cao: [.40, .33], az: [20, 14], el: [2, 0], u: t / 2.6, lech: [-.16, .04] })); });
