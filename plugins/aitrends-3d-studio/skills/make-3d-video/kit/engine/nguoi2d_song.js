// engine/nguoi2d_song.js — 5.6.0: drawn people are alive by default. A hand-made drawing (a `the()` card of engine/the2d.js, or a kind:'2d' shot)
// used to stand still unless its author remembered to pass tho / dau / blink (me-doa-3 trial: 4 of 9 drawings looked frozen). Now the player tells
// the pen which moment it is (datGio) and ve / veKhung / veNam / dau add breath, a little head sway, blinks and a wandering look by themselves.
//   off for one person: nin: 'the reason' (a body, a statue, holding the breath) on the same object you pass to ve / veKhung / veNam; kh: { nin } for dau()
//   no blink only:      nv.noBlink (NVS.kia: the other child never blinks until the story says so; close the eyes yourself with kh: { mat: 'nham' })
// Puppets (nguoi2d.js) have their own breath and blink: GIO.t is null while they are painted, and nothing here changes them.
export const GIO = { t: null, hat: 0, dau: [], nin: [] };
export function datGio(t, hat = 0) { GIO.t = t; GIO.hat = hat; GIO.dau = []; GIO.nin = []; }
export function tatGio() { GIO.t = null; }
const so = (s) => { let h = 7; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
const seed = (nv) => (so(nv?.ten) + GIO.hat) % 97;
export const hatCua = (s) => so(s);
const MO = new Set(['cham', 'so', 'soc', 'meu', 'tuc', 'nghi', 'khinh', 'nguong', 'thuong']);   // eyes that are open, so a blink reads
const coNin = (r) => { const s = String(r === true ? '' : r).trim(); if (!GIO.nin.includes(s)) GIO.nin.push(s); return true; };
/** breath and head sway of a body. co = 0: hands are placed by the caller, so the trunk must not move under them */
export function nhipThan(p, nv, co = 1) {
  if (GIO.t == null || p._nhip) return p; if (p.nin) { coNin(p.nin); return { ...p, _nhip: 1, kh: { ...(p.kh || {}), nin: p.nin } }; }
  const t = GIO.t, e = seed(nv) * 0.37, tho = p.tho ?? Math.sin(t * 1.7 + e) * 2.2;
  return { ...p, _nhip: 1, tho, lean: co && p.tho == null && p.lean != null ? p.lean + tho * 0.4 : p.lean, dau: (p.dau || 0) + (p.tho == null ? 1.5 : 0.6) * Math.sin(t * 0.9 + e * 1.7) };
}
/** blink and look of a face. mat0 = the eyes of the named expression */
export function nhipMat(kh, nv, mat0) {
  if (GIO.t == null) return kh; if (kh?.nin) { coNin(kh.nin); return kh; }
  const t = GIO.t, n = seed(nv), mat = kh?.mat || mat0, o = { ...(kh || {}) }; if (!MO.has(mat)) return kh || {};
  const ky = 2.5 + (n % 5) * 0.33, u = (t + ky - 0.9 - (n % 7) * 0.12) % ky; if (!nv?.noBlink && u < 0.13) o.mat = 'nham';   // the first blink falls 0.9–1.6 s into the drawing
  if (o.lx == null && o.ly == null) { const i = Math.floor((t + n * 0.31) / 1.7), f = (t + n * 0.31) / 1.7 - i, L = [0, 0.5, 0.1, -0.5, 0.2, -0.2], k = Math.min(1, f / 0.1); o.lx = L[(i + n) % 6] + (L[(i + n + 1) % 6] - L[(i + n) % 6]) * k; }
  return o;
}
