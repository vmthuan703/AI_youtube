// Người 3D có khớp: lưới từ dung.py + xương + tô hoạt hình (bậc sáng, viền mực) + mặt vẽ dán lên khối đầu
import * as THREE from 'three';
import { NVS } from '/engine/nguoi2d_dan.js';
import * as DAU from './dau_net.js';
import { canMat } from './can_mat.js';
const R = Math.PI / 180, MUC = '#1b2440';
export const SANG = { toi: { value: new THREE.Color('#8d7fb8') }, sang: { value: new THREE.Color('#ffffff') }, rimP: { value: new THREE.Vector3(0, 1, 5) }, rimC: { value: new THREE.Color('#ffb066') }, rimK: { value: 0 }, nguong: { value: 0.32 }, day: { value: 4.6 }, bu: { value: 0 } };
const BU = `
vec3 sRGB3(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,c)); }
vec3 lin3(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055,vec3(2.4)), step(.04045,c)); }
vec3 buMau(vec3 L){ vec3 v0=clamp(sRGB3(L),0.,1.), v=v0; for(int i=0;i<3;i++){ vec3 q=v*v; vec3 d=vec3(
 dot(v,vec3(200.8,38.5,-81.3))+dot(q,vec3(-165.1,-25.9,64.0))-35.7, dot(v,vec3(-19.0,231.6,-28.7))+dot(q,vec3(15.5,-197.3,20.9))-34.9, dot(v,vec3(5.5,-164.9,244.6))+dot(q,vec3(-7.9,123.3,-211.2))+7.0)/255.;
 v=clamp(v0-.85*clamp(d,-.176,.176),0.,1.);} float t=smoothstep(.8,.88,min(v0.r,min(v0.g,v0.b))); return lin3(mix(v,min(v0,vec3(.933)),t)); }`;
