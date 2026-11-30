# 3.0 engine additions (read when a script needs action, a new world, a creature, a metaphor or a film camera move)

Everything is on `T` inside `init`/`draw`. Helpers are pure functions of `t` (shot-local seconds) and place the character
themselves; two-person helpers return `[poseA, poseB]`. Demo of every item: `examples/v3-action` (sheet: `--sheet --scale 0.4`).

## Topic readiness (Stage 1b, before set_match)
`python tools/readiness.py --script <file>` → the matching topic packs (`packs/topics.json`, 23 topics), % ready, the sets,
costumes, creatures, metaphors, actions, cameras, look, music mood, palette and shot recipes to use. Use those before inventing.

## Rig (rig3d.js)
- `chest2: [pitch, yaw, roll]` upper-back bend (max 40°) — hunch, recoil, look up a wall. `clavL/clavR: [up, fwd]` (-1..1) shrug or reach.
- Outfit `body: {...BODY keys}` overrides proportions; `girth` scales the torso width.

## Actions — `T.act3.*` (act30.js)
| call | what | notes |
|---|---|---|
| `fall(ch, t, {t0, dir, getUp})` | back / front / left / right, lands at t0+0.56 | `getUp: time` stands up; `T.act3.impacts('fall',{t0})` for shake/SFX |
| `slip`, `stumble` | walk → slip onto the back / trip and recover | `from, yaw, speed` |
| `push(a, b, t, {t0, power, fall})` | a shoves b; b staggers or falls | place a 1 m from b facing it |
| `drag(a, b, t, …)`, `piggyback(a, b, t, {from, to})` | carry / drag a person | |
| `speedVault`, `kongVault(ch, t, {wall, h, speed})` | over an obstacle at distance `wall`, height `h` | build the obstacle yourself |
| `wallClimb(ch, t, {wall, h})` | run, hang, pull up, over, drop | wall ≤ 2.4 m |
| `jumpDownRoll(ch, t, {h})` | step off a ledge, land, forward roll | place ch on the ledge top |
| `slideUnder`, `crawl`, `ladder({at, yaw, h})`, `pushHeavy(ch, obj, t)` | | |
| `dodge`, `hitReact({dir})`, `kick` | short reactions, blend over any pose (`pose:`) | |
| `LIE.back/front/left/right`, `getUp(t, {from})`, `mirror(pose)` | poses | |

## Cameras — `T.cam3.shot(camera, t, name, o)` (camera30.js)
All `T.camShot` names plus: `dollyZoom` (vertigo) · `arc` · `orbit360` · `bulletTime` (half turn, for freezes) · `rail` (side
tracking) · `craneUp` (reveal) · `topDown` · `groundTrack` (lens at 25 cm) · `steadicam` (behind) · `snorricam` (chest rig) ·
`heroLow` · `flyThrough` (`path`) · `whipPan` · `fgPass` (`fg` foreground wipe) · `overhead` · `dutchPush` · `rackPush`.
`T.cam3.shake(camera, t, times, 'impact'|'land'|'boom'|'rumble')` after the framing. `T.cam3.autoCam(shot)` picks a name from the
shot's tags/words when shots.json says `"camera": "auto"`. `T.cam3.flare(st, pos, color)` anamorphic streak on a light.
Rooms are closed boxes: keep `dist` small indoors (walls block the lens).

## People — `T.ppl.*` (people30.js), always from a roster role
`age(ROLE, 'baby'|'kid'|'teen'|'adult'|'elder')` (+ `agePose(pose, age)` for the elder stoop) · `build(ROLE, 'big'|'slim'|'muscle'|'tall'|'short')` ·
`creature(ROLE, 'robot'|'alien'|'zombie'|'ghost'|'skeleton'|'monster')` then `creatureKit(ch)` (ghost: `character(o, {ghost: T.ppl.ghostOpts})`), `zombify(pose, t)` ·
`costume(ch, name)`: knight astronaut cowboy pharaoh soldier wizard viking pirate surgeon king queen ninja roman detective superhero caveman; `capeSway(out, t, speed)`.

## Topic sets — `T.topic.<name>(st, o)` (topics30.js), look in `T.topic.TOPIC_LOOK`
desert · jungle · cave · volcano · arctic · canyon · egyptTemple · castleHall · medievalVillage · wildWest · romanForum · trench ·
office · courtroom · airplaneCabin · carInterior · subwayCar · prisonCell · operatingRoom · spaceStation · bloodVessel ·
hauntedHouse · ruinedCity. Subject spot near [0,0,0], open side +z. `const st = T.cine.stage(T, { look: T.topic.TOPIC_LOOK.cave }); T.topic.cave(st);`

## Metaphors — `T.meta.*` (metaphor30.js), recipes in `packs/metaphors.json`
hourglass · clock · dice · scale · bigNumber · battery · barChart · arrow · globe · calendar · moneyStack · heart · lightbulb ·
question · sizeLine · timeline. Each returns a Group; animate with `.set(k or t)` in draw.

## Physics — `T.phys.*` (phys30.js, Rapier, baked)
At the top of the shot module: `import { ready } from '/engine/phys30.js'; await ready();`. In init:
`const sim = T.phys.bake({ dur, bodies: [{ obj, shape: 'box'|'ball', size|r, vel, spin, restitution }], static: [...], start })` or
`T.phys.debris(st, { at, n, power, start })`; in draw `sim.apply(t)`. Baked once, so renders stay deterministic.

## Mocap — `T.mocap.*` (mocap30.js)
`import * as mocap from '/engine/mocap30.js'; const clip = await mocap.load('/refs/mocap/x.bvh');` then
`ch.pose(T.mocap.apply(ch, clip, t, { loop, inPlace, from, yaw, speed }))`. Mixamo/CMU bone names are mapped; hands and feet
become IK targets, so mocap blends with `flow3`. Use only CC0 / free / CC-BY takes (`packs/asset_sources.json`).

## Outside models — `T.assets.*` (assets30.js)
`import * as assets from '/engine/assets30.js'; await assets.load('tank', '/refs/assets/kenney/tank.glb');` then in init
`st.add(T.assets.place('tank', { height: 2.4, at, yaw, palette }))`. Materials are re-made in the channel look (toonify).
Only CC0 packs (Kenney, Quaternius, KayKit, Poly Haven). Downloading is the user's call: ask first.
