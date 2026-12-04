// engine/costume3d.js — 4.0 the thing a role holds (book, clipboard, mic, torch, medical bag, cane). Clothes and hair are drawn by the pen (ink37_people.js).
import * as THREE from 'three';

export function heldProp(o, { MAT, add, body }) {
  const M = (cc, x = {}) => MAT(cc, { rough: 0.8, rim: 0.45, ...x });
  const mesh = (geo, m, parent, pos, noShadow) => { const x = add(new THREE.Mesh(geo, m), parent); if (pos) x.position.set(...pos); if (noShadow) x.castShadow = false; return x; };
  const rod = (parent, a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const x = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), m, parent); x.position.copy(A).add(B).multiplyScalar(0.5); x.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); x.castShadow = false; return x; };
  const metal = (cc) => M(cc, { metal: 0.55, rough: 0.35, rim: 0.3 });
  // ---------------------------------------------------------------- props: cane stands on the floor (pose 'hunchCane'), the rest go in a hand
  if (o.prop === 'cane') { const g = new THREE.Group(); g.name = 'prop'; body.add(g); g.position.set(-0.27, 0, 0.14); const m = M('#4a3226'); mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.66, 8), m, g, [0, 0.33, 0]); mesh(new THREE.TorusGeometry(0.035, 0.013, 8, 16, Math.PI), m, g, [0.035, 0.66, 0]); return null; }
  if (o.prop) {
    const g = new THREE.Group(); let pos = [0, -0.13, 0.03], rot = [0, 0, 0];
    if (o.prop === 'book') add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.04), M(o.propColor || '#6e2c30')), g);
    else if (o.prop === 'clipboard') { add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.012), M(o.propColor || '#8a6a46')), g); const pp = add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.004), M('#e0dcd2')), g); pp.position.set(0, -0.015, 0.008); pos = [0, -0.14, 0.03]; }
    else if (o.prop === 'mic') { add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.16, 10), M('#22222a')), g); const b = add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), M('#4a4a54')), g); b.position.y = 0.09; pos = [0, -0.07, 0.05]; rot = [Math.PI, 0, 0]; }
    else if (o.prop === 'torch') { add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 12), M('#2a2a32')), g); pos = [0, -0.1, 0.03]; }
    else if (o.prop === 'medbag') { add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.12), M(o.propColor || '#7a3a34')), g); for (const [w, h] of [[0.06, 0.016], [0.016, 0.06]]) { const x = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), M('#d8d4cc')), g); x.position.z = 0.062; } pos = [0, -0.15, 0]; }
    return { obj: g, side: o.propHand || (o.prop === 'medbag' || o.prop === 'torch' ? 'R' : 'L'), pos, rot };
  }
  return null;
}
