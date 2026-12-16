// engine/vn41_kit.js (4.1.0): props and cameras first built for the video con_tu_tuong_lai, kept for every video.
//   import * as K from '/engine/vn41_kit.js'. Props: K.PR.<name> (engine/vn41_props.js). 6.0.0: the old rig poses and acting are gone.
import * as THREE from 'three';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const glow = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; return q; };

// roi mây: thanh mây mảnh, có đốt, hơi cong, dài ~0,7 m; tay cầm ở gốc
export function roiMay(o = {}) {
  const L = o.len || 0.72, g = new THREE.Group(), pts = [0, 0.3, 0.6, 0.85, 1].map(k => new THREE.Vector3(0, -k * L, 0.05 * k * k));
  const c = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(c, 24, 0.012, 8), M('#c9974a')));
  for (let i = 1; i < 8; i++) { const r = mesh(new THREE.TorusGeometry(0.0135, 0.003, 6, 12), M('#7a4f1c')); r.position.copy(c.getPoint(i / 8)); r.rotation.x = Math.PI / 2; g.add(r); }
  g.userData.dynamic = true; return g;
}
// tai nghe chụp tai kiểu quán net 2000s: quai nhựa đen, hai chụp tròn mút. R = bán kính đầu
export function taiNghe(R = 0.3) {
  const g = new THREE.Group(), blk = M('#24222c'), foam = M('#3c3a48', { roughness: 1 });
  g.add(mesh(new THREE.TorusGeometry(R * 1.12, R * 0.06, 10, 40, Math.PI), blk));
  for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(R * 0.36, R * 0.36, R * 0.22, 24), foam, s * R * 1.08, -R * 0.06, 0); c.rotation.z = Math.PI / 2; const p = mesh(new THREE.CylinderGeometry(R * 0.26, R * 0.3, R * 0.14, 24), blk, s * R * 1.22, -R * 0.06, 0); p.rotation.z = Math.PI / 2; g.add(c, p); }
  g.userData.dynamic = true; return g;
}
// đồng hồ điện tử trẻ em (mẫu đồng hồ thể thao bán ở Việt Nam): dây cao su, mặt tròn, vòng sáng
export function dongHo(o = {}) {
  const g = new THREE.Group(), face = new THREE.Group();
  const strap = mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 28), M('#1f4f8a')); strap.rotation.x = Math.PI / 2; g.add(strap);
  face.add(mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.03, 28), M('#16304f')), mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.034, 28), glow(o.c || '#42e8ff', 1.3)));
  const ring = mesh(new THREE.TorusGeometry(0.056, 0.006, 8, 32), glow('#b6f8ff', 1.5), 0, 0.016, 0); ring.rotation.x = Math.PI / 2; face.add(ring);
  face.rotation.x = Math.PI / 2; face.position.z = 0.075; g.add(face); g.userData.dynamic = true; return g;
}
const V = () => new THREE.Vector3();
export * as PR from './vn41_props.js';
// camera đọc được mặt người nằm (đầu quay ra phòng): đứng ở lối giữa giường và tủ, ngang đầu giường, nhìn dọc thân về phía chân giường.
// Người ngồi mép giường (BED2, giữa giường) không che đầu. kind 'close' | 'med' | 'wide' → { pos, look, fov } dùng thẳng trong T.dolly. o.out như namGiuong
// 5.3.0 kind 'ngang': level with the bed, straight from its open side, the sleeper lies across the frame. o.doc 0 = head .. 1 = feet (0.45), o.xa distance (3), o.fov (31), o.cao height of the aim (0.86)
export function camGiuong(set, kind = 'med', o = {}) { const P = set.pillowAt, L = set.lieAt, U = new THREE.Vector3(P[0] - L[0], 0, P[2] - L[2]).normalize(), S = new THREE.Vector3(-U.z, 0, U.x).multiplyScalar(o.out ?? 1);
  if (kind === 'ngang') { const a = new THREE.Vector3(P[0], 0, P[2]).addScaledVector(U, -1.6 * (o.doc ?? 0.45)).setY((L[1] ?? 0.5) - 0.5 + (o.cao ?? 0.86)); return { pos: a.clone().addScaledVector(S, o.xa ?? 3).setY(a.y + 0.14).toArray(), look: a.toArray(), fov: o.fov ?? 31 }; }
  const d = { close: [1.0, 0.05, 1.0, 30, 0.15], med: [2.0, 0.6, 1.45, 44, 0.55], wide: [2.5, 1.3, 1.65, 42, 0.5] }[kind], h = new THREE.Vector3(P[0], 0.62, P[2]), mid = h.clone().lerp(new THREE.Vector3(L[0], 0.6, L[2]), d[4]);
  const pos = h.clone().addScaledVector(S, d[0]).addScaledVector(U, -d[1]).setY(d[2]); return { pos: pos.toArray(), look: mid.toArray(), fov: d[3] }; }
