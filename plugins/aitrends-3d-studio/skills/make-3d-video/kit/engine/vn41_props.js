// engine/vn41_props.js (4.1.0): Vietnamese props, screens and effects first built for con_tu_tuong_lai.
// Mọi hàm trả một THREE.Group (userData.dynamic = true); món có trạng thái có g.update(k | t).
// Quy ước: đáy món ở y 0, mặt trước +z. Đặt bằng g.position / g.rotation như mọi prop.
import * as THREE from 'three';
const SRGB = THREE.SRGBColorSpace;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const G = (c, k = 1.5, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z, n = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const q = mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z); q.scale.set(sx, sy, sz); return q; };
const grp = (...a) => { const g = new THREE.Group(); a.forEach(x => g.add(x)); g.userData.dynamic = true; return g; };
const lathe = (pts, m, n = 32) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), m);
const rod = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), q = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), m); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return q; };
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = SRGB; t.anisotropy = 8; t.userData = { c, g, draw }; return t; }
const redraw = (t, ...a) => { const { g, c } = t.userData; g.clearRect(0, 0, c.width, c.height); t.userData.draw(g, c.width, c.height, ...a); t.needsUpdate = true; };
const fit = (g, txt, font, max, size) => { let s = size; do { g.font = `${font} ${s}px Nunito, Arial`; s -= 2; } while (g.measureText(txt).width > max && s > 8); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
// tấm phẳng có hình vẽ; glow = tự sáng (màn hình)
export function card(w, h, tex, { glow = false, k = 1.15, side = THREE.DoubleSide } = {}) {
  const m = glow ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, side, color: new THREE.Color(k, k, k) }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, transparent: true, side });
  const q = mesh(new THREE.PlaneGeometry(w, h), m); q.castShadow = !glow; return q;
}

// ============================================================ màn hình (vẽ tay, tự sáng). w x h là kích thước tấm
// màn hình game nhập vai tự vẽ: nhân vật giáp vàng, kiếm, cánh, huy hiệu VIP, boss và thanh máu boss. o.boss 0..1 (máu boss), o.win
const drawGame = (g, W, H, o) => {
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a1650'); sky.addColorStop(0.6, '#6a2f7a'); sky.addColorStop(1, '#1d2a3a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = '#20402e'; g.beginPath(); g.moveTo(0, H * 0.78); for (let x = 0; x <= W; x += W / 10) g.lineTo(x, H * (0.74 + 0.04 * Math.sin(x * 0.05))); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,240,200,${0.3 + (i % 3) * 0.2})`; g.fillRect((i * 97) % W, (i * 53) % (H * 0.5), 3, 3); }
  // boss: khối đỏ có sừng, mắt vàng
  const bx = W * 0.74, by = H * 0.6; g.fillStyle = '#8a1e2a'; g.beginPath(); g.ellipse(bx, by, W * 0.13, H * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = '#e8d8b0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx + s * W * 0.06, by - H * 0.16); g.lineTo(bx + s * W * 0.12, by - H * 0.33); g.lineTo(bx + s * W * 0.02, by - H * 0.18); g.fill(); }
  g.fillStyle = '#ffd23a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(bx + s * W * 0.04, by - H * 0.06, 9, 6, 0, 0, 7); g.fill(); }
  if (o.win) { g.strokeStyle = '#fff'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(i) * W * 0.2, by + Math.sin(i) * H * 0.3); g.stroke(); } }
  // nhân vật: cánh, giáp vàng, kiếm
  const hx = W * 0.3, hy = H * 0.62; g.fillStyle = 'rgba(200,240,255,.85)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx, hy - H * 0.12); g.quadraticCurveTo(hx + s * W * 0.2, hy - H * 0.42, hx + s * W * 0.17, hy - H * 0.02); g.fill(); }
  g.fillStyle = '#e8b830'; g.beginPath(); g.ellipse(hx, hy, W * 0.05, H * 0.12, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(hx, hy - H * 0.17, W * 0.032, 0, 7); g.fill();
  g.fillStyle = '#c89018'; g.fillRect(hx - W * 0.045, hy + H * 0.1, W * 0.03, H * 0.1); g.fillRect(hx + W * 0.015, hy + H * 0.1, W * 0.03, H * 0.1);
  g.strokeStyle = '#d8f4ff'; g.lineWidth = 8; g.beginPath(); g.moveTo(hx + W * 0.05, hy); g.lineTo(hx + W * 0.2, hy - H * 0.22); g.stroke(); g.strokeStyle = '#8a5a1a'; g.lineWidth = 10; g.beginPath(); g.moveTo(hx + W * 0.035, hy + H * 0.02); g.lineTo(hx + W * 0.065, hy - H * 0.02); g.stroke();
  // giao diện: thanh máu boss, huy hiệu VIP, chữ HẠ BOSS
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(W * 0.52, H * 0.06, W * 0.44, H * 0.07); g.fillStyle = '#e02a2a'; g.fillRect(W * 0.53, H * 0.075, W * 0.42 * (o.boss ?? 0.35), H * 0.04);
  rr(g, W * 0.04, H * 0.05, W * 0.18, H * 0.1, 10); g.fillStyle = '#f0c030'; g.fill(); g.fillStyle = '#5a1a00'; fit(g, 'VIP', '900', W * 0.15, H * 0.08); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VIP', W * 0.13, H * 0.1);
  if (o.win) { g.fillStyle = '#ffe14a'; g.strokeStyle = '#5a1a00'; g.lineWidth = 6; fit(g, 'HẠ BOSS!', '900', W * 0.7, H * 0.16); g.strokeText('HẠ BOSS!', W / 2, H * 0.3); g.fillText('HẠ BOSS!', W / 2, H * 0.3); }
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, H * 0.9, W, H * 0.1); for (let i = 0; i < 6; i++) { g.fillStyle = ['#c84a3a', '#3a7ac8', '#4aa84a', '#c8a03a', '#8a4ac8', '#888'][i]; g.fillRect(W * (0.25 + i * 0.09), H * 0.915, W * 0.07, H * 0.07); }
};
export function manHinhGame(o = {}) { const w = o.w || 0.4, h = o.h || 0.3, t = canvasTex(640, 480, (g, W, H, q = o) => drawGame(g, W, H, q)); const g = grp(card(w, h, t, { glow: true })); g.update = (q) => redraw(t, { ...o, ...q }); return g; }
// màn hình đăng nhập: SAI MẬT KHẨU (đỏ). o.pix 0..1: nhân vật giáp vàng phía sau vỡ thành điểm ảnh
const drawLogin = (g, W, H, o) => {
  g.fillStyle = '#1a2a48'; g.fillRect(0, 0, W, H); const pix = o.pix ?? 0;
  if (o.hero !== false) { const hx = W * 0.22, hy = H * 0.55; for (let i = 0; i < 260; i++) { const a = (i * 2.39996) % 6.283, r = Math.sqrt(i / 260); let x = hx + Math.cos(a) * r * W * 0.07, y = hy + Math.sin(a) * r * H * 0.2; x += pix * (Math.sin(i * 7.1) * W * 0.25); y -= pix * (0.5 + 0.5 * Math.cos(i * 3.3)) * H * 0.45; g.globalAlpha = 1 - pix * 0.7; g.fillStyle = i % 4 ? '#e8b830' : '#ffe9a0'; g.fillRect(x, y, 9, 9); } g.globalAlpha = 1; }
  rr(g, W * 0.42, H * 0.18, W * 0.52, H * 0.64, 14); g.fillStyle = '#e8eef6'; g.fill(); g.fillStyle = '#3a5a8a'; g.fillRect(W * 0.42, H * 0.18, W * 0.52, H * 0.09);
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; fit(g, 'ĐĂNG NHẬP', '800', W * 0.4, H * 0.06); g.fillText('ĐĂNG NHẬP', W * 0.45, H * 0.225);
  for (const [k, y] of [['Tài khoản', 0.36], ['Mật khẩu', 0.5]]) { g.fillStyle = '#3a4a60'; fit(g, k, '700', W * 0.2, H * 0.045); g.fillText(k, W * 0.45, H * y - H * 0.045); g.fillStyle = '#fff'; g.fillRect(W * 0.45, H * y, W * 0.46, H * 0.07); g.strokeStyle = '#9aaac0'; g.strokeRect(W * 0.45, H * y, W * 0.46, H * 0.07); }
  g.fillStyle = '#2a3a50'; fit(g, '••••••••', '900', W * 0.3, H * 0.06); g.fillText('••••••••', W * 0.47, H * 0.535);
  rr(g, W * 0.44, H * 0.64, W * 0.48, H * 0.13, 10); g.fillStyle = '#d42a2a'; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; fit(g, '⚠ SAI MẬT KHẨU!', '900', W * 0.44, H * 0.08); g.fillText('⚠ SAI MẬT KHẨU!', W * 0.68, H * 0.705);
};
export function manHinhSaiMK(o = {}) { const w = o.w || 0.4, h = o.h || 0.3, t = canvasTex(640, 480, (g, W, H, q = o) => drawLogin(g, W, H, q)); const g = grp(card(w, h, t, { glow: true })); g.update = (q) => redraw(t, { ...o, ...q }); return g; }
// khung chat máy tính 2006 (không tên ứng dụng thật): cùng bố cục mỗi lần, chỉ đổi dòng. o.lines [[ai, chữ], ...], o.title
const drawChat = (g, W, H, o) => {
  g.fillStyle = '#eef3fa'; g.fillRect(0, 0, W, H); const hd = g.createLinearGradient(0, 0, 0, H * 0.1); hd.addColorStop(0, '#6a9ad8'); hd.addColorStop(1, '#3a6ab0'); g.fillStyle = hd; g.fillRect(0, 0, W, H * 0.1);
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; fit(g, o.title || 'Trò chuyện', '800', W * 0.7, H * 0.055); g.fillText(o.title || 'Trò chuyện', W * 0.04, H * 0.05);
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#e85a4a', '#e8c04a', '#5ac85a'][i]; g.beginPath(); g.arc(W * (0.84 + i * 0.055), H * 0.05, H * 0.022, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.fillRect(W * 0.03, H * 0.13, W * 0.94, H * 0.6); g.strokeStyle = '#9ab0cc'; g.strokeRect(W * 0.03, H * 0.13, W * 0.94, H * 0.6);
  (o.lines || [['BAN', 'mai ra net ko?'], ['ban_lop', 'ok 2h nhé'], ['BAN', 'mang tiền nhé :D']]).forEach(([who, s], i) => { const y = H * (0.2 + i * 0.13); g.fillStyle = who === 'BAN' ? '#c83a3a' : '#2a5ac8'; fit(g, who + ':', '800', W * 0.25, H * 0.05); g.fillText(who + ':', W * 0.06, y); const x = W * 0.06 + g.measureText(who + ': ').width; g.fillStyle = '#1a1a22'; fit(g, s, '600', W * 0.9 - x, H * 0.05); g.fillText(s, x, y); });
  g.fillStyle = '#ffffff'; g.fillRect(W * 0.03, H * 0.77, W * 0.72, H * 0.18); g.strokeRect(W * 0.03, H * 0.77, W * 0.72, H * 0.18);
  rr(g, W * 0.78, H * 0.79, W * 0.19, H * 0.13, 8); g.fillStyle = '#4a7ac0'; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; fit(g, 'Gửi', '800', W * 0.15, H * 0.06); g.fillText('Gửi', W * 0.875, H * 0.855);
  g.fillStyle = '#f2c230'; g.beginPath(); g.arc(W * 0.08, H * 0.86, H * 0.04, 0, 7); g.fill(); g.fillStyle = '#5a3a10'; g.fillRect(W * 0.07, H * 0.85, 4, 4); g.fillRect(W * 0.085, H * 0.85, 4, 4);
};
export function khungChat(o = {}) { const w = o.w || 0.4, h = o.h || 0.3, t = canvasTex(640, 480, (g, W, H, q = o) => drawChat(g, W, H, q)); const g = grp(card(w, h, t, { glow: true })); g.update = (q) => redraw(t, { ...o, ...q }); return g; }

