// engine/tay2d.js — 4.9 (approved 2026-12-12, proposal P5) a realistic hand drawn in the thick-line, soft-shaded 2D look (viền dày + bóng chuyển mềm + viền sáng),
// painted on a canvas that becomes a card inside a 3D shot (so the set's light, fog, depth of field and the style's grade fall on it too).
// handCanvas(o) -> canvas (1024²). Hand points UP (fingers at the top), back of the hand toward the viewer, wrist + sleeve at the bottom.
//   o.side 'L'|'R' (which hand: R = thumb on the left in this view), o.skin, o.shade, o.rim, o.ink, o.sleeve, o.curl 0..1 (fingers bend away), o.spread
// handCard(st, o) -> mesh (+ registered as a pen-person card so the paint filter keeps its lines crisp)
import * as THREE from 'three';

const deg = Math.PI / 180;
function fingerPts(base, ang, lens, curl) {   // a finger as a polyline: each joint bends a bit more and foreshortens (it rests on a round head)
  const pts = [base]; let [x, y] = base, a = ang;
  lens.forEach((L, i) => { const f = 1 - curl * (0.12 + i * 0.16); x += Math.sin(a) * L * f; y -= Math.cos(a) * L * f; a += (i === 0 ? 2 : 4) * deg * Math.sign(ang || 1) * 0.5; pts.push([x, y]); });
  return pts;
}
function layout(o) {
  const c = o.curl ?? 0.3, s = o.spread ?? 0.4;
  // proportions after real hands: middle finger ≈ the length of the back of the hand; phalanx ratio ≈ 1 : 0.63 : 0.45 (THAM_KHAO §1)
  const F = [
    { b: [418, 548], a: -9 * s, L: [118, 74, 52], w: 60 },    // index
    { b: [494, 530], a: -2 * s, L: [130, 82, 58], w: 63 },    // middle
    { b: [570, 536], a: 5 * s, L: [120, 76, 54], w: 60 },     // ring
    { b: [638, 562], a: 13 * s, L: [92, 58, 44], w: 52 },     // little
  ].map((f) => ({ ...f, p: fingerPts(f.b, f.a * deg, f.L, c) }));
  const thumb = { p: [[455, 790], [390, 720], [330, 648], [300, 590]], w: 60 };
  const back = [[440, 905], [425, 770], [392, 640], [392, 560], [440, 528], [520, 514], [600, 524], [660, 556], [676, 610], [652, 720], [610, 905]];
  return { F, thumb, back };
}
function drawParts(g, L, extra, color) {   // every part drawn with the same extra width: outline pass (ink, wide) then fill pass (skin)
  g.fillStyle = g.strokeStyle = color; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); L.back.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = extra * 2 + 1; g.fill(); if (extra) g.stroke();
  for (const f of [...L.F, L.thumb]) { g.lineWidth = f.w + extra * 2; g.beginPath(); f.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    if (f !== L.thumb) { const q = f.p, n = q.length; g.lineWidth = (f.w * 0.86) + extra * 2; g.beginPath(); g.moveTo(...q[n - 2]); g.lineTo(...q[n - 1]); g.stroke(); } }
}
function layer(fn) { const c = document.createElement('canvas'); c.width = c.height = 1024; fn(c.getContext('2d')); return c; }

