// engine/khoi2d.js — 4.9 (approved 2026-12-12, proposal P5) angular, planar 2D drawing (khối góc cạnh): faceted shapes, a thick ink outline that is heavier on the
// shadow side, 2–3 tone shading in clear plane shapes with softly blended edges, tapered inner lines, a cool bounce and a rim light.
// Notes: research/me-doa-thanh-su-that/HOC_NET_MIKO.md. Everything draws into a 1024² canvas.
//   handKhoi(o) -> canvas: the back of a hand resting (fingers up), wrist + sleeve at the bottom
//   7.1.0: no drawn faces or people here: a face in close-up is a 2.5D person (engine/nguoi25d, chen() in may25d.js)
const INK = '#16121e';
const cv = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c; };
const poly = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const off = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
// a filled shape with the ink outline: a heavier shadow-side line comes from an offset copy of the shape behind it
function outl(g, P, o = {}) { const w = o.w ?? 9, d = o.drop ?? [4, 5]; g.save(); g.lineJoin = 'round'; g.fillStyle = INK; poly(g, off(P, d[0], d[1])); g.fill(); g.strokeStyle = INK; g.lineWidth = w * 2; poly(g, off(P, d[0] * 0.5, d[1] * 0.5)); g.stroke(); poly(g, P); g.stroke(); g.restore(); }
function part(g, P, fill, o = {}) { const w = o.w ?? 9, d = o.drop ?? [4, 5];
  g.save(); g.lineJoin = 'round'; g.fillStyle = INK; poly(g, off(P, d[0], d[1])); g.fill(); g.strokeStyle = INK; g.lineWidth = w * 2; poly(g, off(P, d[0] * 0.5, d[1] * 0.5)); g.stroke(); poly(g, P); g.stroke(); g.restore();
  g.fillStyle = fill; poly(g, P); g.fill(); }
