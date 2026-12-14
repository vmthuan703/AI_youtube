// MẪU: chép thành projects/<dự án>/story/kiem_thu.js rồi đổi cảnh, máy, vị trí cho hợp dự án (bản này là của cảnh 10 "mẹ dọa", k1–k8).
// GÀI LẠI LỖI CŨ để chứng minh kiem3d bắt được: node tools/kiem3d/kiem.mjs projects/<dự án> --thu <tên>
// Mỗi lỗi PHẢI ra ít nhất một dòng ĐỎ đúng `loai`. Chạy hết: bash tools/kiem3d/thu_het.sh projects/<dự án>
// Lỗi `rom` cần cảnh tự giữ lại đồ cũ khi globalThis.THU bắt đầu bằng 'rom'.
// mo(s, g): một lần đầu cảnh, trước khi công cụ dựng ảnh mã (thêm vật vào đây thì công cụ thấy được)
// f(s, t, n, khung): mỗi khung, sau khi vẽ xong, trước khi đo
import * as THREE from 'three';
const may = (s, p, l, fov) => { const c = s.st.camera; if (fov) { c.fov = fov; c.updateProjectionMatrix(); } if (p) c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); };
const lai = (n, b, d) => { const p = n.p, x = p[b]; if (!x?.at) return; n.dung({ ...p, [b]: { ...x, at: x.at.map((v, i) => v + d[i]) } }); };
export const THU = {
  // k2 máy cũ: khung cắt ngang đầu mẹ
  dau: { canh: 'k2', loai: 'cat-dau', f: (s) => may(s, [-2.06, 0.5, -1.96], [-0.56, 0.72, -0.8], 59) },
  // k5 máy cũ: một mẩu tay Tèo thò vào mép khung
  mep: { canh: 'k5', loai: 'mau-nguoi-o-mep', f: (s) => may(s, null, [0.08, 0.6, -0.4], 47) },
  // k1: bó rơm cũ đâm vào người mẹ (thu3d.js giữ rơm lại khi THU === 'rom')
  rom: { canh: 'k1', loai: 'do-xuyen-nguoi' },
  // k8: lùi máy ra sau, đồ trong bếp chắn mất chân mẹ (chân là chỗ phải nhìn thấy)
  den: { canh: 'k8', loai: 'che-vat-chinh', f: (s) => { const c = s.st.camera, d = new THREE.Vector3(); c.getWorldDirection(d); c.position.addScaledVector(d, -1.6); c.position.y = Math.max(0.25, c.position.y - 0.25); c.updateMatrixWorld(); } },
  // k5 (mẹ quay mặt về máy): tấm khăn chắn giữa máy và mặt mẹ
  khan: { canh: 'k5', loai: 'che-mat', mo(s, g) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), new THREE.MeshBasicMaterial({ color: '#c8b48a', side: THREE.DoubleSide })); s.st.scene.add(m); s.khanThu = m; g.vat = { ...(g.vat || {}), khan: { o: m, mem: 1 } }; },
    f(s) { const m = s.khanThu, h = s.nguoi.me.diem('dau', [0, 70, 70]), c = s.st.camera.position; m.position.copy(h.clone().lerp(c, 0.2)); m.lookAt(c); m.updateMatrixWorld(true); } },
  // k2: tay phải mẹ đặt đích xa 40 cm, IK không với tới
  hut: { canh: 'k2', loai: 'hut-dich', f: (s) => lai(s.nguoi.me, 'tayP', [0, 0, 300]) },
  // k4: cả người mẹ trôi 50 cm/giây trong khi chân đang chạm sàn
  truot: { canh: 'k4', loai: 'truot-chan', f: (s, t) => { const r = s.nguoi.me.root; r.position.x += 0.5 * t; r.updateMatrixWorld(true); } },
  // k6: Tèo bị đặt chồng vào chỗ mẹ đứng
  xuyen: { canh: 'k6', loai: 'nguoi-xuyen-nguoi', f: (s) => { const a = s.nguoi.me.root, b = s.nguoi.teo.root; b.position.set(a.position.x + 0.08, b.position.y, a.position.z + 0.05); b.updateMatrixWorld(true); } },
};
// 5.8.0 liên tục (cần story/lien_tuc.json); mỗi lỗi phải ra ĐỎ lien-tuc
THU.seo = { canh: 'k4', loai: 'lien-tuc', f(s) { s.nguoi.me.bong(0.9, 'P'); } };
THU.khai = { canh: 'k5', loai: 'lien-tuc', mo(st, g) { g.trangThai = { 'me.seo': 'P' }; } };
THU.nguoc = { canh: 'k4,k5', loai: 'lien-tuc', mo(st, g) { g.lienTuc = { co_dinh: {}, theo_thu_tu: { nuocAo: 'giam' } }; g.trangThai = { nuocAo: window.CUR3D?.shot?.id === 'k5' ? 0.6 : 0.4 }; } };
THU.moc = { canh: 'k4', loai: 'lien-tuc', mo(st, g) { g.lienTuc = { co_dinh: {}, moc: { oNuoc: { o: [0, 0, 0], sai: 0.05 } } }; st.moc = { oNuoc: st.noi }; } };
// 5.9.0 không gian, một kiểu người
THU.truc = { canh: 'k6,k7', loai: 'vuot-truc' };
THU.huong = { canh: 'k4,k5', loai: 'doi-huong', f(s, t) { s.nguoi.me.root.position.x += (window.CUR3D?.shot?.id === 'k4' ? 1 : -1) * 1.2 * t; } };
THU.phang = { canh: 'k4', loai: 'tron-kieu-nguoi', mo(st, g) { const o = st.noi.clone(false); o.name = 'baTu_ve'; o.userData = { inkSpec: {} }; g.phang = [o]; st._phang = o; }, f(s) { const o = window.CUR3D.st._phang; if (o) s.noi.getWorldPosition(o.position); } };
