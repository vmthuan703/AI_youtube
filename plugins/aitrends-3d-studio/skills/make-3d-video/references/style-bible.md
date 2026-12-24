# Style bible: the aiTrends 3D look

Follow this closely. It describes the target look of the channel's 3D "What if…" story videos. It was written from six full
reference videos of the genre (10–11 min each) and compared with the channel's own first videos. No reference images are bundled; this
text is the spec. The section "Measured from the reference videos" at the end has the numbers. Learn the structure, keep the channel's own identity:
never copy a reference's devices, gags or wording.

## 2.0: the film picture (read this first)
- **Beautiful in the first frame.** Open on the place, not on a face: a low sun in or near the frame, long shadows across the ground, a
  row of things running to a vanishing point, something close to the lens sliding past as the camera comes down (`establish`).
- **Three planes in every outdoor frame:** a foreground (branch, hedge, bamboo, parked motorbike, lamp), the subject, and far layers that fade
  into the air (bamboo line, roofs, hills). Flat walls straight behind a character are for interiors only.
- **Vietnam, specifically:** every place, prop and outfit is Vietnamese and of its year, built from a checked sample (`stages/2-plan.md` 2.2b), never an American one.
  Start from the Vietnamese sets of the kit (`T.W.*`): village `sanQue`, `bepQue`, `buongQue`, `aoLang`; town `pho2006`, `ngo2006`, `quanNet2000`, `lopHoc90`, `phongTro2014`; today `phoHienDai`, `sanChungCu`.
- **Weather is part of the story.** Every scene has a time of day and a weather the viewer can name at once: white noon heat,
  golden late afternoon, rainy night with reflections, foggy morning. Change it when the story turns.
- **Light motivates feeling:** hope and beginnings in golden hour, doubt in overcast or rain, the lowest point at night in the rain, the
  payoff in clear light. The hero stays the easiest person to find in every look.
- **Characters keep their design.** They get better light, not new shapes: turn faces toward the sun's side, let the rim light sit on
  the hair, keep close-ups on a blurred background.

## The channel's identity (does not change between videos)
- **People:** the **Tiệm Ảnh Thờ 2.5D** people of `engine/nguoi25d` (7.0.0, the channel default): a real 3D skeleton redrawn in ink every frame (`net25d.js`), right from any camera angle, taking the light and casting shadows in the 3D set. Each wears its own Vietnamese clothes; a new role follows `quy-tac-nguoi-25d.md` rule 16.
- **Voice:** the user's own recording for every role (`tools/own_voice.py`); TTS (VieNeu, Chatterbox) only as a stand-in.
- **Picture:** a 2:1 frame with black bars (`bars: "cine"`), the `veTay` style (flat cel shading, dark violet ink lines), lifted shadows.
- **Purple stage:** muted aubergine with a faint grid and warm gold labels, the same in every palette.
- **One signature device per video:** a visual invented for that story's power (a search bar above every head, a counter, a meter).
  The script's power decides it; it recurs all video and is what people remember.

## The look in one paragraph
**Hand-drawn jointed 2.5D people** (Tiệm Ảnh Thờ line: ink edge, hatching, muted skin, Vietnamese clothes) act inside **solid 3D sets**,
baked in Blender where one exists, lit like a film: a **colour world picked for this story** (`config.palette`), **warm practical lights**. Shadows stay
lifted, almost no pure black inside the picture. Low and wide camera angles, constant slow camera motion, shallow depth of field on close-ups,
light bloom and grain. The tone is "a cartoon shot by a cinematographer":
simple characters, real staging, real light.

## Characters
- **Read `quy-tac-nguoi-25d.md` first.** Every role in a 3D frame is a person of `engine/nguoi25d`; proportions, skin, faces and line come from
  those cards: do not restyle them per video. Full-frame inserts use the same people (rule 32).
- **Roles read at a glance**: the outfit and one detail of the role (a nón lá, an apron, a cane). Age shows in the body (a stoop, grey hair).
  Colours stay deep and muted: brick `#7a3a34`, navy `#2c3e6e`, plum `#8d4a6b`, teal `#2f6f6a`, forest `#3f6a58`, olive `#5f6a2e`, charcoal `#33313f`.
- **Faces are the acting.** Change faces (`mat:` in `n.dat`) on the beat of the words, not randomly. Narrator: never lip-synced.
- **Bodies read as silhouettes**: clear poses from `dien25d.js` (`TU_THE`, `khoa`), nobody frozen; contact (feet on the floor, hands on the object, `n.gan`),
  checked by `tools/kiem25d` (0 red).
- **Super-human moments** (speed, strength, powers): `FX3.speedLines`, `FX3.trail`, `mblur: 3`, camera shake, a `whoosh` SFX, a slow-motion `ramp` on the peak.

