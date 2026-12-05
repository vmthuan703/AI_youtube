# Bếp nhà Việt 2006, buổi trưa: tường ốp gạch men ngả vàng thật (texture tile_vang: men ố, ron bẩn), bàn bếp xây có vết nứt và vết ố, bếp gas đôi cũ gỉ + chảo, bình ga dưới gầm,
# bồn rửa chân xây nứt, tủ lạnh, nồi cơm điện, giá bát, mâm cơm nhôm trên chiếu với chỗ ngồi bệt (details: con_tu_tuong_lai/story/assets.json)
# room x -1.8..1.8, z -2.0..2.0, h 2.9; counter on the back wall, window on the left wall, doorway (curtain) on the right wall
from bl_kit import *
from props_vn import *
STATES = ['noon']
MAM = [-.1, .55]
SPEC = dict(w=3.6, d=4.0, h=2.9,
    # floor seats round the tray (pose sitFloor); [x, z, yaw, seatY]
    seats=[[MAM[0], MAM[1] - .88, 0, .03], [MAM[0], MAM[1] + .88, 3.14159, .03], [MAM[0] - .9, MAM[1], 1.5708, .03], [MAM[0] + .9, MAM[1], -1.5708, .03]], seatRow=1,
    tray=[MAM[0], .045, MAM[1]], cook=[-1.15, 0, -1.05, 3.14159], pan=[-1.31, .97, -1.7], stove=[-1.15, .83, -1.7], sink=[.75, 0, -1.2, 3.14159], fridge=[1.45, 0, -1.65],
    riceCooker=[0, .83, -1.75], doorIn=[1.5, 0, 1.0], doorOut=[2.6, 0, 1.0], window=[-1.75, 1.5, .2],
    curtainAt=dict(at=[1.78, 2.06, 1.0], ry=-1.5708, w=.84, h=1.6, c=['#c96a5a', '#d88a6a']),
    sun=dict(noon=[-.5, .85, .15]),
    light=dict(noon=dict(gain=1.1, hemi=2.3, key=2.0, keyCol='#fff2dc', face=1.05, sky='#d4e6f4')),
    panels=[dict(kind='paint', w=.32, h=.46, at=[1.79, 1.65, -.5], ry=-1.5708, key='calendar', text='12', sub='Tháng 6 – 2006', bg='#f6f0e0', fg='#c23028', clean=True)])