function vatLieu(mau, tr, sau, khung) {
  const m = new THREE.MeshLambertMaterial({ color: mau, toneMapped: false, fog: false }), u = { tTr: { value: tr }, tSau: { value: sau }, kh: { value: new THREE.Vector4(...khung.slice(0, 4)) }, coT: { value: tr ? (khung[4] || 1) : 0 } }; m.muiK = { value: 1 }; m.bong = { value: 0 }; m.bongBen = { value: 0 }; m.sanR = { value: 0 }; m.ngK = { value: 1 };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u, { toi: SANG.toi, sangC: SANG.sang, rimP: SANG.rimP, rimC: SANG.rimC, rimK: SANG.rimK, nguong: SANG.nguong, bu: SANG.bu, bong: m.bong, bongBen: m.bongBen, sanR: m.sanR, ngK: m.ngK, muiK: m.muiK });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRp; varying vec3 vRn; varying vec3 vWp; varying vec3 vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvRp = position; vRn = normal; vWp = (modelMatrix * vec4(transformed,1.)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRp; varying vec3 vRn; varying vec3 vWp; varying vec3 vWn; uniform sampler2D tTr, tSau; uniform vec4 kh; uniform float coT, rimK, nguong, muiK; uniform vec3 toi, sangC, rimP, rimC; uniform float bu, bong, bongBen, sanR, ngK;' + BU)
      .replace('#include <map_fragment>', `if (coT > .5) { vec2 q = (vRp.xy - kh.xy) / (kh.zw - kh.xy); vec4 d = vRn.z > 0. ? texture2D(tTr, q) : texture2D(tSau, q); if (coT > 1.5) { d = texture2D(tTr, q); vec4 e = texture2D(tSau, q); d = mix(d, e, e.a * muiK); if (vRn.z < 0.) d = vec4(0.); } d.a *= smoothstep(.02, .22, abs(vRn.z)); diffuseColor.rgb = mix(diffuseColor.rgb, d.rgb / max(d.a, .001), d.a * step(.004, d.a)); }`)
      .replace('#include <opaque_fragment>', `
        vec3 md = max(diffuseColor.rgb, vec3(.02)); md = diffuseColor.rgb; if (bong > 0.) { float h = vRp.y - sanR; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.16,.10), bong * smoothstep(78., 34., h + 7. * sin(vRp.x * .22) * cos(vRp.z * .17)) * smoothstep(20., 34., h + vRp.z * .12) * (bongBen == 0. ? 1. : smoothstep(-8., 8., vRp.x * bongBen))); } float l = dot(reflectedLight.directDiffuse / md, vec3(.333)) * 3.14159;
        float b1 = smoothstep(nguong * ngK - .05, nguong * ngK + .05, l), b2 = smoothstep(nguong + .45, nguong + .75, l);
        vec3 N = normalize(vWn), Vw = normalize(cameraPosition - vWp); float fr = 1. - max(dot(N, Vw), 0.);
        vec3 c = diffuseColor.rgb * mix(toi * (1. - .16 * smoothstep(.35, .8, fr)), sangC * (.93 + .07 * b2), b1);
        vec3 Lr = normalize(rimP - vWp); float r = smoothstep(.3, .42, dot(N, Lr)) * smoothstep(.5, .58, fr); c = mix(c, (diffuseColor.rgb * .45 + .55) * rimC, r * rimK * smoothstep(.1, -.35, dot(Vw, Lr)) * smoothstep(.06, .3, dot(diffuseColor.rgb, vec3(.3, .55, .15))));
        outgoingLight = bu > .5 ? buMau(c) : c;
        #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'ng3d'; return m; }
const vien = (k = 1) => { const m = new THREE.MeshBasicMaterial({ color: MUC, side: THREE.BackSide, toneMapped: false, fog: false });
  m.onBeforeCompile = (s) => { s.uniforms.day = SANG.day; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float day;').replace('#include <project_vertex>', `
    #ifndef USE_SKINNING
    vec3 objectNormal = normal;
    #endif
    vec4 mvPosition = modelViewMatrix * vec4(transformed,1.); vec3 nV = normalize(normalMatrix * objectNormal); float zz = max(-mvPosition.z, .1); mvPosition.xyz += nV * clamp(day * ${k.toFixed(2)} * pow(zz / 1.5, -.35), 2., 7.) / 1080. * 2. * zz / projectionMatrix[1][1]; mvPosition.xyz *= 1. + .005 / zz; gl_Position = projectionMatrix * mvPosition;`); };
  m.customProgramCacheKey = () => 'vien' + k; return m; };
// mặt nạ người: để bộ lọc nét cọ và nét mực của bộ cảnh chừa người ra
const matNa = (U) => { const m = vien(1); m.side = THREE.DoubleSide; const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('uniform float day;', 'uniform float day; varying float vZ;').replace('gl_Position = projectionMatrix * mvPosition;', 'vZ = -mvPosition.z; gl_Position = projectionMatrix * mvPosition;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZ; uniform sampler2D tD; uniform vec2 res, nf;').replace('#include <dithering_fragment>', 'float dd = texture2D(tD, gl_FragCoord.xy / res).x, sz = nf.x * nf.y / (nf.y - dd * (nf.y - nf.x)); if (sz < vZ - 0.06) discard; gl_FragColor = vec4(1., vZ / 200., 0., 1.);'); }; m.customProgramCacheKey = () => 'matna'; return m; };
export { vatLieu, vien };
export function chuaNguoi(st, ds, vat = []) { if (!st.inkScene || !st.cine) return; const rt = st.cine.depthRT, U = { tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(rt.width, rt.height) }, nf: { value: new THREE.Vector2(st.camera.near, st.camera.far) } }, M = matNa(U);
  for (const n of ds) { const g = new THREE.Group(); g.matrixAutoUpdate = false; for (const k in n.luoi) { const a = n.luoi[k], b = new THREE.SkinnedMesh(a.geometry, M); b.bind(a.skeleton, new THREE.Matrix4()); b.frustumCulled = false; b.matrixAutoUpdate = false; b.updateMatrixWorld = () => {}; b.onBeforeRender = () => {}; b.matrixWorld = a.matrixWorld; b.bindMatrixInverse = a.bindMatrixInverse; g.add(b); } g.updateMatrixWorld = () => {}; st.inkScene.add(g); }
  for (const a of vat) { const b = new THREE.Mesh(a.geometry, M); b.frustumCulled = false; b.matrixAutoUpdate = false; b.updateMatrixWorld = () => {}; b.matrixWorld = a.matrixWorld; st.inkScene.add(b); } }
const svgAnh = (inner, box, w) => new Promise((ok, loi) => { const [x, y, a, b] = box, i = new Image(), h = Math.round(w * b / a); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); ok(c); }; i.onerror = loi; i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${a} ${b}" width="${w}" height="${h}"><defs>${DAU.DEFS}</defs>${inner}</svg>`); });
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; };
const S = DAU.S;
function hoaTiet(ten, nv) {   // nét vẽ trên áo, quần (toạ độ: x, -y)
  const o = (x, y) => `<circle cx="${x}" cy="${-y}" r="4" fill="${nv.mau}" stroke="${DAU.K}" stroke-width="2.6"/>`, n = nv.nep;
  if (ten === 'me' || nv.ao === 'canh') return { ao: [S('M2,-345 L2,-60 L2,20', 3.4) + [300, 242, 184, 126, 68].map((y) => o(11, y)).join('') + (nv.tui === 0 ? '' : S('M-72,-72 L-30,-76 L-31,-20 Q-50,-8 -73,-20Z M72,-72 L30,-76 L31,-20 Q50,-8 73,-20Z', 3)) + S('M-50,-318 C-38,-290 -40,-260 -48,-236 M50,-318 C38,-290 40,-260 48,-236 M-78,-120 Q-52,-112 -40,-96 M78,-128 Q56,-118 48,-104', 3, n), S('M0,-345 L0,20 M-28,-322 Q0,-314 28,-322 M-60,-110 Q-34,-100 -24,-84 M60,-118 Q36,-108 26,-92', 3, n)],
    quan: [S('M0,-12 L0,30', 3.2), '<g/>'] };
  return { ao: [S('M-84,-8 Q0,4 84,-8', 3, n) + S('M-54,-318 C-42,-290 -44,-260 -50,-236 M54,-318 C42,-290 44,-260 50,-236 M-72,-90 Q-56,-78 -52,-58 M72,-90 Q56,-78 52,-58', 3, n), S('M-84,-8 Q0,4 84,-8 M-60,-90 Q-40,-78 -34,-58 M60,-90 Q40,-78 34,-58', 3, n)], quan: [S('M0,-12 L0,40', 3.2) + S('M-100,172 Q-60,186 -14,178 M100,172 Q60,186 14,178', 2.6, '#2b5688'), S('M-100,172 Q-60,186 -14,178 M100,172 Q60,186 14,178', 2.6, '#2b5688')] }; }
