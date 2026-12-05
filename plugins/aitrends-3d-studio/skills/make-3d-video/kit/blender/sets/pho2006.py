# Phố Việt Nam 2006: đường thẳng 124 m, ngã ba TRƯỜNG HỌC / INTERNET, quán net, lề đường cao, cây to rợp bóng (details: con_tu_tuong_lai/story/assets.json)
# main road along x: -80..44, z -3.5..3.5; pavement 3.5..6.6 (y .34); fronts z = ±6.6. Ride to the fork = +x (lane z 1.6), ride home = -x (lane z -1.6).
# fork: cross road x 44..51, z -46..46; end row fronts x = 54 facing -x; left branch (-z) school with its THCS gate at z -16, right branch (+z) net café at z 13.2
# dusk: low sun down the street (-x) drawn as a disc by the engine; sunset kerb seats at x -34 look toward it
from bl_kit import *
from props_vn import *
STATES = ['morning', 'day', 'dusk']
S0, ZF, X0, X1, XE = .34, 6.6, -80, 41, 54
NET = (XE, 13.2); GATE = -16.0; SUNX = -34.0; SEATX = -20; BARBER = -5.2; CROSS = -12.0
WALLS = ['p_vang', 'p_trang', 'p_ngoc', 'p_kem', 'p_hong', 'p_vang', 'p_xanh', 'p_kem', 'p_xam']; CS = ['#4f7f5e', '#6b4a2e', '#3f6f8a', '#4f7f5e', '#7a5236']
NAMES = [('PHỞ BÒ', 'Tái – nạm – gầu', '#b8342a', '#ffe7a0'), ('MAY ĐO', 'Quần áo – đồng phục', '#2f5f9a', '#ffffff'), ('TẠP HOÁ', 'Gạo – mì – nước mắm', '#d8a52e', '#8a1f18'), ('SỬA XE ĐẠP', 'Vá săm – bơm xe', '#2f7a52', '#ffffff'),
         ('CHO THUÊ TRUYỆN', 'Truyện tranh – tiểu thuyết', '#8a3a62', '#ffe7a0'), ('PHOTOCOPY', 'Đóng quyển – ép plastic', '#e8e2d2', '#1f4a8a'), ('BÚN RIÊU', 'Riêu cua – ốc', '#b8342a', '#ffffff'), ('GỘI ĐẦU', 'Cắt – uốn – ép', '#c86a8a', '#ffffff'),
         ('BĂNG ĐĨA', 'Nhạc – phim – cải lương', '#24306a', '#ffe14a'), ('VĂN PHÒNG PHẨM', 'Sách – vở – bút', '#2f5f9a', '#ffe7a0'), ('HÀNG NƯỚC', 'Trà đá – kẹo lạc', '#2f7a52', '#fff4d0'), ('SỬA TIVI', 'Đài – quạt – nồi cơm', '#e8e2d2', '#b8342a'),
         ('ĐIỆN THOẠI CÔNG CỘNG', 'Trong nước – quốc tế', '#2f7aa8', '#ffffff'), ('RỬA ẢNH', 'Ảnh thẻ lấy ngay', '#d8a52e', '#24306a'), ('CƠM BÌNH DÂN', 'Cơm – canh – rau', '#b85a24', '#ffffff'), ('GIÀY DÉP', 'Dép nhựa – giày vải', '#7a2f2a', '#ffe7a0'),
         ('THUỐC TÂY', 'Mở cửa cả ngày', '#e8e2d2', '#1f7a4a'), ('BÁNH MÌ', 'Nóng giòn', '#d8a52e', '#8a1f18'), ('ĐỒNG HỒ', 'Thay pin – sửa chữa', '#2f5f9a', '#ffffff'), ('CHÈ', 'Đậu đen – thập cẩm', '#c86a8a', '#fff4d0'), ('VẢI VÓC', 'Lụa – kaki – thun', '#8a3a62', '#ffffff')]


