// engine/vn42_acts.js — 4.2.0 động tác cho tập "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?" (Bước 4b).
//   import { A42, holdFix } from '/engine/vn42_acts.js';
// Nạp file là thêm dáng vào POSES3 (gọi bằng tên: ch.pose('tiptoe')) và biểu cảm 'ngu' (mắt nhắm, mặt rũ, mồ hôi).
// Mỗi hàm A42.* là hàm thuần của t (giây trong shot), trả về dáng; hàm nào có from/yaw thì tự đặt vị trí nhân vật.
//   tiptoe(ch, t, { from:[x,z], yaw, speed, y })   rón rén: lom khom, nhón gót, tay dang giữ thăng bằng, đầu ngó quanh
//   cast(t, { t0 })                                 quăng dây: vung cần ra sau (t0) rồi phóng tới (t0 + .35); cầm cần tay phải
//   jerk(t, { t0 })                                 giật cá: ngả người, hai tay giật cần lên cao (t0), giữ
//   slipStep (dáng)                                 trượt bậc: chân trái vọt lên trước, chân phải trụ khuỵu, ngả ngửa, tay quờ
//   flail(t, { t0, k })                             vùng vẫy dưới nước: tay đập loạn, đầu ngửa; k 0..1 = sức (yếu dần khi chìm)
//   sink(t, { t0 })                                 chìm: buông xuôi, tay dạt lên trên đầu, gối hơi co
//   crawlOut(ch, t, { from, yaw, speed, t0, t1 })   bò lên bờ: ngực sát đất, tay vươn quờ cỏ, chân lê
//   chaseRoi(ch, t, { from, yaw, speed, sprint, amp })           mẹ chạy đuổi, tay phải giơ roi (cầm roi ở tay R)
//   flee(ch, t, { from, yaw, speed, look, sprint, amp })   amp < 1: bước thấp, êm hơn (rượt dài)         chạy trốn: tay quờ, ngoái đầu nhìn lại (look = độ quay đầu)
//   cower(t, { t0 })                                co ở góc: ôm gối, tay che đầu, run
//   sip(t)                                          ngồi xếp bằng húp canh: hai tay nâng bát lên miệng (bát ở tay R)
//   fanLie(t, { stop })                             nằm ngửa, quay mặt sang bên, phe phẩy quạt (tay L; nằm ngửa yaw 0 thì tay L ở phía −x); stop = lúc quạt dừng (chậm dần, tay buông)
//   shush(t, { t0 })                                nằm, đưa ngón trỏ lên môi (từ t0)
//   holdFix(ch, obj, side, { pos, rot })            ch.hold + bù tỉ lệ bàn tay (đạo cụ giữ kích thước thật)
import * as THREE from 'three';
import { clamp } from './core.js';
import { POSES3, flow3, walkPose3 } from './rig3d.js';
import { EXPR } from './ink37.js';

const PI = Math.PI;
const P = (o) => ({ ...POSES3.stand, ...o });
const fwd = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
const home = (ch) => (ch.userData.home ??= [ch.position.x, ch.position.z, ch.rotation.y, ch.position.y]);
function put(ch, from, yaw, d, y = 0) { const [fx, fz] = fwd(yaw); ch.position.set(from[0] + fx * d, y, from[1] + fz * d); ch.rotation.set(0, yaw, 0); }
const mix = (a, b, k) => { const o = { ...a }; for (const key of Object.keys(b)) if (Array.isArray(a[key]) && Array.isArray(b[key])) o[key] = a[key].map((v, i) => v + (b[key][i] - v) * k); else if (typeof a[key] === 'number') o[key] = a[key] + (b[key] - a[key]) * k; else o[key] = k < 0.5 ? a[key] : b[key]; return o; };

Object.assign(EXPR, { nham: { e: 'closed', b: [0, 0], m: 'flat' }, ngu: { e: 'closed', b: [0.03, -0.03], m: 'flat', sweat: 1 }, sac: { e: 'squeeze', b: [0.12, -0.05], m: 'o', tears: 1 } });

