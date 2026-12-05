# Ao làng Bắc Bộ giữa trưa hè (4.2.0, tập "mẹ dọa"): ao nhỏ (ném hòn gạch sang được bờ kia), cầu ao bậc gạch cũ phủ rêu,
# bờ đất, lũy tre dày ôm bờ bên kia, chuối, bèo tây; ao nằm sau vườn, chỉ thấy một nhà (nhà mình) qua vườn. Mẫu: research/me-doa-thanh-su-that/MAU_VN.md (cầu ao kè gạch thành bậc; lũy tre, bèo tây).
# Engine coordinates. Pond centre (0, -5.5), about 12.4 x 8.4 m; the water surface (engine/vn42_pond.js pondWater) sits at y = WY.
# Near bank at z = -1.3; the brick steps go down from (1.6, -0.9) toward the pond. A camera at z 3..6 looks across the pond to the bamboo.
from bl_kit import *
from bl_kit import _finish, _mw
from props_vn import *
STATES = ['day']
CX, CZ, AX, AZ, WY = 0., -5.5, 6.2, 4.2, -.62
SX, STEPS, TR, RI = 1.6, 7, .34, .17   # steps: centre x, count, tread, rise


def shape_r(x, z): return ((abs(x - CX) / AX) ** 4 + (abs(z - CZ) / AZ) ** 4) ** .25


def ss(t): t = max(0., min(1., t)); return t * t * (3 - 2 * t)


def height(x, z):
    r = shape_r(x, z)
    h = -.95 * ss((1.08 - r) / .13) - .8 * ss((.93 - r) / .5)
    h += .035 * math.sin(x * 1.7 + z * .9) * math.sin(z * 1.3 - x * .4) * ss((r - 1.0) / .2)   # small bumps on the yard
    if abs(x - SX) < .95 and -3.4 < z < -.5: h = min(h, -.05)   # room for the steps
    return h


RINGS = [0, .3, .5, .65, .75, .82, .87, .9, .93, .96, .99, 1.02, 1.045, 1.065, 1.08, 1.1, 1.14, 1.2, 1.3, 1.45, 1.65, 1.9, 2.2, 2.6, 3.1, 3.6, 4.0, 4.5, 5.0]


def terrain(keep, m, N=176):
    """rings that follow the pond's superellipse, so the bank is a smooth curve (a square grid made a saw-tooth edge)"""
    bm = bmesh.new(); pts = []
    for i in range(N):
        t = i / N * 2 * PI; c, sn = math.cos(t), math.sin(t)
        pts.append((AX * math.copysign(abs(c) ** .5, c), AZ * math.copysign(abs(sn) ** .5, sn)))
    V = [[bm.verts.new((CX + ux * k, -(CZ + uz * k), height(CX + ux * k, CZ + uz * k))) for (ux, uz) in pts] for k in RINGS]
    for r in range(len(RINGS) - 1):
        for i in range(N):
            j = (i + 1) % N; q = [V[r][i], V[r][j], V[r + 1][j], V[r + 1][i]]
            cx = sum(v.co.x for v in q) / 4; cz = -sum(v.co.y for v in q) / 4; ch = sum(v.co.z for v in q) / 4
            if keep(ch, cx, cz): bm.faces.new(q)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    bm.normal_update(); o = _finish(bm, _mw((0, 0, 0)), m, 'floor', 0, False); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o


def cau_ao():
    """cầu ao: bậc gạch cũ xây từ mép sân xuống nước, hai bên có gờ; bậc dưới chìm trong nước, rêu dày"""
    G = tex('q_gach_reu'); w = 1.3
    for i in range(STEPS):
        z = -.9 - i * TR; y = -RI * (i + 1); box(w, 1.6, TR + .02, G, SX, y - .8 + RI, z - TR / 2, uv='wall', bev=.02, solid=i < 3)
    for i in range(STEPS):   # side walls: one block per step, 12 cm above its tread
        z = -.9 - i * TR; top = -RI * i + .12
        for s in (-1, 1): box(.26, 1.7, TR + .02, G, SX + s * (w / 2 + .13), top - .85, z - TR / 2, uv='wall', bev=.02, solid=False)
    box(w + .52, .12, .5, G, SX, -.04, -.62, uv='wall', bev=.02, solid=True)   # mép trên
    for i, (dx, dz) in enumerate(((-.4, -1.3), (.35, -1.62), (-.15, -2.3))): ball(.1, col('#3f6a22'), SX + dx, -RI * (i + 2) + .02, dz, .3, 1)   # cục rêu


