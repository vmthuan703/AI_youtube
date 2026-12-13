// engine/nguoi2d.js — 5.0.0: the channel's 2D village people (Tèo, Tí, mẹ, bố, bà Tư, đứa kia, Tèo ma da, bác nông dân, cô gánh hàng), approved 2026-12-12.
// The hidden 3D puppet still does poses, seats, walking, shadows, held props and the motion QC. Each frame its joints are read on screen and the
// 2D figure (nguoi2d_rig.js: even navy line, flat colour, soft boxy face) is bent to them. Wrists and ankles land exactly on the puppet's.
//   outfit.nv: 'teo' | 'ti' | 'me' | 'bo' | 'batu' | 'kia' | 'mada' | 'bac' | 'co'   the hand-made designs (nguoi2d_dan.js)
//   no nv                                     a plain figure in the same pen, made from the role's own colours (nvOf)
//   outfit.nv2d: { mau: '#…', … }             change fields of the design for one role (shirt colour …)
// On when the style has nguoi2d (veTay, the channel default). config "people": "miko" → the 4.9 round people.
import { NVS, ve, TAY, tayMat } from './nguoi2d_rig.js';
import { paint } from './nguoi2d_canvas.js';
import { ageSpec } from './age3d.js';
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
  const p = nvOf(outfit), ag = outfit.age != null ? ageSpec(outfit.age).scale : outfit.kid ? 0.74 : 1, u = UNIT * p.cao / (scale * ag), R = 138 * p.hs * u;
  return { unit: u, body: { hipY: (p.dui + p.ong + 56) * u, headR: R, neck: Math.max(0.004, 4 * u), chestH: 388 * u, shoulderX: 60 * p.wb * u, shoulderY: 322 * u, hipX: 47 * p.wb * u, upperArm: 150 * u, foreArm: 128 * u, thigh: p.dui * u, shin: p.ong * u, ankleY: 51 * u, limbR: 0.03 } };
}
// ------------------------------------------------------------ faces: the engine's expression names → the approved faces + changes
const N = (e, k) => [e, k || {}];
export const MAT_EXPR = { neutral: N('thuong'), smile: N('hien'), happy: N('cuoi'), worried: N('lo'), sad: N('lo', { mieng: 'meu' }), shocked: N('soc'), stunned: N('soc', { mieng: 'mim' }), smug: N('khinh'), angry: N('tuc'), squeeze: N('meu', { mat: 'nham' }), cry: N('khoc'), tender: N('hien', { mat: 'nham' }),
  joy: N('cuoi'), smirk: N('khinh', { may: 'lech' }), determined: N('thuong', { may: 'tuc', mieng: 'mim' }), surprised: N('soc'), scared: N('so'), nervous: N('lo', { mieng: 'so' }), sleepy: N('thuong', { mat: 'khinh' }), thinking: N('nghi'), confused: N('nghi', { mieng: 'meu' }), awe: N('thuong', { may: 'cao', mieng: 'o' }), evil: N('khinh'), dead: N('lanh', { mat: 'nham' }),
  deadpan: N('lanh', { mat: 'khinh' }), unimpressed: N('khinh', { mieng: 'meu' }), stare: N('lanh', { mat: 'soc' }), eerie: N('hien', { mat: 'soc' }), maMi: N('hien', { mat: 'soc' }), sly: N('khinh'), sleepyKid: N('thuong', { mat: 'khinh', mieng: 'o' }), mad: N('thuong', { may: 'tuc', mieng: 'meu' }), gao: N('tuc', { mieng: 'soc' }), tucGian: N('tuc'), hetHot: N('soc'),
  hoang: N('so', { mat: 'soc' }), furious: N('tuc', { mieng: 'soc' }), meu: N('meu'), khocTo: N('khoc'), cuoiRangRo: N('cuoi'), matRung: N('meu', { mieng: 'mim' }), biuMoi: N('doi'), nguong: N('nguong') };