const POSES = {
  tiptoe: P({ y: 0.02, spine: [20, 0, 0], head: [-12, 0, 0], armL: [38, 48, 70, 0], armR: [44, 44, 74, 0], legL: [26, 6, 40, 0], legR: [-12, 6, 26, 0], handL: 'open', handR: 'open' }),
  castBack: P({ spine: [-8, 22, 0], head: [0, -14, 0], armR: [165, 20, 50, 0], armL: [150, 10, 60, 0], legL: [18, 6, 14, 0], legR: [-10, 6, 12, 0], handL: 'fist', handR: 'fist' }),
  castFwd: P({ spine: [16, -10, 0], head: [-10, 8, 0], armR: [88, 8, 12, 0], armL: [80, -6, 26, 0], legL: [30, 6, 26, 0], legR: [-16, 6, 10, 0], handL: 'fist', handR: 'fist' }),
  jerkUp: P({ y: -0.04, spine: [-20, 0, 0], head: [14, 0, 0], armR: [150, 6, 40, 0], armL: [138, -4, 50, 0], legL: [30, 8, 34, 0], legR: [-8, 8, 30, 0], handL: 'fist', handR: 'fist' }),
  slipStep: P({ y: -0.1, hips: [-22, 0, 0], spine: [-14, 0, 0], head: [22, 0, 0], armL: [150, 70, 30, 0], armR: [120, 85, 25, 0], legL: [78, 6, 6, 0], legR: [28, 6, 62, 0], handL: 'open', handR: 'open' }),
  flailA: P({ y: -0.05, spine: [-12, 0, 6], head: [26, 0, 0], armL: [165, 50, 40, 0], armR: [115, 80, 20, 0], legL: [40, 10, 60, 0], legR: [10, 10, 30, 0], handL: 'open', handR: 'open' }),
  flailB: P({ y: -0.05, spine: [-8, 0, -6], head: [22, 0, 0], armL: [110, 85, 25, 0], armR: [168, 45, 45, 0], legL: [8, 10, 26, 0], legR: [44, 10, 64, 0], handL: 'open', handR: 'open' }),
  sinkLimp: P({ spine: [6, 0, 0], head: [16, 0, 0], armL: [168, 22, 24, 0], armR: [164, 28, 30, 0], legL: [22, 8, 34, 0], legR: [12, 8, 46, 0], handL: 'open', handR: 'open' }),
  crawlOut: P({ plant: false, y: -0.72, hips: [72, 0, 0], spine: [-14, 0, 0], head: [-46, 0, 0], armL: { to: [0.26, 0.03, 0.62] }, armR: { to: [-0.24, 0.03, 0.34] }, legL: [96, 14, 118, 0], legR: [-6, 6, 14, 0], handL: 'fist', handR: 'open' }),
  roiUp: P({ spine: [-4, 0, 0], head: [-6, 0, 0], armR: [168, 18, 22, 0], armL: [8, 12, 18, 0], handR: 'fist', handL: 'open' }),
  cower: P({ y: -0.5, spine: [30, 0, 0], head: [30, 0, 0], legL: [118, 4, 150, 0], legR: [118, 4, 150, 0], armL: [150, 62, 130, 0], armR: [140, 66, 135, 0], handL: 'open', handR: 'open' }),
  sipBowl: P({ y: -0.56, spine: [-4, 0, 0], head: [-16, 0, 0], legL: [86, 34, 150, 0], legR: [86, 34, 150, 0], armR: [70, -12, 128, 0], armL: [66, -26, 122, 0], handL: 'open', handR: 'open' }),
  lieFan: P({ y: -0.5, hips: [-90, 0, 0], head: [8, 24, 0], armL: [80, 24, 95, 0], armR: [10, 30, 10, 0], legL: [0, 4, 4, 0], legR: [8, 4, 16, 0], handL: 'fist' }),
  lieRest: P({ y: -0.5, hips: [-90, 0, 0], head: [8, 30, 0], armL: [14, 40, 40, 0], armR: [10, 30, 10, 0], legL: [0, 4, 4, 0], legR: [8, 4, 16, 0], handL: 'fist' }),
  shush: P({ y: -0.5, hips: [-90, 0, 0], head: [-4, 0, 0], armR: [62, -64, 146, 0], armL: [10, 30, 10, 0], legL: [0, 4, 4, 0], legR: [0, 4, 4, 0], handR: 'point', handL: 'relaxed' }),
};
Object.assign(POSES3, POSES);

