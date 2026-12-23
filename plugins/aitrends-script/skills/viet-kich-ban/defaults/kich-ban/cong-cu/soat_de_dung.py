"""soat_de_dung.py: cổng "viết để dựng được" (kich-ban/quy-tac/4-hinh.md, phần B mục 4), chạy trước khi thu giọng.
Mỗi câu (lời đọc + nhãn [NHỊP] [B]) tìm động từ người 3D làm dở (bảng 🔴 mục A):
  tay-nho   bàn tay làm việc nhỏ        cham      hai người chạm nhau
  mat-nho   nét mặt chuyển nhỏ         ban-than  "bạn" hiện cả người / tay chân (bạn là cái máy)
Câu được giảm mức khi hình đi qua bóng, mặt nước méo (chum, bát, mặt ao) hoặc kể bằng kết quả.
Mức: ĐỎ = phải dựng đúng động tác đó; VÀNG = có che (bóng, nước méo) hoặc là dáng giữ yên; xanh = không có.
  python soat_de_dung.py <kịch bản.md> [--so <bản cũ.md>] [--chi-tiet]
RESULT ok khi 0 câu đỏ. [CHẤP NHẬN: lý do] (Tèo ghi, tối đa 2 chỗ) cạnh câu thì câu đó không tính đỏ.
Bóng trên vách không che được tay (ảnh thử 14/12): câu có vuốt/vỗ/nắm… mà chỉ che bằng bóng trên vách vẫn ĐỎ.
"""
import re, sys, io
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
TRAN = 0; NHAN_TOI_DA = 2
LOAI = {
 "tay-nho": r"\b(nhặt từng|nhặt rau|ngắt|bẻ|thắp|châm|gắp|khép lại|khép một nửa|ngón tay (bạn|nó|mẹ|bà)|rụt tay|đặt (bàn )?tay lên|cầm trên tay|quơ|lau)\b",
 "cham": r"\b(nắm lấy|nắm tay|nắm chặt|dắt|vuốt|ôm|vỗ|bọc .{0,12}lại|quấn quanh|chạm vào (da|cổ|tay|vai)|kéo tay|đặt tay lên tay|túm)\b",
 "mat-nho": r"\b(chớp mắt|mấp máy|môi|chảy xuống má|cười toe|không cười nữa|nhíu|mắt long lanh|nước mắt)\b",
 "ban-than": r"\b(ngón tay .{0,20}của bạn|(tay|chân|ngón tay) bạn (lún|vướng|chạm|nắm|rút|rụt|khép|với|giơ|đặt|vừa rút)|bạn (lội|bước|giơ tay|rụt|nắm|với|chạm)|bàn tay trắng của bạn)\b",
}
CHE = r"\b(bóng|qua mặt (nước|chum)|mặt nước méo|qua cái bát|trong bát|trong chum|gợn|từ dưới đáy|kết quả|cận cái rổ|rổ (rau )?(đầy|trống)|không thấy tay|không có tay|tay ngoài khung)\b"
YEN = r"\b(đứng yên|đứng im|ngồi|nằm co|ôm đầu gối|giữ yên)\b"
BOQUA = r"^\s*(#|>|\[(DÀN VAI|KHÔNG GIAN|CHUYỂN|DẤU HIỆU|Ý|GIỮ|GIEO|HỤT|GIẬT|SHORT|/SHORT)|$)"

def doc(p):
    out, muc = [], ""; L = io.open(p, encoding="utf-8").read().splitlines()
    for i, l in enumerate(L, 1):
        if l.startswith("## "): muc = l[3:].strip(); continue
        if re.match(BOQUA, l): continue
        t = re.sub(r"\*\([^)]*\)\*", "", l); t = re.sub(r"\[(THOẠI THUẦN|CẢNH KHÓ)\]", "", t); t = re.sub(r'"[^"]*"|“[^”]*”', " ", t)
        for c in re.split(r"\s/\s|//|(?<=[.!?])\s+", t):
            c = c.strip(" /")
            if len(c) > 3: out.append((i, muc, c, " ".join(x.lower() for x in (L[i - 1:i] + [y for y in L[max(0, i - 3):i + 3] if re.match(r"\s*\[(NHỊP|B):", y)]))))
    return out

def cham(cau, ke=""):
    lo = re.sub(r'"[^"]*"|“[^”]*”', " ", cau.lower()); r = []   # thoại chỉ nghe, không phải hình
    for k, rx in LOAI.items():
        m = re.search(rx, lo)
        if m and not re.search(r"\b(chưa|không|chẳng)\s+(\S+\s+){0,2}$", lo[:m.start()]): r.append((k, m.group(0)))
    if not r: return None
    if re.search(r"\b(sẽ|nếu|chỉ cần|tưởng)\b", lo) and not lo.startswith("["): return None   # câu giả định, không có trên hình
    if "chấp nhận:" in ke: return "NHẬN", r
    cm = re.search(CHE, lo + " " + ke)
    if cm and re.search(r"vách", lo + " " + ke) and not re.search(r"từ dưới đáy|qua mặt|kết quả|không thấy tay|không có tay", lo + " " + ke) and any(k in ("cham", "tay-nho") for k, _ in r): cm = None   # bóng trên vách không che được tay
    nhe = cm or re.search(r"xương", lo) or (all(w.startswith("ôm") for _, w in r) and re.search(YEN, lo)) or (all(k == "ban-than" for k, _ in r) and re.search(r"đúng một gang|đứng yên", lo))
    return ("VÀNG" if nhe else "ĐỎ"), r

def soat(p, chi=False):
    do = vang = 0; dong = []
    for i, muc, c, ke in doc(p):
        x = cham(c, ke)
        if not x: continue
        m, r = x; do += m == "ĐỎ"; vang += m == "VÀNG"; nhan = getattr(soat, "nhan", 0) + (m == "NHẬN"); soat.nhan = nhan; dong.append((m, i, muc, ", ".join(f"{k}:{w}" for k, w in r), c))
    if chi:
        for m, i, muc, k, c in dong: print(f"  {m:4} dòng {i:3} [{muc[:14]}] {k}  «{c[:90]}»")
    return do, vang, dong

if __name__ == "__main__":
    a = sys.argv[1:]; chi = "--chi-tiet" in a; cu = a[a.index("--so") + 1] if "--so" in a else None
    f = [x for x in a if x.endswith(".md") and x != cu][0]
    if cu:
        soat.nhan = 0; d0, v0, _ = soat(cu); print(f"bản cũ {cu.split('/')[-1]}: {d0} đỏ, {v0} vàng")
    soat.nhan = 0; d, v, _ = soat(f, chi); n = soat.nhan; ok = d <= TRAN and n <= NHAN_TOI_DA
    print(f"RESULT {'ok' if ok else 'fail'} soat_de_dung: {d} đỏ, {v} vàng, {n} chấp nhận (cho phép 0 đỏ, tối đa {NHAN_TOI_DA} chấp nhận)")
    sys.exit(0 if ok else 1)
