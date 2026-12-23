"""soat_cuon_hut.py: cổng "cuốn hút và dễ dựng" (kich-ban/quy-tac/2-cot-truyen.md và 3-loi-van.md).
Dùng: python soat_cuon_hut.py <kịch bản.md> [--so <bản cũ.md>] [--chi-tiet]
Đọc các dòng lời bắt đầu bằng *( … )*. Thoại là dòng có sắc thái tên vai "(mẹ, …)" hoặc nằm trong ngoặc kép.
ĐỎ (chặn): nội tâm > 8% câu kể; câu kể > 30 tiếng; mục không có "bạn" chủ động; mục không mở bằng mốc thời gian/nơi chốn.
VÀNG (tự xem): vật trong danh sách VAT gài ở nửa đầu mà không trở lại; không có điệp khúc (cụm 4 tiếng lặp ở ≥ 2 mục).
"""
import io, re, sys
from collections import defaultdict

NOI_TAM = r"\b(nhớ ra|nhớ|nghĩ|muốn|tưởng|hiểu|biết|cảm thấy|thấy thương|chưa kịp hiểu)\b(?! lâu hơn)"
CHU_DONG = r"\b(?:bạn|tôi) (lùi|trôi|đi theo|chìm|bơi|đẩy|thả|gọi|làm|đưa|kéo|giữ|cãi|thổi|nổi|lặn|chạm|quẫy|khuấy|rời|quay|đi|chạy|bước|cầm|nhặt|lấy|cất|giấu|mua|trả|mở|đóng|đẩy|gõ|bảo|nói|hỏi|dạ|đáp|thưa|ăn|uống|về|bỏ|đặt|bấm|đạp|xé|viết|ôm|dắt|quét|mặc|cởi|leo|trèo)\b"
MOC = r"(sáng|trưa|chiều|tối|đêm|hôm|ngày|mùa|năm|lúc|giờ|bình minh|xế|rạng|nắng|trăng|dưới ao|trên bờ|ngoài sân|trong nhà|nhà bà|bậc đá|đáy|mặt ao)"
VAT = ["sẹo", "quạt", "đèn", "chum", "chõng", "bèo", "bọt", "dép", "rổ", "bậc đá", "vòng nước", "dấu chân", "đồng xu", "liềm", "sợi dây", "gốc tre", "khăn", "nồi", "bát nước", "gang", "bóng", "mồng tơi", "cổ chân"]  # sửa theo từng tập: các vật quan trọng
TRAN_NOI_TAM, TRAN_DAI = 0.08, 30


def doc(p):
    muc, out = "", []
    for l in io.open(p, encoding="utf-8").read().splitlines():
        if l.startswith("## "): muc = l[3:].strip(); continue
        m = re.match(r"\*\(([^)]*)\)\*\s*(.*)", l)
        if not m or not muc: continue
        sac, t = m.group(1), m.group(2)
        thoai = bool(re.match(r"\s*(nó|mẹ|bà|bố|ông|cô|chú|anh|chị|thằng|con)\b", sac)) or t.lstrip().startswith('"')
        t = re.sub(r"\[[^\]]*\]", "", t)
        for c in re.split(r"\s*/+\s*|(?<=[.?!])\s+", t):
            c = c.strip(' "')
            if len(c.split()) >= 1 and re.search(r"\w", c): out.append((muc, c, thoai))
    return out


def soat(p, chi=False):
    C = doc(p); ke = [x for x in C if not x[2]]; thoai = [x for x in C if x[2]]
    do, vang = [], []
    nt = [c for _, c, _ in ke if re.search(NOI_TAM, re.sub(r"ai muốn lên bờ", "", c.lower()))]
    ti = len(nt) / max(1, len(ke))
    if ti > TRAN_NOI_TAM: do.append(f"nội tâm {ti:.0%} > {TRAN_NOI_TAM:.0%} ({len(nt)}/{len(ke)} câu kể)")
    for m, c, _ in ke:
        if len(c.split()) > TRAN_DAI: do.append(f"câu dài {len(c.split())} tiếng [{m[:14]}] «{c[:70]}…»")
    theo_muc = defaultdict(list)
    for m, c, t in C: theo_muc[m].append((c, t))
    for m, ds in theo_muc.items():
        if not any(re.search(CHU_DONG, c.lower()) for c, t in ds if not t): do.append(f"mục «{m}»: bạn không làm gì (chỉ thấy, nhìn, nhớ)")
        dau = next((c for c, t in ds if not t), "")
        if not re.search(MOC, dau.lower()): do.append(f"mục «{m}»: câu mở không có mốc thời gian hay nơi chốn «{dau[:50]}»")
    # gài và trả
    ds_muc = list(theo_muc); xuat = defaultdict(set)
    for m, c, _ in C:
        for v in VAT:
            if re.search(r"\b" + v + r"\b", c.lower()): xuat[v].add(ds_muc.index(m))
    nua = len(ds_muc) / 2
    for v, s in sorted(xuat.items()):
        if len(s) == 1 and min(s) < nua - 0.5: vang.append(f"vật chỉ có một lần, chưa trả: «{v}» (mục {min(s)+1})")
    dk = defaultdict(set)   # điệp khúc: cụm 4 tiếng (hoặc câu thoại ngắn ≥ 2 tiếng) lặp ở ≥ 2 mục
    for m, c, t in C:
        w = re.sub(r"[^\w\s]", "", c.lower()).split()
        if t and 2 <= len(w) <= 6: dk[" ".join(w)].add(m)
        for i in range(len(w) - 3): dk[" ".join(w[i:i + 4])].add(m)
    dk = {k: len(v) for k, v in dk.items() if len(v) >= 2 and not re.match(r"^(bà tư|mười lăm năm|cái bóng)", k)}
    if not dk: vang.append("không có điệp khúc (câu ngắn lặp ở ≥ 2 mục)")
    if chi:
        for x in nt: print("  nội tâm:", x[:90])
        for x in do: print("  ĐỎ  ", x)
        for x in vang: print("  VÀNG", x)
        if dk: print("  điệp khúc:", dk)
    return ti, do, vang


if __name__ == "__main__":
    a = sys.argv[1:]; chi = "--chi-tiet" in a; a = [x for x in a if x != "--chi-tiet"]
    cu = a[a.index("--so") + 1] if "--so" in a else None
    f = a[0]
    if cu:
        t0, d0, v0 = soat(cu); print(f"bản cũ {cu}: nội tâm {t0:.0%}, {len(d0)} đỏ, {len(v0)} vàng")
    ti, d, v = soat(f, chi)
    print(f"RESULT {'ok' if not d else 'fail'} soat_cuon_hut: nội tâm {ti:.0%}, {len(d)} đỏ, {len(v)} vàng")
    sys.exit(0 if not d else 1)
