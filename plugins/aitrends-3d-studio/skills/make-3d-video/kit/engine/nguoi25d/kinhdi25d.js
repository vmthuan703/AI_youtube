// engine/nguoi25d/kinhdi25d.js — 7.3.0: máy quay và ánh sáng cho cảnh kinh dị. Dùng SAU khi đã đặt máy bằng goc() / chen() / may().
//   import { liaVe, xoan, nghiengDan, cheKhe, oNen, demSau, denLay } from '/engine/nguoi25d/kinhdi25d.js';
// Khi nào dùng cái nào: references/quy-tac-nguoi-25d.md, bảng "Góc máy kinh dị".
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const R = Math.PI / 180, kep = (x) => Math.min(1, Math.max(0, x)), em = (x) => { x = kep(x); return x * x * (3 - 2 * x); }, xong = (c) => { c.updateProjectionMatrix(); c.updateMatrixWorld(); return c; };
const bam = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };

/** LIA ĐI RỒI LIA VỀ: khung quen → lia sang chỗ trống → về lại khung quen, lúc này đã có thêm một người.
 *  const k = liaVe(st, t, { di: .4, toi: 1.4, ve: 2.2, het: 3.0, goc: 55 });  if (k.daQua) KIA.dat(..., c)
 *  daQua: máy đã rời hẳn khung đầu nên đổi được cảnh mà người xem không thấy lúc đổi. goc phải lớn hơn bề rộng khung, hàm báo lỗi nếu nhỏ hơn. ngua: ngẩng máy mấy độ ở chỗ kia (máy đang chúc xuống giường mà cửa thì cao) · fov: ống kính ở chỗ kia, nhỏ hơn để vật ở đó to lên, khung không bị trống */
export function liaVe(st, t, { di = .4, toi = 1.4, ve = 2.2, het = 3, goc = 55, ngua = 0, fov } = {}) {
  const c = st.camera, rong = 2 * Math.atan(Math.tan(c.fov * R / 2) * c.aspect) / R; if (Math.abs(goc) < rong + 2) throw new Error(`liaVe: goc ${goc} độ chưa ra hết khung (khung rộng ${rong.toFixed(0)} độ)`);
  const k = em((t - di) / (toi - di)) - em((t - ve) / (het - ve)); c.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), goc * k * R); if (ngua) c.rotateX(ngua * k * R); if (fov) c.fov += (fov - c.fov) * k; return { k, daQua: t >= toi, c: xong(c) };
}
/** NỀN GIÃN (dolly zoom): người giữ nguyên cỡ, căn phòng sau lưng giãn ra hoặc ép lại. at: chỗ giữ nguyên cỡ (mặt người) · tu, den: khoảng cách máy tới đó (mét) · cao: chiều cao khung tại đó (mét) */
export function xoan(st, at, { huong = 0, el = 3, tu = 1.2, den = 2.6, cao = .6, u = 0, lech = 0 } = {}) {
  const c = st.camera, d = tu + (den - tu) * em(u), a = huong * R, e = el * R, n = new THREE.Vector3(...at); c.up.set(0, 1, 0); c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(n); c.lookAt(n); c.fov = 2 * Math.atan(cao / 2 / d) / R; c.updateProjectionMatrix(); c.translateX(-lech * cao / 2 * c.aspect); return xong(c);
}
/** NGHIÊNG DẦN: khung lệch từng chút, người xem thấy khó chịu trước khi biết vì sao. do: [đầu, cuối] độ (đừng quá 9) */
export function nghiengDan(st, u, doNg = [0, 7]) { st.camera.rotateZ((doNg[0] + (doNg[1] - doNg[0]) * em(u)) * R); return xong(st.camera); }
/** ĐỨNG SẴN Ở NỀN: chỗ trên sàn ứng với điểm (x, y) của khung, x, y từ -1 đến 1. Trả về [x, y, z] để đặt `at` của người đứng nền; null khi điểm đó không phải sàn */
export function oNen(st, x, y, san = 0) { const c = st.camera; c.updateMatrixWorld(); const p = c.position, v = new THREE.Vector3(x, y, .5).unproject(c).sub(p).normalize(); if (v.y > -.004) return null; const d = (san - p.y) / v.y; return [p.x + v.x * d, san, p.z + v.z * d]; }

