# Buồng ngủ nhà quê Bắc Bộ (4.2.0, tập "mẹ dọa", S4): gian bên của nhà ba gian, ba trạng thái trưa / đêm / sáng.
# Không trần: kèo, mè, ngói lộ ra; tường vôi vàng cũ; nền gạch; giường tre trải chiếu cói kê dưới cửa sổ chấn song gỗ (nắng trưa lọt
# qua song thành vệt trên chiếu); cửa ván ra gian giữa có khe sáng; góc sau phải treo cuộn cước, cần câu tre dựng góc; hòm gỗ, nón lá.
# Mẫu: MAU_VN.md (S4: không có ảnh, dựng theo kịch bản). Engine coordinates: room x -2.2..2.2, z -2.4..2.4, eaves 2.8 m, ridge 4.4 m at z 0.
# Bed against the left wall (x -2.2), head at the back (z -2.4); window above it; door on the right wall at z .9.
from bl_kit import *
from props_vn import *
STATES = ['day', 'night', 'morning']
BX, BZ, BW, BD = -1.42, -1.1, 1.5, 2.0
SPEC = dict(w=4.4, d=4.8, h=2.8,
    seats=[[BX + .45, BZ + .6, 1.5708, .5], [BX + .45, BZ - .1, 1.5708, .5]], seatRow=1,
    bed=[BX, .5, BZ], lieAt=[BX, .5, BZ + .1], lieYaw=0, pillowAt=[BX, .5, BZ - .78, 0], blanketAt=[BX, .5, BZ + .7], spreadAt=[BX, .5, BZ + .2],
    window=[-2.2, 1.45, BZ + .15], door=[2.2, 0, .9], doorIn=[1.75, 0, .9], doorOut=[3.0, 0, .9], corner=[1.85, 0, -2.0], line=[2.05, 1.85, -2.25],
    rod=[1.95, 0, -2.15], chest=[-.2, 0, -2.05], stand=[.3, 0, .6],
    sun=dict(day=[-.78, .55, .12], morning=[-.85, .32, .4], night=[-.8, .45, .25]),   # trưa: hạ thấp để vệt song rơi lên chiếu rồi xuống nền
    light=dict(day=dict(gain=1.15, hemi=1.4, key=1.6, keyCol='#fff0d0', face=.95, sky='#e8e0c8'),
               morning=dict(gain=1.15, hemi=1.5, key=1.7, keyCol='#ffd8a0', face=1.0, sky='#f0d8b8'),
               night=dict(gain=1.1, hemi=.7, key=.6, keyCol='#9fb4ff', face=.6, sky='#0c1430')),
    panels=[])


