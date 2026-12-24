// Mẫu cho engine/nguoi25d/muong25d.js và tay25d.js. Chạy: node render.mjs --project examples/muong-lang --stills 1,3,4.7,5.2,7,9,11
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import { vao } from '/engine/nguoi25d/nguoi25d.js';
import { net } from '/engine/nguoi25d/net25d.js';
import { TU_THE, NET_MAT, song } from '/engine/nguoi25d/dien25d.js';
import { MUONG, datGio } from '/engine/nguoi25d/muong25d.js';
import { tayVe, toe } from '/engine/nguoi25d/tay25d.js';
const A = await net('teo'), PI = Math.PI, L = (a, b, u) => a + (b - a) * u, e = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const may = (st, p, l, fov) => { const c = st.camera; c.position.set(...p); c.lookAt(...l); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); return c; };
const P = (q, t, c, o) => A.dat(song(t, { ...TU_THE.nghi, ...q }, o), c);
const M = (id, o, ve, sau) => registerShot(id, { init(T) { const st = T.stage({ mood: 'day', fov: 40, ground: false }), r = T.W.muongLang(st, o), s = { st, r, nguoi: { teo: A } }; vao(st, [A]); sau?.(s); return s; }, draw(s, t) { vao(s.st, [A]); s.r.tick(t); ve(s, t); } });
M('m1', { gio: 'chieu' }, (s, t) => P({ at: [.35, 0, .75], huong: 200 }, t, may(s.st, [2.3 - .05 * t, 1.35, 2.9], [-.6, .75, -2.2], 46)));
M('m2', { gio: 'dem', mua: true }, (s, t) => P({ ...TU_THE.so_co, ...NET_MAT.so, at: [.1, 0, .7], huong: 25 }, t, may(s.st, [1.5 - .22 * t, 1.15, 2.6 - .25 * t], [-.1, .7, -.6], 44)), (s) => s.r.N.den({ at: [.9, 1.0, 1.4], manh: .6, tam: 2.2, mau: '#ffbf80' }));
// ngã: người chạm nước ở giây .62, té nước và gợn bắt đầu đúng giây đó, đúng chỗ đó
const nga = (s, t, u) => { const k = e((t - .1) / .72); P({ ...TU_THE.nam_ngua, ...NET_MAT.hoang, nuoc: true, nam: k > .5, at: [.05, L(.02, -.32, k), L(.25, -.30, k)], huong: 0, hong: [0, -300 * k, 0], hongQ: [-84 * k, 0, 0], dauQ: [14 * k, 0, 0],
  chanT: { p: [20, 296 * k], y: -14 * k + 120 * k * (1 - k), mui: -62 * k, xoay: 14 }, chanP: { p: [-20, 296 * k], y: -14 * k + 150 * k * (1 - k), mui: -62 * k, xoay: -14 } }, t, may(s.st, [L(2.3, 1.8, t / 2), L(.50, .36, t / 2), L(1.0, .7, t / 2)], [.05, L(.5, .03, e(t / 1.2)), L(-.1, -.42, t / 2)], 42)); s.te(t); };
M('m3', { gio: 'chieu', vetTruot: [.05], trongMep: 2.6 }, nga, (s) => { s.te = toe(s, [.05, MUONG.nuoc, -.75], .62, 60, 1.3); s.r.gon(.05, -.75, .7, 1.4); s.r.gon(.05, -.75, 1.0, 1.1); });
M('m4', { gio: 'chieu' }, (s, t) => P({ ...TU_THE.nam_ngua, ...NET_MAT.hoang, nuoc: true, at: [-.18, MUONG.nuoc - .10 - .10 * e(t / 2), -.86], huong: 0 }, t, may(s.st, [.9 - .16 * t, .55 - .06 * t, .55 - .12 * t], [-.18, -.30, -.6], 40)), (s) => { for (let q = 0; q < 2; q += .7) s.r.gon(-.2, -.5, q, 1.1); });
// bàn tay cận cảnh trên một thanh gỗ
const tayC = (id, kieu, w, at, da, daT, ao) => registerShot(id, { init(T) { const st = T.stage({ mood: 'day', fov: 30, ground: false }), go = new THREE.Mesh(new THREE.BoxGeometry(.9, .034, .012), new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: .9 })), nen = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: '#1b1a1c' })); nen.position.set(0, 1, -.6); go.position.set(0, 1, 0); go.rotation.z = -.12; go.userData.dynamic = true; st.add(nen); st.add(go); const N = datGio(st, 'dem', { trong: true }); N.den({ at: [.25, 1.25, .35], manh: 1.1, tam: 1.4, mau: '#ffbf80' }); const m = tayVe(kieu, w, da, daT, ao); m.position.set(...at); m.rotation.z = -.12; st.add(m); return { st, m, at }; }, draw(s, t) { s.m.position.x = s.at[0] + .0015 * Math.sin(t * 27); may(s.st, [.05 - .05 * t, 1.02, .62 - .05 * t], [0, 1, 0], 30); } });
tayC('m5', 'gia_nam', .22, [-.06, 1.0, .02], '#cfc6ba', '#948b80', '#6a5a58');
tayC('m6', 'bam', .24, [-.10, 1.055, .02], '#e2c3a4', '#b08a68', '#c7a437');
