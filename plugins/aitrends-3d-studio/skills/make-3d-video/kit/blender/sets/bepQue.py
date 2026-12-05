# Bếp nhà quê Bắc Bộ (4.2.0, tập "mẹ dọa", S5): chái bếp bên hông nhà ba gian, hai trạng thái trưa (vừa nấu xong, bếp tắt) / tối (đèn dầu, than hồng).
# Bốn vách vôi ám khói, ô cửa vuông thoát khói trên bếp, nền đất nện, mái ngói thấp lộ rui mè; bếp kiềng ba chân kê gạch + nồi đất + ấm nhôm,
# đống rơm đun, bó củi, ghế con, ống thổi; chạn tre ở vách sau; góc kẹt giữa chạn và vách phải (Tèo bị dồn vào đây); cửa ra sân ở vách phải.
# Chiếu cói trải giữa nền: mâm nhôm do engine đặt (K.mamCom) ở SPEC.tray khi cần. Mẫu: MAU_VN.md (S5, chỉ có mô tả chữ).
# Engine coordinates: room x -2.3..2.3, z -2.1..2.1, eaves 2.5 m, ridge 3.7 m at z 0.
from bl_kit import *
from props_vn import *
import bl_kit
STATES = ['day', 'night']
HX, HZ = -1.35, -1.45          # bếp kiềng
MX, MZ = .25, .75               # chiếu + mâm
SPEC = dict(w=4.6, d=4.2, h=2.5,
    seats=[[MX, MZ - .62, 0, .03], [MX, MZ + .62, 3.14159, .03], [MX - .7, MZ, 1.5708, .03], [MX + .7, MZ, -1.5708, .03]], seatRow=1,
    tray=[MX, .02, MZ], mat=[MX, 0, MZ], hearth=[HX, 0, HZ], pot=[HX, .32, HZ], stool=[HX + .05, .2, HZ + .62, 3.14159], cook=[HX + .05, 0, HZ + .62, 3.14159],
    straw=[-1.85, 0, -.2], wood=[-1.7, 0, .75], cupboard=[.75, 0, -1.82], corner=[1.85, 0, -1.72, -2.4], cornerOut=[1.15, 0, -.75],
    door=[2.3, 0, .9], doorIn=[1.85, 0, .9], doorOut=[3.2, 0, .9], smoke=[HX, 1.95, -2.1], lampAt=[MX + .78, .0, MZ - .4],
    sun=dict(day=[.8, .55, .22], night=[.75, .4, .3]),
    light=dict(day=dict(gain=1.1, hemi=1.3, key=1.5, keyCol='#fff0d0', face=.95, sky='#e8e0c8'),
               night=dict(gain=1.1, hemi=.6, key=.5, keyCol='#ffb060', face=.7, sky='#0c1430')),
    panels=[])


