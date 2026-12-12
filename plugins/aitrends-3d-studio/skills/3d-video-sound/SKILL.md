---
name: 3d-video-sound
description: "Use for /3d-video-sound or \"add music / sound effects\", \"change the music mood\", \"music too loud\", \"redo the soundtrack\" in aiTrends 3D Studio: mood music, SFX and ambience cues, ducked mix, final MP4."
metadata:
  version: "0.2.0"
  author: aiTrends
---

# /3d-video-sound: music, SFX, ambience and the final mix

Work inside `aitrends-3d-studio/` on the active project. Read `../make-3d-video/references/sound-design.md` first.

## 1. Music plan (4.3.0: music is an accent, not a bed)
- Music plays ONLY at: the hook (first ~20 s), the climaxes, the big turns and the ending. Everywhere else: ambience + SFX + the voice.
  A video that has music from first to last second is wrong (user, me-doa-1: "too much background music").
- Write it in `story/plan.txt` as `@ music=mood:intensity:reason` where a section starts and `@ music=off` where it ends (1.5 s fade);
  `plan_shots.py` turns it into `story/shots.json` → `"music"`: `{start, end, mood, intensity, why}` with GAPS (silence) allowed.
  Each section needs a one-word reason (`hook`, `climax`, `turn`, `ending`, `reveal`). `plan_shots` prints the music coverage %
  and warns above 45 %. Ghost stories: keep 8-10 s without music before each scare.
- No music lines at all: `audio/mix.py` plays a default accent plan (hook + the last key shot) instead of a full bed.
  `config.music.mode`: `"accent"` (default) or `"bed"` (old: one mood over the whole video, only when the user asks for it).
- Moods: `mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic`, or `off` (silence); intensity 0–1.
  `config.music.instruments = "vn"`: Vietnamese instruments (đàn tranh, đàn bầu, sáo trúc, trống, mõ). With it, every section
  plays one theme (`config.music.theme` 1–3, `false` = free melody; audition: `python audio/music.py --instruments vn --theme 2 --mood sad`).
- Breathing space: `tho=SEC` on a plan.txt shot (4.10.0, sound-design.md); music and ambience rise in the narrator's pauses by themselves.
- Audition: `python audio/music.py --mood tension --intensity 0.7 --dur 20 --out build/test_tension.wav` (send the WAV
  if the user wants to listen).
- User's own track: copy into `projects/<slug>/input/`, then `config.json` → `"music": {"enabled": true, "file":
  "input/<name>.mp3", "gainDb": -15}`. No music: `"music": {"enabled": false}`.

## 2. SFX and ambience
- Per shot `"sfx": [{"at": <s from shot start>, "name": "<effect>", "gain": -8}]` (optional `dur`, `seed`, `pitch`;
  `name` may be a WAV/MP3 path inside the project) and `"amb": {"name": "rain|wind|city|roomtone|murmur|hum", "gain": -22}`.
- `python audio/sfx.py --list`; audition with `python audio/sfx.py --demo build/sfx_demo`.
- Cues on actions: `whoosh`/`swish` for speed and whips, `carpass` for cars, `pop`/`blip` for graphics and grabs,
  `riser` → `impact`/`stinger` on reveals, `slowmo`/`freeze` for time effects, `hit`/`kick` on contact. Never a `whoosh` only to mark a cut.
- Village beds and walking footsteps are automatic (4.10.0, `../make-3d-video/references/sound-design.md`): no `amb=` on village shots
  unless the scene needs a special one; no footstep loop on a shot whose character walks on screen.
  Never stack more than ~2 cues at one instant; keep dialogue clear.

## 2b. Jump scares (ghost / mystery videos: 2-3 of them)
`scare=face|hand|sound` on a plan.txt shot: smash/flash cut, `stinger` + `hit` (+ `scream` for face) at the cut, camera shake, music and
ambience silent for 0.8 s before the cut. Details in `../make-3d-video/references/sound-design.md`.

## 3. Mix and mux
`python audio/mix.py --project projects/<slug> [--upscale 1440p]`: ducks music −6 dB and ambience −4 dB under the
voice with a quick recovery in the pauses, adds the subscribe gag's small sounds, normalises to `config.loudness` (−14 LUFS), writes `build/mix.wav`, and (if `build/video_silent.mp4` exists)
`out/<title>.mp4` with AAC 48 kHz (384 kb/s for quality high/max).
Levels: `config.music.gainDb` (default −15), `duckDb` (−6), `releaseS` (0.16), `config.sfx.gainDb` (default −6); change by 2–3 dB per iteration and let the user judge by ear. QC the
loudness with `ffmpeg -i out/<file>.mp4 -af ebur128=framelog=quiet -f null -` (≈ −14 LUFS).
