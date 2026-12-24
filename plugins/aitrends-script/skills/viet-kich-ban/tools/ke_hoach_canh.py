#!/usr/bin/env python3
"""Khung KE_HOACH_CANH.md từ kịch bản: một cảnh mỗi câu (gộp câu quá ngắn), thời lượng theo tốc độ giọng (mặc định 159 tiếng/phút, giọng Tèo sau khi chỉnh ở mức 2)
hoặc theo mốc chữ thật (timeline/words.json của plugin 3D).
0.5.0: mỗi `> LẶNG Ns` (từ 1 giây) là một cảnh không lời; [GIEO] [HỤT] [GIẬT] chuyển thành tuỳ chọn plan.txt của plugin 3D (4-hinh.md phần D). 0.5.3: câu sau [VỌNG: ai] là một cảnh riêng có `giong=xa`. Điền tay các cột Nền, Hình, Góc máy, Tình trạng, Dự phòng.
  python -X utf8 ke_hoach_canh.py --script KICH_BAN.md [--words words.json] [--tpm 159] [--out KE_HOACH_CANH.md]"""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__)); from _loi import loi, cau, tu, nfc, NHAN_RX
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('--script', required=True); ap.add_argument('--words'); ap.add_argument('--tpm', type=float, default=159); ap.add_argument('--out'); a = ap.parse_args()
raw = open(a.script, encoding='utf-8-sig').read()
def tach_vong(text):   # 0.5.3: [VỌNG: ai] (cùng dòng hoặc dòng trên) -> nhãn đứng riêng, câu nói thành một đoạn riêng = một cảnh riêng
    rx = re.compile(r'\[VỌNG(?:\s*:\s*([^\]]*))?\]'); out, dang = [], False
    for l in nfc(text).splitlines():
        m = None if l.lstrip().startswith('#') else rx.search(l)
        if m:
            out += ['', f'[VỌNG: {(m.group(1) or "").strip() or "nhân vật"}]']; dang = True; l = rx.sub('', l)
            if not l.strip(): continue
        if dang and loi(l): out += [l, '']; dang = False
        else: out.append(l)
    return '\n'.join(out) + '\n'
raw = tach_vong(raw)
# 0.5.0: khoảng lặng và nhãn chỗ sợ, xếp theo số đoạn lời đứng trước (dòng `>` luôn tách đoạn nên lặng luôn nằm giữa hai đoạn)
DONG = nfc(raw).splitlines(); SU = {}; B_GIAT = None; B_CUA_GIAT = set(); so_f = lambda x: float(x.replace(',', '.'))
for n, l in enumerate(DONG):
    if l.lstrip().startswith('#'): continue
    m = re.match(r'\s*>.*?LẶNG\s*(\d+(?:[.,]\d+)?)\s*s\.?\s*(.*)', l, re.I)
    ds = [('lang', so_f(m.group(1)), m.group(2).strip())] if m else [(k, so, v.strip()) for k, so, v in re.findall(r'\[(GIEO lặp|GIEO|HỤT|GIẬT|VỌNG)(?: (\d+))?\s*:\s*([^\]]*)\]', l)]
    if not m and not ds and B_GIAT is not None:   # [B: …] đứng sau [GIẬT] thuộc về cảnh giật, không thuộc câu trước đó
        b = re.findall(r'\[B\s*:\s*([^\]]*)\]', l)
        if b: ds = [('B', '', b[0].strip())]; B_CUA_GIAT.add(l.strip())
        elif loi(l): B_GIAT = None
    if ds and ds[0][0] != 'B': B_GIAT = n if ds[-1][0] == 'GIẬT' else None
    if ds: SU.setdefault(len(loi('\n'.join(DONG[:n + 1]))), []).extend(ds)
S, LANG, NHAN_SO, cho = [], {}, {}, []   # S: cảnh = danh sách câu ([] = không lời); LANG[i] = (giây, mô tả); NHAN_SO[i] = nhãn chỗ sợ
cho_g = []; MO_COI = []; la_giong = lambda v: v.split('|')[0].strip().lower() == 'giọng'   # 0.5.1: [GIẬT: giọng] gắn vào câu nói ngay sau, không vào khoảng lặng
gop = False                              # câu đang mở còn ngắn thì gộp câu sau, nhưng không gộp qua khoảng lặng
def su_kien(k):
    global gop, cho
    for ten, x, v in SU.get(k, []):
        if ten == 'lang':
            if cho_g: MO_COI.append(f'[{cho_g[0][0]}: {cho_g[0][2][:40]}]: ngay sau phải là câu nói'); cho_g.clear()
            if x < 1 and not cho: continue
            LANG[len(S)] = (x, v); S.append([]); gop = False
            for t in cho: NHAN_SO.setdefault(len(S) - 1, []).append(t)
            cho = []
        elif ten.startswith('GIEO') and S: NHAN_SO.setdefault(len(S) - 1, []).append((ten, x, v))
        else: (cho_g if (ten == 'GIẬT' and la_giong(v)) or ten == 'VỌNG' or (ten == 'B' and cho_g) else cho).append((ten, x, v))
