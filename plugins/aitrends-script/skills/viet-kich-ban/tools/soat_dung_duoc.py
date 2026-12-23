#!/usr/bin/env python3
"""Phiếu trả lời "dựng được không" (0.3.0, quy-tac/HOP_DONG_HINH.md): đối chiếu từng cảnh chìa khoá của kịch bản với bảng năng lực của plugin 3D.
  python -X utf8 soat_dung_duoc.py <kich_ban.md> [--cau-hinh kich-ban/CAU_HINH.md] [--root D:/aitrends-3d-studio-vn] [--nang-luc <tools/nang_luc.py>] [--out PHIEU.md]
Cần plugin 3D từ 4.8.0 (tools/nang_luc.py). Tìm nang_luc.py theo thứ tự: --nang-luc, <root>/tools, plugin 3D đã cài (bản cao nhất).
Chỉ so CHỮ với catalog, vai, bối cảnh dựng riêng và sổ lỗi: 🟢 không đảm bảo hình đẹp, chỉ ảnh tĩnh mới chứng minh được.
Mỗi vật dấu hiệu (và mỗi [CẢNH KHÓ], vật của [GIẬT]) được xếp:
  🟢 dựng được hình A     🟡 A chưa chắc nhưng có [B]: xem ảnh tĩnh     🔴 A chưa khớp catalog và chưa có [B] (chặn)
CHẶN (phải sửa): thiếu [Ý]; vật 🟡 hoặc 🔴 mà không có [B] ở lần nào. Dòng cuối: RESULT ok|fail."""
import argparse, glob, importlib.util, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__)); from _loi import nfc, NHAN_RX
sys.stdout.reconfigure(encoding='utf-8')
G, A, R = '🟢', '🟡', '🔴'

