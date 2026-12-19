"""tools/assess.py — 3.6.0 judge every asset a script needs (step 2.2b) and remember the answer for the next videos.

set_match only compares words. Here every place, prop, action, effect, character, costume and expression of story/needs.json gets a
VERDICT written by Claude, and a Vietnamese video refuses foreign or wrong-period assets by itself (an internet café never becomes an
American diner). What is learned (rejected assets, researched details, finished builds) goes to channel/vn_book.json; the next video
starts from it. engine/vn_book.json is the shipped part of the same book.

  python tools/assess.py --project P               the table to judge: candidates, what the book already knows, the questions
  python tools/assess.py --project P --from F      read verdicts (default story/verdicts.json), check them, write story/assets.json + .md
  python tools/assess.py --project P --check       exit 1 while an item has no good verdict       (pipeline.py plan runs it)
  python tools/assess.py --project P --done "quán net=build/stills/net.png" --by quanNet90        a build was looked at and is right
  python tools/assess.py --project P --built       exit 1 while a redo/new item is not done       (pipeline.py audit and qc run it)
  python tools/assess.py --reject "quán net=dinerUS" --why "quán ăn kiểu Mỹ"       never offer it again (also after user feedback)
  python tools/assess.py --project P --learn       put this video's research and builds into the book (pipeline.py final runs it)
  python tools/assess.py --book [name]             what the book knows

verdicts.json: {"<item name>": {"verdict": "use|redo|new", "id": "<catalogue id or ROLE; use / redo only>", "why": "<one sentence>",
  "vn": "yes|neutral", "era": "2004", "seen": "<still looked at>",        use: places (and any asset whose country is not Vietnam)
  "details": ["..."], "refs": ["https://..."]}}                          redo / new places: 5+ concrete details, a source IN VIETNAM
A place in another country: "where": "Ai Cập" in needs.json lifts the Vietnam rule for that item. Period: "era" per item or for the file.
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import set_match as SM
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
ROOT = SM.ROOT
KINDS = {"places": "Bối cảnh", "characters": "Nhân vật", "costumes": "Trang phục", "actions": "Động tác", "faces": "Biểu cảm", "props": "Đạo cụ", "fx": "Hiệu ứng"}
CAT = {"places": "sets", "props": "props", "actions": "actions", "fx": "fx"}
QUESTIONS = """Trả lời cho từng món trước khi ghi verdict:
 1 nghĩa: đúng thứ câu thoại nói chưa?   2 Việt Nam: người Việt nhìn có nhận ra ngay không, có chi tiết nước ngoài không?
 3 thời kỳ: đồ vật, biển chữ, trang phục có đúng năm của câu chuyện không?   4 đẹp: có thua bối cảnh Blender không?
 5 diễn: đủ chỗ đứng, ngồi, đặt máy quay, đồ để tay cầm không?
 Sai 1, 2 hoặc 3 → không dùng (new). Chỉ sai 4 hoặc 5 → redo. Bối cảnh Việt mới: tìm mẫu thật trên mạng, ghi 5+ chi tiết và nguồn."""


# Vietnamese pages that do not end in .vn
VN_HOSTS = ("vnexpress.net", "dantri.com", "zingnews", "znews", "baomoi.com", "kenh14", "vietnamnet", "vietcetera.com/vn", "vietbao", "24h.com", "redsvn.net", "flickr.com/photos/13476480@N07")


def foreign_ref(x):
    """A sample has to be a thing in Vietnam: a Vietnamese page, or "url | where in Vietnam, year" read from its own caption."""
    u, _, proof = str(x).partition("|"); host = u.split("//")[-1].split("/")[0].lower()
    if host.endswith(".vn") or any(h in u for h in VN_HOSTS): return False
    p = f" {SM.norm(proof)} "
    return not any(f" {w} " in p for w in ("viet nam", "vietnam", "ha noi", "hanoi", "sai gon", "saigon", "tp hcm", "tphcm", "ho chi minh", "hue", "da nang", "hai phong", "can tho"))


def book():
    b = SM.load_json(os.path.join(ROOT, "engine", "vn_book.json"), {})
    for k, v in SM.load_json(os.path.join(ROOT, "channel", "vn_book.json"), {}).items():
        o = b.setdefault(k, {}); o.update({x: y for x, y in v.items() if x != "reject"})
        o["reject"] = {**o.get("reject", {}), **v.get("reject", {})}
    return b


def book_for(name, b=None, kind=None):
    """The entry whose name or alias is this thing (whole words, accents kept: 'quán net' is not 'quán phở')."""
    n = f" {SM.low(name)} "; best = None
    for k, v in (b or book()).items():
        if kind and v.get("kind") and v["kind"] != kind: continue
        for a in [k] + v.get("aliases", []):
            if f" {SM.low(a)} " in n and (best is None or len(a) > best[0]): best = (len(a), k, v)
    return (best[1], best[2]) if best else (None, {})


def book_write(name, kind=None, **kw):
    p = os.path.join(ROOT, "channel", "vn_book.json"); d = SM.load_json(p, {})
    key = book_for(name, kind=kind)[0] or SM.low(name)
    e = d.setdefault(key, {})
    if kind: e["kind"] = kind
    for k, v in kw.items():
        if k == "reject": e.setdefault("reject", {}).update(v)
        elif v: e[k] = v
    e["date"] = SM.today(); SM.save_json(p, d); return key


def sub(P, f): return os.path.join(P, "story", f)
def is_vn(P): return SM.vn_project(P)


def vai_co_san():
    """The people the kit has (engine/nguoi25d/vai): id -> (speaker, names, what they look like, scar)."""
    import nang_luc
    return {k: v for k, v in nang_luc.Capability.NGUOI25D.items() if os.path.exists(os.path.join(ROOT, "engine", "nguoi25d", "vai", k + ".json"))}


def items(P):
    needs = SM.load_json(sub(P, "needs.json"), None)
    if needs is None: sys.exit("RESULT fail story/needs.json is missing (step 2.1)")
    cat = SM.catalog(); b = book(); out = []
    for key in KINDS:
        for n in needs.get(key, []):
            it = dict(kind=key, name=n["name"], quote=n.get("quote", ""), uses=n.get("uses", 1), era=n.get("era") or needs.get("era", ""), where=n.get("where", ""), cand=[])
            it["vn"] = is_vn(P) and SM.home_place(n)
            bk, e = book_for(n["name"], b, key); it["book"] = bk; it["reject"] = e.get("reject", {})
            if key in CAT:
                st, best, alts = SM.match_need(n, CAT[key], cat, vn=it["vn"], reject=it["reject"])
                it["cand"] = list(dict.fromkeys(([e["use"]] if e.get("use") and SM.find(cat, e["use"]) else []) + ([best["id"]] if best else []) + [a["id"] for a in alts]))[:3]
            if key == "characters":   # 7.0.0: the built-in people (engine/nguoi25d) that answer to this name
                w = f" {SM.low(n['name'])} "; it["cand"] = list(dict.fromkeys(i for _, i in sorted((-len(c), i) for i, (_, cs, _, _) in vai_co_san().items() for c in cs if f" {SM.low(c)} " in w)))[:3]
            out.append(it)
    return out, cat


def problems(it, v, cat, P):
    """What is wrong with this verdict (empty = good)."""
    bad = []; kind = it["kind"]; vd = v.get("verdict")
    if vd not in ("use", "redo", "new"): return ["verdict phải là use, redo hoặc new"]
    if len(v.get("why", "")) < 12: bad.append("why quá ngắn")
    e = SM.find(cat, v.get("id")) if kind in CAT and v.get("id") else None
    if vd == "use" and kind in CAT:
        if not e: bad.append(f"id '{v.get('id')}' không có trong kho")
        elif v["id"] in it["reject"]: bad.append(f"{v['id']} đã bị loại: {it['reject'][v['id']]}")
        elif it["vn"] and SM.country(e) == "us": bad.append(f"{v['id']} là của Mỹ, video Việt không dùng")
    if it["vn"] and v.get("vn") not in ("yes", "neutral"): bad.append("chưa trả lời vn: yes / neutral")
    if it["vn"] and kind == "places":
        if vd == "use":
            if v.get("vn") != "yes" and not (e and SM.country(e) == "any"): bad.append("bối cảnh dùng ngay phải là vn: yes")
            s = v.get("seen", "")
            if not s or not any(os.path.exists(os.path.join(r, s)) for r in (P, ROOT, "")): bad.append("chưa xem ảnh (seen: đường dẫn ảnh, node render.mjs --catalog <id>)")
        else:
            bk = book().get(it["book"] or "", {})
            if len(v.get("details") or bk.get("details", [])) < 5: bad.append("cần 5 chi tiết Việt Nam trở lên (details)")
            rs = v.get("refs") or bk.get("refs", [])
            if not any(str(r).startswith("http") for r in rs): bad.append("cần nguồn mẫu thật (refs)")
    if it["vn"]:
        out = [str(r) for r in v.get("refs", []) if foreign_ref(r)]
        if out: bad.append("mẫu không phải ở Việt Nam: " + ", ".join(out) + " (trang Việt, hoặc ghi 'url | nơi chụp ở Việt Nam, năm' theo chú thích của trang)")
    if it["vn"] and kind in ("places", "costumes") and not (v.get("era") or it["era"]): bad.append("chưa ghi thời kỳ (era)")
    if kind == "characters" and vd == "use" and not v.get("id"): bad.append("thiếu vai (id)")
    if kind == "characters" and vd == "use" and v.get("id") and v["id"] not in vai_co_san(): bad.append(f"không có vai '{v['id']}' (có: {', '.join(vai_co_san())}); vai mới thì verdict new, quy-tac-nguoi-25d.md mục E")
    return bad


def write_md(P, its, A):
    ic = {"use": "✅ dùng", "redo": "🔧 làm lại", "new": "🆕 làm mới"}; L = ["# Đánh giá tài nguyên", "", "| Món | Kết luận | Vì sao | Cách làm |", "|---|---|---|---|"]
    for it in sorted(its, key=lambda i: (A.get(i["name"], {}).get("verdict") == "use", -i["uses"])):
        v = A.get(it["name"])
        if not v: L.append(f"| {it['name']} | ❓ | chưa đánh giá | |"); continue
        how = f"`{v['id']}`" if v.get("id") else ""
        if v["verdict"] != "use": how += " " + "; ".join((v.get("details") or [])[:4])
        L.append(f"| {KINDS[it['kind']]}: {it['name']} | {ic[v['verdict']]}{' ✓' if v.get('done') else ''} | {v.get('why', '')} | {how.strip()} |")
    open(sub(P, "assets.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project"); ap.add_argument("--from", dest="src", nargs="?", const=""); ap.add_argument("--check", action="store_true"); ap.add_argument("--built", action="store_true")
    ap.add_argument("--done", action="append", default=[]); ap.add_argument("--by"); ap.add_argument("--reject", action="append", default=[]); ap.add_argument("--why", default="")
    ap.add_argument("--learn", action="store_true"); ap.add_argument("--book", nargs="?", const="")
    a = ap.parse_args()
    if a.book is not None:
        b = book()
        for k, v in ({k: v for k, v in [book_for(a.book, b)] if k} if a.book else b).items(): print(k, json.dumps(v, ensure_ascii=False))
        return
    for r in a.reject:
        n, _, i = r.partition("=")
        if not a.why or not i: sys.exit("--reject \"name=id\" --why \"...\"")
        print("book:", book_write(n.strip(), reject={i.strip(): a.why}), "loại", i.strip())
    if not a.project:
        if a.reject: return
        ap.error("--project is required")
    P = os.path.abspath(a.project)
    if not os.path.exists(sub(P, "needs.json")):   # made before 3.6.0
        print("RESULT ok assess: no needs.json, skipped"); return
    its, cat = items(P); ap_ = sub(P, "assets.json"); A = SM.load_json(ap_, {}); code = 0
    if a.src is not None:
        new = SM.load_json(a.src or sub(P, "verdicts.json"), None)
        if new is None: sys.exit("RESULT fail cannot read the verdicts file")
        for n, v in new.items():
            it = next((i for i in its if SM.norm(i["name"]) == SM.norm(n)), None)
            if not it: print(f"LẠ   {n}: không có trong needs.json"); code = 1; continue
            bad = problems(it, v, cat, P)
            if bad: print(f"SAI  {it['name']}: " + "; ".join(bad)); code = 1; A.pop(it["name"], None); continue
            same = A.get(it["name"], {}); A[it["name"]] = {**({"done": same["done"], "by": same.get("by")} if same.get("done") and same.get("verdict") == v["verdict"] else {}), **v, "kind": it["kind"]}
        SM.save_json(ap_, A)
        # the set match follows the verdicts, so every later gate sees one answer
        dec = [f"{i['name']}=" + (f"use:{A[i['name']]['id']}" if A[i["name"]]["verdict"] == "use" else "project") for i in its if i["kind"] in CAT and i["name"] in A]
        if dec and os.path.exists(sub(P, "set_match.json")): SM.decide(P, dec, cat)
    for d in a.done:
        n, _, f = d.partition("="); n = n.strip(); k = next((x for x in A if SM.norm(x) == SM.norm(n)), None); f = f.strip()
        if not k: sys.exit(f"RESULT fail no verdict for '{n}'")
        if not any(os.path.exists(os.path.join(r, f)) for r in (P, ROOT, "")) or not f: sys.exit(f"RESULT fail still not found: {f}")
        A[k]["done"] = f; A[k]["by"] = a.by or A[k].get("by") or ""; SM.save_json(ap_, A)
    if a.learn:
        n = 0
        for it in its:
            v = A.get(it["name"])
            if not v or not it["vn"] or it["kind"] not in CAT or v["verdict"] == "use": continue
            # a replaced asset is a lesson: the next video must not start from it again
            rej = {v["id"]: v["why"]} if v["verdict"] == "new" and v.get("id") else {}
            if v.get("done") or rej or v.get("details"):
                book_write(it["name"], kind=it["kind"], reject=rej, details=v.get("details"), refs=v.get("refs"), era=v.get("era") or it["era"], built=v.get("by") if v.get("done") else None, where=f"library/{os.path.basename(P)}" if v.get("done") else None); n += 1
        print(f"RESULT ok assess: {n} item(s) learned into channel/vn_book.json"); return
    write_md(P, its, A)
    todo = [i for i in its if i["name"] not in A or problems(i, A[i["name"]], cat, P)]
    if a.built:
        left = [i["name"] for i in its if A.get(i["name"], {}).get("verdict") in ("redo", "new") and not A[i["name"]].get("done")]
        if todo or left: print(f"RESULT fail assess: chưa dựng xong {len(left)}: {', '.join(left[:12])}" + (f"; chưa đánh giá {len(todo)}" if todo else "")); sys.exit(2)
        print("RESULT ok assess: mọi món đã dựng và đã xem ảnh"); return
    if a.check:
        if todo: print(f"RESULT fail assess: {len(todo)} món chưa có kết luận đúng: {', '.join(i['name'] for i in todo[:12])}"); sys.exit(2)
        print(f"RESULT ok assess: {len(its)} món; làm mới/làm lại {sum(1 for v in A.values() if v['verdict'] != 'use')}"); return
    if todo:
        print(QUESTIONS)
        for i in todo:
            cs = ", ".join(f"{c} = {SM.find(cat, c).get('vi', '')} [{SM.country(SM.find(cat, c))}]" if i["kind"] in CAT else (f"{c} = {vai_co_san()[c][2]}" if c in vai_co_san() else c) for c in i["cand"]) or "không có → new"
            print(f"- {KINDS[i['kind']]}: {i['name']} ×{i['uses']}{' · ' + str(i['era']) if i['era'] else ''}{' · ' + i['where'] if i['where'] else ''} — ứng viên: {cs}")
            if i["book"]:
                e = book()[i["book"]]; print("    sổ: " + "; ".join(x for x in [f"dùng {e['use']}" if e.get("use") else "", f"đã loại {', '.join(e['reject'])}" if e.get("reject") else "", f"mẫu: {'; '.join(e['details'][:8])}" if e.get("details") else "", f"đã dựng: {e['built']} ({e.get('where', '')})" if e.get("built") else ""] if x))
    print(f"RESULT {'fail' if code else 'ok'} assess: {len(its) - len(todo)}/{len(its)} món có kết luận → story/assets.md"); sys.exit(code)


if __name__ == "__main__":
    main()
