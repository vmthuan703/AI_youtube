"""tools/make_short.py — one YouTube Short from a finished long video: HOOK -> body segments -> END (references/shorts.md).

  python tools/make_short.py --root <studio> --project projects/<slug>-short --spec spec.json [--long projects/<slug>] [--dry]

--root     studio folder (where render.mjs, audio/ and node_modules live); default: current folder
--project  the 9:16 short project (copy of the long project's story/scenes with config aspect 9:16); renders happen here
--long     the long project whose build/mix.wav is the soundtrack and whose out/ gets the MP4 (default: --project without "-short")
spec.json:
  {"id": "s1", "out": "Short_1.mp4",
   "hook": [["text", y, size, "W|R|G"], ...],        # 0-4 s: ONE shocking line, big outlined text (W white, R red, G green)
   "segs": [[12.0, 19.5], [41.0, 47.0]],              # body: seconds in the long video (rendered with --from/--to, captions only of that segment)
   "end1": [...], "end2": [...],                      # END cards: the frozen last frame is darkened, then the open question appears (end1, then end2 +1.1 s)
   "freeze": 47.0}                                    # second of the long video whose still is frozen for the END (default: last seg end)
A Short is never a straight cut of the long video: the hook card covers 0-2.9 s, the end freezes 3.4 s with a stinger and a question.
Writes <long>/out/<out> (1080x1920, 60 fps, AAC). Files in <project>/build/<id>/ are re-used (delete seg*.mp4 to re-render).
"""
import argparse, glob, json, os, shutil, subprocess, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--root", default=os.getcwd()); ap.add_argument("--project", required=True); ap.add_argument("--spec", required=True)
ap.add_argument("--long"); ap.add_argument("--dry", action="store_true"); ap.add_argument("--freeze-sec", type=float, default=3.4); a = ap.parse_args()
ROOT = os.path.abspath(a.root); ab = lambda p: p if os.path.isabs(p) else os.path.join(ROOT, p)
P = ab(a.project); LONG = ab(a.long) if a.long else (P[:-6] if P.endswith("-short") else P)
S = json.load(open(a.spec, encoding="utf-8-sig")); MIX = os.path.join(LONG, "build", "mix.wav"); D = os.path.join(P, "build", S["id"]); os.makedirs(D, exist_ok=True)
ENV = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}
if not a.dry and not os.path.exists(MIX): sys.exit(f"missing {MIX}: run audio/mix.py on the long project first")
import cardlib; cardlib.set_root(ROOT)
W_, R_, G_ = (255, 255, 255, 255), (235, 52, 40, 255), (124, 240, 106, 255); C = {"W": W_, "R": R_, "G": G_}
for k in ("hook", "end1", "end2"): cardlib.card(os.path.join(D, k + ".png"), [(t, y, sz, C[c]) for t, y, sz, c in S[k]])
stinger = os.path.join(P, "build", "stinger.wav")
if not os.path.exists(stinger):
    sys.path.insert(0, os.path.join(ROOT, "audio")); import sfx, dsp; dsp.write_wav(stinger, sfx.make("stinger"))


def run(cmd):
    if a.dry: print(" ".join(cmd)); return
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV); print((r.stdout + r.stderr).strip().splitlines()[-1:] or "")
    r.check_returncode()


wf, cf = os.path.join(P, "timeline", "words.json"), os.path.join(P, "config.json")
wb, cb = open(wf, encoding="utf-8").read(), open(cf, encoding="utf-8").read(); segs = S["segs"]
try:
    for i, (s0, s1) in enumerate(segs):   # captions of the segment only: words.json is narrowed while that segment renders
        w = json.loads(wb); L = w["words"] if isinstance(w, dict) else w; L2 = [x for x in L if s0 - 0.02 <= x["start"] <= s1]
        if isinstance(w, dict): w["words"] = L2
        else: w = L2
        if not a.dry: open(wf, "w", encoding="utf-8").write(json.dumps(w, ensure_ascii=False))
        if not os.path.exists(os.path.join(D, f"seg{i}.mp4")): run(["node", "render.mjs", "--project", P, "--from", str(s0), "--to", str(s1), "--workers", "2", "--out", os.path.join(D, f"seg{i}.mp4")])
    ft = S.get("freeze", segs[-1][1])
    if not a.dry:
        c = json.loads(cb); c["captions"] = False; open(cf, "w", encoding="utf-8").write(json.dumps(c, ensure_ascii=False, indent=1))   # no captions on the frozen frame
    run(["node", "render.mjs", "--project", P, "--stills", str(ft)])
    if not a.dry: shutil.copy(max(glob.glob(os.path.join(P, "build", "stills", "*.jpeg")), key=os.path.getmtime), os.path.join(D, "freeze.jpeg"))
finally:
    open(wf, "w", encoding="utf-8").write(wb); open(cf, "w", encoding="utf-8").write(cb)
FRZ = a.freeze_sec; n = int(FRZ * 60); ins, fc, parts, t = [], [], [], 0.0
for i, (s0, s1) in enumerate(segs):
    d = s1 - s0; ins += ["-i", os.path.join(D, f"seg{i}.mp4")]
    fc.append(f"[{i + 5}:v]setpts=PTS-STARTPTS,fps=60,format=yuv420p[v{i}]")
    fc.append(f"[0:a]atrim={s0}:{s1},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d - 0.03}:d=0.03[a{i}]"); parts.append(f"[v{i}][a{i}]"); t += d
ft0 = t; last = segs[-1][1]; k = len(segs) + 5
fc.append(f"[{k}:v]scale=1080:1920,eq=brightness=-0.22:saturation=0.8,zoompan=z='1+0.0006*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps=60,trim=0:{FRZ},setpts=PTS-STARTPTS,format=yuv420p[vf]")
fc.append(f"[0:a]atrim={last}:{last + FRZ},asetpts=PTS-STARTPTS,afade=t=out:st=0.6:d=0.9[af]"); parts.append("[vf][af]")
fc.append("".join(parts) + f"concat=n={len(parts)}:v=1:a=1[vc][ac]")
fc.append("[vc][2:v]overlay=enable='between(t,0,2.9)'[v1]")
fc.append(f"[v1][3:v]overlay=enable='gte(t,{ft0:.2f})'[v2]")
fc.append(f"[v2][4:v]overlay=enable='gte(t,{ft0 + 1.1:.2f})'[vout]")
st = int((ft0 + 0.1) * 1000); fc.append(f"[1:a]volume=0.8,adelay={st}|{st}[sg]")
fc.append("[ac][sg]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[aout]")
OUT = os.path.join(LONG, "out", "CHUA_QUA_CONG_" + S["out"]);   # 5.6.0: tools/gate.py --send gives it its real name
os.makedirs(os.path.dirname(OUT), exist_ok=True)
cmd = ["ffmpeg", "-v", "error", "-y", "-i", MIX, "-i", stinger, "-loop", "1", "-i", os.path.join(D, "hook.png"), "-loop", "1", "-i", os.path.join(D, "end1.png"), "-loop", "1", "-i", os.path.join(D, "end2.png")] + ins + ["-loop", "1", "-i", os.path.join(D, "freeze.jpeg")]
cmd += ["-filter_complex", ";".join(fc), "-map", "[vout]", "-map", "[aout]", "-t", f"{ft0 + FRZ:.2f}", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "60", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT]
if a.dry: print(" ".join(cmd)); sys.exit(0)
subprocess.run(cmd, check=True); print(f"RESULT ok short: {OUT} ({ft0 + FRZ:.1f} s)")
