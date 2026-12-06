"""tools/short_project.py — 4.4.0 make the 9:16 copy of a long project for its Shorts, and the Short specs from the script's Shorts.

  python tools/short_project.py --project projects/<slug>                 copy -> projects/<slug>-short (9:16, 1080p, caption style E)
  python tools/short_project.py --project projects/<slug> --refresh       copy scenes/ story/shots.json timeline/ again (keeps the -short config and specs)

The copy shares nothing with the long project at render time: fix vertical framing in projects/<slug>-short/scenes only.
Spec files go to projects/<slug>-short/story/short1.json … (format: references/shorts.md); `pipeline.py final` renders every one of
them right after the long video's mix, in the same background run. Check each hook card on a still first (user rule: stills before video).
Ends with RESULT ok|fail.
"""
import argparse, json, os, shutil, sys
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--refresh", action="store_true")
a = ap.parse_args()
P = a.project.rstrip("/\\"); S = P + "-short"
if not os.path.isdir(P): print(f"RESULT fail short_project: no {P}"); sys.exit(1)
os.makedirs(S, exist_ok=True)
SKIP = {"build", "out"}
for name in os.listdir(P):
    if name in SKIP: continue
    src, dst = os.path.join(P, name), os.path.join(S, name)
    if a.refresh and name in ("config.json", "audio", "input"): continue
    if os.path.isdir(src):
        if a.refresh and name == "story":   # keep the Short specs and the -short STATE; refresh only the shots
            shutil.copy2(os.path.join(src, "shots.json"), os.path.join(dst, "shots.json")); continue
        shutil.copytree(src, dst, dirs_exist_ok=True)
    elif name == "config.json" and os.path.exists(dst) and not a.refresh:
        continue
    else:
        shutil.copy2(src, dst)
cp = os.path.join(S, "config.json"); cfg = json.load(open(cp, encoding="utf-8-sig"))
if cfg.get("aspect") != "9:16":
    cfg.update(aspect="9:16", resolution="1080p", captions=True, captionStyle={"hi": "#7cf06a", "max": 3, "y": 1660})   # style E (me-doa-1, user 06/12)
    cfg.pop("export", None)
    json.dump(cfg, open(cp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
specs = sorted(f for f in os.listdir(os.path.join(S, "story")) if f.startswith("short") and f.endswith(".json"))
print(f"RESULT ok short_project: {S} (9:16 1080p, captions E), {len(specs)} spec(s){': ' + ', '.join(specs) if specs else ' — write story/short1.json … from the script'}")