def row(seed, gap=None):
    R = random.Random(seed); out = []; x = X0
    while x < X1 - 3.2:
        w = R.choice([3.6, 4.0, 4.0, 4.4, 3.8])
        if X1 - x - w < 3.4: w = X1 - x
        i = len(out); fl = R.choice([2, 2, 3, 3, 4])
        if abs(x + w / 2 - SEATX) < 12 and fl == 4: fl = 3
        st = [0, 0, 1, 0, 2][(i * 2 + seed) % 5]
        out.append(dict(x=round(x + w / 2, 3), w=w, fl=fl, wall=WALLS[(i * 4 + seed) % 9], kind='gap' if gap is not None and x <= gap < x + w else ['hang', 'go', 'hang', 'cuon', 'quan'][(i * 3 + seed) % 5], style=st if fl < 4 else 0, c=CS[(i + seed) % 5])); x += w
    return out


FAR = row(3, BARBER); NEAR = row(8); PANELS = []
BARBER = next(h['x'] for h in FAR if h['kind'] == 'gap')
for s, L in ((1, FAR), (-1, NEAR)):
    for i, h in enumerate(L):
        if h['kind'] in ('gap', 'go', 'cuon') and (i + 1) % 4: continue
        if h['kind'] == 'gap': continue
        t = NAMES[(len(PANELS) * 5 + 2) % len(NAMES)]
        PANELS.append(dict(kind='paint', w=round(h['w'] - .7, 2), h=.6, at=[h['x'], S0 + 3.14, round(-s * (ZF - .06), 3)], ry=0 if s > 0 else 3.14159, text=t[0], sub=t[1], bg=t[2], fg=t[3], lit=True, key=('sign' if s > 0 else 'near') + str(i)))
EAST = [(-41.5, 4.2, 2, 'p_kem', 'go', 2, None), (-9.3, 4.4, 3, 'p_trang', 'hang', 0, 4), (-4.4, 5.2, 3, 'p_ngoc', 'go', 0, None), (.4, 4.2, 4, 'p_vang', 'hang', 0, 9), (4.6, 4.2, 2, 'p_hong', 'go', 2, None), (8.7, 4.0, 3, 'p_kem', 'cuon', 0, 18),
        (17.8, 4.2, 3, 'p_vang', 'hang', 0, 19), (22, 4.2, 2, 'p_trang', 'go', 1, None), (26.2, 4.2, 3, 'p_xam', 'hang', 0, 2), (30.4, 4.2, 2, 'p_hong', 'cuon', 2, None), (34.6, 4.2, 3, 'p_ngoc', 'go', 0, None), (38.8, 4.2, 2, 'p_vang', 'go', 2, None), (43, 4.2, 3, 'p_kem', 'go', 0, None)]
for z, w, fl, wl, k, st_, t in EAST:
    if t: PANELS.append(dict(kind='paint', w=round(w - .7, 2), h=.6, at=[XE - .06, S0 + 3.14, z], ry=-1.5708, text=NAMES[t][0], sub=NAMES[t][1], bg=NAMES[t][2], fg=NAMES[t][3], lit=True, key='east' + str(int(z))))
PANELS += [dict(kind='paint', w=3.2, h=1.16, at=[51.42, 3.2, -4.6], ry=-1.5708, key='school', text='TRƯỜNG HỌC', arrow=-1, clean=True, bg='#1f58a8', fg='#ffffff', k=1.12),
           dict(kind='paint', w=3.2, h=1.16, at=[51.42, 3.2, 4.6], ry=-1.5708, key='net', text='INTERNET', arrow=1, bg='#e6dcc0', fg='#c0281e', rough=True, k=1.1),
           dict(kind='paint', w=4.5, h=.82, at=[XE - .06, S0 + 3.1, NET[1]], ry=-1.5708, key='netShop', text='INTERNET', sub='Chơi game – chat – 3.000đ một giờ', bg='#1f4a8a', fg='#ffe14a', rough=True, lit=True),
           dict(kind='poster', w=.62, h=.9, at=[XE - .02, 1.75, NET[1] + 2.15], ry=-1.5708, key='poster', text='KIẾM HIỆP', bg='#8a2430'),
           dict(kind='paint', w=4.3, h=.66, at=[XE - .1, S0 + 3.02, GATE], ry=-1.5708, key='schoolGate', text='TRƯỜNG THCS HOÀNG HOA', sub='Năm học 2006 – 2007', bg='#1f4fa0', fg='#ffe14a', clean=True, k=1.05),
           dict(kind='paint', w=1.1, h=.42, at=[BARBER + 1.2, S0 + 1.5, -ZF + .03], key='barber', text='CẮT TÓC', bg='#e8e2d2', fg='#b8342a', rough=True)]
