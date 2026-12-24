#!/usr/bin/env python3
"""Cổng trước thu giọng (0.2.0). Từ kịch bản đã khoá sinh:
  KICH_BAN_SACH.md   bản đưa vào own_voice: *(…)* thành (…) (ghi chú người nói, giọng, mặt; dấu * từng làm own_voice đọc thành câu rỗng),
                     bỏ nhãn dựng hình, [SHORT n], dòng [HÌNH]; đổi nhãn vai `[MẸ] (ghi chú)` thành `(giọng mẹ, ghi chú)`
  NGUOI_NOI.txt      danh sách người nói + mỗi câu thoại chưa rõ người nói một dòng `<số dòng>=?` (mẫu --speakers của own_voice). Có sẵn thì không ghi đè, chỉ kiểm.
  TU_DE_NHAM.txt     câu ngắn, tên riêng dễ bị Whisper nhận sai. Có sẵn thì chỉ báo từ mới.
  python -X utf8 lam_sach.py <KICH_BAN.md> [--out-dir thu-giong] [--cast D:/aitrends-3d-studio-vn/engine/nguoi25d/net25d.js]
0.5.3: câu trong ngoặc kép giao cho NARRATOR (người kể đọc hộ) in một dòng XEM, không chặn.
RESULT ok khi: bản sạch không còn ngoặc vuông hay dấu *, NGUOI_NOI.txt không còn `=?`, mỗi người nói khớp một vai (khi có --cast).
Khớp vai: tên bỏ dấu = mã vai (BÀ TƯ = ba_tu). Tên khác (ÔNG, BÉ) phải khai một dòng trong NGUOI_NOI.txt; công cụ chỉ gợi ý, không tự đoán:
  # VAI BÉ = ban9            hoặc            # VAI RADIO = không hình
--cast trỏ tới file không có, hoặc file không có vai nào, là LỖI (trước đây im lặng bỏ qua). Tự thử: thu_lam_sach.py"""
import argparse, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__)); from _loi import nfc, NHAN_RX
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('--out-dir'); ap.add_argument('--cast', nargs='+', help='bảng vai net25d.js (VAI) và/hoặc thư mục scenes của dự án (đọc thêm mọi speaker: …)'); a = ap.parse_args()
out = a.out_dir or os.path.join(os.path.dirname(os.path.abspath(a.script)), 'thu-giong'); os.makedirs(out, exist_ok=True)