export const A42 = {
  tiptoe(ch, t, o = {}) { const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 0.35, ph = t * PI * 2 * 0.55, s = Math.sin(ph);
    put(ch, from, yaw, t * sp, (o.y ?? h[3]));
    return P({ ...POSES.tiptoe, y: 0.02 + 0.015 * Math.abs(s), head: [-12, 22 * Math.sin(t * 0.9), 0], legL: [8 + 22 * s, 6, 30 + 14 * Math.max(0, s), 0], legR: [8 - 22 * s, 6, 30 + 14 * Math.max(0, -s), 0], hips: [0, -5 * s, 0] }); },
  cast(t, o = {}) { const t0 = o.t0 ?? 0.6; return flow3(t, [[0, 'relaxed'], [t0, 'castBack'], [t0 + 0.35, 'castFwd'], [t0 + 1.2, P({ ...POSES.castFwd, spine: [8, -4, 0], armR: [70, 8, 20, 0], armL: [62, -6, 30, 0] })]]); },
  jerk(t, o = {}) { const t0 = o.t0 ?? 0.5; return flow3(t, [[0, P({ ...POSES.castFwd, spine: [6, 0, 0], armR: [62, 8, 24, 0], armL: [56, -6, 34, 0] })], [t0, P({ ...POSES.castFwd, spine: [10, 0, 0], armR: [56, 8, 24, 0], armL: [50, -6, 34, 0] })], [t0 + 0.18, 'jerkUp'], [t0 + 1.5, 'jerkUp']]); },
  flail(t, o = {}) { const k = o.k ?? 1, w = (Math.sin(t * 9) + 1) / 2, p = mix(POSES.flailA, POSES.flailB, w); return k >= 1 ? p : mix(POSES.sinkLimp, p, clamp(k)); },
  sink(t, o = {}) { const t0 = o.t0 ?? 0; return A42.flail(t, { k: 1 - clamp((t - t0) / 2.5) }); },
  crawlOut(ch, t, o = {}) { const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 0.18, t0 = o.t0 ?? 0, t1 = o.t1 ?? 99, tt = clamp(t, t0, t1) - t0, s = Math.sin(tt * PI * 2 * 0.6);
    put(ch, from, yaw, tt * sp, o.y ?? h[3]);
    const a = Math.max(0, s), b = Math.max(0, -s);
    return P({ ...POSES.crawlOut, armL: { to: [0.26, 0.03 + 0.12 * b, 0.62 - 0.2 * b] }, armR: { to: [-0.24, 0.03 + 0.12 * a, 0.34 + 0.25 * a] }, legL: [96 - 50 * a, 14, 118 - 50 * a, 0], legR: [-6 + 90 * a, 6, 14 + 90 * a, 0], head: [-46 + 6 * s, 0, 0] }); },
  chaseRoi(ch, t, o = {}) { const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 2.2;
    put(ch, from, yaw, t * sp, o.y ?? h[3]); const r = walkPose3(t * PI * 2 * 1.35, { run: true, sprint: o.sprint, amp: o.amp }), lash = Math.sin(t * PI * 2 * 0.8);
    return { ...r, spine: [12, r.spine?.[1] || 0, 0], armR: [160 + 10 * lash, 22, 20 + 25 * lash, 0], handR: 'fist' }; },
  flee(ch, t, o = {}) { const h = home(ch), from = o.from || [h[0], h[1]], yaw = o.yaw ?? h[2], sp = o.speed ?? 2.4;
    put(ch, from, yaw, t * sp, o.y ?? h[3]); const r = walkPose3(t * PI * 2 * 1.5, { run: true, sprint: o.sprint, amp: o.amp });
    return { ...r, spine: [16, r.spine?.[1] || 0, 0], head: [-6, o.look ?? 55, 0], armL: [120, 60, 40, 0], armR: [110, 70, 30, 0], handL: 'open', handR: 'open' }; },
  cower(t, o = {}) { const t0 = o.t0 ?? 0, j = 1.5 * Math.sin(t * 38) * (t > t0 ? 1 : 0); return P({ ...POSES.cower, spine: [30 + j, j, 0], head: [30, 0, j] }); },
  sip(t) { const k = (Math.sin(t * 1.4) + 1) / 2; return P({ ...POSES.sipBowl, head: [-12 - 8 * k, 0, 0], armR: [70 + 6 * k, -12, 128, 0], armL: [66 + 6 * k, -26, 122, 0] }); },
  fanLie(t, o = {}) { const stop = o.stop ?? 99, amp = t < stop ? 1 : Math.max(0, 1 - (t - stop) / 1.6), drop = clamp((t - stop - 1.2) / 1.2), sw = Math.sin(t * PI * 2 * (0.9 * amp + 0.1)) * amp;
    return mix(P({ ...POSES.lieFan, armL: [80 + 14 * sw, 24, 95 + 20 * sw, 0] }), POSES.lieRest, drop); },
  shush(t, o = {}) { const t0 = o.t0 ?? 0; return mix(POSES3.lie, POSES.shush, clamp((t - t0) / 0.9)); },
};

export function holdFix(ch, obj, side = 'R', o = {}) {
  ch.hold(obj, side, o); ch.updateMatrixWorld(true); const ws = obj.parent.getWorldScale(new THREE.Vector3()); obj.scale.set(1 / ws.x, 1 / ws.y, 1 / ws.z); return obj;
}
