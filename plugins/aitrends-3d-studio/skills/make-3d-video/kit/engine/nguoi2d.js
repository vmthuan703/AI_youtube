// engine/nguoi2d.js — 5.0.0: the channel's 2D village people (Tèo, Tí, mẹ, bố, bà Tư, đứa kia, Tèo ma da, bác nông dân, cô gánh hàng), approved 2026-12-12.
// The hidden 3D puppet still does poses, seats, walking, shadows, held props and the motion QC. Each frame its joints are read on screen and the
// 2D figure (nguoi2d_rig.js: even navy line, flat colour, soft boxy face) is bent to them. Wrists and ankles land exactly on the puppet's.
//   outfit.nv: 'teo' | 'ti' | 'me' | 'bo' | 'batu' | 'kia' | 'mada' | 'bac' | 'co'   the hand-made designs (nguoi2d_dan.js)
//   no nv                                     a plain figure in the same pen, made from the role's own colours (nvOf)
//   outfit.nv2d: { mau: '#…', … }             change fields of the design for one role (shirt colour …)
// On when the style has nguoi2d (veTay, the channel default). config "people": "miko" → the 4.9 round people.
import { NVS, ve, TAY, tayMat, ik } from './nguoi2d_rig.js';
import { veNam } from './nguoi2d_nam.js';
import { KHUNG, veKhung } from './nguoi2d_khung.js';
export { KHUNG };
import { paint } from './nguoi2d_canvas.js';
// 6.0.0: overall size by age (years), the scale curve of the old age3d.js kept for the 2D people: 1 → 0.52, 10 → 0.74, 30+ → 1
const AGE_KEYS = [[1, 0.52], [10, 0.74], [30, 1]];
const ageScale = (age) => { const a = Math.min(30, Math.max(1, +age || 30)); const i = a > 10 ? 1 : 0, [a0, s0] = AGE_KEYS[i], [a1, s1] = AGE_KEYS[i + 1], k = (a - a0) / (a1 - a0), m = k * k * (3 - 2 * k); return s0 + (s1 - s0) * m; };
export { NVS, paint, tayMat };
export const tayTen = (ten, xoe) => ten === 'open' || ten === 'flat' || (ten === 'relaxed' && xoe) ? 'xoe' : TAYS[ten] || 'tha';
const D = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const UNIT = 0.00135;   // one drawing unit in metres for a child (Tèo is 1.49 m tall); grown-ups are × cao
// ------------------------------------------------------------ which design
const rgb = (c) => { const n = parseInt(String(c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, hex = (v) => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
const mul = (c, k) => hex(rgb(c).map(x => x * k)), ok = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
// The veTay lens cools and saturates everything (measured on the nine designs: skin loses its warmth, navy turns bright blue). The pen mixes its colours the
// other way first, so on screen they come out as approved. Fit: out − in = M · [r g b r² g² b² 1], 0..255, colours in 0..1.
const LECH = [[200.8, 38.5, -81.3, -165.1, -25.9, 64.0, -35.7], [-19.0, 231.6, -28.7, 15.5, -197.3, 20.9, -34.9], [5.5, -164.9, 244.6, -7.9, 123.3, -211.2, 7.0]], daBu = new Map();
export function bu(c) { if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c || '')) return c; let r = daBu.get(c); if (r) return r; const v0 = rgb(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c); let v = v0;
  if (Math.min(...v0) > 214) { r = hex(v0.map(x => Math.min(x, 238))); daBu.set(c, r); return r; }   // near white: kept under the bloom
  for (let i = 0; i < 3; i++) { const n = v.map(x => x / 255), f = [...n, ...n.map(x => x * x), 1], d = LECH.map(m => m.reduce((s, k, j) => s + k * f[j], 0)); v = v0.map((x, j) => clamp(x - 0.85 * clamp(d[j], -45, 45), 0, 255)); }
  r = hex(v); daBu.set(c, r); return r; }
const memo = new Map();
// a role that only has the 4.x ink name gets the hand-made design too (TEO, TI, MOM_QUE … and roles a project copied before 5.0.0)
const INK_NV = { TEO: 'teo', TEO_DEP: 'teo', TI: 'ti', MOM_QUE: 'me', MOM_QUE_XO: 'me', DAD_QUE: 'bo', NONG_DAN: 'bac', GANH_HANG: 'co' };
const nvTen = (o) => o.nv || (INK_NV[o.ink] === 'teo' && +o.maDa > 0.5 ? 'mada' : INK_NV[o.ink] === 'teo' && o.cold ? 'kia' : INK_NV[o.ink]);
export function nvOf(o, k0) { if (!o.nv && nvTen(o)) o = { ...o, nv: nvTen(o) };
  const key = JSON.stringify([o.nv, o.nv2d, o.age, o.kid, o.lashes, o.head, o.hair, o.hairColor, o.face, o.barefoot, o.skin, o.top, o.collar, o.buttons, o.mustache, o.beard, k0?.top, k0?.legs, k0?.wetK]); if (memo.has(key)) return memo.get(key);
  let p;
  if (NVS[o.nv]) p = { ...NVS[o.nv] };
  else { const age = o.age ?? (o.kid ? 10 : 30), kid = age < 15, girl = !!o.lashes, old = age >= 60, B = old && girl ? { ...NVS.batu, non: null } : kid ? { ...NVS.teo, sun: 0, bang: 0, ...(girl ? { TOC: NVS.me.TOC, duoi: 1, mi: 1, may: 0.85, wb: 0.94 } : {}) } : girl ? { ...NVS.co, non: null } : { ...NVS.bo, rau: 0, mui: 1.1, coBe: 0, may: 1.3 };
    const h = k0?.hair?.c, top = ok(k0?.top) ? k0.top : B.mau, btn = o.buttons || ['shirt', 'baba', 'suit', 'jacket', 'labcoat'].includes(o.top); p = { ...B, ten: null, mau: top, vien: mul(top, 0.8), nep: mul(top, 0.7), ao: btn ? 'canh' : 'phong', coBe: o.collar || o.top === 'shirt' || o.top === 'suit' ? 1 : 0, tui: o.top === 'baba' ? 1 : 0, soc: 0,
      tay: k0?.sleeve === 'none' ? 0.3 : k0?.sleeve === 'short' ? (k0.sleeveK > 0.9 ? 0.85 : 0.64) : 1.85, quan: k0?.skirt && !k0.skirt.coat ? 'vay' : k0?.shorts ? 'dui' : 'dai', mauQuan: ok(k0?.skirt?.c) && !k0.skirt.coat ? k0.skirt.c : ok(k0?.legs) ? k0.legs : '#4b5670', dep: ok(k0?.sandal) ? k0.sandal : ok(k0?.shoe) ? k0.shoe : B.dep, lo: k0?.sandalStyle === 'toOng' && k0?.sandal ? 1 : 0 };
    if (ok(h)) { const v = rgb(h), l = (v[0] + v[1] + v[2]) / 3; p.toc = l < 70 ? '#1f3b57' : h; }
    if (old && !girl) Object.assign(p, { toc: '#b9bec6', nhan: 1, lung: [8, 14], co: 8, cao: 1.16 });
    if (o.mustache) p.ria = 1; if (o.beard) p.rau = 1; if (k0?.glasses) p.kinh = k0.glasses === 'sunglasses' ? 'den' : 1;
    if (['nonLa', 'nonMe', 'non', 'conicalHat'].includes(o.head)) p.non = o.head === 'nonMe' ? 'me' : 'la'; if (/bun/i.test(o.hair || '')) { p.bui = 1; p.duoi = 0; } else if (girl && !/pony|long|tail/i.test(o.hair || '')) p.duoi = 0;
    if (age < 5) Object.assign(p, { hs: 1.5, dui: 112, ong: 96, wb: 1.08, rb: 1.05, cao: 0.62 }); else if (age < 9) Object.assign(p, { dui: 160, ong: 142, cao: 0.86 }); else if (age >= 12 && age < 20) Object.assign(p, { hs: 0.98, dui: 202, ong: 182, cao: 1.12 }); }
  if (o.barefoot || (+o.wet >= 0.5 && o.barefoot !== false)) p.dep = null;
  if (+o.wet >= 0.5) { p.uot = 1; if (!NVS[o.nv]) p.mau = mul(p.mau, 0.9); }
  if (o.noHat) p.non = null; if (ok(o.skin) && !NVS[o.nv]) p.sk = o.skin;
  Object.assign(p, o.nv2d); memo.set(key, p); return p;
}
// ------------------------------------------------------------ the puppet gets the drawing's proportions (world size = UNIT × cao), so seats, floors and hands fit
export function bodyOf(outfit, scale) {
  const p = nvOf(outfit), ag = outfit.age != null ? ageScale(outfit.age) : outfit.kid ? 0.74 : 1, u = UNIT * p.cao / (scale * ag), R = 138 * p.hs * u;
  return { unit: u, body: { hipY: (p.dui + p.ong + 56) * u, headR: R, neck: Math.max(0.004, 4 * u), chestH: 388 * u, shoulderX: 60 * p.wb * u, shoulderY: 322 * u, hipX: 47 * p.wb * u, upperArm: 150 * u, foreArm: 128 * u, thigh: p.dui * u, shin: p.ong * u, ankleY: 51 * u, limbR: 0.03 } };
}
// ------------------------------------------------------------ faces: the engine's expression names → the approved faces + changes
const N = (e, k) => [e, k || {}];
export const MAT_EXPR = { neutral: N('thuong'), nham: N('thuong', { mat: 'nham' }), smile: N('hien'), happy: N('cuoi'), worried: N('lo'), sad: N('lo', { mieng: 'meu' }), shocked: N('soc'), stunned: N('soc', { mieng: 'mim' }), smug: N('khinh'), angry: N('tuc'), squeeze: N('meu', { mat: 'nham' }), cry: N('khoc'), tender: N('hien', { mat: 'nham' }),
  joy: N('cuoi'), smirk: N('khinh', { may: 'lech' }), determined: N('thuong', { may: 'tuc', mieng: 'mim' }), surprised: N('soc'), scared: N('so'), nervous: N('lo', { mieng: 'so' }), sleepy: N('thuong', { mat: 'khinh' }), thinking: N('nghi'), confused: N('nghi', { mieng: 'meu' }), awe: N('thuong', { may: 'cao', mieng: 'o' }), evil: N('khinh'), dead: N('lanh', { mat: 'nham' }),
  deadpan: N('lanh', { mat: 'khinh' }), unimpressed: N('khinh', { mieng: 'meu' }), stare: N('lanh', { mat: 'soc' }), eerie: N('hien', { mat: 'soc' }), maMi: N('hien', { mat: 'soc' }), sly: N('khinh'), sleepyKid: N('thuong', { mat: 'khinh', mieng: 'o' }), mad: N('thuong', { may: 'tuc', mieng: 'meu' }), gao: N('tuc', { mieng: 'soc' }), tucGian: N('tuc'), hetHot: N('soc'),
  hoang: N('so', { mat: 'soc' }), furious: N('tuc', { mieng: 'soc' }), meu: N('meu'), khocTo: N('khoc'), cuoiRangRo: N('cuoi'), matRung: N('meu', { mieng: 'mim' }), biuMoi: N('doi'), nguong: N('nguong') };
const NHAM = ['cuoi', 'khoc', 'doi'], TAYS = { relaxed: 'tha', fist: 'nam', point: 'chi', grip: 'cam', pinch: 'cam', thumbsUp: 'cai', peace: 'hai', count1: 'chi', count2: 'hai', count3: 'ba', count4: 'bon', count5: 'xoe' };
const huongCua = (x, z) => Math.atan2(x, z) / D;   // 0 = faces the viewer, + = faces screen right
// ------------------------------------------------------------ joints on screen → one pose of the 2D rig, cut in layers
// q: { nv, unitPx, lnMin, hip, neck, sides: { L, R }, chest, head (direction of the viewer in that frame), headUp, spine, F, hand, lying, spec, outfit }
const muot = (z) => { z = clamp(z); return z * z * (3 - 2 * z); }, tron2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// elbow for a hand that must be at wr (side view: the elbow points back and down)
const gapTay = (sh, wr) => { const n = ik(sh, wr, 1), a = n.a * D; return [sh[0] + Math.sin(a) * 150, sh[1] + Math.cos(a) * 150]; };
// folded arms, read from the body itself (works from every side): each wrist on the other side of the chest
const kheo = (q) => { const L = q.nguc.L, R = q.nguc.R, ok = (j) => j.wr[1] > j.sh[1] - 70 && j.wr[1] < j.sh[1] + 260 && j.wr[0] > 10; return ok(L) && ok(R) ? muot((R.wr[2] - L.wr[2]) / 36) : 0; };
// 5.2.0: a lying body is one hand-made drawing (nguoi2d_nam.js), laid along the puppet's hips → neck line. null = keep the old way (seen from right above, or face down)
const matCua = (F, fl) => { const [ex, kh] = MAT_EXPR[F.expr] || MAT_EXPR.neutral, o = { ...kh, lx: clamp(F.look[0], -1, 1) * fl, ly: clamp(-F.look[1], -1, 1) }; if (F.blink > 0.5 && !(kh.mat ? ['nham'].includes(kh.mat) : NHAM.includes(ex))) o.mat = 'nham';
  if (F.talk > 0.06) o.mieng = F.talk < 0.22 ? 'mim' : ['a', 'e', 'o', 'a', 'mim', 'e'][Math.floor(F.t * 9) % 6]; return [ex, o]; };
export function namCua(q) {
  const { unitPx: u, hip, neck } = q, dx = neck.x - hip.x, dy = neck.y - hip.y, dai = Math.hypot(dx, dy), fl = dx < 0 ? -1 : 1, sx = clamp(dai / (388 * u), 0.8, 1.04), ngua = q.ngucLen;   // how far the chest looks up at the ceiling
  if (ngua < -0.45 || dai < 388 * u * 0.4 || (ngua > 0.5 && q.chest.z > 0.9)) return null;
  const goc = Math.atan2(dy * fl, dx * fl), c = Math.cos(goc), s = Math.sin(goc), kieu = ngua > 0.45 ? q.namKieu || (!q.cham?.L && !q.cham?.R && kheo(q) > 0.5 ? 'thang' : 'ngua') : q.chest.z > 0 ? 'nghieng' : 'lung';
  const ve = (p) => { const x = p.x - hip.x, y = p.y - hip.y; return [(x * c + y * s) / u * fl / sx, (-x * s + y * c) / u]; }, N = kieu === 'ngua' || kieu === 'thang' ? [386, -34] : [384, -6], hd = ve(q.headAt), mui = ve(q.mui || q.headAt), M0 = ngua > 0.45 ? [N[0] + 124, N[1] - (q.head.z > 0.62 ? 84 : 124)] : [N[0] + 130, N[1] + 10], doi = [M0[0] - mui[0], M0[1] - mui[1]];   // a hand at the face goes to the drawn face, measured from the nose
  const tr = (s) => (ngua > 0.45 ? -q.sides[s].sh.z : -q.sides[s].sh.y), g = tr('L') > tr('R') ? 'L' : 'R', x = g === 'L' ? 'R' : 'L';   // the arm drawn in front: nearer the viewer, or on top when lying on the side
  const xep = !q.cham?.L && !q.cham?.R && kheo(q) > 0.5;   // hands folded on the belly: a tidy sleeper, legs straight
  const tay = (n) => { const j = q.sides[n], b = q.nguc[n], len = b.wr[0] - b.sh[0], cao = b.wr[1] < b.sh[1] + 90, that = q.cham?.[n] || (!xep && (cao || len > 170)); if (!that) return null;
    const w0 = ve(j.wr), e0 = ve(j.el), k = muot(1.6 - Math.hypot(w0[0] - hd[0], w0[1] - hd[1]) / 190), m = q.hand?.[n] || ['relaxed', 'relaxed', 0], ten = m[2] < 0.5 ? m[0] : m[1]; if (TAYS[ten] === 'chi' && k > 0.1 && ngua > 0.45) return { wr: [M0[0] - 38, M0[1] + 104], el: [M0[0] - 60, M0[1] + 190], k: 'chi', gl: 1 };   // a finger at the nose or the lips
    return { wr: [w0[0] + doi[0] * k, w0[1] + doi[1] * k], el: [e0[0] + doi[0] * k * 0.5, e0[1] + doi[1] * k * 0.5], k: ten === 'open' ? 'xoe' : TAYS[ten] || 'tha', gl: 1 }; };
  const dap = (n) => { const b = q.nguc[n]; return clamp(((b.kn[0] - b.hp[0]) / q.nv.dui - 0.2) * 1.5); }, [ex, kh] = matCua(q.F, fl);
  const l = veNam({ nv: q.nv, ln: q.ln, kieu, ex, kh, vd: undefined, ngang: q.matNgang, dap: { g: dap(g), x: dap(x) }, goi: q.goiVe, dapChan: q.chanMong, tho: q.nin ? 0 : Math.sin((q.F.t || 0) * 1.7), tg: tay(g), tx: tay(x), xep, vet: q.vet, benG: g, benX: x });
  const than = l.thu.map((n) => l[n]).join('');
  return { nam: 1, svg: kieu === 'nghieng' ? `<g transform="translate(0,-36)">${than}</g>` : than, goc, fl, sx, kieu };
}
// 5.4.0: a hard pose is drawn from its approved frame (nguoi2d_khung.js), not from the puppet's joints. The puppet only says where, which way, which face,
// and where a hand that really does something is. Returns null for a person seen from behind, in motion between poses, or standing.
const TU = { quy: 'quy', xom: 'xom', om: 'boGoi', bet: 'bet', xep: 'xepBang', ghe: 'ngoiGhe' };
export const khungTen = (q) => { const k = q.khung; if (k === false) return null; if (k) return typeof k === 'string' ? { ten: k } : k; const g = q.dang; if (!g?.kieu || g.k < 0.9 || q.lying) return null; let ten = TU[g.kieu];
  if (ten === 'ngoiGhe' && (q.spine > 14 || Math.abs(q.fb) > (q.spine < -8 ? 105 : 75))) return null;   // bent over somebody, in profile: the jointed side view reads well
  if (ten === 'xom' && ['L', 'R'].some(s => q.loc[s].wr[1] > q.loc[s].kn[1] - 30 && q.loc[s].wr[0] > q.loc[s].kn[0] + 40)) ten = 'voRau'; return { ten }; };
export function khungCua(q) {
  const o = khungTen(q); if (!o || !KHUNG[o.ten] || Math.abs(q.fb) > 125) return null;
  const u = q.unitPx, fl = o.lat ?? (Math.abs(q.fb) < 4 ? 1 : q.fb < 0 ? -1 : 1), [ex, kh] = matCua(q.F, fl), g = fl > 0 ? 'R' : 'L', x = g === 'R' ? 'L' : 'R', t = q.F.t || 0, hipY = q.hipCao, p = { nv: q.nv, ln: q.ln, ex: q.F.expr && q.F.expr !== 'neutral' ? ex : undefined, kh: q.F.expr && q.F.expr !== 'neutral' || q.F.blink > 0.5 || q.F.talk > 0.06 || Math.hypot(...q.F.look) > 0.1 ? kh : undefined, vet: q.vet, benG: g, benX: x, t, tho: Math.sin(t * 1.7), con: o.con, den: o.den, gheCao: o.gheCao, chanTran: o.chanTran, dau: clamp(q.dauGat * 0.6, -14, 18) };
  if (o.ten === 'ngoiGhe') p.gheCao = Math.max(40, hipY - 34);
  const thu = veKhung(o.ten, p), san = thu.san, ox = q.hip.x, oy = o.ten === 'ngoiGhe' ? q.hip.y : q.dat.y - san * u; p.tay = {};
  for (const [n, s] of [['g', g], ['x', x]]) { const j = q.sides[s], m = q.hand?.[s] || ['relaxed', 'relaxed', 0], ten = m[2] < 0.5 ? m[0] : m[1], b = q.loc[s], gio = b.wr[1] < b.sh[1] + 70, nghi = !q.giu?.[s] && Math.min(Math.hypot(b.wr[0] - b.kn[0], b.wr[1] - b.kn[1]), Math.hypot(b.wr[0] - (b.kn[0] + b.an[0]) / 2, b.wr[1] - (b.kn[1] + b.an[1]) / 2)) < 130, that = !nghi && (q.giu?.[s] || gio || ten === 'point' || (q.cham?.[s] && o.ten !== 'voRau' && (b.wr[1] < -110 || b.wr[0] > 230))); if (o.con || o.tayNghi || !that) continue;   // a hand on its own knee or shin is at rest: the frame draws it better
    const P = q.giu?.[s] && q.cho ? q.cho[s] : j.wr, d = [(j.wr.x - j.el.x) / u * fl, (j.wr.y - j.el.y) / u], l = Math.hypot(...d) || 1, lui = q.giu?.[s] ? 36 : 0; p.tay[n] = { wr: [(P.x - ox) / u * fl - d[0] / l * lui, (P.y - oy) / u - d[1] / l * lui], k: q.giu?.[s] ? 'cam' : ten === 'open' ? 'xoe' : TAYS[ten] || 'tha', that: 1 }; }
  if (Math.abs(q.headYaw) > 14) { const fh = huongCua(-q.head.x, q.head.z), ah = Math.abs(fh); p.vd = ah < 10 ? 'truoc' : ah < 70 ? '34' : ah < 124 ? 'nghieng' : ah < 162 ? 'sau34' : 'sau'; p.latDau = p.vd !== 'truoc' && p.vd !== 'sau' && (fh < 0 ? -1 : 1) !== fl; if (p.latDau && p.kh?.lx) p.kh = { ...p.kh, lx: -p.kh.lx }; }
  const r = Object.keys(p.tay).length || p.vd ? veKhung(o.ten, p) : thu; return { ...r, svg: r.thu.map((n) => r[n]).join(''), ox, oy, fl, ten: o.ten };
}
export function lopCua(q) {
  const { unitPx: u, hip, F } = q, fb = huongCua(-q.chest.x, q.chest.z), fl = fb < 0 ? -1 : 1, ab = Math.abs(fb), dg = q.dang?.k > 0.5 ? q.dang.kieu : null, cui = Math.atan2(q.loc.neck[0], -q.loc.neck[1]) / D, gx = q.lying ? 58 : dg === 'xom' || dg === 'om' ? 20 : dg === 'bet' ? 34 : dg === 'ghe' ? 32 : cui > 18 ? 30 : 58, v = ab < 12 ? 'truoc' : ab < gx ? '34' : ab < (dg === 'ghe' ? 152 : Math.max(122, 180 - gx - 12)) ? 'nghieng' : ab < 162 ? 'sau34' : 'sau', ng = v === 'nghieng', sau = v.startsWith('sau');
  // 5.1.0: crouched, seated or bent people turned well away from the viewer are drawn from the side with their true side-on joints (a bent body squeezed into a 3/4 view
  // looks like it is falling over sideways). A squat stays on its feet, a seated body on its hips.
  const canh = ng && !q.lying && (dg === 'xom' || dg === 'om' || dg === 'bet' || dg === 'ghe' || cui > 18), giua = (f) => [0, 1].map(i => (f('L')[i] + f('R')[i]) / 2);
  const P0 = (p) => [(p.x - hip.x) / u * fl, (p.y - hip.y) / u], off = canh && dg !== 'ghe' && dg !== 'bet' ? giua(s => P0(q.sides[s].an)).map((c, i) => c - giua(s => q.loc[s].an)[i]) : [0, 0], P = (p) => { const a = P0(p); return [a[0] - off[0], a[1] - off[1]]; }, PJ = (s, n) => canh ? q.loc[s][n].slice(0, 2) : P(q.sides[s][n]), g = sau === (fl > 0) ? 'L' : 'R', x = g === 'L' ? 'R' : 'L', nk = canh ? q.loc.neck : P(q.neck), tl = clamp(Math.hypot(...nk) / 388, 0.3, 1.12), lean = Math.atan2(nk[0], -nk[1]) / D;
  const fh = huongCua(-q.head.x, q.head.z), ah = Math.abs(fh), vd = ah < 10 ? 'truoc' : ah < (ng ? 78 : 66) ? '34' : ah < 124 ? 'nghieng' : ah < 162 ? 'sau34' : 'sau', latDau = vd !== 'truoc' && vd !== 'sau' && (fh < 0 ? -1 : 1) !== fl;
  const dau0 = canh ? Math.atan2(q.loc.up[0], q.loc.up[1]) / D : Math.atan2(q.headUp.x * fl, q.headUp.y) / D, dau = q.lying ? dau0 : 26 * Math.tanh(dau0 / 26), hc = canh ? q.loc.head : P(q.headAt),   /* 5.1.0: an upright person's head never hangs further than 26° */ hr = 150 * q.nv.hs;
  const p = { nv: q.nv, ln: q.ln, v, vd, latDau, dau, lean: lean - (ng ? q.nv.lung[0] * 0.5 : 0), bend: ng ? clamp(q.spine * 0.6, -10, 60) : 0, tl, lop: 1, vet: q.vet, benG: g, benX: x, ghe: dg === 'ghe' && !q.lying ? 1 : 0 };
  let truoc = 'n';
  for (const [s, t, k] of [[g, 'tg', 'g'], [x, 'tx', 'x']]) { const j = q.sides[s], sh = PJ(s, 'sh'); let el = PJ(s, 'el'), wr = canh && !q.cham?.[s] ? PJ(s, 'wr') : P(j.wr); if (canh && q.cham?.[s]) el = gapTay(sh, wr, el); const m = q.hand?.[s] || ['relaxed', 'relaxed', 0], ten = m[2] < 0.5 ? m[0] : m[1], mid = (j.el.z + j.wr.z) / 2;
    let tay = TAYS[ten] || 'tha'; if (ten === 'open' || ten === 'flat') tay = wr[1] < el[1] - 8 ? 'xoe' : 'tha'; if (q.ngoi && tay === 'tha') tay = 'ru'; if (q.giu?.[s] && (tay === 'nam' || tay === 'tha' || tay === 'ru')) tay = 'cam';
    if (q.giu?.[s] && q.cho && tay === 'cam') { const c = P(q.cho[s]), d = [wr[0] - el[0], wr[1] - el[1]], l = Math.hypot(...d) || 1, e = [c[0] - d[0] / l * 36 - wr[0], c[1] - d[1] / l * 36 - wr[1]], m = Math.min(1, 70 / (Math.hypot(...e) || 1)); wr = [wr[0] + e[0] * m, wr[1] + e[1] * m]; }   // 5.2.0: the drawn palm closes on the very spot where the thing is held
    const a = Math.abs(Math.atan2(el[0] - sh[0], el[1] - sh[1]) / D), hi = Math.hypot(wr[0] - hc[0], wr[1] - hc[1]) < hr * 1.15 && j.wr.z < q.headAt.z + 0.02, sauLung = mid > hip.z + 0.1 * q.k;
    // squatting with idle hands: forearms rest on the knees and the hands hang. Hugging the knees: the hands meet on the shins
    let hh = 0; const kn = PJ(s, 'kn'), an = PJ(s, 'an'), gan = t === 'tg' ? 0 : 1; if (canh && dg === 'xom' && !q.cham?.[s] && ten === 'relaxed' && wr[1] > sh[1] + 40) { const w = muot((q.dang.k - 0.55) / 0.4), d = [kn[0] + 62 + gan * 14, kn[1] - 36 - gan * 4], e = gapTay(sh, d); el = tron2(el, e, w); wr = tron2(wr, d, w); tay = 'ru'; hh = w; }
    // on a chair with idle hands: the hand lies on its own thigh, near the knee
    if (canh && dg === 'ghe' && !q.cham?.[s] && ten === 'relaxed' && wr[1] > sh[1] + 40) { const w = muot((q.dang.k - 0.55) / 0.4), hp = PJ(s, 'hp'), d = [hp[0] + (kn[0] - hp[0]) * (gan ? 0.66 : 0.5), hp[1] + (kn[1] - hp[1]) * 0.6 - 64], e = gapTay(sh, d); el = tron2(el, e, w); wr = tron2(wr, d, w); tay = 'ru'; }
    if (canh && dg === 'om' && ten !== 'open' && ten !== 'point') { const w = muot((q.dang.k - 0.55) / 0.4), d = [kn[0] + (an[0] - kn[0]) * 0.34 + 34, kn[1] + (an[1] - kn[1]) * 0.34 + gan * 12], e = gapTay(sh, d); el = tron2(el, e, w); wr = tron2(wr, d, w); tay = 'nam'; }
    if (hi) p.tayTrenDau = 1; if (!sauLung && !sau && (a < 72 || hi || (Math.abs(wr[0]) < 80 && wr[1] < 20 && wr[1] > -380))) truoc += k; else if (sau && mid < hip.z + (q.ngoi ? 0.03 : 0.16) * q.k && a < 72) truoc += k;
    p[t] = { P: { sh, el, wr, tuDo: !q.cham?.[s] && !hi }, k: TAY[tay] ? tay : 'tha', ...(hh > 0.5 ? { h: 20 - Math.atan2(wr[0] - el[0], wr[1] - el[1]) / D } : {}) }; }
  // crossed arms: the puppet's forearms make an X with both fists in the air; drawn people fold them flat, hands resting on the other arm
  if (!ng && !q.lying && !q.cham?.L && !q.cham?.R) { const A = p.tg.P, B = p.tx.P, w = B.sh[0] - A.sh[0], s = Math.sign(w) || 1, W = Math.abs(w), bung = (P0) => P0.wr[1] > P0.sh[1] - 70 && P0.wr[1] < P0.sh[1] + 260 && Math.min(q.sides[g].wr.z, q.sides[x].wr.z) < hip.z + 0.1 * q.k;
    const cheo = (A.wr[0] - B.wr[0]) * s, kc = W > 40 && !sau && bung(A) && bung(B) ? (z => z * z * (3 - 2 * z))(clamp(cheo / 36)) : 0;
    if (kc > 0) { const a = lean * D, at = (o, dx, dy) => [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)], tron = (u0, v0) => [u0[0] + (v0[0] - u0[0]) * kc, u0[1] + (v0[1] - u0[1]) * kc];
      const ea = at(A.sh, -8 * s, 142), eb = at(B.sh, 8 * s, 142), wa = at(A.sh, w * 0.74, 112), wb = at(B.sh, -w * 0.74, 128);
      A.el = tron(A.el, ea); A.wr = tron(A.wr, wa); B.el = tron(B.el, eb); B.wr = tron(B.wr, wb); if (kc > 0.5) { p.tg.k = p.tx.k = 'nam'; truoc = 'gx'; } } }
  if (q.lying && !sau && !q.cham?.L && !q.cham?.R) { const kc = kheo(q); if (kc > 0) {   // 5.1.0 lying with folded arms: the hands rest one over the other on the belly (an X over the chest looked like a guard)
    const a = lean * D, w = p.tx.P.sh[0] * Math.cos(a) + p.tx.P.sh[1] * Math.sin(a) - p.tg.P.sh[0] * Math.cos(a) - p.tg.P.sh[1] * Math.sin(a), at = (o, dx, dy) => [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)];
    for (const [t, d, n] of [['tg', ng ? 1 : Math.sign(w) || 1, 0], ['tx', ng ? 1 : -(Math.sign(w) || 1), 1]]) { const A = p[t].P; A.el = tron2(A.el, at(A.sh, ng ? -6 : -d * 20, 144 * tl), kc); A.wr = tron2(A.wr, at(A.sh, ng ? 44 : d * Math.abs(w) * 0.4, (n ? 218 : 200) * tl), kc); if (kc > 0.5) p[t].k = 'tha'; } if (kc > 0.5) truoc = ng ? 'g' : 'gx'; } }
  else if (ng && !q.cham?.L && !q.cham?.R) {   // 5.1.0 the same fold from the side: the near forearm lies across the chest, the far one under it
    const kc = kheo(q); if (kc > 0) { const a = lean * D, at = (o, dx, dy) => [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)];
      for (const [t, e, w] of [['tg', [6, 140], [84, 106]], ['tx', [26, 138], [78, 128]]]) { const A = p[t].P; A.el = tron2(A.el, at(A.sh, ...e), kc); A.wr = tron2(A.wr, at(A.sh, ...w), kc); if (kc > 0.5) p[t].k = 'nam'; } if (kc > 0.5) truoc = 'g'; } }
  if (sau && !q.cham?.L && !q.cham?.R) { const kc = kheo(q); if (kc > 0) { const s = Math.sign(p.tx.P.sh[0] - p.tg.P.sh[0]) || 1; for (const [t, d] of [['tg', s], ['tx', -s]]) { const A = p[t].P; A.el = tron2(A.el, [A.sh[0] - d * 16, A.sh[1] + 140], kc); A.wr = tron2(A.wr, [A.sh[0] + d * 70, A.sh[1] + 112], kc); } if (kc > 0.5) truoc = 'n'; } }
  p.truoc = truoc;
  for (const [s, t] of [[g, 'cg'], [x, 'cx']]) { const j = q.sides[s]; p[t] = { P: { hp: PJ(s, 'hp'), kn: PJ(s, 'kn'), an: PJ(s, 'an') }, f: q.lying ? clamp(Math.atan2(-(j.toe.y - j.an.y), (j.toe.x - j.an.x) * fl) / D, -100, 100) : clamp(j.pitch, -80, 70) }; }
  if (ng) { const gk = p.cg.P, up = Math.abs(Math.atan2(gk.kn[0] - gk.hp[0], gk.kn[1] - gk.hp[1])) / D; if (up > 48) { p.dui = 1; p.xaTren = 1; } }
  // face
  const [ex, kh] = MAT_EXPR[F.expr] || MAT_EXPR.neutral; p.ex = ex; p.kh = { ...kh, lx: clamp(F.look[0], -1, 1) * fl * (latDau ? -1 : 1), ly: clamp(-F.look[1], -1, 1) };
  if (F.blink > 0.5 && !(kh.mat ? ['nham'].includes(kh.mat) : NHAM.includes(ex))) p.kh.mat = 'nham';
  if (F.talk > 0.06) p.kh.mieng = F.talk < 0.22 ? 'mim' : ['a', 'e', 'o', 'a', 'mim', 'e'][Math.floor(F.t * 9) % 6];
  return { ...ve(p), off, canh, fl, v, vd, g, x, truoc, hi: p.tayTrenDau };
}
