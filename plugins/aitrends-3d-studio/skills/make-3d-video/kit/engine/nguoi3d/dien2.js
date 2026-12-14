// diễn xuất lấy từ đường cong Blender (bl/cong.json)
import * as THREE from 'three';
import { KHUYU } from './dang.js';
export const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
export const run = (t, f = 1) => Math.sin(t * 31 * f) * 0.6 + Math.sin(t * 47 * f + 1.3) * 0.4;
const TRE = { vaiT: 0.02, vaiP: 0.02, tayT: 0.02, tayP: 0.035 };
export function dangCong(J, ten, t) { const C = J[ten], g = (k) => { const a = C[k]; if (!a) return undefined; const u = Math.min(J.N - 1.001, Math.max(0, (t - (TRE[k.split('.')[0]] || 0) - J.T0) * J.F)), i = Math.floor(u); return a[i] + (a[i + 1] - a[i]) * (u - i); }, v = (k, n) => Array.from({ length: n }, (_, i) => g(`${k}.${i}`)), p = {};
  p.hong = v('hong', 3); p.hongQ = v('hongQ', 3); p.lung = v('lung', 3); p.dau = v('dau', 3); p.vaiT = v('vaiT', 2); p.vaiP = v('vaiP', 2);
  for (const b of 'TP') { const c = 'chan' + b, h = 'tay' + b; p[c] = { at: v(c + '.at', 3), ban: v(c + '.ban', 3), ngon: g(c + '.ngon'), goi: v(c + '.goi', 3) }; p[c].at[1] = Math.max(0, p[c].at[1]);
    const so = { at: v(h + '.at', 3), khuyu: v(h + '.khuyu', 3), lg: v(h + '.lg', 3), huong: v(h + '.huong', 3), co: v(h + '.co', 4), cai: g(h + '.cai'), xoe: g(h + '.xoe') }, w = Math.min(1, Math.max(0, g(h + '.w'))); p[h] = w < 0.001 ? so : { tron: [so, KHUYU[h], w] }; } return p; }
const cong = (a, b) => a.map((v, i) => v + b[i]), them = (p, o) => { for (const k in o) p[k] = cong(p[k], o[k]); return p; };
export function noiO(J, t) { const u = Math.min(J.noi.length - 1.001, Math.max(0, (t + 0.5) * 60)), i = Math.floor(u), a = J.noi[i], b = J.noi[i + 1], k = u - i; return { p: new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k), q: new THREE.Quaternion(a[3], a[4], a[5], a[6]).slerp(new THREE.Quaternion(b[3], b[4], b[5], b[6]), k) }; }
export const ME_AT = [-0.3, 0, -0.5], ME_Q = 32, CON_AT = [0.92, 0, 0.05], CON_Q = -84;
export function datNguoi(J, ME3, CON3, t) { const r1 = sm(1.66, 2.06, t), d2 = 1 - sm(3.16, 3.56, t) * 0.6, th = Math.sin(t * 5.2), r = run(t) * r1 * d2;
  const p = them(dangCong(J, 'me', t), { hong: [r * 0.9, r * 0.8 + th * 2 * r1, 0], lung: [r * 0.5 + th * 2.2 * r1, 0, r * 0.35], dau: [-r * 0.8 - th * 1.6 * r1, r * 0.5 * d2, r * 0.9] }); ME3.root.position.set(...ME_AT); ME3.root.rotation.y = ME_Q * Math.PI / 180;
  // tay giữ đúng hai quai nồi cho tới lúc tuột
  for (const [h, sg, t0, t1] of [['tayT', 1, 0.46, 0.58], ['tayP', -1, 0.78, 0.88]]) { const w = 1 - sm(t0, t1, t); if (w <= 0) continue; const u = new THREE.Vector3(sg * 152, 176, -22).multiplyScalar(0.00138), n = noiO(J, t); u.applyQuaternion(n.q).add(n.p).sub(ME3.root.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -ME3.root.rotation.y).divideScalar(0.00138); p[h].at = p[h].at.map((v, i) => v + (u.toArray()[i] - v) * w); }
  ME3.dung(p);
  const rc = run(t + 3, 0.9) * sm(1.26, 1.66, t) * 0.8, tc = Math.sin(t * 4.1), q = them(dangCong(J, 'teo', t), { hong: [rc * 0.5, tc * 1.2, 0], lung: [tc * 1.3, 0, rc * 0.3], dau: [-tc * 0.8, rc * 0.5 - 12, rc * 0.5] }); CON3.root.position.set(...CON_AT); CON3.root.rotation.y = CON_Q * Math.PI / 180; CON3.dung(q); }
