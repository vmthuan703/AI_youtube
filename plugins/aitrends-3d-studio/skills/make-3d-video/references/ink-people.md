# People of the channel

## 5.0.0: the 2D village people are the default (approved 2026-12-13)
Style `veTay` (the default of `channel/brand.json`) draws every person with the 2D pen: even navy outline, flat colour, long soft-boxy face, round
eyes, small `c` ears, proportions measured from the approved drawings. The hidden puppet (`rig3d.js`) still does poses, seats, walking, shadows, held props and
`--qc`, so shots are written exactly as before (`T.character`, `pose`, `flow3`, `walkTo`, `face`, `hold`). Code: `engine/nguoi2d*.js`.
- **The nine hand-made designs** (`nv` on the roster role; a role with the same `ink` gets it too):
  | nv | role | looks |
  |---|---|---|
  | `teo` | TEO_ROLE | yellow T-shirt, blue shorts, blue dép tổ ong, plaster on the shin |
  | `ti` | TI_ROLE | shaved head with a scar, red-striped white T-shirt, green shorts, white dép tổ ong |
  | `me` | MOM_QUE_ROLE, MOM_QUE_CHAN_ROLE | low bun, earth-orange buttoned shirt, navy trousers |
  | `bo` | DAD_QUE_ROLE | short hair, stubble, white short-sleeved shirt, dark shorts |
  | `batu` | BA_TU_ROLE | torn nón, grey bun, plum áo bà ba, a stoop |
  | `kia` | DOI_KIA_ROLE | Tèo's shape, wet hair, pale skin, faded shirt, barefoot |
  | `mada` | TEO_MA_ROLE | green-grey skin, weed in the hair |
  | `bac` / `co` | NGUOI_LANG_ROLE / NGUOI_LANG_2_ROLE | farmer with nón lá / woman with nón lá and a ponytail |
- **Any other role** gets a plain figure in the same pen, made from its own age, hair and clothes colours (`nvOf`). `nv2d: { mau: '#…' }` changes fields of a design for one role
  (fields: `engine/nguoi2d_dan.js`). Faces, hands and states (`wet`, `barefoot`, `scar`, `welts`, `mud`, `marks5`, `noHat`) work as before.
- **No tank tops** (áo ba lỗ, áo may ô) on this cast: user's decision. Shirts are worn, never hung on the figure: if a shirt looks loose in a still, fix it.
- **Distances changed**: legs are shorter than the 4.9 people's. A squat lowers itself to the floor and seated feet reach for the floor; a root `y` tuned for an old shot must be looked at again.
- **Still drawn the old way / weak**: hats other than nón lá (kepi, helmet), the long áo dài flap, stethoscopes and badges are not drawn: give such a role a prop or a hand-made design
  first. First-person and ghost hands that a project models in 3D (`ghostHand`, own-hand shots) keep their 3D look: prefer the arms of `T.povArms`.
- **QC**: `contrast` is red below ΔE 15 for these people (25 for the others), because every shape has its own navy outline. White shirts on pale sand in a far shot still go red: move the person or change `nv2d.mau`.
- **Walks** pace themselves to the shorter legs (`walkTo`, `turn3`, `walkPose3`). `T.pov` draws the two forearms in the same pen.
- Back to the round 4.9 people: `"people": "miko"` in the project's `config.json`. Style `cine` (older projects) never changes.

## 5.1.0: sitting, squatting, lying, and where the camera stands (user, 2026-12-13)
The user rejected the first 2D scenes: "tư thế ngồi chưa chuẩn, tư thế nằm cũng vậy, nếu khó vẽ quá hãy làm góc quay khác, nhất định không để nhìn mất tự nhiên".
**Rule: never ship an unnatural body. First use the right pose, then turn the person or move the camera, then change the shot (close-up of the face, the hands, the thing).**
- **The engine now does the bodies.** A low pose is recognised from its numbers (`dang2D` in rig3d.js): squat (knees above the hips, flat soles, back ≤ 34°),
  hugged knees, cross-legged, legs out, on a seat, lying. Hips come down onto the real seat under them, feet reach the floor, idle hands lie on the knees or thighs,
  a head near a pillow (`userData.pillow`, every `pillowAt` set) slides onto it. Your own exact numbers: `pose.that = true`.
