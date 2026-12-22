"""blender/props_vn.py — 3.5.0 Vietnamese props for the Blender sets. Every prop stands on y = 0, faces +z, and is placed with
`with at(x, z, yaw): ban_hoc()`. python blender/build_set.py --props renders them all on one sheet."""
from bl_kit import *

BAG = ['#5b8fe0', '#e2604a', '#56bd86', '#f2b648']
PI = math.pi
def W(): return tex('wood')
def D(): return tex('dark')
def IR(): return col('#4a4a52')
def WH(): return col('#f2ecdc')
def GR(): return col('#4f9a78')


def legs(w, d, h, m, t=.06):
    for s in (-1, 1):
        for q in (-1, 1): box(t, h, t, m, s * (w / 2 - t / 2), h / 2, q * (d / 2 - t / 2))


# ---- school
def vo(x=0, y=.01, z=0, yaw=0, c=None): box(.2, .018, .28, col(c or random.choice(BAG)), x, y, z, yaw, bev=.004, solid=False)


def cap_sach(x=0, z=0, c=None):
    c = col(c or random.choice(BAG)); box(.16, .36, .34, c, x, .2, z, random.uniform(-.2, .2), bev=.05, solid=False)
    box(.03, .16, .24, c, x + .09, .15, z, bev=.015, solid=False)


def ban_hoc(w=1.35, items=True):
    box(w, .05, .48, W(), 0, .8, 0, bev=.015, solid=True); box(w, .24, .03, D(), 0, .64, -.22, solid=True); box(w - .1, .025, .36, D(), 0, .58, 0, solid=False)
    for s in (-1, 1):
        x = s * (w / 2 - .05)
        for z, h in ((-.19, .78), (.19, .78), (.64, .62)): box(.065, h, .065, D(), x, h / 2, z)
        box(.06, .07, .9, D(), x, .1, .22); box(.06, .06, .34, D(), x, .4, .5)
    box(w, .06, .32, W(), 0, .44, .5, bev=.015, solid=True); box(w, .13, .03, W(), 0, .58, .66, solid=False); box(w - .1, .05, .04, D(), 0, .2, .62)
    if not items: return
    r = random
    for s in (-1, 1):
        if r.random() < .75:
            x = s * w / 4; vo(x + r.uniform(-.08, .08), .834, -.06, r.uniform(-.4, .4))
            if r.random() < .6: box(.2, .006, .26, WH(), x - .12, .829, .02, r.uniform(-.4, .4), bev=0, solid=False)
    if r.random() < .8: cap_sach(r.choice([-1, 1]) * (w / 2 + .1), .35)
    if r.random() < .5: cyl(.02, .02, .07, col('#2b3f86'), 0, .86, -.15, 12)


def lo_hoa():
    cyl(.05, .08, .2, col('#5f8fc0'), 0, .1, 0)
    for k in range(9):
        a = k * 2.4; r = .03 + .012 * k; y = .28 + random.random() * .12; rod((0, .18, 0), (math.cos(a) * r, y, math.sin(a) * r), .006, col('#5da03f'), 5)
        ball(.045, col(['#f2c23a', '#ef6a4a', '#f6eee0'][k % 3]), math.cos(a) * r, y, math.sin(a) * r, 1, 1)


def ban_giao_vien():
    box(1.3, .06, .66, W(), 0, .77, 0, solid=True); box(1.2, .5, .04, D(), 0, .48, .28); legs(1.2, .6, .75, D(), .07); box(.75, .012, .5, col('#e7eef6'), .1, .806, 0, bev=0, solid=False)
    with at(.45, -.1, 0, .81): lo_hoa()
    for k, c in enumerate(['#e2604a', '#5b8fe0', '#f3e6bf']): box(.26, .03, .19, col(c), -.35, .82 + k * .031, .03, random.uniform(-.2, .2), bev=.005, solid=False)


def ghe_go(): box(.42, .04, .4, W(), 0, .45, 0, solid=True); box(.42, .5, .04, W(), 0, .74, -.19); legs(.38, .36, .44, D(), .05)
def buc_giang(w=4.8, d=1.4): box(w, .22, d, W(), 0, .11, 0, bev=.02, solid=True)


def khung_bang(w=3.96, h=1.46):
    box(w, h, .05, D(), solid=False); box(w, .05, .13, W(), 0, -h / 2, .07, solid=False); box(.18, .06, .07, D(), .9, -h / 2 + .05, .07, solid=False)
    for k in range(5): cyl(.011, .011, .08, col('#fffaf0'), -.6 + k * .17, -h / 2 + .05, .07, 8)


def tu_go(w=1., h=1.7, d=.45):
    box(w, h, d, W(), 0, h / 2, 0, bev=.02, solid=True)
    for s in (-1, 1):
        box(w * .44, h - .2, .03, D(), s * w * .235, h / 2, d / 2 + .01, solid=False); box(.03, .12, .03, IR(), s * .04, h / 2, d / 2 + .035, bev=.004, solid=False)


def hang_sach(w=.8, y=0, z=0):
    x = -w / 2
    while x < w / 2 - .06:
        t = random.uniform(.03, .065); hh = random.uniform(.2, .3)
        box(t, hh, .19, col(random.choice(BAG + ['#f3e6bf', '#a884c8', '#c96a5a'])), x + t / 2, y + hh / 2, z, bev=.005, solid=False); x += t + .004


def ke_sach(w=1., h=1.8, d=.3, n=4):
    for s in (-1, 1): box(.04, h, d, D(), s * w / 2, h / 2, 0, solid=True)
    box(w, h, .02, D(), 0, h / 2, -d / 2, solid=False)
    for i in range(n + 1):
        y = .05 + i * (h - .1) / n; box(w, .035, d, W(), 0, y, 0, solid=False)
        if i < n: hang_sach(w - .12, y + .02)


def bang_tin(w=1.7, h=1.1): box(w, h, .04, D(), solid=False); box(w - .12, h - .12, .03, col('#d8ad72'), 0, 0, .02, solid=False)


# ---- windows and doors
def cua_so_chop(x, z, ww=1.3, wh=1.5, y=1.75, c='#4f9a78'):
    G = col(c); sx = 1 if x > 0 else -1
    box(.26, .09, ww + .16, G, x, y + wh / 2, z, solid=False); box(.4, .07, ww + .3, G, x - sx * .08, y - wh / 2, z, solid=False)
    for s in (-1, 1): box(.26, wh, .08, G, x, y, z + s * ww / 2, solid=False)
    for i in range(1, 8): box(.022, wh, .022, IR(), x, y, z - ww / 2 + i * ww / 8, bev=0, solid=False)
    for q in (-.35, .35): box(.03, .03, ww, IR(), x, y + q, z, bev=0, solid=False)
    for s in (-1, 1):
        zz = z + s * (ww / 2 + .28); xx = x + sx * .36
        for e in (-1, 1): box(.05, wh, .06, G, xx, y, zz + e * .28, solid=False)
        for k in range(12): box(.05, .09, .54, G, xx, y - wh / 2 + .1 + k * (wh - .2) / 11, zz, bev=.004, solid=False)


def cua_go(c='#4f9a78', w=1.0, h=2.2):
    box(w, h, .06, col(c), 0, h / 2, 0, bev=.01, solid=True)
    for q in (.28, .72): box(w * .7, h * .34, .03, col(c), 0, h * q, .035, bev=.012, solid=False)
    box(.14, .05, .05, col('#c9a24a'), w * .36, h * .47, .05, solid=False)


def cua_cuon(w=2.8, h=2.5, c='#9fb0b8'):
    for i in range(int(h / .1)): box(w, .085, .05, col(c), 0, .05 + i * .1, 0, bev=.015, solid=False)
    box(w + .1, .3, .3, col('#7f8e96'), 0, h + .15, 0)


# ---- home
def giuong(w=1.6, d=2., c='#7fb0d8'):
    box(w, .3, d, W(), 0, .17, 0, solid=True); box(w - .06, .2, d - .06, col('#f4efe4'), 0, .4, 0, bev=.06, solid=True); box(w - .02, .1, d * .62, col(c), 0, .49, d * .17, bev=.045, solid=False)
    box(w, .85, .07, W(), 0, .45, -d / 2, bev=.03, solid=True)
    for s in ((-1, 1) if w > 1.3 else (0,)): box(.55, .14, .36, WH(), s * w / 4, .57, -d / 2 + .3, bev=.06, solid=False)


def den_ngu(): cyl(.08, .06, .03, D(), 0, .015, 0); cyl(.015, .015, .25, D(), 0, .14, 0); cyl(.15, .1, .18, col('#ffe6b0'), 0, .33, 0)


def tu_dau_giuong():
    box(.45, .5, .4, W(), 0, .25, 0, bev=.02, solid=True)
    for y in (.15, .36): box(.38, .17, .02, D(), 0, y, .205, bev=.008, solid=False); ball(.018, col('#c9a24a'), 0, y, .225)
    with at(0, 0, 0, .5): den_ngu()


def ban_lam_viec(w=1.2):
    box(w, .04, .6, W(), 0, .75, 0, solid=True); legs(w, .56, .73, D(), .05); box(.4, .5, .5, D(), w / 2 - .23, .48, 0, solid=True)
    box(.55, .33, .03, col('#26262c'), 0, 1.07, -.12, solid=False); box(.06, .16, .04, IR(), 0, .85, -.14, solid=False); box(.22, .015, .16, IR(), 0, .78, -.12, solid=False)
    box(.51, .29, .005, col('#8fb8e0'), 0, 1.07, -.103, bev=0, solid=False); box(.4, .02, .14, col('#3c3c44'), 0, .78, .14, bev=.005, solid=False)


def am_chen():
    box(.42, .015, .28, D(), 0, .008, 0, solid=False); ball(.075, WH(), -.08, .075, 0, .85); cyl(.03, .02, .03, WH(), -.08, .145, 0); rod((-.02, .08, 0), (.05, .12, 0), .012, WH())
    for x, z in ((.1, -.06), (.14, .04), (.04, .08)): cyl(.022, .035, .05, WH(), x, .04, z)


def ban_tra():
    box(1.1, .05, .55, D(), 0, .45, 0, bev=.02, solid=True); legs(1.05, .5, .43, D(), .07); box(.95, .03, .45, W(), 0, .18, 0, solid=False)
    with at(0, 0, 0, .475): am_chen()


def sa_lon_go(w=1.6):
    box(w, .06, .55, D(), 0, .4, 0, bev=.02, solid=True); box(w, .12, .06, D(), 0, .9, -.27, bev=.02)
    for s in (-1, 1): box(.08, .95, .07, D(), s * w / 2, .47, -.27, bev=.02); box(.08, .62, .07, D(), s * w / 2, .31, .25, bev=.02); box(.14, .05, .6, W(), s * w / 2, .64, 0, bev=.02)
    for i in range(int(w / .16)): box(.05, .46, .03, W(), -w / 2 + .12 + i * .16, .65, -.25, solid=False)
    box(w - .15, .08, .48, col('#c96a5a'), 0, .46, .01, bev=.03, solid=False)


def sofa(w=1.9, c='#8fa9b8'):
    box(w, .26, .8, col(c), 0, .22, 0, bev=.06, solid=True); box(w, .5, .22, col(c), 0, .58, -.32, bev=.08, solid=True)
    for s in (-1, 1):
        box(.2, .46, .8, col(c), s * (w / 2 - .02), .35, 0, bev=.07); box(w / 2 - .18, .14, .56, col(c), s * w / 4 * .9, .42, .06, bev=.05, solid=False)
        box(.36, .36, .12, col('#f2b648'), s * w * .33, .63, -.14, rx=-.3, bev=.05, solid=False)


def tivi(w=1.1): box(w, .64, .04, col('#202026'), 0, .38, 0, solid=False); box(w - .04, .6, .004, col('#2f3d52'), 0, .38, .022, bev=0, solid=False); box(.4, .03, .18, IR(), 0, .015, 0, solid=False)


def tivi_crt():
    box(.6, .48, .44, col('#6e4a34'), 0, .26, 0, bev=.04, solid=False); box(.42, .36, .03, col('#7fa4b8'), -.06, .28, .22, bev=.04, solid=False)
    for k in range(3): cyl(.02, .02, .03, WH(), .23, .38 - k * .08, .23, 10, rx=PI / 2)
    for s in (-1, 1): rod((0, .5, 0), (s * .25, .95, 0), .006, IR())


def ke_tivi(w=1.6, crt=False):
    box(w, .45, .42, W(), 0, .23, 0, bev=.02, solid=True)
    for i in range(3): box(w / 3 - .06, .33, .02, D(), (i - 1) * w / 3, .23, .215, solid=False)
    with at(0, 0, 0, .45): (tivi_crt if crt else tivi)()


def tu_lanh():
    box(.6, 1.6, .6, col('#dfe6ea'), 0, .82, 0, bev=.04, solid=True); box(.58, .02, .02, IR(), 0, 1.1, .3, solid=False)
    for y, h in ((1.3, .25), (.8, .4)): box(.03, h, .04, IR(), -.24, y, .32, solid=False)


def bep_ga():
    box(.6, .09, .36, col('#c8cdd0'), 0, .045, 0, solid=False)
    for s in (-1, 1): ring(.08, .012, IR(), s * .15, .1, 0, True); cyl(.02, .02, .03, col('#26262c'), s * .15, .05, .19, 10, rx=PI / 2)
    cyl(.1, .12, .14, col('#b8bec2'), -.15, .19, 0); ball(.02, col('#26262c'), -.15, .28, 0)


def noi_com(): cyl(.14, .16, .2, col('#f3ece0'), 0, .1, 0); ball(.16, col('#e2604a'), 0, .2, 0, .4); box(.08, .05, .03, IR(), 0, .1, .155, solid=False)


def bep(w=2.2):
    box(w, .82, .6, W(), 0, .41, 0, solid=True); box(w + .04, .05, .64, col('#8a8680'), 0, .85, 0, bev=.01, solid=True); n = int(w / .5)
    for i in range(n): box(w / n - .05, .62, .02, D(), -w / 2 + (i + .5) * w / n, .42, .31, solid=False)
    with at(-w / 4, 0, 0, .875): bep_ga()
    with at(w / 4, 0, 0, .875): noi_com()
    box(w, .6, .34, W(), 0, 1.85, -.12, solid=True)


def mam_com():
    cyl(.34, .36, .03, col('#b8bec2'), 0, .015, 0, 28)
    for k, f in enumerate(('#7fb84c', '#c97a3c', '#f2d26a', '#e2604a')):
        a = k * PI / 2; x, z = math.cos(a) * .2, math.sin(a) * .2; cyl(.06, .09, .05, col('#f4efe4'), x, .055, z); cyl(.075, .06, .03, col(f), x, .085, z)
    cyl(.07, .1, .07, WH(), 0, .07, 0)


def ban_an():
    box(1.3, .05, .8, W(), 0, .74, 0, bev=.02, solid=True); legs(1.2, .7, .72, D(), .07)
    with at(0, 0, 0, .765): mam_com()


