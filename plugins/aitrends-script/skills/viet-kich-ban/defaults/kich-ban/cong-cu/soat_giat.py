"""soat_giat.py: cổng "cú giật và khoảng lặng" (kich-ban/quy-tac/4-hinh.md, phần D).
  python soat_giat.py <kịch bản.md> [--tpm 150]     soát kịch bản có nhãn [GIEO: …] [HỤT: …] [GIẬT: kiểu | vật: … | tưởng: …]
  python soat_giat.py --thu                          tự thử: gài từng lỗi vào mẫu đúng, phải bắt đủ
CHẶN = sửa trước khi thu giọng. XEM = tự soát bằng mắt. Dòng cuối: RESULT ok|fail (mã thoát 0|1).
Giây là ước tính theo tốc độ đọc. Công cụ chỉ so chữ và đếm giây: không biết cú giật có đáng sợ hay không, không biết vật bị nhắc bằng tên khác.
Cùng luật với C12 của plugin 3D (tools/canh_bao.py), nhưng chạy trước khi có giọng. [CHẤP NHẬN: lý do] ngay cạnh [GIẬT] (Tèo ghi) = cố ý cho biết trước.
"""
import argparse, re, sys, unicodedata
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
KIEU = ("mặt", "tay", "tiếng", "im", "giọng")   # giọng (0.5.1): cú giật là một câu nói giữa im lặng, đặt ngay sau nhãn
IM_GIONG, GIONG_DAI = 2.0, 5   # giọng: lặng 2 giây trước; câu dài quá 5 giây thì hết là cú giật
IM = 1.0                       # giây lặng tối thiểu ngay trước và ngay sau cú giật
NOI_TRUOC, HINH_TRUOC = 8, 12  # vật không được đọc lên / được gieo trong bấy nhiêu giây trước cú giật (như C12)
HUT = (1, 10)                  # cú thật tới sau cú hụt
CACH = 60                      # giữa hai cú thật
LANG_PHUT = (4, 6)             # giây lặng mỗi phút phim
CAM_GIAC = r"\b(sợ|rợn|rùng mình|nổi gai|lạnh (người|gáy|sống lưng)|hoảng|kinh hãi|run rẩy|ớn)\b"
LANG = re.compile(r"LẶNG\s*(\d+(?:[.,]\d+)?)\s*s", re.I)
NHAN = re.compile(r"\[(GIEO(?: lặp(?: \d+)?)?|HỤT|GIẬT|DẤU HIỆU[^:\]]*|CHẤP NHẬN)\s*(?::\s*([^\]]*))?\]")


def nfc(s): return unicodedata.normalize("NFC", s)
def tu(s): return re.findall(r"\w+", s.lower())
def so(x): return float(x.replace(",", "."))


def doc_giat(noi):
    """'mặt | vật: a, b | tưởng: c | tối: 1s' -> dict(kieu, vat=[…], tuong, toi)"""
    o = [x.strip() for x in noi.split("|")]; d = dict(kieu=o[0].lower(), vat=[], tuong="", toi=None, la=[])
    for x in o[1:]:
        k, _, v = x.partition(":"); k, v = k.strip().lower(), v.strip()
        if k == "vật": d["vat"] = [y.strip().lower() for y in re.split(r"[,/]", v) if y.strip()]
        elif k == "tưởng": d["tuong"] = v
        elif k == "tối":
            m = re.match(r"(\d+(?:[.,]\d+)?)\s*s?$", v); d["toi"] = so(m.group(1)) if m else -1
        else: d["la"].append(x)
    return d