ZK = -3.78
SPEC = dict(outdoor=True, w=124, road=0, sidewalk=S0, far=-ZF, near=ZF, seatRow=2, seats=[[SEATX - .45, ZK, 0, S0], [SEATX + .45, ZK, 0, S0], [SUNX - .5, ZK, -.35, S0], [SUNX + .5, ZK, -.35, S0]], panels=PANELS,
    lane=dict(x=[-76, 42], out=1.6, home=-1.6, loop=16), fork=[47.5, 0, 0], forkSigns=dict(school=[51.4, 3.2, -4.6], net=[51.4, 3.2, 4.6]), netDoor=[XE, S0, NET[1] - 1.1], netYaw=-1.5708, netStep=[XE - .6, S0, NET[1] - 1.1], netStreet=[47.5, 0, NET[1] - 1.1],
    kerb=[SEATX, S0, ZK], sunsetKerb=[SUNX, S0, ZK], sunsetYaw=-.35, sunsetLook=[-300, 50, 26], schoolGate=[XE - .7, S0, GATE], schoolGateStreet=[47.6, 0, GATE], schoolGateYaw=1.5708, schoolYard=[XE + 3, S0, GATE], kerbBike=[SEATX + 2.4, 0, -2.9], crossing=[CROSS, 0, 0], crossWait=[CROSS, S0, -4.6], sugarcane=[4.0, S0, -4.9], barber=[BARBER, S0, -ZF + 1.1], meWait=[SEATX - 14, 0, -1.8], lamps=[[x, S0, -4.05] for x in range(-72, 41, 16)],
    sun=dict(morning=[-.66, .56, .42], day=[-.5, .8, .3], dusk=[-.97, .21, 0]),
    light=dict(morning=dict(gain=1.15, hemi=2.3, key=2.4, keyCol='#ffe9c4', face=.7, sky='#cfe6f2'), day=dict(gain=1.15, hemi=2.4, key=2.6, keyCol='#fff2da', face=.7, sky='#bfe0f6'), dusk=dict(gain=1.2, hemi=1.9, key=2.1, keyCol='#ffb878', face=.7, sky='#f3b088')))


def HERO_X(x, s): return -34 < x < 4 if s > 0 else (-16 < x < -4 or x > 33)


