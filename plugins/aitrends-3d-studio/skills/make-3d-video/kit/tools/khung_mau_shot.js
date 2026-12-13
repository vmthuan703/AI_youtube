// 5.4.0: `node render.mjs --project P --khung [ten,ten]` renders the approved frames (khung mẫu) of the hard poses in real sets, one still each.
// This file is also the recipe book: copy the lines of a frame into a special shot.
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import '/engine/vn45_kit.js';
import * as C from '/channel/cast.js';
import * as K from '/engine/vn41_kit.js';
import { lowStool } from '/engine/vn43_kit.js';
import { roRau, quatNan } from '/engine/vn42_props.js';
import { chieu, chau } from '/engine/vn45_kit.js';
const PI = Math.PI;
const cam = (st, c) => { const m = st.camera; m.fov = c.fov; m.updateProjectionMatrix(); m.position.set(...c.pos); m.lookAt(...c.look); m.updateMatrixWorld(); };
const R = (n) => C[n + '_ROLE'] || C[n];
// place [x, y, z, yaw]; cam = options of camKhung; face expression
// ghế băng gỗ (long low bench), under the hips, along the shoulders
const gheBang = (st, [x, y, z, ry], h = 0.4) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.8 }), b = (w, hh, d, px, py, pz) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); q.position.set(px, py, pz); q.castShadow = q.receiveShadow = true; g.add(q); };
  b(1.25, 0.045, 0.28, 0, h - 0.0225, 0); for (const i of [-1, 1]) { b(0.05, h - 0.04, 0.05, i * 0.5, (h - 0.04) / 2, 0.09); b(0.05, h - 0.04, 0.05, i * 0.5, (h - 0.04) / 2, -0.09); b(0.04, 0.04, 0.18, i * 0.5, h * 0.35, 0); } g.position.set(x - 0.04, y, z - 0.03); g.rotation.y = ry; st.add(g); return g; };
const don = (set, who, ten, at, c, o = {}) => ({ set, init(T, s) { s.a = s.st.add(T.character(R(who), { seed: 4 }).place(...at)); if (o.con) s.con = s.st.add(T.character(R(o.con), { seed: 5 }).place(...at)); o.them?.(T, s, at); },
  draw(s, t) { K.vaoKhung(s.a, ten, { t, voi: s.con, mat: o.mat, chanTran: o.chanTran }); s.a.face({ expr: o.ex || 'neutral', t, blink: false }); s.con?.face({ expr: 'neutral', t, blink: false }); const q = K.camKhung(s.a, c); if (c.cao2) q.pos[1] += c.cao2; cam(s.st, q); } });
const nam = (who, o = {}) => ({ set: 'buongQue', init(T, s) { const L = s.set.lieAt; s.a = s.st.add(T.character(R(who), { seed: 4 }).place(L[0], L[1] + 0.02, L[2], 0)); Object.assign(s.a.userData, { lying: true, chanMong: o.chan ?? true, namKieu: o.kieu }); if (o.me) { lowStool(s.st, -0.52, -0.88, 0.3); s.me = s.st.add(T.character(R('MOM_QUE'), { seed: 4 }).place(-0.52, 0, -0.88, -2.95)); s.me.userData.seated = true; } },
  draw(s, t) { s.a.pose({ ...s.P3[o.dang || 'lie'], ...(o.them || {}) }); if (o.lat) s.a.lan(o.lat); s.a.face({ expr: 'nham', t, blink: false });
    if (s.me) { const b = { ...s.P3.sit, spine: [26, 0, 0], head: [10, 0, 0], armL: [34, 4, 56, 0], handL: 'relaxed' }; s.me.pose(b); s.a.updateMatrixWorld(true); const h = s.a.headWorld(); K.ikPose(s.me, { ...b, handR: 'relaxed' }, { armR: new THREE.Vector3(-0.8, h.y + 0.2, h.z + 0.12) }); s.me.face({ expr: 'tender', t, blink: false }); }
    cam(s.st, K.camGiuong(s.set, 'ngang', o.cam || { doc: 0.45, xa: 2.6, fov: 30, cao: 0.74 })); } });
