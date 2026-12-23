#!/usr/bin/env python3
"""Chia file lời đọc thành 4 phần cho agent nguoi-doc-lanh đọc lần lượt (để lời đoán không bị lộ kết).
  python -X utf8 chia_phan.py <TAP_LOI_DOC.md> [--out-dir doc-lanh]     In 4 đường dẫn theo thứ tự."""
import argparse, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('file'); ap.add_argument('--out-dir'); a = ap.parse_args()
P = [p.strip() for p in re.split(r'\n\s*\n', open(a.file, encoding='utf-8-sig').read()) if p.strip() and not p.lstrip().startswith('#')]
if len(P) < 4: sys.exit(f'RESULT fail chia_phan: chỉ có {len(P)} đoạn, cần ít nhất 4 đoạn cách dòng')
out = a.out_dir or os.path.join(os.path.dirname(os.path.abspath(a.file)), 'doc-lanh'); os.makedirs(out, exist_ok=True)
n = sum(len(p) for p in P); phan = [[], [], [], []]; dem = 0
for i, p in enumerate(P): phan[min(3, dem * 4 // n)].append(p); dem += len(p)
assert [p for x in phan for p in x] == P
for i, x in enumerate(phan, 1):
    f = os.path.join(out, f'phan_{i}.md'); open(f, 'w', encoding='utf-8').write('\n\n'.join(x) + '\n'); print(f)
print(f'RESULT {"ok" if all(phan) else "fail"} chia_phan: {len(P)} đoạn, ' + ' / '.join(str(sum(len(re.findall(r"\w+", p)) for p in x)) for x in phan) + ' tiếng')
sys.exit(0 if all(phan) else 1)