const RIENG = {
  nhin: (kh) => S('M-54,-26 C-42,-30 -28,-40 -16,-56 M54,-26 C42,-30 28,-40 16,-56', 5) + S('M-5,-46 Q0,-40 5,-46', 2.8) + [-27, 27].map((x) => `<ellipse cx="${x}" cy="-2" rx="15" ry="15" fill="#fff" stroke="${DAU.K}" stroke-width="4"/><ellipse cx="${x + (kh.lx || 0) * 6}" cy="${-1 + (kh.ly || 0) * 4}" rx="7" ry="9.5" fill="${DAU.K}"/>`).join('') + S('M-44,14 Q-29,21 -14,15 M44,14 Q29,21 14,15', 3) + DAU.X('M-24,60 C-8,54 8,54 24,60 C27,68 25,76 21,79 C8,75 -8,75 -21,79 C-25,76 -27,68 -24,60Z', '#fff', 4.4, S('M-30,68 Q0,64 30,68 M0,50 L0,86', 2.2)) + DAU.X('M58,-44 C66,-32 66,-22 58,-21 C50,-22 50,-32 58,-44Z', '#bfe6fb', 3),
  dau: () => S('M-56,-22 C-44,-34 -30,-32 -15,-17 M56,-22 C44,-34 30,-32 15,-17', 5) + S('M-6,-30 L-4,-18 M6,-30 L4,-18', 3) + S('M-44,-11 L-18,2 L-43,12 M44,-11 L18,2 L43,12', 5) + DAU.X('M-31,54 C-12,46 12,46 31,54 C36,66 32,80 26,84 C10,78 -10,78 -26,84 C-32,80 -36,66 -31,54Z', '#fff', 4.6, S('M-40,67 Q0,60 40,67 M-11,44 L-10,90 M11,44 L10,90', 2.2)) + DAU.X('M58,-44 C66,-32 66,-22 58,-21 C50,-22 50,-32 58,-44Z', '#bfe6fb', 3),
  hoang: () => S('M-52,-46 C-42,-58 -26,-60 -14,-50 M52,-46 C42,-58 26,-60 14,-50', 5) + ['-27', '27'].map((x) => `<ellipse cx="${x}" cy="-2" rx="20" ry="24" fill="#fff" stroke="${DAU.K}" stroke-width="4"/><ellipse cx="${x}" cy="0" rx="5.5" ry="6.5" fill="${DAU.K}"/>`).join('') + DAU.X('M-20,88 C-24,62 -12,52 0,52 C12,52 24,62 20,88 C10,80 -10,80 -20,88Z', DAU.LI, 4.4) };
