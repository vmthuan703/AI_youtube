# Phase 2: plan every shot (steps 2.1–2.6)
(+ 2.2b, the asset judgement)
Read the script once, then work from your own files. Read `story-breakdown.md` once; from `style-bible.md` only what you grep for.

| Step | Do | Passes when |
|---|---|---|
| 2.1 | From one reading write `story/needs.json` (places, props, actions, fx, `characters`, `costumes`, `faces`; `era` and `uses` = how many shots; schema in `set-match.md`) | every sentence has a picture |
| 2.2 | `pipeline.py match --slug <slug> --script <file>`; its output is the whole report. It only compares words. Grep `library/INDEX.md` for what past videos built | the table to judge is printed |
| 2.2b | **Judge every asset** (below): write `story/verdicts.json`, `python tools/assess.py --project P --from` | `assess.py --check` ok |
| 2.3 | `story/bible.md`, one page: logline, palette, places with light, cast rows, signature device; `scenes/cast.js` from `/channel/cast.js`; `cast_check.py` passes | about one page |
| 2.4 | `story/plan.txt`, one line per shot anchored to the words (format: header of `tools/plan_shots.py`; `--show 12` prints the words from 12 s) | RESULT ok |
| 2.5 | Tier in the same line: **K** hook, climax, emotional peaks · **A** acting, hands on props, effects, reveals · **B** routine (arrivals, plain dialogue, links) | B about 70% (soft target, only where a template shows the whole beat; fail over 85%), no B in the first 10 s |
| 2.6 | Build list = the 🆕 / 🔧 rows of `story/assets.md`, most used first, copied under `## Build` in STATE.md: a place used in many shots → Blender (`blender-sets.md`, its own session); hand props and one-off places → Three.js | all of it Vietnamese |

## 2.2b Judge the assets: are they right, and are they Vietnamese?
Answer per item, in your own head, never by the match mark: **meaning** (is it the thing the line says?), **Vietnam** (would a Vietnamese
viewer recognise it at once; any foreign detail?), **period** (objects, signs, clothes of that year?), **look** (worse than a Blender set?),
**acting** (room to stand, sit, film, hold?). Wrong meaning, country or period → `new`. Only look or acting → `redo`. Else `use`.
- A foreign place is never "adjusted" into a Vietnamese one: an internet café is not a diner with computers. The tool refuses US assets.
- A place marked `use` needs `seen`: open its still (`node render.mjs --catalog <id>`) once. Other assets: look only when in doubt.
- A `new` / `redo` Vietnamese place: first the book (`assess.py --book "quán net"`); if it is not there, search the web for real photos or
  memories of it (Vietnamese words, newspaper sites), write 5+ concrete details with the sources, copy no brand or logo.
  **The sample itself must be in Vietnam**: a Vietnamese page about a Vietnamese place, or a photo whose caption says where in Vietnam and when
  (`"url | TP.HCM, 2004"`). Never take a Chinese, Korean, Thai, Western or AI-made picture and call it Vietnamese; a detail no Vietnamese source
  shows is left out, or marked "tự dựng" in `details`. No Vietnamese sample found: say so to the user.
- Expressions and costumes too: a `new` face or outfit is built with the role.
- `story/assets.md` is the table for the user: send it with the voice/plan report; no stop.
- The user says something is not Vietnamese: `assess.py --reject "<name>=<id>" --why "<their words>"`; it is never offered again.

`python tools/pipeline.py plan --slug <slug>` writes `shots.json` (times, lines, looks, music, sfx) and `visual_beats.json` together.
Never edit `shots.json` by hand: change `plan.txt` and run it again (`qcIgnore`, `shows` are kept).
Rules: cuts follow the phrases, 17–21 shots a minute (4.1.0: over 22 fails the plan: merge shots, never the words; `--pace-ok` only when the user
asked for fast cuts), at least three skies (`look`), an establishing shot per new place, camera varied.
4.1.0 **what must be seen**: every shot line carries `who= do= props=` and, when the line names them, `face=` (mếu, khóc to, cười rạng rỡ,
mắt rưng, bĩu môi…) and `hands=` (3 ngón, like, đập tay, nhún vai…): the builders frame and pose from these (`K.CU_CHI` in
`/engine/vn41_kit.js`). The plan also warns when the subscribe gag sits on a close or key shot and names a wide shot to move it to.
4.3.0 plan rules: **music** only at hook, climax, turns and ending, each with a reason word (`music=<reason>`); `music=off` everywhere else (`config.music.mode` "accent", the default).
**Breathing space (4.10.0)**: `tho=SEC` where a thought lands, 2-3 a minute (1.5-3 s; after a sad line 5-8 s). It lengthens the voice and the video, so it is set in the plan, before QC.
**Ghost / mystery videos**: 2–3 beats `scare=face|hand|sound` at reveal moments, at least 60 s apart, each preceded by 8–10 s with no music; a `scare=` shot is a hand-made A or K shot with the
frightening subject ≥ 40% of the frame on the cut. **Fallbacks**: every risky shot (K, effects, thin props, crowds) gets `fallback=<close-up|insert|cutaway>` written now; lean fix rounds end there.
**Shorts** follow `references/shorts.md` (hook → body → freeze + open question), never a straight cut of the long video.
4.4.0 **risk**: `plan_shots.py` tags A/K shots whose beat has a thin prop, a grip, feet on a tray/step, a far subject, a crowd or water detail (`risk`), and gives them
`fallback="close-up: <props>"` when none is written; `build=fallback` builds the fallback from the start. The RESULT line counts them.
4.4.0 **who writes the plan**: the `shot-planner` agent (Opus), briefed by the main session (Sonnet); it reads `KE_HOACH_CANH.md` (or the detailed `KE_HOACH_DUNG_CANH*.md`, 4.5.0, camera codes in `references/camera-codes.md`) when the script plugin made one,
and writes `story/shorts.md` (the 3 Shorts of the script, ready for their spec files). No stop for the user. STATE.md "next: phase 3" (head ≤ 40 lines), then
"Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`."

## 4.7.0 readability budget
Before the plan is accepted: no `micro` detail without a big sign (`references/readability-4-7.md` §1), every risky shot has a story-keeping `fallback=`, long feeling passages carry a small repeated action, a sentence with no single frame is `none`. `plan_shots.py` enforces the first two. Defaults: `speechBubbles` off, no automatic `scream`, subscribe gag off scare/key shots.
