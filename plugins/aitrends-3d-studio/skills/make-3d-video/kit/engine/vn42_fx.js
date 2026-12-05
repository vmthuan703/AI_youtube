// engine/vn42_fx.js — 4.2.0 hiệu ứng nước cho tập "mẹ dọa" (Bước 4c).
//   import { mirrorUnder, bubbles, bankShadow } from '/engine/vn42_fx.js';
//   mirrorUnder(ch, waterY, { opacity, tint, wob, water })   biến một nhân vật thành CÁI BÓNG dưới mặt ao: lộn ngược dưới mặt nước (quay 180°, ink không nhận scale âm), tối và trong,
//                     vẽ đè lên mặt nước. Bóng là một nhân vật riêng nên tạo dáng riêng (bóng ngồi yên / khoanh tay khi Tèo đứng).
//                     Gọi .update(t) mỗi khung (rung theo sóng). Đặt x, z, yaw như thường; y do hàm này giữ.
//   bubbles(st, { at:[x,y,z], n, spread, top, size, rate })   bọt sủi lên từ một điểm (đáy ao / dưới chân), lắc nhẹ, vỡ ở mặt nước.
//                     .update(t). Dùng được cả nhìn từ dưới (pondBottom) và từ trên (bọt nổi lên mặt ao, top = mặt nước).
//   bankShadow(st, { y, x, z, h, w, kind, angle })   nhìn từ đáy ao lên: bóng người đứng trên bờ in trên mặt nước, méo theo sóng.
//                     kind 'mom' (búi tóc) | 'kid'. .update(t).
//   water: truyền w.water.mesh của aoLang để mặt nước thôi ghi depth (nếu không, nước che mất bóng).
import * as THREE from 'three';

export function mirrorUnder(ch, waterY, o = {}) {
  const op = o.opacity ?? 0.6, tint = new THREE.Color(o.tint || '#1c2418'), wob = o.wob ?? 1;
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI), qy = new THREE.Quaternion();   // ink cards cannot take a negative scale: turn the figure upside down instead
  // ink cards live in st.scene (not under ch): fade them with inkA; the water must stop writing depth or it hides them (keep nobody standing in the water in these shots)
  ch.userData.inkA = op; if (o.water) { const wm = o.water.material; wm.depthWrite = false; wm.needsUpdate = true; o.water.renderOrder = 1; }
  const fix = () => ch.traverse(m => { if (!m.isMesh || !m.material) return; for (const mm of [].concat(m.material)) { if (mm.userData.mir) continue; mm.userData.mir = 1; mm.transparent = true; mm.opacity = op; mm.depthWrite = false; mm.side = THREE.DoubleSide; if (mm.color) mm.color.lerp(tint, 0.55); } m.frustumCulled = false; });
  ch.update = (t = 0) => { const u = ch.userData; if (u.bx === undefined) u.bx = ch.position.x; if (u.yaw === undefined) u.yaw = ch.rotation.y; ch.position.y = waterY - 0.005; ch.quaternion.copy(qz).multiply(qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), u.yaw + wob * 0.03 * Math.sin(t * 1.7))); ch.position.x = u.bx + wob * 0.02 * Math.sin(t * 2.3); fix(); return ch; };
  return ch;
}