- **Camera for low poses** (0° = facing the lens):
  | pose | good | avoid |
  |---|---|---|
  | squat, hugged knees, washing at the pond | 30–120° (side, 3/4) | the front: knees, belly and arms melt into one blob (QC amber) |
  | legs out on the floor | 35–120° | the front: the legs disappear (QC red) |
  | cross-legged, kneeling, on a stool or bed edge | any; 3/4 reads best | a stool straight from behind hides the legs |
  | lying | level, straight from the open side of the bed (5.3.0, below) | any diagonal or high camera, from above, head or feet first (QC red over 15° on screen) |
- A bed scene with someone sitting beside it: see 5.3.0 (level side camera).
- **Rolling a sleeper**: set the place first, then `ch.lan(r)` (works the pose out again at that roll). Never write `ch.rotation.z` after `pose()`: the hips swing off the bed.
- **Things in the hands**: a fan, a fishing rod or a tool must point at what it is used on (the fan at the sleeper), leave the faces free, and stay thin enough for the hand to
  cover it (rod `k` about 2.2, not 4.5). A long pole across the body runs sideways (`dyaw` about 1.5): tilted toward the lens it swallows the hands.
- **Contact**: a basket floats on the water or stands on a step, never in between; a lying or seated body needs its dark contact shadow on the mat (automatic).
- **Check:** `--qc` has the kind `pose` (seat gap, lying along the lens, front squat, head beside the pillow). `qcIgnore: ["pose"]` or `ch.userData.noPoseCheck = true` only for a joke that needs it.
  `node render.mjs --project P --poses` renders the 18 low poses from 6 directions: pick the angle there before writing a special shot.

## 5.6.0: hand-made drawings are alive by default (the2d.js)
- A drawing of your own in a 3D set is a card: `import { the, tien, ve, veKhung, svgKhung, veNam, NVS, UNIT, S, X, F, T } from '/engine/the2d.js'`, `s.c = the(st, { box, m, at }, (t) => svg)` in
  `init`, `s.c.update(t)` in `draw`. Don't copy a card helper into the project: only cards of `the2d.js` are seen by motion QC.
- People drawn with `ve` / `veKhung` / `veNam` / `dau` on a card or in a `kind: '2d'` shot breathe, sway, blink and look around by themselves. Pass `tho`, `dau`, `kh.lx` only to steer them.
  Somebody must not breathe (a body, a statue): `nin: 'the reason'`. `NVS.kia` never blinks by itself; close the eyes with `kh: { mat: 'nham' }` when the story wants the blink.
- Breath alone is not enough for a shot (1–2 % of the picture moves, the gate needs 7 %): add the action of the line, water, light, smoke, or a push (`tien(g, t, 0.08)`, a camera move).
- QC `frame` (red): the crown or hat of a drawn head within 6 % of the top edge, or a cut face. A tilt that passes the head and ends with it whole is fine.

## 5.5.0: sitting down and getting up (dongTac)
Never blend two POSES3 by hand to sit a 2D person down: the feet tip, the body turns and the frame pops in. Use:
```js
// init, after placing the person where they SIT:  const c = K.camDongTac(s.a, 'ngoiGhe', { goc: 50 });   // one camera that holds the whole move
// draw, before face():                             const r = K.dongTac(s.st, s.a, 'ngoiGhe', t, { xuong: 0.5, len: 3.4, ghe: 0.4 });   // r.k 0 standing … 1 sitting, r.xong end of the move
```
- `ten`: `xom` `voRau` `ngoiGhe` `quy` `xepBang` `bet` `boGoi`. Down takes 1.4–1.9 s, up 1.3–1.7 s: the shot must be at least that long after `xuong`. `nhanh: 1.2` is a little faster; over 1.5 looks nervous.
- No `len` = stays down. `bat: 'ngoi'` = starts in the pose (for getting up only). `chanTran: false` keeps the sandals on for `quy` and `xepBang` (yard); on a mat leave it out.
- `goc` 30–70 or -30 to -70, same limits as the frames. `guc`, `om`, `be` and lying have no way in: cut into them.
- The rhythm lives in `blender/chuyen_dong.py` (keys per pose, baked to `engine/nguoi2d_nhip.js`). Blender is only needed to change it.
- `node render.mjs --project P --dong-tac [ten,ten]` films them all; recipes in `tools/dong_tac_shot.js`.