// ============================================================ bảng câu hỏi + gạch đỏ (sân khấu tím)
// bangCau({ n: 1..3, text, strikes }) — tấm bảng khung gỗ, chữ CÂU n, lời bố nói, gạch đỏ cộng dồn. g.update({ strikes, text })
const drawBoard = (g, W, H, o) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a4a2a'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22);
  g.fillStyle = '#6a2a8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, `CÂU ${o.n || 1}`, '900', W * 0.6, H * 0.17); g.fillText(`CÂU ${o.n || 1}`, W / 2, H * 0.17);
  g.fillStyle = '#2a2230'; const words = (o.text || '“Hồi bé bố ngoan lắm.”').split(' '), lines = []; let cur = ''; g.font = `800 ${H * 0.095}px Nunito, Arial`; for (const w of words) { const s = cur ? cur + ' ' + w : w; if (g.measureText(s).width > W * 0.82 && cur) { lines.push(cur); cur = w; } else cur = s; } lines.push(cur);
  lines.slice(0, 3).forEach((s, i) => g.fillText(s, W / 2, H * (0.42 + i * 0.12)));
  const n = o.strikes || 0; g.strokeStyle = '#e0242a'; g.lineCap = 'round'; g.lineWidth = H * 0.035;
  for (let i = 0; i < n; i++) { const grp5 = Math.floor(i / 5), k = i % 5, x0 = W * 0.12 + grp5 * W * 0.2; g.beginPath(); if (k < 4) { g.moveTo(x0 + k * W * 0.035, H * 0.74); g.lineTo(x0 + k * W * 0.035 + 6, H * 0.9); } else { g.moveTo(x0 - W * 0.02, H * 0.88); g.lineTo(x0 + W * 0.13, H * 0.76); } g.stroke(); }
};
export function bangCau(o = {}) { const w = o.w || 1.2, h = o.h || 0.8, t = canvasTex(900, 600, (g, W, H, q = o) => drawBoard(g, W, H, q)); const face = card(w, h, t); face.position.y = h / 2; const back = box(w + 0.02, h + 0.02, 0.03, M('#5a3a22'), 0, h / 2, -0.02); const g = grp(face, back); g.update = (q) => redraw(t, { ...o, ...q }); return g; }
// gạch đỏ rời (tự sáng) n vạch theo nhóm năm; dùng tràn khung hoặc chiếu từ đồng hồ. Cao ~0,2 m
export function gachDo(n = 3, o = {}) { const g = grp(), m = G(o.c || '#ff2a2a', 1.4); for (let i = 0; i < n; i++) { const grp5 = Math.floor(i / 5), k = i % 5, q = box(0.018, 0.2, 0.006, m, grp5 * 0.22 + (k < 4 ? k * 0.04 : 0.06), 0.1, 0); if (k === 4) { q.rotation.z = 1.2; q.scale.y = 1.15; } g.add(q); } return g; }

// ============================================================ vầng hào quang giả "bố ngoan": vòng vàng trên que thép cong.
// o.tilt (rad), g.update(broken 0..1): vỡ ba mảnh, rơi xuống. Đặt trên đỉnh đầu (wearHead + lên ~0,32 m)
export function haoQuang(o = {}) {
  const g = grp(), R = o.r || 0.17, gold = G('#ffd84a', 1.35), pieces = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(), a = mesh(new THREE.TorusGeometry(R, 0.016, 10, 30, Math.PI * 2 / 3 - 0.04), gold); a.rotation.z = i * Math.PI * 2 / 3; p.add(a); p.rotation.x = Math.PI / 2; p.userData.i = i; pieces.push(p); g.add(p); }
  const halo = mesh(new THREE.TorusGeometry(R, 0.05, 8, 30), new THREE.MeshBasicMaterial({ color: '#ffe680', transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.rotation.x = Math.PI / 2; g.add(halo);
  const wire = rod([0, 0, -R], [0, -0.06, -R - 0.08], 0.005, M('#8a8a90', { metalness: 0.8 })); const w2 = rod([0, -0.06, -R - 0.08], [0, -0.3, -R - 0.06], 0.005, M('#8a8a90', { metalness: 0.8 })); if (o.wire !== false) g.add(wire, w2);
  g.rotation.z = o.tilt ?? 0.18;
  g.update = (k) => { halo.material.opacity = 0.22 * (1 - k); pieces.forEach((p, i) => { const a = i * 2.1 + 0.5; p.position.set(Math.cos(a) * k * 0.16, -k * k * 0.5, Math.sin(a) * k * 0.16); p.rotation.set(Math.PI / 2 + k * (i - 1) * 1.4, k * i, k * 0.8); }); };
  g.update(o.broken || 0); return g;
}

// ============================================================ đồ phụ tưởng tượng
export function thamDo(o = {}) { const L = o.len || 3, W = o.w || 0.9, red = M('#b0182a', { roughness: 0.95 }), gold = M('#d8b040', { metalness: 0.5, roughness: 0.4 }); const g = grp(box(W, 0.012, L, red, 0, 0.006, L / 2)); for (const s of [-1, 1]) g.add(box(0.03, 0.014, L, gold, s * (W / 2 - 0.05), 0.007, L / 2)); for (const z of [0.2, L - 0.2]) for (const s of [-1, 1]) { g.add(cyl(0.025, 0.04, 0.9, gold, s * (W / 2 + 0.2), 0.45, z, 12), sph(0.045, gold, s * (W / 2 + 0.2), 0.92, z)); } return g; }
// khung ảnh gia đình: bố và con cùng tóc đen rẽ ngôi lệch. đứng trên bàn (chân chống sau)
export function khungAnh(o = {}) { const w = o.w || 0.22, h = o.h || 0.17, t = canvasTex(440, 340, (g, W, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#bfe0f0'); s.addColorStop(1, '#f2e2c0'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = '#8cbf78'; g.fillRect(0, H * 0.75, W, H);
    const kid = (x, k, shirt) => { const y = H * 0.98; g.fillStyle = shirt; g.beginPath(); g.ellipse(x, y, 60 * k, 95 * k, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y - 135 * k, 52 * k, 0, 7); g.fill(); g.strokeStyle = '#1a1a1e'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.moveTo(x - 54 * k, y - 130 * k); g.quadraticCurveTo(x - 50 * k, y - 196 * k, x + 8 * k, y - 190 * k); g.quadraticCurveTo(x + 58 * k, y - 180 * k, x + 54 * k, y - 125 * k); g.quadraticCurveTo(x + 20 * k, y - 170 * k, x - 20 * k, y - 160 * k); g.quadraticCurveTo(x - 40 * k, y - 150 * k, x - 54 * k, y - 130 * k); g.fill(); g.fillRect(x - 20 * k, y - 140 * k, 6 * k, 10 * k); g.fillRect(x + 14 * k, y - 140 * k, 6 * k, 10 * k); g.strokeStyle = '#1a1a1e'; g.beginPath(); g.arc(x, y - 118 * k, 14 * k, 0.3, Math.PI - 0.3); g.stroke(); };
    kid(W * 0.36, 1.05, '#e8eef4'); kid(W * 0.68, 0.72, '#f4f4f8'); });
  const g = grp(box(w + 0.03, h + 0.03, 0.015, M('#6a4426'), 0, (h + 0.03) / 2, 0)); const p = card(w, h, t); p.position.set(0, (h + 0.03) / 2, 0.009); g.add(p); const leg = box(0.02, h * 0.8, 0.01, M('#5a3a20'), 0, h * 0.4, -0.06); leg.rotation.x = 0.4; g.add(leg); g.rotation.x = -0.12; return g; }
// thanh máu kiểu game (tự sáng): g.update(k 0..1), dưới 0,25 chuyển đỏ nhấp nháy
export function thanhMau(o = {}) { const w = o.w || 0.6, h = o.h || 0.08, g = grp(box(w + 0.03, h + 0.03, 0.01, G('#121218', 1), 0, 0, -0.006)); const fill = box(w, h, 0.012, G('#3ad85a', 1.3), 0, 0, 0); g.add(fill); const lab = card(0.12, 0.08, canvasTex(128, 80, (c, W, H) => { c.fillStyle = '#fff'; c.font = '900 56px Nunito, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HP', W / 2, H / 2); }), { glow: true }); lab.position.set(-w / 2 - 0.09, 0, 0); g.add(lab);
  g.update = (k, t = 0) => { k = Math.max(0.001, Math.min(1, k)); fill.scale.x = k; fill.position.x = -w / 2 + w * k / 2; fill.material.color.set(k < 0.25 ? '#ff2a2a' : k < 0.5 ? '#ffc02a' : '#3ad85a').multiplyScalar(k < 0.25 ? 1 + 0.5 * Math.sin(t * 20) : 1.3); }; g.update(o.k ?? 0.15); return g; }
// giọt nước mắt (bóng, xanh nhạt), cao ~4 cm
export function nuocMat(o = {}) { const m = M('#bfe8ff', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: '#3a7aa0', emissiveIntensity: 0.3 }), s = o.s || 1; const g = grp(sph(0.015 * s, m, 0, 0.015 * s, 0), mesh(new THREE.ConeGeometry(0.0146 * s, 0.03 * s, 16), m, 0, 0.038 * s, 0)); return g; }

