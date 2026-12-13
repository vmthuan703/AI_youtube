// 4.9: `node render.mjs --project P --turn360 TEO,MOM_QUE` copies this file into build/turn360 and renders 12 views per role on a
// plain background (approved 2026-12-12): 0–7 around the body every 45° (0 = front), 8 high looking down (~28°), 9 from above (~50°,
// never straight down: that shows only the crown or the hat), 10 low looking up (~12°), 11 lying on the back seen from above, body
// across the frame (shirt over the trousers, shadow under the body, feet falling outward, the hat off); 12–14 face close-ups
// sợ / khóc / giận from the character itself (proposal P4). tools/turn360_sheet.py cuts
// the stills into <project>/build/turn360/<ROLE>/<ROLE>_<nn_view>.png + <ROLE>_360.jpg.
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import * as C from '/channel/cast.js';
import * as RN from './_roles_new.js';
import { ROLES360 } from './_list.js';
const PI = Math.PI;
const cam = (st, p, l, fov) => { const c = st.camera; c.fov = fov; c.updateProjectionMatrix(); c.up.set(0, 1, 0); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); };
for (const who of ROLES360) registerShot('r_' + who, {
  init(T) { const POSES3 = T.POSES3; const st = T.stage({ mood: 'day', fov: 32, fog: false, sky: '#dfe2ea' });
    st.scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) o.visible = false; });   // plain background: no floor, no sky dome
    st.scene.background = new THREE.Color('#dfe2ea'); st.inkTint = new THREE.Color(1, 1, 1);
    const ch = st.add(T.character(RN[who] || C[who], { seed: 3 }).place(0, 0.04, -1.0, 0)); ch.pose(POSES3.stand); return { st, ch, lying: false }; },
  draw(s, t, info, T) { const POSES3 = T.POSES3; const i = Math.min(14, Math.floor(t)), c = [0, 0.04, -1.0]; s.ch.face({ expr: i > 11 ? ['scared', 'khocTo', 'angry'][i - 12] : 'neutral', t, blink: false });
    if ((i === 11) !== s.lying) { s.lying = i === 11; s.ch.userData.noHat = s.lying; s.ch.userData.lying = s.lying; s.ch.pose(s.lying ? POSES3.lie : POSES3.stand); s.ch.updateMatrixWorld(true); }
    const h = s.ch.headWorld(), H = Math.max(h.y, 1.0), ty = H * 0.55;
    if (i < 8) { const a = i * PI / 4, d = 3.3 * Math.max(1, H / 1.3); cam(s.st, [c[0] + Math.sin(a) * d, H * 0.62, c[2] + Math.cos(a) * d], [c[0], ty, c[2]], 32); }
    else if (i === 8) { const a = PI / 6, d = 4.6 * Math.max(1, H / 1.3); cam(s.st, [c[0] + Math.sin(a) * d * 0.88, ty + d * 0.47, c[2] + Math.cos(a) * d * 0.88], [c[0], ty * 0.85, c[2]], 30); }
    else if (i === 9) { const d = 4.4 * Math.max(1, H / 1.3); cam(s.st, [c[0] + d * 0.25, d * 0.78, c[2] + d * 0.62], [c[0], H * 0.35, c[2]], 30); }
    else if (i === 10) { const a = PI / 8, d = 3.8 * Math.max(1, H / 1.3); cam(s.st, [c[0] + Math.sin(a) * d, 0.42, c[2] + Math.cos(a) * d], [c[0], H * 0.62, c[2]], 32); }
    else if (i > 11) { const a = 0.45; cam(s.st, [h.x + Math.sin(a) * 1.9, h.y + 0.02, h.z + Math.cos(a) * 1.9], [h.x, h.y - 0.12, h.z], 34); }   // P4 close-ups: sợ, khóc, giận
    else { const r = s.ch.getWorldPosition(new THREE.Vector3()), m = { x: (h.x + r.x) / 2, z: (h.z + r.z) / 2 }, d = Math.max(1, H / 1.0); cam(s.st, [m.x + 1.5 * d, 3.9 * d, m.z], [m.x, 0.1, m.z], 32); } } });
