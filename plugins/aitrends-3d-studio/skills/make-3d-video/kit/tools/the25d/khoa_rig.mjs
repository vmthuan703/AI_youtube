// ============================================================================
// KHOA RIG v1.0 — Bộ rig 2D hoàn chỉnh (5 góc 0°/45°/90°/135°/180° + FlipX = 8 hướng)
// Phong cách "Tiệm Ảnh Thờ" · Thiết kế chính thức Bản 7 + Sốc (bang_nv7b.png)
// Zero-dependency ES Module — dùng cho dựng video, HyperFrames, hoặc xuất frame.
// ============================================================================

export const PALETTE = {
  INK: '#141414',
  SKIN: '#dcdfdf',
  SKIN_D: '#a9aeb0',
  SOCKET: '#6c7174',
  HAIR: '#151515',
  STRAND: '#5d6165',
  SHIRT: '#d3d6d1',
  SHIRT_D: '#8e9490',
  PANT: '#2e3a5a',
  PANT_D: '#161c2f',
  RED: '#7b2a1e',
  RED_D: '#521a12',
  SHOE: '#2b2b2b',
  FOLD_P: '#5a6690',
};

const { INK, SKIN, SKIN_D, SOCKET, HAIR, STRAND, SHIRT, SHIRT_D, PANT, PANT_D, RED, RED_D, SHOE, FOLD_P } = PALETTE;
const LW = 4.5, FW = 3.2, IN = 1.8;

let _uid = 0;
export function resetUid() { _uid = 0; }
const nextId = (p) => `${p}${_uid++}`;

const S = (o) => `stroke="${INK}" stroke-width="${o ?? LW}" stroke-linejoin="round" stroke-linecap="round"`;
const rad = (d) => (d * Math.PI) / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, k) => a + (b - a) * k;
const lerp2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const sstep = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const angOf = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]) * -180 / Math.PI;
const rotv = (a, v) => { const r = rad(a), c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

// --- Biến đổi affine SVG matrix [a,b,c,d,e,f] ---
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

// --- Metadata Rig v1.0 ---
export const RIG_META = {
  version: '1.0',
  character: 'Khoa',
  style: 'Tiệm Ảnh Thờ (Bản 7 + Sốc)',
  views: [0, 45, 90, 135, 180],
  directions: '5 góc chính (0/45/90/135/180) + flipX = 8 hướng hoàn chỉnh',
  bones: [
    ['Root', null, [0, 322]], ['Spine_Lower', 'Root', [0, 322]], ['Spine_Upper', 'Spine_Lower', [0, 200]],
    ['Neck', 'Spine_Upper', [0, 104]], ['Head', 'Neck', [0, 98]], ['Hair_Front', 'Head', [0, -50]], ['Eye_Target', 'Head', [0, 8]],
    ['Scarf_Tail', 'Spine_Upper', [0, 124]],
    ['Shoulder_L', 'Spine_Upper', [-63, 128]], ['UpperArm_L', 'Shoulder_L', [-63, 128]], ['Forearm_L', 'UpperArm_L', [-72, 250]], ['Hand_L', 'Forearm_L', [-76, 360]],
    ['Shoulder_R', 'Spine_Upper', [63, 128]], ['UpperArm_R', 'Shoulder_R', [63, 128]], ['Forearm_R', 'UpperArm_R', [72, 250]], ['Hand_R', 'Forearm_R', [76, 360]],
    ['Thigh_L', 'Root', [-26, 336]], ['Shin_L', 'Thigh_L', [-27, 510]], ['Foot_L', 'Shin_L', [-26, 646]], ['Toe_L', 'Foot_L', [-26, 666]],
    ['Thigh_R', 'Root', [26, 336]], ['Shin_R', 'Thigh_R', [27, 510]], ['Foot_R', 'Shin_R', [26, 646]], ['Toe_R', 'Foot_R', [26, 666]],
  ].map(([name, parent, pivot]) => ({ name, parent, pivot })),
  ik: {
    arm: 'UpperArm→Forearm→Hand (2-bone IK + shoulder lift + sleeve lag 10%)',
    leg: 'Thigh→Shin→Foot (2-bone IK + Foot Lock to floor y=679)',
  },
  hands: ['relax', 'halfFist', 'hold', 'point', 'spread'],
  mouths: ['flat', 'breath', 'A', 'E', 'O', 'o', 'smile', 'down', 'smirk', 'side'],
  expressions: ['neutral', 'tired', 'scared', 'smirk', 'closed', 'sideGlance', 'shock'],
  secondary: {
    sleeveLag: 0.9,
    hairFrontSwing: 'active (Hair_Front pivot [0,-48], deg)',
    scarfTail: 'active (Scarf_Tail pivot at knot, deg)',
  },
  compositing: 'ambient multiply tint + shirt dim + directional rim light (red altar / warm lamp)',
};

export const BONE = Object.fromEntries(RIG_META.bones.map(b => [b.name, b.pivot]));
export const L_ARM = [Math.hypot(9, 122), Math.hypot(4, 110)];
export const L_LEG = [176, 140];
export const REST = {
  0:   { ankleL: [-26, 646], ankleR: [26, 646], wristL: [-76, 360], wristR: [76, 360] },
  45:  { ankleN: [-18, 652], ankleF: [24, 640], wristN: [-71, 358], wristF: [50, 350] },
  90:  { ankleN: [0, 646],   ankleF: [0, 646],  wristN: [30, 356],  wristF: [22, 352] },
  135: { ankleN: [-18, 652], ankleF: [24, 640], wristN: [-71, 358], wristF: [50, 350] },
  180: { ankleL: [-26, 646], ankleR: [26, 646], wristL: [-76, 360], wristR: [76, 360] },
};

// --- Biểu cảm định sẵn (từ bang_nv7b.png) ---
export const EXPRESSIONS = {
  neutral:    { mouth: 'flat', open: 1, lid: 1.7, browRot: 0, look: 0, shock: 0 },
  tired:      { mouth: 'down', open: 0.85, lid: 2.1, browRot: -8, look: 0, shock: 0 },
  scared:     { mouth: 'o', open: 1.18, oR: 0.82, lid: 0.5, pupil: 1.5, browRot: 7, shock: 0 },
  smirk:      { mouth: 'smirk', open: 0.8, lid: 2, browRot: 0, look: 0, shock: 0 },
  closed:     { open: 0, mouth: 'flat', shock: 0 },
  sideGlance: { look: 6, mouth: 'flat', lid: 2.3, browRot: 0, shock: 0 },
  shock:      { shock: 1, mouth: 'o', browUp: 5, browRot: 7, look: 0 },
};

// ============================================================================
// 1. HÌNH HỌC & SKINNING (IK 2-bone, skinChain, limb7, sleeve, hand)
// ============================================================================

export function ik2(a, t, l1, l2, sign) {
  const dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy);
  const dm = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx);
  const cosA = Math.min(1, Math.max(-1, (l1 * l1 + dm * dm - l2 * l2) / (2 * l1 * dm)));
  const A = Math.acos(cosA), th = base + sign * A;
  const mid = [a[0] + l1 * Math.cos(th), a[1] + l1 * Math.sin(th)];
  const end = [a[0] + dm * Math.cos(base), a[1] + dm * Math.sin(base)];
  return { mid, end, reach: d <= l1 + l2 - 0.01 };
}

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
    for (let k = 0; k < nA; k++) {
      const s = ((l1 - d) * k) / nA;
      pts.push([A[0] + u1[0] * s, A[1] + u1[1] * s]); bs.push(s);
    }
    for (let k = 0; k <= nC; k++) {
      const tau = (phi * k) / nC;
      pts.push([
        T1[0] + rho * (Math.sin(tau) * u1[0] + (1 - Math.cos(tau)) * nn[0]),
        T1[1] + rho * (Math.sin(tau) * u1[1] + (1 - Math.cos(tau)) * nn[1]),
      ]);
      bs.push(l1 - d + (2 * d * k) / nC);
    }
    for (let k = 1; k <= nB; k++) {
      const s = ((l2 - d) * k) / nB;
      pts.push([M[0] + u2[0] * (d + s), M[1] + u2[1] * (d + s)]); bs.push(l1 + d + s);
    }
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

function sleeveSvg(sl, shadeRight = true) {
  const sid = nextId('v');
  let s = `<defs><clipPath id="${sid}"><path d="${sl.d}"/></clipPath></defs><path d="${sl.d}" fill="${SHIRT}"/>`;
  if (shadeRight) {
    const m = add(sl.A, sl.B, 1).map(v => v / 2);
    s += `<path clip-path="url(#${sid})" d="M${m[0] + 5},${m[1] - 30} L${m[0] + 60},${m[1] - 30} L${m[0] + 60},${m[1] + 80} L${m[0] + 9 + sl.u[0] * 50},${m[1] + 80}Z" fill="${SHIRT_D}"/>`;
  }
  s += `<path d="${sl.cap}" fill="none" stroke="${INK}" stroke-width="1.7"/><path d="${sl.rest}" fill="none" ${S()}/>`;
  return s;
}

function handIn(x, y, ang, kin, sc = 1.3) {
  let s = `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${kin * sc} ${sc})">`;
  s += `<path d="M-4.5,-2 Q2,-4 4.5,1 L5.5,9 Q6,16 4,21 Q1.5,26 -1.5,24.5 Q-4.5,22 -4.2,16 Q-6,9 -4.5,-2Z" fill="${SKIN}" ${S(2.6)}/>`;
  s += `<path d="M-3.4,13 Q0,15.5 3.5,13.5 M-3,17.5 Q0,20 3,18.5" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/>`;
  s += `<path d="M-2,4 Q-1,10 -3,14" fill="none" stroke="${SKIN_D}" stroke-width="2"/>`;
  s += `<path d="M4,1 Q9.5,5 8.5,12.5 Q7.5,16 5,13.5 Q5.2,8.5 4,6Z" fill="${SKIN}" ${S(2.6)}/></g>`;
  return s;
}

