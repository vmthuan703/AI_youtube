#!/usr/bin/env python3
"""Soát "hình đọc được" theo kich-ban/quy-tac/4-hinh.md (0.2.0).
  python -X utf8 soat_hinh.py <kich_ban.md> [--cau-hinh kich-ban/CAU_HINH.md] [--tpm 159]
Giới hạn (không gian, vật dấu hiệu, kiểu chuyển) đọc từ hồ sơ series mà CAU_HINH.md trỏ tới; thiếu thì dùng 3/6.
0.5.4: số vai không giới hạn, trừ khi hồ sơ series ghi "Tối đa N vai" hoặc có cờ --max-vai.
In từng lỗi: CHẶN (phải sửa trước khi đưa bản nháp) hoặc XEM (tự soát bằng mắt). Dòng cuối: RESULT ok|fail."""
import argparse, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, cau, tu, nfc, NHAN_RX
sys.stdout.reconfigure(encoding='utf-8')

VI_MO = ['sẹo', 'móng tay', 'móng chân', 'móng', 'ngón chân', 'gót chân', 'khớp ngón', 'khớp tay', 'nổi gai', 'gai ốc', 'da gà', 'mắt đỏ', 'đỏ mắt',
         'cắn môi', 'nốt ruồi', 'lông mi', 'hạt đỗ', 'hạt cơm', 'giọt mồ hôi', 'vết xước', 'mạch máu', 'nếp nhăn', 'mắt cá', 'ngoáy mũi']
CAM_GIAC = ['lạnh', 'ngạt', 'thở', 'sợ', 'rợn', 'tim', 'run', 'tê', 'buốt', 'nghẹn', 'gáy', 'nóng', 'đau', 'ù', 'chóng mặt', 'ớn', 'nặng', 'chìm', 'im lặng', 'tối']

def fold(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')
def co(words, text):
    t = text.lower()
    return [w for w in words if re.search(r'(?<![\wÀ-ỹ])' + re.escape(w) + r'(?![\wÀ-ỹ])', t)]
def tach_vai(s):   # tách theo dấu phẩy ngoài ngoặc
    out, cur, d = [], '', 0
    for ch in s:
        d += ch == '('; d -= ch == ')'
        if ch == ',' and d == 0: out.append(cur.strip()); cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur.strip())
    return out

ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('--cau-hinh'); ap.add_argument('--tpm', type=float, default=159)
ap.add_argument('--max-vai', type=int); ap.add_argument('--max-khong-gian', type=int); ap.add_argument('--max-dau-hieu', type=int); ap.add_argument('--khong-hop-dong', action='store_true', help='bỏ kiểm nhãn [Ý] [B] (kịch bản cũ trước 0.3.0)'); a = ap.parse_args()

# giới hạn từ hồ sơ series
gh = {'vai': None, 'kg': 3, 'dh': 6}; chuyen_ok = []
if a.cau_hinh and os.path.exists(a.cau_hinh):
    ch = nfc(open(a.cau_hinh, encoding='utf-8-sig').read())
    m = re.search(r'Series đang dùng:\s*`([^`]+)`', ch)
    sp = os.path.join(os.path.dirname(a.cau_hinh), m.group(1)) if m else None
    if sp and os.path.exists(sp):
        se = nfc(open(sp, encoding='utf-8-sig').read())
        for k, rx in (('vai', r'Tối đa (\d+) vai'), ('kg', r'Tối đa (\d+) không gian'), ('dh', r'Tối đa (\d+) vật dấu hiệu')):
            mm = re.search(rx, se, re.I)
            if mm: gh[k] = int(mm.group(1))
        mm = re.search(r'Kiểu chuyển:\s*(.+)', se)
        if mm: chuyen_ok = [fold(re.sub(r'\(.*?\)', '', x)).strip(' .') for x in mm.group(1).split(',')]
gh['vai'] = a.max_vai or gh['vai']; gh['kg'] = a.max_khong_gian or gh['kg']; gh['dh'] = a.max_dau_hieu or gh['dh']

raw = nfc(open(a.script, encoding='utf-8-sig').read()); L = raw.splitlines()
CHAN, XEM = [], []

# 4, 5. dàn vai
dv = re.findall(r'\[DÀN VAI:\s*([^\]]+)\]', raw)
if not dv: CHAN.append('thiếu dòng [DÀN VAI: tên (đặc điểm lớn), …] ở đầu kịch bản')
else:
    vai = tach_vai(dv[0]); ten = [re.sub(r'\(.*', '', v).strip() for v in vai]
    dd = [(re.search(r'\(([^)]*)\)', v) or [None, ''])[1].strip() for v in vai]
    if gh['vai'] and len(vai) > gh['vai']: CHAN.append(f'{len(vai)} vai, tối đa {gh["vai"]}: {", ".join(ten)}')
    for t, d in zip(ten, dd):
        if not d: CHAN.append(f'vai "{t}" thiếu đặc điểm hình dáng lớn trong ngoặc')
    seen = {}
    for t, d in zip(ten, dd):
        if d and fold(d) in seen: XEM.append(f'vai "{t}" và "{seen[fold(d)]}" cùng đặc điểm "{d}"')
        seen.setdefault(fold(d), t)
        if d and co(['mồ hôi', 'mặt sợ', 'run'], d): XEM.append(f'vai "{t}" dùng biểu cảm chung (mồ hôi, mặt sợ): chọn đặc điểm đồ/tóc/dáng')

