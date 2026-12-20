// GÀI LỖI chứng minh tools/kiem25d/kiemnet.js còn bắt được (người vẽ theo từng khung): bash tools/kiem25d/thu_het.sh examples/dien-vai-net
// Dự án khác: chép tệp này vào story/, đổi tên cảnh và tên vai. f(s, t, n, khung) chạy mỗi khung sau khi vẽ, trước khi đo.
import * as THREE from 'three'; import { E as MOI } from '/engine/core.js'; import { mieng as khopLoi } from '/engine/nguoi25d/mau25d.js';
const lai = (s, k, x) => { const n = s.nguoi[k]; n.dat({ ...n.S.p, ...x }, s.st.camera); };
const may = (s, p, l, fov) => { const c = s.st.camera; if (fov) c.fov = fov; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); for (const n of Object.values(s.nguoi)) n.dat(n.S.p, c); };
// C6: lời giả cho cảnh không có giọng. tu = words.json (giây của cả phim); loai '!x' = cảnh đúng, bộ kiểm KHÔNG được báo x
const loi = (a, b, speaker) => Array.from({ length: Math.round((b - a) / .25) }, (_, i) => ({ word: 'ma', start: a + i * .25, end: a + i * .25 + .25, speaker }));
export const THU = {
  mieng_khep: { canh: 'den_hien', loai: 'mieng-khep', tu: loi(15.8, 17.3, 'ĐÈN') },
  mieng_ha_mai: { canh: 'den_hien', loai: 'mieng-khep', tu: loi(15.8, 17.3, 'ĐÈN'), f: (s) => lai(s, 'den', { mieng: 'A' }) },
  mieng_dung: { canh: 'den_hien', loai: '!mieng-khep', tu: loi(15.8, 17.3, 'ĐÈN'), mo() { MOI.words = THU.mieng_dung.tu; }, f: (s, t) => lai(s, 'den', { mieng: khopLoi(15.6 + t, 'ĐÈN') }) },
  mieng_sau_lung: { canh: 'bo_di', loai: '!mieng-khep', tu: loi(3.6, 6.2, 'BỐ') },
  truot: { canh: 'ca_nha', loai: 'truot-chan', f: (s, t) => { lai(s, 'be_na', { at: [.12 + .5 * t, .05, .12], chanT: { p: [26, 0] }, chanP: { p: [-26, 0] } }); } },
  xoay_tuong: { canh: 'ca_nha', loai: 'truot-chan', f: (s, t) => lai(s, 'khoa', { huong: -26 + 120 * t, chanT: {}, chanP: {} }) },
  giat: { canh: 'me_quay', loai: 'giat-khop', f: (s, t, n) => { if (n % 25 === 24) lai(s, 'ba_tu', { nhanh: false, tayP: { den: [-120, 120, 40] } }); } },
  co: { canh: 'ba_noi', loai: 'veo-co', f: (s) => lai(s, 'ba_noi', { dauQ: [0, 120, 0] }) },
  hut: { canh: 'ba_noi', loai: 'hut-dich', f: (s) => lai(s, 'ba_noi', { tayP: { den: [-60, -60, 80], toi: { w: [.1, .5, 1.6], k: 1 } } }) },
  chet: { canh: 'ba_noi', loai: 'dung-chet', f: (s) => lai(s, 'ba_noi', { hong: [0, 0, 0], hongQ: [0, 0, 0], lungQ: [3, 0, 0], dauQ: [0, 0, 0], nhunVai: 0, tayT: {}, tayP: {}, mat: {} }) },
  chim: { canh: 'ba_noi', loai: 'chim-san', f: (s) => lai(s, 'ba_noi', { san: .05, at: [0, -.05, .1], chanT: { p: [26, 0] }, chanP: { p: [-26, 0] } }) },
  bay: { canh: 'ba_noi', loai: 'lo-lung', f: (s) => lai(s, 'ba_noi', { san: .05, at: [0, .05, .1], chanT: { y: 60 }, chanP: { y: 60 } }) },
  dau: { canh: 'den_hien', loai: 'cat-dau', f: (s) => { const d = s.nguoi.den.S.J.dau; may(s, [d.x, d.y - .12, d.z + .9], [d.x, d.y - .16, d.z], 26); } },
  che: { canh: 'den_hien', loai: 'che-mat', mo(s, g) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); s.st.scene.add(m); s.tam = m; g.vat = { khan: { o: m } }; }, f(s) { const h = s.nguoi.den.S.J.dau.clone(), c = s.st.camera.position; s.tam.position.copy(h.lerp(c, .3)); s.tam.lookAt(c); s.tam.updateMatrixWorld(true); } },
  chong: { canh: 'me_quay', loai: 'chong-nguoi', f: (s) => lai(s, 'ba_tu', { at: [-.2, .05, .22] }) },
  xuyen: { canh: 'ba_noi', loai: 'dam-xuyen', f: (s) => lai(s, 'ba_noi', { tayP: { den: [0, -110, 0], khuyu: [-1, -.5, 0] } }) },
  mep: { canh: 'khoa_so', loai: 'mau-nguoi-o-mep', f: (s) => { const c = s.st.camera, J = s.nguoi.khoa.S.J, r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion), d = c.position.distanceTo(J.vai) * Math.tan(c.fov * Math.PI / 360) * c.aspect, x = J.vai.clone().sub(c.position).dot(r); c.position.addScaledVector(r, x + d * 1.045); c.updateMatrixWorld(); s.nguoi.khoa.dat(s.nguoi.khoa.S.p, c); } },
  khuat: { canh: 'bo_di', loai: 'che-vat-chinh', mo(s, g) { g.nhin = ['bo.banT', 'bo.banP']; } },
  kieu: { canh: 'ba_noi', loai: 'tron-kieu-nguoi', mo(s, g) { const o = new THREE.Object3D(); o.name = 'nguoi_ve_2d'; o.position.set(0, .8, .1); s.st.scene.add(o); g.phang = [o]; } },
  ngang: { canh: 'ca_nha,bo_di,me_quay,ba_noi,khoa_so,den_hien,be_na,loi_ao', loai: 'may-ngang-mai', f: (s) => may(s, [0, 1.2, 4], [0, 1.1, 0], 34) },
};