P = loi(raw)
for k, p in enumerate(P):
    su_kien(k)
    if cho_g:   # cả câu gây sợ là một cảnh riêng
        S.append(cau(p)); NHAN_SO.setdefault(len(S) - 1, []).extend(cho_g); cho_g.clear(); gop = False; continue
    for c0 in cau(p):   # câu dài hơn 6 s: tách ở dấu phẩy gần giữa
        w = tu(c0); cm = [m.end() for m in re.finditer(r',\s', c0)]; hai = [c0]
        if len(w) * 60 / a.tpm > 6 and cm: j = min(cm, key=lambda x: abs(x - len(c0) / 2)); hai = [c0[:j].strip(), c0[j:].strip()]
        for c in hai:   # gộp câu < 1.5 s với câu sau
            if gop and len(tu(' '.join(S[-1]))) * 60 / a.tpm < 1.5: S[-1].append(c)
            else: S.append([c]); gop = True
su_kien(len(P))
MO_COI += [f'[{t}: {v[:40]}]: ngay sau phải có dòng > LẶNG' for t, _, v in cho] + [f'[{t}: {v[:40]}]: ngay sau phải là câu nói' for t, _, v in cho_g]   # [HỤT]/[GIẬT] không có khoảng lặng ngay sau
dur = [LANG[i][0] if i in LANG else len(tu(' '.join(s))) * 60 / a.tpm for i, s in enumerate(S)]; start = [sum(dur[:i]) for i in range(len(S))]
if a.words:
    wj = json.load(open(a.words, encoding='utf-8-sig')); W = wj.get('words', wj) if isinstance(wj, dict) else wj
    norm = lambda x: re.sub(r'[^\w]', '', x.lower()); WN = [norm(w.get('word') or w.get('w') or '') for w in W]; pos = 0
    truoc = {}   # cảnh có lời thứ i -> giây kết thúc của chữ đứng ngay trước nó
    for i, s in enumerate(S):
        if not s: continue
        first = tu(s[0])[:3]; k = next((j for j in range(pos, len(WN) - len(first) + 1) if WN[j:j + len(first)] == first), None)
        if k is not None: start[i] = W[k].get('start', W[k].get('s')); truoc[i] = W[k - 1].get('end', W[k - 1].get('e')) if k else 0; pos = k + 1
    end = W[-1].get('end', 0); i = 0
    while i < len(S):   # khoảng lặng thật chia cho các cảnh không lời theo tỉ lệ đã ghi
        if S[i]: i += 1; continue
        j = i
        while j < len(S) and not S[j]: j += 1
        t0, t1 = (truoc[j], start[j]) if j in truoc else (end, end + sum(dur[i:j])); tong = sum(dur[i:j])
        for x in range(i, j): start[x] = t0 + (t1 - t0) * sum(dur[i:x]) / tong
        i = j
    end = max(end, start[-1] + (dur[-1] if not S[-1] else 0)); dur = [(start[i + 1] if i + 1 < len(S) else end) - start[i] for i in range(len(S))]
mm = lambda t: f'{int(t // 60)}:{int(t % 60):02d}'
# nhãn hình đọc được (0.2.0): [KHÔNG GIAN] -> cột Nền; [DẤU HIỆU], [NHỊP], [THOẠI THUẦN] -> cột Hình, gắn vào câu đứng ngay trước (THOẠI THUẦN: câu ngay sau)
NH, KG, kg_now, last, cho_tt = [], [], '', None, False
for l in nfc(raw).splitlines():
    if l.lstrip().startswith('#'): continue   # dòng tiêu đề/ghi chú đầu file có thể nhắc tên nhãn ("[KHÔNG GIAN]") mà không phải nhãn thật
    if l.strip() in B_CUA_GIAT: continue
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
    txt = ' '.join(s); return [] if not s else [t for k, t, _ in NH if k and k in txt]
def nen_canh(s):
    txt = ' '.join(s); return next((v for k, v in KG if k and k in txt), '')