# chia mục theo "## "
muc, cur = [], {'ten': '(đầu kịch bản)', 'dong': []}
for i, l in enumerate(L, 1):
    if l.startswith('## '): muc.append(cur); cur = {'ten': l[3:].strip(), 'dong': []}
    else: cur['dong'].append((i, l))
muc.append(cur)
def la_loi(l):
    s = l.strip()
    if not s or s.startswith(('#', '|', '>', '[HÌNH')): return ''
    return NHAN_RX.sub('', re.sub(r'\*\([^)]*\)\*', '', s)).strip()

# 4. không gian, chuyển
tat_ca_kg = []
for m in muc:
    co_loi = any(la_loi(l) for _, l in m['dong'])
    kg = [x.strip() for _, l in m['dong'] for x in re.findall(r'\[KHÔNG GIAN:\s*([^\]]+)\]', l)]
    if co_loi and m['ten'] != '(đầu kịch bản)' and not kg: CHAN.append(f'mục "{m["ten"]}" thiếu [KHÔNG GIAN: …]')
    if len(set(map(fold, kg))) > 1: CHAN.append(f'mục "{m["ten"]}" có {len(kg)} không gian ({", ".join(kg)}): mỗi mục một không gian chính, tách mục hoặc dùng [CHUYỂN]')
    tat_ca_kg += kg
    for i, l in m['dong']:
        for c in re.findall(r'\[CHUYỂN:\s*([^\]]+)\]', l):
            if chuyen_ok and not any(k and k in fold(c) for k in chuyen_ok): CHAN.append(f'dòng {i}: kiểu chuyển "{c.strip()}" không có trong hồ sơ series ({", ".join(chuyen_ok)})')
kgs = sorted(set(map(fold, tat_ca_kg)))
if len(kgs) > gh['kg']: CHAN.append(f'{len(kgs)} không gian chính, tối đa {gh["kg"]}: {", ".join(sorted(set(tat_ca_kg)))}')

# 1. dấu hiệu
DH = [(i, (m.group(1) or '').strip(), m.group(2).strip()) for i, l in enumerate(L, 1) for m in re.finditer(r'\[DẤU HIỆU\s*([^:\]]*?)\s*:\s*([^\]]+)\]', l)]
if not DH and '[GIẬT:' not in raw: CHAN.append('không có [DẤU HIỆU …] nào: mỗi câu gieo, giật, nhận ra cần một vật lớn đọc được')
for i, k, v in DH:
    if fold(k) not in ('gieo', 'giat', 'nhan ra'): CHAN.append(f'dòng {i}: [DẤU HIỆU] thiếu loại gieo|giật|nhận ra ("{k}")')
    nho = co(VI_MO, v)
    if nho: CHAN.append(f'dòng {i}: vật dấu hiệu "{v}" là chi tiết nhỏ ({", ".join(nho)}): đổi sang vật lớn (băng trắng, bóng lớn, vệt nước…)')
for i, l in enumerate(L, 1):   # 0.5.0: vật của [GIẬT] cũng phải là vật lớn (4-hinh.md phần D)
    for m in re.finditer(r'\[GIẬT\s*:(?!\s*giọng)[^\]]*?vật\s*:\s*([^|\]]+)', l):
        nho = co(VI_MO, m.group(1))
        if nho: CHAN.append(f'dòng {i}: vật giật "{m.group(1).strip()}" là chi tiết nhỏ ({", ".join(nho)}): đổi sang vật lớn')
vat = sorted(set(fold(v) for _, _, v in DH))
if len(vat) > gh['dh']: XEM.append(f'{len(vat)} vật dấu hiệu khác nhau, nên tối đa {gh["dh"]} (kit phải dựng từng vật)')
gieo = [tu(fold(v)) for _, k, v in DH if fold(k) == 'gieo']
for i, k, v in DH:
    if fold(k) == 'nhan ra':
        w = set(tu(fold(v)))
        if not any(len(w & set(g)) >= 2 for g in gieo): XEM.append(f'dòng {i}: cú nhận ra "{v}" không gọi lại vật nào đã gieo')

# 1. câu có chi tiết vi mô mà không có dấu hiệu gần đó (dòng đó hoặc 2 dòng có chữ kế tiếp)
for idx, l in enumerate(L):
    s = la_loi(l)
    if not s: continue
    nho = co(VI_MO, s)
    if not nho: continue
    sau = [x for x in L[idx:idx + 6] if x.strip()][:3]
    if not any('[DẤU HIỆU' in x or '[NHỊP' in x for x in sau): XEM.append(f'dòng {idx + 1}: chi tiết nhỏ ({", ".join(nho)}) không có [DẤU HIỆU] hay [NHỊP] thay thế trên hình: "{s[:70]}"')

