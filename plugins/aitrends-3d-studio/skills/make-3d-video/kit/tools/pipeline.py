#!/usr/bin/env python3
"""3.1 pipeline runner: chains the steps of a stage that need no judgement, so Claude makes ONE call per stage and reads ONE line.
Run from the studio root. Each step's full output goes to projects/<slug>/build/pipeline.log (or build_voice/<slug>/pipeline.log
before the project exists); a failed step is retried once (--retries), then the run stops and prints the step and its last lines.
Every run appends one line to story/STATE.md → "## Log" when the project exists, and ends with:  RESULT ok|fail <stage> ...

  python tools/pipeline.py start   --slug S --script F                       # step 1.2–1.4: lessons, kit check, words the voice may misread
  python tools/pipeline.py match   --slug S --script F                       # step 2.2: set match + table to judge (needs story/needs.json)
  python tools/pipeline.py voice   --slug S --script F [--voices "MAI=preset:Ngọc Linh"] [--lang vi] [--lexicon L] [--preview 6]
  python tools/pipeline.py project --slug S --script F --title "T"           # Stage 3.3–3.5: new_project, timeline, beats
  python tools/pipeline.py plan    --slug S                                  # step 2.4–2.5: story/plan.txt -> shots.json, beats, tiers
  python tools/pipeline.py qc      --slug S [--all]                          # motion QC of the shots changed since the last 0-red QC (--all: every shot)
  python tools/pipeline.py final   --slug S [--no-qc]                        # render → mix → scorecard → lessons → promote list
  4.1.0: final stops old render processes of the same project first; --no-qc when the user skipped QC (render also skips it
  by itself when nothing changed since the last 0-red QC). plan/audit/qc refuse to start when this session's context is over
  150k tokens (tools/token_report.py --now): write STATE.md and continue in a new session (--force-context to override).
  add --dry to print the commands only.  Long stages (voice, final): start in the background and wait for the notification.
"""
import argparse, glob, datetime, json, os, subprocess, sys, time

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.getcwd()
ENV = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}   # 4.3.0: every child tool prints UTF-8 even in a cp1252 pipe
PY = sys.executable
BRAND_LANG = (lambda f: json.load(open(f, encoding="utf-8")).get("lang", "en") if os.path.exists(f) else "en")(os.path.join(ROOT, "channel", "brand.json"))
CB = next((p for p in [os.path.join(ROOT, ".venvs", "chatterbox", "Scripts", "python.exe"), os.path.join(ROOT, ".venvs", "chatterbox", "bin", "python")] if os.path.exists(p)), PY)