def build():
    WL = tex('wall_cream'); T = tex('tile_vang'); Y = col('#d8c48a'); Cr = col('#4a4038')
    box(4.0, .1, 4.4, tex('floor'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(4.0, .14, 4.4, tex('ceil'), 0, 2.97, 0, bev=0)
    wall_cut(x=-1.9, a=-2.2, b=2.2, h=2.9, holes=[(.2, 1.0, 1.0, 2.0)], m=WL); wall_cut(x=1.9, a=-2.2, b=2.2, h=2.9, holes=[(1.0, .85, 0, 2.08)], m=WL)
    wall_cut(z=-2.1, a=-2.0, b=2.0, h=2.9, m=WL); wall_cut(z=2.1, a=-2.0, b=2.0, h=2.9, m=WL)
    # gạch men ốp tường sau và tường trái tới 1,6 m, vệt ố vàng, khói ám trên bếp
    box(3.6, 1.6, .012, T, 0, .8, -1.994, bev=0, solid=False); box(.012, 1.6, 1.6, T, -1.794, .8, -1.2, bev=0, solid=False)
    for x, y, w, h in ((-1.35, 1.25, .5, .3), (-.95, 1.05, .25, .2), (-1.5, 1.0, .2, .14), (.1, 1.35, .3, .16), (-.4, .95, .14, .1)): box(w, h, .006, Y, x, y, -1.986, bev=0, solid=False)
    box(.9, .5, .006, col('#8a7c68'), -1.15, 1.9, -1.99, bev=0, solid=False); box(.6, .3, .006, col('#a39480'), -1.15, 2.3, -1.99, bev=0, solid=False)
    # bàn bếp xây: mặt đá mài nứt, gầm hở có bình ga, nồi
    box(2.1, .06, .62, col('#8f8a80'), -.7, .8, -1.71, bev=.01, solid=True)
    for x in (-1.72, -.7, .32): box(.12, .77, .58, T, x, .385, -1.73, bev=0, solid=True)
    box(1.95, .04, .55, col('#9a948a'), -.7, .14, -1.75, bev=0, solid=False); box(2.1, .06, .03, T, -.7, .74, -1.41, bev=0, solid=False)
    for a, b in (((-.4, .832, -1.5), (-.15, .832, -1.62)), ((-.15, .832, -1.62), (.05, .832, -1.55)), ((-1.6, .832, -1.45), (-1.45, .832, -1.6))): rod(a, b, .005, Cr, 4)
    for x, z, w in ((-.2, -1.85, .2), (.15, -1.5, .12), (-1.5, -1.9, .16)): box(w, .003, w * .6, Y, x, .831, z, bev=0, solid=False)
    with at(-1.15, -1.7, 0, .83): bep_ga_cu()
    with at(-1.2, -1.75, 0, .17): binh_ga()
    with at(-.2, -1.75, 0, .17): cyl(.16, .14, .18, col('#c4c8ca'), 0, .09, 0, 18); cyl(.13, .12, .12, col('#b0b4b6'), .32, .06, .05, 18)
    with at(0, -1.75, 0, .83): noi_com()
    with at(-.5, -1.82, 0, .83): chan_bat(.52)
    with at(.15, -1.62, .3, .83): phich_nuoc()
    # kệ gia vị, móc muôi
    box(1.3, .03, .22, W(), -.9, 1.75, -1.9, solid=False)
    for i in range(6): cyl(.04, .04, .13 + (i % 3) * .03, col(['#e8e0c8', '#c8413a', '#f2c86a', '#8a5a34', '#e8e0c8', '#4f7f5e'][i]), -1.45 + i * .21, 1.83 + (i % 3) * .015, -1.88, 12)
    rod((-1.5, 1.45, -1.97), (-.3, 1.45, -1.97), .008, IR(), 6)
    for i in range(4): rod((-1.35 + i * .3, 1.45, -1.96), (-1.35 + i * .3, 1.12, -1.94), .008, col('#b8bec2'), 5); cyl(.04, .03, .03, col('#b8bec2'), -1.35 + i * .3, 1.1, -1.94, 10)
    with at(.75, -1.72): bon_rua()
    with at(.75, -1.2, 0, 0): thau()
    with at(1.45, -1.65): tu_lanh()
    with at(1.45, -1.65, 0, 1.62): box(.3, .02, .2, col('#f2ecdc'), 0, .01, 0, bev=0, solid=False); cyl(.07, .07, .12, col('#e2604a'), .08, .07, 0, 12)
    # cửa sổ song sắt bên trái, ngoài là sân sau
    with at(-1.9, .2, PI / 2, 1.5): cua_so_song(1.0, 1.0)
    box(.2, 6, 8, tex('wall_ochre'), -3.4, 2.4, 0, uv='wall', bev=0, solid=False); box(1.8, .1, 8, tex('concrete'), -2.7, -.1, 0, bev=0, solid=False)
    with at(-2.6, -.3): chau_cay()
    # khung cửa sang nhà trên, thanh rèm
    for z in (.56, 1.44): box(.24, 2.08, .06, D(), 1.9, 1.04, z, bev=.006, solid=False)
    box(.24, .07, .96, D(), 1.9, 2.1, 1.0, bev=.006, solid=False); rod((1.78, 2.08, .52), (1.78, 2.08, 1.48), .012, IR())
    box(2.0, .1, 4.4, tex('floor'), 3.0, -.05, 1.0, uv='floor', bev=0, solid=False); box(.2, 2.9, 4.4, WL, 4.0, 1.45, 1.0, uv='wall', bev=0, solid=False); box(2.0, .14, 4.4, tex('ceil'), 3.0, 2.97, 1.0, bev=0, solid=False)
    with at(3.85, 1.0, -PI / 2): ke_tivi(1.4, True)
    # mâm cơm trên chiếu, ghế nhựa, xô
    with at(MAM[0], MAM[1]): chieu(2.2, 2.0)
    with at(MAM[0], MAM[1], 0, .013): mam_com()
    for k, (x, z) in enumerate(((-.38, .45), (.2, .95))):
        with at(MAM[0] + x, MAM[1] + z, 0, .013): cyl(.055, .04, .05, col('#f4efe4'), 0, .025, 0, 14); rod((0, .06, 0), (.12, .065, .02), .004, col('#d9b562'), 4)
    with at(.9, 1.6): ghe_nhua('#2f6fb3')
    with at(-1.5, 1.6): xo('#2f6fb3')
    # bóng đèn trần
    box(.12, .04, .12, WH(), 0, 2.88, 0, bev=0, solid=False); rod((0, 2.88, 0), (0, 2.6, 0), .006, col('#1e1c22'), 4); ball(.05, col('#fff4d0'), 0, 2.56, 0)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    sun(d, 3.0, '#fff2d8'); sky('#cfe2f4', .75)
    lamp(-2.2, 1.5, .2, 45, '#eaf2ff', (1.0, 1.0), (0, -PI / 2, 0)); lamp(0, 2.82, 0, 55, '#fff4e4', (2.6, 3.0)); lamp(3.0, 2.8, 1.0, 25, '#fff0d8', (.8, .8))
