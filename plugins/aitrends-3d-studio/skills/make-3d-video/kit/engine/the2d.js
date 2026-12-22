// engine/the2d.js — 5.6.0: hand-drawn cards. An OBJECT drawn with the pen (but2d.js) that stands in a 3D set and faces the camera.
//   const c = the(st, { box: [x0, y0, w, h], m, at: [x, y, z], px, tint: [r, g, b], sang: (g, t) => {}, them, order, dung, de }, (t) => svg); c.update(t) in draw()
//     box   the sheet in drawing units (y down)      m   metres per drawing unit (UNIT × size)      at   where 0,0 stands
//     tint  night / water colour on every fill     sang  light painted only on the drawing     dung  stays upright     de  drawn over a bed or a mat (camera from above)
// 7.1.0: no drawn people here. A person, also in a full-frame insert, is a Tiệm Ảnh Thờ 2.5D one (engine/nguoi25d, examples/chen-net).
// tien(g, t, k) is the slow push for a flat drawing of a kind:'2d' shot.
import * as THREE from 'three';
import { E } from './core.js';
import { bu, paint } from './but2d.js';
export * from './but2d.js';
const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const nhuom = (k) => (c) => { if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c || '')) return c; if (c.length === 4) c = '#' + [...c.slice(1)].map((x) => x + x).join(''); if (k) c = '#' + rgb(c).map((x, i) => Math.round(Math.min(255, x * k[i])).toString(16).padStart(2, '0')).join(''); return E.style?.lens ? bu(c) : c; };
const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** slow push into a flat drawing: k = 0.08 is 8 % over s seconds, around (x, y) */
export const tien = (g, t, k = 0.06, x = 960, y = 540, s = 4) => { const z = 1 + k * sm(0, s, t); g.translate(x, y); g.scale(z, z); g.translate(-x, -y); };
/** the ink layer of the frame. it opens only when a card is in the set: without it the lines of the set and the brush texture run through a card */
export function moMuc(st) {
  if (st.inkScene || !st.cine) return !!st.inkScene; st.inkScene = new THREE.Scene(); st.scene.userData.stage = st; st.inkCards = []; const A = st.cine.ao, a0 = A.render.bind(A);
  A.render = (r) => { const rt = r.getRenderTarget(), ac = r.autoClear; for (const [m, d] of st.inkCards) { d.visible = m.visible; d.position.copy(m.position); d.quaternion.copy(m.quaternion); d.scale.copy(m.scale); const k = m.userData.aoK; if (k) { d.position.sub(st.camera.position).multiplyScalar(k).add(st.camera.position); d.scale.multiplyScalar(k); } } r.autoClear = false; r.setRenderTarget(st.cine.depthRT); r.render(st.inkScene, st.camera); r.autoClear = ac; r.setRenderTarget(rt); a0(r); }; return true;
}
export function the(st, o, fn) {
  const [x0, y0, w, h] = o.box, pw = o.px || 2048, ph = Math.round(pw * h / w), cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(w * o.m, h * o.m); geo.translate((x0 + w / 2) * o.m, -(y0 + h / 2) * o.m, 0);
  const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, transparent: true, alphaTest: 0.04, fog: false, toneMapped: false }));
  f.renderOrder = o.order ?? 9.7; f.frustumCulled = false; f.userData.noDepth = f.userData.dynamic = true; f.position.set(...o.at); st.add(f);
  const mau = nhuom(o.tint); let reg = null;
  const ke = () => { if (reg || !moMuc(st)) return; reg = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.5, colorWrite: false, side: THREE.DoubleSide })); reg.frustumCulled = false; st.inkScene.add(reg); st.inkCards.push([f, reg]); };
  return { mesh: f, update(t) {
    ke(); if (o.de) { f.position.set(...o.at).lerp(st.camera.position, 0.25); f.scale.setScalar(0.75); } f.quaternion.copy(st.camera.getWorldQuaternion(new THREE.Quaternion())); if (o.dung) { const d = new THREE.Vector3(); st.camera.getWorldDirection(d); f.rotation.set(0, Math.atan2(-d.x, -d.z), 0); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph); const k = pw / w; g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    paint(g, fn(t), mau);
    if (o.sang) { g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.globalCompositeOperation = 'source-atop'; o.sang(g, t); g.globalCompositeOperation = 'source-over'; } o.them?.(g, t); tx.needsUpdate = true; f.updateMatrixWorld(true); } };
}
