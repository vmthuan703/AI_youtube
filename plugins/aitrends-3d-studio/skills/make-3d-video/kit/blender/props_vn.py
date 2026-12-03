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
