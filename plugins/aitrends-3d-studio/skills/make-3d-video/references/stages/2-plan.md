# Phase 2: plan every shot (steps 2.1–2.6)
Read the script once, then work from your own files. Read `story-breakdown.md` once; from `style-bible.md` only what you grep for.

| Step | Do | Passes when |
|---|---|---|
| 2.1 | From one reading write `story/needs.json` (places, props, actions, fx, `characters`; schema in `set-match.md`) | every sentence has a picture |
| 2.2 | `pipeline.py match --slug <slug> --script <file>`; its output is the whole report. Wrong match: `--decide "<name>=use:<id>"` (cast: `=use:<ROLE>` / `=new:<BASE>`). Grep `library/INDEX.md` for what past videos built | nothing undecided |
| 2.3 | `story/bible.md`, one page: logline, palette, places with light, cast rows, signature device; `scenes/cast.js` from `/channel/cast.js`; `cast_check.py` passes | about one page |
| 2.4 | `story/plan.txt`, one line per shot anchored to the words (format: header of `tools/plan_shots.py`; `--show 12` prints the words from 12 s) | RESULT ok |
| 2.5 | Tier in the same line: **K** hook, climax, emotional peaks · **A** acting, hands on props, effects, reveals · **B** routine (arrivals, plain dialogue, links) | B ≤ 60%, no B in the first 10 s |
| 2.6 | List what is missing under `## Build` in STATE.md: a place used in many shots → Blender (`blender-sets.md`, its own session); hand props and one-off places → Three.js | all of it Vietnamese |

`python tools/pipeline.py plan --slug <slug>` writes `shots.json` (times, lines, looks, music, sfx) and `visual_beats.json` together.
Never edit `shots.json` by hand: change `plan.txt` and run it again (`qcIgnore`, `shows` are kept).
Rules: cuts follow the phrases, 17–21 shots a minute, at least three skies (`look`), an establishing shot per new place, camera varied.
No stop for the user. STATE.md "next: phase 3", hand over.
