"""tools/keep_library.py — 3.6.0 keep a video's reusable code before its project is cleaned up (tidy_project.py calls it).

  python tools/keep_library.py --project projects/<slug>
Copies the text files (scenes/, story/, scripts of this video; no audio, pictures or renders) to library/<slug>/ and lists what they
define in library/INDEX.md. Grep that index before building a shot, set, role or helper again. A library is for reading and reuse:
nothing enters the plugin without the user's yes (tools/promote.py).
"""
import argparse, glob, os, re, shutil, sys
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def keep(P):
    P = os.path.abspath(P); slug = os.path.basename(P.rstrip("\\/")); L = os.path.join(ROOT, "library", slug); n = 0; defs = []
    for sub in ("scenes", "story", "config.json"):
        src = os.path.join(P, sub)
        for f in ([src] if os.path.isfile(src) else glob.glob(src + "/**/*", recursive=True)):
            if not os.path.isfile(f) or os.path.splitext(f)[1].lower() not in (".js", ".json", ".py", ".md", ".txt") or os.path.getsize(f) > 1.5e6: continue
            rel = os.path.relpath(f, P); d = os.path.join(L, rel); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(f, d); n += 1
            if f.endswith(".js"):
                names = re.findall(r"export (?:async )?(?:function|const|class)\s+(\w+)", open(f, encoding="utf-8", errors="replace").read())
                if names: defs.append(f"- `library/{slug}/{rel.replace(os.sep, '/')}`: {', '.join(names)}")
    if not n: return 0
    ip = os.path.join(ROOT, "library", "INDEX.md"); t = open(ip, encoding="utf-8").read() if os.path.exists(ip) else "# Kho mã của các video đã làm\n"
    t = re.sub(rf"(?ms)^## {re.escape(slug)}\n.*?(?=^## |\Z)", "", t).rstrip() + f"\n\n## {slug}\n" + "\n".join(defs) + "\n"
    open(ip, "w", encoding="utf-8").write(t); return n


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); a = ap.parse_args()
    if not os.path.isdir(a.project): print("RESULT fail no such project"); sys.exit(1)
    print(f"RESULT ok library: {keep(a.project)} file(s) kept -> library/INDEX.md")
