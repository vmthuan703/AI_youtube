// engine/nguoi25d/may25d.js — 7.0.0: góc máy chọn theo NGHĨA cho người vẽ từng khung (net25d.js: nhìn từ đâu cũng đúng).
//   import { goc, GOC } from '/engine/nguoi25d/may25d.js';   const c = goc(st, 'tren_cao', { at: [0, 0, .1], huong: 20, cao: 1.26, u: t / 4 });  TEO.dat(tuThe, c);
// at: chỗ đứng (mét, y = mặt sàn) · huong: hướng mặt người (độ) · cao: người cao mấy mét (n.cao1) · u: 0..1 tiến trình shot
// ben: 1 | -1 (máy ở bên trái hay bên phải người) · lech: người lệch khỏi giữa khung (phần nửa bề ngang, + sang phải) · san, sanMay: máy không thấp hơn mặt sàn · them: { az, el, co, fov } cộng thêm
import * as THREE from 'three';
const R = Math.PI / 180, L = (a, b, k) => a + (b - a) * k, e5 = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); };
// az: máy lệch mấy độ so với hướng mặt (0 = đối diện, 90 = ngang, 180 = sau lưng) · el: cao thấp · co: người cao bằng mấy lần khung · nham: nhắm vào đâu (0 chân, 1 đỉnh đầu) · ng: nghiêng khung. Mỗi số là [đầu shot, cuối shot]
export const GOC = {
  toan_trong: { az: [38, 30], el: [13, 11], co: [.26, .30], nham: [.75, .75], fov: 34, lech: -.42, khi: 'mở đầu một nơi: người nhỏ, quanh người trống' },
  tren_cao: { az: [32, 12], el: [52, 40], co: [.40, .50], nham: [.45, .5], fov: 34, lech: -.12, khi: 'nhỏ bé, bị nhìn từ trên; đi qua khoảng trống' },
  dinh_dau: { az: [-30, 20], el: [80, 84], co: [.62, .46], nham: [.35, .35], fov: 28, lech: .1, khi: 'lạc, mất phương hướng, không có ai' },
  sat_dat: { az: [24, 18], el: [-14, -11], co: [.82, .92], nham: [.50, .52], fov: 46, lech: .2, ng: [-2, -2], khi: 'có vật ở tiền cảnh; người cúi, bước tới gần' },
  nhin_len: { az: [22, 14], el: [-26, -22], co: [1.05, 1.2], nham: [.70, .72], fov: 42, lech: .08, khi: 'người này đáng sợ, lấn át' },
  ngang_mat: { az: [34, 26], el: [4, 3], co: [1.25, 1.42], nham: [.72, .74], fov: 32, lech: -.28, khi: 'nói chuyện, diễn tay và mặt' },
  can_mat: { az: [14, 8], el: [2, 1], co: [3.0, 3.6], nham: [.87, .88], fov: 26, lech: -.12, khi: 'phản ứng: thấy mặt trước, nguyên nhân sau' },
  nghieng_mat: { az: [84, 74], el: [3, 3], co: [2.3, 2.6], nham: [.84, .85], fov: 26, lech: -.30, khi: 'nghe ngóng; chừa khoảng trống sau gáy' },
  sau_lung: { az: [170, 162], el: [9, 6], co: [1.0, 1.15], nham: [.66, .68], fov: 36, lech: .16, khi: 'đi theo; người xem thấy trước mặt có gì' },
  rinh: { az: [48, 42], el: [10, 9], co: [.62, .66], nham: [.60, .60], fov: 15, lech: .34, khi: 'ai đó đang nhìn trộm: ống kính dài, trôi rất chậm, che bớt bằng cây hoặc cửa' },
  vong: { az: [-62, 40], el: [4, 12], co: [1.1, 1.3], nham: [.70, .72], fov: 34, lech: 0, khi: 'nhận ra điều gì; phía sau lộ dần' },
};
export function goc(st, ten, o = {}) {
  const G = GOC[ten]; if (!G) throw new Error(`Không có góc máy "${ten}". Có: ${Object.keys(GOC).join(', ')}`);
  const c = st.camera, k = (o.nhip || e5)(o.u ?? .5), q = (b) => L(G[b][0], G[b][1], k) + (o.them?.[b] || 0), H = o.cao ?? 1.26, at = o.at || [0, 0, 0], ben = o.ben ?? 1, fov = G.fov + (o.them?.fov || 0), co = L(G.co[0], G.co[1], k) * (o.them?.co ?? 1), el = q('el') * R, az = ((o.huong || 0) + ben * q('az')) * R, xa = H / (co * 2 * Math.tan(fov * R / 2));
  const n = new THREE.Vector3(at[0], at[1] + H * q('nham'), at[2]), san = (o.sanMay ?? at[1]) + .13, p = n.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(xa)); if (p.y < san) p.y = san;
  const ph = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)), dich = -(o.lech ?? G.lech * ben) * xa * Math.tan(fov * R / 2) * (c.aspect || 16 / 9); n.addScaledVector(ph, dich); p.addScaledVector(ph, dich * .35);
  const ng = (G.ng ? L(G.ng[0], G.ng[1], k) : 0) + (o.nghieng || 0); c.up.set(0, 1, 0); if (el > 1.2) c.up.set(-Math.sin(az), .2, -Math.cos(az)).normalize(); c.position.copy(p); c.lookAt(n); if (ng) c.rotateZ(ng * R); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); return c;
}
