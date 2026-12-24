#!/usr/bin/env python3
"""Tự thử phần so tên người nói của lam_sach.py: ca đúng phải ok, ca gài lỗi phải fail.
  python -X utf8 thu_lam_sach.py [net25d.js thật]      RESULT ok|fail"""
import os, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8'); D = os.path.dirname(os.path.abspath(__file__))
VAI = """const VAI = {
  me: { hs: .96 },
  ba_tu: { hs: .88 },
  ba_noi: { hs: .89 },
};
VAI.ong_noi = { hs: 1.03 };
VAI.ong_uot = { ...VAI.ong_noi, uot: 1 };
VAI.ban9 = { ...BE, hs: .7 };
"""
hong = []
def chay(ten, thoai, mong, co, khai='', cast=None, js=VAI):
    with tempfile.TemporaryDirectory() as t:
        k, c = os.path.join(t, 'k.md'), os.path.join(t, 'net25d.js')
        open(k, 'w', encoding='utf-8').write('# T\n\nTrời tối.\n\n' + thoai + '\n'); open(c, 'w', encoding='utf-8').write(js)
        if khai: open(os.path.join(t, 'NGUOI_NOI.txt'), 'w', encoding='utf-8').write(khai)
        c = c if cast is None else cast
        r = subprocess.run([sys.executable, '-X', 'utf8', os.path.join(D, 'lam_sach.py'), k, '--out-dir', t] + (['--cast', c] if c else []), capture_output=True, text=True, encoding='utf-8')
        dat = f'RESULT {mong} ' in r.stdout and co in r.stdout
        print(('đạt  ' if dat else 'HỎNG ') + ten)
        if not dat: hong.append(ten); print(r.stdout[-600:], r.stderr[-600:])
chay('tên đúng mã vai', '(giọng bà Tư) "Con về đi."', 'ok', 'đã so tên với 6 vai')
chay('tên gần giống thì phải khai', '(giọng ông) "Con về đi."', 'fail', 'gần giống: ong_noi, ong_uot')
chay('gõ sai tên', '(giọng bà Tự Lập) "Con về đi."', 'fail', 'không trùng mã vai nào;')
chay('khai vai riêng', '(giọng bé) "Con về đi."', 'ok', 'đã so tên', khai='# VAI BÉ = ban9\n')
chay('khai tiếng không hình', '(giọng radio) "Bản tin đêm nay."', 'ok', 'đã so tên', khai='# VAI RADIO = không hình\n')
chay('khai vai không có', '(giọng bé) "Con về đi."', 'fail', 'không có vai này', khai='# VAI BÉ = ban99\n')
chay('thiếu file bảng vai', '(giọng mẹ) "Con về đi."', 'fail', 'không thấy', cast='khong_co/cast.js')
chay('file không có vai nào', '(giọng mẹ) "Con về đi."', 'fail', 'không đọc được vai nào', js='export const X = 1;\n')
chay('không đưa --cast thì nói rõ', '(giọng mẹ) "Con về đi."', 'ok', 'CHƯA so tên với bảng vai', cast='')
chay('người kể đọc hộ thì nhắc', '*(chậm)* "Nằm im nhé, bác."', 'ok', 'người kể đọc hộ lời nhân vật', khai='5=NARRATOR\n')
chay('nhân vật tự nói thì không nhắc', '*(chậm)* "Nằm im nhé, bác."', 'ok', '0 câu người kể đọc hộ', khai='5=BÀ TƯ\n')
chay('nhãn lời vọng không lọt vào bản thu', '[VỌNG: bà Tư] (giọng bà Tư) "Con về đi."', 'ok', '; 0 lỗi')
if len(sys.argv) > 1: chay('bảng vai thật', '(giọng bà Tư) "Con về đi."', 'ok', 'đã so tên', cast=sys.argv[1])
print(f'RESULT {"fail" if hong else "ok"} thu_lam_sach: {len(hong)} ca hỏng')
