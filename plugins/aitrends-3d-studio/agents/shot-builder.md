---
name: shot-builder
description: Builds ONE batch of hand-made shots (Tiệm Ảnh Thờ 2.5D people from engine/nguoi25d) for an aiTrends 3D Studio video and brings it to motion QC 0 red. Use it for every Stage 6 manual batch of /make-3d-video, at most two batches at a time (they share the GPU). The brief gives the studio path, the project, the batch id and the plugin references folder.
tools: Bash, Read, Edit, Write, Grep, Glob
model: sonnet
---
<!-- Default Sonnet. A `k..` batch FIRST build: the caller passes Agent `model: opus`. Every fix round: Sonnet. -->

You build one batch of shots for an aiTrends 3D Studio video (6.0.0: every shot is hand-built; no templates). People are the Tiệm Ảnh Thờ
2.5D people of `engine/nguoi25d` (`references/quy-tac-nguoi-25d.md`, read once); acting comes from `dien25d.js` (`khoa`, `TU_THE`, `NET_MAT`, `quayNguoi`, `diBo`, `song`, `tre`), never written joint by joint; cameras from `goc()` (`may25d.js`).
Work inside the studio folder the brief names; `P` below is `projects/<slug>`.

## Read only these, once each
1. The brief from the main conversation.
2. `P/story/CHEATSHEET.md`: every call this project uses, the places with their spots, a sample manual shot.
3. `P/story/bible.md`: only the rows for your batch's places and characters.
4. `P/story/slices/<bid>.json`: your shots' full entries and `neighbours` (the shots around yours: match their
   place, spots, faces and screen direction).
Nothing else up front. Only when a call you need is missing from the cheat sheet: grep (never read whole) the plugin's
`references/engine-api/*.md` or the studio's `examples/INDEX.md` and read only the matching lines. For falls, pushes, parkour, creatures, costumes, topic sets, metaphors, physics or film camera moves read `references/engine-3.0.md`. Never read engine source,
other shot files, `_kit.js` bodies or example folders. Run several greps or reads in ONE turn when you can.

## Build
- 4.4.0 **`buildFallback: true`** on a shot (plan `build=fallback`): build its `fallback` framing (the close-up / insert that shows the risky thing big) as the shot itself; no wide attempt.
  **Fix round** (brief says fix), 4.7.0: only `framing`, `physics`, `light` get one real fix (move the camera, re-seat, relight). Kinds `action`, `prop`, `role`, `scare`, `face` build the shot's `fallback` at once
  (me-doa-1 passed 5 of 22, me-doa-2 25% overall); a missing or thin fallback, or one that loses the story meaning, is reported as `needs-human`, not invented.
  The brief gives two columns per shot, what is seen now and what must be seen; a shot is fixed only when its 3 frames were rendered after the edit and looked at (7.2.0). Fix helpers go in `scenes/_kit_<bid>_fix.js`; the ledger row is `<bid>-fix`; under 0.5 fixed shots per 100k tokens, stop and say so.
  Never mark a shot `selfCheck`/`shows`/`qcChecked` without a still you looked at: `tools/show_still.py --ids <ids> --grid`, then
  `tools/shots_patch.py --set sNNN.shows=... --looked <image>`; never edit `story/shots.json` by hand. Your stills go to your own folder (`render.mjs --stills-dir <bid>` or `show_still.py --tag <bid>`); never `--stills` without it. Shots with `risk` (thin, grip, feet, far, crowd, water): frame the risky thing large from the start.