function handFlat(x, y, ang, sc = 1.42) {
  let s = `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${sc})">`;
  s += `<path d="M6,2 Q11,6 10.5,14 Q9,18 6.5,14.5 Q6.5,9 4.5,7" fill="${SKIN}" ${S(2.6)}/>`;
  s += `<path d="M-6,-2 Q0,-4 6,-2 Q7.5,10 6.5,18 Q6,25 3,26 Q1.5,28 0,26.5 Q-2,28 -3.6,25.5 Q-6.5,24 -6.5,17 Q-7.5,8 -6,-2Z" fill="${SKIN}" ${S(2.6)}/>`;
  s += `<path d="M-3,15 L-3.4,24.5 M0,14 L0,25.5 M3,15 L3.2,24.5" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/></g>`;
  return s;
}

function handVar(kind, x, y, ang, k, closeUp = false) {
  if (kind === 'relax') return handIn(x, y, ang, -k);
  const g = (inner) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${-k * 1.3} 1.3)">${inner}</g>`, W = 2.6;
  const tendons = closeUp
    ? `<g fill="none" stroke="${INK}" stroke-width=".85" opacity=".55"><path d="M-3,1 Q-3.5,7 -4,12"/><path d="M0,0 L0,13"/><path d="M3,1 Q3.5,7 4,12"/></g>`
    : '';
  const palm = `<path d="M-5.5,-2 Q0,-4 5.5,-2 L6.5,8 Q6.5,16 3.5,19 Q0,21 -3.5,19 Q-6.5,16 -6.5,8Z" fill="${SKIN}" ${S(W)}/>`;
  if (kind === 'halfFist') return g(palm + tendons + `<path d="M-5.5,8 Q0,11 6,8 M-5.5,13 Q0,16 6,13" fill="none" stroke="${INK}" stroke-width=".9"/><path d="M5.5,0 Q10,5 8,12 Q6,14 4.5,10Z" fill="${SKIN}" ${S(W)}/>`);
  if (kind === 'hold') return g(`<path d="M-6.5,-2 Q0,-4 6.5,-2 L8,10 Q8,18 4,21 Q0,23 -4,21 Q-8,18 -8,10Z" fill="${SKIN}" ${S(W)}/>` + tendons + `<path d="M-6,9 Q0,12 7,9 M-6,14 Q0,17 7,14" fill="none" stroke="${INK}" stroke-width=".9"/><path d="M-6.5,-1 Q-12,5 -9.5,13 Q-7,14 -5.5,9Z" fill="${SKIN}" ${S(W)}/>`);
  if (kind === 'point') return g(palm.replace('L6.5,8 Q6.5,16', 'L6.5,8 Q6.5,14') + tendons + `<path d="M-1.5,19 L-1.2,31 Q0,33 1.4,31 L1.8,19Z" fill="${SKIN}" ${S(2.2)}/><path d="M5.5,0 Q10,4 8,10 Q6,12 4.5,8Z" fill="${SKIN}" ${S(W)}/>`);
  // spread: xòe căng (khi closeUp=true thêm đốt ngón xương xẩu, móng nhạt và 3 nét gân mu bàn tay theo THAM_KHAO.md)
  const f = [[-5, -12], [-2.4, -9], [0, -8], [2.6, -9], [5, -12]].map((_, i) => {
    const x0 = (i - 2) * 2.4, x1 = (i - 2) * 6.2, y1 = 30 + (i % 4 === 0 ? -1 : 2);
    const xm = (x0 + x1) * 0.52, ym = (14 + y1) * 0.52;
    const joint = closeUp ? `<path d="M${(xm - 1.3).toFixed(1)},${ym.toFixed(1)} L${(xm + 1.3).toFixed(1)},${ym.toFixed(1)}" stroke="${INK}" stroke-width=".85" opacity=".7"/><circle cx="${x1.toFixed(1)}" cy="${(y1 - 0.8).toFixed(1)}" r="1.15" fill="#ecefed" opacity=".85"/>` : '';
    return `<path d="M${x0},14 L${x1},${y1}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/><path d="M${x0},14 L${x1},${y1}" fill="none" stroke="${SKIN}" stroke-width="3" stroke-linecap="round"/>${joint}`;
  }).join('');
  return g(f + `<path d="M-6,-2 Q0,-4 6,-2 L7,10 Q7,18 0,19 Q-7,18 -7,10Z" fill="${SKIN}" ${S(W)}/>` + tendons);
}

// ============================================================================
// 2. ĐẦU & NGŨ QUAN + HAIR_FRONT SECONDARY MOTION (từ _dau_v8.mjs)
// ============================================================================

const T_ = (n, s) => `<g data-l="${n}">${s}</g>`;
const egg = (w) => `M0,-60 C${w * 0.9},-60 ${w * 1.06},-44 ${w * 1.03},-8 C${w},20 ${w * 0.74},50 ${w * 0.3},63 Q0,70 ${-w * 0.3},63 C${-w * 0.74},50 ${-w},20 ${-w * 1.03},-8 C${-w * 1.06},-44 ${-w * 0.9},-60 0,-60 Z`;
const PROFILE = `M-4,-60 C30,-60 44,-44 43,-18 Q43,-6 46,2 Q50,12 57,20 Q58,24 52,25 Q47,26 45,27 Q44,30 47,33 Q48,36 44,38 Q46,41 46,44 Q44,47 41,48 Q43,55 38,60 Q28,68 12,64 Q-2,60 -10,50 C-30,46 -50,22 -50,-14 C-50,-46 -30,-60 -4,-60 Z`;

function eye(x, y, e, sx = 1, inner = 1) {
  if (e.shock) {
    const asym = inner > 0 ? 1.13 : 0.93;
    const R = 13.4 * sx * asym, Ry = 14.4 * asym;
    const px = x + (e.look ?? 0) * sx + (inner > 0 ? -2.4 : 2.1) + (sx < 0.7 ? 3 : 0);
    const py = y + (inner > 0 ? -1.4 : 1.6);
    const cid = nextId('se');
    let hatch = '';
    for (let k = -4; k <= 4; k++) {
      const lx = x + k * 3.8 * sx;
      hatch += `<line x1="${lx.toFixed(1)}" y1="${(y + Ry + 1).toFixed(1)}" x2="${(lx + k * 0.6).toFixed(1)}" y2="${(y + Ry + 11 + (Math.abs(k) % 2) * 3).toFixed(1)}"/>`;
    }
    let s = T_('quang', `<ellipse cx="${x}" cy="${y + 3}" rx="${(R + 12.5 * sx).toFixed(1)}" ry="${(Ry + 11.5).toFixed(1)}" fill="#0e1013" opacity=".88"/><ellipse cx="${x}" cy="${y + 2}" rx="${(R + 7.5 * sx).toFixed(1)}" ry="${(Ry + 7.2).toFixed(1)}" fill="#050608" opacity=".92"/><g stroke="#08090b" stroke-width=".95" opacity=".75">${hatch}</g>`);
    s += `<defs><clipPath id="${cid}"><ellipse cx="${x}" cy="${y}" rx="${R.toFixed(1)}" ry="${Ry.toFixed(1)}"/></clipPath></defs>`;
    s += T_('trang', `<ellipse cx="${x}" cy="${y}" rx="${R.toFixed(1)}" ry="${Ry.toFixed(1)}" fill="#edf1ee" ${S(3.0)}/>`);
    s += T_('trang', `<g clip-path="url(#${cid})" fill="none" stroke="#5c0d0d" stroke-width=".85" opacity=".82"><path d="M${(x - R).toFixed(1)},${(y - 3).toFixed(1)} Q${(x - R * 0.6).toFixed(1)},${(y - 5).toFixed(1)} ${(x - R * 0.25).toFixed(1)},${(y - 1.5).toFixed(1)}"/><path d="M${(x - R).toFixed(1)},${(y + 2).toFixed(1)} Q${(x - R * 0.55).toFixed(1)},${(y + 1).toFixed(1)} ${(x - R * 0.3).toFixed(1)},${(y + 4).toFixed(1)}"/><path d="M${(x - R * 0.8).toFixed(1)},${(y + 8).toFixed(1)} Q${(x - R * 0.45).toFixed(1)},${(y + 6).toFixed(1)} ${(x - R * 0.2).toFixed(1)},${(y + 7.5).toFixed(1)}"/><path d="M${(x + R).toFixed(1)},${(y - 2).toFixed(1)} Q${(x + R * 0.55).toFixed(1)},${(y - 4.5).toFixed(1)} ${(x + R * 0.28).toFixed(1)},${(y - 1).toFixed(1)}"/><path d="M${(x + R).toFixed(1)},${(y + 4).toFixed(1)} Q${(x + R * 0.58).toFixed(1)},${(y + 6).toFixed(1)} ${(x + R * 0.25).toFixed(1)},${(y + 3).toFixed(1)}"/></g>`);
    s += T_('dongtu', `<g clip-path="url(#${cid})"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" fill="none" stroke="#1b1d1f" stroke-width=".9" opacity=".72"/><circle cx="${(px + 1.0).toFixed(1)}" cy="${(py - 0.8).toFixed(1)}" r="1.0" fill="${INK}" opacity=".28"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.2" fill="#050506"/></g>`);
    s += T_('mi', `<path d="M${(x - R * 1.12).toFixed(1)},${(y - Ry * 0.55).toFixed(1)} Q${x},${(y - Ry * 1.62).toFixed(1)} ${(x + R * 1.12).toFixed(1)},${(y - Ry * 0.45).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.9" opacity=".92"/><path d="M${(x - R * 1.02).toFixed(1)},${(y + Ry * 1.12).toFixed(1)} Q${x},${(y + Ry * 1.52).toFixed(1)} ${(x + R * 1.02).toFixed(1)},${(y + Ry * 1.08).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".88"/><path d="M${(x - R * 0.84).toFixed(1)},${(y + Ry * 1.48).toFixed(1)} Q${x},${(y + Ry * 1.82).toFixed(1)} ${(x + R * 0.84).toFixed(1)},${(y + Ry * 1.42).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".72"/>`);
    return s;
  }
  const ww = 12.5 * sx, op = e.open ?? 1, id = nextId('e'), lid = e.lid ?? 1.7, m = inner * sx, gid = nextId('g');
  let s = `<defs><linearGradient id="${gid}" x1="${inner > 0 ? 1 : 0}" y1="0" x2="${inner > 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="${SOCKET}" stop-opacity=".85"/><stop offset=".55" stop-color="${SOCKET}" stop-opacity=".45"/><stop offset="1" stop-color="${SOCKET}" stop-opacity=".06"/></linearGradient></defs>`;
  s += T_('quang', `<path d="M${x - 16 * m},${y + 4} Q${x - 2 * m},${y + 10} ${x + 9 * m},${y + 15} Q${x + 18 * m},${y + 14} ${x + 16 * m},${y + 1} Q${x + 6 * m},${y + 5} ${x - 16 * m},${y + 4}Z" fill="url(#${gid})"/>`);
  s += T_('quang', `<path d="M${x + 11 * m},${y + 11} Q${x},${y + 15} ${x - 11 * m},${y + 10}" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".55"/>`);
  s += T_('quang', `<path d="M${x + 8 * m},${y + 16} Q${x},${y + 18.5} ${x - 5 * m},${y + 16}" fill="none" stroke="${INK}" stroke-width=".9" opacity=".3"/>`);
  if (op < 0.2) return s + T_('mi', `<path d="M${x - ww},${y + 1} Q${x},${y + 6} ${x + ww},${y}" fill="none" ${S(FW + 0.4)}/>`);
  const h = 9 * op;
  const up = `M${x - ww},${y} Q${x - ww * 0.15},${y - h * 1.3} ${x + ww},${y - 1}`;
  const eyeD = `${up} Q${x + ww * 0.1},${y + h * 1.05} ${x - ww},${y}Z`;
  s += `<defs><clipPath id="${id}"><path d="${eyeD}"/></clipPath></defs>` + T_('trang', `<path d="${eyeD}" fill="#c3c7c4"/>`);
  const ix = x + (e.look ?? 0) + (sx < 0.7 ? 4 : 0), r = (e.pupil ?? 3.4) * 1.5;
  s += `<g data-l="dongtu"><g clip-path="url(#${id})"><circle cx="${ix}" cy="${y + 0.5}" r="${r}" fill="#3b3b3b"/><circle cx="${ix}" cy="${y + 0.5}" r="${r * 0.5}" fill="${INK}"/><circle cx="${ix - r * 0.35}" cy="${y - r * 0.3}" r="1" fill="#e8e8e6"/></g></g>`;
  const lidY = y - h * (1.3 - 0.42 * lid);
  s += `<g data-l="mi"><g clip-path="url(#${id})"><path d="M${x - ww - 2},${y - h * 2} L${x + ww + 2},${y - h * 2} L${x + ww + 2},${y - 1} Q${x - ww * 0.15},${lidY} ${x - ww - 2},${y}Z" fill="${SKIN_D}"/></g></g>`;
  s += T_('mi', `<path d="M${x - ww - 1},${y + 0.5} Q${x - ww * 0.15},${lidY} ${x + ww + 1},${y - 1}" fill="none" ${S(3.2)}/>`);
  s += T_('trang', `<path d="M${x - ww + 1},${y + 0.8} Q${x + ww * 0.1},${y + h * 1.05} ${x + ww - 1},${y - 0.6}" fill="none" stroke="${INK}" stroke-width="1.3"/>`);
  return s;
}

