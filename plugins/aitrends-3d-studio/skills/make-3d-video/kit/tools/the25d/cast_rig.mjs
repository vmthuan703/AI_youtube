// ============================================================================
// CAST_RIG.MJS (v2 — Kinh dị & Khác biệt rõ rệt)
// 5 nhân vật gia đình Việt Nam phong cách "Tiệm Ảnh Thờ":
//   - khoa   (15t): Bản chuẩn áo trắng xám + khăn đỏ
//   - be_na  (10t): Váy liền thân vàng đất cổ lá sen + tất trắng, mắt to đồng tử nhỏ vô hồn, kẹp lệch
//   - ba_noi (70t): Áo bà ba tím mận + khăn choàng cổ, lưng còng, má hóp sọc nhăn, mắt đục mờ, búi bạc xổ sợi
//   - bo     (40t): Vai rộng hàm vuông, áo rêu trầm + thắt lưng, kính lóe sáng mờ che mắt, cau mày & râu lún phún
//   - me     (40t): Tóc đen dài xõa rủ che nhẹ 1 bên mắt, cổ gầy lộ xương quai xanh, áo cổ V đỏ rượu, mắt thẫn thờ
// ============================================================================

import {
  PALETTE, EXPRESSIONS, RIG_META,
  ik2, buildLightingFilter, walkPoseSide, idlePose, autoBlink, lipSyncMouth, interpolatePose,
} from './khoa_rig.mjs';

export { EXPRESSIONS, RIG_META, ik2, buildLightingFilter, walkPoseSide, idlePose, autoBlink, lipSyncMouth, interpolatePose };

const { INK, SOCKET } = PALETTE;
const LW = 4.5, FW = 3.2, IN = 1.8;

let _uid = 0;
export function resetCastUid() { _uid = 0; }
const nextId = (p) => `c${p}${_uid++}`;

const S = (o) => `stroke="${INK}" stroke-width="${o ?? LW}" stroke-linejoin="round" stroke-linecap="round"`;
const rad = (d) => (d * Math.PI) / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const sstep = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const angOf = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]) * -180 / Math.PI;

const mmul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const mrot = (deg, px, py) => {
  const r = rad(deg), c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py];
};
const mtr = (x, y) => [1, 0, 0, 1, x, y];
const mapp = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const mstr = (m) => `matrix(${m.map(v => +v.toFixed(4)).join(' ')})`;

// ============================================================================
// 1. HỒ SƠ 5 NHÂN VẬT — PHÂN BIỆT RÕ HÌNH KHỐI & ĐIỂM GHÊ RỢN RIÊNG
// ============================================================================
export const CHARACTERS = {
  khoa: {
    id: 'khoa', name: 'Khoa (15 tuổi)', age: 15,
    heightScale: 1.0, bodyWidth: 1.0, headScale: 1.0, baseHunch: 0.0, defaultHeadTilt: 0,
    skin: '#dcdfdf', skinD: '#a9aeb0',
    hair: '#151515', strand: '#5d6165', hairStyle: 'khoa',
    shirt: '#d3d6d1', shirtD: '#8e9490', shirtStyle: 'khoa_uniform',
    pant: '#2e3a5a', pantD: '#161c2f', sleeveType: 'short', dressSkirt: false, whiteSocks: false,
    shoe: '#2b2b2b',
    faceShape: 'egg', eyeScale: 1.0, pupilScale: 1.0, noCatchlight: false, cloudyEye: false,
    deepSocket: false, browW: 2.1, defaultMouth: 'flat',
    wrinkles: 0, cheekHatch: false, mole: false, glasses: false, stubble: false, collarbone: false,
  },
  be_na: {
    id: 'be_na', name: 'Bé Na (10 tuổi)', age: 10,
    heightScale: 0.78, bodyWidth: 0.86, headScale: 1.15, baseHunch: 0.0, defaultHeadTilt: -4.5, // hơi nghiêng đầu vô hồn
    skin: '#d7dbdc', skinD: '#9da5a8', // da tái xanh lạnh hơn
    hair: '#111113', strand: '#4d5258', hairStyle: 'pigtails_kid',
    shirt: '#8f743c', shirtD: '#574420', shirtStyle: 'kid_dress', // váy liền cổ lá sen cũ kỹ
    pant: '#c7cac8', pantD: '#949896', sleeveType: 'short', dressSkirt: true, whiteSocks: true, // váy + chân trần tất trắng
    shoe: '#1d1d1f',
    faceShape: 'round_kid', eyeScale: 1.24, pupilScale: 0.62, noCatchlight: true, cloudyEye: false, // mắt to, đồng tử nhỏ không chấm sáng!
    deepSocket: true, browW: 1.7, defaultMouth: 'flat',
    wrinkles: 0, cheekHatch: false, mole: false, glasses: false, stubble: false, collarbone: false,
  },
  ba_noi: {
    id: 'ba_noi', name: 'Bà Nội (70 tuổi)', age: 70,
    heightScale: 0.89, bodyWidth: 0.90, headScale: 1.03, baseHunch: 0.13, defaultHeadTilt: 2.5, // lưng còng rõ rệt
    skin: '#cbd0cc', skinD: '#8f9592', // da xám chì già nua
    hair: '#3a3d42', strand: '#b4b9c0', hairStyle: 'grandma_bun', // búi muối tiêu + sợi xổ lòa xòa
    shirt: '#4f303a', shirtD: '#2e1920', shirtStyle: 'ao_ba_ba', // áo bà ba tím mận + khăn tối choàng cổ
    pant: '#18191f', pantD: '#0b0c10', sleeveType: 'long', dressSkirt: false, whiteSocks: false,
    shoe: '#1f1d1d',
    faceShape: 'elder_gaunt', eyeScale: 0.95, pupilScale: 0.72, noCatchlight: true, cloudyEye: true, // mắt đục mờ như bị cườm!
    deepSocket: true, browW: 1.6, defaultMouth: 'down',
    wrinkles: 3, cheekHatch: true, mole: true, glasses: false, stubble: false, collarbone: false,
  },
  bo: {
    id: 'bo', name: 'Bố (40 tuổi)', age: 40,
    heightScale: 1.11, bodyWidth: 1.18, headScale: 0.97, baseHunch: 0.03, defaultHeadTilt: 0, // cao lớn, vai rộng nhất
    skin: '#cfd2ce', skinD: '#949894',
    hair: '#131315', strand: '#53575c', hairStyle: 'dad_part',
    shirt: '#424e3f', shirtD: '#262e24', shirtStyle: 'dad_polo', // áo xanh rêu đậm + áo lót tối + thắt lưng
    pant: '#22252c', pantD: '#111318', sleeveType: 'short', dressSkirt: false, whiteSocks: false,
    shoe: '#1e1b1a',
    faceShape: 'square_dad', eyeScale: 0.94, pupilScale: 0.85, noCatchlight: true, cloudyEye: false,
    deepSocket: true, browW: 3.3, defaultMouth: 'down',
    wrinkles: 2, cheekHatch: true, mole: false, glasses: true, stubble: true, collarbone: false,
  },
  me: {
    id: 'me', name: 'Mẹ (40 tuổi)', age: 40,
    heightScale: 0.96, bodyWidth: 0.89, headScale: 1.0, baseHunch: 0.02, defaultHeadTilt: 3.0, // gầy mảnh, hơi nghiêng đầu u uất
    skin: '#d4d8d9', skinD: '#9aa0a2',
    hair: '#101012', strand: '#4c5056', hairStyle: 'mom_long_eerie', // tóc đen dài xõa rủ che nhẹ 1 bên mắt!
    shirt: '#692d31', shirtD: '#3e181b', shirtStyle: 'mom_blouse', // áo cổ V sâu lộ xương quai xanh, tay lỡ
    pant: '#1f2129', pantD: '#101218', sleeveType: 'three_quarter', dressSkirt: false, whiteSocks: false,
    shoe: '#201e20',
    faceShape: 'gaunt_mom', eyeScale: 1.06, pupilScale: 0.78, noCatchlight: true, cloudyEye: false,
    deepSocket: true, browW: 1.8, defaultMouth: 'breath',
    wrinkles: 1, cheekHatch: false, mole: false, glasses: false, stubble: false, collarbone: true,
  },
};

// ============================================================================
// 2. HÌNH HỌC & SKINNING DÙNG CHUNG
// ============================================================================
const L_ARM = [Math.hypot(9, 122), Math.hypot(4, 110)];
const L_LEG = [176, 140];
const REST = {
  0:   { ankleL: [-26, 646], ankleR: [26, 646], wristL: [-76, 360], wristR: [76, 360] },
  45:  { ankleN: [-18, 652], ankleF: [24, 640], wristN: [-71, 358], wristF: [50, 350] },
  90:  { ankleN: [0, 646],   ankleF: [0, 646],  wristN: [30, 356],  wristF: [22, 352] },
  135: { ankleN: [-18, 652], ankleF: [24, 640], wristN: [-71, 358], wristF: [50, 350] },
  180: { ankleL: [-26, 646], ankleR: [26, 646], wristL: [-76, 360], wristR: [76, 360] },
};

function normals(pts) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [-dy / L, dx / L];
  });
}
const smooth = (P) => {
  let d = `L${P[0]}`;
  for (let i = 1; i < P.length - 1; i++) {
    d += ` Q${P[i]} ${((P[i][0] + P[i + 1][0]) / 2).toFixed(2)},${((P[i][1] + P[i + 1][1]) / 2).toFixed(2)}`;
  }
  return d + ` L${P[P.length - 1]}`;
};

function skinChain(A, M, E, knots) {
  const l1 = Math.hypot(M[0] - A[0], M[1] - A[1]) || 1;
  const l2 = Math.hypot(E[0] - M[0], E[1] - M[1]) || 1;
  const u1 = unit([M[0] - A[0], M[1] - A[1]]), u2 = unit([E[0] - M[0], E[1] - M[1]]);
  const wAt = (s) => {
    for (let i = 1; i < knots.length; i++) {
      if (s <= knots[i][0] || i === knots.length - 1) {
        const [s0, w0] = knots[i - 1], [s1, w1] = knots[i];
        const k = Math.min(1, Math.max(0, (s - s0) / ((s1 - s0) || 1)));
        return w0 + (w1 - w0) * (k * k * (3 - 2 * k));
      }
    }
    return knots[knots.length - 1][1];
  };
  const phi = Math.acos(Math.min(1, Math.max(-1, u1[0] * u2[0] + u1[1] * u2[1])));
  const pts = [], bs = [];
  if (phi < 0.02) {
    const n = 20;
    for (let k = 0; k <= n; k++) {
      const s = ((l1 + l2) * k) / n;
      pts.push(s <= l1 ? [A[0] + u1[0] * s, A[1] + u1[1] * s] : [M[0] + u2[0] * (s - l1), M[1] + u2[1] * (s - l1)]);
      bs.push(s);
    }
  } else {
    const hE = wAt(l1), tn = Math.tan(phi / 2);
    let rho = Math.max(hE * 1.2, 11);
    rho = Math.min(rho, (0.72 * Math.min(l1, l2)) / tn);
    const d = rho * tn;
    const cr = u1[0] * u2[1] - u1[1] * u2[0];
    const nn = cr > 0 ? [-u1[1], u1[0]] : [u1[1], -u1[0]];
    const T1 = [M[0] - u1[0] * d, M[1] - u1[1] * d];
    const nA = Math.max(4, Math.round((l1 - d) / 9)), nB = Math.max(4, Math.round((l2 - d) / 9)), nC = 12;
    for (let k = 0; k < nA; k++) { const s = ((l1 - d) * k) / nA; pts.push([A[0] + u1[0] * s, A[1] + u1[1] * s]); bs.push(s); }
    for (let k = 0; k <= nC; k++) {
      const tau = (phi * k) / nC;
      pts.push([T1[0] + rho * (Math.sin(tau) * u1[0] + (1 - Math.cos(tau)) * nn[0]), T1[1] + rho * (Math.sin(tau) * u1[1] + (1 - Math.cos(tau)) * nn[1])]);
      bs.push(l1 - d + (2 * d * k) / nC);
    }
    for (let k = 1; k <= nB; k++) { const s = ((l2 - d) * k) / nB; pts.push([M[0] + u2[0] * (d + s), M[1] + u2[1] * (d + s)]); bs.push(l1 + d + s); }
  }
  return { pts: pts.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]), hw: bs.map(wAt), l1, l2 };
}

