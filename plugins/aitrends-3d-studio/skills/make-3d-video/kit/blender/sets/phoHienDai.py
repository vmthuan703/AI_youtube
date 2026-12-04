# Phố Việt Nam hiện đại (2020s): nhà ống 3-5 tầng san sát, biển hiệu, dây điện, cây xanh, vỉa hè gạch, xe máy (nguồn mẫu: engine/vn_book.json, "phố")
# road z -4..4, pavement 4..7.4 both sides (y .14), house fronts at z = -7.4 (far row) and 7.4 (near row, o.front: false hides it)
from bl_kit import *
from props_vn import *
STATES = ['day', 'dusk', 'night']
S0, ZF = .14, 7.4
# (width, floors, wall, style, shop kind, sign text, sub, sign colours)
FAR = [(4.4, 4, 'p_trang', 'kinh', 'kinh', 'NHÀ THUỐC AN TÂM', 'Thuốc tốt – giá đúng', '#1f8a5a', '#ffffff'), (4.0, 3, 'p_vang', 'cu', 'quan', 'PHỞ BÒ GIA TRUYỀN', 'Tái – nạm – gầu – bò viên', '#c5281f', '#ffe36a'),
       (4.6, 5, 'p_be_tong', 'lam', 'kinh', 'TIỆM CÀ PHÊ NẮNG', 'Cà phê sữa đá – bạc xỉu', '#3b2a20', '#f6dcae'), (4.0, 4, 'p_hong', 'gach', 'ao', 'THỜI TRANG MÂY', 'Hàng mới mỗi tuần', '#f5e6e0', '#b4455c'),
       (4.2, 3, 'p_kem', 'tan', 'hang', 'TẠP HOÁ CÔ BA', 'Nước ngọt – bánh kẹo – sữa', '#e8b426', '#b3221b'), (4.8, 5, 'p_trang', 'kinh', 'kinh', 'ĐIỆN THOẠI SỐ 1', 'Sửa nhanh – lấy liền', '#1a56b4', '#ffffff'),
       (4.0, 4, 'p_ngoc', 'cu', 'hang', 'VĂN PHÒNG PHẨM', 'Sách vở – đồ dùng học sinh', '#24408e', '#ffe36a'), (4.4, 4, 'p_gach', 'lam', 'quan', 'CƠM TẤM SÀI GÒN', 'Sườn – bì – chả', '#e2571e', '#fff4d8'),
       (4.0, 3, 'p_xanh', 'gach', 'ao', 'TRÀ SỮA BÔNG', 'Mua 2 tặng 1', '#f7c9d4', '#8a3358'), (4.4, 5, 'p_xam', 'tan', 'kinh', 'NHA KHOA CƯỜI', 'Tầng 2 – 3', '#0f7f96', '#ffffff')]
NEAR = [(4.4, 4, 'p_kem', 'cu', 'cuon', 'SỬA XE ANH TƯ', 'Vá ruột – thay nhớt', '#24408e', '#ffffff'), (4.2, 4, 'p_xam', 'kinh', 'kinh', 'TIỆM BÁNH HOA MAI', 'Bánh kem – bánh mì', '#f3e3c3', '#8a4a1e'),
        (4.0, 3, 'p_ngoc', 'gach', 'hang', 'SIÊU THỊ MINI', 'Mở cửa 6h – 22h', '#c5281f', '#ffffff'), (4.8, 5, 'p_trang', 'lam', 'ao', 'GIÀY DÉP BA MIỀN', 'Giảm giá 30%', '#2f2f38', '#ffd75e'),
        (4.2, 4, 'p_vang', 'tan', 'quan', 'BÚN CHẢ HÀ NỘI', 'Bún chả – nem cua bể', '#9c2b1e', '#ffe9b0'), (4.4, 3, 'p_hong', 'cu', 'cuon', 'TIỆM TÓC HƯƠNG', 'Cắt – uốn – nhuộm', '#8a3a7a', '#ffffff'),
        (4.0, 4, 'p_be_tong', 'kinh', 'kinh', 'PHÒNG KHÁM NHI', 'Khám ngoài giờ', '#1f7fb0', '#ffffff'), (4.6, 4, 'p_xanh', 'gach', 'hang', 'NHÀ SÁCH TRẺ', 'Sách – truyện – quà', '#e2571e', '#ffffff'),
        (4.2, 5, 'p_trang', 'lam', 'ao', 'MẮT KÍNH SÁNG', 'Đo mắt miễn phí', '#1a56b4', '#ffe36a')]