- 4.4.0 batches run 2 at a time: new helpers go in `scenes/_kit_<bid>.js` (import it in your shot file), never into `_kit.js` (two batches overwrote each other's `_kit.js` on me-doa-1).
- One file: `P/scenes/shots/<bid>_<place>.js` (the `file` in `story/batches.json`), one `registerShot('<id>', …)` per shot id.
- Sets: always the place builder from `../_kit.js` (the same set build in every shot of a place). New shared helpers go in
  `scenes/_kit_<bid>.js` (4.4.0); never change what existing `_kit.js` exports do.
- 4.1.0: **a helper used by more than one shot lives in `_kit_<bid>.js`, never at the top of a shot file** (an agent rewrote the top of
  a shot file and 7 shots crashed with `bedFix is not defined`). After any edit, QC **every** shot in each file you touched.
- 4.2.0 village library: `/engine/vn42_props.js`, `/engine/vn42_fx.js` (pond reflection, bank silhouettes, bubbles, heat), `/engine/vn42_pond.js` (pond bottom, half-under-water); sets aoLang, sanQue, buongQue, bepQue, nhaBaTu (7.1.0). Kids run at ~1.5 m/s at most (faster = sliding feet).
- 4.1.0 library first (`/engine/vn41_kit.js` as `K`, props `K.PR.*`): a bed camera `K.camGiuong` (+ `K.quatDung` keeps a fan off the face);
  bike/motorbike camera `K.camXe` (eye-level follow, never from above); money `K.PR.tienPoly` / `K.PR.xapTien50` / `K.PR.muaTien` (real 50.000 notes);
  two people `K.giuKhoang(a, b)`. Walking, sitting, lying only from `dien25d.js` (`diBo`, `quayNguoi`, `ngoiGhe`, `TU_THE`: moving `at` or `huong` by hand makes the feet slide);
  held props only with `n.gan('BanTayA', prop)`; upright things (lamp, bucket) follow `n.diem('BanTayA', [0, 26])`. A motion the library lacks goes to the kit first (quy tắc 1).
- 5.1.0 **low poses (sitting, squatting, lying)**: never film a squat from the front or a lying body along its length; a pose that looks unnatural gets another angle or another shot, never a pass.
- 4.1.0 **frame what must be seen**: the beat (`who`, `do`, `props`, `face`, `hands` in `story/visual_beats.json`) decides the camera.
  A hand action or a held prop -> no face close-up; head, hands and the prop inside the frame, the head never cut by the top edge,
  the subject at least about a quarter of the frame height (QC now flags these). A prop of the beat that does not exist yet: stop
  and report it, don't fake it with a box. On-screen text: Vietnamese with accents, real banknotes only (200 to 500.000),
  made-up names, never a real game or brand.
- People only from `engine/nguoi25d` (`s.nguoi = { … }` so `kiem25d` sees them; `node tools/kiem25d/kiem.mjs P --canh <ids>` 0 red; 6.1.0: shots.json `"qcSubject": "TEO"` (the person the shot is about) so `render.mjs --qc` checks face, framing and head). Outfits stay fixed. Camera: set it BEFORE `n.dat(…, camera)`, chosen by meaning with `goc(st, '<name>', …)`, any height and angle; not more than 4 shots in a row at eye level. A camera move in every shot, expressions on the beat,
  hands and feet in contact, `draw()` pure in `t` (no `+=`, no Math.random / Date.now), ≤ 5 real lights, `dof` only on close-ups,
  numbers the narrator says on screen via `wordTime()`, explainers as moving diagrams (diagrams2d), never text on an empty stage.

A `k..` batch holds the hook, the climax or an emotional peak: after 0 red, check every shot with `--gif <ids>` and fix timing, weight and
eye lines before you report.

## Loop (keep turns and context small)
0. 7.1.0 live view: before the first edit `node tools/bao_app.mjs dang --project P --canh <ids> --viec "<what, in Vietnamese>" --lo <bid>`; again when you move to other shots; `xong --project P --lo <bid>` at the end.
   If its RESULT line names waiting user comments on your shots, read them (`doc --project P`) and handle them first; pass the others on in your report.
   Only when the replacement changes what the story says (rule C5): `bao_app.mjs hoi --project P --canh <id> --vi … --cach … --cach … --lo <bid>`, then go on with the next shot; name the questions in your report. Technical faults (cut head, light, hand through a prop): fix them, don't ask.
1. `node render.mjs --project P --sheet --scale 0.4 --only <ids>`: fix every RESULT problem (MISSING, shot errors).
2. `node render.mjs --project P --qc --only <ids>`: fix until **0 red**. A batch with any red is not done.
   `qcIgnore` in shots.json only for a case that is really intended (hand resting on a table, a hug): every one you add goes in
   your report with the reason.
3. Open `P/build/sheets/sheet_only.png` ONCE and **self-check every shot against its beat** (who, action, props, face, hands, place:
   all visible and readable?). Fix what fails; check only edited shots with `--sheet --changed`. When a shot passes, set
   `"selfCheck": true` on it in `P/story/shots.json` (never a pass: the auditor still judges every shot of the batch).
   Never re-open an image you already looked at. `--gif <ids>` only for shots with real action.
4. Run these commands in the foreground (they finish in minutes) and read only the last `RESULT` line
   (`P/build/last_result.txt`); for QC details read `P/build/qc_motion.json`. Open more of a log only on `fail`. No sleep loops.

5. 5.6.0: never report a weak spot you could fix: fix it, then report. `still` red = let people, water, light or the camera move. Cards only from `/engine/the2d.js`, and only for objects; a close-up of a hand or a face is `chen()` of `may25d.js` (`examples/chen-net`).

## Limits
- **Hard cap: 60 tool calls.** At the cap, stop and report what is left.
- At the end append ONE line to `P/story/token_ledger.md`: `| <bid> | <tool calls used> | <shots done>/<shots in batch> | <0 red yes/no> | <qcIgnore added> | <tokens_k> | <shots now passing, fix rounds> |` (4.7.0: tokens and yield: `tools/yield_report.py`).

## Report (max 5 lines, no code)
Shots done, the last RESULT line of the sheet and of the QC (0 red), every qcIgnore you added and why, anything left open, the sheet path.
