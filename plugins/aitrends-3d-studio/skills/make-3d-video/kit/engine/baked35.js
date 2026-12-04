// engine/baked35.js — 3.5.0 sets modelled in Blender with the light baked in (T.W.lopHoc90(st, { state: 'day' | 'dusk' | 'night' })).
// The set is drawn unlit with its light map; the stage's own lights only light the characters, whose shadow still falls on the set.
// Loading: the first draw of a shot asks for the model, the player waits for it and builds the shot again (player.js), so init stays
// synchronous. Text boards, fans, tube lights, sun shafts and the invisible solid boxes (QC, seats, hand rests) come from the spec
// written by blender/build_set.py (engine/baked_specs.js). New set: blender/sets/<id>.py, then one export line at the end of this file.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { E } from './core.js';
import { SPECS } from './baked_specs.js';
import { ceilingFan } from './vn90.js';
import * as FX from './fx3d.js';

const ENC = 4.0, models = new Map(), maps = new Map(), waiting = new Map();
const want = (key, make) => { if (!waiting.has(key)) waiting.set(key, make().finally(() => waiting.delete(key))); };
export const pending = () => waiting.size > 0;
export const ready = async () => { while (waiting.size) await Promise.all([...waiting.values()]); };
export const list = () => Object.keys(SPECS);

