"""soat_khung.py: cổng "Lời dặn thiếu một vế" (kich-ban/quy-tac/1-phong-cach.md, 2-cot-truyen.md).
  python soat_khung.py --tranh                                                 trước khi nghĩ cốt: tập trước đã dùng gì, còn chọn được gì
  python soat_khung.py --cot <PHIEU_COT.md> [--van-tay <van-tay-cac-tap.md>]   phiếu cốt, trước khi viết lời
  python soat_khung.py <kịch bản.md> [--tpm 159] [--phut 15]                    kịch bản có nhãn [KHUNG: …], sau khi viết
ĐỎ = chặn. VÀNG = tự xem. Dòng cuối: RESULT ok|fail (mã thoát 0|1).
Công cụ chỉ đếm và so chữ: không biết truyện hay hay dở, không biết hai cách nói khác chữ mà cùng nghĩa.
"""
import argparse, os, re, sys, unicodedata
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
COT = ["Kỷ niệm gốc", "Nghề hoặc nơi", "Đồ vật riêng", "Câu hỏi tình người", "Lời dặn", "Vế thiếu", "Lần 1: làm, được, mất", "Lần 2: làm, được, mất",
       "Lần 3: làm, được, mất", "Chi tiết gài 1", "Chi tiết gài 2", "Vì sao người dặn không nói hết", "Vì sao người biết im lặng", "Câu lặp",
       "Cú lộ (viết trước)", "Cảnh kết (viết trước)", "Kể một câu, không nhắc ma", "Ngôi kể"]
XOAY = ["Ai dặn", "Vì sao giấu", "Kẻ đáng giận", "Ai gánh", "Kiểu mở", "Kiểu kết"]
NGUY = ["Câu hỏi chính của tập", "Nguy 1: ai hại, gần tới đâu", "Nguy 2: nặng hơn chỗ nào", "Lần tưởng thoát mà chưa", "Bạn tự thoát nhờ chi tiết nào",
        "Kẻ ác đáp trả ra sao", "Mất mát là gì", "Người im lặng về sau ra sao", "Một câu hỏi nhỏ để ngỏ"]
LAP = ["Nguồn sợ", "Kiểu nguy hiểm", "Cách thoát", "Kiểu hậu quả"]   # 1-phong-cach.md phần F
CHON = {"Nguồn sợ": ["niềm tin dân gian", "con người", "nơi chốn", "đồ vật", "người chết quay về"],
        "Kiểu hậu quả": ["mất một thứ của mình", "người khác gánh", "kẻ ác trả giá"]}
THU = ["Thay lời dặn thì hỏng ở đâu", "Giống tập cũ nào nhất, khác ở đâu", "Người xem phút thứ ba sẽ đoán gì, sai ở đâu"]
DOAN = ["Lời dặn", "Trong nhà", "Lần 1", "Lần 2", "Lần 3", "Người khác gánh", "Vế còn thiếu", "Kết"]
CAN_CAM_XUC = ["ấm", "rợn", "giận", "thương"]
MA = r"\b(ma|quỷ|hồn|vong|âm binh|bóng ma)\b"


def nfc(s): return unicodedata.normalize("NFC", s)
def doc(p): return nfc(open(p, encoding="utf-8-sig").read())
def tu(s): return re.findall(r"\w+", s.lower())
def gon(s): return " ".join(tu(s))


def bang(text):
    """{tên mục: {ô trái: ô phải}} cho mọi bảng hai cột dưới tiêu đề ##"""
    out, muc = {}, ""
    for l in text.splitlines():
        if l.startswith("## "): muc = l[3:].strip(); out[muc] = {}; continue
        if muc and l.strip().startswith("|"):
            o = [x.strip() for x in l.strip().strip("|").split("|")]
            if len(o) >= 2 and not re.fullmatch(r":?-+:?", o[0]): out[muc][o[0]] = o[1]
    return out


def van_tay(p):
    """các dòng của bảng khung trong file vân tay"""
    t = doc(p); i = t.find('## Vân tay khung')
    if i < 0: return []
    dong = [l for l in t[i:].split("\n## ")[0].splitlines() if l.strip().startswith("|")]
    o = [[x.strip() for x in l.strip().strip("|").split("|")] for l in dong]
    return [dict(zip(o[0], r)) for r in o[2:]] if len(o) > 2 else []


def giong(a, b):
    """hai ô ngắn coi là trùng khi một bên chứa trọn bên kia hoặc chung từ 60% số chữ"""
    A, B = set(tu(a)), set(tu(b))
    return bool(A and B) and (A <= B or B <= A or len(A & B) / min(len(A), len(B)) >= 0.6)