def doc(text, tpm):
    """-> danh sách sự kiện theo thứ tự: dict(k='loi'|'lang'|'gieo'|'lap'|'hut'|'giat'|'dau'|'nhan', t, het, dong, …)"""
    E, t, trong_ma = [], 0.0, False
    them = lambda k, dong, dai=0.0, **o: E.append(dict(k=k, t=t, het=t + dai, dong=dong, **o))
    for n, l in enumerate(nfc(text).replace("\r", "").split("\n"), 1):
        s = l.strip()
        if s.startswith("```"): trong_ma = not trong_ma; continue
        if trong_ma or not s or s.startswith(("#", "|", "**", "---", "[HÌNH")): continue
        if s.startswith(">"):
            m = LANG.search(s)
            if m: them("lang", n, so(m.group(1))); t = E[-1]["het"]
            elif re.match(r">\s*GIẬT", s): them("cu", n, chu=s[:50])
            continue
        if re.search(r"\((?:[^)]*,\s*)?giật(?!\s*mình)[^)]*\)", s): them("cu", n, chu=s[:50])
        vt = 0
        for m in list(NHAN.finditer(s)) + [None]:   # lời và nhãn trong một dòng, theo đúng thứ tự
            phan = s[vt:m.start()] if m else s[vt:]
            phan = re.sub(r"\[[^\]]*\]", " ", re.sub(r"\*?\([^)]*\)\*?", " ", phan))
            phan = re.sub(r"^\s*[A-ZÀ-Ỹ][A-ZÀ-Ỹ ]{1,20}:", " ", phan)
            for c in re.split(r"(?<=[.!?…])\s+", phan):
                if tu(c): them("loi", n, len(tu(c)) * 60 / tpm, chu=c.strip(' /"“”')); t = E[-1]["het"]
            if not m: break
            vt = m.end(); ten, noi = m.group(1), (m.group(2) or "").strip()
            if ten.startswith("GIEO lặp"): them("lap", n, noi=noi, so=int((re.findall(r"\d+", ten) or [0])[0]))
            elif ten == "GIEO": them("gieo", n, noi=noi)
            elif ten == "HỤT": them("hut", n, noi=noi)
            elif ten == "GIẬT": them("giat", n, noi=noi, **{"g": doc_giat(noi)})
            elif ten == "CHẤP NHẬN": them("nhan", n, noi=noi)
            else: them("dau", n, noi=noi)
    return E, t


