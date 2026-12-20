---
name: make-3d-video
description: "Use when the user wants a narrated 3D animated story video (aiTrends 3D style: the hand-drawn jointed Vietnamese 2.5D characters of the Tiệm Ảnh Thờ line (engine/nguoi25d) in real 3D sets, film-look sets) from a finished script, e.g. \"make a 3D video from this script\", \"tạo video 3D từ kịch bản\", \"làm video what if 3D\", or \"/make-3d-video tiếp <slug>\" to continue one. Takes a finished script; runs voiceover, shot plan, 3D shots, render, sound and the final MP4."
metadata:
  version: "7.0.0"
  author: aiTrends
---

# aiTrends 3D Studio: script → finished 3D video (router)

Every frame is built by code (Three.js, rendered frame by frame, ffmpeg); voice is local (Chatterbox; Vietnamese videos: VieNeu-TTS, `lang: vi`). Invent the pictures fresh
for every script; the style and the channel's people stay fixed. This file is only the map: **read the phase file for the step you
are on, nothing else up front.** History: the plugin's `CHANGELOG.md`.

**Folders.** `kit/` is the studio, installed as `aitrends-3d-studio/` (`references/install.md`); `channel/` (brand.json,
LESSONS.md) is never overwritten. References (by need only): `references/stages/*.md` (the steps), `style-bible.md`,
`story-breakdown.md`, `set-match.md`, `engine-api.md` (+ `engine-api/*.md` for grep), `quy-tac-nguoi-25d.md` (the people: the Tiệm Ảnh Thờ 2.5D line, engine/nguoi25d, default; read it before any shot with people; `tools/kiem25d` must show 0 red), `engine-3.0.md`,
`luat-chuoi-canh.md` (rules across shots: voice gate, lip-sync, time of day, who holds what, camera variety; read in phases 2 and 3), `sound-design.md`, `render-qc.md`, `voiceover.md`. In the studio, grep `examples/INDEX.md` for a call.

## Step 0 (every session)
Check the plugin agents exist in this session: `aitrends-3d-studio:shot-planner`, `kit-builder`, `shot-builder`, `shot-auditor`, `runner`. If one is missing, say so at once and tell the user
to restart the app; do not fall back to general-purpose agents reading `agents/*.md` (it cost more).

## 4.7.0 two review stops (details: `references/readability-4-7.md`)
After the kit's still sheet (A) and after a 60–90 s audited sample (B) the video waits for the user, at the desk. Not in Remote Control, not auto-run. If `shot-auditor` / `shot-builder` are not offered as agent types, brief a general-purpose agent with `references/audit-brief.md` / `builder-brief.md` / `fix-brief.md`.

## One session per video, on Sonnet (4.4.0; details: `references/workflow-rules.md`)
The user opens ONE session per video and picks **Sonnet** for it. Opus work goes to agents, never to the main session. Between phases (and whenever
the context passes 150k) write STATE.md, then tell the user, in Vietnamese, exactly: **"Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`."**
Never start a new session (`start_session`) for the next phase: the user found many sessions confusing. Talk not about this video (series direction, script
rules, plugin ideas) goes in a separate session: say so in one line and do not start it in this context.
| Model | Work |
|---|---|
| **Opus (agents only)** | `shot-planner` (phase 2 plan), first build of `k` batches (shot-builder with Agent `model: opus`), `kit-builder` with `model: opus` only when a NEW set / new person is designed |
| **Sonnet** | the main session (orchestrating every phase), `kit-builder` (default), `m` batches, all fix rounds, `shot-auditor`, sound, Shorts, docs |
| **Haiku** | agent `aitrends-3d-studio:runner`: pipeline, QC, render, ffprobe, `token_report.py`, cleanup, STATE/LOG lines; returns ≤ 10 lines. Never run these in the main context |

## Golden rules
1. **Keep the script's words**: never rewrite, add, drop or reorder spoken words. Every shot shows the words said over it.
2. **Same style, new pictures**; examples only teach the API. **Show what is said** literally (metaphor, insert, diagram, reaction).
   In a Vietnamese video every place, prop and outfit is Vietnamese and of its period: judged by `tools/assess.py` (2.2b), built new when
   the kit has no right one, remembered in `vn_book.json` for the next video.
3. **Channel identity is fixed** (`characterLine` in `channel/brand.json` = `tiem-anh-tho-25d`: the 2.5D people of `engine/nguoi25d`, the voice, the look); change only on request, in `channel/`.
4. **Checkpoints:** the voice preview, the video preview + scorecard, the final file (then the promote proposal); each one passes `tools/gate.py --send` first (5.6.0: fix weak spots, never send a list of them). The script is the user's
   own and already checked: never score it, gate it or propose rewrites. User away:
   take the defaults, say what was assumed, continue. Nothing enters the plugin without the user's yes.
