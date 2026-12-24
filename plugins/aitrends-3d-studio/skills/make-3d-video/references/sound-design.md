# Sound design

`audio/mix.py` builds the soundtrack from `story/shots.json` (inside `aitrends-3d-studio/`). It ducks the music −6 dB and ambience −3 dB (slowly) under the voice, lets the music come back quickly in the pauses, and normalises the master to −14 LUFS (YouTube), or `config.loudness`.

**Music plan** (4.3.0 accent policy, `config.music.mode` = `"accent"` by default; `"bed"` = the old one-mood-over-everything, only on request):
music plays ONLY at the hook (first ~20 s), the climaxes, the big turns and the ending. Elsewhere: ambience + SFX + voice. Sections may leave gaps (silence);
mood `off` is silence (1.5 s fades). In `story/plan.txt`: `@ music=mood:intensity:reason` starts a section (one-word reason: hook, climax, turn, ending, reveal),
the next `music=` line ends it, `@ music=off` closes it. `plan_shots.py` prints the music coverage % and warns above 45 %.
No music lines: `mix.py` plays hook + the last key shot only. Moods: `mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic` (+ `off`); intensity 0-1 (higher adds pulse, arps and drums).
Ghost stories keep 8-10 s of no music before each scare. Sections that touch cross-fade ~2 s.

**Jump scares** (4.3.0; ghost / mystery / horror videos get 2-3, at reveal moments): plan.txt shot option `scare=face|hand|sound`.
`plan_shots.py` expands it to: `in=smash:0.25` (`flash` for `sound`), sfx `stinger` + `hit` at the cut (`scream`, a short synthesised shriek, added for `face`), and `scare: {kind, shake: "boom", duck: 0.8}` on the shot:
the player applies camera30's `boom` shake from the cut, and `mix.py` takes music, ambience and side sounds down to near silence for the last 0.8 s before the hit (7.4.0: withdrawn over 1.8 s, not cut) (voice untouched; limiter and loudnorm keep true peak under -1 dBTP).
**7.3.0 scares**: `scare=<kind>[@sec[+sec2]] so=<thing> [den=sec]`. The hit falls `sec` into the shot; build the action on `info.giat[0]`. Real: `face hand sound` (bang), `im` (picture only, all sound off). `giong` (7.3.1): the scare is one spoken line in total silence (a voice outside the gate): the shot is exactly that line, 2 s of silence before it, 1 s after; no bang, no shake, no other sound; keep the picture still on what the listener looks at and show no speaker. Helpers: `hut` (false scare with its own sound), `mat` (hold the frightened face), `nen` (someone already stands in the background). Silence is now before the HIT, and the bed stays almost silent for 1.2 s after it.
A silent shot has no words to anchor to: write `+2.4` as its anchor (2.4 s after the previous shot starts). `music=off` as the only music line = no music at all. `hoi_tho` is one person breathing: stop it to make the listener notice.
The shake never shows the picture's edge any more (`node tools/thu_giat.mjs`). `can_tieng.py --do` is red when the half second before a hit is not at least 18 dB below it.
**Keep the scare loud in the master** (7.1.0): loudnorm turns a jump scare down. `config.json` `"masterGiat": {"tu": 729.8, "them": 10, "lufs": -14.5}` (`tu` = second of the scare, `them` = extra dB from there on) uses a fixed gain, a compressor on the voice and a limiter instead. Off unless written; for a scare near the end of the video, since `them` stays on until the end.
**Several scares** (7.2.0): `"masterGiat": {"doan": "scare", "them": 6, "lufs": -14}` lifts the first second of every `scare=` shot; `doan` also takes `[[from, to], …]`. `audio/can_tieng.py` writes it by itself when the plan has scares.
Rules: never two scares within 60 s of each other (the plan warns), never during narration words that matter (put the cut in a pause or on a non-key word),
no music 8-10 s before a scare (the plan warns), at most 3 per video. `scare=sound` = a sound with no new picture (a knock, a whisper), for the quieter beats.
If a ghost/horror/mystery video has 0 scares, `plan_shots` warns.