## 5.4.0: approved frames (khung mẫu) for every hard pose
A hard pose is a drawing + a camera + a seat, chosen together. Never bend the standing figure into it, never film it from above or from behind.
- `K.vaoKhung(ch, ten, { t, voi, mat, chanTran, lat })` every frame before `face()`; `cam = K.camKhung(ch, { goc: 50, xa: 4, fov: 25, cao, lech })` gives `{ pos, look, fov }` (both in `/engine/vn41_kit.js`).
- `ten`: `xom` `voRau` (working on the ground) `bet` `boGoi` `xepBang` `ngoiGhe` `quy` `guc` `om` `be`. Lying and caring for a lying person: `camGiuong(set, 'ngang')` (5.3.0).
- `om` / `be` are pairs: `voi` = the child, placed at the same spot and drawn inside the frame. `om` needs a child at most 0.87 of the adult's height.
- Recipes for all 13: `tools/khung_mau_shot.js` (copy the lines). `node render.mjs --project P --khung [ten,ten]` renders them.
- Old poses (`crouch`, `hugKnees`, `sitFloor`, `sit`, `kneelBoth`, ...) switch to their frame by themselves when seen within 125° of the front. `ch.userData.khung = false` turns it off.
- With `vaoKhung` the frame appears when the pose is complete: cut into it. To SHOW somebody sitting down or getting up use `dongTac` (5.5.0, next section).
- QC `pose`: red outside a frame (amber for cross-legged, over the shoulder), red over 30° from above (amber over 22°), red for `om` with near-equal heights.
- A pose that has no frame: find a reference still, choose the camera, draw, compare side by side, show the user a still. After one rejection change the composition, not the numbers.

## 5.3.0: the bed scene is filmed level, from the open side (user, 2026-12-13)
The user rejected the lying body twice ("dáng nằm vẫn còn rất ngượng … hoặc chọn một góc quay khác"). The cause was the diagonal, high camera: a side-view drawing tilted 20–25° on the screen looks
like floating, and straight from above it looks like standing. What works (also how the reference film does it):
- **Camera:** `camGiuong(set, 'ngang', { doc, xa, fov, cao })`: level with the bed, at right angles to it. Vary the size of the shot (fov 14–40) and slide along the bed, never the angle.
  This overrides the 5.1.0 table line for lying and its "from above" advice. `--qc` is red when the body runs more than 15° across the screen.
- **Face to us:** a sleeper on the back is drawn with a 3/4 face. The pillow near the head is drawn with the person and gives under it.
- **Cover part of the body:** `ch.userData.chanMong = true` (or `[cloth, stripe, fold]` colours) lays a thin striped blanket from belly to shins with the feet out. `ch.userData.nin = true` = no breathing (a dead or uncanny body).
- **Somebody beside the bed** sits on the open side at the sleeper's legs, in profile, facing the head (buongQue: stool at `[-0.52, -0.46]`, yaw -2.95; leaning over to touch the face: z -0.88).
  They use the hand nearest the camera (`R` there), so the arm never passes behind the body. Fan hand about `[-0.52, 0.98, -1.0]`, swing 0.06–0.07 m.

## 5.2.0: hand-drawn lying, seated legs, hands, quạt nan (user, 2026-12-13)
The user: "tư thế nằm trên giường chưa đúng, yêu cầu vẽ tay lại, tư thế ngồi trên ghế cũng thế / tay xương, cái quạt cũng cần vẽ tay lại".
- **Lying = one whole drawing** (`engine/nguoi2d_nam.js`), laid along hips → neck. Kinds: `ngua` (on the back, one knee up), `thang` (straight; folded arms put both hands on the belly),
  `nghieng` (on the side, facing us), `lung` (back to us). It picks itself from the pose; force one with `ch.userData.namKieu = 'nghieng'`.
  Seen from straight above, face down, or along the body it falls back to the jointed body: keep the camera 50–90° to the body.
- **Seated legs** are one soft tube with a knee fold; idle hands lie on the thighs. Between fanning and stroking, drop the arm: `armL: [34, 4, 56, 0], handL: 'relaxed'`.
- **Hands** are closed outlines with two or three short inner lines. Never go back to separate finger sticks. A hand that holds something closes on the exact grip point.
- **`quatNan()`** is a drawn card that turns its face to the camera; `quatNan({ phang: true })` lies flat. Keep it off both faces: hand target about 0.5–0.6 m above the sleeper's head.
- **buongQue** has no fan baked in. It puts one on the mat by itself; pass `set: { fan: false }` when somebody holds the fan, so there is only one in the room.
- A finger at the nose or lips of a lying person: `handR: 'point'` near the head is enough, the drawing places it.

