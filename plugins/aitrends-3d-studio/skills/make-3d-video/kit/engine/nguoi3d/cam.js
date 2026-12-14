// CẦM VẬT CÓ CÁN cho người 3D (quạt nan, đũa, dao, gậy…). Cán đi NGANG qua lòng bàn tay theo hàng khớp ngón, ngón ôm quanh,
// đầu cán ló ra hai phía. Đồ vật: chỗ cầm ở gốc (0,0,0), thân vật theo +y.
// Lỗi thật 14–15/12/2026: đặt quạt "giữa nắm tay rồi cho rủ xuống" → cán cắm vào đáy nắm đấm, không ngón nào ôm. kiem3d đo lại bằng doCam().
import * as THREE from 'three';
export const NGON_NAM = { co: [72, 78, 82, 86], cai: 38 };   // ghép vào đích tay: tayP: { ...tay, ...NGON_NAM }
const tg = (o) => o.getWorldPosition(new THREE.Vector3());
// tâm ống nắm và trục cán (chiều từ phía ngón cái sang phía ngón út), đo trên xương sau khi đã đặt dáng
export function truNam(n, b) {
  const X = n.X, tam = new THREE.Vector3(), g = [];
  for (const i of [1, 2]) { const a = X[`n${i}a${b}`], d = X[`n${i}b${b}`], A = tg(a), B = tg(d), C = d.localToWorld(d.position.clone()); tam.add(A).add(C); g.push(A.clone().sub(B).angleTo(C.clone().sub(B))); }
  tam.multiplyScalar(0.25);
  const k0 = tg(X[`n0a${b}`]), k3 = tg(X[`n3a${b}`]), cai = tg(X['caia' + b]), [ut, tro] = k0.distanceTo(cai) > k3.distanceTo(cai) ? [k0, k3] : [k3, k0];
  return { tam, truc: ut.sub(tro).normalize(), om: 180 - Math.min(...g) * 180 / Math.PI };   // om: góc gập giữa hai đốt
}
// đặt vật vào tay. dau: 'ut' = thân vật chìa ra phía ngón út (rủ xuống), 'cai' = phía ngón cái (giơ lên)
export function camVat(n, b, vat, o = {}) {
  n.root.updateMatrixWorld(true);
  const { tam, truc } = truNam(n, b), y = o.dau === 'cai' ? truc.clone().negate() : truc, cha = vat.parent;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), y);
  if (cha) { cha.updateWorldMatrix(true, false); vat.position.copy(cha.worldToLocal(tam.clone())); vat.quaternion.copy(cha.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); }
  else { vat.position.copy(tam); vat.quaternion.copy(q); }
  vat.updateMatrixWorld(true);
}
// đo: lech = chỗ cầm cách tâm nắm (m), goc = góc giữa thân vật và trục nắm (độ, không kể chiều)
export function doCam(n, b, vat) {
  const { tam, truc, om } = truNam(n, b), p = tg(vat), y = new THREE.Vector3(0, 1, 0).applyQuaternion(vat.getWorldQuaternion(new THREE.Quaternion()));
  const goc = y.angleTo(truc) * 180 / Math.PI;
  return { lech: p.distanceTo(tam), goc: Math.min(goc, 180 - goc), om };
}
// vật cầm che mặt: trong các điểm mắt, miệng (mat: vị trí trong hệ xương đầu) có bao nhiêu điểm bị vật che, nhìn từ máy
export function cheMat(n, vat, camera, mat) {
  const ray = new THREE.Raycaster(), o = tg(camera), mesh = []; vat.traverse((m) => { if (m.isMesh) mesh.push(m); }); let so = 0;
  const dac = (h) => { const im = h.object.material.map?.image; if (!h.object.material.transparent || !h.uv || !im?.getContext) return true; return im.getContext('2d').getImageData(Math.floor(h.uv.x * (im.width - 1)), Math.floor((1 - h.uv.y) * (im.height - 1)), 1, 1).data[3] > 128; };
  for (const p of mat) { const q = n.diem('dau', p), d = q.distanceTo(o); ray.set(o, q.sub(o).normalize()); if (ray.intersectObjects(mesh, false).some((h) => h.distance < d - 0.02 && dac(h))) so++; }
  return so;
}
// dáng tay cầm quạt, tay phải, dựng từ bộ mẫu M = mauCho(...): rủ bên đùi, và đang quạt (t giây). Dùng kèm camVat: rủ → {dau:'ut'}, quạt → {dau:'cai'}
export const quatRu = (M) => ({ ...M.DUNG, tayP: { at: [-118, M.H + 112, 92], khuyu: [-0.45, -0.1, -1], lg: [1, 0, 0.15], huong: [0, -0.45, 0.9], ...NGON_NAM } });
export const quatPhe = (M, t) => { const v = Math.sin(t * Math.PI * 3.2); return { ...M.DUNG, tayP: { at: [-196 + 16 * v, M.H + 178, 135], khuyu: [-0.8, -0.6, -0.3], lg: [1, 0, -0.2 * v], huong: [0.35 + 0.25 * v, 0.15, 0.9 - 0.2 * v], ...NGON_NAM }, dau: [2, 0, 0] }; };