du_giat = []; KIEU = {'mặt': 'face', 'tay': 'hand', 'tiếng': 'sound', 'im': 'im', 'giọng': 'giong'}; KHUNG = []; GIAT = []; sach = lambda v: v.replace('|', ';')
def cho_so(i):   # -> (chữ cho cột Hình, cột Góc máy)
    h, g = [], []; du_giat.clear()
    for ten, x, v in NHAN_SO.get(i, []):
        if ten == 'GIEO': KHUNG.append(i + 1); h.append(f'[GIEO {len(KHUNG)}: {sach(v)}]')
        elif ten == 'GIEO lặp':
            k = KHUNG[int(x) - 1 if x else -1] if KHUNG and (not x or int(x) <= len(KHUNG)) else '?'
            h.append(f'[GIEO lặp: {sach(v)}] lap=<id cảnh {k}>'); g.append(f'đúng khung cảnh {k}, chỉ đổi một thứ')
        elif ten == 'B': du_giat.append(sach(v))
        elif ten == 'VỌNG': h.append('giong=xa'); g.append(f'giữ ở người đang nghe, không cho thấy {sach(v)} mở miệng')
        elif ten == 'HỤT': h.append(f'[HỤT: {sach(v)}] scare=hut@0.8 sfx=<tiếng thật>@0.8'); g.append('lia tới chỗ có tiếng: không có gì; rồi lia về')
        else:
            o = [y.strip() for y in v.split('|')]; d = {y.split(':', 1)[0].strip().lower(): y.split(':', 1)[1].strip() for y in o[1:] if ':' in y}; toi = re.match(r'\d+(?:[.,]\d+)?', d.get('tối', ''))
            nhan = any('[CHẤP NHẬN:' in ' '.join(DONG[max(0, n - 2):n + 3]) for n, z in enumerate(DONG) if v in z)
            GIAT.append(i + 1); h.append(f'[GIẬT] scare={KIEU.get(o[0].lower(), "?" + o[0])}@0 so={d.get("vật", "?")}' + (f' den={so_f(toi.group(0)):g}' if toi else '') + (' gieo=1' if nhan else '') + (' (cú đầu tiên: dựng thử cho Tèo xem trước)' if len(GIAT) == 1 else ''))
            if la_giong(v): g.append('đứng yên ở chỗ người nghe đang nhìn, không cho thấy ai nói')
            if d.get('tưởng'): g.append(f'cảnh trước nhìn sai chỗ, người xem đang tưởng: {d["tưởng"]}')
    return ' '.join(h), '; '.join(g)
sh = {m.start(): m.group(0) for m in re.finditer(r'\[/?SHORT \d\]', raw)}
rows = ['| # | Mốc | Giây | Nền | Hình | Góc máy | Tình trạng | Dự phòng |', '|---|---|---|---|---|---|---|---|']
for i, s in enumerate(S):
    tag = ''
    for pos_, t in sh.items():
        if s and s[0][:20] and s[0][:20] in raw[pos_:pos_ + 400] and raw.find(s[0][:20], pos_) - pos_ < 60: tag = f' {t}'
    tags_ = list(dict.fromkeys(nhan_canh(s)))   # 0.3.0: [B: …] đi vào cột Dự phòng, nhãn khác vào cột Hình
    nh = ' '.join(t for t in tags_ if not t.startswith('[B:')); du = ' '.join(t[3:-1].strip() for t in tags_ if t.startswith('[B:'))
    so_h, so_g = cho_so(i)
    if not s:   # cảnh không lời: neo +giây = bắt đầu sau cảnh trước bấy nhiêu giây
        nen = next((n for n in (nen_canh(x) for x in S[i::-1] + S[i:] if x) if n), '')
        rows.append(f'| {i + 1} | {mm(start[i])} | {dur[i]:.1f} | {nen} | (không lời{f", neo +{start[i] - start[i - 1]:.1f}" if i else ""}) {sach(LANG[i][1])}{" " + so_h if so_h else ""} | {so_g} |  | {' '.join(du_giat)} |'); continue
    if so_h: nh = (nh + ' ' + so_h).strip()
    rows.append(f'| {i + 1} | {mm(start[i])} | {dur[i]:.1f} | {nen_canh(s)} | (lời: {" ".join(s)[:70]}){tag}{" " + nh if nh else ""} | {so_g} |  | {" ".join([du, *du_giat]).strip()} |')
tot = start[-1] + dur[-1]
txt = f'# Kế hoạch cảnh (khung tự sinh)\n\n{len(S)} cảnh, {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút. Mốc theo {"giọng thật" if a.words else f"ước tính {a.tpm:.0f} tiếng/phút"}.\n\n' + '\n'.join(rows) + '\n'
open(a.out, 'w', encoding='utf-8').write(txt) if a.out else print(txt)
for x in MO_COI: print(f'LỖI  {x}, nhãn này chưa vào kế hoạch cảnh', file=sys.stderr)
print(f'RESULT {"fail" if MO_COI else "ok"} ke_hoach_canh: {len(S)} cảnh ({len(LANG)} không lời, {len(GIAT)} cú giật), {tot / 60:.1f} phút, {len(S) / (tot / 60):.1f} cảnh/phút', file=sys.stderr)
