# Phase 4: sound, render, deliver, keep (steps 4.1–4.7)

**5.6.0 THE GATE: nothing goes to the user with a known weak spot.** Stills, previews, finals and Shorts alike: find it, fix it, look again, then send. Never send
a file together with a list of what is still weak. Ask the user only when they have to choose (taste, story), never whether a fault should be fixed.
1. Every render is measured by itself (`tools/gate.py`): a frozen shot fails the render and blocks the mix. A shot that must stand still says why: `"still": "reason"` in shots.json.
2. `python tools/gate.py --project P [--video V] --sheets`, open the sheets, then `--todo` and answer each question from the pictures:
   `--looked <id> --note "what was seen, which shots" --images xem_01.jpg`. Saw a fault? Fix the shot and render again; do not write the note.
3. `python tools/gate.py --project P [--video V] --send` → `RESULT ok gate: may be sent`. Only then does `out/CHUA_QUA_CONG_<name>.mp4` get its real name. A file that
   still carries `CHUA_QUA_CONG_` is never sent. Shorts pass one by one with `--video`.

4. Before the final: no C5 question still at `hoi` in `story/gop_y.json`, no user comment waiting (`tools/bao_app.mjs doc`), no shot left at `ok:false` in `story/audit/` without a later pass (`luat-chuoi-canh.md` C4), and every dialogue shot seen moving (C6). 7.0.0: `pipeline.py final` runs `tools/canh_bao.py` first and stops while a blocking line is left; fix it, re-audit, or get the user's own "có chủ ý" (never yours). Read "chưa kiểm được" in its RESULT line: those shots still need eyes.

Steps: 4.1 sound · 4.2 three preview windows (**the user approves**) · 4.3 final 1080p → mix → upscale to 1440p · 4.4 file check (**the user gets the MP4**) · 4.5 lessons in their words · 4.6 keep + promote · 4.7 clean up + tokens.

4.4.0 **Shorts ride along**: before the final, `python tools/short_project.py --project projects/<slug>` makes the 9:16 copy; write
`projects/<slug>-short/story/short1.json …` from `story/shorts.md` (`references/shorts.md`), fix vertical framing in the copy's scenes, check each hook
card and the vertical stills (one sheet). Then one background run makes the long video AND the Shorts (no tokens while it runs; start it before a night).

`python tools/pipeline.py final --slug <slug>` (background) runs final render → mix → Shorts (every `short*.json`) → scorecard → lessons → promote list → learn (`channel/vn_book.json`) → library → token report and prints one RESULT line.

## 4.1 Sound
Read `sound-design.md`. Music, `sfx` and `amb` come from `story/plan.txt` (phase 2); finish them there and run `pipeline.py plan` again. Mixing
runs after the final render (or `python audio/mix.py --project projects/<slug>` now to audition `build/mix.wav`).

**7.2.0: sound is settled before the picture is rendered**: `python audio/can_tieng.py --project P`, `python audio/mix.py --project P --wav-only`, `python audio/can_tieng.py --project P --do` (0 red). `pipeline.py final` does the three by itself.
7.4.0, horror only: `pipeline.py final` runs `tools/nang_sang.py` between the render and the mix. It lifts only the shots too dark for a phone, each by its own amount, and keeps them dark (C13); the untouched picture stays in `build/video_silent_goc.mp4`.

## 4.2–4.7 Render and deliver
Read `render-qc.md`.
1. Preview (3.3.0: three windows, not only the opening): the hook `--from 0 --to 30`, the busiest action stretch and the climax, each `--scale 0.5`, then `python tools/qc_metrics.py --project
   projects/<slug>` and the gate with `--send`. Send the preview (or sheets), the scorecard and the render-time estimate: the last checkpoint before the long
   render. Check **moving** previews of dialogue shots, seated shots and prop inserts: jitter and clipping only show in motion.
2. Final: `node render.mjs --project projects/<slug> > projects/<slug>/build/render.log 2>&1` **in the background**; wait for the
   notification and read the `RESULT` line. Workers and encoder follow the card's free memory; close other GPU programs, don't
   pass `--workers` unless it fails. The run also writes the scorecard and the lesson book.
   4.1.0: `pipeline.py final` first stops old render processes of the same project (a stale one held the GPU for hours), passes
   `--no-qc` when the user skipped QC, and the render skips its QC by itself when nothing changed since the last 0-red QC (else it
   checks only the changed shots). The picture is cut into segments at shot starts and kept in `build/parts_cache/`: **a fix after
   the final re-renders only the segments holding a changed shot** (minutes, not the 2 hours of a full 9-minute render);
   `--no-cache` renders everything. Keep `parts_cache/` until the user accepts the video, then clean it up with the rest.
   Measured 2026-12-05 on the 6 GB GTX 1660 SUPER, 1440p60 high, 6 s: 2 workers 106 s, 3 workers 102 s (VRAM peak 5.56 GB), NVENC no
   faster than x264 (the frames, not the encoder, are the limit). Keep the defaults (2 workers, x264 on a small card); 3 workers only
   help previews (-26%).
3. `python audio/mix.py --project projects/<slug>` (background): music + SFX, ducking, −14 LUFS, AAC 48 kHz, upscale if
   `export.upscale` → `out/<title>.mp4`. 4.4.0: the score (~17 min for 11 min of video) is re-used from `build/music.wav` while the music plan,
   length, seed, key, instruments and `audio/music.py` are unchanged (`build/music.key`); `--no-music-cache` rebuilds it.
4. QC the file (duration, audio, resolution/fps, a 1-frame-per-10-s sheet), pass the gate (`gate.py --send`, box above; it re-runs the scorecard with loudness), send the MP4, say
   where it was saved.
5. Lessons: record every piece of user feedback in their words, `node tools/retro.mjs --project projects/<slug> --note "..."`
   (also right when they give it; 5.6.0: the note becomes a check item of the gate in `channel/complaints.json`, so the next video is asked about it), then a short proposal for the next video from `--next`.
6. **Promote proposal (2.2), always:** `python tools/promote.py --project projects/<slug>` lists what this video built for itself
   (sets, props, effects) with uses, past videos that needed the same, advice and `STILL` files. Send the table and the
   stills, and ask once which go into the plugin. Only after the user's yes: `--accept "<names>"`; a new person goes in as its row in `VAI`
   (`engine/nguoi25d/net25d.js`); sets follow
   `set-match.md` → "Adding a set", then `set_match.py --added`. Then one release: version branch, commit, push, PR and merge with
   the user's OK, update the installed plugin, `promote.py --released` and `set_match.py --released`. Nothing chosen: skip.
   An accepted Vietnamese asset also moves its `channel/vn_book.json` entry into the kit's `engine/vn_book.json`, with `"use": "<id>"`.
7. Keep, then clean up once the user has the file: `python tools/keep_library.py --project projects/<slug>` (scenes, plan and helpers stay
   in `library/<slug>/`, `tidy_project.py` also does it), then `python tools/tidy_project.py --project projects/<slug>` (keeps `out/`,
   moves the rest to a folder for the user to delete; deletes nothing). `python tools/token_report.py --slug <slug>`: give the total
   per session, as an upper bound.