def build():
    WL = tex('q_tuong_bep'); G = tex('q_nen_dat')
    box(4.9, .1, 4.5, G, 0, -.05, 0, uv='floor', bev=0, solid=False)
    wall_cut(x=-2.4, a=-2.2, b=2.2, h=2.5, m=WL)
    wall_cut(x=2.4, a=-2.2, b=2.2, h=2.5, holes=[(.9, .9, 0, 2.0)], m=WL)
    wall_cut(z=-2.2, a=-2.5, b=2.5, h=2.5, holes=[(HX, .6, 1.7, 2.2)], m=WL)   # ô cửa vuông thoát khói trên bếp
    wall_cut(z=2.2, a=-2.5, b=2.5, h=2.5, m=WL)
    for s in (-1, 1):   # hồi tam giác
        for k in range(5): box(.3, .26, 2.3 * (1 - k / 5) * 2 + .7, WL, s * 2.4, 2.63 + k * .24, 0, uv='wall', bev=0, solid=False)
    for z in (-2.2, 2.2): box(5.0, .45, .45, WL, 0, 2.72, z, uv='wall', bev=0, solid=False)
    # mái: ngói, hoành, rui, kèo (thấp, ám khói)
    Ds = col('#2a221c')
    for s in (-1, 1):
        L = math.hypot(2.5, 1.2); a = math.atan2(1.2, 2.5)
        box(5.2, .06, L, tex('rooftile'), 0, 2.5 + 1.2 / 2 + .12, s * 1.25, rx=s * a, bev=0, solid=False)
        for k in range(4):
            z = s * (.25 + k * .55); y = 3.72 - abs(z) * 1.2 / 2.5 + .02; box(4.8, .08, .08, Ds, 0, y, z, bev=.01, solid=False)
        for i in range(10):
            x = -2.25 + i * .5; rod((x, 3.75, 0), (x, 2.52, s * 2.4), .022, Ds, 5)
    box(4.8, .12, .12, Ds, 0, 3.74, 0, bev=.01, solid=False)
    rod((-2.4, 2.45, 0), (2.4, 2.45, 0), .07, Ds, 8)
    for x in (-.8, .8): rod((x, 2.45, 0), (x, 3.7, 0), .045, Ds, 6)
    # ô thoát khói: ba song gỗ
    for k in (-1, 0, 1): box(.04, .5, .04, D(), HX + k * .18, 1.95, -2.2, bev=0, solid=False)
    # bếp: kiềng ba chân + nồi đất, ấm nhôm kê cạnh, ghế con, ống thổi, đống rơm đun sát vách trái, bó củi
    with at(HX, HZ): kieng_ba_chan(lit=True)
    with at(HX, HZ, 0, .32): noi_dat(.17, .2)
    with at(HX + .55, HZ - .1, .6): am_nhom()
    with at(HX + .05, HZ + .62, .1): ghe_con()
    with at(HX + .45, HZ + .35, .7): ong_thoi()
    with at(-1.85, -.2, PI / 2): dong_rom(1.3, .8, .6)
    with at(-1.75, .85, PI / 2 + .1): bo_cui(13, .95)
    with at(-1.0, -2.05): cho_rom()
    # chạn tre ở vách sau; góc kẹt giữa chạn và vách phải: vại muối, nong treo phía trên
    with at(.75, -1.82): chan_tre(1.0, .42, 1.45)
    bl_kit.SOLIDS.append([.75, .72, -1.82, 1.04, 1.45, .46, 0])
    with at(1.98, -1.05): chum(.55, .24, '#5a3a24', nap=True)
    with at(2.28, -1.6, -PI / 2, 1.75): nong(.42)
    with at(2.28, -.35, -PI / 2, 1.55): nong(.3, '#a89048')
    with at(-2.28, .1, PI / 2, 1.7): nong(.45)
    # chiếu cói giữa nền (mâm do engine), đèn dầu cạnh chiếu
    with at(MX, MZ): chieu(1.5, 1.1)
    with at(MX + .78, MZ - .4): den_dau()
    # ngoài cửa: sân gạch nắng, chum nước
    box(4.0, .1, 6.0, tex('q_san_gach'), 4.4, -.05, .9, uv='floor', bev=0, solid=False); box(.2, 3.2, 6.0, tex('wall_ochre'), 6.3, 1.6, .9, uv='wall', bev=0, solid=False)
    with at(3.1, -.1): chum(.75, .32)
    with at(3.6, 2.4): cay_rom(2.6, 1.0)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day':
        sun(d, 8.0, '#fff0d0', .01); sky('#e8dcc0', 1.6)
        lamp(3.4, 1.4, .9, 260, '#fff4e0', (1.2, 2.0), (0, -PI / 2, 0))          # sân nắng hắt vào qua cửa
        lamp(HX, 2.1, -2.6, 25, '#fff2dc', (.6, .5), (PI / 2, 0, 0))              # ô thoát khói
        lamp(0, 2.3, 0, 90, '#ffeccc', (3.0, 3.0))
    else:
        sun(d, 2.5, '#8fa4e8', .01); sky('#1a2448', .7)
        lamp(MX + .78, .55, MZ - .4, 20, '#ffb060', (.15, .15)); lamp(MX, 2.2, MZ, 6, '#ffc890', (1.5, 1.5))                   # đèn dầu
        lamp(HX, .1, HZ, 1.5, '#ff8a3a', (.2, .2))                                 # than hồng trong bếp
        lamp(3.0, 1.2, .9, 25, '#7f94d8', (1.0, 1.8), (0, -PI / 2, 0))             # trăng ngoài sân