def build():
    D, B = tex('q_dat'), tex('q_bun')
    terrain(lambda h, x, z: h > -.2, D)
    terrain(lambda h, x, z: h <= -.2, B)
    for x, z, w, d in ((0, -45, 160, 44), (0, 34, 160, 46), (-55, -5.5, 62, 35), (55, -5.5, 62, 35)): box(w, .2, d, D, x, -.12, z, uv='floor', bev=0, solid=False)   # outside the rings (s 5 covers the corners)
    cau_ao()
    with at(2.9, -.35, .4): gach_vun(7)
    with at(-1.2, .8, 1.1): gach_vun(4, 9)
    # lũy tre: một bức tường tre dài, bụi sát nhau, ôm bờ bên kia và hai bên (ao sau vườn, khuất mắt hàng xóm); lớp sau thưa hơn
    luy_tre([(-14, -2.5), (-10.4, -8.5), (-7, -11.2), (0, -11.8), (7, -11.2), (10.6, -8.2), (13.5, -2.5)], 1.6, 7, 9.0, 1)
    luy_tre([(-16, -9), (-9, -15), (0, -16), (9, -15), (16, -9)], 2.2, 0, 10.0, 2, 0, 0, 3)   # back row: leaf mass only
    for x, z, h, s in ((8.6, -2.0, 2.7, 1), (9.4, -3.4, 2.2, 2), (-8.0, .9, 2.5, 3)):
        with at(x, z, s): cay_chuoi(h, s)
    # bèo tây nổi
    for x, z, n, r, hoa in ((-4.2, -8.2, 34, .9, 2), (-3.2, -8.9, 22, .6, 0), (3.6, -9.0, 30, .8, 3), (-5.6, -3.6, 20, .55, 1), (5.4, -5.0, 14, .45, 0)):
        with at(x, z, 0, WY - .02): beo_tay(n, r, int(x * 10) % 97, hoa)
    # cỏ ven bờ
    rr = random.Random(8)
    for k in range(150):
        a = rr.random() * 6.283; r = rr.uniform(1.02, 1.32); x, z = CX + math.cos(a) * AX * r, CZ + math.sin(a) * AZ * r
        if abs(x - SX) < 1.1 and z > -3.5: continue
        with at(x, z, 0, height(x, z)): co_bui(k, rr.randint(7, 12), rr.uniform(.25, .55))
    for k in range(90):
        x, z = rr.uniform(-14, 14), rr.uniform(-16, 5)
        if shape_r(x, z) < 1.25 or (abs(x) < 3 and z > -1): continue
        with at(x, z, 0, height(x, z)): co_bui(k + 200, rr.randint(4, 8), rr.uniform(.15, .35))
    # vườn sau nhà giữa sân ao và nhà (chỉ một nhà: nhà mình, quay lưng ra vườn)
    with at(3, 15.5, PI): nha_ngoi(9, 4.8, 'wall_ochre')
    for x, z, hh, rr2 in ((-5.5, 5.5, 5.5, 2.6), (-2.5, 8.5, 6.2, 2.8), (6.5, 6, 5.8, 2.7), (9.5, 9.5, 6.5, 3), (-8.5, 9.5, 5, 2.4), (1, 10.5, 4.8, 2.2)):   # nhãn, vải, mít
        with at(x, z, x): cay_xa(hh, rr2, int(x * 7) % 50)
    for x, z, hh in ((-3.6, 4.2, 2.6), (-1.2, 5.2, 2.3), (4.4, 4.0, 2.8), (7.8, 3.2, 2.4), (11.5, 5.5, 2.6), (-10.5, 4, 2.5)):   # chuối trong vườn
        with at(x, z, x): cay_chuoi(hh, int(abs(x) * 3) + 1)
    for k in range(24):   # vành cây + tre xa, 22-34 m
        a = k / 24 * 6.283 + rr.uniform(-.04, .04); R = rr.uniform(23, 33); x, z = math.cos(a) * R, -4 + math.sin(a) * R * .9
        with at(x, z, k): (cay_xa(rr.uniform(4.5, 7.5), rr.uniform(2.2, 3.4), k) if k % 3 else cay_xa(rr.uniform(7, 9), 1.6, k, '#6f8f36'))


SPEC = dict(outdoor=True, w=30, pond=dict(cx=CX, cz=CZ, ax=AX, az=AZ, y=WY, p=4), steps=dict(x=SX, top=[SX, 0, -.75], bottom=[SX, -RI * STEPS, -.9 - STEPS * TR], tread=TR, rise=RI, n=STEPS),
            bank=[[-2.2, 0, -1.2], [0, 0, -1.15], [4, 0, -1.25]], seats=[], seatRow=1, panels=[],
            sun=dict(day=[-.18, .95, .24]),
            light=dict(day=dict(gain=1.0, hemi=2.5, key=3.0, keyCol='#fff4dc', face=.6, sky='#d6e6f2')))


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    sun(d, 4.2, '#fff2d6', .025); sky('#cfe2f6', 1.45)
