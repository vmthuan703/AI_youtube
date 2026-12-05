# Sân nhà quê Bắc Bộ giữa trưa hè (4.2.0, tập "mẹ dọa", S3): nhà ba gian hai chái quay ra sân gạch, hiên cột gỗ, nhà ngang bên phải
# (rơm, củi), chum nước đầu hiên, cây rơm góc sân, chuồng gà, rào tre bên trái sang nhà Tí, cau, chuối, nhãn; lũy tre sau nhà.
# Mẫu: research/me-doa-thanh-su-that/MAU_VN.md (S3). Engine coordinates: hiên front edge z = -5.0 (floor y .35), yard z -5..3.5,
# x -7.5..7.5; the yard opens toward +z (vườn, lối ra ao). Đủ rộng cho cú máy rượt một mạch: hiên → sân → quanh cây rơm → rào.
from bl_kit import *
from props_vn import *
STATES = ['day']
HZ = -6.7   # house front wall z (hiên in front of it, 1.7 m)


def build():
    box(90, .2, 90, tex('q_dat'), 0, -.1, 0, uv='floor', bev=0, solid=False)
    box(15.5, .04, 9.0, tex('q_san_gach'), 0, .02, -.6, uv='floor', bev=0, solid=False)          # sân gạch
    box(15.9, .06, .2, col('#7a6a56'), 0, .03, 3.95, bev=0, solid=False)
    for x in (-7.85, 7.85): box(.2, .06, 9.2, col('#7a6a56'), x, .03, -.6, bev=0, solid=False)
    with at(0, HZ): nha_ba_gian('wall_ochre')
    with at(10.2, -2.6, -PI / 2): nha_ngang(7.0, 3.4, 2.4)
    for x, z, h, r in ((6.3, -4.55, .78, .34), (7.0, -4.25, .7, .3), (5.65, -4.35, .5, .24)):
        with at(x, z, x): chum(h, r, nap=r > .3)
    box(.5, .02, .4, col('#5a5650'), 6.6, .04, -3.6, bev=0, solid=False)   # vũng nước cạnh chum
    with at(-8.6, 1.6, .3): cay_rom(3.3, 1.3)
    with at(-7.3, 3.3, 1.1): cay_rom(2.2, .9, 7)
    with at(8.9, 2.6, -PI / 2): chuong_ga()
    with at(-10.6, -1.0, PI / 2): rao_tre(16, 1.35, gap=(-.7, .7))
    with at(-17.5, -3.0, PI / 2): nha_ngoi(8, 4.6, 'wall_cream')      # nhà Tí bên kia rào
    for x, z, h, s in ((-6.6, -6.0, 7.4, 1), (-7.6, -4.8, 6.6, 2), (7.9, -6.4, 7.8, 3), (-12.5, 4.5, 7.0, 4), (-13.8, -8, 7.5, 5)):
        with at(x, z, s): cay_cau(h, s)
    for x, z, h in ((12.6, -5.5, 2.6), (13.4, -3.6, 2.3), (12.8, 2.0, 2.5), (-9.6, 6.8, 2.6), (4.5, 8.5, 2.4), (-3.5, 9.5, 2.7)):
        with at(x, z, x): cay_chuoi(h, int(abs(x) * 3) + 1)
    for x, z, hh, r in ((-6.5, 8.0, 6.0, 2.8), (8.5, 8.5, 6.5, 3.0), (1.5, 12.0, 5.5, 2.6), (-15, 10, 6, 2.8), (16, 6, 6.2, 2.8)):
        with at(x, z, x): cay_xa(hh, r, int(abs(x) * 7) % 50)
    luy_tre([(-20, -13.5), (-8, -14.5), (6, -14.2), (20, -13)], 2.0, 4, 9.5, 3, 3, 4, 2)   # lũy tre sau nhà
    rr = random.Random(5)
    for k in range(70):   # cỏ dại mép sân, chân rào, quanh vườn
        x, z = rr.uniform(-12, 14), rr.uniform(-9, 12)
        if -7.9 < x < 7.9 and -5.2 < z < 4.1: continue
        with at(x, z, 0): co_bui(k, rr.randint(4, 8), rr.uniform(.15, .35))


SPEC = dict(outdoor=True, w=24, seats=[], seatRow=1, panels=[],
            hien=dict(y=.35, z=[-6.6, -5.1], x=[-7.4, 7.4]), door=[0, .35, HZ + .4], step=[0, .17, -4.7], yard=[0, 0, -1.0],
            chum=[6.3, 0, -4.55], rom=[-8.6, 0, 1.6], coop=[8.9, 0, 2.6], fenceGap=[-10.6, 0, -1.0], tiHouse=[-17.5, 0, -3.0],
            chase=[[0, -4.6], [-3.5, -1.5], [-7.2, 0.4], [-9.6, 2.8], [-7.0, 4.6], [-3, 3.2], [-10.6, -1.0]],
            sun=dict(day=[-.18, .95, .24]),
            light=dict(day=dict(gain=1.0, hemi=2.5, key=3.0, keyCol='#fff4dc', face=.6, sky='#d6e6f2')))


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    sun(d, 4.2, '#fff2d6', .025); sky('#cfe2f6', 1.45)