// quạt cây không che mặt: ẩn quạt cây có sẵn của set (quanh set.fan) và dựng quạt cây quay ở chỗ an toàn (phongNgu2006: góc tường phía chân giường)
// quatDung(T, st, set, { at: [x, z], yaw, keep }) → quạt (spin tự chạy). QUAT_AN_TOAN = chỗ mặc định
export const QUAT_AN_TOAN = { phongNgu2006: [-1.95, 0.45, 2.75] };
export function quatDung(T, st, set, o = {}) { const F = set.fan; if (F && !o.keep) { const c = new THREE.Vector3(F[0], 0.7, F[2]), bb = new THREE.Box3(), sz = V();
    set.root?.traverse(m => { if (!m.isMesh || m.name === 'solid') return; bb.setFromObject(m); bb.getSize(sz); const ct = bb.getCenter(V()); if (sz.x < 0.7 && sz.z < 0.7 && sz.y < 1.6 && Math.hypot(ct.x - c.x, ct.z - c.z) < 0.4) m.visible = false; }); }
  const at = o.at || QUAT_AN_TOAN.phongNgu2006, f = T.W.standFan({ color: o.color || '#3a6a9a' }); f.position.set(at[0], 0, at[1]); f.rotation.y = o.yaw ?? at[2] ?? 0; st.add(f); return f; }

// ============================================================ G2 (fix 2026-12-04): camera theo xe đạp ngang tầm mắt, 3/4 phía trước
// camXe(cam, bike, t, o): đặt camera đi cùng xe (bike đã đặt + đã gọi dapXe/ngoiSau trong khung này). Khung lấy đủ người lái + người ngồi baga, không cắt mép.
// o.ang độ lệch khỏi hướng xe chạy (62°; 0 = chính diện, 90 = ngang), o.side +1 phía phải xe (bike local +z) | -1, o.dist (4.8 có người sau / 4.0), o.h cao camera (1.3),
// o.fov (32), o.pass true khi có người ngồi sau (tâm khung lùi về baga), o.arc độ xoay thêm cả shot (8°), o.dur thời lượng (cho arc). Trả { pos, look }
export function camXe(cam, bike, t, o = {}) { bike.updateMatrixWorld(true); const W = (x, y, z) => bike.localToWorld(new THREE.Vector3(x, y, z)), g = bike.position.y, sd = o.side ?? 1, pass = o.pass ?? true;
  const a = ((o.ang ?? 62) + (o.arc ?? 8) * Math.min(1, t / (o.dur || 3))) * Math.PI / 180, d = o.dist ?? (pass ? 4.8 : 4.0), c = W(pass ? -0.18 : 0.05, 0, 0), f = W(1, 0, 0).sub(W(0, 0, 0)).normalize(), s = W(0, 0, 1).sub(W(0, 0, 0)).normalize();
  const pos = c.clone().addScaledVector(f, Math.cos(a) * d).addScaledVector(s, Math.sin(a) * d * sd).setY(g + (o.h ?? 1.3)), look = c.clone().setY(g + (o.lookY ?? 1.0));
  cam.position.copy(pos); cam.lookAt(look); if (cam.fov !== (o.fov ?? 32)) { cam.fov = o.fov ?? 32; cam.updateProjectionMatrix(); } return { pos, look }; }
