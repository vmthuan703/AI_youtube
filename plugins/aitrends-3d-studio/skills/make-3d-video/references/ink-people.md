# Inked people (4.0.0: the only figures)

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
  lying head hides the face. Frame a lying body from above with the body across the frame (camera over the midpoint of head and hips).
- **Nón from above / below (P9):** from above the brim shows its rings and ribs around the peak; from below the cone still covers the head and the
  dark underside shows. Keep high views at 25–50°, low views at about 12°.