def fold(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('--cau-hinh'); ap.add_argument('--root'); ap.add_argument('--nang-luc'); ap.add_argument('--out'); a = ap.parse_args()

# ---- tìm kho dựng và nang_luc.py
root = a.root
ch = nfc(open(a.cau_hinh, encoding='utf-8-sig').read()) if a.cau_hinh and os.path.exists(a.cau_hinh) else ''
if not root:
    m = re.search(r'Kho dựng 3D[^`]*`([^`\s]+)`', ch)
    root = m.group(1) if m else None
cand = [a.nang_luc] if a.nang_luc else []
if root: cand.append(os.path.join(root, 'tools', 'nang_luc.py'))
cache = os.path.expanduser('~/.claude/plugins/cache/ai-youtube/aitrends-3d-studio')
cand += sorted(glob.glob(os.path.join(cache, '*', 'skills', 'make-3d-video', 'kit', 'tools', 'nang_luc.py')),
               key=lambda p: [int(x) if x.isdigit() else 0 for x in re.findall(r'\d+', p.split('aitrends-3d-studio')[-1].split(os.sep)[1])], reverse=True)
nl = next((p for p in cand if p and os.path.exists(p)), None)
if not nl: sys.exit('RESULT fail soat_dung_duoc: không thấy tools/nang_luc.py (cần plugin 3D từ 4.8.0). Truyền --nang-luc <đường dẫn> hoặc cài lại plugin 3D.')
sys.path.insert(0, os.path.dirname(nl))
spec = importlib.util.spec_from_file_location('nang_luc', nl); NL = importlib.util.module_from_spec(spec); spec.loader.exec_module(NL)
kit = os.path.dirname(os.path.dirname(nl))
cap = NL.Capability(root if root and os.path.exists(os.path.join(root, 'engine', 'catalog.json')) else kit)

if a.cau_hinh:   # 0.5.1: bảng người viết đọc có còn khớp kho dựng không (bỏ qua dòng ngày)
    f_ = os.path.join(os.path.dirname(os.path.abspath(a.cau_hinh)), 'NANG_LUC_3D.md'); bo = lambda s: re.sub(r'Tự sinh \S+', '', s.replace('\r', '')).strip()
    if not os.path.exists(f_) or bo(open(f_, encoding='utf-8-sig').read()) != bo(cap.sheet()): print(f'XEM   NANG_LUC_3D.md đã cũ hoặc chưa có: chạy lại  python "{nl}" --root "{cap.root}" --out "{os.path.dirname(f_)}"')
raw = nfc(open(a.script, encoding='utf-8-sig').read()); L = raw.splitlines()
def la_loi(l):
    s = l.strip()
    if not s or s.startswith(('#', '|', '>', '[HÌNH')): return ''
    return NHAN_RX.sub('', re.sub(r'\*\([^)]*\)\*', '', s)).strip()
def cua_so(i):
    out = [L[i - 1]]
    for j in range(i, min(i + 5, len(L))):
        if '[DẤU HIỆU' in L[j] or '[CẢNH KHÓ' in L[j] or L[j].startswith('## '): break
        out.append(L[j])
    return ' '.join(out)
def tag(txt, name):
    return [t.strip() for t in re.findall(r'\[' + name + r'\s*:\s*([^\]]*)\]', txt) if t.strip()]
def cau_truoc(i):   # câu lời gần nhất ở dòng i hoặc trước đó
    for j in range(i - 1, max(-1, i - 8), -1):
        s = re.sub(r'\[THOẠI THUẦN\]|\[/?SHORT \d\]', '', la_loi(L[j])).strip(' /')
        if s: return s[:80] + ('…' if len(s) > 80 else '')
    return ''

# ---- cảnh chìa khoá: gộp theo vật
V = {}   # fold(vật) -> dict
for i, l in enumerate(L, 1):
    for m in re.finditer(r'\[DẤU HIỆU\s*([^:\]]*?)\s*:\s*([^\]]+)\]', l):
        k, v = (m.group(1) or '').strip(), m.group(2).strip()
        w = cua_so(i); d = V.setdefault(fold(v), dict(vat=v, loai='dấu hiệu', dong=[], y=[], b=[], giu=[], cau=[]))
        d['dong'].append(i); d['y'] += tag(w, 'Ý'); d['b'] += tag(w, 'B'); d['giu'] += tag(w, 'GIỮ'); d['cau'].append(f'{k}: ' + cau_truoc(i))
    for m in re.finditer(r'\[GIẬT\s*:([^\]]*)\]', l):   # 0.5.0: «tưởng» đứng thay [Ý]; vật 🟡 🔴 vẫn cần [B]
        o = {x.split(':', 1)[0].strip().lower(): x.split(':', 1)[1].strip() for x in m.group(1).split('|') if ':' in x}; v = o.get('vật', '').split(',')[0].strip()
        if not v or m.group(1).split('|')[0].strip().lower() == 'giọng': continue   # thiếu vật: soat_giat.py đã chặn; giọng (0.5.1) là tiếng, không có vật phải dựng
        w = cua_so(i); d = V.setdefault(fold(v), dict(vat=v, loai='cú giật', dong=[], y=[], b=[], giu=[], cau=[]))
        d['dong'].append(i); d['y'] += tag(w, 'Ý') or ([f'tưởng {o["tưởng"]}, hoá ra {v}'] if o.get('tưởng') else []); d['b'] += tag(w, 'B'); d['giu'] += tag(w, 'GIỮ'); d['cau'].append('giật: ' + cau_truoc(i))
    for m in re.finditer(r'\[CẢNH KHÓ\s*:\s*([^\]]*)\]', l):
        v = m.group(1).strip(); w = cua_so(i)
        d = V.setdefault(fold(v), dict(vat=v, loai='cảnh khó', dong=[], y=[], b=[], giu=[], cau=[]))
        d['dong'].append(i); d['y'] += tag(w, 'Ý'); d['b'] += tag(w, 'B'); d['giu'] += tag(w, 'GIỮ'); d['cau'].append(cau_truoc(i))

CHAN, ROWS = [], []
for d in V.values():
    st = cap.classify(d['vat'])
    if not d['y']: CHAN.append(f'"{d["vat"]}" (dòng {", ".join(map(str, d["dong"]))}): thiếu [Ý: …]')
    b = d['b'][0] if d['b'] else ''
    sb = cap.classify(b) if b else None
    if st['status'] == G: kq, viec = G, 'không'
    elif not b:
        kq = st['status']; viec = 'viết [B: hình dự phòng cùng Ý]'
        CHAN.append(f'"{d["vat"]}" là {st["status"]}: thiếu [B: …] ở mọi lần')
    else: kq, viec = A, 'công cụ chỉ so chữ nên không biết A hay B dựng được: xem ảnh tĩnh của A và B; cả hai hỏng thì chọn đề xuất viết lại'
    ROWS.append((kq, d, st, sb, viec))

# ---- vai và không gian
dv = re.findall(r'\[DÀN VAI:\s*([^\]]+)\]', raw)
vai = []
if dv:
    cur, dep = '', 0
    for ch_ in dv[0]:
        dep += ch_ == '('; dep -= ch_ == ')'
        if ch_ == ',' and dep == 0: vai.append(cur.strip()); cur = ''
        else: cur += ch_
    if cur.strip(): vai.append(cur.strip())
vai_rows = []
for v in vai:
    ten = re.sub(r'\(.*', '', v).strip()
    cands = [ten] + [x.strip() for x in re.split(r'[,:;]', (re.search(r'\(([^)]*)\)', v) or [None, ''])[1]) if x.strip()]
    cands += re.findall(r'[A-ZÀ-Ỹ][\wà-ỹ]+', (re.search(r'\(([^)]*)\)', v) or [None, ''])[1])   # "hồn Tèo" -> Tèo
    rs = [cap.classify(c) for c in cands]
    r = next((x for x in rs if x['status'] == G and x.get('kind') == 'Vai'), rs[0])
    vai_rows.append((ten, r))
mapping = {}
sp = os.path.join(os.path.dirname(a.cau_hinh), (re.search(r'Series đang dùng:\s*`([^`]+)`', ch) or [None, ''])[1]) if a.cau_hinh and ch else None
if sp and os.path.exists(sp):
    mm = re.search(r'Bối cảnh dựng sẵn:\s*(.+)', nfc(open(sp, encoding='utf-8-sig').read()))
    if mm:
        for part in mm.group(1).split(','):
            if '=' in part: k, v = part.split('=', 1); mapping[fold(k.strip())] = v.strip()
kg_rows = []
for kg in dict.fromkeys(x.strip() for x in re.findall(r'\[KHÔNG GIAN:\s*([^\]]+)\]', raw)):
    sid = next((v for k, v in sorted(mapping.items(), key=lambda kv: -len(kv[0])) if k and re.search(r'(?<![a-z0-9])' + re.escape(k) + r'(?![a-z0-9])', fold(kg))), None)
    if sid:
        e = next((x for x in cap.cat['sets'] if x['id'] == sid), None)
        r = cap.classify(e.get('vi', sid) if e else NL.SM.camel_words(sid)); r['via'] = sid
    else:
        r = cap.classify(kg); r['via'] = ''
    kg_rows.append((kg, r))

# ---- phiếu
n = {G: 0, A: 0, R: 0}
for kq, *_ in ROWS: n[kq] += 1
T = ['# Phiếu trả lời: dựng được không', '',
     f'Kịch bản: `{os.path.basename(a.script)}`. Nguồn năng lực: `{nl}` (catalog {cap.cat.get("version", "?")}, {len(cap.lessons)} video trong sổ lỗi). Chỉ so chữ; 🟢 không đảm bảo hình đẹp.', '',
     f'**{len(ROWS)} vật/cảnh chìa khoá: {n[G]} {G}, {n[A]} {A}, {n[R]} {R}.** Chặn: {len(CHAN)}.', '',
     '## Cảnh chìa khoá', '| Vật / cảnh | Dòng | Trạng thái | Vì sao | Ý | B | Việc phải làm |', '|---|---|---|---|---|---|---|']
for kq, d, st, sb, viec in ROWS:
    T.append(f'| {d["vat"]} | {", ".join(map(str, d["dong"]))} | {kq} | {st["why"]}' + (f' ({st["use"]})' if st['use'] else '') +
             f' | {d["y"][0] if d["y"] else "THIẾU"} | {(d["b"][0] + (" → " + sb["status"] if sb else "")) if d["b"] else "—"} | {viec} |')
T += ['', '## Vai trong DÀN VAI', '| Vai | Trạng thái | Ghi chú |', '|---|---|---|']
for ten, r in vai_rows: T.append(f'| {ten} | {r["status"]} | {r["why"]} |')
T += ['', '## Không gian', '| Không gian | Trạng thái | Ghi chú |', '|---|---|---|']
for kg, r in kg_rows: T.append(f'| {kg}{" → `" + r["via"] + "`" if r.get("via") else ""} | {r["status"]} | {r["why"]} |')
kho = [(d, st, sb) for kq, d, st, sb, _ in ROWS if kq == R]
xem = [(d, st, sb) for kq, d, st, sb, _ in ROWS if kq == A]
if kho:
    T += ['', f'## Cảnh {R} thiếu hình dự phòng (chặn)', 'Viết `[B: …]` cho từng cảnh, hoặc chọn một trong các cách viết lại giữ nguyên Ý. Người viết điền khi trao đổi với Tèo.', '']
    for d, st, sb in kho:
        T += [f'- **{d["vat"]}** (dòng {", ".join(map(str, d["dong"]))}). Ý: {d["y"][0] if d["y"] else "THIẾU"}. Đề xuất 1: … Đề xuất 2: … Đề xuất 3: dựng thêm vật (công: …)']
if xem:
    T += ['', f'## Cần ảnh tĩnh trước khi thu giọng ({A}, {len(xem)} cảnh)', 'Ảnh hình A và hình B ở đúng cỡ khung dùng thật, chỉ khi Tèo đồng ý xem. Cả A và B hỏng thì viết lại cùng Ý (đề xuất 1–3), hoặc dựng thêm vật.', '']
    for d, st, sb in xem:
        T += [f'- {d["vat"]} (dòng {", ".join(map(str, d["dong"]))}): A: {d["vat"]}; B: {d["b"][0]}']
T += ['', 'Kịch bản xong khi: không còn CHẶN, mọi cảnh 🟡 đã xem ảnh tĩnh (hoặc Tèo quyết bằng chữ dùng B), cảnh A và B đều hỏng đã có đề xuất viết lại được chọn.']
txt = '\n'.join(T) + '\n'
if a.out: open(a.out, 'w', encoding='utf-8', newline='\n').write(txt)
else: print(txt)
for c in CHAN: print('CHẶN  ' + c)
print(f'RESULT {"ok" if not CHAN else "fail"} soat_dung_duoc: {len(ROWS)} vật/cảnh ({n[G]} {G}, {n[A]} {A}, {n[R]} {R}); {len(CHAN)} chặn' + (f'; phiếu: {a.out}' if a.out else ''))
sys.exit(1 if CHAN else 0)