function limb7(pts, hw, col, shade, ext = 6) {
  const e = pts.length - 1;
  const de = [pts[e][0] - pts[e - 1][0], pts[e][1] - pts[e - 1][1]];
  const le = Math.hypot(...de) || 1, u = [de[0] / le, de[1] / le];
  const P = [...pts, add(pts[e], u, ext)], H = [...hw, hw[e] * 0.95];
  const n = normals(P);
  const Lp = P.map((p, i) => add(p, n[i], H[i])), Rp = P.map((p, i) => add(p, n[i], -H[i]));
  const d = `M${Lp[0]} ${smooth(Lp).slice(1)} L${Rp[Rp.length - 1]} ${smooth([...Rp].reverse()).slice(1)} Z`;
  let s = `<path d="${d}" fill="${col}"/>`;
  if (shade) {
    const A = P.map((p, i) => add(p, n[i], -H[i] * 0.15)), B = P.map((p, i) => add(p, n[i], -H[i] * 0.95)).reverse();
    s += `<path d="M${A[0]} ${smooth(A).slice(1)} L${B[0]} ${smooth(B).slice(1)} Z" fill="${shade}" opacity=".85"/>`;
  }
  const Ls = Lp.slice(0, -1), Rs = Rp.slice(0, -1);
  return s + `<path d="M${Ls[0]} ${smooth(Ls).slice(1)}" fill="none" ${S()}/><path d="M${Rs[0]} ${smooth(Rs).slice(1)}" fill="none" ${S()}/>`;
}

function sleeve6(top, el, len = 46, hw = 15.5) {
  const dx = el[0] - top[0], dy = el[1] - top[1], L = Math.hypot(dx, dy) || 1;
  const u = [dx / L, dy / L], n = [-u[1], u[0]];
  const A = add(top, n, hw), B = add(top, n, -hw);
  const D = add(add(A, u, len), n, 1.2), C = add(add(B, u, len - 2), n, -1.2);
  const capC = add(top, u, -9), sideA = add(add(A, u, len * 0.55), n, 1.8);
  const sideB = add(add(B, u, len * 0.55), n, -1.8), hem = add(add(top, u, len + 5), n, 0);
  return { u, n, A, B, C, D, cap: `M${B} Q${capC} ${A}`, rest: `M${A} Q${sideA} ${D} Q${hem} ${C} Q${sideB} ${B}`, d: `M${B} Q${capC} ${A} Q${sideA} ${D} Q${hem} ${C} Q${sideB} ${B} Z` };
}

function sleeveSvg(sl, col, colD, shadeRight = true) {
  const sid = nextId('v');
  let s = `<defs><clipPath id="${sid}"><path d="${sl.d}"/></clipPath></defs><path d="${sl.d}" fill="${col}"/>`;
  if (shadeRight) {
    const m = add(sl.A, sl.B, 1).map(v => v / 2);
    s += `<path clip-path="url(#${sid})" d="M${m[0] + 5},${m[1] - 30} L${m[0] + 60},${m[1] - 30} L${m[0] + 60},${m[1] + 80} L${m[0] + 9 + sl.u[0] * 50},${m[1] + 80}Z" fill="${colD}"/>`;
  }
  s += `<path d="${sl.cap}" fill="none" stroke="${INK}" stroke-width="1.7"/><path d="${sl.rest}" fill="none" ${S()}/>`;
  return s;
}

function handIn(x, y, ang, kin, col, colD, sc = 1.3) {
  let s = `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${kin * sc} ${sc})">`;
  s += `<path d="M-4.5,-2 Q2,-4 4.5,1 L5.5,9 Q6,16 4,21 Q1.5,26 -1.5,24.5 Q-4.5,22 -4.2,16 Q-6,9 -4.5,-2Z" fill="${col}" ${S(2.6)}/>`;
  s += `<path d="M-3.4,13 Q0,15.5 3.5,13.5 M-3,17.5 Q0,20 3,18.5" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/>`;
  s += `<path d="M-2,4 Q-1,10 -3,14" fill="none" stroke="${colD}" stroke-width="2"/>`;
  s += `<path d="M4,1 Q9.5,5 8.5,12.5 Q7.5,16 5,13.5 Q5.2,8.5 4,6Z" fill="${col}" ${S(2.6)}/></g>`;
  return s;
}

function handFlat(x, y, ang, col, sc = 1.42) {
  let s = `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${sc})">`;
  s += `<path d="M6,2 Q11,6 10.5,14 Q9,18 6.5,14.5 Q6.5,9 4.5,7" fill="${col}" ${S(2.6)}/>`;
  s += `<path d="M-6,-2 Q0,-4 6,-2 Q7.5,10 6.5,18 Q6,25 3,26 Q1.5,28 0,26.5 Q-2,28 -3.6,25.5 Q-6.5,24 -6.5,17 Q-7.5,8 -6,-2Z" fill="${col}" ${S(2.6)}/>`;
  s += `<path d="M-3,15 L-3.4,24.5 M0,14 L0,25.5 M3,15 L3.2,24.5" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/></g>`;
  return s;
}

function handVar(kind, x, y, ang, k, col, colD, closeUp = false) {
  if (kind === 'relax') return handIn(x, y, ang, -k, col, colD);
  const g = (inner) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${-k * 1.3} 1.3)">${inner}</g>`, W = 2.6;
  const tendons = closeUp ? `<g fill="none" stroke="${INK}" stroke-width=".85" opacity=".55"><path d="M-3,1 Q-3.5,7 -4,12"/><path d="M0,0 L0,13"/><path d="M3,1 Q3.5,7 4,12"/></g>` : '';
  const palm = `<path d="M-5.5,-2 Q0,-4 5.5,-2 L6.5,8 Q6.5,16 3.5,19 Q0,21 -3.5,19 Q-6.5,16 -6.5,8Z" fill="${col}" ${S(W)}/>`;
  if (kind === 'halfFist') return g(palm + tendons + `<path d="M-5.5,8 Q0,11 6,8 M-5.5,13 Q0,16 6,13" fill="none" stroke="${INK}" stroke-width=".9"/><path d="M5.5,0 Q10,5 8,12 Q6,14 4.5,10Z" fill="${col}" ${S(W)}/>`);
  if (kind === 'hold') return g(`<path d="M-6.5,-2 Q0,-4 6.5,-2 L8,10 Q8,18 4,21 Q0,23 -4,21 Q-8,18 -8,10Z" fill="${col}" ${S(W)}/>` + tendons + `<path d="M-6,9 Q0,12 7,9 M-6,14 Q0,17 7,14" fill="none" stroke="${INK}" stroke-width=".9"/><path d="M-6.5,-1 Q-12,5 -9.5,13 Q-7,14 -5.5,9Z" fill="${col}" ${S(W)}/>`);
  if (kind === 'point') return g(palm.replace('L6.5,8 Q6.5,16', 'L6.5,8 Q6.5,14') + tendons + `<path d="M-1.5,19 L-1.2,31 Q0,33 1.4,31 L1.8,19Z" fill="${col}" ${S(2.2)}/><path d="M5.5,0 Q10,4 8,10 Q6,12 4.5,8Z" fill="${col}" ${S(W)}/>`);
  const f = [[-5, -12], [-2.4, -9], [0, -8], [2.6, -9], [5, -12]].map((_, i) => {
    const x0 = (i - 2) * 2.4, x1 = (i - 2) * 6.2, y1 = 30 + (i % 4 === 0 ? -1 : 2);
    const xm = (x0 + x1) * 0.52, ym = (14 + y1) * 0.52;
    const joint = closeUp ? `<path d="M${(xm - 1.3).toFixed(1)},${ym.toFixed(1)} L${(xm + 1.3).toFixed(1)},${ym.toFixed(1)}" stroke="${INK}" stroke-width=".85" opacity=".7"/><circle cx="${x1.toFixed(1)}" cy="${(y1 - 0.8).toFixed(1)}" r="1.15" fill="#ecefed" opacity=".85"/>` : '';
    return `<path d="M${x0},14 L${x1},${y1}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/><path d="M${x0},14 L${x1},${y1}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>${joint}`;
  }).join('');
  return g(f + `<path d="M-6,-2 Q0,-4 6,-2 L7,10 Q7,18 0,19 Q-7,18 -7,10Z" fill="${col}" ${S(W)}/>` + tendons);
}

// ============================================================================
// 3. KHUÔN MẶT, ÁNH MẮT KINH DỊ & 5 KIỂU TÓC ĐẶC TRƯNG
// ============================================================================
function faceOutline(w, shape) {
  if (shape === 'square_dad') {
    return `M0,-60 C${w * 0.96},-60 ${w * 1.09},-44 ${w * 1.07},-4 C${w * 1.04},24 ${w * 0.92},48 ${w * 0.56},63 Q0,70 ${-w * 0.56},63 C${-w * 0.92},48 ${-w * 1.04},24 ${-w * 1.07},-4 C${-w * 1.09},-44 ${-w * 0.96},-60 0,-60 Z`;
  }
  if (shape === 'round_kid') {
    return `M0,-57 C${w * 0.96},-57 ${w * 1.12},-38 ${w * 1.1},-2 C${w * 1.08},26 ${w * 0.86},52 ${w * 0.36},63 Q0,69 ${-w * 0.36},63 C${-w * 0.86},52 ${-w * 1.08},26 ${-w * 1.1},-2 C${-w * 1.12},-38 ${-w * 0.96},-57 0,-57 Z`;
  }
  if (shape === 'elder_gaunt') {
    // Bà Nội 70t: gò má nhô, hai bên má hóp hẳn vào, cằm gầy dài
    return `M0,-60 C${w * 0.88},-60 ${w * 1.04},-44 ${w * 1.03},-4 C${w * 0.98},12 ${w * 0.82},24 ${w * 0.74},38 C${w * 0.64},52 ${w * 0.36},63 ${w * 0.2},66 Q0,70 ${-w * 0.2},66 C${-w * 0.36},63 ${-w * 0.64},52 ${-w * 0.74},38 C${-w * 0.82},24 ${-w * 0.98},12 ${-w * 1.03},-4 C${-w * 1.04},-44 ${-w * 0.88},-60 0,-60 Z`;
  }
  if (shape === 'gaunt_mom') {
    // Mẹ 40t: mặt dài gầy thon, hơi hóp má u uất
    return `M0,-60 C${w * 0.86},-60 ${w * 1.01},-44 ${w * 0.99},-6 C${w * 0.93},20 ${w * 0.70},50 ${w * 0.26},65 Q0,71 ${-w * 0.26},65 C${-w * 0.70},50 ${-w * 0.93},20 ${-w * 0.99},-6 C${-w * 1.01},-44 ${-w * 0.86},-60 0,-60 Z`;
  }
  return `M0,-60 C${w * 0.9},-60 ${w * 1.06},-44 ${w * 1.03},-8 C${w},20 ${w * 0.74},50 ${w * 0.3},63 Q0,70 ${-w * 0.3},63 C${-w * 0.74},50 ${-w},20 ${-w * 1.03},-8 C${-w * 1.06},-44 ${-w * 0.9},-60 0,-60 Z`;
}
const PROFILE = `M-4,-60 C30,-60 44,-44 43,-18 Q43,-6 46,2 Q50,12 57,20 Q58,24 52,25 Q47,26 45,27 Q44,30 47,33 Q48,36 44,38 Q46,41 46,44 Q44,47 41,48 Q43,55 38,60 Q28,68 12,64 Q-2,60 -10,50 C-30,46 -50,22 -50,-14 C-50,-46 -30,-60 -4,-60 Z`;

