# Phòng ngủ của con, nhà Việt 2006: giường gỗ chiếu cói, màn tuyn vắt gọn, tủ ly có kính (nấp được), bàn học sát cửa, cửa gỗ có rèm,
# cửa sổ song sắt, quạt cây + quạt trần, đèn tuýp (tắt ban ngày: không quầng), đèn bàn vàng ban đêm; màn tuyn gom thành túm vải, kính tủ ly do engine vẽ (glass) (details: con_tu_tuong_lai/story/assets.json)
# room x -2.2..2.2, z -2.3..2.3, h 3.0; bed back-left (head at the back wall), cabinet back-right with a hiding gap by the right wall,
# desk on the right wall, door on the right wall at z 1.2 opening out to a lit hallway. Pillow, blanket, door leaf, curtain: engine (baked35.js)
from bl_kit import *
from props_vn import *
STATES = ['day', 'night']
BULB = [1.81, 1.07, -1.01]
SPEC = dict(w=4.4, d=4.6, h=3.0,
    seats=[[-.82, -1.45, 1.5708, .5], [-.82, -.85, 1.5708, .5], [1.38, -.6, 1.5708, .47]], seatRow=1,
    bed=[-1.45, .5, -1.2], lieAt=[-1.45, .5, -1.05], lieYaw=0, pillowAt=[-1.45, .5, -1.9, .12], blanketAt=[-1.45, .5, -.5], spreadAt=[-1.45, .5, -.85],
    kneel=[-.45, -1.0, -1.5708], hide=[[1.84, -1.95, -1.5708]], cabinet=[.85, 0, -2.05], deskTop=[1.9, .755, -.45], lamp=BULB, deskChair=[1.38, -.6, 1.5708],
    doorIn=[1.75, 0, 1.2], doorOut=[3.2, 0, 1.2], hall=[3.4, 0, .1], window=[-2.15, 1.6, -.9], fan=[-.35, 0, .45], stand=[.2, 0, .6],
    doorHinge=dict(at=[2.36, 0, .75], yaw=-1.5708, w=.9, h=2.08, swing=1.4, open=.12, c='#7a5232'),
    curtainAt=dict(at=[2.12, 2.1, 1.42], ry=-1.5708, w=.52, h=1.75, c=['#3f7a9a', '#4f8fb0']),
    sun=dict(day=[-.72, .6, .35], night=[.82, .42, -.38]),
    light=dict(day=dict(gain=1.1, hemi=2.2, key=1.9, keyCol='#fff0d8', face=1.05, sky='#cfe2f2'),
               night=dict(gain=1.1, hemi=1.5, key=1.3, keyCol='#ffc888', face=.85, sky='#121a36')),
    fans=[[.2, 3.0, .2]], tubes=[[-.2, 2.55, -2.2]], glass=[[.55, 1.325, -1.848, .54, .98, 0], [1.15, 1.325, -1.848, .54, .98, 0]],
    panels=[dict(kind='paint', w=.34, h=.48, at=[-.25, 1.75, -2.29], key='calendar', text='15', sub='Tháng 6 – 2006', bg='#f6f0e0', fg='#c23028', clean=True),
            dict(kind='list', w=.62, h=.46, at=[2.19, 1.68, -.6], ry=-1.5708, key='timetable', title='THỜI KHOÁ BIỂU', bg='#fbf6e6',
                 text=['Thứ 2: Toán – Văn – Sử', 'Thứ 3: Tiếng Anh – Lý', 'Thứ 4: Văn – Sinh – Thể dục', 'Thứ 5: Toán – Địa', 'Thứ 6: Hoá – Văn'])])


