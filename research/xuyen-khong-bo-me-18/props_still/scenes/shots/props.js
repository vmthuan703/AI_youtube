// vn90 props lineup for approval: two rows, one still each, labels in Vietnamese
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
const ROWS = {
  props_a: [['bicycle90', 'xe đạp cũ', 0], ['cub90', 'xe Cub', 0], ['crtTV', 'tivi CRT', 0.8], ['standFan', 'quạt cây', 0], ['xoiBaskets', 'gánh xôi', 0], ['nonLa', 'nón lá', 0]],
  props_b: [['longDesk', 'bàn học liền ghế', 0], ['ironBed', 'giường sắt có màn', 0, { net: true }], ['thermos', 'phích nước', 0.5], ['teaSet', 'ấm chén', 0.5], ['plasticStool', 'ghế nhựa', 0], ['ceilingFan', 'quạt trần', 2.4]],
};
for (const [id, list] of Object.entries(ROWS)) registerShot(id, {
  init(T) {
    const st = T.stage({ mood: 'interiorWarm', fov: 34, fog: [40, 200] });
    const W = T.W;
    const xs = list.map((_, i) => (i - (list.length - 1) / 2) * 1.65), objs = [];
    list.forEach(([fn, , y, o], i) => { const g = W[fn](o || {}); g.position.set(xs[i], y || 0, 0); g.rotation.y = fn === 'bicycle90' || fn === 'cub90' ? 0.5 : fn === 'longDesk' || fn === 'ironBed' ? 0.6 : 0.3; if (fn === 'ironBed') g.scale.setScalar(0.8); if (y && fn !== 'ceilingFan') { const p = W.table({ w: 0.8, d: 0.6, h: y - 0.02, color: '#8a6a4a' }); p.position.set(xs[i], 0, 0); st.add(p); } if (fn === 'ceilingFan') g.position.y = 2.4; st.add(g); objs.push(g); });
    return { st, xs, T3: THREE };
  },
  draw(s) { const c = s.st.camera; c.position.set(0, 2.0, 11.2); c.lookAt(0, 0.8, 0); },
  overlay(g, lt, info, s) { g.font = '800 34px Nunito'; g.textAlign = 'center'; list.forEach(([, label], i) => { const v = new s.T3.Vector3(s.xs[i], 0, 0).project(s.st.camera), x = (v.x + 1) / 2 * 1920; g.fillStyle = 'rgba(16,12,28,.78)'; const w = g.measureText(label).width + 40; g.beginPath(); g.roundRect(x - w / 2, 930, w, 58, 16); g.fill(); g.fillStyle = '#fff'; g.fillText(label, x, 970); }); },
});
