# Workflow rules (4.4.0): one session, models, context, state, fix rounds
Measured on me-doa-1 (about 492M tokens): main sessions on Opus 312M (63%), 98% cache-read; one main session ran 705 turns with context up to 471k. The cost is
a long main context times many small Opus turns (stills, QC, file checks, relaying), not the agents. These are rules, not tips.

## Model routing
| Work | Model | How |
|---|---|---|
| The shot plan (phase 2), FIRST build of `k` batches, designing a NEW set / character / costume | Opus, as an agent | `shot-planner` is `model: opus`; shot-builder for `k` and kit-builder for new designs: Agent call with `model: opus` |
| The main session (every phase), the kit (`kit-builder`), `m` batches, ALL fix rounds, `shot-auditor`, sound design, Shorts, docs | Sonnet | the user picks Sonnet for the video's session; agents default to Sonnet |
| Mechanical steps: pipeline / QC / render / ffprobe / `token_report.py` / cleanup / STATE-LOG lines, and looking at stills for a yes/no | Haiku | agent `aitrends-3d-studio:runner` (returns ≤ 10 lines) |
- A main session never runs those mechanical commands in its own context: it briefs `runner` (paths + exact commands or step name) and reads the summary.
- 4.4.0 **one session per video** (the user found many sessions confusing): never `start_session` for the next phase. Between phases: STATE.md, then the user
  types `/clear` and `/make-3d-video tiếp <slug>` in the same session (they keep one row in the sidebar; the files carry everything).
- User away (asleep, "cứ làm tiếp"): nobody can type `/clear`; keep the context small with agents and let the app's own compaction act. Write STATE.md at
  every phase end anyway, so the next `/clear` costs nothing.
- Talk not about this video (series, script rules, plugin ideas): one line saying it belongs in a separate Sonnet session; never in the video's context
  (me-doa-1: 37M tokens of such talk ran at 300–470k context).

## Context (hard rules)
1. **`/clear` when the context passes 150k** (`python tools/token_report.py --now`, run through `runner`): write STATE.md first, then ask the user to type `/clear` and `/make-3d-video tiếp <slug>`.
2. **STATE.md head ≤ 40 lines**: `Next` first, then `Decisions`, then open issues. The log moves to `story/LOG.md` (append-only; never read it whole, grep it).
3. **The main session never opens stills or sheets itself.** `shot-auditor` or `runner` looks and reports ids and one-line problems. The user's own preview excepted.
4. **One place for user decisions**: STATE.md `Decisions`, each quoting the user's words with the date. A session must not relay the user's words second-hand as a new
   decision. Two sources conflict (STATE vs a handoff note vs the plan): ask the user, do not pick.
5. 4.4.0 **one owner**: only the video's own session edits `Decisions`. Others write under `## Proposals` (me-doa-1: three sessions flipped the Shorts
   decision four times, ~30 relay messages).
6. 4.4.0 **approvals in groups**: one numbered sheet per group (`tools/sheet_images.py`) and one question; the user answers by number.

## 4.7.0 gates (readability-4-7.md)
- **Review stop A** after the kit still sheet and **review stop B** after the 60–90 s sample: the user decides at the desk (not by Remote Control). Never build the full video past them.
- Audit each batch when it ends (`audit_prep.py --ids ... --tag <bid>`); action shots on three frames; `selfCheck` is not a pass.
- After the single fix round: `audit_prep.py --merge` prints `GATE` under 70%: stop and ask the user (render / replan / rebuild kit). `tools/yield_report.py` after every fix agent; two runs under 0.5 shots per 100k tokens end the round.
- Fix only `framing`, `physics`, `light`; `action`, `prop`, `role`, `scare`, `face` go to the planned fallback.

## Lean fix rounds (default)
One Sonnet fix agent per batch per round → one re-audit of only the fixed ids → the planned fallback (close-up / insert / cutaway). **No third round.**
Every risky shot has its fallback written at plan time (`fallback=` in `plan.txt`; `plan_shots.py` tags `risk` and adds a default). The cause of each error becomes a helper, prop or rule.
4.4.0, measured on me-doa-1: first audit 85/129 pass; ONE real fix passed 16/44, and only 5/22 for problems of kind `action`, `light`, `role`.
So in the fix round those kinds go **straight to the fallback** (no real-fix attempt, no second re-audit round for them); `framing`, `prop`, `physics`,
`face` get one real fix. `build=fallback` in the plan builds the fallback from the start when the full shot clearly cannot read.