def build():
    A = tex('p_nhua'); V = tex('p_via_he'); CC = tex('concrete')
    box(190, .1, 130, CC, -12, -.13, 0, uv='floor', bev=0, solid=False)
    box(124, .1, 7.2, A, -18, -.05, 0, uv='floor', bev=0, solid=False); box(7.2, .1, 94, A, 47.6, -.05, 0, uv='floor', bev=0, solid=False); box(8, .1, 60, A, -84, -.05, 0, uv='floor', bev=0, solid=False)
    for x in range(-78, 40, 6): box(2.2, .006, .12, col('#e6e0d0'), x, .005, 0, bev=0, solid=False)
    for i in range(7): box(2.4, .007, .42, col('#f2efe6'), CROSS, .006, -2.95 + i * .98, bev=0, solid=False)
    for x, z in ((-34, 1.9), (6, -1.9), (26, 1.7)): cyl(.34, .34, .012, col('#3a3a40'), x, .006, z, 16)
    for x in range(-74, 40, 13): box(random.uniform(1, 2.4), .004, random.uniform(.8, 1.6), col('#6a6a6c'), x, .003, random.choice((-2.2, 2, 1.2)), random.uniform(-.2, .2), bev=0, solid=False)
    for s in (-1, 1):
        box(X1 + 3 - X0, S0, 3.1, V, (X0 + X1 + 3) / 2, S0 / 2, s * 5.05, uv='floor', bev=0, solid=True); box(X1 + 3 - X0, S0 + .02, .24, CC, (X0 + X1 + 3) / 2, S0 / 2, s * 3.61, uv='floor', bev=.015, solid=False)
        box(3.0, S0, 40, V, 42.5, S0 / 2, s * 26.6, uv='floor', bev=0, solid=True); box(.24, S0 + .02, 42.8, CC, 43.9, S0 / 2, s * 25, uv='floor', bev=0, solid=False)
    box(3.1, S0, 94, V, 52.55, S0 / 2, 0, uv='floor', bev=0, solid=True); box(.24, S0 + .02, 94, CC, 51.1, S0 / 2, 0, uv='floor', bev=0, solid=False)
    for s, L in ((1, FAR), (-1, NEAR)):
        for h in L:
            with at(h['x'], -s * ZF, 0 if s > 0 else PI, S0):
                if h['kind'] == 'gap':   # tường rào vôi vàng: chỗ bác cắt tóc
                    box(h['w'], 2.9, .25, tex('wall_ochre'), 0, 1.45, -.12, uv='wall', bev=0, solid=True); box(h['w'] + .1, .12, .36, tex('rooftile'), 0, 2.95, -.12, bev=0, solid=False); chan_reu(h['w'])
                    with at(0, -3.2): cay_bong_thua(3.2, 1.7, 12)
                elif HERO_X(h['x'], s): nha_2006(h['w'], h['fl'], h['wall'], h['kind'], h['style'], h['c'], lite=True)
                else: nha_xa(h['w'], h['fl'], h['wall'], h['kind'], h['style'], h['c'])
    with at(BARBER, -ZF, 0, S0): tiem_cat_toc()
    # ngã ba: dãy cuối đường, quán net, tường trường
    for z, w, fl, wl, k, st_, t in EAST:
        with at(XE, z, -PI / 2, S0):
            if -6 < z < 10 or 16 < z < 19: nha_2006(w, fl, wl, k, st_, CS[int(abs(z)) % 5], lite=True)
            else: nha_xa(w, fl, wl, k, st_, CS[int(abs(z)) % 5])
    with at(XE, NET[1], -PI / 2, S0): quan_net_ngoai(5.)
    with at(XE, -25.5, -PI / 2, S0):
        g = GATE + 25.5   # gate centre along the wall (local x)
        for a, b in ((-14, g - 2.95), (g + 2.95, 14)):
            box(b - a, 2.3, .25, tex('p_vang'), (a + b) / 2, 1.15, -.12, uv='wall', bev=0, solid=True); box(b - a + .1, .12, .36, WH(), (a + b) / 2, 2.36, -.12, bev=0, solid=False)
            with at((a + b) / 2, 0): chan_reu(b - a, int((b - a) * .9))
        with at(g, -.12): cong_truong(4.4, 3.0)
        box(22, 6.6, 5, tex('p_vang'), 0, 3.3, -9, uv='wall', bev=0, solid=False); box(23, .12, 4.2, tex('rooftile'), 0, 7.4, -7.4, rx=.5, bev=0, solid=False)
        for i in range(7):
            for f in (1.9, 5.0): cua_chop_pa(1.2, 1.5, -9 + i * 3, f, '#4f7f5e', -6.45)
        for x in (-11, -4, 4, 11):
            with at(x, -3.2): cay_bong_thua(4.2, 2.1, 7, 0)
    for s in (-1, 1):
        for i in range(8):
            with at(X1, s * (13.2 + i * 4.2), PI / 2, S0): nha_xa(4.2, [3, 2, 3, 2][i % 4], WALLS[(i * 2 + (s > 0) * 3) % 9], ['go', 'hang', 'cuon', 'hang'][(i + (s > 0)) % 4], [0, 2, 0, 1][i % 4], CS[i % 5])
        for i in range(5):
            with at(36 + i * 5.2, s * 47.5, 0 if s < 0 else PI, S0): nha_xa(5.2, 2 + i % 2, WALLS[i * 2 % 9], 'go', [0, 2][i % 2], CS[i])
    for i in range(8):
        with at(-88, -15.8 + i * 4.4, PI / 2, S0): nha_xa(4.4, 2, WALLS[i * 2 % 9], ['go', 'cuon'][i % 2], [2, 0, 1][i % 3], CS[i % 5])
    # cây 16 m một gốc, so le; cột đèn 16 m
    for x in range(-80, 40, 16):
        if abs(x + 4 - BARBER) > 3:
            with at(x + 4, -4.3, random.random(), S0): cay_bong_thua(random.uniform(4.3, 5), random.uniform(2., 2.4), *((11, 1) if abs(x + 18) < 24 else (7, 0)))
        with at(x + 12, 4.3, random.random(), S0): cay_bong_thua(random.uniform(4.3, 5), random.uniform(2., 2.4), *((11, 1) if abs(x + 18) < 24 else (7, 0)))
    for z in (-34, -22, 24, 36):
        with at(42.4, z, 0, S0): cay_bong_thua(4.4, 2.1, 7, 0)
    for z in (-12.4, 20.6):
        with at(52.1, z, 0, S0): cay_bong_thua(4.2, 1.9, 8, 0)
    xs = list(range(-72, 41, 16))
    for x in xs:
        with at(x, -4.05, 0, S0): cot_den_pho()
    for a, b in zip(xs, xs[1:]):
        for q, y in ((-.12, 6.95), (-.3, 6.35), (.1, 5.9)): wire((a, y, -4.05 + q), (b, y + random.uniform(-.1, .1), -4.05 + q), random.uniform(.35, .95), .018, 6)
    for x in xs[::2]: wire((x, 6.2, -4.1), (x + 3, 4.5, -ZF + .2), .3, .012, 5); wire((x, 6.3, -4.0), (x - 2, 4.6, ZF - .2), .5, .012, 7)
    with at(51.9, -8.2, -PI / 2, S0): cot_den_pho()
    for y in (6.9, 6.4): wire((40, y, -4.1), (51.9, y, -8.2), .7, .018, 7)
    # cột biển ngã ba
    for z in (-4.6, 4.6):
        for q in (-1.2, 1.2): rod((51.52, S0, z + q), (51.52, 3.75, z + q), .04, IR(), 6)
        box(.05, 1.22, 3.28, col('#4a4a52'), 51.46, 3.2, z, bev=0, solid=False)
    # đồ vỉa hè
    cs = ['#8f2f2a', '#2f5078', '#26262c', '#3a6a4c', '#6a6e74']
    for x0, z, k, yw in ((-58, -5.4, 1, 1), (-30, -5.4, 2, 1), (18, -5.4, 2, 1), (32, -5.4, 1, 1), (-42, 5.4, 1, -1), (-13, 5.4, 2, -1), (24, 5.4, 1, -1)):
        for i in range(k):
            with at(x0 + i * .75, z, yw * PI / 2 + random.uniform(-.1, .1), S0):
                if (i + int(x0)) % 3 == 0: xe_dap(random.choice(['#3f7a9a', '#8f2f2a', '#3a6a4c']))
                else: xe_may(cs[(i + int(abs(x0))) % 5])
    for z in (14.4,):
        with at(52.6, z, random.uniform(-.1, .1), S0): xe_dap(random.choice(['#3f7a9a', '#8f2f2a', '#3a6a4c']))
    for x, z in ((-27, -5.6), (13.5, -5.6)):
        with at(x, z, 0, S0): ban_nhua('#4672a4')
        for s in (-1, 1):
            with at(x + s * .6, z, -s * PI / 2, S0): ghe_nhua(['#b8443a', '#4672a4'][s > 0])
    for x, z in ((-24.5, -6.2), (-15.8, -6.2)):
        with at(x, z, 0, S0): hang_chau(3)
    for x, z in ((-50, -4.5), (22, 4.6)):
        with at(x, z, 0, S0): thung_rac()


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day': sun(d, 5.2, '#fff0d4', .03); sky('#c4dcff', 2.3)
    elif st == 'morning': sun(d, 4.6, '#ffe2b4', .04); sky('#d0e0f6', 2.1)
    else:
        sun(d, 6.0, '#ff8a48', .05); sky('#d8a0b0', 2.2)
        for s, L in ((1, FAR), (-1, NEAR)):
            for h in L:
                if h['kind'] in ('hang', 'quan'): lamp(h['x'], S0 + 2.6, -s * (ZF + .6), 30, '#ffe2b0', (h['w'] - 1, .8))
        for x in range(-72, 41, 16): lamp(x, 6.8, -2.35, 45, '#ffd08a', (.3, .5))
    lamp(XE + .8, S0 + 2.1, NET[1] - 1.1, 14, '#8fd0ff', (.8, .6))
