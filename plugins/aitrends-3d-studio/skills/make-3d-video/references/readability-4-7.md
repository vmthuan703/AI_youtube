# 4.7.0 Readability, kit-before-shots, review stops (from Mẹ dọa tập 2, 2026-12-11)
Measured: first audit 86/240 (36%); one fix round brought it to 124/240 (52%); 116 shots stayed weak; the fix round passed 25% of what it touched (38/154).
Root cause: the plan asked for details the engine cannot draw readably in about 2 s (a scar, finger counts, the slats of a fan, goosebumps, toes, a fishing line)
and the kit did not have the object, so every hand-made shot invented it. These rules move the work to where it is cheap: plan, kit, and a sample.

## 1. Readability budget (phase 2, `shot-planner`)
- A beat is **readable** when a viewer can tell it at 1080p in about 2 s from the framing chosen. Fine detail (`micro` risk: scar, nails, toes, finger count, goosebumps,
  knuckles, red eyes, lip bite, ...) is not. `plan_shots.py` tags these `micro`, refuses them in a template (B) shot, and refuses any risky shot without `fallback=`.
- Replace the detail with a **BIG sign** the engine can draw at the size it is shown:
  | Script detail | Big sign |
  |---|---|
  | scar / bruise | white bandage or a dark patch, shown on a close insert |
  | counting fingers | a large shadow of the hand on the wall, or the number as a prop (card, chalk marks) |
  | fan slats | the fan as a flat disc with a bold outline, moving |
  | goosebumps | the character flinches and the hair stands up (pose), not skin texture |
  | fine toes / feet | the whole foot as a shape in a puddle, or the slipper |
  | fishing line, string | a taut bright line in a close insert, or the rod bending |
- `fallback=` is written by the planner and **keeps the story meaning** ("close-up: the white bandage on the left wrist", not "close-up: wrist"). `fallbackAuto` shots
  (default text) are a planning gap: `plan_shots.py` fails unless `--allow-auto-fallback`.
- Long feeling passages (4+ s with no event): give the shot a small repeated, meaningful motion every 2–3 s (a hand tightening, a breath, a glance) written in `do=`.
- One sentence = one showable moment. A sentence with no single frame is marked `none` (pure dialogue: face or a pause), never an invented illustration.
- Limit per episode: ≤ 12 roles with lines, ≤ 8 spaces; one main space per scene; only transitions already in the kit.

## 2. Asset-gap kit before the shots (phase 3.1)
- `kit-builder` lists every object/pose/face the plan needs that the library lacks (the 🆕 / 🔧 rows) **before any hand-made batch starts**, builds each once and shows it at the
  **framing the plan uses** (not a hero render): a still sheet `build/sheets/kit_<name>.png` with the shot ids that use each asset.
- A `shot-auditor` judges the still sheet first (readable at the real size?). Failing assets are redrawn or the plan beats move to the big sign.
- **Review stop A** (the user, at the desk, not by Remote Control): the kit still sheet, one numbered sheet, answers by number.

## 3. Sample reel before the full build (phase 3.3)
- Build the hook plus the most difficult scene (the first scare or the key recognition) as a **60–90 s sample**: `pipeline.py audit --slug <slug> --ids <sample ids> --tag sample`.
  The sample must pass 85%+ (after at most one fix round) before the other batches start.
- **Review stop B** (the user, at the desk): the sample at 1440p. A "no" means the plan or the kit changes, not more fixing.

## 4. Audit per batch, not at the end
- Each batch is audited when its build ends (`audit_prep.py --ids <batch> --tag <bid>`), by one auditor, in parallel with the next batch. `selfCheck:true` is **not** a reason to
  skip a shot. Action shots (hand actions, walks, holds, risk shots) are judged on **three frames** (early / middle / late) in a strip.
- Go / no-go: after the single fix round and the re-audit, `audit_prep.py --merge` prints `GATE` when the pass rate is under 70%. The session stops and asks the user:
  render as is / replan the failing scenes / rebuild the kit. It never renders or starts a second fix round alone.

## 5. Fix rule
- Real fix only for kinds `framing`, `physics`, `light` (camera, seat, lights). Kinds `action`, `prop`, `role`, `scare`, `face` go straight to the planned `fallback` (or a
  human decision). me-doa-1 and me-doa-2 both: actions fixed 5 of 22 times.
- After each fix agent: `python tools/yield_report.py --project <P>`. Two runs in a row under 0.5 shots fixed per 100k tokens end the round.

## 6. Hard QC rules (engine/qc3d.js, red unless the shot carries `qcChecked` after someone looked)
- head within 6% of the top edge; face 80% or more hidden by an object (hat, bubble, arm); the subject of a non-wide shot under 25% of the frame height;
  TOO DARK / OVEREXPOSED stills are flagged in the audit chunk (`audit_prep.py`).

## 7. Defaults
- `speechBubbles` off (the speaker's voice and the face carry the line); the `scream` sting is **not** added to `scare=face` (add `scream=1` when wanted); the subscribe gag
  is moved off every scare / key shot automatically (`plan_shots.py` warns and proposes a wide shot); director notes `*(...)*` are never voiced or shown: the script assistant (viet-kich-ban 0.2+) produces a clean script before recording; the studio only reads the voiced words.

## 8. Parallel-safe tools
- `render.mjs --stills-dir <name>` (own folder `build/stills_<name>`, own `last_result_<name>.txt`); plain `--stills` refuses to wipe an existing `build/stills` (`--wipe`).
- `audit_prep.py --tag <t>` keeps `build/audit_<t>`, `build/stills_audit_<t>` apart; `--ids a,b` audits exactly those shots.
- `tools/shots_patch.py` edits `shots.json` under a lock, only the named keys. `shows`, `qcChecked`, `qcIgnore` need `--looked <the still image you looked at>`, max 12 shots a call.
- `tools/show_still.py --ids ... [--grid] [--frames 3]` renders stills to look at, in its own folder. `--project` and `--slug` accept a slug or a path everywhere.
- `line_check.py`: `"shows": ["<character>"]` satisfies a `who` miss as well (after looking at the still).

## 9. Roles that read apart
- `cast_check.py` warns for two characters with the same hair style, same top, a near hair colour, no head item and the same size. Give one a hat/scarf/glasses, a different hair style or
  a clearly different top colour (and the script gives them different ways of speaking).

## 10. If the agent types are not offered
`shot-auditor`, `shot-builder`, `shot-planner` may not be callable as agent types in a session started before the plugin was updated. Use a general-purpose Agent and brief it with
`Read <plugin>/skills/make-3d-video/references/audit-brief.md` (or `builder-brief.md`, `fix-brief.md`): the same instructions, shipped as files.