5. **Files are the truth:** `projects/<slug>/`, `story/shots.json` owns timing, `story/STATE.md` owns the plan between sessions.
6. **Right the first time, nothing left for later** (4.1.0): every shot is planned with what must be seen (who, do, props, face,
   hands), built from the library (`engine-api/vn41.md`), self-checked and audited in its own batch. Every error found, light or heavy,
   is fixed, and its cause becomes a helper, prop or rule so the next video does not repeat it.

## Token rules
- **One phase per context** (table below): `/clear` between phases (4.4.0, same session). **Hard rules:** STATE.md, then `/clear`, when context > 150k (`token_report.py --now`); STATE.md head ≤ 40 lines
  (Next, Decisions; log in `story/LOG.md`, append-only); the main session never opens stills or sheets (`shot-auditor` / `runner` do); user decisions live only in
  STATE.md Decisions with the user's words and date, never relayed second-hand; two sources conflict → ask the user. Fix rounds: lean (one fix, one re-audit, fallback, no third).
  Details: `references/workflow-rules.md`. (`pipeline.py plan|audit|qc` still refuse past 200k.) `/make-3d-video tiếp <slug>`: read `story/STATE.md`, then only the
  phase file it points to. Don't re-read the script, bible or old reports unless STATE.md says so.
- **One call per mechanical stage:** `python tools/pipeline.py <start|match|voice|project|plan|qc|audit|final> --slug <slug> …` (studio root)
  chains the steps, retries once, logs to `build/pipeline.log`, appends to STATE.md and prints one `RESULT` line: read that line
  and the `- step:` lines only; open the log only on `fail`. `--dry` prints the commands.
- **Long work in the background** (voice, final, mix): start it with the Bash tool's background mode, wait for the notification,
  never poll. Short renders (sheet, `--qc`, stills) run in the foreground; read the `RESULT` line.
- **The plugin's agents, not general-purpose:** `aitrends-3d-studio:kit-builder` (3.1–3.2), `shot-builder`
  (each batch; Agent `model: opus` only for the first build of `k..`), `shot-auditor` (3.6), `runner` (mechanical steps, Haiku). Brief = paths, ids, what is special; they report back briefly. Don't read the code or sheets they opened.
- **Every shot hand-built from the motion library (`engine/nguoi25d/dien25d.js`, cameras `may25d.js`), 0 red inside every batch** (6.0.0: no shot templates); no fix-everything pass at the end.
- **Look at small things:** `--qc` before any image; `--sheet --changed` / `--only`; open each sheet once.
- Plugin work found on the way goes to the promote step (or a separate session the user opens), never into this context.
- 4.4.0 **one owner**: only this video's session changes `Decisions` in STATE.md. Another session (the user's own, or a plugin session) writes a line under
  `## Proposals` and the owner asks the user; a proposal is never taken as the user's word.
- 4.4.0 **approve in groups**: sets, props, motions, faces each go to the user as ONE numbered sheet (`python tools/sheet_images.py --out … label=still …`):
  "1–6 ổn? Số nào cần sửa?" — never one message and one wait per item.
- 4.1.0: 17–21 shots a minute (the plan fails over 22); agents report in ≤ 5
  lines; QC and render reuse what did not change (`.qc_stamp`, `build/parts_cache/`).

## Phases
| Phase | Steps | Read | Mechanical calls | Ends with |
|---|---|---|---|---|
| 1 | prepare, voice, timeline | `stages/1-voice.md` | `pipeline.py start`, `voice`, `project` | approved voice, word timings |
| 2 | needs, match, asset verdicts, bible, plan with tiers A/B/K | `stages/2-plan.md` | `pipeline.py match`, `plan` | shots.json + visual_beats.json, build list |
| 3 | kit, batches, key shots, line check, audit, QC | `stages/3-shots.md` | `pipeline.py audit`, `qc` | every audited shot passes, 0 red |
| 4 | sound, preview, final, lessons, keep, clean up | `stages/4-deliver.md` | `pipeline.py final` (background) | the 4K MP4, library, token report |

At the end of a phase: update STATE.md (head ≤ 40 lines: Next, Decisions with the user's words and date, open issues; log to `story/LOG.md`),
then tell the user: "Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`." (4.4.0: same session, no new session.)

**One-prompt run** (`/make-3d-video <script>`): channel defaults from `channel/brand.json`; stop at the checkpoints above only. A bare idea
is not a script: ask for the script, don't write one.

Stage commands re-run one stage: `/new-3d-video` (phases 1–2), `/3d-video-styles` (style), `/render-3d-video` (3, 4), `/3d-video-sound` (4.1).

## Defaults
- Unsure about a visual: the more literal, more cinematic option (close-up for emotion, insert for objects, low wide for drama,
  follow cam for action, diagram for numbers). 17–21 shots per minute, 1–3 time-freezes, one establishing shot per place.
- Fixed outfits, consistent screen direction within a scene, the same set build for every shot in a place.
- No GPU and a long video: a 720p draft first, the final overnight, or move the project (with `channel/`) to a GPU machine.
