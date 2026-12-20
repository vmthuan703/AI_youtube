// engine/nguoi25d/nguoi25d.js — 7.0.0: tuyến nhân vật MẶC ĐỊNH "tiem-anh-tho-25d" (Tiệm Ảnh Thờ 2.5D).
// Một người = thẻ vẽ tay (đầu, tóc, mắt, miệng, thân, tay, chân…) gắn vào bộ xương phẳng, đứng trong bối cảnh 3D, ăn đèn của cảnh, có bóng thật.
// 5 góc nhìn 0 / 45 / 90 / 135 / 180, quay trái thì lật gương; thẻ tự chọn theo hướng người so với máy quay.
//   import { nguoi, vao, VAI } from '/engine/nguoi25d/nguoi25d.js';
//   const TEO = await nguoi('teo');                       // ở đầu file shot (await ngoài hàm)
//   init: vao(st, [TEO])                                  // đưa vào cảnh, mở lớp che nét và bóng chân
//   draw: TEO.dat({ at: [x, y, z], huong: 0, mat: 'so', mieng: 'oNho', tayPhai… }, st.camera)
// huong (độ): 0 = quay mặt về +z, 90 = về +x, -90 = về -x, 180 = về -z. Đơn vị vẽ: y xuống, sàn 680, hông 336, vai ~128; 1 đơn vị = U·hs mét.
// Tư thế (giống bộ xương Blender đã duyệt 2026-12-20): dx dy (dịch hông) · than1 than2 co dau toc duoitoc khan (độ, + = ngả về trước/ phải hình) ·
//   tayA tayB = đích cổ tay [x, y] · gocA gocB = [bắp tay, cẳng tay] (độ, thay cho đích) · eA eB chiều khuỷu · banA banB gập cổ tay ·
//   chanA chanB = đích cổ chân (đứng = y 646) · footA footB (độ) · gA gB chiều gối.   A = tay/chân bên trái hình (gần máy khi nhìn ngang), B = bên kia.
// Nét: mat thuong|nham|met|so|soc|khoc*|mem*  · mieng flat|A|O|E|down|breath|oNho|soc · A, B (bàn tay) relax|hold|point|spread|halfFist · non (nón lá, ba_tu). * chỉ vai Mẹ dọa.
import * as THREE from 'three';
import { moMuc } from '../the2d.js';
export const U = 1.58 / 734, SAN = 680, TUYEN = 'tiem-anh-tho-25d';
/** 15 vai đã duyệt */
export const VAI = {
  khoa: 'Khoa', be_na: 'Bé Na', ba_noi: 'Bà Nội', bo_tiem: 'Bố của Khoa', me_tiem: 'Mẹ của Khoa',
  teo: 'Tèo', teo_hon: 'Hồn Tèo', dua_kia: 'Đứa kia', den: 'Đèn', ti: 'Tí', me: 'Mẹ', me_bun: 'Mẹ lấm bùn', ba_tu: 'Bà Tư', bo: 'Bố', bo_bun: 'Bố lấm bùn',
};
const D2R = Math.PI / 180, ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const rot = (a, [x, y]) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; };
const goc = (p, q) => -Math.atan2(q[0] - p[0], q[1] - p[1]) / D2R;
const ik = (a, t, l1, l2, d) => { const dx = t[0] - a[0], dy = t[1] - a[1], L = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01), b = Math.atan2(dy, dx), th = b + d * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)))); return [[a[0] + l1 * Math.cos(th), a[1] + l1 * Math.sin(th)], [a[0] + L * Math.cos(b), a[1] + L * Math.sin(b)]]; };
export { rot, ss, ik };
const khungDeg = (a) => ((a + 180) % 360 + 360) % 360 - 180;

