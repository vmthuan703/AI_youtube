# Đầu ngõ và cổng nhà 2006: ngõ hẹp 2,0 m, cổng sắt xanh, cột điện + cột hiên để nấp, mảng tường trống chiếu bóng roi (details: con_tu_tuong_lai/story/assets.json)
# alley along x: deep end x -12, mouth x 11 (street across x 12.7..19), z -1.0..1.0 (2 m); home side = far wall (z -1.0); o.front false hides the near wall
# height marks: pencil lines with dates, a transparent panel (kind 'marks') on the wall by the gate
from bl_kit import *
from props_vn import *
STATES = ['morning', 'dusk', 'night']
Z = 1.0
SPEC = dict(outdoor=True, w=24, far=-Z, near=Z + 1.4, seats=[],
    gate=[0, 0, -Z - .22], gateHinge=dict(L=[-.98, 0, -Z - .22], R=[.98, 0, -Z - .22], h=2.0, w=.95), gateStand=[0, .03, -Z - .9], yard=[0, .03, -Z - 1.9], houseDoor=[0, .16, -Z - 3.1], porchLamp=[0, 2.88, -Z - 2.95],
    pole=[5.3, 0, -Z + 1.0], hide=[[6.05, -Z + .45, -1.5708], [6.15, -Z + 1.1, -1.5708]], wall=dict(x=[-6.4, -2.4], y=[.4, 2.8], z=-Z + .005), shadowLamp=[-4.6, 1.6, Z - .3], heightMark=[2.6, 0, -Z + .015], heightStand=[2.75, 0, -Z + .35], mouth=[10.5, 0, 0], street=[15.5, 0, 0], path=[[-10, 0], [10, 0], [15.5, 0]],
    panels=[dict(kind='paint', w=.34, h=.22, at=[1.6, 1.95, -Z + .015], key='number', text='12', bg='#1f58a8', fg='#ffffff', clean=True),
            dict(kind='marks', w=.62, h=1.2, at=[2.68, 1.25, -Z + .012], key='marks', alpha=True, ys=[1.02, 1.09, 1.17, 1.24, 1.31], text=['1/6/2002', '1/6/2003', '1/6/2004', '1/6/2005', '1/6/2006']),
            dict(kind='paint', w=.9, h=.34, at=[11.03, 2.5, -Z - .7], ry=1.5708, key='ngo', text='NGÕ 45', bg='#1f58a8', fg='#ffffff', clean=True),
            dict(kind='paint', w=3.0, h=.6, at=[21.54, 3.32, -4.2], ry=-1.5708, key='s1', text='TẠP HOÁ', sub='Gạo – mì – nước mắm', bg='#d8a52e', fg='#8a1f18', lit=True),
            dict(kind='paint', w=3.0, h=.6, at=[21.54, 3.32, 0], ry=-1.5708, key='s2', text='MAY ĐO', sub='Quần áo – đồng phục', bg='#2f5f9a', fg='#ffffff', lit=True)],
    sun=dict(morning=[.72, .56, .4], dusk=[.8, .4, .34], night=[.1, .8, -.55]),
    light=dict(morning=dict(gain=1.2, hemi=2.3, key=2.3, keyCol='#ffe9c4', face=.75, sky='#cfe6f2'), dusk=dict(gain=1.25, hemi=1.9, key=1.9, keyCol='#ffb878', face=.75, sky='#f3b088'), night=dict(gain=1.1, hemi=.85, key=.75, keyCol='#ffcf8a', face=.6, sky='#070b1c')))


def tuong(x0, x1, h, m, z=-Z, s=-1, cap=True):
    w = x1 - x0; x = (x0 + x1) / 2; box(w, h, .25, tex(m), x, h / 2, z + s * .125, uv='wall', bev=0, solid=True)
    if cap: box(w + .06, .1, .4, tex('rooftile'), x, h + .05, z + s * .125, bev=0, solid=False)
    with at(x, z, 0 if s < 0 else PI): chan_reu(w, max(4, int(w * 2.2)))


def tren(x, w, fl, wall, style, z, yaw, c, y0=3.0):
    """a house whose ground floor is plain behind the alley wall; upper floors with balcony or louvres"""
    with at(x, z, yaw):
        M_ = tex(wall); H = y0 + fl * 2.9; box(w, H, 3.4, M_, 0, H / 2, -1.76, uv='wall', bev=0, solid=True)
        for f in range(fl):
            y = y0 + f * 2.9
            if style == 0:
                lan_can_thua(w - .3, y, .7); cua_chop_pa(.9, 2.05, -w * .2, y + 1.15, c); cua_chop_pa(1., 1.2, w * .22, y + 1.5, c)
                for k in range(3):
                    with at(-w * .3 + k * w * .3, .72, 0, y + .05): chau_treo()
            else:
                for s in (-1, 1): cua_chop_pa(.8, 1.25, s * w * .23, y + 1.4, c); box(1.1, .06, .35, WH(), s * w * .23, y + 2.2, .16, bev=0, solid=False)
        if style == 2: box(w + .3, .08, 2.4, tex('rooftile'), 0, H + .5, -.75, rx=.5, bev=0, solid=False); box(w + .3, .08, 2.4, tex('rooftile'), 0, H + .5, -2.85, rx=-.5, bev=0, solid=False)
        else: box(w + .1, .18, 3.6, WH(), 0, H + .06, -1.76, bev=0, solid=False)


