// engine/khoi2d.js — 4.9 (approved 2026-12-12, proposal P5) angular, planar 2D drawing (khối góc cạnh): faceted shapes, a thick ink outline that is heavier on the
// shadow side, 2–3 tone shading in clear plane shapes with softly blended edges, tapered inner lines, a cool bounce and a rim light.
// Notes: research/me-doa-thanh-su-that/HOC_NET_MIKO.md. Everything draws into a 1024² canvas.
//   handKhoi(o) -> canvas: the back of a hand resting (fingers up), wrist + sleeve at the bottom
//   tèo / mẹ busts: bustTeo(o), bustMe(o) -> canvas (3/4 view, facing right)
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

// ------------------------------------------------------------------ busts (3/4 view, facing right): head is a polygon of planes
function eye(g, x, y, w, h, o = {}) {   // angular almond, heavy upper lid with a corner, dark iris with a highlight
  const lid = [[x - w / 2, y + 2], [x - w * 0.25, y - h * 0.55], [x + w * 0.2, y - h * 0.6], [x + w / 2, y - h * 0.1]], low = [[x + w / 2, y - h * 0.1], [x + w * 0.1, y + h * 0.45], [x - w * 0.35, y + h * 0.35]];
  g.fillStyle = '#f4f0ec'; poly(g, [...lid, ...low.slice(1)]); g.fill();
  g.save(); poly(g, [...lid, ...low.slice(1)]); g.clip(); g.fillStyle = o.iris || '#3a2418'; g.beginPath(); g.ellipse(x + w * 0.05, y, h * 0.55, h * 0.62, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + w * 0.06, y, h * 0.28, h * 0.32, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(80,60,90,0.35)'; poly(g, [[x - w, y - h], [x + w, y - h], [x + w, y - h * 0.25], [x - w, y - h * 0.15]]); g.fill(); g.restore();   // lid shadow on the eyeball
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - w * 0.06, y - h * 0.22, h * 0.13, h * 0.16, 0, 0, Math.PI * 2); g.fill();
  taper(g, lid, o.lidW ?? 9); taper(g, low, 3.5);
}
// Chaikin: rounds a polygon's corners (Vietnamese face: a hint of planes, soft outline)
const chaikin = (P, n = 2) => { for (let k = 0; k < n; k++) { const Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }); P = Q; } return P; };
export { taper, INK };
function bust(o) {
  o = { ...o, head: chaikin(o.head, 2) };
  const c = cv(), g = c.getContext('2d'), S = o.skin, M = o.mid, D = o.shadow, CO = o.cool, RIM = o.rim || '#fff2e4';
  // shirt / body
  part(g, o.body, o.cloth, { w: 10 }); shade(g, o.body, o.bodyShade, 8);
  for (const L of o.folds || []) taper(g, L, 5);
  // neck
  part(g, o.neck, M, { w: 8 }); shade(g, o.neck, [[o.neckShadow, D, 0.8]], 5);
  // back hair (behind the head)
  if (o.hairBack) { part(g, o.hairBack, o.hair, { w: 9 }); shade(g, o.hairBack, [[o.hairBack, '#0c0a14', 0.35]], 6); }
  // ear + head
  part(g, o.ear, S, { w: 7 }); shade(g, o.ear, [[off(o.ear, 10, 6), D, 0.6]], 4);
  part(g, o.head, S, { w: 9, drop: [5, 6] });
  shade(g, o.head, o.planes.map(([P, k, a]) => [P, { m: M, d: D, c: CO, r: RIM }[k], a]), 6);
  // features
  for (const e of o.eyes) eye(g, ...e);
  for (const b of o.brows) taper(g, b, 11);
  taper(g, o.nose, 6); shade(g, o.head, [[o.noseShadow, M, 0.45]], 6);
  taper(g, o.mouth, 6); if (o.lip) taper(g, o.lip, 3);
  for (const L of o.lines || []) taper(g, L, 4);
  o.fx?.(g, { taper, INK, poly, S, D });
  // hair on top, in big pointed clumps, one light clump
  part(g, o.hairFront, o.hair, { w: 9, drop: [4, 5] });
  shade(g, o.hairFront, [[o.hairLight, '#4a4466', 0.9], [o.hairDark, '#06050a', 0.6]], 5);
  for (const L of o.hairLines || []) taper(g, L, 4, '#05040a');
  if (o.bun) { part(g, o.bun, o.hair, { w: 9 }); shade(g, o.bun, [[off(o.bun, 14, 10), '#06050a', 0.5]], 5); }
  return c;
}
export function bustTeo(o = {}) {
  return bust({ skin: '#f1cba8', mid: '#dca788', shadow: '#a8707a', cool: '#8a7aa8', hair: '#1c1826', cloth: '#9ab4c8',
    body: [[250, 1030], [300, 820], [400, 760], [500, 742], [640, 748], [760, 790], [830, 880], [860, 1030]],
    bodyShade: [[[[640, 748], [760, 790], [830, 880], [860, 1030], [650, 1030], [690, 860]], '#5e7a98', 0.8]], folds: [[[470, 800], [500, 880], [490, 960]], [[700, 840], [690, 930]]],
    neck: [[488, 610], [612, 640], [622, 770], [560, 800], [492, 770]], neckShadow: [[488, 610], [612, 640], [612, 700], [490, 690]],
    ear: [[420, 420], [446, 400], [470, 430], [468, 500], [446, 520], [424, 495]],
    head: [[392, 270], [470, 200], [580, 186], [668, 214], [722, 286], [740, 378], [728, 446], [742, 470], [716, 500], [704, 548], [684, 600], [640, 640], [576, 658], [516, 640], [466, 590], [436, 526], [404, 462], [382, 380]],
    planes: [[[[392, 270], [470, 200], [500, 640], [430, 520], [382, 380]], 'd', 0.75], [[[470, 220], [560, 210], [520, 470], [470, 560], [456, 580]], 'm', 0.6], [[[600, 560], [700, 548], [664, 604], [606, 648]], 'm', 0.5], [[[456, 560], [520, 600], [548, 660], [500, 632]], 'c', 0.5], [[[640, 220], [668, 214], [722, 286], [740, 378], [700, 300]], 'r', 0.5]],
    eyes: [[586, 408, 74, 36], [708, 402, 42, 30, { lidW: 7 }]], brows: [[[540, 352], [590, 334], [632, 340]], [[680, 336], [712, 332], [730, 342]]],
    nose: [[702, 470], [714, 494], [694, 505]], noseShadow: [[670, 496], [700, 500], [690, 516], [664, 512]], mouth: [[630, 566], [664, 560], [684, 566]], lip: [[640, 582], [664, 584]],
    hairFront: [[360, 360], [362, 260], [420, 180], [520, 136], [650, 146], [740, 200], [770, 286], [752, 340], [724, 300], [712, 352], [686, 300], [656, 356], [624, 296], [588, 350], [556, 292], [520, 352], [490, 300], [452, 380], [430, 420], [400, 440], [380, 420]],
    hairLight: [[470, 170], [590, 150], [640, 170], [560, 200], [480, 220]], hairDark: [[360, 360], [400, 300], [452, 380], [430, 420], [400, 440]], hairLines: [[[500, 160], [540, 240], [556, 292]], [[620, 160], [640, 230], [656, 300]]],
    ...o });
}
export function bustMe(o = {}) {
  return bust({ skin: '#ebbf9c', mid: '#d09a7c', shadow: '#9a6672', cool: '#86789e', hair: '#1a1622', cloth: '#6a5446',
    body: [[200, 1030], [250, 830], [380, 760], [500, 744], [650, 752], [790, 800], [870, 890], [900, 1030]],
    bodyShade: [[[[650, 752], [790, 800], [870, 890], [900, 1030], [680, 1030], [700, 860]], '#3e3028', 0.85]], folds: [[[560, 760], [600, 830], [640, 760]], [[430, 860], [460, 960]], [[740, 860], [730, 960]]],
    neck: [[500, 620], [616, 650], [630, 770], [570, 800], [502, 770]], neckShadow: [[500, 620], [616, 650], [616, 712], [500, 700]],
    ear: [[430, 418], [454, 398], [478, 430], [474, 500], [452, 520], [432, 494]],
    head: [[400, 260], [480, 196], [590, 182], [674, 214], [724, 290], [738, 380], [726, 452], [738, 476], [712, 508], [700, 572], [676, 630], [626, 670], [566, 684], [516, 660], [472, 600], [444, 530], [412, 462], [392, 372]],
    planes: [[[[400, 260], [480, 196], [512, 660], [440, 528], [392, 372]], 'd', 0.75], [[[480, 230], [566, 220], [528, 490], [480, 590], [468, 590]], 'm', 0.6], [[[612, 600], [694, 570], [660, 630], [606, 676]], 'm', 0.5], [[[468, 580], [530, 620], [556, 684], [512, 650]], 'c', 0.5], [[[650, 222], [674, 214], [724, 290], [738, 380], [700, 300]], 'r', 0.5]],
    eyes: [[590, 410, 70, 28], [708, 404, 40, 24, { lidW: 7 }]], brows: [[[544, 360], [596, 348], [636, 354]], [[684, 350], [714, 346], [730, 354]]],
    nose: [[706, 480], [718, 506], [698, 516]], noseShadow: [[672, 508], [702, 512], [692, 528], [666, 524]], mouth: [[628, 590], [664, 582], [688, 590]], lip: [[640, 606], [668, 608]],
    lines: [[[566, 440], [600, 448], [626, 440]], [[686, 436], [706, 440]], [[640, 530], [628, 568]]],   // tired lines under the eyes, nasolabial fold
    hairBack: [[380, 300], [440, 210], [560, 170], [600, 180], [470, 260], [430, 360], [410, 470], [380, 420]],
    hairFront: [[386, 330], [420, 230], [500, 176], [600, 160], [690, 186], [738, 250], [740, 300], [700, 262], [640, 230], [600, 228], [560, 240], [520, 262], [480, 300], [450, 360], [430, 430], [410, 410]],
    hairLight: [[500, 190], [600, 172], [650, 186], [580, 206], [510, 222]], hairDark: [[386, 330], [420, 260], [450, 360], [430, 430], [410, 410]], hairLines: [[[600, 166], [596, 228]], [[540, 186], [500, 260]], [[660, 196], [700, 262]]],
    bun: [[300, 300], [330, 240], [390, 216], [440, 236], [450, 300], [420, 350], [360, 360], [316, 340]],
    ...o });
}