// ============================================================ máy tính mới (tương lai): hai màn hình viền mỏng, bàn phím, chuột, thùng máy đèn cyan nhạt
export function mayTinhMoi(o = {}) {
  const g = grp(), blk = M('#1c1e24', { roughness: 0.4 }), steel = M('#9aa0a8', { metalness: 0.7, roughness: 0.3 });
  const code = (seed) => canvasTex(512, 300, (c, W, H) => { let r = seed; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); c.fillStyle = '#161b28'; c.fillRect(0, 0, W, H); c.fillStyle = '#222a3c'; c.fillRect(0, 0, W * 0.18, H); for (let y = 24; y < H - 10; y += 16) { let x = W * 0.21 + (R() < 0.4 ? 22 : 0); for (let k = 0; k < 2 + R() * 4; k++) { const w = 14 + R() * 70; c.fillStyle = ['#7fc8ff', '#ffcf6a', '#c792ea', '#9ad48a', '#e8e4d8'][(R() * 5) | 0]; c.fillRect(x, y, w, 6); x += w + 8; if (x > W - 30) break; } } });
  for (const s of [-1, 1]) { const m = new THREE.Group(); m.add(box(0.56, 0.33, 0.02, blk, 0, 0.36, 0)); const sc = card(0.545, 0.315, code(s > 0 ? 7 : 31), { glow: true, k: 1.05 }); sc.position.set(0, 0.36, 0.011); m.add(sc); m.add(box(0.04, 0.2, 0.03, steel, 0, 0.12, -0.04), box(0.2, 0.012, 0.16, steel, 0, 0.006, -0.03)); m.position.x = s * 0.3; m.rotation.y = -s * 0.18; g.add(m); }
  g.add(box(0.44, 0.018, 0.14, M('#2a2c34'), 0, 0.009, 0.28)); for (let i = 0; i < 4; i++) g.add(box(0.4, 0.004, 0.022, M('#3a3e48'), 0, 0.02, 0.23 + i * 0.03));
  g.add(sph(0.03, blk, 0.33, 0.015, 0.3, 1, 0.5, 1.5), box(0.2, 0.42, 0.4, blk, 0.75, -0.76 + 0.21, -0.05)); g.add(box(0.005, 0.36, 0.006, G('#36e0ff', 1.2), 0.65, -0.76 + 0.21, 0.15)); return g;
}

// ============================================================ tiền 50.000: chỉ ghi số, màu nâu tím đỏ (không chân dung, không chữ khác)
const noteTex = () => canvasTex(600, 288, (c, W, H) => { const s = c.createLinearGradient(0, 0, W, H); s.addColorStop(0, '#7a3a52'); s.addColorStop(0.5, '#a04a46'); s.addColorStop(1, '#6a3060'); c.fillStyle = s; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,220,200,.35)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.ellipse(W * 0.5, H * 0.5, W * 0.05 + i * 9, H * 0.08 + i * 4, 0, 0, 7); c.stroke(); }
  c.strokeStyle = '#f0d0b8'; c.lineWidth = 8; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = 'rgba(255,235,220,.25)'; c.beginPath(); c.arc(W * 0.24, H * 0.5, H * 0.3, 0, 7); c.fill();
  c.fillStyle = '#fff2e4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Nunito, Arial'; c.fillText('50.000', W * 0.62, H * 0.52); c.font = '900 40px Nunito, Arial'; c.fillText('50000', W * 0.17, H * 0.2); c.fillText('50000', W * 0.83, H * 0.82); });
let NOTE; export function tien50k(o = {}) { NOTE = NOTE || noteTex(); const q = card(0.15, 0.072, NOTE); q.rotation.x = -Math.PI / 2; const g = grp(q); q.position.y = 0.001; return g; }
// xấp tiền: n tờ chồng, o.fan 0..1 xoè ra (đếm tiền). g.update(fan, flick 0..1: tờ trên cùng lật sang)
export function xapTien(n = 6, o = {}) { const g = grp(), notes = []; for (let i = 0; i < n; i++) { const t = tien50k(); g.add(t); notes.push(t); }
  g.update = (fan = 0, flick = 0) => notes.forEach((t, i) => { const k = i / Math.max(1, n - 1); t.position.set(0, i * 0.0015, 0); t.rotation.set(0, (k - 0.5) * fan * 0.9, 0); if (i === n - 1 && flick) { t.rotation.z = flick * 2.4; t.position.x = -flick * 0.03; t.position.y += flick * 0.03; } }); g.update(o.fan || 0); return g; }

// ============================================================ thẻ nạp (thẻ cào tự vẽ, không nhãn thật) 8,5 x 5,4 cm. o.scratched: hiện dãy số
export function theNap(o = {}) { const t = canvasTex(510, 324, (c, W, H) => { const s = c.createLinearGradient(0, 0, W, 0); s.addColorStop(0, '#1f6ab0'); s.addColorStop(1, '#3ac0d8'); c.fillStyle = s; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '900 46px Nunito, Arial'; c.fillText('THẺ NẠP', 26, 52); c.font = '900 64px Nunito, Arial'; c.fillStyle = '#ffe14a'; c.fillText('50.000', 26, 130);
    c.fillStyle = '#c8ccd4'; c.fillRect(26, 200, W - 52, 70); if (o.scratched) { c.fillStyle = '#e8ecf0'; c.fillRect(26, 200, W * 0.6, 70); c.fillStyle = '#222'; c.font = '800 40px monospace'; c.fillText('4821 0937 5512', 36, 236); } else { c.fillStyle = '#9aa0a8'; c.font = '800 30px Nunito, Arial'; c.fillText('CÀO NHẸ ĐỂ LẤY MÃ', 50, 236); } });
  const q = card(0.085, 0.054, t); q.rotation.x = -Math.PI / 2; q.position.y = 0.001; return grp(q); }

// ============================================================ học sinh 2006
// cặp sách học sinh: hộp nhựa giả da xanh than, nắp gập viền đỏ, hai khoá bấm, quai đeo sau, quai xách trên. Cao 0,36 m
export function capSach(o = {}) { const body = M(o.color || '#1f3f7a', { roughness: 0.5 }), trim = M(o.trim || '#b02a2a'), steel = M('#c8ccd4', { metalness: 0.8, roughness: 0.3 }); const g = grp(box(0.32, 0.36, 0.12, body, 0, 0.18, 0), box(0.33, 0.2, 0.01, M(o.flap || '#2a5096'), 0, 0.26, 0.065), box(0.33, 0.012, 0.012, trim, 0, 0.16, 0.07));
  for (const s of [-1, 1]) { g.add(box(0.04, 0.035, 0.012, steel, s * 0.08, 0.17, 0.073)); g.add(box(0.035, 0.34, 0.012, M('#1a1a22'), s * 0.09, 0.2, -0.066)); }
  const h = mesh(new THREE.TorusGeometry(0.05, 0.01, 8, 16, Math.PI), M('#1a1a22'), 0, 0.36, 0); g.add(h); return g; }
// trống trường: trống da to, thân gỗ son đỏ, treo ngang trên giá gỗ; mặt trống quay +z. g.drum, g.update(t, hit) rung khi đánh
export function trongTruong(o = {}) { const R = o.r || 0.42, L = o.len || 0.7, wood = M('#7a2a1a', { roughness: 0.45 }), skin = M('#e8d2a0', { roughness: 0.8 }), frame = M('#6a4a2a', { roughness: 0.8 });
  const d = new THREE.Group(), body = lathe([[R * 0.9, -L / 2], [R, -L / 4], [R * 1.06, 0], [R, L / 4], [R * 0.9, L / 2]], wood); body.rotation.x = Math.PI / 2; d.add(body);
  for (const s of [-1, 1]) { const f = cyl(R * 0.9, R * 0.9, 0.01, skin, 0, 0, s * L / 2, 40); f.rotation.x = Math.PI / 2; d.add(f); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; d.add(sph(0.012, M('#c8a050', { metalness: 0.6 }), Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, s * (L / 2 - 0.02))); } }
  d.position.y = 1.05; const g = grp(d); g.drum = d;
  for (const s of [-1, 1]) { g.add(box(0.08, 1.5, 0.08, frame, s * (R + 0.12), 0.75, 0), box(0.5, 0.06, 0.08, frame, s * (R + 0.12), 0.03, 0)); } g.add(box(2 * R + 0.32, 0.08, 0.08, frame, 0, 1.48, 0)); for (const s of [-1, 1]) g.add(rod([s * R * 0.6, 1.45, 0], [s * R * 0.5, 1.05 + R * 0.8, 0], 0.012, M('#3a3028')));
  g.update = (t, hit = -9) => { const k = Math.max(0, 1 - (t - hit) * 3); d.position.y = 1.05 + (t > hit ? Math.sin((t - hit) * 50) * 0.008 * k : 0); }; return g; }