def soat(text, tpm=150):
    CH, XE = [], []; E, dai = doc(text, tpm); phut = dai / 60
    G = [(i, e) for i, e in enumerate(E) if e["k"] == "giat"]; H = [e for e in E if e["k"] == "hut"]; GI = [e for e in E if e["k"] == "gieo"]
    lang = sum(e["het"] - e["t"] for e in E if e["k"] == "lang")
    def im(i, buoc):   # giây lặng liền trước (-1) hoặc liền sau (+1) sự kiện i, bỏ qua nhãn
        s, j = 0.0, i + buoc
        while 0 <= j < len(E) and E[j]["k"] != "loi":
            s += E[j]["het"] - E[j]["t"]; j += buoc
        return s
    co = lambda v, chu: bool(re.search(r"(?<!\w)" + re.escape(v) + r"(?!\w)", chu))
    for e in E:
        if e["k"] == "cu": CH.append(f"dòng {e['dong']}: cách ghi cũ «{e['chu']}»: đổi sang [GIẬT: kiểu | vật: … | tưởng: …] để máy soát và chuyển được")
        if e["k"] in ("gieo", "lap", "hut") and not e["noi"]: CH.append(f"dòng {e['dong']}: nhãn {e['k'].upper()} để trống")
        if e["k"] == "lap":
            truoc = [x for x in GI if x["t"] <= e["t"] and x["dong"] < e["dong"]]
            if not truoc or e["so"] > len(truoc): CH.append(f"dòng {e['dong']}: [GIEO lặp] mà trước đó chưa có [GIEO] nào{' thứ ' + str(e['so']) if e['so'] else ''} để lặp lại")
    for i, e in G:
        g, d = e["g"], f"dòng {e['dong']}"
        if g["kieu"] not in KIEU: CH.append(f"{d}: kiểu «{g['kieu']}» lạ, chỉ dùng: {', '.join(KIEU)}")
        if not g["vat"]: CH.append(f"{d}: [GIẬT] thiếu «vật: …», không soát được có lộ trước không")
        if not g["tuong"]: CH.append(f"{d}: [GIẬT] thiếu «tưởng: …»: người xem đang tưởng điều gì?")
        if g["la"]: CH.append(f"{d}: phần lạ trong [GIẬT]: {'; '.join(g['la'])}")
        gi = g["kieu"] == "giọng"; can = IM_GIONG if gi else IM; j = i + 1
        if gi:   # câu gây sợ = các câu trên dòng lời ngay sau nhãn
            while j < len(E) and E[j]["k"] == "nhan": j += 1
            j0 = j
            while j < len(E) and E[j]["k"] == "loi" and E[j]["dong"] == E[j0]["dong"]: j += 1
            cau = E[j0:j]
            if not cau: CH.append(f"{d}: kiểu giọng cần câu nói ngay dòng sau nhãn (khoảng lặng đặt trước nhãn và sau câu)")
            elif cau[-1]["het"] - cau[0]["t"] > GIONG_DAI: XE.append(f"dòng {cau[0]['dong']}: câu gây sợ dài {cau[-1]['het'] - cau[0]['t']:.0f} giây, nên một câu ngắn dưới {GIONG_DAI} giây")
            if g["toi"] is not None: CH.append(f"{d}: kiểu giọng không dùng «tối»: hình phải giữ nguyên khi câu nói vang lên")
        tr, sa = im(i, -1), im(j - 1, 1)
        if tr < can: CH.append(f"{d}: trước cú giật chỉ lặng {tr:g} giây, cần ít nhất {can:g}: thêm dòng > LẶNG")
        if gi and sa < IM: CH.append(f"{d}: sau câu gây sợ chỉ lặng {sa:g} giây, cần ít nhất {IM:g}: câu kể đến quá sớm")
        elif sa < IM: CH.append(f"{d}: sau cú giật chỉ lặng {sa:g} giây, cần ít nhất {IM:g}: lời sẽ đè lên tiếng đập")
        if g["toi"] is not None and not gi and not 0 < g["toi"] <= max(sa, .1): CH.append(f"{d}: «tối» phải là số giây nằm trong khoảng lặng sau cú giật ({sa:g} giây)")
        nhan = any(x["k"] == "nhan" and x["noi"] and abs(j - i) <= 2 for j, x in enumerate(E)); ghi = XE if nhan else CH; them = " (đã chấp nhận)" if nhan else ""
        for x in E[:i]:
            if x["k"] == "loi" and x["het"] > e["t"] - NOI_TRUOC:
                c = x["chu"].lower(); lo = [v for v in g["vat"] if co(v, c)]
                if lo: ghi.append(f"dòng {x['dong']}: lời gọi tên «{', '.join(lo)}» {max(0, e['t'] - x['het']):.0f} giây trước cú giật ở {d}{them}: «{x['chu'][:60]}»")
                elif any(len(set(tu(v))) > 1 and set(tu(v)) <= set(tu(c)) for v in g["vat"]): XE.append(f"dòng {x['dong']}: gần như gọi tên vật giật ở {d}: «{x['chu'][:60]}»")
            if x["k"] in ("dau", "gieo", "lap", "hut") and x["t"] > e["t"] - HINH_TRUOC:
                lo = [v for v in g["vat"] if co(v, x["noi"].lower())]
                if lo: ghi.append(f"dòng {x['dong']}: hình cho thấy «{', '.join(lo)}» {e['t'] - x['t']:.0f} giây trước cú giật ở {d}{them}")
            if x["k"] == "loi" and x["het"] > e["t"] - 15 and re.search(CAM_GIAC, x["chu"].lower()): XE.append(f"dòng {x['dong']}: câu tả cảm giác ngay trước cú giật, đổi sang một việc nhìn thấy được: «{x['chu'][:60]}»")
    for e in H:
        sau = [x["t"] - e["t"] for _, x in G if x["t"] >= e["t"] and x["dong"] >= e["dong"]]
        if not sau or not HUT[0] <= sau[0] <= HUT[1]: CH.append(f"dòng {e['dong']}: [HỤT] cần một [GIẬT] tới sau {HUT[0]}–{HUT[1]} giây" + (f" (đang là {sau[0]:.0f})" if sau else " (không có cú nào)"))
        if im(E.index(e), 1) < IM: CH.append(f"dòng {e['dong']}: ngay sau [HỤT] phải là khoảng lặng, không thì không nghe thấy tiếng doạ")
    for (_, a), (_, b) in zip(G, G[1:]):
        if b["t"] - a["t"] < CACH: XE.append(f"dòng {a['dong']} và {b['dong']}: hai cú giật cách nhau {b['t'] - a['t']:.0f} giây, nên từ {CACH}")
    for (_, a), (_, b), (_, c) in zip(G, G[1:], G[2:]):
        if a["g"]["kieu"] == b["g"]["kieu"] == c["g"]["kieu"]: XE.append(f"dòng {c['dong']}: ba cú liền cùng kiểu «{c['g']['kieu']}», đổi một cú")
    if not G: XE.append("không có [GIẬT] nào: đúng với truyện không cần giật, còn truyện ma nên có khoảng 3 cú")
    else:
        tran = max(3, round(phut / 4))
        if len(G) > tran: XE.append(f"{len(G)} cú giật thật, nên tối đa {tran} cho {phut:.0f} phút")
        if len(H) > 2: XE.append(f"{len(H)} cú hụt, nên 1–2")
        if not any(x["t"] < G[0][1]["t"] or x["dong"] < G[0][1]["dong"] for x in GI): XE.append("chưa có [GIEO] trước cú giật đầu: người xem chưa có khung quen để thấy lạ")
        ti = lang / max(phut, .01)
        if ti < LANG_PHUT[0]: XE.append(f"lặng {lang:.0f} giây trên {phut:.1f} phút ({ti:.1f} giây mỗi phút), nên {LANG_PHUT[0]}–{LANG_PHUT[1]}: thêm khoảng {LANG_PHUT[0] * phut - lang:.0f} giây")
        elif ti > LANG_PHUT[1] and phut > 3: XE.append(f"lặng {lang:.0f} giây trên {phut:.1f} phút ({ti:.1f} giây mỗi phút), nên {LANG_PHUT[0]}–{LANG_PHUT[1]}: có thể loãng")
    return CH, XE, f"{len(G)} cú giật, {len(H)} cú hụt, {len(GI)} khung gieo; lặng {lang:.0f} giây trên {phut:.1f} phút"


