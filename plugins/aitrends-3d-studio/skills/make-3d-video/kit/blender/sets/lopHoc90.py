# Lớp học Việt Nam cuối thập niên 90 (same size, seats and anchors as T.W.classroom90)
from bl_kit import *
from props_vn import *
STATES = ['day', 'dusk', 'night']
SEATS = [[cx + sx, round(-2.2 + r * 1.25 + .5, 3), 3.14159, .47] for r in range(4) for cx in (-1.75, 1.75) for sx in (-.3375, .3375)]
SPEC = dict(w=9, d=9, h=3.6, seats=SEATS, seatRow=4, teacher=[-.6, .22, -3.6], board=[0, 1.7, -4.4],
    # direction TO the light that lights the characters (the same one that was baked)
    sun=dict(day=[-.78, .58, .16], dusk=[-.9, .3, .2], night=[-.2, .9, .4]),
    light=dict(day=dict(gain=1.2, hemi=2.6, key=2.4, keyCol='#fff1d8', face=1.1, sky='#b9dcf6', shaft=.07, shaftCol='#ffecbe'),
               dusk=dict(gain=1.2, hemi=2.0, key=2.2, keyCol='#ffb27a', face=.9, sky='#f2a886', shaft=.09, shaftCol='#ffb070'),
               night=dict(gain=1.1, hemi=2.2, key=1.2, keyCol='#eef0ff', face=.9, sky='#141c3c')),
    fans=[[0, 3.6, -.1], [0, 3.6, 2.9]], tubes=[[x, 3.28, z] for z in (-2.6, .2, 3.) for x in (-2.6, 2.6)],
    shafts=dict(x=-4.45, y=2.1, z=[-2.5, .1, 2.7]), motes=[-4, 2, .4, 2.6, -3.5, 3.5],
    panels=[dict(kind='chalk', w=3.8, h=1.3, at=[0, 1.7, -4.43], key='board', text=['Thứ Hai, ngày 20 tháng 4 năm 1998', 'Bài 12: Đạo hàm', 'y = x²  →  y′ = 2x']),
            dict(kind='banner', w=5.2, h=.42, at=[0, 2.85, -4.48], key='banner', text='TIÊN HỌC LỄ  ·  HẬU HỌC VĂN'),
            dict(kind='notice', w=1.5, h=.9, at=[-2.4, 1.75, 4.42], ry=3.14159, key='notice', text='BẢNG TIN LỚP 12A')])


def build():
    C = tex('ceil')
    box(9.2, .1, 9.2, tex('floor'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(9.4, .14, 9.4, C, 0, 3.67, 0, bev=0)
    box(9.4, 3.6, .2, tex('wall'), 0, 1.8, -4.6, uv='wall', bev=0); box(9.4, 3.6, .2, tex('wall'), 0, 1.8, 4.6, uv='wall', bev=0)
    wall_x(-4.6, [-2.5, .1, 2.7], build=cua_so_chop); wall_x(4.6, [-2.5, .9], build=cua_so_chop)
    for z in (-1.5, 1.5): box(9, .22, .3, C, 0, 3.49, z, bev=.01, solid=False)
    for z in (-4.48, 4.48): box(9, .12, .04, D(), 0, .06, z, solid=False)
    for x in (-4.48, 4.48): box(.04, .12, 9, D(), x, .06, 0, solid=False)
    box(.03, 1.9, .03, WH(), 3.1, 2.6, -4.48, bev=0); box(.3, .22, .05, WH(), 3.1, 1.55, -4.47)
    with at(0, -4.47, 0, 1.7): khung_bang()
    with at(0, -3.8): buc_giang()
    with at(-1.5, -3.6, 0, .22):
        ban_giao_vien()
        with at(0, -.5): ghe_go()
    for r in range(4):
        for c in (-1.75, 1.75):
            with at(c, -2.2 + r * 1.25): ban_hoc()
    with at(3.85, -4.22): tu_go()
    with at(3.85, -4.2, 0, 1.7): hang_sach(.8)
    with at(-4.1, -4.0): xo()
    with at(-4.3, -4.15): choi()
    for z in (-2.2, .4, 2.4):
        with at(-4.45, z, 0, 1.03): chau_nho()
    with at(-2.4, 4.47, PI, 1.75): bang_tin()
    with at(4.46, 3.2, -PI / 2): cua_go()
    for x, z in ((-8.5, -4), (-9.5, -.6), (-8, 2.6), (-10, 5), (8.6, -3), (9, 1.4)):
        with at(x, z, 0, -.2): cay(2.2 + random.random() * .5, 1.5)
    box(40, .1, 40, tex('grass'), 0, -.3, 0, bev=0, solid=False)
    for x in (-13, 13): box(.2, 1.3, 30, tex('wall_ochre'), x, .5, 0, bev=0, solid=False)
    for z in (-2.6, .2, 3.):
        for x in (-2.6, 2.6): box(1.3, .05, .1, WH(), x, 3.32, z, solid=False)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day': sun(d, 9, '#fff6e4'); sky('#c4dcff', 1.6); w, a = 22, 150
    elif st == 'dusk': sun(d, 8, '#ffa45c'); sky('#f0b8a8', .9); w, a = 16, 60
    else: sun(d, .35, '#8fa4ff'); sky('#1c2a5a', .5); w, a = 95, 4
    for z in (-2.6, .2, 3.):
        for x in (-2.6, 2.6): lamp(x, 3.25, z, w, '#f4f6ff')
    lamp(-4.3, 1.9, 0, a, '#e6f2ff', (1.4, 8), (0, -PI / 2, 0))
