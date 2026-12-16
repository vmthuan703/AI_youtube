"""tools/promote.py - 2.2 after the video: what this video built for itself, and which of it should go into the plugin.

  python tools/promote.py --project projects/<slug>            the proposal: new sets, props, effects; stills to send; story/promote.md
  python tools/promote.py --project P --accept "moon base,quat nan"   record the user's yes (channel/promote_queue.json)
  python tools/promote.py --queue                              what the user accepted and is not released yet
  python tools/promote.py --released                           mark the queue released (after the plugin update)

Nothing is added anywhere without --accept, and --accept is only run after the user said yes in chat.
6.0.0: no roster roles any more (the 3D people live in engine/nguoi3d). A set, prop or effect follows
references/set-match.md -> "Adding a set" (a T.W builder + a catalogue entry), then `set_match.py --added`.
"""
import argparse, glob, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE = os.path.join(ROOT, "channel", "promote_queue.json")
WISH = os.path.join(ROOT, "channel", "set_wishlist.json")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    sys.stdout.reconfigure(encoding="utf-8")
except AttributeError:
    pass


def load(p, d):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, ValueError):
        return d


def save(p, data):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(data, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def norm(s):
    s = unicodedata.normalize("NFD", str(s).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()



def shot_uses(P):
    """shots.json: set name -> shot ids, and the role ids each shot module mentions."""
    shots = load(os.path.join(P, "story", "shots.json"), {}).get("shots", [])
    by_set = {}
    for s in shots:
        if s.get("set"):
            by_set.setdefault(s["set"], []).append(s["id"])
    src = ""
    for f in glob.glob(os.path.join(P, "scenes", "**", "*.js"), recursive=True):
        src += open(f, encoding="utf-8", errors="ignore").read()
    return shots, by_set, src


def still_for(P, ids):
    for sid in ids:
        f = sorted(glob.glob(os.path.join(P, "build", "sheets", glob.escape(sid) + "_*.jpeg")))
        if f:
            return f[0]
    return None


def other_projects(P):
    root = os.path.dirname(os.path.abspath(P))
    return [q for q in glob.glob(os.path.join(root, "*")) if os.path.isdir(q) and os.path.abspath(q) != os.path.abspath(P)]


def proposal(P):
    slug = os.path.basename(os.path.normpath(P))
    shots, by_set, src = shot_uses(P)
    rows = []
    # sets / props / effects built in this video
    sm = load(os.path.join(P, "story", "set_match.json"), {"items": []})
    wish = {norm(w["name"]): w for w in load(WISH, {"items": []})["items"]}
    kind_vi = {"sets": "set", "props": "prop", "actions": "action", "fx": "fx"}
    for it in sm.get("items", []):
        if it.get("decision") not in ("project", "plugin") or it.get("added"):
            continue
        ids = [sid for name, sids in by_set.items() if norm(name) == norm(it["name"]) or norm(it["name"]) in norm(name) for sid in sids]
        w = wish.get(norm(it["name"]), {})
        past = [v for v in w.get("videos", []) if v != slug]
        rows.append({"kind": kind_vi.get(it["kind"], it["kind"]), "name": it["name"], "what": it.get("desc", ""), "uses": len(ids), "past": past,
                     "still": still_for(P, ids)})
    for r in rows:
        score = len(r["past"]) * 2 + (1 if r["uses"] >= 3 else 0)
        r["advice"] = "nên thêm" if score >= 2 else "có thể thêm" if score == 1 else "để sau"
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project")
    ap.add_argument("--accept")
    ap.add_argument("--queue", action="store_true")
    ap.add_argument("--released", action="store_true")
    a = ap.parse_args()
    q = load(QUEUE, {"items": []})
    if a.queue or a.released:
        todo = [x for x in q["items"] if x.get("status") == "accepted"]
        for x in todo:
            if a.released:
                x["status"] = "released"
            else:
                print(f"ACCEPTED  {x['kind']:<6} {x['name']}  ({x['project']})")
        if a.released:
            save(QUEUE, q)
            print(f"released: {', '.join(x['name'] for x in todo) or 'nothing'}")
        elif not todo:
            print("nothing accepted and waiting.")
        return
    if not a.project:
        ap.error("--project is required")
    P = os.path.abspath(a.project)
    rows = proposal(P)
    if a.accept:
        names = [n.strip() for n in a.accept.split(",") if n.strip()]
        known = {norm(r["name"]): r for r in rows}
        for n in names:
            r = known.get(norm(n))
            if not r:
                sys.exit(f"'{n}' is not in this video's proposal")
            q["items"].append({"kind": r["kind"], "name": r["name"], "project": os.path.basename(P), "status": "accepted"})
        save(QUEUE, q)
        print(f"accepted: {', '.join(names)} -> channel/promote_queue.json")
        return
    if not rows:
        print("Video này không tự tạo vai, bối cảnh hay đạo cụ nào: không có gì để đề xuất.")
        return
    L = [f"# Đề xuất thêm vào plugin: {os.path.basename(P)}", "", "| Loại | Tên | Mô tả | Số cảnh dùng | Video trước cũng cần | Lời khuyên |", "|---|---|---|---|---|---|"]
    for r in sorted(rows, key=lambda r: ["nên thêm", "có thể thêm", "để sau"].index(r["advice"])):
        L.append(f"| {r['kind']} | {r['name']} | {r['what'][:60]} | {r['uses']} | {', '.join(r['past']) or '—'} | {r['advice']} |")
    L += ["", "Bạn chọn mục nào thêm vào plugin (ghi tên, cách nhau dấu phẩy), hoặc \"không\"."]
    open(os.path.join(P, "story", "promote.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(L))
    for f in sorted({r["still"] for r in rows if r["still"]}):
        print("STILL " + f)


if __name__ == "__main__":
    main()
