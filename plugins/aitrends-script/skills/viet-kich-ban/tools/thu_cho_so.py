#!/usr/bin/env python3
"""Tự thử đường đi của nhãn chỗ sợ (0.5.0): soat_giat -> lam_sach -> ke_hoach_canh trên mẫu của 4-hinh.md phần D.
  python -X utf8 thu_cho_so.py      RESULT ok|fail"""
import os, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8'); D = os.path.dirname(os.path.abspath(__file__)); CC = os.path.join(D, '..', 'defaults', 'kich-ban', 'cong-cu')
sys.path.insert(0, CC); import soat_giat as G
hong = [] if G.thu() else ['soat_giat --thu']
mau = G.MAU.replace('| tối: 1s]\n', '| tối: 1s]\n[B: bóng đen đứng sát giường]\n')
with tempfile.TemporaryDirectory() as t:
    p = os.path.join(t, 'k.md'); chay = lambda *a: subprocess.run([sys.executable, '-X', 'utf8', *a], capture_output=True, text=True, encoding='utf-8')
    open(p, 'w', encoding='utf-8').write(mau); chay(os.path.join(D, 'lam_sach.py'), p, '--out-dir', t)
    sach = open(os.path.join(t, 'KICH_BAN_SACH.md'), encoding='utf-8').read()
    if '[' in sach or sach.count('> LẶNG') != 4: hong.append('bản sạch còn nhãn hoặc mất dòng LẶNG')
    r = chay(os.path.join(D, 'ke_hoach_canh.py'), '--script', p); H = [l for l in r.stdout.splitlines() if l[:3] in [f'| {i}' for i in range(1, 7)]]
    can = {0: '(lời: Đêm ấy', 1: 'GIEO 1', 2: 'scare=hut@0.8', 3: 'scare=face@0 so=mặt nó, gương mặt den=1', 4: 'Mẹ ngủ chưa', 5: 'lap=<id cảnh 2>'}
    if len(H) != 6: hong.append(f'{len(H)} cảnh, phải là 6')
    else:
        for i, chu in can.items():
            if chu not in H[i]: hong.append(f'cảnh {i + 1} thiếu «{chu}»')
        if 'bóng đen' not in H[3] or 'bóng đen' in H[0]: hong.append('[B] của cú giật gắn sai cảnh')
    open(p, 'w', encoding='utf-8').write(mau.replace('> LẶNG 1,5s.\n', '').replace('> LẶNG 2s.\n', ''))   # gài: giật không có lặng sau
    if chay(os.path.join(D, 'ke_hoach_canh.py'), '--script', p).stderr.find('RESULT fail') < 0: hong.append('không báo nhãn [GIẬT] mồ côi')
for h in hong: print('HỎNG  ' + h)
print(f'RESULT {"ok" if not hong else "fail"} thu_cho_so: {len(hong)} hỏng'); sys.exit(1 if hong else 0)