def quat_cay():
    cyl(.2, .18, .05, col('#4f8fc0'), 0, .025, 0); cyl(.02, .02, 1., WH(), 0, .55, 0, 8); ball(.09, col('#4f8fc0'), 0, 1.1, -.08)
    for r in (.22, .15, .08): ring(r, .007, WH(), 0, 1.1, .04)
    for a in (0, 2.1, 4.2): box(.1, .17, .01, col('#9fc4e0'), math.sin(a) * .1, 1.1 + math.cos(a) * .1, .02, bev=.003, solid=False)


def phich_nuoc(): cyl(.09, .085, .28, col('#e2604a'), 0, .15, 0); cyl(.085, .04, .06, col('#c8cdd0'), 0, .32, 0); cyl(.045, .04, .06, WH(), 0, .37, 0); ring(.1, .012, col('#26262c'), 0, .27, 0)
def lich(): box(.36, .5, .015, WH(), bev=0, solid=False); box(.36, .16, .02, col('#e2604a'), 0, .17, .002, bev=0, solid=False)
def khung_anh(w=.5, h=.4, c='#8fb8e0'): box(w, h, .03, D(), solid=False); box(w - .08, h - .08, .02, col(c), 0, 0, .012, bev=0, solid=False)
def dieu_hoa(): box(.85, .28, .2, WH(), bev=.05, solid=False); box(.75, .03, .02, col('#c4c0b4'), 0, -.1, .1, solid=False)


def mac_ao():
    rod((0, 0, 0), (0, 1.7, 0), .02, D())
    for a in (0, 2.1, 4.2): rod((0, .15, 0), (math.cos(a) * .25, 0, math.sin(a) * .25), .018, D())
    for a, c in ((.3, '#5b8fe0'), (2.2, '#f3e6bf'), (4., '#e2604a')):
        rod((0, 1.6, 0), (math.cos(a) * .18, 1.65, math.sin(a) * .18), .014, D()); box(.3, .6, .08, col(c), math.cos(a) * .18, 1.3, math.sin(a) * .18, a, bev=.035, solid=False)


def tham(w=1.8, d=1.2, c='#c96a5a'):
    box(w, .015, d, col(c), 0, .008, 0, bev=0, solid=False); box(w - .2, .018, d - .2, col('#f0d8b0'), 0, .009, 0, bev=0, solid=False); box(w - .28, .02, d - .28, col(c), 0, .01, 0, bev=0, solid=False)


def rem(w=.5, h=2., c='#e6c88a'):
    for i in range(7): cyl(w / 7 * .62, w / 7 * .5, h, col(c), -w / 2 + (i + .5) * w / 7, h / 2, 0, 10)


# ---- street
def ghe_nhua(c='#e2604a'):
    box(.3, .04, .3, col(c), 0, .29, 0, bev=.015, solid=True); box(.26, .05, .26, col(c), 0, .25, 0, solid=False)
    for s in (-1, 1):
        for q in (-1, 1): rod((s * .1, .26, q * .1), (s * .15, 0, q * .15), .022, col(c), 6)


def ong_dua():
    cyl(.04, .045, .12, col('#f2b648'), .15, .06, -.15)
    for _ in range(5): rod((.15, .05, -.15), (.15 + random.uniform(-.04, .04), .25, -.15 + random.uniform(-.04, .04)), .005, D(), 5)
    cyl(.03, .03, .16, col('#c0392b'), -.15, .08, -.18); cyl(.012, .02, .05, WH(), -.15, .18, -.18)


def ban_nhua(c='#5b8fe0'):
    box(.7, .03, .7, col(c), 0, .5, 0, bev=.012, solid=True); legs(.62, .62, .5, col(c), .05)
    with at(0, 0, 0, .515): ong_dua()


def xe_day():
    box(1.3, .7, .65, col('#c8d4da'), 0, .75, 0, bev=.02, solid=True); box(1.4, .04, .75, col('#b8bec2'), 0, 1.12, 0); box(1.3, .5, .02, col('#cfe6f0'), 0, 1.4, .3, solid=False)
    for s in (-1, 1): ring(.22, .03, col('#26262c'), s * .45, .24, .36); box(.04, 1.1, .04, IR(), s * .62, 1.65, -.3)
    box(1.5, .05, .95, col('#e2604a'), 0, 2.2, 0, rx=.08, solid=False); cyl(.17, .2, .32, col('#b8bec2'), -.35, 1.3, -.05); cyl(.14, .14, .2, col('#c97a3c'), .3, 1.24, -.05)


def xe_dap(c='#3f7a9a'):
    for x in (-.5, .5):
        ring(.32, .022, col('#26262c'), x, .34, 0)
        for i in range(8): rod((x, .34, 0), (x + math.cos(i * .785) * .31, .34 + math.sin(i * .785) * .31, 0), .004, col('#b8bec2'), 4)
    P = {'h': (.38, .82, 0), 's': (-.18, .8, 0), 'b': (-.08, .36, 0), 'r': (-.5, .34, 0), 'f': (.5, .34, 0)}
    for a, b in ('hb', 'hs', 'sb', 'br', 'rs', 'hf'): rod(P[a], P[b], .018, col(c))
    rod((.38, .82, 0), (.34, 1., 0), .014, IR()); rod((.34, 1., -.24), (.34, 1., .24), .013, IR()); box(.24, .05, .14, col('#26262c'), -.2, .86, 0, bev=.02, solid=False)
    box(.36, .02, .14, IR(), -.52, .72, 0, solid=False); box(.26, .2, .3, col('#b8bec2'), .58, .86, 0, bev=.01, solid=False); ring(.09, .012, IR(), -.08, .36, .03)


def xe_may(c='#e2604a'):
    k = col(c); b = col('#26262c')
    for x in (-.6, .6): ring(.25, .06, b, x, .3, 0); cyl(.1, .1, .06, col('#b8bec2'), x, .3, 0, 14, rx=PI / 2)
    box(.75, .22, .26, k, -.35, .6, 0, bev=.09, solid=True); box(.62, .1, .25, b, -.3, .78, 0, bev=.045, solid=False); box(.4, .1, .3, col('#3c3c44'), .08, .36, 0, bev=.03, solid=False)
    box(.12, .6, .34, k, .4, .62, 0, bev=.05, solid=False); rod((.46, .5, 0), (.6, .3, 0), .03, IR()); rod((.4, .7, 0), (.32, 1.02, 0), .035, IR()); rod((.3, 1.03, -.32), (.3, 1.03, .32), .018, b)
    box(.14, .16, .24, k, .36, 1., 0, bev=.05, solid=False); ball(.07, col('#fff2c8'), .43, 1., 0); cyl(.06, .05, .5, IR(), -.55, .3, .16, 12, ry=PI / 2)
    for s in (-1, 1): rod((.3, 1.05, s * .24), (.28, 1.22, s * .3), .008, IR()); ball(.05, IR(), .28, 1.22, s * .3, .7)


def cot_dien(h=6.5):
    cyl(.16, .11, h, tex('concrete'), 0, h / 2, 0, 10, solid=True); box(1.6, .1, .1, D(), 0, h - .5, 0, solid=False); box(.4, .55, .25, col('#8a9096'), .28, h - 1.6, 0, solid=False)
    for x in (-.7, -.25, .25, .7): cyl(.04, .05, .14, WH(), x, h - .38, 0, 8)
    cyl(.18, .18, .5, col('#8a9096'), -.35, h - 1.5, 0)


def den_duong(h=4.2): rod((0, 0, 0), (0, h, 0), .06, IR()); rod((0, h, 0), (.9, h + .15, 0), .04, IR()); box(.4, .08, .18, col('#fff2c8'), .95, h + .1, 0, solid=False)
def thung_rac(): cyl(.2, .25, .6, GR(), 0, .3, 0, solid=True); cyl(.27, .22, .1, GR(), 0, .65, 0)


def chau_cay(c='#c4663c', n=12, h=.5):
    cyl(.12, .17, .26, col(c), 0, .13, 0); L = col('#5da03f')
    for k in range(n):
        a = k * 2.4; r = (.05 + .012 * k) * 1.6; y = .3 + h * (1 - k / n * .5); rod((math.cos(a) * .04, .24, math.sin(a) * .04), (math.cos(a) * r, y, math.sin(a) * r), .012, L, 5); ball(.06, L, math.cos(a) * r, y, math.sin(a) * r, .6, 1)


def chau_nho():
    cyl(.07, .1, .15, col('#c4663c'), 0, .075, 0)
    for k in range(8): rod((0, .13, 0), (math.cos(k * .785) * .09, .32, math.sin(k * .785) * .09), .016, col('#5da03f'), 5)


def cay(h=2.6, r=1.1, hoa=None, n=14):
    cyl(.22, .14, h, D(), 0, h / 2, 0, 10, solid=True)
    for k in range(4): rod((0, h * .8, 0), (math.cos(k * 1.6) * r * .7, h + .5, math.sin(k * 1.6) * r * .7), .07, D(), 6)
    for k in range(n):
        a = k * 2.4; q = r * math.sqrt((k + .5) / n)
        ball(r * random.uniform(.36, .52), col(['#6fae4c', '#5a9a44', '#4f8f3e'][k % 3]), math.cos(a) * q, h + .55 + random.uniform(-.15, .5) * (1 - q / r * .5), math.sin(a) * q, .8, 2)
    for k in range(40 if hoa else 0): q = r * 1.1 * math.sqrt(k / 40); ball(.09, col(hoa), math.cos(k * 2.4) * q, h + .75 + random.uniform(-.2, .5), math.sin(k * 2.4) * q, 1, 1)


def choi(): rod((0, .3, 0), (0, 1.4, 0), .015, W()); cyl(.14, .03, .35, col('#d9b562'), 0, .17, 0, 12)
def xo(c='#e2604a'): cyl(.14, .19, .3, col(c), 0, .15, 0); ring(.19, .012, col(c), 0, .3, 0, True)
def thau(c='#5b8fe0'): cyl(.22, .3, .14, col(c), 0, .07, 0, 24); cyl(.27, .27, .01, col('#a8d4e8'), 0, .141, 0, 24)
def bien_hieu(w=2.4, h=.6, c='#c23028'): box(w, h, .1, col(c), solid=False); box(w + .06, .04, .12, WH(), 0, h / 2, 0, solid=False)


def mai_bat(w=2.6, d=1.2, c='#e2604a'):
    for i in range(9): box(w / 9, .025, d, col(c if i % 2 else '#f4efe4'), -w / 2 + (i + .5) * w / 9, 0, d / 2, rx=-.22, bev=0, solid=False)


def nha_ong(w=4., tang=3, c='wall_ochre', d=3.):
    h = tang * 3.; box(w, h, d, tex(c), 0, h / 2, -d / 2, uv='wall', bev=0, solid=True); box(w + .3, .25, d + .5, col('#f2ead8'), 0, h + .1, -d / 2 + .1)
    for f in range(1, tang):
        y = f * 3.; box(w - .3, .14, .9, col('#f2ead8'), 0, y, .4)
        for i in range(13): box(.04, .8, .04, IR(), -w / 2 + .25 + i * (w - .5) / 12, y + .45, .8, bev=0, solid=False)
        box(w - .4, .05, .06, IR(), 0, y + .86, .8, solid=False); box(1.1, 2.1, .1, GR(), -w * .2, y + 1.1, .02, solid=False); box(1., 1.2, .1, GR(), w * .25, y + 1.5, .02, solid=False)
        box(.85, 1.05, .02, col('#7f98a8'), w * .25, y + 1.5, .075, bev=0, solid=False); box(.8, .5, .3, WH(), w * .3, y + .4, .3, solid=False)
        with at(-w * .38, .6, 0, y + .07): chau_nho()


# ---- quán net 2000s (3.6.0)
def KEM(): return col('#d9cfae')
def man_hinh_crt():
    # thùng to phía sau; mặt kính là panel 'screen' của engine (tâm cao .228, z .225)
    cyl(.13, .1, .03, KEM(), 0, .015, .02); cyl(.05, .05, .06, KEM(), 0, .05, .02)
    box(.43, .36, .1, KEM(), 0, .22, .165, bev=.025, solid=True); box(.36, .29, .02, col('#2b2a2c'), 0, .228, .208, bev=.004, solid=False)
    box(.36, .3, .2, KEM(), 0, .22, .03, bev=.04, solid=False); box(.24, .2, .14, KEM(), 0, .21, -.12, bev=.04, solid=False)
    for k in range(5): box(.2, .006, .1, col('#8f866c'), 0, .372, -.02 + k * .022, bev=0, solid=False)
    box(.02, .012, .01, col('#5fd06a'), .17, .062, .217, bev=0, solid=False)


def ban_phim():
    box(.44, .022, .16, KEM(), 0, .011, 0, bev=.006, solid=False)
    for r in range(4): box(.4, .012, .026, col('#f0ead6'), 0, .026, -.055 + r * .034, bev=.003, solid=False)
    for k in range(13): box(.004, .014, .13, col('#b8ae90'), -.18 + k * .03, .027, -.004, bev=0, solid=False)


def chuot(): box(.18, .006, .2, col('#2f6fb3'), 0, .003, 0, bev=0, solid=False); ball(.045, KEM(), 0, .012, 0, .55); rod((0, .015, -.04), (-.05, .015, -.24), .005, col('#8f866c'), 5)
def thung_may():
    box(.19, .42, .44, KEM(), 0, .22, 0, bev=.015, solid=True)
    for k in range(2): box(.15, .04, .01, col('#b8ae90'), 0, .36 - k * .06, .222, bev=0, solid=False)
    cyl(.015, .015, .02, col('#5fd06a'), 0, .18, .225, 10, rx=PI / 2)


def tai_nghe(): ring(.075, .01, col('#26262c'), 0, .08, 0); ball(.035, col('#33333a'), -.075, .05, 0); ball(.035, col('#33333a'), .075, .05, 0)
def mi_tom(): cyl(.05, .08, .07, col('#e2604a'), 0, .035, 0); cyl(.072, .072, .006, col('#f2c86a'), 0, .071, 0); rod((-.05, .075, .02), (.09, .11, -.03), .004, W(), 5); rod((-.05, .075, .035), (.09, .11, -.012), .004, W(), 5)
def ly_nuoc(): cyl(.028, .036, .12, col('#c98a4a'), 0, .06, 0); rod((0, .06, 0), (.03, .17, 0), .005, col('#e2604a'), 5)
def ghe_nhua_tua(c='#c8413a'):
    box(.42, .035, .42, col(c), 0, .435, 0, bev=.015, solid=True); box(.42, .4, .03, col(c), 0, .68, -.2, bev=.014, rx=-.1, solid=False)
    for s in (-1, 1):
        for q in (-1, 1): rod((s * .18, .43, q * .18), (s * .21, 0, q * .21), .022, col(c), 8)
        box(.03, .03, .34, col(c), s * .21, .62, -.02, bev=.01, solid=False); rod((s * .21, .62, .13), (s * .2, .43, .17), .016, col(c), 6)


