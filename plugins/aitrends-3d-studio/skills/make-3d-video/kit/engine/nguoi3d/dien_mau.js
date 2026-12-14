// Đặt người theo đường cong của một cảnh viết bằng bộ mẫu (mau.js → bl/chay_mau.sh → cong_<tên>.json)
// A = { dur, nguoi: { me: { at, q, khoa }, teo: {…} }, run, lanh: {teo: 1}, may, vat }  ·  C = đường cong của cảnh đó
import * as THREE from 'three';
import { run, dangCong } from './dien2.js';
const R = Math.PI / 180, them = (p, o) => { for (const k in o) p[k] = p[k].map((v, i) => v + o[k][i]); return p; };
export const soC = (C, nh, k, t) => { const a = C[nh][k], u = Math.min(C.N - 1.001, Math.max(0, (t - C.T0) * C.F)), i = Math.floor(u); return a[i] + (a[i + 1] - a[i]) * (u - i); };
export const vecC = (C, nh, k, t, n) => Array.from({ length: n }, (_, i) => soC(C, nh, `${k}.${i}`, t));
export function datDien(A, C, t, ng) { const r = {}; for (const k in A.nguoi) { const a = A.nguoi[k], n = ng[k]; if (!C[k]) continue; const p = dangCong(C, k, t), i = k === 'me' ? 0 : 2.1, th = Math.sin(t * 2.5 + i), w = run(t + i) * ((typeof a.run === 'function' ? a.run(t) : a.run) || 0.12), l = run(t * 1.1 + 3) * (a.lanh || 0);
    them(p, { hong: [w * 0.5 + l * 0.8, w * 0.5 + th * 0.9, 0], lung: [th * 1.1 + w * 0.3, 0, w * 0.25 + l * 0.5], dau: [-th * 0.7 - w * 0.4, 0, w * 0.6 + l * 0.8] }); if (l) for (const b of ['tayT', 'tayP']) if (p[b].at) p[b].at = p[b].at.map((v, j) => v + l * [1.2, 0.8, 0][j]);
    n.root.position.set(...(a.at || [0, 0, 0])); n.root.rotation.y = (a.q || 0) * R; n.dung(p); r[k] = p; } if (C.may) r.may = vecC(C, 'may', 'may', t, 7); return r; }