function eye(x, y, e, C, sx = 1, inner = 1) {
  const esc = C.eyeScale ?? 1;
  if (e.shock) {
    // MẮT ÁM ẢNH CỰC ĐỘ v3: hốc mắt đen kịt như sọ người, lòng trắng gắt đầy mạng nhện gân máu, đồng tử siêu nhỏ hơi lác vô định, viền mí rách căng
    const asym = inner > 0 ? 1.13 : 0.93;
    const R = 13.4 * sx * esc * asym, Ry = 14.4 * esc * asym;
    // Mắt hơi lác nhẹ (divergent wall-eye) — tạo cảm giác mất trí, không còn hồn!
    const px = x + (e.look ?? 0) * sx + (inner > 0 ? -2.4 : 2.1) + (sx < 0.7 ? 3 : 0);
    const py = y + (inner > 0 ? -1.4 : 1.6);
    const cid = nextId('se');
    // Hố đen sâu hoắm nuốt quanh hốc mắt + sọc bóng dày dưới bọng mắt
    let s = `<ellipse cx="${x}" cy="${y + 3}" rx="${(R + 12.5 * sx).toFixed(1)}" ry="${(Ry + 11.5).toFixed(1)}" fill="#0e1013" opacity=".88"/>`;
    s += `<ellipse cx="${x}" cy="${y + 2}" rx="${(R + 7.5 * sx).toFixed(1)}" ry="${(Ry + 7.2).toFixed(1)}" fill="#050608" opacity=".92"/>`;
    // Vòng sọc mảnh đen tỏa quanh hốc mắt (kiểu nét gạch kinh dị Junji Ito)
    s += `<g stroke="#08090b" stroke-width=".95" opacity=".75">`;
    for (let k = -4; k <= 4; k++) {
      const lx = x + k * 3.8 * sx;
      s += `<line x1="${lx.toFixed(1)}" y1="${(y + Ry + 1).toFixed(1)}" x2="${(lx + k * 0.6).toFixed(1)}" y2="${(y + Ry + 11 + (Math.abs(k) % 2) * 3).toFixed(1)}"/>`;
    }
    s += `</g>`;
    s += `<defs><clipPath id="${cid}"><ellipse cx="${x}" cy="${y}" rx="${R.toFixed(1)}" ry="${Ry.toFixed(1)}"/></clipPath></defs>`;
    // Lòng trắng bệch gắt tương phản cực mạnh với hố đen
    s += `<ellipse cx="${x}" cy="${y}" rx="${R.toFixed(1)}" ry="${Ry.toFixed(1)}" fill="${C.cloudyEye ? '#c2c8c5' : '#edf1ee'}" ${S(3.0)}/>`;
    // Mạng nhện gân máu đỏ bầm dày hơn bò từ khắp các mép vào đồng tử
    s += `<g clip-path="url(#${cid})" fill="none" stroke="#5c0d0d" stroke-width=".85" opacity=".82">`
      + `<path d="M${(x - R).toFixed(1)},${(y - 3).toFixed(1)} Q${(x - R * 0.6).toFixed(1)},${(y - 5).toFixed(1)} ${(x - R * 0.25).toFixed(1)},${(y - 1.5).toFixed(1)}"/>`
      + `<path d="M${(x - R).toFixed(1)},${(y + 2).toFixed(1)} Q${(x - R * 0.55).toFixed(1)},${(y + 1).toFixed(1)} ${(x - R * 0.3).toFixed(1)},${(y + 4).toFixed(1)}"/>`
      + `<path d="M${(x - R * 0.8).toFixed(1)},${(y + 8).toFixed(1)} Q${(x - R * 0.45).toFixed(1)},${(y + 6).toFixed(1)} ${(x - R * 0.2).toFixed(1)},${(y + 7.5).toFixed(1)}"/>`
      + `<path d="M${(x + R).toFixed(1)},${(y - 2).toFixed(1)} Q${(x + R * 0.55).toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + R * 0.28).toFixed(1)},${(y - 1).toFixed(1)}"/>`
      + `<path d="M${(x + R).toFixed(1)},${(y + 4).toFixed(1)} Q${(x + R * 0.58).toFixed(1)},${(y + 6).toFixed(1)} ${(x + R * 0.25).toFixed(1)},${(y + 3).toFixed(1)}"/>`
      + `<path d="M${(x + 2).toFixed(1)},${(y - Ry).toFixed(1)} Q${(x + 1).toFixed(1)},${(y - Ry * 0.5).toFixed(1)} ${(x + 3).toFixed(1)},${(y - Ry * 0.3).toFixed(1)}"/>`
      + `</g>`;
    // Đồng tử siêu nhỏ như đầu kim (r=1.15) + vòng rung mờ quanh đồng tử
    s += `<g clip-path="url(#${cid})">`;
    s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(C.cloudyEye ? 4.8 : 3.4)}" fill="none" stroke="${C.cloudyEye ? '#626866' : '#1b1d1f'}" stroke-width=".9" opacity=".72"/>`;
    s += `<circle cx="${(px + 1.0).toFixed(1)}" cy="${(py - 0.8).toFixed(1)}" r="1.0" fill="${INK}" opacity=".28"/>`; // hiệu ứng mắt rung
    s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.2" fill="#050506"/>`;
    s += `</g>`;
    // Mí trên & mí dưới hằn sâu căng rách
    s += `<path d="M${(x - R * 1.12).toFixed(1)},${(y - Ry * 0.55).toFixed(1)} Q${x},${(y - Ry * 1.62).toFixed(1)} ${(x + R * 1.12).toFixed(1)},${(y - Ry * 0.45).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.9" opacity=".92"/>`;
    s += `<path d="M${(x - R * 1.02).toFixed(1)},${(y + Ry * 1.12).toFixed(1)} Q${x},${(y + Ry * 1.52).toFixed(1)} ${(x + R * 1.02).toFixed(1)},${(y + Ry * 1.08).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".88"/>`;
    s += `<path d="M${(x - R * 0.84).toFixed(1)},${(y + Ry * 1.48).toFixed(1)} Q${x},${(y + Ry * 1.82).toFixed(1)} ${(x + R * 0.84).toFixed(1)},${(y + Ry * 1.42).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".72"/>`;
    return s;
  }
  const ww = 12.5 * sx * esc, op = e.open ?? 1, id = nextId('e');
  const lid = e.lid ?? (C.age >= 65 ? 2.25 : C.id === 'be_na' ? 0.95 : 1.85); // Bé Na mở to trừng trừng; Bà Nội sụp nặng
  const m = inner * sx, gid = nextId('g');
  let s = '';
  // Hốc mắt sâu rùng rợn bao trọn quanh mắt cho nhân vật kinh dị
  if (C.deepSocket) {
    s += `<ellipse cx="${x}" cy="${y + 2}" rx="${(ww + 5.5 * sx).toFixed(1)}" ry="${(11.5 * esc + 4).toFixed(1)}" fill="${SOCKET}" opacity="${C.age >= 65 ? '.58' : '.42'}"/>`;
  }
  s += `<defs><linearGradient id="${gid}" x1="${inner > 0 ? 1 : 0}" y1="0" x2="${inner > 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="${SOCKET}" stop-opacity=".92"/><stop offset=".6" stop-color="${SOCKET}" stop-opacity=".55"/><stop offset="1" stop-color="${SOCKET}" stop-opacity=".12"/></linearGradient></defs>`;
  s += `<path d="M${x - 16 * m},${y + 4} Q${x - 2 * m},${y + 11} ${x + 9 * m},${y + 16} Q${x + 18 * m},${y + 15} ${x + 16 * m},${y + 1} Q${x + 6 * m},${y + 5} ${x - 16 * m},${y + 4}Z" fill="url(#${gid})"/>`;
  s += `<path d="M${x + 11 * m},${y + 12} Q${x},${y + 16.5} ${x - 11 * m},${y + 11}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".62"/>`;
  if (C.wrinkles >= 2) {
    const ox = x - 14 * m;
    s += `<g fill="none" stroke="${INK}" stroke-width="1.05" opacity=".56"><path d="M${ox},${y - 2} L${ox - 8 * m},${y - 5}"/><path d="M${ox},${y + 2} L${ox - 9 * m},${y + 2}"/><path d="M${ox},${y + 5} L${ox - 7 * m},${y + 9}"/></g>`;
  }
  if (op < 0.2) return s + `<path d="M${x - ww},${y + 1} Q${x},${y + 6} ${x + ww},${y}" fill="none" ${S(FW + 0.4)}/>`;
  const h = 9 * op * esc;
  const up = `M${x - ww},${y} Q${x - ww * 0.15},${y - h * 1.3} ${x + ww},${y - 1}`;
  const eyeD = `${up} Q${x + ww * 0.1},${y + h * 1.05} ${x - ww},${y}Z`;
  s += `<defs><clipPath id="${id}"><path d="${eyeD}"/></clipPath></defs><path d="${eyeD}" fill="${C.cloudyEye ? '#aeb3b0' : '#c5c9c6'}"/>`;
  const ix = x + (e.look ?? 0) + (sx < 0.7 ? 4 : 0);
  const r = (e.pupil ?? 3.4) * 1.5 * esc * (C.pupilScale ?? 1);
  if (C.cloudyEye) {
    // Mắt đục mờ kiểu người già bị cườm — cực kỳ rùng rợn!
    s += `<g clip-path="url(#${id})"><circle cx="${ix}" cy="${y + 0.5}" r="${r * 1.1}" fill="#7c8280" stroke="${INK}" stroke-width=".9"/><circle cx="${ix}" cy="${y + 0.5}" r="${r * 0.45}" fill="#2b2d2e"/></g>`;
  } else {
    s += `<g clip-path="url(#${id})"><circle cx="${ix}" cy="${y + 0.5}" r="${r}" fill="#2b2c2d"/><circle cx="${ix}" cy="${y + 0.5}" r="${r * 0.52}" fill="${INK}"/>${C.noCatchlight ? '' : `<circle cx="${ix - r * 0.35}" cy="${y - r * 0.3}" r="1" fill="#e8e8e6"/>`}</g>`;
  }
  const lidY = y - h * (1.3 - 0.42 * lid);
  s += `<g clip-path="url(#${id})"><path d="M${x - ww - 2},${y - h * 2} L${x + ww + 2},${y - h * 2} L${x + ww + 2},${y - 1} Q${x - ww * 0.15},${lidY} ${x - ww - 2},${y}Z" fill="${C.skinD}"/></g>`;
  s += `<path d="M${x - ww - 1},${y + 0.5} Q${x - ww * 0.15},${lidY} ${x + ww + 1},${y - 1}" fill="none" ${S(3.2)}/>`;
  s += `<path d="M${x - ww + 1},${y + 0.8} Q${x + ww * 0.1},${y + h * 1.05} ${x + ww - 1},${y - 0.6}" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
  return s;
}

const brow = (x, y, e, C, side, sx = 1) =>
  `<path d="M${x - 13 * sx},${y + 1} Q${x},${y - 5} ${x + 13 * sx},${y}" transform="rotate(${((e.browRot ?? (C.id === 'bo' ? -7 : 0)) * side)} ${x} ${y})" fill="none" ${S(C.browW)}/>`;

function mouthRaw(x, y, e, C) {
  const m = e.shock && (!e.mouth || e.mouth === 'o') ? 'horror' : (e.mouth ?? C.defaultMouth ?? 'flat');
  const lens = (a, b, c, d) => `<path d="M${x - a},${y + b} Q${x},${y + c} ${x + a},${y + b} Q${x},${y + c + d} ${x - a},${y + b}Z" fill="${INK}" stroke="${INK}" stroke-width="1"/>`;
  if (m === 'horror') {
    // Miệng há toác rách dọc, hàm trễ lệch bất thường, khoang miệng đen kịt, từng chiếc răng tái lởm chởm + sợi căng & nếp nhăn xé khóe miệng
    const mcid = nextId('hm');
    const mp = `M${x - 14.5},${y + 1.5} Q${x - 1},${y - 9.5} ${x + 15.5},${y - 0.5} Q${x + 14.5},${y + 16.5} ${x + 1.5},${y + 20.5} Q${x - 13.5},${y + 18.5} ${x - 14.5},${y + 1.5} Z`;
    let teeth = '';
    for (let i = -3; i <= 3; i++) {
      const tx = x + i * 3.8;
      teeth += `<rect x="${(tx - 1.5).toFixed(1)}" y="${(y - 5.5 + Math.abs(i) * 0.7).toFixed(1)}" width="3.0" height="${(4.8 - Math.abs(i) * 0.3).toFixed(1)}" rx=".6" fill="#d3d7d4" stroke="#0c0c0e" stroke-width=".75"/>`;
      teeth += `<rect x="${(tx - 1.4).toFixed(1)}" y="${(y + 13.5 - Math.abs(i) * 0.5).toFixed(1)}" width="2.8" height="4.5" rx=".6" fill="#b7bcb8" stroke="#0c0c0e" stroke-width=".75"/>`;
    }
    return `<defs><clipPath id="${mcid}"><path d="${mp}"/></clipPath></defs>`
      + `<path d="${mp}" fill="#050507" stroke="${INK}" stroke-width="2.5"/>`
      + `<g clip-path="url(#${mcid})">${teeth}`
      + `<path d="M${x - 5},${y - 1} Q${x - 4},${y + 7} ${x - 5.5},${y + 15} M${x + 6},${y - 1} Q${x + 7},${y + 6} ${x + 5.5},${y + 14}" fill="none" stroke="#9aa09d" stroke-width=".7" opacity=".45"/>`
      + `</g><path d="${mp}" fill="none" stroke="${INK}" stroke-width="2.4"/>`
      + `<path d="M${x - 17.5},${y - 3} Q${x - 20.5},${y + 8} ${x - 16},${y + 18} M${x + 18.5},${y - 4} Q${x + 21.5},${y + 8} ${x + 17},${y + 17}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".78"/>`
      + `<path d="M${x - 11},${y + 22} Q${x},${y + 25} ${x + 11},${y + 21.5}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".62"/>`;
  }
  if (m === 'side') return `<path d="M${x - 3},${y} Q${x + 2},${y + 1.6} ${x + 6},${y - 0.5} Q${x + 2},${y + 0.2} ${x - 3},${y}Z" fill="${INK}" stroke="${INK}" stroke-width="1.6"/>`;
  if (m === 'down') return lens(9, 3, -5, 3.2);
  if (m === 'smirk') return `<path d="M${x - 10},${y - 1.5} Q${x - 4},${y + 1.6} ${x + 4},${y + 0.8} Q${x + 8},${y + 0.2} ${x + 10},${y - 2} Q${x + 6},${y - 1.6} ${x},${y - 1.4} Q${x - 6},${y - 2} ${x - 10},${y - 1.5}Z" fill="${INK}" stroke="${INK}" stroke-width="1.3"/>`;
  if (m === 'o') return `<ellipse cx="${x}" cy="${y + 1}" rx="2.8" ry="4" fill="${INK}"/>`;
  if (m === 'A') return `<path d="M${x - 9},${y - 1} Q${x},${y - 4} ${x + 9},${y - 1} Q${x + 7},${y + 11} ${x},${y + 12} Q${x - 7},${y + 11} ${x - 9},${y - 1}Z" fill="${INK}"/>`;
  if (m === 'E') return `<path d="M${x - 11},${y} Q${x},${y - 3} ${x + 11},${y} Q${x},${y + 7} ${x - 11},${y}Z" fill="${INK}"/>`;
  if (m === 'O') return `<ellipse cx="${x}" cy="${y + 2}" rx="5" ry="6.5" fill="${INK}"/>`;
  if (m === 'breath') return lens(8, 0, 1, 2.2);
  if (m === 'smile') return `<path d="M${x - 10},${y - 2} Q${x},${y + 5} ${x + 10},${y - 2}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  return lens(9, 0, 2, -3);
}

function locks(x0, x1, yBase, spec, swing = 0) {
  let d = '', a = x0;
  const tot = spec.reduce((t, q) => t + q[0], 0);
  spec.forEach(([f, len], i) => {
    const b = a + ((x1 - x0) * f) / tot;
    const sway = swing * (len / 22);
    const m = a + (b - a) * 0.55 + sway;
    const tip = yBase + len, mid = yBase + (i % 2 ? 4 : 1);
    d += ` Q${(a + (m - a) * 0.5 + 1).toFixed(2)},${((yBase + tip) / 2).toFixed(2)} ${m.toFixed(2)},${tip.toFixed(2)} Q${(m + (b - m) * 0.5).toFixed(2)},${((mid + tip) / 2 - 1).toFixed(2)} ${b.toFixed(2)},${(i === spec.length - 1 ? yBase : mid).toFixed(2)}`;
    a = b;
  });
  return d;
}

// --- 5 KIỂU TÓC KHÁC BIỆT HOÀN TOÀN VỀ SILHOUETTE ---
function drawHair(w, yaw, mode, C, hairSwing = 0) {
  const back = mode === 'back', side = mode === 'side', sy = Math.sin(rad(Math.min(yaw, 90)));
  const R = w + 8, L = -R, sw = Math.max(-8, Math.min(8, hairSwing));
  const H = C.hair, ST = C.strand;
  let extraBack = '', extraFront = '', d;

  // 1) BÀ NỘI 70T: Búi muối tiêu thấp + sợi tóc bạc xổ lòa xòa hai bên thái dương
  if (C.hairStyle === 'grandma_bun') {
    if (back) {
      d = `M${L + 3},-14 C${L + 3},-48 ${-w * 0.88},-70 0,-70 C${w * 0.88},-70 ${R - 3},-48 ${R - 3},-14 C${R - 4},10 ${R - 10},26 ${w * 0.42},36 Q0,42 ${-w * 0.42},36 C${L + 10},26 ${L + 4},10 ${L + 3},-14 Z`;
      extraFront = `<ellipse cx="0" cy="34" rx="22" ry="18" fill="${H}" ${S()}/><path d="M-12,30 Q0,22 12,30 M-10,38 Q0,32 10,38" fill="none" stroke="${ST}" stroke-width="1.6"/>`;
    } else if (side) {
      d = `M-44,32 C-54,14 -55,-14 -52,-30 C-46,-56 -18,-70 8,-69 C32,-67 44,-50 43,-32 Q22,-42 4,-26 Q-4,-4 -4,20 Q-18,34 -44,32 Z`;
      extraBack = `<ellipse cx="-54" cy="24" rx="16" ry="18" fill="${H}" ${S()}/><path d="M-62,16 Q-54,24 -60,34 M-52,12 Q-46,24 -50,36" fill="none" stroke="${ST}" stroke-width="1.5"/>`;
      extraFront = `<path d="M12,-28 Q16,-6 10,16 M-2,-16 Q-8,8 -10,32" fill="none" stroke="${ST}" stroke-width="1.8" stroke-linecap="round"/>`;
    } else {
      const c = 20 * sy * 0.35;
      d = `M${L + 14},24 C${L + 2},8 ${L + 1},-12 ${L + 2},-20 C${L + 4},-52 ${-w * 0.86 + c},-70 ${c},-70 C${w * 0.86 + c},-70 ${R - 4},-52 ${R - 2},-20 C${R - 1},-12 ${R - 2},8 ${R - 14},24 Q${R - 12},4 ${R - 14},-18 Q${c + 6},-42 ${c},-46 Q${c - 6},-42 ${L + 14},-18 Q${L + 12},4 ${L + 14},24 Z`;
      if (yaw > 15) extraBack = `<ellipse cx="${-w - 4}" cy="24" rx="14" ry="16" fill="${H}" ${S()}/>`;
      // Vài sợi tóc bạc xổ lòa xòa bên thái dương
      extraFront = `<g fill="none" stroke="${ST}" stroke-width="1.7" stroke-linecap="round"><path d="M${L + 12},-14 Q${L + 6},10 ${L + 14},36"/><path d="M${R - 12},-14 Q${R - 6},12 ${R - 15},38"/><path d="M${c - 8},-42 Q${c - 20},-24 ${c - 22},-8"/></g>`;
    }
  }
  // 2) BỐ 40T: Tóc ngắn 7/3 gọn + vài lọn rũ mệt mỏi trên trán
  else if (C.hairStyle === 'dad_part') {
    if (back) {
      d = `M${L + 4},-16 C${L + 4},-48 ${-w * 0.88},-68 0,-68 C${w * 0.88},-68 ${R - 4},-48 ${R - 4},-16 L${R - 8},24 Q0,30 ${L + 8},24 Z`;
    } else if (side) {
      d = `M-44,24 C-52,8 -54,-18 -50,-34 C-44,-56 -16,-69 10,-68 C36,-66 47,-48 45,-28 Q30,-34 12,-34 Q0,-22 0,2 Q-10,16 -24,22 Z`;
    } else {
      const c = 22 * sy * 0.35;
      d = `M${L + 8},12 C${L + 2},-4 ${L + 2},-18 ${L + 2},-24 C${L + 4},-52 ${-w * 0.88 + c},-69 ${c},-69 C${w * 0.88 + c},-69 ${R - 4},-52 ${R - 2},-24 C${R - 2},-18 ${R - 2},-4 ${R - 8},12 Q${R - 11},-8 ${R - 14},-24 Q${c + 12},-30 ${c - 12},-40 Q${c - 22},-26 ${L + 14},-24 Q${L + 11},-8 ${L + 8},12 Z`;
      extraFront = `<path d="M${c - 10},-38 Q${c - 6},-24 ${c - 12},-14" fill="none" stroke="${H}" stroke-width="3.2" stroke-linecap="round"/>`;
    }
  }
  // 3) MẸ 40T: Tóc đen DÀI XÕA qua vai + lọn tóc mảnh rủ lòa xòa che nhẹ 1 bên mắt (cực kỳ ma mị!)
  else if (C.hairStyle === 'mom_long_eerie') {
    if (back) {
      d = `M${L - 4},-12 C${L - 4},-50 ${-w * 0.92},-72 0,-72 C${w * 0.92},-72 ${R + 4},-50 ${R + 4},-12 L${R + 10 + sw * 0.6},138 Q${w * 0.4},156 0,148 Q${-w * 0.4},158 ${L - 10 + sw * 0.6},138 Z`;
    } else if (side) {
      d = `M-36,136 C-56,82 -58,-14 -54,-30 C-48,-56 -20,-71 8,-70 C34,-68 47,-48 45,-26 Q28,-38 14,-18 Q6,18 14,128 Q-8,148 -36,136 Z`;
      extraFront = `<path d="M28,-30 Q34,-4 26,26" fill="none" stroke="${H}" stroke-width="3.2" stroke-linecap="round"/>`;
    } else {
      const c = 22 * sy * 0.35, lx = L + c * 0.45, rx = R + c * 0.45;
      // Hai dải tóc dài buông xõa xuống tận vai/ngực (vẽ 2 bên, chừa khoảng trống cổ để lộ cổ gầy!)
      extraBack = `<path d="M${lx - 2},18 L${lx - 10 + sw * 0.6},132 Q${lx + 6},144 ${lx + 18 + sw * 0.4},126 L${lx + 20},28 Z" fill="${H}" ${S()}/>`
        + `<path d="M${rx + 2},18 L${rx + 10 + sw * 0.6},132 Q${rx - 6},144 ${rx - 18 + sw * 0.4},126 L${rx - 20},28 Z" fill="${H}" ${S()}/>`;
      d = `M${lx + 6},58 C${lx - 4},30 ${lx - 4},4 ${lx - 2},-16 C${lx},-50 ${-w * 0.9 + c},-72 ${c},-72 C${w * 0.9 + c},-72 ${rx},-50 ${rx + 2},-16 C${rx + 4},4 ${rx + 4},30 ${rx - 6},58 Q${rx - 11},18 ${rx - 14},-14 Q${c + 16},-38 ${c - 10},-44 Q${lx + 15},-24 ${lx + 13},-6 Q${lx + 11},18 ${lx + 6},58 Z`;
      // Lọn tóc mảnh rủ lòa xòa ngang qua mắt trái (tạo điểm ma mị đặc trưng)
      extraFront = `<path d="M${c - 10},-42 Q${lx + 24},-14 ${lx + 28},24 Q${lx + 29},34 ${lx + 24},42" fill="none" stroke="${H}" stroke-width="3.4" stroke-linecap="round"/>`
        + `<path d="M${c + 14},-36 Q${rx - 22},-12 ${rx - 20},14" fill="none" stroke="${H}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
  }
  // 4) BÉ NA 10T: Mái bằng cắt lởm chởm hơi dài che trán + 2 chùm buộc thấp lệch + kẹp đỏ lệch
  else if (C.hairStyle === 'pigtails_kid') {
    if (back) {
      d = `M${L},-16 C${L},-50 ${-w * 0.9},-72 0,-72 C${w * 0.9},-72 ${R},-50 ${R},-16 C${R},10 ${R - 6},34 ${w * 0.48},46 Q0,54 ${-w * 0.48},46 C${L + 6},34 ${L},10 ${L},-16 Z`;
      extraFront = `<path d="M${L + 2},20 Q${L - 22},42 ${L - 14 + sw * 0.6},74 Q${L - 4},78 ${L + 4 + sw * 0.4},60 Z" fill="${H}" ${S()}/>`
        + `<path d="M${R - 2},20 Q${R + 22},42 ${R + 14 + sw * 0.6},74 Q${R + 4},78 ${R - 4 + sw * 0.4},60 Z" fill="${H}" ${S()}/>`
        + `<circle cx="${L + 2}" cy="24" r="6" fill="#7d1f1a" ${S(2)}/><circle cx="${R - 2}" cy="24" r="6" fill="#7d1f1a" ${S(2)}/>`;
    } else if (side) {
      d = `M-40,38 C-54,18 -56,-14 -52,-30 C-48,-56 -20,-71 8,-70 C34,-68 47,-48 46,-26` + locks(46, 8, -28, [[1, 24], [1.2, 16]], sw) + ` Q4,2 6,24 Q-8,38 -40,38 Z`;
      extraFront = `<path d="M-36,24 Q-54,46 ${-46 + sw * 0.6},76 Q-34,78 ${-28 + sw * 0.4},60 Z" fill="${H}" ${S()}/><circle cx="-36" cy="26" r="6" fill="#7d1f1a" ${S(2)}/>`
        + `<rect x="18" y="-26" width="14" height="4.5" rx="2" transform="rotate(-18 25 -24)" fill="#7d1f1a" stroke="${INK}" stroke-width="1.4"/>`;
    } else {
      const c = 22 * sy * 0.38, lx = L + c * 0.6, rx = R + c * 0.6;
      extraBack = `<path d="M${lx + 4},24 Q${lx - 22},46 ${lx - 14 + sw * 0.6},78 Q${lx - 2},80 ${lx + 6 + sw * 0.4},60 Z" fill="${H}" ${S()}/>`
        + `<path d="M${rx - 4},24 Q${rx + 22},46 ${rx + 14 + sw * 0.6},78 Q${rx + 2},80 ${rx - 6 + sw * 0.4},60 Z" fill="${H}" ${S()}/>`
        + `<circle cx="${lx + 3}" cy="26" r="5.5" fill="#7d1f1a" ${S(2)}/><circle cx="${rx - 3}" cy="26" r="5.5" fill="#7d1f1a" ${S(2)}/>`;
      d = `M${lx + 14},38 C${lx - 2},24 ${lx - 3},6 ${lx},-16 C${lx + 1},-50 ${-w * 0.9 + c},-72 ${c},-72 C${w * 0.9 + c},-72 ${rx - 1},-50 ${rx},-16 C${rx + 3},6 ${rx + 2},24 ${rx - 14},38 Q${rx - 13},14 ${rx - 16},-8 Q${rx - 18},-22 ${rx - 20},-28`
        + locks(rx - 20, lx + 20, -28, [[0.26, 26], [0.22, 16], [0.28, 30], [0.24, 14]], sw) + ` Q${lx + 18},-22 ${lx + 16},-8 Q${lx + 13},14 ${lx + 14},38 Z`;
      extraFront = `<rect x="${lx + 20}" y="-22" width="15" height="4.8" rx="2" transform="rotate(22 ${lx + 27} -20)" fill="#7d1f1a" stroke="${INK}" stroke-width="1.4"/>`;
    }
  }
  // 5) KHOA
  else {
    if (back) d = `M${L},-16 C${L},-50 ${-w * 0.9},-72 0,-72 C${w * 0.9},-72 ${R},-50 ${R},-16 C${R},12 ${R - 6},36 ${w * 0.45},52 Q${w * 0.2},62 0,64 Q${-w * 0.2},62 ${-w * 0.45},52 C${L + 6},36 ${L},12 ${L},-16 Z`;
    else if (side) d = `M-40,44 C-54,22 -57,-12 -54,-28 C-50,-56 -22,-72 6,-71 C34,-69 48,-50 47,-26` + locks(47, 8, -30, [[1, 22], [1.2, 12]], sw) + ` Q2,4 5,20 Q0,32 -6,44 Q-16,46 -22,40 Q-30,48 -40,44 Z`;
    else {
      const c = 26 * sy * 0.4, lx = L + c * 0.6, rx = R + c * 0.6;
      d = `M${lx + 14},46 C${lx - 2},30 ${lx - 3},6 ${lx},-16 C${lx + 1},-50 ${-w * 0.9 + c},-72 ${c},-72 C${w * 0.9 + c},-72 ${rx - 1},-50 ${rx},-16 C${rx + 3},6 ${rx + 2},30 ${rx - 14},46 Q${rx - 13},20 ${rx - 16},-4 Q${rx - 18},-20 ${rx - 21},-30`
        + locks(rx - 21, lx + 21, -30, [[0.28, 28], [0.2, 10], [0.3, 20], [0.22, 7]], sw) + ` Q${lx + 18},-20 ${lx + 16},-4 Q${lx + 13},20 ${lx + 14},46 Z`;
    }
  }

  const id = nextId('c'), cx = back || side ? 0 : 24 * sy * 0.38;
  let main = `<path d="${d}" fill="${H}" ${S()}/><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})" stroke="${ST}" stroke-width="${C.hairStyle === 'grandma_bun' ? '1.9' : '1.4'}" fill="none" stroke-linecap="round">`;
  for (const i of [-5, -2.5, 0, 2.5, 5]) {
    const x0 = cx + i * 2, x1 = cx + i * 8.5 + sw * 0.3;
    main += `<path d="M${x0},-68 C${x0 + i * 2.2 + 3},-52 ${x1 - 4},-36 ${x1},${back ? 40 : -26}"/>`;
  }
  main += `</g><path d="${d}" fill="none" ${S()}/>`;
  return { extraBack, main: main + extraFront };
}

