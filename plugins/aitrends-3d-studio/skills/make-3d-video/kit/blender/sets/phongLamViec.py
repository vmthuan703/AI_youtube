# Phòng làm việc trong căn hộ chung cư, tương lai gần: phòng ngủ phụ đổi thành phòng làm việc, bàn sát cửa sổ kính nhìn ra thành phố đêm,
# hai màn hình (panels), ghế xoay (engine, quay được), ghế đẩu cho con cạnh bàn, kệ sách + tủ gỗ dọc tường, khung ảnh gia đình (panel),
# cửa gỗ mở hé (engine) ra hành lang sáng; vệt sáng hành lang trên sàn do engine vẽ theo độ mở cửa (lúc nướng có tấm chắn ở ô cửa),
# thành phố ngoài cửa sổ: engine (city = lớp gần; lớp giữa + xa sinh thêm, cửa sổ sáng ngẫu nhiên) (details: con_tu_tuong_lai/story/assets.json)
# room x -1.9..1.9, z -2.1..2.1, h 2.8; window + desk on the back wall, shelves on the left wall, door on the right wall at z 1.2
from bl_kit import *
from props_vn import *
STATES = ['evening', 'night']
DX = .4
SPEC = dict(w=3.8, d=4.2, h=2.8,
    seats=[[DX - .05, -1.0, 3.14159, .5], [-.6, -1.15, 2.8, .515]], seatRow=1, chairAt=[DX - .05, -1.0, 3.14159], stool=[-.6, -1.15],
    desk=[DX, .76, -1.7], screens=[[DX - .32, 1.09, -1.84], [DX + .36, 1.09, -1.84]], photo=[DX + .78, .9, -1.78], window=[DX, 1.6, -2.1], lamp=[DX - .7, 1.15, -1.75],
    doorHinge=dict(at=[1.92, 0, .75], yaw=-1.5708, w=.9, h=2.1, swing=-1.4, open=.15, c='#8a6a4a'), doorIn=[1.45, 0, 1.2], doorOut=[2.6, 0, 1.2], hall=[2.6, 0, .4],
    shelf=[-1.75, 0, -.3], cabinet=[-1.72, 0, 1.0], stand=[.3, 0, .3], floorLight=[1.6, 0, 1.2],
    city=[[-9, 34, -16, 7], [-1.5, 46, -24, 8], [5, 28, -14, 6], [11, 40, -20, 8], [18, 30, -15, 6], [-16, 26, -18, 7], [2, 60, -40, 10], [-7, 52, -38, 9]],
    sun=dict(evening=[.3, .3, -.9], night=[-.55, .5, -.4]),
    light=dict(evening=dict(gain=1.1, hemi=2.0, key=1.7, keyCol='#ffc89a', face=1.0, sky='#d89a8c'),
               night=dict(gain=1.1, hemi=1.6, key=1.2, keyCol='#ffd6a0', face=.9, sky='#0c1230')),
    panels=[dict(kind='code', w=.58, h=.34, at=[DX - .32, 1.09, -1.828], key='screenL', k=1.25), dict(kind='code', w=.58, h=.34, at=[DX + .36, 1.09, -1.828], key='screenR', k=1.25),
            dict(kind='photo', w=.15, h=.19, at=[DX + .78, .895, -1.76], ry=-.35, key='photo', k=1.1)])


