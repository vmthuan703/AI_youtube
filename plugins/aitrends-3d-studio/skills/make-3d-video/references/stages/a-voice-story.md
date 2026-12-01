# Phase A2: install, voiceover, timeline, story breakdown, style (Stages 2–5)

`python tools/pipeline.py voice ...` then `pipeline.py project ...` run Stage 3 steps 2–5 in one go.

## Stage 2: Install or check the studio
Follow `install.md`: copy `kit/` to `aitrends-3d-studio/` (skip if present), install dependencies with the Chatterbox environment,
`python tools/verify_kit.py`, `python tools/doctor.py`, the self-test, `node render.mjs --project examples/speed-demo --bench`, then
`node render.mjs --catalog` in the background. Report what was installed, the GPU line and the time estimate in a short list.

## Stage 3: Voiceover + timeline
**Vietnamese video (3.2):** project language `vi` (`brand.json` "lang": "vi", or `--lang vi` on `pipeline.py voice` and
`project`). The voice is VieNeu-TTS (`tools/tts_vieneu.py`, CPU, GPU stays free): NARRATOR = `channel` (the channel narrator
clone), other speakers `preset:<name>` (`--list-voices`: e.g. `preset:Ngọc Linh` girl, `preset:Hải Đăng` young man) or a clip.
Same outputs and same steps 3–5 below; pace is counted in syllables/min (target 190–240); numbers, %, $, "10x", IQ are spelled
out in Vietnamese. The project's on-screen text switches to fonts with Vietnamese marks and the subscribe words to "ĐĂNG KÝ".
`script_check.py` and `retention.py` are English-only: for a Vietnamese script, check the story logic by reading it.

Follow `voiceover.md`. **Keep the GPU free while Chatterbox runs.** Measure the pace on a full sentence before quoting a time.
1. Preview: `.venvs/chatterbox/Scripts/python tools/tts_chatterbox.py --script <file> --out-dir build_voice/<slug> --voices
   "NARRATOR=am_puck+1.5,JAKE=am_liam+3" --lexicon <file> --preview 6`; send the MP3 and ask if voices and pace are OK.
2. Full voiceover: the same without `--preview`, in the background. Outside 160–175 words/min, re-run with the `--pace` it suggests
   (finished chunks are cached). Check `tts_report.json` and `qc.json`.
3. `python tools/new_project.py --name <slug> --voice build_voice/<slug>/voiceover.mp3 --lines build_voice/<slug>/lines.json
   --script <file> --title "<title>"`.
4. `python tools/parse_script.py --project projects/<slug> --script build_voice/<slug>/words.json`; `timeline/transcript.txt` must
   end near the voiceover length.
5. `python tools/beats.py --project projects/<slug>` → beat sheet + draft `story/shots.json`.
A finished voiceover from the user: the Whisper route in `voiceover.md`.

## Stage 4: Story breakdown
Read `style-bible.md` and `story-breakdown.md`. Write `story/bible.md` (logline, cast with one signature colour and voice each,
locations with mood and light, this video's palette, its one signature device, motifs, music plan) and `scenes/cast.js`: import
the hero and every role from `/channel/cast.js` (`ROLES` maps words to roles; extras are `CLASSMATE_2`/`_3`, `BRO_2`, `RIVAL_2`,
`STUDENTS`) and the new roles from `./roles_new.js`; give every speaking character its `speaker`; at most one colour or the hair
changed on a roster role; then `python tools/cast_check.py --project projects/<slug>`.
Rewrite `story/shots.json`: contiguous shots cut on phrase boundaries 0.1–0.2 s early, 17–21 shots per minute, median 2.2–2.5 s, a
quarter under ~1.5 s, a concrete `scene` per shot, `set` from `story/set_match.json`, and per shot a `"look"` (goldenHour, clearDay,
dusk, night, overcast, fogMorning, snowDay, snowDusk, rainNight, rainDay) and `"weather"` (rain, storm, snow, leaves, wind, fog),
the same within a scene and changing with the story's day and mood: at least three clearly different skies per video. The first
shot of the video and of each new place uses `establish` or `craneDown` and holds 3–4.5 s. Send a 5–10 line plan and continue.

## Stage 5: Style and palette
`cine` is the channel's style (`pearl` only re-renders old videos). Skipped in a one-prompt run. When the user asks to compare,
build the 1–2 main sets and 3 shots (a wide with ≥ 2 characters, a `dof` close-up, an action or night exterior) and run
`node render.mjs --project projects/<slug> --styles cine,pearl,cinematic --at <t1>,<t2>,<t3> --scale 0.5` (and `--style cine
--palette <p> --stills …`). Open `build/styles/style_grid.png` and describe each option in one line; the other styles and the
palettes are listed in `3d-video-styles`. Save the picks in `config.json` → `style`, `palette`.
