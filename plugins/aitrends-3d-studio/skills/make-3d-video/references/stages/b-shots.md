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

**6c. Close phase B:** `node render.mjs --project projects/<slug> --qc` in the background (the whole video; the RESULT line
names every `qcIgnore`), fix any red through the batch that owns the shot, then STATE.md "next: Stage 7" and hand over.

The shot rules (depth, sun, acting, contact, props, explainers, light limits) are in `render-qc.md` → "Shot non-negotiables";
the templates follow them by construction, and the QC checklist in the same file is what every sheet is judged against.
- The subscribe gag runs at about 1:30 by itself (`config.subscribeGag`); move `at` off a big reveal.
