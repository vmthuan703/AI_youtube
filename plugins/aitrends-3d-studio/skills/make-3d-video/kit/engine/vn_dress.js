// engine/vn_dress.js — 3.3.0 "Việt hoá" layer. On a "lang": "vi" project (or st.vn = true) every ready-made set gets dressed like
// Vietnam after it is built: ceiling fans indoors, a red banner on school walls, parked motorbikes and sagging power lines outdoors.
// Together with the factory swaps (US flag / mailbox / hydrant / stop sign / water tower removed, maple → green street tree or phượng,
// American house → nhà ống pair, storefront → shophouse, school bus → green city bus) and Vietnamese sign words (vi_words.js).
//   T.W.<set>(st, { vn: false })   // turn the dressing off for one set call
//   T.W.vnDress(st, 'street' | 'school' | 'home' | 'indoor', { bikes, wires, fans, banner })   // dress a custom set by hand
import * as THREE from 'three';
import { E, rng } from './core.js';
import { ceilingFan, cub90, bicycle90, wire, plasticStool } from './vn90.js';
import { plane, mat, textTex, contactShadow } from './kit3d.js';

export const isVI = () => E.cfg?.lang === 'vi';
const KIND = {
  street: ['city', 'mapleStreet', 'mainStreet', 'suburb', 'residential', 'shopStreet', 'cityBusStop', 'busStop', 'streetFood', 'schoolFront', 'highSchool', 'studentLot', 'suburbStop', 'park', 'schoolYard'],
  school: ['classroom', 'cafeteria', 'library', 'lockerHall', 'chemLab', 'principalOffice', 'detention', 'bandRoom', 'stairwell', 'nurseOffice', 'auditorium'],
  home: ['teenBedroom', 'homeKitchen', 'livingRoom'],
  indoor: ['cafe', 'supermarket', 'hospitalHall', 'office', 'store', 'diner', 'dinerUS'],
};
const kindOf = (name, o) => { if (name === 'room') return /hospital/.test(o.kind) ? 'indoor' : /hallway/.test(o.kind) ? 'school' : o.kind === 'office' ? 'indoor' : 'home';
  for (const [k, l] of Object.entries(KIND)) if (l.includes(name)) return k; return null; };

// obstacle boxes of what the set built (floors, decals and things overhead ignored)
function obstacles(st) {
  const out = []; st.scene.updateMatrixWorld(true);
  st.scene.traverse(m => { if (!m.isMesh || !m.visible || m.material?.transparent) return; const b = new THREE.Box3().setFromObject(m); if (b.isEmpty()) return;
    const s = b.getSize(new THREE.Vector3()); if (b.max.y < 0.2 || b.min.y > 2.2 || s.x > 60 || s.z > 60) return; out.push(b); });
  return out;
}
const free = (obs, x, z, hw, hd) => { const b = new THREE.Box3(new THREE.Vector3(x - hw, 0.05, z - hd), new THREE.Vector3(x + hw, 1.2, z + hd)); return !obs.some(o => o.intersectsBox(b)); };
const ray = (st, from, dir, max = 30) => { const rc = new THREE.Raycaster(new THREE.Vector3(...from), new THREE.Vector3(...dir).normalize(), 0.05, max); rc.camera = st.camera; const hits = rc.intersectObjects(st.scene.children, true).filter(h => h.object.isMesh && !h.object.material?.transparent); return hits[0] || null; };
const floorY = (st, x, z) => { const h = ray(st, [x, 4, z], [0, -1, 0], 6); return h && h.point.y < 0.5 ? h.point.y : 0; };