// shade inside a shape: clip to it, draw plane polygons, soft edge (the blend)
function shade(g, clipP, planes, blur = 5) { g.save(); poly(g, clipP); g.clip(); g.filter = `blur(${blur}px)`; for (const [P, c, a = 1] of planes) { g.globalAlpha = a; g.fillStyle = c; poly(g, P); g.fill(); } g.restore(); }
// a tapered stroke: width w in the middle, sharp ends
function taper(g, pts, w, c = INK) { const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) { const [x, y] = pts[i], [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n - 1, i + 1)], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, u = i / (n - 1), k = w * Math.sin(Math.PI * u) ** 0.7 / 2;
    L.push([x - dy / l * k, y + dx / l * k]); R.push([x + dy / l * k, y - dx / l * k]); }
  g.fillStyle = c; poly(g, [...L, ...R.reverse()]); g.fill(); }
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ------------------------------------------------------------------ the hand (back of the hand, fingers together, slightly curved over a head)
// a finger: 3 segments, each a tapered box; joints are corners. base = [x, y], dir angle (0 = up), lengths, width
function finger(base, ang, L, w, bend = 0.08) { let [x, y] = base, a = ang; const joints = [[x, y]]; L.forEach((l, i) => { x += Math.sin(a) * l; y -= Math.cos(a) * l; joints.push([x, y]); a += bend * (i + 1) * Math.sign(ang || 1) * 0.3; });
  const left = [], right = []; joints.forEach(([jx, jy], i) => { const k = i < joints.length - 1 ? i : i - 1, [ax, ay] = joints[k], [bx, by] = joints[k + 1], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), ww = w * (1 - i * 0.07) / 2;
    left.push([jx - dy / l * ww, jy + dx / l * ww]); right.push([jx + dy / l * ww, jy - dx / l * ww]); });
  const [tx, ty] = joints[joints.length - 1], [px, py] = joints[joints.length - 2], dl = Math.hypot(tx - px, ty - py), ux = (tx - px) / dl, uy = (ty - py) / dl, tw = w * 0.72 / 2;
  const tip = [[tx - uy * -tw + ux * w * 0.18, ty + ux * -tw * -1 + uy * w * 0.18], [tx + ux * w * 0.32, ty + uy * w * 0.32]];   // squared-off tip with a small bevel
  return { P: [...left, [tx + ux * w * 0.25 - uy * tw * 0.6, ty + uy * w * 0.25 + ux * tw * 0.6], [tx + ux * w * 0.33, ty + uy * w * 0.33], [tx + ux * w * 0.25 + uy * tw * 0.6, ty + uy * w * 0.25 - ux * tw * 0.6], ...right.reverse()], joints, w, tip };
}
export function handKhoi(o = {}) {
  const skin = o.skin || '#f0c6a4', mid = o.mid || '#d89c80', shadow = o.shadow || '#9c6a74', cool = o.cool || '#8a7aa8', rim = o.rim || '#fff0e0', sleeve = o.sleeve || '#4e6090';
  const c = cv(), g = c.getContext('2d');
  const tog = o.pose === 'vuot', F = tog   // vuot: fingers together, a little fanned, stroking hair
    ? [finger([420, 540], -0.07, [112, 70, 50], 70), finger([486, 524], -0.02, [124, 78, 54], 70), finger([552, 530], 0.03, [116, 72, 50], 68), finger([614, 552], 0.08, [90, 58, 42], 60)]
    : [finger([412, 540], -0.1, [112, 70, 50], 66), finger([492, 524], -0.02, [124, 78, 54], 68), finger([570, 530], 0.06, [116, 72, 50], 64), finger([640, 556], 0.15, [88, 56, 42], 56)];
  const back = [[430, 905], [416, 780], [388, 650], [380, 560], [420, 528], [452, 520], [492, 506], [532, 510], [572, 512], [612, 528], [652, 545], [680, 590], [676, 700], [640, 800], [612, 905]];
  const thumb = tog ? [[430, 800], [388, 742], [356, 680], [344, 620], [356, 600], [380, 604], [396, 650], [420, 690], [440, 700]] : [[430, 800], [372, 742], [318, 690], [292, 636], [300, 612], [330, 606], [362, 640], [404, 670], [440, 690]];
  // sleeve first (behind the wrist)
  const sl = [[360, 1030], [384, 880], [666, 880], [700, 1030]];
  part(g, sl, sleeve, { w: 10 }); shade(g, sl, [[[[560, 880], [700, 880], [720, 1030], [600, 1030]], INK, 0.35]], 8);
  // fingers (far ones first), thumb, back of the hand: outlines of all, then fills
  for (const f of F) outl(g, f.P, { w: 8, drop: [3, 4] }); outl(g, thumb, { w: 8, drop: [3, 4] }); outl(g, back, { w: 9, drop: [4, 5] });   // one joined outline
  g.fillStyle = skin; for (const P of [...F.map(f => f.P), thumb, back]) { poly(g, P); g.fill(); }
  // planes: the far (right) side of the hand turns away → a dark side plane; each finger has a shadow side; the knuckle ridge catches light
  shade(g, back, [[[[600, 520], [700, 560], [700, 905], [585, 905], [620, 760], [628, 640]], shadow, 0.85], [[[380, 560], [440, 530], [470, 905], [400, 905]], mid, 0.5], [[[640, 760], [700, 700], [700, 905], [600, 905]], cool, 0.5]], 6);
  shade(g, back, [[[[430, 540], [640, 540], [655, 580], [440, 585]], rim, 0.35]], 10);   // light along the knuckle ridge
  for (const f of F) { const j = f.joints, side = f.P.slice(f.P.length - 4);   // shadow on each finger's right side + darker under each joint
    shade(g, f.P, [[[j[0], j[3], [j[3][0] + f.w * 0.5, j[3][1]], [j[0][0] + f.w * 0.5, j[0][1]]], shadow, 0.6], [[lerp(j[0], j[1], 0.9), lerp(j[1], j[2], 0.1), [lerp(j[1], j[2], 0.1)[0] + f.w, lerp(j[1], j[2], 0.1)[1]], [lerp(j[0], j[1], 0.9)[0] + f.w, lerp(j[0], j[1], 0.9)[1]]], mid, 0.5]], 4); }
  shade(g, thumb, [[[[300, 640], [380, 660], [440, 720], [430, 800], [372, 742]], shadow, 0.6]], 5);
  // inner lines: few, tapered, at the main joints only
  for (const f of F) { const j = f.joints;
    for (const [q, k] of [[j[1], 0.5], [j[2], 0.38]]) { const [x, y] = q; taper(g, [[x - f.w * k / 2, y + 4], [x, y + 7], [x + f.w * k / 2, y + 4]], 3.5, '#8a5a50'); taper(g, [[x - f.w * k / 3, y + 15], [x, y + 17], [x + f.w * k / 3, y + 15]], 2.5, '#8a5a50'); }
    const [x0, y0] = j[0]; taper(g, [[x0 - f.w * 0.2, y0 + 8], [x0, y0 + 11], [x0 + f.w * 0.2, y0 + 8]], 3.5, '#8a5a50'); }   // knuckle
  for (const x of (tog ? [453, 519, 583] : [452, 532, 606])) taper(g, [[x, 560], [x + 2, 520], [x + 3, 492]], 6);   // gaps between the fingers where they leave the hand
  taper(g, [[420, 690], [450, 730], [468, 790]], 5); taper(g, [[470, 880], [540, 892], [610, 884]], 5);   // thumb web, wrist crease
  for (const f of F) { const n = f.P.length, [tx, ty] = f.joints[3], [px, py] = f.joints[2], a = Math.atan2(tx - px, -(ty - py)), nl = f.w * 0.5, nw = f.w * 0.46;   // nails: flat angular plates
    g.save(); g.translate(tx, ty); g.rotate(a); g.fillStyle = '#f6dccc'; poly(g, [[-nw / 2, nl * 0.2], [-nw / 2, -nl * 0.5], [-nw * 0.3, -nl * 0.72], [nw * 0.3, -nl * 0.72], [nw / 2, -nl * 0.5], [nw / 2, nl * 0.2]]); g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; poly(g, [[-nw * 0.3, -nl * 0.5], [-nw * 0.12, -nl * 0.6], [-nw * 0.18, -nl * 0.05]]); g.fill(); g.restore(); }
  return c;
}

const chaikin = (P, n = 2) => { for (let k = 0; k < n; k++) { const Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }); P = Q; } return P; };
export { part, shade, poly, outl, taper, chaikin, off, INK };