def quat_treo():
    box(.12, .18, .06, WH(), 0, 0, .03, solid=False); rod((0, 0, .05), (0, .06, .2), .02, WH()); ring(.2, .008, col('#9aa4ac'), 0, .06, .27); ring(.13, .005, col('#9aa4ac'), 0, .06, .28); cyl(.05, .05, .06, WH(), 0, .06, .26, rx=PI / 2)
    for k in range(3):
        a = k * 2.094; box(.15, .07, .008, col('#7fb0d8'), math.cos(a) * .1, .06 + math.sin(a) * .1, .26, bev=0, solid=False)
    for k in range(12): a = k * .5236; rod((0, .06, .29), (math.cos(a) * .2, .06 + math.sin(a) * .2, .27), .003, col('#9aa4ac'), 4)


def thung_mi(): box(.42, .26, .32, col('#e0a33c'), 0, .13, 0, bev=.005, solid=True); box(.43, .07, .33, col('#c8413a'), 0, .14, 0, bev=0, solid=False); box(.42, .24, .32, col('#e0a33c'), .03, .38, 0, .1, bev=.005, solid=False)
def quay_chu_quan():
    box(1.5, .05, .62, W(), 0, .76, 0, solid=True); box(1.46, .74, .04, D(), 0, .38, .28, solid=True)
    for s in (-1, 1): box(.04, .74, .56, D(), s * .72, .37, 0, solid=True)
    with at(-.4, 0, PI, .785): man_hinh_crt()
    with at(-.4, -.2, PI, .785): ban_phim()
    with at(.2, -.05, 0, .79): vo(c='#2b3f86')
    box(.07, .003, .1, WH(), .42, .79, .05, .3, bev=0, solid=False); box(.07, .003, .1, WH(), .5, .79, -.03, -.2, bev=0, solid=False)
    cyl(.045, .05, .1, col('#5f8fc0'), .6, .835, -.12)
    for k in range(3): rod((.6, .84, -.12), (.6 + (k - 1) * .03, .97, -.12), .005, col(['#2b3f86', '#c8413a', '#26262c'][k]), 5)
    with at(.45, .12, .3, .787): mi_tom()


PROPS = [ban_hoc, ban_giao_vien, ghe_go, tu_go, ke_sach, cua_go, cua_cuon, giuong, tu_dau_giuong, ban_lam_viec, ban_tra, sa_lon_go, sofa, ke_tivi, tivi_crt, man_hinh_crt, ban_phim, thung_may, ghe_nhua_tua, quat_treo, thung_mi, quay_chu_quan, mi_tom, tu_lanh, bep, ban_an,
         quat_cay, phich_nuoc, mac_ao, tham, rem, ghe_nhua, ban_nhua, xe_day, xe_dap, xe_may, cot_dien, den_duong, thung_rac, chau_cay, chau_nho, lo_hoa, cay, choi, xo, thau, den_ngu, noi_com, bep_ga, am_chen, mam_com, nha_ong]


# ---- phố và ngõ 2006 (4.0.0+): nhà ống 2-4 tầng, cây to, cột đèn, tiệm cắt tóc vỉa hè, cửa quán net, cổng sắt
def cua_chop(w, h, x, y, c='#4f7f5e', z=.03, n=2):
    k = col(c)
    box(w + .14, h + .14, .06, WH(), x, y, z - .02, bev=0, solid=False)
    for i in range(n):
        q = x - w / 2 + (i + .5) * w / n; box(w / n - .04, h, .06, k, q, y, z + .02, bev=0, solid=False)
        for j in range(int(h / .3)): box(w / n - .16, .03, .03, col('#2f4f3c'), q, y - h / 2 + .16 + j * .3, z + .06, bev=0, solid=False)


def cua_chop_pa(w, h, x, y, c='#4f7f5e', z=.03, n=2):
    """con_tu_tuong_lai look of cua_chop: two sunk panels per leaf instead of slats (fewer triangles)"""
    k = col(c)
    box(w + .14, h + .14, .06, WH(), x, y, z - .02, bev=0, solid=False)
    for i in range(n):
        q = x - w / 2 + (i + .5) * w / n; box(w / n - .04, h, .06, k, q, y, z + .02, bev=0, solid=False)
        for j in (-1, 1): box(w / n - .16, h / 2 - .14, .03, col('#2f4f3c' if c[1] < '6' else '#4a2f1c'), q, y + j * h * .24, z + .05, bev=0, solid=False)


def lan_can(w, y, d=.9, m=None):
    m = m or IR(); n = int(w / .2); box(w, .14, d, WH(), 0, y, d / 2 - .02, bev=0, solid=False)
    for i in range(n): box(.028, .78, .028, m, -w / 2 + .08 + i * (w - .16) / (n - 1), y + .46, d - .07, bev=0, solid=False)
    for q in (.26, .86): box(w - .08, .045, .05, m, 0, y + q, d - .07, bev=0, solid=False)
    for s in (-1, 1): box(.04, .045, d - .1, m, s * (w / 2 - .06), y + .86, d / 2 - .05, bev=0, solid=False)


def lan_can_thua(w, y, d=.9, m=None):
    """con_tu_tuong_lai look of lan_can: bars every 30 cm"""
    m = m or IR(); n = int(w / .3); box(w, .14, d, WH(), 0, y, d / 2 - .02, bev=0, solid=False)
    for i in range(n): box(.028, .78, .028, m, -w / 2 + .08 + i * (w - .16) / (n - 1), y + .46, d - .07, bev=0, solid=False)
    for q in (.26, .86): box(w - .08, .045, .05, m, 0, y + q, d - .07, bev=0, solid=False)
    for s in (-1, 1): box(.04, .045, d - .1, m, s * (w / 2 - .06), y + .86, d / 2 - .05, bev=0, solid=False)


def nha_xa(w=4., fl=3, wall='p_vang', kind='hang', style=0, c='#4f7f5e', H0=3.6, lite=False):
    """nha_2006 for the distance: same look, a quarter of the triangles"""
    M_ = tex(wall); H = H0 + (fl - 1) * 3.; box(w, H, 4.2, M_, 0, H / 2, -2.1, uv='wall', bev=0, solid=True)
    box(w - .5, 2.7, .06, dict(hang=tex('p_hang'), quan=tex('p_kem'), cuon=tex('p_cuon')).get(kind) or col(c), 0, 1.35, .0, uv='wall', bev=0, solid=False); box(w - .3, .03, 1., tex('tin'), 0, 2.76, .48, rx=.2, bev=0, solid=False)
    if kind == 'go':
        for s in (-1, 0, 1): box(.05, 2.6, .05, col('#3a2a1c'), s * (w - .5) / 4, 1.32, .03, bev=0, solid=False)
    for f in range(1, fl):
        y = H0 + (f - 1) * 3.
        if style == 0: box(w - .2, .14, .9, WH(), 0, y + .02, .43, bev=0, solid=False); box(w - .2, .5, .08, M_, 0, y + .4, .82, uv='wall', bev=0, solid=False); box(w - .2, .05, .1, IR(), 0, y + .86, .82, bev=0, solid=False)
        else: box(w, .14, .22, WH(), 0, y + .05, .05, bev=0, solid=False)
        for s in (-1, 1): box(1.05, 1.5, .05, WH(), s * w * .22, y + 1.55, .01, bev=0, solid=False); box(.9, 1.35, .06, col(c), s * w * .22, y + 1.55, .03, bev=0, solid=False)
    if style == 2:
        for q, r in ((-.85, .5), (-3.1, -.5)): box(w + .25, .08, 2.6, tex('rooftile'), 0, H + .55, q, rx=r, bev=0, solid=False)
    else: box(w + .12, .2, 4.4, WH(), 0, H + .08, -2.1, bev=0, solid=False); box(w, .55, .12, M_, 0, H + .42, -.06, uv='wall', bev=0, solid=False); box(w * .55, 2.1, 2., M_, -w * .18, H + 1.1, -3., uv='wall', bev=0, solid=False)


def nha_2006(w=4., fl=3, wall='p_vang', kind='hang', style=0, c='#4f7f5e', H0=3.6, lite=False):
    """tube house of the 2000s, front at z = 0: kind hang | go | cuon | quan (ground floor), style 0 balcony, 1 louvres only, 2 old tiled roof"""
    M_ = tex(wall); FH = 3.0; H = H0 + (fl - 1) * FH; ow = w - .5; lan_can_, cua_chop_ = (lan_can_thua, cua_chop_pa) if lite else (lan_can, cua_chop)
    box(w, H - H0, 4.2, M_, 0, (H + H0) / 2, -2.1, uv='wall', bev=0, solid=True); box(w, .9, .35, M_, 0, H0 - .45, -.17, uv='wall', bev=0, solid=False)
    for s in (-1, 1):
        box(.25, H0, .4, M_, s * (w / 2 - .125), H0 / 2, -.2, uv='wall', bev=0, solid=True); box(.1, H0, 4., M_, s * (w / 2 - .05), H0 / 2, -2.2, uv='wall', bev=0, solid=False)
    if kind in ('hang', 'quan'):
        box(ow, 2.75, .1, tex('p_hang' if kind == 'hang' else 'p_kem'), 0, 1.37, -1.3, uv='wall', bev=0, solid=True); box(ow, .05, 1.3, tex('floor'), 0, .0, -.65, uv='floor', bev=0, solid=False); box(ow, .05, 1.3, WH(), 0, 2.72, -.65, bev=0, solid=False)
        if kind == 'hang':
            box(ow * .62, .82, .55, W(), -ow * .12, .41, -.45, bev=0, solid=True); box(ow * .6, .3, .4, col('#cfe0e4'), -ow * .12, .97, -.45, bev=0, solid=False)
            for k in range(9): box(.14, .16 + random.random() * .14, .14, col(random.choice(['#c8643c', '#4a8a5c', '#4672a4', '#d8b03c', '#e8e0cc', '#b04438'])), -ow * .4 + k * ow * .072, 1.2, -.45, bev=0, solid=False)
            for k in range(5): box(.12, .42, .03, col(random.choice(['#c85a76', '#d8b03c', '#7aa8c8', '#86a85c'])), -ow / 2 + .4 + k * (ow - .8) / 4, 2.4, -.1, bev=0, solid=False)
        else:
            box(1.1, .8, .5, col('#b9c2c4'), -ow / 2 + .65, .4, -.3, bev=0, solid=True); cyl(.22, .25, .46, col('#a8aeb2'), -ow / 2 + .45, 1.03, -.3, 12); cyl(.17, .18, .26, col('#a8aeb2'), -ow / 2 + .95, .93, -.3, 12)
            box(.7, .04, .6, col('#4672a4'), ow * .22, .7, -.65, bev=0, solid=False); box(.08, .7, .08, IR(), ow * .22, .35, -.65, bev=0, solid=False)
    elif kind == 'go':
        box(ow, 2.7, .08, tex('dark'), 0, 1.35, -.2, uv='wall', bev=0, solid=True)
        for i in range(4):
            x = -ow / 2 + (i + .5) * ow / 4; box(ow / 4 - .05, 2.6, .06, col(c), x, 1.32, -.14, bev=0, solid=False)
            for q in (.55, 1.5): box(ow / 4 - .25, .75, .04, col('#2f4f3c' if c[1] < '6' else '#5c3a24'), x, q + .1, -.1, bev=0, solid=False)
    else: box(ow, 2.75, .06, tex('p_cuon'), 0, 1.37, -.18, uv='wall', bev=0, solid=True)
    if kind != 'cuon': box(w - .3, .03, 1.15, tex('tin'), 0, 2.72, .52, rx=.2, bev=0, solid=False)
    for f in range(1, fl):
        y = H0 + (f - 1) * FH
        if style == 0:
            lan_can_(w - .2, y + .02); cua_chop_(.95, 2.15, -w * .2, y + 1.2, c); cua_chop_(1.05, 1.25, w * .22, y + 1.55, c)
            if f % 2:
                for q in ((.34,) if lite else (.16, .34)):
                    with at(w * q, .6, 0, y + .09): chau_nho()
            else:
                for k in range(4): box(.28, .5, .025, col(random.choice(['#c85a76', '#7aa8c8', '#ece6d8', '#4a5a78', '#d8b03c'])), -w * .3 + k * .4, y + 1.75, .72, bev=0, solid=False)
                rod((-w / 2 + .2, y + 2.02, .72), (w / 2 - .2, y + 2.02, .72), .012, IR(), 4)
        else:
            box(w, .14, .22, WH(), 0, y + .05, .05, bev=0, solid=False)
            for s in (-1, 1): cua_chop_(.9, 1.35, s * w * .22, y + 1.6, c); box(1.2, .07, .4, WH(), s * w * .22, y + 2.42, .18, bev=0, solid=False)
    if style == 2:
        box(w + .25, .08, 2.6, tex('rooftile'), 0, H + .55, -.85, rx=.5, bev=0, solid=False); box(w + .25, .08, 2.6, tex('rooftile'), 0, H + .55, -3.1, rx=-.5, bev=0, solid=False)
    else:
        box(w + .12, .2, 4.4, WH(), 0, H + .08, -2.1, bev=0, solid=False); box(w, .55, .12, M_, 0, H + .42, -.06, uv='wall', bev=0, solid=False)
        box(w * .55, 2.1, 2., M_, -w * .18, H + 1.1, -3., uv='wall', bev=0, solid=False); box(w * .65, .07, 2.4, tex('tin'), -w * .18, H + 2.2, -2.9, rx=.08, bev=0, solid=False)
        if w > 4.1: cyl(.5, .5, 1.1, col('#b8bfc2'), w * .25, H + .75, -2.4, 12, ry=PI / 2)
        else:
            rod((w * .3, H + .2, -1.2), (w * .3, H + 2.6, -1.2), .02, IR(), 4)
            for k in range(5): rod((w * .3 - .5 + k * .04, H + 2.1 + k * .1, -1.2), (w * .3 + .5 - k * .04, H + 2.1 + k * .1, -1.2), .012, IR(), 4)


def cay_bong(h=4.6, r=2.1, n=34):
    cyl(.27, .17, h, D(), 0, h / 2, 0, 9, solid=True); box(1.1, .03, 1.1, col('#5d4a38'), 0, .015, 0, bev=0, solid=False); cyl(.29, .265, 1.1, col('#e6e2d6'), 0, .57, 0, 9)
    for k in range(5): rod((0, h * .72, 0), (math.cos(k * 1.26) * r * .65, h + .7, math.sin(k * 1.26) * r * .65), .08, D(), 5)
    for k in range(n):
        a = k * 2.4; q = r * math.sqrt((k + .5) / n); ball(r * random.uniform(.22, .33), col(['#6a9e48', '#588c3e', '#4a7e38', '#7aae52'][int(random.random() * 4)]), math.cos(a) * q, h + .75 + random.uniform(-.4, 1.0) * (1.1 - q / r * .7), math.sin(a) * q, .75, 1)