export function bubbles(st, o = {}) {
  const n = o.n || 18, at = o.at || [0, 0, 0], sp = o.spread ?? 0.12, top = o.top ?? at[1] + 2, size = o.size ?? 0.025, rate = o.rate ?? 1;
  const mat = new THREE.MeshBasicMaterial({ color: '#eef6e8', transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide });
  const rim = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const fillM = new THREE.MeshBasicMaterial({ color: '#dfeedd', transparent: true, opacity: 0.28, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.userData.dynamic = true; g.renderOrder = 12; st.add(g);
  let sd = (o.seed || 3) * 7919 + 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const list = []; for (let i = 0; i < n; i++) { const s = size * (0.5 + r() * 1.1), b = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(s * 0.66, s, 18), mat), fill = new THREE.Mesh(new THREE.CircleGeometry(s * 0.66, 16), fillM); const hi = new THREE.Mesh(new THREE.CircleGeometry(s * 0.22, 8), rim); hi.position.set(-s * 0.35, s * 0.35, 0.001);
    for (const m of [fill, ring, hi]) m.renderOrder = 20;   // after the pond's murk layers, or they swallow every bubble above the mud
    b.add(fill, ring, hi); g.add(b); list.push({ b, s, ph: r() * 9, t0: r() * (top - at[1]) / (0.35 * rate), dx: (r() - 0.5) * sp, dz: (r() - 0.5) * sp, sp: 0.3 + r() * 0.25 }); }
  g.at = at; g.top = top;   // move the source each frame (g.at = mouth) if it follows someone
  g.update = (t = 0) => { const at = g.at, H = g.top - at[1]; for (const q of list) { const life = H / (q.sp * rate), k = ((t + q.t0) % life) / life, y = at[1] + k * H;
      q.b.position.set(at[0] + q.dx * (1 + k) + Math.sin(t * 3 + q.ph) * 0.015, y, at[2] + q.dz * (1 + k) + Math.cos(t * 2.6 + q.ph) * 0.015);
      q.b.quaternion.copy(st.camera.quaternion); const grow = 0.7 + 0.6 * k; q.b.scale.setScalar(k > 0.97 ? grow * (1 - (k - 0.97) / 0.03) : grow); } return g; };
  return g.update(0);
}

export function bankShadow(st, o = {}) {
  const W = 256, Hh = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d');
  g.fillStyle = '#000'; const kid = o.kind === 'kid';
  // người đứng nhìn xuống ao, thấy từ dưới: đầu tròn (búi tóc với mẹ), vai, thân thuôn về chân
  g.beginPath(); g.arc(128, 70, kid ? 44 : 38, 0, 7); g.fill(); if (!kid) { g.beginPath(); g.arc(128, 26, 20, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(128 - (kid ? 56 : 70), 118); g.quadraticCurveTo(128, 96, 128 + (kid ? 56 : 70), 118); g.lineTo(128 + 50, 330); g.lineTo(128 + 30, 500); g.lineTo(128 - 30, 500); g.lineTo(128 - 50, 330); g.closePath(); g.fill();
  g.fillRect(128 - 92, 130, 22, 170); g.fillRect(128 + 70, 130, 22, 170);
  const tex = new THREE.CanvasTexture(cv);
  const u = { map: { value: tex }, t: { value: 0 }, op: { value: o.opacity ?? 0.85 } };
  const h = o.h || 1.6, w = h * W / Hh, geo = new THREE.PlaneGeometry(w, h); geo.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform float t, op; varying vec2 vU; varying vec3 vW;
      void main(){ vec2 p = vW.xz; vec2 q = vU + vec2(0.018*sin(p.y*6.0+t*2.1)+0.01*sin((p.x+p.y)*9.0-t*2.9), 0.015*sin(p.x*5.0-t*1.7));
        float a = texture2D(map, q).r; a = clamp(1.0 - a, 0.0, 1.0);
        float edge = smoothstep(0.0, 0.08, min(min(q.x, 1.0-q.x), min(q.y, 1.0-q.y))); gl_FragColor = vec4(vec3(0.06,0.08,0.04), a*op*edge); }` }));
  // canvas: black figure on transparent → read alpha from the red channel of an inverted copy
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh); tex.needsUpdate = true;
  m.position.set(o.x || 0, (o.y ?? 2.4) - 0.01, o.z || 0); m.rotation.y = o.angle || 0; m.renderOrder = 3; m.userData.dynamic = true; m.userData.noDepth = true; st.add(m);
  m.update = (t = 0) => { u.t.value = t; return m; };
  return m.update(0);
}