const fold = { armL: [28, -48, 95, 0], armR: [26, -48, 95, 0] };
export const KM = {
  namNgua: nam('TEO', { dang: 'namThang', them: fold }),
  namNghieng: nam('TI', { kieu: 'nghieng', lat: -1.3, chan: false }),
  chamNguoiNam: nam('TEO', { dang: 'namThang', them: fold, me: 1, cam: { doc: 0.5, xa: 2.8, fov: 30, cao: 0.9 } }),
  bet: don('sanQue', 'TEO', 'bet', [-2.4, 0.35, -5.3, 0.9], { goc: 50, xa: 4, fov: 24 }, { ex: 'smile' }),
  xom: don('aoLang', 'TI', 'xom', [-0.6, 0, -0.2, 0.9], { goc: 50, xa: 4, fov: 24 }),
  voRau: don('sanQue', 'BA_TU', 'voRau', [1.2, 0.04, -3.2, 0.9], { goc: 50, xa: 4, fov: 26, lech: [0.15, 0] }, { them: (T, s, at) => { const b = roRau(); s.st.add(b); s.ro = b; b.position.set(at[0] + 0.5, at[1], at[2] - 0.02); b.scale.setScalar(1.2); } }),
  boGoi: don('sanQue', 'TEO', 'boGoi', [2.4, 0.35, -5.3, 0.9], { goc: 50, xa: 4, fov: 22 }, { ex: 'sad' }),
  xepBang: don('bepQue', 'DAD_QUE', 'xepBang', [0.25, 0.03, 0.13, 0], { goc: 40, xa: 1.95, fov: 46 }),
  ngoiGhe: don('sanQue', 'MOM_QUE', 'ngoiGhe', [-1.2, 0.04, -3.0, 0.9], { goc: 50, xa: 4.4, fov: 27 }, { ex: 'worried', them: (T, s, at) => gheBang(s.st, at) }),
  quy: don('sanQue', 'MOM_QUE', 'quy', [3.4, 0.04, -2.6, 0.9], { goc: 50, xa: 4, fov: 25 }, { ex: 'cry' }),
  guc: don('sanQue', 'MOM_QUE', 'guc', [0.4, 0.04, -2.8, 0.9], { goc: 60, xa: 4.2, fov: 27, lech: [-0.3, 0] }, { ex: 'cry' }),
  om: don('sanQue', 'MOM_QUE', 'om', [-0.6, 0.04, -3.0, 0.9], { goc: 50, xa: 5, fov: 24, cao: 0.95, lech: [-0.12, 0] }, { con: 'TEO', ex: 'tender' }),
  be: don('buongQue', 'MOM_QUE', 'be', [0.55, 0, -0.9, 0.3], { goc: 15, xa: 3.0, fov: 34, cao: 0.62 }, { con: 'TEO', ex: 'sad', them: (T, s, at) => { const m = chieu({ w: 1.7, d: 1.1 }); m.position.set(at[0], 0, at[2]); s.st.add(m); } }),
  // proof that the QC can go red: never use these
  saiSauLung: don('sanQue', 'TEO', 'bet', [-2.4, 0.35, -5.3, 0.9], { goc: 160, xa: 3, fov: 30 }),
  saiTrenCao: don('sanQue', 'TI', 'xom', [1.2, 0.04, -3.2, 0.9], { goc: 50, xa: 3, fov: 30, cao2: 2.6 }),
  saiOmBang: don('sanQue', 'TI', 'om', [-0.6, 0.04, -3.0, 0.9], { goc: 50, xa: 5, fov: 24, cao: 0.8 }, { con: 'TEO' }),
};
for (const [id, d] of Object.entries(KM)) registerShot(id, { init(T) { K.usePoses(T); const st = T.stage({ mood: 'day', fov: 28, fog: false }), s = { st, P3: T.POSES3 }; s.set = T.W[d.set](st, { fan: false, blanket: false }); d.init(T, s); return s; }, draw(s, t) { d.draw(s, t); } });