const brow = (x, y, e, side, sx = 1) =>
  T_('may', `<path d="M${x - 13 * sx},${y + 1} Q${x},${y - 5} ${x + 13 * sx},${y}" transform="rotate(${(e.browRot ?? 0) * side} ${x} ${y})" fill="none" ${S(2.1)}/>`);

function mouthRaw(x, y, e) {
  const m = e.shock && (!e.mouth || e.mouth === 'o') ? 'horror' : (e.mouth ?? 'flat');
  const lens = (a, b, c, d) => `<path d="M${x - a},${y + b} Q${x},${y + c} ${x + a},${y + b} Q${x},${y + c + d} ${x - a},${y + b}Z" fill="${INK}" stroke="${INK}" stroke-width="1"/>`;
  if (m === 'horror') {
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
const mouth = (x, y, e) => T_('mieng', mouthRaw(x, y, e));

function locks(x0, x1, yBase, spec, swing = 0) {
  let d = '', a = x0;
  const tot = spec.reduce((t, q) => t + q[0], 0);
  spec.forEach(([f, len], i) => {
    const b = a + ((x1 - x0) * f) / tot;
    const sway = swing * (len / 22);
    const m = a + (b - a) * 0.55 + sway;
    const tip = yBase + len;
    const mid = yBase + (i % 2 ? 4 : 1);
    d += ` Q${(a + (m - a) * 0.5 + 1).toFixed(2)},${((yBase + tip) / 2).toFixed(2)} ${m.toFixed(2)},${tip.toFixed(2)} Q${(m + (b - m) * 0.5).toFixed(2)},${((mid + tip) / 2 - 1).toFixed(2)} ${b.toFixed(2)},${(i === spec.length - 1 ? yBase : mid).toFixed(2)}`;
    a = b;
  });
  return d;
}

function hair(w, yaw, mode, hairSwing = 0) {
  mode = mode ?? (yaw >= 170 ? 'back' : yaw >= 60 ? 'side' : 'front');
  const back = mode === 'back', side = mode === 'side', sy = Math.sin(rad(Math.min(yaw, 90)));
  const R = w + 8, L = -R;
  const sw = Math.max(-8, Math.min(8, hairSwing));
  let d;
  if (back) {
    d = `M${L},-16 C${L},-50 ${-w * 0.9},-72 0,-72 C${w * 0.9},-72 ${R},-50 ${R},-16 C${R},12 ${R - 6 + sw * 0.3},36 ${w * 0.45 + sw * 0.4},52 Q${w * 0.2 + sw * 0.5},62 ${sw * 0.5},64 Q${-w * 0.2 + sw * 0.5},62 ${-w * 0.45 + sw * 0.4},52 C${L + 6 + sw * 0.3},36 ${L},12 ${L},-16 Z`;
  } else if (side) {
    d = `M${-40 + sw * 0.4},44 C-54,22 -57,-12 -54,-28 C-50,-56 -22,-72 6,-71 C34,-69 48,-50 47,-26`
      + locks(47, 8, -30, [[1, 22], [1.2, 12]], sw)
      + ` Q2,4 ${5 + sw * 0.2},20 Q${sw * 0.3},32 ${-6 + sw * 0.4},44 Q-16,46 -22,40 Q-30,48 ${-40 + sw * 0.4},44 Z`;
  } else {
    const c = 26 * sy * 0.4, lx = L + c * 0.6, rx = R + c * 0.6;
    d = `M${lx + 14 + sw * 0.5},46 C${lx - 2 + sw * 0.2},30 ${lx - 3},6 ${lx},-16 C${lx + 1},-50 ${-w * 0.9 + c},-72 ${c},-72 C${w * 0.9 + c},-72 ${rx - 1},-50 ${rx},-16 C${rx + 3},6 ${rx + 2 + sw * 0.2},30 ${rx - 14 + sw * 0.5},46 Q${rx - 13 + sw * 0.2},20 ${rx - 16},-4 Q${rx - 18},-20 ${rx - 21},-30`
      + locks(rx - 21, lx + 21, -30, [[0.28, 28], [0.2, 10], [0.3, 20], [0.22, 7]], sw)
      + ` Q${lx + 18},-20 ${lx + 16},-4 Q${lx + 13 + sw * 0.2},20 ${lx + 14 + sw * 0.5},46 Z`;
  }
  const id = nextId('c'), cx = back || side ? 0 : 26 * sy * 0.4;
  let s = `<path d="${d}" fill="${HAIR}" ${S()}/><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})" stroke="${STRAND}" stroke-width="1.4" fill="none" stroke-linecap="round">`;
  for (const i of [-5, -2.5, 0, 2.5, 5]) {
    const x0 = cx + i * 2, x1 = cx + i * 8.5 + sw * 0.3;
    s += `<path d="M${x0},-68 C${x0 + i * 2.2 + 3},-52 ${x1 - 4},-36 ${x1},${back ? 40 : -26}"/>`;
  }
  return T_('toc', s + `</g><path d="${d}" fill="none" ${S()}/>`);
}

export function head(yaw, e = {}) {
  const id = nextId('h'), sy = Math.sin(rad(yaw)), cy = Math.cos(rad(yaw));
  const bq = yaw > 100 && yaw < 170, side = yaw >= 60 && yaw <= 100, back = yaw >= 170;
  const w = 47 - 3 * Math.abs(sy) * (back || bq ? 0 : 1);
  const P = e.pitch ?? 0, sp = Math.sin(rad(P));
  const F = (y0, k = 1) => `translate(0 ${(k * sp * (30 - 0.5 * (y0 - 8))).toFixed(1)}) scale(${(1 - 0.24 * k * Math.max(sp, 0)).toFixed(3)} 1)`;
  const outline = side ? PROFILE : egg(w);
  let noseTop = '';
  let s = `<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>` + T_('da', `<path d="${outline}" fill="${e.shock ? '#cfd4d4' : SKIN}"/>`);

  if (side) {
    s += T_('goma', `<path clip-path="url(#${id})" d="M90,-90 L34,-90 C30,-40 40,-12 34,8 C28,26 34,48 24,90 L90,90Z" fill="${SKIN_D}"/>`);
  } else {
    const bx = 20 + 16 * sy;
    s += T_('goma', `<path clip-path="url(#${id})" d="M90,-90 L${bx},-90 C${bx + 4},-40 ${bx + 10},-14 ${bx + 4},6 C${bx - 6},22 ${bx - 8},34 ${bx + 2},46 C${bx + 10},58 ${bx + 14},70 ${bx + 18},90 L90,90Z" fill="${SKIN_D}"/>`);
    if (e.shock) {
      s += T_('goma', `<g clip-path="url(#${id})" stroke="${INK}" stroke-width=".95" opacity=".48">` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${bx + 4 + i * 3.8},22 L${bx - 2 + i * 3.8},52"/>`).join('') + `</g>`);
    }
  }
  if (e.shock && !back && !bq) {
    const dgid = nextId('dr');
    s += `<defs><linearGradient id="${dgid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0b0c10" stop-opacity=".72"/><stop offset="46%" stop-color="#14171c" stop-opacity=".36"/><stop offset="78%" stop-color="#14171c" stop-opacity="0"/></linearGradient></defs>`;
    s += T_('goma', `<rect clip-path="url(#${id})" x="-70" y="-65" width="140" height="115" fill="url(#${dgid})"/>`);
    let lines = '';
    for (let sx0 = -40; sx0 <= 40; sx0 += 5.5) {
      const len = 28 + (Math.abs(sx0) > 22 ? 22 : 10) + ((sx0 * 7) % 9);
      lines += `<line x1="${sx0.toFixed(1)}" y1="-48" x2="${(sx0 - 1).toFixed(1)}" y2="${(-48 + len).toFixed(1)}"/>`;
    }
    s += T_('goma', `<g clip-path="url(#${id})" stroke="${INK}" stroke-width=".95" opacity=".42">${lines}</g><path clip-path="url(#${id})" d="M-32,-14 Q-35,-2 -33,8 Q-31,12 -29,8 Q-28,-2 -32,-14 Z" fill="#e6ecea" stroke="${INK}" stroke-width="1.05" opacity=".82"/>`);
  }

  s += `<g${bq ? '' : ` clip-path="url(#${id})"`}>`;
  if (bq) {
    const ex = 46 * Math.sin(rad(yaw - 90)) - 6;
    s += `<path d="M${ex + 2},-2 C${ex + 14},-8 ${ex + 16},20 ${ex + 3},22" fill="${SKIN}" ${S(FW)}/><path d="M${ex + 6},4 Q${ex + 11},10 ${ex + 6},16" fill="none" ${S(1.6)}/>`;
    s += `<path clip-path="url(#${id})" d="M${ex + 18},30 Q${ex + 26},50 ${ex + 6},62" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".5"/>`;
  } else if (side) {
    s += `<g transform="${F(6, 0.5)}">` + eye(30, 6, e, 0.55, 1) + brow(30, -9 - (e.browUp ?? 0), e, 1, 0.6);
    if (yaw < 86) s += `<g clip-path="url(#${id})">` + eye(41, 6, e, 0.24, -1) + `</g>`;
    s += `<path d="M46,25 Q41,27 39,23" fill="none" ${S(2.2)}/></g>`;
    const sideMouth = e.mouth && e.mouth !== 'flat' && e.mouth !== 'breath' ? e.mouth : 'side';
    s += `<g transform="${F(38, 0.5)}">` + mouth(40, 38, { mouth: sideMouth }) + `</g>`;
    s += `<path d="M14,59 Q26,62 35,56" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`;
  } else if (!back) {
    const fx = 30 * sy, gap = 24 * cy, ey = 8;
    s += `<g transform="${F(ey)}">`
      + eye(fx - gap, ey, { ...e, open: (e.open ?? 1) * (e.oL ?? 1) }, 1, 1)
      + eye(fx + gap, ey, { ...e, open: (e.open ?? 1) * (e.oR ?? 1) }, 1 - 0.3 * sy, -1)
      + `</g>`;
    s += `<g transform="${F(ey - 15)}">`
      + brow(fx - gap, ey - 15 - (e.browUp ?? 0), e, -1)
      + brow(fx + gap, ey - 15 - (e.browUp ?? 0), e, 1, 1 - 0.3 * sy);
    if (e.shock) s += T_('may', `<path d="M${fx - 3},${ey - 22} l1.2,9 M${fx + 3},${ey - 22} l-1.2,9" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".65"/>`);
    s += `</g>`;
    const nT = Math.max(0, Math.min(1, (yaw - 15) / 15)) * Math.max(0, Math.min(1, (68 - yaw) / 8));
    const nx = fx + 4 + (14 + 4.8 * nT) * sy, ny = ey + 20, dr = 2.5 * Math.max(sp, 0) * nT;
    s += `<g data-l="mui"><g transform="${F(ey + 22)}">`;
    s += `<path d="M${nx - 5},${ny + 10} Q${nx},${ny + 9} ${nx + 4},${ny + 10} Q${nx},${ny + 15} ${nx - 5},${ny + 10}Z" fill="${SKIN_D}"/>`;
    if (nT > 0) {
      const bx = fx + 3 + 5 * sy, sw = 2.1 + 1.0 * nT, tx = nx + 1.5, ty = ny + 9 + dr;
      let ns = `<ellipse cx="${nx - 1}" cy="${ny + 12 + dr}" rx="7" ry="3.6" fill="${INK}" opacity="${(0.2 * nT).toFixed(2)}"/>`;
      ns += `<path d="M${bx},${ey + 8} Q${(bx + nx) / 2 + 3 * sy},${ny - 2} ${tx - 1},${ty - 3} C${tx + 4},${ty - 2} ${tx + 4.5},${ty + 3.5} ${tx - 0.5},${ty + 3.5} Q${nx - 2},${ty + 3} ${nx - 6},${ty} Q${nx - 9},${ny + 2} ${bx},${ey + 8}Z" fill="${SKIN}"/>`;
      ns += `<path d="M${bx},${ey + 8} Q${(bx + nx) / 2 + 3 * sy},${ny - 2} ${tx - 1},${ty - 3} C${tx + 4},${ty - 2} ${tx + 4.5},${ty + 3.5} ${tx - 0.5},${ty + 3.5} Q${nx - 2},${ty + 3} ${nx - 6},${ty}" fill="none" ${S(sw)}/>`;
      noseTop = T_('mui', `<g${sp > 0.3 ? ` clip-path="url(#${id})"` : ''}><g transform="${F(ey + 22)}">${ns}</g></g>`);
    } else {
      s += `<path d="M${nx + 1},${ny} Q${nx + 2.5},${ny + 6} ${nx + 2},${ny + 9} Q${nx - 2},${ny + 10} ${nx - 5},${ny + 9}" fill="none" ${S(2.1)}/>`;
    }
    if (sp < -0.12) s += `<ellipse cx="${nx - 1}" cy="${ny + 12}" rx="7" ry="${(-sp * 6).toFixed(1)}" fill="${INK}" opacity=".5"/>`;
    s += `</g></g>`;
    const mx = fx + 4 * sy, my = 49;
    s += `<g transform="${F(my)}">`;
    s += `<g data-l="goma"><g clip-path="url(#${id})" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".3"><path d="M${mx - 12},${ny + 9} Q${mx - 16},${my - 4} ${mx - 13},${my + 4}"/><path d="M${mx + 12},${ny + 9} Q${mx + 16},${my - 4} ${mx + 13},${my + 4}"/></g></g>`;
    s += mouth(mx, my, e) + `</g>`;
  }
  s += `</g>`;
  if (sp < -0.1) s += T_('goma', `<path clip-path="url(#${id})" d="M-30,50 Q0,${74 + 10 * sp} 30,50 L40,90 L-40,90Z" fill="${SKIN_D}" opacity=".7"/>`);
  s += T_('da', `<path d="${outline}" fill="none" ${S()}/>`);

  const hairMode = bq ? 'back' : back ? 'back' : side ? 'side' : 'front';
  s += `<g transform="translate(0 -72) scale(${e.hairX ?? 1} ${1 + (sp > 0 ? 0.3 : 0.12) * sp}) translate(0 72)">${hair(w, yaw, hairMode, e.hairSwing ?? 0)}</g>`;

  if (bq) {
    const cw = 26 * Math.cos(rad(yaw - 90)) + 6, x0 = w + 8 - cw, ck = nextId('k');
    const cp = `M${x0},-12 Q${x0 - 4},30 ${w * 0.35},72 L130,72 L130,-12Z`;
    s += `<defs><clipPath id="${ck}"><path d="${cp}"/></clipPath></defs><g clip-path="url(#${id})"><path d="${cp}" fill="${SKIN}"/><path d="M${x0 + cw * 0.5},-12 Q${x0 + cw * 0.4},30 ${w * 0.62},72 L130,72 L130,-12Z" fill="${SKIN_D}"/></g>`;
    s += `<path d="M${x0},-12 Q${x0 - 4},30 ${w * 0.35},64" fill="none" ${S()}/><path clip-path="url(#${ck})" d="${outline}" fill="none" ${S()}/>`;
  }
  s += noseTop;
  if (bq) {
    const cw2 = 26 * Math.cos(rad(yaw - 90)) + 6, xb = w + 8 - cw2;
    s += `<path d="M${xb + cw2 * 0.35},2 Q${xb + cw2 * 0.75},12 ${xb + cw2 * 0.55},28" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".4"/><path d="M${w + 6},4 Q${w + 13},9 ${w + 6},15" fill="${SKIN}" ${S(2.2)}/>`;
  }
  if (sp > 0.25) {
    // Góc máy cao (CCTV / nhìn từ trên xuống): lộ vòm tóc đỉnh đầu & xoáy tóc tỏa ra
    const ry = 46 * sp, cy0 = -70 + ry * 0.75, rxc = (side ? 46 : w + 6) - 4 * (1 - sp);
    s += `<ellipse cx="${side ? -2 : 0}" cy="${cy0.toFixed(1)}" rx="${rxc.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${HAIR}"/>`;
    s += `<g stroke="${STRAND}" stroke-width="1.3" fill="none">` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const cx0 = side ? -2 : 0;
      return `<path d="M${(cx0 + 5 * Math.cos(a)).toFixed(1)},${(cy0 - 6 + 3.5 * Math.sin(a)).toFixed(1)} Q${(cx0 + rxc * 0.5 * Math.cos(a + 0.22)).toFixed(1)},${(cy0 - 5 + ry * 0.45 * Math.sin(a + 0.22)).toFixed(1)} ${(cx0 + rxc * 0.88 * Math.cos(a + 0.35)).toFixed(1)},${(cy0 + ry * 0.8 * Math.sin(a + 0.35)).toFixed(1)}"/>`;
    }).join('') + `</g>`;
  }
  return `<g transform="scale(1 ${1 - 0.16 * Math.abs(sp)})">${s}</g>`;
}

// ============================================================================
// 3. CÁC BỘ PHẬN CHUNG (khăn quàng đỏ có secondary motion, giày các góc)
// ============================================================================

function scarfFront(swing = 0) {
  const knot = `<path d="M-15,101 Q-6,112 0,118 Q6,112 15,101 Q12,114 6,124 Q0,129 -6,124 Q-12,114 -15,101Z" fill="${RED}" ${S(2.6)}/>`;
  const tails = `<g data-l="scarf_tail" transform="rotate(${swing.toFixed(2)} 0 124)">`
    + `<path d="M6,124 Q12,146 14,170 Q8,172 2,168 Q1,146 0,130 Q-1,146 -2,168 Q-8,172 -14,170 Q-12,146 -6,124 Z" fill="${RED}" ${S(2.6)}/>`
    + `<path d="M14,170 Q8,172 2,168 Q1,146 0,130 L6,124 Q12,146 14,170Z" fill="${RED_D}"/>`
    + `<path d="M-6,126 Q-8,146 -9,166" fill="none" stroke="${RED_D}" stroke-width="1.2"/></g>`;
  return tails + knot;
}

function scarfBack(swing = 0) {
  return `<g data-l="scarf_tail" transform="rotate(${(swing * 0.5).toFixed(2)} 0 106)">`
    + `<path d="M-25,104 Q0,113 25,104 Q14,121 3,139 Q0,143 -3,139 Q-14,121 -25,104Z" fill="${RED}" ${S(2.6)}/>`
    + `<path d="M0,112 L3,139 Q14,121 25,104 Q12,110 0,112Z" fill="${RED_D}"/>`
    + `<path d="M-12,110 Q-6,122 -2,136" fill="none" stroke="${RED_D}" stroke-width="1.2"/>`
    + `<path d="M-3,139 Q0,145 3,139" fill="none" stroke="${INK}" stroke-width="1.4"/></g>`
    + `<path d="M-31,93 Q0,104 31,93 Q34,100 29,106 Q0,117 -29,106 Q-34,100 -31,93Z" fill="${SHIRT}" ${S(2.6)}/>`
    + `<path d="M8,108 Q20,106 29,106 Q33,101 31,95 Q22,101 8,104Z" fill="${SHIRT_D}"/>`;
}

function scarfSide(swing = 0) {
  return `<g data-l="scarf_tail" transform="rotate(${swing.toFixed(2)} 17 114)">`
    + `<path d="M10,108 Q18,112 24,118 Q22,140 19,160 Q15,160 12,158 Q14,134 10,108Z" fill="${RED}" ${S(2.6)}/>`
    + `</g>`;
}

const SHOE_SIDE = `M-16,646 L-20,668 Q-21,680 -11,680 L62,680 Q72,679 69,670 Q58,660 30,655 Q18,652 12,644 Z`;
const shoeFront = (x, y, ang, k) =>
  `<g transform="translate(${x} ${y + 4}) rotate(${ang}) scale(${k} 1)"><path d="M-10,-2 Q-12,14 -6,24 Q8,32 22,27 Q26,21 18,16 Q10,10 10,-2 Z" fill="${SHOE}" ${S(3.2)}/><path d="M-4,8 Q4,14 14,17" fill="none" stroke="#666" stroke-width="1.2"/></g>`;
const shoeBack = (x, y, ang, k) =>
  `<g transform="translate(${x} ${y + 4}) rotate(${ang}) scale(${k} 1)"><path d="M-11,-2 L-13,18 Q-12,28 0,28 Q12,28 13,18 L11,-2 Z" fill="${SHOE}" ${S(3.2)}/><path d="M-11,20 L11,20" stroke="#444" stroke-width="1.5"/></g>`;
const shoeQ = (x, y, ang, sc = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${ang + 8}) scale(${sc})"><path d="M-10,-2 L-12,14 Q-12,23 -4,24 L15,26 Q23,26 22,19 Q16,11 7,6 L6,-2 Z" fill="${SHOE}" ${S(3.2)}/><path d="M5,6 Q10,10 14,16" fill="none" stroke="#666" stroke-width="1.2"/></g>`;
const shoeSide = (x, y, ang) =>
  `<g transform="translate(${x} ${y}) rotate(${ang}) translate(0 -646)"><path d="${SHOE_SIDE}" fill="${SHOE}" ${S(3.2)}/><path d="M12,654 Q24,660 34,664" fill="none" stroke="#666" stroke-width="1.2"/><path d="M-20,672 L66,672" stroke="#444" stroke-width="1.2"/></g>`;

// ============================================================================
// 4. NĂM GÓC RIG (0°, 45°, 90°, 135°, 180°)
// ============================================================================

function resolveFace(P) {
  const base = typeof P.expression === 'string' ? (EXPRESSIONS[P.expression] ?? {}) : {};
  return { hairX: 0.96, hairSwing: P.hairSwing ?? 0, ...base, ...(P.face ?? {}) };
}

function buildSpine(P, neckPivot, headPivot, hunchScaleX = 0.3, hunchScaleY = 1) {
  const dx = P.rootDx ?? 0, dy = P.rootDy ?? 0;
  const MR = mtr(dx, dy);
  const ML = mmul(MR, mrot(P.spineL ?? 0, 0, 322));
  const MU0 = mmul(ML, mrot(P.spineU ?? 0, 0, 200));
  const hk = P.hunch ?? 0;
  const MU = mmul(MU0, [1 + hk * hunchScaleX, 0, 0, 1 - hk * hunchScaleY, 0, 322 * hk * hunchScaleY]);
  const MN = mmul(MU, mrot(P.neck ?? 0, neckPivot[0], neckPivot[1]));
  const MH = mmul(MU, mrot((P.neck ?? 0) + (P.head ?? 0), headPivot[0], headPivot[1]));
  return { dx, dy, MR, ML, MU, MN, MH };
}

// --- VIEW 0° (Chính diện) & 180° (Sau lưng) ---
function puppetFrontOrBack(P = {}, isBack = false) {
  const { dx, MR, MU, MN, MH } = buildSpine(P, [0, 104], [0, 98], 0.3, 1);
  let s = `<ellipse cx="${dx}" cy="679" rx="80" ry="12" fill="#0000002e"/>`;
  const out = { hipW: {}, ankleW: {}, wristW: {} };

  const legs = [-1, 1].map(k => {
    const hipW = mapp(MR, [k * 26, 336]);
    const tgt = (k < 0 ? P.ankleL : P.ankleR) ?? (k < 0 ? REST[0].ankleL : REST[0].ankleR);
    const r = ik2(hipW, tgt, L_LEG[0], L_LEG[1], k < 0 ? 1 : -1);
    const foot = (k < 0 ? P.footL : P.footR) ?? 0;
    out.hipW[k] = hipW; out.ankleW[k] = r.end;
    return { k, hipW, knee: r.mid, ankle: r.end, foot };
  });

  const pelvis = `M-52,316 Q-56,346 -46,378 Q0,362 46,378 Q56,346 52,316Z`;
  s += `<g transform="${mstr(MR)}"><path d="${pelvis}" fill="${PANT}"/><path d="M-46,378 Q-56,346 -52,316 L52,316 Q56,346 46,378" fill="none" ${S()}/></g>`;
  for (const L of legs) {
    const l1 = Math.hypot(L.knee[0] - L.hipW[0], L.knee[1] - L.hipW[1]);
    const l2 = Math.hypot(L.ankle[0] - L.knee[0], L.ankle[1] - L.knee[1]);
    const c = skinChain(L.hipW, L.knee, L.ankle, [[0, 27], [l1 * 0.55, 23.5], [l1, 19], [l1 + l2 * 0.5, 15], [l1 + l2, 11.5]]);
    s += limb7(c.pts, c.hw, PANT, PANT_D, 3);
    s += isBack ? shoeBack(L.ankle[0], L.ankle[1], L.foot, L.k) : shoeFront(L.ankle[0], L.ankle[1], L.foot, L.k);
  }

  // Cổ
  s += `<g transform="${mstr(MN)}"><path d="M-13.5,40 L-14.5,106 L14.5,106 L13.5,40Z" fill="${SKIN}" ${S()}/><path d="M-13.5,64 Q0,${isBack ? 80 : 92} 13.5,64 L13.5,40 L-13.5,40Z" fill="${SKIN_D}" opacity=".9"/></g>`;

  // Áo + khăn
  const shirt = `M-14,94 Q-40,100 -66,116 Q-76,124 -74,142 Q-70,200 -60,262 Q-57,300 -62,332 L62,332 Q57,300 60,262 Q70,200 74,142 Q76,124 66,116 Q40,100 14,94 Z`;
  const id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${SHIRT}"/>`;
  s += `<path clip-path="url(#${id})" d="M90,80 L40,104 Q50,150 44,200 Q38,240 46,270 Q50,300 44,340 L90,340Z" fill="${SHIRT_D}"/><path d="${shirt}" fill="none" ${S()}/>`;
  s += `<g fill="none" stroke="${INK}" stroke-width="${IN}" opacity=".5"><path d="M-58,150 Q-50,162 -48,178"/><path d="M58,150 Q50,162 48,178"/><path d="M-40,316 L-37,332"/><path d="M28,314 L30,332"/></g>`;
  if (!isBack) {
    s += `<path d="M0,110 L0,332" stroke="${INK}" stroke-width="${IN}"/>` + [150, 200, 250, 300].map(y => `<circle cx="-5" cy="${y}" r="2" fill="${INK}"/>`).join('');
    s += `<path d="M-28,92 Q-14,102 0,114 Q14,102 28,92 Q26,102 20,106 Q10,116 0,124 Q-10,116 -20,106 Q-26,102 -28,92Z" fill="${SHIRT}" ${S(2.6)}/>`;
    s += scarfFront(P.scarfSwing ?? 0);
  } else {
    s += scarfBack(P.scarfSwing ?? 0);
  }
  s += `</g>`;

  // Tay
  const arms = [-1, 1].map(k => {
    let shW = mapp(MU, [k * 63, 128]);
    const tgt = (k < 0 ? P.wristL : P.wristR) ?? mapp(MU, [k * 76, 360]);
    const v = [tgt[0] - shW[0], tgt[1] - shW[1]];
    const elev = Math.atan2(Math.abs(v[0]), v[1]) * 180 / Math.PI;
    const lift = 16 * sstep((elev - 45) / 100);
    shW = [shW[0] + k * lift * 0.3, shW[1] - lift];
    const r = ik2(shW, tgt, L_ARM[0], L_ARM[1], (k < 0 ? 1 : -1) * (tgt[1] < shW[1] - 20 ? -1 : 1));
    out.wristW[k] = r.end;
    return { k, shW, el: r.mid, wr: r.end, kind: (k < 0 ? P.handL : P.handR) ?? 'relax' };
  });

  const props = P.prop ? P.prop(arms) : '';
  for (const A of arms) {
    const u = lerp2(A.shW, A.el, 16 / L_ARM[0]);
    const l1 = Math.hypot(A.el[0] - u[0], A.el[1] - u[1]), l2 = Math.hypot(A.wr[0] - A.el[0], A.wr[1] - A.el[1]);
    const c = skinChain(u, A.el, A.wr, [[0, 12.4], [l1, 9], [l1 + 0.32 * l2, 10.2], [l1 + l2, 6.4]]);
    s += limb7(c.pts, c.hw, SKIN, SKIN_D);
  }
  s += props;
  for (const A of arms) {
    const fa = lerp2(A.el, A.wr, 0.32);
    s += handVar(A.kind, A.wr[0], A.wr[1] - 3, angOf(fa, A.wr), A.k, Boolean(P.closeUp));
    const a0 = angOf(A.shW, mapp(MU, [A.k * 72, 250])), a1 = angOf(A.shW, A.el);
    const a = a0 + (a1 - a0) * RIG_META.secondary.sleeveLag, rr = rad(a);
    const elS = [A.shW[0] - Math.sin(rr) * L_ARM[0], A.shW[1] + Math.cos(rr) * L_ARM[0]];
    s += sleeveSvg(sleeve6(A.shW, elS));
  }

  // Đầu
  const faceYaw = isBack ? 180 : (P.yaw ?? 0);
  s += `<g transform="${mstr(MH)}"><g transform="translate(0 16)">${head(faceYaw, resolveFace(P))}</g></g>`;
  out.svg = s; out.arms = arms; out.legs = legs; out.MU = MU;
  return out;
}

// --- VIEW 45° (Chếch 3/4 trước) & 135° (Chếch 3/4 sau), quay sang PHẢI ---
function puppetQuarter(P = {}, isBackQ = false) {
  const neckP = [isBackQ ? 4 : 7, 104], headP = [isBackQ ? 5 : 7, 98];
  const { dx, MR, MU, MN, MH } = buildSpine(P, neckP, headP, 0.15, 0.8);
  let s = `<ellipse cx="${dx + 4}" cy="679" rx="78" ry="12" fill="#0000002e"/>`;
  const out = { ankle: {}, wrist: {} };

  const leg = (near) => {
    const hipLocal = near ? [-22, 336] : [20, 336];
    const hipW = mapp(MR, hipLocal);
    const tgt = (near ? (P.ankleN ?? P.ankleL) : (P.ankleF ?? P.ankleR)) ?? (near ? REST[45].ankleN : REST[45].ankleF);
    const r = ik2(hipW, tgt, L_LEG[0], L_LEG[1], -1);
    const foot = (near ? (P.footN ?? P.footL) : (P.footF ?? P.footR)) ?? 0;
    out.ankle[near ? 'near' : 'far'] = r.end;
    const l1 = Math.hypot(r.mid[0] - hipW[0], r.mid[1] - hipW[1]);
    const l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    const wScale = near ? 1 : 0.92;
    const c = skinChain(hipW, r.mid, r.end, [[0, 26 * wScale], [l1 * 0.55, 22.5 * wScale], [l1, 18.5 * wScale], [l1 + l2 * 0.5, 14.5 * wScale], [l1 + l2, 11 * wScale]]);
    let g = limb7(c.pts, c.hw, PANT, PANT_D, 3);
    g += shoeQ(r.end[0], r.end[1], foot, near ? 1 : 0.92);
    return near ? g : `<g style="filter:brightness(.78)">${g}</g>`;
  };

  s += leg(false);
  s += `<g transform="${mstr(MR)}"><path d="M-48,316 Q-53,346 -42,374 Q-2,362 40,372 Q48,346 44,316Z" fill="${PANT}"/><path d="M-42,374 Q-53,346 -48,316 L44,316 Q48,346 40,372" fill="none" ${S()}/></g>`;
  s += leg(true);

  const arm = (near) => {
    const shLocal = near ? [-59, 128] : [42, 126];
    const restWr = near ? [-71, 358] : [50, 350];
    const restEl = near ? [-67, 250] : [47, 246];
    let shW = mapp(MU, shLocal);
    const tgt = (near ? (P.wristN ?? P.wristL) : (P.wristF ?? P.wristR)) ?? mapp(MU, restWr);
    const v = [tgt[0] - shW[0], tgt[1] - shW[1]];
    const elev = Math.atan2(Math.abs(v[0]), v[1]) * 180 / Math.PI;
    const lift = 14 * sstep((elev - 48) / 100);
    shW = [shW[0] + (near ? -1 : 1) * lift * 0.2, shW[1] - lift];
    const bendSign = P.elbowSign ?? 1; // +1: khuỷu gập tự nhiên ra sau (-x) khi quay mặt sang phải
    const r = ik2(shW, tgt, L_ARM[0], L_ARM[1], bendSign);
    out.wrist[near ? 'near' : 'far'] = r.end;
    const u = lerp2(shW, r.mid, 16 / L_ARM[0]), fa = lerp2(r.mid, r.end, 0.32);
    const l1 = Math.hypot(r.mid[0] - u[0], r.mid[1] - u[1]), l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    const wScale = near ? 1 : 0.92;
    const c = skinChain(u, r.mid, r.end, [[0, 12.4 * wScale], [l1, 9 * wScale], [l1 + 0.32 * l2, 10.2 * wScale], [l1 + l2, 6.4 * wScale]]);
    const kind = (near ? (P.handN ?? P.handL) : (P.handF ?? P.handR)) ?? 'relax';
    const handLag = (near ? P.handAngN : P.handAngF) ?? 0;
    let a = limb7(c.pts, c.hw, SKIN, SKIN_D);
    a += handVar(kind, r.end[0], r.end[1] - 3, angOf(fa, r.end) + handLag, near ? -1 : 1, Boolean(P.closeUp));
    const a0 = angOf(shW, mapp(MU, restEl)), a1 = angOf(shW, r.mid);
    const aa = a0 + (a1 - a0) * RIG_META.secondary.sleeveLag, rr = rad(aa);
    const elS = [shW[0] - Math.sin(rr) * L_ARM[0], shW[1] + Math.cos(rr) * L_ARM[0]];
    a += sleeveSvg(sleeve6(shW, elS, 46, near ? 15.5 : 14));
    return { svg: near ? a : `<g style="filter:brightness(.8)">${a}</g>`, shW, el: r.mid, wr: r.end };
  };

  // Cổ
  const NX = isBackQ ? 4 : 7;
  s += `<g transform="${mstr(MN)}"><path d="M${-13.5 + NX},42 L${-14.5 + NX},106 L${14.5 + NX},106 L${13.5 + NX},42Z" fill="${SKIN}" ${S()}/><path d="M${-13.5 + NX},64 Q${NX},${isBackQ ? 80 : 92} ${13.5 + NX},64 L${13.5 + NX},42 L${-13.5 + NX},42Z" fill="${SKIN_D}" opacity=".9"/></g>`;

  // Tay xa (sau thân)
  const farA = arm(false);
  s += farA.svg;

  // Áo 3/4
  const shirt = `M-8,94 Q-36,100 -60,116 Q-70,124 -68,142 Q-64,200 -54,262 Q-51,300 -56,332 L50,332 Q47,300 47,262 Q52,200 50,142 Q50,124 44,116 Q28,100 20,94 Z`;
  const id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${SHIRT}"/>`;
  s += `<path clip-path="url(#${id})" d="M90,80 L30,104 Q40,150 34,200 Q30,240 36,270 Q40,300 34,340 L90,340Z" fill="${SHIRT_D}"/><path d="${shirt}" fill="none" ${S()}/>`;
  s += `<g fill="none" stroke="${INK}" stroke-width="${IN}" opacity=".5"><path d="M-50,150 Q-43,162 -41,178"/><path d="M38,150 Q34,162 33,178"/><path d="M-40,316 L-37,332"/><path d="M28,314 L30,332"/></g>`;
  if (!isBackQ) {
    s += `<g transform="translate(14 0) scale(.86 1)">`;
    s += `<path d="M0,110 L0,332" stroke="${INK}" stroke-width="${IN}"/>` + [150, 200, 250, 300].map(y => `<circle cx="-5" cy="${y}" r="2" fill="${INK}"/>`).join('');
    s += `<path d="M-28,92 Q-14,102 0,114 Q14,102 28,92 Q26,102 20,106 Q10,116 0,124 Q-10,116 -20,106 Q-26,102 -28,92Z" fill="${SHIRT}" ${S(2.6)}/>`;
    s += scarfFront(P.scarfSwing ?? 0);
    s += `</g>`;
  } else {
    s += `<g transform="translate(-8 0) scale(.86 1)">${scarfBack(P.scarfSwing ?? 0)}</g>`;
  }
  s += `</g>`;

  // Tay gần (trước thân) + prop
  const nearA = arm(true);
  if (P.prop) s += P.prop([nearA, farA]);
  s += nearA.svg;

  // Đầu
  const faceYaw = isBackQ ? 135 : 35;
  s += `<g transform="${mstr(MH)}"><g transform="translate(${isBackQ ? 5 : 7} 16)">${head(faceYaw, resolveFace(P))}</g></g>`;
  out.svg = s; out.MU = MU;
  return out;
}

// --- VIEW 90° (Nghiêng, quay mặt sang PHẢI) ---
const SIDE = {
  hip: [0, 336], sh: [6, 130], neckBase: [6, 104], headPivot: [6, 98], ankle: [0, 646],
  LA: [Math.hypot(8, 120), Math.hypot(16, 106)], LL: [176, 140],
};

function puppetSide(P = {}) {
  const { dx, MR, MU, MN, MH } = buildSpine(P, SIDE.neckBase, SIDE.headPivot, -0.25, 0.6);
  const out = { ankle: {}, wrist: {} };
  let s = `<ellipse cx="${dx + 20}" cy="679" rx="80" ry="12" fill="#0000002e"/>`;

  const leg = (near) => {
    const tgt = (near ? P.ankleN : P.ankleF) ?? [0, 646];
    const hipW = mapp(MR, SIDE.hip);
    const r = ik2(hipW, tgt, SIDE.LL[0], SIDE.LL[1], -1);
    const foot = (near ? P.footN : P.footF) ?? 0;
    out.ankle[near ? 'near' : 'far'] = r.end;
    const l1 = Math.hypot(r.mid[0] - hipW[0], r.mid[1] - hipW[1]), l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    const c = skinChain(hipW, r.mid, r.end, [[0, 25], [l1 * 0.55, 23], [l1, 19], [l1 + l2 * 0.5, 15], [l1 + l2, 11.5]]);
    let g = limb7(c.pts, c.hw, PANT, PANT_D, 3) + shoeSide(r.end[0], r.end[1], foot);
    return near ? g : `<g style="filter:brightness(.7)">${g}</g>`;
  };

  s += leg(false);
  s += `<g transform="${mstr(MR)}"><path d="M-26,318 Q-34,346 -28,372 Q0,364 26,372 Q30,346 22,318Z" fill="${PANT}"/><path d="M-28,372 Q-34,346 -26,318 L22,318 Q30,346 26,372" fill="none" ${S()}/></g>`;
  s += leg(true);

  const arm = (near) => {
    let shW = mapp(MU, near ? SIDE.sh : [SIDE.sh[0] - 4, SIDE.sh[1] + 2]);
    const tgt = (near ? P.wristN : P.wristF) ?? mapp(MU, near ? [30, 356] : [22, 352]);
    const v = [tgt[0] - shW[0], tgt[1] - shW[1]];
    const elev = Math.atan2(Math.abs(v[0]), v[1]) * 180 / Math.PI;
    const lift = 14 * sstep((elev - 50) / 100);
    shW = [shW[0] + lift * 0.2, shW[1] - lift];
    const bendSign = P.elbowSign ?? 1; // +1: khuỷu gập tự nhiên ra SAU (-x), cẳng tay đưa ra TRƯỚC (+x)
    const r = ik2(shW, tgt, SIDE.LA[0], SIDE.LA[1], bendSign);
    out.wrist[near ? 'near' : 'far'] = r.end;
    const u = lerp2(shW, r.mid, 16 / SIDE.LA[0]), fa = lerp2(r.mid, r.end, 0.32);
    const kind = (near ? P.handN : P.handF) ?? 'relax';
    const handLag = (near ? P.handAngN : P.handAngF) ?? 0;
    const l1 = Math.hypot(r.mid[0] - u[0], r.mid[1] - u[1]), l2 = Math.hypot(r.end[0] - r.mid[0], r.end[1] - r.mid[1]);
    const c = skinChain(u, r.mid, r.end, [[0, 13.2], [l1, 9.6], [l1 + 0.32 * l2, 10.8], [l1 + l2, 6.8]]);
    let a = limb7(c.pts, c.hw, SKIN, SKIN_D);
    a += kind === 'relax' ? handFlat(r.end[0], r.end[1] - 3, angOf(fa, r.end) + handLag) : handVar(kind, r.end[0], r.end[1] - 3, angOf(fa, r.end) + handLag, -1);
    const a0 = angOf(shW, mapp(MU, [14, 250])), a1 = angOf(shW, r.mid);
    const aa = a0 + (a1 - a0) * RIG_META.secondary.sleeveLag, rr = rad(aa);
    const elS = [shW[0] - Math.sin(rr) * SIDE.LA[0], shW[1] + Math.cos(rr) * SIDE.LA[0]];
    a += sleeveSvg(sleeve6(shW, elS));
    return { svg: near ? a : `<g style="filter:brightness(.72)">${a}</g>`, shW, el: r.mid, wr: r.end };
  };

  s += `<g transform="${mstr(MN)}"><path d="M-12,40 Q-20,80 -22,104 L14,104 Q18,82 30,62 L30,40 Z" fill="${SKIN}" ${S()}/><path d="M-12,50 Q10,86 30,62 L27,72 Q8,96 -14,66Z" fill="${SKIN_D}"/></g>`;
  const farA = arm(false);
  s += farA.svg;

  const shirt = `M-20,92 Q-30,102 -36,132 Q-41,168 -39,206 L-40,336 L31,336 L30,206 Q31,160 28,140 Q27,122 22,117 Q2,106 -20,92 Z`;
  const id = nextId('b');
  s += `<g transform="${mstr(MU)}"><defs><clipPath id="${id}"><path d="${shirt}"/></clipPath></defs><path d="${shirt}" fill="${SHIRT}"/>`;
  s += `<path clip-path="url(#${id})" d="M90,80 L14,96 Q20,140 16,190 Q12,250 14,340 L90,340Z" fill="${SHIRT_D}"/><path d="${shirt}" fill="none" ${S()}/>`;
  s += `<g fill="none" stroke="${INK}" stroke-width="${IN}" opacity=".5"><path d="M-8,170 Q-4,180 -6,192"/><path d="M-30,300 L-30,334"/><path d="M14,306 L15,334"/></g>`;
  s += scarfSide(P.scarfSwing ?? 0);
  s += `</g>`;

  const nearA = arm(true);
  if (P.prop) s += P.prop([nearA, farA]);
  s += nearA.svg;
  s += `<g transform="${mstr(MH)}"><g transform="translate(20 10)">${head(90, resolveFace(P))}</g></g>`;
  out.svg = s; out.MU = MU;
  return out;
}

// ============================================================================
// 5. COMPOSITING CẢNH TỐI (THAM_KHAO.md: Multiply / giảm sáng áo / đèn bàn thờ)
// ============================================================================

export function buildLightingFilter(lighting = null) {
  if (!lighting) return { defs: '', attr: '' };
  const fid = nextId('lit');
  const bright = lighting.brightness ?? 0.72; // hạ sáng ~28% để áo trắng xám không phát sáng
  const amb = lighting.ambient ?? '#2b3448';
  const ambOp = lighting.ambientOpacity ?? 0.45;
  const rim = lighting.rimColor ?? null;      // vd '#c8231a' (đèn đỏ bàn thờ) hoặc '#d9a441' (đèn ngủ vàng)
  const rimOp = lighting.rimOpacity ?? 0.35;
  const rimDx = (lighting.rimDir ?? 'right') === 'right' ? -4 : 4;

  let f = `<filter id="${fid}" x="-15%" y="-10%" width="130%" height="120%" color-interpolation-filters="sRGB">`;
  // 1) Hạ độ sáng tổng thể nhẹ
  f += `<feComponentTransfer in="SourceGraphic" result="dimmed">`
    + `<feFuncR type="linear" slope="${bright}"/>`
    + `<feFuncG type="linear" slope="${bright}"/>`
    + `<feFuncB type="linear" slope="${bright}"/>`
    + `</feComponentTransfer>`;
  // 2) Phủ màu môi trường bằng Multiply (chỉ trong vùng alpha của nhân vật)
  f += `<feFlood flood-color="${amb}" flood-opacity="${ambOp}" result="ambFlood"/>`;
  f += `<feComposite in="ambFlood" in2="SourceAlpha" operator="in" result="ambMask"/>`;
  f += `<feBlend in="dimmed" in2="ambMask" mode="multiply" result="lit"/>`;
  // 3) Viền sáng định hướng (đèn đỏ bàn thờ / đèn vàng)
  if (rim) {
    f += `<feOffset in="SourceAlpha" dx="${rimDx}" dy="1" result="off"/>`;
    f += `<feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/>`;
    f += `<feGaussianBlur in="edge" stdDeviation="2.5" result="edgeBlur"/>`;
    f += `<feFlood flood-color="${rim}" flood-opacity="${rimOp}" result="rimCol"/>`;
    f += `<feComposite in="rimCol" in2="edgeBlur" operator="in" result="rimLight"/>`;
    f += `<feComposite in="rimLight" in2="SourceAlpha" operator="in" result="rimClipped"/>`;
    f += `<feBlend in="lit" in2="rimClipped" mode="screen" result="final"/>`;
  }
  f += `</filter>`;
  return { defs: `<defs>${f}</defs>`, attr: ` filter="url(#${fid})"` };
}

// ============================================================================
// 6. API CHÍNH: renderKhoa({ view, flipX, pose, lighting })
// ============================================================================

export function renderKhoa({ view = 0, flipX = false, pose = {}, lighting = null } = {}) {
  let res;
  if (view === 0) res = puppetFrontOrBack(pose, false);
  else if (view === 45) res = puppetQuarter(pose, false);
  else if (view === 90) res = puppetSide(pose);
  else if (view === 135) res = puppetQuarter(pose, true);
  else if (view === 180) res = puppetFrontOrBack(pose, true);
  else throw new Error(`Unsupported view: ${view}. Use 0, 45, 90, 135, or 180.`);

  const { defs, attr } = buildLightingFilter(lighting);
  const flipAttr = flipX ? ` transform="scale(-1 1)"` : '';
  return {
    ...res,
    svg: `${defs}<g${attr}><g${flipAttr}>${res.svg}</g></g>`,
  };
}

// ============================================================================
// 7. ANIMATION HELPERS: Đi bộ (Foot Lock), Đứng thở, Chớp mắt, Lip-sync, Easing
// ============================================================================

const LS = 110, HEEL = [-16, 34], BALL = [50, 34], HEEL_A = -14, TOE_A = 28, HS = 0.09, TO = 0.34;
const ankleHeel = (pp, a) => { const v = rotv(a, [-HEEL[0], -HEEL[1]]); return [pp + HEEL[0] + v[0], 680 + v[1]]; };
const ankleBall = (pp, a) => { const v = rotv(a, [-BALL[0], -BALL[1]]); return [pp + BALL[0] + v[0], 680 + v[1]]; };

function footPoseSide(q, p0, liftH = 30) {
  if (q < HS) { const a = HEEL_A * (1 - sstep(q / HS)); return { ankle: ankleHeel(p0, a), ang: a, stance: true, contact: [p0 + HEEL[0], 680], phase: 'gót' }; }
  if (q < TO) return { ankle: [p0, 646], ang: 0, stance: true, contact: [p0 - 16, 680], phase: 'phẳng' };
  if (q < 0.5) { const a = TOE_A * sstep((q - TO) / (0.5 - TO)); return { ankle: ankleBall(p0, a), ang: a, stance: true, contact: [p0 + BALL[0], 680], phase: 'ngón' }; }
  const u = (q - 0.5) / 0.5, e = sstep(u);
  const A0 = ankleBall(p0, TOE_A), A1 = ankleHeel(p0 + 2 * LS, HEEL_A);
  // Bước đi hơi kéo lê/trĩu (liftH thấp hơn bình thường) tạo cảm giác mệt mỏi, mộng du
  return { ankle: [A0[0] + (A1[0] - A0[0]) * e, A0[1] + (A1[1] - A0[1]) * e - liftH * Math.sin(Math.PI * u)], ang: TOE_A + (HEEL_A - TOE_A) * e, stance: false, phase: 'đưa' };
}

// Chu kỳ đi bộ 90° tự nhiên nhưng mang nét lạ/ghê rợn (Uncanny Eerie Walk):
// - Cánh tay buông thõng tự nhiên gần thẳng (khuỷu gập nhẹ ra sau), đung đưa trễ pha & bất đối xứng như thiếu sức sống
// - Cổ tay rủ trễ theo quán tính, bàn tay buông lỏng hơi quặp
// - Lưng hơi khom về trước (chữ S), đầu gần như khóa cứng hướng nhìn (uncanny stabilization) kèm rung nhẹ bất thường
export function walkPoseSide(cycleT, extra = {}) {
  const nCycles = Math.floor(cycleT);
  const rawT = ((cycleT % 1) + 1) % 1;
  // Nhịp bước hơi lệch nhẹ (khập khiễng rất kín đáo ~3%) tạo cảm giác bất thường vô thức
  const t = (rawT + 0.018 * Math.sin(2 * Math.PI * rawT) + 1) % 1;
  const baseOffset = nCycles * 2 * LS;
  const rootX = baseOffset + 2 * LS * t;
  const qN = t, qF = (t + 0.5) % 1;
  const N = footPoseSide(qN, baseOffset + LS / 2, 28);
  const F = footPoseSide(qF, baseOffset + (qF < 0.5 ? (3 * LS) / 2 : -LS / 2), 32);

  // Trọng tâm nhún nhẹ đều theo bước chân
  const bob = 4.5 + 3.2 * Math.cos(4 * Math.PI * t);
  const tw = Math.sin(2 * Math.PI * t);

  // Cánh tay buông thõng tự nhiên nhưng hơi vô hồn:
  // - Biên độ vung nhỏ hơn người bình thường, hơi trễ pha (-0.45 rad) như bị kéo theo thân
  // - Tay gần buông thõng nặng hơn (11°), tay xa vung nhỉnh hơn chút (14°) tạo bất đối xứng rờn rợn
  // - Độ dài d gần tối đa (225–226.5px trên tổng 227.5px) → tay buông mềm tự nhiên, khuỷu chỉ hơi chùng nhẹ về sau
  const swingN = -11 * Math.cos(2 * Math.PI * t - 0.45) - 2; // hơi buông tụt về sau một chút
  const swingF = 14 * Math.cos(2 * Math.PI * t - 0.35) + 1;
  const shX = rootX + 9 + 4 * tw, shY = 130 + bob + 3;
  const armTgt = (a, limp = 0) => {
    // Khi tay đưa ra trước (a > 0), khuỷu gập tự nhiên rất nhẹ; khi ra sau (a < 0), tay duỗi gần thẳng
    const d = 226.4 - 0.22 * Math.max(0, a) - limp;
    return [shX + d * Math.sin(rad(a)), shY + d * Math.cos(rad(a))];
  };
  // Cổ tay rủ trễ theo vận tốc vung (tạo cảm giác bàn tay "chết" / buông lơi rờn rợn)
  const velN = Math.sin(2 * Math.PI * t - 0.45);
  const velF = -Math.sin(2 * Math.PI * t - 0.35);

  // Thân hơi đổ về trước, đầu khóa gần như bất động hướng về phía trước + giật cực nhẹ ở đỉnh bước
  const spinePitch = 6.5 + 1.6 * Math.sin(4 * Math.PI * t - 0.3) + 1.4 * tw;
  const eerieTwitch = Math.pow(Math.max(0, Math.sin(2 * Math.PI * t - 1.1)), 12) * 2.8;

  return {
    rootDx: rootX,
    rootDy: bob,
    spineL: 1.5,
    spineU: spinePitch,
    hunch: 0.055,
    neck: -3.5,
    head: -spinePitch * 0.72 + eerieTwitch, // đầu gần như không lắc theo thân → cảm giác bị thôi miên / mộng du
    scarfSwing: -7 - 3.5 * Math.sin(4 * Math.PI * t - 0.6),
    hairSwing: -2.5 - 1.2 * Math.sin(4 * Math.PI * t - 0.4),
    ankleN: N.ankle, footN: N.ang,
    ankleF: F.ankle, footF: F.ang,
    wristN: armTgt(swingN, 0.3), wristF: armTgt(swingF, 0.5),
    handAngN: -velN * 14 + 4,
    handAngF: -velF * 12 + 3,
    ...extra,
  };
}

// Chu kỳ đứng thở tự nhiên + chớp mắt tự động
export function autoBlink(t, period = 3.6, offset = 1.2) {
  const p = (t + offset) % period;
  if (p < 0.08) return 1 - p / 0.08;
  if (p < 0.13) return 0;
  if (p < 0.22) return (p - 0.13) / 0.09;
  return 1;
}

export function idlePose(t, extra = {}) {
  const breath = Math.sin(t * 2.1);
  return {
    rootDy: breath * 2.2,
    spineU: breath * 0.9,
    head: -breath * 1.1,
    scarfSwing: Math.sin(t * 1.7 - 0.4) * 2.5,
    hairSwing: Math.sin(t * 1.4 - 0.2) * 1.2,
    ...extra,
  };
}

// Lip-sync đơn giản theo mảng các đoạn thoại [{ start, end, text }] hoặc [{ t, mouth }]
const PHONEME_CYCLE = ['A', 'E', 'O', 'breath', 'A', 'o', 'E', 'flat'];
export function lipSyncMouth(t, cues = []) {
  for (const c of cues) {
    if (c.mouth && t >= c.start && t < c.end) return c.mouth;
    if (c.text && t >= c.start && t < c.end) {
      const idx = Math.floor((t - c.start) * 9) % PHONEME_CYCLE.length;
      return PHONEME_CYCLE[idx];
    }
  }
  return 'flat';
}

// Nội suy mượt giữa 2 pose
export function interpolatePose(a = {}, b = {}, u = 0) {
  const k = sstep(u);
  const out = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const va = a[key], vb = b[key];
    if (typeof va === 'number' && typeof vb === 'number') out[key] = lerp(va, vb, k);
    else if (Array.isArray(va) && Array.isArray(vb) && va.length === 2 && vb.length === 2) out[key] = lerp2(va, vb, k);
    else if (key === 'face' && va && vb) out[key] = interpolatePose(va, vb, u);
    else out[key] = k < 0.5 ? (va ?? vb) : (vb ?? va);
  }
  return out;
}
