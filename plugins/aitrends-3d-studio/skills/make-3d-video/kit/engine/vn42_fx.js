// engine/vn42_fx.js — 4.2.0 hiệu ứng nước cho tập "mẹ dọa" (Bước 4c).
//   import { mirrorUnder, bubbles, bankShadow } from '/engine/vn42_fx.js';
//   mirrorUnder(ch, waterY, { opacity, tint, wob, water, dy })   dy: bù khi dáng có y lệch (bò, ngồi: quay 180° thì độ lệch đảo dấu)   biến một nhân vật thành CÁI BÓNG dưới mặt ao: lộn ngược dưới mặt nước (quay 180°, ink không nhận scale âm), tối và trong,
//                     vẽ đè lên mặt nước. Bóng là một nhân vật riêng nên tạo dáng riêng (bóng ngồi yên / khoanh tay khi Tèo đứng).
//                     Gọi .update(t) mỗi khung (rung theo sóng). Đặt x, z, yaw như thường; y do hàm này giữ.
//   bubbles(st, { at:[x,y,z], n, spread, top, size, rate, tint, seed })   bọt sủi lên từ một điểm (đáy ao / dưới chân), lắc nhẹ, vỡ ở mặt nước.
//                     4.3.0: quả cầu thật (giữa trong, viền sáng, chấm bóng), có độ sâu, mờ theo sương nước. bubbleMaterial(o) dùng lại được.
//   splash(st, { at, t0, n, up, spread, size, ring })   4.3.0 giọt nước văng + vòng bọt trên mặt nước tại một thời điểm. .update(t).
//                     .update(t). Dùng được cả nhìn từ dưới (pondBottom) và từ trên (bọt nổi lên mặt ao, top = mặt nước).
//   bankShadow(st, { y, x, z, h, w, kind, angle })   nhìn từ đáy ao lên: bóng người đứng trên bờ in trên mặt nước, méo theo sóng.
//                     kind 'mom' (búi tóc) | 'kid' | 'kidArms' (khoanh tay). Đổi m.position mỗi khung để bóng đi (mẹ dắt nó đi). .update(t).
//   water: truyền w.water.mesh của aoLang để mặt nước thôi ghi depth (nếu không, nước che mất bóng).
//   heatHaze(st, { x, z, y, w, h, n, k })   hơi nóng bốc lên mặt ao trưa hè kiểu hoạt hình: vệt gợn sáng/tối mờ uốn lượn bốc lên
//                     (khúc xạ thật không hiện qua đường dựng cine). .update(t). k = độ đậm (1). Tấm luôn quay về máy.
import * as THREE from 'three';

export function mirrorUnder(ch, waterY, o = {}) {
  const op = o.opacity ?? 0.6, tint = new THREE.Color(o.tint || '#1c2418'), wob = o.wob ?? 1;
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI), qy = new THREE.Quaternion();   // ink cards cannot take a negative scale: turn the figure upside down instead
  // ink cards live in st.scene (not under ch): fade them with inkA; the water must stop writing depth or it hides them (keep nobody standing in the water in these shots)
  ch.userData.inkA = op; ch.userData.inkOver = o.over ?? true; if (o.water) { const wm = o.water.material; wm.depthWrite = false; wm.needsUpdate = true; o.water.renderOrder = 1; }
  const fix = () => ch.traverse(m => { if (!m.isMesh || !m.material) return; for (const mm of [].concat(m.material)) { if (mm.userData.mir) continue; mm.userData.mir = 1; mm.transparent = true; mm.opacity = op; mm.depthWrite = false; mm.side = THREE.DoubleSide; if (mm.color) mm.color.lerp(tint, 0.55); } m.frustumCulled = false; });
  ch.update = (t = 0) => { const u = ch.userData; if (u.bx === undefined) u.bx = ch.position.x; if (u.yaw === undefined) u.yaw = ch.rotation.y; ch.position.y = waterY - 0.005 + (o.dy || 0); ch.quaternion.copy(qz).multiply(qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), u.yaw + wob * 0.03 * Math.sin(t * 1.7))); ch.position.x = u.bx + wob * 0.02 * Math.sin(t * 2.3); fix(); return ch; };
  return ch;
}

