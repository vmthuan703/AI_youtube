"""Lấy phần lời đọc từ một file kịch bản (.md/.txt): bỏ tiêu đề, dòng [HÌNH], ghi chú *(…)*, dấu nhịp // /, tiền tố NARRATOR:,
và các nhãn dựng hình (0.2.0): [DẤU HIỆU …], [NHỊP: …], [THOẠI THUẦN], [KHÔNG GIAN: …], [CHUYỂN: …], [DÀN VAI: …];
(0.3.0, hợp đồng hình): [Ý: …], [B: …], [GIỮ: …], [CẢNH KHÓ: …]; (0.4.0) [KHUNG: …]; (0.5.3) [VỌNG: …]; (0.5.0) [GIEO: …], [GIEO lặp: …], [HỤT: …], [GIẬT: …], [CHẤP NHẬN: …]."""
import re, unicodedata
NHAN = r'\[(?:DẤU HIỆU|NHỊP|THOẠI THUẦN|KHÔNG GIAN|CHUYỂN|DÀN VAI|VỌNG|(?:Ý|B|GIỮ|CẢNH KHÓ|KHUNG|GIEO(?: lặp(?: \d+)?)?|HỤT|GIẬT|CHẤP NHẬN)\s*:)[^\]]*\]'
NHAN_RX = re.compile(NHAN)
def nfc(s):
    return unicodedata.normalize('NFC', s)
def loi(text):
    out = []
    for l in nfc(text).splitlines():
        s = l.strip()
        if not s or s.startswith('#') or s.startswith('[HÌNH') or s.startswith('|') or s.startswith('>'): out.append(''); continue
        s = NHAN_RX.sub('', s).strip()
        if not s: continue   # dòng chỉ có nhãn: bỏ, không tách đoạn
        s = re.sub(r'^\w[\w ]{0,20}:\s*', lambda m: '' if m.group(0).strip(': ').isupper() else m.group(0), s)
        s = re.sub(r'\*\([^)]*\)\*', '', s); s = re.sub(r'\[/?SHORT \d\]', '', s)
        s = s.replace('//', ' ').replace(' / ', ' ').strip()
        out.append(s)
    paras, cur = [], []
    for s in out:
        if s: cur.append(s)
        elif cur: paras.append(' '.join(cur)); cur = []
    if cur: paras.append(' '.join(cur))
    return paras
def cau(p):
    return [c.strip() for c in re.split(r'(?<=[.!?…])\s+', p) if c.strip()]
def tu(s):
    return re.findall(r"[\wÀ-ỹ]+", s.lower())
