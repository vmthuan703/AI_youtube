// 3.4.0: `node render.mjs --project P --ages` copies this file into build/ages_preview and renders the age design sheet: the three ages
// (baby, 10, adult) next to the channel hero, near-orthographic so heights compare, with measure lines taken from the live rig:
//   green = hip, magenta = top of head, yellow = highest hand.  Shots: stand, arms up (reach), hands on head, sit on the floor, crouch.
import { registerShot } from '/engine/core.js';
import { HERO, BABY_VN, KID_VN, DAD_VN } from '/channel/cast.js';
const LIST = [[BABY_VN, 'Em bé 1 tuổi'], [KID_VN, '10 tuổi'], [DAD_VN, 'Người lớn'], [HERO, 'HERO (16)']];
const XS = [-1.9, -0.65, 0.6, 1.85];
const SHOTS = [['ages_stand', 'stand', 'Đứng'], ['ages_reach', 'cheer', 'Tay giơ cao: với được tới đâu'], ['ages_head', 'handsOnHead', 'Hai tay đặt lên đầu'], ['ages_floor', 'sitFloor', 'Ngồi bệt trên sàn'], ['ages_crouch', 'crouch', 'Ngồi xổm']];
for (const [id, pose, title] of SHOTS) registerShot(id, {
  init(T) { const st = T.stage({ mood: 'day', fov: 12 }); const ch = LIST.map(([o], i) => st.add(T.character(o).place(XS[i], 0, 0, 0))); return { st, ch, m: [] }; },
  draw(s, t, info, T) {
    const c = s.st.camera; c.position.set(0, 0.95, 15.5); c.lookAt(0, 0.95, 0);
    s.ch.forEach((k) => k.pose(pose).face({ expr: 'smile', t }));
    c.updateMatrixWorld(true); const V = c.position.constructor, P = (x, y) => { const v = new V(x, y, 0).project(c); return [(v.x + 1) / 2 * 1920, (1 - v.y) / 2 * 1080]; };
    s.m = s.ch.map((k, i) => {
      k.updateMatrixWorld(true);
      const sc = k.userData.bodyScale || 1, r = k.parts.skull.geometry.parameters.radius * sc, hw = k.headWorld(), pel = k.parts.pelvis.getWorldPosition(new V()),
        hl = k.handWorld('L'), hr = k.handWorld('R'), hy = Math.max(hl.y, hr.y), top = hw.y + r;
      return { x: XS[i], pel: pel.y, top, hand: hy, dia: 2 * r, P };
    });
  },
  overlay(g, t, info, s) {
    g.font = '800 34px Nunito'; g.fillStyle = 'rgba(16,12,28,.82)'; g.beginPath(); g.roundRect(24, 20, 1000, 56, 14); g.fill(); g.fillStyle = '#fff'; g.fillText(title + '   ·   xanh lá = hông · tím = đỉnh đầu · vàng = tay cao nhất', 40, 58);
    const line = (m, y, col, lab) => { const [x0, y0] = m.P(m.x - 0.5, y), [x1] = m.P(m.x + 0.5, y); g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke(); g.setLineDash([]); g.fillStyle = col; g.font = '700 26px Nunito'; g.fillText(lab, x1 + 6, y0 + 8); };
    s.m.forEach((m, i) => {
      line(m, m.pel, '#4ade80', m.pel.toFixed(2) + ' m'); line(m, m.top, '#e879f9', m.top.toFixed(2) + ' m');
      if (id === 'ages_reach' || id === 'ages_head') line(m, m.hand, '#facc15', m.hand.toFixed(2) + ' m');
      const [bx, by] = m.P(m.x, 0); g.fillStyle = 'rgba(16,12,28,.82)'; g.beginPath(); g.roundRect(bx - 150, by + 14, 300, 92, 12); g.fill(); g.fillStyle = '#fff'; g.font = '800 28px Nunito'; g.textAlign = 'center';
      g.fillText(LIST[i][1], bx, by + 46); g.font = '600 24px Nunito'; g.fillText('cao ' + m.top.toFixed(2) + ' m = ' + (m.top / m.dia).toFixed(2) + ' đầu', bx, by + 74);
      if (id === 'ages_reach') g.fillText('với tới ' + (m.hand / m.dia).toFixed(2) + ' đầu', bx, by + 98); g.textAlign = 'left';
    });
  },
});
