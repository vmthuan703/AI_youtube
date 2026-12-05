# Phòng trọ khoảng 2014, ~8 m²: gác xép ván ọp ẹp + thang gỗ, tường ẩm mốc thật (texture tuong_am: loang ẩm, ngấn nước, mốc đen chân tường), dây phơi quần áo ngang lối vào, bàn gấp đặt máy tính
# (màn hình là panel), quạt con cóc, thùng mì gói, đệm trải sàn (gối rời do engine) (details: con_tu_tuong_lai/story/assets.json)
# room x -1.3..1.3, z -1.6..1.6, h 3.2; loft over the back half (z -1.6..-0.2, floor y 2.0), desk on the right wall under the loft, door in the front wall
from bl_kit import *
from props_vn import *
STATES = ['night']
SCR = [1.2, 1.035, -1.0]
SPEC = dict(w=2.6, d=3.2, h=3.2,
    seats=[[.5, -1.0, 1.5708, .45], [-.32, -.35, -1.5708, .13]], seatRow=1,
    desk=[1.05, .735, -1.0], screen=SCR, mattress=[-.75, .12, -.4], pillowAt=[-.75, .12, -1.12, 0], pillowCol=['#9cc4e4', '#4f7fb0'], bowl=[-.12, .02, .2],
    loft=[0, 2.0, -.9], ladder=[1.05, 0, .45], doorIn=[.7, 0, 1.25], line=[0, 1.85, 1.15], stand=[.2, 0, .55],
    sun=dict(night=[.85, .3, -.4]),
    light=dict(night=dict(gain=1.15, hemi=1.6, key=1.2, keyCol='#cfe0ff', face=.9, sky='#0e1430')),
    panels=[dict(kind='screen', show='chat', w=.43, h=.26, at=[SCR[0], SCR[1], SCR[2]], ry=-1.5708, key='screen', k=1.3),
            dict(kind='paint', w=.3, h=.42, at=[-1.29, 1.55, .9], ry=1.5708, key='calendar', text='2014', sub='Tháng 10', bg='#f6f0e0', fg='#c23028', clean=True)])