def cay_bong_thua(h=4.6, r=2.1, n=34, sub=1):
    """con_tu_tuong_lai look of cay_bong: fewer, bigger leaf clumps (fewer triangles)"""
    cyl(.27, .17, h, D(), 0, h / 2, 0, 9, solid=True); box(1.1, .03, 1.1, col('#5d4a38'), 0, .015, 0, bev=0, solid=False); cyl(.29, .265, 1.1, col('#e6e2d6'), 0, .57, 0, 9)
    for k in range(5): rod((0, h * .72, 0), (math.cos(k * 1.26) * r * .65, h + .7, math.sin(k * 1.26) * r * .65), .08, D(), 5)
    for k in range(n):
        a = k * 2.4; q = r * math.sqrt((k + .5) / n); ball(r * random.uniform(.28, .4) * (26 / n) ** .3, col(['#6a9e48', '#588c3e', '#4a7e38', '#7aae52'][int(random.random() * 4)]), math.cos(a) * q, h + .75 + random.uniform(-.4, 1.0) * (1.1 - q / r * .7), math.sin(a) * q, .75, sub)


def cot_den_2006(h=7.):
    """concrete pole with a street lamp over the road (+z)"""
    cyl(.17, .11, h, tex('concrete'), 0, h / 2, 0, 9, solid=True); rod((0, h - .9, 0), (0, h - .35, 1.5), .035, IR(), 6); box(.26, .12, .6, col('#8a9096'), 0, h - .3, 1.7, bev=0, solid=False); box(.2, .05, .5, col('#fff2c8'), 0, h - .38, 1.7, bev=0, solid=False)
    for q in (.3, .9): box(1.5, .1, .1, D(), 0, h - q, -.12, bev=0, solid=False)
    for x in (-.65, -.25, .25, .65): cyl(.04, .05, .14, WH(), x, h - .2, -.12, 6)
    box(.36, .5, .24, col('#8a9096'), .22, 4.3, 0, bev=0, solid=False)
    for k in range(3): ring(.24 + .05 * k, .02, col('#1e1c22'), 0, 5.2 - k * .05, .15)


def cot_den_pho(h=7.):
    """con_tu_tuong_lai look of cot_den_2006: one fat coil of spare wire (fewer triangles)"""
    cyl(.17, .11, h, tex('concrete'), 0, h / 2, 0, 9, solid=True); rod((0, h - .9, 0), (0, h - .35, 1.5), .035, IR(), 6); box(.26, .12, .6, col('#8a9096'), 0, h - .3, 1.7, bev=0, solid=False); box(.2, .05, .5, col('#fff2c8'), 0, h - .38, 1.7, bev=0, solid=False)
    for q in (.3, .9): box(1.5, .1, .1, D(), 0, h - q, -.12, bev=0, solid=False)
    for x in (-.65, -.25, .25, .65): cyl(.04, .05, .14, WH(), x, h - .2, -.12, 6)
    box(.36, .5, .24, col('#8a9096'), .22, 4.3, 0, bev=0, solid=False); ring(.27, .03, col('#1e1c22'), 0, 5.2, .15)


def tiem_cat_toc():
    """sidewalk barber against a wall at z = 0: mirror, shelf, chair, tarpaulin"""
    box(.62, .86, .04, D(), 0, 1.5, .03, bev=0, solid=False); box(.54, .78, .01, col('#b9d2da'), 0, 1.5, .056, bev=0, solid=False); box(.9, .04, .24, W(), 0, .98, .13, bev=0, solid=True)
    for k in range(5): hh = random.uniform(.1, .2); cyl(.03, .035, hh, col(['#c8413a', '#e8e0cc', '#4672a4', '#4a8a5c', '#d8b03c'][k]), -.34 + k * .17, 1.0 + hh / 2, .13, 7)
    box(.46, .07, .44, col('#7a2f2a'), 0, .5, .95, bev=.02, solid=True); box(.46, .5, .06, col('#7a2f2a'), 0, .82, 1.19, bev=.02, solid=False); cyl(.22, .05, .46, IR(), 0, .24, .95, 12)
    for s in (-1, 1): box(.05, .05, .4, D(), s * .26, .72, .95, bev=0, solid=False); rod((s * .26, .5, 1.1), (s * .26, .72, 1.1), .015, IR(), 5)
    box(2.6, .02, 1.9, col('#4a78a0'), 0, 2.35, .85, rx=.12, bev=0, solid=False)
    for s in (-1, 1): rod((s * 1.25, 0, 1.75), (s * 1.25, 2.26, 1.75), .022, W(), 5)


def quan_net_ngoai(w=5.):
    """net café front of 2006 (front at z = 0): door opening 1.2 x 2.2 at x = -1.1, barred window; the curtain is drawn by the engine"""
    M_ = tex('p_xanh'); box(w, 3., 4.2, M_, 0, 5.1, -2.1, uv='wall', bev=0, solid=True); box(w, .95, .3, M_, 0, 3.12, -.15, uv='wall', bev=0, solid=False); box(w, .12, .6, WH(), 0, 3.62, .15, bev=0, solid=False)
    for a, b in ((-w / 2, -1.7), (-.5, w / 2)): box(b - a, 2.65, .3, M_, (a + b) / 2, 1.32, -.15, uv='wall', bev=0, solid=True)
    box(1.2, .45, .3, M_, -1.1, 2.43, -.15, uv='wall', bev=0, solid=False); box(1.3, .09, .36, D(), -1.1, 2.2, -.14, bev=0, solid=False)
    for s in (-1, 1): box(.09, 2.2, .36, D(), -1.1 + s * .6, 1.1, -.14, bev=0, solid=False); box(.05, 2.3, 1.1, col('#202c48'), -1.1 + s * .62, 1.15, -.85, bev=0, solid=False); box(.1, 2.7, 4, M_, s * (w / 2 - .05), 1.35, -2.1, uv='wall', bev=0, solid=False)
    box(1.3, 2.3, .05, col('#16203a'), -1.1, 1.15, -1.3, bev=0, solid=False); box(1.3, .05, 1.3, tex('floor'), -1.1, 0, -.65, uv='floor', bev=0, solid=False); box(1.3, .05, 1.3, col('#202c48'), -1.1, 2.24, -.65, bev=0, solid=False)
    box(.5, .38, .05, col('#58b8e8'), -1.1, 1.0, -1.25, bev=0, solid=False); box(1.9, 1.25, .06, col('#35506a'), .95, 1.55, .02, bev=0, solid=False)
    for i in range(9): box(.03, 1.25, .04, IR(), .05 + i * .225, 1.55, .08, bev=0, solid=False)
    for q in (.95, 1.55, 2.15): box(1.95, .04, .04, IR(), .95, q, .08, bev=0, solid=False)
    for s in (-1, 1): cua_chop(.95, 1.3, s * w * .22, 5.2, '#3f6f8a')
    box(1.4, .12, .5, tex('concrete'), -1.1, .02, .2, bev=0, solid=False); box(w + .12, .22, 4.4, WH(), 0, 6.65, -2.1, bev=0, solid=False); box(w * .5, 1.9, 2, M_, -.5, 7.6, -3, uv='wall', bev=0, solid=False)


def tru_cong(h=2.5, w=.42):
    box(w, h, w, tex('wall_ochre'), 0, h / 2, 0, uv='wall', bev=0, solid=True); box(w + .12, .1, w + .12, WH(), 0, h + .05, 0, bev=0, solid=False); box(w - .02, .1, w - .02, tex('rooftile'), 0, h + .15, 0, bev=0, solid=False); box(w + .04, .3, w + .04, tex('concrete'), 0, .15, 0, bev=0, solid=False)


def cot_dien_h(h=7.5):
    """square H pole of old alleys, 0.5 m wide: hides a child"""
    for s in (-1, 1): box(.42, h, .13, tex('concrete'), 0, h / 2, s * .19, bev=0, solid=True)
    box(.2, h, .4, tex('concrete'), 0, h / 2, 0, bev=0, solid=True); box(.12, .1, 1.5, D(), 0, h - .4, 0, bev=0, solid=False)
    for z in (-.6, -.2, .2, .6): cyl(.04, .05, .14, WH(), 0, h - .28, z, 6)
    for k in range(2): box(.14, .4, .3, WH(), -.28, 2.5 + k * .5, 0, bev=0, solid=False)
    for k in range(3): ring(.26 + .05 * k, .02, col('#1e1c22'), 0, 5.2 - k * .05, .3)


def chau_treo():
    rod((0, .7, 0), (0, .2, 0), .006, IR(), 4); cyl(.1, .14, .18, col('#b85c36'), 0, .1, 0, 10)
    for k in range(6): ball(.12, col(['#5da03f', '#6fae4c', '#4a8838'][k % 3]), math.cos(k * 1.26) * .13, .2 - (k % 2) * .1, math.sin(k * 1.26) * .13, .8, 1)


def hang_chau(n=4, gap=.42):
    """a row of pots and old foam boxes along a wall"""
    for i in range(n):
        x = (i - (n - 1) / 2) * gap
        if i % 3 == 1:
            box(.36, .24, .26, col('#e9e4da'), x, .12, 0, bev=0, solid=False)
            for k in range(4): ball(.1, col(['#6fae4c', '#4a8838'][k % 2]), x - .12 + k * .08, .3, 0, 1, 1)
        else:
            with at(x, 0, 0, 0, 1.1): chau_cay(['#b85c36', '#8a5a3c', '#a8a294'][i % 3], 9, .35)


def vach_cao(y0=.7, y1=1.7, c='#b23a2e'):
    """child height marks on a wall at z = 0: a long tick each 10 cm, a short one each 5"""
    n = int((y1 - y0) / .05 + .5)
    for i in range(n + 1): box(.26 if i % 2 == 0 else .13, .016, .012, col(c), .0 if i % 2 == 0 else -.065, y0 + i * .05, .006, bev=0, solid=False)
    box(.016, y1 - y0, .012, col(c), -.13, (y0 + y1) / 2, .006, bev=0, solid=False)


def chan_reu(w, n=10):
    """damp and moss at the foot of a wall at z = 0"""
    for i in range(n): hh = random.uniform(.1, .36); box(w / n * 1.15, hh, .01 + i % 3 * .004, col(['#6f7a52', '#7d8460', '#8d8a6c'][i % 3]), -w / 2 + (i + .5) * w / n, hh / 2, .005, bev=0, solid=False)


PROPS += [nha_2006, cay_bong, cot_den_2006, tiem_cat_toc, quan_net_ngoai, tru_cong, cot_dien_h, chau_treo, hang_chau, vach_cao]


# ---- nhà Việt 2006, phòng trọ 2014, phòng làm việc tương lai (con_tu_tuong_lai, 4.0.x): appended, earlier props untouched
def wall_cut(x=None, z=None, a=-2., b=2., h=3., holes=(), m=None, t=.2):
    """plain wall along z (give x) or along x (give z) from a to b, height h, with holes [(centre, width, y0, y1)]"""
    m = m or tex('wall')
    def piece(c0, c1, y0, y1):
        if c1 - c0 < .01 or y1 - y0 < .01: return
        if x is not None: box(t, y1 - y0, c1 - c0, m, x, (y0 + y1) / 2, (c0 + c1) / 2, uv='wall', bev=0)
        else: box(c1 - c0, y1 - y0, t, m, (c0 + c1) / 2, (y0 + y1) / 2, z, uv='wall', bev=0)
    e = a
    for c, w, y0, y1 in sorted(holes):
        piece(e, c - w / 2, 0, h); piece(c - w / 2, c + w / 2, 0, y0); piece(c - w / 2, c + w / 2, y1, h); e = c + w / 2
    piece(e, b, 0, h)


def cua_so_song(w=1.1, h=1.1, c='#5f8f7a'):
    """cửa sổ song sắt, khung gỗ sơn, hai cánh chớp mở ra ngoài; gốc ở tâm lỗ cửa, mặt trong nhìn +z"""
    G = col(c)
    for s in (-1, 1): box(.07, h + .07, .22, G, s * w / 2, 0, 0, solid=False)
    box(w + .14, .07, .22, G, 0, h / 2, 0, solid=False); box(w + .2, .05, .3, G, 0, -h / 2, .04, solid=False)
    for i in range(1, 7): box(.018, h, .018, IR(), -w / 2 + i * w / 7, 0, .02, bev=0, solid=False)
    box(w, .018, .018, IR(), 0, -h * .18, .02, bev=0, solid=False)
    for s in (-1, 1):
        box(w / 2 - .02, h - .04, .035, G, s * (w * .75 + .04), 0, -.14, bev=.006, solid=False)
        for k in range(5): box(w / 2 - .12, .02, .012, col('#4a6f60'), s * (w * .75 + .04), -h / 2 + .14 + k * (h - .28) / 4, -.12, bev=0, solid=False)


def giuong_chieu(w=1.4, d=2.):
    """giường gỗ trải chiếu cói, đầu giường cao ở -z; mặt chiếu y .5 (gối hoa và chăn rời do engine vẽ)"""
    legs(w, d, .34, D(), .08); box(w, .08, d, W(), 0, .38, 0, bev=.015, solid=True)
    for s in (-1, 1): box(.05, .14, d, D(), s * (w / 2 + .02), .36, 0, solid=False)
    box(w - .04, .06, d - .04, col('#b89a62'), 0, .45, 0, bev=.008, solid=True)
    box(w - .06, .02, d - .08, col('#e2cd8c'), 0, .49, 0, bev=0, solid=False)
    for q in (-1, 1):
        for k, c in enumerate(('#b8473a', '#4f7f5e', '#b8473a')): box(w - .1, .004, .025, col(c), 0, .501, q * (d / 2 - .14 - k * .05), bev=0, solid=False)
    for i in range(14): box(.004, .003, d - .12, col('#cdb675'), -w / 2 + .1 + i * (w - .2) / 13, .501, 0, bev=0, solid=False)
    box(w + .04, .95, .07, W(), 0, .78, -d / 2 + .035, bev=.02, solid=True); box(w + .12, .06, .12, D(), 0, 1.28, -d / 2 + .035, solid=False)
    for k in range(4): box(w * .2, .5, .02, D(), -w * .36 + k * w * .24, .82, -d / 2 + .075, bev=.006, solid=False)
    box(w + .04, .32, .06, W(), 0, .56, d / 2 - .03, bev=.015, solid=True)


def man_buoc(w=1.4, d=2., h=1.95):
    """màn tuyn vắt gọn: mép màn cuộn trên dây, hai túm buộc ở đầu giường, dây treo lên móc tường"""
    N = col('#eceef2'); S = col('#d4d0c4')
    for s in (-1, 1):
        for q in (-1, 1): rod((s * w / 2, h, q * d / 2), (s * w / 2, h + .55, q * d / 2), .004, S, 4)
    rod((-w / 2, h, -d / 2), (w / 2, h, -d / 2), .045, N, 8); rod((-w / 2, h, d / 2), (w / 2, h, d / 2), .03, N, 8)
    for s in (-1, 1):
        rod((s * w / 2, h, -d / 2), (s * w / 2, h, d / 2), .03, N, 8)
        ball(.085, N, s * w / 2, h - .36, -d / 2 + .06, 4.2); cyl(.05, .05, .04, col('#e28aa0'), s * w / 2, h - .22, -d / 2 + .06, 10)