export function vnDress(st, kind, o = {}, res = null) {
  if (!kind || st.__vn) return; st.__vn = true; const r = rng(o.seed || 7);
  if (kind === 'street') {
    const obs = obstacles(st);
    // motorbikes parked in short rows away from the centre (where people usually stand), on whatever floor is there
    if (o.bikes !== false) { let n = 0; const want = o.bikes ?? 7;
      for (const z of [-2.2, -1.4, 1.2, 2.6, 4.2, -3.2]) for (let i = 0; i < 18 && n < want; i++) { const x = (i % 2 ? 1 : -1) * (3.2 + Math.floor(i / 2) * 0.9); if (!free(obs, x, z, 0.55, 0.9)) continue;
        const b = r() < 0.7 ? cub90({ color: ['#7a2a2a', '#2c3e6e', '#3a3a40', '#c8c0b0', '#2f5a4a'][(r() * 5) | 0] }) : bicycle90({ color: ['#2f5a4a', '#3a3a40', '#7a2a2a'][(r() * 3) | 0] });
        b.position.set(x, floorY(st, x, z), z); b.rotation.y = R2 + (r() - 0.5) * 0.35; st.add(b); st.add(contactShadow(b)); obs.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 0.6, z), new THREE.Vector3(1.1, 1.2, 1.8))); n++; } }
    // a tangle of power lines across the street, high enough to clear buses and trees' trunks
    if (o.wires !== false) for (let k = 0; k < 7; k++) { const z = (o.wireZ ?? -1.5) + (r() - 0.5) * 1.2, y = 6.4 + r() * 1.4; st.add(wire({ from: [-34, y + (r() - 0.5), z], to: [34, y + (r() - 0.5), z + (r() - 0.5) * 2], sag: 1.2 + r() * 1.6, n: 28 })); }
    if (o.stools !== false) for (let i = 0; i < 3; i++) { const x = -5.2 - i * 0.55, z = 1.6; if (free(obstacles(st), x, z, 0.2, 0.2)) { const s = plasticStool({ color: i % 2 ? '#2f6fe0' : '#d8343a' }); s.position.set(x, floorY(st, x, z), z); st.add(s); } }
    return;
  }
  // indoors: find the ceiling above the middle of the room, hang one or two fans
  const up = ray(st, [0, 1.6, 0.5], [0, 1, 0], 8);
  const cy = up && up.point.y > 2.4 && up.point.y < 6 ? up.point.y : (res?.h || o.ceiling || 3.0);   // single-sided ceilings miss the ray: fall back to the set's height
  if (o.fans !== false) { const xs = kind === 'home' ? [0] : [-2, 2];
    for (const x of xs) { const f = ceilingFan({ drop: Math.min(0.6, cy - 2.5) }); f.position.set(x, cy, 0.5); st.add(f); } }
  // school rooms: a red banner high on the wall the room faces (−z)
  if (kind === 'school' && o.banner !== false) { const h = ray(st, [0, Math.min(2.45, cy - 0.45), 1], [0, 0, -1], 25);
    if (h && h.face) { const txt = o.banner || ['TIÊN HỌC LỄ  ·  HẬU HỌC VĂN', 'THI ĐUA DẠY TỐT  ·  HỌC TỐT'][(r() * 2) | 0];
      const p = plane(3.8, 0.34, mat('#ffffff', { map: textTex(txt, { w: 1024, h: 90, bg: '#b8282a', color: '#ffe680', size: 54, font: 'Nunito', weight: 800 }), rough: 0.7 }));
      p.position.copy(h.point).add(new THREE.Vector3(0, 0, 0.04)); st.add(p); } }
}
const R2 = Math.PI / 2;

// wrap every set builder of world3d so a Vietnamese project dresses it after it is built
export function vnWrap(W0) {
  const W = { ...W0 };
  for (const [name, fn] of Object.entries(W0)) if (typeof fn === 'function' && (kindOf(name, {}) || name === 'room'))
    W[name] = (st, o = {}, ...rest) => { const res = fn(st, o, ...rest); if ((isVI() || st?.vn) && o?.vn !== false && st?.scene) vnDress(st, kindOf(name, o || {}), o?.vnOpts || {}, res); return res; };
  W.vnDress = vnDress; return W;
}

// ---------------------------------------------------------------- factory swaps used by usa20 / school10 / world3d on a vi project
import { tubeHouse, phuongTree } from './vn90.js';
import { viText } from './vi_words.js';
const off = (o) => !isVI() || o?.vn === false;
export const vnSkip = (o) => (off(o) ? null : new THREE.Group());   // US-only props (flag, mailbox, hydrant, stop sign, water tower)
// usHouse(o) → two narrow shophouses side by side on the same lot, front at z = d/2 like usHouse
export function vnHouse(o = {}) {
  if (off(o)) return null; const w = o.w || 9, d = o.d || 8, r = rng(o.seed || 1), g = new THREE.Group(); let H = 0;
  const cols = ['#e2c86a', '#d89a7a', '#a8c8b0', '#e8dcc0', '#c8a8c8', '#e8b86a', '#b8c8d8'];
  for (const s of [-1, 1]) { const h = tubeHouse({ w: w / 2 - 0.05, floors: 3 + ((r() * 2) | 0), color: cols[(r() * cols.length) | 0], seed: (o.seed || 1) * 7 + s, lit: !!o.lit }); h.position.set(s * w / 4, 0, d / 2); g.add(h); H = Math.max(H, h.H); }
  g.glows = []; g.size = [w, H, d]; return g;
}
// storefront(o) → a shophouse with the sign in Vietnamese, front at z = 0 like storefront
export function vnShop(o = {}) { if (off(o)) return null; const h = tubeHouse({ w: o.w || 8, floors: (o.floors || 2) + 1, color: o.color && /^#/.test(o.color) ? undefined : undefined, shop: o.sign ? viText(String(o.sign).toUpperCase()) : undefined, seed: o.seed || 1, lit: !!o.lit }); h.size = [o.w || 8, h.H, 8]; return h; }
// maple(o) → a green street tree, sometimes a phượng in bloom (bare / snowy maples stay)
export function vnTree(o = {}) { if (off(o) || o.bare || o.snow) return null; const s = (o.h || 7.5) / 4.6; return phuongTree({ s, seed: o.seed || 3, bloom: (o.seed || 3) % 3 === 0 ? 0.6 : 0.08, leaf: '#4f7a3e' }); }
// pickup(o) → two parked motorbikes; schoolBus colour → green city bus
export function vnPickup(o = {}) { if (off(o)) return null; const g = new THREE.Group(); const a = cub90({ color: '#7a2a2a' }), b = cub90({ color: '#2c3e6e' }); a.position.z = -0.5; b.position.set(0.3, 0, 0.5); g.add(a, b); return g; }
export const vnBusColor = (o = {}) => (off(o) ? o.color : o.color || '#2f7a5a');