# Inked people (4.0.0–4.9.0: drawn with `"people": "miko"` or style `cine`)

Flat ink-drawn figures standing in the 3D sets. The old 3D figures (stick body, modelled hair and clothes) were removed in 4.0.0; there is no
switch. A hidden puppet (`rig3d.js`) keeps the joints, so `T.character`, `pose`, `flow3`, `walkTo`, `T.act.*`, seats, `face` and `--qc` are called
as before. Nothing to import. Background crowds (`T.W.crowd`, `formation`, bleachers) are drawn by the same pen.
A project made before 4.0.0 renders with the new people if it is rendered again.

## Cast
- Every roster role carries `ink: '<ROLE>'`: its Vietnamese clothes come from `VN` in `engine/ink37_people.js`. The hero wears the school uniform.
- Extra street people: `{ ...WORKER, ink: 'XE_OM' }`, also `'XICH_LO'`, `'GANH_HANG'` (nón lá, áo bà ba; the carrying pole is a prop to add), `'NONG_DAN'`.
- **Changing clothes:** `{ ...MOM, color: '#4a7' }` changes nothing, the role's design wins. Use `{ ...MOM, ink: null, top: 'dobo', color: '#4a7' }`
  (drawn from the outfit fields) or another role's design (`ink: 'TEACHER_F'`). `top`: shirt, baba, dobo, aodai, open, jacket2 and the usual ones;
  `pat` + `patC` pattern, `sandal`, `legs: 'shorts:#hex'`, `head`: nonLa, kepi, muCoi, taiBeo, baoHiem, khanVan, bangDo.
- `ink: null` draws the figure from its outfit fields; any other `ink` value falls back to the same. Creatures and shadow figures: `skin: 'ink'` or a hex.
- Ghosts: `ghost: 0..1` fades the drawing.
- Skin is white and hair black on purpose. People are 1.12x so shoulders and seats fit; don't scale them again.

## Rural roles: footwear, hair, hems (4.3.0)
- **Footwear by default** (`sandal` colour + `sandalStyle`): village kids (TEO, TEO_DEP, TI, LITTLE_SIB, any role under 16 with `sandal`) wear
  `'toOng'` dép tổ ong (thick sole, wide moulded band full of holes, heel strap) in white, sky blue or pink; village adults wear `'kep'`
  (dép kẹp / tông: MOM_QUE_XO, DAD_QUE, NONG_DAN, GANH_HANG) or `'quaiHau'` (dép quai hậu: MOM_QUE, the default for adults).
- **Chân đất is a shot state, never a role default**: `{ ...TEO, barefoot: true }`; `wet ≥ 0.5` (lội ao, just out of the pond) is barefoot too
  unless `barefoot: false`. DOI_KIA (out of the pond) is barefoot.