export const tronSo = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
const Q = (x, y, z, o = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x * R, y * R, z * R, o));
// 5.9.0: vai dùng chung thân với vai khác (khác màu, khác mặt): đứa kia và Tèo ma da mang xác Tèo
const THAN = { kia: 'teo', mada: 'teo' };
export async function nguoi(ten, o = {}) {
  const base = o.base || '/engine/nguoi3d/', f = THAN[ten] || ten, j = await (await fetch(base + f + '.json')).json(), b = await (await fetch(base + f + '.bin')).arrayBuffer(), nv = { ...NVS[ten], dep: null, ...(o.nv || {}) };
  const root = new THREE.Group(), trong = new THREE.Group(); root.add(trong); trong.scale.setScalar(o.m || 0.001);
  // xương
  const X = {}, ds = []; for (const k of j.xuong) { const q = new THREE.Bone(); q.name = k.n; const w = new THREE.Matrix4().compose(new THREE.Vector3(...k.pos), Q(0, 0, k.rot), new THREE.Vector3(1, 1, 1)); q.w0 = w; const pa = k.p && X[k.p], l = pa ? pa.w0.clone().invert().multiply(w) : w; l.decompose(q.position, q.quaternion, q.scale); q.p0 = q.position.clone(); q.q0 = q.quaternion.clone(); (pa || trong).add(q); X[k.n] = q; ds.push(q); }
  const sk = new THREE.Skeleton(ds, ds.map((q) => q.w0.clone().invert()));
  const H = j.H0, ht = hoaTiet(ten, nv), mau = { sk: nv.sk, toc: nv.toc, mau: nv.mau, vien: nv.vien, mauQuan: nv.mauQuan }, luoi = {}, rong = tex(document.createElement('canvas'));
  for (const p of j.phan) { let a = p.at; const lay = (T, n) => { const r = new T(b.slice(a, a + n * T.BYTES_PER_ELEMENT)); a += n * T.BYTES_PER_ELEMENT; return r; };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(lay(Float32Array, p.nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(lay(Float32Array, p.nv * 3), 3)); g.setAttribute('skinWeight', new THREE.BufferAttribute(lay(Float32Array, p.nv * 4), 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(lay(Uint16Array, p.nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(lay(Uint32Array, p.nt * 3), 1));
    let tr = null, sau = null, kh = [0, 0, 1, 1];
    if (ht[p.ten]) { const bx = [-300, -400, 600, 900]; tr = tex(await svgAnh(ht[p.ten][0], bx, 1600)); sau = tex(await svgAnh(ht[p.ten][1], bx, 1600)); kh = [-300, -500, 300, 400]; }
    if (p.ten === 'mat') { tr = tex(await svgAnh('<g/>', [-120, -120, 240, 240], 1024)); sau = tex(await svgAnh(DAU.S('M-2,20 L-12,32 L-5,42', 3.8), [-120, -120, 240, 240], 1024)); const z = j.hs; kh = [H[0] - 120 * z * j.sx, H[1] - 120 * z * j.sy, H[0] + 120 * z * j.sx, H[1] + 120 * z * j.sy, 2]; }
    const m = new THREE.SkinnedMesh(g, vatLieu(mau[p.mau], tr, sau, kh)); m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; if (p.ten.startsWith('tay')) m.material.ngK.value = 0.5; m.userData.dynamic = true; trong.add(m); luoi[p.ten] = m;
    if (p.ten !== 'coao') { const v = new THREE.SkinnedMesh(g, vien(p.ten.startsWith('tay') || p.ten.startsWith('chan') ? 0.85 : 1)); v.bind(sk, new THREE.Matrix4()); v.frustumCulled = false; v.userData.dynamic = v.userData.vien = true; v.renderOrder = -1; trong.add(v); } }
  luoi.chanT.material.sanR.value = j.san; const me = { root, bong: (k, ben) => { luoi.chanT.material.bong.value = k; luoi.chanT.material.bongBen.value = ben === 'T' ? 1 : ben === 'P' ? -1 : 0; me.bongBen = ben || null; }, trong, X, j, nv, luoi, S: o.m || 0.001 };
  // mặt: ex = tên nét mặt, kh = ghi đè {may,mat,mieng,lx,ly}; vẽ sẵn rồi nhớ lại
  const nho = new Map(); me.mat = async (ex = 'thuong', kh = {}) => { const k = ex + JSON.stringify(kh); if (!nho.has(k)) { DAU.setNV(nv); let s = RIENG[ex] ? RIENG[ex](kh) : DAU.net(ex, 'truoc', kh); if (kh.can) s = canMat(s, ex, kh.can, ten); nho.set(k, tex(await svgAnh((o.themMat?.(ex) || '') + s, [-120, -120, 240, 240], 1024))); } me.matDang = k; return nho.get(k); };
  me.datMat = (t) => { const m = luoi.mat.material; m.userData.t = t; me._u ??= null; luoi.mat.onBeforeRender = (r, s, cam) => { const d = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld).applyMatrix4(X.dau.matrixWorld.clone().invert()), a = Math.abs(Math.atan2(d.x, d.z)) / R, v = d.clone().sub(tamDau), ng = Math.abs(Math.atan2(v.y, Math.hypot(v.x, v.z))) / R; m.muiK.value = (1 - Math.min(1, Math.max(0, (a - 3) / 2))) * (1 - Math.min(1, Math.max(0, (ng - 12) / 4)));   /* 6.2.0: cúi/ngẩng thì tắt nét mũi vẽ, không thì nó kéo thành vệt đen trên sống mũi 3D */ m.uniformsNeedUpdate = true; }; m.tTr = t; capMat(); };
  const capMat = () => { const u = luoi.mat.material.uT; if (u) u.value = luoi.mat.material.tTr; };
  { const m = luoi.mat.material, f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); m.uT = s.uniforms.tTr; if (m.tTr) m.uT.value = m.tTr; }; m.customProgramCacheKey = () => 'ng3d'; }
  // ---------------- tạo dáng: góc theo độ; tay/chân nhận đích trong hệ của người (đơn vị vẽ, gốc = sàn giữa hai chân)
  const v3 = (a) => new THREE.Vector3(...a), san = j.san;
  me.sanY = san; me.hut = {}; me.dung = (p) => { me.p = p;
    for (const q of ds) { q.position.copy(q.p0); q.quaternion.copy(q.q0); q.scale.set(1, 1, 1); }
    trong.position.y = -san * me.S; const h = p.hong || [0, 0, 0]; X.hong.position.set(h[0], p.hong ? h[1] + san : 0, h[2]); X.hong.quaternion.copy(Q(...(p.hongQ || [0, 0, 0]), 'YXZ'));
    const l = p.lung || [0, 0, 0]; ['lung1', 'lung2', 'nguc'].forEach((n, i) => X[n].quaternion.copy(Q(l[0] * [.3, .36, .34][i], l[1] / 3, l[2] / 3, 'YXZ')));
    const d = p.dau || [0, 0, 0]; X.co.quaternion.copy(Q(d[0] * .45, d[1] * .4, d[2] * .5, 'YXZ')); X.dau.quaternion.copy(Q(d[0] * .55, d[1] * .6, d[2] * .5, 'YXZ'));
    for (const [b, s] of [['T', 1], ['P', -1]]) { const w = p['vai' + b] || [0, 0]; X['vai' + b].position.add(new THREE.Vector3(0, w[0] * 18, w[1] * 22)); X['vai' + b].quaternion.copy(Q(0, -s * w[1] * 12, s * w[0] * 12)); }
    X.hong.updateWorldMatrix(true, true); trong.updateWorldMatrix(true, false); const inv = trong.matrixWorld.clone().invert(), tai = (q) => new THREE.Vector3().setFromMatrixPosition(q.matrixWorld).applyMatrix4(inv);
    const quayTheo = (q) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(new THREE.Matrix4().multiplyMatrices(inv, q.matrixWorld)));
    // hai khúc tới đích: cực = hướng khuỷu/gối chĩa ra
    const ik = (a, c, g, dich, cuc, L1, L2, truc) => { const A = tai(a), T = dich.clone().sub(A), dd = Math.min(T.length(), L1 + L2 - .5), n = T.clone().normalize(), p2 = cuc.clone().addScaledVector(n, -cuc.dot(n)).normalize(), x = (L1 * L1 + dd * dd - L2 * L2) / (2 * dd), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), E = A.clone().addScaledVector(n, x).addScaledVector(p2, y), Z = A.clone().addScaledVector(n, dd);
      const tr = new THREE.Vector3().crossVectors(p2, n).normalize(); // trục gập
      const khungQ = (u) => { const Y = u.clone().negate(), Xx = truc === 'x' ? tr.clone() : null; if (truc === 'x') { const Zz = new THREE.Vector3().crossVectors(Xx, Y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx, Y, Zz)); } const Zz = tr.clone().multiplyScalar(truc.s), X2 = new THREE.Vector3().crossVectors(Y, Zz); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X2, Y, Zz)); };
      const q1 = khungQ(E.clone().sub(A).normalize()), q2 = khungQ(Z.clone().sub(E).normalize()), pq = quayTheo(a.parent); a.quaternion.copy(pq.clone().invert().multiply(q1)); c.quaternion.copy(q1.clone().invert().multiply(q2)); g.quaternion.copy(new THREE.Quaternion().slerp(c.quaternion, .5)); a.updateWorldMatrix(false, true); return { E, Z, q2, hut: T.length() - (L1 + L2 - .5) }; };
    const L = j.leg; for (const [b, s] of [['T', 1], ['P', -1]]) {
      const c = p['chan' + b] || {}, dc = v3(c.at || [s * L.ax, 0, 0]); dc.y += san + (L.ay - san); dc.z += -4; const f = c.ban || [0, s * 8, 0];
      const goc = Q(...f, 'YXZ'); if (c.mui) { const m = new THREE.Vector3(0, san + 10 - L.ay, 50).applyQuaternion(goc), m0 = new THREE.Vector3(0, san + 10 - L.ay, 50).applyQuaternion(Q(0, f[1], 0)); dc.add(m0).sub(m); }
      me.hut['chan' + b] = ik(X['dui' + b], X['ong' + b], X['goi' + b], dc, v3(c.goi || [s * .25, 0, 1]), Math.hypot(L.kx - L.hx, L.ky + 5, 3), Math.hypot(L.ax - L.kx, L.ay - L.ky, 7), 'x').hut;
      X['ban' + b].quaternion.copy(quayTheo(X['ong' + b]).invert().multiply(goc)); X['ngon' + b].quaternion.copy(Q(c.ngon || 0, 0, 0));
      const giai = (t) => { if (!t.om) return t; const [bo, cach, rr, xuoi = .35, sau = 38] = t.om, w = new THREE.Matrix4().multiplyMatrices(inv, X[bo].matrixWorld), tam = new THREE.Vector3(0, -cach, 0).applyMatrix4(w), tr = new THREE.Vector3(0, -1, 0).applyQuaternion(quayTheo(X[bo])), hq = quayTheo(X.hong), ben = new THREE.Vector3(s, 0, 0).applyQuaternion(hq); ben.addScaledVector(tr, -ben.dot(tr)).normalize();
        const tru = new THREE.Vector3().crossVectors(ben, tr).multiplyScalar(s).normalize(); if (tru.dot(new THREE.Vector3(0, 0, 1).applyQuaternion(hq)) < 0) tru.negate(); const hg = tru.clone().addScaledVector(tr, xuoi).normalize(), co2 = tam.clone().addScaledVector(ben, rr + 10).addScaledVector(hg, -sau);
        t = { ...t, at: [co2.x, co2.y - san, co2.z], lg: ben.clone().negate().toArray(), huong: hg.toArray() }; return t; };
      let t = p['tay' + b] || {}; if (t.tron) { const [A0, B0, k] = t.tron, A = giai(A0), B = giai(B0), g = (n, d) => tronSo(A[n] ?? d, B[n] ?? d, k), m4 = (x) => Array.isArray(x) ? x : [x, x, x, x]; t = { at: g('at'), khuyu: g('khuyu', [s * .5, -.5, -.8]), lg: g('lg', [-s, 0, 0]), huong: g('huong', [0, -1, 0]), co: tronSo(m4(A.co ?? 18), m4(B.co ?? 18), k), cai: g('cai', 0), xoe: g('xoe', 0) }; } else t = giai(t);
      if (t.at) { const dt = v3(t.at); dt.y += san; const r = ik(X['tren' + b], X['duoi' + b], X['khuyu' + b], dt, v3(t.khuyu || [s * .5, -.5, -.8]), j.U, j.D, { s: 1 }); me.hut['tay' + b] = r.hut;
        if (t.lg) { const n = v3(t.lg).normalize(), d2 = v3(t.huong || [0, -1, 0]).normalize(), Y = d2.clone().negate(), Xx = n.clone().multiplyScalar(-s).addScaledVector(Y, n.dot(Y) * s).normalize(), Zz = new THREE.Vector3().crossVectors(Xx, Y); X['tay' + b].quaternion.copy(quayTheo(X['duoi' + b]).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx, Y, Zz)))); } else X['tay' + b].quaternion.copy(Q(...(t.ban || [0, 0, 0]))); }
      else { const g = t.goc || [0, 0, 8]; X['tren' + b].quaternion.copy(Q(g[0], g[1], s * g[2])); const k = t.gap ?? 12; X['duoi' + b].quaternion.copy(Q(-k, 0, 0)); X['khuyu' + b].quaternion.copy(Q(-k / 2, 0, 0)); X['tay' + b].quaternion.copy(Q(...(t.ban || [0, 0, 0]))); }
      const co = t.co ?? 18, cs = Array.isArray(co) ? co : [co, co, co, co]; for (let i = 0; i < 4; i++) { X[`n${i}a${b}`].quaternion.copy(Q((t.xoe || 0) * (i - 1.5) * -9, 0, -s * cs[i])); X[`n${i}b${b}`].quaternion.copy(Q(0, 0, -s * cs[i] * 1.1)); }
      const cc = t.cai ?? 0; X['caia' + b].quaternion.copy(Q(cc * .5, 0, -s * cc * .5)); X['caib' + b].quaternion.copy(Q(cc * .4, 0, -s * cc * .4)); }
    root.updateMatrixWorld(true); };
  // điểm của xương trong thế giới (gắn đồ vật vào tay)
  me.diem = (n, d = [0, 0, 0]) => new THREE.Vector3(...d).applyMatrix4(X[n].matrixWorld);
  // 6.1.0: motion QC (engine/qc3d.js) finds people by name 'character' + joints() + parts.head. Without these it saw no 3D person
  // since 6.0.0 (clip, support, framing, face hidden, shirt contrast all passed empty). k = hip height / 0.62 (the old rig's k = 1).
  root.name = 'character'; root.userData.label = String(ten).toUpperCase(); root.userData.ao = nv.mau; root.parts = { head: luoi.mat };
  const tamDau = new THREE.Vector3(...H).applyMatrix4(X.dau.w0.clone().invert()), k0 = -san * me.S / 0.62, V = () => new THREE.Vector3();
  root.joints = () => { const p = (n) => me.diem(n), ben = (b) => ({ sh: p('tren' + b), el: p('duoi' + b), wr: p('tay' + b), hp: p('dui' + b), kn: p('ong' + b), an: p('ban' + b) });
    return { L: ben('T'), R: ben('P'), pelvis: p('hong'), neck: p('co'), chest: p('nguc'), head: tamDau.clone().applyMatrix4(X.dau.matrixWorld),
      k: k0 * root.getWorldScale(V()).y, floor: root.getWorldPosition(V()).y, moving: !!root.userData.moving }; };
  return me; }

// bản đồ nhòe nền cũng nở theo viền mực, để viền không bị nhòe lem
export const nhoeGiuVien = (bk) => { const m = bk.materialDepth; if (!m || m.userData.nv) return; m.userData.nv = 1; m.onBeforeCompile = (s) => { s.uniforms.day = SANG.day; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float day;').replace('#include <project_vertex>', `#include <project_vertex>
  #ifdef USE_SKINNING
    mat4 sk3 = skinWeight.x*boneMatX + skinWeight.y*boneMatY + skinWeight.z*boneMatZ + skinWeight.w*boneMatW; vec3 n3 = normalize(normalMatrix * (bindMatrixInverse * sk3 * bindMatrix * vec4(normal, 0.)).xyz); float z3 = max(-mvPosition.z, .1);
    mvPosition.xyz += n3 * (day * 1.1 * pow(z3 / 1.5, -.35)) / 1080. * 2. * z3 / projectionMatrix[1][1]; gl_Position = projectionMatrix * mvPosition;
  #endif`); }; m.needsUpdate = true; };