def tu_ly(w=1.2, h=1.85, d=.45, streaks=True):
    """tủ ly (tủ buýp phê) gỗ: dưới cánh gỗ, trên cánh kính khung gỗ, bày ly chén đĩa"""
    box(w, .8, d, W(), 0, .4, 0, bev=.015, solid=True)
    for s in (-1, 1): box(w * .46, .64, .02, D(), s * w * .245, .42, d / 2 + .005, bev=.006, solid=False); ball(.02, col('#c9a24a'), s * .06, .5, d / 2 + .02)
    u0 = .8; H = h - u0; yc = u0 + H / 2
    box(w - .04, H, .03, col('#ecdfc2'), 0, yc, -d / 2 + .04, bev=0, solid=False)
    for s in (-1, 1): box(.05, H, d - .06, W(), s * (w / 2 - .025), yc, -.03, bev=.008, solid=False)
    box(w + .08, .09, d + .04, D(), 0, h + .02, 0, bev=.015, solid=False); box(w, .03, d - .1, W(), 0, u0 + .02, -.04, solid=False)
    for k in (1, 2):
        y = u0 + k * H / 3; box(w - .08, .025, d - .14, W(), 0, y, -.05, solid=False)
    for k in range(3):
        y = u0 + .03 + k * H / 3
        for i in range(5):
            x = -w / 2 + .16 + i * (w - .3) / 4
            if (i + k) % 3 == 0: cyl(.09, .09, .012, col('#f4f0e6'), x, y + .1, -.14, 16, rx=PI / 2 - .2)
            elif (i + k) % 3 == 1: cyl(.03, .04, .11, col(['#f4f0e6', '#a8d0c8', '#f0d090'][k]), x, y + .055, -.06, 10)
            else: cyl(.045, .03, .06, col('#e8e4d8'), x, y + .03, -.02, 12); cyl(.045, .03, .06, col('#e8e4d8'), x, y + .09, -.02, 12)
    F = col('#6e4a2e'); zf = d / 2 - .03
    for x in (-w / 2 + .03, 0, w / 2 - .03): box(.04, H, .03, F, x, yc, zf, bev=0, solid=False)
    for y in (u0 + .03, h - .03): box(w, .04, .03, F, 0, y, zf, bev=0, solid=False)
    for s in ((-1, 1) if streaks else ()):
        for k in range(2): rod((s * w * .25 - .12 + k * .1, yc - .25, zf + .012), (s * w * .25 + .02 + k * .1, yc + .2, zf + .012), .004, col('#eef6f8'), 4)


def ban_hoc_nho(w=1., d=.5):
    """bàn học nhỏ gỗ có giá sách lưng, ngăn kéo; mặt bàn y .72"""
    box(w, .035, d, W(), 0, .72, 0, bev=.01, solid=True); legs(w, d, .7, D(), .045)
    box(.36, .13, d - .04, W(), w / 2 - .21, .63, 0, bev=.006, solid=False); ball(.015, col('#c9a24a'), w / 2 - .21, .63, d / 2 - .01)
    box(w, .55, .025, W(), 0, 1.0, -d / 2 + .0125, solid=False); box(w, .025, .2, W(), 0, 1.1, -d / 2 + .11, solid=False)
    for s in (-1, 1): box(.025, .55, .2, W(), s * (w / 2 - .0125), 1.0, -d / 2 + .11, solid=False)
    hang_sach(w * .8, 1.113, -d / 2 + .11)
    for k in range(3): vo(-.15 + k * .01, .74 + k * .019, .02, .1 * k, ['#5b8fe0', '#f3e6bf', '#e2604a'][k])


def den_ban(c='#2f6f86'):
    """đèn bàn cổ ngỗng, chao kim loại, bóng vàng"""
    C = col(c); cyl(.07, .08, .03, C, 0, .015, 0, 16); rod((0, .03, 0), (0, .33, -.02), .011, C, 6); rod((0, .33, -.02), (0, .38, .12), .011, C, 6)
    cyl(.095, .035, .11, C, 0, .35, .15, 16); ball(.03, col('#fff3c8'), 0, .32, .15)


def bep_ga_cu():
    """bếp gas đôi cũ, gỉ ở mép, chảo trên bếp trái, nồi nhôm bên phải"""
    box(.66, .1, .38, col('#8f9698'), 0, .05, 0, bev=.01, solid=False); box(.62, .012, .34, col('#2e2e32'), 0, .101, 0, bev=0, solid=False)
    for x, z, w_ in ((-.3, .16, .08), (.22, -.17, .12), (.31, .1, .05), (-.12, -.18, .06)): box(w_, .02, .025, col('#8a5a34'), x, .09, z, bev=0, solid=False)
    for s in (-1, 1): ring(.075, .01, col('#3a3a3e'), s * .16, .11, 0, True); cyl(.022, .022, .03, col('#26262c'), s * .16, .05, .19, 10, rx=PI / 2)
    cyl(.12, .16, .05, col('#26262a'), -.16, .14, 0, 20); rod((-.31, .155, 0), (-.56, .17, .02), .012, col('#4a3020'), 6)
    cyl(.11, .11, .13, col('#c4c8ca'), .16, .18, 0, 18); cyl(.115, .1, .015, col('#b0b4b6'), .16, .25, 0, 18); ball(.018, col('#26262c'), .16, .265, 0)


def binh_ga(): cyl(.15, .15, .42, col('#c8413a'), 0, .23, 0, 18, solid=True); ball(.15, col('#c8413a'), 0, .44, 0, .45); cyl(.03, .03, .08, col('#c8b060'), 0, .52, 0, 10); cyl(.15, .16, .03, col('#8a2a24'), 0, .015, 0, 18)


def bon_rua():
    """bồn rửa men trắng trên chân xây ốp gạch, chân nứt, vòi đồng"""
    box(.34, .72, .32, tex('tile_white'), 0, .36, -.05, bev=0, solid=True)
    for a, b in (((-.17, .1, .11), (-.06, .3, .11)), ((-.06, .3, .11), (-.1, .48, .11)), ((.06, .55, .11), (.17, .64, .11))): rod(a, b, .004, col('#5a4a3a'), 4)
    box(.62, .16, .46, col('#e8e2d2'), 0, .8, 0, bev=.03, solid=True); box(.5, .02, .34, col('#9aa4a6'), 0, .875, .01, bev=0, solid=False)
    rod((0, .88, -.2), (0, 1.05, -.2), .015, col('#b89a52'), 8); rod((0, 1.05, -.2), (0, 1.03, -.08), .013, col('#b89a52'), 8)
    box(.07, .05, .05, col('#e2604a'), .2, .9, .14, bev=.01, solid=False)


def chan_bat(w=.52):
    """giá bát inox hai tầng trên bàn bếp: bát úp, đĩa dựng, ống đũa"""
    M = col('#c8cdd0')
    for s in (-1, 1):
        for q in (-1, 1): rod((s * w / 2, 0, q * .14), (s * w / 2, .5, q * .14), .006, M, 5)
    for y in (.06, .3):
        for q in (-1, 1): rod((-w / 2, y, q * .14), (w / 2, y, q * .14), .005, M, 5)
    for i in range(4): cyl(.06, .045, .055, col('#f2eee2'), -w / 2 + .09 + i * .11, .34, 0, 12)
    for i in range(5): cyl(.085, .085, .01, col('#f6f2e8'), -w / 2 + .12 + i * .07, .15, 0, 16, rx=PI / 2)
    cyl(.04, .04, .14, col('#b8bec2'), w / 2 - .05, .37, .07, 10)
    for k in range(5): rod((w / 2 - .06 + k * .005, .4, .07), (w / 2 - .04 + k * .006, .52, .06), .004, col('#d9b562'), 4)


def chieu(w=1.6, d=1.2):
    box(w, .012, d, col('#d9c27e'), 0, .006, 0, bev=0, solid=False)
    for q in (-1, 1): box(w - .06, .003, .03, col('#b8473a'), 0, .0135, q * (d / 2 - .1), bev=0, solid=False); box(.03, .003, d - .06, col('#4f7f5e'), q * (w / 2 - .1), .0135, 0, bev=0, solid=False)


def dem(w=1.2, d=1.9, c='#7aa6c8'):
    """đệm mỏng trải sàn phòng trọ, ga kẻ"""
    box(w, .12, d, col(c), 0, .06, 0, bev=.03, solid=True); box(w - .04, .006, d - .04, col('#e8eef2'), 0, .122, 0, bev=0, solid=False)
    for i in range(5): box(w - .06, .004, .03, col(c), 0, .125, -d / 2 + .3 + i * .3, bev=0, solid=False)


def ban_gap(w=.9, d=.5):
    """bàn gấp chân sắt mặt gỗ ép (phòng trọ); mặt bàn y .72"""
    box(w, .03, d, col('#c9a878'), 0, .72, 0, bev=.008, solid=True)
    for s in (-1, 1): rod((s * (w / 2 - .05), .7, -d / 2 + .04), (s * (w / 2 - .05), 0, d / 2 - .04), .012, IR(), 6); rod((s * (w / 2 - .05), .7, d / 2 - .04), (s * (w / 2 - .05), 0, -d / 2 + .04), .012, IR(), 6)


def may_tinh_14():
    """máy tính để bàn khoảng 2014: màn LCD 19", bàn phím đen, chuột, cây máy dưới gầm (đặt riêng)"""
    K = col('#1e1e24'); box(.46, .3, .025, K, 0, .3, -.12, bev=.006, solid=False); box(.43, .26, .004, col('#20283a'), 0, .3, -.106, bev=0, solid=False)
    box(.05, .14, .03, K, 0, .09, -.14, solid=False); box(.2, .012, .15, K, 0, .006, -.13, bev=.004, solid=False)
    box(.42, .018, .14, col('#2a2a30'), 0, .009, .1, bev=.004, solid=False); box(.06, .02, .09, K, .3, .01, .1, bev=.008, solid=False)


def thung_may_14(): box(.18, .4, .42, col('#26262c'), 0, .2, 0, bev=.01, solid=True); box(.12, .008, .02, col('#5bd0ff'), 0, .34, .211, bev=0, solid=False)


def quat_coc(c='#4f8fc0'):
    """quạt con cóc để bàn"""
    C = col(c); box(.22, .05, .18, C, 0, .025, 0, bev=.015); rod((0, .05, -.02), (0, .2, -.02), .02, C, 8); ball(.06, C, 0, .24, -.05)
    ring(.14, .006, WH(), 0, .24, .02); ring(.07, .005, WH(), 0, .24, .025)
    for a in (0, 2.1, 4.2): box(.07, .11, .008, col('#9fc4e0'), math.sin(a) * .065, .24 + math.cos(a) * .065, .015, bev=.002, solid=False)


def ban_dai(w=1.6, d=.7):
    """bàn làm việc hiện đại mặt gỗ sáng, khung sắt đen; mặt y .74"""
    box(w, .04, d, col('#d2b98e'), 0, .74, 0, bev=.008, solid=True)
    for s in (-1, 1): box(.05, .7, .05, col('#26262c'), s * (w / 2 - .06), .36, d / 2 - .08, bev=.005, solid=False); box(.05, .7, .05, col('#26262c'), s * (w / 2 - .06), .36, -d / 2 + .08, bev=.005, solid=False); box(.05, .05, d - .1, col('#26262c'), s * (w / 2 - .06), .1, 0, bev=0, solid=False)
    box(.42, .5, d - .06, col('#efeae0'), w / 2 - .26, .45, 0, bev=.008, solid=False)
    for y in (.3, .55): box(.38, .2, .01, col('#e2dccf'), w / 2 - .26, y, d / 2 - .025, bev=.004, solid=False)


def man_hinh_phang(w=.62, h=.37, yaw=0):
    """màn hình phẳng viền mỏng trên chân nhôm; màn do panels vẽ"""
    K = col('#1a1a1e'); box(w, h, .02, K, 0, .14 + h / 2, 0, bev=.004, solid=False); box(.05, .14, .02, col('#9aa0a4'), 0, .08, -.03, solid=False); box(.22, .01, .16, col('#9aa0a4'), 0, .005, -.03, bev=.003, solid=False)


def ghe_dau(c='#c96a5a'):
    """ghế đẩu đệm tròn (chỗ ngồi thứ hai cho con); mặt y .5"""
    cyl(.19, .19, .07, col(c), 0, .48, 0, 18, solid=True)
    for a in (0, 1.57, 3.14, 4.71): rod((math.cos(a) * .12, .45, math.sin(a) * .12), (math.cos(a) * .17, 0, math.sin(a) * .17), .014, col('#8a8a90'), 6)
    ring(.15, .008, col('#8a8a90'), 0, .18, 0, True)


def khung_dung(w=.2, h=.25):
    """khung ảnh để bàn, ngả sau; ảnh do panels vẽ"""
    box(w, h, .02, col('#6e4a2e'), 0, h / 2 + .01, 0, rx=-.12, bev=.004, solid=False); rod((0, h * .4, -.02), (0, 0, -.1), .006, col('#6e4a2e'), 4)


PROPS += [giuong_chieu, man_buoc, tu_ly, ban_hoc_nho, den_ban, bep_ga_cu, binh_ga, bon_rua, chan_bat, chieu, dem, ban_gap, may_tinh_14, thung_may_14, quat_coc, ban_dai, man_hinh_phang, ghe_dau, khung_dung]


# ---- con_tu_tuong_lai, sửa sau duyệt (04/12): vải bằng lưới bmesh, cổng trường THCS
from bl_kit import _finish, _mw


def surf(f, nu, nv, m, wrap=False):
    """a cloth surface: f(u, v) -> (x, y, z) in engine coordinates, u, v in 0..1; wrap closes u"""
    bm = bmesh.new(); V = [[bm.verts.new((lambda p: (p[0], -p[2], p[1]))(f(i / nu, j / nv))) for j in range(nv + 1)] for i in range(nu + (0 if wrap else 1))]
    for i in range(nu if not wrap else nu):
        i2 = (i + 1) % len(V)
        for j in range(nv): bm.faces.new((V[i][j], V[i2][j], V[i2][j + 1], V[i][j + 1]))
    bm.normal_update(); o = _finish(bm, _mw((0, 0, 0)), m, 'box', 0, False); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o