def soat_cot(p, vt):
    do, vang = [], []; B = bang(doc(p))
    o = lambda m, k: B.get(m, {}).get(k, "")
    for m, ks in (("Cốt", COT), ("Vân tay", XOAY + ["Độ lạnh"] + LAP), ("Nguy hiểm và mạch truyện", NGUY), ("Ba phép thử", THU), ("Bản đồ cảm xúc", DOAN)):
        for k in ks:
            if not tu(o(m, k)): do.append(f"ô trống: {m} / {k}")
    for m, it in (("Việc này dẫn tới việc kia", 3), ("Số phận cuối truyện", 3), ("Chỗ sợ (Tèo duyệt trước khi viết)", 2)):
        b = {k: v for k, v in list(B.get(m, {}).items()) if set(k) - set("-: ") and k not in ("Cảnh trước", "Ai, nơi nào", "Chỗ")}
        if len(b) < it: do.append(f"bảng «{m}» có {len(b)} dòng, cần ít nhất {it}")
        do += [f"ô trống: {m} / {k}" for k, v in b.items() if not tu(v)]
    for k, ds in CHON.items():
        if tu(o("Vân tay", k)) and gon(o("Vân tay", k)) not in ds: do.append(f"«{k}» phải là một trong: " + ", ".join(ds))
    lap = o("Cốt", "Câu lặp")
    if len(tu(lap)) > 6: do.append(f"câu lặp {len(tu(lap))} tiếng, tối đa 6")
    if re.search(MA, o("Cốt", "Kể một câu, không nhắc ma").lower()): do.append("câu kể không nhắc ma vẫn có chữ ma/quỷ/hồn")
    if re.search(MA, o("Cốt", "Vế thiếu").lower()): vang.append("vế thiếu nhắc ma/quỷ/hồn: phải là sự thật về người trong nhà")
    if re.search(r"\bmẹ\b", o("Vân tay", "Ai gánh").lower()): vang.append("người gánh là mẹ: đã dùng nhiều, nên đổi")
    cx = [o("Bản đồ cảm xúc", d).lower() for d in DOAN]
    for d1, d2, a, b in zip(DOAN, DOAN[1:], cx, cx[1:]):
        if a and gon(a) == gon(b): do.append(f"hai đoạn liền cùng cảm xúc «{a}»: {d1}, {d2}")
    thieu = [c for c in CAN_CAM_XUC if not any(c in x for x in cx)]
    if any(cx) and thieu: do.append("cả tập thiếu cảm xúc: " + ", ".join(thieu))
    cu = van_tay(vt) if vt and os.path.exists(vt) else []
    if not cu: vang.append("bảng vân tay khung chưa có tập nào: chưa so được xoay vòng")
    else:
        khac = [k for k in XOAY if not giong(o("Vân tay", k), cu[-1].get(k, ""))]
        if len(khac) < 4: do.append(f"chỉ khác tập trước ({cu[-1].get('Tập', '?')}) {len(khac)}/6 thứ xoay vòng, cần ít nhất 4")
        for k in LAP:
            if tu(o("Vân tay", k)) and giong(o("Vân tay", k), cu[-1].get(k, "")): (vang if k == "Kiểu nguy hiểm" else do).append(f"«{k}» lặp lại tập trước ({cu[-1].get('Tập', '?')}): {cu[-1].get(k)}")
        for k in ("Vì sao giấu", "Kiểu kết"):
            for r in cu:
                if giong(o("Vân tay", k), r.get(k, "")): do.append(f"«{k}» trùng tập {r.get('Tập', '?')}: {r.get(k)}")
        for k, m in (("Kỷ niệm gốc", "Cốt"), ("Câu hỏi tình người", "Cốt"), ("Vế thiếu", "Cốt")):
            for r in cu:
                if giong(o(m, k), r.get(k, "")): vang.append(f"«{k}» gần giống tập {r.get('Tập', '?')}: chỉ được dùng một lần")
    return do, vang, f"{len(cu)} tập để so"


def tach(p):
    """chữ đọc và vị trí (số tiếng đã đọc) của từng nhãn [KHUNG: …]; mục của nhãn"""
    chu, nhan, muc, lap = [], [], 0, ""
    for l in doc(p).splitlines():
        if l.startswith("## "): muc += 1; continue
        m = re.search(r"\[KHUNG:\s*câu lặp\s*=\s*([^\]]+)\]", l)
        if m: lap = m.group(1).strip(' "“”'); l = l.replace(m.group(0), "")
        if l.lstrip().startswith(("#", ">", "|", "[HÌNH")): continue
        l = re.sub(r"\*?\([^)]*\)\*?", " ", l)
        for x in re.split(r"(\[[^\]]*\])", l):
            k = re.match(r"\[KHUNG:\s*([^\]]+)\]", x)
            if k: nhan.append((gon(k.group(1)), len(chu), muc))
            elif not x.startswith("["): chu += tu(x)
    return chu, nhan, lap