// ---------------------------------------------------------------- bộ xương và thẻ của một góc nhìn
const XUONG = ['Goc', 'ThanDuoi', 'ThanTren', 'Co', 'Dau', 'Toc', 'DuoiToc', 'Khan', ...['A', 'B'].flatMap((s) => ['BapTay', 'CangTay', 'BanTay', 'TayAo', 'Dui', 'Ong', 'BanChan'].map((n) => n + s))];
const CHA = { ThanDuoi: 'Goc', ThanTren: 'ThanDuoi', Co: 'ThanTren', Dau: 'Co', Toc: 'Dau', DuoiToc: 'Dau', Khan: 'ThanTren' }; for (const s of 'AB') Object.assign(CHA, { ['BapTay' + s]: 'ThanTren', ['CangTay' + s]: 'BapTay' + s, ['BanTay' + s]: 'CangTay' + s, ['TayAo' + s]: 'ThanTren', ['Dui' + s]: 'Goc', ['Ong' + s]: 'Dui' + s, ['BanChan' + s]: 'Ong' + s });
const SO = Object.fromEntries(XUONG.map((n, i) => [n, i]));
const BAN = ['relax', 'hold', 'point', 'spread', 'halfFist'];
function lapGoc(M, v, doi = false) {
  const V = M.views[v], f = v === '0' || v === '180', q = !f, [l1, l2] = V.armL, [m1, m2] = V.legL, hp = V.headP, kh = V.khan, H = {};
  H.Goc = [0, 336]; H.ThanDuoi = [0, 322]; H.ThanTren = [0, 200]; H.Co = V.neck; H.Dau = hp; H.Toc = M.khan ? [hp[0], -42] : [hp[0], hp[1] - 140]; H.DuoiToc = [hp[0], hp[1] - 60]; H.Khan = kh || [0, 124];
  for (const s of 'AB') { let [x, y] = V.arm[s]; H['BapTay' + s] = H['TayAo' + s] = [x, y]; H['CangTay' + s] = [x, y + l1]; H['BanTay' + s] = [x, y + l1 + l2]; [x, y] = V.leg[s]; H['Dui' + s] = [x, y]; H['Ong' + s] = [x, y + m1]; H['BanChan' + s] = [x, y + m1 + m2]; }
  const ds = [], mot = (b) => () => [[b, 1]], hai = (b1, b2, yc, r) => (x, y) => { const k = ss((y - yc + r) / (2 * r)); return [[b1, 1 - k], [b2, k]]; };
  const T = (n, sau, w, doc = 0) => { const m = doi && /^(chan|giay)[AB]$/.exec(n), s = n.at(-1), hinh = m ? m[1] + (s === 'A' ? 'B' : 'A') : n; if (V.the[hinh]) ds.push({ n, hinh, sau, w, doc, lui: m ? [V.leg[s][0] - V.leg[s === 'A' ? 'B' : 'A'][0], V.leg[s][1] - V.leg[s === 'A' ? 'B' : 'A'][1]] : [0, 0] }); };
  // thứ tự lớp (mét, âm = gần máy) và trọng số: chép nguyên từ bộ xương Blender đã duyệt 20/12/2026
  T('hong', q ? .014 : .004, mot('Goc'));
  T('vay', -.0052, (x, y) => { const k = .8 * ss((y - 318) / 30), a = q ? .5 : 1 - ss((x + 40) / 80); return [['Goc', 1 - k], ['DuiA', k * a], ['DuiB', k * (1 - a)]]; });
  for (const s of 'AB') {
    let [, y] = V.leg[s], s0 = q && s === 'B' ? .010 : s === 'A' ? -.002 : 0; T('chan' + s, s0, hai('Dui' + s, 'Ong' + s, y + m1, 24), M.vayxoe ? 0 : .003); T('giay' + s, s0 - .005, mot('BanChan' + s));
    y = V.arm[s][1]; s0 = s === 'B' ? (q ? .020 : -.012) : q ? -.020 : -.012; T('tay' + s, s0, hai('BapTay' + s, 'CangTay' + s, y + l1, 19), .004);
    const g = (yy) => ss((yy - y - 4 + 14) / 28); T('ao' + s, s0 - .008, (x, yy) => { const k = .18 * (1 - g(yy)); return [['ThanTren', k], ['TayAo' + s, 1 - k]]; });
    for (const h of BAN) T(`ban${s}_${h}`, s0 - .007, mot('BanTay' + s));
  }
  T('co', v === '180' ? .003 : .006, mot('Co')); T('than', -.006, hai('ThanTren', 'ThanDuoi', 225, 60));
  if (kh) T('khan', -.009, (x, y) => { const k = ss((y - kh[1]) / 24); return [['ThanTren', 1 - k], ['Khan', k]]; });
  const y1 = hp[1], duoi = (x, y) => { const k = .92 * ss((y - y1 + 50) / 80); return [['Dau', 1 - k], ['DuoiToc', k]]; }; T('tocsau', -.0245, duoi);
  for (const n of Object.keys(V.the)) if (n.startsWith('mat_')) T(n, -.026, (v === '135' || v === '180') && M.gaytoc ? duoi : mot('Dau')); else if (n.startsWith('mieng_')) T(n, -.028, mot('Dau'));
  T('toc', -.032, M.bui ? mot('Dau') : M.khan ? (x, y) => { const k = .9 * ss((y + 30) / 75); return [['Dau', 1 - k], ['Toc', k]]; } : (x, y) => { const k = .75 * ss((y - y1 + 128) / 75); return [['Dau', 1 - k], ['Toc', k]]; });
  T('non', -.036, mot('Dau'));
  ds.sort((a, b) => b.sau - a.sau);   // xa vẽ trước
  // lưới: mỗi thẻ một lưới ô vuông, bỏ ô trống
  const P0 = [], Z = [], UV = [], BI = [], BW = [], LP = [], VI = [], [aw, ah] = V.anh;
  for (const d of ds) { const c = V.the[d.hinh], [x0, y0, W, Hh] = [c.o[0] + d.lui[0], c.o[1] + d.lui[1], c.o[2], c.o[3]], [nx, ny] = c.n, [ax, ay, w, h] = c.a, base = P0.length / 2, idx = [], bit = (k) => parseInt(c.m.substr((k >> 3) * 2, 2), 16) >> (7 - (k & 7)) & 1;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + W * i / nx, y = y0 + Hh * j / ny; P0.push(x, y); VI.push(ds.indexOf(d)); Z.push(-(d.sau - d.doc * j / ny)); LP.push(/^(mat_|mieng_|toc|non)/.test(d.n) ? 1 : /^(tay|ban|ao)/.test(d.n) ? 2 : 0); UV.push((ax + w * i / nx) / aw, 1 - (ay + h * j / ny) / ah); const ws = d.w(x, y).filter((q) => q[1] > 0); for (let k = 0; k < 3; k++) { BI.push(ws[k] ? SO[ws[k][0]] : 0); BW.push(ws[k] ? ws[k][1] : 0); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (bit(j * nx + i)) { const a = base + j * (nx + 1) + i; idx.push(a + nx + 1, a + nx + 2, a + 1, a + nx + 1, a + 1, a); }
    d.idx = idx; }
  return { v, V, f, H, ds, P0: new Float32Array(P0), Z: new Float32Array(Z), UV: new Float32Array(UV), BI: new Uint8Array(BI), BW: new Float32Array(BW), LP: new Float32Array(LP), VI: new Uint8Array(VI), n: P0.length / 2 };
}
/** hệ số co ống chân để gối chỉ chìa ra k lần so với bình thường (phần còn lại gập về phía máy nên không thấy) */
const legK = (a, b, m1, m2, k) => { const D = Math.hypot(b[0] - a[0], b[1] - a[1]); return m1 + m2 <= D ? 1 : (D + (m1 + m2 - D) * k * k) / (m1 + m2); };
/** tính góc tuyệt đối và vị trí gốc của mọi xương từ tư thế p. Chép từ dat_dang() đã duyệt */
function giaiXuong(M, g, p) {
  const { V, f, H, v } = g, W = {}, dx = p.dx || 0, dy = p.dy || 0, L = {}, kho = !!M.khan;
  const t1 = p.than1 || 0, t2 = t1 + (p.than2 || 0) + (p.thang ? 0 : M.gu);
  W.Goc = 0; W.ThanDuoi = t1; W.ThanTren = t2; W.Co = t2 + (p.co || 0); W.Dau = W.Co + (p.dau ?? M.nghieng); W.Toc = W.Dau + (p.toc || 0); W.DuoiToc = W.Dau + (p.duoitoc || 0); W.Khan = t2 + (p.khan || 0);
  const nguc = (q) => { const a = rot(t1, [0, -122]), r = rot(t2, [q[0], q[1] - 200]); return [a[0] + dx + r[0], a[1] + 322 + dy + r[1]]; };
  const [l1, l2] = V.armL, [m1, m2] = V.legL, R = { voi: [] };
  ['A', 'B'].forEach((s, i) => {
    let sh = nguc(V.arm[s]); const gg = p['goc' + s], t = p['tay' + s] || (kho ? nguc(V.rest[i]) : [sh[0] + V.nghi[i][0], sh[1] + V.nghi[i][1]]), k = f ? (s === 'A' ? -1 : 1) : 0;
    const e = gg ? Math.abs(gg[0]) : Math.atan2(Math.abs(t[0] - sh[0]), t[1] - sh[1]) / D2R, nang = M.vai * ss((e - 45) / 100), len = k || kho ? nang : 0; sh = [sh[0] + k * nang * .3, sh[1] - len]; L['BapTay' + s] = L['TayAo' + s] = [k * nang * .3, -len];
    let el, wr; if (gg) { const a = rot(gg[0], [0, l1]), b = rot(gg[1], [0, l2]); el = [sh[0] + a[0], sh[1] + a[1]]; wr = [el[0] + b[0], el[1] + b[1]]; } else { [el, wr] = ik(sh, t, l1, l2, p['e' + s] ?? (f ? (s === 'A' ? 1 : -1) * (t[1] < sh[1] - 20 ? -1 : 1) : 1)); const d = Math.hypot(wr[0] - t[0], wr[1] - t[1]); if (d > 3) R.voi.push(['tay' + s, d]); }
    [W['BapTay' + s], W['CangTay' + s]] = gg || [goc(sh, el), goc(el, wr)]; W['BanTay' + s] = W['CangTay' + s] + (p['ban' + s] || 0); W['TayAo' + s] = t2 + (W['BapTay' + s] - t2) * .92;
    const hi = [V.leg[s][0] + dx, V.leg[s][1] + dy], c = p['chan' + s] || (V.duoi ? V.duoi[i] : [V.leg[s][0], V.leg[s][1] + m1 + m2 - (s === 'B' && (v === '45' || v === '135') ? 8 : 0)]);
    const q = p.gapGoi ? legK(hi, c, m1, m2, p.gapGoi) : 1, [kn, an] = ik(hi, c, m1 * q, m2 * q, p['g' + s] ?? (f ? (s === 'A' ? 1 : -1) : -1)), d = Math.hypot(an[0] - c[0], an[1] - c[1]); if (d > 3) R.voi.push(['chan' + s, d]); W['Dui' + s] = goc(hi, kn); W['Ong' + s] = goc(kn, an); W['BanChan' + s] = p['foot' + s] || 0;
  });
  const Q = {}; for (const n of XUONG) { const b = CHA[n]; if (!b) { Q[n] = [H[n][0] + dx, H[n][1] + dy]; continue; } const r = rot(W[b], [H[n][0] - H[b][0], H[n][1] - H[b][1]]), o = L[n] || [0, 0]; Q[n] = [Q[b][0] + r[0] + o[0], Q[b][1] + r[1] + o[1]]; }
  R.W = W; R.Q = Q; return R;
}

/** độ nhô của đầu khi đứng nghỉ ở một góc (người gù nhô nhiều). Dùng để khi đổi góc nhìn đầu không nhảy chỗ */
const nhoDau = (M, V) => { const t2 = M.gu + 1, a = rot(t2, [V.neck[0], V.neck[1] - 200]), b = rot(t2, [V.headP[0] - V.neck[0], V.headP[1] - V.neck[1]]), c = rot(t2 + M.nghieng, [0, -75]); return a[0] + b[0] + c[0]; };

// ---------------------------------------------------------------- tải ảnh
const KHO = new Map();
const taiAnh = (url, mau) => { if (KHO.has(url)) return KHO.get(url); const p = new Promise((ok, loi) => new THREE.TextureLoader().load(url, (t) => { t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 16; ok(t); }, undefined, () => loi(new Error('nguoi25d: không tải được ' + url)))); KHO.set(url, p); return p; };
let bongTx = null; const anhBong = () => { if (bongTx) return bongTx; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 63); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.55, 'rgba(0,0,0,.62)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return bongTx = new THREE.CanvasTexture(c); };

/** chọn góc nhìn: huong = hướng người, may = phương từ người tới máy quay (độ). Không nhớ khung trước: khung nào dựng riêng cũng ra như nhau */
export function chonGoc(huong, may) { const r = khungDeg(huong - may), a = Math.abs(r), v = a <= 20 ? 0 : a <= 66 ? 45 : a <= 112 ? 90 : a <= 157 ? 135 : 180; return { v: String(v), lat: r < 0 && v % 180 !== 0, rel: r, lech: v === 180 ? khungDeg(r - 180) : r - Math.sign(r || 1) * v }; }

export async function nguoi(id, o = {}) {
  if (!VAI[id] && !o.duong) throw new Error(`nguoi25d: chưa có vai '${id}'. Có: ${Object.keys(VAI).join(', ')}`);
  const duong = o.duong || '/engine/nguoi25d/vai/', r0 = await fetch(`${duong}${id}.json`); if (!r0.ok) throw new Error(`nguoi25d: thiếu ${duong}${id}.json`);
  const M = await r0.json(), cao = o.cao ?? 1, KS = M.hs * cao, root = new THREE.Group(); root.name = 'character';
  const can = o.goc || ['0', '45', '90', '135', '180'], G = {};
  await Promise.all(can.map(async (v) => { v = String(v); const [m, n] = await Promise.all([taiAnh(`${duong}${id}_${v}.webp`, 1), taiAnh(`${duong}${id}_${v}_n.webp`)]), bo = [[v, lapGoc(M, v)]]; if (M.doiChan && v % 180) bo.push([v + 'L', lapGoc(M, v, true)]);
    for (const [ten, g] of bo) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(g.n * 3), 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from({ length: g.n * 3 }, (_, i) => i % 3 === 2 ? 1 : 0), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(g.UV, 2)); geo.setAttribute('lop', new THREE.BufferAttribute(g.LP, 1)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(g.ds.reduce((a, d) => a + d.idx.length, 0)), 1).setUsage(THREE.DynamicDrawUsage)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 2.2);
    const mt = new THREE.MeshStandardMaterial({ map: m, normalMap: n, emissiveMap: m, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0, roughness: .94, metalness: 0, transparent: true, alphaTest: .28, side: THREE.DoubleSide }); mt.name = 'nguoi25d';
    const me = new THREE.Mesh(geo, mt); me.name = `nguoi25d_${id}_${ten}`; me.visible = false; me.castShadow = true; me.receiveShadow = true; me.frustumCulled = false; me.userData.dynamic = true; me.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m, alphaTest: .5, side: THREE.DoubleSide }); root.add(me); Object.assign(g, { geo, mt, me, hinh: '' }); G[ten] = g;
      const gd = geo.clone(), mtd = mt.clone(), md = new THREE.Mesh(gd, mtd); mtd.name = 'nguoi25d'; md.name = me.name + '_dau'; md.visible = false; md.castShadow = md.receiveShadow = true; md.frustumCulled = false; md.userData.dynamic = true; md.customDepthMaterial = me.customDepthMaterial; root.add(md); G['D' + ten] = { ...g, geo: gd, me: md, mt: mtd, hinh: '' }; } }));
  const bong = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: anhBong(), transparent: true, depthWrite: false, opacity: .42, toneMapped: false })); bong.rotation.x = -Math.PI / 2; bong.renderOrder = -1; bong.userData.noDepth = true; bong.name = 'bong'; root.add(bong);
  const dauO = new THREE.Object3D(); root.add(dauO); root.parts = { head: dauO };
  const S = { g: null, R: null, p: {}, h: {}, lat: false }, gan = []; let sang = { k: 1, nen: .10, mau: '#ffffff' };
  Object.assign(root.userData, { label: o.label || id.toUpperCase(), ao: o.ao || M.ao || '#6f7f78', tuyen: TUYEN, vai: id, moving: false, dynamic: true, ng25: 1 });
  const tmp = new THREE.Vector3(), NHO = {}; for (const [v, s] of [['45', Math.SQRT1_2], ['90', 1], ['135', Math.SQRT1_2]]) if (M.views[v]) NHO[v] = nhoDau(M, M.views[v]) / s; NHO[0] = NHO[45]; NHO[180] = NHO[135];
  /** điểm trên xương, ra toạ độ thế giới. q = [x, y] theo đơn vị vẽ tính từ gốc xương (y xuống, theo chiều xương); z = mét ra phía máy */
  const diem = (b, q = [0, 0], z = 0) => { if (!S.g) throw new Error('nguoi25d: gọi dat() trước diem()'); const a = rot(S.R.W[b], q), P = S.R.Q[b], me = S.g.me; me.updateMatrixWorld(true); return new THREE.Vector3((P[0] + a[0]) * U, (SAN - P[1] - a[1]) * U, z).applyMatrix4(me.matrixWorld); };
  const LA_DAU = /^(mat_|mieng_|toc|non)/; const ghiHinh = (g, h, phan = '') => { const mat = g.V.the['mat_' + h.mat] ? h.mat : 'thuong', mi = g.V.the['mieng_' + h.mieng] ? h.mieng : M.mieng, k = [mat, mi, h.A, h.B, !!h.non, phan].join(); if (g.hinh === k) return; g.hinh = k; const I = g.geo.index.array; let n = 0;
    for (const d of g.ds) { const t = d.n; if (phan && LA_DAU.test(t) !== (phan === 'dau')) continue; if (t.startsWith('mat_') ? t !== 'mat_' + mat : t.startsWith('mieng_') ? t !== 'mieng_' + mi : t.startsWith('banA_') ? t !== 'banA_' + h.A : t.startsWith('banB_') ? t !== 'banB_' + h.B : t === 'non' && !h.non) continue; I.set(d.idx, n); n += d.idx.length; } g.geo.index.needsUpdate = true; g.geo.setDrawRange(0, n); };
  const C = new Float64Array(XUONG.length * 4);
  const ghiLuoi = (g, R) => { XUONG.forEach((n, i) => { const a = R.W[n] * D2R / 2, c = Math.cos(a), s = Math.sin(a), [hx, hy] = g.H[n], [qx, qy] = R.Q[n], c2 = c * c - s * s, s2 = 2 * c * s, tx = qx - (hx * c2 - hy * s2), ty = qy - (hx * s2 + hy * c2); C[i * 4] = c; C[i * 4 + 1] = s; C[i * 4 + 2] = tx * c + ty * s; C[i * 4 + 3] = ty * c - tx * s; });   // u = t · conj(r)
    const P = g.geo.attributes.position.array, { P0, Z, BI, BW, n } = g;
    for (let i = 0; i < n; i++) { let a = 0, b = 0, u = 0, w = 0, r0 = 0, r1 = 0; for (let k = 0; k < 3; k++) { let q = BW[i * 3 + k]; if (!q) continue; const j = BI[i * 3 + k] * 4; if (!k) { r0 = C[j]; r1 = C[j + 1]; } else if (C[j] * r0 + C[j + 1] * r1 < 0) q = -q; a += q * C[j]; b += q * C[j + 1]; u += q * C[j + 2]; w += q * C[j + 3]; }
      const m = 1 / (a * a + b * b || 1), c2 = (a * a - b * b) * m, s2 = 2 * a * b * m, x = P0[i * 2], y = P0[i * 2 + 1]; P[i * 3] = (x * c2 - y * s2 + (u * a - w * b) * m) * U; P[i * 3 + 1] = (SAN - (x * s2 + y * c2 + (u * b + w * a) * m)) * U; P[i * 3 + 2] = Z[i]; }
    g.geo.attributes.position.needsUpdate = true; };
  // ---------- xoay liền mạch và góc máy cao / thấp: uốn thẻ theo trụ (thân) và cầu (đầu), khung xương trộn giữa hai góc vẽ kề nhau
  const datMuot = taoMuot({ M, G, KS, S, root, bong, dauO, gan, diem, ghiHinh, ghiLuoi, tmp });
  const N = { root, id, M, cao: KS, S, diem,
    /** đặt người cho khung này. may = camera. Trả về { v, lat, rel } */
    dat(p, may) {
      if ((p.muot ?? o.muot) && may && !p.ngang && p.goc == null && p.yaw == null) return datMuot(p, may);
      const at = p.at || [0, 0, 0], az = may ? Math.atan2(may.position.x - at[0], may.position.z - at[2]) / D2R : 0, huong = p.huong ?? 0; let c = chonGoc(huong, az), yaw = az + c.lech * .5;
      if (p.goc != null) c = { v: String(p.goc), lat: !!p.lat, rel: c.rel, lech: 0 }, yaw = az + (p.lech || 0);
      if (p.ngang) { c = { v: '90', lat: khungDeg(huong - az) < 0, rel: c.rel, lech: 0 }; yaw = huong + (c.lat ? 90 : -90); }   // đi ngang: mặt thẻ nằm dọc đường đi để chân bám sàn
      if (p.yaw != null) yaw = p.yaw;
      const cd = p.goc != null || p.ngang || p.yaw != null, bu = cd ? 0 : (NHO[c.v] || 0) * (c.v % 180 ? Math.sin(Math.abs(c.rel) * D2R) - Math.sin(c.v * D2R) : Math.sin(c.rel * D2R)) * (c.lat ? -1 : 1) * U * KS;
      const g = (c.lat && G[c.v + 'L']) || G[c.v]; if (!g) throw new Error(`nguoi25d ${id}: không tải góc ${c.v} (nguoi('${id}', { goc: [...] }) thiếu)`);
      for (const k in G) G[k].me.visible = G[k] === g; ro(g, 1); const R = giaiXuong(M, g, p), h = { mat: p.mat || 'thuong', mieng: p.mieng || M.mieng, A: p.A || 'relax', B: p.B || 'relax', non: p.non };
      ghiHinh(g, h); ghiLuoi(g, R); const me = g.me; me.position.set(at[0] + bu * Math.cos(yaw * D2R), at[1], at[2] - bu * Math.sin(yaw * D2R)); me.renderOrder = p.nuoc ? -1 : 3; me.rotation.set(0, yaw * D2R, 0); me.scale.set(c.lat ? -KS : KS, KS, KS); me.updateMatrixWorld(true);
      Object.assign(S, { g, R, p, h, v: c.v, lat: c.lat, yaw, az, rel: c.rel, at: [...at] });
      const kb = p.bong ?? .42, san = p.san ?? at[1], hx = (R.Q.BanChanA[0] + R.Q.BanChanB[0]) / 2, rg = Math.abs(R.Q.BanChanA[0] - R.Q.BanChanB[0]); tmp.set(hx * U, 0, 0).applyMatrix4(me.matrixWorld); bong.visible = kb > 0; bong.material.opacity = kb; bong.position.set(tmp.x, san + .008, tmp.z); bong.rotation.z = yaw * D2R; bong.scale.set((.40 + rg * U * .9) * KS, .19, 1);
      dauO.position.copy(diem('Dau', [0, -75])); for (const x of gan) x(); root.userData.moving = !!p.ngang && !p.dung; root.userData.lying = !!p.nam; root.userData.noSupportCheck = !!(p.noi || p.nuoc); return c; },
    /** gắn đồ vào xương: n.gan('BanTayA', den, { q: [0, 26], z: .03, xoay: false }) — đồ theo tay mỗi lần dat(). lat: 180 = đồ chĩa thẳng theo cẳng tay, 240 = dựng chếch lên (quạt nan) */
    gan(b, vat, { q = [0, 12], z = .03, xoay = true, lat = 0, them = [0, 0, 0] } = {}) { const f = () => { const w = diem(b, q, z); vat.position.copy(w).add(tmp.set(...them)); if (xoay) { vat.rotation.set(0, S.yaw * D2R, 0); vat.rotateZ((lat - S.R.W[b]) * D2R * (S.lat ? -1 : 1)); } else vat.rotation.y = S.yaw * D2R; vat.updateMatrixWorld(true); }; gan.push(f); vat.userData.dynamic = true; if (S.g) f(); return () => gan.splice(gan.indexOf(f), 1); },
    /** chỉnh sáng trên thẻ: k = nhân màu, nen = phần tự sáng để đọc được mặt trong tối (0–0.4), mau = ám màu */
    sang(q) { sang = { ...sang, ...q }; for (const k in G) { G[k].mt.color.set(sang.mau).multiplyScalar(sang.k); G[k].mt.emissive.set(sang.mau); G[k].mt.emissiveIntensity = sang.nen; } return N; },
    an(b) { root.visible = !b; return N; }, G, bong };
  root.joints = () => { const ben = (s) => ({ sh: diem('BapTay' + s), el: diem('CangTay' + s), wr: diem('BanTay' + s), hp: diem('Dui' + s), kn: diem('Ong' + s), an: diem('BanChan' + s) }), J = { L: ben(S.lat ? 'B' : 'A'), R: ben(S.lat ? 'A' : 'B') };
    return Object.assign(J, { pelvis: diem('Goc'), neck: diem('Co'), chest: diem('ThanTren', [0, -40]), head: dauO.position.clone(), k: .78 * KS, floor: S.p.san ?? S.at[1], moving: root.userData.moving || !!S.p.xoay, goc: S.v + (S.lat ? 'L' : '') }); };
  N.joints = root.joints; return N.sang(sang);
}
const MOC = [0, 45, 90, 135, 180], F_DAU = [0, 20, 52, 86, 118], F_THAN = [0, 36, 72, 108, 144], tron2 = (a, b, k) => Array.isArray(a) ? a.map((x, i) => tron2(x, b[i], k)) : a + (b - a) * k;
/** độ đục của một thẻ (hòa hình khi đổi góc vẽ); ngưỡng cắt nền đi theo để nét không bị ăn mòn */
const ro = (g, k) => { if (k < 1 && !g.lot) { const l = g.lot = new THREE.Mesh(g.geo, new THREE.MeshBasicMaterial({ map: g.mt.map, alphaTest: .5, colorWrite: false, side: THREE.DoubleSide, transparent: true })); l.name = 'nguoi25d_lot'; l.frustumCulled = false; l.userData.dynamic = l.userData.noDepth = true; g.me.add(l); } if (g.lot) { g.lot.visible = k < 1; g.lot.renderOrder = g.me.renderOrder - .05; }   // lớp lót chỉ ghi độ sâu: thẻ đang mờ không nhìn xuyên tóc thấy da
  g.mt.opacity = k; g.mt.alphaTest = .28 * Math.max(.02, k); g.me.castShadow = k > .5; };