def man_tum(w=1.4, d=2., h=1.95):
    """màn tuyn ban ngày: vén lên, gom thành hai túm vải buộc dây ở hai góc đầu giường, mép màn võng xếp nếp trên dây; dây treo lên móc"""
    N = col('#eef0f4'); S = col('#d4d0c4'); T = col('#e28aa0')
    for s in (-1, 1):
        for q in (-1, 1): rod((s * w / 2, h, q * d / 2), (s * w / 2, h + .55, q * d / 2), .004, S, 4)
    for q in (-1, 1): rod((-w / 2, h, q * d / 2), (w / 2, h, q * d / 2), .004, S, 4)
    for s in (-1, 1): rod((s * w / 2, h, -d / 2), (s * w / 2, h, d / 2), .004, S, 4)
    # mép màn vắt trên dây đầu giường và dọc hai bên: dải vải xếp nếp, võng ở giữa
    def swag(a, b, drop, n):
        ax, az = a; bx, bz = b; L = math.hypot(bx - ax, bz - az); nx, nz = -(bz - az) / L, (bx - ax) / L
        return lambda u, v: (ax + (bx - ax) * u + nx * .022 * math.sin(u * n * 2 * PI) * (.3 + v), h - v * (.07 + drop * 4 * u * (1 - u)) * (1 + .12 * math.cos(u * n * 2 * PI)), az + (bz - az) * u + nz * .022 * math.sin(u * n * 2 * PI) * (.3 + v))
    surf(swag((-w / 2, -d / 2), (w / 2, -d / 2), .14, 6), 72, 4, N)
    for s in (-1, 1): surf(swag((s * w / 2, -d / 2 + .1), (s * w / 2, d / 2), .09, 8), 80, 4, N)
    # hai túm vải ở góc đầu giường: phồng ở giữa, thắt ở nút buộc, nếp dọc
    for s in (-1, 1):
        cx, cz = s * (w / 2 - .02), -d / 2 + .08
        def bun(u, v, cx=cx, cz=cz):
            a = u * 2 * PI; y = h - .02 - v * .95; r = (.03 + .1 * math.sin(min(1, v / .85) * PI) ** .7 + .02 * (v < .12)) * (1 + .22 * math.sin(a * 7 + v * 3))
            if abs(v - .18) < .05: r *= .45
            return (cx + r * math.cos(a) + .03 * v * s, y, cz + r * math.sin(a) * .8)
        surf(bun, 20, 12, N, wrap=True); cyl(.03, .03, .05, T, cx + .005 * s, h - .19, cz, 10)


def cong_truong(w=4.4, h=3.0, c='#2f6f86'):
    """cổng trường THCS Việt Nam 2006 (mặt trước +z, lối đi ở giữa rộng w): hai trụ vữa vàng mũ trắng, dầm ngang đỡ biển tên (panel), cổng sắt kéo xanh mở nửa, chòi bảo vệ"""
    Y = tex('p_vang')
    for s in (-1, 1):
        x = s * (w / 2 + .35); box(.7, h, .7, Y, x, h / 2, 0, uv='wall', bev=0, solid=True); box(.86, .12, .86, WH(), x, h + .06, 0, bev=0, solid=False); box(.6, .3, .6, Y, x, h + .27, 0, uv='wall', bev=0, solid=False); box(.74, .08, .74, WH(), x, h + .46, 0, bev=0, solid=False)
        box(.78, .3, .78, tex('concrete'), x, .15, 0, bev=0, solid=False)
    box(w + .1, .82, .3, Y, 0, h + .02, 0, uv='wall', bev=0, solid=False); box(w + .2, .08, .44, WH(), 0, h + .47, 0, bev=0, solid=False)
    box(w, .05, .3, col('#8a8a86'), 0, .02, 0, bev=0, solid=False)
    G = col(c); x0 = -w / 2 + .05; gw = w * .52
    for y in (.12, 1.0, 1.85): box(gw, .05, .05, G, x0 + gw / 2, y, -.12, bev=0, solid=False)
    for i in range(int(gw / .14) + 1): box(.022, 1.9, .022, G, x0 + i * gw / int(gw / .14), .97, -.12, bev=0, solid=False)
    for i in range(int(gw / .14)): cyl(.018, .0, .08, G, x0 + (i + .5) * gw / int(gw / .14), 1.92, -.12, 4)
    box(.04, .04, .05, IR(), x0 + gw, 1.0, -.12, bev=0, solid=False)
    with at(w / 2 + 1.7, -1.6):
        box(1.6, 2.4, 1.6, tex('p_kem'), 0, 1.2, 0, uv='wall', bev=0, solid=True); box(1.9, .1, 1.9, tex('rooftile'), 0, 2.48, 0, bev=0, solid=False); box(.8, .6, .04, col('#35506a'), -.2, 1.45, .8, bev=0, solid=False)


PROPS += [man_tum, cong_truong]


from bl_kit import _finish, _mw
import bmesh
# ---- quê Bắc Bộ, mùa hè (4.2.0, tập "mẹ dọa"): mẫu ghi ở research MAU_VN.md (ao làng, cầu ao bậc gạch, lũy tre, bèo tây)
TRE_L = ['#5f8a2e', '#4e7a28', '#6f9a36', '#3f6a22']


def bui_tre(n=16, h=8., r=.55, seed=0, sprays=6, leaves=5, litter=10):
    """bụi tre: thân vàng xanh mọc chụm, vươn ra ngoài rồi rủ ngọn; lá tre là những chùm lá mảnh (một lưới cho cả bụi)"""
    rr = random.Random(seed); stem = col('#a0a64a'); dark = col('#74802e'); tips = []
    for i in range(n):
        a = i * 2.39996 + rr.random() * .3; q = r * math.sqrt((i + .5) / n); x0, z0 = math.cos(a) * q, math.sin(a) * q
        H = h * rr.uniform(.75, 1.1); lean = rr.uniform(.25, .5) * (q / r + .35); p = (x0, 0, z0)
        for k in range(1, 7):
            t = k / 6; out = lean * H * t ** 1.5; up = H * (t - .32 * t ** 3)   # rises, then the tip arches over
            p2 = (x0 + math.cos(a) * out, up, z0 + math.sin(a) * out); rod(p, p2, .05 * (1 - t * .6), stem if k < 4 else dark, 6)
            if k >= 3: tips.append((p2, a, t))
            p = p2
    bm = bmesh.new()
    for (x, y, z), a, t in tips:   # sprays of narrow leaves hanging from the upper culm
        for j in range(sprays):
            b = a + rr.uniform(-1.6, 1.6); cx, cy, cz = x + math.cos(b) * rr.uniform(.1, .7), y - rr.uniform(0, .6), z + math.sin(b) * rr.uniform(.1, .7)
            for l in range(leaves):
                d = b + rr.uniform(-1.2, 1.2); L = rr.uniform(.22, .34) * (1.25 if sprays < 6 else 1); dip = rr.uniform(.08, .2); wv = .035
                ex, ez = cx + math.cos(d) * L, cz + math.sin(d) * L; nx, nz = -math.sin(d) * wv, math.cos(d) * wv
                vs = [bm.verts.new((cx, -cz, cy)), bm.verts.new(((cx + ex) / 2 + nx, -((cz + ez) / 2 + nz), cy - dip * .4)), bm.verts.new((ex, -ez, cy - dip)), bm.verts.new(((cx + ex) / 2 - nx, -((cz + ez) / 2 - nz), cy - dip * .4))]
                bm.faces.new(vs)
    bm.normal_update(); _finish(bm, _mw((0, 0, 0)), col(rr.choice(TRE_L)), 'box', 0, False)
    for i in range(litter): ball(rr.uniform(.12, .22), col('#c9b071'), rr.uniform(-r, r) * 1.4, .04, rr.uniform(-r, r) * 1.4, .25, 1)   # lá tre khô dưới gốc


def cay_chuoi(h=2.6, seed=1):
    rr = random.Random(seed); cyl(.16, .12, h, col('#8a9a52'), 0, h / 2, 0, 10, solid=True)
    for i in range(7):
        a = i * .9 + rr.random() * .3; L = rr.uniform(1.6, 2.2); up = rr.uniform(.2, .7)
        with at(math.cos(a) * .12, math.sin(a) * .12, -a + PI / 2, h - .1):
            box(.06, .05, L * .45, col('#7a9a3e'), 0, .1 + up * .3, L * .22, rx=-up, bev=0, solid=False)
            box(.55, .02, L * .7, col(rr.choice(['#5f9a3a', '#4f8a32', '#6aa444'])), 0, .2 + up * .45 - L * .12, L * .62, rx=-up + .55, bev=0, solid=False)
    box(.5, .02, 1.2, col('#a89a5a'), .1, h * .55, .2, rx=1.2, bev=0, solid=False)   # tàu lá khô rủ


def beo_tay(n=26, r=.6, seed=2, hoa=0):
    """đám bèo tây (lục bình) nổi: lá tròn bóng dựng nghiêng, cuống phình; vài bông tím nhạt"""
    rr = random.Random(seed)
    for i in range(n):
        a = rr.random() * 6.283; q = r * math.sqrt(rr.random()); x, z = math.cos(a) * q, math.sin(a) * q
        ball(.07, col('#6f9a3a'), x, .03, z, .7, 1)
        ball(rr.uniform(.08, .12), col(rr.choice(['#3f7a2a', '#4f8a32', '#5a9a3a'])), x + rr.uniform(-.05, .05), rr.uniform(.12, .2), z + rr.uniform(-.05, .05), .35, 1)
    for i in range(hoa): x, z = rr.uniform(-r, r) * .6, rr.uniform(-r, r) * .6; rod((x, .1, z), (x, .38, z), .012, col('#5f8a2e'), 5); ball(.06, col('#b9a2d8'), x, .4, z, 1.3, 1)


def co_bui(seed=3, n=9, h=.4, c=None):
    """khóm cỏ: mỗi lá là một tam giác mảnh (hai mặt), cả khóm một lưới"""
    rr = random.Random(seed); bm = bmesh.new()
    for i in range(n):
        a = rr.random() * 6.283; L = h * rr.uniform(.6, 1.1); tx, tz = math.cos(a) * L * .45, math.sin(a) * L * .45; nx, nz = -math.sin(a) * .018, math.cos(a) * .018
        for flip in (0, 1):
            v = [bm.verts.new((nx, -nz, 0)), bm.verts.new((-nx, nz, 0)), bm.verts.new((tx, -tz, L))]
            bm.faces.new(v if flip else v[::-1])
    bm.normal_update(); _finish(bm, _mw((0, 0, 0)), col(c or rr.choice(['#7d9a3c', '#6a8a32', '#93a24a'])), 'box', 0, False)


def cay_xa(h=5., r=2.2, seed=5, c=None):
    """cây xa (nhãn, xoan, tre xa): thân + vài khối tán ít mặt, chỉ để lấp nền"""
    rr = random.Random(seed); cyl(.18, .12, h * .55, D(), 0, h * .27, 0, 6)
    for k in range(5): a = k * 2.4; q = r * .5 * math.sqrt((k + .5) / 5); ball(r * rr.uniform(.45, .62), col(c or rr.choice(['#4f7f33', '#5a8a3a', '#466f2c'])), math.cos(a) * q, h * .6 + rr.uniform(0, h * .3), math.sin(a) * q, .85, 1)


def nha_ngoi(w=8., d=4.5, c='wall_ochre', h=2.9):
    """nhà ba gian mái ngói đỏ, hiên cột, cửa bức bàn gỗ (nhìn từ xa: tường, hiên, mái)"""
    box(w, h, d, tex(c), 0, h / 2, -d / 2, uv='wall', bev=0, solid=True); box(w + .4, .2, 1.4, col('#9a948a'), 0, .1, .5)
    for i in range(5): cyl(.09, .09, h, col('#6a4a2e'), -w / 2 + .3 + i * (w - .6) / 4, h / 2, 1.0, 8)
    for i in range(3): box(1.5, 2.1, .06, tex('wood'), -w / 3 + i * w / 3, 1.05, .01, bev=0, solid=False)
    for s in (-1, 1): box(w + 1.2, .14, d / 2 + 1.6, tex('rooftile'), 0, h + .95, -d / 2 + s * (d / 4 + .55), rx=s * .52, bev=0, solid=False)
    box(w + 1.3, .2, .22, col('#7a3a26'), 0, h + 1.65, -d / 2, bev=0, solid=False)


