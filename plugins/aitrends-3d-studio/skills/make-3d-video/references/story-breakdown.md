# Story breakdown (the creative pass)

Read the whole transcript (`timeline/transcript.txt`) twice. Then write `story/bible.md` (short, practical):
- **Logline and tone** (wonder / suspense / comedy / drama). The "you" of the script is the channel's hero from `channel/cast.js`: a boy.
- **Props list:** every prop the narration names, with the shot that shows it and the one detail that makes it readable (a receipt's printed lines and torn edge, headphones in a contrasting colour).
- **Palette:** this video's colour world (`dusk`, `cozy`, `tropic`, `alert`, `school`, `midnight`, or a new one). Pick from where most of the story happens. Set `config.json` → `palette`.
- **Game layer (if the power is game-like):** what the HUD over heads shows and which story variable the corner counter tracks (shots.json `counters`).
- **Signature device:** one visual invented for this story's power, built in the first minute and recurring all video, with the UI part that draws it. Don't reuse one from a reference.
- **Cast table.** For each recurring character: id, role, outfit (see engine-api/characters.md), signature colour,
  personality, the expressions they use most, and their TTS voice. Put the outfits in `scenes/cast.js`: import the hero and the supporting roles (`import { HERO, NURSE, GRANDPA } from '/channel/cast.js'`; `ROLES` maps script words such as "nurse" or "grandpa" to a role, so the costume matches the job and the age), give every speaking character `speaker: 'NAME'` as written in the script, so bubbles and lip-sync find them. **Every character comes from the roster, extras included:** a second or third girl is `CLASSMATE_2` / `CLASSMATE_3`, a second or third boy `BRO_2` / `RIVAL_2`, nameless students `STUDENTS[i]`; change one colour or the hair at most and never write an outfit from scratch. `python tools/cast_check.py --project projects/<slug>` must pass before the style samples.
- **Locations (sets).** Start from `story/set_match.json` (1.0.5): every place already has a catalogue set (`use`) or the user's choice
  (plugin / project / use:<id>); do not swap in a different set without saying so. For each: name, the `T.W` base (city, suburb, room kind, park, studio, beach, island, snow, farm, underwater, space) or custom build, mood
  (`day|golden|dusk|night|storm|interiorWarm|interiorCool|void|beach|sunrise|snow|arctic|underwater`), and at least one bright or outdoor location when the story allows, time of day, key light and practicals, 4–8 signature
  props, where the camera usually sits. One `scenes/sets/<name>.js` each.
- **Motifs:** recurring devices tied to the story (a corner multiplier badge "10x", a ticking clock, the hero's colour
  as the colour of the power, a freeze look for slowed time).
- **Act / music plan:** sections with a mood and intensity (sound-design.md).

**Visual beats first (3.3.0).** Before cutting shots, read the script sentence by sentence and plan, in each `story/plan.txt` line (`who=`, `do=`, `props=`; `tools/plan_shots.py`
writes `story/visual_beats.json`), for
each future shot, what the viewer must SEE, taken from the words themselves — `who` (cast ids), `do` (the hand/body action: an
act33 action or "manual: <motion>"), `props` (every object the sentence names), `place`, and `must` (the sentence's picture in
one line). Every verb that is a physical action and every concrete noun becomes something on screen; feelings become a face and a
gesture; a "then vs now" contrast becomes two shots or a split. A sentence that only names a past habit ("chỉ biết đọc báo và ngủ
gật trước tivi") still shows that habit (the newspaper, the TV, the dozing). `tools/line_check.py` checks every shot against its
beat, and the shot-auditor checks the rendered stills against it.

Then **rewrite `story/shots.json`** (schema in engine-api.md). For every shot set:
`id, start, end, line, scene` (one concrete sentence: shot type, framing, action, camera move, e.g. "LOW WIDE: hero
sprints past camera left→right, car frozen behind, speed lines, follow cam + shake"), `set`, `in` (transition), `look`,
`mblur`, `sfx`, `amb`, `notes`, and `backdrop` on 2D diagram shots that sit on a blurred scene.

Pacing rules:
- Shots are **contiguous**: each `end` equals the next `start`. The first starts at 0, the last ends at `duration`
  (voiceover length + ~1.5 s).
- Cut on phrase boundaries, starting a shot **0.1–0.2 s before** the phrase it illustrates.
- Target a **median of 2.2–2.5 s**, with a quarter of the shots under about 1.5 s (add macro inserts and reaction cuts). First minute at least 20 shots. Fast action: 1–2 s cuts. Emotional or dialogue
  holds: 4–7 s. Explainer segments: 5–10 s while graphics build. Never hold beyond ~8 s without a new action, graphic
  or camera move.
- Plan **explainer segments** for rules, numbers, odds and science (10–30% of the runtime in the references). Each one names its diagram in `scene`. Mix: about half on the blurred scene, half on the purple stage.
- Every new location opens with an establishing shot.
- Expect roughly **17–21 shots per minute** of narration (measured in the references).
- Title card: a silent shot of its own between about 0:30 and 1:15, on a wide of the story's first big image.
- The subscribe gag plays by itself at about 1:30 over whatever is on screen. Keep the right edge free of important things during those 5 s, or move `subscribeGag.at`.
- Reuse sets: a scene of 6 shots in one location is cheap; 6 locations in 6 shots is expensive to build and render.

Give the user a 5–10 line summary: the cast (with colours), the locations, the number of shots, and the visual
highlights per act. Continue unless they object.