## Sets and environments
- Build every location once as `scenes/sets/<name>.js` from `T.W.*` (city, suburb, room kinds, park, studio) plus
  invented props (boxes, rounded boxes, cylinders). Keep geometry simple and **surfaces flat-coloured** with light
  texture (tiles, planks, asphalt, window grids). No photos, no realism, no clutter for its own sake: 4–8 signature props.
- **Value structure:** mostly mid-dark surfaces, 1–3 bright accents (a window, lamps, a screen, neon). Stage the hero
  against a lighter area or give them a rim so the head separates from the background.
- **Signature elements:** lit windows (warm, some cool), lamps with glow + cone + floor pool, shop signs,
  big night windows with a city skyline, a moon. Sets extend beyond the frame so camera moves never reveal edges.
- **Sets look built, not blank:** walls fall off toward the floor and have baseboards and mouldings; furniture sits on soft contact
  shadows; a location says what it is through 4–8 props (`kind: 'hospital'` comes with bed rails, a heart monitor, a drip stand and a curtain).
  A style with `setSat` below 1 (`pearl`, `cine`) keeps sets less saturated than the cast; pass
  `keepSat: true` to `T.mat` for a prop that must stay vivid (a red alarm, a brand colour).
- **Night is dark, faces are not:** night and storm stages light faces from the camera; still put a practical lamp near the faces in
  night close-ups. The scorecard flags videos with too many frames too dark to read.
- **Text a phone can read:** labels 30–36 px, pills and tags 36 px (logical, 1080 high); the UI
  enforces these floors. `config.textScale` (e.g. 1.1) scales every label for a mostly-mobile audience.