// ------------------------------------------------------------------ 4.9 cận mặt vẽ tay: Tèo sợ / khóc / giận (cùng nét khối, mặt người Việt)
const TEO_EXPR = {
  so: { eyes: [[586, 404, 78, 52, { lidW: 8 }], [710, 398, 44, 42, { lidW: 6 }]], brows: [[[540, 340], [584, 312], [628, 316]], [[680, 316], [712, 314], [730, 330]]],
    mouth: [[640, 572], [660, 568], [676, 572]], fx: (g, k) => { g.fillStyle = '#3a1420'; k.poly(g, [[632, 560], [664, 552], [684, 562], [680, 596], [660, 606], [638, 596]]); g.fill(); g.lineWidth = 6; g.strokeStyle = k.INK; g.stroke();
      g.fillStyle = '#cfe8f6'; k.poly(g, [[410, 300], [426, 330], [418, 352], [400, 350], [394, 330]]); g.fill(); g.lineWidth = 4; g.stroke(); } },   // há miệng, mồ hôi lạnh
  khoc: { eyes: [], brows: [[[540, 344], [590, 318], [632, 330]], [[680, 322], [712, 320], [730, 334]]],
    mouth: [[630, 580], [664, 566], [690, 582]], fx: (g, k) => { k.taper(g, [[552, 412], [588, 424], [624, 412]], 9); k.taper(g, [[690, 406], [710, 416], [728, 406]], 7);
      g.fillStyle = '#3a1420'; k.poly(g, [[624, 590], [662, 566], [696, 590], [684, 616], [640, 616]]); g.fill(); g.lineWidth = 6; g.strokeStyle = k.INK; g.stroke();
      g.fillStyle = 'rgba(160,214,246,.85)'; for (const [x, w] of [[586, 22], [708, 14]]) { k.poly(g, [[x - w / 2, 428], [x + w / 2, 428], [x + w * 0.7, 560], [x, 600], [x - w * 0.7, 560]]); g.fill(); g.lineWidth = 3; g.strokeStyle = '#4a7fae'; g.stroke(); } } },   // nhắm tịt, nước mắt chảy dài
  gian: { eyes: [[588, 414, 74, 28, { lidW: 11 }], [710, 408, 42, 22, { lidW: 8 }]], brows: [[[536, 352], [590, 372], [636, 392]], [[684, 388], [712, 372], [732, 360]]],
    mouth: [[628, 578], [664, 574], [690, 580]], fx: (g, k) => { g.fillStyle = '#fff'; k.poly(g, [[628, 566], [690, 566], [686, 592], [632, 592]]); g.fill(); g.lineWidth = 6; g.strokeStyle = k.INK; g.stroke();
      k.taper(g, [[630, 579], [688, 579]], 3); for (const x of [646, 660, 674]) k.taper(g, [[x, 568], [x, 590]], 3);
      k.taper(g, [[600, 360], [612, 344]], 5); k.taper(g, [[618, 364], [626, 346]], 5); } },   // nghiến răng, mày chau, gân trán
};
export function bustTeoExpr(name, o = {}) { return bustTeo({ ...TEO_EXPR[name], ...o }); }
export { part, shade, poly, outl, eye, chaikin, off };
