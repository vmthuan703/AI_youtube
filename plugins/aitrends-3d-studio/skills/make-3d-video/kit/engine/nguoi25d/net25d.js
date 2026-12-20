// engine/nguoi25d/net25d.js — 7.0.0: người Tiệm Ảnh Thờ 2.5D VẼ THEO TỪNG KHUNG (tuyến "net").
// Bộ xương 3D thật -> chiếu qua đúng máy quay của cảnh -> vẽ lại bằng nét viền dày, hai mảng sáng tối của bộ thẻ đã duyệt.
// Không có "góc vẽ" nào để đổi: quay người, ngoái đầu, máy đi vòng, máy từ đỉnh đầu đều liền từng khung.
//   const TEO = await net('teo');  init: vao(st, [TEO]);  draw: TEO.dat(tuThe, st.camera)
// Đơn vị vẽ như bộ thẻ (người cao 734 đơn vị với hs 1; 1 đơn vị = U·hs mét) nhưng y hướng LÊN, sàn 0. Hệ của người: +z trước mặt, +x bên TRÁI của người (bên phải hình khi nhìn vào mặt).
// Tư thế: at [x,y,z] mét, huong (độ) · hong [x,y,z] dịch hông, hongQ [cúi, xoay, nghiêng] · lungQ [cúi, xoay, nghiêng] (ngực so với hông) · dauQ [cúi, xoay, nghiêng] (đầu so với ngực)
//   nhunVai (đơn vị) · tayT tayP: { truoc, ra, gap, xoay } độ, hoặc { den: [x,y,z] trong hệ ngực tính từ giữa hai vai, khuyu: [x,y,z] hướng khuỷu, toi: { w: [X, Y, Z] điểm trong cảnh, k: 0..1 } với tay tới một vật } + ban: relax|fist|spread|hold|point, coTay [gập, xoay]
//   chanT chanP: { p: [x, z], y, xoay, mui } bàn chân trong hệ người, hoặc { w: [X, Z] mét, goc, y, mui } bàn chân ghim vào sàn của cảnh; gối tự gập theo hướng bàn chân
//   mat { mo, mi, nhinX, nhinY, mayXoay, mayCao, dong } · mieng { rong, mo, cong } · treToc (độ) · bong
import * as THREE from 'three';
import { U } from './nguoi25d.js';
const { sin, cos, abs, min, max, PI, hypot, sqrt, asin, sign } = Math, R = PI / 180, MUC = '#131313', LW = 4.5, HOC = '#2f3a42';
const V = (x, y, z) => new THREE.Vector3(x, y, z), kep = (x, a, b) => min(b, max(a, x)), ss = (x) => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); }, L = (a, b, k) => a + (b - a) * k;
const qE = (c, x, n) => new THREE.Quaternion().setFromEuler(new THREE.Euler((c || 0) * R, (x || 0) * R, (n || 0) * R, 'YXZ'));
const noi = (bang, y) => { if (y <= bang[0][0]) return bang[0].slice(1); for (let i = 1; i < bang.length; i++) if (y <= bang[i][0]) { const k = (y - bang[i - 1][0]) / (bang[i][0] - bang[i - 1][0]); return bang[i].slice(1).map((v, j) => L(bang[i - 1][j + 1], v, k)); } return bang.at(-1).slice(1); };
const tron = (c, d, k) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.substr(i, 2), 16)), a = p(c), b = p(d); return '#' + a.map((v, i) => Math.round(L(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };

/** màu và nét riêng của từng vai (số lấy từ tools/the25d/vai.mjs). Thêm vai ở đây */
export const NET = {
  teo: { hs: .80, bw: .86, hk: 1.16, da: '#dad3c8', daT: '#a59c92', toc: '#17181c', soi: '#565b63', ao: '#c7a437', aoT: '#866b20', co: '#a8862a', quan: '#33507f', quanT: '#1d2f4e', kieu: 'teo' },
  ti: { hs: .76, bw: .95, hk: 1.18, da: '#dad3c8', daT: '#a59c92', toc: '#17181c', soi: '#565b63', ao: '#d8d4c7', aoT: '#9a9588', co: '#97412f', quan: '#566040', quanT: '#333a26', kieu: 'ti', soc: '#97412f', tanNhang: 1 },
};
// mặt và đầu: [Y xuống, nửa ngang, nửa sâu, tâm sâu]
const DAU0 = [[-57, 1, 1, -3], [-54, 20, 18, -3], [-47, 34, 31, -3], [-36, 45, 41, -3], [-20, 50, 45, -3], [-2, 51.5, 47, -1.5], [14, 50.5, 44.5, .5], [27, 47.5, 41, 3], [38, 42, 36, 7], [48, 34, 29, 12], [56, 25, 21.5, 15.5], [62, 15.5, 14, 16.5], [65.5, 5, 5, 17]];
// nội suy Catmull-Rom cho viền mặt tròn trịa
const min_ = (B, n) => { const r = []; for (let i = 0; i < B.length - 1; i++) { const p0 = B[max(0, i - 1)], p1 = B[i], p2 = B[i + 1], p3 = B[min(B.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; r.push(p1.map((_, k) => k === 0 ? L(p1[0], p2[0], t) : .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3))); } } r.push(B.at(-1)); return r; };
const DAU = min_(DAU0, 4);
// chân tóc: [kinh độ, Y]. 0 = giữa trán, 90 = tai trái (+x)
const CHAN_TOC = {
  teo: [[-180, 28], [-174, 25], [-163, 35], [-152, 20], [-137, 27], [-124, 24], [-112, 15], [-103, 4], [-92, 8], [-82, 11], [-74, 4], [-63, -10], [-45, -17], [-25, -22.5], [-4, -30], [10, -40], [20, -50], [25, -42], [33, -32], [48, -21], [63, -12], [74, 4], [82, 11], [92, 8], [103, 4], [112, 15], [124, 24], [137, 27], [152, 20], [163, 35], [174, 25], [180, 28]],
  ti: [[-180, 18], [-150, 17], [-130, 14], [-112, 8], [-103, 0], [-92, 0], [-80, 2], [-66, -14], [-52, -30], [-30, -35], [0, -37], [30, -35], [52, -30], [66, -14], [80, 2], [92, 0], [103, 0], [112, 8], [130, 14], [150, 17], [180, 18]],
};
const THAN = [[348, 48, 37, 0], [400, 46.5, 38, 0], [430, 46.5, 38, 0], [480, 53, 38, 0], [520, 60, 37, 0], [540, 60.5, 35, 0], [553, 57.5, 32, 0], [565, 48, 28, 0], [576, 33, 22, 0], [584, 19, 17, 0]];

export async function net(id, o = {}) {
  const C = NET[id]; if (!C) throw new Error(`net25d: chưa có vai '${id}' (có: ${Object.keys(NET).join(', ')})`);
  const cao = o.cao ?? 1, k = U * C.hs * cao, HK = C.hk, B = C.bw / .86, root = new THREE.Group(); root.name = 'character'; Object.assign(root.userData, { label: o.label || id.toUpperCase(), ao: C.ao, tuyen: 'tiem-anh-tho-25d', vai: id, dynamic: true, ng25: 1, moving: false });
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; let g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv);
  const NX = 10, NY = 40, geo = new THREE.PlaneGeometry(1, 1, NX, NY); geo.attributes.position.setUsage(THREE.DynamicDrawUsage); geo.boundingSphere = new THREE.Sphere(V(0, .7, 0), 3);
  const datTx = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }; datTx(tx);
  const mt = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: .1, roughness: .94, transparent: true, alphaTest: .1, side: THREE.DoubleSide }); mt.name = 'nguoi25d';
  const me = new THREE.Mesh(geo, mt); me.name = `nguoi25d_net_${id}`; me.frustumCulled = false; me.castShadow = me.receiveShadow = true; me.renderOrder = 3; me.userData.dynamic = true; me.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: .5, side: THREE.DoubleSide }); root.add(me);
  const bongTx = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), r = q.createRadialGradient(64, 64, 4, 64, 64, 63); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.5, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const bong = [0, 1, 2].map((i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bongTx, transparent: true, depthWrite: false, opacity: i ? .5 : .3, toneMapped: false })); b.rotation.order = 'YXZ'; b.rotation.x = -PI / 2; b.renderOrder = -1; b.userData.noDepth = true; b.name = 'bong'; root.add(b); return b; });
  const dauO = new THREE.Object3D(); root.add(dauO); root.parts = { head: dauO };
  const S = { J: {}, p: {} }, gan = [], G = { net: { me, mt } }; let sang = { k: 1, nen: .1, mau: '#ffffff' };

  // ---------------------------------------------------------------- chiếu: điểm thế giới (mét) -> { x, y } trên tờ giấy (đơn vị tiếp tuyến × PX), s = px trên một đơn vị vẽ, d = xa máy
  let vm = new THREE.Matrix4(), PX = 1000, x0 = 0, y0 = 0; const tmp = V(0, 0, 0);
  const chieu = (w) => { tmp.copy(w).applyMatrix4(vm); const d = max(.05, -tmp.z); return { x: (tmp.x / d) * PX - x0, y: (-tmp.y / d) * PX - y0, s: k / d * PX, d }; };
  const lay = (q, v) => v.applyQuaternion(q);
  // ---------------------------------------------------------------- hình: nhiều mảnh lồi cùng màu -> một viền chung
  const bao = (P) => { P = P.slice().sort((a, b) => a.x - b.x || a.y - b.y); const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), h = (Q) => { const r = []; for (const p of Q) { while (r.length > 1 && cr(r.at(-2), r.at(-1), p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...h(P), ...h(P.reverse())]; };
  const duong = (Ps) => { const p = new Path2D(); for (const P of Ps) { if (P.length < 3) continue; P.forEach((q, i) => i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)); p.closePath(); } return p; };
  const net1 = (P, mau, w, mo = 1) => { if (P.length < 2) return; g.save(); g.globalAlpha *= mo; g.strokeStyle = mau; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); g.restore(); };
  const to = (P, mau, mo = 1) => { if (P.length < 3) return; g.save(); g.globalAlpha *= mo; g.fillStyle = mau; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath(); g.fill(); g.restore(); };
  /** khối: viền mực quanh hợp của các mảnh, tô màu, rồi vẽ thêm (mảng tối, hoa văn) trong lòng khối */
  const khoi = (Ps, mau, s, trong, w = LW) => { const p = duong(Ps); g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = 2 * w * s; g.stroke(p); g.fillStyle = mau; g.fill(p); g.strokeStyle = mau; g.lineWidth = 1; g.stroke(p); if (trong) { g.save(); g.clip(p); trong(); g.restore(); } };
  // vành elip 3D: tâm c (thế giới), quay q, nửa trục a (x) b (z) theo đơn vị
  const vanh = (c, q, a, b, n = 22) => Array.from({ length: n }, (_, i) => { const f = i / n * 2 * PI; return chieu(lay(q, V(cos(f) * a * k, 0, sin(f) * b * k)).add(c)); });
  const ong = (vs) => { const r = []; for (let i = 1; i < vs.length; i++) r.push(bao([...vs[i - 1], ...vs[i]])); return r; };
  /** mảng tối bên phải hình theo chuỗi vành: f = phần của nửa bề ngang bắt đầu tối */
  const toiPhai = (vs, mau, f, chung) => { const A = [], Bb = []; vs.forEach((v, i) => { const c = v.reduce((a, q) => ({ x: a.x + q.x / v.length, y: a.y + q.y / v.length }), { x: 0, y: 0 }); const j = min(vs.length - 1, i + 1), i2 = max(0, j - 1), [u1, u2] = chung ? [0, vs.length - 1] : [i2, j], tb = (w) => w.reduce((a, q) => [a[0] + q.x / w.length, a[1] + q.y / w.length], [0, 0]), a = tb(vs[u1]), b = tb(vs[u2]); let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx < 0) { nx = -nx; ny = -ny; } if (l < 2) { nx = 1; ny = 0; } const e = max(...v.map((q) => (q.x - c.x) * nx + (q.y - c.y) * ny)), ff = typeof f === 'function' ? f(i / (vs.length - 1)) : f; A.push({ x: c.x + nx * e * ff, y: c.y + ny * e * ff }); Bb.push({ x: c.x + nx * e * 1.6, y: c.y + ny * e * 1.6 }); }); to([...A, ...Bb.reverse()], mau); };

  // ---------------------------------------------------------------- tay chân: đường cong mềm qua khớp giữa
  const congKhop = (A, M, E, n = 20) => { const r = [], bo = .11; for (let i = 0; i <= n; i++) { const u = i / n * 2; if (u < 1 - bo) r.push(A.clone().lerp(M, u)); else if (u > 1 + bo) r.push(M.clone().lerp(E, u - 1)); else { const t = (u - 1 + bo) / (2 * bo), a = A.clone().lerp(M, 1 - bo), b = M.clone().lerp(E, bo); r.push(a.multiplyScalar((1 - t) ** 2).addScaledVector(M, 2 * t * (1 - t)).addScaledVector(b, t * t)); } } return r; };
  const tron1 = (p, r, n = 16) => Array.from({ length: n }, (_, i) => ({ x: p.x + cos(i / n * 2 * PI) * r * p.s, y: p.y + sin(i / n * 2 * PI) * r * p.s }));
  const ongTron = (Ps, rs, mau, mauT, { w = LW, f = .12, dauKin = true } = {}) => { const q = Ps.map(chieu), vs = q.map((p, i) => tron1(p, rs(i / (Ps.length - 1)) - .6)); khoi(ong(vs), mau, q[0].s, mauT && (() => { const A = [], D = []; q.forEach((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)]; let nx = -(b.y - a.y), ny = b.x - a.x; const l = hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx < -.05 || (abs(nx) <= .05 && ny < 0)) { nx = -nx; ny = -ny; } const r = rs(i / (q.length - 1)) * p.s; A.push({ x: p.x + nx * r * f, y: p.y + ny * r * f }); D.push({ x: p.x + nx * r * 1.6, y: p.y + ny * r * 1.6 }); }); to([...A, ...D.reverse()], mauT, .85); }), w); return q; };
  const ik = (A, T, l1, l2, cuc) => { const d = T.clone().sub(A), D = kep(d.length(), abs(l1 - l2) + 1e-4, (l1 + l2) * .9995); d.normalize(); const p = cuc.clone().addScaledVector(d, -cuc.dot(d)); if (p.lengthSq() < 1e-8) p.set(0, 0, 1).addScaledVector(d, -d.z); p.normalize(); const c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), h = sqrt(max(0, 1 - c * c)); return [A.clone().addScaledVector(d, l1 * c).addScaledVector(p, l1 * h), A.clone().addScaledVector(d, D)]; };

  // ---------------------------------------------------------------- tính khớp
  const khop = (p) => {
    const J = {}, at = V(...(p.at || [0, 0, 0])), q0 = qE(0, p.huong || 0, 0), h = p.hong || [0, 0, 0], W = (v) => lay(q0, v.multiplyScalar(k)).add(at);
    const qH = q0.clone().multiply(qE(...(p.hongQ || [0, 0, 0]))), qL = qE(...(p.lungQ || [0, 0, 0])), qN = qH.clone().multiply(qL);
    J.q0 = q0; J.qH = qH; J.qN = qN; J.hong = W(V(h[0], 344 + h[1], h[2])); J.W = W;
    // sống lưng: chồng từng đoạn, hướng xoay dần từ hông lên ngực
    const Y = THAN.map((r) => r[0]); J.vanh = []; let c = J.hong.clone().add(lay(qH, V(0, (Y[0] - 344) * k, 0))), yT = Y[0]; const q = new THREE.Quaternion();
    for (const r of THAN) { const m = (r[0] + yT) / 2; q.slerpQuaternions(qH, qN, ss((m - 350) / 130)); c = c.clone().add(lay(q, V(0, (r[0] - yT) * k, 0))); yT = r[0]; J.vanh.push([c, new THREE.Quaternion().slerpQuaternions(qH, qN, ss((r[0] - 350) / 130)), r[1] * B, r[2] * (.5 + B / 2)]); }
    const [cv0, qv] = J.vanh[5], vai = cv0.clone().add(lay(qv, V(0, 12 * k, 0))); J.vai = vai; J.qv = qv;
    J.co = J.vanh.at(-1)[0].clone().add(lay(qv, V(0, -8 * k, 0)));
    const qD = qv.clone().multiply(qE(...(p.dauQ || [0, 0, 0]))); J.qD = qD; J.tru = J.co.clone().add(lay(qv, V(0, 6 * k, 0)));   // đầu xoay quanh cổ
    const qCo = new THREE.Quaternion().slerpQuaternions(qv, qD, .5); J.dau = J.tru.clone().add(lay(qCo, V(0, 22 * k, 0))).add(lay(qD, V(0, 60 * k, 0)));
    for (const [s, x] of [['T', 1], ['P', -1]]) {
      const a = p['tay' + s] || {}, sh = vai.clone().add(lay(qv, V(x * 54 * B * k, (a.nhun ?? p.nhunVai ?? 0) * k, 0))), l1 = 122 * k, l2 = 110 * k; let el, wr;
      if (a.den) { const T = vai.clone().add(lay(qv, V(a.den[0] * k, a.den[1] * k, a.den[2] * k))); if (a.toi) T.lerp(V(...a.toi.w), a.toi.k ?? 1); [el, wr] = ik(sh, T, l1, l2, lay(qv, V(...(a.khuyu || [x * .7, -1, -.5])))); }
      else { const qa = qv.clone().multiply(qE(-(a.truoc ?? 3), 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), x * (a.ra ?? 10) * R)).multiply(qE(0, x * (a.xoay ?? 55) * -1, 0)), qb = qa.clone().multiply(qE(-(a.gap ?? 20), 0, 0)); el = sh.clone().add(lay(qa, V(0, -l1, 0))); wr = el.clone().add(lay(qb, V(0, -l2, 0))); }
      const dir = wr.clone().sub(el).normalize(), tr = sh.clone().sub(el).normalize(); let ngang = new THREE.Vector3().crossVectors(dir, tr); if (ngang.lengthSq() < .003) ngang = lay(qv, V(x, 0, 0)).multiplyScalar(-x); ngang.normalize();   // trục gập khuỷu
      const ct = a.coTay || [0, 0], qg = new THREE.Quaternion().setFromAxisAngle(ngang, -ct[0] * R), dh = dir.clone().applyQuaternion(qg), mat = new THREE.Vector3().crossVectors(ngang, dh).normalize().applyAxisAngle(dh, ((a.ngua ?? 70) * x + ct[1]) * R);
      J['tay' + s] = { sh, el, wr, dh, mat, ban: a.ban || 'relax' };
      const f = p['chan' + s] || {}, tg = f.w, fp = f.p || [x * 26, 0], qf = tg ? qE(f.mui || 0, f.goc || 0, 0) : q0.clone().multiply(qE(f.mui || 0, (f.xoay ?? x * 12), 0)), an = tg ? V(tg[0], (p.san ?? at.y) + (33 + (f.y || 0)) * k, tg[1]) : W(V(fp[0], 33 + (f.y || 0), fp[1])), hp = J.hong.clone().add(lay(qH, V(x * 22 * B * k, 2 * k, 0)));
      const cuc = lay(qf, V(0, 0, 1)).multiplyScalar(.7).add(lay(qH, V(x * .12, 0, .5))), [kn, a2] = ik(hp, an, 176 * k, 140 * k, cuc); J['chan' + s] = { hp, kn, an: a2, qf };
    }
    return J;
  };

  // ---------------------------------------------------------------- vẽ từng phần
  const veChan = (J, s, toi) => { const c = J['chan' + s], kd = k * C.bw, m = (x) => tron(x, '#20242c', toi), an = c.an, dt = (x, y, z) => lay(c.qf, V(x * k, (y - 33) * k, z * k)).add(an);
    // bàn chân: bao lồi của gót, cổ chân, mu, mũi
    const cum = (Ds) => bao(Ds.flatMap(([x, y, z, r]) => tron1(chieu(dt(x, y, z)), r - 1, 14))), sc = chieu(an).s;
    khoi([cum([[0, 11, -9, 10], [0, 31, -2, 8.6], [0, 12, 14, 10]]), cum([[0, 12, 10, 10.5], [-5, 8.5, 34, 8], [6, 8.5, 34, 8], [-5, 6.5, 47, 6.2], [5.5, 6.5, 48, 6.2]])], m(C.da), sc, null, 4);
    for (const x of [-5.5, 0, 5]) { const a = dt(x, 13.5, 43), b = dt(x, 6, 53.5); if (lay(c.qf.clone(), V(0, .6, 1)).dot(J.mayD) > .1) net1([chieu(a), chieu(b)], MUC, 1.5 * sc, .85); }
    const cg = congKhop(c.hp, c.kn, an), l = 316, rs = (u) => noi([[0, 20], [105 / l, 17], [176 / l, 13.2], [218 / l, 13.4], [281 / l, 9.5], [1, 8.6]], u)[0] * C.bw; ongTron(cg, rs, m(C.da), m(C.daT));
    // ống quần
    const f = .40 * l / 176, dq = c.kn.clone().sub(c.hp).normalize(), x = lay(J.qH, V(1, 0, 0)); x.addScaledVector(dq, -x.dot(dq)).normalize(); const z = new THREE.Vector3().crossVectors(x, dq), qq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dq.clone().negate(), z.clone().negate())); if (qq.x !== qq.x) return;
    const R0 = [[-.06, 23.5, 27], [.2, 24, 26], [.6, 23, 24.5], [f, 22.6, 24]].map(([u, a, b]) => vanh(c.hp.clone().addScaledVector(dq, u * 176 * k), qq, a * B - 1.5, b - 1.5)); khoi(ong(R0), m(C.quan), sc, () => toiPhai(R0, m(C.quanT), .22)); };
  const veHong = (J) => { const s = chieu(J.vai).s, Rh = [[-34, 40, 30], [0, 44, 33], [12, 45, 34]].map(([y, a, b]) => vanh(J.hong.clone().add(lay(J.qH, V(0, y * k, 0))), J.qH, a * B, b)); khoi(ong(Rh), C.quan, s, () => toiPhai(Rh, C.quanT, .4)); };
  const veThan = (J) => { const s = chieu(J.vai).s;
    const vs = J.vanh.map(([c, q, a, b]) => vanh(c, q, a - 2, b - 2, 28)); khoi(ong(vs), C.ao, s, () => {
      if (C.soc) for (let y = 366; y < 556; y += 24) { const i = THAN.findIndex((r) => r[0] >= y), a = J.vanh[i - 1], b = J.vanh[i], u = (y - THAN[i - 1][0]) / (THAN[i][0] - THAN[i - 1][0]), c = a[0].clone().lerp(b[0], u), P = []; for (let j = 0; j <= 40; j++) { const f = j / 40 * 2 * PI, n = lay(a[1], V(cos(f), 0, sin(f))); P.push([n.dot(J.mayD) > -.12 ? chieu(lay(a[1], V(cos(f) * L(a[2], b[2], u) * k, 0, sin(f) * L(a[3], b[3], u) * k)).add(c)) : null]); } let doan = []; for (const [q] of [...P, ...P]) { if (q) doan.push(q); else { if (doan.length > 1) net1(doan, C.soc, 6 * s); doan = []; } } }
      toiPhai(vs, C.aoT, (u) => L(.52, .72, sin(u * 5) * .5 + .5)); const nep = (A) => net1(A.map(([x, y, sd]) => { const i = max(1, THAN.findIndex((r) => r[0] >= y)), v = J.vanh[i], a = x / v[2]; return chieu(lay(v[1], V(x * k, (y - THAN[i][0]) * k, sd * v[3] * sqrt(max(0, 1 - a * a)) * k)).add(v[0])); }), MUC, 1.6 * s, .5);
      for (const sd of [1, -1]) if (lay(J.qv, V(0, 0, sd)).dot(J.mayD) > .15) { nep([[-38, 374, sd], [-31, 379, sd], [-25, 390, sd]]); nep([[38, 380, sd], [30, 384, sd], [26, 392, sd]]); }
    });
    // cổ áo (nửa xa trước, cổ da, nửa gần sau)
    const c = J.vanh.at(-1), vong = (nua) => { const P = []; for (let i = 0; i <= 48; i++) { const f = i / 48 * 2 * PI + J.gocXa, n = lay(c[1], V(cos(f), 0, sin(f))), gan1 = n.dot(J.mayN) > -.02; if (gan1 === nua) P.push(chieu(lay(c[1], V(cos(f) * 20.5 * k, (-5 - 7 * max(0, sin(f))) * k, sin(f) * 18 * k)).add(c[0]))); } return P; }, ve = (P) => { net1(P, MUC, 11.5 * s); net1(P, C.co, 6.8 * s); };
    const xa = vong(false), gn = vong(true); if (J.cao > 8) { to([...xa, ...gn], tron(C.daT, MUC, .1)); ve(xa); }
    const A = J.co.clone().add(lay(J.qv, V(0, -8 * k, 0))), E2 = J.dau.clone().add(lay(J.qD, V(0, -44 * k, 2 * k))); const coO = [0, .5, 1].map((u) => A.clone().lerp(E2, u)); g.save(); if (gn.length > 2 && J.cao < 62) { const a = gn[0], b = gn.at(-1), H = 900 * s; g.clip(duong([[...gn, { x: b.x + sign(b.x - a.x) * 60 * s, y: b.y }, { x: b.x + sign(b.x - a.x) * 60 * s, y: b.y - H }, { x: a.x - sign(b.x - a.x) * 60 * s, y: a.y - H }, { x: a.x - sign(b.x - a.x) * 60 * s, y: a.y }]])); } ongTron(coO, () => 13.6, C.da, C.daT, { f: .25 });
    to(chieu3(coO, .62), C.daT, .75); g.restore(); ve(gn); };
  const chieu3 = (P, f) => { const a = chieu(P[0].clone().lerp(P[2], f)), b = chieu(P[2]), w = 13 * a.s; return [{ x: a.x - w, y: a.y }, { x: a.x, y: a.y + 6 * a.s }, { x: a.x + w, y: a.y }, { x: b.x + w, y: b.y }, { x: b.x - w, y: b.y }]; };
  const veTay = (J, s, toi) => { const a = J['tay' + s], m = (x) => tron(x, '#20242c', toi), sc = chieu(a.el).s; const rs = (u) => noi([[0, 11.5], [.5, 10], [.62, 10.3], [1, 7.3]], u)[0];
    veBan(a, m, s === 'T' ? 1 : -1); ongTron(congKhop(a.sh, a.el, a.wr), rs, m(C.da), m(C.daT));
    const d = a.el.clone().sub(a.sh).normalize(); let x = lay(J.qv, V(0, 0, 1)); x.addScaledVector(d, -x.dot(d)); if (x.lengthSq() < .01) x = lay(J.qv, V(0, 1, 0)).addScaledVector(d, -d.y); x.normalize(); const z = new THREE.Vector3().crossVectors(x, d).negate(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d.clone().negate(), z));
    const tren = a.sh.clone().addScaledVector(lay(J.qv, V(0, 1, 0)), 0), vs = [[-9, 8], [-5, 12.4], [2, 14.6], [22, 15.6], [47, 16.6]].map(([u, r]) => vanh(tren.clone().addScaledVector(d, u * k), q, r - 1.2, r - 1.2, 18)); khoi(ong(vs), m(C.ao), sc, () => toiPhai(vs, m(C.aoT), .28, 1), 1.6); const tb = (w) => w.reduce((a, q) => [a[0] + q.x / w.length, a[1] + q.y / w.length], [0, 0]), a0 = tb(vs[2]), b0 = tb(vs[4]), lg = hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, ux = (b0[0] - a0[0]) / lg, uy = (b0[1] - a0[1]) / lg, ben = (v, h) => v.reduce((q, z) => (z.x * -uy + z.y * ux) * h > (q.x * -uy + q.y * ux) * h ? z : q), cu = vs[4], A4 = ben(cu, 1), B4 = ben(cu, -1), mep = cu.filter((z) => (z.x - A4.x) * ux + (z.y - A4.y) * uy > 0 && (z.x - b0[0]) * ux + (z.y - b0[1]) * uy > 0).sort((p, q) => (q.x - p.x) * -uy + (q.y - p.y) * ux); const ra1 = (P) => P.map((z) => ({ x: z.x, y: z.y }));
    if (lg > 12 * sc) net1(ra1([ben(vs[2], 1), ben(vs[3], 1), A4, ...mep, B4, ben(vs[3], -1), ben(vs[2], -1)]), MUC, LW * sc); else net1([...bao(cu), bao(cu)[0]], MUC, LW * sc); };
  const veBan = (a, m, x) => { const p = (u, v, w) => a.wr.clone().addScaledVector(a.dh, u * k).addScaledVector(a.ngang, v * x * k).addScaledVector(a.mat, w * k), sc = chieu(a.wr).s, da = m(C.da), n = 3.2;
    a.ngang = new THREE.Vector3().crossVectors(a.dh, a.mat).normalize(); const cum = (Ds) => bao(Ds.flatMap(([u, v, w, r]) => tron1(chieu(p(u, v, w)), r - .8, 12))), ngon = (A, r = 3) => { const q = []; for (let i = 1; i < A.length; i++) q.push(cum([[...A[i - 1], r], [...A[i], r]])); return q; }, ve1 = (Ps, w = n) => khoi(Ps, da, sc, null, w);
    const cai = { relax: [[4, 7, 0], [13, 10, 4], [20, 8, 6]], fist: [[5, 7, 2], [13, 7, 8], [17, 1, 9]], hold: [[5, 7, 2], [13, 9, 8], [18, 3, 11]], spread: [[4, 7, 0], [13, 15, 2], [20, 20, 3]], point: [[5, 7, 2], [13, 7, 8], [17, 1, 9]] }[a.ban] || [[4, 7, 0], [13, 10, 4]];
    const than = [[0, -3, 0, 6], [0, 3, 0, 6], [14, -5, 0, 6.4], [14, 5, 0, 6.4], [20, 0, 0, 7]], gan1 = a.mat.dot(a.may) > 0;
    const caiP = ngon(cai, 3.6);
    if (!gan1) ve1(caiP);
    if (a.ban === 'spread') { for (const [v, l] of [[-9, 33], [-4, 38], [2, 39], [8, 35]]) ve1(ngon([[15, v * .6, 0], [(15 + l) / 2, v * 1.15, 1], [l, v * 1.75, 0]], 3)); ve1([cum(than)]); }
    else if (a.ban === 'point') { ve1(ngon([[14, 4, 0], [40, 5, 0]], 3.2)); ve1([cum([...than, [19, -4, 6, 5], [19, 3, 6, 5]])]); }
    else if (a.ban === 'fist' || a.ban === 'hold') { ve1([cum([...than, [21, -4, 7, 5.4], [21, 4, 7, 5.4], [13, 0, 11, 5]])]); const q = [-3.4, 0, 3.4].map((v) => [chieu(p(24, v, 2)), chieu(p(19, v, gan1 ? 12 : -5))]); for (const z of q) net1(z, MUC, 1.1 * sc, .7); }
    else { ve1([cum(than), cum([[14, -4.6, 0, 6], [14, 4.4, 0, 6], [28, -3.5, 3, 5.4], [28, 3, 3, 5.4], [34, 0, 5, 4.6]])]); for (const u of [18, 24]) net1([-4.5, 0, 4.5].map((v) => chieu(p(u + (v ? 0 : 1.6), v, gan1 ? 6 : -5))), MUC, 1 * sc, .6); }
    if (gan1) ve1(caiP); };

  // ---------------------------------------------------------------- đầu
  const daTai = (lon, Y, them = 0) => { const [a, b, c] = noi(DAU, Y); return V(sin(lon) * (a + them) * HK, -Y * HK, (cos(lon) * (b + them) + c) * HK); };
  const tocTai = (lon, a) => { if (a <= 1) { const th = a * PI / 2, Y = -14 - 61 * cos(th), f = sin(th), lom = 5.5 * Math.exp(-(((sin(lon) * 55 * f) - 4) ** 2) / 60) * max(0, 1 - a * 1.25); return V(sin(lon) * 55 * f * HK, -(Y + lom) * HK, (cos(lon) * 50.5 * f - 3) * HK); } const Y = -14 + (a - 1) * 60; const v = daTai(lon, Y, 3.2); return v; };
  const veDau = (J, p) => {
    const qD = J.qD, tam = J.dau, w = (v) => chieu(lay(qD, v.multiplyScalar(k)).add(tam)), s = chieu(tam).s * HK, e = { mo: 1, mi: 1.85, nhinX: 0, nhinY: 0, mayXoay: 0, mayCao: 0, dong: 3.4, ...(p.mat || {}) }, mi = { rong: 9, mo: 0, cong: 0, ...(p.mieng || {}) };
    const mD = J.may.clone().sub(tam).normalize().applyQuaternion(qD.clone().invert()), yaw = Math.atan2(mD.x, mD.z), F = (x, Y, them = .6) => { const [a] = noi(DAU, Y), u = x / max(6, a), lon = abs(u) < .85 ? asin(u) : sign(u) * (1.0158 + (abs(u) - .85) * 1.9); return w(daTai(lon, Y, them)); }, truoc = cos(yaw);   // F: điểm trên da mặt theo toạ độ hình vẽ chính diện
    const phap = (lon) => V(sin(lon), 0, cos(lon)).dot(mD), K = C.kieu, tre = (p.treToc || 0) * R;
    // tóc: chia múi, múi quay về máy vẽ sau mặt, múi khuất vẽ trước mặt
    const CT = CHAN_TOC[K], N = 72, aH = (lon) => { const Y = noi(CT, lon / R)[0]; return Y < -14 ? Math.acos(kep((-14 - Y) / 61, 0, 1)) * 2 / PI : 1 + (Y + 14) / 60; }, M = 13, luoi = []; for (let i = 0; i < N; i++) { const lon = -PI + i / N * 2 * PI, h = aH(lon), c = []; for (let j = 0; j <= M; j++) { const a = h * j / M; c.push(tocTai(lon + tre * (a / 1.6) ** 2, a)); } luoi.push(c); }
    const ch = luoi.map((c) => c.map((v) => w(v.clone()))), truocM = [], sauM = []; for (let i = 0; i < N; i++) { const i2 = (i + 1) % N; for (let j = 0; j < M; j++) { const P = j ? [ch[i][j], ch[i2][j], ch[i2][j + 1], ch[i][j + 1]] : [ch[i][0], ch[i2][1], ch[i][1]]; let dt = 0; for (let t = 0; t < P.length; t++) { const a = P[t], b = P[(t + 1) % P.length]; dt += a.x * b.y - b.x * a.y; } (dt > 0 ? truocM : sauM).push(dt > 0 ? P : P.reverse()); } }
    const tocKhoi = (Ps) => { if (Ps.length) khoi(Ps, C.toc, s, null, 4); };
    const tai = (sd) => { const g0 = V(sd * 51.5 * HK, -5 * HK, -5 * HK), ra = V(sd * .72, 0, -.69), q = (u, v) => w(g0.clone().addScaledVector(ra, u * HK).add(V(0, v * HK, 0))), P = []; for (let i = 0; i < 18; i++) { const f = i / 18 * 2 * PI; const z = q(4.5 + 6.6 * cos(f) * (1 + .12 * sin(f)), 12 * sin(f)); P.push(z, w(g0.clone().addScaledVector(ra, (4.5 + 6.6 * cos(f)) * HK).add(V(sd * 3.4 * HK, 12 * sin(f) * HK, 2.6 * HK)))); } khoi([bao(P)], C.da, s, null, 2.6); net1([q(3, 5), q(8, 3.5), q(7.5, -1), q(6, -5)], MUC, 1.5 * s); };
    const nt = { 1: phap(1.65), '-1': phap(-1.65) };
    tocKhoi(sauM); for (const sd of [1, -1]) if (nt[sd] < .06) tai(sd);
    // khối mặt + mũi, môi, cằm nhô khi nhìn nghiêng
    const vs = DAU.map((r) => Array.from({ length: 26 }, (_, i) => w(daTai(i / 26 * 2 * PI, r[0], -1.6)))), cum = (Ds) => bao(Ds.flatMap(([x, Y, z, r]) => tron1(w(V(x * HK, -Y * HK, z * HK)), r * HK, 10)));
    const mat1 = [...ong(vs), cum([[0, 2, 41, 2], [-1.5, 20.5, 52.5, 2.6], [1.5, 20.5, 52.5, 2.6], [0, 25, 44, 2]]), cum([[0, 32, 42.5, 2.6], [0, 35, 38, 4]]), cum([[0, 41, 41, 3], [0, 43, 36, 4]]), cum([[0, 55, 33, 6], [0, 50, 28, 8]])];
    const cxS = vs.map((v) => [min(...v.map((q) => q.x)), max(...v.map((q) => q.x))]); const nghieng = ss((abs(yaw) / R - 40) / 50);
    khoi(mat1, C.da, s, () => {
      // mảng tối bên phải hình
      const A = [], D = []; DAU.forEach((r, i) => { if (!i || i === DAU.length - 1) return; const [a, b] = cxS[i], c = (a + b) / 2, h = (b - a) / 2, f = L(noi([[-57, .40], [-36, .46], [-14, .58], [4, .48], [20, .30], [33, .30], [46, .62], [58, .9], [66, 1]], r[0])[0], .62, nghieng); const y = vs[i].reduce((z, q) => z + q.y, 0) / 26; A.push({ x: c + h * f, y }); D.push({ x: b + 40 * s, y }); }); to([{ x: A[0].x, y: A[0].y - 60 * s }, ...A, { x: A.at(-1).x, y: A.at(-1).y + 30 * s }, { x: D.at(-1).x, y: D.at(-1).y + 30 * s }, ...D.reverse(), { x: D[0].x, y: A[0].y - 60 * s }], C.daT);
      if (truoc < -.35) return;
      // nếp má
      for (const sd of [-1, 1]) net1([[12, 35], [15, 39], [17, 44], [17.2, 49], [15.5, 56]].map(([x, Y]) => F(sd * x, Y)), MUC, 1.15 * s, .22 * ss((phap(sd * .4) - .1) * 4));
      if (C.tanNhang) for (const [x, Y] of [[-27, 30], [-22, 33], [-25, 37], [24, 30], [29, 33], [26, 37]]) to(tron1(F(x, Y), 1.4, 8), C.daT);
      // mắt, mày
      for (const sd of [-1, 1]) { const x = sd * 24, hien = ss((phap(sd * .45) - .08) * 4); if (hien <= 0) continue; g.save(); g.globalAlpha *= hien; const y = 8, ww = 13.5, m = -sd, gan1 = sign(yaw) === sd ? nghieng : 0, E = (dx, dy) => F(x + sd * 3 * gan1 + dx * (dx * sd > 0 ? 1 - .38 * gan1 : 1 + .25 * gan1), y + dy), Q = (a, b, c, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; }), ve = (P) => P.map(([a, b]) => E(a, b));
        // quầng thâm
        const gr = (() => { const a = E(16 * m, 8), b = E(-16 * m, 8), z = g.createLinearGradient(a.x, a.y, b.x, b.y), [r1, g1, b1] = [47, 58, 66]; if (hypot(a.x - b.x, a.y - b.y) < 1) return 'rgba(47,58,66,.5)'; z.addColorStop(0, `rgba(${r1},${g1},${b1},.62)`); z.addColorStop(.6, `rgba(${r1},${g1},${b1},.4)`); z.addColorStop(1, `rgba(${r1},${g1},${b1},.06)`); return z; })(); to(ve([...Q([-16 * m, 4], [-2 * m, 11], [9 * m, 16]), ...Q([9 * m, 16], [18 * m, 15], [16 * m, 1]), ...Q([16 * m, 1], [6 * m, 5], [-16 * m, 4])]), gr); net1(ve(Q([11 * m, 12], [0, 16.5], [-11 * m, 11])), MUC, 1.2 * s, .6);
        const op = max(0, e.mo * (sd > 0 ? e.moT ?? 1 : e.moP ?? 1)), h = 9.7 * op, dk = ss(op / .35), tren = Q([-ww, .3], [-ww * .15, L(6, -h * 1.3, dk)], [ww, -.8]), duoi = Q([-ww, .3], [ww * .1, L(6.4, h * 1.05 + (1 - dk) * 3, dk)], [ww, -.8]);
        if (op > .06) { const trong = [...ve(tren), ...ve(duoi).reverse()]; to(trong, '#c5c9c6'); g.save(); g.clip(duong([trong])); const r = e.dong * 1.62, ix = e.nhinX, iy = .5 + e.nhinY, vt = (rr) => Array.from({ length: 16 }, (_, i) => E(ix + cos(i / 8 * PI) * rr, iy + sin(i / 8 * PI) * rr)); to(vt(r), '#2b2c2d'); to(vt(r * .52), MUC); to(Array.from({ length: 10 }, (_, i) => E(ix - r * .35 + cos(i / 5 * PI) * min(1.1, r * .25), iy - r * .35 + sin(i / 5 * PI) * min(1.1, r * .25))), '#e8e8e6');
          const lidY = -h * (1.3 - .42 * e.mi); to([...ve([[-ww - 2, -h * 2], [ww + 2, -h * 2], [ww + 2, -1]]), ...ve(Q([ww + 2, -1], [-ww * .15, lidY], [-ww - 2, 0]))], C.daT); g.restore(); net1(ve(Q([-ww - 1, .5], [-ww * .15, L(6, lidY, dk)], [ww + 1, -1])), MUC, 3.2 * s); net1(ve(duoi), MUC, 1.3 * s); }
        else net1(ve(Q([-ww, 1], [0, 6], [ww, 0])), MUC, 3.6 * s);
        const by = -15 - e.mayCao, rr = e.mayXoay * sd * R, xo = ([a, b]) => [a * cos(rr) - b * sin(rr), by + a * sin(rr) + b * cos(rr)]; net1(ve(Q([-13, 1], [0, -5], [13, 0]).map(xo)), MUC, 2.1 * s); g.restore(); }
      // mũi: sống mũi hiện dần khi mặt chếch
      const sg = kep(yaw / (22 * R), -1, 1), a = abs(sg), nz = (x, Y, z) => w(V(x * HK, -Y * HK, z * HK)); const tip = nz(-sg * 3, 20, 54), cn = nz(-sg * 2.5, 25.5, 46), ng = -sg;
      to([F(-6, 27), F(0, 25.5), F(5, 27), F(0, 33)], C.daT, .9 * (1 - a)); net1([F(-5, 27), F(-1, 28.6), F(4, 27.4)], MUC, 2.1 * s, 1 - a * .9); if (a < .95) net1([F(3.2, 18), F(4.6, 23), F(4, 27.4)], MUC, 2 * s, (1 - a) * .8);
      const trM = a * (1 - ss((abs(yaw) / R - 46) / 14)); if (trM > .02) { const cau = nz(ng * 2, L(16, 6, a), 46.5), g1 = nz(ng * 2.6, 13, 49.5), duoi = [nz(ng * 2, 24, 53), nz(ng * 3.5, 26.5, 48), nz(-ng * 3, 25.5, 46)]; g.save(); g.globalAlpha *= trM; to([cau, g1, tip, ...duoi], C.da); net1([cau, g1, tip, ...duoi], MUC, 2.4 * s); g.restore(); } net1([nz(ng * 3, 25.8, 48), nz(ng * 5.5, 24.8, 45.5), nz(ng * 6.5, 21.5, 44)], MUC, 2.1 * s, ss((abs(yaw) / R - 52) / 14));
      // miệng
      const r = mi.rong, y = 41, P1 = [], P2 = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; if (phap(asin(kep(u * r / 40, -1, 1))) < .3) continue; const c = (1 - u * u), cg = mi.cong * 4 * c - mi.cong * 1.5; P1.push(F(u * r, y + cg - mi.mo * 4.5 * sqrt(c) - .9 * c, 1)); P2.push(F(u * r, y + cg + mi.mo * 9 * sqrt(c) + .9 * c, 1)); } to([...P1, ...P2.reverse()], MUC); net1([...P1], MUC, 1.1 * s);
    }, 4.5);
    // mũi nhô ra ngoài viền mặt: kẻ lại nét sống mũi cho liền
    tocKhoi(truocM);
    const sw = [-168, -144, -120, -96, -70, -44, -18, 8, 34, 60, 86, 112, 138, 162]; for (const d of sw) { const lon = d * R, h = aH(lon), P = []; for (let i = 0; i <= 10; i++) { const a = L(.30, h * .86, i / 10), l2 = lon + tre * (a / 1.6) ** 2 + .22 * (1 - i / 10) * sign(sin(lon) || 1) * -1 * .6; P.push([tocTai(l2, a).multiplyScalar(1.004), l2, a]); } let doan = []; for (const [v, l2, a] of P) { const n = V(sin(l2) * min(1, a), a < 1 ? cos(a * PI / 2) : 0, cos(l2) * min(1, a)).normalize(); if (n.dot(mD) > .22) doan.push(w(v)); else { net1(doan, C.soi, 1.5 * s); doan = []; } } net1(doan, C.soi, 1.5 * s); }
    if (K === 'ti') for (const [a, b] of [[[-26, -55], [-12, -48]], [[-22, -46], [-16, -57]]]) { const f = ([x, Y]) => { const th = Math.acos(kep((-14 - Y) / 61, 0, 1)), lon = asin(kep(x / (55 * sin(th)), -1, 1)); return [tocTai(lon, th * 2 / PI).multiplyScalar(1.01), V(x / 55, .7, cos(lon))]; }, u = f(a), v = f(b); if (u[1].normalize().dot(mD) > .2) net1([w(u[0]), w(v[0])], '#b9b1a4', 2.3 * s); }
    for (const sd of [1, -1]) if (nt[sd] >= .06) tai(sd);
  };

  const N = { root, id, G, S, cao: k / U, bong, net: 1, NET: C,
    dat(p, may) {
      may.updateMatrixWorld(); vm.copy(may.matrixWorld).invert(); const at = V(...(p.at || [0, 0, 0])), J = khop(p); J.may = may.position.clone(); const giua = J.vai.clone().lerp(J.hong, .5); J.mayD = may.position.clone().sub(giua).normalize(); J.mayN = V(J.mayD.x, 0, J.mayD.z).normalize(); J.cao = asin(J.mayD.y) / R; const nl = J.mayN.clone().applyQuaternion(J.qv.clone().invert()); J.gocXa = Math.atan2(-nl.z, -nl.x);
      for (const s of 'TP') J['tay' + s].may = may.position.clone().sub(J['tay' + s].wr).normalize();
      // khổ giấy: bao mọi khớp, lề rộng cho đầu và bàn tay
      const cao1 = (o.px ?? 1.15) * (globalThis.innerHeight || 1080) * (globalThis.devicePixelRatio || 1); PX = cao1 / (2 * Math.tan(may.fov * R / 2)); x0 = y0 = 0; const D = [[J.dau, 96], [J.vai, 60], [J.hong, 60], ...['T', 'P'].flatMap((s) => [[J['tay' + s].el, 22], [J['tay' + s].wr, 56], [J['chan' + s].kn, 36], [J['chan' + s].an, 76], [J['tay' + s].sh, 30]])]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const [w, r] of D) { const q = chieu(w), z = r * q.s; a = min(a, q.x - z); b = min(b, q.y - z); c = max(c, q.x + z); d = max(d, q.y + z); }
      const mx = cao1 * 1.1 * may.aspect, my = cao1 * .6; a = Math.floor(max(a, -mx)); b = Math.floor(max(b, -my)); c = Math.ceil(min(c, mx)); d = Math.ceil(min(d, my)); const wv = kep(c - a, 16, 4096), hv = kep(d - b, 16, 4096); x0 = a; y0 = b;
      const tw = Math.ceil(wv / 128) * 128, th = Math.ceil(hv / 128) * 128; if (cv.width < tw || cv.height < th) { cv.width = max(cv.width, tw); cv.height = max(cv.height, th); tx.dispose(); } g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);
      // thứ tự: xa trước gần sau
      const xa = (w) => w.distanceTo(may.position) / k, xaThan = xa(giua), lop = []; const toiX = (z) => .30 * ss((z - 10) / 46);
      for (const s of 'TP') { const t = J['tay' + s], tb = t.sh.clone().multiplyScalar(.2).addScaledVector(t.el, .35).addScaledVector(t.wr, .45), truc = J.hong.clone().lerp(J.vai, kep((tb.y - J.hong.y) / max(.05, J.vai.y - J.hong.y), 0, 1)), ngang = -tb.sub(truc).dot(J.mayD) / k; const tren = t.wr.y > J.vai.y - 24 * k && xa(t.wr) < xa(J.dau) + 4; lop.push([ngang > 14 ? 1 : tren ? 6 : 4, ngang, () => veTay(J, s, toiX(ngang))]); const ch = J['chan' + s], z = .5 * xa(ch.kn) + .5 * xa(ch.an) - xa(J.hong); const gap = ch.kn.clone().sub(ch.hp).normalize().dot(lay(J.qH, V(0, -1, 0))); const z2 = .5 * xa(ch.kn) + .3 * xa(ch.an) + .2 * xa(ch.hp); lop.push([gap < .45 && xa(ch.kn) < xa(J.hong) - 20 ? 3.5 : 2, z2, () => veChan(J, s, toiX(z2 - (.5 * xa(J[s === 'T' ? 'chanP' : 'chanT'].kn) + .3 * xa(J[s === 'T' ? 'chanP' : 'chanT'].an) + .2 * xa(J[s === 'T' ? 'chanP' : 'chanT'].hp))) * .8)]); }
      lop.push([1.5, 0, () => veHong(J)], [3, 0, () => veThan(J)], [5, 0, () => veDau(J, p)]); lop.sort((u, v) => u[0] - v[0] || v[1] - u[1]); for (const z of lop) z[2](); tx.needsUpdate = true;
      // mặt giấy trong cảnh: đứng qua trục người; phần chạm sàn nằm theo sàn để bàn chân không lọt xuống dưới
      const P = geo.attributes.position, T = geo.attributes.uv, No = geo.attributes.normal, o1 = may.position, san = (p.san ?? at.y) + .035, n = J.mayN, dG = giua.distanceTo(o1), v = V(0, 0, 0), moc = giua.clone();
      for (let j = 0, i = 0; j <= NY; j++) for (let l = 0; l <= NX; l++, i++) { const px = wv * l / NX, py = hv * j / NY; v.set((px + x0) / PX, -(py + y0) / PX, -1).transformDirection(may.matrixWorld); const vn = v.dot(n); let t = abs(vn) > .05 ? moc.clone().sub(o1).dot(n) / vn : dG; if (!(t > dG * .55 && t < dG * 1.45)) t = t > 0 && t < dG ? dG * .55 : dG * 1.2; if (v.y < -1e-4 && !p.noi) t = min(t, (san - o1.y) / v.y); P.setXYZ(i, o1.x + v.x * t, o1.y + v.y * t, o1.z + v.z * t); T.setXY(i, px / cv.width, 1 - py / cv.height); No.setXYZ(i, n.x, .12, n.z); }
      P.needsUpdate = T.needsUpdate = No.needsUpdate = true; me.renderOrder = p.nuoc ? -1 : 3;
      const kb = p.bong ?? 1; bong.forEach((m, i) => { m.visible = kb > 0; const w = i ? J[i === 1 ? 'chanT' : 'chanP'].an : J.hong, hh = max(0, w.y - at.y - (i ? 33 * k : 344 * k)); m.material.opacity = kb * (i ? .55 : .26) * Math.exp(-hh * (i ? 14 : 3)); m.position.set(w.x, (p.san ?? at.y) + .02 + i * .002, w.z); const f = i ? lay(J[i === 1 ? 'chanT' : 'chanP'].qf, V(0, 0, 14 * k)) : V(0, 0, 0); m.position.x += f.x; m.position.z += f.z; m.rotation.y = Math.atan2(f.x, f.z); m.scale.set(i ? .085 * cao : .42 * cao, i ? .17 * cao : .34 * cao, 1); });
      dauO.position.copy(J.dau); Object.assign(S, { J, p, at: at.toArray(), yaw: Math.atan2(n.x, n.z) / R }); Object.assign(root.userData, { moving: !!p.dangDi, lying: !!p.nam, noSupportCheck: !!(p.noi || p.nuoc) }); for (const f of gan) f(J); return J; },
    /** điểm bàn tay (mét) để đặt đồ: T = tay trái của người, P = tay phải */
    tay(s, u = 14) { const a = S.J['tay' + s]; return a.wr.clone().addScaledVector(a.dh, u * k); },
    gan(s, vat, o2 = {}) { const f = () => { vat.position.copy(N.tay(s, o2.u)); if (o2.them) vat.position.add(V(...o2.them)); vat.updateMatrixWorld(true); }; gan.push(f); vat.userData.dynamic = true; return () => gan.splice(gan.indexOf(f), 1); },
    sang(q) { sang = { ...sang, ...q }; mt.color.set(sang.mau).multiplyScalar(sang.k); mt.emissive.set(sang.mau); mt.emissiveIntensity = sang.nen; return N; }, an(b) { root.visible = !b; return N; } };
  root.joints = () => { const J = S.J, b = (s) => ({ sh: J['tay' + s].sh, el: J['tay' + s].el, wr: J['tay' + s].wr, hp: J['chan' + s].hp, kn: J['chan' + s].kn, an: J['chan' + s].an }); return { L: b('T'), R: b('P'), pelvis: J.hong, neck: J.co, chest: J.vai, head: J.dau, k: .78 * k / U, floor: S.p.san ?? S.at[1], moving: root.userData.moving, goc: 'net' }; }; N.joints = root.joints;
  return N.sang(sang);
}