export function duiTrong() { return grp(cyl(0.022, 0.026, 0.5, M('#a87a4a'), 0, 0, 0, 10), sph(0.04, M('#6a4a2a'), 0, 0.26, 0)); }   // dùi trống: cầm ở y -0.2
// cụm đồ ăn vặt / thuốc nhà
export function keoBeDoi(o = {}) { const tan = M('#c88a3a', { roughness: 0.4 }), nut = M('#f0d8a8'); const half = (s) => { const h = new THREE.Group(); h.add(box(0.035, 0.012, 0.025, tan, s * 0.0175, 0.006, 0)); for (let i = 0; i < 4; i++) h.add(sph(0.004, nut, s * (0.006 + i * 0.008), 0.012, (i % 2 - 0.5) * 0.01, 1, 0.6, 1)); return h; };
  const a = half(-1), b = half(1), g = grp(a, b); g.update = (k) => { a.position.x = -k * 0.02; b.position.x = k * 0.02; a.rotation.z = k * 0.25; b.rotation.z = -k * 0.25; }; g.update(o.split || 0); g.scale.setScalar(o.s || 1.6); return g; }   // kẹo lạc thanh, bẻ đôi; s 1.6 = đọc được trong tay
export function dauGio(o = {}) { const glass = M('#5ac88a', { roughness: 0.1, transparent: true, opacity: 0.8, emissive: '#1a6a3a', emissiveIntensity: 0.25 }), lab = canvasTex(200, 100, (c, W, H) => { c.fillStyle = '#f4f0e0'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a7a3a'; c.font = '900 34px Nunito, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DẦU GIÓ', W / 2, H / 2); });
  const g = grp(cyl(0.014, 0.014, 0.045, glass, 0, 0.0225, 0), cyl(0.008, 0.008, 0.01, glass, 0, 0.05, 0), cyl(0.011, 0.011, 0.016, M('#f4f4f4'), 0, 0.062, 0)); const l = mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.022, 24, 1, true), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.7 }), 0, 0.022, 0); g.add(l); g.scale.setScalar(o.s || 1.5); return g; }
// cốc trà đá: cốc thuỷ tinh khía dọc (cốc vại kiểu quán vỉa hè) nước trà vàng nâu, đá viên. g.update(level 0..1, iceUp 0..1)
export function cocTraDa(o = {}) { const g = grp(), glass = new THREE.MeshPhysicalMaterial({ color: '#d8f0e0', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.4, thickness: 0.01 }); const c = mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.12, 12, 1, true), glass, 0, 0.06, 0); c.castShadow = false; g.add(c, cyl(0.034, 0.034, 0.006, glass, 0, 0.003, 0, 12));
  const tea = cyl(0.037, 0.032, 1, M('#c8781a', { roughness: 0.15, transparent: true, opacity: 0.82 }), 0, 0, 0, 12); g.add(tea); const ice = []; for (let i = 0; i < 4; i++) { const q = box(0.022, 0.022, 0.022, M('#f4fbff', { roughness: 0.1, transparent: true, opacity: 0.75 }), 0, 0, 0); q.rotation.set(i, i * 2, i * 0.5); ice.push(q); g.add(q); }
  g.update = (lv = 0.8, up = 0) => { const h = Math.max(0.004, lv * 0.11); tea.scale.y = h; tea.position.y = 0.006 + h / 2; tea.visible = lv > 0.02; ice.forEach((q, i) => { const base = 0.006 + h - 0.008 - (i % 2) * 0.014, air = 0.18 + i * 0.05; q.position.set(Math.cos(i * 1.7) * 0.016, base + (1 - up) * 0 + up * 0 + (o.fly ? (1 - up) * air : 0), Math.sin(i * 1.7) * 0.016); }); }; g.update(o.level ?? 0.8, 1); return g; }

// ============================================================ phố 2006
// xe nước mía: tủ kính chở cây mía, máy ép hai trục và vô lăng quay, thùng đá, biển giá. Mặt trước +z, dài theo x. g.update(t) quay máy ép
export function xeNuocMia(o = {}) { const g = grp(), blue = M('#2a6ab0', { roughness: 0.45 }), steel = M('#c8ccd4', { metalness: 0.8, roughness: 0.3 }), cane = M('#7a8a3a'), glassM = new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.25, roughness: 0.05 });
  g.add(box(1.4, 0.7, 0.62, blue, 0, 0.65, 0), box(1.42, 0.03, 0.64, steel, 0, 1.01, 0)); for (const s of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 24), M('#1a1a1e'), s * 0.45, 0.24, 0.33); g.add(w); g.add(box(0.04, 0.3, 0.04, steel, -s * 0.66, 0.15, -0.25)); }
  g.add(box(0.6, 0.42, 0.5, glassM, -0.38, 1.24, 0)); for (let i = 0; i < 8; i++) { const q = cyl(0.016, 0.016, 0.56, cane, -0.6 + i * 0.06, 1.28, 0, 8); q.rotation.z = Math.PI / 2 - 0.05; q.rotation.y = 1.4; g.add(q); }
  const press = new THREE.Group(); press.position.set(0.32, 1.2, 0); press.add(box(0.36, 0.3, 0.3, steel, 0, 0, 0)); for (const y of [-0.04, 0.06]) { const r = cyl(0.05, 0.05, 0.32, M('#8a8a90', { metalness: 0.8 }), 0, y, 0.0); r.rotation.x = Math.PI / 2; press.add(r); }
  const wheel = new THREE.Group(); wheel.position.set(0.24, 0, 0); wheel.rotation.z = Math.PI / 2; wheel.add(mesh(new THREE.TorusGeometry(0.2, 0.015, 8, 28), M('#3a3a40', { metalness: 0.6 }))); for (let i = 0; i < 4; i++) { const sp = box(0.4, 0.015, 0.015, steel, 0, 0, 0); sp.rotation.z = i * Math.PI / 4; wheel.add(sp); } press.add(wheel); wheel.rotation.order = 'ZYX'; g.add(press);
  g.add(box(0.36, 0.26, 0.3, M('#f4f4f0'), 0.5, 1.15, 0.02).translateX(-0.02)); g.add(cyl(0.04, 0.035, 0.1, M('#d8f0e0', { transparent: true, opacity: 0.5 }), 0.15, 1.08, 0.24, 12));
  const sign = card(0.9, 0.3, canvasTex(600, 200, (c, W, H) => { c.fillStyle = '#ffe24a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c82a2a'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#c82a2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px Nunito, Arial'; c.fillText('NƯỚC MÍA', W / 2, H * 0.4); c.fillStyle = '#1a3a8a'; c.font = '800 46px Nunito, Arial'; c.fillText('2.000đ / cốc', W / 2, H * 0.78); }));
  sign.position.set(0, 0.68, 0.315); g.add(sign); g.add(box(0.03, 0.9, 0.03, steel, -0.68, 1.5, 0.28), box(0.03, 0.9, 0.03, steel, 0.68, 1.5, 0.28)); const top = box(1.5, 0.02, 0.8, M('#3a8ad0', { side: THREE.DoubleSide }), 0, 1.95, 0.1); g.add(top);
  g.wheel = wheel; g.update = (t) => { wheel.rotation.x = t * 3; press.children[1].rotation.y = t * 6; press.children[2].rotation.y = -t * 6; }; return g; }
// con gà ta: lông nâu cam, đuôi xanh đen, mào đỏ. Mặt trước +z, cao ~0,45 m. g.update(t, walk 0..1) mổ và gật
export function conGa(o = {}) { const brown = M(o.color || '#b8602a', { roughness: 0.8 }), dark = M('#1e3a2a', { roughness: 0.5 }), red = M('#d82a2a'), yel = M('#e8b02a'); const g = grp(), body = new THREE.Group(); g.add(body);
  body.add(sph(0.13, brown, 0, 0.27, 0, 0.9, 0.85, 1.25), sph(0.1, M('#a8501e'), 0, 0.24, 0.08)); for (let i = 0; i < 5; i++) { const f = mesh(new THREE.ConeGeometry(0.03, 0.22, 8), dark, 0, 0.36 + i * 0.012, -0.17); f.rotation.x = -0.6 - i * 0.18; f.rotation.z = (i - 2) * 0.12; body.add(f); }
  const head = new THREE.Group(); head.position.set(0, 0.4, 0.13); head.add(sph(0.055, brown, 0, 0, 0), sph(0.06, M('#c8702a'), 0, -0.07, -0.02, 0.8, 1.2, 0.8)); for (let i = 0; i < 3; i++) head.add(sph(0.018, red, 0, 0.055 + (i === 1 ? 0.01 : 0), -0.02 + i * 0.022)); const beak = mesh(new THREE.ConeGeometry(0.014, 0.04, 8), yel, 0, -0.005, 0.065); beak.rotation.x = Math.PI / 2; head.add(beak, sph(0.012, red, 0, -0.035, 0.045, 1, 1.4, 1)); for (const s of [-1, 1]) head.add(sph(0.009, M('#111'), s * 0.045, 0.012, 0.025)); body.add(head);
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.05, 0.16, 0); l.add(cyl(0.008, 0.008, 0.16, yel, 0, -0.08, 0, 6)); for (const a of [-0.5, 0, 0.5]) { const t = cyl(0.005, 0.005, 0.05, yel, Math.sin(a) * 0.02, -0.16, Math.cos(a) * 0.02, 5); t.rotation.x = Math.PI / 2; t.rotation.z = a; l.add(t); } legs.push(l); g.add(l); }
  g.update = (t, walk = 1) => { const ph = t * 6; legs.forEach((l, i) => { l.rotation.x = walk * 0.4 * Math.sin(ph + i * Math.PI); }); head.position.z = 0.13 + 0.03 * Math.sin(ph * 0.5 + 1) * walk; const peck = Math.max(0, Math.sin(t * 1.3)) ** 8; head.rotation.x = peck * 1.0; body.rotation.x = peck * 0.25; }; g.update(o.t || 0, 0); return g; }
