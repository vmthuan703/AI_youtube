# Quán net Việt Nam 2002-2008: nhà ống trong ngõ, màn hình CRT, biển sơn, rèm vải (nguồn mẫu: engine/vn_book.json, "quán net")
from bl_kit import *
from props_vn import *
STATES = ['day', 'night']
LEFT = [-2.9, -1.65, -.4, .85, 2.1, 3.35]                   # dãy dọc tường trái: ngồi quay mặt vào tường
ROWS = [(-.75, (.75, 1.85)), (2.15, (.75, 1.85))]           # hai dãy ngang bên phải: ngồi quay mặt ra phía máy quay
SCR = ['chat', 'game', 'desk', 'game', 'cards', 'chat']
SEATS = [[-1.87, z, -1.5708, .45] for z in LEFT] + [[x, zc - .66, 0, .45] for zc, xs in ROWS for x in xs]
SPEC = dict(w=5.6, d=9, h=3.2, seats=SEATS, seatRow=1, counter=[1.75, 0, -3.35], owner=[1.75, 0, -3.95], door=[-.9, 0, -4.3],
    sun=dict(day=[-.25, .6, -.75], night=[.1, .95, .3]),
    light=dict(day=dict(gain=1.1, hemi=2.3, key=1.9, keyCol='#fff0dc', face=1.1, sky='#cfe6f4'),
               night=dict(gain=1.1, hemi=1.9, key=1.2, keyCol='#e6edff', face=.95, sky='#141c3c')),
    tubes=[[x, 3.02, z] for z in (-2.4, .5, 3.2) for x in (-1.4, 1.4)],
    panels=[dict(kind='screen', show=SCR[i], w=.335, h=.262, at=[-2.13, .968, z], ry=1.5708, k=1.25) for i, z in enumerate(LEFT)]
         + [dict(kind='screen', show=SCR[(i * 2 + j + 1) % 6], w=.335, h=.262, at=[x, .968, zc - .228], ry=3.14159, k=1.25) for i, (zc, xs) in enumerate(ROWS) for j, x in enumerate(xs)]
         + [dict(kind='list', w=1.15, h=.95, at=[2.69, 1.85, .6], ry=-1.5708, key='rules', title='NỘI QUY', text=['Trả tiền trước khi vào máy', 'Không hút thuốc, xả rác', 'Không cài thêm trò chơi', 'Không nói to, chửi bậy', 'Hết giờ gọi chủ quán']),
            dict(kind='list', w=.8, h=.62, at=[.85, 2.05, -4.385], key='price', title='BẢNG GIÁ', bg='#fff2b0', text=['1 giờ ........ 3.000đ', 'Nửa giờ ..... 2.000đ', 'Mì tôm ....... 4.000đ']),
            dict(kind='poster', w=.75, h=1.05, at=[-2.69, 2.25, -2.3], ry=1.5708, key='poster', text='VÕ LÂM', bg='#8a2430'),
            dict(kind='poster', w=.75, h=1.05, at=[-2.69, 2.25, .2], ry=1.5708, key='poster2', text='ĐẾ CHẾ', bg='#28527a'),
            dict(kind='poster', w=.75, h=1.05, at=[-2.69, 2.25, 2.7], ry=1.5708, key='poster3', text='BẮN SÚNG', bg='#3a5a34'),
            dict(kind='sign', w=2.3, h=.46, at=[-.9, 2.78, -4.385], key='sign', text='INTERNET  ·  GAME  ·  CHAT', bg='#1f5aa8', fg='#ffe14a')])


def tram(i, w=1.2):
    box(w, .04, .62, W(), 0, .72, 0, bev=.01, solid=True); box(w, .3, .03, D(), 0, .55, -.28, solid=False)
    for s in (-1, 1): box(.03, .7, .58, D(), s * (w / 2 - .02), .35, 0, solid=True)
    with at(0, 0, 0, .74): man_hinh_crt()
    with at(0, .2, random.uniform(-.06, .06), .742): ban_phim()
    with at(.33, .2, 0, .742): chuot()
    with at(-w * .32, .02, 0, 0): thung_may()
    if i % 2 == 0:
        with at(.42, -.12, random.uniform(-.5, .5), .742): tai_nghe()
    if i % 3 == 1:
        with at(-.42, .1, 0, .742): mi_tom()
    if i % 4 == 2:
        with at(.46, .05, 0, .742): ly_nuoc()
    wire((-.05, .77, -.16), (-w * .32, .4, -.31), .22, .008, 8); wire((.12, .77, -.16), (-w * .28, .3, -.31), .3, .007, 8)
    with at(0, .68, PI + random.uniform(-.12, .12)): ghe_nhua_tua(['#c8413a', '#2f6fb3', '#2f8f6a'][i % 3])