const CHE = {   // m: 1 = nhìn thấy, 0 = bị che
  cua: 'float a = abs(p.x - o.x) / o.z; m = 1. - smoothstep(.86, 1.06, a + .05 * sin(p.y * 9.) * .3); vien = exp(-pow((a - 1.) / .09, 2.));',
  khe: 'float a = abs(p.y - o.y) / o.z; m = 1. - smoothstep(.80, 1.08, a); vien = exp(-pow((a - 1.) / .12, 2.)) * .7;',
  liep: 'float a = abs(fract((p.x + p.y * .06 - o.x) / (o.z * 2.)) - .5) * 2.; m = smoothstep(.40, .56, a); float b = abs(fract((p.y - o.y) / .62) - .5) * 2.; m *= smoothstep(.10, .17, b); vien = exp(-pow((a - .48) / .06, 2.)) * .8;',
  la: 'float a = 0.; for (int i = 0; i < 11; i++) { float f = float(i); vec2 g = vec2(sin(f * 2.4) * (1.02 + .22 * sin(f * 5.1)), cos(f * 2.4) * (.58 + .12 * sin(f * 3.7))) + .012 * vec2(sin(t * .8 + f), cos(t * .7 + f * 2.)); vec2 q = p - g; float r = f * 1.9 + .06 * sin(t * .9 + f); q = mat2(cos(r), -sin(r), sin(r), cos(r)) * q; q /= vec2(.13, .46) * (.8 + .5 * abs(sin(f * 7.))); a = max(a, 1. - smoothstep(.72, 1.02, length(q))); } m = 1. - a; vien = 0.;',
};
/** NHÌN TRỘM: che khung bằng khe cửa ('cua'), khe dưới cửa ('khe'), phên liếp ('liep') hoặc lá ('la'). Gọi ở init: s.che = cheKhe(st, 'cua', { rong: .3 }); mỗi khung: s.che.dat(t, { x, y, rong, dam }).
 *  x, y: tâm khe (0 = giữa khung, bề dọc -0,5..0,5) · rong: nửa bề rộng khe · dam: độ đen 0..1 */
export function cheKhe(st, kieu = 'cua', o = {}) {
  if (!CHE[kieu]) throw new Error(`cheKhe: không có kiểu "${kieu}" (có ${Object.keys(CHE).join(', ')})`);
  const u = { tDiffuse: { value: null }, t: { value: 0 }, o: { value: new THREE.Vector3(o.x ?? 0, o.y ?? 0, o.rong ?? .3) }, dam: { value: o.dam ?? .985 }, tl: { value: st.camera.aspect || 16 / 9 }, mau: { value: new THREE.Color(o.mau || '#1c1410') } };
  const ps = new ShaderPass({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float t, dam, tl; uniform vec3 o, mau; varying vec2 vUv; void main(){ vec2 p = (vUv - .5) * vec2(tl, 1.); float m = 1., vien = 0.; ${CHE[kieu]} vec3 c = texture2D(tDiffuse, vUv).rgb; float s = dot(c, vec3(.3, .6, .1)); c = mix(mau * .10, c, mix(1., m, dam)) + vien * (1. - m) * mau * (.5 + 1.5 * s); gl_FragColor = vec4(c, 1.); }` });
  st.composer.addPass(ps); const v = ps.uniforms; return { ps, dat(t, q = {}) { v.t.value = t; v.tl.value = st.camera.aspect; if (q.x != null) v.o.value.x = q.x; if (q.y != null) v.o.value.y = q.y; if (q.rong != null) v.o.value.z = q.rong; if (q.dam != null) v.dam.value = q.dam; } };
}
/** ĐÊM SÂU: sau dem() / datGio(): chỉ quanh ngọn đèn là sáng, còn lại chìm hẳn. sau: 0..1 (0,55 là đêm kinh dị còn đọc được hình; quá 0,8 thì điện thoại không thấy gì) · mat: phần sáng giữ lại trên mặt người */
export function demSau(st, N, sau = .55, { mat = .6 } = {}) {
  const k = 1 - sau, T0 = N.U.dToi.value.clone(), S0 = N.U.dSuong.value.clone(), o = st.own, G = { s: o?.sunI ?? st.sun.intensity, h: o?.hemiI ?? st.hemi.intensity, f: o?.face ?? st.faceLight?.intensity ?? 0 };
  const dat = (q = 1) => { const a = 1 - (1 - k) * q; N.U.dToi.value.copy(T0).multiplyScalar(a); N.U.dSuong.value.copy(S0).multiplyScalar(.35 + .65 * a); const h = G.h * (.35 + .65 * a), f = G.f * (mat + (1 - mat) * a), s = G.s * (.45 + .55 * a); st.hemi.intensity = h; st.sun.intensity = s; if (st.faceLight) st.faceLight.intensity = f; if (o) Object.assign(o, { hemiI: h, sunI: s, face: f }); };
  dat(); return { dat };
}
/** ĐÈN SẮP TẮT: nhân vào độ sáng của ngọn đèn. Chập chờn không đều (không phải sóng đều), lâu lâu thắt lại; tat: giây bắt đầu lịm, dai: lịm trong mấy giây, het: còn lại bao nhiêu */
export function denLay(t, { manh = .22, that = [], tat, dai = 1.2, het = 0, hat = 3 } = {}) {
  const n = (f, s) => { const x = t * f, i = Math.floor(x), q = x - i, w = q * q * (3 - 2 * q); return bam(i + s * 31 + hat) * (1 - w) + bam(i + 1 + s * 31 + hat) * w; };
  let k = 1 - manh * (.55 * n(7, 1) + .45 * n(17, 2)); for (const g of that) { const a = t - g; if (a > 0 && a < .5) k *= 1 - .72 * Math.sin(Math.PI * Math.min(1, a / .5)) ** .7; }
  if (tat != null && t > tat) { const a = kep((t - tat) / dai); k *= het + (1 - het) * (1 - em(a)) * (1 + .35 * Math.sin(t * 34) * a * (1 - a) * 4); } return Math.max(0, k);
}
