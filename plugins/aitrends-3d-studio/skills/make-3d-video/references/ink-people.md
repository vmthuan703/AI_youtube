# Inked people (3.7.0, config `"people": "ink"`)

Flat ink-drawn figures standing in the 3D sets. The 3D rig stays underneath as a hidden puppet, so `T.character`, `pose`, `flow3`, `walkTo`,
`T.act.*`, seats, `face` and `--qc` are called exactly as before. Nothing to import. `"people": "3d"` (or no field, as in older projects) gives
the 3D figures. `new_project.py --people ink|3d`; default in `channel/brand.json`.

## Cast
- Every roster role carries `ink: '<ROLE>'`: its Vietnamese clothes come from `VN` in `engine/ink37_people.js`. The hero wears the school uniform.
- Extra street people: `{ ...WORKER, ink: 'XE_OM' }`, also `'XICH_LO'`, `'GANH_HANG'` (nón lá, áo bà ba; the carrying pole is a prop to add), `'NONG_DAN'`.
- **Changing clothes:** `{ ...MOM, color: '#4a7' }` changes nothing, the role's design wins. Use `{ ...MOM, ink: null, top: 'dobo', color: '#4a7' }`
  (drawn from the outfit fields) or another role's design (`ink: 'TEACHER_F'`). `top`: shirt, baba, dobo, aodai, open, jacket2 and the usual ones;
  `pat` + `patC` pattern, `sandal`, `legs: 'shorts:#hex'`, `head`: nonLa, kepi, muCoi, taiBeo, baoHiem, khanVan, bangDo.
- `ink: false`, kits and ink-skinned creatures keep their 3D figure.
- Skin is white and hair black on purpose. People are 1.12x so shoulders and seats fit; don't scale them again.

## Posing
- Hands: `handL` / `handR`: `point`, `open`, `thumbsUp`, `peace`, `count1`..`count4`, `fist`, `relaxed`; they blend through `flow3`.
- Arms are round tubes: a clear silhouette reads best (arms out to the side, not toward the lens).

## Known weak points (frame around them)
- Pointing straight at the lens is hard to read; "count 3" sticks together in a wide shot: frame closer.
- `holdFront` with nothing in the hands looks odd: put a prop there. After `T.act.trip` the face is down: cut to a reaction or a face close-up.
- Hugs and other body contact are not tested: look at a still first. Two people on one line of sight flatten into each other: leave space between.
- `duongPho` by day is dark: `duongPho(st, { front: false }); st.outdoor = true; st.sun.position.set(-9, 13, 12); st.sun.intensity *= 1.7; st.hemi.intensity *= 2`.
  There is no `morning` mood: an unknown name falls back to night; use `day`, `sunrise` or `golden`.