def build():
    box(60, .1, 70, tex('concrete'), 2, -.13, 0, uv='floor', bev=0, solid=False); box(23.2, .1, 2 * Z + .1, tex('concrete'), -.4, -.05, 0, uv='floor', bev=0, solid=False); box(2.4, .1, .32, tex('concrete'), 0, -.05, -Z - .1, uv='floor', bev=0, solid=False)   # gate threshold
    box(22.4, .012, .3, col('#6a675e'), -.4, .0, Z - .28, bev=0, solid=False)   # rãnh nước
    for i in range(19): box(.5, .02, .28, tex('concrete'), -11 + i * 1.18, .006, Z - .28, bev=0, solid=False)
    for x, z in ((-7.5, .15), (3.2, .35), (8.2, -.15)): cyl(.3, .3, .012, col('#4a4a4e'), x, .004, z, 16)
    # phía nhà (z -1.4): nhà cuối ngõ | tường trống | cổng | tường vạch cao | cột hiên, cột điện | nhà đầu ngõ
    tuong(-11.9, -6.8, 2.9, 'p_kem', cap=False); tren(-9.35, 5.1, 2, 'p_kem', 0, -Z, 0, '#6b4a2e')
    with at(-9.6, -Z + .03): cua_go('#6b4a2e', .95, 2.1)
    tuong(-6.75, -1.2, 3.0, 'wall_cream'); tuong(1.2, 5.05, 2.6, 'wall_ochre'); tuong(5.05, 11, 2.9, 'p_vang', cap=False)
    for s in (-1, 1):
        with at(s * 1.22, -Z - .22): tru_cong(2.55, .42)
    box(2.9, .1, .9, tex('rooftile'), 0, 2.86, -Z - .22, rx=.18, bev=0, solid=False); box(2.2, .14, .3, WH(), 0, 2.64, -Z - .22, bev=0, solid=False)
    # sân + nhà trong cổng
    box(9.6, .06, 3.2, tex('floor'), -.6, .0, -Z - 1.8, uv='floor', bev=0, solid=False); box(9.6, .16, .7, tex('concrete'), -.6, .08, -Z - 3.1, bev=0, solid=True)
    with at(0, -Z - 3.35, 0, .1):
        box(9.6, 6.2, 3.2, tex('wall_mint'), -.6, 3.1, -1.65, uv='wall', bev=0, solid=True); cua_go('#4f7f5e', 1.5, 2.3); lan_can_thua(6.4, 3.1, 1.0)
        for x in (-2.4, 2.4): cua_chop_pa(1.2, 1.3, x, 1.6)
        for x in (-2.4, 0, 2.4): cua_chop_pa(1.1, 1.9, x, 4.3)
        box(10, .1, 2.8, tex('rooftile'), -.6, 6.8, -.6, rx=.45, bev=0, solid=False); box(.2, .1, .2, WH(), 0, 2.99, .4, bev=0, solid=False); ball(.12, col('#fff2c8'), 0, 2.84, .4, 1, 2)
    for x in (-5.4, 4.15): box(.2, 2.6, 3.2, tex('wall_ochre'), x, 1.3, -Z - 1.8, uv='wall', bev=0, solid=True)
    with at(-3.6, -Z - 1.5): cay(2.6, 1.2, None, 16)
    with at(3.1, -Z - .8): hang_chau(3)
    with at(-2.0, -Z - 2.6, .2): xo()
    # cột nấp: cột hiên gạch + cột điện chữ H
    box(.6, 3.1, .62, tex('p_gach'), 5.35, 1.55, -Z + .31, uv='wall', bev=0, solid=True); box(.72, .12, .74, WH(), 5.35, 3.12, -Z + .31, bev=0, solid=False); box(1.4, .08, 1., tex('tin'), 5.35, 3.24, -Z + .45, rx=.12, bev=0, solid=False)
    with at(5.3, -Z + .92): cot_dien_h(7.5)
    tren(8.0, 5.8, 2, 'p_vang', 0, -Z, 0, '#4f7f5e')
    with at(9.0, -Z + .03): cua_go('#4f7f5e', .95, 2.1)
    # phía đối diện (z 1.4): tường thấp để nắng lọt, nhà lùi sau
    for a, b, h, m in ((-11.9, -6.4, 2.5, 'p_ngoc'), (-6.4, 0, 2.2, 'wall_ochre'), (0, 5.4, 2.4, 'p_hong'), (5.4, 11, 2.3, 'p_kem')): tuong(a, b, h, m, Z, 1)
    for x, w, fl, wl, st_, c in ((-9.2, 5.2, 1, 'p_ngoc', 2, '#6b4a2e'), (-3.4, 5.6, 1, 'wall_ochre', 2, '#4f7f5e'), (2.6, 5.2, 1, 'p_hong', 1, '#3f6f8a'), (8.2, 5.2, 1, 'p_kem', 0, '#6b4a2e')): tren(x, w, fl, wl, st_, Z + 3.2, PI, c, 2.9)
    with at(-3.2, Z - .03, PI): cua_go('#3f6f8a', .95, 2.0)
    # chậu cây, xe, dây
    for x, z, k in ((-1.95, -Z + .25, 2), (3.9, -Z + .24, 2), (-8, Z - .3, 3), (1.6, Z - .3, 4), (7.6, Z - .3, 3), (7.6, -Z + .25, 3)):
        with at(x, z, 0 if z < 0 else PI): hang_chau(k, .4)
    for x, z in ((-5.8, Z - .25), (4.6, Z - .25)):
        with at(x, z, PI): xe_dap('#3f7a9a')
    for q, y in ((-.6, 7.1), (-.2, 7.1), (.2, 7.1), (.1, 6.4), (-.1, 6.1), (.3, 5.7)):
        wire((5.3, y, -Z + .92 + q), (-12, y - .5, -Z + 1.1 + q), random.uniform(.5, 1.1), .016, 8); wire((5.3, y, -Z + .92 + q), (19.6, y + .3, .6 + q), random.uniform(.3, .6), .016, 6)
    wire((5.3, 5.2, -Z + .92), (1.5, 4.6, -Z - 3.0), .3, .012, 5); wire((5.3, 5.3, -Z + .92), (3, 4.2, 4.6), .3, .012, 5)
    # cuối ngõ
    with at(-12, 0, PI / 2): nha_2006(6.4, 3, 'p_vang', 'go', 0, '#6b4a2e', 3.4, lite=True)
    # phố ngoài đầu ngõ
    box(1.6, .16, 60, tex('p_via_he'), 11.9, -.04, 0, uv='floor', bev=0, solid=False); box(6.2, .1, 60, tex('p_nhua'), 15.9, -.05, 0, uv='floor', bev=0, solid=False); box(2.6, .2, 60, tex('p_via_he'), 20.3, .1, 0, uv='floor', bev=0, solid=True)
    for i in range(12): box(.12, .006, 2., col('#e6e0d0'), 15.9, .005, -27 + i * 5, bev=0, solid=False)
    for i in range(11):
        with at(21.6, -21 + i * 4.2, -PI / 2, .18): (nha_2006 if 3 < i < 7 else nha_xa)(4.2, [2, 3, 2, 3][i % 4], ['p_kem', 'p_vang', 'p_ngoc', 'p_hong', 'p_trang'][i % 5], ['hang', 'go', 'cuon', 'hang'][(i + 3) % 4], [0, 2, 0, 1][i % 4], ['#4f7f5e', '#6b4a2e'][i % 2], lite=True)
    for s in (-1, 1):
        for i in range(4):
            with at(11.05, s * (Z + 5.6 + i * 4.4), PI / 2, .04): nha_xa(4.4, [2, 3][i % 2], ['p_ngoc', 'p_kem', 'p_vang'][i % 3], ['go', 'hang'][i % 2], [2, 0][i % 2], '#6b4a2e')
    for z in (-6.5, 7.5):
        with at(19.7, z, 0, .2): cay_bong_thua(4.2, 2.0, 14)
    with at(19.6, .6, -PI / 2, .2): cot_den_pho()
    for z, c in ((-2.3, '#8f2f2a'), (-3.1, '#2f5078')):
        with at(20.5, z, PI, .2): xe_may(c)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]; k = dict(morning=0, dusk=25, night=110)[st]
    if st == 'morning': sun(d, 5., '#ffe2b4', .04); sky('#d0e0f6', 2.4)
    elif st == 'dusk': sun(d, 4.4, '#ff9a58', .06); sky('#d4a4b8', 1.6)
    else: sun(d, .07, '#8f9fe8', .1); sky('#141c3c', .3)   # real night: the porch lamp carries the gate, the rest falls off
    n = st == 'night'
    if k:
        lamp(0, 2.75, -Z - 2.7, k * (1.3 if n else 1.5), '#ffc070', (.4, .4), (-PI / 2, 0, 0)); lamp(0, 2.7, -Z - 2.2, k * (.5 if n else .6), '#ffc070', (.4, .3))
        lamp(5.3, 5.2, -Z + 1.9, k * (.45 if n else 1.1), '#ffdca0', (.3, .3)); lamp(-4.6, 2.9, Z - .45, k * (.35 if n else .9), '#ffdca0', (.5, .3), (PI * .3, 0, 0)); lamp(17.9, 6.6, .6, k * (.9 if n else 1.4), '#ffcf8a', (.5, .4))
        for z in (-4.2, 0): lamp(22, 2.7, z, k * (.15 if n else .3), '#ffe2b0', (.8, 2))
        lamp(-9.2, 5.6, -.5, k * (.06 if n else .15), '#ffdca0', (.5, .3)); lamp(-11, 3., 0, k * (.1 if n else .25), '#ffdca0', (.4, .4))