const NHAM = ['cuoi', 'khoc', 'doi'], TAYS = { relaxed: 'tha', fist: 'nam', point: 'chi', grip: 'cam', pinch: 'cam', thumbsUp: 'cai', peace: 'hai', count1: 'chi', count2: 'hai', count3: 'ba', count4: 'bon', count5: 'xoe' };
const huongCua = (x, z) => Math.atan2(x, z) / D;   // 0 = faces the viewer, + = faces screen right
// ------------------------------------------------------------ joints on screen → one pose of the 2D rig, cut in layers
// q: { nv, unitPx, lnMin, hip, neck, sides: { L, R }, chest, head (direction of the viewer in that frame), headUp, spine, F, hand, lying, spec, outfit }
export function lopCua(q) {
  const { unitPx: u, hip, F } = q, fb = huongCua(-q.chest.x, q.chest.z), fl = fb < 0 ? -1 : 1, ab = Math.abs(fb), v = ab < 12 ? 'truoc' : ab < 58 ? '34' : ab < 122 ? 'nghieng' : ab < 162 ? 'sau34' : 'sau', ng = v === 'nghieng', sau = v.startsWith('sau');
  const P = (p) => [(p.x - hip.x) / u * fl, (p.y - hip.y) / u], g = sau === (fl > 0) ? 'L' : 'R', x = g === 'L' ? 'R' : 'L', nk = P(q.neck), tl = clamp(Math.hypot(...nk) / 388, 0.3, 1.12), lean = Math.atan2(nk[0], -nk[1]) / D;
  const fh = huongCua(-q.head.x, q.head.z), ah = Math.abs(fh), vd = ah < 10 ? 'truoc' : ah < (ng ? 78 : 66) ? '34' : ah < 124 ? 'nghieng' : ah < 162 ? 'sau34' : 'sau', latDau = vd !== 'truoc' && vd !== 'sau' && (fh < 0 ? -1 : 1) !== fl;
  const dau = clamp(Math.atan2(q.headUp.x * fl, q.headUp.y) / D, -180, 180), hc = P(q.headAt), hr = 150 * q.nv.hs;
  const p = { nv: q.nv, ln: q.ln, v, vd, latDau, dau, lean: lean - (ng ? q.nv.lung[0] * 0.5 : 0), bend: ng ? clamp(q.spine * 0.6, -10, 60) : 0, tl, lop: 1, vet: q.vet, benG: g, benX: x };
  let truoc = 'n';
  for (const [s, t, k] of [[g, 'tg', 'g'], [x, 'tx', 'x']]) { const j = q.sides[s], sh = P(j.sh), el = P(j.el), wr = P(j.wr), m = q.hand?.[s] || ['relaxed', 'relaxed', 0], ten = m[2] < 0.5 ? m[0] : m[1], mid = (j.el.z + j.wr.z) / 2;
    let tay = TAYS[ten] || 'tha'; if (ten === 'open' || ten === 'flat') tay = wr[1] < el[1] - 8 ? 'xoe' : 'tha'; if (q.ngoi && tay === 'tha') tay = 'ru';
    const a = Math.abs(Math.atan2(el[0] - sh[0], el[1] - sh[1]) / D), hi = Math.hypot(wr[0] - hc[0], wr[1] - hc[1]) < hr * 1.15 && j.wr.z < q.headAt.z + 0.02, sauLung = mid > hip.z + 0.1 * q.k;
    if (hi) p.tayTrenDau = 1; if (!sauLung && !sau && (a < 72 || hi || (Math.abs(wr[0]) < 80 && wr[1] < 20 && wr[1] > -380))) truoc += k; else if (sau && mid < hip.z + (q.ngoi ? 0.03 : 0.16) * q.k && a < 72) truoc += k;
    p[t] = { P: { sh, el, wr, tuDo: !q.cham?.[s] && !hi }, k: TAY[tay] ? tay : 'tha' }; }
  // crossed arms: the puppet's forearms make an X with both fists in the air; drawn people fold them flat, hands resting on the other arm
  if (!ng && !q.lying && !q.cham?.L && !q.cham?.R) { const A = p.tg.P, B = p.tx.P, w = B.sh[0] - A.sh[0], s = Math.sign(w) || 1, W = Math.abs(w), bung = (P0) => P0.wr[1] > P0.sh[1] - 70 && P0.wr[1] < P0.sh[1] + 260 && Math.min(q.sides[g].wr.z, q.sides[x].wr.z) < hip.z + 0.1 * q.k;
    const cheo = (A.wr[0] - B.wr[0]) * s, kc = W > 40 && !sau && bung(A) && bung(B) ? (z => z * z * (3 - 2 * z))(clamp(cheo / 36)) : 0;
    if (kc > 0) { const a = lean * D, at = (o, dx, dy) => [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)], tron = (u0, v0) => [u0[0] + (v0[0] - u0[0]) * kc, u0[1] + (v0[1] - u0[1]) * kc];
      const ea = at(A.sh, -8 * s, 142), eb = at(B.sh, 8 * s, 142), wa = at(A.sh, w * 0.74, 112), wb = at(B.sh, -w * 0.74, 128);
      A.el = tron(A.el, ea); A.wr = tron(A.wr, wa); B.el = tron(B.el, eb); B.wr = tron(B.wr, wb); if (kc > 0.5) { p.tg.k = p.tx.k = 'nam'; truoc = 'gx'; } } }
  p.truoc = truoc;
  for (const [s, t] of [[g, 'cg'], [x, 'cx']]) { const j = q.sides[s]; p[t] = { P: { hp: P(j.hp), kn: P(j.kn), an: P(j.an) }, f: q.lying ? clamp(Math.atan2(-(j.toe.y - j.an.y), (j.toe.x - j.an.x) * fl) / D, -100, 100) : clamp(j.pitch, -80, 70) }; }
  if (ng) { const gk = p.cg.P, up = Math.abs(Math.atan2(gk.kn[0] - gk.hp[0], gk.kn[1] - gk.hp[1])) / D; if (up > 48) { p.dui = 1; p.xaTren = 1; } }
  // face
  const [ex, kh] = MAT_EXPR[F.expr] || MAT_EXPR.neutral; p.ex = ex; p.kh = { ...kh, lx: clamp(F.look[0], -1, 1) * fl * (latDau ? -1 : 1), ly: clamp(-F.look[1], -1, 1) };
  if (F.blink > 0.5 && !(kh.mat ? ['nham'].includes(kh.mat) : NHAM.includes(ex))) p.kh.mat = 'nham';
  if (F.talk > 0.06) p.kh.mieng = F.talk < 0.22 ? 'mim' : ['a', 'e', 'o', 'a', 'mim', 'e'][Math.floor(F.t * 9) % 6];
  return { ...ve(p), fl, v, vd, g, x, truoc, hi: p.tayTrenDau };
}
