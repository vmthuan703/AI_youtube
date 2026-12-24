#!/usr/bin/env python3
"""Tự thử đường đi của nhãn chỗ sợ (0.5.0): soat_giat -> lam_sach -> ke_hoach_canh trên mẫu của 4-hinh.md phần D.
  python -X utf8 thu_cho_so.py      RESULT ok|fail"""
import os, re, subprocess, sys, tempfile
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
    # 0.5.1 [GIẬT: giọng]: cảnh giật là chính câu nói, không phải khoảng lặng
    open(p, 'w', encoding='utf-8').write(G.MAU_GIONG.replace('không có ai]\n', 'không có ai]\n[B: bóng cái cổng trên sân]\n')); r = chay(os.path.join(D, 'ke_hoach_canh.py'), '--script', p); H = [l for l in r.stdout.splitlines() if re.match(r'\| \d', l)]
    if len(H) != 5 or 'scare=giong@0 so=tiếng ông' not in H[2] or 'Mở cổng cho ông' not in H[2] or 'bóng cái cổng' not in H[2] or 'scare' in H[1] + H[3]: hong.append('nhãn giọng gắn sai cảnh: ' + ' // '.join(H))
    open(p, 'w', encoding='utf-8').write(G.MAU_GIONG.replace('*(ông, rất nhỏ)* "Mở cổng cho ông." //\n', ''))
    if 'RESULT fail' not in chay(os.path.join(D, 'ke_hoach_canh.py'), '--script', p).stderr: hong.append('không báo [GIẬT: giọng] thiếu câu nói')
    # 0.5.3 [VỌNG]: câu vọng là một cảnh riêng có giong=xa, câu kể trước và sau không dính, nhãn không đổi số chữ
    kc = lambda s: (open(p, 'w', encoding='utf-8').write(s), chay(os.path.join(D, 'ke_hoach_canh.py'), '--script', p))[1]
    for ten, nhan in (('dòng riêng', '[VỌNG: ông]\n'), ('cùng dòng', '[VỌNG: ông] '), ('không tên', '[VỌNG]\n')):
        r = kc('*(chậm)* Tôi cầm cái thước lên xem. //\n' + nhan + '*(ông, chậm)* "Đo xong thì cất thước đi." //\nTôi đặt thước xuống bàn ngay. //\n'); H = [l for l in r.stdout.splitlines() if re.match(r'\| \d', l)]
        if len(H) != 3 or 'giong=xa' not in H[1] or 'cất thước' not in H[1] or 'giong=xa' in H[0] + H[2]: hong.append(f'[VỌNG] {ten} gắn sai cảnh: ' + ' // '.join(H))
    H = [l for l in kc(G.MAU_GIONG.replace('*(ông, rất nhỏ)*', '[VỌNG: ông]\n*(ông, rất nhỏ)*')).stdout.splitlines() if re.match(r'\| \d', l)]
    if len(H) != 5 or 'scare=giong@0' not in H[2] or 'giong=xa' not in H[2]: hong.append('[VỌNG] cùng [GIẬT: giọng] sai: ' + ' // '.join(H))
    if 'RESULT fail' not in kc('Tôi ngồi xuống. //\n[VỌNG: ông]\n> LẶNG 2s.\n').stderr: hong.append('không báo [VỌNG] thiếu câu nói')
    if G.soat(G.MAU_GIONG.replace('*(ông, rất nhỏ)*', '[VỌNG: ông]\n*(ông, rất nhỏ)*'))[0]: hong.append('soat_giat chặn nhầm [VỌNG]')
for h in hong: print('HỎNG  ' + h)
print(f'RESULT {"ok" if not hong else "fail"} thu_cho_so: {len(hong)} hỏng'); sys.exit(1 if hong else 0)