- **Go outside.** The references spend whole sequences on beaches, islands, snowy slopes, farms, under the sea and in space, and those bright
  scenes are a big part of why they feel varied (13–61% of their frames are high-key; the channel's own videos were 6–12%). When the script
  allows, give every video at least one daylight or outdoor sequence from the village sets (`sanQue`, `aoLang`) or, when the script goes there, the nature sets (`T.W.beach`, `island`, `snow`, `underwater`,
  `space` + `planet`) and pick its mood (`beach`, `sunrise`, `snow`, `arctic`, `underwater`). The same rules hold: 4–8 signature props, the hero
  still the loudest colour, faces lit.
- **Fill the world the script names.** Animals are toy shapes with the cast's eyes (`T.W.cow`, `dog`, `cat`, `bird`, `crab`, `bee`…), never realistic; a "whole stadium"
  is thousands of instanced people (`T.W.stadium`), "everyone in school" can be a formation; the world reacts on screens in the world (`newsWall`, `feedDraw` on a phone,
  a `scoreboard3d`, a `billboard`) rather than as text cards. Cuts, breaks and crashes show the physics: hot cut faces (`slice`), sparks, debris, smoke, splashes.
- **Atmosphere in most shots:** `FX3.dust` indoors, `FX3.rain` for storms, `FX3.bokeh` behind close-ups, fog (stage
  fog), `FX3.frozen` droplets for time-stop.

## Light and colour
- One mood per location: `T.stage({ mood })` → `st.M` (night, dusk, golden, day, storm, interiorWarm, interiorCool,
  void). Take colours from `st.M` and the cast so a style switch re-themes everything.
- **Key + practicals:** the stage gives a key, a back/rim light and a hemisphere ambient; add 1–4 practical lights
  (`T.lamp`, `T.spot`, lamps inside `T.W` props) where the set shows a source. Fake extra sources with `T.glow`.
- The story drives the light: tension → darker, cooler, harder contrast (`look: "danger"`, `noir` moments);
  wonder/triumph → warm, more bloom; time-stop → `look: "freeze"`; memories → `look: "flashback"`.
- **Story lights:** when something in the story glows (a campfire, an energy blade, a torch, a phone in a dark bedroom), it is the key light of
  the shot: dim the stage (`ambient` 0.25–0.4, `keyIntensity` 0.2–0.4) and let `FX3.fire`/`blade`/`torch`/`glowLight` light the faces and walls, moving
  with the prop. One prop light per glowing thing, still ≤ 5 lights per shot.
- The final grade (lift/gamma/gain, saturation, vignette, grain) comes from the style and applies to every frame.

## Camera (never static)
3.0 film moves (`T.cam3.shot`, `references/engine-3.0.md`): dollyZoom for realisations, groundTrack for falls, rail for runs,
 heroLow for vaults and power, craneUp for reveals, bulletTime for freezes, steadicam to follow into a place, snorricam for panic,
 dutchPush for unease, fgPass as a natural wipe; add `T.cam3.shake` on every impact. Use at most one showy move per 4 shots.
Every shot moves: slow push-in, lateral truck, orbit, crane up/down, follow, or handheld shake for action. The player adds a light
hand-held drift to every 3D shot (`config.handheld` 0.35), so even a locked shot breathes; set `"handheld": 0` on macros and tripod-still comedy beats.
Moves through several keys flow without stopping (`T.dolly` is one smooth curve). Accents, used on the beat of the words:
**crash zoom** onto a face on the punch word (`T.crashZoom`, with a whoosh), **punch** on impacts (`T.punch`), **rack focus** from the
speaker to the listener in a two-shot (`T.rackFocus`), a **dutch** tilt of 4–8° when something is wrong (`T.dutch`), and a **chase** cam that
trails a runner (`T.chase`). One accent per shot at most.
Use real lenses: wide (fov 45–60) low angles for drama and kids-in-a-big-world; normal (35–40) for dialogue;
long (20–28) for close-ups with `dof`.

**Keep a hard variety of size.** Besides the list below, the reference look depends on: **a giant head in the foreground** taking a third of the frame
while the action plays behind it; **macro shots** (one eye, one hand, a foot, a dropped object filling the frame, under a second); **crowds from above**; **two big
heads almost touching** for comedy. Recipes in engine-api.md.

**Shot vocabulary** (use all across a video, roughly in these proportions):
1. **Establishing wide** (10%): the location with small figures, slow push or crane. Opens each new scene.
2. **Medium two-shot** (25%): characters facing each other, side or 3/4 view.
3. **Over-the-shoulder** (10%): one character's head/shoulder big and soft in the foreground (`dof`).
4. **Close-up / face** (15%): head and shoulders fill the frame, background soft (`dof`, `bokeh`), expression on the beat.
5. **Insert** (10%): hands, a phone screen (`T.W.phone` + `screen.update`), a clock, a door handle, a soda can.
6. **Low-angle hero shot** (5%): camera near the floor looking up, wide lens (fov 55–65).
7. **Action / speed** (as needed): follow cam, speed lines, afterimages, motion blur.
8. **Freeze / time-stop** (1–3 per video): world frozen, droplets hanging, `look: "freeze"`, only the hero moves,
   entered with a `flash` transition and a `freeze` SFX.
9. **Top-down / map** (5%): the scene from above for geography or plans.
10. **Data card / UI** (as needed): any number the narrator says appears on screen (2D overlay, `wordTime()`).
11. **Title card**: big glowing title over a cinematic wide, **silent: the narrator does not read it**, between about 0:30 and 1:15, after the cold open.
12b. **Macro insert** (5–10%): under a second, an object or body part filling the frame, cut on the word.
12. **End screen**: the closing question over a last image of the story, or two end cards; no subscribe pill, no comment bubble.

Continuity: same outfits, same screen direction within a scene (hero on the left facing right in conversations), same
set geometry and time of day in every shot of a scene.

## Editing and transitions
Frame: 16:9 with `bars: "cine"`, so the picture is 2:1. Keep important things and text between y = 90 and y = 990.

Hard **cut** by default (80%+). **flash** (white) into freezes, powers and realisations. **dip** (black) for time skips
and chapters. **fade** for dreamy moments and the title. **whip** for energetic jumps between places (a smeared pan). **zoom** into an
explanation. **smash** for an impact or a hard punchline (a white frame, the shot lands with a punch). **Speed ramp** (`ramp` in shots.json)
for the one moment in a sequence that should hang in the air: the dive, the slip, the catch.

## On-screen graphics and typography
- Fonts: Fredoka Bold for titles and big lines (ALL CAPS), Nunito Black for labels and numbers, Playfair Display Black
  Italic for the end-screen question. Colours: `S().ui.gold` key numbers, `ui.accent` alarming values, `ui.cream` labels.
- Every number the narrator says appears, synced with `wordTime()`. Keep text minimal (1–2 short labels at once).
- **Explainers show, they don't caption.** Every explainer has a moving picture from `engine/diagrams2d.js`: cut a house open, weigh the thing, draw the path, count the slots.
  Two presentations, alternated: **on the scene** (the story's own set blurred and dimmed behind the diagram, `backdrop`, with a flat 2D figure) so the viewer never leaves the moment;
  **on the purple stage** for rules and the big numbers, with a small figure on the floor line reacting. Never an empty stage with only a label.
- **Fill the stage frame:** the figure stands at least a third of the frame height, the main picture spans at least 40% of the width,
  1–2 labels at once, and something builds or moves for the whole shot (the stage itself drifts light and dust). Labels that won't carry
  into the next shot leave before the cut (`end: 'shot'`); numbers count up as they appear (`count: true`). The scorecard lists near-empty frames.
- **Game rules as a HUD.** When the power works like a game (stats, levels, scores, days survived), show it as one HUD layer in the channel's
  colours: glass panels over heads (`userData.hud`), and one corner counter for the story's variable across cuts (shots.json `counters`: DAY 15,
  39/50, YOU 15 – 4 THEM). One layer at a time; the hero's panel is the biggest; never invent a second HUD style mid-video.
- **Pictures, not words, on the stage:** a number gets an icon (`D.icon`, `D.iconRow`), a comparison gets two panels (`D.versus`), "everyone on
  Earth" cuts to the planet. A label alone on the stage is a missed picture.
- **No speech bubbles** (`speechBubbles` off; rule 44 of `quy-tac-nguoi-25d.md` turns red when it is on): the speaker's voice, mouth and face carry the line.
- Captions (`captions: true`, default for 9:16): word-by-word, current word highlighted.

## Story conventions ("What if…?" narratives; use only what the script contains)
Cold open in one physical moment → flash-forward (what this turns into, and the danger) → back to the small present moment → silent title card → the rule → escalation with
concrete moments → the cost or twist → the climax → the resolution → (optional reality check) → a last small mystery → question and call to action.

## Don't
No realism, photos, emoji or clip-art. No copying a reference's devices or wording. No empty purple stage. No static shots. No floating feet or hands passing through objects. No narrator
lip-sync. No walls of text. No more than ~4 characters in focus at once (crowds are fine). No outfit colour changes.
No hard-coded colours that ignore `st.M`/`S()` for set dressing (character signature colours are the exception). No
`Math.random()`/`Date.now()` or state that carries between frames in `draw()`. No more than ~5 real lights per shot.

## 9:16 vertical rules
The logical overlay stage is 1080×1920 (`E.vertical === true`); use `V(landscape, vertical)` for fov, camera distance
and overlay positions. Frame closer (medium and close-ups dominate), keep faces in the middle third and text inside
the central ~900×1500, captions at ~79% of the height. Check with `--sheet` in 9:16 before rendering.

## Measured from the reference videos
Six English "What if" videos (10–11 min, one channel), measured frame by frame: one winning template, not a rule. Kept for the numbers;
their sets (casino, diner, US school), faces and subscribe gag are not this channel's (Vietnamese places, `engine/nguoi25d` people).
- **Pacing:** median shot 2.2–2.5 s (p25 1.3–1.5 s, p75 3.3–3.9 s), 17–21 shots per minute, 18–33 in the first minute, 8–16% under 1 s, 4–7% over 8 s.
  Explainer segments hold longer (5–11 s) while their graphics build up.
- **Picture (bars excluded):** 2:1. Median brightness 0.20–0.40, near-black pixels 3–20%, mean saturation 0.35–0.44 (`tools/qc_metrics.py`).
- **Script:** 159–177 words per minute, 7–9 numbers per minute; open on "you" and an action, never read the title.
- **Mix of shots:** ~15% extreme face close-ups, ~25% medium two/three-shots, ~10% over-the-shoulder with a huge soft head in front,
  ~10% inserts (hands with an object), ~20% explainer segments (purple stage, ~10–31% of the runtime), ~10% big wides.
- **Explainer UI:** `T.W.explainer` + `UI.pill` (bold numbers), `UI.statCard`, `UI.tag`, `UI.heading`, `UI.nameLabel`; variant: the real set
  blurred and darkened behind (`dof` + `T.W.veil`). Counters `UI.heartPill`, `UI.numberBall`.
- **Light:** warm top/side key, rim on the heads, bloom on lamps and screens, vignette, grain; shallow depth of field on close-ups.

## 3.3.0 cast and places (from the "về năm bố mẹ 18 tuổi" review)
- **Main roles stand out from the crowd.** Every named main role (the parents, the grandparent, the best friend) carries one signature
  accent no extra wears: a coloured hair ribbon, a jacket over the uniform, a bag, a hat. Uniform crowds stay in dimmed white. The
  first time a main role appears: a close-up with a name pill.
- **Vietnamese projects (`lang: vi`) use Vietnamese places:** `set_match` prefers the `vn90` sets (classroom90, schoolYard90, alley90,
  home90, clinic90, bedroom26vn, ruralRoad90); the other sets are dressed by `vn_dress.js`. Never an American farm, suburb or high
  school for a Vietnamese road, house or school.
- **Every verb and prop the narration names is on screen** (`tools/line_check.py`). A close-up never carries a hand action: hands
  and the prop must be in the frame.
- **Labels on Vietnamese projects** are bold Nunito, 25% larger (`ui2d.js`), never the thin serif.