def build():
    WL = col('#ebe5da'); F = col('#d8d0c4')
    box(4.2, .1, 4.6, tex('wood'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(4.2, .14, 4.6, col('#f2efe8'), 0, 2.87, 0, bev=0)
    wall_cut(z=-2.2, a=-2.1, b=2.1, h=2.8, holes=[(DX, 2.2, .8, 2.4)], m=WL); wall_cut(x=-2.0, a=-2.3, b=2.3, h=2.8, m=WL); wall_cut(x=2.0, a=-2.3, b=2.3, h=2.8, holes=[(1.2, .9, 0, 2.12)], m=WL)
    wall_cut(z=2.2, a=-2.1, b=2.1, h=2.8, m=WL)
    for z in (-2.09, 2.09): box(3.8, .08, .015, F, 0, .04, z, bev=0, solid=False)
    for x in (-1.99, 1.99): box(.015, .08, 4.2, F, x, .04, 0, bev=0, solid=False)
    # cửa sổ kính khung nhôm, bậu đá; ngoài là ban công hẹp + lan can
    A = col('#3a3e44')
    for x in (DX - 1.1, DX - .37, DX + .37, DX + 1.1): box(.05, 1.6, .1, A, x, 1.6, -2.15, bev=0, solid=False)
    for y in (.8, 2.4): box(2.26, .06, .12, A, DX, y, -2.15, bev=0, solid=False)
    box(2.3, .04, .3, col('#e8e4dc'), DX, .79, -2.05, bev=.005, solid=False)
    box(3.0, .1, 1.2, tex('concrete'), DX, -.05, -2.9, bev=0, solid=False); box(3.0, .05, .05, A, DX, 1.0, -3.4, bev=0, solid=False)
    for i in range(13): box(.02, 1.0, .02, A, DX - 1.4 + i * .233, .5, -3.4, bev=0, solid=False)
    # bàn sát cửa sổ, hai màn hình, bàn phím, đèn bàn, khung ảnh, cây nhỏ
    with at(DX, -1.7): ban_dai(1.6, .7)
    for x in (DX - .32, DX + .36):
        with at(x, -1.83, 0, .76): man_hinh_phang(.6, .36)
    with at(DX + .02, -1.5, 0, .76): box(.44, .02, .14, col('#2a2a30'), 0, .01, 0, bev=.004, solid=False); box(.07, .025, .11, col('#2a2a30'), .33, .012, 0, bev=.01, solid=False)
    with at(DX - .7, -1.85, .5, .76): den_ban('#e8e4dc')
    with at(DX + .78, -1.78, -.35, .76): khung_dung(.2, .25)
    with at(DX + .6, -1.95, 0, .76): chau_nho()
    with at(DX - .55, -1.55, .3, .76): box(.15, .02, .21, col('#e2604a'), 0, .01, 0, bev=.003, solid=False); box(.15, .02, .21, col('#f3e6bf'), .01, .03, 0, .2, bev=.003, solid=False)
    with at(-.6, -1.15): ghe_dau('#c96a5a')
    # kệ sách và tủ gỗ dọc tường trái, thảm
    with at(-1.75, -.55, PI / 2): ke_sach(1.1, 2.0, .32, 5)
    with at(-1.72, 1.0, PI / 2): tu_go(1.1, 2.1, .45)
    with at(.1, .2): tham(2.0, 1.4, '#6a7f9a')
    with at(1.65, -1.9, -.6): chau_cay('#e8e4dc', 14, .7)
    with at(1.98, -.3, -PI / 2, 1.6): khung_anh(.7, .5, '#c8b090')
    # khung cửa, hành lang sáng
    for z in (.72, 1.68): box(.24, 2.12, .06, col('#f2efe8'), 2.0, 1.06, z, bev=.006, solid=False)
    box(.24, .07, 1.02, col('#f2efe8'), 2.0, 2.14, 1.2, bev=.006, solid=False)
    OBJS.remove(box(.04, 2.1, .9, col('#8a6a4a'), 2.0, 1.05, 1.2, bev=0, solid=False))   # bake-only: the door shut, so no baked light strip (engine draws it)
    box(2.2, .1, 5, tex('wood'), 3.1, -.05, 1.0, uv='floor', bev=0, solid=False); box(2.2, .14, 5, col('#f2efe8'), 3.1, 2.87, 1.0, bev=0, solid=False)
    box(.2, 2.8, 5, WL, 4.2, 1.4, 1.0, uv='wall', bev=0, solid=False)
    for z in (-1.5, 3.5): box(2.2, 2.8, .2, WL, 3.1, 1.4, z, uv='wall', bev=0, solid=False)
    with at(4.1, 1.0, -PI / 2, 1.5): khung_anh(.8, .55, '#9ab8c8')
    with at(4.0, 2.4, -PI / 2): ke_tivi(1.0)
    # đèn âm trần
    for x, z in ((-.6, -.6), (.9, -.6), (-.6, 1.0), (.9, 1.0)): cyl(.07, .07, .01, col('#fffbf0'), x, 2.795, z, 16)
    cyl(.07, .07, .01, col('#fffbf0'), 3.1, 2.795, 1.0, 16)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]; lx, ly, lz = SPEC['lamp']
    if st == 'evening':
        sun(d, 2.6, '#ffa868', .05); sky('#e0a890', .9)
        lamp(DX, 1.6, -2.4, 70, '#ffc8a0', (2.2, 1.6), (-PI / 2, 0, 0)); lamp(lx, ly, lz + .1, 18, '#ffd28a', (.15, .15))
        for x, z in ((-.6, -.6), (.9, -.6), (-.6, 1.0), (.9, 1.0)): lamp(x, 2.75, z, 30, '#fff0dc', (.3, .3))
        lamp(3.1, 2.75, 1.0, 70, '#fff2dc', (.6, .6))
    else:
        sun(d, .06, '#8fa4ff'); sky('#141c40', .3)
        lamp(lx, ly, lz + .1, 40, '#ffc070', (.15, .15)); lamp(DX + .02, 1.1, -1.78, 14, '#a8c8ff', (1.3, .35), (-PI / 2, 0, 0))
        lamp(3.1, 2.75, 1.0, 110, '#fff0d4', (.6, .6)); lamp(-.2, 2.75, .2, 8, '#ffd8a8', (2, 2))