// ============================================================ fix round B (2026-12-04): màn hình CRT có nhân vật game phẳng + holo gắn trên người nhân vật
// crtNhanVat({ s, w, h, y0 }) → group (mặt màn hình nhìn +z local, gốc ở tâm màn). Nhân vật cao ~1,1 m * s, chân ở y0 (local). grp.anchor = nơi gắn holo (add holo làm con, holo cùng s).
// grp.update(t): nền game + nhân vật thở nhẹ. Holo (giáp, cánh) là con của group nên luôn nằm trên người nhân vật.
export function crtNhanVat(o = {}) {
  const s = o.s ?? 0.28, w = o.w ?? 0.5, h = o.h ?? 0.38, y0 = o.y0 ?? -0.16, W = 640, H = Math.round(640 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const pm = W / w, P = (ux, uy) => [W / 2 + ux * s * pm, H / 2 - (y0 + uy * s) * pm], R = (a) => a * s * pm;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), bez = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.03), new THREE.MeshStandardMaterial({ color: '#18181e' })); bez.position.z = -0.018;
  const grp = new THREE.Group(); grp.add(bez, face); grp.userData.dynamic = true; grp.anchor = new THREE.Vector3(0, y0, 0.03);
  const rc = (x0, ya, x1, yb, c) => { const a = P(x0, yb), b = P(x1, ya); g.fillStyle = c; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }, ci = (x, y, r, c) => { const a = P(x, y); g.fillStyle = c; g.beginPath(); g.arc(a[0], a[1], R(r), 0, 7); g.fill(); };
  grp.update = (t = 0) => { const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1a0f3a'); sk.addColorStop(0.6, '#4a2a6e'); sk.addColorStop(1, '#14222e'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,240,200,${0.25 + 0.3 * Math.abs(Math.sin(t * 2 + i))})`; g.fillRect((i * 97) % W, (i * 53) % (H * 0.55), 3, 3); }
    g.fillStyle = '#1c3a32'; g.fillRect(0, H * 0.84, W, H * 0.16); const sh = P(0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(sh[0], sh[1], R(0.2), R(0.04), 0, 0, 7); g.fill();
    const b = Math.sin(t * 3) * 0.006; g.save(); g.translate(0, -b * s * pm * 4);
    rc(-0.115, 0.05, -0.03, 0.38, '#2a3a6a'); rc(0.03, 0.05, 0.115, 0.38, '#2a3a6a'); rc(-0.14, 0, -0.02, 0.08, '#3a2a20'); rc(0.02, 0, 0.14, 0.08, '#3a2a20');
    rc(-0.16, 0.36, 0.16, 0.84, '#3a5ab0'); rc(-0.16, 0.48, 0.16, 0.54, '#7a5a24'); rc(-0.25, 0.5, -0.16, 0.82, '#3a5ab0'); rc(0.16, 0.5, 0.25, 0.82, '#3a5ab0'); ci(-0.205, 0.48, 0.035, '#f0c9a0'); ci(0.205, 0.48, 0.035, '#f0c9a0');
    ci(0, 0.94, 0.1, '#f0c9a0'); g.fillStyle = '#2a1a14'; const hp = P(0, 0.94); g.beginPath(); g.arc(hp[0], hp[1], R(0.108), Math.PI, 0); g.fill(); ci(-0.035, 0.935, 0.012, '#222'); ci(0.035, 0.935, 0.012, '#222'); g.restore();
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1); tex.needsUpdate = true; };
  grp.update(0); return grp;
}