def row(L):
    x = -sum(h[0] for h in L) / 2; out = []
    for h in L: out.append((x + h[0] / 2, h)); x += h[0]
    return out


PANELS = []
for s, L in ((1, FAR), (-1, NEAR)):
    for i, (x, h) in enumerate(row(L)):
        k = -1 if s > 0 else 1; xx = x if s > 0 else -x; ry = 0 if s > 0 else 3.14159
        PANELS.append(dict(kind='shop', w=h[0] - .5, h=.78, at=[round(xx, 3), S0 + 3.4, round(k * (ZF - .375), 3)], ry=ry, text=h[5], sub=h[6], bg=h[7], fg=h[8], lit=True, key=('sign' if s > 0 else 'near') + str(i)))
        if i % 3 == 1: PANELS.append(dict(kind='shop', w=.62, h=2.1, at=[round(xx + (h[0] / 2 - .25), 3), 6.1, round(k * (ZF - 1.0), 3)], ry=ry + 1.5708, text=h[5].split()[0] + ' ' + h[5].split()[1], bg=h[7], fg=h[8], tall=True, both=True, lit=True, key=('tall' if s > 0 else 'tallNear') + str(i)))
PANELS.append(dict(kind='shop', w=1.2, h=.34, at=[-7.0, 1.06, -5.0], text='BÁNH MÌ', bg='#f2c230', fg='#b3221b', lit=True, key='cart'))
TOWERS = [[-26, 46, -62, 15], [-6, 60, -74, 16], [19, 40, -58, 17], [38, 54, -70, 14], [-46, 34, -60, 18], [62, 30, 8, 18, -1], [-62, 36, -6, 18, 1]]
SPEC = dict(outdoor=True, w=42, road=0, sidewalk=S0, far=-ZF, near=ZF, seats=[[-9.35, -6.0, 1.5708, .42], [-8.25, -6.0, -1.5708, .42], [13.2, -6.0, 1.5708, .42], [14.3, -6.0, -1.5708, .42]], seatRow=2, panels=PANELS, towers=TOWERS,
    crosswalk=[-1.5, 0, 0], cart=[-7.0, S0, -5.35], shops=[[round(x, 2), S0, -ZF + .9] for x, h in row(FAR)],
    sun=dict(day=[-.62, .74, .24], dusk=[-.88, .4, .14], night=[.3, .85, .5]),
    light=dict(day=dict(gain=1.2, hemi=2.4, key=2.6, keyCol='#fff2da', face=.7, sky='#bfe0f6'), dusk=dict(gain=1.2, hemi=1.9, key=2.0, keyCol='#ffc08a', face=.7, sky='#f0a890'),
               night=dict(gain=1.15, hemi=1.75, key=.9, keyCol='#ffd9a8', face=.85, sky='#141a38')))
AL = lambda: col('#3a3d44')
WHT = lambda: col('#f4f1ea')


def ban_cong(w, y, kind, c, d=.95):
    box(w, .16, d, c, 0, y, d / 2 - .02, bev=0, solid=False)
    if kind == 'kinh': box(w - .12, .82, .03, col('#a9d2e0'), 0, y + .5, d - .08, bev=0, solid=False); box(w - .08, .05, .07, AL(), 0, y + .94, d - .08, bev=0, solid=False)
    elif kind == 'xay': box(w, .78, .12, c, 0, y + .45, d - .08, bev=.01, solid=False); box(w, .06, .2, WHT(), 0, y + .88, d - .08, bev=0, solid=False)
    else:
        n = int(w / .16)
        for i in range(n): box(.028, .84, .028, AL(), -w / 2 + .1 + i * (w - .2) / (n - 1), y + .5, d - .07, bev=0, solid=False)
        for q in (.3, .92): box(w - .1, .045, .05, AL(), 0, y + q, d - .07, bev=0, solid=False)


