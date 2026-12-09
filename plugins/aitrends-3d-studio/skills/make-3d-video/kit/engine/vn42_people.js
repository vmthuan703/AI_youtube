// engine/vn42_people.js — 4.2.0 (from the video "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?"): what a village summer leaves on a person.
// Outfit fields, read by specOf (ink37_people.js) for every role, roster or not:
//   top: 'tank'            áo ba lỗ / áo may ô: bare shoulders and arms
//   barefoot: true         chân đất, also under trousers. 4.3.0: a SHOT STATE, never a role default (roles wear dép: kids dép tổ ong,
//                          adults dép kẹp / quai hậu). wet ≥ 0.5 (lội ao, just out of the pond) is barefoot too, unless barefoot: false
//   wet: 0..1              soaked: dark wet patches, hair stuck in points, drops running off the hair, chin and hem (move with t)
//   mud: 0..1              lấm bùn: splashes on the shins and the lower shirt
//   marks5: 'L' | 'R'      five pale finger marks round that ankle (bare legs only)
//   welts: n               lằn roi: n red-pink lines across the calves
//   weed: 0..1             bèo tấm stuck on the shoulders, head and shins (pond things)
//   noBlink: true          never blinks (shots that ask for a blink still get none)
//   cold: true             no blush (the pond double)
//   faceless: true         no eyes, brows or mouth (a thing that has not grown a face yet)
//   maDa: 0..1             4.5.0 drowned (Tèo thành ma da): pale green-white skin (unless skin is set), soaked, wrinkled wrists and ankles,
//                          grey-green veins, dark rings under the eyes, never blinks, no blush. Close hands: ghostGrab({ free: true }) (long fingers, black nails)
//   scar: 'L' | 'R'        4.5.0 an old burn scar round that ankle (mẹ, tập 2: seeded in 15 and 40, seen in 59); bare legs or rolled trousers
const H = (i) => { const x = Math.sin(i * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, k) => a + (b - a) * k;
export const EXTRA_KEYS = ['cold', 'wet', 'mud', 'marks5', 'welts', 'weed', 'noBlink', 'faceless', 'barefoot', 'maDa', 'scar'];

const splat = (g, x, y, r, c, i) => { g.beginPath(); for (let k = 0; k <= 9; k++) { const a = k / 9 * Math.PI * 2, rr = r * (0.7 + 0.5 * H(i * 7 + k)); k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8) : g.moveTo(x + rr, y); } g.closePath(); g.fillStyle = c; g.fill(); };
const drop = (g, x, y, s, a = 1) => { g.save(); g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - s * 1.3); g.bezierCurveTo(x + s * 0.8, y + s * 0.1, x + s * 0.55, y + s, x, y + s); g.bezierCurveTo(x - s * 0.55, y + s, x - s * 0.8, y + s * 0.1, x, y - s * 1.3); g.fillStyle = '#d6eef6'; g.fill(); g.strokeStyle = '#3c7898'; g.lineWidth = Math.max(1, s * 0.22); g.stroke(); g.restore(); };
const across = (j, q, alongLeg) => { const a = alongLeg(j, q - 0.02), b = alongLeg(j, q + 0.02), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { p: alongLeg(j, q), nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l }; };

// tank top: the shirt is cut away round the arms and the neck, skin shows there
export function tankCloth(x, skin = '#f6eee0') {
  const { g, cloth, blob, thin } = x, poly = (pts) => { const q = pts.map(p => cloth(...p)); if (q.filter(p => p.n > 0).length < q.length * 0.5) return; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); blob(g, skin, thin * 1.2); };
  for (const s of [-1, 1]) poly([[0.52 * s, -0.08], [1.3 * s, -0.08], [1.3 * s, 0.46], [0.92 * s, 0.44], [0.7 * s, 0.3], [0.58 * s, 0.1]]);
  poly([[-0.4, -0.08], [0.4, -0.08], [0.34, 0.08], [0.18, 0.17], [0, 0.2], [-0.18, 0.17], [-0.34, 0.08]]);
}