// 4.3.0 bubbles are real little spheres: a see-through middle, a bright rim (fresnel), one tiny sun dot and a faint second one,
// size jitter, a wobble (squash) while they rise, a side-to-side drift, depth-tested (legs, the hand and weed hide them), lit by the
// scene fog (they fade into murk with distance), and they pop at the surface. Same API as 4.2.0.
const BUB_VS = `#include <common>
#include <fog_pars_vertex>
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const BUB_FS = `uniform vec3 tint; uniform float op;
#include <common>
#include <fog_pars_fragment>
varying vec3 vN; varying vec3 vV;
void main(){ vec3 n = normalize(vN); float f = 1.0 - abs(dot(n, normalize(vV))); float rim = pow(f, 2.4);
  float s1 = pow(max(dot(n, normalize(vec3(-0.45, 0.6, 0.66))), 0.0), 60.0), s2 = pow(max(dot(n, normalize(vec3(0.45, -0.55, 0.7))), 0.0), 14.0) * 0.18;
  float a = (0.05 + 0.9 * rim + s1 + s2) * op; vec3 c = mix(tint, vec3(1.0), clamp(rim * 0.7 + s1, 0.0, 1.0));
  gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
#include <fog_fragment>
}`;
export function bubbleMaterial(o = {}) {
  return new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { tint: { value: new THREE.Color(o.tint || '#cfe6d8') }, op: { value: o.opacity ?? 1 } }]),
    vertexShader: BUB_VS, fragmentShader: BUB_FS, transparent: true, depthWrite: false, depthTest: true, fog: o.fog ?? true });
}
export function bubbles(st, o = {}) {
  const n = o.n || 18, at = o.at || [0, 0, 0], sp = o.spread ?? 0.12, top = o.top ?? at[1] + 2, size = o.size ?? 0.025, rate = o.rate ?? 1;
  const g = new THREE.Group(); g.userData.dynamic = true; st.add(g);
  const geo = new THREE.SphereGeometry(1, 20, 14);
  let sd = (o.seed || 3) * 7919 + 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const list = []; for (let i = 0; i < n; i++) { const s = size * (0.45 + r() * 1.1) * (r() < 0.15 ? 1.5 : 1), mat = bubbleMaterial(o), b = new THREE.Mesh(geo, mat);
    b.renderOrder = 20; b.userData.noDepth = true; b.frustumCulled = false; g.add(b);   // after the pond's murk layers, or they swallow every bubble above the mud
    list.push({ b, mat, s, ph: r() * 9, t0: r() * (top - at[1]) / (0.35 * rate), dx: (r() - 0.5) * sp, dz: (r() - 0.5) * sp, sp: (0.28 + r() * 0.25) * (1.15 - 0.3 * (s / size - 0.45)), wf: 7 + r() * 6, wa: 0.008 + r() * 0.012 }); }
  g.at = at; g.top = top;   // move the source each frame (g.at = mouth) if it follows someone
  g.update = (t = 0) => { const at = g.at, H = g.top - at[1]; for (const q of list) { const life = H / (q.sp * rate), k = ((t + q.t0) % life) / life, y = at[1] + k * H, grow = 0.75 + 0.5 * k;
      q.b.position.set(at[0] + q.dx * (1 + k) + Math.sin(t * 3 + q.ph) * q.wa * (1 + k), y, at[2] + q.dz * (1 + k) + Math.cos(t * 2.6 + q.ph) * q.wa * (1 + k));
      const w = Math.sin(t * q.wf + q.ph) * 0.12, R = q.s * grow; q.b.scale.set(R * (1 + w), R * (1 - w) * 0.9, R * (1 + w * 0.5));   // wobble: big bubbles squash more
      q.b.rotation.set(0, 0, Math.sin(t * 2 + q.ph) * 0.3);
      const pop = k > 0.94 ? (k - 0.94) / 0.06 : 0, fadeIn = Math.min(1, k / 0.06); q.mat.uniforms.op.value = fadeIn * (1 - pop); if (pop) q.b.scale.multiplyScalar(1 + pop * 0.6); }
    return g; };
  return g.update(0);
}

// splash(st, { at, t0, n, up, spread, size, life, color, ring, seed }) — 4.3.0 drops thrown up from one point of the water (a fish
// leaving, a leg yanked under): small wet spheres fly and fall (gravity), a white foam ring spreads on the surface (ring: false to skip).
// Pure in t: g.update(t). at = [x, surfaceY, z]; up = upward speed m/s (1.4), spread = sideways speed (0.6).
export function splash(st, o = {}) {
  const at = o.at || [0, 0, 0], t0 = o.t0 ?? 0, n = o.n || 16, up = o.up ?? 1.4, spread = o.spread ?? 0.6, size = o.size ?? 0.014, life = o.life ?? 0.9;
  const g = new THREE.Group(); g.userData.dynamic = true; st.add(g);
  let sd = (o.seed || 5) * 7919 + 11; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const dm = new THREE.MeshStandardMaterial({ color: o.color || '#e6f0ea', roughness: 0.1, metalness: 0, emissive: '#2a3430' }), dg = new THREE.SphereGeometry(1, 10, 8);
  const drops = Array.from({ length: n }, () => { const m = new THREE.Mesh(dg, dm), a = r() * 6.283, v = spread * (0.3 + r() * 0.7); m.castShadow = false; g.add(m); return { m, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (0.5 + r() * 0.6), s: size * (0.5 + r()), d: r() * 0.08 }; });
  const rm = new THREE.MeshBasicMaterial({ color: '#f2f8f2', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), ring = o.ring === false ? null : new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), rm);
  if (ring) { ring.rotation.x = -Math.PI / 2; ring.position.set(at[0], at[1] + 0.006, at[2]); ring.renderOrder = 4; ring.userData.noDepth = true; g.add(ring); }
  g.update = (t = 0) => { const u = t - t0;
    for (const q of drops) { const v = u - q.d, y = at[1] + q.vy * v - 4.9 * v * v; q.m.visible = v > 0 && v < life && y > at[1] - 0.02; if (!q.m.visible) continue; q.m.position.set(at[0] + q.vx * v, y, at[2] + q.vz * v); q.m.scale.set(q.s, q.s * 1.4, q.s); }
    if (ring) { const k = u / 1.2; ring.visible = k > 0 && k < 1; const R = 0.05 + (o.r ?? 0.35) * Math.sqrt(Math.max(0, k)); ring.scale.set(R, R, R); rm.opacity = 0.85 * (1 - k); }
    return g; };
  return g.update(-1e3);
}

export function bankShadow(st, o = {}) {
  const W = 256, Hh = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d');
  g.fillStyle = '#000'; const kind = o.kind || 'mom', kid = kind === 'kid' || kind === 'kidArms', arms = kind === 'kidArms', old = kind === 'old', man = kind === 'man';
  // người đứng nhìn xuống ao, thấy từ dưới: đầu tròn (búi tóc với mẹ), vai, thân thuôn về chân
  // 4.5.0 kinds: 'old' (bà cụ còng, nón mê: a big ragged disc over a small hunched body), 'man' (short hair, broad), 'momFan' (búi + quạt nan at the thigh)
  if (old) { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 96 + 9 * Math.sin(i * 7.3) + 6 * Math.sin(i * 13.1); i ? g.lineTo(128 + Math.cos(a) * r, 92 + Math.sin(a) * r * 0.62) : g.moveTo(128 + r, 92); } g.closePath(); g.fill(); }
  else { g.beginPath(); g.arc(128, 70, kid ? 44 : man ? 42 : 38, 0, 7); g.fill(); if (!kid && !man) { g.beginPath(); g.arc(128, 26, 20, 0, 7); g.fill(); } }
  const sw = kid ? 56 : man ? 80 : old ? 58 : 70, top = old ? 150 : 118;
  g.beginPath(); g.moveTo(128 - sw, top); g.quadraticCurveTo(128, top - 22, 128 + sw, top); g.lineTo(128 + (old ? 44 : 50), 330); g.lineTo(128 + 30, 500); g.lineTo(128 - 30, 500); g.lineTo(128 - (old ? 44 : 50), 330); g.closePath(); g.fill();
  if (arms) { g.save(); g.translate(128, 205); g.rotate(-0.18); g.fillRect(-82, -18, 164, 36); g.rotate(0.36); g.fillRect(-82, -18, 164, 36); g.restore(); }   // khoanh tay trước ngực: thanh ngang lòi hai bên vai
  else { g.fillRect(128 - sw - 22, top + 12, 22, 170); g.fillRect(128 + sw, top + 12, 22, 170); }
  if (kind === 'momFan') { g.save(); g.translate(128 + sw + 11, top + 190); g.beginPath(); g.ellipse(0, 26, 30, 36, 0, 0, 7); g.fill(); g.fillRect(-4, -6, 8, 18); g.restore(); }   // quạt nan hanging from the right hand
  const tex = new THREE.CanvasTexture(cv);
  const u = { map: { value: tex }, t: { value: 0 }, op: { value: o.opacity ?? 0.85 }, wav: { value: o.wave ?? 1 }, blur: { value: o.blur ?? 0 } };
  const h = o.h || 1.6, w = h * W / Hh, geo = new THREE.PlaneGeometry(w, h); geo.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform float t, op; varying vec2 vU; varying vec3 vW;
      uniform float wav, blur;
      void main(){ vec2 p = vW.xz; vec2 q = vU + wav * vec2(0.018*sin(p.y*6.0+t*2.1)+0.01*sin((p.x+p.y)*9.0-t*2.9), 0.015*sin(p.x*5.0-t*1.7));
        float a = 0.0; for (int i = 0; i < 5; i++) { float fi = float(i); vec2 o = blur * 0.06 * vec2(cos(fi * 1.26 + t), sin(fi * 1.26 + t)); a += texture2D(map, q + o).r; } a = clamp(1.0 - a / 5.0, 0.0, 1.0);
        float edge = smoothstep(0.0, 0.08, min(min(q.x, 1.0-q.x), min(q.y, 1.0-q.y))); gl_FragColor = vec4(vec3(0.06,0.08,0.04), a*op*edge); }` }));
  // canvas: black figure on transparent → read alpha from the red channel of an inverted copy
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh); tex.needsUpdate = true;
  m.position.set(o.x || 0, (o.y ?? 2.4) - 0.01, o.z || 0); m.rotation.y = o.angle || 0; m.renderOrder = 3; m.userData.dynamic = true; m.userData.noDepth = true; st.add(m);
  // 4.5.0: walking across (o.walk = { from:[x,z], to:[x,z], t0, dur, bob }), and méo → rõ (update(t, { wave, blur, op }))
  const WK = o.walk; m.update = (t = 0, q = {}) => { u.t.value = t;
    if (WK) { const k = Math.max(0, Math.min(1, (t - (WK.t0 ?? 0)) / (WK.dur ?? 5))), b = (WK.bob ?? 0.03) * Math.abs(Math.sin(t * Math.PI * (WK.cad ?? 1.6)));
      m.position.x = WK.from[0] + (WK.to[0] - WK.from[0]) * k; m.position.z = WK.from[1] + (WK.to[1] - WK.from[1]) * k + b; }
    if (q.wave != null) u.wav.value = q.wave; if (q.blur != null) u.blur.value = q.blur; if (q.op != null) u.op.value = q.op; return m; };
  return m.update(0);
}

