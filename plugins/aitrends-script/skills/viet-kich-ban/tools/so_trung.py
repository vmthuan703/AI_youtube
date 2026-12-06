#!/usr/bin/env python3
"""So trùng câu chữ với kịch bản cũ: mọi chuỗi từ 8 chữ liền nhau trùng nguyên văn.
  python -X utf8 so_trung.py <kich_ban_moi.md> [--cau-hinh kich-ban/CAU_HINH.md] [--n 8]"""
import argparse, glob, os, re, sys
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, tu
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('file'); ap.add_argument('--cau-hinh', default='D:/AI_youtube/kich-ban/CAU_HINH.md'); ap.add_argument('--n', type=int, default=8); a = ap.parse_args()
root = os.path.dirname(os.path.dirname(os.path.abspath(a.cau_hinh)))
line = next((l for l in open(a.cau_hinh, encoding='utf-8') if 'so trùng' in l.lower()), '')
pats = re.findall(r'`([^`]+)`', line)
files = set()
for p in pats: files |= set(glob.glob(p if os.path.isabs(p) else os.path.join(root, p)))
me = os.path.abspath(a.file); mydir = os.path.dirname(me)
files = [f for f in files if os.path.dirname(os.path.abspath(f)) != mydir]
grams = lambda w: {' '.join(w[i:i + a.n]) for i in range(len(w) - a.n + 1)}
W = tu(' '.join(loi(open(a.file, encoding='utf-8-sig').read()))); G = grams(W); hits = 0
for f in sorted(files):
    g2 = grams(tu(' '.join(loi(open(f, encoding='utf-8-sig', errors='replace').read())))); same = G & g2
    if G and len(same) > 0.15 * min(len(G), len(g2) or 1): print(f'{os.path.relpath(f, root)}: cùng tập (trùng {len(same)}/{len(G)} chuỗi), bỏ qua'); continue
    if same: hits += len(same); print(f'{os.path.relpath(f, root)}: {len(same)} chuỗi trùng, ví dụ: ' + ' | '.join(sorted(same)[:3]))
print(f'RESULT {"ok" if not hits else "fail"} so_trung: {len(files)} kịch bản cũ, {hits} chuỗi {a.n} chữ trùng')
