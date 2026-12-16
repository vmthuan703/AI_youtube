// engine/door3d.js — 6.0.0: the hinged door prop (was in act10.js with the old rig actions). Open it yourself: door.setAngle(a).
import * as THREE from 'three';
import { group, box, mat, sphere } from './kit3d.js';

// swingDoor({ w, h, color, frame, hinge: 'L'|'R' }) — a door on a real hinge pivot (opens toward +z, the side it faces).
// .setAngle(a) swings it (0 shut … 1.6 wide), .handle is the knob (an Object3D to reach for), .panel the moving part.
export function swingDoor(o = {}) {
  const w = o.w || 0.95, h = o.h || 2.1, hs = o.hinge === 'R' ? -1 : 1, wood = mat(o.color || '#6a4a36', { rough: 0.5, clearcoat: 0.3 }), fr = mat(o.frame || '#e8e2d8', { rough: 0.6 });
  const g = group(box(0.08, h + 0.08, 0.14, fr, -w / 2 - 0.04, (h + 0.08) / 2, 0), box(0.08, h + 0.08, 0.14, fr, w / 2 + 0.04, (h + 0.08) / 2, 0), box(w + 0.16, 0.08, 0.14, fr, 0, h + 0.04, 0));
  const pivot = new THREE.Group(); pivot.position.set(-hs * w / 2, 0, 0); pivot.userData.dynamic = true; g.add(pivot);
  const panel = box(w - 0.02, h - 0.02, 0.05, wood, hs * (w / 2), h / 2, 0); pivot.add(panel);
  const knob = sphere(0.04, mat('#d8c070', { metal: 0.8, rough: 0.3 }), hs * (w - 0.1), 1.0, 0.05, 12, 8); pivot.add(knob, sphere(0.04, mat('#d8c070', { metal: 0.8, rough: 0.3 }), hs * (w - 0.1), 1.0, -0.05, 12, 8));
  const handle = new THREE.Object3D(); handle.position.set(hs * (w - 0.1), 1.0, 0.09); pivot.add(handle);
  g.panel = pivot; g.handle = handle; g.setAngle = (a) => { pivot.rotation.y = hs * a; }; g.w = w; g.hinge = hs; return g;
}
