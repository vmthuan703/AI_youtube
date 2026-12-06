#!/usr/bin/env python3
"""Soát dấu hiệu AI (vòng A lọc, vòng B đếm) theo kich-ban/quy-tac/QUY_TAC_TRANH_DAU_HIEU_AI.md.
  python -X utf8 soat_ai.py <kich_ban.md>      In từng lỗi kèm câu, cuối cùng một dòng RESULT."""
import re, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, cau, tu
sys.stdout.reconfigure(encoding='utf-8')
raw = open(sys.argv[1], encoding='utf-8-sig').read(); P = loi(raw); T = ' '.join(P); N = len(tu(T))
CAM = ['—', 'không chỉ', 'mà còn', 'trong bối cảnh', 'trong thời đại', 'trong thế giới ngày nay', 'góp phần', 'đóng vai trò', 'tóm lại', 'nhìn chung', 'kết luận lại',
       'đáng chú ý', 'có thể nói', 'có thể thấy rằng', 'điều quan trọng cần lưu ý', 'cần lưu ý rằng', 'là minh chứng', 'là lời nhắc nhở', 'đánh dấu một bước ngoặt',
       'để lại dấu ấn', 'bức tranh toàn cảnh', 'hãy cùng khám phá', 'hy vọng bài viết', 'mang lại giá trị', 'đóng góp không nhỏ', 'nâng tầm', 'kiến tạo', 'tối ưu hoá', 'đa chiều', 'đa diện']
A = []
low = T.lower()
for c in CAM:
    for m in re.finditer(re.escape(c), low): A.append(f'cụm cấm "{c}": …{T[max(0, m.start() - 30):m.end() + 30]}…')
for m in re.finditer(r'không phải[^.!?]{0,60}mà là', low): A.append(f'song song phủ định: …{T[m.start():m.end()]}…')
if re.search(r'[“”‘’]', T) and re.search(r'["\']', T): A.append('trộn nháy cong và nháy thẳng')
if re.search(r'\*\*[^*]+\*\*', raw): A.append('có in đậm **…**')
if re.search(r'[\U0001F300-\U0001FAFF\u2600-\u27BF]', raw): A.append('có emoji')
if re.search(r'\[(Tên|Năm|TODO|\.\.\.)\]|INSERT_|xx-xx', raw): A.append('còn chỗ trống chưa điền')
NOI = r'^(bên cạnh đó|hơn nữa|mặt khác|đồng thời|trong khi đó)\b'
B = []
k500 = max(1, N / 500)
ba = [m.group(0) for p in P for c in cau(p) for m in re.finditer(r'(?:[^,.!?]{1,25}, ){2}[^,.!?]{1,25} (?:và|hay|hoặc) [^,.!?]{1,25}', c)]
if len(ba) > k500: B.append(f'bộ ba: {len(ba)} (tối đa {k500:.1f} cho {N} chữ): ' + ' | '.join(x[:50] for x in ba[:4]))
duoi = [c for p in P for c in cau(p) if re.search(r', (qua đó|góp phần|thể hiện|từ đó tạo nên|cho thấy)', c.lower())]
if len(duoi) > k500: B.append(f'đuôi phân tích: {len(duoi)}: ' + ' | '.join(x[:60] for x in duoi[:3]))
prev = None
for i, p in enumerate(P):
    cs = cau(p)
    for a, b in zip(cs, cs[1:]):
        if re.match(NOI, a.lower()) and re.match(NOI, b.lower()): B.append(f'đoạn {i + 1}: hai câu nối máy móc liền nhau')
    if len(cs) >= 4:
        L = [len(tu(c)) for c in cs]
        if not (min(L) <= 6 and max(L) >= 25): B.append(f'đoạn {i + 1}: {len(cs)} câu nhưng thiếu câu ≤6 chữ hoặc ≥25 chữ (ngắn nhất {min(L)}, dài nhất {max(L)})')
ns = [len(cau(p)) for p in P]
for i in range(len(ns) - 2):
    if ns[i] == ns[i + 1] == ns[i + 2] and ns[i] > 1: B.append(f'đoạn {i + 1}–{i + 3}: ba đoạn liền cùng {ns[i]} câu')
dung = [p for p in P if len(cau(p)) == 1 and len(tu(p)) <= 6]
if len(dung) > max(1, N / 800): B.append(f'câu ngắn đứng riêng một đoạn (kiểu gây kịch tính; với kịch bản một dòng một nhịp, xem lại bằng tai): {len(dung)} (tối đa {max(1, N / 800):.1f})')
for x in A: print('A  ' + x)
for x in B: print('B  ' + x)
print(f'RESULT {"ok" if not A and not B else "fail"} soat_ai: {N} chữ, {len(P)} đoạn, vòng A {len(A)} lỗi, vòng B {len(B)} lỗi (vòng C và 4 cổng cụ thể hoá: soát tay)')