MAU = """## 1. Buồng đêm
*(chậm)* Đêm ấy mẹ nằm nghe mãi. //
> LẶNG 5s. Buồng tối, một người thở.
[GIEO: hai mẹ con nằm chung chăn, đèn dầu bên phải]
[HỤT: cửa kẹt, ngoài cửa không có ai]
> LẶNG 4s. Chỗ nằm bên cạnh trống không.
[GIẬT: mặt | vật: mặt nó, gương mặt | tưởng: nó ra ngoài rồi | tối: 1s]
> LẶNG 1,5s.
*(nó, thì thầm)* "Mẹ ngủ chưa?" //
> LẶNG 2s.
[GIEO lặp: nó nằm lại chỗ cũ, mắt mở]
"""
CA = [  # (tên, sửa gì, thành gì, chữ phải có trong lỗi, 'CH'|'XE')
    ("lời gọi tên trước", "nằm nghe mãi. //\n> LẶNG 5s", "nằm nghe, mặt nó ở sát bên. //\n> LẶNG 2s", "lời gọi tên", "CH"),
    ("hình lộ trước", "ngoài cửa không có ai", "ngoài cửa có gương mặt", "hình cho thấy", "CH"),
    ("không lặng sau", "> LẶNG 1,5s.\n", "", "sau cú giật", "CH"),
    ("không lặng trước", "> LẶNG 4s. Chỗ nằm bên cạnh trống không.\n", "Mẹ quay lại nhìn chỗ nằm. //\n", "trước cú giật", "CH"),
    ("thiếu vật", "vật: mặt nó, gương mặt | ", "", "thiếu «vật", "CH"),
    ("thiếu tưởng", " | tưởng: nó ra ngoài rồi", "", "thiếu «tưởng", "CH"),
    ("kiểu lạ", "[GIẬT: mặt |", "[GIẬT: hét |", "lạ, chỉ dùng", "CH"),
    ("hụt quá xa", "> LẶNG 4s.", "> LẶNG 14s.", "[HỤT] cần", "CH"),
    ("tối quá dài", "tối: 1s", "tối: 9s", "«tối»", "CH"),
    ("lặp mà chưa gieo", "[GIEO: hai mẹ con nằm chung chăn, đèn dầu bên phải]\n", "", "để lặp lại", "CH"),
    ("cách ghi cũ", "[GIEO lặp: nó nằm lại chỗ cũ, mắt mở]", "> GIẬT. Một khuôn mặt sụp xuống.", "cách ghi cũ", "CH"),
    ("tả cảm giác", "Đêm ấy mẹ nằm nghe mãi.", "Đêm ấy mẹ sợ lạnh người.", "tả cảm giác", "XE"),
]

