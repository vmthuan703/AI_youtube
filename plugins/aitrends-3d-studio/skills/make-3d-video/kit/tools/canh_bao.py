"""tools/canh_bao.py — 7.0.0: kiểm CHUỖI CẢNH theo references/luat-chuoi-canh.md (C1, C4, C5, C6, C7, C8, C10, C12–C17) và ghi story/canh_bao.json cho app Bàn dựng.

  python tools/canh_bao.py --project P                 kiểm hết, ghi tệp, in từng dòng; thoát 2 khi còn mục CHẶN bản cuối
  python tools/canh_bao.py --project P --luat C7,C8    vẫn kiểm và ghi hết, nhưng chỉ in và chỉ chặn theo các luật này
  python tools/canh_bao.py --project P --ke-hoach      lúc lập kế hoạch: chỉ C1, C7, C8, C10, C12, C14–C17 và không đo màu hình (pipeline.py plan tự chạy)
  python tools/canh_bao.py --project P --chu-y C4-s052 --loi "nguyên văn lời người dùng"    người dùng nói TRONG CHAT là giữ nguyên (không mở app)

Đọc: shots.json (gio, giu, trao, vat do plan_shots.py ghi), visual_beats.json, story/audit/*.json, story/gop_y.json, build_voice/<tập>/soat_giong.json,
     build/kiem25d.json (miệng, do tools/kiem25d đo), ảnh mới nhất của từng cảnh (build/ban_dung/truc_tiep) hoặc video đã dựng.
Ghi: story/canh_bao.json  [{id, luat, muc: do|vang, canh, tu, den, noi, ct, trang: moi|coY, chan}]   chan = phải xong mới được dựng bản cuối
     id không dựa vào giây: C4-s052 · C1-<dòng kịch bản>-<thứ tự chữ>[l] · C1-vai-A+B
Người dùng bấm "Có chủ ý" trong app → story/canh_bao_chu_y.json: mục đó thành coY, không chặn, và phần giọng được chép sang giong_chu_y.json cho soat_giong.py.
Claude không tự quyết "có chủ ý": chỉ dùng --chu-y khi người dùng đã nói, và chép đúng lời họ.
"""
import argparse, codecs, concurrent.futures, glob, json, os, re, subprocess, sys, time, unicodedata
import giat as GI
import tieng_that as TT
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GIO = {"sang": "sáng", "trua": "trưa", "chieuxe": "chiều xế", "tatnang": "tắt nắng", "dem": "đêm"}
TOI = {"chiều xế", "tắt nắng", "đêm"}       # những giờ không được trắng như trưa
TRANG_VANG, TRANG_DO = 0.10, 0.28           # phần khung trắng lạnh (sáng > 0,72 và không ngả ấm). Tập 3: s149 chiều xế 0,345 bị chê; cận mặt nhân vật da tái cao nhất 0,25
SANG_VANG, SANG_DO, DEN_DO = 0.28, 0.34, 0.14   # C13 phim kinh dị: độ sáng giữa (median) tối đa; phần sáng nhất 5% phải trên DEN_DO, không thì điện thoại chỉ thấy đen
DOC_VANG = (3.45, 4.3)                      # C15: tiếng/giây trong câu của người kể. Phim bị chê chậm 3,33 (tiếng/phút 137); mức người dùng chọn 24/12/2026: 3,75
PHU_VANG = 20                               # C17: tiếng phụ mỗi phút. Phim bị chê không đáng sợ: 2,5; đoạn thử được duyệt: 67
DAY_CHAM = 0.60                             # C10: đẩy chậm + đứng yên tối đa (tập 3: 91%)
LOAI = {"physics": "cơ thể và vật lý", "prop": "đồ vật", "action": "động tác", "light": "ánh sáng", "camera": "máy quay", "framing": "khung hình", "face": "nét mặt", "set": "bối cảnh",
        "continuity": "nối cảnh", "style": "phong cách", "text": "chữ", "role": "nhân vật", "place": "địa điểm"}


def np_pt(X):
    import numpy as np
    return np.percentile(X @ [.2126, .7152, .0722], [50, 95])


def _cp1252(e): return (e.object[e.start:e.end].decode("cp1252", "replace"), e.end)
codecs.register_error("cp1252_bu", _cp1252)   # một agent ghi "chõng" bằng cp1252 giữa tệp UTF-8 (me-doa-3 chunk_03_m04): đọc được, không mất cả tệp


