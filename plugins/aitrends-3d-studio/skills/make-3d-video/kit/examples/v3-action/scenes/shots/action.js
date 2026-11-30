// v3-action (3.0): one shot per new action, camera, people kit, metaphor, physics and mocap; then a tour of the 23 topic sets.
import { registerShot } from '/engine/core.js';
import { ready as physReady } from '/engine/phys30.js';
import * as mocap from '/engine/mocap30.js';
import { HERO, BRO, RIVAL, BESTIE, GRANDPA, KID } from '../cast.js';
await physReady();
const wave = await mocap.load('/examples/v3-action/mocap/wave.bvh');

const PI = Math.PI;
const stage = (T, name, o = {}) => { const st = T.cine.stage(T, { look: o.look || T.topic.TOPIC_LOOK[name] || 'clearDay', fov: 34, shadowSize: 18, ...o }); T.topic[name](st, o); return st; };
const block = (T, st, w, h, d, x, z, c = '#9a8a78') => { const b = T.box(w, h, d, T.mat(c, { rough: 0.8 }), x, h / 2, z); st.add(b); return b; };
const look = (s, t, ch) => ch.face({ expr: 'determined', t, blink: true });

// ---------------------------------------------------------------- two people
registerShot('push', {
  init(T) { const st = stage(T, 'ruinedCity'); const a = st.add(T.character(HERO).place(0, 0, -0.6, 0)), b = st.add(T.character(RIVAL).place(0, 0, 0.4, PI)); return { st, a, b }; },
  draw(s, t, info, T) { const [pa, pb] = T.act3.push(s.a, s.b, t, { t0: 0.8, power: 1.2, fall: true }); s.a.pose(pa).face({ expr: 'angry', t, blink: true }); s.b.pose(pb).face({ expr: 'shocked', t, blink: true });
    T.cam3.shot(s.st.camera, t, 'arc', { a: s.a, b: s.b, dur: info.dur }); T.cam3.shake(s.st.camera, t, T.act3.impacts('push', { t0: 0.8, fall: true }), 'impact'); },
});
registerShot('drag', {
  init(T) { const st = stage(T, 'jungle'); const a = st.add(T.character(BRO).place(0, 0, 0, 0)), b = st.add(T.character(HERO)); return { st, a, b }; },
  draw(s, t, info, T) { const [pa, pb] = T.act3.drag(s.a, s.b, t, { t0: 0.3, t1: 3, dist: 2 }); s.a.pose(pa).face({ expr: 'determined', t, blink: true }); s.b.pose(pb).face({ expr: 'dizzy', t });
    T.cam3.shot(s.st.camera, t, 'overhead', { a: s.a, b: s.b, dur: info.dur }); },
});
registerShot('piggy', {
  init(T) { const st = stage(T, 'romanForum'); const a = st.add(T.character(BRO).place(-1, 0, 2, 0)), b = st.add(T.character(BESTIE)); return { st, a, b }; },
  draw(s, t, info, T) { const [pa, pb] = T.act3.piggyback(s.a, s.b, t, { from: [-1, 2], to: [-1, -1.5], t0: 0.2, t1: 3.2 }); s.a.pose(pa).face({ expr: 'smile', t, blink: true }); s.b.pose(pb).face({ expr: 'happy', t, blink: true });
    T.cam3.shot(s.st.camera, t, 'rail', { a: s.a, dur: info.dur, side: -1, dist: 0.8 }); },
});
// ---------------------------------------------------------------- falls
registerShot('slip', {
  init(T) { const st = stage(T, 'office'); const a = st.add(T.character(HERO).place(-0.3, 0, 1.6, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.slip(s.a, t, { t0: 1.0, speed: 1.1 })).face({ expr: t > 1 ? 'shocked' : 'neutral', t, blink: true });
    T.cam3.shot(s.st.camera, t, 'groundTrack', { a: s.a, dur: info.dur, dist: 1.5 }); T.cam3.shake(s.st.camera, t, T.act3.impacts('slip', { t0: 1 }), 'land'); },
});
registerShot('fallside', {
  init(T) { const st = stage(T, 'courtroom'); const a = st.add(T.character(RIVAL).place(0, 0, 0, 0.3)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.fall(s.a, t, { t0: 0.6, dir: 'left', getUp: 2.0 })).face({ expr: 'scared', t, blink: true });
    T.cam3.shot(s.st.camera, t, 'medium', { a: s.a, dur: info.dur, dist: 1.5 }); },
});
registerShot('stumble', {
  init(T) { const st = stage(T, 'medievalVillage'); const a = st.add(T.character(HERO).place(0, 0, 4, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.stumble(s.a, t, { t0: 0.9 })).face({ expr: 'surprised', t, blink: true }); T.cam3.shot(s.st.camera, t, 'rail', { a: s.a, dur: info.dur }); },
});
// ---------------------------------------------------------------- parkour
registerShot('speedvault', {
  init(T) { const st = stage(T, 'wildWest'); block(T, st, 2.2, 0.95, 0.5, 0, -0.5, '#7a5a3a'); const a = st.add(T.character(HERO).place(0, 0, 3.5, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.speedVault(s.a, t, { wall: 4, h: 0.95, t0: 0.2, speed: 3.6 })); look(s, t, s.a); T.cam3.shot(s.st.camera, t, 'rail', { a: s.a, dur: info.dur, lead: -0.3 }); },
});
registerShot('kongvault', {
  init(T) { const st = stage(T, 'canyon'); block(T, st, 2.4, 1.0, 0.6, 0, 0, '#a86a3a'); const a = st.add(T.character(BRO).place(0, 0, 4, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.kongVault(s.a, t, { wall: 4, h: 1.0, t0: 0.2, speed: 3.8 })); look(s, t, s.a); T.cam3.shot(s.st.camera, t, 'heroLow', { a: s.a, dur: info.dur, side: -1, dist: 2.2, yaw: 1.2 }); },
});
registerShot('wallclimb', {
  init(T) { const st = stage(T, 'desert'); block(T, st, 6, 2.0, 0.4, 0, -0.2, '#c8a878'); const a = st.add(T.character(HERO).place(0, 0, 3, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.wallClimb(s.a, t, { wall: 3.2, h: 2.0, t0: 0.1 })); look(s, t, s.a); T.dolly(s.st.camera, t, [[0, { pos: [5.5, 1.5, 3.2], look: [0, 1.3, 0.6], fov: 36 }], [info.dur, { pos: [4.6, 2.0, 1.4], look: [0, 1.6, -0.4], fov: 36 }]]); },
});
registerShot('jumproll', {
  init(T) { const st = stage(T, 'trench', { look: 'overcast' }); block(T, st, 2, 1.5, 2, 0, 3.2, '#6a5a48'); const a = st.add(T.character(HERO).place(0, 1.5, 2.8, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.jumpDownRoll(s.a, t, { h: 1.5, t0: 0.3 })); look(s, t, s.a); T.cam3.shot(s.st.camera, t, 'full', { a: [0, 1, 0.6], dur: info.dur, dist: 1.6, yaw: PI / 2 }); },
});
registerShot('slide', {
  init(T) { const st = stage(T, 'egyptTemple'); const bar = block(T, st, 2.5, 0.12, 0.12, 0, 0, '#6a4a2a'); bar.position.y = 0.9; for (const x of [-1.2, 1.2]) block(T, st, 0.12, 0.9, 0.12, x, 0, '#6a4a2a'); const a = st.add(T.character(BESTIE).place(0, 0, 4.5, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.slideUnder(s.a, t, { t0: 0.75, speed: 4 })); look(s, t, s.a); T.cam3.shot(s.st.camera, t, 'groundTrack', { a: s.a, dur: info.dur, side: -1 }); },
});
// ---------------------------------------------------------------- moving
registerShot('crawl', {
  init(T) { const st = stage(T, 'cave'); const a = st.add(T.character(HERO).place(0, 0, 2, PI)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.crawl(s.a, t, { t0: 0, speed: 0.5 })); s.a.face({ expr: 'scared', t, blink: true }); T.cam3.shot(s.st.camera, t, 'rail', { a: s.a, dur: info.dur, dist: 0.6 }); },
});
registerShot('ladder', {
  init(T) { const st = stage(T, 'arctic'); const lad = T.W.ladder ? T.W.ladder({ h: 4 }) : null; if (lad) { lad.position.set(0, 0, 0); st.add(lad); } block(T, st, 3, 4, 0.3, 0, -0.35, '#8aa0c0');
    const a = st.add(T.character(BRO)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.act3.ladder(s.a, t, { at: [0, -0.1], yaw: PI, t0: 0.2, h: 4 })); look(s, t, s.a); T.cam3.shot(s.st.camera, t, 'dollyZoom', { a: s.a, dur: info.dur, yaw: PI + 0.5, dist: 3.2 }); },
});
registerShot('heavy', {
  init(T) { const st = stage(T, 'volcano'); const crate = block(T, st, 1.2, 1.2, 1.2, 0, -0.7, '#7a5a3a'); crate.userData.dynamic = true; const a = st.add(T.character(HERO).place(0, 0, 0.75, PI)); return { st, a, crate }; },
  draw(s, t, info, T) { s.a.pose(T.act3.pushHeavy(s.a, s.crate, t, { t0: 0.4, t1: 3.4, dist: 1.4, gap: 0.62, handY: 0.95 })).face({ expr: 'angry', t, blink: true }); T.cam3.shot(s.st.camera, t, 'heroLow', { a: s.a, dur: info.dur, yaw: 1.3, dist: 1.5 }); },
});
registerShot('fight', {
  init(T) { const st = stage(T, 'courtroom'); const a = st.add(T.character(HERO).place(-0.45, 0, 0, PI / 2)), b = st.add(T.character(RIVAL).place(0.55, 0, 0, -PI / 2)); return { st, a, b }; },
  draw(s, t, info, T) { s.a.pose(T.act3.kick(s.a, t, { t0: 0.6 })).face({ expr: 'angry', t, blink: true }); s.b.pose(T.act3.hitReact(s.b, t, { t0: 0.92, dir: 'front', pose: T.act3.dodge(s.b, t, { t0: 2.0 }) })).face({ expr: 'shocked', t, blink: true });
    T.cam3.shot(s.st.camera, t, 'bulletTime', { a: s.a, b: s.b, dur: info.dur, dist: 1 }); T.cam3.shake(s.st.camera, t, T.act3.impacts('kick', { t0: 0.6 }), 'impact'); },
});
// ---------------------------------------------------------------- people
registerShot('ages', {
  init(T) { const st = stage(T, 'spaceStation'); const P = T.ppl, list = [P.age(KID, 'baby'), P.age(HERO, 'kid'), P.age(HERO, 'teen'), HERO, P.age(GRANDPA, 'elder'), P.build(BRO, 'big'), P.build(BESTIE, 'slim'), P.build(RIVAL, 'muscle')];
    const chs = list.map((o, i) => st.add(T.character(o).place(-2.45 + i * 0.7, 0, -1.2 - (i % 2) * 0.3, 0))); return { st, chs, list }; },
  draw(s, t, info, T) { s.chs.forEach((c, i) => c.pose(T.ppl.agePose(T.idle3('stand', t, { seed: i }), s.list[i].age)).face({ expr: 'smile', t, blink: true })); T.cam3.shot(s.st.camera, t, 'wide', { a: [0, 1.2, -1.3], dur: info.dur, dist: 0.62 }); },
});
registerShot('costumes', {
  init(T) { const st = stage(T, 'castleHall'); const names = ['knight', 'astronaut', 'cowboy', 'pharaoh', 'soldier', 'wizard', 'viking', 'pirate', 'surgeon', 'king', 'ninja', 'detective'];
    const chs = names.map((n, i) => { const c = st.add(T.character(i % 2 ? BRO : HERO).place(-3.3 + i * 0.6, 0, -2 - (i % 2) * 0.5, 0)); T.ppl.costume(c, n); return c; }); return { st, chs }; },
  draw(s, t, info, T) { s.chs.forEach((c, i) => c.pose(T.idle3('stand', t, { seed: i })).face({ expr: 'neutral', t, blink: true })); T.cam3.shot(s.st.camera, t, 'wide', { a: [0, 1.2, -2.2], dur: info.dur, dist: 0.68 }); },
});
registerShot('creatures', {
  init(T) { const st = stage(T, 'hauntedHouse'); const kinds = ['robot', 'alien', 'zombie', 'skeleton', 'monster'];
    const chs = kinds.map((k, i) => { const c = st.add(T.character(T.ppl.creature(BRO, k)).place(-2 + i * 1.0, 0, -1.5, 0)); T.ppl.creatureKit(c); return c; });
    chs.push(st.add(T.character(T.ppl.creature(BESTIE, 'ghost'), { ghost: T.ppl.ghostOpts }).place(2.9, 0.3, -2, -0.4))); return { st, chs }; },
  draw(s, t, info, T) { s.chs.forEach((c, i) => { let p = T.idle3('stand', t, { seed: i }); if (i === 2) p = T.ppl.zombify(p, t); c.pose(p).face({ expr: i === 2 ? 'dizzy' : 'neutral', t, blink: true }); }); T.cam3.shot(s.st.camera, t, 'dutchPush', { a: [0.4, 1.3, -1.5], dur: info.dur, dist: 2.2 }); },
});
// ---------------------------------------------------------------- metaphors, physics, mocap
registerShot('meta', {
  init(T) { const st = T.cine.stage(T, { look: 'interiorWarm', fov: 34 }); T.topic.office(st); const M = T.meta;
    const items = { hg: M.hourglass(), clk: M.clock(), dice: M.dice(), sc: M.scale(), bat: M.battery(), bars: M.barChart([0.3, 0.7, 0.5, 1]), globe: M.globe({ r: 0.55 }), heart: M.heart(), bulb: M.lightbulb(), q: M.question(), cal: M.calendar(), cash: M.moneyStack() };
    const xs = Object.values(items); xs.forEach((g, i) => { g.position.set(-3.3 + (i % 6) * 1.3, i < 6 ? 0 : 0, i < 6 ? -1.2 : 0.6); st.add(g); });
    items.globe.position.y = 0.6; items.heart.position.y = 0.7; return { st, items }; },
  draw(s, t, info, T) { const I = s.items, k = (t / info.dur); I.hg.set(k); I.clk.set(3 + t * 2); I.dice.set(t, { t0: 0.3, face: 6 }); I.sc.set(Math.sin(t * 1.5)); I.bat.set(1 - k); I.bars.set(k * 1.4); I.globe.set(t); I.heart.set(t, 90); I.bulb.set(k > 0.5 ? 1 : 0); I.cal.set(1 + t * 3); I.cash.set(k);
    T.cam3.shot(s.st.camera, t, 'fgPass', { a: [0, 0.8, -0.3], fg: [1.6, 1, 3.5], dur: info.dur }); },
});
registerShot('physics', {
  init(T) { const st = stage(T, 'ruinedCity'); const deb = T.phys.debris(st, { at: [0, 1.2, -2], n: 40, power: 5, start: 0.6, dur: 3.5, color: '#9a8a7a' });
    const balls = [0, 1, 2].map(i => st.add(T.sphere(0.25, T.mat(['#ff5a3a', '#3a8aff', '#ffd84a'][i]), -1.5 + i * 1.5, 3 + i, 1)));
    const sim = T.phys.bake({ dur: 4, bodies: balls.map(b => ({ obj: b, shape: 'ball', r: 0.25, restitution: 0.75, vel: [0.5, 0, 0] })) }); const a = st.add(T.character(HERO).place(2.5, 0, 1, -0.6)); return { st, deb, sim, a }; },
  draw(s, t, info, T) { s.deb.apply(t); s.sim.apply(t); s.a.pose(T.idle3('scared', t)).face({ expr: 'shocked', t, blink: true }); T.cam3.shot(s.st.camera, t, 'wide', { a: [0, 1, -1], dur: info.dur, dist: 0.75 }); T.cam3.shake(s.st.camera, t, [0.6], 'boom'); },
});
registerShot('mocap', {
  init(T) { const st = stage(T, 'airplaneCabin'); const a = st.add(T.character(BESTIE).place(0, 0, 0.4, 0)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(T.mocap.apply(s.a, wave, t, { loop: true, inPlace: true })).face({ expr: 'happy', t, blink: true }); T.cam3.shot(s.st.camera, t, 'full', { a: s.a, dur: info.dur }); },
});
// ---------------------------------------------------------------- topic set tour (1.2 s each, wide from the subject spot)
const TOUR = ['desert', 'jungle', 'cave', 'volcano', 'arctic', 'canyon', 'egyptTemple', 'castleHall', 'medievalVillage', 'wildWest', 'romanForum', 'trench', 'office', 'courtroom', 'airplaneCabin', 'carInterior', 'subwayCar', 'prisonCell', 'operatingRoom', 'spaceStation', 'bloodVessel', 'hauntedHouse', 'ruinedCity'];
const CAMT = { carInterior: [[-0.3, 1.45, 1.6], [0.4, 1.0, -1.5]], prisonCell: [[1.8, 1.8, 2.1], [-0.3, 0.9, -1]], subwayCar: [[0, 1.7, 4.5], [0, 1.1, -4]], airplaneCabin: [[0, 1.75, 3.6], [0, 1.0, -4]], spaceStation: [[0, 1.8, 3.2], [0, 1.4, -4]], bloodVessel: [[0, 2.2, 3.6], [0, 2, -6]], office: [[2.5, 2.2, 6], [0, 1, -3]], courtroom: [[2, 2.2, 6], [0, 1, -4]], castleHall: [[0, 2.4, 8], [0, 1.8, -6]], operatingRoom: [[2.5, 2.2, 3.8], [0, 0.9, -0.5]], hauntedHouse: [[2.5, 2, 4], [-1, 1, -3]], cave: [[0, 1.8, 6], [0, 1.2, -4]] };
for (const n of TOUR) registerShot('set_' + n, {
  init(T) { const st = stage(T, n); const car = n === 'carInterior'; const a = st.add(T.character(HERO).place(car ? 0.42 : 0, car ? 0.28 : 0, car ? 0.15 : 0, 0)); return { st, a }; },
  draw(s, t, info, T) { s.a.pose(n === 'carInterior' ? 'sit' : T.idle3('stand', t)).face({ expr: 'neutral', t, blink: true }); const c = CAMT[n] || [[0, 2.6, 9], [0, 1.4, -4]];
    T.dolly(s.st.camera, t, [[0, { pos: c[0], look: c[1], fov: 40 }], [info.dur, { pos: [c[0][0] * 0.9, c[0][1], c[0][2] * 0.92], look: c[1], fov: 40 }]]); },
});
