---
name: new-3d-video
description: "Use for /new-3d-video or \"start / set up a new 3D video\", \"make the voiceover\", \"plan the shots\" in aiTrends 3D Studio: from a finished script to the studio check, voiceover with timings, project and shot plan (phases 1–2)."
metadata:
  version: "4.4.0"
  author: aiTrends
---

# /new-3d-video: finished script → voice → shot plan
Phases 1 and 2 of `../make-3d-video/SKILL.md` (read its golden and token rules). The script is the user's own and already checked:
never score or rewrite it.

Model: the session on Sonnet; the phase 2 plan is written by the `shot-planner` agent (Opus). Mechanical calls go to the `runner` agent; STATE.md head ≤ 40 lines, log in `story/LOG.md`; `/clear` at 150k context
(`../make-3d-video/references/workflow-rules.md`). Plan rules (music accent, scare beats, fallbacks, Shorts): `stages/2-plan.md`.

1. Follow `../make-3d-video/references/stages/1-voice.md`; end with STATE.md "next: phase 2" and "Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`." (same session).
2. Follow `../make-3d-video/references/stages/2-plan.md`; end with STATE.md "next: phase 3" and say: "Đã lưu tiến độ. Gõ `/clear` rồi gõ
   `/make-3d-video tiếp <slug>`." (same session).
