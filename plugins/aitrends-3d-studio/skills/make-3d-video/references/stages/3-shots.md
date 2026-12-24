# Phase 3: build and check the shots (steps 3.1–3.7)
Shot rules: `render-qc.md` → "Shot non-negotiables". At most two batches at a time (they share the GPU).

| Step | Who | Do | Passes when |
|---|---|---|---|
| 3.1 | `kit-builder` agent (Sonnet; `model: opus` only for a new set / new person design) | every 🆕 / 🔧 row of `story/assets.md` (props, new people or motions per `quy-tac-nguoi-25d.md`, small sets; big Vietnamese places in Blender), checked against its details list, `scenes/_kit.js`, `CHEATSHEET.md`; one still per new thing (actions: 3–4 frames), opened, then `assess.py --done "<name>=<still>" --by <id>` | 0 red, `assess.py --built` ok |
| 3.2 | same agent, same run | `story/batches.json`: the shots cut into batches of at most 12 (7.2.0; `b..` routine, `m..` acting, `k..` key) | every shot is in one batch |
| 3.3 | `shot-builder` (Sonnet), one per `b..` / `m..` batch | hand-made B and A shots (at most 12 per batch) with 2.5D people moved by `dien25d.js`, `kiem25d` 0 red, self-check vs beat, `selfCheck` | batch 0 red, **then audited at once** (below) |
| 3.4 | `shot-builder` first build with Agent `model: opus`, one per `k..` batch; its fix rounds Sonnet | K shots; look at them **moving** (`--gif <ids>`), not only stills | 0 red and the motion reads |
| 3.5 | `runner` | `python tools/line_check.py --project projects/<slug>` | no verb or prop of the narration is missing |
| 3.6 | `shot-auditor` (Sonnet) | 4.1.0: **after each batch**, not at the end: `pipeline.py audit --ids <batch ids> --tag <bid>` (every shot of the batch, `selfCheck` or not), one auditor, fix in the same batch agent, re-audit the fixed ids; a last pass only for what was never audited | every audited shot passes |
| 3.7 | `runner` | `pipeline.py qc`: only the shots changed since the last 0-red QC (`--all` for every shot) | 0 red; ≤ 10% shots ignored |

- A brief is only: studio path, project, references folder, batch id, the user's special wishes. A red batch goes back to the same
  agent with the shot ids. Open each batch sheet once. Never read code or sheets an agent already handled.
- 3.5: fix with a `do` action, a prop or a hand-made shot; a shot may carry `"shows": ["<word>"]` only after you saw it in the still.
- 3.6 opens tiles of four shots, never all stills one by one (about 5.8M tokens for 10 minutes). Only the last pass over shots never audited may sample (`pipeline.py audit` without `--ids`). The QC adds floating bodies, hidden actions and hidden props on every sampled frame.
- `qcIgnore` only after opening that still at full size, with `"qcChecked": true`. Never in bulk.
- 4.1.0 **first batch to the user early**: after batch 1 is audited, send its 4–6 best stills to the user (one message, no wait) so a
  wrong look is caught before 200 shots copy it.
- 4.1.0 **no error is left for later**: every audit failure, light or heavy, is fixed in its batch, and its cause goes into the library
  (`_kit.js` helper, prop, rule) so the next video does not make it. Repeated fix rounds over the whole video are the thing to avoid.
- 4.1.0 QC now also fails: a shot that crashes (SHOT ERROR), a head cut by the top edge of the subject, a subject not in frame, a foot
  sliding over 1.5 m/s; it warns on a small subject. The audit chunks mark stills that are OVEREXPOSED or TOO DARK.
- 4.4.0 context: STATE.md then `/clear` at 150k (same session) (`token_report.py --now` via `runner`); the main session never opens stills/sheets (auditor or `runner` looks); STATE.md head ≤ 40 lines, log in `story/LOG.md`. `pipeline.py plan|audit|qc` still refuse past 200k.
- 4.7.0 (`references/readability-4-7.md`): **asset-gap kit with a still sheet = review stop A**, then a **60–90 s sample reel audited to 85% = review stop B**, then the other batches; each batch audited when it ends (action shots on 3 frames); GATE under 70% asks the user; `yield_report.py` after each fix agent; parallel agents use `--stills-dir`/`--tag`, `shots_patch.py`, `show_still.py`.
- 4.3.0 **lean fix rounds**: one Sonnet fix agent per batch per round, one re-audit of the fixed ids only, then the planned fallback (close-up / insert); no third round. `references/workflow-rules.md`.
- In the fix brief, list each failing id with its audit `kind` and two columns, **what is seen now** and **what must be seen** (7.2.0: one vague line got the opposite fix). Which kinds get a real fix: `workflow-rules.md` → Lean fix rounds.
  Each batch keeps its helpers in `scenes/_kit_<bid>.js`. New-asset stills go to the user as one numbered sheet per group (`tools/sheet_images.py`).
- 7.4.0 **falls, slips, pulls, grabs frame by frame** (C18): render those shots as a preview, `python tools/xem_ky.py --project P --video <preview>`, open every sheet: where the body is, feet on the ground, the water line, what the hand holds, and the last frame of one shot against the first of the next. 0 red in the motion QC does not cover this.
- 7.4.0 close-up hands: `tayVe` / `ngon`, splash: `toe` (`engine/nguoi25d/tay25d.js`); sample project `examples/muong-lang`.
- 4.3.0 audit also checks: visible action, thin props, hems and footwear, hair from behind, angry face, billboard edges, `scare=` shots (subject ≥ 40% of frame).
- `luat-chuoi-canh.md`: a shot with `ok:false` needs a later `ok:true` before the final (C4); a replacement that changes what the story says goes to the user with 2 alternatives through `tools/bao_app.mjs hoi` (C5, state `hoi` in `story/gop_y.json`), technical faults are just fixed; questions are collected per batch and put to the user once, when the batch ends; speakers use `MAU.mieng` (C6, measured by kiem25d: `mieng-khep`); look at one time of day side by side (C7). `pipeline.py audit --merge` and `qc` refresh `story/canh_bao.json`; clear its red lines per batch, not at the end. Live view in the app: `bao_app.mjs dang` before editing shots, `xong` after the batch, `doc` for waiting comments.
- STATE.md "next: phase 4", then "Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`."
