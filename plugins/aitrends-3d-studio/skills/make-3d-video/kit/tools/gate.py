"""tools/gate.py — 5.6.0: the gate in front of the user. Nothing is sent while a weak spot is known: fix it first (user, 2026-12-13:
"why report the weak spots instead of fixing them?"). Works on previews, finals and Shorts; looks at the finished picture, not at the plan.

  python tools/gate.py --project P [--video V] [--from T]           machine part only (render.mjs runs it by itself after every render)
  python tools/gate.py --project P [--video V] --sheets             three frames of every shot on numbered sheets: build/gate/xem_01.jpg …
  python tools/gate.py --project P [--video V] --todo               the eye items still open, each with its question
  python tools/gate.py --project P [--video V] --looked mat-bi-che --note "what was seen, which shots" --images xem_01.jpg,xem_03.jpg
  python tools/gate.py --project P [--video V] --reason sat --note "why this number stays"      a scorecard number that is right for this video
  python tools/gate.py --project P [--video V] --send               everything; only then out/CHUA_QUA_CONG_<name>.mp4 becomes out/<name>.mp4

Red (always blocks): a frozen shot, a motion QC red, a red of tools/kiem25d (projects with story/kiem25d.json), a scorecard number that means frozen / unreadable / empty pictures. A shot that must stand
still says why in shots.json: "still": "the reason". Eye notes belong to one video file: a new render needs new looks.
Last line: RESULT ok|fail gate …   Exit 0 passed, 2 blocked, 1 could not run.
"""
import argparse, glob, hashlib, json, os, re, subprocess, sys, time
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import numpy as np

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRE = "CHUA_QUA_CONG_"
W, H, FPS = 160, 80, 2
# share of the picture (in %) that changes at any moment of a shot. Measured 2026-12-13: the four frozen drawings the user was shown 0.9 / 1.7 / 6.3 and
# their repaired versions 13+; me-doa-2 (223 shots measured): only a black pause and one staring face under 7; a talking face in a dark kitchen 7.5
LOW, STEP = 7.0, 0.2
IM_MAX = 50          # % of half-seconds in which nothing at all moves, inside one shot
HARD = {"still", "murky", "empty"}                                   # scorecard numbers that can only be fixed
PACE = {"cuts", "median", "p25", "long", "wpm", "places", "bright"}  # mean nothing on a sample under a minute


def load(p, d=None):
    try: return json.load(open(p, encoding="utf-8-sig"))
    except (OSError, ValueError): return d


