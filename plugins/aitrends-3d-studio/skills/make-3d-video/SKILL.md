---
name: make-3d-video
description: "Use when the user wants a narrated 3D animated story video (aiTrends 3D style: toy-like 3D stick characters, the V3 hero (black anime hair, lime headband and sleeves, white shirt with a red tie), film-look sets) from a script or a bare idea, e.g. \"make a 3D video from this script\", \"tạo video 3D từ kịch bản\", \"làm video what if 3D\", or \"/make-3d-video tiếp <slug>\" to continue one. Runs script gate, voiceover, breakdown, 3D shots, render, sound and the final MP4."
metadata:
  version: "3.2.0"
  author: aiTrends
---

# aiTrends 3D Studio: script → finished 3D video (router)

Every frame is built by code (Three.js, rendered frame by frame, ffmpeg); voice is local (Chatterbox; Vietnamese videos: VieNeu-TTS, `lang: vi`). Invent the pictures fresh
for every script; the style and the channel hero stay fixed. This file is only the map: **read the phase file for the step you
are on, nothing else up front.** History: the plugin's `README.md`.

**Folders.** `kit/` is the studio, installed as `aitrends-3d-studio/` (`references/install.md`); `channel/` (brand.json, cast.js,
LESSONS.md) is never overwritten. References (by need only): `references/stages/*.md` (the steps), `style-bible.md`,
`story-breakdown.md`, `set-match.md`, `engine-api.md` (+ `engine-api/*.md` for grep), `engine-3.0.md`, `templates.md`,
`cheatsheet-template.md`, `sound-design.md`, `render-qc.md`, `voiceover.md`. In the studio, grep `examples/INDEX.md` for a call.

## Golden rules
1. **Keep the script's words**: never rewrite, add, drop or reorder spoken words. Every shot shows the words said over it.
2. **Same style, new pictures**; examples only teach the API. **Show what is said** literally (metaphor, insert, diagram, reaction).
3. **Channel identity is fixed** (hero from `channel/cast.js`, the voice, the purple stage); change only on request, in `channel/`.
4. **Checkpoints:** the script, the voice preview, the video preview + scorecard, the final file, the promote proposal. User away:
   take the defaults, say what was assumed, continue. Nothing enters the plugin or the roster without the user's yes.
5. **Files are the truth:** `projects/<slug>/`, `story/shots.json` owns timing, `story/STATE.md` owns the plan between sessions.

## Token rules
- **One phase per session** (table below). `/make-3d-video tiếp <slug>` (or "continue <slug>"): read `story/STATE.md`, then only the
  phase file it points to. Don't re-read the script, bible or old reports unless STATE.md says so.
- **One call per mechanical stage:** `python tools/pipeline.py <check|match|voice|project|qc|final> --slug <slug> …` (studio root)
  chains the steps, retries once, logs to `build/pipeline.log`, appends to STATE.md and prints one `RESULT` line: read that line
  and the `- step:` lines only; open the log only on `fail`. `--dry` prints the commands.
- **Long work in the background** (voice, final, mix): start it with the Bash tool's background mode, wait for the notification,
  never poll. Short renders (sheet, `--qc`, stills) run in the foreground; read the `RESULT` line.
- **The plugin's agents, not general-purpose:** `aitrends-3d-studio:script-gate` (Stage 0), `kit-builder` (6a), `shot-builder`
  (each 6b batch). Brief = paths, ids, what is special; they report back briefly. Don't read the code or sheets they opened.
- **Templates for routine shots; 0 red inside every batch;** no fix-everything pass at the end.
- **Look at small things:** `--qc` before any image; `--sheet --changed` / `--only`; open each sheet once.
- Plugin work found on the way goes to its own session or to the promote step.

## Phases
| Phase | Stages | Read | Mechanical calls | Ends with |
|---|---|---|---|---|
| A1 | 0 script gate · 1 intake/check · 1b cast + set match | `stages/a-script.md` | `pipeline.py check`, `pipeline.py match` | final script, needs/set/cast match |
| A2 | 2 install · 3 voice + timeline · 4 breakdown · 5 style | `stages/a-voice-story.md` | `pipeline.py voice` (preview, then full), `pipeline.py project` | shots.json + bible.md, STATE "next: 6a" |
| B | 6a kit + templates · 6b special batches · 6b+ line check · 6b++ still audit (shot-auditor) · 6c QC | `stages/b-shots.md` | `pipeline.py qc`, `pipeline.py audit` | every shot passes the audit, `--qc` 0 red, `line_check` ok, STATE "next: 7" |
| C | 7 sound · 8 preview, final, mix, lessons, promote | `stages/c-deliver.md` | `pipeline.py final` (background) | the MP4 + promote proposal |

At the end of a phase: update STATE.md (decisions with reasons, user feedback in their words, open issues, next step; ≤ 60 lines),
then hand the next phase to a new session (desktop app: brief `/make-3d-video tiếp <slug>`; elsewhere tell the user to type it).

**One-prompt run** (`/make-3d-video <idea or script>`): channel defaults from `channel/brand.json`, stop once at the script
(details in `stages/a-script.md`), then run to the MP4 and finish with a summary: assumptions, hook, looks per place, QC, promote list.

Stage commands re-run one stage: `/new-3d-video` (1–4), `/3d-video-styles` (5), `/render-3d-video` (6, 8), `/3d-video-sound` (7).

## Defaults
- Unsure about a visual: the more literal, more cinematic option (close-up for emotion, insert for objects, low wide for drama,
  follow cam for action, diagram for numbers). 17–21 shots per minute, 1–3 time-freezes, one establishing shot per place.
- Fixed outfits, consistent screen direction within a scene, the same set build for every shot in a place.
- No GPU and a long video: a 720p draft first, the final overnight, or move the project (with `channel/`) to a GPU machine.
