# 3.0 engine additions (read when a script needs action, a new world, a creature, a metaphor or a film camera move)

Everything is on `T` inside `init`/`draw`. Helpers are pure functions of `t` (shot-local seconds) and place the character
themselves; two-person helpers return `[poseA, poseB]`.

## Topic readiness (step 2.2)
`python tools/readiness.py --script <file>` → the matching topic packs (`packs/topics.json`, 23 topics), % ready, the sets,
costumes, creatures, metaphors, actions, cameras, look, music mood, palette and shot recipes to use. Use those before inventing.

## Rig (rig3d.js)
- `chest2: [pitch, yaw, roll]` upper-back bend (max 40°) — hunch, recoil, look up a wall. `clavL/clavR: [up, fwd]` (-1..1) shrug or reach.
- Outfit `body: {...BODY keys}` overrides proportions; `girth` scales the torso width.

## Cameras — `T.cam3.shot(camera, t, name, o)` (camera30.js)
All `T.camShot` names plus: `dollyZoom` (vertigo) · `arc` · `orbit360` · `bulletTime` (half turn, for freezes) · `rail` (side
tracking) · `craneUp` (reveal) · `topDown` · `groundTrack` (lens at 25 cm) · `steadicam` (behind) · `snorricam` (chest rig) ·
`heroLow` · `flyThrough` (`path`) · `whipPan` · `fgPass` (`fg` foreground wipe) · `overhead` · `dutchPush` · `rackPush`.
`T.cam3.shake(camera, t, times, 'impact'|'land'|'boom'|'rumble')` after the framing. `T.cam3.autoCam(shot)` picks a name from the
shot's tags/words when shots.json says `"camera": "auto"`. `T.cam3.flare(st, pos, color)` anamorphic streak on a light.
Rooms are closed boxes: keep `dist` small indoors (walls block the lens).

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

## Outside models — `T.assets.*` (assets30.js)
`import * as assets from '/engine/assets30.js'; await assets.load('tank', '/refs/assets/kenney/tank.glb');` then in init
`st.add(T.assets.place('tank', { height: 2.4, at, yaw, palette }))`. Materials are re-made in the channel look (toonify).
Only CC0 packs (Kenney, Quaternius, KayKit, Poly Haven). Downloading is the user's call: ask first.
