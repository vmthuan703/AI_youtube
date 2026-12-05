// engine/vn42_pond.js — 4.2.0 pond things for "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?" (ma da: the drowned who pull the living down).
//   import { ghostHand } from '/engine/vn42_pond.js';
//   const h = ghostHand(st, { size: 0.55, skin: '#dfe7de' }); h.place(x, y, z);  each frame: h.update(t, { grip: 0..1, reach: 0..1, sway: 1 })
// The hand is drawn with the same pen as the people (ink line, two flat tones) on a card that faces the camera.
// It is white-grey and bloated, the fingers too long, the nails dark; the forearm fades into the murk below.
import * as THREE from 'three';

const INK = '#070b3e';
const lerp = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;

export function ghostHand(st, o = {}) {
  const W = 512, Hh = 896, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const size = o.size || 0.55, skin = o.skin || '#dce5dc', shade = o.shade || '#9fb3a5', nail = o.nail || '#4f5a48';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size * Hh / W), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.03, depthWrite: true, fog: o.fog ?? true, toneMapped: true }));
  mesh.userData.noDepth = true; mesh.renderOrder = 9; mesh.frustumCulled = false; st.scene.add(mesh);
  let last = null;
  const stroke = (g, pts, w, fill, dark) => { g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = INK; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = dark; g.lineWidth = w; g.stroke(); g.save(); g.translate(-w * 0.12, -w * 0.06); g.strokeStyle = fill; g.lineWidth = w * 0.7; g.stroke(); g.restore(); };
  function paint(grip, reach) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, W, Hh);
    const wx = 256, wy = 600 - reach * 40, pc = { x: 252, y: wy - 120 };
    // forearm: thin, fading into the murk below
    stroke(g, [{ x: 270, y: Hh + 40 }, { x: 258, y: lerp(Hh, wy, 0.55) }, { x: wx, y: wy }], 78, skin, shade);
    // the palm: narrow, a little swollen at the heel
    const palm = () => { g.beginPath(); g.moveTo(wx - 40, wy + 4); g.bezierCurveTo(wx - 86, wy - 40, wx - 92, pc.y - 70, wx - 70, pc.y - 108); g.lineTo(wx + 74, pc.y - 112); g.bezierCurveTo(wx + 92, pc.y - 60, wx + 80, wy - 40, wx + 40, wy + 4); g.closePath(); };
    palm(); g.fillStyle = shade; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.save(); palm(); g.clip(); g.translate(-10, -6); palm(); g.fillStyle = skin; g.fill(); g.restore();
    // fingers: long, bony, curling by grip; three bones with knuckle bumps
    const F = [[-128, 0.6, 17, -66, pc.y - 30], [-102, 1.08, 15, -60, pc.y - 104], [-88, 1.22, 15, -18, pc.y - 112], [-74, 1.14, 14, 26, pc.y - 112], [-58, 0.92, 13, 64, pc.y - 108]];
    const fingers = F.map(([a, len, w, bx, by], i) => { let ang = a * D, p = { x: wx + bx, y: by }; const pts = [p], L = 270 * len;
      [0.44, 0.31, 0.25].forEach((k, n) => { ang += (grip * (i ? 52 : 26) * (n ? 1 : 0.5) + Math.sin(i * 2.3 + n * 1.7) * 7) * D * (i === 0 ? 0.6 : 1); p = { x: p.x + Math.cos(ang) * L * k, y: p.y + Math.sin(ang) * L * k }; pts.push(p); }); return { pts, w }; });
    for (const f of fingers) { stroke(g, f.pts, f.w * 2, skin, shade); for (const k of [1, 2]) { const p = f.pts[k]; g.beginPath(); g.arc(p.x, p.y, f.w * 1.12, 0, 7); g.fillStyle = shade; g.fill(); g.beginPath(); g.arc(p.x - 2, p.y - 2, f.w * 0.95, 0, 7); g.fillStyle = skin; g.fill(); } }
    for (const f of fingers) { const e = f.pts[f.pts.length - 1], b = f.pts[f.pts.length - 2], a = Math.atan2(e.y - b.y, e.x - b.x); g.save(); g.translate(e.x, e.y); g.rotate(a); g.beginPath(); g.moveTo(-f.w * 1.1, -f.w * 0.62); g.quadraticCurveTo(f.w * 0.9, -f.w * 0.5, f.w * 1.25, 0); g.quadraticCurveTo(f.w * 0.9, f.w * 0.5, -f.w * 1.1, f.w * 0.62); g.closePath(); g.fillStyle = nail; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.restore();
      for (const k of [1, 2]) { const p = f.pts[k], q = f.pts[k + 1], aa = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; for (const o of [-3, 4]) { g.beginPath(); g.moveTo(p.x + Math.cos(aa) * f.w * 0.6 + o, p.y + Math.sin(aa) * f.w * 0.6); g.lineTo(p.x - Math.cos(aa) * f.w * 0.6 + o, p.y - Math.sin(aa) * f.w * 0.6); g.strokeStyle = '#7f9083'; g.lineWidth = 3; g.stroke(); } } }
    // veins and wrinkles of a hand long in water
    g.strokeStyle = '#8ea395'; g.lineWidth = 4; for (const [x0, y0, x1, y1] of [[wx - 50, pc.y - 30, wx + 40, pc.y - 50], [wx - 46, pc.y + 4, wx + 30, pc.y - 6], [wx - 30, pc.y + 40, wx + 20, pc.y + 36]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 12, x1, y1); g.stroke(); }
    g.strokeStyle = 'rgba(70,110,110,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(262, Hh - 120); g.quadraticCurveTo(248, wy + 120, 236, wy + 10); g.stroke();
    const fade = g.createLinearGradient(0, wy + 80, 0, Hh); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, wy + 80, W, Hh); g.restore();
    tex.needsUpdate = true;
  }
  const api = {
    mesh,
    place(x, y, z) { mesh.position.set(x, y, z); return api; },
    update(t = 0, q = {}) {
      const grip = Math.round((q.grip ?? 0.15) * 40) / 40, reach = q.reach ?? 0, key = grip + '|' + reach; if (key !== last) { paint(grip, reach); last = key; }
      mesh.quaternion.copy(st.camera.quaternion); if (q.sway !== 0) mesh.rotateZ(Math.sin(t * 1.3) * 0.04 * (q.sway ?? 1));
      if (q.roll) mesh.rotateZ(q.roll); return api;
    },
    gone() { st.scene.remove(mesh); tex.dispose(); },
  };
  return api.update(0);
}

