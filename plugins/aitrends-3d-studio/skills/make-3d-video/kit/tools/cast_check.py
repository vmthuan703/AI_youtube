"""tools/cast_check.py - every character in a project's scenes/cast.js must come from the channel roster (/channel/cast.js).

  python tools/cast_check.py --project projects/my-video

A character passes when it is a roster role, a role of this video in scenes/roles_new.js (2.2), or a roster role with a few changes: `{ ...BESTIE, speaker: 'LILY' }`, `BRO_2`, `[...STUDENTS]`,
or a list whose items all start from a roster role. An outfit written from scratch (`{ top: 'hoodie', color: … }`) fails: pick the nearest role
(references/engine-api/characters.md, Role roster; a second or third girl is CLASSMATE_2 / CLASSMATE_3, background kids are STUDENTS) and change one colour or the hair.
Exit code 1 when something fails.
"""
import argparse, os, re, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # 4.3.0: accented names never crash a cp1252 console

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); a = ap.parse_args()
roster_src = open(os.path.join(ROOT, "channel", "cast.js"), encoding="utf-8").read()
ROSTER = set(re.findall(r"^export const (\w+)\s*=", roster_src, re.M)) - {"ROLES"}
# 2.2: scenes/roles_new.js holds the roles this video added (export const ASTRONAUT = { ...WORKER, ... };  // role: astronaut).
# Each must spread a roster role first; the cast may then use them like roster roles. tools/promote.py offers them to the roster.
PROJECT_ROLES, bad_new = set(), []
rn = os.path.join(a.project, "scenes", "roles_new.js")
if os.path.exists(rn):
    rsrc = re.sub(r"//[^\n]*", "", open(rn, encoding="utf-8").read())
    rimp = {n.strip().partition(" as ")[2].strip() or n.strip().partition(" as ")[0].strip(): n.strip().partition(" as ")[0].strip()
            for names, frm in re.findall(r"import\s*\{([^}]*)\}\s*from\s*'([^']+)'", rsrc) if frm == "/channel/cast.js" for n in names.split(",") if n.strip()}
    for m in re.finditer(r"^export const (\w+)\s*=\s*\{\s*\.\.\.\s*(\w+)", rsrc, re.M):
        (PROJECT_ROLES.add(m.group(1)) if rimp.get(m.group(2)) in ROSTER else bad_new.append(m.group(1)))
    for n in re.findall(r"^export const (\w+)", rsrc, re.M):
        if n not in PROJECT_ROLES and n not in bad_new: bad_new.append(n)
    for n in bad_new: print(f"FAIL  {n:<14} roles_new.js: start the role from a roster role imported from /channel/cast.js ({{ ...WORKER, ... }})")
src = open(os.path.join(a.project, "scenes", "cast.js"), encoding="utf-8").read()
src = re.sub(r"//[^\n]*", "", src)
imp = {}
for names, frm in re.findall(r"import\s*\{([^}]*)\}\s*from\s*'([^']+)'", src):
    for n in names.split(","):
        n = n.strip()
        if not n: continue
        orig, _, alias = n.partition(" as ")
        imp[(alias or orig).strip()] = (orig.strip(), frm)
local = {}
for m in re.finditer(r"^export const (\w+)\s*=\s*", src, re.M):
    i = m.end(); depth = 0; j = i
    while j < len(src):
        c = src[j]
        if c in "{[(": depth += 1
        elif c in "}])": depth -= 1
        elif c == ";" and depth == 0: break
        j += 1
    local[m.group(1)] = src[i:j].strip()

def base_ok(expr, seen=()):
    expr = expr.strip()
    if re.fullmatch(r"\w+", expr):
        if expr in imp:
            orig, frm = imp[expr]
            if frm.endswith("roles_new.js"): return orig in PROJECT_ROLES   # 2.2: a role this video defined from a roster base
            return frm == "/channel/cast.js" and orig in ROSTER
        if expr in local and expr not in seen: return base_ok(local[expr], seen + (expr,))
        return False
    m = re.match(r"\{\s*\.\.\.\s*(\w+)", expr)
    if m: return base_ok(m.group(1), seen)
    if expr.startswith("["):
        items = split_top(expr[1:-1]); return bool(items) and all(base_ok(re.sub(r"^\.\.\.", "", it.strip()), seen) for it in items if it.strip())
    return False

def split_top(s):
    out, depth, cur = [], 0, ""
    for c in s:
        if c in "{[(": depth += 1
        if c in "}])": depth -= 1
        if c == "," and depth == 0: out.append(cur); cur = ""
        else: cur += c
    if cur.strip(): out.append(cur)
    return out

bad = 0
for name, expr in local.items():
    ok = base_ok(expr)
    if not ok: bad += 1
    print(f"{'PASS' if ok else 'FAIL'}  {name:<14} {expr[:70].replace(chr(10), ' ')}")
# 4.7.0 (me-doa-2: Tèo and the kid looked alike, two Tí versions had different hair): two characters of one video that share hair style, top and a near hair colour
# are warned as look-alikes; give one a different hair style, a head item (hat, scarf, glasses) or a clearly different top colour.
def _props(expr, seen=()):
    d = {}
    m = re.match(r"\{\s*\.\.\.\s*(\w+)", expr.strip())
    if m:
        b = m.group(1)
        if b in local and b not in seen: d.update(_props(local[b], seen + (b,)))
        elif b in imp and imp[b][1] == "/channel/cast.js":
            mm = re.search(r"^export const %s\s*=\s*(\{.*?\});" % re.escape(imp[b][0]), roster_src, re.M | re.S)
            if mm: d.update(_props(mm.group(1), seen + (b,)))
    for k in ("hair", "hairColor", "top", "color", "head", "glasses", "scale"):
        mm = re.search(r"\b%s:\s*('([^']*)'|[\d.]+)" % k, re.sub(r"^\{\s*\.\.\.\s*\w+", "", expr.strip()))
        if mm: d[k] = (mm.group(2) if mm.group(2) is not None else mm.group(1))
    return d
def _col(h):
    try: h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    except Exception: return None
_pr = {n: _props(e) for n, e in local.items() if not e.lstrip().startswith("[")}
_names = sorted(_pr); look_alikes = []
for i, x in enumerate(_names):
    for y in _names[i + 1:]:
        A, B = _pr[x], _pr[y]
        if not A.get("hair") or A.get("hair") != B.get("hair") or A.get("top") != B.get("top"): continue
        if A.get("head") != B.get("head") or A.get("glasses") != B.get("glasses"): continue
        ca, cb = _col(A.get("hairColor", "")), _col(B.get("hairColor", ""))
        if ca and cb and sum(abs(p - q) for p, q in zip(ca, cb)) > 90: continue
        if abs(float(A.get("scale", 1)) - float(B.get("scale", 1))) >= 0.15: continue
        look_alikes.append((x, y))
for x, y in look_alikes: print(f"WARN  {x} and {y} look alike (same hair style, top and nearly the same hair colour, no head item, same size): change one hair style, add a hat/scarf/glasses, or a clearly different top colour")
print(f"{len(local) - bad}/{len(local)} characters come from the roster." + ("" if not bad else "  Dress the FAIL ones from a roster role (references/engine-api/characters.md, Role roster)."))
if PROJECT_ROLES: print(f"{len(PROJECT_ROLES)} project role(s) from roles_new.js: {', '.join(sorted(PROJECT_ROLES))} (promote.py offers them to the roster after the video)")
sys.exit(1 if bad or bad_new else 0)