def save(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True); json.dump(o, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def finger(v):
    """a name for this very file that survives a rename"""
    n = os.path.getsize(v); h = hashlib.sha256(str(n).encode())
    with open(v, "rb") as f:
        h.update(f.read(1 << 20)); f.seek(max(0, n - (1 << 20))); h.update(f.read())
    return h.hexdigest()[:16]


def duration(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True); return float(r.stdout.strip() or 0)


def shots_of(P, v, t0, dur):
    """[(id, start, end, reason to stand still)] in the time of this file; a file that is not the project's timeline (a Short) is cut at its own cuts"""
    sj = load(os.path.join(P, "story", "shots.json"), {}); sh = sj.get("shots", []) if isinstance(sj, dict) else sj or []
    cfg = load(os.path.join(P, "config.json"), {}); total = max([s["end"] for s in sh] + [0])
    part = t0 is not None
    if sh and (part or abs(total - dur) < 1.0 or abs((cfg.get("duration") or -9) - dur) < 1.0):
        t0 = t0 or 0.0; out = [(s["id"], max(0.0, s["start"] - t0), min(dur, s["end"] - t0), s.get("still")) for s in sh]
        return [x for x in out if x[2] - x[1] > 0.3], True
    sys.path.insert(0, os.path.join(KIT, "tools")); import qc_metrics
    c = [0.0] + qc_metrics.cuts(v) + [dur]; return [(f"cut{i + 1}@{a:.1f}s", a, b, None) for i, (a, b) in enumerate(zip(c, c[1:])) if b - a > 0.3], False


def stillness(v, shots, dur):
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-i", v, "-an", "-vf", f"fps={FPS},crop=iw:ih*0.76:0:ih*0.08,scale={W}:{H}:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"]
    r = subprocess.run(cmd, capture_output=True); A = np.frombuffer(r.stdout, np.uint8); A = A[: len(A) // (W * H) * W * H].reshape(-1, H, W).astype(np.int16)
    if not len(A): sys.exit(f"RESULT fail gate: no picture could be read from {v}: {r.stderr.decode(errors='replace')[-200:]}")
    out = []
    for sid, a, b, why in shots:
        a1 = max(a, 0.6) if a < 0.6 else a; b1 = min(b, dur - 0.8) if b > dur - 0.8 else b   # the fades at both ends are not movement
        i0, i1 = int(np.ceil(a1 * FPS + 0.2)), int(np.floor(b1 * FPS - 0.2)); X = A[i0:i1 + 1]
        if len(X) < 3: continue   # shorter than a second and a half: a flash, not a hold
        D = np.abs(np.diff(X, axis=0)) > 8; m = D.mean(axis=(1, 2)) * 100
        out.append({"id": sid, "start": round(a, 2), "vung": round(float(D.any(axis=0).mean() * 100), 1), "im": round(float((m < STEP).mean() * 100)), "why": why})
    return out


def scorecard(P, v, G, fp):
    js = os.path.join(G, "scorecard.json"); old = load(js)
    done, md = os.path.join(P, "build", "qc_scorecard.json"), os.path.join(P, "build", "qc_scorecard.md")   # the render or the pipeline measured this very file already (a 12-minute 4K file takes long)
    if os.path.exists(done) and os.path.exists(md) and os.path.getmtime(done) > os.path.getmtime(v) and os.path.basename(v) in open(md, encoding="utf-8").readline(): return load(done)
    if not old or load(os.path.join(G, "scorecard_of.json"), {}).get("fp") != fp:
        r = subprocess.run([sys.executable, os.path.join(KIT, "tools", "qc_metrics.py"), "--video", v, "--project", P, "--out", os.path.join(G, "scorecard.md")], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode: return None
        save(os.path.join(G, "scorecard_of.json"), {"fp": fp}); old = load(js)
    return old


def sheets(v, shots, G):
    for f in glob.glob(os.path.join(G, "xem_*.jpg")): os.remove(f)
    font = next((f for f in ["C:/Windows/Fonts/arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), None)
    from PIL import Image, ImageDraw, ImageFont
    w, h, ROW = 426, 240, 8; ft = ImageFont.truetype(font, 20) if font else ImageFont.load_default(); pages = [shots[i:i + ROW * 2] for i in range(0, len(shots), ROW * 2)]; out = []
    for n, pg in enumerate(pages, 1):
        im = Image.new("RGB", (w * 6 + 20, (h + 26) * ((len(pg) + 1) // 2)), "#222"); d = ImageDraw.Draw(im)
        for i, (sid, a, b, _) in enumerate(pg):
            x0, y0 = (i % 2) * (w * 3 + 20), (i // 2) * (h + 26); d.text((x0 + 4, y0 + 2), f"{sid}   {a:.1f}–{b:.1f} s", fill="#fff", font=ft)
            for k, u in enumerate((0.12, 0.5, 0.88)):
                r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-ss", f"{a + (b - a) * u:.2f}", "-i", v, "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
                if len(r) == w * h * 3: im.paste(Image.frombytes("RGB", (w, h), r), (x0 + k * w, y0 + 26))
        p = os.path.join(G, f"xem_{n:02d}.jpg"); im.save(p, quality=88); out.append(p)
    return out


def items():
    out, have = [], set()
    for f in (os.path.join(KIT, "channel", "complaints.json"), os.path.join(KIT, "tools", "complaints.json")):   # the channel may overrule an item of the kit
        for it in (load(f, {}) or {}).get("items", []):
            if it["id"] not in have and it.get("how") != "off": have.add(it["id"]); out.append(it)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", required=True); ap.add_argument("--video"); ap.add_argument("--from", dest="t0", type=float, help="this file starts at T seconds of the project")
    ap.add_argument("--sheets", action="store_true"); ap.add_argument("--todo", action="store_true"); ap.add_argument("--send", action="store_true")
    ap.add_argument("--looked"); ap.add_argument("--reason"); ap.add_argument("--note"); ap.add_argument("--images")
    a = ap.parse_args(); P = a.project if os.path.isdir(a.project) else os.path.join(KIT, "projects", a.project)
    v = a.video
    if v and not os.path.exists(v) and os.path.exists(os.path.join(P, v)): v = os.path.join(P, v)
    if not v:
        c = sorted(glob.glob(os.path.join(P, "out", PRE + "*.mp4")), key=os.path.getmtime) or sorted(glob.glob(os.path.join(P, "out", "*.mp4")), key=os.path.getmtime) or [os.path.join(P, "build", "video_silent.mp4")]
        v = next((x for x in reversed(c) if os.path.exists(x) and shots_of(P, x, None, duration(x))[1]), c[-1])   # the long video before its Shorts
    if not os.path.exists(v): sys.exit(f"RESULT fail gate: no video {v}")
    G = os.path.join(P, "build", "gate"); os.makedirs(G, exist_ok=True); fp = finger(v); dur = duration(v); name = os.path.basename(v)
    ranges = load(os.path.join(G, "ranges.json"), {}); t0 = a.t0 if a.t0 is not None else ranges.get(fp)
    if a.t0 is not None: ranges[fp] = a.t0; save(os.path.join(G, "ranges.json"), ranges)
    book_p = os.path.join(G, "looked.json"); book = load(book_p, {}); mine = book.setdefault(fp, {"video": name, "looked": {}, "reason": {}})

    if a.looked or a.reason:
        note = (a.note or "").strip(); k = a.looked or a.reason
        if len(note) < 25: sys.exit("RESULT fail gate: --note must say what was seen and where (25 characters or more)")
        if a.reason and k in HARD: sys.exit(f"RESULT fail gate: {k} cannot be argued away, fix the shots")
        if a.looked:
            if k not in {i["id"] for i in items() if i["how"] == "eye"}: sys.exit("RESULT fail gate: no such eye item; --todo lists them")
            if any(x["note"] == note for j, x in mine["looked"].items() if j != k): sys.exit("RESULT fail gate: the same note was used for another item; look at each question on its own")
            pics = [q if os.path.exists(q) else os.path.join(G, q) for q in (a.images or "").split(",") if q]; snd = next((i for i in items() if i["id"] == k), {}).get("sound")
            if not snd and (not pics or any(not os.path.exists(q) or os.path.getmtime(q) < os.path.getmtime(v) - 1 for q in pics)): sys.exit("RESULT fail gate: --images must name sheets or stills made from this video (run --sheets first)")
            mine["looked"][k] = {"note": note, "images": [os.path.basename(q) for q in pics], "at": time.strftime("%Y-%m-%d %H:%M")}
        else: mine["reason"][k] = {"note": note, "at": time.strftime("%Y-%m-%d %H:%M")}
        save(book_p, book); print(f"RESULT ok gate: {k} written for {name}"); return

    shots, own = shots_of(P, v, t0, dur)
    if a.sheets:
        s = sheets(v, shots, G); print("\n".join(s)); print(f"RESULT ok gate sheets: {len(s)} -> build/gate/"); return
    open_eye = [i for i in items() if i["how"] == "eye" and i["id"] not in mine["looked"] and (own or i.get("short"))]   # a Short is a re-framed cut of the long video: only framing and text are asked again
    if a.todo:
        for i in open_eye: print(f"- {i['id']}: {i['vi']}\n    {i.get('ask', 'Lỗi này còn ở cảnh nào không?')}")
        print(f"RESULT ok gate: {len(open_eye)} eye item(s) open for {name}"); return

    red, weak = [], []
    cache_p = os.path.join(G, "picture.json"); cache = load(cache_p, {}); key = json.dumps(shots, sort_keys=True, ensure_ascii=False)
    S = cache.get("rows") if cache.get("fp") == fp and cache.get("key") == key else stillness(v, shots, dur); save(cache_p, {"fp": fp, "key": key, "rows": S})
    frozen = [s for s in S if s["vung"] < LOW or s["im"] > IM_MAX]; told = [s for s in frozen if len(str(s.get("why") or "").strip()) >= 8]
    for s in frozen:
        if s not in told: red.append(f"{s['id']} (at {s['start']:.1f} s): frozen, {s['vung']}% of the picture ever changes (needs {LOW:.0f}%), {s['im']}% of the half-seconds nothing moves")
    if not S and dur >= 3: red.append(f"nothing was measured: {len(shots)} shot(s) of shots.json fall in this file (wrong --from, or shots under 1.5 s)")   # no measure is not a pass
    final = a.send and not (t0 is not None or name.startswith("preview"))
    M = scorecard(P, v, G, fp) if a.send or dur >= 60 else None
    if M:
        sys.path.insert(0, os.path.join(KIT, "tools")); from qc_metrics import TARGETS
        for k, (lo, hi, unit, fix) in TARGETS.items():
            x = M.get(k)
            if x is None or lo <= x <= hi or (k in PACE and (dur < 60 or not own)) or (k == "loud" and (not final or x < -60)): continue
            row = f"{k}: {unit} {x:.3g}, target {lo:g} to {hi:g}. {fix}"
            if k in HARD and x > hi: red.append(row)
            elif k not in mine["reason"]: weak.append(row + f"   (or --reason {k} --note)")
    if a.send:
        inside = {s[0] for s in shots}; q = load(os.path.join(P, "build", "qc_motion.json"))
        if own:
            if q is None and "qc" not in mine["reason"]: red.append("motion QC never ran: node render.mjs --project P --qc")
            elif q and q.get("red"): red += [f"motion QC {i['shot']}: {i['msg']}" for i in q["issues"] if i["sev"] == "red" and (i["shot"] in inside or t0 is None)][:12]
        if final and own and os.path.exists(os.path.join(P, "story", "visual_beats.json")):   # the narration says it, the picture does not show it
            q = subprocess.run([sys.executable, os.path.join(KIT, "tools", "line_check.py"), "--project", P], capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONIOENCODING": "utf-8"})
            if q.returncode and "line" not in mine["reason"]: red.append("line check: " + ((q.stdout + q.stderr).strip().splitlines() or ["failed"])[-1])
        if own and os.path.exists(os.path.join(P, "story", "kiem25d.json")):   # 7.0.0 người Tiệm Ảnh Thờ 2.5D: tự bắt lỗi trên xương (references/quy-tac-nguoi-25d.md); cố ý thì ghi boQua + vi trong kiem25d.json, không cãi ở đây
            q = subprocess.run(["node", os.path.join(KIT, "tools", "kiem25d", "kiem.mjs"), P], cwd=KIT, capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
            if q.returncode: red.append("người 2.5D (kiem25d): " + (([l for l in q.stdout.splitlines() if l.startswith("RESULT")] or (q.stdout + q.stderr).strip().splitlines() or ["không chạy được"])[-1]))
        if final and own and os.path.exists(os.path.join(P, "story", "plan.txt")):   # 7.0.0 chuỗi cảnh (references/luat-chuoi-canh.md); người dùng giữ nguyên thì bấm "Có chủ ý" trong app, không cãi ở đây
            q = subprocess.run([sys.executable, os.path.join(KIT, "tools", "canh_bao.py"), "--project", P], capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
            if q.returncode: red.append("chuỗi cảnh (canh_bao): " + (([l for l in q.stdout.splitlines() if l.startswith("RESULT")] or (q.stdout + q.stderr).strip().splitlines() or ["không chạy được"])[-1]))
        if own and t0 is None and (final and dur >= 120 or os.path.exists(os.path.join(P, "story", "toan_tap.json"))):   # 5.9.0 kiểm cả tập: lặp khung, đoạn phẳng, cú giật, độ to, giọng chìm, cảnh đêm, tông, chữ (references/quy-tac-nguoi-25d.md I–L)
            q = subprocess.run([sys.executable, os.path.join(KIT, "tools", "toan_tap.py"), "--project", P, "--video", v], capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
            if q.returncode: red.append("kiểm cả tập (toan_tap): " + (([l for l in q.stdout.splitlines() if l.startswith("RESULT")] or (q.stdout + q.stderr).strip().splitlines() or ["không chạy được"])[-1]))
        if own and t0 is None:   # 16/12: phụ đề đủ lâu để đọc (0,5 s + 0,3 s mỗi chữ), học từ HyperFrames check; giọng không đổi được thì --reason phude
            q = subprocess.run([sys.executable, os.path.join(KIT, "tools", "phu_de_doc.py"), "--project", P, "--video", v], capture_output=True, text=True, encoding="utf-8", errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
            if q.returncode and "phude" not in mine["reason"]: weak.append("phụ đề (phu_de_doc): " + (([l for l in q.stdout.splitlines() if l.startswith("RESULT")] or (q.stdout + q.stderr).strip().splitlines() or ["không chạy được"])[-1]) + "   (sửa phụ đề, hoặc --reason phude --note)")
        au = load(os.path.join(P, "story", "audit.json"), {}) if own else {}; no = [k for k, x in au.items() if isinstance(x, dict) and not x.get("ok", True) and k in inside]
        if no and "audit" not in mine["reason"]: weak.append(f"audit: {len(no)} shot(s) failed the audit and were never passed again: {' '.join(no[:15])}{' …' if len(no) > 15 else ''}   (fix and re-audit; --reason audit only with the user's own words)")
        for i in open_eye: weak.append(f"not looked at yet: {i['id']}: {i['vi']}")
    ok = not red and (not a.send or not weak)
    for r in red: print("  RED  " + r)
    for w in (weak if a.send or not red else []): print("  OPEN " + w)
    for s in told: print(f"  still on purpose: {s['id']}: {s['why']}")
    save(os.path.join(G, "gate.json"), {"video": name, "fp": fp, "sent": bool(a.send and ok), "red": red, "open": weak, "at": time.strftime("%Y-%m-%d %H:%M")})
    tail = ""
    if a.send and ok and name.startswith(PRE):
        to = os.path.join(os.path.dirname(v), name[len(PRE):])
        if os.path.exists(to): os.replace(to, os.path.join(os.path.dirname(v), f"BAN_TRUOC_{time.strftime('%m%d_%H%M%S')}_" + name[len(PRE):]))
        os.replace(v, to); tail = f" -> out/{os.path.basename(to)}"
    first = (red + weak)[:1]
    if a.send: print(f"RESULT {'ok gate: may be sent' if ok else f'fail gate: DO NOT SEND, {len(red)} red, {len(weak)} open; fix them, do not report them'}{tail}{'; first: ' + first[0][:140] if first and not ok else ''}")
    else: print(f"RESULT {'ok' if ok else 'fail'} gate picture: {len(red)} red of {len(S)} shots{'; first: ' + first[0][:140] if red else ''}")
    sys.exit(0 if ok else 2)


if __name__ == "__main__":
    main()
