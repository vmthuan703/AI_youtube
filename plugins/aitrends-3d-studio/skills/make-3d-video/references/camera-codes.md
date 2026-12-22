# Camera codes in the scene plans (4.5.0)

The scene plans (`KE_HOACH_DUNG_CANH*.md`) give each shot's angle as a code. This table maps each code to the engine call. Use each scary angle only a few times; G11 is used once, at the very end.

| Code | Picture | Engine / how to build it |
|---|---|---|
| G1 | From the pond bottom looking up; the surface shakes | `pondBottom` + a low camera looking up at `surfaceY`; `bankShadow` for the people on the bank |
| G2 | Half above, half below the water in one frame | camera at the surface height, `aoLang` + a dark `solidCard` below the waterline (vn43) |
| G3 | Straight down at the water; the reflection moves on its own | `camera30` `topDown` |
| G4 | The eyes of something in the water: hovering just above the surface, drifting toward an ankle | `camAB` (vn43) at y = surface + 0.05, very slow |
| G5 | Push in so slowly it is barely noticed | `camAB` over ≥ 6 s, ease in-out |
| G6 | A small person in one corner, a large empty space | framing only: subject at ⅓ or less of the frame |
| G7 | Tilted frame, then push in | `camera30` `dutchPush` |
| G8 | Dolly zoom (vertigo) | `camera30` `dollyZoom` |
| G9 | Close to the floor, following wet footprints | `camera30` `groundTrack` (slow) + `wetPrints` / `dryPrints` |
| G10 | Peeking through window bars or a bamboo thicket | `camera30` `fgPass` (standing still) / `raoTre` |
| G11 | Extreme close-up of an eye, dead still, looking into the lens | `T.aim(camera, eyePoint, { dist })` on the 3D face, fov ~24 |
| M2 | The exact same frame repeated | copy the camera numbers of the earlier shot |
| M6 | Hold the frame after the person leaves | keep the camera, let the person walk out, hold ≥ 2 s |
| W1 | Water window: the mouth of a chum, chậu or bát seen from below | `offscreen` + `waterWindow` (vn45) |
| W2 | Close on a hand gripping a stone step or a quạt nan, knuckles white | the same 2.5D person with the insert camera: `chen(st, n, pose, 'tayP', …)` in `may25d.js`, frame height 0.3 m or more (`examples/chen-net`); else the plan's fallback |

When the plan's "Tình trạng" column says "Thiếu" and the engine call above exists, build the shot. Otherwise use the plan's "Dự phòng" (fallback) and note it in `risk`.
