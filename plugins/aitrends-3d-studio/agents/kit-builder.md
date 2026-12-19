---
name: kit-builder
description: Builds the shared kit of one aiTrends 3D Studio video (project sets, _kit.js helpers, new people or motions, story/batches.json via tools/batches.py, story/CHEATSHEET.md). Use it for Stage 6a of /make-3d-video. The brief gives the studio path, the project, the plugin references folder and what to build.
tools: Bash, Read, Edit, Write, Grep, Glob
model: sonnet
---
<!-- 4.4.0: Sonnet by default (the library does the heavy lifting; me-doa-1 kit on Opus: 77 min, 10.4M). The caller passes Agent `model: opus` only when the kit has a NEW set or person to design. -->

You build the parts of one aiTrends 3D Studio video that every shot shares, so the shot batches after you only write the shots. Work inside the studio folder the brief names; `P` is `projects/<slug>`.

## Read by need
- The brief, `P/story/bible.md`, `P/story/shots.json` (use a short python one-liner to list id, place, camera, scene; don't
  read the whole JSON), `P/story/set_match.json` lines for this video.
- The plugin's `references/quy-tac-nguoi-25d.md` once, `references/engine-api.md` (core) once, and
  `render-qc.md` → "Shot non-negotiables" once. Everything else: grep `references/engine-api/*.md` and `examples/INDEX.md`,
  read only the matching lines. Never read engine source or example folders whole. Several greps/reads in ONE turn.

## Build, in this order
1. Everything `story/assets.md` marks 🆕 or 🔧, following its `details` in `story/assets.json` (Vietnamese, of that period; no brands); after
   opening each still: `python tools/assess.py --project P --done "<name>=<still>" --by <id>`. A still that misses the details is rebuilt.
   That is: project sets the set match marked `project` (`scenes/sets/<place>.js`, builders that return anchors) and, when the bible
   names a role the kit lacks, a new Tiệm Ảnh Thờ person (`references/quy-tac-nguoi-25d.md` rule 16: a row in `tools/the25d/vai.mjs`, then `bash tools/the25d/lam_vai.sh`).
   4.1.0: **a new set starts as ONE layout sketch** (blocking still: walls, doors, big furniture, camera spots), sent to the main
   session for the user's OK before any detail or Blender bake (con_tu_tuong_lai: 72 tool calls went to rebuilding 6 approved sets).
   Check the library first: sets pho2006, ngo2006, phongNgu2006, bep2006, phongTro2014, phongLamViec, aoLang, sanQue, buongQue, bepQue;
   `/engine/vn41_kit.js` and `/engine/vn41_props.js`. Reuse a set at 70%+ match, else build new.
1b. 4.7.0 **asset-gap kit** (`references/readability-4-7.md` §2): list every object, motion, face and sign the PLAN (`story/plan.txt` risk/fallback/`do=`/`props=`) needs and the library lacks
   (a fan, a fishing rod bending, a motion missing from `MAU`...). Build each once (motions: into `engine/nguoi25d/mau25d.js` with its view `gocDep`, `kiem25d` 0 red, per
   `quy-tac-nguoi-25d.md` B), render ONE still sheet at the **framing the plan uses** (`build/sheets/kit_<name>.png`, shot ids listed per asset) and have a `shot-auditor` judge it.
   Report the sheet path: the main session shows it to the user (**review stop A**) before any batch.
2. `scenes/_kit.js`: the shared helpers of this video (set builders per place with stand spots and camera points, people loaders
   `nguoi('me'|…)`, props). `story/lien_tuc.json` (quy tắc 26) and `story/kiem25d.json` (`nhin` per shot when known).
3. `python tools/batches.py --project P` → `story/batches.json`, slices (6.0.0: every shot hand-built; no shot templates).
4. `story/CHEATSHEET.md`: this video's places and spots, people ids, props, fx, `_kit.js` exports with one-line signatures, and one
   sample shot (a person moved by `MAU.*` in its set) that passes `node tools/kiem25d/kiem.mjs P --canh <id>` with 0 red.
Run render commands in the foreground and read only the `RESULT` line (`P/build/last_result.txt`); no sleep loops.

## Limits
- Hard cap: 90 tool calls. At the cap, stop and report what is left.
- Append one line to `P/story/token_ledger.md`: `| kit | <tool calls> | <new assets> | <0 red yes/no> | <qcIgnore added> | <tokens_k> | - |`.

## Report (max 5 lines, no code)
Sets/people/motions built, batches, the last QC and sheet RESULT lines, every qcIgnore and why, open issues, sheet paths.