export function handCanvas(o = {}) {
  const ink = o.ink || '#16121e', skin = o.skin || '#e6b48e', shade = o.shade || '#93563f', rim = o.rim || '#fff0dc', sleeve = o.sleeve || '#4a5878', OL = o.line ?? 16;
  const L = layout(o);
  const cv = layer((g) => {
    if (o.side === 'L') { g.translate(1024, 0); g.scale(-1, 1); }
    // sleeve (áo bà ba): wide cuff with folds, outlined, soft shade
    const sl = [[372, 1030], [392, 880], [658, 880], [690, 1030]];
    g.lineJoin = 'round'; g.fillStyle = sleeve; g.strokeStyle = ink; g.lineWidth = OL * 2;
    const slPath = () => { g.beginPath(); sl.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    // 1. outline of the hand (all parts widened, ink)
    drawParts(g, L, OL, ink);
    g.fillStyle = sleeve; g.strokeStyle = ink; g.lineWidth = OL * 2; slPath(); g.stroke(); slPath(); g.fill();
    // 2. the hand fill on its own layer, shaded there, then laid over the outline
    const mask = layer((m) => drawParts(m, L, 0, '#fff'));
    const hand = layer((h) => {
      h.drawImage(mask, 0, 0); h.globalCompositeOperation = 'source-in';
      const gr = h.createLinearGradient(300, 480, 720, 900); gr.addColorStop(0, skin); gr.addColorStop(0.55, skin); gr.addColorStop(1, shade); h.fillStyle = gr; h.fillRect(0, 0, 1024, 1024);
      h.globalCompositeOperation = 'source-atop';
      // form shadow: the far (right / lower) side of every part, soft-edged
      const band = layer((b) => { b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(mask, -22, -14); });
      h.save(); h.filter = 'blur(9px)'; h.globalAlpha = 0.75; h.drawImage(layer((b) => { b.drawImage(band, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = shade; b.fillRect(0, 0, 1024, 1024); }), 0, 0); h.restore();
      // shadow between the fingers where they meet the back of the hand
      h.save(); h.filter = 'blur(10px)'; h.fillStyle = shade; h.globalAlpha = 0.6; for (const x of [452, 532, 608]) { h.beginPath(); h.ellipse(x, 520, 12, 46, 0, 0, Math.PI * 2); h.fill(); } h.restore();
      // rim light on the near (upper-left) edge
      const rimB = layer((b) => { b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(mask, 7, 6); });
      h.save(); h.filter = 'blur(2px)'; h.globalAlpha = 0.55; h.drawImage(layer((b) => { b.drawImage(rimB, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rim; b.fillRect(0, 0, 1024, 1024); }), 0, 0); h.restore();
      // a soft sheen across the knuckles
      h.save(); h.filter = 'blur(18px)'; h.globalAlpha = 0.35; h.fillStyle = rim; h.beginPath(); h.ellipse(500, 600, 110, 50, -0.1, 0, Math.PI * 2); h.fill(); h.restore();
    });
    g.drawImage(hand, 0, 0);
    // 3. inner lines: finger separations, knuckle creases, nails, tendons, wrist
    g.strokeStyle = ink; g.lineCap = 'round';
    const line = (pts, w) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    for (const x of [456, 532, 604]) line([[x, 546], [x + 1, 505]], 6);
    g.save(); g.strokeStyle = shade; g.globalAlpha = 0.85;   // knuckle wrinkles on the back of each joint: 2–3 short soft lines across the finger
    for (const f of L.F) for (const [q, n, k] of [[f.p[1], 3, 0.36], [f.p[2], 2, 0.28]]) { const [x, y] = q;
      for (let j = 0; j < n; j++) { const yy = y + 4 + j * 9, hw = f.w * k * (1 - j * 0.15); g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - hw, yy + 2); g.quadraticCurveTo(x, yy - 3, x + hw, yy + 2); g.stroke(); } }
    for (const f of L.F) { const [x, y] = f.p[0]; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y + 8, f.w * 0.22, 7, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }   // knuckle bumps
    g.restore();
    for (const f of [...L.F, L.thumb]) { const q = f.p, n = q.length, [x1, y1] = q[n - 2], [x2, y2] = q[n - 1], a = Math.atan2(x2 - x1, -(y2 - y1)), nl = f.w * 0.62, nw = f.w * 0.5;   // nail on the last segment
      g.save(); g.translate(x2 - Math.sin(a) * nl * 0.25, y2 + Math.cos(a) * nl * 0.25); g.rotate(a);
      g.fillStyle = '#f4d4c4'; g.beginPath(); g.moveTo(-nw / 2, nl / 2); g.lineTo(-nw / 2, -nl / 4); g.quadraticCurveTo(-nw / 2, -nl / 2, 0, -nl / 2); g.quadraticCurveTo(nw / 2, -nl / 2, nw / 2, -nl / 4); g.lineTo(nw / 2, nl / 2); g.closePath(); g.fill(); g.lineWidth = 3.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-nw * 0.18, -nl * 0.15, nw * 0.1, nl * 0.22, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.globalAlpha = 0.35; for (const [a, b] of [[[452, 560], [470, 760]], [[532, 548], [528, 770]], [[608, 560], [580, 770]]]) line([a, b], 4); g.globalAlpha = 1;   // tendons
    line([[455, 790], [470, 840]], 3.5);
    // sleeve folds + soft shade
    g.save(); slPath(); g.clip(); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(10,12,30,0.45)'; g.fillRect(560, 860, 200, 200); g.filter = 'none'; g.restore();
    g.globalAlpha = 0.6; line([[470, 900], [455, 1030]], 4); line([[590, 905], [610, 1030]], 4); g.globalAlpha = 1;
    g.lineWidth = OL; g.beginPath(); g.moveTo(392, 880); g.quadraticCurveTo(525, 905, 658, 880); g.stroke();
  });
  return cv;
}

export function handCard(st, o = {}) {
  const tex = new THREE.CanvasTexture(o.canvas || handCanvas(o)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const size = o.size ?? 0.26, geo = new THREE.PlaneGeometry(size, size);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, color: o.tint || '#ffffff', depthWrite: true, depthTest: o.depthTest ?? false, fog: false, side: THREE.DoubleSide, toneMapped: true }));
  m.renderOrder = 1000; st.add(m);
  const reg = () => { if (m.reg || !st.inkScene || !st.inkCards) return; const d = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, colorWrite: false, side: THREE.DoubleSide })); d.frustumCulled = false; st.inkScene.add(d); st.inkCards.push([m, d]); m.reg = 1; };   // depth card: fog/paint/edges treat the hand as near (like a pen person)
  reg(); m.onBeforeRender = reg;   // ink37 makes st.inkScene lazily, at render time
  if (o.shadow !== false) {   // soft contact shadow the hand throws on the hair, so the hand sits ON the head instead of floating
    const sc = document.createElement('canvas'); sc.width = sc.height = 1024; const g = sc.getContext('2d'), L = layout(o); g.filter = 'blur(22px)'; if (o.side === 'L') { g.translate(1024, 0); g.scale(-1, 1); } drawParts(g, L, 6, '#000');
    const st2 = new THREE.CanvasTexture(sc); const sh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: st2, transparent: true, opacity: o.shadowA ?? 0.55, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }));
    sh.renderOrder = 999; st.add(sh); m.shadow = sh; }
  m.place = (pos, quat, off) => { reg(); m.position.copy(pos); m.quaternion.copy(quat); if (m.shadow) { m.shadow.quaternion.copy(quat); m.shadow.position.copy(pos).add(off); } };
  return m;
}