def cua_kinh(w, h, x, y, n=2, fr=None, z=.03):
    fr = fr or AL(); box(w, h, .06, tex('p_kinh'), x, y, z - .02, uv='wall', bev=0, solid=False)
    for i in range(n + 1): box(.06, h, .1, fr, x - w / 2 + i * w / n, y, z, bev=0, solid=False)
    for q in (-1, 1): box(w + .06, .06, .1, fr, x, y + q * h / 2, z, bev=0, solid=False)


def la(r=.16, n=7, y=0, spread=.4, big=False):
    for i in range(n): a = i * 2.4; q = spread * math.sqrt((i + .5) / n); ball(r * random.uniform(.7, 1.15), col(['#5fa648', '#4b8e3d', '#79b956'][i % 3]), math.cos(a) * q, y + random.uniform(0, .16), math.sin(a) * q * (1 if big else .4), .8, 1)


def bon_hoa(w):
    box(w, .24, .26, col('#e9e4da'), 0, .12, 0, bev=0, solid=False)
    for i in range(int(w / .3)):
        x = -w / 2 + .18 + i * .3; ball(random.uniform(.14, .2), col(['#5fa648', '#4b8e3d'][i % 2]), x, .33, 0, .85, 1)
        if i % 2: ball(.06, col(random.choice(['#e2527a', '#f2c230', '#ff8f4a'])), x, .45, .1, 1, 1)


def dan_nong(): box(.82, .58, .3, WHT(), 0, .29, 0, bev=0, solid=False); cyl(.22, .22, .02, col('#8d9298'), -.1, .29, .155, 16, rx=PI / 2)