def build():
    WL = tex('wall_cream'); P_ = col('#9cc2b4')
    box(4.8, .1, 5.0, tex('floor'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(4.8, .14, 5.0, tex('ceil'), 0, 3.07, 0, bev=0)
    wall_cut(x=-2.3, a=-2.5, b=2.5, h=3.0, holes=[(-.9, 1.1, 1.05, 2.15)], m=WL); wall_cut(x=2.3, a=-2.5, b=2.5, h=3.0, holes=[(1.2, .9, 0, 2.1)], m=WL)
    wall_cut(z=-2.4, a=-2.4, b=2.4, h=3.0, m=WL); wall_cut(z=2.4, a=-2.4, b=2.4, h=3.0, m=WL)
    # chân tường sơn xanh, len chân tường
    box(.012, 1.0, 4.6, P_, -2.194, .5, 0, bev=0, solid=False); box(4.4, 1.0, .012, P_, 0, .5, -2.294, bev=0, solid=False); box(4.4, 1.0, .012, P_, 0, .5, 2.294, bev=0, solid=False)
    for a, b in ((-2.3, .72), (1.68, 2.3)): box(.012, 1.0, b - a, P_, 2.194, .5, (a + b) / 2, bev=0, solid=False)
    for z in (-2.29, 2.29): box(4.4, .08, .02, D(), 0, .04, z, bev=0, solid=False)
    # cửa sổ song sắt trên giường, ngoài là tường nhà bên
    with at(-2.3, -.9, PI / 2, 1.6): cua_so_song(1.1, 1.1)
    box(.2, 6, 9, tex('wall_ochre'), -4.0, 2.4, 0, uv='wall', bev=0, solid=False); box(2, .1, 9, tex('concrete'), -3.2, -.1, 0, bev=0, solid=False)
    for y in (1.2, 2.3): rod((-3.85, y, -2.5), (-3.85, y + .1, 2.2), .012, col('#1e1c22'), 5)
    # cửa ra hành lang: khung gỗ, thanh treo rèm (lá cửa và rèm do engine vẽ)
    for z in (.72, 1.68): box(.24, 2.1, .06, D(), 2.3, 1.05, z, bev=.006, solid=False)
    box(.24, .07, 1.02, D(), 2.3, 2.12, 1.2, bev=.006, solid=False); rod((2.12, 2.12, .66), (2.12, 2.12, 1.74), .012, IR())
    # hành lang sáng phía ngoài
    box(2.2, .1, 4.6, tex('floor'), 3.5, -.05, 1.2, uv='floor', bev=0, solid=False); box(2.2, .14, 4.6, tex('ceil'), 3.5, 3.07, 1.2, bev=0, solid=False)
    box(.2, 3.0, 4.6, tex('wall_mint'), 4.6, 1.5, 1.2, uv='wall', bev=0, solid=False)
    for z in (-1.1, 3.5): box(2.2, 3.0, .2, tex('wall_mint'), 3.5, 1.5, z, uv='wall', bev=0, solid=False)
    with at(4.48, .2, -PI / 2, 1.5): khung_anh(.6, .45, '#c8a070')
    with at(4.45, 2.2, -PI / 2): tu_go(.9, 1.0, .35)
    box(.3, .06, .1, WH(), 4.45, 2.6, 1.2, bev=0, solid=False); ball(.05, col('#fff2c8'), 4.42, 2.52, 1.2)
    # giường, màn, gối do engine; chăn do engine
    with at(-1.45, -1.2):
        giuong_chieu(1.4, 2.0); man_tum(1.4, 2.0, 1.95)
    with at(-1.45, .15): box(.26, .03, .1, col('#5b8fe0'), -.1, .015, 0, .2, bev=.01, solid=False); box(.26, .03, .1, col('#5b8fe0'), .12, .015, .03, -.1, bev=.01, solid=False)
    # tủ ly sát tường sau, chừa khe 0,75 m bên phải để con nấp
    with at(.85, -2.05): tu_ly(1.2, 1.85, .45, streaks=False)
    with at(.85, -2.05, 0, 1.9): khung_anh(.42, .32, '#a8c0d0')
    # bàn học sát cửa, ghế gỗ, đèn bàn, cặp sách
    with at(1.95, -.6, -PI / 2): ban_hoc_nho(1.0, .5)
    with at(1.95, -.95, -PI / 2 - .4, .755): den_ban()
    with at(1.92, -.2, -PI / 2, .755): phich_nuoc()
    with at(1.38, -.6, PI / 2): ghe_go()
    with at(1.05, .25, .4): cap_sach(0, 0, '#5b8fe0')
    with at(-.35, .45, -2.55): quat_cay()
    with at(1.9, 2.05, PI): mac_ao()
    with at(-1.7, 1.6): tham(1.3, .9, '#c96a5a')
    # đèn tuýp trên tường sau
    box(1.3, .05, .1, WH(), -.2, 2.6, -2.25, solid=False)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day':
        sun(d, 4.2, '#fff2d8'); sky('#c8dcf4', 1.0)
        lamp(-2.5, 1.6, -.9, 70, '#e8f0ff', (1.0, 1.0), (0, -PI / 2, 0))
        lamp(.3, 2.7, .6, 90, '#fff6e8', (3.2, 3.2)); lamp(3.5, 2.9, 1.2, 30, '#fff0d8', (.6, .6))
    else:
        sun([.72, -.6, -.35], .12, '#8fa4ff'); sky('#18204a', .25)
        x, y, z = BULB; lamp(x, y, z, 45, '#ffbe6a', (.16, .16)); lamp(x - .4, y + 1.4, z + .2, 16, '#ffc888', (1.2, 1.2))
        lamp(3.5, 2.9, 1.2, 70, '#ffd9a0', (.6, .6)); lamp(-.8, 2.9, -.6, 6, '#ffc888', (2, 2))