def gach_vun(n=7, seed=4):
    rr = random.Random(seed)
    for i in range(n): box(.22, .06, .105, col(rr.choice(['#a2593a', '#8f4e34', '#b0684a'])), rr.uniform(-.3, .3), .03 + (i // 4) * .06, rr.uniform(-.2, .2), rr.random() * 3, bev=.006, solid=False)


def luy_tre(pts, step=1.7, n=7, h=9., seed=0, sprays=4, leaves=5, mass=2):
    """lũy tre làng: các bụi tre mọc sát nhau thành một bức tường xanh dọc theo đường gấp khúc pts [(x, z), …] (toạ độ engine)"""
    rr = random.Random(seed); k = 0
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0); m = max(1, round(L / step))
        for i in range(m):
            t = (i + rr.uniform(.2, .8)) / m; x, z = x0 + (x1 - x0) * t + rr.uniform(-.35, .35), z0 + (z1 - z0) * t + rr.uniform(-.35, .35)
            with at(x, z, rr.random() * 6.3):
                H = h * rr.uniform(.85, 1.12)
                if n > 0: bui_tre(n + rr.randint(-1, 2), H, .5 + rr.uniform(0, .2), seed * 100 + k, sprays, leaves, 2)
                for j in range(mass):   # the leaf mass that makes a lũy tre a green wall (few faces, dark inside, lighter on top)
                    ball(rr.uniform(.9, 1.4), col(rr.choice(['#4e6e28', '#5a7a2e', '#46642a'])), rr.uniform(-.8, .8), H * rr.uniform(.42, .78), rr.uniform(-.8, .8), rr.uniform(.8, 1.1), 1)
                ball(rr.uniform(.95, 1.25), col(rr.choice(['#3f5622', '#4a5e26'])), rr.uniform(-.3, .3), rr.uniform(.7, 1.0), rr.uniform(-.3, .3), 1.5, 1)   # thicket at the foot: the wall is closed down to the ground
            k += 1


PROPS += [bui_tre, luy_tre, cay_chuoi, beo_tay, co_bui, cay_xa, nha_ngoi, gach_vun]


# ---- 4.2.0 sân nhà quê Bắc Bộ (tập "mẹ dọa"): mẫu trong research/me-doa-thanh-su-that/MAU_VN.md
def chum(h=.75, r=.32, c='#6e4a30', nap=True):
    """chum sành đựng nước: bụng phình, miệng hẹp có vành, men nâu; nắp gỗ và gáo dừa"""
    m = col(c); cyl(r * .62, r, h * .45, m, 0, h * .225, 0, 16, solid=True); cyl(r, r * .62, h * .45, m, 0, h * .675, 0, 16, solid=True)
    ring(r * .58, .035, m, 0, h * .9, 0, up=True); cyl(r * .6, r * .58, h * .08, m, 0, h * .94, 0, 16)
    if nap: cyl(r * .66, r * .66, .03, W(), 0, h + .0, 0, 16); ball(.09, col('#5a3e26'), .05, h + .05, 0, .55, 1); rod((.05, h + .07, 0), (.22, h + .07, .1), .012, W(), 5)


def cay_rom(h=3.2, r=1.25, seed=3):
    """cây rơm: rơm chất quanh một cây sào, thân thắt lại phía dưới vì đã rút dần, trên xòe như cây nấm, chóp nhọn"""
    rr = random.Random(seed); R = tex('q_rom')
    cyl(r * .66, r * .74, h * .3, R, 0, h * .15, 0, 16, solid=True)                  # chân đã rút, thắt lại
    cyl(r * .74, r, h * .32, R, 0, h * .3 + h * .16 - .01, 0, 16, solid=True)         # phình ra
    cyl(r, r * .12, h * .4, R, 0, h * .62 + h * .2 - .02, 0, 16)                      # chóp nón
    rod((0, h * .9, 0), (0, h + .45, 0), .04, D(), 6)
    for i in range(14): a = rr.random() * 6.3; d = r * rr.uniform(.75, 1.3); box(rr.uniform(.2, .45), .02, .05, R, math.cos(a) * d, .01, math.sin(a) * d, rr.random() * 3, bev=0, solid=False)   # rơm vương


def rao_tre(L=8., h=1.3, gap=None):
    """rào tre: cọc tre cắm, hai nẹp ngang, phên đan thưa; gap=(x0, x1) để chừa lối"""
    T = col('#a29a5a'); Td = col('#7c7440'); n = int(L / .16)
    for i in range(n):
        x = -L / 2 + i * L / n
        if gap and gap[0] < x < gap[1]: continue
        hh = h * (.9 + .1 * math.sin(i * 7.3)); cyl(.022, .025, hh, T if i % 3 else Td, x, hh / 2, 0, 5)
    for y in (h * .35, h * .75):
        for a, b in ((-L / 2, gap[0]), (gap[1], L / 2)) if gap else ((-L / 2, L / 2),): box(b - a, .035, .04, Td, (a + b) / 2, y, .03, bev=0, solid=False)


def chuong_ga(w=1.4, d=.9, h=.9):
    """chuồng gà tre: khung tre, nan dọc thưa, mái lá cọ/tôn cũ, cửa nhỏ; rơm lót"""
    T = col('#9a8e52'); box(w, .05, d, W(), 0, .25, 0, bev=0, solid=True)
    for s in (-1, 1):
        for q in (-1, 1): cyl(.03, .03, h + .25, T, s * w / 2, (h + .25) / 2, q * d / 2, 6)
    for i in range(int(w / .09) + 1): cyl(.012, .012, h - .25, T, -w / 2 + i * .09, .25 + (h - .25) / 2, d / 2, 4)
    for i in range(int(d / .09) + 1):
        for s in (-1, 1): cyl(.012, .012, h - .25, T, s * w / 2, .25 + (h - .25) / 2, -d / 2 + i * .09, 4)
    box(w + .3, .03, d + .4, tex('tin'), 0, h + .32, 0, rx=.12, bev=0, solid=False); box(w - .1, .04, d - .1, tex('q_rom'), 0, .29, 0, bev=0, solid=False)


def cay_cau(h=7., seed=1):
    """cây cau: thân thẳng mảnh có đốt, ngọn một chùm tàu lá rủ"""
    rr = random.Random(seed); lean = rr.uniform(-.06, .06); top = (lean * h, h, 0)
    rod((0, 0, 0), top, .1, col('#8f8a72'), 8)
    for k in range(9):
        a = k * .7 + rr.random() * .3; up = rr.uniform(-.2, .6); L = rr.uniform(1.6, 2.2)
        e = (top[0] + math.cos(a) * L * .9, h + up * L * .5 - .3, math.sin(a) * L * .9); rod(top, e, .035, col('#6f8a36'), 5)
        with at(top[0], 0, -a + PI / 2, h): box(.5, .02, L, col(rr.choice(['#5f9a3a', '#4f8a32', '#6aa444'])), 0, up * L * .25 - .15, L * .5, rx=-up * .5 + .25, bev=0, solid=False)


def nha_ba_gian(c='wall_ochre', g=3.0, chai=1.6, d=5.6, h=2.6, hien=1.7):
    """nhà ba gian hai chái quay ra sân (+z): tường vôi vàng, hiên lát gạch nâng 35 cm, 6 cột gỗ xoan trên chân tảng đá,
    gian giữa cửa bức bàn (4 cánh), hai gian bên cửa sổ chấn song, hai chái tường kín; mái ngói ta dốc, bờ nóc, đầu hồi"""
    w = 3 * g + 2 * chai; F = .35; M_ = tex(c); WD = tex('wood'); G = tex('q_san_gach')
    box(w + .5, F, d + hien + .3, G, 0, F / 2, -d / 2 + hien / 2, uv='floor', bev=.02, solid=True)          # nền + hiên
    box(w + .5, .02, .25, col('#8a8a80'), 0, .01, hien + .05, bev=0, solid=False)
    box(2.2, .17, .34, G, 0, .085, hien + .3, bev=.01, solid=True)                                          # bậc tam cấp
    for x0, x1 in ((-w / 2, -g / 2 - g), (g / 2 + g, w / 2)): box(x1 - x0, h, .25, M_, (x0 + x1) / 2, F + h / 2, 0, uv='wall', bev=0, solid=True)   # tường chái
    for s in (-1, 1):   # gian bên: tường + cửa sổ chấn song gỗ
        xc = s * g; box(g, h, .25, M_, xc, F + h / 2, 0, uv='wall', bev=0, solid=True)
        box(1.3, 1.0, .27, col('#2a2018'), xc, F + 1.45, 0, bev=0, solid=False); box(1.42, .08, .3, WD, xc, F + 1.99, 0, bev=.005, solid=False); box(1.42, .08, .3, WD, xc, F + .91, 0, bev=.005, solid=False)
        for k in range(7): box(.045, 1.0, .05, WD, xc - .6 + k * .2, F + 1.45, .14, bev=0, solid=False)
    for k in range(4):   # cửa bức bàn gian giữa, hai cánh giữa mở hé
        x = -g / 2 + .375 + k * .75; op = k in (1, 2)
        box(.72, h - .15, .06, WD, x + (-.18 if k == 1 else .18 if k == 2 else 0), F + (h - .15) / 2, .05 + (.3 if op else 0), ry=(.9 if k == 1 else -.9 if k == 2 else 0), bev=.006, solid=not op)
        if not op:
            for y in (.7, 1.6): box(.6, .03, .02, col('#4a3220'), x, F + y, .09, bev=0, solid=False)
    box(1.5, h - .15, .2, col('#1a1410'), 0, F + (h - .15) / 2, -.12, bev=0, solid=False)                    # trong nhà tối
    box(w + .2, .12, .3, WD, 0, F + h - .06, .05, bev=0, solid=False)                                       # xà
    box(w, h + .8, d - .8, M_, 0, F + (h + .8) / 2, -d / 2 - .35, uv='wall', bev=0, solid=True)             # khối nhà phía sau
    for i in range(6):   # cột hiên + chân tảng
        x = -w / 2 + .3 + i * (w - .6) / 5; cyl(.12, .12, h + .2, WD, x, F + (h + .2) / 2, hien - .25, 10, solid=True); cyl(.2, .22, .12, col('#8a8478'), x, F + .06, hien - .25, 8)
    box(w + .3, .14, .16, WD, 0, F + h + .2, hien - .25, bev=0, solid=False)                                # xà hiên
    # mái ngói: trước dài xuống che hiên, sau ngắn; bờ nóc, đầu hồi
    ridge = F + h + 2.0; zr = -d / 2 + .2
    fl = math.hypot(hien + .5 - zr, ridge - (F + h + .05)); fa = math.atan2(ridge - (F + h + .05), hien + .5 - zr)
    box(w + 1.0, .14, fl, tex('rooftile'), 0, (ridge + F + h + .05) / 2, (zr + hien + .5) / 2, rx=fa, bev=0, solid=False)
    bl = math.hypot(d + .6 + zr, ridge - (F + h)); ba = math.atan2(ridge - (F + h), d + .6 + zr)
    box(w + 1.0, .14, bl, tex('rooftile'), 0, (ridge + F + h) / 2, (zr - d - .6) / 2, rx=-ba, bev=0, solid=False)
    box(w + 1.3, .22, .3, col('#7a3a26'), 0, ridge + .1, zr, bev=0, solid=False)
    for s in (-1, 1): box(.35, .5, .3, col('#7a3a26'), s * (w / 2 + .55), ridge + .3, zr, bev=0, solid=False)


def nha_ngang(w=6., d=3.2, h=2.3):
    """nhà ngang (bếp + kho): tường gạch mộc, mái ngói thấp một mái, mặt trước để trống một gian chất rơm củi"""
    M_ = tex('p_gach'); box(w, .15, d, tex('concrete'), 0, .075, -d / 2, uv='floor', bev=0, solid=True)
    box(w, h, .2, M_, 0, h / 2, -d, uv='wall', bev=0, solid=True)
    for s in (-1, 1): box(.2, h, d, M_, s * (w / 2 - .1), h / 2, -d / 2, uv='wall', bev=0, solid=True)
    box(w * .4, h, .2, M_, -w * .3, h / 2, -.1, uv='wall', bev=0, solid=True)
    with at(-w * .3, 0): cua_go('#5a3e26', .8, 1.85)
    for i in range(3): cyl(.09, .09, h, W(), w * .02 + i * w * .23, h / 2, -.05, 8, solid=True)
    for i in range(9): box(.8, .25, .9, tex('q_rom'), w * .1 + (i % 3) * .75, .25 + (i // 3) * .25, -d + .7 + (i % 2) * .2, i * .3, bev=.05, solid=False)   # rơm, củi
    for i in range(6): cyl(.05, .05, 1.2, D(), w * .35 + (i % 3) * .14, .2 + (i // 3) * .1, -.7, rx=PI / 2)
    L = math.hypot(d + .9, .8); box(w + .6, .12, L, tex('rooftile'), 0, h + .4, -d / 2 + .1, rx=math.atan2(.8, d + .9), bev=0, solid=False)


PROPS += [chum, cay_rom, rao_tre, chuong_ga, cay_cau, nha_ba_gian, nha_ngang]


# ---- 4.2.0 buồng ngủ nhà quê (S4) và đạo cụ câu cá
def giuong_tre(w=1.5, d=2.0, h=.48):
    """giường tre: chân và khung ống tre, mặt nan tre ghép, trải chiếu cói hoa; mặt chiếu y = h + .02"""
    T = col('#b8a660'); Td = col('#8a7a40')
    for s in (-1, 1):
        for q in (-1, 1): cyl(.045, .045, h, Td, s * (w / 2 - .05), h / 2, q * (d / 2 - .05), 8, solid=True)
        rod((s * (w / 2 - .05), h - .03, -d / 2), (s * (w / 2 - .05), h - .03, d / 2), .04, T, 8)
    for q in (-1, 1): rod((-w / 2, h - .03, q * (d / 2 - .05)), (w / 2, h - .03, q * (d / 2 - .05)), .04, T, 8); rod((-w / 2 + .05, .12, q * (d / 2 - .05)), (w / 2 - .05, .12, q * (d / 2 - .05)), .025, Td, 6)
    box(w - .06, .025, d - .04, col('#c8b678'), 0, h, 0, bev=0, solid=True)
    for i in range(12): box(.012, .004, d - .06, col('#9a8a4c'), -w / 2 + .1 + i * (w - .2) / 11, h + .013, 0, bev=0, solid=False)
    box(w - .14, .012, d - .2, col('#e0c98a'), 0, h + .02, .02, bev=0, solid=False)   # chiếu cói
    for q in (-1, 1):
        for k, c in enumerate(('#b8473a', '#4f7f5e', '#b8473a')): box(w - .2, .003, .025, col(c), 0, h + .027, q * (d / 2 - .25 - k * .05), bev=0, solid=False)


def cuon_cuoc(seed=1):
    """cuộn cước xây quấn quanh một que tre, lưỡi câu móc vào, treo trên đinh (gốc ở chỗ đinh)"""
    rod((0, 0, 0), (0, 0, .06), .006, IR(), 4); rod((0, 0, .04), (0, -.12, .05), .003, col('#e8e8e0'), 3)
    rod((-.1, -.16, .05), (.1, -.16, .05), .012, col('#b8a660'), 6); cyl(.03, .03, .12, col('#dfe6e2'), 0, -.16, .05, 12, rx=PI / 2, ry=PI / 2)
    rod((.05, -.17, .07), (.07, -.3, .07), .002, col('#e8e8e0'), 3); rod((.07, -.3, .07), (.075, -.33, .07), .004, IR(), 4)


def can_cau_tre(L=3.4):
    """cần câu ngọn tre cong, dựng nghiêng (gốc ở chân, ngọn ngả về +y/−x), dây cước, phao lông"""
    T = col('#b0a25a'); pts = [(0, 0, 0)]
    for k in range(1, 7): t = k / 6; pts.append((-.05 * t - .35 * t ** 2.2, L * .97 * t, .02 * t))
    for i in range(6): rod(pts[i], pts[i + 1], .022 * (1 - i / 7) + .004, T, 6)
    tip = pts[-1]; rod(tip, (tip[0] - .05, tip[1] - 1.4, tip[2] + .03), .002, col('#e8e8e0'), 3)
    cyl(.012, .006, .12, col('#e2604a'), tip[0] - .045, tip[1] - 1.2, tip[2] + .03, 6)


def quat_nan(r=.17, c='#c8b070'):
    """quạt nan tre cầm tay: mặt tròn đan, cán tre (nằm dẹt trên mặt phẳng, cán về +z)"""
    cyl(r, r, .008, col(c), 0, .004, 0, 20); ring(r, .008, col('#8a7a40'), 0, .008, 0, up=True); box(.025, .015, .2, col('#8a7a40'), 0, .008, r + .08, bev=.004, solid=False)
    for i in range(7): box(.004, .002, r * 1.8, col('#a8925a'), -r * .75 + i * r * .25, .009, 0, i * .45, bev=0, solid=False)


def hom_go(w=.9, d=.5, h=.55):
    """hòm gỗ (rương) đựng quần áo, nắp hơi khum, khoá đồng"""
    box(w, h, d, W(), 0, h / 2, 0, bev=.015, solid=True); box(w + .02, .06, d + .02, D(), 0, h + .02, 0, bev=.02, solid=True)
    box(.07, .09, .02, col('#c9a24a'), 0, h - .06, d / 2 + .01, bev=.005, solid=False)


def non_la(r=.24):
    """nón lá treo tường (gốc ở đỉnh nón, mặt nón quay +z)"""
    cyl(r, .01, r * .55, col('#e2d29a'), 0, -r * .3, .02, 18, rx=PI / 2 - .25); ring(r * .98, .012, col('#a8925a'), 0, -r * .3 - r * .27 * math.sin(.25), .02 + r * .27, up=False)
    for k in (.35, .65): ring(r * k, .006, col('#c8b478'), 0, -r * .3 + r * .55 * (k - .5) * .2, .02 + r * .55 * (1 - k) * .5, up=False)
    rod((0, -r * .2, .1), (0, -r * .75, .14), .004, col('#6a4a8a'), 3)   # quai nón


def den_dau(lit=False):
    """đèn dầu hoa kỳ: đế thuỷ tinh, bầu dầu, bóng thuỷ tinh, ngọn lửa nhỏ"""
    G = col('#c8d8d0'); cyl(.06, .05, .03, G, 0, .015, 0, 12); ball(.065, G, 0, .09, 0, .8, 2); cyl(.018, .022, .04, col('#b89a4a'), 0, .16, 0, 8)
    cyl(.035, .03, .16, col('#e8f0ec'), 0, .26, 0, 12); ball(.012, col('#ffd070' if lit else '#6a5a40'), 0, .21, 0, 1.8, 1)


PROPS += [giuong_tre, cuon_cuoc, can_cau_tre, quat_nan, hom_go, non_la, den_dau]


# ---- 4.2.0 S5 bếp quê Bắc Bộ (mẫu: MAU_VN.md, S5)
def kieng_ba_chan(lit=False):
    """bếp kiềng sắt ba chân kê trên ba viên gạch, lòng bếp đầy tro, mấy cọng rơm cháy dở; lit=True: than hồng (gốc ở mặt nền)"""
    for k in range(3):
        a = k * 2.094 + .5; box(.22, .1, .11, col('#8a4a34'), math.cos(a) * .2, .05, math.sin(a) * .2, a, bev=.008, solid=False)
    cyl(.24, .2, .04, col('#6e6a64'), 0, .02, 0, 18); ball(.12, col('#7a766e'), .05, .03, .03, .35)
    if lit:
        for k in range(5): ball(.04, col('#ff6a2a'), math.cos(k) * .09, .05, math.sin(k * 1.7) * .08, .5, 1)
    ring(.2, .012, IR(), 0, .3, 0, up=True)
    for k in range(3):
        a = k * 2.094 + .5; rod((math.cos(a) * .2, .3, math.sin(a) * .2), (math.cos(a) * .25, .1, math.sin(a) * .25), .012, IR(), 5)
    for k in range(6):
        a = k * 1.05; rod((math.cos(a) * .12, .04, math.sin(a) * .1), (math.cos(a) * .42, .02, math.sin(a) * .3 + .25), .006, col('#3a2a1a' if k % 2 else '#a08040'), 3)


def noi_dat(r=.17, h=.2):
    """nồi đất nung nâu, đáy ám khói đen, vung đất (gốc ở đáy)"""
    cyl(r * .7, r, h * .55, col('#1e1a16'), 0, h * .27, 0, 20); cyl(r, r * .85, h * .45, col('#8a5236'), 0, h * .77, 0, 20)
    ring(r * .86, .012, col('#7a4630'), 0, h, 0, up=True); cyl(r * .88, r * .3, .05, col('#8a5236'), 0, h + .025, 0, 20); ball(.025, col('#7a4630'), 0, h + .06, 0, .8, 1)


def am_nhom():
    """ấm nhôm cũ móp, đáy ám đen, quai cong (gốc ở đáy)"""
    cyl(.1, .11, .04, col('#2a2622'), 0, .02, 0, 16); cyl(.11, .07, .12, col('#a8aaa6'), 0, .1, 0, 16); cyl(.035, .03, .02, col('#a8aaa6'), 0, .17, 0, 10)
    rod((.08, .1, 0), (.18, .17, 0), .012, col('#9a9c98'), 6)
    for a, b in (((-.07, .16, 0), (-.03, .25, 0)), ((-.03, .25, 0), (.04, .25, 0)), ((.04, .25, 0), (.07, .16, 0))): rod(a, b, .006, IR(), 4)


def dong_rom(w=1.0, d=.6, h=.55, seed=7):
    """đống rơm rạ khô để đun, xù, cọng thò ra (gốc ở nền)"""
    random.seed(seed); R = tex('q_rom')
    for k in range(4): ball(d * .55, R, (k - 1.5) * w / 4.5, 0, random.uniform(-.05, .05), h * .8 / (d * .55), 2)   # khối chính thấp, bè
    for k in range(120):
        x, z = random.uniform(-w / 2, w / 2), random.uniform(-d / 2, d / 2); a = random.uniform(0, 6.28); L = random.uniform(.15, .35)
        rod((x, random.uniform(.05, h - .1), z), (x + math.cos(a) * L, random.uniform(0, h), z + math.sin(a) * L), .005, col(random.choice(('#e3c470', '#b8913f', '#c9a456'))), 3)


def bo_cui(n=12, L=.9, seed=4):
    """bó củi khô xếp nằm, buộc lạt tre (gốc ở nền, dài theo x)"""
    random.seed(seed)
    for k in range(n):
        y = .06 + (k // 5) * .09; z = (k % 5 - 2) * .085 + (k // 5) * .04; rod((-L / 2 + random.uniform(0, .08), y, z), (L / 2 - random.uniform(0, .08), y + random.uniform(-.02, .02), z + random.uniform(-.03, .03)), random.uniform(.03, .045), col(random.choice(('#6a5038', '#7a5c3c', '#5a4430'))), 6)
    for x in (-.25, .25): ring(.22, .01, col('#b0a25a'), x, .15, 0, up=False)


def chan_tre(w=1.0, d=.42, h=1.45):
    """chạn bát bằng tre: bốn cột tre, ba tầng nan, mặt trước để hở, bát úp, rổ rá, nồi nhôm (gốc ở nền, mặt trước +z)"""
    T = col('#a8964e'); Td = col('#7a6a38')
    for x in (-w / 2, w / 2):
        for z in (-d / 2, d / 2): cyl(.025, .025, h, Td, x, h / 2, z, 8, solid=False)
    for y in (.35, .8, 1.25):
        box(w, .02, d, T, 0, y, 0, bev=0, solid=False)
        for i in range(9): box(.012, .006, d, Td, -w / 2 + .05 + i * (w - .1) / 8, y + .013, 0, bev=0, solid=False)
    box(w + .04, .04, d + .04, Td, 0, h, 0, bev=.005, solid=False); box(w, h - .35, .015, col('#8a7a44'), 0, .35 + (h - .35) / 2, -d / 2, bev=0, solid=False)
    for i in range(5):   # bát úp tầng giữa
        x = -w / 2 + .14 + i * .17; cyl(.07, .035, .05, col('#e8e4d8'), x, .845, 0, 14); ring(.066, .005, col('#3a6ac0'), x, .83, 0, up=True)
    for i in range(3): cyl(.09, .09, .012, col('#e8e4d8'), .25, 1.27 + i * .015, .05, 16)   # đĩa
    with at(-.22, 0, 0, 1.27): noi_dat(.12, .14)
    cyl(.16, .2, .1, col('#b8a058'), .15, .41, 0, 16); ring(.2, .01, col('#8a7a40'), .15, .46, 0, up=True)   # rổ
    with at(-.3, .02, 0, .36):   # nồi nhôm có vung, hai quai, đáy ám
        A = col('#9ea2a2'); cyl(.13, .14, .04, col('#3a3430'), 0, .02, 0, 18); cyl(.14, .14, .12, A, 0, .1, 0, 18); cyl(.145, .04, .035, A, 0, .175, 0, 18); ball(.02, IR(), 0, .2, 0, .8, 1)
        for s in (-1, 1): box(.05, .015, .03, IR(), s * .16, .14, 0, bev=0, solid=False)


def nong(r=.42, c='#b8a058'):
    """nong / nia tre đan tròn treo vách (gốc ở tâm, mặt quay +z)"""
    cyl(r, r, .03, col(c), 0, 0, 0, 24, rx=PI / 2); ring(r, .015, col('#8a7a40'), 0, 0, .016)
    for k in range(5): box(r * 1.8, .004, .004, col('#9a8448'), 0, (k - 2) * r * .35, .017, bev=0, solid=False)


def ghe_con():
    """ghế con gỗ thấp ngồi đun bếp (mặt y .2)"""
    box(.34, .035, .2, W(), 0, .2, 0, bev=.008, solid=False)
    for s in (-1, 1): box(.03, .18, .18, D(), s * .13, .09, 0, bev=.004, solid=False)


def ong_thoi():
    """ống thổi lửa bằng tre, nằm trên nền (dài theo x)"""
    rod((-.3, .025, 0), (.3, .025, 0), .022, col('#9a8a48'), 8); ring(.022, .005, col('#6a5a30'), -.05, .025, 0)


def cho_rom():
    """chổi rơm dựng vách (gốc ở nền)"""
    rod((0, .35, 0), (0, 1.1, -.02), .018, col('#a08a48'), 6); cyl(.03, .14, .38, tex('q_rom'), 0, .19, 0, 12)


PROPS += [kieng_ba_chan, noi_dat, am_nhom, dong_rom, bo_cui, chan_tre, nong, ghe_con, ong_thoi, cho_rom]


# ---- 7.1.0 rau mồng tơi (mẫu: ảnh bó rau thật, dienmayxanh "Cách nhặt rau mồng tơi"): lá to bản hình tim, sẫm và bóng, mọc so le trên cọng mập xanh nhạt
def la_mong_toi(p, yaw, pitch=.3, L=.085, W=.068, c='#2f6a34', ru=.35, gan=True):
    """một lá: p gốc lá, yaw hướng lá chỉa ra, pitch ngóc lên (rad), ru độ rủ của đầu lá"""
    cy, sy, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    def diem(x, v, nh=0.):
        z = L * v - (.10 * L * (1 - abs(x) * 2 / W) if v < .02 else 0); y = abs(x) * .32 + nh - ru * L * v * v + .05 * L * math.sin(v * 7 + x * 90) * (abs(x) * 2 / W)
        y, z = y * cp + z * sp, z * cp - y * sp
        return p[0] + x * cy + z * sy, p[1] + y, p[2] - x * sy + z * cy
    be = lambda v: W / 2 * min(1., (.62 + 2.1 * v)) * max(0., 1 - v ** 2.4) ** .75   # rộng nhất gần gốc, thuôn về đầu lá
    surf(lambda u, v: diem((1 - u * 2) * max(be(v), .0008), v), 6, 7, col(c))   # mặt trên ngửa lên trời
    if gan: surf(lambda u, v: diem((1 - u * 2) * .0022 * (1 - .7 * v), v * .86 + .02, .0016), 1, 5, col('#7fae62'))


def ngon_mong_toi(L=.24, n=7, seed=1, cong=.10, dau=.09):
    """một ngọn mồng tơi nằm dọc +z (gốc ở 0): cọng mập xanh nhạt hơi cong, lá so le nhỏ dần về ngọn"""
    rr = random.Random(seed); lech = rr.uniform(-1, 1) * .05
    q = lambda t: (lech * t * t, .008 + cong * L * math.sin(t * PI * .8), L * t); T = [q(i / 6) for i in range(7)]
    for i in range(6): rod(T[i], T[i + 1], .0062 - .0006 * i, col('#8fb56a' if seed % 3 else '#7fa65c'), 7)
    for i in range(n):
        t = .24 + .72 * i / (n - 1); a = q(t); ben = 1 if i % 2 else -1; k = 1.12 - .5 * t; g = ben * rr.uniform(.75, 1.25) * (1.15 - .75 * t)
        b = (a[0] + math.sin(g) * .012, a[1] + .006, a[2] + math.cos(g) * .012); rod(a, b, .0026, col('#8fb56a'), 5)
        la_mong_toi(b, g, rr.uniform(.10, .55), dau * k, dau * .80 * k, rr.choice(['#24562c', '#2f6a34', '#2a6030', '#3b7a3e']), rr.uniform(.25, .6))


def mo_mong_toi(n=8, seed=4, lat=True):
    """mớ rau mồng tơi buộc lạt, nằm dọc +z, dài ~0.27 m"""
    rr = random.Random(seed)
    for i in range(n):
        with at((i % 4 - 1.5) * .017, rr.uniform(-.012, .012), (i % 4 - 1.5) * .15 + rr.uniform(-.06, .06), .004 + .017 * (i // 4)):
            ngon_mong_toi(rr.uniform(.22, .27), 7, seed * 10 + i, rr.uniform(.06, .16))
    if lat:
        for z in (.045, .052): ring(.030, .0024, col('#c9b06a'), 0, .021, z)


def ro_mong_toi(seed=19):
    """rổ tre đan thưa r 0.21 đầy rau mồng tơi mới nhặt, một ngọn vắt qua miệng rổ về phía +z"""
    rr = random.Random(seed); T, S = col('#b29654'), col('#8a723e')
    cyl(.128, .196, .118, col('#6d5a30'), 0, .062, 0, 24, solid=True)   # lòng rổ tối, để nan nổi lên
    for i in range(30):
        a = i * PI / 15; rod((math.cos(a) * .134, .004, math.sin(a) * .134), (math.cos(a) * .207, .128, math.sin(a) * .207), .0052, T if i % 2 else S, 5)
    for k in range(6): h = .012 + k * .021; ring(.137 + .0585 * h / .1, .0042, S if k % 2 else T, 0, h, 0, up=True)
    for h, r in ((.128, .0095), (.140, .0075)): ring(.209, r, col('#9c8246'), 0, h, 0, up=True)
    for i in range(12):   # rau xếp chồng, ngọn quay nhiều phía, đống phồng giữa
        a = i * 2.399 + rr.uniform(-.2, .2); r = .10 if i < 7 else .055
        with at(-math.sin(a) * r, -math.cos(a) * r, a, .112 + (.022 if i >= 7 else 0) + rr.uniform(0, .010)): ngon_mong_toi(rr.uniform(.17, .21), 6, seed + i, rr.uniform(.10, .20), .082)
    for i in range(18):   # lớp lá rời lót quanh thành rổ, không để hở lòng rổ
        a = i * 2.399; r = .085 + .085 * (i % 3) / 2
        la_mong_toi((math.cos(a) * r, .108 + .006 * (i % 4), math.sin(a) * r), a * 1.7, rr.uniform(-.15, .2), rr.uniform(.075, .092), rr.uniform(.060, .074), rr.choice(['#24562c', '#2a6030']), .25, gan=i % 2 == 0)
    for i in range(14):
        a = i * 2.399 + 1; r = .15 * math.sqrt((i + .5) / 14)
        la_mong_toi((math.cos(a) * r, .148 + .022 * (1 - r / .15), math.sin(a) * r), rr.uniform(0, 6.28), rr.uniform(-.1, .5), rr.uniform(.066, .088), rr.uniform(.054, .070), rr.choice(['#24562c', '#2f6a34', '#3b7a3e']), rr.uniform(.2, .6))
    with at(.055, .10, .30, .142): ngon_mong_toi(.20, 6, seed + 40, -.10, .080)