MAU_GIONG = """## 1. Cổng đêm
*(chậm)* Ông ra đồng từ chiều. //
> LẶNG 5s. Cổng cài then, sân vắng.
[GIEO: cái cổng gỗ cài then, đèn dầu trong hiên]
[GIẬT: giọng | vật: tiếng ông | tưởng: ngoài cổng không có ai]
*(ông, rất nhỏ)* "Mở cổng cho ông." //
> LẶNG 2s. Cổng vẫn cài then.
*(chậm)* Tôi không nhúc nhích. //
"""
CA_GIONG = [
    ("giọng: lặng trước quá ngắn", "> LẶNG 5s", "> LẶNG 1,5s", "cần ít nhất 2"),
    ("giọng: không lặng sau", "> LẶNG 2s. Cổng vẫn cài then.\n", "", "sau câu gây sợ"),
    ("giọng: không có câu nói", '*(ông, rất nhỏ)* "Mở cổng cho ông." //\n', "", "cần câu nói ngay"),
    ("giọng: dùng tối", "| tưởng: ngoài cổng không có ai]", "| tưởng: ngoài cổng không có ai | tối: 1s]", "không dùng «tối»"),
    ("giọng: gọi tên trước", "Ông ra đồng từ chiều.", "Tôi nghe tiếng ông.", "lời gọi tên"),
]


def thu():
    hong = []; ch, _, _ = soat(MAU)
    if ch: hong.append("mẫu đúng mà bị chặn: " + "; ".join(ch))
    for ten, a, b, tim, noi in CA:
        assert MAU.count(a) == 1, ten
        c, x, _ = soat(MAU.replace(a, b))
        if not any(tim in y for y in (c if noi == "CH" else x)): hong.append(f"không bắt được: {ten}")
    x = soat(MAU.replace("nằm nghe mãi. //\n> LẶNG 5s", "nằm nghe, mặt nó ở sát bên. //\n> LẶNG 2s").replace("[GIẬT:", "[CHẤP NHẬN: cố ý]\n[GIẬT:"))
    if x[0]: hong.append("[CHẤP NHẬN] không có tác dụng: " + "; ".join(x[0]))
    c, x, _ = soat(MAU + MAU.replace("## 1", "## 2") + MAU.replace("## 1", "## 3"))
    for tim in ("cách nhau", "cùng kiểu"):
        if not any(tim in y for y in x): hong.append("không báo: " + tim)
    ch, _, _ = soat(MAU_GIONG)
    if ch: hong.append("mẫu giọng đúng mà bị chặn: " + "; ".join(ch))
    for ten, a, b, tim in CA_GIONG:
        assert MAU_GIONG.count(a) == 1, ten
        if not any(tim in y for y in soat(MAU_GIONG.replace(a, b))[0]): hong.append(f"không bắt được: {ten}")
    for h in hong: print("HỎNG  " + h)
    print(f"RESULT {'ok' if not hong else 'fail'} soat_giat --thu: {len(CA) + len(CA_GIONG) + 5} ca, {len(hong)} hỏng"); return not hong


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("kich_ban", nargs="?"); ap.add_argument("--tpm", type=float, default=150); ap.add_argument("--thu", action="store_true"); a = ap.parse_args()
    if a.thu: sys.exit(0 if thu() else 1)
    if not a.kich_ban: ap.error("cần <kịch bản.md> hoặc --thu")
    c, x, ghi = soat(open(a.kich_ban, encoding="utf-8-sig").read(), a.tpm)
    for y in c: print("CHẶN  " + y)
    for y in x: print("XEM   " + y)
    print(f"RESULT {'ok' if not c else 'fail'} soat_giat: {ghi}; {len(c)} chặn, {len(x)} xem lại")
    sys.exit(0 if not c else 1)
