// engine/act33.js — 3.3.0 hand actions for template shots: the verbs a narration says ("cất vào ngăn tủ", "chép bài",
// "huých vai", "xoa tay", "giật vở", "ép hoa vào sách", "lấy vỉ thuốc ra", "nhúng săm vào chậu", "ăn kem", "bật dậy").
// A cast entry in story/tpl_spec.py gets   do={'name': 'snatch', 't': 0.6, 'dur': 0.5, 'side': 1}   (t = seconds into the shot).
// Each action drives the pose over time and, where it matters, the held prop (hidden after put-in, shown after take-out,
// handed over in a snatch). Poses are blends of the rig's named poses, so they work for every role.
//
//   write       seated writing: head down, hand moving (chép bài, viết lưu bút)
//   nudge       elbow nudge toward `side` (1 = to the character's right) at t (huých vai)
//   rubHands    hands rubbing in front of the chest (xoa tay cho đỡ lạnh)
//   snatch      reach and grab at t; the held prop appears at t (giật lấy) — pair it with 'lose' on the victim
//   lose        holds the prop until t, then it is gone (bị giật mất)
//   putIn       reach down/forward, the prop disappears at t (cất vào ngăn tủ, bỏ vào túi)
//   takeOut     reach in, the prop appears in the hand at t (lấy ra)
//   press       both hands pressing down slowly (ép hoa vào trang sách)
//   dip         crouched, arms dipping in and out (nhúng săm vào chậu nước)
//   eat         hand to mouth and back (ăn kem, ăn xôi)
//   wakeUp      lying until t, then sits bolt upright on the bed edge and looks around (bật dậy, ngơ ngác) — needs bed: true
//   sweep       head turns left and right (nhìn quanh)

const cyc = (T, t, a, b, period, t0 = 0, t1 = 1e9, rest = null) => {   // a ↔ b every period/2 between t0 and t1
  if (t < t0 || t > t1) return rest || a; const k = ((t - t0) % period) / period; return T.posesAt3(k, [[0, a], [0.5, b], [1, a]]);
};
const near = (t, at, w = 0.35) => Math.max(0, 1 - Math.abs(t - at) / w);

export function actPose(T, t, d, base) {
  const at = d.t ?? 0.5, dur = d.dur ?? 0.6;
  switch (d.name) {
    case 'write': return cyc(T, t, 'sitStudy', 'sitDesk', d.period ?? 0.7, d.t ?? 0, d.t1);
    case 'nudge': return t < at - 0.2 || t > at + dur ? (base || 'sitDesk') : T.posesAt3(t, [[at - 0.2, base || 'sitDesk'], [at, 'passNote'], [at + dur, base || 'sitDesk']]);
    case 'rubHands': return cyc(T, t, 'holdFront', 'hunch', d.period ?? 0.45, d.t ?? 0, d.t1);
    case 'snatch': return T.posesAt3(t, [[0, base || 'stand'], [at - 0.25, 'reach'], [at + 0.15, 'reach'], [at + 0.5, 'holdFront']]);
    case 'lose': return T.posesAt3(t, [[0, 'holdFront'], [at, 'holdFront'], [at + 0.25, 'scared']]);
    case 'putIn': return T.posesAt3(t, [[0, base || 'holdFront'], [at - 0.35, 'reach'], [at + 0.2, 'reach'], [at + 0.7, 'stand']]);
    case 'takeOut': return T.posesAt3(t, [[0, base || 'stand'], [at - 0.35, 'reach'], [at + 0.15, 'reach'], [at + 0.6, 'holdFront']]);
    case 'press': return cyc(T, t, 'sitStudy', 'reach', d.period ?? 1.6, d.t ?? 0, d.t1, base);
    case 'dip': return cyc(T, t, 'crouch', 'kneel', d.period ?? 1.0, d.t ?? 0, d.t1);
    case 'eat': return cyc(T, t, 'holdFront', 'phone', d.period ?? 1.4, d.t ?? 0, d.t1);
    case 'sweep': { const p = T.POSES3[base || 'stand'] || T.POSES3.stand; return { ...p, head: [0, Math.sin(t * (d.speed ?? 2.2)) * 38, 0] }; }
    case 'wakeUp': { if (t < at) return 'lie'; const p = T.POSES3.sitBed; return { ...p, head: [4, Math.sin((t - at) * 2.4) * 34 * Math.min(1, (t - at) * 2), 0] }; }
    default: return base;
  }
}
// prop visibility for the actions that move a prop in or out of the hand
export function actProp(t, d, o) {
  if (!o) return; const at = d.t ?? 0.5;
  if (d.name === 'putIn' || d.name === 'lose') o.visible = t < at;
  else if (d.name === 'takeOut' || d.name === 'snatch') o.visible = t >= at;
}
// wakeUp: lying on the mattress until t, then sitting on the bed edge facing out (the template's bed helper placed it lying)
export function actWake(ch, t, d, lie, sit) {
  if (d.name !== 'wakeUp') return; const s = t < (d.t ?? 0.5) ? lie : sit;
  ch.position.set(s[0], s[1], s[2]); ch.rotation.set(0, s[3] ?? 0, 0);
}
// 3.3.0: the object an action implies, added to the hand when the cast entry holds nothing (the auditor failed a 'write' with no pen)
export const ACTION_PROPS = { write: 'pen', eat: 'food', press: 'flowerBook', rubHands: null, dip: null };
export const ACTION_NAMES = ['write', 'nudge', 'rubHands', 'snatch', 'lose', 'putIn', 'takeOut', 'press', 'dip', 'eat', 'wakeUp', 'sweep'];
