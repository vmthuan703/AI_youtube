---
name: new-3d-video
description: "Use for /new-3d-video or \"start / set up a new 3D video\", \"make the voiceover\", \"plan the shots\" in aiTrends 3D Studio: from a finished script to the studio check, voiceover with timings, project and shot plan (phases 1–2)."
metadata:
  version: "4.3.0"
  author: aiTrends
---

# /new-3d-video: finished script → voice → shot plan
Phases 1 and 2 of `../make-3d-video/SKILL.md` (read its golden and token rules). The script is the user's own and already checked:
never score or rewrite it.

Model: phase 1 on Sonnet, phase 2 (plan) on Opus. Mechanical calls go to the `runner` agent; STATE.md head ≤ 40 lines, log in `story/LOG.md`; hand over at 150k context
(`../make-3d-video/references/workflow-rules.md`). Plan rules (music accent, scare beats, fallbacks, Shorts): `stages/2-plan.md`.

1. Follow `../make-3d-video/references/stages/1-voice.md`; end with STATE.md "next: phase 2" and a new session.
2. Follow `../make-3d-video/references/stages/2-plan.md`; end with STATE.md "next: phase 3" and say the next step runs in a new
   session: `/make-3d-video tiếp <slug>`.