// mây hình con vịt (trên trời): cụm cầu trắng hơi tự sáng. Mặt nhìn +z, đầu vịt bên +x. Rộng ~6 m ở s 1
export function mayVit(o = {}) { const w = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: o.glow ?? 0.35, transparent: true, opacity: o.opacity ?? 0.95 }), g = grp(); const P = [[0, 0, 1.4, 1.25, 0.8], [-1.3, 0.2, 1.0], [1.1, -0.1, 1.1], [-2.2, 0.7, 0.7], [-0.4, 0.8, 0.9], [0.6, 0.7, 0.8], [2.0, 1.1, 0.8, 1, 1.1], [2.2, 2.0, 0.85], [3.05, 1.85, 0.45, 1.3, 0.5], [-0.6, -0.7, 0.8], [0.9, -0.7, 0.7], [-1.9, -0.3, 0.7]]; for (const [x, y, r, sx = 1, sy = 1] of P) { const q = sph(r, w, x, y, 0, sx, sy, 0.6); q.castShadow = false; g.add(q); } g.scale.setScalar(o.s || 1); return g; }
// đôi dép tổ ong (nhựa trắng, lỗ tổ ong), trái + phải. Dài 0,25 m. o.color
export function depToOng(o = {}) { const c = o.color || '#f0f2ee', hole = canvasTex(128, 256, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(40,60,70,.45)'; for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) { x.beginPath(); const cx = i * 22 + (j % 2) * 11 + 8, cy = j * 16 + 8; for (let k = 0; k < 6; k++) x.lineTo(cx + 6 * Math.cos(k * 1.047), cy + 6 * Math.sin(k * 1.047)); x.fill(); } });
  const m = new THREE.MeshStandardMaterial({ map: hole, roughness: 0.6 }), g = grp(); const one = (s) => { const sh = new THREE.Shape(); sh.absellipse(0, 0, 0.045, 0.125, 0, Math.PI * 2); const sole = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: false }), M(c, { roughness: 0.7 })); sole.rotation.x = -Math.PI / 2; const up = mesh(new THREE.SphereGeometry(0.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.02, 0.04); up.scale.set(1, 0.6, 1.7); const q = new THREE.Group(); q.add(sole, up); q.position.x = s * 0.06; q.rotation.y = s * 0.08; return q; }; g.add(one(-1), one(1)); return g; }

// ============================================================ bếp Việt 2006
// mâm cơm nhôm tròn: bát cơm, đĩa rau muống, đĩa trứng rán, bát canh, đũa. r 0,34 m
export function mamCom(o = {}) { const al = M('#c8ccd0', { metalness: 0.7, roughness: 0.35 }), R = o.r || 0.34, g = grp(lathe([[0, 0], [R, 0], [R, 0.03], [R - 0.012, 0.03], [R - 0.012, 0.008], [0, 0.008]], al, 48)); const bowl = (x, z, fill) => { const b = batComTrung({ egg: false, fill }); b.position.set(x, 0.008, z); g.add(b); };
  bowl(-0.12, 0.12, 'rice'); bowl(0.13, 0.12, 'rice'); bowl(0, -0.15, 'soup'); const dish = (x, z, top) => { g.add(lathe([[0, 0], [0.08, 0.004], [0.1, 0.018]], M('#f4f4f0'), 32).translateX(x).translateZ(z).translateY(0.008)); g.add(top.translateX(x).translateZ(z).translateY(0.016)); };
  const veg = new THREE.Group(); for (let i = 0; i < 14; i++) { const q = cyl(0.006, 0.006, 0.09, M('#3a8a2a'), Math.cos(i) * 0.03, 0.008, Math.sin(i * 1.7) * 0.03, 5); q.rotation.z = Math.PI / 2; q.rotation.y = i; veg.add(q); } dish(-0.14, -0.06, veg); dish(0.15, -0.05, egg());
  for (const s of [-1, 1]) { const ch = cyl(0.0035, 0.0035, 0.24, M('#c89a5a'), 0.02 + s * 0.006, 0.012, 0.26, 6); ch.rotation.z = Math.PI / 2; ch.rotation.y = 0.3; g.add(ch); } return g; }
const egg = () => { const g = new THREE.Group(), sh = new THREE.Shape(); for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2, r = 0.05 * (1 + 0.12 * Math.sin(a * 5)); sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); } const w = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }), M('#fff4dc', { roughness: 0.5 })); w.rotation.x = -Math.PI / 2; const y = sph(0.02, M('#f2a01a', { roughness: 0.3 }), 0.008, 0.008, -0.004, 1, 0.5, 1); g.add(w, y); return g; };
// bát sứ trắng viền xanh: o.fill 'rice' (mặc định) | 'soup' | 'empty', o.egg (trứng rán trên cơm, mặc định có)
export function batComTrung(o = {}) { const g = grp(lathe([[0, 0], [0.03, 0], [0.032, 0.008], [0.06, 0.05], [0.062, 0.056], [0.058, 0.056], [0.027, 0.012], [0, 0.012]], M('#f6f6f2', { roughness: 0.3 }), 32)); g.add(mesh(new THREE.TorusGeometry(0.06, 0.0025, 6, 32), M('#3a5aa0'), 0, 0.054, 0).rotateX(Math.PI / 2));
  const f = o.fill || 'rice'; if (f === 'rice') { g.add(sph(0.055, M('#fbfaf4', { roughness: 0.95 }), 0, 0.045, 0, 1, 0.45, 1)); if (o.egg !== false) { const e = egg(); e.position.y = 0.068; e.rotation.x = -0.15; e.scale.setScalar(0.85); g.add(e); } } else if (f === 'soup') g.add(cyl(0.056, 0.05, 0.004, M('#a8b84a', { roughness: 0.1 }), 0, 0.045, 0)); return g; }
// bếp gas đôi cũ: thân thép tráng men ố rỉ, hai kiềng đen, núm vặn. Rộng 0,7 m, đặt trên mặt bếp (đáy y 0)
export function bepGas(o = {}) { const rust = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#9aa0a4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${120 + i % 40},${60 + i % 20},20,${0.1 + (i % 5) * 0.06})`; c.beginPath(); c.arc((i * 71) % W, (i * 37) % H, 3 + (i % 7) * 2, 0, 7); c.fill(); } });
  const body = new THREE.MeshStandardMaterial({ map: rust, roughness: 0.6, metalness: 0.4 }), blk = M('#18181c', { roughness: 0.7 }), g = grp(box(0.7, 0.1, 0.4, body, 0, 0.05, 0), box(0.7, 0.01, 0.4, M('#2a2a2e'), 0, 0.105, 0));
  for (const s of [-1, 1]) { g.add(cyl(0.05, 0.06, 0.03, blk, s * 0.17, 0.12, 0, 16)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, q = box(0.1, 0.015, 0.012, blk, s * 0.17 + Math.cos(a) * 0.08, 0.14, Math.sin(a) * 0.08); q.rotation.y = -a; g.add(q); } g.add(mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 20), blk, s * 0.17, 0.14, 0).rotateX(Math.PI / 2)); const k = cyl(0.022, 0.022, 0.025, M('#e8e4dc'), s * 0.12, 0.05, 0.21, 12); k.rotation.x = Math.PI / 2; g.add(k); } return g; }
// chảo gang đen có cán gỗ. g.handle = điểm cầm (local)
export function chao(o = {}) { const g = grp(lathe([[0, 0], [0.11, 0.004], [0.14, 0.05], [0.135, 0.05], [0.105, 0.01], [0, 0.01]], M('#2a2a2e', { roughness: 0.5, metalness: 0.4 }), 32)); const h = cyl(0.014, 0.012, 0.2, M('#6a4426'), 0.24, 0.05, 0, 10); h.rotation.z = Math.PI / 2 + 0.15; g.add(h); g.handle = [0.3, 0.06, 0]; return g; }