- **Hair**: every mother role (MOM, MOM_QUE, MOM_QUE_XO, PARENT…) defaults to a tidy low bun (`hair: 'lowBun'`, no wisps) so the hair
  stays still in chases (user's choice, 06/12). `wisps: n` or `'bunXo'` (bun slipped, loose hank) only when a shot asks for it. Long hair (`'loose'`, `'long'`, `'fringe'`, `'bob'`) hangs from the back of the head as locks with
  split tips, darker toward the tips, light strands and a crown from behind; in 3/4 and side views it hangs behind the nape.
  All hair (masses, tails, braids, bun strands) swings with the run a beat behind the steps (tips ≥ 0.25 R): the motion helpers' speed, or
  the legs' stride when a shot moves the body itself. A long slab of hair from behind is a bug.
- **Hems**: every cut end of cloth (shorts, trousers, straps: `limb` with cap `'butt'`) gets a closing ink line; sleeves, shirt hems and
  skirts are closed outlines. Skin limbs pass `hem: false`.
- Angry faces: `angry` (glaring lids + clenched teeth, corners down), `furious`, `gao` (quát), `tucGian` (mím), `hetHot` (hét hoảng),
  `hoang`, `mad`. Do not use `teeth`-mouth faces for anger.

## Posing
- Hands: `handL` / `handR`: `point`, `open`, `thumbsUp`, `peace`, `count1`..`count4`, `fist`, `relaxed`; they blend through `flow3`.
- Arms are round tubes: a clear silhouette reads best (arms out to the side, not toward the lens).

## Known weak points (frame around them)
- Pointing straight at the lens is hard to read; "count 3" sticks together in a wide shot: frame closer.
- `holdFront` with nothing in the hands looks odd: put a prop there. After `T.act.trip` the face is down: cut to a reaction or a face close-up.
- Hugs and other body contact are not tested: look at a still first. Two people on one line of sight flatten into each other: leave space between.
- There is no `morning` mood: an unknown name falls back to night; use `day`, `sunrise` or `golden`.
- First person (`T.pov` + `T.povArms`) draws only the two arms, rising from the bottom of the frame. Look a little down (the default) or they are out of frame.

## Street
`T.W.duongPho(st, { state: 'day' | 'dusk' | 'night' })` is the modern Vietnamese street (`phoHienDai`, baked in Blender): road along x, crosswalk at x = -1.5.
`front: false` drops the near row of houses for a high or far camera. It sets its own light: do not touch `st.sun` or `st.hemi`.

## Ma da, scars, nón mê (4.5.0)
- `maDa: 0..1` gives pale green-grey skin, no blinking, a wet look, vein and wrinkle lines, dark rings under the eyes and bare feet; set `skin` to override the colour. The double (`DOI_KIA`) stays `maDa: 0`: only its stillness gives it away (`ACT45.khoanhTay`, `namThang`).
- `scar: 'L'|'R'` puts a burn scar on that ankle (mẹ, scene 58/59). It is visible only with bare feet or `barefoot: true`.
- `head: 'nonMe'` is a frayed, torn nón lá. Bà Tư = GRANDMA + `top: 'baba'` (brown), `sandalStyle: 'kep'`, `hair: 'lowBun'`, no glasses, `scale: 0.92`, `ACT45.voRau`; the full recipe is in `engine-api/vn45.md`.

## 4.9.0: Miko look, palette, 360 sheet, lying (approved 2026-12-12)
- **Face (P1):** the round Miko face is the default: style `veTay` (the new `channel/brand.json` default) turns on `inkMiko` (thick dark-side outline,
  warm mid tone, violet shadow, cool bounce under the jaw, a light rim). `cine` keeps the old flat face. Per role or per stage:
  `{ miko: false }` / `st.inkMiko = false`; `facet: true` (angular head) stays a trial option, never the default.
- **Palette (P2):** shirts are strong and the set stays calm: TÈO yellow `#f6d43c` + blue shorts, TÍ teal `#5fb0aa`, MẸ QUÊ violet `#8a74b8`,
  BỐ QUÊ off-white `#eef1ec` + green shorts, BÀ TƯ indigo `#3f4f80`. Motion QC now reds a shirt that melts into the set beside it
  (`contrast`: ΔE < 25): change the shirt or the light, or `qcIgnore: ["contrast"]` for a deliberate silhouette.
- **360 sheet (P3) + close-ups (P4):** `node render.mjs --project P --turn360 TEO_ROLE,MOM_QUE_ROLE` (roster or the project's roles_new.js) ->
  `P/build/turn360/<ROLE>/` 15 PNG: 8 turns every 45°, high (~28°), from above (~50°, never straight down), low (~12°), lying, and three face
  close-ups sợ / khóc / giận, plus `<ROLE>_360.jpg`. Use it to check a new role before building shots, and as 2D reference for inserts.
- **Cool shadow (P7):** with the Miko face the shadow side of arms, legs and clothes leans violet like the face. The body shape is unchanged
  (a muscled, folded body was tried and rejected: keep the simple body).
- **Night (P8):** `nightTint(st, k)` (vn43_kit) also darkens the pen people (`st.inkNight`, 60% of the set's tint so they still read).
- **Lying (P9):** `ch.userData.lying = true` with `POSES3.lie` (legs straight, a little apart, arms loose at the sides): shirt over the trousers,
  a soft shadow under the pelvis and the shoulders, feet falling outward with the sandal under them. Set `ch.userData.noHat = true` too: a nón on a
  lying head hides the face. Frame a lying body from the side or from above with the body across the frame (camera over the midpoint of head and hips).
- **Nón from above / below (P9):** from above the brim shows its rings and ribs around the peak; from below the cone still covers the head and the
  dark underside shows. Keep high views at 25–50°, low views at about 12°.
