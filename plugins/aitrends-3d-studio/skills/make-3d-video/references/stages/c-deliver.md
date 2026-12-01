# Phase C: sound, render, deliver, lessons, promote (Stages 7–8)

`python tools/pipeline.py final --slug <slug>` (background) runs final render → mix → scorecard → lessons → promote list and prints one RESULT line.

## Stage 7: Sound
Read `sound-design.md`. Fill `story/shots.json` → `music` (contiguous mood sections), per-shot `sfx` cues and `amb` beds. Mixing
runs after the final render (or `python audio/mix.py --project projects/<slug>` now to audition `build/mix.wav`).

## Stage 8: Render and deliver
Read `render-qc.md`.
1. Preview (3.3.0: three windows, not only the opening): the hook `--from 0 --to 30`, the busiest action stretch and the climax, each `--scale 0.5`, then `python tools/qc_metrics.py --project
   projects/<slug>`. Send the preview (or sheets), the scorecard and the render-time estimate: the last checkpoint before the long
   render. Check **moving** previews of dialogue shots, seated shots and prop inserts: jitter and clipping only show in motion.
2. Final: `node render.mjs --project projects/<slug> > projects/<slug>/build/render.log 2>&1` **in the background**; wait for the
   notification and read the `RESULT` line. Workers and encoder follow the card's free memory; close other GPU programs, don't
   pass `--workers` unless it fails. The run also writes the scorecard and the lesson book.
3. `python audio/mix.py --project projects/<slug>` (background): music + SFX, ducking, −14 LUFS, AAC 48 kHz, upscale if
   `export.upscale` → `out/<title>.mp4`.
4. QC the file (duration, audio, resolution/fps, a 1-frame-per-10-s sheet), re-run `qc_metrics.py` for loudness, send the MP4, say
   where it was saved and one thing to tweak next.
5. Lessons: record every piece of user feedback in their words, `node tools/retro.mjs --project projects/<slug> --note "..."`
   (also right when they give it), then a short proposal for the next video from `--next`.
6. **Promote proposal (2.2), always:** `python tools/promote.py --project projects/<slug>` lists what this video built for itself
   (new roles, sets, props, effects) with uses, past videos that needed the same, advice and `STILL` files. Send the table and the
   stills, and ask once which go into the plugin. Only after the user's yes: `--accept "<names>"`; roles go in with
   `--apply-role <ID> --to <studio>/channel/cast.js` and again `--to <plugin kit>/channel/cast.js` (with `--words`); sets follow
   `set-match.md` → "Adding a set", then `set_match.py --added`. Then one release: version branch, commit, push, PR and merge with
   the user's OK, update the installed plugin, `promote.py --released` and `set_match.py --released`. Nothing chosen: skip.
7. Clean up once the user has the file: `python tools/tidy_project.py --project projects/<slug>` (keeps `out/`,
   moves the rest to a folder for the user to delete; deletes nothing).