export function heatHaze(st, o = {}) {
  // transmission does not show through the cine pipeline: cartoon heat instead — faint wavy bright/dark streaks rising off the water
  const k = o.k ?? 1, n = o.n || 3, w = o.w || 2.4, h = o.h || 0.9, y = o.y ?? -0.62, grp = new THREE.Group(); grp.userData.dynamic = true; st.add(grp);
  const u = { t: { value: 0 }, k: { value: k } }, list = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float t, k; varying vec2 vU;
        void main(){ float x = vU.x * 20.0 + sin(vU.y * 7.0 - t * 2.4) * 0.8 + sin(vU.y * 13.0 - t * 3.7 + vU.x * 4.0) * 0.25;
          float band = sin(x * 3.14159); float a = smoothstep(0.8, 1.0, abs(band)) * (band > 0.0 ? 1.0 : 0.6);
          float fade = smoothstep(0.0, 0.25, vU.y) * smoothstep(1.0, 0.45, vU.y) * smoothstep(0.0, 0.2, vU.x) * smoothstep(1.0, 0.8, vU.x);
          vec3 c = band > 0.0 ? vec3(1.0, 0.96, 0.82) : vec3(0.35, 0.33, 0.22); gl_FragColor = vec4(c, a * fade * 0.12 * k); }` }));
    m.renderOrder = 15; m.position.set((o.x || 0) + (i - (n - 1) / 2) * w * 0.6, y + h / 2, (o.z || 0) + (i % 2 ? 0.5 : -0.3)); grp.add(m); list.push(m); }
  grp.update = (t = 0) => { u.t.value = t; for (const m of list) { const c = st.camera.position; m.rotation.y = Math.atan2(c.x - m.position.x, c.z - m.position.z); } return grp; };
  return grp.update(0);
}
