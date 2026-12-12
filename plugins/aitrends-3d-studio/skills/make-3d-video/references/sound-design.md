# Sound design

`audio/mix.py` builds the soundtrack from `story/shots.json` (inside `aitrends-3d-studio/`). It ducks the music −6 dB and ambience −4 dB under the voice, lets the music come back quickly in the pauses, and normalises the master to −14 LUFS (YouTube), or `config.loudness`.

**Music plan** (4.3.0 accent policy, `config.music.mode` = `"accent"` by default; `"bed"` = the old one-mood-over-everything, only on request):
music plays ONLY at the hook (first ~20 s), the climaxes, the big turns and the ending. Elsewhere: ambience + SFX + voice. Sections may leave gaps (silence);
mood `off` is silence (1.5 s fades). In `story/plan.txt`: `@ music=mood:intensity:reason` starts a section (one-word reason: hook, climax, turn, ending, reveal),
the next `music=` line ends it, `@ music=off` closes it. `plan_shots.py` prints the music coverage % and warns above 45 %.
No music lines: `mix.py` plays hook + the last key shot only. Moods: `mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic` (+ `off`); intensity 0-1 (higher adds pulse, arps and drums).
Ghost stories keep 8-10 s of no music before each scare. Sections that touch cross-fade ~2 s.

**Jump scares** (4.3.0; ghost / mystery / horror videos get 2-3, at reveal moments): plan.txt shot option `scare=face|hand|sound`.
`plan_shots.py` expands it to: `in=smash:0.25` (`flash` for `sound`), sfx `stinger` + `hit` at the cut (`scream`, a short synthesised shriek, added for `face`), and `scare: {kind, shake: "boom", duck: 0.8}` on the shot:
the player applies camera30's `boom` shake from the cut, and `mix.py` drops music AND ambience to silence for 0.8 s before the cut (voice untouched; limiter and loudnorm keep true peak under -1 dBTP).
Rules: never two scares within 60 s of each other (the plan warns), never during narration words that matter (put the cut in a pause or on a non-key word),
no music 8-10 s before a scare (the plan warns), at most 3 per video. `scare=sound` = a sound with no new picture (a knock, a whisper), for the quieter beats.
If a ghost/horror/mystery video has 0 scares, `plan_shots` warns.

