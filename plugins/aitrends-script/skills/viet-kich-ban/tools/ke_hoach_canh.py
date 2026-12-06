#!/usr/bin/env python3
"""Khung KE_HOACH_CANH.md từ kịch bản: một cảnh mỗi câu (gộp câu quá ngắn), thời lượng theo 210 tiếng/phút
hoặc theo mốc chữ thật (timeline/words.json của plugin 3D). Điền tay các cột Nền, Hình, Góc máy, Tình trạng, Dự phòng.
  python -X utf8 ke_hoach_canh.py --script KICH_BAN.md [--words words.json] [--tpm 210] [--out KE_HOACH_CANH.md]"""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, cau, tu
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('--script', required=True); ap.add_argument('--words'); ap.add_argument('--tpm', type=float, default=210); ap.add_argument('--out'); a = ap.parse_args()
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
sh = {m.start(): m.group(0) for m in re.finditer(r'\[/?SHORT \d\]', raw)}
rows = ['| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |', '|---|---|---|---|---|---|---|---|']
for i, s in enumerate(S):
    tag = ''
    for pos_, t in sh.items():
        if s[0][:20] and s[0][:20] in raw[pos_:pos_ + 400] and raw.find(s[0][:20], pos_) - pos_ < 60: tag = f' {t}'
    rows.append(f'| {i + 1} | {mm(start[i])} | {dur[i]:.1f} |  | (lời: {" ".join(s)[:70]}){tag} |  |  |  |')
tot = start[-1] + dur[-1]
txt = f'# Kế hoạch cảnh (khung tự sinh)\n\n{len(S)} cảnh, {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút. Mốc theo {"giọng thật" if a.words else f"ước tính {a.tpm:.0f} tiếng/phút"}.\n\n' + '\n'.join(rows) + '\n'
open(a.out, 'w', encoding='utf-8').write(txt) if a.out else print(txt)
print(f'RESULT ok ke_hoach_canh: {len(S)} cảnh, {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút', file=sys.stderr)