**SFX cues** (per shot `"sfx": [{"at": 0.3, "name": "whoosh", "gain": -8}]`, where `at` is seconds from the shot start; optional `dur`, `seed`, `pitch`; `name` can also be a path to the user's own WAV/MP3). Library (`python audio/sfx.py --list`, audition all with `--demo build/sfx_demo`):
`whoosh, swish, impact, hit, riser, slowmo, freeze, tick, clock, heartbeat, pop, blip, counter, ding, shimmer, stinger, footstep, kick, whistle, carpass, phonebuzz, phonering, cheer, applause, murmur, rain, thunder, wind, roomtone, city, hum, powerup, glitch, flash, buzz`.
Conventions: `whoosh`/`swish` on camera whips and fast moves. `pop`/`blip` when graphics appear, `counter` under ticking numbers. `riser` 1–2 s before a big reveal, then `impact`/`stinger` on it. `slowmo` going into slow motion, `freeze` on time-stop. `ding`/`shimmer` for realisations and powers. `hit`/`kick`/`footstep` on contact. Gains: subtle UI −12 to −16, normal −6 to −10, big moments −3 to −6. Don't stack more than ~2 cues at the same instant, and leave dialogue clear.

**Ambience beds** (per shot `"amb": {"name": "rain", "gain": -20}`; one continuous loop per place since 7.4.0): `rain, wind, city, roomtone, murmur, hum`. Use them on most shots for a continuous world, at −18 to −28.


**3D-specific cues:** speed runs → `whoosh` on each burst plus `wind` ambience at −22; car near-misses → `carpass`;
time-stop → `slowmo` going in, `freeze` on the flash, `riser` back out; school hallways → `murmur` −26; night streets →
`city` −24; bedrooms → `roomtone` −28. Dialogue lines from the TTS stay untouched: keep SFX at least 6 dB under them.

**Export audio:** the final MP4 carries AAC-LC 48 kHz stereo at 384 kb/s for quality `high`/`max` (YouTube's
recommended upload setting), 192 kb/s otherwise.


## 7.4.0 horror sound (from the 87 s trial the user approved, 2026-12-24)
Everything below is on by itself when `config.json` has `"kinhDi": true`; the continuous bed and the soft withdrawal work in every video.
- **One continuous bed.** Shots in a row with the same `amb` share one loop: the level may move, the sound never restarts. (Until 7.3.2 each shot restarted it: a cut every 2.4 s made the crickets hiccup every 2.4 s.) Give every shot of a place the same `amb`; two different beds cross-fade over 0.8 s. The bed sinks 3 dB under the voice, slowly.
- **The voice is in a room.** `"vang": {"muc": 0.2, "dai": 2.1}` (default in horror, `false` = off). `giong=xa` in plan.txt = this shot's voice is a memory or a dead person: narrow, far, long echo.
- **The scare formula:** the bed withdraws over 1.8 s → near silence for the last 0.8 s, side sounds too (not digital zero) → the hit exactly on `info.giat[0]` → the bed comes back over 2.6 s. The hit is `thu_giat` (six real recordings together); `danh=thu_giat_nuoc` for a fall into water; `danh=<file>` for another. `sfx=thu_vi_cam_len` ends about 1 s before the hit.
- **Many small sounds.** The approved trial has 67 side sounds a minute (the rejected film 2.5): every step, cloth, wood, breath and water contact that is in the picture, on the frame it happens. `thu_*` names hold several takes; a repeated sound takes the next take by itself (`seed` picks one).
- **Real recordings only** (C14): `thu_*` = 44 action sounds in `audio/real/dong_tac.json`, CC0, author and link inside, NOT recorded in Vietnam: use them for doors, breath, water, wood, never for a sound that is typically Vietnamese. A cut marked "cắt theo mức to đo được" was chosen by level, not by ear: listen before leaning on it.
- Claude cannot hear. `python tools/thu_mix.py` and `can_tieng.py --do` measure; the user's ear decides.

## 7.2.0 levels are measured, and measured BEFORE the render
Order: `plan_shots.py` → `audio/can_tieng.py --project P` (sets every `gain` against the voice) → `audio/mix.py --project P --wav-only` → `audio/can_tieng.py --project P --do`, 0 red, and only then the render. `pipeline.py final` runs it in this order and stops on red.
- Why (me-doa-4): guessed gains left 100 of 177 sounds under the voice; raised one by one, the wooden fish, the rooster and the drops then covered the voice, and it was seen only after the whole film was rendered.
- The `gain` in plan.txt now says the ROLE: ≥ −10 a main sound (7 dB under the voice), ≥ −16 normal (10 under), lower = background (13 under). `"giuGain": true` keeps a level as written. One sound for the whole video: config `"canTieng": {"them": {"mo_chua": -4}}`.
- Red "giọng chìm": lower the `amb` of the shot (night frogs and pond at −29 under a ritual), then the repeated sound, then `music.gainDb` (−18).
- New sounds: `nhai_gion, bat_vo, quet_diem, day_truot, chan_dat, chan_uot, loi_nuoc, het_duoi_nuoc, nac, ho_sac, den_tat, then_cua, bot_troi` (bite, broken bowl, match, wet rope, bare feet, wet feet, wading, a scream under water, sobs, coughing water, lamp blown out, door bolt, bubbles). Synthesised, no credit needed.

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
