# Phase 3: build and check the shots (steps 3.1–3.7)
Shot rules: `render-qc.md` → "Shot non-negotiables". One batch at a time (they share the GPU).

| Step | Who | Do | Passes when |
|---|---|---|---|
| 3.1 | `kit-builder` agent | every 🆕 / 🔧 row of `story/assets.md` (props, roles, faces, small sets; big Vietnamese places in Blender), checked against its details list, `_places.js`, `_kit.js`, `CHEATSHEET.md`; one still per new thing (actions: 3–4 frames), opened, then `assess.py --done "<name>=<still>" --by <id>` | 0 red, `assess.py --built` ok |
| 3.2 | same agent, same run | `tpl_spec.py` for every B shot, `gen_shots.py --batches` | B shots 0 red, ≤ 60% |
| 3.3 | `shot-builder` (Sonnet), one per `m..` batch | hand-made A shots (about 18 per batch) | batch 0 red |
| 3.4 | `shot-builder` with `model: opus`, one per `k..` batch | K shots; look at them **moving** (`--gif <ids>`), not only stills | 0 red and the motion reads |
| 3.5 | main | `python tools/line_check.py --project projects/<slug>` | no verb or prop of the narration is missing |
| 3.6 | `shot-auditor` (Sonnet), all chunks in one message | `pipeline.py audit`, agents, `audit_prep.py … --merge`; fix; `--only <failed>` again | every audited shot passes |
| 3.7 | main | `pipeline.py qc` (whole video, background) | 0 red; ≤ 10% shots ignored |

- A brief is only: studio path, project, references folder, batch id, the user's special wishes. A red batch goes back to the same
  agent with the shot ids. Open each batch sheet once. Never read code or sheets an agent already handled.
- 3.5: fix with a `do` action, a prop or a hand-made shot; a shot may carry `"shows": ["<word>"]` only after you saw it in the still.
- 3.6 audits risky shots and one in four of the rest (about 0.2M tokens for 10 minutes; opening every still costs about 5.8M).
  Don't open all stills one by one. The QC adds floating bodies, hidden actions and hidden props on every sampled frame.
- `qcIgnore` only after opening that still at full size, with `"qcChecked": true`. Never in bulk.
- The subscribe gag runs at about 1:30 by itself; move `at` off a big reveal.
- STATE.md "next: phase 4", hand over.