def fold(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')
def speaker_of_note(note):   # giống own_voice.py
    head = note.split(',')[0].strip()
    m = re.match(r'giọng\s+(.+)$', head, re.I)
    if m: return m.group(1).strip().upper()
    w = head.split()
    return w[0].upper() if w and w[0][:1].isupper() else None

LOI = []
sach = []
for n, l in enumerate(nfc(open(a.script, encoding='utf-8-sig').read()).replace('\r', '').split('\n'), 1):
    s = l.rstrip()
    if s.strip().startswith('[HÌNH'): continue
    co_nhan = bool(NHAN_RX.search(s) or re.search(r'\*\([^)]*\)\*|\[/?SHORT \d\]', s))
    s = NHAN_RX.sub('', s); s = re.sub(r'\[/?SHORT \d\]', '', s)
    s = re.sub(r'\*(\([^)]*\))\*', r'\1', s)   # *(bố)*, *(chậm, lạnh)* -> (…): own_voice đọc là ghi chú (người nói, mặt), không đọc thành chữ
    m = re.match(r'^\s*\[([^\]\d:]+)\]\s*(?:\(([^)]*)\))?\s*', s)   # nhãn vai kiểu 5-giong.md: [MẸ] (ghi chú) lời
    if m and m.group(1).isupper():
        ten, note, rest = m.group(1).strip(), (m.group(2) or '').strip(), s[m.end():]
        if fold(ten) in ('nguoi ke', 'narrator'): s = (f'({note}) ' if note else '') + rest
        else: s = f'(giọng {ten.lower()}{", " + note if note else ""}) {rest}'
    s = re.sub(r'[ \t]{2,}', ' ', s).strip()
    if co_nhan and not s: continue   # dòng chỉ có ghi chú/nhãn: bỏ hẳn
    if re.search(r'[\[\]]', s) and not s.startswith('#'): LOI.append(f'dòng gốc {n}: còn ngoặc vuông, own_voice sẽ đọc thành chữ: "{s[:60]}"')
    if re.search(r'(?<!\*)\*(?!\*)', s) and not s.startswith('**'): LOI.append(f'dòng gốc {n}: còn dấu *: "{s[:60]}"')
    sach.append(s)
while sach and not sach[-1]: sach.pop()
p_sach = os.path.join(out, 'KICH_BAN_SACH.md'); open(p_sach, 'w', encoding='utf-8').write('\n'.join(sach) + '\n')

# người nói: như own_voice.parse_script
TOK = re.compile(r'\([^)]*\)|"[^"]*"|“[^”]*”|//|/|[^\s/"“”()]+')
spk, chua_ro, cau_ngan, ten_rieng = set(), [], set(), set()
for n, s in enumerate(sach, 1):
    t = s.strip()
    if not t or t.startswith(('#', '**', '|', '---', '```', '>')): continue
    note_spk = None; note_dau = ''; co_ngoac = '"' in t or '“' in t
    for tok in TOK.findall(t):
        if tok.startswith('('):
            note_spk = speaker_of_note(tok[1:-1]); note_dau = tok[1:-1].split(',')[0].strip()
            if note_spk and not co_ngoac: spk.add(note_spk)
        elif tok[0] in '"“':
            q = tok[1:-1].strip()
            if note_spk: spk.add(note_spk)
            else: chua_ro.append((n, q, note_dau))
            w = re.findall(r'[\wÀ-ỹ]+', q)
            if 0 < len(w) <= 2: cau_ngan.add(q.strip(' .,!?…'))
    if t.startswith('#'): continue
    body = re.sub(r'\([^)]*\)', ' ', t); cum, dau_cau = [], True
    for tok in re.findall(r'[\wÀ-ỹ]+|[.!?…"“”:]', body):   # chữ viết hoa không đứng đầu câu = tên riêng; gộp các chữ hoa liền nhau
        if not tok[0].isalpha(): dau_cau = dau_cau or tok in '.!?…"“”:'; cum and ten_rieng.add(' '.join(cum)); cum = []; continue
        if tok[0].isupper() and not dau_cau: cum.append(tok)
        else: cum and ten_rieng.add(' '.join(cum)); cum = []
        dau_cau = False
    cum and ten_rieng.add(' '.join(cum))
spk.add('NARRATOR')

cast, vai = set(), set()
for p in a.cast or []:   # file .js hoặc thư mục (quét mọi .js, bỏ build/)
    if not os.path.exists(p): LOI.append(f'--cast: không thấy "{p}", chưa kiểm được tên người nói'); continue
    fs = [p] if os.path.isfile(p) else [os.path.join(r, f) for r, ds, ff in os.walk(p) if 'build' not in r.split(os.sep) for f in ff if f.endswith('.js')]
    for f in fs:
        js = nfc(open(f, encoding='utf-8', errors='ignore').read())
        cast |= {x.upper() for x in re.findall(r'speaker\s*:\s*[\'"]([^\'"]+)[\'"]', js)}
        khoi = re.search(r'^const VAI = \{\n(.*?)^\};', js, re.S | re.M)
        vai |= set(re.findall(r'^\s+(\w+): \{', khoi.group(1) if khoi else '', re.M)) | set(re.findall(r'^VAI\.(\w+) = \{', js, re.M))
if a.cast and not cast and not vai and not any(x.startswith('--cast') for x in LOI): LOI.append('--cast: không đọc được vai nào, chưa kiểm được tên người nói')
def ma(ten): return re.sub(r'\s+', '_', fold(ten).strip())
def khop(ten): return ma(ten) in vai or ten.upper() in cast

p_nn = os.path.join(out, 'NGUOI_NOI.txt')
if not os.path.exists(p_nn):
    nn = ['# Người nói chốt cuối (khớp vai trong net25d.js; tên khác thì thêm dòng `# VAI TÊN = mã_vai` hoặc `= không hình`). Không đổi sau khi đã thu.',
          f'# Người nói thấy trong ghi chú: {", ".join(sorted(spk))}',
          '# Mỗi câu thoại chưa rõ người nói: thay ? bằng TÊN. Số dòng tính trong KICH_BAN_SACH.md.']
    for n, q, dau in chua_ro:   # ghi chú viết thường ("bố", "bà Tư") khớp tên vai trong cast thì điền sẵn
        ten = dau.upper() if dau and khop(dau) else None
        nn += [f'# "{q[:60]}"' + (f'  (ghi chú: {dau})' if dau else ''), f'{n}={ten or "?"}']
    open(p_nn, 'w', encoding='utf-8').write('\n'.join(nn) + '\n'); moi_nn = True
else: moi_nn = False
gan, khai = {}, {}
for l in open(p_nn, encoding='utf-8-sig'):
    s = nfc(l).strip()
    m = re.match(r'#\s*VAI\s+(.+?)\s*=\s*(.+)$', s)
    if m: khai[m.group(1).upper()] = m.group(2).strip().lower()
    if s and not s.startswith('#') and '=' in s: k, v = s.rsplit('=', 1); gan[k.strip()] = v.strip().upper()
con_hoi = [k for k, v in gan.items() if v in ('?', '')]
if con_hoi: LOI.append(f'NGUOI_NOI.txt còn {len(con_hoi)} dòng "=?": {", ".join(con_hoi[:10])}')
da_gan = {k for k in gan if k.isdigit()}
for n, q, _ in chua_ro:
    if str(n) not in da_gan and not any(not k.isdigit() and fold(q).startswith(fold(k.strip('"“”'))) for k in gan):
        LOI.append(f'dòng sạch {n}: thoại "{q[:40]}" chưa có người nói (thêm `{n}=TÊN` vào NGUOI_NOI.txt)')
KE = ('narrator', 'nguoi ke', 'nguoi dan'); doc_ho = []   # 0.5.3: lời của nhân vật do chính nhân vật nói (luật C16 của plugin 3D)
for n, q, _ in chua_ro:
    v = gan.get(str(n)) or next((v for k, v in gan.items() if not k.isdigit() and k and fold(q).startswith(fold(k.strip('"“”')))), '')
    if fold(v) in KE and len(re.findall(r'[\wÀ-ỹ]+', q)) >= 2: doc_ho.append((n, q))
tat_ca = (spk | {v for v in gan.values() if v not in ('?', '')}) - {'NARRATOR'}
if cast or vai:
    for x in sorted(tat_ca):
        if x in khai:
            if khai[x] not in vai and khai[x] != 'không hình': LOI.append(f'`# VAI {x} = {khai[x]}`: không có vai này')
            continue
        if khop(x): continue
        gan_giong = sorted(v for v in vai if v.startswith(ma(x) + '_'))
        LOI.append(f'người nói {x} không trùng mã vai nào' + (f' (gần giống: {", ".join(gan_giong)})' if gan_giong else '') + f'; thêm `# VAI {x} = mã_vai` hoặc `# VAI {x} = không hình` vào NGUOI_NOI.txt')

p_tu = os.path.join(out, 'TU_DE_NHAM.txt'); tu_moi = sorted(cau_ngan | ten_rieng | {'Dạ', 'Ừ', 'Hả', 'Vâng'})
if not os.path.exists(p_tu):
    open(p_tu, 'w', encoding='utf-8').write('# Từ dễ bị Whisper nhận sai: soát đúng những chỗ này trong whisper.json sau khi thu.\n' + '\n'.join(tu_moi) + '\n'); them = len(tu_moi)
else:
    co_san = {fold(l.strip()) for l in open(p_tu, encoding='utf-8-sig') if l.strip() and not l.startswith('#')}
    them = [x for x in tu_moi if fold(x) not in co_san]
    if them: print('Từ mới chưa có trong TU_DE_NHAM.txt: ' + ', '.join(them))
    them = len(them)

for x in LOI: print('LỖI  ' + x)
for n, q in doc_ho: print(f'XEM  dòng sạch {n}: người kể đọc hộ lời nhân vật “{q[:60]}”: ghi tên nhân vật vào NGUOI_NOI.txt, hoặc để nguyên nếu Tèo cố ý')
print(f'RESULT {"ok" if not LOI else "fail"} lam_sach: {len(sach)} dòng sạch, người nói {", ".join(sorted(tat_ca)) or "(chỉ NARRATOR)"}; '
      f'{len(chua_ro)} thoại chưa rõ người nói trong ghi chú; NGUOI_NOI.txt {"mới tạo" if moi_nn else "đã có"}; TU_DE_NHAM {them} mục mới; {len(doc_ho)} câu người kể đọc hộ; {len(LOI)} lỗi; {f"đã so tên với {len(vai) or len(cast)} vai" if vai or cast else "CHƯA so tên với bảng vai (thiếu --cast)"}. Thư mục: {out}')
