// 5.5.0: `node render.mjs --project P --dong-tac [ten,ten]` films the way into each frame and out of it, 5.5 s each, in real sets. Also the recipe: copy the lines.
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import '/engine/vn45_kit.js';
import * as C from '/channel/cast.js';
import * as K from '/engine/vn41_kit.js';
const gheBang = (st, [x, y, z, ry], h = 0.4) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.8 }), b = (w, hh, d, px, py, pz) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); q.position.set(px, py, pz); q.castShadow = q.receiveShadow = true; g.add(q); };
  b(1.25, 0.045, 0.28, 0, h - 0.0225, 0); for (const i of [-1, 1]) { b(0.05, h - 0.04, 0.05, i * 0.5, (h - 0.04) / 2, 0.09); b(0.05, h - 0.04, 0.05, i * 0.5, (h - 0.04) / 2, -0.09); b(0.04, 0.04, 0.18, i * 0.5, h * 0.35, 0); } g.position.set(x - 0.04, y, z - 0.03); g.rotation.y = ry; st.add(g); return g; };
const DT = {   // frame: [set, role, place [x, y, z, yaw], camera, options]
  xom: ['sanQue', 'TI', [1.2, 0.04, -3.0, 0.9], {}, {}], ngoiGhe: ['sanQue', 'MOM_QUE', [-1.2, 0.04, -3.0, 0.9], {}, { ghe: 0.4 }], quy: ['sanQue', 'MOM_QUE', [3.2, 0.04, -2.6, 0.9], {}, { ex: 'sad' }],
  xepBang: ['sanQue', 'DAD_QUE', [2.6, 0.35, -5.4, 0.9], {}, {}], bet: ['sanQue', 'TEO', [-2.4, 0.35, -5.4, 0.9], {}, { ex: 'smile' }], boGoi: ['sanQue', 'TEO', [2.6, 0.35, -5.4, 0.9], {}, { ex: 'sad' }], voRau: ['sanQue', 'BA_TU', [1.2, 0.04, -3.0, 0.9], {}, {}],
};
for (const [ten, [set, who, at, cam, o]] of Object.entries(DT)) registerShot('dt_' + ten, { init(T) { K.usePoses(T); const st = T.stage({ mood: 'day', fov: 27, fog: false }), s = { st }; T.W[set](st, {}); s.a = st.add(T.character(C[who + '_ROLE'] || C[who], { seed: 4 }).place(...at)); s.a.pose(T.POSES3.stand); if (o.ghe) gheBang(st, at, o.ghe);
    const c = K.camDongTac(s.a, ten, cam), m = st.camera; m.fov = c.fov; m.updateProjectionMatrix(); m.position.set(...c.pos); m.lookAt(...c.look); m.updateMatrixWorld(); return s; },
  draw(s, t) { const r = K.dongTac(s.st, s.a, ten, t, { xuong: 0.5, len: 3.4, ghe: o.ghe }); s.a.face({ expr: r.k > 0.9 && o.ex ? o.ex : 'neutral', t }); } });