// pondMurk(st, o) — 4.2.0 a first murky look for the pond bottom (S2 replaces it): brown-green water, mud floor, dark weeds, no fish, no coral.
import { underwater } from './nature3d.js';
export function pondMurk(st, o = {}) {
  underwater(st, { fish: false, coral: 0, rocks: 3, rays: o.rays ?? true, weeds: 22, seed: o.seed || 5 });
  const bg = new THREE.Color(o.water || '#2f3b25'); st.scene.background = bg; st.scene.fog = new THREE.Fog(new THREE.Color(o.fog || '#3a4529'), o.near ?? 0.6, o.far ?? 7.5);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#4a3e28'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 2 + Math.random() * 9; g.fillStyle = `rgba(${20 + Math.random() * 40},${18 + Math.random() * 30},${8 + Math.random() * 14},${0.15 + Math.random() * 0.3})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, Math.random() * 3, 0, 7); g.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(14, 14); tx.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tx, roughness: 1, color: '#8a7a5a' })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.03; floor.receiveShadow = true; st.scene.add(floor);
  st.scene.traverse(m => { if (m.isMesh && m.material?.color && m !== floor && m.geometry?.type === 'CapsuleGeometry') m.material.color.set(o.weed || '#2b4a22'); });
  if (st.hemi) { st.hemi.color.set('#8a9a6a'); st.hemi.intensity *= 0.6; } if (st.sun) st.sun.intensity *= 0.5;
  return { floor };
}
