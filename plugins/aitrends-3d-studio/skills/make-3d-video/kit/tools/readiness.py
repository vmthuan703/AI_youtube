#!/usr/bin/env python3
"""3.0 topic readiness: read a script, find which topic packs it touches, and say what is ready (sets, costumes, creatures,
metaphors, actions, cameras, music mood, palette) and what is not in the engine yet. Runs in a second, no GPU.

  python tools/readiness.py --script scripts/my_script.txt            # short report (stdout)
  python tools/readiness.py --script s.txt --json build/readiness.json
  python tools/readiness.py --list                                     # every topic pack and its keywords
"""
import argparse, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")


def load(p):
    return json.load(open(os.path.join(ROOT, p), encoding="utf-8"))


def engine_names():
    src = ""
    for f in os.listdir(os.path.join(ROOT, "engine")):
        if f.endswith(".js"):
            src += open(os.path.join(ROOT, "engine", f), encoding="utf-8").read()
    names = set(re.findall(r"export\s+(?:async\s+)?(?:function|const)\s+(\w+)", src))
    names |= set(re.findall(r"^\s{2}(\w+): \(\)", src, re.M))            # costume / head tables
    names |= set(re.findall(r"'(\w+)'", re.search(r"CAMS3 = \[(.*?)\]", src, re.S).group(1))) if "CAMS3" in src else set()
    names |= set(re.findall(r"^\s+(\w+): \{ ?(?:skin|kid|scale|girth)", src, re.M))   # creatures / ages / builds
    cams10 = re.search(r"export const CAMS = \[(.*?)\]", src, re.S)
    if cams10:
        names |= set(re.findall(r"'(\w+)'", cams10.group(1)))
    for c in load("engine/catalog.json")["sets"]:
        names.add(c["id"])
    return names


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script")
    ap.add_argument("--json")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    packs = load("packs/topics.json")["topics"]
    if a.list:
        for k, v in packs.items():
            print(f"{k:20s} {', '.join(v['kw'][:6])}")
        return
    if not a.script:
        ap.error("--script or --list")
    text = open(a.script, encoding="utf-8").read().lower()
    have = engine_names()
    hits = []
    for k, v in packs.items():
        words = [w for w in v["kw"] if re.search(r"(?<!\w)" + re.escape(w.lower()), text)]
        if words:
            hits.append((len(words), k, words))
    hits.sort(reverse=True)
    out = {"topics": []}
    if not hits:
        print("No topic pack matches this script: build sets with set_match as usual (tools/set_match.py).")
    for n, k, words in hits[:4]:
        v = packs[k]
        need = [x.split(" ")[0].replace("T.phys.", "").replace("T.wx.", "") for f in ("sets", "costumes", "creatures", "meta", "acts", "cams") for x in v.get(f, [])]
        miss = sorted({x for x in need if x not in have})
        ready = 100 - round(100 * len(miss) / max(1, len(need)))
        out["topics"].append({"topic": k, "words": words, "ready": ready, "missing": miss, **{f: v.get(f, []) for f in ("sets", "costumes", "creatures", "meta", "acts", "cams", "music", "palette", "recipes", "look")}})
        print(f"## {k}  ({ready}% ready)  — matched: {', '.join(words)}")
        for f, lab in (("sets", "sets"), ("costumes", "costumes"), ("creatures", "creatures"), ("meta", "metaphors"), ("acts", "actions"), ("cams", "cameras")):
            if v.get(f):
                print(f"- {lab}: {', '.join(v[f])}")
        print(f"- look: {v.get('look', '-')} · music: {v.get('music', '-')} · palette: {' '.join(v.get('palette', []))}")
        for r in v.get("recipes", []):
            print(f"- recipe: {r}")
        if miss:
            print(f"- NOT in the engine yet: {', '.join(miss)}")
    top = out['topics'][0] if out['topics'] else None
    print(f"RESULT ok {len(out['topics'])} topic(s)" + (f": {top['topic']} {top['ready']}% ready" if top else ''))
    if a.json:
        os.makedirs(os.path.dirname(os.path.abspath(a.json)), exist_ok=True)
        json.dump(out, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
