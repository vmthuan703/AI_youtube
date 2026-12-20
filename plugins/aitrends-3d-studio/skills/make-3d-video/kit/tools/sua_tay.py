"""tools/sua_tay.py — 7.0.0: giữ những gì người dùng tự chỉnh trong app Bàn dựng (điểm cắt, âm lượng, tiếng, nhạc) khi plan_shots.py tạo lại shots.json.

App ghi mỗi lần chỉnh vào story/sua_tay.jsonl: {"luc", "mo", "phep": [{"tep": "shots", "duong": ["shots", "#s012", "start"], "cu", "moi"}]}. "hoàn tác: …" là cùng phép đó đi ngược.
ap_dung() chạy lại các phép trên shots.json vừa tạo. Chỗ nào giá trị gốc không còn như lúc người dùng chỉnh (kế hoạch đã đổi chính chỗ đó) thì là LỆCH:
plan_shots.py dừng, không ghi gì, và nêu từng chỗ. Hỏi người dùng rồi mới chạy lại với --bo-tay s012.start,s031.amb (bỏ phần chỉnh tay đó, giữ theo kế hoạch mới).
"""
import copy, json, os, time

RONG = object()
def bang(a, b): return abs(a - b) < .006 if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) else a == b
def buoc(o, k):
    if isinstance(k, str) and k.startswith("#"): return next((x for x in o if x.get("id") == k[1:]), None) if isinstance(o, list) else None
    if isinstance(o, list): return o[k] if isinstance(k, int) and k < len(o) else None
    return o.get(k) if isinstance(o, dict) else None
def lay(o, d):
    for k in d: o = buoc(o, k)
    return o
def dat(o, d, v):
    for k in d[:-1]:
        n = buoc(o, k)
        if n is None:
            if not isinstance(o, dict): return
            n = o[k] = {}
        o = n
    if v is None:
        if isinstance(o, dict): o.pop(d[-1], None)
    else: o[d[-1]] = v


def khoa(d): return f"{d[1][1:]}.{d[2]}" if d[0] == "shots" and len(d) > 2 else ".".join(map(str, d[:2]))   # s012.start · s012.amb · music.0


def ap_dung(J, P, bo=()):
    """→ (J mới, số chỗ giữ lại, [mô tả chỗ lệch]). bo: các khoá người dùng đồng ý bỏ; ghi lại vào sua_tay.jsonl để lần sau không hỏi nữa."""
    f = os.path.join(P, "story", "sua_tay.jsonl")
    if not os.path.exists(f): return J, 0, []
    dong = [json.loads(l) for l in open(f, encoding="utf-8-sig") if l.strip()]; bo = set(bo)
    if bo: dong.append({"luc": time.strftime("%Y-%m-%dT%H:%M:%S"), "mo": "bỏ chỉnh tay, theo kế hoạch mới: " + ", ".join(sorted(bo)), "phep": [], "bo": sorted(bo)})
    nhom, dinh = {}, {}   # khoá → [(đường, cũ, mới, mô tả)]
    for x in dong:
        for k in x.get("bo", []): nhom.pop(k, None)
        ng = str(x.get("mo", "")).startswith("hoàn tác"); ks = []
        for p in x.get("phep", []):
            if p.get("tep") != "shots": continue
            k = khoa(p["duong"]); ks.append(k); a, b = p.get("cu"), p.get("moi"); nhom.setdefault(k, []).append((p["duong"], b, a, x["mo"]) if ng else (p["duong"], a, b, x["mo"]))
        if x.get("phep") and len(ks) == 2 and {k.split(".")[-1] for k in ks} == {"start", "end"}: dinh[ks[0]], dinh[ks[1]] = ks[1], ks[0]   # một điểm cắt = hai khoá, giữ hoặc bỏ cùng nhau
    ra, n, lech = copy.deepcopy(J), 0, {}
    for k, ds in nhom.items():
        thu = copy.deepcopy(ra); hong = None
        for d, cu, moi, mo in ds:
            co = lay(thu, d)
            if not bang(co, cu): hong = (d, co, cu, mo); break
            dat(thu, d, moi)
        if hong:
            cuoi = {json.dumps(d): (d, moi) for d, _, moi, _ in ds}   # kế hoạch đã chép sẵn phần chỉnh tay vào plan.txt: đúng rồi, không cần làm gì
            if all(bang(lay(ra, d), v) for d, v in cuoi.values()): continue
            if lay(ra, ds[0][0][:2]) is None: lech[k] = f"{k}: cảnh không còn trong kế hoạch (người dùng đã {ds[-1][3]})"
            else: lech[k] = f"{k}: người dùng đã {ds[-1][3]}, nhưng kế hoạch mới đổi {'.'.join(str(q) for q in hong[0][1:])} từ {hong[2]} thành {hong[1]}"
            continue
        if thu != ra: n += 1
        ra = thu
    for a, b in dinh.items():
        if a in lech and b not in lech and b in nhom: lech[b] = f"{b}: nửa kia của điểm cắt {a}"
    S = ra.get("shots", [])
    for x, y in zip(S, S[1:]):
        if abs(x["end"] - y["start"]) > .006 and not any(k.startswith((x["id"] + ".end", y["id"] + ".start")) for k in lech): lech[f"{y['id']}.start"] = f"{y['id']}.start: điểm cắt {x['id']}|{y['id']} hở {y['start'] - x['end']:+.2f} s sau khi giữ chỉnh tay"
        if y["end"] - y["start"] < .3: lech.setdefault(f"{y['id']}.start", f"{y['id']}.start: cảnh còn {y['end'] - y['start']:.2f} s sau khi giữ chỉnh tay")
    if not lech and bo: open(f, "a", encoding="utf-8").write(json.dumps(dong[-1], ensure_ascii=False) + "\n")
    return (J if lech else ra), (0 if lech else n), list(lech.values())