export function extrasOf(o) {
  const out = {}, legs = [], body = [], head = [], arms = [];
  if (o.top === 'tank') { out.sleeve = 'none'; out.armhole = true; }
  if (o.barefoot || (+o.wet >= 0.5 && o.barefoot !== false)) { out.shoe = null; out.sandal = null; }
  if (o.noBlink) out.noBlink = true;
  if (o.faceless) out.faceless = true;
  if (o.cold) out.blush = false;   // the double: no warm cheeks
  const maDa = +o.maDa || 0, mud = +o.mud || 0, wet = Math.max(+o.wet || 0, maDa * 0.9), weed = +o.weed || 0;
  if (maDa) {
    out.noBlink = true; out.blush = false; if (!o.skin) out.skin = maDa >= 0.5 ? '#d3dfd7' : '#e2e6dc'; if (o.barefoot !== false) { out.shoe = null; out.sandal = null; }
    const wrink = (g, a, b, n, w, col) => { g.save(); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x0 = a.x + (b.x - a.x) * k, y0 = a.y + (b.y - a.y) * k; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (b.y - a.y) * 0.05, y0 - (b.x - a.x) * 0.05, x0 + (b.x - a.x) * 0.02, y0 + (b.y - a.y) * 0.02); g.stroke(); } g.restore(); };
    arms.push(({ g, pts, aw }) => { if (!pts?.length) return; g.save(); g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const c = pts[Math.floor(pts.length * (0.72 + i * 0.06))]; if (!c) continue; const r = aw * 0.26, sx = c.nx * r, sy = c.ny * r; g.strokeStyle = `rgba(90,120,104,${0.35 + 0.2 * maDa})`; g.lineWidth = Math.max(1, aw * 0.03); g.beginPath(); g.moveTo(c.x - sx, c.y - sy); g.quadraticCurveTo(c.x + sy * 0.2, c.y - sx * 0.2, c.x + sx, c.y + sy); g.stroke(); }
      const a = pts[Math.floor(pts.length * 0.3)], b = pts[Math.floor(pts.length * 0.8)]; if (a && b) { g.strokeStyle = `rgba(80,110,120,${0.25 * maDa})`; g.lineWidth = Math.max(1, aw * 0.025); g.beginPath(); g.moveTo(a.x, a.y); g.bezierCurveTo(a.x + a.nx * aw * 0.08, a.y + a.ny * aw * 0.08, b.x - b.nx * aw * 0.08, b.y - b.ny * aw * 0.08, b.x, b.y); g.stroke(); }
      g.restore(); });
    legs.push(({ g, j, alongLeg, lw }) => { g.save(); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const { p, nx, ny } = across(j, 1.78 + i * 0.05, alongLeg), w = lw * 0.3; g.strokeStyle = `rgba(90,120,104,${0.35 + 0.2 * maDa})`; g.lineWidth = Math.max(1, lw * 0.035); g.beginPath(); g.moveTo(p.x - nx * w, p.y - ny * w); g.quadraticCurveTo(p.x, p.y + lw * 0.03, p.x + nx * w, p.y + ny * w); g.stroke(); }
      const a = across(j, 1.3, alongLeg).p, b = across(j, 1.7, alongLeg).p; g.strokeStyle = `rgba(80,110,120,${0.25 * maDa})`; g.lineWidth = Math.max(1, lw * 0.03); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + lw * 0.08, (a.y + b.y) / 2, b.x, b.y); g.stroke(); g.restore(); });
    head.push((g, c) => { const { hpt, R } = c; for (const lon of [-22, 22]) { const p = hpt(lon, -6, 1.0); if (p.n < 0.2) continue; g.save(); const gr = g.createRadialGradient(p.x, p.y + R * 0.05, 0, p.x, p.y + R * 0.05, R * 0.22); gr.addColorStop(0, `rgba(40,62,56,${0.42 * maDa})`); gr.addColorStop(1, 'rgba(40,62,56,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(p.x, p.y + R * 0.05, R * 0.22, R * 0.15, 0, 0, 7); g.fill(); g.restore(); } });
    void wrink;
  }
  if (o.scar) legs.push(({ g, j, side, alongLeg, lw }) => { if (side !== o.scar) return; const { p, nx, ny } = across(j, 1.84, alongLeg), w = lw * 0.42; g.save();
    g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2, rr = 1 + 0.25 * Math.sin(k * 2.7) + 0.12 * Math.sin(k * 5.1), x = p.x + (Math.cos(a) * nx * w + Math.sin(a) * ny * w * 0.55) * rr, y = p.y + (Math.cos(a) * ny * w - Math.sin(a) * nx * w * 0.55) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
    g.fillStyle = 'rgba(176,104,92,.55)'; g.fill(); g.strokeStyle = 'rgba(120,64,56,.55)'; g.lineWidth = Math.max(1, lw * 0.03); g.stroke();
    g.beginPath(); g.ellipse(p.x + nx * w * 0.15, p.y + ny * w * 0.15, w * 0.35, w * 0.18, Math.atan2(ny, nx), 0, 7); g.fillStyle = 'rgba(236,200,184,.6)'; g.fill(); g.restore(); });
  if (mud) {
    legs.push(({ g, j, alongLeg, lw, side }) => { const n = Math.round(4 + mud * 7), s0 = side === 'L' ? 3 : 17; for (let i = 0; i < n; i++) { const q = 1.35 + H(s0 + i) * 0.6, { p, nx, ny } = across(j, q, alongLeg), u = (H(s0 + i + 40) - 0.5) * lw * 0.5; splat(g, p.x + nx * u, p.y + ny * u, lw * (0.1 + 0.14 * H(i + s0 + 9)) * (0.6 + mud * 0.6), 'rgba(96,72,44,.88)', i + s0); } });
    body.push(({ g, cloth, px }) => { const n = Math.round(3 + mud * 8); for (let i = 0; i < n; i++) { const p = cloth((H(i + 70) - 0.5) * 2.4, 0.7 + H(i + 90) * 0.45); if (p.n < 0.15) continue; splat(g, p.x, p.y, 0.022 * px * (0.6 + H(i + 5)), 'rgba(96,72,44,.8)', i + 30); } });
  }
  if (wet) {
    body.push(({ g, cloth, px, t }) => { g.save(); g.filter = `blur(${Math.max(1, 0.02 * px)}px)`; g.globalAlpha = 0.13 * wet; for (let i = 0; i < 4; i++) { const p = cloth((H(i + 200) - 0.5) * 1.6, 0.25 + H(i + 210) * 0.8); if (p.n < 0.1) continue; g.beginPath(); g.ellipse(p.x, p.y, 0.1 * px * (0.7 + H(i + 220) * 0.6), 0.13 * px, 0, 0, 7); g.fillStyle = '#1d3550'; g.fill(); } g.restore();
      for (let i = 0; i < 3; i++) { const p = cloth(-0.5 + i * 0.5, 1.1), k = ((t || 0) * 0.9 + H(i + 300)) % 1; if (p.n < 0.1) continue; drop(g, p.x, p.y + k * 0.09 * px, 0.009 * px, wet * (1 - k)); } });
    head.push((g, c) => { const { hpt, R, t } = c;
      for (let i = 0; i < 3; i++) { const lon = [-40, 10, 55][i], b = hpt(lon, -28, 1.02), k = (((t || 0) * 1.1) + H(i + 500)) % 1; if (b.n < 0.05) continue; drop(g, b.x, b.y + k * R * 1.3, R * 0.06, wet * (1 - k * 0.8)); } });
    out.wetK = wet;
  }
  if (o.marks5) legs.push(({ g, j, side, alongLeg, lw, iw }) => { if (side !== o.marks5) return; for (let i = 0; i < 5; i++) { const q = 1.7 + i * 0.045, { p, nx, ny } = across(j, q, alongLeg), w = lw * 0.36, sl = (i - 2) * 0.05 * lw; const a = { x: p.x - nx * w, y: p.y - ny * w + sl }, b = { x: p.x + nx * w * 0.8, y: p.y + ny * w * 0.8 - sl };
    g.lineCap = 'round'; g.strokeStyle = 'rgba(120,150,150,.55)'; g.lineWidth = lw * 0.085 + iw; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.strokeStyle = '#fbfdfb'; g.lineWidth = lw * 0.085; g.stroke(); } });
  if (o.welts) legs.push(({ g, j, alongLeg, lw, side }) => { const n = +o.welts || 2; for (let i = 0; i < n; i++) { const q = 1.25 + i * (0.4 / n) + (side === 'L' ? 0.05 : 0), { p, nx, ny } = across(j, q, alongLeg), w = lw * 0.34, sl = lw * 0.12; g.lineCap = 'round'; g.strokeStyle = '#d86a64'; g.lineWidth = lw * 0.07; g.beginPath(); g.moveTo(p.x - nx * w, p.y - ny * w - sl); g.lineTo(p.x + nx * w, p.y + ny * w + sl); g.stroke(); g.strokeStyle = 'rgba(255,210,200,.7)'; g.lineWidth = lw * 0.025; g.stroke(); } });
  if (weed) {
    const leaf = (g, x, y, r, i) => { g.beginPath(); g.ellipse(x, y, r, r * 0.72, H(i) * 3, 0, 7); g.fillStyle = H(i + 3) > 0.5 ? '#8cbf3e' : '#6fa232'; g.fill(); g.strokeStyle = '#2f4a1c'; g.lineWidth = Math.max(1, r * 0.25); g.stroke(); };
    body.push(({ g, cloth, px }) => { const n = Math.round(6 + weed * 14); for (let i = 0; i < n; i++) { const p = cloth((H(i + 600) - 0.5) * 2.6, H(i + 620) * 0.6); if (p.n < 0.1) continue; leaf(g, p.x, p.y, 0.012 * px, i + 600); } });
    head.push((g, c) => { const { hpt, R } = c; for (let i = 0; i < Math.round(4 + weed * 8); i++) { const p = hpt((H(i + 700) - 0.5) * 220, 30 + H(i + 710) * 50, 1.1); if (p.n < 0.1) continue; leaf(g, p.x, p.y, R * 0.07, i + 700); } });
    legs.push(({ g, j, alongLeg, lw, side }) => { for (let i = 0; i < Math.round(3 + weed * 5); i++) { const s0 = side === 'L' ? 800 : 850, { p, nx, ny } = across(j, 1.3 + H(i + s0) * 0.65, alongLeg), u = (H(i + s0 + 20) - 0.5) * lw * 0.6; leaf(g, p.x + nx * u, p.y + ny * u, lw * 0.09, i + s0); } });
  }
  const run = (list) => (list.length ? (...a) => list.forEach(f => f(...a)) : null);
  const L = run(legs), B = run(body), He = run(head), A = run(arms);
  if (L) out.legDeco = L; if (B) out.bodyFx = B; if (He) out.headFx = He; if (A) out.armDeco = A;
  return out;
}
// wet cloth reads darker
export const wetTone = (c, k) => { const n = parseInt(String(c).slice(1), 16); if (Number.isNaN(n)) return c; const f = 1 - 0.18 * k; return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); };
