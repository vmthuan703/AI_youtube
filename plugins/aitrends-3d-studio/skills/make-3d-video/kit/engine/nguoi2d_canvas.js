// engine/nguoi2d_canvas.js — 5.0.0: paints the SVG strings of nguoi2d_rig.js on a canvas, synchronously, so any video frame can be drawn first.
// Only what the rig writes is supported: g, path, ellipse, circle, rect, clipPath, mask (white sheet with black holes, or one white shape),
// linearGradient, the blush blur (#teoMo).
import { GIO } from './nguoi2d_song.js';
const TAG = /<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, ATT = /([\w:-]+)="([^"]*)"/g;
function parse(svg) {
  const root = { n: 'g', a: {}, c: [] }, st = [root]; let m; TAG.lastIndex = 0;
  while ((m = TAG.exec(svg))) { if (m[1]) { st.pop(); continue; } const a = {}; let q; ATT.lastIndex = 0; while ((q = ATT.exec(m[3]))) a[q[1]] = q[2]; const e = { n: m[2], a, c: [] }; st[st.length - 1].c.push(e); if (!m[4]) st.push(e); }
  return root;
}
const num = (v, d = 0) => (v == null ? d : +v), ref = (v) => (v ? v.slice(5, -1) : null);
function shape(e) {
  const a = e.a, p = e.n === 'path' ? new Path2D(a.d) : new Path2D();
  if (e.n === 'ellipse') p.ellipse(num(a.cx), num(a.cy), num(a.rx), num(a.ry), 0, 0, 7); else if (e.n === 'circle') p.arc(num(a.cx), num(a.cy), num(a.r), 0, 7);
  else if (e.n === 'rect') { const r = num(a.rx); r ? p.roundRect(num(a.x), num(a.y), num(a.width), num(a.height), r) : p.rect(num(a.x), num(a.y), num(a.width), num(a.height)); }
  return p;
}
function xform(g, s) { for (const m of s.matchAll(/(\w+)\(([^)]*)\)/g)) { const v = m[2].split(/[\s,]+/).map(Number); if (m[1] === 'translate') g.translate(v[0], v[1] || 0); else if (m[1] === 'rotate') g.rotate(v[0] * Math.PI / 180); else if (m[1] === 'scale') g.scale(v[0], v[1] ?? v[0]); else if (m[1] === 'skewY') g.transform(1, Math.tan(v[0] * Math.PI / 180), 0, 1, 0, 0); } }
const pool = [];
const spare = (i, w, h) => { const c = pool[i] ??= document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } return c.getContext('2d'); };
// the violet forehead of a frightened face is drawn over its own rect (objectBoundingBox gradient)
const TIM = { y1: 0, y2: 1, stops: [[0.25, '#4b2b93', ''], [1, '#8f74cf', '00']] };
export function paint(g0, svg, mau = null) {   // mau(hex) → hex: changes every flat colour on the way in (nguoi2d.js bu)
  const defs = {}, W = g0.canvas.width, H = g0.canvas.height;
  const color = (g, v, e) => { if (!v?.startsWith('url(')) return mau ? mau(v) : v; const id = ref(v); if (id === 'teoTim') { const y = num(e.a.y), h = num(e.a.height), gr = g.createLinearGradient(0, y, 0, y + h); TIM.stops.forEach(([o, c, a]) => gr.addColorStop(o, (mau ? mau(c) : c) + a)); return gr; }
    const d = defs[id]; if (!d) return '#000'; const gr = g.createLinearGradient(num(d.a.x1), num(d.a.y1), num(d.a.x2), num(d.a.y2)); for (const s of d.c) gr.addColorStop(num(s.a.offset), color(g, s.a['stop-color'], s)); return gr; };
  const clip = (g, id) => { const d = defs[id]; if (!d) return; const p = new Path2D(); for (const c of d.c) p.addPath(shape(c)); g.clip(p); };
  const one = (g, e, lv) => {
    const a = e.a, has = a.transform || a['clip-path'] || a.opacity || a.filter; if (has) g.save();
    if (a.transform) xform(g, a.transform);
    // 5.6.0: a drawn head (crown, two sides, chin) in canvas pixels, for the frame check of motion QC
    if (a['data-dau'] && GIO.t != null && g.globalAlpha > 0.3) { const m = g.getTransform(), P = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], h = +a['data-dau'], r = h > 200 ? 150 : 96; GIO.dau.push({ ten: a['data-ten'], w: W, h: H, dinh: P(0, -h), trai: P(-r, -40), phai: P(r, -40), cam: P(0, 106), giua: P(0, 0) }); }
    if (a['clip-path']) clip(g, ref(a['clip-path'])); if (a.opacity) g.globalAlpha *= +a.opacity;
    if (a.filter) { const t = g.getTransform(); g.filter = `blur(${(3.2 * Math.hypot(t.a, t.b)).toFixed(2)}px)`; }
    if (e.n === 'g') list(g, e.c, lv); else { const p = shape(e), f = a.fill ?? '#000'; if (f !== 'none') { g.fillStyle = color(g, f, e); g.fill(p); }
      if (a.stroke && a.stroke !== 'none') { g.strokeStyle = color(g, a.stroke, e); g.lineWidth = num(a['stroke-width'], 1); g.lineCap = a['stroke-linecap'] || 'butt'; g.lineJoin = a['stroke-linejoin'] || 'miter'; g.stroke(p); } }
    if (has) g.restore();
  };
  // neighbours that share one mask go to a spare canvas together, get the holes cut, then land on the picture
  const list = (g, cs, lv) => { for (let i = 0; i < cs.length; i++) { const e = cs[i]; if (e.n === 'clipPath' || e.n === 'mask' || e.n === 'linearGradient') { defs[e.a.id] = e; continue; }
    const id = ref(e.a.mask); if (!id || !defs[id]) { one(g, e, lv); continue; }
    let j = i; while (j + 1 < cs.length && cs[j + 1].a.mask === e.a.mask) j++;
    for (const c of defs[id].c) if (c.n === 'clipPath') defs[c.a.id] = c;
    const s = spare(lv, W, H), T = g.getTransform(); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.setTransform(T);
    for (let q = i; q <= j; q++) one(s, { ...cs[q], a: { ...cs[q].a, mask: null } }, lv + 1);
    const sh = defs[id].c.filter(c => c.n !== 'clipPath'), holes = sh[0]?.n === 'rect';
    if (holes) { s.globalCompositeOperation = 'destination-out'; for (const c of sh.slice(1)) one(s, c, lv + 1); }
    else { s.globalCompositeOperation = 'destination-in'; const m = spare(lv + 4, W, H); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H); m.setTransform(T); for (const c of sh) one(m, c, lv + 1); s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(m.canvas, 0, 0); }
    s.globalCompositeOperation = 'source-over'; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.canvas, 0, 0, W, H, 0, 0, W, H); g.restore(); i = j; } };
  list(g0, parse(svg).c, 0);
}
