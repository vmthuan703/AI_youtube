// 5.1.0: `node render.mjs --project P --poses` renders this sheet: 18 sitting / squatting / lying / folded-arm poses, each from 6 directions
// (90, 62, 35 side and 3/4, 0 front, -40 other side, 145 from behind). Look at it after any change to rig3d.js (dang2D, matGhe, lenGoi), nguoi2d*.js
// or ink37.js, and to pick the camera side of a low pose. `--poses xomVo,lie` renders only those.
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import '/engine/vn45_kit.js';
import * as C from '/channel/cast.js';
const PI = Math.PI, D = PI / 180;
const XEP = { y: -0.56, spine: [4, 0, 0], legL: [86, 34, 150, 0], legR: [86, 34, 150, 0], armL: [28, 8, 60, 0], armR: [28, 8, 60, 0], handL: 'open', handR: 'open' };
export const DS = { xomVo: ['TI', 'ngoiXomVo'], voRau: ['BA_TU', 'voRau'], crouch: ['TEO', 'crouch'], hug: ['TEO', 'hugKnees'], sit: ['MOM_QUE', 'sit', 0.3], sitKid: ['TEO', 'sit', 0.3], sitHi: ['DAD_QUE', 'sitBack', 0.42], sitBed: ['MOM_QUE', 'sitBedSad', 0.5],
  bet: ['TEO', 'sitFloor'], xep: ['BA_TU', XEP], quy: ['MOM_QUE', 'kneelBoth'], quySad: ['TI', 'kneelSad'], lie: ['TEO', 'lie', 0, 1], thang: ['TI', 'namThang', 0, 1], lieMe: ['MOM_QUE', 'lie', 0, 1], khoanh: ['TEO', 'crossArmsAngry'], khoanhMe: ['MOM_QUE', 'khoanhTayIm'], om: ['TI', 'holdFront'] };
const G = [90, 62, 35, 0, -40, 145];
for (const [id, [who, po, ghe, nam]] of Object.entries(DS)) registerShot(id, {
  init(T) { const st = T.stage({ mood: 'day', fov: 20, fog: false, sky: '#dfe2ea' });
    st.scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) o.visible = false; }); st.scene.background = new THREE.Color('#cfd6dc'); st.inkTint = new THREE.Color(1, 1, 1);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(14, 0.1, 5), new THREE.MeshStandardMaterial({ color: '#b9a88c' })); fl.position.set(0, -0.05, 0); st.add(fl);
    const who1 = C[who] || C[who + '_ROLE']; if (!who1) throw new Error('no role ' + who);
    const p = typeof po === 'string' ? T.POSES3[po] : { ...T.POSES3.stand, ...po };
    G.forEach((g, i) => { const x = (i % 3 - 1) * (nam ? 2.1 : 1.35), z = i < 3 ? -1.6 : 1.0; const ch = st.add(T.character(who1, { seed: 3 }).place(x, 0, z, g * D)); if (nam) { ch.userData.lying = true; }
      if (ghe) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.4), new THREE.MeshStandardMaterial({ color: '#a5744a' })); s.position.set(x, ghe - 0.025, z); s.rotation.y = g * D; st.add(s); const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, ghe - 0.05, 0.3), new THREE.MeshStandardMaterial({ color: '#7c5433' })); l.position.set(x, (ghe - 0.05) / 2, z); l.rotation.y = g * D; st.add(l); }
      ch.pose(p); ch.face({ expr: 'neutral', t: 0, blink: false }); });
    return { st }; },
  draw(s) { const c = s.st.camera; c.fov = nam ? 24 : 20; c.updateProjectionMatrix(); c.position.set(0, nam ? 3.6 : 2.7, 10); c.lookAt(0, nam ? 0 : 0.5, -0.2); c.updateMatrixWorld(); },
});
