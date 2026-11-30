# Phase A1: script gate, intake, cast and set match (Stages 0, 1, 1b)

Read at the start of a video. `python tools/pipeline.py check ...` runs the commands of Stage 1 and 1b in one go.

## One-prompt run: `/make-3d-video <idea or script>`
Run every stage with the channel defaults (`channel/brand.json`: voice, `cine` style, format, export quality) and stop **once**:
- **The script checkpoint.** From an idea: write the script by the channel rules (`prompts/QUY_TAC_VIET_SCRIPT_KENH.md` in the
  repo when it exists, and `story-breakdown.md` → "Writing a script"), write **three openings** of about 28 words to
  `build_voice/<slug>/hooks.txt` (blocks separated by `---`), rank them with `python tools/retention.py --hooks <file>`, put the best
  one on the script, run `tools/script_check.py` and `python tools/retention.py --script <file> --out build_voice/<slug>/retention.md`,
  fix every FLAT window and LOOK/MISS you can and re-run. Show the title, the three hooks with scores, the retention table, what is
  still open and the script file; ask once: continue or edit. A script the user brought is checked the same way, never rewritten.
- After the yes nothing else stops the run: cast and set match decide by themselves, the voice preview, style grid and video
  preview are checked by you (contact sheets, `--qc` 0 red, the scorecard).
- **Final summary** with the MP4: what was assumed, the hook, the weather and look per location, QC
  results, the promote proposal (Stage 8.6), and the one thing most worth changing.

## Stage 0: Script depth gate (default: mức Sâu)
Before any voice is generated. The user can say "mức chuẩn" or "bỏ qua mức" for one video. When the repo has
`prompts/MUC_SAU_VIET_SCRIPT.md`, **run it in one `aitrends-3d-studio:script-gate` agent** (it reads that file and
`QUY_TAC_VIET_SCRIPT_KENH.md` itself, runs every role as an `aitrends-3d-studio:script-reviewer` agent, reuses the past-scripts
index when no script is newer) and get back only the passing script's path, its score table and the open issues:
- The file holds the steps and the gate (logic no P0, facts no false item, template risk ≤ 3, every factor ≥ 7, fantasy ≥ 8,
  total ≥ 8). 3D changes: no "TTS editor" reviewer; the cast rule (hero boy, best friend girl, roster roles). A script the user
  brought is scored, never rewritten. After 3 rounds without a pass, show the best version; differences under ~0.5 are noise.
- Token use per step goes to the work folder's `token_ledger.md` (written once at the end). Then continue with Stage 1 on the
  passing script.

## Stage 1: Intake and script check
- `node tools/retro.mjs --next` and read `channel/LESSONS.md`; tell the user the top 3 items and apply them.
- Read `channel/brand.json` and don't ask what it answers (voice, style, format, export quality). State those in one line with the
  render-time estimate (`render-qc.md` → Speed guide) and ask only what is missing (usually the title).
- `python tools/script_check.py --script <file> --title "<title>" --out build_voice/<slug>/script_check.md` and
  `python tools/retention.py --script <file> --out build_voice/<slug>/retention.md`; show both tables.
- Answer in writing the **Story logic** questions at the end of `script_check.md` (power rule, big numbers, timeline, the climax's
  cause and effect, change of heart, twist set-up, safety, science, cast), quoting the script line for each problem. A MISS on
  **Hero name fits the hero** or **Day count adds up** and any logic problem is shown even if the user is away. The hero is a
  **boy**, the best friend a **girl**.
- Ask whether the user wants to edit before the voice is made; never change the script yourself. The voiceover refuses while the
  check has LOOK/MISS items; after the user says continue, run it with `--accept-script-check`.

## Stage 1b: Cast and set match (2.2), once the script is final
0. (3.0) `python tools/readiness.py --script <file>`: topic packs this script touches, % ready and the sets, costumes, creatures,
   metaphors, actions, cameras, look, music and palette to use first. Read `references/engine-3.0.md` when it lists anything new.
1. In the same read as the Story logic answers, write `projects/<slug>/story/needs.json`: `places`, `props`, `actions`, `fx` and
   **`characters`** (every person the script names or shows: `{name, quote, desc, sex, age}`), schema in `set-match.md`.
2. `python tools/set_match.py --project projects/<slug> --script <file>` and `python tools/cast_match.py --project projects/<slug>`.
   Their printed output is the whole report: don't open the .md files or `engine/catalog.json`. Fix needs.json if a match is
   wrong for the story, and override with `--decide` (`"<name>=use:<id>"`; cast: `"<name>=use:<ROLE>"` or `"=new:<BASE>"`).
3. **No stop.** A missing set, prop or effect is built in this video (`project`); a near one uses the nearest entry; a missing or
   near character becomes a new role in `scenes/roles_new.js`, spread from the suggested roster base (recipe and every outfit key:
   `engine-api/characters.md` → "a new role"). Check new roles with `node render.mjs --project projects/<slug> --roles` (one sheet).
   The user can ask for the old checkpoint (`set_match.py --ask`); then send the report lines and `STILL` files and ask per ❌.
4. `render.mjs` refuses sheets and renders while a shots.json `set` is unknown or a character is outside the roster and
   `roles_new.js` (`--force` overrides).
- **Vietnamese script (3.2):** `script_check.py` / `retention.py` score English only; answer the Story logic questions by reading, write titles as "Nếu Bạn…" / "Sẽ Ra Sao Nếu Bạn…" (≤ 60 characters, a number or a second person, ends with "?"), see `reports/2026-12-01_thi_truong_viet/BAO_CAO.md` in the repo.