def tang_tret(w, kind, wall):
    """ground floor 3.9 m: a recessed shop 1.5 m deep"""
    ow, oh, D = w - .5, 2.85, 1.5
    for s in (-1, 1): box(.25, 3.9, .5, tex(wall), s * (w / 2 - .125), 1.95, -.05, uv='wall', bev=0, solid=True)
    box(w, 1.05, .5, tex(wall), 0, 3.4, -.05, uv='wall', bev=0, solid=False)
    back = {'hang': 'p_hang', 'ao': 'p_ao', 'kinh': 'p_trang', 'quan': 'p_kem', 'cuon': 'p_hang'}[kind]
    box(ow, oh, .1, tex(back), 0, oh / 2, -D, uv='wall', bev=0, solid=True); box(ow, .06, D, WHT(), 0, oh, -D / 2, bev=0, solid=False); box(ow, .06, D, tex('tile_white'), 0, 0, -D / 2, uv='floor', bev=0, solid=False)
    for s in (-1, 1): box(.08, oh, D, tex(back), s * ow / 2, oh / 2, -D / 2, uv='wall', bev=0, solid=False)
    if kind == 'kinh':
        for s in (-1, 1): box(.07, oh, .08, AL(), s * (ow / 2 - .04), oh / 2, -.1, bev=0, solid=False)
        box(ow, .07, .08, AL(), 0, 2.25, -.1, bev=0, solid=False); box(ow, oh - 2.3, .03, tex('p_kinh'), 0, (oh + 2.3) / 2, -.1, uv='wall', bev=0, solid=False)
        for s in (-1, 1): box(.06, 2.25, .08, AL(), s * .55, 1.12, -.1, bev=0, solid=False); box(.03, .5, .05, col('#d8dce0'), s * .44, 1.1, -.04, bev=0, solid=False)
        box(ow * .55, .95, .5, col('#efe7da'), -ow * .12, .48, -.95, bev=.02, solid=False); box(ow * .57, .05, .56, tex('wood'), -ow * .12, .97, -.95, bev=0, solid=False)
        for k in range(3): box(ow - .3, .05, .26, tex('wood'), 0, 1.4 + k * .42, -D + .2, bev=0, solid=False)
        for k in range(30): box(random.uniform(.1, .18), random.uniform(.16, .3), .14, col(random.choice(['#e07b3a', '#3f8f5c', '#3e77b4', '#f2c230', '#f4efe4', '#c8413a'])), -ow / 2 + .3 + (k % 10) * (ow - .6) / 9, 1.55 + (k // 10) * .42, -D + .2, bev=0, solid=False)
        for x in (-.9, 0, .9): rod((x, 2.8, -.7), (x, 2.35, -.7), .008, AL(), 5); cyl(.16, .06, .16, col('#ffe9b0'), x, 2.28, -.7, 12)
    elif kind in ('hang', 'ao'):
        if kind == 'hang':
            for s in (-1, 1):
                box(ow * .36, .55, .7, tex('wood'), s * ow * .28, .28, -.1, bev=0, solid=True)
                for k in range(8): box(.17, .16 + random.random() * .16, .2, col(random.choice(['#e07b3a', '#3f8f5c', '#3e77b4', '#f2c230', '#f4efe4', '#c8413a', '#8a5ba0'])), s * ow * .28 - ow * .14 + (k % 4) * ow * .094, .66, .06 - (k // 4) * .3, bev=0, solid=False)
            for k in range(7): box(.1, .5 + random.random() * .3, .03, col(random.choice(['#e2527a', '#f2c230', '#7ab8e0', '#8fc46a'])), -ow / 2 + .35 + k * (ow - .7) / 6, 2.42, .02, bev=0, solid=False)
        else:
            for s in (-.6, .6):
                cyl(.1, .1, .03, AL(), s, .02, -.35, 12); rod((s, 0, -.35), (s, 1.1, -.35), .015, AL(), 6); c = col(random.choice(['#c98a6a', '#4a5a78', '#b4455c', '#7d8f76'])); box(.36, .62, .2, c, s, 1.3, -.35, bev=.06, solid=False); box(.42, .5, .24, col('#2f2f38'), s, .78, -.35, bev=.06, solid=False); ball(.1, WHT(), s, 1.74, -.35, 1.2, 2)
    elif kind == 'quan':
        box(1.3, .9, .6, col('#c9d2d6'), -ow / 2 + .75, .45, -.2, bev=.01, solid=True); cyl(.25, .27, .5, col('#b8bec2'), -ow / 2 + .5, 1.15, -.2, 18); cyl(.2, .2, .3, col('#b8bec2'), -ow / 2 + 1.05, 1.05, -.2, 16); box(1.25, .5, .02, col('#cfe6f0'), -ow / 2 + .75, 1.2, .1, bev=0, solid=False)
        for x in (.35, 1.25):
            box(.75, .04, .6, col('#d9dfe2'), x, .74, -.8, bev=0, solid=False); rod((x, 0, -.8), (x, .74, -.8), .03, AL(), 6); cyl(.05, .04, .16, col('#c8413a'), x, .84, -.8, 8)
        for k in range(4): box(.5, .36, .02, col(['#f2c230', '#c8413a', '#3f8f5c', '#f4efe4'][k]), -ow / 2 + .6 + k * .62, 1.95, -D + .07, bev=0, solid=False)
    else:
        box(ow, 1.0, .06, tex('p_cuon'), 0, oh - .5, -.06, uv='wall', bev=0, solid=False)
        for k in range(5): ring(.27, .07, col('#26262c'), -ow / 2 + .5, .12 + k * .15, -.5, True)
        box(.9, .85, .5, col('#c8413a'), ow * .22, .43, -1.0, bev=.01, solid=False)
    for s in (-1, 1): box(.3, .06, .3, tex('concrete'), s * (w / 2 - .4), -.03, .1, bev=0, solid=False)
    box(w - .4, .86, .12, AL(), 0, 3.4, .27, bev=0, solid=False)   # hộp biển hiệu


def nha(w, fl, wall, style, kind):
    W_ = tex(wall); H0, FH = 3.9, 3.15; H = H0 + (fl - 1) * FH; tang_tret(w, kind, wall)
    box(w, H - H0, 4.2, W_, 0, (H + H0) / 2, -2.3, uv='wall', bev=0, solid=True); box(w, H0, 2.6, W_, 0, H0 / 2, -3.1, uv='wall', bev=0, solid=False)
    if kind in ('hang', 'quan', 'cuon'):   # bạt che
        c = random.choice(['#2f6fb3', '#c8413a', '#2f8f6a', '#e2871e'])
        with at(0, .2, 0, 2.62): mai_bat(w - .5, 1.25, c)
    for f in range(1, fl):
        y = H0 + (f - 1) * FH
        if style == 'kinh':
            cua_kinh(w - .7, 2.5, 0, y + 1.5, 3); box(w, .3, .5, WHT(), 0, y + .1, .2, bev=.01, solid=False)
            if f % 2: ban_cong(w - .3, y + .02, 'kinh', WHT())
            else:
                with at(0, .32, 0, y + .22): bon_hoa(w - .9)
        elif style == 'lam':
            cua_kinh(w - .9, 2.3, 0, y + 1.45, 2); s = 1 if f % 2 else -1
            box(w * .42, 2.7, .12, tex('p_lam'), s * w * .24, y + 1.5, .5, uv='wall', bev=0, solid=False); box(w, .22, .85, tex('p_be_tong'), 0, y, .36, uv='wall', bev=0, solid=False)
            for q in (-1, 1): box(.16, FH, .5, tex('p_be_tong'), q * (w / 2 - .08), y + FH / 2, .25, uv='wall', bev=0, solid=False)
            with at(-s * w * .22, .5, 0, y + .12): bon_hoa(w * .4)
            box(w * .48, .05, .05, AL(), -s * w * .2, y + 1., .74, bev=0, solid=False)
        elif style == 'gach':
            ban_cong(w - .1, y + .02, 'sat' if f % 2 else 'xay', WHT()); box(1.0, 2.3, .08, tex('wood'), -w * .2, y + 1.25, .02, bev=0, solid=False); cua_kinh(1.5, 1.4, w * .2, y + 1.65, 2, WHT())
            if f == fl - 1:   # gạch bông gió
                for i in range(13): box(.05, 2.3, .14, WHT(), -w / 2 + .3 + i * (w - .6) / 12, y + 1.9, .84, bev=0, solid=False)
                for j in range(8): box(w - .55, .05, .14, WHT(), 0, y + .95 + j * .3, .84, bev=0, solid=False)
        elif style == 'tan':
            ban_cong(w - .2, y + .02, 'sat', WHT(), .75)
            for q in (-1, 1):
                x = q * w * .22; cua_kinh(1.05, 2.1, x, y + 1.3, 2, col('#6b4a2e')); box(1.35, .14, .16, WHT(), x, y + 2.46, .06, bev=.01, solid=False); box(.9, .12, .14, WHT(), x, y + 2.6, .05, bev=.01, solid=False)
                for e in (-1, 1): box(.12, 2.2, .12, WHT(), x + e * .62, y + 1.3, .05, bev=0, solid=False)
            for q in (-1, 1): box(.34, FH, .16, WHT(), q * (w / 2 - .17), y + FH / 2, .06, bev=0, solid=False); box(.42, .16, .22, WHT(), q * (w / 2 - .2), y + FH - .14, .08, bev=0, solid=False)
        else:
            ban_cong(w - .2, y + .02, 'sat', tex('p_trang')); cua_kinh(1.7, 1.5, w * .18, y + 1.6, 2, col('#3f6f8a')); box(.95, 2.25, .08, col('#3f6f8a'), -w * .24, y + 1.2, .02, bev=0, solid=False)
            if f == 2:   # chuồng cọp
                for i in range(15): box(.025, 2.1, .025, col('#7a8086'), -w / 2 + .2 + i * (w - .4) / 14, y + 1.95, .86, bev=0, solid=False)
                for q in (1.5, 2.2, 2.98): box(w - .3, .03, .03, col('#7a8086'), 0, y + q, .86, bev=0, solid=False)
                for k in range(5): box(.3, .55, .03, col(random.choice(['#e2527a', '#7ab8e0', '#f2efe6', '#4a5a78', '#f2c230'])), -w * .3 + k * .42, y + 1.95, .6, bev=0, solid=False)
            else:
                with at(w * .3, .7, 0, y + .1): chau_nho()
        if f % 2 == 1 or style == 'cu':
            with at(-w * .36, .3 if style in ('kinh', 'lam') else .35, 0, y + (.25 if style != 'kinh' else .28)): dan_nong()
        if random.random() > .45:
            with at(w * .3 * random.choice((-1, 1)), .55, 0, y + (.2 if style != 'kinh' else .25)): la(.15, 6, .1, .4)
    # mái: lan can, bồn nước, tum, giàn cây
    box(w + .16, .3, 4.5, WHT(), 0, H + .1, -2.2, bev=0, solid=False); ban_cong(w - .1, H + .2, random.choice(['xay', 'sat', 'kinh']), WHT(), .3)
    r = random.random()
    box(w * .5, 2.3, 2.2, W_, -w * .2, H + 1.4, -2.9, uv='wall', bev=0, solid=False); box(w * .6, .1, 2.6, tex('tin'), -w * .2, H + 2.65, -2.7, rx=.06, bev=0, solid=False)
    if r > .35:
        with at(w * .25, -1.6, 0, H + .9): cyl(.5, .5, 1.3, col('#cdd5da'), 0, 0, 0, 16, rx=0, ry=PI / 2); box(1.2, .6, .7, AL(), 0, -.8, 0, bev=0, solid=False)
    if r < .6:
        with at(w * .1, -.1, 0, H + .6): la(.26, 10, .1, w * .4)


def cay_pho(h=3.6, r=1.7):
    cyl(.17, .1, h, D(), 0, h / 2, 0, 9, solid=True); box(1.2, .04, 1.2, col('#5d4a38'), 0, .02, 0, bev=0, solid=False)
    for s in (-1, 1): box(1.3, .1, .08, tex('concrete'), 0, .03, s * .62, bev=0, solid=False); box(.08, .1, 1.3, tex('concrete'), s * .62, .03, 0, bev=0, solid=False)
    for k in range(5): rod((0, h * .75, 0), (math.cos(k * 1.26) * r * .65, h + .7, math.sin(k * 1.26) * r * .65), .06, D(), 6)
    for k in range(64):
        a = k * 2.4; q = r * math.sqrt((k + .5) / 64); ball(r * random.uniform(.15, .25), col(['#6fae4c', '#5a9a44', '#4a8838', '#82bd58'][int(random.random() * 4)]), math.cos(a) * q, h + .8 + random.uniform(-.4, .95) * (1.15 - q / r * .75), math.sin(a) * q, .8, 1 if k % 2 else 2)


def o_to(c='#f4f1ea', taxi=False):
    k = col(c); g = col('#2d3b48'); b = col('#22242a')
    box(4.1, .5, 1.7, k, 0, .62, 0, bev=.14, solid=True); box(2.4, .56, 1.5, g, -.15, 1.12, 0, bev=.16, solid=False); box(1.9, .1, 1.42, k, -.2, 1.42, 0, bev=.05, solid=False); box(.08, .5, 1.54, k, -.2, 1.15, 0, bev=0, solid=False)
    for x in (-1.3, 1.3):
        for s in (-1, 1): cyl(.33, .33, .22, b, x, .33, s * .78, 18, rx=PI / 2); cyl(.18, .18, .24, col('#c9ced2'), x, .33, s * .78, 12, rx=PI / 2)
    for s in (-1, 1): box(.06, .16, .4, col('#fff6d8'), 2.05, .7, s * .58, bev=0, solid=False); box(.06, .18, .32, col('#c8281e'), -2.05, .74, s * .62, bev=0, solid=False); box(.12, .12, .2, k, .75, 1.0, s * .88, bev=.02, solid=False)
    box(4.2, .16, 1.5, b, 0, .36, 0, bev=0, solid=False)
    if taxi: box(.5, .16, .2, col('#2f8f6a'), -.2, 1.55, 0, bev=.02, solid=False); box(4.12, .14, 1.72, col('#2f8f6a'), 0, .62, 0, bev=0, solid=False)


def cot(h=8.2):
    cyl(.17, .12, h, tex('concrete'), 0, h / 2, 0, 10, solid=True)
    for q in (.4, 1.2): box(.1, .12, 1.8, tex('concrete'), 0, h - q, 0, bev=0, solid=False)
    for q in (-.8, -.3, .3, .8): cyl(.05, .06, .18, WHT(), 0, h - .28, q, 8)
    box(.5, .7, .3, col('#8a9096'), .25, 4.6, 0, bev=.01, solid=False); box(.34, .46, .2, WHT(), -.2, 2.2, 0, bev=0, solid=False)
    for k in range(3): ring(.3 + .05 * k, .025, col('#1e1c22'), .05, 5.6 - k * .05, .16)


def den(): rod((0, 0, 0), (0, 6.6, 0), .07, col('#6f7a82'), 8); rod((0, 6.6, 0), (0, 7.1, 1.7), .045, col('#6f7a82'), 6); box(.26, .08, .7, col('#fff2c8'), 0, 7.08, 1.9, bev=0, solid=False)


def build():
    # đường, vạch, vỉa hè
    box(92, .1, 8.2, tex('p_nhua'), 0, -.05, 0, uv='floor', bev=0, solid=False)
    for i in range(22): box(1.8, .006, .13, col('#f2efe6'), -44 + i * 4.2, .005, 0, bev=0, solid=False)
    for s in (-1, 1): box(92, .006, .1, col('#f2d060'), 0, .005, s * 3.65, bev=0, solid=False)
    for i in range(9): box(2.6, .007, .42, col('#f2efe6'), -1.5, .006, -3.3 + i * .82, bev=0, solid=False)
    for x, z in ((6, 1.6), (-11, -1.4)): cyl(.36, .36, .012, col('#3a3a40'), x, .006, z, 20)
    for s in (-1, 1):
        box(92, S0, 3.5, tex('p_via_he'), 0, S0 / 2, s * 5.7, uv='floor', bev=0, solid=True); box(92, S0 + .02, .22, tex('concrete'), 0, S0 / 2, s * 4.06, uv='floor', bev=.02, solid=False)
    for i, (x, h) in enumerate(row(FAR)):
        with at(x, -ZF, 0, S0): nha(*h[:5])
    for i, (x, h) in enumerate(row(NEAR)):
        with at(-x, ZF, PI, S0): nha(*h[:5])
    # hai đầu phố: nhà đơn giản
    for s in (-1, 1):
        x = 21.6
        for i in range(5):
            w = random.uniform(4, 5.4); H = random.uniform(8, 16); x += w / 2
            for z in (-1, 1):
                wl = random.choice(['p_trang', 'p_kem', 'p_xam', 'p_hong', 'p_ngoc', 'p_vang']); box(w, H, 3, tex(wl), s * x, H / 2, z * (ZF + 1.5), uv='wall', bev=0, solid=True)
                for f in range(1, int(H / 3.2)): box(w * .7, 1.5, .08, tex('p_kinh'), s * x, f * 3.2 + 1.6, z * (ZF - .02), uv='wall', bev=0, solid=False); box(w, .16, .8, WHT(), s * x, f * 3.2 + .4, z * (ZF - .3), bev=0, solid=False)
                box(w - .6, .9, .2, col(random.choice(['#c5281f', '#1a56b4', '#1f8a5a', '#e2871e', '#f2c230'])), s * x, 3.5, z * (ZF - .12), bev=0, solid=False); box(w - .8, 2.6, .1, tex('p_hang'), s * x, 1.4, z * (ZF - .02), uv='wall', bev=0, solid=False)
            x += w / 2
    # cây, cột điện, đèn, dây
    for x in (-17.6, -11.2, 3.6, 11.0, 18.4):
        with at(x, -4.95, 0, S0): cay_pho(random.uniform(3.3, 3.9), random.uniform(1.4, 1.8))
    for x in (-15, -5.6, 7.4, 15.6):
        with at(x, 4.95, 0, S0): cay_pho(random.uniform(3.3, 3.9), random.uniform(1.4, 1.7))
    for x in (-27, -14.4, 0.9, 14.6, 28):
        with at(x, -4.5, 0, S0): cot()
    for a, b in ((-27, -14.4), (-14.4, .9), (.9, 14.6), (14.6, 28)):
        for q, y in ((-.8, 8.05), (-.3, 8.05), (.3, 8.05), (.8, 8.05), (0, 6.9), (.1, 6.6), (-.1, 6.45), (.05, 6.3), (-.15, 6.75), (.18, 6.1)): wire((a, y, -4.5 + q), (b, y + random.uniform(-.1, .1), -4.5 + q), random.uniform(.25, .75), .014 if y > 8 else .022, 8)
    for x in (-14.4, .9, 14.6):
        for k in range(3): wire((x, 6.5, -4.6), (x + random.uniform(-5, 5), 4.6, -ZF + .2), .3, .012, 6)
    for x in (-21, -8.4, 8.4, 21):
        with at(x, 4.4, PI, S0): den()
        with at(x + 4, -4.4, 0, S0): den()
    # xe máy dựng vỉa hè
    cs = ['#c8413a', '#2f6fb3', '#26262c', '#f2efe6', '#8a9096', '#3f8f5c', '#e2871e']; n = 0
    for x0, z, k in ((-19.6, -6.4, 3), (-14.6, -6.3, 2), (-4.6, -6.4, 4), (6.2, -6.4, 4), (17.0, -6.4, 3), (-17.5, 6.3, 4), (-2, 6.4, 3), (10.5, 6.3, 4)):
        for i in range(k):
            with at(x0 + i * .78, z, (PI / 2 if z < 0 else -PI / 2) + random.uniform(-.12, .12), S0): xe_may(cs[n % 7])
            n += 1
    with at(17.5, -2.9, 0): o_to('#f4f1ea', True)
    with at(-19.5, 2.9, PI): o_to('#7c2a2a')
    # xe bánh mì, bàn ghế nhựa, thùng rác, biển báo, ghế
    with at(-7.0, -5.35, 0, S0): xe_day()
    for k in range(5): cyl(.05, .05, .26, col('#d99a4a'), -7.5 + k * .13, 1.36, -5.2, 8, ry=PI / 2)
    for bx in (-8.8, 13.75):
        with at(bx, -6.0, 0, S0): ban_nhua(['#c8413a', '#2f6fb3'][bx > 0])
        for s in (-1, 1):
            with at(bx + s * .55, -6.0, s * PI / 2, S0): ghe_nhua(['#2f6fb3', '#c8413a'][bx > 0])
    for x, z in ((2.2, -4.6), (-12.8, 4.6)):
        with at(x, z, 0, S0): thung_rac()
    for x, z in ((1.8, -4.35), (-4.8, 4.35)):
        rod((x, 0, z), (x, 2.9, z), .035, col('#c9ced2'), 8); box(.62, .62, .03, col('#1a56b4'), x, 2.6, z + .03, bev=0, solid=False); box(.2, .3, .01, WHT(), x, 2.6, z + .05, bev=0, solid=False)
    for x, z in ((-2.6, -7.1), (4.4, -7.1), (9.4, -7.1), (-16.4, -7.1), (19.8, -7.1), (0, 7.1), (6, 7.1)):
        with at(x, z, 0, S0, 1.5): chau_cay(random.choice(['#c4663c', '#e9e4da', '#4a5a66']), 12, .45)
    for x in (-3.4, 10.0): rod((x, S0, -6.9), (x, 6.4, -6.5), .02, col('#c9ced2'), 6); box(.02, .55, .85, col('#d8201c'), x, 5.9, -6.1, bev=0, solid=False); box(.026, .2, .2, col('#ffe14a'), x, 5.9, -6.1, rx=.785, bev=0, solid=False)   # cờ


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day': sun(d, 5.6, '#fff0d4', .03); sky('#c4dcff', 2.3); shop, lampw = 14, 0
    elif st == 'dusk': sun(d, 4.2, '#ffa468', .06); sky('#c8a4d0', 1.25); shop, lampw = 45, 60
    else: sun(d, .16, '#9fb0ff', .1); sky('#2c3c80', .8); shop, lampw = 85, 330
    for s, L in ((1, FAR), (-1, NEAR)):
        for x, h in row(L):
            xx = x if s > 0 else -x; z = -s * ZF; warm = '#ffe2b0' if h[4] in ('quan', 'kinh') else '#f4f6ff'
            lamp(xx, S0 + 2.75, z - s * .7, shop, warm, (h[0] - 1, .9))
            if st != 'day':
                lamp(xx, S0 + 3.5, z + s * .75, shop * .22, h[7] if st == 'night' else '#fff0d8', (h[0] - .6, .6), (-PI / 2 * s, 0, 0) if s > 0 else (PI / 2, 0, 0))
                for f in range(1, h[1]):
                    if random.random() > .45: lamp(xx + random.uniform(-.8, .8), 3.9 + (f - 1) * 3.15 + 2.4, z + s * .7, shop * .22, '#ffdca0', (.6, .3))
    if lampw:
        for x in (-21, -8.4, 8.4, 21): lamp(x, 7.0, 2.5, lampw, '#ffcf8a', (.7, .3)); lamp(x + 4, 7.0, -2.5, lampw, '#ffcf8a', (.7, .3))
        lamp(-7.0, 2.2, -5.0, lampw * .12, '#ffe2a0', (1, .4))