// ============================================================ biển rời (đặt ở ngã ba / cửa quán)
// bienBang('TRƯỜNG THCS', { sub, bg, fg, w, h, post }) — tôn sơn tay trên cột sắt
export function bienBang(text, o = {}) { const w = o.w || 1.2, h = o.h || 0.5, t = canvasTex(800, Math.round(800 * h / w), (c, W, H) => { c.fillStyle = o.bg || '#1a5a9a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(110,60,30,${0.08 + (i % 4) * 0.05})`; c.beginPath(); c.ellipse((i * 131) % W, i % 2 ? 0 : H, 10 + i % 9 * 3, 8, 0, 0, 7); c.fill(); }
    c.strokeStyle = o.fg || '#fff'; c.lineWidth = H * 0.04; c.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H * 0.88); c.fillStyle = o.fg || '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, text, '900', W * 0.86, H * (o.sub ? 0.4 : 0.55)); c.fillText(text, W / 2, H * (o.sub ? 0.4 : 0.52)); if (o.sub) { fit(c, o.sub, '800', W * 0.8, H * 0.2); c.fillText(o.sub, W / 2, H * 0.76); } });
  const g = grp(), p = card(w, h, t); const H0 = o.post === false ? h / 2 : (o.y || 2.2); p.position.y = H0; g.add(p); if (o.post !== false) g.add(cyl(0.03, 0.03, H0 + h / 2, M('#5a5a60', { metalness: 0.5 }), 0, (H0 + h / 2) / 2, -0.03, 8)); return g; }
export const bienTruong = (o = {}) => bienBang('TRƯỜNG THCS', { sub: '→ 200 m', bg: '#1a5a9a', ...o });
export const bienNet = (o = {}) => bienBang('INTERNET', { sub: 'GAME - CHAT - 3.000đ/giờ', bg: '#c82a2a', fg: '#fff6d0', ...o });

// ============================================================ hiệu ứng (FX). Mỗi hàm thêm vào st.scene và trả { group, update }
// cổng thời gian vòng xanh lá: vòng sáng + đĩa xoáy + tia. update(t, open 0..1). Mặt cổng nhìn +z, tâm ở pos
export function congThoiGian(st, o = {}) { const R = o.r || 0.9, col = new THREE.Color(o.color || '#3aff8a'), g = grp(); g.position.set(...(o.pos || [0, 1.1, 0])); g.rotation.y = o.yaw || 0;
  const ring = mesh(new THREE.TorusGeometry(R, 0.05, 12, 64), G(col, 2.2)); ring.castShadow = false; const ring2 = mesh(new THREE.TorusGeometry(R * 1.04, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 }, c: { value: col } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float t,k; uniform vec3 c; void main(){ float r=length(vU), a=atan(vU.y,vU.x); float s=0.5+0.5*sin(a*5.0+r*14.0-t*6.0); float edge=smoothstep(1.0,0.55,r); float core=smoothstep(0.35,0.0,r); vec3 col=mix(c*0.6, vec3(0.85,1.0,0.9), core); gl_FragColor=vec4(col, (0.15+0.55*s*edge+0.6*core)*k*smoothstep(1.0,0.92,r)); }' }));
  const N = 70, pg = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: col.clone().multiplyScalar(1.6), size: 0.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  g.add(ring, ring2, disc, pts); st.scene.add(g);
  const update = (t, open = 1) => { g.scale.setScalar(Math.max(0.001, open)); disc.material.uniforms.t.value = t; disc.material.uniforms.k.value = open; ring.rotation.z = t * 0.6; for (let i = 0; i < N; i++) { const a = i * 2.39996 + t * (1 + (i % 5) * 0.2), f = ((i * 0.137 + t * 0.4) % 1), r = R * (1 + 0.35 * f); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = (f - 0.5) * 0.3; } pg.attributes.position.needsUpdate = true; pts.material.opacity = open; };
  update(0, 1); return { group: g, update }; }
// tan thành hạt sáng: người mờ dần (setOpacity), hạt cyan bay lên từ thân. update(t) với o.t0, o.dur. Gọi sau pose mỗi khung
const starTex = () => canvasTex(64, 64, (c, W) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, W); c.fillStyle = '#fff'; c.fillRect(30, 4, 4, 56); c.fillRect(4, 30, 56, 4); });
export function tanHatSang(st, ch, o = {}) { const N = o.n || 260, t0 = o.t0 ?? 0, dur = o.dur ?? 1.6, pg = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: starTex(), color: new THREE.Color(o.color || '#7ff0ff').multiplyScalar(1.6), size: o.size || 0.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), pts = new THREE.Points(pg, m); pts.frustumCulled = false; pts.userData.dynamic = true; st.scene.add(pts);
  const seed = Array.from({ length: N }, (_, i) => [Math.sin(i * 12.9898) * 0.5, ((i * 0.618) % 1), Math.cos(i * 78.233) * 0.5, 0.6 + ((i * 0.377) % 1)]);
  const update = (t) => { const k = THREE.MathUtils.clamp((t - t0) / dur, 0, 1); ch.setOpacity?.(1 - THREE.MathUtils.smoothstep(k, 0.1, 0.85)); ch.updateMatrixWorld(true); const p = ch.position, H = 1.55 * ch.getWorldScale(new THREE.Vector3()).y;
    for (let i = 0; i < N; i++) { const [sx, sy, sz, sp] = seed[i], born = sy * 0.7, a = THREE.MathUtils.clamp((k - born * 0.6) / 0.5, 0, 1); const y = p.y + sy * H * 0.95 + a * a * sp * 1.1, sw = a * 0.35; pos[i * 3] = p.x + sx * 0.32 * (1 + sw) + Math.sin(t * 3 + i) * 0.04 * a; pos[i * 3 + 1] = a > 0 ? y : -99; pos[i * 3 + 2] = p.z + sz * 0.2 * (1 + sw) + Math.cos(t * 3 + i) * 0.04 * a; }
    pg.attributes.position.needsUpdate = true; m.opacity = k < 0.9 ? 1 : (1 - k) * 10; };
  return { group: pts, update }; }
// tua ngược thời gian: lớp phủ trước ống kính (sọc quét, ám cyan, dấu ◀◀, kim đồng hồ quay ngược). update(t, cam, k 0..1)
export function tuaNguoc(st, o = {}) { const icon = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#fff'; for (const x of [0.15, 0.5]) { c.beginPath(); c.moveTo(W * (x + 0.3), H * 0.15); c.lineTo(W * x, H * 0.5); c.lineTo(W * (x + 0.3), H * 0.85); c.fill(); } });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 1 }, icon: { value: icon }, asp: { value: 16 / 9 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy*2.0, 0.0, 1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float t,k,asp; uniform sampler2D icon; void main(){ vec2 u=vU; float band=step(0.93, fract(u.y*3.0 + t*1.7)); float lines=0.5+0.5*sin(u.y*700.0); vec2 c=(u-0.5)*vec2(asp,1.0); float r=length(c), a=atan(c.y,c.x); float sw=smoothstep(0.02,0.0,abs(fract((a+t*4.0)/6.2832)-0.5)-0.49)*smoothstep(0.45,0.2,r)*0.0; float vig=smoothstep(0.35,0.9,r);\n vec2 iu=(u-vec2(0.08,0.82))/vec2(0.16/asp*1.9,0.11); float ic=(iu.x>0.0&&iu.y>0.0&&iu.x<1.0&&iu.y<1.0)?texture2D(icon,iu).a*(0.6+0.4*step(0.5,fract(t*2.0))):0.0;\n vec3 col=vec3(0.25,0.85,1.0); float al=k*(0.10+0.16*band+0.05*lines+0.35*vig+sw); gl_FragColor=vec4(mix(col,vec3(1.0),ic), max(al, ic*k)); }' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); q.frustumCulled = false; q.renderOrder = 999; q.userData.noDepth = q.userData.dynamic = true; st.scene.add(q);
  const update = (t, k = 1) => { mat.uniforms.t.value = t; mat.uniforms.k.value = k; q.visible = k > 0.001; }; return { group: q, update }; }
// bóng roi trên tường: bóng tay cầm roi in mờ lên tường (thay cảnh đánh). o.pos = điểm vai trên tường, o.yaw = hướng tường (pháp tuyến), o.s cỡ
// update(t, swing 0..1): roi vung từ trên xuống
export function bongRoi(st, o = {}) { const t = canvasTex(512, 512, (c, W, H) => { c.filter = 'blur(6px)'; c.fillStyle = '#000'; c.lineCap = 'round'; c.strokeStyle = '#000';
    c.lineWidth = 46; c.beginPath(); c.moveTo(W * 0.5, H * 0.5); c.lineTo(W * 0.5, H * 0.18); c.stroke(); c.beginPath(); c.ellipse(W * 0.5, H * 0.15, 30, 34, 0, 0, 7); c.fill(); c.lineWidth = 9; c.beginPath(); c.moveTo(W * 0.5, H * 0.14); c.quadraticCurveTo(W * 0.56, H * 0.02, W * 0.5 + 6, 0); c.stroke(); });
  const g = grp(), pivot = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); p.position.y = 0; pivot.add(p); g.add(pivot);
  const body = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, W) => { c.filter = 'blur(10px)'; c.fillStyle = '#000'; c.beginPath(); c.ellipse(W / 2, W * 0.62, W * 0.3, W * 0.4, 0, 0, 7); c.fill(); c.beginPath(); c.arc(W * 0.5, W * 0.18, W * 0.14, 0, 7); c.fill(); }), transparent: true, opacity: (o.opacity ?? 0.55) * 0.8, depthWrite: false })); body.scale.set(1, 1.6, 1); body.position.set(-0.35, -0.35, -0.001); if (o.body !== false) g.add(body);
  g.position.set(...(o.pos || [0, 1.5, 0])); g.rotation.y = o.yaw || 0; g.scale.setScalar(o.s || 1); st.scene.add(g);
  const update = (tt, sw = 0) => { pivot.rotation.z = 0.9 - sw * 2.0; }; update(0, 0); return { group: g, update }; }
// hơi thổi: ba vệt cong trắng mờ bay ra trước miệng. update(t)
export function hoiThoi(o = {}) { const g = grp(), m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }); const arcs = [0, 1, 2].map(i => { const a = mesh(new THREE.TorusGeometry(0.03 + i * 0.012, 0.003, 4, 16, 1.6), m.clone()); a.castShadow = false; a.rotation.y = Math.PI / 2; g.add(a); return a; });
  g.update = (t) => arcs.forEach((a, i) => { const f = (t * 1.6 + i / 3) % 1; a.position.z = 0.02 + f * 0.12; a.rotation.x = -0.8; a.material.opacity = 0.85 * (1 - f); }); g.update(0.3); return g; }

