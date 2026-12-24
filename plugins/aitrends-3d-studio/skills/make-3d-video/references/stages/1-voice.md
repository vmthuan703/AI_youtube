# Phase 1: prepare and voice (steps 1.1–1.8)
The script arrives finished and approved. **Never score, check or rewrite it**; a line that cannot be drawn is reported to the user, not changed.

7.2.0: own recording: compare it with the script the moment it arrives and name every sentence that is missing or read twice, BEFORE planning shots (me-doa-4: one sentence was missing and found after the cut).

| Step | Do | Passes when |
|---|---|---|
| 1.1 | Save the script as `build_voice/<slug>/script.txt`; title and slug from the user | same words as received |
| 1.2–1.4 | `python tools/pipeline.py start --slug <slug> --script <file>`: lessons, kit check, risky words. Tell the user nothing yet; put the top 3 lessons in STATE.md | RESULT ok; a kit MISMATCH is only a file this studio customised on purpose |
| 1.4b | Settle the listed words in `build_voice/<slug>/lexicon.txt` (`word=how to say it`) | nothing unclear left |
| 1.5 | `pipeline.py voice … --lexicon <file> --preview 6`; send the MP3 | **the user approves the voice** |
| 1.6 | the same without `--preview`, in the background | 190–240 syllables/min; listen again to chunks with a low match in `tts_report.json` |
| 1.7 | `pipeline.py project --slug <slug> --script <file> --title "<title>"` | `timeline/transcript.txt` ends near the voice length |
| 1.8 | 7.4.0 **reading speed, before any shot is planned:** `python tools/nhanh_giong.py --project projects/<slug>` measures and prints three levels; send the table, **the user picks**, then `--muc N` (`--hoan-tac` undoes it). `--vai "BÉ=1.08"` also speeds up another role | C15 quiet, or the user keeps the slow pace on purpose |

- **The user's own recording:** `soat_giong.py` must print `RESULT ok` before the voice is sent or planned (rule C1 of `luat-chuoi-canh.md`); send the list of suspect times with the MP3.
- No studio yet: `install.md`. Vietnamese voice: VieNeu-TTS on the CPU (NARRATOR = `channel`; others `preset:<name>`, `--list-voices`);
  English: Chatterbox, keep the GPU free. Details, or a voiceover the user made: `voiceover.md`.
- Create `story/STATE.md` after 1.8 ("next: phase 2"), then "Đã lưu tiến độ. Gõ `/clear` rồi gõ `/make-3d-video tiếp <slug>`." (4.4.0: same session).
