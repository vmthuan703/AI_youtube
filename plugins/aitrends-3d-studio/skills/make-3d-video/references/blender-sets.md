# Sets built in Blender (3.5.0)
The set is modelled and lit once in Blender (Cycles bake), exported as GLB + light maps, and drawn unlit by the Three.js player, so it
costs nothing at render time. Characters are lit by the stage, matched to the bake. Blender is needed only to build, never to render a video.

## Add a set
1. `kit/blender/sets/<id>.py`, copied from `lopHoc90.py`: `STATES`, `SPEC` (size, seats, anchors, sun direction and light per state, panels,
   fans, tubes), `build()`, `lights(state)`. Engine coordinates, metres. Place props with `with at(x, z, yaw): ban_hoc()`.
2. Draft: `python blender/build_set.py <id> --draft` (seconds). Then the full build: about 1 minute per state on a 6 GB card.
3. `engine/baked35.js`: `export const <id> = (st, o) => place(st, '<id>', o);` and add the name to the export line in `world3d.js`.
4. Catalogue entry (tag `blender`), `tools/verify_kit.py`, `node render.mjs --catalog <id>`, then QC on a shot with people in it (0 red).

## Outdoor sets (4.0.0)
- `phoHienDai` is the model: `SPEC['outdoor'] = True` keeps the engine's sky; sun along the street (across it, one side is black); `towers` fill the far end;
  `near` + `front: false` lets a high camera look over the near row. Street textures: `tex_pho.py` (`p_*.jpg`).
- `bl_kit.py` builds with bmesh: thousands of boxes take seconds. Never call `bpy.ops` in a loop, the cost grows with the square of the objects.
- Hang signs below awnings and slabs, and view them from eye height before the full bake.

## Rules
- Reuse `props_vn.py` (`--props` draws them all); add a missing Vietnamese prop there, not inside a set.
- `SPEC['sun']` must be the direction that `lights()` bakes, or the characters' shadows disagree with the room.
- Words (boards, signs, notices) are `panels`, drawn by the engine: never in a texture.
- `solid=True` gives an invisible box used by QC, seats and hand rests; automatic for big boxes, set it by hand for tops and seats.
- Keep it under about 80k triangles, one 4096 map per state. Look at p50 of the light: day about 1.2; pixels above 250 in a still mean too bright.
- Work in a clean context (`/clear` first, same session; 4.4.0): one set is a few hundred lines of reading, a long history multiplies it. Show the user all sets of a round on one numbered sheet (`tools/sheet_images.py`), not one by one.