**SFX cues** (per shot `"sfx": [{"at": 0.3, "name": "whoosh", "gain": -8}]`, where `at` is seconds from the shot start; optional `dur`, `seed`, `pitch`; `name` can also be a path to the user's own WAV/MP3). Library (`python audio/sfx.py --list`, audition all with `--demo build/sfx_demo`):
`whoosh, swish, impact, hit, riser, slowmo, freeze, tick, clock, heartbeat, pop, blip, counter, ding, shimmer, stinger, footstep, kick, whistle, carpass, phonebuzz, phonering, cheer, applause, murmur, rain, thunder, wind, roomtone, city, hum, powerup, glitch, flash, buzz`.
Conventions: `whoosh`/`swish` on fast moves only, never just to mark a cut. `pop`/`blip` when graphics appear, `counter` under ticking numbers. `riser` 1–2 s before a big reveal, then `impact`/`stinger` on it. `slowmo` going into slow motion, `freeze` on time-stop. `ding`/`shimmer` for realisations and powers. `hit`/`kick`/`footstep` on contact. Gains: subtle UI −12 to −16, normal −6 to −10, big moments −3 to −6. Don't stack more than ~2 cues at the same instant, and leave dialogue clear.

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

## 4.5.0 silence, muffling, the same voice twice (plan.txt)
- `hush=at:dur[:keep1+keep2][:novoice]` drops music, ambience and SFX to silence for `dur` s (50 ms ramps). Cues named in `keep` stay (e.g. `quat_nan`); `novoice` silences the voice too. Use it for the 10 "lặng" scenes.
- `muffle=700` (or `on`) low-passes that shot's ambience and hits, as heard from under the water (W1, scene 9/17).
- `redub=at:from:dur[,..]` copies the voice take at `from` onto `at` (12 ms crossfades), so a line sounds identical twice (M2 "Dạ" scene 26).
- `own_voice.py` already supports `> LẶNG Ns` in the script.

## 4.6.0 real Vietnamese recordings (`that_*`, audio/real/)
Real field recordings, each checked on its source page: recorded in Vietnam (Hà Nội / the north first), licence CC0 or CC-BY only (NC rejected).
Use them before the synthesised beds of the same kind: `amb=that_ve_sau:-22`, `sfx=that_ech_dem@3.0:-18` (a cue takes a slice of `dur`, `seed` moves it).
`python audio/sfx.py --list` shows them as `[THẬT]` with place and licence; `audio/real/real.json` holds source, author, cut and the check.
- `that_ve_sau` ve sầu ban ngày (mountains of north VN) — sân trưa, bờ ao trưa.
- `that_ech_dem` ếch nhái + dế buổi tối (Gia Lâm, Hà Nội) — ao/sân lúc chạng vạng và đêm.
- `that_dong_lua` đồng lúa yên: châu chấu, dế, ve (north VN) — bờ ao, cánh đồng ban ngày.
- `that_lang_que` làng quê, gà gáy xa (north VN) — sân, ngõ làng ban ngày.
- `that_loa_phuong` loa phường ban ngày (Hà Nội / Ninh Bình) — phố, ngõ, cảnh thời bao cấp–2000s.
- `that_pho_hanoi` phố Hoàn Kiếm: xe máy, loa, tụng kinh ở đền — phố cổ ban ngày.
- `that_mua_dem` mưa nhỏ đêm Hà Nội, xe xa — phòng ngủ/phố đêm mưa.
CC-BY needs a credit: `mix.py` writes the lines to `story/CREDITS_AM_THANH.txt`; paste them into the video description.
Not found with a commercial licence yet (keep the synthesised ones): tiếng rao, chuông chùa, mõ, trống trường, chó sủa, tắc kè, tàu hỏa, tiếng chim miền Bắc (xeno-canto: all NC).
Adding one: real place on the source page + CC0/CC-BY → OGG in audio/real/ + an entry in real.json (desc, place, licence, source, author, cut, credit, checked).

## 4.9.0: village sounds (P6, approved 2026-12-12)
- **No traffic in a village.** A village set (sanQue, aoLang, ruộng, nhà bà…) never gets `coi_xe`, `moto_*`, `carpass`, `city`, `pho_bed`,
  `ngo_bed`, `cua_cuon`, `that_mua_dem` (that is rain over a Hà Nội street, with traffic) or `that_pho_hanoi`. `tools/plan_shots.py` fails such a
  row; `audio/mix.py` drops them and prints a line. Read `place` / `setting` in `audio/real/real.json` before using a real recording.
- **New sounds** (`python audio/sfx.py --list`): `mua_mai_ngoi`, `mua_la`, `mua_mai_ton`, `giot_nuoc` (rain and drips; village rain = mua_mai_ngoi
  indoors, mua_la outdoors), `vai_sot_soat`, `vuot_toc`, `xoa_dau` (touch and cloth: the close, tender beats), `cua_go_ket`, `vong_ket`, `vung_noi`,
  `bep_rom`, `lat_vo`, `chuong_xe_dap`, `thach_sung`, `cho_sua_xa`, `muoi`, `chuong_gio`, `mo_chua`.
- **SFX from the actions:** plan_shots writes `sfxHint` on a shot when the action words ask for a sound the row did not give (vuốt tóc ->
  vuot_toc, mở cửa -> cua_go_ket, võng -> vong_ket, thạch sùng -> thach_sung, mưa -> mua_la…). The sound pass adds them (about -14 dB, at the action).

## 4.10.0: village beds by time of day, steps on the gait, no whoosh on a plain cut (approved 2026-12-12)
- **Village beds are automatic.** Give a village shot NO `amb=`: `plan_shots.py` writes the bed of its time of day — morning `that_lang_que`
  (distant rooster), noon `that_ve_sau`, afternoon `chieu_que` (bamboo wind + birds), night `that_ech_dem`, unknown `that_dong_lua`, under water
  `pond_under`, rain `mua_la` / `mua_mai_ngoi`; indoors 6 dB quieter. The time comes from `gio=sang|trua|chieu|toi|dem`, the set name (`…Dem`),
  `look=`, or the scene words (before "Góc:"), and carries on until another shot names one. Put `gio=` on flashbacks and night scenes whose words
  do not say it. `amb=name` still wins (the plan warns when it says the wrong time); `amb=off` = silent.
- **Beds run on across cuts**: `mix.py` plays one timeline per bed (no restart or dip at a cut), 0.5 s cross-fade where the bed changes.
- **Footsteps follow the feet.** `render.mjs --qc` writes `build/steps.json` from `T.walkTo`; `mix.py` puts one `dep_buoc` on each heel strike
  (the 2 nearest walkers, quieter with distance) and drops the loose `dep_lop_cop` / `dep_cham` / `dep_gian` / `footstep` loop of that shot.
  `dep_gian` keeps the hard step. Walks posed with `walkPose3` alone give no steps. Off: `config.sfx.autoSteps: false`.
- **No whoosh on a cut.** `mix.py` drops `whoosh` / `swish` in the first or last 0.25 s of a shot unless the scene shows a fast movement
  (chạy, lao, vụt, ném, vung, nhảy, ngã, đuổi…). Write cues on actions, never one per cut.

### Breathing space and one theme (A2, A3, approved 2026-12-12)
- **`tho=SEC` on a plan line**: the voice pauses at least SEC after that shot's words (2-3 a minute, 1.5-3 s; 5-8 s after a sad line).
  `plan_shots.py` inserts the silence (`input/voiceover_tho.wav`), shifts words / lines / sentences / duration and keeps the originals in
  `timeline/orig/`, so re-planning never doubles it and removing every `tho=` restores the voice. Plan BEFORE QC and render: the shots get longer.
- **Pauses lift the sound**: in every narrator pause of 1.2 s or more `mix.py` raises music 5 dB and ambience 4 dB, back down before the next word
  (`config.music.swellDb` / `config.sfx.swellDb`, 0 = off).
- **One theme per episode** (`instruments: "vn"`): every music section plays the same tune in one key, `config.music.theme` 1, 2 or 3 (default 1,
  `false` = the old free melody). The mood picks the instrument and scale: calm = dan tranh, wonder / hopeful / playful = sao truc, sad / mystery /
  dark / tension = dan bau. Keep one theme number for a whole series.
