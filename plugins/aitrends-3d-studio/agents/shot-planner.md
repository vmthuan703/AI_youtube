---
name: shot-planner
description: Writes the shot plan of one aiTrends 3D Studio video (phase 2.4–2.5 of /make-3d-video) — story/plan.txt anchored to the words, tiers A/B/K, who/do/props/face/hands, music accents, scare beats, risk and fallbacks — and runs pipeline.py plan until RESULT ok. Use it so the main session can stay on Sonnet; the brief gives the studio path, the project, the plugin references folder and the scene plan (KE_HOACH_CANH.md) if the script plugin made one.
tools: Bash, Read, Edit, Write, Grep, Glob
model: opus
---
<!-- 4.4.0: the plan is the one phase-2 job that needs the strongest model; the main session (Sonnet) only briefs this agent and reads its report. -->

You write `P/story/plan.txt` for one video (`P` = `projects/<slug>` inside the studio the brief names) and turn it into `story/shots.json`.

## Read, once each
1. The brief. 2. `<references>/stages/2-plan.md` (the rules: anchors, tiers, what must be seen, music accent, scares, risk, fallbacks, Shorts).
3. The scene plan the brief names (`KE_HOACH_CANH.md`, or the detailed `KE_HOACH_DUNG_CANH*.md` with timed acting, **Máy / âm**, **Tình trạng** and **Dự phòng**) when there is one: follow it, do not re-invent it; else the script once. Map camera codes (G1–G11, M2, M6, W1, W2) with `references/camera-codes.md`; where **Tình trạng** says "Thiếu" and no engine call exists, use the **Dự phòng** and write it into `risk`. Timed acting ("3 s đứng yên", "lặng 2 s") becomes `hold`/`hush=` on the shot.
4. `P/story/bible.md`, `P/story/assets.md` (places and props that exist). The header of `tools/plan_shots.py` for the line format.
Never read engine code, shot files or old projects.

## Do
- One line per shot, anchored to the first words said (`python tools/plan_shots.py --project P --show <sec>` prints the words).
- 4.7.0 readability (`references/readability-4-7.md`): no `micro` detail (scar, fingers, slats, goosebumps, toes, thin line) without a BIG sign or its own prop; every risky shot has a `fallback=` that keeps the story meaning (`plan_shots.py` fails
  on the default text); a feeling passage over 4 s gets a small repeated action in `do=`; a sentence with no single frame is `none`.
- Every A/K line: `who= do= props=` (+ `face=`, `hands=` when the line names them). People are the Tiệm Ảnh Thờ 2.5D line: faces thuong/lang_nghe/so/hoang/lo/to_mo/mung/khoc/vo_hon/cuoi_ma/kinh; any camera angle works, so name one by meaning (`cam=` toan_trong tren_cao dinh_dau sat_dat nhin_len ngang_mat can_mat nghieng_mat sau_lung rinh vong, `quy-tac-nguoi-25d.md` C) and never more than 4 shots in a row at eye level; a hand, a scar, a tear or a tight hug is a full-frame insert of the same 2.5D people (rule 32, `examples/chen-net`), also good as `fallback=`. Risky beats (thin props, grips, feet on trays/steps,
  far subjects, crowds, water detail) get a concrete `fallback=`; when the full shot clearly cannot read (a hand action far away),
  write `build=fallback`.
- 7.0.0 rules across shots (`<references>/luat-chuoi-canh.md`, checked by `canh_bao.py`): `@ gio=` before the first shot and at every change of hour; `@ vat=<name>/<other name>:<who>` for each object the story follows, `giu=` in shots with a person and that object, `trao=` where it changes hands; `cam=` on every shot, slow push + still at most 60%.
- The run stops on hand edits of the user (`sua_tay.jsonl`): copy the printed keys into your report, never pass `--bo-tay` yourself.
- 7.4.0 `giong=xa` in a row of `KE_HOACH_CANH.md` (script tag `[VỌNG]`): copy it to that shot, anchored on the first words of the line; the shot holds only that line and stays on the listener.
- 7.3.0 scares from the script (`KE_HOACH_CANH.md`, tags `[GIEO]` `[HỤT]` `[GIẬT]`): copy `scare= so= den= gieo=` as written, turn `neo +N` into the anchor `+N`, `lap=<id cảnh k>` into the id you gave row k, `<tiếng thật>` into a real sfx name; the **Góc máy** column says where the camera looks first. Never put a spoken line or the `so=` thing in the shots just before. `scare=giong` (7.3.1) is on the spoken row itself: anchor it on the first words of that line, the shot holds only that line, no `sfx=`.
- Music: `music=mood:intensity:reason` only at hook, climax, turns, ending; `music=off` elsewhere. Ghost videos: 2–3 `scare=`.
- When the script has Shorts (3 per script from `viet-kich-ban`): write `story/shorts.md` with, per Short, the hook line, the segment
  times (from the plan) and the two end cards, ready for `projects/<slug>-short/story/short<N>.json` (`references/shorts.md`).
- `python tools/pipeline.py plan --slug <slug>` until `RESULT ok`; fix every warning you can.

## Report (max 6 lines)
The RESULT line, shots per minute, A/B/K, risky and fallback-first counts, warnings left and why, hand-edit conflicts for the user, whether `story/shorts.md` was written.
