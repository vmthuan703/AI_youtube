"""tools/token_report.py — 3.6.0 tokens a video really used, from the Claude Code transcripts on this computer.

  python tools/token_report.py --slug <slug>       per session (main + agents) -> projects/<slug>/story/token_report.md
  python tools/token_report.py --now               context of the session that wrote last (over 200k: hand over to a new session)
Counts every API call once (message id). A session counts when it names the project often, so a session shared with other work is
counted whole: the figures are an upper bound.
"""
import argparse, glob, json, os, sys
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--slug"); ap.add_argument("--now", action="store_true"); ap.add_argument("--min", type=int, default=25); a = ap.parse_args()
R = os.path.join(os.path.expanduser("~"), ".claude", "projects")


def calls(f):
    S = {}
    for l in open(f, encoding="utf-8", errors="replace"):
        if '"usage"' not in l: continue
        try: m = json.loads(l)["message"]; u = m["usage"]; S[m["id"]] = (u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0), u.get("output_tokens", 0), m.get("model", ""))
        except Exception: pass
    return S


F = sorted(glob.glob(os.path.join(R, "*", "*.jsonl")), key=os.path.getmtime)
if a.now:
    S = list(calls(F[-1]).values()) if F else []; c = S[-1][0] if S else 0
    print(f"RESULT {'fail' if c > 200000 else 'ok'} context {c / 1e3:.0f}k tokens in the last session" + (": write STATE.md and hand over" if c > 200000 else "")); sys.exit()
if not a.slug: ap.error("--slug or --now")
rows, tot = [], 0
for f in F:
    if open(f, encoding="utf-8", errors="replace").read().count(a.slug) < a.min: continue
    S = calls(f); B = {}
    for g in glob.glob(f[:-6] + "/**/*.jsonl", recursive=True): B.update(calls(g))
    m, s = (sum(v[0] + v[1] for v in x.values()) / 1e6 for x in (S, B)); tot += m + s
    rows.append(f"| {os.path.basename(f)[:8]} | {m:.1f} | {len(S)} | {max([v[0] for v in S.values()] or [0]) / 1e3:.0f}k | {s:.1f} | {', '.join(sorted({v[2] for v in list(S.values()) + list(B.values()) if v[2].startswith('claude')}))} |")
md = f"# Token: {a.slug}\n\n| Phiên | Chính (M) | Lượt | Ngữ cảnh lớn nhất | Agent (M) | Model |\n|---|---|---|---|---|---|\n" + "\n".join(rows) + f"\n\nTổng (cận trên): {tot:.1f}M\n"
d = os.path.join("projects", a.slug, "story")
if os.path.isdir(d): open(os.path.join(d, "token_report.md"), "w", encoding="utf-8").write(md)
print(md + f"RESULT ok tokens {a.slug}: {tot:.1f}M in {len(rows)} session(s)")