function drawHead(yaw, e, C) {
  const id = nextId('h'), sy = Math.sin(rad(yaw)), cy = Math.cos(rad(yaw));
  const bq = yaw > 100 && yaw < 170, side = yaw >= 60 && yaw <= 100, back = yaw >= 170;
  const w = 47 - 3 * Math.abs(sy) * (back || bq ? 0 : 1);
  const P = e.pitch ?? 0, sp = Math.sin(rad(P));
  const F = (y0, k = 1) => `translate(0 ${(k * sp * (30 - 0.5 * (y0 - 8))).toFixed(1)}) scale(${(1 - 0.24 * k * Math.max(sp, 0)).toFixed(3)} 1)`;
  const outline = side ? PROFILE : faceOutline(w, C.faceShape);

  const hairMode = bq ? 'back' : back ? 'back' : side ? 'side' : 'front';
  const hairObj = drawHair(w, yaw, hairMode, C, e.hairSwing ?? 0);

  let noseTop = '';
  let s = hairObj.extraBack;
  const skinFill = e.shock ? '#c2c8c9' : C.skin; // Sốc cực độ: da xám lạnh như xác chết
  s += `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs><path d="${outline}" fill="${skinFill}"/>`;

  // Bóng gò má cứng một bên + hóp má kiểu sọ người khi SỐC
  if (side) s += `<path clip-path="url(#${id})" d="M90,-90 L34,-90 C30,-40 40,-12 34,8 C28,26 34,48 24,90 L90,90Z" fill="${C.skinD}"/>`;
  else {
    const bx = 20 + 16 * sy;
    s += `<path clip-path="url(#${id})" d="M90,-90 L${bx},-90 C${bx + 4},-40 ${bx + 10},-14 ${bx + 4},6 C${bx - 6},22 ${bx - 8},34 ${bx + 2},46 C${bx + 10},58 ${bx + 14},70 ${bx + 18},90 L90,90Z" fill="${e.shock ? '#6f7578' : C.skinD}"/>`;
    if (e.shock) {
      // Hóp má tối sâu cả hai bên tạo cấu trúc xương sọ rùng rợn
      s += `<path clip-path="url(#${id})" d="M-55,14 Q-26,24 -24,42 Q-28,58 -48,68 L-65,68 Z" fill="#5d6366" opacity=".62"/>`;
      s += `<path clip-path="url(#${id})" d="M55,14 Q24,24 22,42 Q26,58 48,68 L65,68 Z" fill="#3a3f42" opacity=".68"/>`;
    }
    if (C.cheekHatch || e.shock) {
      s += `<g clip-path="url(#${id})" stroke="${INK}" stroke-width=".95" opacity="${e.shock ? '.68' : '.32'}">`;
      for (let i = 0; i < (e.shock ? 11 : 6); i++) {
        s += `<path d="M${bx + 2 + i * 3.4},16 L${bx - 6 + i * 3.4},58"/>`;
        if (e.shock) s += `<path d="M${-44 + i * 3.0},20 L${-49 + i * 3.0},56" opacity=".62"/>`;
      }
      s += `</g>`;
    }
  }

  // Bóng đen ám ảnh cực nặng đổ từ trán xuống + nét gạch rối dày đặc + tóc rũ loạn trên mặt
  if (e.shock && !back && !bq) {
    const dgid = nextId('dr');
    s += `<defs><linearGradient id="${dgid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#040507" stop-opacity=".92"/><stop offset="44%" stop-color="#0c0e12" stop-opacity=".62"/><stop offset="76%" stop-color="#14171c" stop-opacity=".12"/><stop offset="100%" stop-color="#14171c" stop-opacity="0"/></linearGradient></defs>`;
    s += `<rect clip-path="url(#${id})" x="-70" y="-65" width="140" height="128" fill="url(#${dgid})"/>`;
    // Nét gạch dọc & chéo rối điên loạn từ trán xuống quá sống mũi
    s += `<g clip-path="url(#${id})" stroke="#07080a" stroke-width="1.05" opacity=".68">`;
    for (let sx0 = -44; sx0 <= 44; sx0 += 3.6) {
      const len = 38 + (Math.abs(sx0) > 20 ? 28 : 16) + ((Math.abs(sx0 * 13)) % 14);
      s += `<line x1="${sx0.toFixed(1)}" y1="-52" x2="${(sx0 - 1.8).toFixed(1)}" y2="${(-52 + len).toFixed(1)}"/>`;
    }
    // Gạch chéo đan ngang vùng trán tạo độ tối ám ảnh
    for (let sy0 = -46; sy0 <= -12; sy0 += 5.5) {
      s += `<line x1="-46" y1="${sy0}" x2="46" y2="${sy0 + 4}" opacity=".35"/>`;
    }
    s += `</g>`;
    // 2 giọt mồ hôi lạnh trượt dài bên thái dương & má
    s += `<path clip-path="url(#${id})" d="M-34,-14 Q-37,-1 -35,10 Q-33,14 -31,10 Q-30,-1 -34,-14 Z" fill="#e6ecea" stroke="${INK}" stroke-width="1.1" opacity=".88"/>`;
    s += `<path clip-path="url(#${id})" d="M31,16 Q29,25 30.5,33 Q32,36 33.5,33 Q34,25 31,16 Z" fill="#d8dfdd" stroke="${INK}" stroke-width=".95" opacity=".75"/>`;
  }

  s += `<g${bq ? '' : ` clip-path="url(#${id})"`}>`;
  if (bq) {
    const ex = 46 * Math.sin(rad(yaw - 90)) - 6;
    s += `<path d="M${ex + 2},-2 C${ex + 14},-8 ${ex + 16},20 ${ex + 3},22" fill="${C.skin}" ${S(FW)}/><path d="M${ex + 6},4 Q${ex + 11},10 ${ex + 6},16" fill="none" ${S(1.6)}/>`;
  } else if (side) {
    s += `<g transform="${F(6, 0.5)}">` + eye(30, 6, e, C, 0.55, 1) + brow(30, -9 - (e.browUp ?? 0), e, C, 1, 0.6);
    if (C.glasses) {
      // Kính lóe sáng mờ lạnh lẽo ở góc nghiêng
      s += `<ellipse cx="31" cy="7" rx="9" ry="10.5" fill="#d9e0e3" fill-opacity="${e.shock ? '.15' : '.48'}" stroke="${INK}" stroke-width="2.1"/><line x1="22" y1="6" x2="2" y2="3" stroke="${INK}" stroke-width="1.9"/>`;
    }
    s += `<path d="M46,25 Q41,27 39,23" fill="none" ${S(2.2)}/></g>`;
    const sideMouth = e.mouth && e.mouth !== 'flat' && e.mouth !== 'breath' ? e.mouth : 'side';
    s += `<g transform="${F(38, 0.5)}">` + mouthRaw(40, 38, { mouth: sideMouth }, C) + `</g>`;
    if (C.wrinkles >= 2) s += `<path d="M36,28 Q29,38 31,50 M26,32 Q22,42 24,52" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".52"/>`;
    if (C.mole) s += `<circle cx="29" cy="24" r="2.4" fill="${INK}"/>`;
    if (C.stubble) s += `<path d="M38,44 Q30,56 16,58" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="1.5 2.4" opacity=".42"/>`;
  } else if (!back) {
    const fx = 30 * sy, gap = 24 * cy, ey = 8;
    // Nếp nhăn trán & cau mày
    if (C.wrinkles >= 3) s += `<g fill="none" stroke="${INK}" stroke-width="1.2" opacity=".55"><path d="M${fx - 20},-24 Q${fx},-27 ${fx + 20},-24"/><path d="M${fx - 17},-18 Q${fx},-20 ${fx + 17},-18"/><path d="M${fx - 13},-12 Q${fx},-14 ${fx + 13},-12"/></g>`;
    else if (C.wrinkles >= 2) s += `<g fill="none" stroke="${INK}" stroke-width="1.1" opacity=".42"><path d="M${fx - 16},-20 Q${fx},-22 ${fx + 16},-20"/><path d="M${fx - 3},-12 L${fx - 2},-2 M${fx + 3},-12 L${fx + 2},-2"/></g>`;

    s += `<g transform="${F(ey)}">`
      + eye(fx - gap, ey, { ...e, open: (e.open ?? 1) * (e.oL ?? 1) }, C, 1, 1)
      + eye(fx + gap, ey, { ...e, open: (e.open ?? 1) * (e.oR ?? 1) }, C, 1 - 0.3 * sy, -1);
    if (C.glasses) {
      // Kính Bố: khi SỐC kính bị xô lệch nhẹ (rotate 4.5°) và tròng kính trong ra để lộ rõ đôi mắt gân máu kinh hoàng!
      const gr = 15, gxL = fx - gap, gxR = fx + gap, grR = gr * (1 - 0.25 * sy);
      const glareOp = e.shock ? 0.08 : 0.45;
      const gRot = e.shock ? ` transform="rotate(4.5 ${fx} ${ey})"` : '';
      s += `<g${gRot}>`;
      s += `<rect x="${gxL - gr}" y="${ey - 10}" width="${gr * 2}" height="21" rx="5" fill="#d8dfe2" fill-opacity="${glareOp}" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<rect x="${gxR - grR}" y="${ey - 10}" width="${grR * 2}" height="21" rx="5" fill="#d8dfe2" fill-opacity="${glareOp}" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<path d="M${gxL - gr + 5},${ey + 8} L${gxL + 4},${ey - 7} M${gxR - grR + 4},${ey + 8} L${gxR + 3},${ey - 7}" stroke="#eef3f5" stroke-width="3.2" opacity="${e.shock ? '.16' : '.55'}"/>`;
      s += `<path d="M${gxL + gr},${ey - 1} Q${fx},${ey - 4} ${gxR - grR},${ey - 1}" fill="none" stroke="${INK}" stroke-width="2.2"/></g>`;
    }
    s += `</g>`;

    s += `<g transform="${F(ey - 15)}">` + brow(fx - gap, ey - 15 - (e.browUp ?? 0), e, C, -1) + brow(fx + gap, ey - 15 - (e.browUp ?? 0), e, C, 1, 1 - 0.3 * sy);
    if (e.shock) s += `<g fill="none" stroke="${INK}" stroke-width="1.45" opacity=".78"><path d="M${fx - 4.5},${ey - 25} Q${fx - 3},${ey - 17} ${fx - 3.5},${ey - 10}"/><path d="M${fx},${ey - 24} L${fx},${ey - 11}"/><path d="M${fx + 4.5},${ey - 25} Q${fx + 3},${ey - 17} ${fx + 3.5},${ey - 10}"/></g>`;
    s += `</g>`;

    const nT = Math.max(0, Math.min(1, (yaw - 15) / 15)) * Math.max(0, Math.min(1, (68 - yaw) / 8));
    const nx = fx + 4 + (14 + 4.8 * nT) * sy, ny = ey + 20;
    s += `<g transform="${F(ey + 22)}"><path d="M${nx - 5},${ny + 10} Q${nx},${ny + 9} ${nx + 4},${ny + 10} Q${nx},${ny + 15} ${nx - 5},${ny + 10}Z" fill="${C.skinD}"/>`;
    if (nT > 0) {
      const bx = fx + 3 + 5 * sy, tx = nx + 1.5, ty = ny + 9;
      noseTop = `<g transform="${F(ey + 22)}"><path d="M${bx},${ey + 8} Q${(bx + nx) / 2 + 3 * sy},${ny - 2} ${tx - 1},${ty - 3} C${tx + 4},${ty - 2} ${tx + 4.5},${ty + 3.5} ${tx - 0.5},${ty + 3.5} Q${nx - 2},${ty + 3} ${nx - 6},${ty} Q${nx - 9},${ny + 2} ${bx},${ey + 8}Z" fill="${C.skin}"/><path d="M${bx},${ey + 8} Q${(bx + nx) / 2 + 3 * sy},${ny - 2} ${tx - 1},${ty - 3} C${tx + 4},${ty - 2} ${tx + 4.5},${ty + 3.5} ${tx - 0.5},${ty + 3.5} Q${nx - 2},${ty + 3} ${nx - 6},${ty}" fill="none" ${S(2.4)}/></g>`;
    } else s += `<path d="M${nx + 1},${ny} Q${nx + 2.5},${ny + 6} ${nx + 2},${ny + 9} Q${nx - 2},${ny + 10} ${nx - 5},${ny + 9}" fill="none" ${S(2.1)}/>`;
    s += `</g>`;

    const mx = fx + 4 * sy, my = 49;
    s += `<g transform="${F(my)}">`;
    // Rãnh mũi-má sâu & nếp nhăn miệng
    const foldOp = C.wrinkles >= 3 ? 0.68 : C.wrinkles >= 2 ? 0.45 : C.wrinkles === 1 ? 0.36 : 0.22;
    const foldW = C.wrinkles >= 3 ? 1.6 : 1.15;
    s += `<g fill="none" stroke="${INK}" stroke-width="${foldW}" opacity="${foldOp}"><path d="M${mx - 12},${ny + 7} Q${mx - 19},${my - 3} ${mx - 15},${my + 9}"/><path d="M${mx + 12},${ny + 7} Q${mx + 19},${my - 3} ${mx + 15},${my + 9}"/></g>`;
    if (C.wrinkles >= 3) s += `<path d="M${mx - 8},${my + 9} Q${mx},${my + 13} ${mx + 8},${my + 9}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".48"/>`;
    if (C.mole) s += `<circle cx="${mx + 17}" cy="${ny + 5}" r="2.8" fill="${INK}"/>`;
    if (C.stubble) s += `<path d="M${mx - 16},${my + 4} Q${mx},${my + 15} ${mx + 16},${my + 4} M${mx - 12},${my + 9} Q${mx},${my + 17} ${mx + 12},${my + 9}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="1.4 2.5" opacity=".4"/>`;
    s += mouthRaw(mx, my, e, C) + `</g>`;
  }
  s += `</g>`;
  s += `<path d="${outline}" fill="none" ${S()}/>`;
  // Hiệu ứng nét viền rung bần bật + sợi tóc rối lòa xòa quất ngang mặt khi SỐC cực độ
  if (e.shock && !back && !bq) {
    s += `<g transform="translate(2.2 -1.2)" opacity=".26"><path d="${outline}" fill="none" stroke="${INK}" stroke-width="2.2"/></g>`;
    s += `<g fill="none" stroke="${C.hair}" stroke-linecap="round" opacity=".88">`
      + `<path d="M-24,-34 Q-30,-4 -26,24" stroke-width="2.1"/>`
      + `<path d="M18,-36 Q26,-8 22,18" stroke-width="1.8"/>`
      + `<path d="M-4,-38 Q-10,-16 -6,2" stroke-width="1.5"/>`
      + `</g>`;
  }
  s += `<g transform="translate(0 -72) scale(${e.hairX ?? 0.96} ${1 + (sp > 0 ? 0.3 : 0.12) * sp}) translate(0 72)">${hairObj.main}</g>`;
  if (bq) {
    const cw = 26 * Math.cos(rad(yaw - 90)) + 6, x0 = w + 8 - cw, ck = nextId('k');
    const cp = `M${x0},-12 Q${x0 - 4},30 ${w * 0.35},72 L130,72 L130,-12Z`;
    s += `<defs><clipPath id="${ck}"><path d="${cp}"/></clipPath></defs><g clip-path="url(#${id})"><path d="${cp}" fill="${C.skin}"/><path d="M${x0 + cw * 0.5},-12 Q${x0 + cw * 0.4},30 ${w * 0.62},72 L130,72 L130,-12Z" fill="${C.skinD}"/></g>`;
    s += `<path d="M${x0},-12 Q${x0 - 4},30 ${w * 0.35},64" fill="none" ${S()}/><path clip-path="url(#${ck})" d="${outline}" fill="none" ${S()}/>`;
  }
  s += noseTop;
  return `<g transform="scale(${C.headScale} ${(C.headScale * (1 - 0.16 * Math.abs(sp))).toFixed(4)})">${s}</g>`;
}