def build():
    WL = tex('tuong_am')
    box(3.0, .1, 3.6, tex('concrete'), 0, -.05, 0, uv='floor', bev=0, solid=False); box(3.0, .14, 3.6, tex('ceil'), 0, 3.27, 0, bev=0)
    wall_cut(x=-1.4, a=-1.8, b=1.8, h=3.2, holes=[(.85, .7, 1.3, 1.9)], m=WL); wall_cut(x=1.4, a=-1.8, b=1.8, h=3.2, m=WL)
    wall_cut(z=-1.7, a=-1.5, b=1.5, h=3.2, m=WL); wall_cut(z=1.7, a=-1.5, b=1.5, h=3.2, holes=[(.7, .8, 0, 2.05)], m=WL)
    # gác xép: dầm, ván lệch, lan can thanh gỗ, thang gỗ
    for z in (-1.55, -.9, -.25): box(2.6, .1, .08, D(), 0, 1.9, z, bev=.005, solid=False)
    for i in range(10):
        w = .26; box(w - .012, .04, 1.42, W(), -1.3 + w / 2 + i * w, 1.97 + (i % 3) * .006, -.9, rx=(i % 2 - .5) * .01, bev=.004, solid=False)
    box(2.6, .1, 1.42, D(), 0, 1.93, -.9, bev=0, solid=True)
    for x in (-1.25, -.6, .05, .6):
        rod((x, 2.0, -.22), (x, 2.55, -.22), .02, W(), 6)
    rod((-1.28, 2.55, -.22), (.65, 2.52, -.22), .022, W(), 6)
    with at(-.7, -1.2, 0, 2.0): box(.7, .3, .45, col('#8a5a3a'), 0, .15, 0, bev=.01, solid=False); box(.5, .35, .4, col('#c8a878'), .6, .17, .05, .2, bev=.01, solid=False); box(.6, .12, .35, col('#4f7fb0'), -.1, .36, 0, bev=.03, solid=False)
    for k in range(7):
        y = .25 + k * .27; rod((.92, y, .45 - k * .086), (1.28, y, .45 - k * .086), .016, W(), 6)
    for s in (-1, 1): rod((1.1 + s * .18, 0, .5), (1.1 + s * .18, 2.08, -.18), .025, W(), 6)
    # bàn gấp + máy tính, ghế nhựa, quạt con cóc, mì gói
    with at(1.05, -1.0, -PI / 2): ban_gap(.9, .5)
    with at(1.1, -1.0, -PI / 2, .735): may_tinh_14()
    with at(1.18, -.42, -PI / 2): thung_may_14()
    with at(.95, -1.35, -PI / 2 + .5, .735): mi_tom()
    with at(.88, -.65, 0, .735): ly_nuoc()
    with at(.5, -1.0, PI / 2): ghe_nhua_tua('#2f6fb3')
    with at(1.05, 1.15, -PI / 2): thung_mi()
    with at(-.05, .7, -2.6): quat_coc()
    # đệm trải sàn, bát cơm nguội, quần áo gấp
    with at(-.75, -.4): dem(1.0, 1.9)
    with at(-.12, .2): cyl(.06, .045, .05, col('#f4efe4'), 0, .025, 0, 14); cyl(.055, .055, .01, col('#f2efe4'), 0, .045, 0, 14); rod((.02, .05, 0), (.16, .06, .05), .004, col('#d9b562'), 4)
    with at(-1.05, .8): box(.4, .12, .32, col('#5b6f8a'), 0, .06, 0, bev=.03, solid=False); box(.36, .08, .3, col('#d8d0c0'), .02, .16, 0, .2, bev=.03, solid=False)
    # dây phơi ngang lối vào
    wire((-1.3, 1.9, 1.15), (1.3, 1.9, 1.15), .08, .006, 10)
    for x, c, h in ((-.95, '#c96a5a', .55), (-.55, '#e8e4d8', .7), (-.15, '#4f7fb0', .6), (.95, '#f2b648', .45)):
        y = 1.9 - .08 * 4 * ((x + 1.3) / 2.6) * (1 - (x + 1.3) / 2.6); box(.34, h, .02, col(c), x, y - h / 2, 1.15, bev=.01, solid=False)
    # cửa ra hành lang trọ: khung, cánh mở hé (tĩnh), ngoài tối
    for x in (.28, 1.12): box(.06, 2.05, .24, D(), x, 1.025, 1.7, bev=.006, solid=False)
    box(.9, .06, .24, D(), .7, 2.08, 1.7, bev=.006, solid=False)
    with at(.3, 1.7, -2.4): box(.8, 2.0, .04, col('#5f6f78'), .4, 1.0, 0, bev=.01, solid=False)
    box(3, .1, 2, tex('concrete'), 0, -.1, 2.8, bev=0, solid=False); box(3, 3, .2, tex('wall_blue'), 0, 1.5, 3.4, uv='wall', bev=0, solid=False)
    with at(-1.4, .85, PI / 2, 1.6): cua_so_song(.7, .6, '#6a7a80')
    box(.2, 6, 6, tex('wall_ochre'), -2.6, 2.4, 0, uv='wall', bev=0, solid=False)
    # bóng đèn compact trên tường
    box(.06, .2, .06, WH(), 0, 2.85, 1.58, bev=0, solid=False); ball(.035, col('#f4f8ff'), 0, 2.72, 1.55)


def lights(st):
    sun([.3, -.8, -.5], .05, '#8fa4ff'); sky('#141c3c', .2)
    x, y, z = SCR; lamp(x - .05, y, z, 26, '#9cc8ff', (.42, .26), (0, PI / 2, 0))
    lamp(0, 2.6, 1.35, 16, '#e8f0ff', (.3, .3)); lamp(0, 3.1, .6, 6, '#e8eeff', (1.5, 1.5)); lamp(-.6, 1.8, -.9, 6, '#cfdcff', (1.0, 1.0))
    lamp(0, 2.6, 2.6, 15, '#ffd9a0', (.5, .5))
