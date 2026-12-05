# Sound design

`audio/mix.py` builds the soundtrack from `story/shots.json` (inside `aitrends-3d-studio/`). It ducks the music −6 dB and ambience −4 dB under the voice, lets the music come back quickly in the pauses, and normalises the master to −14 LUFS (YouTube), or `config.loudness`.

**Music plan** (`"music"` in shots.json): contiguous sections with a mood and intensity (0–1; higher adds pulse, arps and drums). Moods: `mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic`. Change sections at story turns (the title card, a discovery, danger, the climax, the resolution, the science segment), typically every 30–90 s. Audition with `python audio/music.py --mood tension --dur 20 --out test.wav`. To use the user's own track, set `config.music.file = "input/music.mp3"` (it loops or trims and fades the end). Set `config.music.gainDb` (default −15 relative to the voice) for a louder or quieter bed, `config.music.duckDb` (−6) and `releaseS` (0.16 s) for how far and how fast it moves under the voice. Judge these by ear: the mastering step lifts quiet parts, so level numbers measured from the final mix are not a reliable target. The generated music is a serviceable ambient/cinematic bed. For premium results, suggest the user's own licensed track.

**SFX cues** (per shot `"sfx": [{"at": 0.3, "name": "whoosh", "gain": -8}]`, where `at` is seconds from the shot start; optional `dur`, `seed`, `pitch`; `name` can also be a path to the user's own WAV/MP3). Library (`python audio/sfx.py --list`, audition all with `--demo build/sfx_demo`):
`whoosh, swish, impact, hit, riser, slowmo, freeze, tick, clock, heartbeat, pop, blip, counter, ding, shimmer, stinger, footstep, kick, whistle, carpass, phonebuzz, phonering, cheer, applause, murmur, rain, thunder, wind, roomtone, city, hum, powerup, glitch, flash, buzz`.
Conventions: `whoosh`/`swish` on camera whips and fast moves. `pop`/`blip` when graphics appear, `counter` under ticking numbers. `riser` 1–2 s before a big reveal, then `impact`/`stinger` on it. `slowmo` going into slow motion, `freeze` on time-stop. `ding`/`shimmer` for realisations and powers. `hit`/`kick`/`footstep` on contact. Gains: subtle UI −12 to −16, normal −6 to −10, big moments −3 to −6. Don't stack more than ~2 cues at the same instant, and leave dialogue clear.

**Ambience beds** (per shot `"amb": {"name": "rain", "gain": -20}`; looped with 0.4 s fades): `rain, wind, city, roomtone, murmur, hum`. Use them on most shots for a continuous world, at −18 to −28.


**3D-specific cues:** speed runs → `whoosh` on each burst plus `wind` ambience at −22; car near-misses → `carpass`;
time-stop → `slowmo` going in, `freeze` on the flash, `riser` back out; school hallways → `murmur` −26; night streets →
`city` −24; bedrooms → `roomtone` −28. Dialogue lines from the TTS stay untouched: keep SFX at least 6 dB under them.

**Export audio:** the final MP4 carries AAC-LC 48 kHz stereo at 384 kb/s for quality `high`/`max` (YouTube's
recommended upload setting), 192 kb/s otherwise.

**Subscribe gag:** `config.subscribeGag` adds its own quiet `pop`, `blip` and `ding` at the right moments. Nothing to place by hand.

## 4.1.0 Vietnamese sounds (synthesised, no licence needed; approved by ear on con_tu_tuong_lai)
Use these first in a Vietnamese video (`sfx=name@sec[:gain]`, `amb=name[:gain]` in `story/plan.txt`):
- Steps and street: `dep_lop_cop` (dép tổ ong lộp cộp, mẹ đi tới), `dep_cham` (slow), `dep_gian` (angry, faster), `coi_xe` (horn),
  `moto_no` (Cub starting), `moto_qua` (motorbike passing).
- Home and room: `quat_cay` (standing fan), `bat_dua` (bowls and chopsticks), `choi_quet` (broom), `cua_cuon` (roller shutter),
  `hum50` (old 50 Hz hum, CRT/tube light).
- Quán net: `ban_phim` (keyboard), `chuot_click` (mouse).
- Place beds (loop under a whole place): `quannet_bed`, `pho_bed`, `ngo_bed`, `phongngu_bed`, `bep_bed`, `phonglamviec_bed`.
Vietnamese songs only when copyright-free or licensed for video, with the source and licence written in `story/SOUND_PLAN.md`;
unclear licence = not used.
