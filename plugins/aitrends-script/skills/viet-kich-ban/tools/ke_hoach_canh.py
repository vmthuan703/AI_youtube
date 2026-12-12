#!/usr/bin/env python3
"""Khung KE_HOACH_CANH.md từ kịch bản: một cảnh mỗi câu (gộp câu quá ngắn), thời lượng theo tốc độ giọng (mặc định 165 tiếng/phút, giọng Tèo)
hoặc theo mốc chữ thật (timeline/words.json của plugin 3D). Điền tay các cột Nền, Hình, Góc máy, Tình trạng, Dự phòng.
  python -X utf8 ke_hoach_canh.py --script KICH_BAN.md [--words words.json] [--tpm 165] [--out KE_HOACH_CANH.md]"""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, cau, tu, nfc, NHAN_RX
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('--script', required=True); ap.add_argument('--words'); ap.add_argument('--tpm', type=float, default=165); ap.add_argument('--out'); a = ap.parse_args()
raw = open(a.script, encoding='utf-8-sig').read()
C = []
for c in (c for p in loi(raw) for c in cau(p)):   # câu dài hơn 6 s: tách ở dấu phẩy gần giữa
    w = tu(c); cm = [m.end() for m in re.finditer(r',\s', c)]
    if len(w) * 60 / a.tpm > 6 and cm:
        k = min(cm, key=lambda x: abs(x - len(c) / 2)); C += [c[:k].strip(), c[k:].strip()]
    else: C.append(c)
S = []   # scenes: list of sentences, gộp câu < 1.5 s với câu sau
for c in C:
    if S and len(tu(' '.join(S[-1]))) * 60 / a.tpm < 1.5: S[-1].append(c)
    else: S.append([c])
dur = [len(tu(' '.join(s))) * 60 / a.tpm for s in S]; start = [sum(dur[:i]) for i in range(len(S))]
if a.words:
    wj = json.load(open(a.words, encoding='utf-8-sig')); W = wj.get('words', wj) if isinstance(wj, dict) else wj
    norm = lambda x: re.sub(r'[^\w]', '', x.lower()); WN = [norm(w.get('word') or w.get('w') or '') for w in W]; pos = 0
    for i, s in enumerate(S):
        first = tu(s[0])[:3]; k = next((j for j in range(pos, len(WN) - 2) if WN[j:j + len(first)] == first), None)
        if k is not None: start[i] = W[k].get('start', W[k].get('s')); pos = k + 1
    end = W[-1].get('end', 0); dur = [(start[i + 1] if i + 1 < len(S) else end) - start[i] for i in range(len(S))]
mm = lambda t: f'{int(t // 60)}:{int(t % 60):02d}'
# nhãn hình đọc được (0.2.0): [KHÔNG GIAN] -> cột Nền; [DẤU HIỆU], [NHỊP], [THOẠI THUẦN] -> cột Hình, gắn vào câu đứng ngay trước (THOẠI THUẦN: câu ngay sau)
NH, KG, kg_now, last, cho_tt = [], [], '', None, False
for l in nfc(raw).splitlines():
    if l.lstrip().startswith('#'): continue   # dòng tiêu đề/ghi chú đầu file có thể nhắc tên nhãn ("[KHÔNG GIAN]") mà không phải nhãn thật
    tags = NHAN_RX.findall(l); body = [c for p in loi(l) for c in cau(p)]
    for t in tags:
        if t.startswith('[KHÔNG GIAN:'): kg_now = t[1:-1].split(':', 1)[1].strip()
    if body:
        for c in body: KG.append((c[-20:], kg_now))
        if '[THOẠI THUẦN]' in l or cho_tt: NH.append((body[0][:20], '[THOẠI THUẦN]', 'dau')); cho_tt = False
        last = body[-1]
    elif '[THOẠI THUẦN]' in tags: cho_tt = True
    for t in tags:
        if t.startswith(('[DẤU HIỆU', '[NHỊP', '[Ý', '[GIỮ', '[CẢNH KHÓ', '[B:')) and last: NH.append((last[-20:], t, 'cuoi'))
def nhan_canh(s):
    txt = ' '.join(s); return [t for k, t, _ in NH if k and k in txt]
def nen_canh(s):
    txt = ' '.join(s); return next((v for k, v in KG if k and k in txt), '')
sh = {m.start(): m.group(0) for m in re.finditer(r'\[/?SHORT \d\]', raw)}
rows = ['| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |', '|---|---|---|---|---|---|---|---|']
for i, s in enumerate(S):
    tag = ''
    for pos_, t in sh.items():
        if s[0][:20] and s[0][:20] in raw[pos_:pos_ + 400] and raw.find(s[0][:20], pos_) - pos_ < 60: tag = f' {t}'
    tags_ = list(dict.fromkeys(nhan_canh(s)))   # 0.3.0: [B: …] đi vào cột Dự phòng, nhãn khác vào cột Hình
    nh = ' '.join(t for t in tags_ if not t.startswith('[B:')); du = ' '.join(t[3:-1].strip() for t in tags_ if t.startswith('[B:'))
    rows.append(f'| {i + 1} | {mm(start[i])} | {dur[i]:.1f} | {nen_canh(s)} | (lời: {" ".join(s)[:70]}){tag}{" " + nh if nh else ""} |  |  | {du} |')
tot = start[-1] + dur[-1]
txt = f'# Kế hoạch cảnh (khung tự sinh)\n\n{len(S)} cảnh, {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút. Mốc theo {"giọng thật" if a.words else f"ước tính {a.tpm:.0f} tiếng/phút"}.\n\n' + '\n'.join(rows) + '\n'
open(a.out, 'w', encoding='utf-8').write(txt) if a.out else print(txt)
print(f'RESULT ok ke_hoach_canh: {len(S)} cảnh, {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút', file=sys.stderr)