// ============================================================================
// 4. TRANG PHỤC KHÁC BIỆT HOÀN TOÀN (Váy lá sen Bé Na, Áo bà ba + khăn choàng Bà Nội, Polo + thắt lưng Bố, Cổ V xương quai xanh Mẹ)
// ============================================================================
function shirtDetailsFront(C, scarfSwing = 0, isBack = false) {
  if (C.shirtStyle === 'khoa_uniform') {
    if (isBack) {
      return `<g transform="rotate(${(scarfSwing * 0.5).toFixed(2)} 0 106)"><path d="M-25,104 Q0,113 25,104 Q14,121 3,139 Q0,143 -3,139 Q-14,121 -25,104Z" fill="#7b2a1e" ${S(2.6)}/></g>`
        + `<path d="M-31,93 Q0,104 31,93 Q34,100 29,106 Q0,117 -29,106 Q-34,100 -31,93Z" fill="${C.shirt}" ${S(2.6)}/>`;
    }
    return `<path d="M0,110 L0,332" stroke="${INK}" stroke-width="${IN}"/>`
      + [150, 200, 250, 300].map(y => `<circle cx="-5" cy="${y}" r="2" fill="${INK}"/>`).join('')
      + `<path d="M-28,92 Q-14,102 0,114 Q14,102 28,92 Q26,102 20,106 Q10,116 0,124 Q-10,116 -20,106 Q-26,102 -28,92Z" fill="${C.shirt}" ${S(2.6)}/>`
      + `<g transform="rotate(${scarfSwing.toFixed(2)} 0 124)"><path d="M6,124 Q12,146 14,170 Q8,172 2,168 Q1,146 0,130 Q-1,146 -2,168 Q-8,172 -14,170 Q-12,146 -6,124 Z" fill="#7b2a1e" ${S(2.6)}/></g>`
      + `<path d="M-15,101 Q-6,112 0,118 Q6,112 15,101 Q12,114 6,124 Q0,129 -6,124 Q-12,114 -15,101Z" fill="#7b2a1e" ${S(2.6)}/>`;
  }
  if (C.shirtStyle === 'ao_ba_ba') {
    // Khăn rằn / khăn choàng cổ tối màu đặc trưng bà lão miền quê
    const shawl = isBack
      ? `<path d="M-34,96 Q0,116 34,96 Q38,116 26,128 Q0,140 -26,128 Q-38,116 -34,96Z" fill="#2b2628" ${S(2.5)}/>`
      : `<path d="M-32,96 Q0,118 32,96 Q34,116 18,128 L12,188 Q4,192 -2,186 L-4,128 Q-24,122 -32,96Z" fill="#2b2628" ${S(2.5)}/><path d="M-20,110 L18,114 M-10,122 L12,124 M2,142 L11,142 M1,162 L10,162" stroke="#5b5456" stroke-width="1.3" opacity=".6"/>`;
    if (isBack) return shawl;
    return `<path d="M0,108 L0,332" stroke="${INK}" stroke-width="${IN}"/>`
      + [198, 236, 274, 308].map(y => `<circle cx="0" cy="${y}" r="2.2" fill="#c7b9be" stroke="${INK}" stroke-width="1"/>`).join('')
      + `<path d="M-46,262 L-16,262 L-18,302 Q-32,306 -44,302 Z M16,262 L46,262 L44,302 Q32,306 18,302 Z" fill="${C.shirtD}" opacity=".6" stroke="${INK}" stroke-width="1.6"/>`
      + shawl;
  }
  if (C.shirtStyle === 'dad_polo') {
    if (isBack) return `<path d="M-30,93 Q0,102 30,93 Q32,100 26,104 Q0,112 -26,104 Q-32,100 -30,93Z" fill="${C.shirt}" ${S(2.5)}/>`;
    return `<path d="M-30,92 Q-14,102 0,114 Q14,102 30,92 Q27,104 19,108 Q8,118 0,124 Q-8,118 -19,108 Q-27,104 -30,92Z" fill="${C.shirt}" ${S(2.6)}/>`
      + `<path d="M0,124 L0,182" stroke="${INK}" stroke-width="2.0"/><circle cx="-4" cy="144" r="2" fill="${INK}"/><circle cx="-4" cy="166" r="2" fill="${INK}"/>`
      + `<path d="M20,156 L50,156 L49,194 Q35,198 21,194 Z" fill="${C.shirtD}" opacity=".6" stroke="${INK}" stroke-width="1.8"/>`
      + `<rect x="${-62 * 1.18}" y="318" width="${124 * 1.18}" height="14" fill="#181718" stroke="${INK}" stroke-width="2"/><rect x="-10" y="317" width="20" height="16" rx="2" fill="#6b6e70" stroke="${INK}" stroke-width="1.8"/>`; // thắt lưng da + khóa
  }
  if (C.shirtStyle === 'mom_blouse') {
    if (isBack) return `<path d="M-20,96 Q0,104 20,96" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    return `<path d="M-24,96 L0,146 L24,96 Z" fill="${C.skin}" ${S(2.4)}/>`
      + `<path d="M-15,112 Q-6,118 -2,116 M15,112 Q6,118 2,116" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".55"/>` // nét xương quai xanh gầy!
      + `<path d="M-26,96 L0,151 L26,96" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".55"/>`;
  }
  // kid_dress: cổ lá sen cũ kỹ màu trắng xám (đặc trưng váy trẻ em Việt Nam cổ điển)
  if (isBack) return `<path d="M-28,96 Q0,114 28,96 Q24,116 0,118 Q-24,116 -28,96 Z" fill="#c9ccc9" ${S(2.2)}/>`;
  return `<path d="M-28,96 Q-14,104 0,114 Q14,104 28,96 Q26,118 8,120 Q0,116 -8,120 Q-26,118 -28,96 Z" fill="#c9ccc9" ${S(2.2)}/>`
    + `<circle cx="0" cy="128" r="2.2" fill="${INK}"/><circle cx="0" cy="152" r="2.2" fill="${INK}"/>`;
}

// ============================================================================
// 5. DỰNG TOÀN THÂN THEO 5 GÓC
// ============================================================================
const SHOE_SIDE = `M-16,646 L-20,668 Q-21,680 -11,680 L62,680 Q72,679 69,670 Q58,660 30,655 Q18,652 12,644 Z`;
const shoeFront = (x, y, ang, k, col) => `<g transform="translate(${x} ${y + 4}) rotate(${ang}) scale(${k} 1)"><path d="M-10,-2 Q-12,14 -6,24 Q8,32 22,27 Q26,21 18,16 Q10,10 10,-2 Z" fill="${col}" ${S(3.2)}/></g>`;
const shoeBack = (x, y, ang, k, col) => `<g transform="translate(${x} ${y + 4}) rotate(${ang}) scale(${k} 1)"><path d="M-11,-2 L-13,18 Q-12,28 0,28 Q12,28 13,18 L11,-2 Z" fill="${col}" ${S(3.2)}/></g>`;
const shoeQ = (x, y, ang, col, sc = 1) => `<g transform="translate(${x} ${y}) rotate(${ang + 8}) scale(${sc})"><path d="M-10,-2 L-12,14 Q-12,23 -4,24 L15,26 Q23,26 22,19 Q16,11 7,6 L6,-2 Z" fill="${col}" ${S(3.2)}/></g>`;
const shoeSide = (x, y, ang, col) => `<g transform="translate(${x} ${y}) rotate(${ang}) translate(0 -646)"><path d="${SHOE_SIDE}" fill="${col}" ${S(3.2)}/></g>`;

function resolveFace(P) {
  const base = typeof P.expression === 'string' ? (EXPRESSIONS[P.expression] ?? {}) : {};
  return { hairX: 0.96, hairSwing: P.hairSwing ?? 0, ...base, ...(P.face ?? {}) };
}

function buildSpine(P, C, neckPivot, headPivot, hsx = 0.3, hsy = 1) {
  const dx = P.rootDx ?? 0, dy = P.rootDy ?? 0;
  const MR = mtr(dx, dy);
  const ML = mmul(MR, mrot(P.spineL ?? 0, 0, 322));
  const MU0 = mmul(ML, mrot((P.spineU ?? 0) + (C.baseHunch ? 5 : 0), 0, 200));
  const hk = (P.hunch ?? 0) + (C.baseHunch ?? 0);
  const MU = mmul(MU0, [1 + hk * hsx, 0, 0, 1 - hk * hsy, 0, 322 * hk * hsy]);
  const MN = mmul(MU, mrot(P.neck ?? 0, neckPivot[0], neckPivot[1]));
  const MH = mmul(MU, mrot((P.neck ?? 0) + (P.head ?? C.defaultHeadTilt ?? 0), headPivot[0], headPivot[1]));
  return { dx, dy, MR, MU, MN, MH };
}

function drawArmLimb(u, el, wr, hwKnots, C) {
  const c = skinChain(u, el, wr, hwKnots);
  if (C.sleeveType === 'long') return limb7(c.pts, c.hw.map(w => w * 1.15), C.shirt, C.shirtD, 3);
  if (C.sleeveType === 'three_quarter') {
    const midArm = lerp2(el, wr, 0.45);
    const l1 = Math.hypot(el[0] - u[0], el[1] - u[1]), l2 = Math.hypot(midArm[0] - el[0], midArm[1] - el[1]);
    const cTop = skinChain(u, el, midArm, [[0, 13.5], [l1, 10.5], [l1 + l2, 9.5]]);
    return limb7(c.pts, c.hw, C.skin, C.skinD) + limb7(cTop.pts, cTop.hw, C.shirt, C.shirtD, 2);
  }
  return limb7(c.pts, c.hw, C.skin, C.skinD);
}

// Chân của Bé Na (mặc váy + chân gầy da tái + tất trắng ngắn)
function drawLegLimb(hipW, knee, ankle, bw, C) {
  const l1 = Math.hypot(knee[0] - hipW[0], knee[1] - hipW[1]), l2 = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]);
  if (C.dressSkirt) {
    const c = skinChain(hipW, knee, ankle, [[0, 21 * bw], [l1, 14 * bw], [l1 + l2 * 0.65, 11 * bw], [l1 + l2, 9.5 * bw]]);
    let out = limb7(c.pts, c.hw, C.skin, C.skinD, 3);
    // Tất trắng xám cổ ngắn gần cổ chân
    const sockTop = lerp2(knee, ankle, 0.68);
    const cs = skinChain(sockTop, lerp2(sockTop, ankle, 0.5), ankle, [[0, 11.5 * bw], [25, 10.5 * bw], [50, 10 * bw]]);
    out += limb7(cs.pts, cs.hw, '#c9cdcb', '#969b99', 2);
    return out;
  }
  const c = skinChain(hipW, knee, ankle, [[0, 27 * bw], [l1 * 0.55, 23.5 * bw], [l1, 19 * bw], [l1 + l2 * 0.5, 15 * bw], [l1 + l2, 11.5 * bw]]);
  return limb7(c.pts, c.hw, C.pant, C.pantD, 3);
}

function renderFrontOrBack(C, P, isBack) {
  const bw = C.bodyWidth;
  const { dx, MR, MU, MN, MH } = buildSpine(P, C, [0, 104], [0, 98], 0.3, 1);
  let s = `<ellipse cx="${dx}" cy="679" rx="${(78 * bw).toFixed(1)}" ry="12" fill="#0000002e"/>`;

  const legs = [-1, 1].map(k => {
    const hipW = mapp(MR, [k * 26 * bw, 336]);
    const tgt = (k < 0 ? P.ankleL : P.ankleR) ?? [k * 26 * bw, 646];
    const r = ik2(hipW, tgt, L_LEG[0], L_LEG[1], k < 0 ? 1 : -1);
    return { k, hipW, knee: r.mid, ankle: r.end, foot: (k < 0 ? P.footL : P.footR) ?? 0 };
  });

  if (!C.dressSkirt) {
    const pw = 52 * bw;
    const pelvis = `M${-pw},316 Q${-pw - 4},346 ${-pw + 6},378 Q0,362 ${pw - 6},378 Q${pw + 4},346 ${pw},316Z`;
    s += `<g transform="${mstr(MR)}"><path d="${pelvis}" fill="${C.pant}"/><path d="M${-pw + 6},378 Q${-pw - 4},346 ${-pw},316 L${pw},316 Q${pw + 4},346 ${pw - 6},378" fill="none" ${S()}/></g>`;
  }
  for (const L of legs) {
    s += drawLegLimb(L.hipW, L.knee, L.ankle, bw, C);
    s += isBack ? shoeBack(L.ankle[0], L.ankle[1], L.foot, L.k, C.shoe) : shoeFront(L.ankle[0], L.ankle[1], L.foot, L.k, C.shoe);
  }

  // Váy liền xòe nhẹ tới đầu gối cho Bé Na
  if (C.dressSkirt) {
    const sk = `M${-56 * bw},320 L${-76 * bw},465 Q0,478 ${76 * bw},465 L${56 * bw},320 Z`;
    const sid = nextId('sk');
    s += `<g transform="${mstr(MR)}"><defs><clipPath id="${sid}"><path d="${sk}"/></clipPath></defs><path d="${sk}" fill="${C.shirt}"/><path clip-path="url(#${sid})" d="M22,315 L90,315 L90,485 L34,485 Z" fill="${C.shirtD}"/><path d="${sk}" fill="none" ${S()}/></g>`;
  }

  s += `<g transform="${mstr(MN)}"><path d="M-13.5,40 L-14.5,106 L14.5,106 L13.5,40Z" fill="${C.skin}" ${S()}/><path d="M-13.5,64 Q0,${isBack ? 80 : 92} 13.5,64 L13.5,40 L-13.5,40Z" fill="${C.skinD}" opacity=".9"/></g>`;

  const sw1 = 66 * bw, sw2 = 74 * bw, sw3 = 62 * bw;
  const shirt = `M-14,94 Q${-40 * bw},100 ${-sw1},116 Q${-sw2 - 2},124 ${-sw2},142 Q${-70 * bw},200 ${-60 * bw},262 Q${-57 * bw},300 ${-sw3},332 L${sw3},332 Q${57 * bw},300 ${60 * bw},262 Q${70 * bw},200 ${sw2},142 Q${sw2 + 2},124 ${sw1},116 Q${40 * bw},100 14,94 Z`;
  const id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${C.shirt}"/>`;
  s += `<path clip-path="url(#${id})" d="M${95 * bw},80 L${40 * bw},104 Q${50 * bw},150 ${44 * bw},200 Q${38 * bw},240 ${46 * bw},270 Q${50 * bw},300 ${44 * bw},340 L${95 * bw},340Z" fill="${C.shirtD}"/><path d="${shirt}" fill="none" ${S()}/>`;
  s += shirtDetailsFront(C, P.scarfSwing ?? 0, isBack) + `</g>`;

  const arms = [-1, 1].map(k => {
    let shW = mapp(MU, [k * 63 * bw, 128]);
    const defaultTgt = [shW[0] + k * 12 * bw, shW[1] + 229];
    const tgt = (k < 0 ? P.wristL : P.wristR) ?? defaultTgt;
    const v = [tgt[0] - shW[0], tgt[1] - shW[1]], elev = Math.atan2(Math.abs(v[0]), v[1]) * 180 / Math.PI;
    const lift = 16 * sstep((elev - 45) / 100);
    shW = [shW[0] + k * lift * 0.3, shW[1] - lift];
    const r = ik2(shW, tgt, L_ARM[0], L_ARM[1], (k < 0 ? 1 : -1) * (tgt[1] < shW[1] - 20 ? -1 : 1));
    return { k, shW, el: r.mid, wr: r.end, kind: (k < 0 ? P.handL : P.handR) ?? 'relax' };
  });
  for (const A of arms) {
    const u = lerp2(A.shW, A.el, 16 / L_ARM[0]), l1 = Math.hypot(A.el[0] - u[0], A.el[1] - u[1]), l2 = Math.hypot(A.wr[0] - A.el[0], A.wr[1] - A.el[1]);
    s += drawArmLimb(u, A.el, A.wr, [[0, 12.4 * bw], [l1, 9 * bw], [l1 + 0.32 * l2, 10.2 * bw], [l1 + l2, 6.4 * bw]], C);
    const fa = lerp2(A.el, A.wr, 0.32);
    s += handVar(A.kind, A.wr[0], A.wr[1] - 3, angOf(fa, A.wr), A.k, C.skin, C.skinD, Boolean(P.closeUp));
    if (C.sleeveType === 'short') {
      const a0 = angOf(A.shW, mapp(MU, [A.k * 72 * bw, 250])), a1 = angOf(A.shW, A.el), rr = rad(a0 + (a1 - a0) * 0.9);
      s += sleeveSvg(sleeve6(A.shW, [A.shW[0] - Math.sin(rr) * L_ARM[0], A.shW[1] + Math.cos(rr) * L_ARM[0]], 46, 15.5 * bw), C.shirt, C.shirtD);
    }
  }
  s += `<g transform="${mstr(MH)}"><g transform="translate(0 16)">${drawHead(isBack ? 180 : (P.yaw ?? 0), resolveFace(P), C)}</g></g>`;
  return s;
}

function renderQuarter(C, P, isBackQ) {
  const bw = C.bodyWidth;
  const { dx, MR, MU, MN, MH } = buildSpine(P, C, [isBackQ ? 4 : 7, 104], [isBackQ ? 5 : 7, 98], 0.15, 0.8);
  let s = `<ellipse cx="${dx + 4}" cy="679" rx="${(76 * bw).toFixed(1)}" ry="12" fill="#0000002e"/>`;

  const leg = (near) => {
    const hipW = mapp(MR, near ? [-22 * bw, 336] : [20 * bw, 336]);
    const tgt = (near ? (P.ankleN ?? P.ankleL) : (P.ankleF ?? P.ankleR)) ?? (near ? REST[45].ankleN : REST[45].ankleF);
    const r = ik2(hipW, tgt, L_LEG[0], L_LEG[1], -1);
    const g = drawLegLimb(hipW, r.mid, r.end, (near ? 1 : 0.92) * bw, C) + shoeQ(r.end[0], r.end[1], (near ? P.footN : P.footF) ?? 0, C.shoe, near ? 1 : 0.92);
    return near ? g : `<g style="filter:brightness(.78)">${g}</g>`;
  };
  s += leg(false);
  if (!C.dressSkirt) s += `<g transform="${mstr(MR)}"><path d="M${-48 * bw},316 Q${-53 * bw},346 ${-42 * bw},374 Q-2,362 ${40 * bw},372 Q${48 * bw},346 ${44 * bw},316Z" fill="${C.pant}"/><path d="M${-42 * bw},374 Q${-53 * bw},346 ${-48 * bw},316 L${44 * bw},316 Q${48 * bw},346 ${40 * bw},372" fill="none" ${S()}/></g>`;
  s += leg(true);
  if (C.dressSkirt) {
    const sk = `M${-50 * bw},320 L${-66 * bw},466 Q4,478 ${64 * bw},462 L${48 * bw},320 Z`;
    const sid = nextId('skq');
    s += `<g transform="${mstr(MR)}"><defs><clipPath id="${sid}"><path d="${sk}"/></clipPath></defs><path d="${sk}" fill="${C.shirt}"/><path clip-path="url(#${sid})" d="M20,315 L90,315 L90,485 L30,485 Z" fill="${C.shirtD}"/><path d="${sk}" fill="none" ${S()}/></g>`;
  }

  const arm = (near) => {
    let shW = mapp(MU, near ? [-59 * bw, 128] : [42 * bw, 126]);
    const defaultTgt = near ? [shW[0] - 11 * bw, shW[1] + 228] : [shW[0] + 8 * bw, shW[1] + 224];
    const tgt = (near ? (P.wristN ?? P.wristL) : (P.wristF ?? P.wristR)) ?? defaultTgt;
    const r = ik2(shW, tgt, L_ARM[0], L_ARM[1], P.elbowSign ?? 1);
    const u = lerp2(shW, r.mid, 16 / L_ARM[0]), fa = lerp2(r.mid, r.end, 0.32);
    const l1 = Math.hypot(r.mid[0] - u[0], r.mid[1] - u[1]), l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    const ws = (near ? 1 : 0.92) * bw;
    let a = drawArmLimb(u, r.mid, r.end, [[0, 12.4 * ws], [l1, 9 * ws], [l1 + 0.32 * l2, 10.2 * ws], [l1 + l2, 6.4 * ws]], C);
    a += handVar((near ? P.handN : P.handF) ?? 'relax', r.end[0], r.end[1] - 3, angOf(fa, r.end), near ? -1 : 1, C.skin, C.skinD, Boolean(P.closeUp));
    if (C.sleeveType === 'short') {
      const a0 = angOf(shW, mapp(MU, near ? [-67 * bw, 250] : [47 * bw, 246])), a1 = angOf(shW, r.mid), rr = rad(a0 + (a1 - a0) * 0.9);
      a += sleeveSvg(sleeve6(shW, [shW[0] - Math.sin(rr) * L_ARM[0], shW[1] + Math.cos(rr) * L_ARM[0]], 46, (near ? 15.5 : 14) * bw), C.shirt, C.shirtD);
    }
    return near ? a : `<g style="filter:brightness(.8)">${a}</g>`;
  };

  const NX = isBackQ ? 4 : 7;
  s += `<g transform="${mstr(MN)}"><path d="M${-13.5 + NX},42 L${-14.5 + NX},106 L${14.5 + NX},106 L${13.5 + NX},42Z" fill="${C.skin}" ${S()}/><path d="M${-13.5 + NX},64 Q${NX},${isBackQ ? 80 : 92} ${13.5 + NX},64 L${13.5 + NX},42 L${-13.5 + NX},42Z" fill="${C.skinD}" opacity=".9"/></g>`;
  s += arm(false);

  const shirt = `M-8,94 Q${-36 * bw},100 ${-60 * bw},116 Q${-70 * bw},124 ${-68 * bw},142 Q${-64 * bw},200 ${-54 * bw},262 Q${-51 * bw},300 ${-56 * bw},332 L${50 * bw},332 Q${47 * bw},300 ${47 * bw},262 Q${52 * bw},200 ${50 * bw},142 Q${50 * bw},124 ${44 * bw},116 Q${28 * bw},100 20,94 Z`;
  const id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${C.shirt}"/>`;
  s += `<path clip-path="url(#${id})" d="M${95 * bw},80 L${30 * bw},104 Q${40 * bw},150 ${34 * bw},200 Q${30 * bw},240 ${36 * bw},270 Q${40 * bw},300 ${34 * bw},340 L${95 * bw},340Z" fill="${C.shirtD}"/><path d="${shirt}" fill="none" ${S()}/>`;
  s += `<g transform="translate(${isBackQ ? -8 : 14} 0) scale(.86 1)">${shirtDetailsFront(C, P.scarfSwing ?? 0, isBackQ)}</g></g>`;
  s += arm(true);
  s += `<g transform="${mstr(MH)}"><g transform="translate(${isBackQ ? 5 : 7} 16)">${drawHead(isBackQ ? 135 : 35, resolveFace(P), C)}</g></g>`;
  return s;
}

const SIDE = { hip: [0, 336], sh: [6, 130], neckBase: [6, 104], headPivot: [6, 98], LA: [Math.hypot(8, 120), Math.hypot(16, 106)], LL: [176, 140] };
function renderSide(C, P) {
  const bw = C.bodyWidth;
  const { dx, MR, MU, MN, MH } = buildSpine(P, C, SIDE.neckBase, SIDE.headPivot, -0.25, 0.6);
  let s = `<ellipse cx="${dx + 20}" cy="679" rx="80" ry="12" fill="#0000002e"/>`;
  const leg = (near) => {
    const tgt = (near ? P.ankleN : P.ankleF) ?? [0, 646], hipW = mapp(MR, SIDE.hip);
    const r = ik2(hipW, tgt, SIDE.LL[0], SIDE.LL[1], -1);
    const g = drawLegLimb(hipW, r.mid, r.end, bw, C) + shoeSide(r.end[0], r.end[1], (near ? P.footN : P.footF) ?? 0, C.shoe);
    return near ? g : `<g style="filter:brightness(.7)">${g}</g>`;
  };
  s += leg(false);
  if (!C.dressSkirt) s += `<g transform="${mstr(MR)}"><path d="M-26,318 Q-34,346 -28,372 Q0,364 26,372 Q30,346 22,318Z" fill="${C.pant}"/><path d="M-28,372 Q-34,346 -26,318 L22,318 Q30,346 26,372" fill="none" ${S()}/></g>`;
  s += leg(true);
  if (C.dressSkirt) {
    const sk = `M-36,320 L-50,466 Q0,476 46,464 L30,320 Z`;
    s += `<g transform="${mstr(MR)}"><path d="${sk}" fill="${C.shirt}" ${S()}/></g>`;
  }

  const arm = (near) => {
    let shW = mapp(MU, near ? SIDE.sh : [SIDE.sh[0] - 4, SIDE.sh[1] + 2]);
    const defaultTgt = near ? [shW[0] + 18, shW[1] + 225] : [shW[0] + 12, shW[1] + 222];
    const tgt = (near ? P.wristN : P.wristF) ?? defaultTgt;
    const r = ik2(shW, tgt, SIDE.LA[0], SIDE.LA[1], P.elbowSign ?? 1);
    const u = lerp2(shW, r.mid, 16 / SIDE.LA[0]), fa = lerp2(r.mid, r.end, 0.32);
    const kind = (near ? P.handN : P.handF) ?? 'relax', handLag = (near ? P.handAngN : P.handAngF) ?? 0;
    const l1 = Math.hypot(r.mid[0] - u[0], r.mid[1] - u[1]), l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    let a = drawArmLimb(u, r.mid, r.end, [[0, 13.2 * bw], [l1, 9.6 * bw], [l1 + 0.32 * l2, 10.8 * bw], [l1 + l2, 6.8 * bw]], C);
    a += kind === 'relax' ? handFlat(r.end[0], r.end[1] - 3, angOf(fa, r.end) + handLag, C.skin) : handVar(kind, r.end[0], r.end[1] - 3, angOf(fa, r.end) + handLag, -1, C.skin, C.skinD, Boolean(P.closeUp));
    if (C.sleeveType === 'short') {
      const a0 = angOf(shW, mapp(MU, [14, 250])), a1 = angOf(shW, r.mid), rr = rad(a0 + (a1 - a0) * 0.9);
      a += sleeveSvg(sleeve6(shW, [shW[0] - Math.sin(rr) * SIDE.LA[0], shW[1] + Math.cos(rr) * SIDE.LA[0]], 46, 15.5 * bw), C.shirt, C.shirtD);
    }
    return near ? a : `<g style="filter:brightness(.72)">${a}</g>`;
  };
  s += `<g transform="${mstr(MN)}"><path d="M-12,40 Q-20,80 -22,104 L14,104 Q18,82 30,62 L30,40 Z" fill="${C.skin}" ${S()}/><path d="M-12,50 Q10,86 30,62 L27,72 Q8,96 -14,66Z" fill="${C.skinD}"/></g>`;
  s += arm(false);
  const shirt = `M-20,92 Q-30,102 -36,132 Q-41,168 -39,206 L-40,336 L31,336 L30,206 Q31,160 28,140 Q27,122 22,117 Q2,106 -20,92 Z`, id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${C.shirt}"/>`;
  s += `<path clip-path="url(#${id})" d="M90,80 L14,96 Q20,140 16,190 Q12,250 14,340 L90,340Z" fill="${C.shirtD}"/><path d="${shirt}" fill="none" ${S()}/>`;
  if (C.shirtStyle === 'khoa_uniform') s += `<g transform="rotate(${(P.scarfSwing ?? 0).toFixed(2)} 17 114)"><path d="M10,108 Q18,112 24,118 Q22,140 19,160 Q15,160 12,158 Q14,134 10,108Z" fill="#7b2a1e" ${S(2.6)}/></g>`;
  if (C.shirtStyle === 'ao_ba_ba') s += `<path d="M-16,96 Q6,112 24,116 Q22,148 16,174 Q6,174 2,166 Q6,132 -16,96Z" fill="#2b2628" ${S(2.4)}/>`;
  s += `</g>` + arm(true);
  s += `<g transform="${mstr(MH)}"><g transform="translate(20 10)">${drawHead(90, resolveFace(P), C)}</g></g>`;
  return s;
}

export function renderCharacter(charId = 'khoa', { view = 0, flipX = false, pose = {}, lighting = null } = {}) {
  const C = CHARACTERS[charId];
  if (!C) throw new Error(`Unknown character: ${charId}`);
  let inner;
  if (view === 0) inner = renderFrontOrBack(C, pose, false);
  else if (view === 45) inner = renderQuarter(C, pose, false);
  else if (view === 90) inner = renderSide(C, pose);
  else if (view === 135) inner = renderQuarter(C, pose, true);
  else if (view === 180) inner = renderFrontOrBack(C, pose, true);
  else throw new Error(`Unsupported view: ${view}`);

  const { defs, attr } = buildLightingFilter(lighting);
  const flipAttr = flipX ? ` scale(-1 1)` : '';
  const hs = C.heightScale;
  const scaleTransform = `translate(0 ${(679 * (1 - hs)).toFixed(2)}) scale(${hs.toFixed(4)} ${hs.toFixed(4)})${flipAttr}`;
  return { character: C, svg: `${defs}<g${attr}><g transform="${scaleTransform}">${inner}</g></g>` };
}