// ---- fix round K (2026-12-04)
// khung chat kiểu cũ ~2006 (hư cấu, tiếng Việt đủ dấu) vẽ lên mặt màn hình. chatCu2006({ w, h }) → mesh (mặt nhìn +z local).
// mesh.update({ n 0..3, typed 0..1 (dòng cuối gõ dần), hl 0..1 (tô vàng dòng cuối) }): chỉ vẽ lại khi trạng thái đổi.
export const CHAT_CU = [['Khách', 'Nick đẹp quá, anh trả giá cao.'], ['Khách', 'Bán gấp đi em.'], ['Khách', 'Đưa mật khẩu trước đi, anh chuyển tiền liền.']];
export function chatCu2006(o = {}) {
  const w = o.w ?? 0.335, h = o.h ?? 0.262, W = 800, H = Math.round(800 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.dynamic = true;
  const F = (px, wt = 700) => `${wt} ${px}px Tahoma, "Segoe UI", Arial, sans-serif`;
  const wrap = (s, maxW) => { const out = []; let cur = ''; for (const wd of s.split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > maxW && cur) { out.push(cur); cur = wd; } else cur = tr; } if (cur) out.push(cur); return out; };
  let key = '';
  mesh.update = (q = {}) => { const n = q.n ?? 2, ty = q.typed ?? 1, hl = q.hl ?? 0, k = `${n}|${Math.round(ty * 60)}|${Math.round(hl * 10)}`; if (k === key) return; key = k;
    g.fillStyle = '#3a6ea5'; g.fillRect(0, 0, W, H);                                          // desktop
    const x0 = W * 0.03, y0 = H * 0.03, ww = W * 0.94, wh = H * 0.94; g.fillStyle = '#d4d0c8'; g.fillRect(x0, y0, ww, wh);
    const tb = g.createLinearGradient(x0, 0, x0 + ww, 0); tb.addColorStop(0, '#0a246a'); tb.addColorStop(1, '#a6caf0'); g.fillStyle = tb; g.fillRect(x0 + 4, y0 + 4, ww - 8, H * 0.085);
    g.fillStyle = '#fff'; g.font = F(H * 0.05); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Chat Vui — Khách', x0 + 18, y0 + 4 + H * 0.043);
    for (let i = 0; i < 3; i++) { const bx = x0 + ww - 16 - (3 - i) * H * 0.07; g.fillStyle = '#d4d0c8'; g.fillRect(bx, y0 + 10, H * 0.06, H * 0.06); g.fillStyle = '#000'; g.font = F(H * 0.045, 900); g.textAlign = 'center'; g.fillText(['_', '□', '×'][i], bx + H * 0.03, y0 + 10 + H * 0.032); }
    g.textAlign = 'left'; g.fillStyle = '#000'; g.font = F(H * 0.038, 400); g.fillText('Tệp    Sửa    Xem    Bạn bè    Trợ giúp', x0 + 16, y0 + H * 0.125);
    const mx = x0 + 12, my = y0 + H * 0.16, mw = ww - 24, mh = wh * 0.6; g.fillStyle = '#fff'; g.fillRect(mx, my, mw, mh); g.strokeStyle = '#808080'; g.lineWidth = 3; g.strokeRect(mx, my, mw, mh);
    const fs = H * 0.052; let y = my + fs * 1.1;
    for (let i = 0; i < Math.min(n, 3); i++) { const [who, s0] = CHAT_CU[i], last = i === n - 1 && n === 3, s = last ? s0.slice(0, Math.round(s0.length * ty)) : s0;
      g.font = F(fs, 700); const lab = who + ': ', lw = g.measureText(lab).width; g.font = F(fs, 400); const ls = wrap(s, mw - 30 - lw);
      if (last && hl > 0) { g.fillStyle = `rgba(255,230,90,${0.85 * hl})`; g.fillRect(mx + 6, y - fs * 0.72, mw - 12, fs * 1.25 * Math.max(1, ls.length) + fs * 0.2); }
      g.fillStyle = '#c00000'; g.font = F(fs, 700); g.fillText(lab, mx + 14, y); g.fillStyle = '#000'; g.font = F(fs, 400);
      ls.forEach((l, j) => g.fillText(l, mx + 14 + lw, y + j * fs * 1.25)); y += fs * 1.25 * Math.max(1, ls.length) + fs * 0.45; }
    const iy = my + mh + H * 0.03, ih = wh - (iy - y0) - H * 0.07; g.fillStyle = '#fff'; g.fillRect(mx, iy, mw * 0.76, ih); g.strokeRect(mx, iy, mw * 0.76, ih);
    g.fillStyle = '#d4d0c8'; g.fillRect(mx + mw * 0.79, iy, mw * 0.21, ih); g.strokeStyle = '#404040'; g.strokeRect(mx + mw * 0.79, iy, mw * 0.21, ih); g.fillStyle = '#000'; g.font = F(H * 0.05, 700); g.textAlign = 'center'; g.fillText('Gửi', mx + mw * 0.895, iy + ih / 2);
    g.textAlign = 'left'; g.font = F(H * 0.034, 400); g.fillStyle = '#202020'; g.fillText('Đang trò chuyện với: Khách', x0 + 14, y0 + wh - H * 0.03);
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let yy = 0; yy < H; yy += 4) g.fillRect(0, yy, W, 1); tex.needsUpdate = true; };
  mesh.update({ n: 2 }); return mesh;
}
// keoGoi({ s }) → viên kẹo bọc giấy (thân kẹo vàng, giấy gói đỏ sọc trắng xoắn hai đầu), dài ~0,15 m ở s 1, dọc trục x local.
// .update(split 0..1): bẻ đôi ở giữa, hai nửa tách ra (lộ mặt gãy màu kẹo). .halves = [trái, phải]
export function keoGoi(o = {}) { const s = o.s || 1, g = new THREE.Group(), wrap = new THREE.MeshStandardMaterial({ color: '#d8262e', roughness: 0.35, metalness: 0.15 }), stripe = new THREE.MeshStandardMaterial({ color: '#fff6e8', roughness: 0.4 }), core = new THREE.MeshStandardMaterial({ color: '#ffd04a', roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.2 });
  const halves = [-1, 1].map((d) => { const h = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.036, 20), wrap); body.rotation.z = Math.PI / 2; body.position.x = d * 0.018; h.add(body);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 12), wrap); cap.scale.set(0.7, 1, 1); cap.position.x = d * 0.036; h.add(cap);
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.0262, 0.004, 6, 20), stripe); st.rotation.y = Math.PI / 2; st.position.x = d * 0.02; h.add(st);
    const tw = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.022, 10), wrap); tw.rotation.z = -d * Math.PI / 2; tw.position.x = d * 0.058; h.add(tw);
    const fr = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.026, 10, 1, true), wrap); fr.material = wrap; fr.rotation.z = d * Math.PI / 2; fr.position.x = d * 0.077; h.add(fr);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.025, 20), core); face.rotation.y = -d * Math.PI / 2; face.position.x = d * 0.0005; h.add(face); h.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.add(h); return h; });
  g.scale.setScalar(s); g.halves = halves; g.userData.dynamic = true;
  g.update = (k = 0) => { halves.forEach((h, i) => { const d = i ? 1 : -1; h.position.x = d * 0.03 * k; h.rotation.z = d * 0.5 * k; h.position.y = 0.01 * k; }); };
  g.update(o.split || 0); return g; }

// 4.1.0 giuKhoang(a, b, min = 0.55): two people standing closer than min metres (hips, on the floor plane) -> b steps back along
// the line between them. Call after placing both, before the pose of the frame. Stops arms and bodies passing through each other.
export function giuKhoang(a, b, min = 0.55) { const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z, d = Math.hypot(dx, dz); if (d >= min) return false; const k = d > 1e-4 ? min / d : 0; if (k) { b.position.x = a.position.x + dx * k; b.position.z = a.position.z + dz * k; } else b.position.x = a.position.x + min; return true; }
