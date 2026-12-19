// GÀI LỖI để chứng minh tools/kiem25d còn bắt được (chép thành projects/<dự án>/story/kiem_thu.js rồi đổi tên cảnh, tên người).
//   node tools/kiem25d/kiem.mjs examples/dan-vai-25d --thu <tên>        bash tools/kiem25d/thu_het.sh examples/dan-vai-25d
// mo(s, g): một lần đầu cảnh (s = thứ init trả về, g = cấu hình cảnh đó). f(s, t, n, khung): mỗi khung, sau khi vẽ, trước khi đo
import * as THREE from 'three';
const may = (s, p, l, fov) => { const c = s.st.camera; if (fov) { c.fov = fov; c.updateProjectionMatrix(); } if (p) c.position.set(...p); if (l) c.lookAt(...l); c.updateMatrixWorld(); };
const lai = (s, k, x) => { const n = s.nguoi[k]; n.dat({ ...n.S.p, ...x }, s.st.camera); };
export const THU = {
  truot: { canh: 'di_xach_den', loai: 'truot-chan', f: (s, t) => { const n = s.nguoi.ba_tu, a = n.S.p.at; lai(s, 'ba_tu', { at: [a[0] + .5 * t, a[1], a[2]] }); } },
  hut: { canh: 'chi_tay', loai: 'hut-dich', f: (s) => lai(s, 'ti', { gocA: undefined, tayA: [420, 120] }) },
  giat: { canh: 'gap_nhau', loai: 'giat-khop', f: (s, t, n) => { if (n % 25 === 24) lai(s, 'ba_tu', { tayB: [-40, 60] }); } },
  dau: { canh: 'gap_nhau', loai: 'cat-dau', f: (s) => may(s, [0, .6, 1.6], [.1, .55, -.6]) },
  che: { canh: 'gap_nhau', loai: 'che-mat', mo(s, g) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4), new THREE.MeshBasicMaterial({ color: '#c8b48a', side: THREE.DoubleSide })); s.st.scene.add(m); s.tam = m; g.vat = { khan: { o: m } }; }, f(s) { const h = s.nguoi.ba_tu.diem('Dau', [0, -70]), c = s.st.camera.position; s.tam.position.copy(h.lerp(c, .2)); s.tam.lookAt(c); s.tam.updateMatrixWorld(true); } },
  chong: { canh: 'gap_nhau', loai: 'chong-nguoi', f: (s) => { const a = s.nguoi.ba_tu.S.p.at; lai(s, 'dua_kia', { at: [a[0] + .1, 0, a[2] + .02] }); } },
  goc: { canh: 'chi_tay', loai: 'sai-goc', f: (s) => lai(s, 'ti', { huong: 0 }) },
  cao: { canh: 'vai_lay', loai: 'may-qua-cao', f: (s) => may(s, [.3, 3.6, 2.2], [.3, .7, .2], 34) },
  cheo: { canh: 'di_xach_den', loai: 'the-cheo', f: (s, t) => { const a = s.nguoi.ba_tu.diem('Goc'); may(s, [a.x + 2.2, 1, a.z + .9], [a.x, .7, a.z], 34); } },
  chet: { canh: 'gap_nhau', loai: 'dung-chet', f: (s) => lai(s, 'ba_tu', { dy: 0, than1: 0, than2: 1, dau: 2, tayA: [4, 216], tayB: [34, 208], mat: 'thuong' }) },
  bay: { canh: 'chi_tay', loai: 'lo-lung', f: (s) => lai(s, 'teo', { san: 0, at: [-1.1, .12, -.95] }) },
  chim: { canh: 'chi_tay', loai: 'chim-san', f: (s) => lai(s, 'teo', { san: 0, at: [-1.1, -.1, -.95] }) },
  mep: { canh: 'chi_tay', loai: 'mau-nguoi-o-mep', f: (s) => { const c = s.st.camera; c.position.x += .81; c.updateMatrixWorld(); } },
  nhay: { canh: 'quay_md_2', loai: 'nhay-goc', f: (s, t, n) => lai(s, 'bo', { huong: n % 4 < 2 ? 6 : 18 }) },
  khuat: { canh: 'gap_nhau', loai: 'che-vat-chinh', mo(s, g) { g.nhin = ['dua_kia.banA']; }, f: (s) => may(s, [.2, 1.0, 1.4], [.5, 1.0, -.5], 24) },
  khai: { canh: 'mo_ao', loai: 'lien-tuc', mo(s, g) { g.lienTuc = { co_dinh: { 'me.seo': 'T' } }; g.trangThai = { 'me.seo': 'P' }; } },
  nguoc: { canh: 'gap_nhau,chi_tay', loai: 'lien-tuc', mo(s, g) { g.lienTuc = { theo_thu_tu: { dau_den: 'giam' } }; g.trangThai = { dau_den: s.nguoi.ti ? .8 : .3 }; } },
  moc: { canh: 'gap_nhau', loai: 'lien-tuc', mo(s, g) { const o = new THREE.Object3D(); o.position.set(1, 0, 0); s.moc = { oNuoc: o }; g.lienTuc = { moc: { oNuoc: { o: [0, 0, 0], sai: .05 } } }; } },
  kieu: { canh: 'gap_nhau', loai: 'tron-kieu-nguoi', mo(s, g) { const o = new THREE.Object3D(); o.name = 'nguoi_ve_2d'; o.position.set(.1, .5, -.6); s.st.scene.add(o); g.phang = [o]; } },
  truc: { canh: 'gap_nhau,gap_nhau_2', loai: 'vuot-truc' },
  huong: { canh: 'gap_nhau,gap_nhau_2', loai: 'doi-huong', f(s, t) { const d = window.CUR3D.shot.id === 'gap_nhau' ? 1 : -1; lai(s, 'dua_kia', { at: [d * -.6 + d * .9 * t, 0, -.42] }); } },
};