const noi = (bang, a) => { const i = Math.min(3, Math.floor(a / 45)); return bang[i] + (bang[i + 1] - bang[i]) * (a - i * 45) / 45; };
const lat2 = ([a, b]) => [[-b[0], b[1]], [-a[0], a[1]]];
function taoMuot({ M, G, KS, S, root, bong, dauO, gan, diem, ghiHinh, ghiLuoi, tmp }) {
  // số đo một góc vẽ; lat = soi gương (đổi bên A/B) để góc 0 và 180 trộn được về cả hai phía
  const HOP = {}; for (const v of MOC) { const V = M.views[v], h = [1e9, 1e9, -1e9, -1e9]; for (const n of ['mat_thuong', 'toc', 'tocsau']) { const c = V.the[n]; if (c) { h[0] = Math.min(h[0], c.o[0]); h[1] = Math.min(h[1], c.o[1]); h[2] = Math.max(h[2], c.o[0] + c.o[2]); h[3] = Math.max(h[3], c.o[1] + c.o[3]); } } HOP[v] = h; }
  const so = (v, lat) => { const V = M.views[v], o = (n) => { const c = V.the[n]?.o; return c && (lat ? [-(c[0] + c[2]), c[1], c[2], c[3]] : c); }, d = (n) => lat ? n.replace(/[AB]$/, (s) => s === 'A' ? 'B' : 'A') : n, q = (a) => lat ? lat2(a) : a, h = HOP[v];
    return { neck: lat ? [-V.neck[0], V.neck[1]] : V.neck, headP: lat ? [-V.headP[0], V.headP[1]] : V.headP, arm: q([V.arm.A, V.arm.B]), leg: q([V.leg.A, V.leg.B]), nghi: q(V.nghi), duoi: q(V.duoi), hop: lat ? [-h[2], h[1], -h[0], h[3]] : h, o: (n) => o(d(n)) }; };
  const chon = (rel, ep) => { const r = khungDeg(rel), a = Math.abs(r), i = ep ?? Math.min(4, Math.round(a / 45)), v = MOC[i], sg = r < 0 ? -1 : 1, thang = v % 180 === 0, lat = !thang && sg < 0, d = a - v, w = MOC[Math.max(0, Math.min(4, i + Math.sign(d)))], k = Math.abs(d) / 45; return { i, rel: r, a, v, w, k, lat, d, dau: thang ? sg : 1, A: so(v, false), B: so(w, thang && sg < 0) }; };
  // hòa hình: đang quay (hoa = nửa bề rộng vùng hòa, độ) mà đi ngang chỗ đổi góc vẽ thì hình mới hiện dần lên trước, rồi hình cũ mờ dần phía sau. Đứng yên (hoa = 0) luôn chỉ có một hình
  const hoaHinh = (rel, W) => { const c = chon(rel); if (!W) return [[c, 1, 0]]; const j = c.i + Math.sign(c.d || 1), m = 22.5 - Math.abs(c.d); if (j < 0 || j > 4 || m >= W) return [[c, 1, 0]]; const sau = chon(rel, j), q = (1 + (j > c.i ? -1 : 1) * m / W) / 2, [x, y] = j > c.i ? [c, sau] : [sau, c]; return q < .5 ? [[x, 1, 0], [y, 2 * q, 1]] : [[x, 2 - 2 * q, 0], [y, 1, 1]]; };
  const DE = new Map(), goc0 = (g) => { if (!DE.has(g.P0)) DE.set(g.P0, g.P0); return DE.get(g.P0); };
  return (p, may) => {
    const at = p.at || [0, 0, 0], az = Math.atan2(may.position.x - at[0], may.position.z - at[2]) / D2R, xa = Math.hypot(may.position.x - at[0], may.position.z - at[2]), huong = p.huong ?? 0, sgn = (c) => c.lat ? -1 : 1;
    const cao = (y) => Math.max(-56, Math.min(58, Math.atan2(may.position.y - at[1] - y, xa) / D2R)), fd = Math.max(-56, Math.min(58, (p.cui0 ? 0 : cao(1.25 * KS)) + (p.gat || 0))), ft = p.cui0 ? 0 : cao(.7 * KS), Td = Math.tan(ft * D2R);
    const [hoaT, hoaD] = [].concat(p.hoa || 0, p.hoa || 0), dsT = hoaHinh(huong - az, hoaT), dsD = hoaHinh(huong + (p.ngoai || 0) - az, Array.isArray(p.hoa) ? p.hoa[1] : hoaD), lay = (c, d = '') => (c.lat && G[d + c.v + 'L']) || G[d + c.v];
    const bo = [...dsT.map(([c, k, t]) => ({ c, k, t, g: lay(c) })), ...dsD.map(([c, k, t]) => ({ c, k, t, g: lay(c, 'D'), dau: 1 }))]; for (const k in G) G[k].me.visible = false; for (const q of bo) { q.g.me.visible = q.k > .01; }
    const h = { mat: p.mat || 'thuong', mieng: p.mieng || M.mieng, A: p.A || 'relax', B: p.B || 'relax', non: p.non };
    const than = (cb, gb) => {
    // --- khung xương trộn
    const T = (n) => tron2(cb.A[n], cb.B[n], cb.k), arm = T('arm'), leg = T('leg'), nghi = T('nghi'), duoi = T('duoi'), Vg = gb.V, sb = sgn(cb);
    if (p.vang) for (const i of [0, 1]) nghi[i][0] += p.vang * sb; if (p.nhacA) duoi[cb.lat ? 1 : 0][1] -= p.nhacA; if (p.nhacB) duoi[cb.lat ? 0 : 1][1] -= p.nhacB;
    const V2 = { ...Vg, neck: T('neck'), headP: T('headP'), arm: { A: arm[0], B: arm[1] }, leg: { A: leg[0], B: leg[1] }, nghi, duoi }, H2 = { ...gb.H, Co: V2.neck, Dau: V2.headP };
    const dt = { A: [arm[0][0] - Vg.arm.A[0], arm[0][1] - Vg.arm.A[1]], B: [arm[1][0] - Vg.arm.B[0], arm[1][1] - Vg.arm.B[1]] }, dc = { A: [leg[0][0] - Vg.leg.A[0], leg[0][1] - Vg.leg.A[1]], B: [leg[1][0] - Vg.leg.B[0], leg[1][1] - Vg.leg.B[1]] };
    for (const s of 'AB') { for (const n of ['BapTay', 'CangTay', 'BanTay', 'TayAo']) H2[n + s] = [gb.H[n + s][0] + dt[s][0], gb.H[n + s][1] + dt[s][1]]; for (const n of ['Dui', 'Ong', 'BanChan']) H2[n + s] = [gb.H[n + s][0] + dc[s][0], gb.H[n + s][1] + dc[s][1]]; }
    const g2 = { ...gb, V: V2, H: H2 }, R = giaiXuong(M, g2, { ...p, gapGoi: p.gapGoi ?? (p.noi || p.nam ? 0 : .72 - .52 * Math.abs(Math.cos(cb.a * D2R))) });
    // --- uốn thẻ thân: co giãn theo bề ngang trộn, trượt theo mặt trụ, cong theo độ cao máy
    const nen = goc0(gb), P = new Float32Array(nen.length), EY = new Float32Array(nen.length / 2), truot = (noi(F_THAN, cb.a) - noi(F_THAN, cb.v)) * cb.dau, toi = Math.cos(cb.a * D2R);
    const Q = gb.ds.map((d) => { const n = d.n, a = d.hinh && cb.A.o(d.hinh), b = cb.B.o(n), s = n.slice(-1), c = /^ban/.test(n) ? n[3] : s;
      if (/^(than|hong|co)$/.test(n) && b) { const r = tron2(a, b, cb.k); return { k: 1, a, r, tr: n === 'than' ? truot : 0, sau: n === 'than' ? 32 : n === 'hong' ? 26 : 0 }; }
      if (/^giay/.test(n) && b && !d.lui[0]) { const r = tron2(a, b, cb.k); return { k: 1, a, r, tr: 0, sau: 0, giay: 1 }; }
      if (/^(tay|ao|ban)/.test(n)) return { k: 2, d: dt[c], a, sau: /^ao/.test(n) ? 12 : 0 }; if (/^chan/.test(n)) return { k: 2, d: dc[s], a, sau: 0 }; return { k: 0 }; });
    for (let i = 0; i < P.length / 2; i++) { const q = Q[gb.VI[i]]; let x = nen[i * 2], y = nen[i * 2 + 1];
      if (q.k === 1) { const u = (x - q.a[0]) / q.a[2], w = (y - q.a[1]) / q.a[3], c = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); x = q.r[0] + u * q.r[2] + q.tr * c * .55; y = q.r[1] + w * q.r[3]; if (q.sau) EY[i] = q.sau * c * Td * (q.sau === 32 ? .55 + .45 * w : 1); if (q.giay) { const z = toi > 0 ? 1 + 1.35 * Td * toi : 1 + .9 * Td * toi; EY[i] = (w * q.r[3]) * (Math.max(.35, z) - 1); } }
      else if (q.k === 2) { if (q.sau) { const u = (x - q.a[0]) / q.a[2], c = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); EY[i] = q.sau * c * Td * ss((y - q.a[1]) / q.a[3]); } x += q.d[0]; y += q.d[1]; }
      P[i * 2] = x; P[i * 2 + 1] = y; }
    ghiHinh(gb, h, 'than'); ghiLuoi({ ...g2, P0: P }, R); { const A = gb.geo.attributes.position.array; for (let i = 0; i < EY.length; i++) A[i * 3 + 1] -= EY[i] * U; }
    return { R, H2, sb }; };
    // --- đầu: hộp trộn giữa hai góc, rồi xoay trên mặt cầu (biến hình Möbius: viền đầu đứng yên, mặt và tóc trượt)
    const dau = (ch, gh, R, sb) => { const sh = sgn(ch), ty = sh * sb, hd = gh.H, nd = goc0(gh), PD = new Float32Array(nd.length), hA = ch.A.hop, hB = tron2(hA, ch.B.hop, ch.k), bx = (noi(F_DAU, ch.a) - noi(F_DAU, ch.v)) * ch.dau / 66, by = Math.sin(fd * D2R * .5) * (fd > 0 ? .95 : .62), cx = (hB[0] + hB[2]) / 2, cy = (hB[1] + hB[3]) / 2, rx = (hB[2] - hB[0]) / 2, ry = (hB[3] - hB[1]) / 2, gian = 1 / Math.cos(fd * D2R * .92);
    const mo = (n) => { const a = M.views[ch.v].the['mieng_flat'], b = ch.B.o('mieng_flat'); return a && b ? (b[1] - a.o[1]) * ch.k : 0; }, dm = mo();
    for (let i = 0; i < nd.length / 2; i++) { const la = gh.ds[gh.VI[i]].n; if (!/^(mat_|mieng_|toc|non)/.test(la)) continue; let x = nd[i * 2], y = nd[i * 2 + 1] + (la.startsWith('mieng_') ? dm : 0);
      const u = (x - hA[0]) / (hA[2] - hA[0]) * 2 - 1, w = (y - hA[1]) / (hA[3] - hA[1]) * 2 - 1, nr = u + bx, ni = w + by, dr = 1 + bx * u + by * w, di = bx * w - by * u, m = 1 / (dr * dr + di * di), X = (nr * dr + ni * di) * m, Y = (ni * dr - nr * di) * m;
      PD[i * 2] = cx + X * rx; PD[i * 2 + 1] = cy + Y * ry * gian; }
    const RH = { W: { ...R.W }, Q: { ...R.Q } }, hp = tron2(ch.A.headP, ch.B.headP, ch.k), Hh = { ...hd, Dau: hp }, wD = R.W.Dau * ty; for (const n in RH.W) { RH.W[n] *= ty; RH.Q[n] = [R.Q[n][0] * ty, R.Q[n][1]]; }
    for (const n of ['Toc', 'DuoiToc']) { const r = rot(wD, [Hh[n][0] - hp[0], Hh[n][1] - hp[1]]); RH.Q[n] = [RH.Q.Dau[0] + r[0], RH.Q.Dau[1] + r[1]]; }
    ghiHinh(gh, h, 'dau'); ghiLuoi({ ...gh, P0: PD, H: Hh }, RH); };
    const T0 = bo.filter((q) => !q.dau).map((q) => Object.assign(q, than(q.c, q.g))), ch_ = T0.reduce((a, b) => b.k >= a.k ? b : a), { R, H2, sb, c: cb, g: gb } = ch_, D0 = bo.filter((q) => q.dau); for (const q of D0) dau(q.c, q.g, R, sb); const gh = D0.reduce((a, b) => b.k >= a.k ? b : a).g;
    // --- đặt hai mặt thẻ đối diện máy. Máy cao: kéo người dọc tia nhìn về phía máy một chút để mũi chân không lọt dưới sàn (hình trên màn không đổi)
    const lui = Td > .15 ? Math.max(.82, 1 - .22 * Td * KS / Math.max(1, may.position.distanceTo(tmp.set(...at)))) : 1, yaw = az;
    const xaM = may.position.distanceTo(tmp.set(...at)); for (const q of bo) { const me = q.g.me, lp = (q.dau ? (T0.length > 1 ? .055 : 0) : 0) + q.t * .05, lu = lui * (1 - lp / Math.max(.6, xaM)); me.position.set(...at).sub(may.position).multiplyScalar(lu).add(may.position); me.rotation.set(0, yaw * D2R, 0); me.scale.set(sgn(q.c) * KS * lu, KS * lu, KS * lu); me.renderOrder = (q.dau ? 4 : p.nuoc ? -1 : 3) + q.t * .1; ro(q.g, q.k); me.updateMatrixWorld(true); }
    Object.assign(S, { g: { ...gb, H: H2 }, gh, R, p, h, v: String(cb.v), lat: cb.lat, yaw, az, rel: cb.rel, at: [...at], cao: fd, muot: 1 });
    const kb = p.bong ?? .55; bong.visible = kb > 0; bong.material.opacity = kb; bong.position.set(at[0], (p.san ?? at[1]) + .04, at[2]); bong.rotation.z = yaw * D2R; bong.scale.set(.62 * KS, .40 * KS, 1);
    dauO.position.copy(diem('Dau', [0, -75])); for (const x of gan) x(); Object.assign(root.userData, { moving: false, lying: !!p.nam, noSupportCheck: !!(p.noi || p.nuoc) }); return { v: String(cb.v), lat: cb.lat, rel: cb.rel };
  };
}
/** đưa người vào cảnh (gọi ở init; gọi lại trong draw khi nhiều shot dùng chung một người): mở lớp che để nét và màu của bối cảnh không đè lên người */
export function vao(st, ds) {
  const mo = moMuc(st); st.nguoi25 ??= []; for (const n of ds) { if (n.root.parent !== st.scene) st.scene.add(n.root); if (st.nguoi25.includes(n)) continue; st.nguoi25.push(n); if (!mo) continue;
    for (const v in n.G) { const a = n.G[v].me, d = new THREE.Mesh(a.geometry, new THREE.MeshBasicMaterial({ map: a.material.map, alphaTest: .5, colorWrite: false, side: THREE.DoubleSide })); d.frustumCulled = false; st.inkScene.add(d); const m = new Proxy(a, { get: (t, k) => k === 'visible' ? t.visible && t.material.opacity > .5 && n.root.visible && n.root.parent === st.scene : t[k] }); st.inkCards.push([m, d]); } }
  return ds;
}
/** người nhìn THẲNG TỪ ĐỈNH ĐẦU (máy cao trên 60°): ba tầng thẻ nằm ngang ở đúng độ cao chân, vai, đầu nên máy dịch là có chiều sâu. t.dat({ at, huong, ngoai, buoc }) ; buoc = giai đoạn bước chân (rad) */
export async function nguoiTren(id, o = {}) {
  const M = await (await fetch(`/engine/nguoi25d/vai/${id}.json`)).json(), k = U * M.hs * (o.cao ?? 1), root = new THREE.Group(), L = {}; root.name = 'character'; Object.assign(root.userData, { label: id.toUpperCase(), tuyen: TUYEN, vai: id, dynamic: true, ng25: 1 });
  const CAO = { chan: 24, than: 500, dau: 640 }; for (const n in CAO) { const m = await taiAnh(`/engine/nguoi25d/vai/${id}_tren_${n}.webp`, 1), me = new THREE.Mesh(new THREE.PlaneGeometry(400 * k, 400 * k).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: m, emissiveMap: m, emissive: '#ffffff', emissiveIntensity: .1, roughness: .94, transparent: true, alphaTest: .28, side: THREE.DoubleSide })); me.castShadow = true; me.receiveShadow = true; me.renderOrder = 3; root.add(me); L[n] = me; }
  // khối nối giữa các tầng (ống chân, ống quần, thân): máy lệch khỏi đỉnh đầu thì người vẫn liền
  const mau = await (await fetch(`/engine/nguoi25d/vai/${id}_tren.json`)).json(), khoi = new THREE.Group(), me3 = [], ong = (c, r1, r2, y0, y1, x, det = 1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 * k, r1 * k, (y1 - y0) * k, 24), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .1, roughness: .94 })); m.position.set(x * k, (y0 + y1) / 2 * k, 0); m.scale.z = det; m.castShadow = true; m.receiveShadow = true; khoi.add(m); me3.push(m); const v = new THREE.Mesh(new THREE.CylinderGeometry((r2 + 3.4) * k, (r1 + 3.4) * k, (y1 - y0 + 3) * k, 24), new THREE.MeshBasicMaterial({ color: '#131313', side: THREE.BackSide })); v.position.copy(m.position); v.scale.z = det; khoi.add(v); me3.push(v); };
  for (const s of [-1, 1]) { ong(mau.da, 9, 12, 22, 215, s * 25); ong(mau.quan, 23, 25, 200, 350, s * 24); } ong(mau.ao, mau.w * .93, mau.w * .98, 345, 496, 0, .55); root.add(khoi);
  return { root, L, khoi, G: Object.fromEntries([...Object.entries(L), ...me3.map((m, i) => ['k' + i, m])].map(([n, me]) => [n, { me }])), dat({ at = [0, 0, 0], huong = 0, ngoai = 0 }) { for (const n in L) { L[n].position.set(at[0], at[1] + CAO[n] * k, at[2]); L[n].rotation.y = (huong + (n === 'dau' ? ngoai : 0)) * D2R; } const c = Math.cos(huong * D2R), si = Math.sin(huong * D2R); for (const m of me3) { const x = m.userData.x ??= m.position.x; m.position.set(at[0] + x * c, at[1] + (m.userData.y ??= m.position.y), at[2] - x * si); m.rotation.y = huong * D2R; } root.updateMatrixWorld(true); } };
}