// ============================================================ G3 (fix 2026-12-04): đồ game ảo dạng hologram vàng, có khối + viền sáng (đọc rõ ở mọi cỡ)
// Mọi món: mặt trước +z, g.update(...) như ghi. o.s cỡ, o.e độ tự sáng (0.85), o.line độ dày viền (m)
const goldM = (o = {}) => new THREE.MeshStandardMaterial({ color: o.c || '#ffc63a', emissive: o.em || '#ff9a12', emissiveIntensity: o.e ?? 0.55, metalness: 0.65, roughness: 0.28, transparent: true });
const lineM = (o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(o.lc || '#fff1a8').multiplyScalar(1.7), side: THREE.BackSide, toneMapped: false, transparent: true });
// một mảnh vàng có viền: vỏ mặt sau phóng to quanh tâm khối (inverted hull)
function holoPart(geo, o = {}, mat) { const g = new THREE.Group(), m = mesh(geo, mat || goldM(o)); geo.computeBoundingBox(); const b = geo.boundingBox, c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()), w = o.line ?? 0.012;
  const l = new THREE.Mesh(geo, lineM(o)); l.position.copy(c).multiplyScalar(-1); const h = new THREE.Group(); h.add(l); h.position.copy(c); h.scale.set(1 + 2 * w / Math.max(sz.x, 0.01), 1 + 2 * w / Math.max(sz.y, 0.01), 1 + 2 * w / Math.max(sz.z, 0.01)); l.castShadow = false;
  g.add(m, h); g.userData.mats = [m.material, l.material]; return g; }
const fade = (g, a) => g.traverse(q => { if (q.isMesh) { q.material.opacity = a; q.material.depthWrite = a > 0.95; q.visible = a > 0.01; } });
const extr = (pts, d, bev = 0.006) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
const leaf = (L, W) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(W, L * 0.35, W * 0.35, L); s.lineTo(0, L * 1.04); s.lineTo(-W * 0.35, L); s.quadraticCurveTo(-W, L * 0.35, 0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -0.005); return g; };
// bụi vàng lấp lánh quanh món (Points), update(t)
function goldDust(n, R, H, seed = 7) { let a = seed; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647, p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([rnd() * 6.283, R * (0.5 + rnd() * 0.6), rnd() * H, 0.3 + rnd()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: new THREE.Color('#ffe27a').multiplyScalar(1.8), size: 0.018, transparent: true, depthWrite: false, toneMapped: false }));
  pts.userData.update = (t) => { base.forEach(([th, r, y, sp], i) => { const a2 = th + t * sp * 0.8; p[i * 3] = Math.cos(a2) * r; p[i * 3 + 1] = (y + t * 0.12 * sp) % H; p[i * 3 + 2] = Math.sin(a2) * r; }); geo.attributes.position.needsUpdate = true; }; pts.userData.update(0); return pts; }

// bộ giáp vàng tự ráp (game kiếm hiệp tự vẽ, không tên thật): chân giáp, đai + vạt, ngực, giáp vai, bao tay, mũ có chóp. Cao ~1 m ở s 1, đáy y 0.
// g.update(k 0..1): từng mảnh bay vào chỗ theo thứ tự (k 0 trống, 1 đủ bộ, mỗi mảnh khoá vào thì loé sáng). g.pieces[i] = { obj, name }
export function giapHolo(o = {}) {
  const g = grp(), s = o.s || 1, P = [], add = (name, obj, at, from) => { obj.position.set(...at); obj.userData.at = obj.position.clone(); obj.userData.from = new THREE.Vector3(...from); obj.userData.r0 = obj.rotation.clone(); g.add(obj); P.push({ name, obj }); };
  const cylP = (r1, r2, h) => holoPart(new THREE.CylinderGeometry(r1, r2, h, 20, 1, true), o), M2 = (q) => { q.traverse(m => { if (m.isMesh) m.material.side = m.material.side === THREE.BackSide ? THREE.BackSide : THREE.DoubleSide; }); return q; };
  for (const sx of [-1, 1]) { const leg = new THREE.Group(); leg.add(M2(cylP(0.055, 0.045, 0.3)), holoPart(new THREE.SphereGeometry(0.05, 16, 10), o)); leg.children[1].position.y = 0.17; add('chân', leg, [sx * 0.075, 0.2, 0], [sx * 0.6, -0.2, 0.4]); }
  const belt = new THREE.Group(); belt.add(holoPart(new THREE.TorusGeometry(0.13, 0.022, 10, 28), o)); belt.children[0].rotation.x = Math.PI / 2; belt.children[0].scale.set(1, 0.75, 1);
  for (const a of [-0.5, 0, 0.5]) { const t = holoPart(extr([[-0.05, 0], [0.05, 0], [0.045, -0.15], [0, -0.18], [-0.045, -0.15]], 0.012), o); t.position.set(Math.sin(a) * 0.13, -0.01, Math.cos(a) * 0.1); t.rotation.y = a; t.rotation.x = 0.12; belt.add(t); }
  add('đai', belt, [0, 0.5, 0], [0, -0.4, 0.6]);
  const chest = new THREE.Group(), lp = [[0.12, 0], [0.15, 0.06], [0.17, 0.18], [0.16, 0.27], [0.1, 0.32], [0.06, 0.33]];
  const body = M2(holoPart(new THREE.LatheGeometry(lp.map(([x, y]) => new THREE.Vector2(x, y)), 28), o)); body.scale.z = 0.7; chest.add(body);
  const em = holoPart(new THREE.TorusGeometry(0.045, 0.01, 8, 24), { ...o, c: '#fff0b0' }); em.position.set(0, 0.18, 0.12); chest.add(em); const gem = mesh(new THREE.SphereGeometry(0.022, 12, 8), G('#ff3a3a', 1.6)); gem.position.set(0, 0.18, 0.125); chest.add(gem);
  add('ngực', chest, [0, 0.52, 0], [0, 0.3, 0.9]);
  for (const sx of [-1, 1]) { const sh = new THREE.Group(); for (let i = 0; i < 3; i++) { const q = holoPart(new THREE.SphereGeometry(0.09 - i * 0.012, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), o); q.position.y = -i * 0.035; q.position.x = sx * i * 0.012; M2(q); sh.add(q); }
    sh.rotation.z = -sx * 0.5; add('vai', sh, [sx * 0.2, 0.8, 0], [sx * 0.8, 1.0, 0.2]); }
  for (const sx of [-1, 1]) { const br = M2(cylP(0.04, 0.05, 0.16)); br.rotation.z = sx * 0.25; add('bao tay', br, [sx * 0.25, 0.56, 0.02], [sx * 0.9, 0.5, 0.5]); }
  const helm = new THREE.Group(); helm.add(M2(holoPart(new THREE.SphereGeometry(0.1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), o)));
  const brim = holoPart(new THREE.TorusGeometry(0.1, 0.012, 8, 26), o); brim.rotation.x = Math.PI / 2; brim.position.y = 0.015; helm.add(brim);
  const crest = holoPart(extr([[0, 0], [0.03, 0.02], [0.012, 0.16], [0, 0.2], [-0.012, 0.16], [-0.03, 0.02]], 0.014), { ...o, c: '#ffd85a' }); crest.position.y = 0.08; helm.add(crest);
  for (const sx of [-1, 1]) { const w = holoPart(extr([[0, 0], [0.09, 0.05], [0.07, 0.07], [0, 0.03]], 0.01), o); w.position.set(sx * 0.08, 0.05, 0); w.scale.x = sx; helm.add(w); }
  add('mũ', helm, [0, 0.88, 0], [0, 1.6, 0.3]);
  const dust = goldDust(o.dust ?? 60, 0.45, 1.1, 11); g.add(dust); g.scale.setScalar(s); g.pieces = P; const n = P.length;
  g.update = (k = 1, t = 0) => { P.forEach(({ obj }, i) => { const a0 = (i / n) * 0.82, e = Math.min(1, Math.max(0, (k - a0) / 0.18)), q = 1 - (1 - e) ** 3, u = obj.userData;
      obj.position.copy(u.from).lerp(u.at, q); obj.rotation.set(u.r0.x, u.r0.y + (1 - q) * 2.4, u.r0.z); obj.scale.setScalar(0.4 + 0.6 * q); fade(obj, Math.min(1, e * 1.6));
      const flash = e >= 1 ? Math.max(0, 1 - (k - a0 - 0.18) / 0.08) : 0; obj.traverse(m => { if (m.isMesh && m.material.emissive) m.material.emissiveIntensity = (o.e ?? 0.55) + flash * 1.4; }); });
    dust.userData.update(t); dust.material.opacity = Math.min(1, k * 2); };
  g.update(o.k ?? 1); return g; }

// đôi cánh vàng lông vũ (ba hàng lông, có khối và viền). Sải ~1,4 m ở s 1, gốc cánh ở gốc toạ độ (gắn sau lưng ở ngực).
// g.update(t, open 0..1): xoè ra + vỗ nhẹ
export function canhHolo(o = {}) {
  const g = grp(), s = o.s || 1, wings = [];
  for (const sx of [-1, 1]) { const w = new THREE.Group(), arm = holoPart(extr([[0, -0.03], [0.55, 0.12], [0.6, 0.17], [0.52, 0.18], [0, 0.04]], 0.03), o); w.add(arm);
    const rows = [[7, 0.42, 0.075, 0.02, -0.18], [6, 0.26, 0.07, 0.04, -0.08], [5, 0.15, 0.06, 0.06, 0.0]];
    rows.forEach(([n, L, W, dz, y0], r) => { for (let i = 0; i < n; i++) { const f = holoPart(leaf(L, W), { ...o, c: r === 0 ? '#ffd24a' : r === 1 ? '#ffc63a' : '#ffb830', line: 0.008 }); const x = 0.06 + i * (0.56 / n);
      f.position.set(x, 0.1 + x * 0.2 + y0 * 0.2, -dz); f.rotation.z = Math.PI + 0.15 - i * 0.09 - r * 0.05; f.scale.y = 1 + (n - i) * 0.05; w.add(f); } });
    w.scale.x = sx; g.add(w); wings.push(w); }
  const dust = goldDust(o.dust ?? 50, 0.6, 0.9, 5); dust.position.y = -0.3; g.add(dust); g.scale.setScalar(s); g.wings = wings;
  g.update = (t = 0, open = 1) => { const f = Math.sin(t * (o.flap ?? 2.4)) * 0.18 * open; wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (1 - open) * 1.3; w.rotation.z = (i ? 1 : -1) * (f - (1 - open) * 0.6); fade(w, Math.min(1, 0.2 + open)); }); dust.userData.update(t); };
  g.update(0, o.open ?? 1); return g; }

