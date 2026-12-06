# Workflow rules (4.3.0): models, context, state, fix rounds
Measured on me-doa-1 (about 492M tokens): main sessions on Opus 312M (63%), 98% cache-read; one main session ran 705 turns with context up to 471k. The cost is
a long main context times many small Opus turns (stills, QC, file checks, relaying), not the agents. These are rules, not tips.

## Model routing
| Work | Model | How |
|---|---|---|
| Script and scene-plan decisions, first kit (`kit-builder`), FIRST build of `k` batches, designing new sets / characters | Opus | kit-builder is `model: opus`; shot-builder for `k`: Agent call with `model: opus` |
| Orchestrating a phase session, `m` batches, ALL fix rounds, `shot-auditor`, sound design, Shorts, docs | Sonnet | shot-builder / shot-auditor default; `start_session` with `model: sonnet` |
| Mechanical steps: pipeline / QC / render / ffprobe / `token_report.py` / cleanup / STATE-LOG lines, and looking at stills for a yes/no | Haiku | agent `aitrends-3d-studio:runner` (returns ≤ 10 lines) |
- A main session never runs those mechanical commands in its own context: it briefs `runner` (paths + exact commands or step name) and reads the summary.
- Starting phase sessions (`start_session`): pass `model: sonnet` unless the phase is plan or kit design (phase 2, 3.1).

## Context (hard rules)
1. **Hand over to a fresh session when the context passes 150k** (`python tools/token_report.py --now`, run through `runner`). Write STATE.md first.
2. **STATE.md head ≤ 40 lines**: `Next` first, then `Decisions`, then open issues. The log moves to `story/LOG.md` (append-only; never read it whole, grep it).
3. **The main session never opens stills or sheets itself.** `shot-auditor` or `runner` looks and reports ids and one-line problems. The user's own preview excepted.
4. **One place for user decisions**: STATE.md `Decisions`, each quoting the user's words with the date. A session must not relay the user's words second-hand as a new
   decision. Two sources conflict (STATE vs a handoff note vs the plan): ask the user, do not pick.

## Lean fix rounds (default)
One Sonnet fix agent per batch per round → one re-audit of only the fixed ids → the planned fallback (close-up / insert / cutaway). **No third round.**
Every risky shot has its fallback written at plan time (column `Dự phòng` / a `fallback=` field in `plan.txt`). The cause of each error becomes a helper, prop or rule.