# 2. đoạn cảm giác dài thiếu NHỊP
for m in muc:
    # một đoạn = các dòng lời giữa hai mốc (DẤU HIỆU, KHÔNG GIAN, CHUYỂN, khoảng lặng); một [NHỊP] phủ cả đoạn chứa nó
    run, words, feel, start, nhip = [], 0, set(), None, False
    def xet():
        if not run or nhip: return
        giay = words * 60 / a.tpm
        if len(feel) >= 2 and giay >= 10:
            (CHAN if giay >= 20 else XEM).append(f'dòng {start}–{run[-1]}: {giay:.0f} giây tả cảm giác ({", ".join(sorted(feel))}) không có [NHỊP: …] hay [DẤU HIỆU]')
    for i, l in m['dong']:
        if re.search(r'\[(DẤU HIỆU|KHÔNG GIAN|CHUYỂN)', l) or l.startswith('>'):
            xet(); run, words, feel, start, nhip = [], 0, set(), None, False
        if '[NHỊP' in l: nhip = True
        s = la_loi(l)
        if s and not re.search(r'["“]', s):
            run.append(i); start = start or i; words += len(tu(s)); feel |= set(co(CAM_GIAC, s))
    xet()

# 6. nhãn hợp đồng hình (0.3.0, quy-tac/HOP_DONG_HINH.md): mỗi [DẤU HIỆU] và [CẢNH KHÓ] cần [Ý: …] ngay sau (cùng dòng hoặc ≤5 dòng sau)
def cua_so(i):   # i: số dòng (1 = đầu); lấy dòng đó và các dòng sau tới dấu hiệu kế tiếp hoặc mục kế tiếp
    out = [L[i - 1]]
    for j in range(i, min(i + 5, len(L))):
        if '[DẤU HIỆU' in L[j] or '[CẢNH KHÓ' in L[j] or L[j].startswith('## '): break
        out.append(L[j])
    return ' '.join(out)
CK = [(i, m.group(1).strip()) for i, l in enumerate(L, 1) for m in re.finditer(r'\[CẢNH KHÓ\s*:\s*([^\]]*)\]', l)]
if not a.khong_hop_dong:
    for i, k, v in DH:
        if not re.search(r'\[Ý\s*:\s*[^\]\s][^\]]*\]', cua_so(i)): CHAN.append(f'dòng {i}: [DẤU HIỆU {k}: {v}] thiếu [Ý: điều người xem phải cảm thấy] ngay sau')
    for i, v in CK:
        if not v: CHAN.append(f'dòng {i}: [CẢNH KHÓ: …] để trống')
        elif not re.search(r'\[Ý\s*:\s*[^\]\s][^\]]*\]', cua_so(i)): CHAN.append(f'dòng {i}: [CẢNH KHÓ: {v}] thiếu [Ý: …] ngay sau')
    co_b = {fold(v) for i, k, v in DH if re.search(r'\[B\s*:\s*[^\]\s]', cua_so(i))}
    thieu_b = sorted({v for _, _, v in DH if fold(v) not in co_b})
    if thieu_b: XEM.append(f'{len(thieu_b)} vật dấu hiệu chưa có [B: hình dự phòng] ở lần nào: {"; ".join(thieu_b)} (soat_dung_duoc sẽ chặn nếu vật là 🟡 hoặc 🔴)')
    n_giu = len(re.findall(r'\[GIỮ\s*:', raw))
    if n_giu > 6: XEM.append(f'{n_giu} chỗ [GIỮ], nên tối đa khoảng 6: giữ quá nhiều thì bên dựng không còn chỗ nhượng bộ')
    if len(re.findall(r'\[GIỮ\s*:\s*\]', raw)): CHAN.append('có [GIỮ: ] để trống: ghi lý do ngắn')

# 3. tỉ lệ thoại thuần
n_cau = sum(len(cau(p)) for p in loi(raw)); n_tt = raw.count('[THOẠI THUẦN]')
if n_cau and n_tt / n_cau > 0.15: XEM.append(f'[THOẠI THUẦN] {n_tt}/{n_cau} câu ({100 * n_tt / n_cau:.0f}%), nên ≤15%: kịch bản đang kể thay vì cho thấy')

N_Y, N_B, N_GIU = (len(re.findall(r'\[' + t + r'\s*:', raw)) for t in ('Ý', 'B', 'GIỮ'))
for x in CHAN: print('CHẶN  ' + x)
for x in XEM: print('XEM   ' + x)
print(f'RESULT {"ok" if not CHAN else "fail"} soat_hinh: {len(muc) - 1} mục, {len(kgs)} không gian, {len(DH)} dấu hiệu ({len(vat)} vật), '
      f'{n_tt} thoại thuần / {n_cau} câu; {N_Y} [Ý], {N_B} [B], {N_GIU} [GIỮ]; {len(CHAN)} chặn, {len(XEM)} xem lại. Giới hạn: vai {gh["vai"] or "không"}, không gian {gh["kg"]}, vật {gh["dh"]}. '
      f'Cổng "một câu = một khoảnh khắc": soát tay.')