def steps(a):
    s, P, V = a.slug, f"projects/{a.slug}", f"build_voice/{a.slug}"
    if a.stage == "start":
        return [("lessons", ["node", "tools/retro.mjs", "--next"], False),
                ("kit", [PY, "tools/verify_kit.py"], False),
                ("say", [PY, "tools/say_check.py", "--script", a.script, "--lexicon", a.lexicon or f"{V}/lexicon.txt"], False)]
    if a.stage == "plan":   # 3.6.0: story/plan.txt -> shots.json + visual_beats.json
        return [("assess", [PY, "tools/assess.py", "--project", P, "--check"], True),
                ("plan", [PY, "tools/plan_shots.py", "--project", P] + (["--bo-tay", a.bo_tay] if getattr(a, "bo_tay", None) else []), True),
                ("canh bao", [PY, "tools/canh_bao.py", "--project", P, "--ke-hoach"], True)]   # 7.0.0: giờ trong ngày, vật ở tay ai, giọng đã qua cổng
    if a.stage == "match":
        return [("readiness", [PY, "tools/readiness.py", "--script", a.script, "--json", f"{V}/readiness.json"], False),
                ("set_match", [PY, "tools/set_match.py", "--project", P, "--script", a.script], True),
                ("assess", [PY, "tools/assess.py", "--project", P] + (["--from"] if os.path.exists(f"{P}/story/verdicts.json") else []), False)]
    if a.stage == "voice":
        VN = next((p for p in [os.path.join(ROOT, ".venvs", "vieneu", "Scripts", "python.exe"), os.path.join(ROOT, ".venvs", "vieneu", "bin", "python")] if os.path.exists(p)), PY)
        cmd = [VN, "tools/tts_vieneu.py"] if a.lang == "vi" else [CB, "tools/tts_chatterbox.py"]
        cmd += ["--script", a.script, "--out-dir", V] + (["--voices", a.voices] if a.voices else [])
        if a.lexicon: cmd += ["--lexicon", a.lexicon]
        if a.preview: cmd += ["--preview", str(a.preview)]
        return [("voiceover", cmd, True)]
    if a.stage == "project":
        return [("new_project", [PY, "tools/new_project.py", "--name", s, "--voice", f"{V}/voiceover.mp3", "--lines", f"{V}/lines.json", "--script", a.script, "--title", a.title or s, "--lang", a.lang], True),
                ("timeline", [PY, "tools/parse_script.py", "--project", P, "--script", f"{V}/words.json"], True),
                ("beats", [PY, "tools/beats.py", "--project", P], True)]
    if a.stage == "audit":   # 3.3.0: stills per shot for the shot-auditor agent
        return [("assess", [PY, "tools/assess.py", "--project", P, "--built"], True),
                ("audit stills", [PY, "tools/audit_prep.py", "--project", P] + (["--only", a.only] if getattr(a, "only", None) else []) + (["--all"] if getattr(a, "all", False) else []) + (["--merge"] if getattr(a, "merge", False) else []) + (["--ids", a.ids] if getattr(a, "ids", None) else []) + (["--tag", a.tag] if getattr(a, "tag", None) else []), True)]\
            + ([("canh bao", [PY, "tools/canh_bao.py", "--project", P], False)] if getattr(a, "merge", False) else [])
    if a.stage == "qc":
        return [("assess", [PY, "tools/assess.py", "--project", P, "--built"], True),
                ("qc", ["node", "render.mjs", "--project", P, "--qc"] + ([] if getattr(a, "all", False) else ["--changed-qc"]), True), ("line check", [PY, "tools/line_check.py", "--project", P], True), ("canh bao", [PY, "tools/canh_bao.py", "--project", P], False)]   # 3.3.0; 7.0.0: cập nhật story/canh_bao.json cho app
    if a.stage == "final":
        return [("canh bao", [PY, "tools/canh_bao.py", "--project", P], True),   # 7.0.0: còn mục chặn (C4 chưa soát lại, C5 chưa trả lời, C6 miệng khép…) thì không dựng bản cuối
                ("balance", [PY, "audio/can_tieng.py", "--project", P], True), ("mix trial", [PY, "audio/mix.py", "--project", P, "--wav-only"], True), ("sound check", [PY, "audio/can_tieng.py", "--project", P, "--do"], True),   # 7.2.0: a buried voice is found before the long render, not after it
                ("render", ["node", "render.mjs", "--project", P] + (["--no-qc"] if a.no_qc else []), True),
                ("brightness", [PY, "tools/nang_sang.py", "--project", P], True),   # 7.4.0: horror only, lifts the shots a phone cannot read
                ("mix", [PY, "audio/mix.py", "--project", P], True)] + shorts_steps(s, P) + [
                ("scorecard", [PY, "tools/qc_metrics.py", "--project", P], False),
                ("gate sheets", [PY, "tools/gate.py", "--project", P, "--sheets"], False),   # 5.6.0: then look (--todo, --looked) and gate.py --send
                ("lessons", ["node", "tools/retro.mjs", "--project", P], False),
                ("promote", [PY, "tools/promote.py", "--project", P], False),
                ("learn", [PY, "tools/assess.py", "--project", P, "--learn"], False),
                ("library", [PY, "tools/keep_library.py", "--project", P], False),
                ("tokens", [PY, "tools/token_report.py", "--slug", s], False)]
    raise SystemExit("unknown stage")


