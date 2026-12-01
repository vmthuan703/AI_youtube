# Phase B: build every shot (Stage 6)

Shot rules: `render-qc.md` → "Shot non-negotiables". `python tools/pipeline.py qc --slug <slug>` closes the phase.

## Stage 6: Build every shot (phase B: templates first, then special shots in batches)
**6a. Kit and templates: one `aitrends-3d-studio:kit-builder` agent.** Brief: studio and project paths, the plugin references
folder, the sets and roles the set/cast match marked `project`/new, the video's signature device. It builds the project sets and
roles, `scenes/_places.js`, `story/tpl_spec.py` (routine shots as data, special shots listed in MANUAL), runs
`python tools/gen_shots.py --project projects/<slug> --batches`, brings every template shot to `--qc` 0 red, and writes
`story/CHEATSHEET.md` (`references/templates.md`, `references/cheatsheet-template.md`). Expect 45–60% template shots; the hook, the
climax, reveals, hands on props and story effects stay hand-made. Open its sheet once.

**6b. Special shots: one `aitrends-3d-studio:shot-builder` agent per batch** in `story/batches.json`, one at a time. The brief
is only: studio path, project, plugin references folder, batch id (its slice has the shots and the template shots around them),
and anything special the user asked for in those shots. The agent's own rules cover the rest: it reads the cheat sheet, the slice
and its bible rows, loops sheet → `--qc` 0 red → sheet once, stops at 60 tool calls, and lists every `qcIgnore` it added.
- A batch reporting any red, or a `qcIgnore` you don't agree with, goes back to the same agent (SendMessage) with the shot ids,
  not to a new fix-everything agent.
- Read its report, then open its sheet once. Note the batch in STATE.md.

**6b+. Line check (3.3.0):** `python tools/line_check.py --project projects/<slug>` lists every verb and prop the narration names that no shot shows ("cất vào ngăn tủ", "xoa tay", "que kem", "vết sẹo"...). Fix each with a `do` action, a prop, or a hand-made shot; after looking at the still, a shot may carry `"shows": ["<word>"]`. Then open every shot's still at full size next to its line: does the picture show the verb and the prop? Template share must stay ≤ 60%.

**6b++. Look at the shots (3.3.2, the lean self-check loop):** `python tools/audit_prep.py --project projects/<slug>` picks the risky shots
(hand actions, props, inserts, hand-made, first shot per place, line_check/QC flags) plus one in four of the rest, renders their
key moments, packs four per image (2x2 tiles) and six tiles per chunk (`build/audit/index.md`). Run one `aitrends-3d-studio:shot-auditor`
agent per chunk, all in ONE message (parallel; it runs on Sonnet; brief: project folder + chunk file), then
`python tools/audit_prep.py --project projects/<slug> --merge` prints one RESULT line. About 0.2M tokens for a 10-minute video
(one auditor reading 168 full stills in turns: ~5.8M). `--all` audits every shot. It judges each picture against its line and beat (action visible, props readable, Vietnamese place and light, nobody
floating, framing, main roles distinct, text) and writes `story/audit.json` with a concrete fix per failing shot. Apply the fixes,
re-run `audit_prep.py --only <failed ids>` (full-size stills, one chunk) and one auditor on it, until every shot passes. The QC adds the physical checks on
every frame: `support` (sitting/lying on nothing, feet off the floor), `action` (hands out of frame during a `do`), `prop` (the
prop a shot is about off screen or hidden).

**6c. Close phase B:** `node render.mjs --project projects/<slug> --qc` in the background (the whole video; the RESULT line
names every `qcIgnore`), fix any red through the batch that owns the shot, then STATE.md "next: Stage 7" and hand over. **Never silence QC in bulk** (3.3.0): a `qcIgnore` only after opening that shot's still at full size, with `"qcChecked": true`; more than 10% of shots ignored fails `line_check.py` (a seated body over air or in a bed means the set is wrong: fix the seat, the bed or the framing).

The shot rules (depth, sun, acting, contact, props, explainers, light limits) are in `render-qc.md` → "Shot non-negotiables";
the templates follow them by construction, and the QC checklist in the same file is what every sheet is judged against.
- The subscribe gag runs at about 1:30 by itself (`config.subscribeGag`); move `at` off a big reveal.