def build():
    C = tex('ceil'); WL = tex('wall_blue')
    box(6, .1, 9.2, tex('floor'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(6, .14, 9.2, C, 0, 3.27, 0, bev=0)
    for s in (-1, 1): box(.2, 3.2, 9.2, WL, s * 2.8, 1.6, 0, uv='wall', bev=0)
    box(6, 3.2, .2, WL, 0, 1.6, 4.6, uv='wall', bev=0)
    # mặt tiền: cửa cuốn kéo lên, rèm vải cũ, ngoài là ngõ
    box(1.0, 3.2, .2, WL, -2.4, 1.6, -4.5, uv='wall', bev=0); box(2.7, 3.2, .2, WL, 1.45, 1.6, -4.5, uv='wall', bev=0); box(2.0, .75, .2, WL, -.9, 2.82, -4.5, uv='wall', bev=0)
    box(2.0, .28, .28, col('#7f8e96'), -.9, 2.34, -4.6, solid=False)
    for x in (-1.75, -.1):
        for k in range(5): cyl(.045, .038, 1.9, col(['#7d4a6e', '#8d5a7c'][k % 2]), x + (k - 2) * .065, 1.25, -4.38, 10)
    rod((-1.95, 2.2, -4.38), (.15, 2.2, -4.38), .015, IR())
    for s in (-1, 1): box(.03, .12, 8.9, D(), s * 2.69, .06, 0, solid=False)
    for i, z in enumerate(LEFT):
        with at(-2.36, z, PI / 2): tram(i)
    n = 6
    for zc, xs in ROWS:
        for x in xs:
            with at(x, zc, PI, 0): tram(n, 1.06)
            n += 1
    # quầy chủ quán
    with at(1.75, -3.35): quay_chu_quan()
    with at(1.75, -3.98): ghe_nhua_tua('#2f6fb3')
    with at(2.45, -2.5): thung_mi()
    with at(2.4, -2.85): phich_nuoc()
    with at(2.66, -1.9, -PI / 2, 2.3): quat_treo()
    with at(-2.66, -3.7, PI / 2, 2.3): quat_treo()
    with at(2.66, 3.2, -PI / 2, 2.3): quat_treo()
    with at(2.3, 4.1): thung_rac()
    with at(-2.35, -4.05): ghe_nhua('#c8413a')
    with at(1.9, 4.46, PI, 1.9): lich()
    for z in (-2.4, .5, 3.2):
        for x in (-1.4, 1.4): box(1.3, .05, .1, WH(), x, 3.06, z, solid=False)
    wire((-2.68, 2.95, -4.2), (-2.68, 2.95, 4.2), .06); wire((2.68, 2.9, -4.2), (2.68, 2.9, 4.2), .1)
    # ngõ ngoài cửa
    box(14, .1, 6, tex('concrete'), 0, -.1, -7.5, bev=0, solid=False); box(14, 6, .2, tex('wall_ochre'), 0, 2.9, -8.2, uv='wall', bev=0, solid=False)
    with at(-2.2, -8.05): cua_cuon(2.2, 2.3)
    with at(.5, -8.05): cua_go()
    with at(-1.6, -5.6, .5): xe_dap()
    with at(-.2, -5.9, .6): xe_dap('#8a3a3a')
    with at(1.4, -7.5): chau_cay()


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day': sun(d, 4, '#fff6e4'); sky('#c4dcff', 1.1); w, a = 30, 60
    else: sun(d, .3, '#8fa4ff'); sky('#1c2a5a', .4); w, a = 32, 2
    for z in (-2.4, .5, 3.2):
        for x in (-1.4, 1.4): lamp(x, 2.98, z, w, '#eef4ff', (1.2, .3))
    lamp(-.9, 1.3, -4.9, a, '#e6f2ff', (1.8, 2), (PI / 2, 0, 0))
    for z in LEFT: lamp(-2.2, .98, z, 2, '#8fc0ff', (.3, .25), (0, -PI / 2, 0))
    for zc, xs in ROWS:
        for x in xs: lamp(x, .98, zc - .3, 1.6, '#8fc0ff', (.3, .25), (-PI / 2, 0, 0))