def shorts_steps(slug, P):
    """4.4.0: the Shorts render in the same background run as the long video (me-doa-1: done by hand afterwards, ~1 h 45 min with a redo).
    One step per projects/<slug>-short/story/short*.json (references/shorts.md); none when there is no 9:16 copy or no spec."""
    SP = f"projects/{slug}-short"
    specs = sorted(glob.glob(os.path.join(ROOT, SP, "story", "short*.json")))
    return [(f"short {os.path.basename(f)[:-5]}", [PY, "tools/make_short.py", "--root", ROOT, "--project", SP, "--spec", f"{SP}/story/{os.path.basename(f)}", "--long", P], False) for f in specs]


def stop_old_renders(slug):
    """4.1.0: an old render.mjs of the same project left running holds GPU memory and blocks the new one (2 were found on
    con_tu_tuong_lai). Stops node processes whose command line runs render.mjs on projects/<slug>, with their browsers."""
    me, found = os.getpid(), []
    try:
        if os.name == "nt":
            ps = ("Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | "
                  "ForEach-Object { \"$($_.ProcessId)`t$($_.CommandLine)\" }")
            out = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
        else:
            out = subprocess.run(["ps", "-eo", "pid=,args="], capture_output=True, text=True).stdout
            out = "\n".join("\t".join(l.strip().split(None, 1)) for l in out.splitlines() if l.strip())
        for line in out.splitlines():
            pid, _, cmd = line.strip().partition("\t")
            c = cmd.replace("\\", "/")
            if pid.isdigit() and int(pid) != me and "render.mjs" in c and f"projects/{slug}" in c:
                found.append(pid)
                if os.name == "nt": subprocess.run(["taskkill", "/PID", pid, "/T", "/F"], capture_output=True)
                else: subprocess.run(["kill", "-9", pid], capture_output=True)
    except Exception as e:
        return f"could not list processes: {e}"
    return f"stopped {len(found)} old render process(es) of {slug}: {' '.join(found)}" if found else ""