// thanh kiếm vàng (lưỡi có gân giữa, chuôi quấn, đốc kiếm hồng ngọc). Dài ~0,95 m ở s 1, chuôi ở y 0, mũi kiếm +y, mặt lưỡi nhìn +z.
// g.update(t, glow 0..1): lưỡi loé sáng chạy từ chuôi lên mũi
export function kiemHolo(o = {}) {
  const g = grp(), s = o.s || 1, blade = holoPart(extr([[-0.028, 0], [-0.034, 0.5], [-0.02, 0.62], [0, 0.7], [0.02, 0.62], [0.034, 0.5], [0.028, 0]], 0.012, 0.005), { ...o, c: '#fff0b8', em: '#ffb83a', e: 0.9 });
  blade.position.y = 0.2; g.add(blade); const ridge = box(0.008, 0.6, 0.026, G('#ffd860', 1.5), 0, 0.5, 0); g.add(ridge);
  const guard = holoPart(extr([[-0.15, 0.0], [-0.17, 0.04], [-0.04, 0.035], [0, 0.06], [0.04, 0.035], [0.17, 0.04], [0.15, 0.0], [0.04, -0.012], [0, -0.025], [-0.04, -0.012]], 0.04), o); guard.position.y = 0.175; g.add(guard);
  const grip = holoPart(new THREE.CylinderGeometry(0.02, 0.022, 0.17, 14), { ...o, c: '#c8902a', e: 0.5 }); grip.position.y = 0.09; g.add(grip);
  for (let i = 0; i < 5; i++) { const r = mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 16), goldM(o)); r.rotation.x = Math.PI / 2; r.position.y = 0.02 + i * 0.035; g.add(r); }
  const pom = holoPart(new THREE.SphereGeometry(0.03, 14, 10), o); pom.position.y = -0.015; g.add(pom); const ruby = mesh(new THREE.SphereGeometry(0.016, 12, 8), G('#ff2a3a', 1.6), 0, 0.175, 0.03); g.add(ruby);
  const shine = box(0.05, 0.08, 0.03, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), 0, 0.25, 0); g.add(shine);
  const dust = goldDust(o.dust ?? 30, 0.12, 0.9, 3); g.add(dust); g.scale.setScalar(s);
  g.update = (t = 0, glow = 0) => { const y = 0.22 + ((t * 0.9) % 1) * 0.66; shine.position.y = y; shine.material.opacity = glow * Math.sin(Math.PI * ((t * 0.9) % 1)); dust.userData.update(t); };
  g.update(0, 0); return g; }

// ============================================================ G4 (fix 2026-12-04): tiền polymer 50.000 (hồng tím + xanh ngọc, ô cửa sổ trong). Chỉ con số, không chân dung, không chữ khác
const polyTex = () => canvasTex(600, 260, (c, W, H) => { const s = c.createLinearGradient(0, 0, W, 0); s.addColorStop(0, '#3fa8a8'); s.addColorStop(0.22, '#8fc8c0'); s.addColorStop(0.42, '#e690b8'); s.addColorStop(1, '#c4568e'); c.fillStyle = s; c.fillRect(0, 0, W, H);
  c.lineWidth = 1.6; for (let i = 0; i < 26; i++) { c.strokeStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(120,40,90,.22)'; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, H * 0.08 + i * 9 + Math.sin(x * 0.03 + i * 0.6) * 7); c.stroke(); }
  c.strokeStyle = 'rgba(255,240,250,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(W * 0.62, H * 0.5, 20 + i * 8, 14 + i * 5, 0, 0, 7); c.stroke(); }
  c.clearRect(W * 0.06, H * 0.26, W * 0.13, H * 0.48); c.fillStyle = 'rgba(200,235,235,.35)'; c.fillRect(W * 0.06, H * 0.26, W * 0.13, H * 0.48); c.strokeStyle = '#2f7f86'; c.lineWidth = 3; c.strokeRect(W * 0.06, H * 0.26, W * 0.13, H * 0.48);
  c.strokeStyle = '#fbe6f0'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a1a44'; c.font = '900 96px Nunito, Arial'; c.fillText('50.000', W * 0.6 + 3, H * 0.52 + 3); c.fillStyle = '#fff6fb'; c.fillText('50.000', W * 0.6, H * 0.52);
  c.font = '900 34px Nunito, Arial'; c.fillStyle = '#5a1a44'; c.fillText('50000', W * 0.88, H * 0.17); c.fillText('50000', W * 0.33, H * 0.84); });
let POLY; const polyMat = (win) => { POLY = POLY || polyTex(); return new THREE.MeshStandardMaterial({ map: POLY, roughness: 0.35, metalness: 0.05, transparent: !!win, alphaTest: win ? 0.02 : 0 }); };
// tờ hai mặt (mặt sau không bị ngược chữ): mặt trước nhìn +z
const note2 = (geo, win) => { const m = polyMat(win), a = mesh(geo, m), b = mesh(geo, m); b.rotation.y = Math.PI; const g = new THREE.Group(); g.add(a, b); return g; };
// một tờ 50.000 polymer, nằm phẳng (mặt số nhìn +y), 15 x 6,5 cm ở s 1. o.win ô trong suốt (mặc định có). o.s cỡ (mưa tiền dùng s 1,6-2)
export function tienPoly(o = {}) { const s = o.s || 1, q = note2(new THREE.PlaneGeometry(0.15 * s, 0.065 * s), o.win !== false); q.rotation.x = -Math.PI / 2; q.position.y = 0.001; return grp(q); }
// tờ 50.000 đứng (mặt số nhìn +z) để cầm tay / rút khỏi túi: hơi cong. g.update(bend 0..1)
export function tienCam(o = {}) { const s = o.s || 1, geo = new THREE.PlaneGeometry(0.15 * s, 0.065 * s, 12, 1), p = geo.attributes.position, x0 = Float32Array.from({ length: p.count }, (_, i) => p.getX(i)), q = note2(geo, o.win !== false), g = grp(q);
  g.update = (b = 0.3) => { for (let i = 0; i < p.count; i++) p.setZ(i, -b * 6 * (x0[i] / s) ** 2); p.needsUpdate = true; geo.computeVertexNormals(); }; g.update(o.bend ?? 0.3); return g; }
// xấp tiền 50.000 dày (có khối): o.n tờ (60), o.band dây chun ngang (true), o.loose tờ lệch trên cùng (3). Đáy y 0, dài theo x
export function xapTien50(o = {}) { const n = o.n ?? 60, h = Math.max(0.008, n * 0.00045), side = canvasTex(256, 32, (c, W, H) => { for (let y = 0; y < H; y += 2) { c.fillStyle = y % 4 ? '#e9a6c6' : '#d6e6e2'; c.fillRect(0, y, W, 2); } });
  const top = polyMat(false), sm = new THREE.MeshStandardMaterial({ map: side, roughness: 0.6 }), g = grp(mesh(new THREE.BoxGeometry(0.15, h, 0.065), [sm, sm, top, top, sm, sm], 0, h / 2, 0));
  if (o.band !== false) g.add(box(0.012, h + 0.004, 0.068, M('#c8a070', { roughness: 0.8 }), -0.02, h / 2, 0));
  for (let i = 0; i < (o.loose ?? 3); i++) { const t = tienPoly({ win: false }); t.position.set(0.006 * (i - 1), h + 0.0012 * (i + 1), 0.003 * i); t.rotation.y = (i - 1) * 0.06; g.add(t); } g.h = h; return g; }

// mưa tiền 50.000 quanh người: tờ to (o.s 1,8) lả tả, lật, chao; lặp lại liên tục. o.pos tâm [x,y,z] (y = sàn), o.r bán kính, o.top độ cao rơi, o.n số tờ, o.t0 bắt đầu
// trả { group, update(t) }. Tờ không rơi vào giữa (o.hole bán kính chừa mặt người, 0,35)
export function muaTien(st, o = {}) { const N = o.n || 46, R = o.r || 2.0, top = o.top || 3.0, S = o.s || 1.8, hole = o.hole ?? 0.35, g = grp(); let a = o.seed || 9; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const notes = []; for (let i = 0; i < N; i++) { const q = note2(new THREE.PlaneGeometry(0.15 * S, 0.065 * S), false); const th = rnd() * 6.283, r = hole + (R - hole) * Math.sqrt(rnd()); notes.push({ q, x: Math.cos(th) * r, z: Math.sin(th) * r, ph: rnd(), sp: 0.55 + rnd() * 0.35, w: 2 + rnd() * 3, sw: 0.08 + rnd() * 0.15 }); g.add(q); }
  g.position.set(...(o.pos || [0, 0, 0])); st.add(g);
  const update = (t) => { const tt = t - (o.t0 ?? 0); notes.forEach((n) => { const cyc = top / n.sp, u0 = o.t0 == null ? tt + n.ph * cyc : tt - n.ph * 1.2, u = ((u0 % cyc) + cyc) % cyc, y = top - u * n.sp, on = u0 >= 0;
    n.q.visible = on && y > 0.02; n.q.position.set(n.x + Math.sin(u * n.w) * n.sw, Math.max(0.01, y), n.z + Math.cos(u * n.w * 0.7) * n.sw); n.q.rotation.set(-1.2 + Math.sin(u * n.w) * 0.6, u * 0.8 + n.ph * 6, Math.sin(u * n.w * 1.3) * 0.5); }); };
  update(0); return { group: g, update }; }
