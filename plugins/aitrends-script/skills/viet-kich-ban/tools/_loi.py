"""Lấy phần lời đọc từ một file kịch bản (.md/.txt): bỏ tiêu đề, dòng [HÌNH], ghi chú *(…)*, dấu nhịp // /, tiền tố NARRATOR:."""
import re
def loi(text):
    out = []
    for l in text.splitlines():
        s = l.strip()
        if not s or s.startswith('#') or s.startswith('[HÌNH') or s.startswith('|') or s.startswith('>'): out.append(''); continue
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