def doc_json(f, d=None):
    try: b = open(f, "rb").read()
    except OSError: return d
    try: return json.loads(b.decode("utf-8-sig", "cp1252_bu"))
    except ValueError: return d


def mt(f):
    try: return os.path.getmtime(f)
    except OSError: return 0.0


def ghi(f, o):
    t = f"{f}.{os.getpid()}.tmp"; open(t, "w", encoding="utf-8").write(json.dumps(o, ensure_ascii=False, indent=1))
    for i in range(20):   # Windows: app có thể đang mở tệp
        try: os.replace(t, f); return
        except PermissionError: time.sleep(.05)
    os.replace(t, f)


gon = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", str(s).lower().replace("đ", "d")).encode("ascii", "ignore").decode())
def gio_chuan(s):
    """'chiều xế' | 'chieu_xe' | 'trưa>chiều xế' → danh sách giờ chuẩn; None khi có chữ lạ"""
    r = [GIO.get(gon(x)) for x in str(s).split(">")]; return None if None in r else r


def vai_khop(noi, vai):
    """tên người nói trong lời (ĐỨA KIA) với tên vai trong kế hoạch (kia, dua_kia, me_bun)"""
    a, b = gon(noi), gon(vai); return bool(a and b) and (a == b or a.endswith(b) or gon(str(vai).split("_")[0]) == a)


def audit_cuoi(P):
    """lần soát SAU đè lần trước, theo giờ ghi tệp (không theo tên tệp) → {id: (kết quả, giờ)}"""
    r = {}
    for f in sorted(glob.glob(os.path.join(P, "story", "audit", "*.json")), key=mt):
        d = doc_json(f)
        if d is None: print(f"  tệp soát hỏng, không đọc được: {os.path.basename(f)}"); continue
        for k, v in d.items():
            if isinstance(v, dict) and isinstance(v.get("ok"), bool): r[k] = (v, mt(f))
    return r