def context_over(limit=150000):
    p = subprocess.run([PY, "tools/token_report.py", "--now"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV)
    line = summary("ctx", p.stdout)
    return line if line.startswith("RESULT fail") else ""


def summary(name, out):
    lines = [l for l in out.splitlines() if l.strip()]
    res = [l for l in lines if l.startswith("RESULT")]
    return res[-1] if res else (lines[-1][:200] if lines else "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("stage", choices=["start", "match", "voice", "project", "plan", "qc", "audit", "final"])
    ap.add_argument("--only", help="audit: shot ids to re-check"); ap.add_argument("--all", action="store_true", help="audit: every shot"); ap.add_argument("--ids", help="4.7.0 audit: exactly these shot ids (a batch just built)"); ap.add_argument("--tag", help="4.7.0 audit: own build folders (parallel-safe)"); ap.add_argument("--merge", action="store_true", help="audit: merge the chunk verdicts")
    ap.add_argument("--slug", "--project", dest="slug", required=True, help="slug (me-doa-2) or path (projects/me-doa-2)")
    ap.add_argument("--script"); ap.add_argument("--title"); ap.add_argument("--voices", help="speaker=voice list; default: the channel narrator (Chatterbox am_puck / VieNeu channel clone)")
    ap.add_argument("--lang", default=BRAND_LANG, choices=["en", "vi"], help="vi: VieNeu voice, Vietnamese project")
    ap.add_argument("--lexicon"); ap.add_argument("--preview", type=int)
    ap.add_argument("--retries", type=int, default=1); ap.add_argument("--dry", action="store_true")
    ap.add_argument("--bo-tay", help="plan: hand edits of the user to drop, only after they said so (keys printed by plan_shots.py)")
    ap.add_argument("--no-qc", dest="no_qc", action="store_true", help="final: the user skipped motion QC")
    ap.add_argument("--force-context", action="store_true", help="run even when this session's context is over 150k")
    a = ap.parse_args()
    if a.stage in ("start", "match", "voice", "project") and not a.script:
        ap.error("--script is needed for " + a.stage)
    a.slug = os.path.basename(a.slug.rstrip("/\\"))   # 4.7.0: a path is accepted too
    proj = os.path.join(ROOT, "projects", a.slug)
    logdir = os.path.join(proj, "build") if os.path.isdir(proj) else os.path.join(ROOT, "build_voice", a.slug)
    os.makedirs(logdir, exist_ok=True)
    log = open(os.path.join(logdir, "pipeline.log"), "a", encoding="utf-8")
    t0, notes, ok = time.time(), [], True
    if a.stage in ("plan", "audit", "qc") and not a.dry and not a.force_context:
        over = context_over()
        if over:
            print(over.replace("RESULT fail", "context over 150k:"))
            print(f"RESULT fail {a.stage} {a.slug}: context over 150k, write story/STATE.md, then the user types /clear and /make-3d-video tiếp {a.slug} (same session)")
            sys.exit(3)
    if a.stage == "final" and not a.dry and not a.force_context:
        # 4.7.0 go/no-go: a merged audit under 70% passing needs the user's decision (story/gate_ok.txt holds it) before the long render
        try:
            au = json.load(open(os.path.join(proj, "story", "audit.json"), encoding="utf-8"))
            rate = sum(1 for v in au.values() if v.get("ok")) / max(1, len(au))
            if rate < 0.7 and not os.path.exists(os.path.join(proj, "story", "gate_ok.txt")):
                print(f"RESULT fail final {a.slug}: audit passes {rate * 100:.0f}% (under 70%): ask the user (render as is / replan / rebuild kit); when they say render, write their words to story/gate_ok.txt and run again")
                sys.exit(4)
        except (OSError, ValueError): pass
    if a.stage == "final" and not a.dry:
        msg = stop_old_renders(a.slug)
        if msg: notes.append("old renders: " + msg); log.write(msg + "\n")
    for name, cmd, must in steps(a):
        if a.dry:
            print(" ".join(f'"{c}"' if " " in c else c for c in cmd)); continue
        for attempt in range(a.retries + 1):
            log.write(f"\n=== {datetime.datetime.now():%H:%M:%S} {name} (try {attempt + 1}): {' '.join(cmd)}\n"); log.flush()
            p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV)
            log.write(p.stdout + p.stderr); log.flush()
            # exit 2 = a real QC red / refusal, not a crash: don't retry it
            if p.returncode == 0 or p.returncode == 2: break
        line = summary(name, p.stdout + p.stderr)
        notes.append(f"{name}: {'ok' if p.returncode == 0 else 'FAIL'}{' — ' + line if line else ''}")
        if p.returncode != 0 and must:
            ok = False
            tail = "\n".join((p.stdout + p.stderr).strip().splitlines()[-8:])
            print(f"step {name} failed (exit {p.returncode}); last lines:\n{tail}")
            break
    if a.dry: return
    for n in notes: print("- " + n)
    res = f"RESULT {'ok' if ok else 'fail'} {a.stage} {a.slug} in {time.time() - t0:.0f}s (log: {os.path.relpath(log.name, ROOT)})"
    print(res)
    state = os.path.join(proj, "story", "STATE.md")
    if os.path.exists(state):
        s = open(state, encoding="utf-8").read()
        if "## Log" not in s: s += "\n## Log\n"
        s += f"- {datetime.date.today()} pipeline {a.stage}: {'ok' if ok else 'FAIL'} ({'; '.join(n.split(' — ')[0] for n in notes)})\n"
        open(state, "w", encoding="utf-8").write(s)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