def build():
    WL = tex('wall_ochre'); G = tex('q_san_gach')
    box(4.8, .1, 5.2, G, 0, -.05, 0, uv='floor', bev=0, solid=False)
    wall_cut(x=-2.3, a=-2.6, b=2.6, h=2.8, holes=[(BZ + .15, 1.2, .95, 1.95)], m=WL)
    wall_cut(x=2.3, a=-2.6, b=2.6, h=2.8, holes=[(.9, .9, 0, 2.05)], m=WL)
    wall_cut(z=-2.5, a=-2.4, b=2.4, h=2.8, m=WL); wall_cut(z=2.5, a=-2.4, b=2.4, h=2.8, m=WL)
    for s in (-1, 1):   # hồi tam giác lên nóc
        for k in range(6): box(.3, .34, 2.4 * (1 - k / 6) * 2 + .9, WL, s * 2.3, 2.95 + k * .27, 0, uv='wall', bev=0, solid=False)   # bậc chồng lên nhau, mái che phần thừa: không còn khe
    for z in (-2.39, 2.39): box(4.4, .1, .03, col('#6a5a40'), 0, .05, z, bev=0, solid=False)
    for z in (-2.5, 2.5): box(5.0, .55, .45, WL, 0, 3.05, z, uv='wall', bev=0, solid=False)   # bịt khe giữa đỉnh tường và mái (trăng lọt thành vệt lạ)
    # mái từ trong nhìn lên: ngói, mè, rui, hoành, kèo
    for s in (-1, 1):
        L = math.hypot(2.7, 1.65); a = math.atan2(1.65, 2.7)
        box(5.0, .06, L, tex('rooftile'), 0, 2.8 + 1.65 / 2 + .12, s * 1.35, rx=s * a, bev=0, solid=False)
        for k in range(5):   # hoành dọc theo x
            z = s * (.2 + k * .55); y = 4.45 - abs(z) * 1.65 / 2.7 + .02; box(4.6, .09, .09, D(), 0, y, z, bev=.01, solid=False)
        for i in range(9):   # rui
            x = -2.0 + i * .5; rod((x, 4.5, 0), (x, 2.82, s * 2.6), .025, W(), 5)
    box(4.6, .14, .14, D(), 0, 4.48, 0, bev=.01, solid=False)
    for x in (-2.15, 2.15): rod((x, 2.75, -2.4), (x, 2.75, 2.4), .07, D(), 8)
    rod((-2.2, 2.75, 0), (2.2, 2.75, 0), .08, D(), 8)                       # quá giang
    for x in (-.9, .9): rod((x, 2.75, 0), (x, 4.4, 0), .05, D(), 6)
    # cửa sổ chấn song gỗ trên giường, hai cánh ván mở vào trong; ngoài là bụi chuối, bờ tre
    yc = 1.45; zc = BZ + .15
    box(.26, .08, 1.3, W(), -2.3, .95, zc, bev=.005, solid=False); box(.26, .08, 1.3, W(), -2.3, 1.95, zc, bev=.005, solid=False)
    for k in range(7): box(.05, 1.0, .05, W(), -2.3, yc, zc - .51 + k * .17, bev=0, solid=False)
    for q in (-1, 1): box(.03, .98, .58, W(), -2.0, yc, zc + q * .9, ry=q * .35, bev=.006, solid=False)
    box(.2, 2.2, 14, col('#5a7a32'), -7.5, 1.1, 0, bev=0, solid=False)   # bờ rào cây thấp: không chắn nắng; box(6, .1, 14, tex('q_dat'), -5, -.06, 0, uv='floor', bev=0, solid=False)
    with at(-4.8, BZ + 3.0, 1): cay_chuoi(2.5, 2)
    with at(-5.3, BZ - 3.2, 2): cay_chuoi(2.2, 5)
    # cửa ván ra gian giữa (để mở hé), khe sáng giữa các tấm ván của vách
    for z in (.43, 1.37): box(.26, 2.05, .07, D(), 2.3, 1.03, z, bev=.006, solid=False)
    box(.26, .08, 1.0, D(), 2.3, 2.08, .9, bev=.006, solid=False)
    with at(2.05, .5, -PI / 2 + 1.1): box(.88, 2.0, .04, W(), .44, 1.0, 0, bev=.005, solid=False)
    box(3.0, .1, 5.0, G, 3.8, -.05, .9, uv='floor', bev=0, solid=False); box(.2, 3.0, 5.0, WL, 5.3, 1.5, .9, uv='wall', bev=0, solid=False)
    # giường tre, gối, chăn, quạt do engine
    with at(BX, BZ): giuong_tre(BW, BD)
    # 5.2.0: quạt nan không nướng vào bộ nữa, engine đặt quạt vẽ tay lên chiếu (baked35.js buongQue)
    # góc sau phải: đinh treo cuộn cước + lưỡi, cần câu ngọn tre dựng góc, dao cùn trên hòm
    with at(2.05, -2.38, 0, 1.85): cuon_cuoc()
    with at(1.95, -2.15, -.3): can_cau_tre(3.0)
    with at(-.2, -2.05): hom_go()
    with at(-.2, -2.05, .4, .58): box(.24, .015, .04, IR(), 0, .01, 0, bev=0, solid=False); box(.1, .025, .03, W(), -.16, .012, 0, bev=0, solid=False)
    with at(-.65, -2.07, 0, .6): den_dau()
    with at(.7, -2.38, 0, 2.0): non_la()
    for i, c in enumerate(('#4f7f9a', '#c8b070', '#8a4a3a')):   # quần áo treo dây
        box(.32, .45, .02, col(c), -1.4 + i * .38, 1.9, 2.36, bev=.01, solid=False)
    rod((-1.7, 2.15, 2.37), (-.4, 2.15, 2.37), .006, col('#6a5a40'), 4)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day':
        sun(d, 9.0, '#fff0d0', .01); sky('#e8dcc0', 1.3); lamp(-1.0, 2.6, 0, 60, '#fff2dc', (3.0, 3.0))   # trời + ánh hắt từ nền sân
        lamp(3.6, 1.5, .9, 120, '#fff4e0', (1.2, 2.0), (0, PI / 2, 0))                     # gian giữa sáng sau cửa
    elif st == 'morning':
        sun(d, 4.5, '#ffd49a', .02); sky('#f0d8b8', 1.2); lamp(-1.0, 2.6, 0, 40, '#ffe6c4', (3.0, 3.0)); lamp(3.6, 1.5, .9, 70, '#ffe8c8', (1.2, 2.0), (0, PI / 2, 0))
    else:
        sun(d, 10.0, '#a8bcff', .005); sky('#1a2850', .45); lamp(-3.2, 1.45, BZ + .15, 25, '#9fb4ff', (1.2, 1.0), (0, -PI / 2, 0)); lamp(-.65, .9, -2.0, 4, '#ffb060', (.2, .2))   # trăng: vệt song xanh trên giường + cửa sổ hắt sáng; đèn dầu