class Kiem:
    def __init__(s, P, do_hinh=True):
        s.P, s.ra, s.chua, s.do_hinh = P, [], [], do_hinh; J = doc_json(os.path.join(P, "story", "shots.json")) or {}
        s.J, s.S = J, J.get("shots", []); s.B = doc_json(os.path.join(P, "story", "visual_beats.json"), {}) or {}
        s.L = doc_json(os.path.join(P, "timeline", "lines.json"), []) or []; w = doc_json(os.path.join(P, "timeline", "words.json"), []) or []; s.W = w.get("words", []) if isinstance(w, dict) else w
        s.V = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(P))), "build_voice", os.path.basename(os.path.abspath(P)))
        s.kinh_di = bool((doc_json(os.path.join(P, "config.json"), {}) or {}).get("kinhDi")); s.ma = {}
        for f in glob.glob(os.path.join(P, "scenes", "**", "*.js"), recursive=True):
            t = open(f, encoding="utf-8", errors="replace").read(); m = [(x.start(), x.group(2)) for x in re.finditer(r"""(?:registerShot|\b\w+)\(\s*(['"])([\w-]+)\1""", t)]; ids = {x["id"] for x in s.S}; m = [x for x in m if x[1] in ids]
            for i, (a, k) in enumerate(m):
                if mt(f) >= s.ma.get(k, (0,))[0]: s.ma[k] = (mt(f), t[a:m[i + 1][0] if i + 1 < len(m) else len(t)])

    def them(s, luat, duoi, muc, noi, x=None, chan=False, **k):
        e = {"id": f"{luat}-{duoi}", "luat": luat, "muc": muc}
        if x: e.update(canh=x["id"], tu=round(x["start"], 2), den=round(x["end"], 2))
        e.update({a: b for a, b in k.items() if b is not None}); e.update(noi=noi, trang="moi", chan=bool(chan)); s.ra.append(e)

    ky_uc = staticmethod(lambda x: x.get("look") == "flashback")

    # ---------- C1 giọng ----------
    def c1(s):
        f = os.path.join(s.V, "soat_giong.json"); g = doc_json(f)
        if g is None:
            if os.path.exists(os.path.join(s.V, "own_voice_report.json")): s.them("C1", "chua-soat", "do", "Giọng tự thu chưa qua cổng: chạy soat_giong.py", chan=True)
            return
        if mt(os.path.join(s.V, "voiceover.wav")) > mt(f) + 2: s.them("C1", "chua-soat", "do", "Giọng đã đổi sau lần soát: chạy lại soat_giong.py", chan=True)
        ten = {"nghi-doc-lap": "Nghi đọc lặp", "lang-thua": "Lặng thừa", "vai-giong-nhau": "Hai vai nghe giống nhau"}
        for x in g.get("do", []):
            if x.get("vai"): k = "vai-" + "+".join(sorted(x["vai"]))
            else:   # giống idGiong của app (D:/tools/ban-dung/canh_bao.mjs)
                giua = x["tu"] + .01; i = next((i for i, d in enumerate(s.L) if d["start"] <= giua < d["end"]), None)
                if i is None: i = next((i for i in range(len(s.L) - 1, -1, -1) if s.L[i]["start"] <= giua), None)
                if i is None: k = f"0-{x['tu']:g}"
                else:
                    d = s.L[i]; n = sum(d["start"] - .05 <= w["start"] < d["end"] and w["start"] <= giua for w in s.W); k = f"{d.get('line', i + 1)}-{n}{'l' if x['loai'] == 'lang-thua' else ''}"
            c = next((c for c in s.S if x.get("tu") is not None and c["start"] <= x["tu"] < c["end"]), None)
            s.them("C1", k, "do", f"{ten.get(x['loai'], x['loai'])}: {x['noi']}", chan=True, canh=c and c["id"], tu=x.get("tu"), den=x.get("den"), vai=x.get("vai"))

    # ---------- C4 soát lại ----------
    def c4(s):
        A = audit_cuoi(s.P)
        if not A: s.chua.append("C4 (chưa có lần soát nào)")
        for x in s.S:
            if x["id"] not in A or A[x["id"]][0]["ok"]: continue
            v, luc = A[x["id"]]; sua = s.ma.get(x["id"], (0,))[0] > luc; ds = [p for p in v.get("problems") or [] if isinstance(p, dict)]; kieu = ", ".join(dict.fromkeys(LOAI.get(p.get("kind"), str(p.get("kind"))) for p in ds))
            s.them("C4", x["id"], "vang" if sua else "do", ("Chưa đạt lần soát trước, tệp có sửa sau đó, chưa soát lại" if sua else "Soát chưa đạt, tệp chưa sửa") + (f": {kieu}" if kieu else ""), x, True, ct="\n".join(p["what"] for p in ds if p.get("what")) or None)

    # ---------- C5 câu hỏi và góp ý còn chờ (app có mục riêng, ở đây chỉ chặn) ----------
    def c5(s):
        ds = (doc_json(os.path.join(s.P, "story", "gop_y.json"), {}) or {}).get("ds", [])
        return [f"câu hỏi #{g.get('so')} {g.get('canh') or ''} chưa có câu trả lời" for g in ds if g.get("tt") == "hoi"] + [f"góp ý #{g.get('so')} {g.get('canh') or ''} chưa xử lý" for g in ds if g.get("gui") and g.get("tt") in ("moi", "molai")]

    # ---------- C6 miệng ----------
    def c6(s):
        noi = {}
        for w in s.W:
            v = w.get("speaker") or "NARRATOR"
            if v.upper() == "NARRATOR": continue
            for x in s.S:
                if min(w["end"], x["end"]) - max(w["start"], x["start"]) > .05 and any(vai_khop(v, k) for k in (s.B.get(x["id"]) or {}).get("who", [])): noi.setdefault(x["id"], (x, set()))[1].add(v)
        for x in s.S if noi else []:   # tập 3, s113: người kể đang nói mà miệng bà Tư vẫn chạy theo số gõ tay
            t = x["id"] not in noi and re.search(r"\b(noiMieng|noiTu)\(", s.ma.get(x["id"], (0, ""))[1])
            if t: s.them("C6", x["id"], "vang", f"Miệng chạy theo số gõ tay {t.group(1)}() trong lúc không có lời của người trong cảnh", x)
        if not noi: return
        D = (doc_json(os.path.join(s.P, "build", "kiem25d.json"), {}) or {}).get("out", {}); chua = []
        for k, (x, v) in noi.items():
            tay = re.search(r"\b(noiMieng|noiTu)\(", s.ma.get(k, (0, ""))[1]); d = D.get(k)
            if tay: s.them("C6", k, "do", f"{', '.join(sorted(v))} nói mà miệng gõ tay bằng {tay.group(1)}(): dùng MAU.mieng(info.globalT, '<VAI>')", x, True); continue
            if not d or d.get("luc", 0) / 1000 < s.ma.get(k, (0,))[0]: chua.append(k); continue
            for e in d.get("loi", []):
                if e["loai"] == "mieng-khep": s.them("C6", k, "do" if e["muc"] == "ĐỎ" else "vang", e["noi"], x, e["muc"] == "ĐỎ")
        if chua: s.them("C6", "chua-do", "do", f"{len(chua)} cảnh thoại chưa đo miệng, hoặc đã sửa sau lần đo: node tools/kiem25d/kiem.mjs <dự án> --canh {','.join(chua[:6])}{'…' if len(chua) > 6 else ''}", chan=True, ct=" ".join(chua))

    # ---------- C7 giờ trong ngày ----------
    def c7(s):
        thieu = [x["id"] for x in s.S if not x.get("gio")]
        if thieu: s.them("C7", "thieu", "do", f"{len(thieu)}/{len(s.S)} cảnh chưa ghi giờ trong ngày (plan.txt: @ gio=trưa)", chan=True, ct=" ".join(thieu))
        co = [(x, gio_chuan(x["gio"]) or []) for x in s.S if x.get("gio")]
        for x, g in co:
            k = x.get("look") or ""
            if not g or s.ky_uc(x): continue
            if (k in ("night", "rainNight", "dusk", "goldenHour") and g[0] in ("trưa",)) or (k in ("clearDay",) and g[-1] in ("tắt nắng", "đêm")): s.them("C7", f"{x['id']}-look", "do", f"Ghi giờ {x['gio']} mà ánh sáng đặt look={k}", x, True)
        for a, b, c in zip(co, co[1:], co[2:]):
            if a[1][-1:] == c[1][:1] != b[1][:1] and b[1] and a[0]["place"] == b[0]["place"] == c[0]["place"] and not s.ky_uc(b[0]): s.them("C7", f"{b[0]['id']}-nhay", "vang", f"Giờ nhảy {a[0]['gio']} → {b[0]['gio']} → {c[0]['gio']} ở cùng một chỗ", b[0])
        if not s.do_hinh: return
        can = [x for x, g in co if g and g[0] in TOI and not s.ky_uc(x)]; do = s.trang_lanh(can); mu = [x["id"] for x in can if x["id"] not in do]
        for x in can:
            p = do.get(x["id"], 0)
            if p >= TRANG_VANG: s.them("C7", x["id"], "do" if p >= TRANG_DO else "vang", f"Giờ là {x['gio']} mà {p * 100:.0f}% khung trắng lạnh như giữa trưa (ô sáng, trời, nước hoặc mặt người chưa ngả màu)", x, p >= TRANG_DO)
        if mu: s.chua.append(f"C7 màu hình {len(mu)} cảnh (chưa có ảnh mới hơn tệp cảnh)")

    # ---------- C13 phim kinh dị: mọi khung đều tối (người dùng 23/12/2026) ----------
    def c13(s):
        if not s.kinh_di or not s.do_hinh: return
        do = s.trang_lanh(s.S, lambda X: tuple(float(v) for v in np_pt(X)))
        for x in s.S:
            if x["id"] not in do: continue
            g, d = do[x["id"]]
            if g >= SANG_VANG: s.them("C13", x["id"] + "-sang", "do" if g >= SANG_DO else "vang", f"Khung quá sáng cho phim kinh dị: độ sáng giữa {g:.2f} (tối đa {SANG_VANG:.2f}). Ban ngày cũng là trời chì, màu xỉn", x, g >= SANG_DO)
            elif d < DEN_DO: s.them("C13", x["id"] + "-den", "do", f"Khung đen đặc: chỗ sáng nhất chỉ {d:.2f}, điện thoại không đọc được. Thêm một nguồn sáng có lý do (đèn dầu, khe cửa)", x, True)
        mu = len(s.S) - len(do)
        if mu: s.chua.append(f"C13 độ sáng {mu} cảnh (chưa có ảnh mới hơn tệp cảnh)")

    # ---------- C14–C17 bài học đoạn thử được duyệt 24/12/2026 (phim kinh dị) ----------
    def c14(s):
        """tiếng máy tạo: có bản thu thật thay được thì chặn, chưa có thì nhắc"""
        if not s.kinh_di: return
        kho, d = TT.that(), {}
        for x in s.S:
            for t in [f.get("name") for f in x.get("sfx") or []] + [(x.get("amb") or {}).get("name")]:
                if t and not TT.la_that(t, kho): d.setdefault(t, []).append(x)
        for t, xs in d.items():
            m = TT.THAY.get(t); s.them("C14", t, "do" if m in kho else "vang", f"Tiếng máy tạo {t} ở {len(xs)} cảnh ({', '.join(x['id'] for x in xs[:6])}{'…' if len(xs) > 6 else ''}): " + (f"đổi sang bản thu thật {m}" if m in kho else "chưa có bản thu thật thay; tìm bản CC0, hỏi người dùng trước khi tải, hoặc bỏ tiếng này"), xs[0], m in kho)

    def c15(s):
        """tốc độ đọc của người kể, tính trong câu (chữ cách nhau dưới 0,45 giây)"""
        if not s.kinh_di: return
        W = [w for w in s.W if (w.get("speaker") or "NARRATOR").upper() == "NARRATOR"]; t = sum(w["end"] - w["start"] for w in W) + sum(g for a, b in zip(W, W[1:]) if 0 < (g := b["start"] - a["end"]) < .45)
        if len(W) < 40 or t <= 0: return s.chua.append("C15 (dưới 40 chữ của người kể)") if s.W else None
        v = len(W) / t
        if v < DOC_VANG[0]: s.them("C15", "cham", "vang", f"Người kể đọc chậm: {v:.2f} tiếng/giây trong câu (nên {DOC_VANG[0]:.2f} trở lên). Chạy tools/nhanh_giong.py, gửi bảng mức cho người dùng chọn, làm TRƯỚC khi lập kế hoạch cảnh")
        elif v > DOC_VANG[1]: s.them("C15", "nhanh", "vang", f"Người kể đọc nhanh: {v:.2f} tiếng/giây trong câu (tối đa {DOC_VANG[1]:.1f}), nghe dồn")

    def c16(s):
        """lời của nhân vật mà người kể đọc hộ"""
        if not s.kinh_di: return
        f = os.path.join(s.P, "input", "script.txt"); kb = open(f, encoding="utf-8", errors="replace").read() if os.path.exists(f) else ""
        thoai = [gon(q) for q in re.findall(r"[“\"]([^“”\"\n]+)[”\"]", kb) if len(q.split()) >= 2]   # lines.json đã bỏ dấu ngoặc kép, nên so với kịch bản gốc
        for i, l in enumerate(s.L):
            g = gon(l.get("text", ""))
            if (l.get("speaker") or "NARRATOR").upper() != "NARRATOR" or len(g) < 5 or not any(q in g or (g in q and len(l["text"].split()) >= 2) for q in thoai): continue
            x = next((x for x in s.S if x["start"] <= l["start"] + .05 < x["end"]), None); s.them("C16", str(l.get("line", i + 1)), "vang", f"Câu thoại của nhân vật do người kể đọc: “{l['text'][:70]}”. Để chính nhân vật nói, hoặc hỏi người dùng nếu cố ý", x)

    def c17(s):
        """tiếng phụ và nền"""
        if not s.kinh_di or not s.S: return
        phut = (s.S[-1]["end"] - s.S[0]["start"]) / 60; n = sum(len(x.get("sfx") or []) for x in s.S); khong = [x["id"] for x in s.S if not x.get("amb") and not x.get("hush")]
        if phut > .5 and n / phut < PHU_VANG: s.them("C17", "phu", "vang", f"Chỉ {n / phut:.0f} tiếng phụ mỗi phút (nên {PHU_VANG} trở lên; đoạn thử được duyệt có 67): bước chân, vải, gỗ, hơi thở theo đúng động tác")
        if khong: s.them("C17", "nen", "vang", f"{len(khong)} cảnh không có tiếng nền ({', '.join(khong[:8])}{'…' if len(khong) > 8 else ''}): nền phải liền từ đầu tới cuối")

    def trang_lanh(s, ds, tinh=None):
        """phần khung sáng > 0,72 và không ngả ấm (R−B < 0,14), theo ảnh mới nhất của cảnh"""
        if not ds: return {}
        import numpy as np
        dai = s.S[-1]["end"]; video = None
        for v in sorted([*glob.glob(os.path.join(s.P, "out", "*.mp4")), os.path.join(s.P, "build", "video_silent.mp4")], key=mt, reverse=True):
            if not mt(v): continue
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True).stdout.strip()
            if r and abs(float(r) - dai) < 1.5: video = v; break
        def mot(x):
            j = os.path.join(s.P, "build", "ban_dung", "truc_tiep", re.sub(r"[^\w-]", "_", x["id"]) + ".jpg"); sua = s.ma.get(x["id"], (0,))[0]
            if mt(j) >= max(sua, mt(video) if video else 0) and mt(j): vao = ["-i", j]
            elif video and mt(video) >= sua: vao = ["-ss", f"{(x['start'] + x['end']) / 2:.2f}", "-i", video]
            else: return None
            b = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", *vao, "-frames:v", "1", "-vf", "crop=iw:ih*0.76:0:ih*0.12,scale=96:54:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
            if len(b) != 96 * 54 * 3: return None
            X = np.frombuffer(b, np.uint8).reshape(-1, 3) / 255
            if tinh: return tinh(X)
            return float(((X @ [.2126, .7152, .0722] > .72) & (X[:, 0] - X[:, 2] < .14)).mean())
        with concurrent.futures.ThreadPoolExecutor(4) as ex: return {x["id"]: p for x, p in zip(ds, ex.map(mot, ds)) if p is not None}

    # ---------- C8 vật ở tay ai ----------
    def c8(s):
        V = s.J.get("vat") or []
        if not V: s.them("C8", "chua-co-so", "vang", "Chưa khai vật nào trong sổ (plan.txt: @ vat=rau/mồng tơi:me, rồi giu= và trao= ở từng cảnh)"); return
        tay = {v["ten"][0]: (v["ai"], "đầu phim") for v in V}
        for x in s.S:
            if s.ky_uc(x): continue
            b = s.B.get(x["id"]) or {}; chu = " ".join([*b.get("props", []), *b.get("do", []), *b.get("hands", []), re.split(r"Góc:", x.get("scene", ""))[0]]).lower()
            for v in V:
                t = v["ten"][0]; ai, tu = tay[t]; giu, trao = (x.get("giu") or {}).get(t), (x.get("trao") or {}).get(t); k = f"{x['id']}-{gon(t)}"
                if giu and gon(giu) != gon(ai) and not (trao and gon(trao) == gon(giu)): s.them("C8", k, "do", f"\"{t}\" đang ở {ai} (từ {tu}) mà cảnh này ở {giu}: chưa có cảnh trao", x, True)
                elif trao and gon(trao) == gon(ai): s.them("C8", k, "do", f"Trao \"{t}\" cho {trao}, nhưng {trao} đã giữ từ {tu}", x, True)
                elif not giu and not trao and b.get("who") and any(re.search(rf"(?<!\w){re.escape(a.lower())}(?!\w)", chu) for a in v["ten"]): s.them("C8", k, "do", f"Cảnh có người và có \"{t}\" mà chưa ghi ai đang giữ (giu={t}:<ai>; sổ đang ghi {ai})", x, True)
                if trao: tay[t] = (trao, x["id"])

    # ---------- C10 máy quay ----------
    def c10(s):
        def cham(x):
            g = x.get("scene", "").split("Góc:"); t = g[1].lower() if len(g) > 1 else ""
            if t: return bool(re.search(r"đẩy( rất)? chậm|đứng yên", t))
            return x["cam"] != "vong" if x.get("cam") else None
        r = [(x, cham(x)) for x in s.S]; co = [c for _, c in r if c is not None]
        if len(co) < max(5, len(r) * .5): s.chua.append(f"C10 (chỉ {len(co)}/{len(r)} cảnh ghi góc máy)"); return
        p = sum(co) / len(co); dai, d = [], []
        for x, c in [*r, (None, False)]:
            if c: d.append(x["id"])
            else:
                if len(d) >= 8: dai.append(d)
                d = []
        if p > DAY_CHAM: s.them("C10", "tap", "vang", f"{sum(co)}/{len(co)} cảnh ({p * 100:.0f}%) là đẩy chậm hoặc đứng yên, mức nên có là {DAY_CHAM * 100:.0f}%", ct="\n".join(f"{d[0]} đến {d[-1]}: {len(d)} cảnh liền" for d in sorted(dai, key=len, reverse=True)[:8]) or None)

    # ---------- C12 cú giật (7.3.0) ----------
    def c12(s):
        that = [(i, x) for i, x in enumerate(s.S) if GI.kieu(x) in GI.THAT]
        tim = lambda v, chu: bool(re.search(r"(?<!\w)" + re.escape(v) + r"(?!\w)", unicodedata.normalize("NFC", str(chu)).lower()))
        for i, x in enumerate(s.S):
            k = GI.kieu(x)
            if not k: continue
            t0 = GI.gio(x)[0]; sau = s.S[i + 1] if i + 1 < len(s.S) else None
            if k in GI.THAT or k == "nen":
                so = [unicodedata.normalize("NFC", v) for v in x["scare"].get("so", [])]
                if not so: s.them("C12", x["id"] + "-so", "vang", f"Cú giật {x['id']} chưa ghi so=<vật gây sợ> nên không kiểm được có lộ trước không", x)
                elif not x["scare"].get("gieo"):
                    lo = [y["id"] for y in s.S[:i] if y["end"] > t0 - 12 and any(tim(v, y.get("scene", "") + " " + " ".join(map(str, (s.B.get(y["id"]) or {}).get("props", []) + (s.B.get(y["id"]) or {}).get("who", [])))) for v in so)]
                    if lo: s.them("C12", x["id"] + "-lo", "do", f"Lộ trước: {', '.join(so)} đã có trong {', '.join(lo)}, trong 12 giây trước cú giật", x, True, ct="Đổi cảnh trước thành cảnh không thấy vật đó, hoặc ghi gieo=1 nếu cố ý cho thấy trước")
                    chu = " ".join(w["word"] for w in s.W if t0 - 8 <= w["start"] < t0); noi = [v for v in so if tim(v, re.sub(r"[^\w\s]", " ", chu))]
                    if noi: s.them("C12", x["id"] + "-loi", "do", f"Lời nói lộ trước: {', '.join(noi)} được đọc lên trong 8 giây trước cú giật", x, True, ct="Dời câu đó ra sau cú giật, hoặc bỏ hẳn: hình đã nói rồi")
            if k == "giong":   # 7.3.1: câu nói là cú giật: chỉ một câu, im 2 giây trước, 1 giây sau, không tiếng nào khác
                c = GI.cau_noi(x, s.W)
                if not c: s.them("C12", x["id"] + "-giong-cham", "do", f"Cú giật bằng giọng mà không ai bắt đầu nói ở {t0:.1f} giây", x, True, ct="Neo cảnh vào chữ đầu của câu gây sợ")
                else:
                    tr = [w["word"] for w in s.W if w["start"] < c[0] - .01 and w["end"] > c[0] - 2]; sa = [w["word"] for w in s.W if c[1] - .01 <= w["start"] < c[1] + 1]
                    if tr: s.them("C12", f"{x['id']}-noi-{t0:.1f}", "do", f"Cần im 2 giây trước câu gây sợ, đang có người nói “{' '.join(tr[-6:])}”", x, True)
                    if sa: s.them("C12", x["id"] + "-giong-sau", "do", f"Cần im 1 giây sau câu gây sợ, đang nói tiếp “{' '.join(sa[:6])}”", x, True)
                    on = [f.get("name", "?") for y in s.S for f in y.get("sfx", []) if c[0] - .8 <= y["start"] + float(f.get("at", 0)) < c[1] + .8]
                    if on: s.them("C12", x["id"] + "-giong-on", "do", f"Có tiếng khác ({', '.join(on)}) sát câu gây sợ: chỉ được nghe giọng nói", x, True)
            elif k in GI.THAT:
                for t in GI.gio(x):
                    de = [w["word"] for w in s.W if w["start"] < t + .5 and w["end"] > t - .5]
                    if de: s.them("C12", f"{x['id']}-noi-{t:.1f}", "do", f"Có người đang nói (“{' '.join(de)}”) ngay lúc cú giật {t:.1f} giây: cần im 0,5 giây trước và sau", x, True)
            if k == "hut" and not any(0 < GI.gio(y)[0] - t0 <= 10 for _, y in that): s.them("C12", x["id"] + "-hut", "do", "Doạ hụt mà không có cú thật trong 10 giây sau: người xem thấy hụt hẫng", x, True)
            if k == "mat" and not (sau and (GI.kieu(sau) in GI.THAT + ("nen",))): s.them("C12", x["id"] + "-mat", "do", "Đã giữ mặt người đang sợ thì cảnh ngay sau phải cho thấy cái làm họ sợ", x, True)
            if k == "im" and any(t0 - .1 <= x["start"] + float(f.get("at", 0)) < t0 + 1.4 for f in x.get("sfx", [])): s.them("C12", x["id"] + "-im", "do", "Cú im (scare=im) mà vẫn có hiệu ứng tiếng trong 1,4 giây đầu", x, True)
        for (_, a), (_, b) in zip(that, that[1:]):
            d = GI.gio(b)[0] - GI.gio(a)[-1]
            if d < 45: s.them("C12", b["id"] + "-day", "vang", f"Hai cú giật cách nhau {d:.0f} giây ({a['id']}, {b['id']}): cú sau sẽ yếu", b)
        for (_, a), (_, b), (_, c) in zip(that, that[1:], that[2:]):
            if GI.kieu(a) == GI.kieu(b) == GI.kieu(c): s.them("C12", c["id"] + "-giong", "vang", f"Ba cú giật liền cùng kiểu {GI.VI[GI.kieu(c)]} ({a['id']}, {b['id']}, {c['id']}): đổi một cú", c)

    def chu_y(s):
        cy = {x.get("id"): x for x in doc_json(os.path.join(s.P, "story", "canh_bao_chu_y.json"), []) or [] if isinstance(x, dict)}
        for e in s.ra:
            if e["id"] in cy: e.update(trang="coY", chan=False)
        gi = [e for e in s.ra if e["luat"] == "C1" and e["trang"] == "coY" and (e.get("vai") or e.get("tu") is not None)]
        if not gi: return
        f = os.path.join(s.V, "giong_chu_y.json"); g = doc_json(f, {}) or {}; cu = json.dumps(g, sort_keys=True); qua, vq = g.setdefault("cho_qua", []), g.setdefault("vai_qua", [])
        for e in gi:
            if e.get("vai"): sorted(e["vai"]) in [sorted(v) for v in vq] or vq.append(e["vai"])
            elif not any(e["tu"] - .3 <= q["t"] <= e["den"] + .3 for q in qua): qua.append({"t": e["tu"], "vi": cy[e["id"]].get("ly_do") or "người dùng: có chủ ý"})
        if json.dumps(g, sort_keys=True) != cu: ghi(f, g)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--luat", default=""); ap.add_argument("--ke-hoach", action="store_true"); ap.add_argument("--chu-y"); ap.add_argument("--loi", default=""); a = ap.parse_args()
    if a.ke_hoach: a.luat = "C1,C7,C8,C10,C12,C14,C15,C16,C17"
    P = a.project if os.path.isdir(a.project) else os.path.join(KIT, "projects", a.project); K = Kiem(P, not a.ke_hoach)
    if not K.S: print("RESULT fail canh_bao: không có story/shots.json"); sys.exit(1)
    if a.chu_y:
        f = os.path.join(P, "story", "canh_bao_chu_y.json"); co = {e["id"]: e for e in doc_json(os.path.join(P, "story", "canh_bao.json"), []) or []}; e = co.get(a.chu_y)
        if not e or len(a.loi.strip()) < 4: print(f"RESULT fail canh_bao: {'cần --loi với đúng lời người dùng' if e else 'không có mục ' + a.chu_y}"); sys.exit(1)
        ghi(f, [x for x in doc_json(f, []) or [] if x.get("id") != e["id"]] + [{**{k: e[k] for k in ("id", "luat", "tu", "vai") if e.get(k) is not None}, "ly_do": "người dùng nói trong chat: " + a.loi.strip(), "luc": time.strftime("%Y-%m-%dT%H:%M:%S")}])
    for f in (K.c1, K.c4, K.c6, K.c7, K.c8, K.c10, K.c12, K.c13, K.c14, K.c15, K.c16, K.c17): f()
    K.chu_y(); K.ra.sort(key=lambda e: (e.get("tu", -1), e["id"])); ghi(os.path.join(P, "story", "canh_bao.json"), K.ra)
    chi = {x.strip().upper() for x in a.luat.split(",") if x.strip()}; ds = [e for e in K.ra if not chi or e["luat"] in chi]; hoi = [] if chi and "C5" not in chi else K.c5()
    for e in ds:
        if e["trang"] != "coY": print(f"  {'ĐỎ  ' if e['muc'] == 'do' else 'vàng'} {'CHẶN ' if e['chan'] else '     '}{e['id']:16} {e['noi']}")
    for h in hoi: print(f"  ĐỎ   CHẶN C5               {h}")
    chan = sum(e["chan"] for e in ds) + len(hoi); mo = [e for e in ds if e["trang"] != "coY"]; dem = {}
    for e in mo: dem[e["luat"]] = dem.get(e["luat"], 0) + 1
    print(f"RESULT {'fail' if chan else 'ok'} canh_bao: {chan} chặn bản cuối, {sum(e['muc'] == 'do' for e in mo) + len(hoi)} đỏ, {sum(e['muc'] == 'vang' for e in mo)} vàng, {len(ds) - len(mo)} có chủ ý"
          + (f" ({', '.join(f'{k} {v}' for k, v in sorted(dem.items(), key=lambda q: int(q[0][1:])))})" if dem else "") + (f"; chưa kiểm được: {'; '.join(K.chua)}" if K.chua and not chi else ""))
    sys.exit(2 if chan else 0)


if __name__ == "__main__":
    main()
