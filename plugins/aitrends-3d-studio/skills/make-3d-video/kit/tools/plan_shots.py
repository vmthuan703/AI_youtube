"""tools/plan_shots.py — 3.6.0 the shot plan in one short text file, every shot anchored to the words said over it.

  python tools/plan_shots.py --project projects/<slug>            story/plan.txt -> story/shots.json + story/visual_beats.json
  python tools/plan_shots.py --project projects/<slug> --show 12  words 12.0 s to 24.0 s (to write anchors)

story/plan.txt, one line per shot, in order (fields split by " | "; # starts a comment line):
    s001 | Đồng hồ reo | bedroom26vn | insert | A | bàn tay đập đồng hồ | who=HERO do=grab props=đồng hồ sfx=tick@.2
    s002 | nhưng hôm nay ~ bạn | bedroom26vn | closeup | K | HERO nhận ra có điều lạ | who=HERO in=flash
  id | anchor (first words said; "before ~ anchor" when the words repeat) | place | camera | tier | what the viewer sees | options
  tier: A hand-made, B template, K key shot (hook, climax, the one or two emotional peaks: built by the strongest model)
  options: who= do= props= face= hands= (comma lists: what MUST be seen; 4.1.0 face= mếu,khóc to,cười rạng rỡ,mắt rưng… hands= 3 ngón,like,đập tay,nhún vai…)
           sfx=name@sec[:gain],... in=type[:dur] hold=0 none (no physical beat) look= weather=
  4.1.0: 17-21 shots/min (over 22 fails unless --pace-ok); template share target 70% (soft, only where the template shows the whole beat)
  "@ key=value ..." sets what follows: look=, weather=, music=mood:intensity (a new section starts here), amb=name[:gain] (amb=off)
Keys a shot already has in shots.json (qcIgnore, shows, tpl ...) are kept. Ends with RESULT ok|fail.
"""
import argparse, json, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--show", type=float); ap.add_argument("--lead", type=float, default=.12)
ap.add_argument("--max-template", type=float, default=85); ap.add_argument("--template-target", type=float, default=70)
ap.add_argument("--pace-ok", action="store_true", help="4.1.0: allow more than 22 shots/min (the user asked for fast cuts)"); a = ap.parse_args(); P = a.project
norm = lambda w: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", w).lower())
load = lambda p: json.load(open(p, encoding="utf-8-sig"))
wj = load(os.path.join(P, "timeline", "words.json")); WJ = wj.get("words", wj) if isinstance(wj, dict) else wj
txt = lambda w: w.get("word") or w.get("w") or ""
t_ = lambda w: w.get("start", w.get("s"))
if a.show is not None:
    print(" ".join(f"[{t_(w):.1f}]{txt(w)}" if i % 8 == 0 else txt(w) for i, w in enumerate(w for w in WJ if a.show <= t_(w) < a.show + 12))); sys.exit()
W = [norm(txt(w)) for w in WJ]; cfg = load(os.path.join(P, "config.json")); DUR = max(cfg.get("duration") or 0, WJ[-1].get("end", 0))
err, warn, rows, state, music, amb = [], [], [], {}, [], None


def opts(s):
    return dict((k, v.strip()) for k, v in re.findall(r"(\w+)=(.*?)(?=\s+\w+=|$)", s))


for n, l in enumerate(open(os.path.join(P, "story", "plan.txt"), encoding="utf-8-sig"), 1):
    l = l.strip()
    if not l or l.startswith("#"): continue
    if l.startswith("@"):
        o = opts(l[1:].strip())
        if "music" in o: state["_music"] = o.pop("music")
        state.update(o); continue
    f = [x.strip() for x in l.split(" | ")]
    if len(f) < 6: err.append(f"line {n}: needs 6 fields, has {len(f)}"); continue
    tier = f[4].upper()
    if tier not in ("A", "B", "K"): err.append(f"line {n} {f[0]}: tier must be A, B or K"); continue
    o7 = f[6] if len(f) > 6 else ""; none = bool(re.search(r"(^|\s)none(\s|$)", o7)); o = opts(re.sub(r"(^|\s)none(?=\s|$)", " ", o7).strip())
    rows.append(dict(id=f[0], anchor=f[1], place=f[2], camera=f[3], tier=tier, scene=f[5], o=o, none=none, st={k: v for k, v in state.items() if k != "_music"}, music=state.pop("_music", None)))
ids = [r["id"] for r in rows]
for i in sorted({i for i in ids if ids.count(i) > 1}): err.append(f"duplicate id {i}")
pos = 0
for r in rows:
    lead, anc = ([norm(x) for x in p.split() if norm(x)] for p in (r["anchor"].split("~") if "~" in r["anchor"] else ("", r["anchor"])))
    q = lead + anc; hit = next((i for i in range(pos, len(W) - len(q) + 1) if W[i:i + len(q)] == q), None) if q else None
    if hit is None: err.append(f"{r['id']}: anchor \"{r['anchor']}\" not found after: ...{' '.join(W[max(0, pos - 2):pos + 8])}"); r["w"] = None; continue
    r["w"] = hit + len(lead); pos = r["w"] + 1
if err or not rows:
    for e in err[:15]: print("  " + e)
    print(f"RESULT fail plan: {len(err) or 'no shots in plan.txt'} problem(s)"); sys.exit(1)