def soat_kb(p, tpm, phut):
    do, vang = [], []; chu, nhan, lap = tach(p); n = len(chu)
    vt = {}
    for k, i, m in nhan: vt.setdefault(k, (i, m))
    for k in ("lời dặn", "phạm 1", "phạm 2", "phạm 3", "gài 1", "gài 2", "gánh", "vế thiếu"):
        if k not in vt: do.append(f"thiếu nhãn [KHUNG: {k}]")
    if not n: return ["không có lời đọc"], vang, "0 tiếng"
    giay = lambda k: vt[k][0] * 60 / tpm
    if "lời dặn" in vt and giay("lời dặn") > 30: do.append(f"lời dặn nói xong ở giây {giay('lời dặn'):.0f}, phải trong 30 giây đầu")
    tt = [k for k in ("lời dặn", "phạm 1", "phạm 2", "phạm 3", "gánh", "vế thiếu") if k in vt]
    for a, b in zip(tt, tt[1:]):
        if vt[a][0] >= vt[b][0]: do.append(f"sai thứ tự: «{b}» phải đứng sau «{a}»")
    ph = [vt[k][1] for k in ("phạm 1", "phạm 2", "phạm 3") if k in vt]
    if len(set(ph)) < len(ph): do.append("hai lần phạm nằm chung một mục: mỗi lần một mục, một đêm")
    if "vế thiếu" in vt:
        v = vt["vế thiếu"][0] / n
        if not 0.75 <= v <= 0.97: do.append(f"vế thiếu lộ ở {v:.0%} truyện, phải trong khoảng 75–97%")
        for g in ("gài 1", "gài 2"):
            if g in vt and vt[g][0] > 0.7 * n: do.append(f"«{g}» đặt ở {vt[g][0] / n:.0%} truyện, quá sát cú lộ: gài trước mốc 70%")
    if not lap: do.append("thiếu dòng [KHUNG: câu lặp = …] ở đầu file")
    else:
        w = tu(lap); vi = [i for i in range(n - len(w) + 1) if chu[i:i + len(w)] == w]
        if len(w) > 6: do.append(f"câu lặp {len(w)} tiếng, tối đa 6")
        if len(vi) < 3: do.append(f"câu lặp «{lap}» xuất hiện {len(vi)} lần, cần ít nhất 3")
        elif vi[-1] < 0.9 * n: do.append(f"câu lặp «{lap}» không quay lại ở phần kết (lần cuối ở {vi[-1] / n:.0%})")
        if len(vi) > 6: vang.append(f"câu lặp xuất hiện {len(vi)} lần: dễ nhàm")
    dich = tpm * phut
    if abs(n - dich) > 0.1 * dich: vang.append(f"{n} tiếng, đích {phut:g} phút là khoảng {dich:.0f} tiếng (lệch {abs(n - dich) / dich:.0%})")
    return do, vang, f"{n} tiếng, khoảng {n / tpm:.1f} phút"


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("kich_ban", nargs="?"); ap.add_argument("--cot"); ap.add_argument("--tranh", action="store_true"); ap.add_argument("--van-tay", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "van-tay-cac-tap.md"))
    ap.add_argument("--tpm", type=float, default=159); ap.add_argument("--phut", type=float, default=15); a = ap.parse_args()
    if a.tranh:
        cu = van_tay(a.van_tay)
        if not cu: print("RESULT ok soat_khung --tranh: chưa có tập nào trong bảng, chọn tự do"); sys.exit(0)
        r = cu[-1]; print(f"Tập trước: {r.get('Tập', '?')}")
        for k in LAP + XOAY: print(f"  {'KHÔNG DÙNG LẠI' if k in ('Nguồn sợ', 'Cách thoát', 'Kiểu hậu quả') else 'nên đổi'}  {k}: {r.get(k) or 'chưa ghi'}")
        for k, ds in CHON.items(): print(f"  còn chọn được, {k}: " + ", ".join(x for x in ds if x != gon(r.get(k, ""))))
        print("  Vì sao giấu, Kiểu kết: tránh mọi tập: " + "; ".join(f"{x.get('Vì sao giấu')} / {x.get('Kiểu kết')}" for x in cu))
        print(f"RESULT ok soat_khung --tranh: {len(cu)} tập"); sys.exit(0)
    if not (a.cot or a.kich_ban): ap.error("cần --cot <phiếu> hoặc <kịch bản>")
    d, v, ghi = soat_cot(a.cot, a.van_tay) if a.cot else soat_kb(a.kich_ban, a.tpm, a.phut)
    for x in d: print("ĐỎ   " + x)
    for x in v: print("VÀNG " + x)
    print(f"RESULT {'ok' if not d else 'fail'} soat_khung{' --cot' if a.cot else ''}: {ghi}; {len(d)} đỏ, {len(v)} vàng")
    sys.exit(0 if not d else 1)