const flat = (c) => { const k = c.clone().convertLinearToSRGB(), t = new THREE.DataTexture(new Uint8Array([k.r * 255, k.g * 255, k.b * 255, 255].map(Math.round)), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
async function loadModel(id) {
  const g = await new GLTFLoader().loadAsync(`/sets3d/${id}/set.glb`);
  g.scene.traverse(m => { if (!m.isMesh) return; const s = m.material; if (s.map) { s.map.wrapS = s.map.wrapT = THREE.RepeatWrapping; s.map.anisotropy = 8; } else { s.map = flat(s.color); s.color.set(1, 1, 1); } });
  models.set(id, g.scene);
}
async function loadMap(id, state) {
  const t = await new THREE.TextureLoader().loadAsync(`/sets3d/${id}/lm_${state}.webp`); t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; maps.set(id + state, t);
}
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rnd = (a = 7) => () => (a = (a * 16807) % 2147483647) / 2147483647;

// text panels, drawn in the engine so the words stay editable (and correct Vietnamese): chalk | banner | notice | sign
const PANELS = {
  chalk: (p, text) => canvas(2048, Math.round(2048 * p.h / p.w), (c, W, H) => { const R = rnd(11); c.fillStyle = '#245042'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.save(); c.translate(R() * W, R() * H); c.rotate(-0.25 + R() * 0.5); const L = 200 + R() * 420, b = c.createLinearGradient(0, 0, L, 0); b.addColorStop(0, 'rgba(230,240,225,0)'); b.addColorStop(0.5, `rgba(230,240,225,${0.015 + R() * 0.03})`); b.addColorStop(1, 'rgba(230,240,225,0)'); c.fillStyle = b; c.fillRect(0, 0, L, 24 + R() * 46); c.restore(); }
    const ls = [].concat(text), n = ls.length; c.textAlign = 'center'; ls.forEach((l, i) => { let s = i ? Math.min(104, H / n * 0.46) : Math.min(66, H / n * 0.34); do { c.font = `${i ? 700 : 600} ${s}px Nunito`; s -= 4; } while (c.measureText(l).width > W * 0.9 && s > 20); c.fillStyle = i === 1 ? '#ffe08a' : '#f4f1e4'; const y = H * (i + 0.6) / n; c.fillText(l, W / 2, y);
      if (i === 1) { const w = c.measureText(l).width / 2 + 10; c.strokeStyle = '#ffe08a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2 - w, y + 26); c.lineTo(W / 2 + w, y + 22); c.stroke(); } }); }),
  banner: (p, text) => canvas(2048, Math.round(2048 * p.h / p.w), (c, W, H) => { c.fillStyle = p.bg || '#c23028'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffd75e'; c.lineWidth = H * 0.05; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = p.fg || '#ffe680'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = H * 0.58; do { c.font = `800 ${s}px Nunito`; s -= 3; } while (c.measureText(text).width > W * 0.92 && s > 12); c.fillText(text, W / 2, H * 0.53); }),
  notice: (p, text) => canvas(1024, Math.round(1024 * p.h / p.w), (c, W, H) => { const R = rnd(5); c.fillStyle = '#e2bd86'; c.fillRect(0, 0, W, H); c.fillStyle = '#b02a24'; c.textAlign = 'center'; c.font = '800 76px Nunito'; c.fillText(text, W / 2, 92);
    ['#fff8e8', '#ffe9a8', '#d8ecff', '#ffd8d0', '#e4f4d4', '#fff8e8'].forEach((k, i) => { c.save(); c.translate(W * (0.15 + (i % 3) * 0.34), 230 + Math.floor(i / 3) * 210); c.rotate((R() - 0.5) * 0.15); c.fillStyle = k; c.fillRect(-120, -85, 240, 170); c.fillStyle = '#8a7a6a'; for (let j = 0; j < 5; j++) c.fillRect(-95, -55 + j * 26, 120 + R() * 70, 6); c.restore(); }); }),
  // 3.6.0 — screen (show: chat | game | cards | desk), list (title + lines: rules, prices), poster (hand-painted look); no real brands
  screen: (p) => canvas(512, Math.round(512 * p.h / p.w), (c, W, H) => { const R = rnd((p.at[2] * 100 | 0) + 977), sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3f86dc'); sky.addColorStop(0.62, '#a9d4f5'); c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = '#5fae3c'; c.beginPath(); c.moveTo(0, H * 0.7); c.quadraticCurveTo(W * 0.4, H * 0.48, W, H * 0.66); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    const bar = () => { c.fillStyle = '#245edb'; c.fillRect(0, H - 26, W, 26); c.fillStyle = '#3c9a3a'; c.fillRect(0, H - 26, 84, 26); c.fillStyle = '#fff'; c.font = '700 17px Nunito'; c.textAlign = 'left'; c.fillText('Bắt đầu', 12, H - 8); };
    const win = (x, y, w, h, t) => { c.fillStyle = '#1f55cf'; c.fillRect(x, y, w, h); c.fillStyle = '#f6f4ea'; c.fillRect(x + 4, y + 24, w - 8, h - 28); c.fillStyle = '#fff'; c.font = '700 15px Nunito'; c.textAlign = 'left'; c.fillText(t, x + 8, y + 17); c.fillStyle = '#e0523a'; c.fillRect(x + w - 22, y + 4, 17, 16); };
    if (p.show === 'chat') { win(40, 30, 300, 300, 'Trò chuyện'); ['co_be_mua_dong: hi :)', 'chang_trai_16: hello', 'asl?', 'co_be_mua_dong: hjhj', 'BUZZ!!!', 'chang_trai_16: off day nhe'].forEach((l, i) => { c.fillStyle = l[0] === 'B' ? '#d0281e' : i % 2 ? '#8a2a9a' : '#1a4a9a'; c.font = '600 18px Nunito'; c.fillText(l, 54, 80 + i * 34); }); win(360, 50, 130, 260, 'Bạn bè'); for (let i = 0; i < 8; i++) { c.fillStyle = i < 5 ? '#ffd23c' : '#b8b4a8'; c.beginPath(); c.arc(380, 94 + i * 25, 8, 0, 7); c.fill(); c.fillStyle = '#7a766a'; c.fillRect(396, 90 + i * 25, 50 + R() * 34, 7); } bar(); }
    else if (p.show === 'game') { c.fillStyle = '#6f8a4a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = ['#86a058', '#5d763c', '#9a8a5c'][i % 3]; c.beginPath(); c.ellipse(R() * W, R() * H, 20 + R() * 34, 9 + R() * 12, 0, 0, 7); c.fill(); } for (let i = 0; i < 6; i++) { const x = 60 + R() * 380, y = 60 + R() * 210; c.fillStyle = '#3a4a2a'; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.fillStyle = '#4f7a34'; c.beginPath(); c.arc(x, y - 6, 22, 0, 7); c.fill(); } for (let i = 0; i < 7; i++) { const x = 80 + R() * 350, y = 80 + R() * 190, k = ['#c8413a', '#f0d24a', '#3a6ac8', '#e8e4d4'][i % 4]; c.fillStyle = k; c.fillRect(x - 8, y, 16, 24); c.fillStyle = '#f0c8a0'; c.beginPath(); c.arc(x, y - 6, 9, 0, 7); c.fill(); c.fillStyle = '#222'; c.fillRect(x - 16, y - 24, 32, 5); c.fillStyle = '#e0382c'; c.fillRect(x - 16, y - 24, 32 * (0.3 + R() * 0.7), 5); } c.fillStyle = '#2a1c12'; c.fillRect(0, H - 60, W, 60); c.fillStyle = '#b02a24'; c.beginPath(); c.arc(40, H - 32, 28, 0, 7); c.fill(); c.fillStyle = '#2a5ac0'; c.beginPath(); c.arc(W - 40, H - 32, 28, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = `hsl(${i * 47},55%,48%)`; c.fillRect(92 + i * 37, H - 48, 30, 30); } }
    else if (p.show === 'cards') { c.fillStyle = '#1f7a3c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) for (let j = 0; j <= i % 4 + 1; j++) { c.fillStyle = '#fff'; c.fillRect(26 + i * 68, 120 + j * 28, 54, 74); c.strokeStyle = '#444'; c.strokeRect(26 + i * 68, 120 + j * 28, 54, 74); c.fillStyle = (i + j) % 2 ? '#c8281e' : '#1c1c1c'; c.font = '800 22px Nunito'; c.textAlign = 'left'; c.fillText(['A', '7', 'K', '10', 'Q', '3', 'J'][(i * 3 + j) % 7], 32 + i * 68, 144 + j * 28); } for (let i = 0; i < 4; i++) { c.strokeStyle = '#8fd0a0'; c.lineWidth = 3; c.strokeRect(230 + i * 68, 24, 54, 74); } bar(); }
    else { for (let i = 0; i < 8; i++) { c.fillStyle = ['#f0d24a', '#e8e4d4', '#4a8ad0', '#c8413a'][i % 4]; c.fillRect(24 + Math.floor(i / 4) * 74, 24 + (i % 4) * 72, 36, 32); c.fillStyle = '#fff'; c.fillRect(18 + Math.floor(i / 4) * 74, 64 + (i % 4) * 72, 48, 6); } bar(); }
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,10,40,.45)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }),
  list: (p, text) => canvas(1024, Math.round(1024 * p.h / p.w), (c, W, H) => { const ls = [].concat(text), n = ls.length; c.fillStyle = p.bg || '#fbf6e6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c23028'; c.lineWidth = 16; c.strokeRect(14, 14, W - 28, H - 28); c.textAlign = 'center'; c.fillStyle = '#c23028'; c.font = `900 ${H * 0.13}px Nunito`; c.fillText(p.title || '', W / 2, H * 0.19);
    let s = H * 0.5 / n; const w = () => { c.font = `800 ${s}px Nunito`; return Math.max(...ls.map((l, i) => c.measureText(p.title === 'NỘI QUY' ? `${i + 1}. ${l}` : l).width)); }; while (w() > W * 0.86 && s > 18) s -= 2; c.textAlign = 'left'; c.fillStyle = '#1c2f6a'; ls.forEach((l, i) => c.fillText(p.title === 'NỘI QUY' ? `${i + 1}. ${l}` : l, W * 0.07, H * (0.33 + 0.62 * (i + 0.4) / n))); }),
  poster: (p, text) => canvas(768, Math.round(768 * p.h / p.w), (c, W, H) => { const R = rnd(text.length * 331 + 7), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.bg || '#8a2430'); g.addColorStop(1, '#1a1424'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,220,140,.9)'; c.beginPath(); c.arc(W * 0.62, H * 0.34, W * 0.2, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(20,16,30,${0.35 + i * 0.15})`; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 64) c.lineTo(x, H * (0.48 + i * 0.09) - R() * 80); c.lineTo(W, H); c.fill(); }
    c.fillStyle = '#120e18'; c.beginPath(); c.arc(W * 0.4, H * 0.46, 54, 0, 7); c.fill(); c.beginPath(); c.moveTo(W * 0.4 - 100, H * 0.82); c.lineTo(W * 0.4 - 60, H * 0.52); c.lineTo(W * 0.4 + 60, H * 0.52); c.lineTo(W * 0.4 + 130, H * 0.82); c.fill(); c.strokeStyle = '#e8ecf4'; c.lineWidth = 12; c.beginPath(); c.moveTo(W * 0.46, H * 0.62); c.lineTo(W * 0.84, H * 0.22); c.stroke();
    let s = 150; c.textAlign = 'center'; do { c.font = `900 ${s}px Nunito`; s -= 4; } while (c.measureText(text).width > W * 0.86); c.lineWidth = 14; c.strokeStyle = '#3a0e0a'; c.strokeText(text, W / 2, H * 0.94); c.fillStyle = '#ffd24a'; c.fillText(text, W / 2, H * 0.94); }),
};
PANELS.sign = PANELS.banner;
// 4.0 street: a shop sign (name + a small line; tall: words stacked down a blade sign) and the far towers
PANELS.shop = (p, text) => canvas(p.tall ? 256 : 1536, Math.round((p.tall ? 256 : 1536) * p.h / p.w), (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#' + new THREE.Color(p.bg).lerp(new THREE.Color('#ffffff'), 0.16).getHexString()); g.addColorStop(1, p.bg); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = p.fg; c.globalAlpha = 0.85; c.lineWidth = Math.min(W, H) * 0.025; c.strokeRect(W * 0.012 + 6, 10, W - W * 0.024 - 12, H - 20); c.globalAlpha = 1; c.fillStyle = p.fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const fit = (t, s, w, wt) => { do { c.font = `${wt} ${s}px Nunito`; s -= 3; } while (c.measureText(t).width > w && s > 16); };
  if (p.tall) { const ls = String(text).split(' '); ls.forEach((l, i) => { fit(l, 90, W * 0.82, 900); c.fillText(l, W / 2, H * (i + 0.9) / (ls.length + 0.8)); }); return; }
  fit(text, H * 0.46, W * 0.9, 900); c.fillText(text, W / 2, H * (p.sub ? 0.42 : 0.53)); if (p.sub) { fit(p.sub, H * 0.17, W * 0.8, 700); c.fillText(p.sub, W / 2, H * 0.79); } });
const towerTex = (seed, night, dusk) => canvas(256, 512, (c, W, H) => { const R = rnd(seed * 977 + 3), b = c.createLinearGradient(0, 0, 0, H); b.addColorStop(0, night ? '#1a2248' : dusk ? '#c9a0b0' : '#a9c8e2'); b.addColorStop(1, night ? '#2a3160' : dusk ? '#e0b09a' : '#c8dcec'); c.fillStyle = b; c.fillRect(0, 0, W, H); for (let y = 6; y < H; y += 13) for (let x = 6; x < W - 6; x += 16) { const r = R(); c.fillStyle = night ? (r > 0.6 ? ['#ffd98a', '#ffe9c0', '#9fc4ff'][(r * 30 | 0) % 3] : '#141a38') : dusk ? (r > 0.78 ? '#ffe0a0' : '#8d86ac') : r > 0.5 ? '#86aecd' : '#95bbd8'; c.fillRect(x, y, 11, 8); } });

const shaftTex = () => canvas(256, 64, (c, W, H) => { const a = c.createLinearGradient(0, 0, W, 0); a.addColorStop(0, 'rgba(255,255,255,.6)'); a.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = a; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-in'; const b = c.createLinearGradient(0, 0, 0, H); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(0.5, '#000'); b.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = b; c.fillRect(0, 0, W, H); });

// light the characters to match the baked light, and calm the interior grade (the set is already lit)
function tune(st, L, sun, out) {
  const d = new THREE.Vector3(...sun).normalize(); st.sun.position.copy(st.sun.target.position).addScaledVector(d, 30); st.sun.color.set(L.keyCol); st.sun.intensity = L.key; st.hemi.intensity = L.hemi; st.hemi.color.set('#ffffff'); st.fill.intensity = 0.5;
  Object.assign(st.sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 80 }); st.sun.shadow.camera.updateProjectionMatrix();
  Object.assign(st.rimState, { color: L.keyCol, strength: 0.55 }); st.activate?.(); st.scene.fog = null; if (out) { if (!st.sky) st.scene.background = new THREE.Color(L.sky); st.outdoor = true; } else { st.scene.background = new THREE.Color(L.sky); if (st.sky) st.sky.visible = false; }
  st.indoor = true; if (st.own) { Object.assign(st.own, { indoor: true, sunP: st.sun.position.clone(), sunC: st.sun.color.clone(), sunI: L.key, hemiC: st.hemi.color.clone(), hemiG: st.hemi.groundColor.clone(), hemiI: L.hemi, fillI: 0.5, face: 0 }); }
  if (!st.faceLight) { const f = new THREE.DirectionalLight('#fff4e6', L.face); st.scene.add(f, f.target); st.onTick(() => {}); const r0 = st.render; st.render = () => { const c = st.camera; c.updateMatrixWorld(); f.position.copy(c.position); f.target.position.copy(c.position).add(c.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)); f.target.updateMatrixWorld(); r0(); }; }
  if (st.lens) { const u = st.lens.q.material.uniforms; u.contrast.value = 1.0; u.split.value = 0.1; u.sat.value = 1.04; }
  if (st.cine) { const u = st.cine.mix.material.uniforms; u.aoK.value = 0.6; u.rays.value = 0; u.fogP.value.set(0, 0.1, 0); }
  if (st.bloom) st.bloom.strength = Math.min(st.bloom.strength, 0.25); st.exp = 1.15;
  if (st.own) st.own.bloom = [st.bloom?.strength ?? 0, st.bloom?.threshold ?? 1];
}

// the triangles on the camera's far side of z
function farOnly(geo, z) { const key = 'far' + z; if (geo.userData[key]) return geo.userData[key]; const p = geo.attributes.position, ix = geo.index, keep = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); const q = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3, y = Math.max(p.getY(a), p.getY(b), p.getY(c)); if (q < z - 1.4 || (q < z - 0.3 && y < 2) || y < 0.2) keep.push(a, b, c); } const g = geo.clone(); g.setIndex(keep); return (geo.userData[key] = g); }

export function place(st, id, o = {}) {
  const P = SPECS[id]; if (!P) throw new Error(`T.W.${id}: not built (python blender/build_set.py ${id})`);
  const auto = /night|arctic/.test(st.moodName) ? 'night' : /dusk|golden|sunrise/.test(st.moodName) ? 'dusk' : 'day';
  const state = P.states.includes(o.state || auto) ? (o.state || auto) : P.states[0], L = P.light[state];
  if (!models.has(id)) want(id, () => loadModel(id)); if (!maps.has(id + state)) want(id + state, () => loadMap(id, state));
  const root = new THREE.Group(); root.name = 'baked'; root.userData.dynamic = true; st.add(root);   // dynamic: optimize() would merge away the light-map UVs
  if (models.has(id) && maps.has(id + state)) {
    const g = models.get(id).clone(true), lm = maps.get(id + state), sh = [];
    g.traverse(m => { if (!m.isMesh) return; const map = m.material.map, paint = P.outdoor && state !== 'night' && m.material.name === 'c_f2efe6' ? 0.7 : 1; m.material = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(paint, paint, paint), lightMap: lm, lightMapIntensity: ENC * Math.PI * L.gain * (o.gain ?? 1) }); m.castShadow = m.receiveShadow = false; sh.push(m); });
    if (o.front === false && P.near) for (const m of sh) m.geometry = farOnly(m.geometry, P.near - 3.1);
    root.add(g);
    if (o.shadow !== false) for (const m of sh) { const s = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial()); s.material = new THREE.ShadowMaterial({ opacity: state === 'night' ? 0.22 : 0.34, color: '#3a1f4a', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); s.receiveShadow = true; s.userData.noDepth = true; s.applyMatrix4(m.matrixWorld); m.parent.add(s); }
  }
  tune(st, L, P.sun[state], P.outdoor);
  const cutZ = o.front === false && P.near ? P.near - 3.1 : null;   // 4.0 street: no near row, so the camera can stand behind it
  // never drawn; rays and box tests still see them. One material each: the QC skips DoubleSide and turns every solid DoubleSide
  for (const [x, y, z, w, h, d, ry] of P.solids) { if (cutZ && z > cutZ) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ visible: false })); m.position.set(x, y, z); m.rotation.y = ry; m.name = 'solid'; root.add(m); }
  for (const p of P.panels || []) { if (cutZ && p.at[2] > cutZ) continue; const k = (p.lit ? (state === 'night' ? 1.35 : state === 'dusk' ? 1.1 : 0.95) : state === 'night' ? 0.75 : 0.85) * (p.k ?? 1), m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshBasicMaterial({ map: PANELS[p.kind](p, o[p.key] ?? p.text), color: new THREE.Color(k, k, k) })); if (p.both) { const q = m.clone(); q.position.set(...p.at); q.rotation.y = (p.ry || 0) + Math.PI; root.add(q); } m.position.set(...p.at); m.rotation.y = p.ry || 0; root.add(m); }
  const fans = (P.fans || []).map(a => { const f = ceilingFan({ drop: 0.7, blade: '#e4eef4', color: '#f4efe4' }); f.position.set(...a); f.traverse(m => { if (m.isMesh) { m.castShadow = false; m.material = new THREE.MeshBasicMaterial({ color: m.material.color.clone().multiplyScalar(state === 'night' ? 0.5 : 0.62) }); } }); root.add(f); return f; });
  if ((P.tubes || []).length && o.tubes !== false) for (const a of P.tubes) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.18, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.8, 1.75) })); t.rotation.z = Math.PI / 2; t.position.set(...a); root.add(t); }
  if (P.shafts && L.shaft) { const S = P.shafts, T = shaftTex(), sx = S.x < 0 ? 1 : -1; for (const z of S.z) for (const k of [-0.4, 0, 0.4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.15), new THREE.MeshBasicMaterial({ map: T, color: L.shaftCol, transparent: true, depthWrite: false, opacity: L.shaft, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(S.x + sx * 1.6, S.y - 1.15, z + k + 0.35); m.rotation.set(0, sx > 0 ? -0.2 : Math.PI + 0.2, -0.62, 'YXZ'); m.renderOrder = 5; m.userData.noDepth = true; root.add(m);
    // a shaft seen end-on is a fog bank: fade it
    const n = new THREE.Vector3(), v = new THREE.Vector3(); m.onBeforeRender = (r, s, c) => { n.set(0, 0, 1).transformDirection(m.matrixWorld); v.copy(c.position).sub(m.position).normalize(); m.material.opacity = L.shaft * THREE.MathUtils.smoothstep(Math.abs(n.dot(v)), 0.25, 0.75); }; } }
  (P.towers || []).forEach(([x, h, z, w, side], i) => { const T = towerTex(i + 1, state === 'night', state === 'dusk'); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(w / 16, h / 40); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.8), new THREE.MeshBasicMaterial({ map: T })); m.position.set(x, h / 2 - 2, z); m.userData.noDepth = true; root.add(m); });
  if (P.motes && o.motes !== false && state !== 'night' && FX.dust) FX.dust(st, { area: P.motes });
  const seats = P.seats || [], per = P.seatRow || 1;
  return { ...P, state, root, fans, seats, seat: (row = 0, c = 0, side = 0) => per === 4 ? seats[Math.min(row, seats.length / 4 - 1) * 4 + (c ? 2 : 0) + (side ? 1 : 0)] : seats[(row * per + c) % Math.max(1, seats.length)] };
}

// ---- one line per set
export const lopHoc90 = (st, o) => place(st, 'lopHoc90', o);   // lớp học cuối thập niên 90 (Blender)
export const quanNet2000 = (st, o) => place(st, 'quanNet2000', o);   // quán net Việt Nam 2002–2008 (Blender)
export const phoHienDai = (st, o) => place(st, 'phoHienDai', o);   // phố Việt Nam hiện đại, 2020s (Blender)