sp = os.path.join(P, "story", "shots.json"); J = load(sp) if os.path.exists(sp) else {}; old = {s["id"]: s for s in J.get("shots", [])}
T = [max(0.0, round(t_(WJ[r["w"]]) - a.lead, 3)) for r in rows]; T[0] = 0.0; shots, beats, M = [], {}, []
spl = lambda v: [x.strip() for x in v.split(",") if x.strip()]
for k, r in enumerate(rows):
    e = T[k + 1] if k + 1 < len(rows) else DUR; wi = rows[k + 1]["w"] if k + 1 < len(rows) else len(WJ)
    keep = {x: v for x, v in old.get(r["id"], {}).items() if x in ("qcIgnore", "qcChecked", "shows", "qcSubject", "counters")}
    s = dict(id=r["id"], start=T[k], end=round(e, 3), line=" ".join(txt(w) for w in WJ[r["w"]:wi]), scene=r["scene"], set=r["place"], place=r["place"], camera=r["camera"], tier=r["tier"], **keep)
    o = {**r["st"], **r["o"]}
    for x in ("look", "weather"):
        if o.get(x) and o[x] != "off": s[x] = o[x]
    if o.get("amb") and o["amb"] != "off": nm, _, g = o["amb"].partition(":"); s["amb"] = dict(name=nm, gain=float(g or -26))
    if o.get("sfx"):
        s["sfx"] = []
        for x in spl(o["sfx"]): nm, _, at = x.partition("@"); at, _, g = at.partition(":"); s["sfx"].append(dict(at=float(at or .1), name=nm, gain=float(g or -10)))
    if o.get("in"): nm, _, d = o["in"].partition(":"); s["in"] = dict(type=nm, dur=float(d or .3))
    if o.get("hold") == "0": s["handheld"] = 0
    shots.append(s); beats[s["id"]] = dict(none=True) if r["none"] else dict(who=spl(o.get("who", "")), do=spl(o.get("do", "")), props=spl(o.get("props", "")), face=spl(o.get("face", "")), hands=spl(o.get("hands", "")), place=r["place"], must=r["scene"])
    if r["music"]: mo, _, v = r["music"].partition(":"); M.append(dict(start=s["start"], mood=mo, intensity=float(v or .5)))
for i, m in enumerate(M): m["end"] = M[i + 1]["start"] if i + 1 < len(M) else DUR
if M: M[0]["start"] = 0.0
J.update(title=J.get("title") or cfg.get("title"), duration=DUR, shots=shots); J.update(music=M) if M else None
D = [s["end"] - s["start"] for s in shots]; pm = len(shots) / DUR * 60; n = len(shots); b = [s for s in shots if s["tier"] == "B"]; share = 100 * len(b) / n
if min(D) < .45: warn.append("too short: " + " ".join(s["id"] for s, d in zip(shots, D) if d < .45))
if max(D) > 5: warn.append("over 5 s: " + " ".join(s["id"] for s, d in zip(shots, D) if d > 5))
if not 16 <= pm <= 30: warn.append(f"{pm:.1f} shots/min (17-21 is the norm)")
if len({s.get("look") for s in shots if s.get("look")}) < 3: warn.append("fewer than 3 different looks")
if not M: warn.append("no music sections (@ music=mood:intensity)")
if any(not (v.get("none") or v["who"] or v["props"] or v["do"]) for v in beats.values()): warn.append("no who/do/props: " + " ".join(k for k, v in beats.items() if not (v.get("none") or v["who"] or v["props"] or v["do"])))
hook = [s["id"] for s in b if s["start"] < 10]; bad = []
if hook: bad.append("template shots in the 10 s hook: " + " ".join(hook))
# 4.1.0: 22+ shots/min costs ~25% more building, audit and render and the scorecard flags it (con_tu_tuong_lai: 24.4/min, 212 shots)
# 4.1.0: the subscribe gag covers the bottom-right corner: put it on a wide shot with no face (it sat on faces in con_tu_tuong_lai)
G = cfg.get("subscribeGag") or {}
if G.get("enabled"):
    at, gd = float(G.get("at", 90)), float(G.get("dur", 5)); under = [x for x in shots if x["start"] < at + gd and x["end"] > at]
    if any(x["tier"] == "K" or not re.search(r"wide|establish|aerial|drone", str(x.get("camera", "")), re.I) for x in under):
        alt = [x for x in shots if 60 <= x["start"] <= 150 and x["tier"] != "K" and re.search(r"wide|establish|aerial|drone", str(x.get("camera", "")), re.I) and x["end"] - x["start"] >= min(gd, 3)]
        warn.append(f"subscribe gag at {at:.0f} s is over a close or key shot" + (f": set config subscribeGag.at to {alt[0]['start']:.1f} ({alt[0]['id']}, {alt[0]['camera']})" if alt else ": no wide shot between 1:00 and 2:30"))
if pm > 22 and not a.pace_ok: bad.append(f"{pm:.1f} shots/min: merge shots to 17-21 (about {round(19 * DUR / 60)} shots); words stay as they are (--pace-ok if the user wants fast cuts)")
# 4.1.0: template target 70% is soft: a template only where the shot still shows its beat (who/do/props/face/hands); K always hand-made
if share < a.template_target: warn.append(f"template share {share:.0f}% (target {a.template_target:.0f}%: make a routine shot B when a template shows its whole beat)")
if share > a.max_template: bad.append(f"{share:.0f}% template shots (max {a.max_template:.0f}%)")
if not any(s["tier"] == "K" for s in shots): bad.append("no K shot: mark the hook, the climax and the emotional peak")
for d, p in ((J, sp), (beats, os.path.join(P, "story", "visual_beats.json"))): json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for w in bad + warn: print("  " + w)
print(f"RESULT {'fail' if bad else 'ok'} plan: {n} shots, {pm:.1f}/min, median {sorted(D)[n // 2]:.2f} s, A {sum(s['tier'] == 'A' for s in shots)} B {len(b)} ({share:.0f}%) K {sum(s['tier'] == 'K' for s in shots)}, {len(M)} music sections, {len(warn)} warning(s)")
sys.exit(2 if bad else 0)
