"""soat_doc_tron.py: tìm từ Tèo đọc vấp (quy-tac/TU_KHO_DOC.md) trong lời đọc.
  python soat_doc_tron.py <kịch bản.md hoặc lời đọc.md>
Chỉ bắt đúng từ có trong danh sách; từ khó khác phải đọc thành tiếng mới biết. RESULT ok khi không có từ nào.
"""
import os, re, sys, unicodedata
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
def doc(p): return unicodedata.normalize("NFC", open(p, encoding="utf-8-sig").read())
if len(sys.argv) != 2: sys.exit("cần <kịch bản>")
bang = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quy-tac", "TU_KHO_DOC.md")
hang = [[x.strip() for x in l.strip().strip("|").split("|")] for l in doc(bang).splitlines() if l.startswith("|")][2:]
if not hang: print("RESULT fail soat_doc_tron: danh sách từ trống"); sys.exit(1)
loi = 0
for i, l in enumerate(doc(sys.argv[1]).splitlines(), 1):
    if l.lstrip().startswith(("#", ">", "|", "[HÌNH")): continue
    s = " ".join(re.findall(r"\w+", re.sub(r"\[[^\]]*\]|\*\([^)]*\)\*", " ", l).lower()))
    for h in hang:
        k = " ".join(re.findall(r"\w+", h[0].lower()))
        n = len(re.findall(r"\b" + re.escape(k) + r"\b", s))
        if n: loi += n; print(f"ĐỎ   dòng {i}: «{h[0]}» ×{n}, dùng: {h[1]}")
print(f"RESULT {'ok' if not loi else 'fail'} soat_doc_tron: {loi} chỗ, danh sách {len(hang)} từ")
sys.exit(1 if loi else 0)
