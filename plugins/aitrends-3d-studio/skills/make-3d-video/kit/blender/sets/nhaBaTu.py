# Hiên nhà bà Tư — nhà ngói ba gian nhỏ, hiên thấp, cột gỗ đen bóng vì khói, bàn thờ nhỏ không ảnh
# (bát hương, bát nước lã, hai quả chuối thâm, đèn dầu bé ám khói đen) — Tập 3 (Mẹ dọa thành sự thật, Chương 4).
# Mẫu Bắc Bộ: nhà ngói mũi hài cũ, hiên thấp (2.15 m) chắn nắng mưa, cột xoan/lim đen bóng khói trên chân tảng đá,
# cửa bức bàn mở thông vào gian giữa đặt bàn thờ; thềm gạch cũ trải chiếu cói ngồi nhặt rau mồng tơi;
# sân đất nện + gạch rêu mở ra phía ao (+z), có chum sành, chổi rơm, rào tre, chuối, cau, lũy tre sau nhà.
from bl_kit import *
from props_vn import *

STATES = ['day', 'dusk']
HZ = -2.0   # tường mặt tiền nhà (hiên kéo từ z = -2.0 ra z = -0.1, nền hiên y = 0.30)
F = 0.30    # cao độ nền hiên & trong nhà
H = 2.15    # hiên thấp đặc trưng nhà quê cũ Bắc Bộ
W_HOUSE = 8.4
D_IN = 3.2  # chiều sâu gian giữa (tường hậu ở z = HZ - D_IN = -5.2)


def ban_tho_ba_tu():
    """bàn thờ gỗ mộc cũ sát vách hậu gian giữa: KHÔNG có ảnh, chỉ có bát hương sành, bát nước lã (W1),
    đĩa 2 quả chuối thâm, và cái đèn dầu hột vịt bé thân ám khói đen đang cháy nhỏ"""
    WD = col('#2b1e15')
    WD2 = col('#1e150e')
    # bàn thờ gỗ mộc cao 1.18 m, rộng 1.25 m, sâu 0.56 m
    box(1.25, .055, .56, WD, 0, 1.18, 0, bev=.008, solid=True)
    box(1.16, .10, .48, WD2, 0, 1.11, 0, bev=.005, solid=False)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(.065, 1.16, .065, WD2, sx * .55, .58, sz * .22, bev=.005, solid=True)
    box(1.12, .04, .04, WD2, 0, .28, -.22, bev=.004, solid=False)
    for sx in (-1, 1):
        box(.04, .04, .44, WD2, sx * .55, .28, 0, bev=.004, solid=False)
    # bát hương gốm sành nâu xám + tro + 3 chân hương cũ (giữa sau)
    Y = 1.208
    cyl(.068, .085, .13, col('#5c3f2c'), 0, Y + .065, -.09, 14)
    cyl(.075, .075, .015, col('#7a7268'), 0, Y + .125, -.09, 12)
    for dx, dz, rx in ((-.018, -.08, .08), (.005, -.10, -.05), (.02, -.085, .10)):
        rod((dx, Y + .12, dz), (dx + rx * .2, Y + .31, dz + .01), .003, col('#9c3b2e'), 4)
    # bát nước lã sứ trắng men rạn (phía trước, thẳng hướng ra cửa để đặt góc W1)
    cyl(.045, .072, .068, col('#e2ddd0'), 0, Y + .034, .14, 16)
    cyl(.066, .066, .006, col('#9ab4b2'), 0, Y + .062, .14, 16)
    # đĩa sành + 2 quả chuối đã thâm (bên trái, gần bát nước để ăn ánh đèn dầu)
    cyl(.075, .105, .022, col('#8a7056'), -.24, Y + .011, .05, 14)
    for idx, (cx, cz, ry) in enumerate(((-.27, .03, .35), (-.21, .08, -.25))):
        c_ch = col('#9c823a' if idx == 0 else '#886e30')
        box(.036, .032, .135, c_ch, cx, Y + .035, cz, ry=ry, bev=.012, solid=False)
        box(.022, .016, .035, col('#382a18'), cx + .01, Y + .046, cz + .02, ry=ry, bev=.005, solid=False)
    # cái đèn dầu hột vịt bé, thân & bóng ám khói đen như đã cháy 15 năm (bên phải)
    with at(.36, -.02, 0, y=Y):
        cyl(.045, .038, .022, col('#4a443c'), 0, .011, 0, 12)
        ball(.052, col('#6a5d48'), 0, .072, 0, .85, 2)             # bầu dầu cũ ố vàng
        cyl(.015, .018, .032, col('#52442e'), 0, .128, 0, 8)       # cổ đèn đồng xỉn
        cyl(.032, .024, .11, col('#a8a496'), 0, .195, 0, 12)       # bóng thủy tinh mờ
        cyl(.024, .018, .045, col('#26221e'), 0, .258, 0, 12)      # đỉnh bóng ám khói đen
        ball(.010, col('#ffbe55'), 0, .165, 0, 1.6, 1)             # ngọn lửa bé cháy cuối bấc


def build():
    # 1. Nền đất làng + sân đất nện / gạch rêu cũ mở ra phía ao (+z)
    box(80, .2, 80, tex('q_dat'), 0, -.1, 0, uv='floor', bev=0, solid=False)
    box(10.5, .03, 6.2, tex('q_san_gach'), 0, .015, 2.8, uv='floor', bev=0, solid=False)
    box(10.8, .05, .16, col('#6a6050'), 0, .025, 5.95, bev=0, solid=False)

    # 2. Nền nhà + hiên thấp lát gạch cũ (y = F = 0.30, hiên z = -2.0 .. -0.1)
    HIEN_Z = -0.1
    WD_SMK = col('#261b14')   # gỗ xoan/lim đen bóng vì khói
    WALL = tex('q_tuong_bep')
    GACH = tex('q_san_gach')
    box(W_HOUSE + .4, F, D_IN + 2.1, GACH, 0, F / 2, HZ - D_IN / 2 + .95, uv='floor', bev=.015, solid=True)
    # bậc thềm trước hiên
    box(2.8, .15, .36, GACH, 0, .075, HIEN_Z + .22, bev=.01, solid=True)

    # 3. Tường 3 gian + mở cửa gian giữa nhìn xuyên vào bàn thờ
    # tường hậu & tường 2 đầu hồi
    box(W_HOUSE, H + 1.4, .24, WALL, 0, F + (H + 1.4) / 2, HZ - D_IN, uv='wall', bev=0, solid=True)
    for s in (-1, 1):
        box(.24, H + 1.4, D_IN, WALL, s * (W_HOUSE / 2 - .12), F + (H + 1.4) / 2, HZ - D_IN / 2, uv='wall', bev=0, solid=True)
    # tường mặt tiền 2 gian bên (để hở gian giữa rộng 2.2 m từ x = -1.1 .. +1.1)
    side_w = (W_HOUSE - 2.2) / 2
    for s in (-1, 1):
        xc = s * (1.1 + side_w / 2)
        box(side_w, H, .24, WALL, xc, F + H / 2, HZ, uv='wall', bev=0, solid=True)
        # cửa sổ chấn song gỗ đen ở mỗi gian bên
        wx = s * 2.65
        box(1.05, .86, .26, col('#1a1410'), wx, F + 1.25, HZ, bev=0, solid=False)
        box(1.16, .07, .28, WD_SMK, wx, F + 1.70, HZ, bev=.004, solid=False)
        box(1.16, .07, .28, WD_SMK, wx, F + .80, HZ, bev=.004, solid=False)
        for k in range(6):
            box(.038, .86, .04, WD_SMK, wx - .45 + k * .18, F + 1.25, HZ + .13, bev=0, solid=False)
    # đố ngang trên cửa giữa + 2 cánh cửa gỗ bức bàn mở rộng hẳn ra 2 bên
    box(2.3, .28, .26, WALL, 0, F + H - .14, HZ, uv='wall', bev=0, solid=False)
    box(W_HOUSE + .2, .12, .28, WD_SMK, 0, F + H - .06, HZ + .04, bev=0, solid=False)
    for s in (-1, 1):
        box(.09, H - .26, .26, WD_SMK, s * 1.12, F + (H - .26) / 2, HZ, bev=.004, solid=True)
        # cánh cửa mở gập về phía tường ngoài
        box(.76, H - .32, .05, WD_SMK, s * 1.42, F + (H - .32) / 2, HZ + .24, ry=s * 1.28, bev=.005, solid=False)

    # 4. 4 cột gỗ hiên đen bóng vì khói trên chân tảng đá + xà hiên + kèo
    for cx in (-3.9, -1.35, 1.35, 3.9):
        cyl(.105, .105, H, WD_SMK, cx, F + H / 2, HIEN_Z - .16, 10, solid=True)
        cyl(.18, .20, .11, col('#787268'), cx, F + .055, HIEN_Z - .16, 8)
        # kèo ngang nối cột hiên vào tường
        rod((cx, F + H - .05, HIEN_Z - .16), (cx, F + H + .22, HZ), .06, WD_SMK, 6)
    box(W_HOUSE + .4, .12, .14, WD_SMK, 0, F + H + .02, HIEN_Z - .16, bev=0, solid=False)

    # 5. Mái ngói ta cũ dốc thấp (phủ kín nhà & hiên để chắn nắng gắt)
    ridge_y = F + H + 1.75
    ridge_z = HZ - D_IN / 2 + .2
    front_len = math.hypot((HIEN_Z + .45) - ridge_z, ridge_y - (F + H - .12))
    front_ang = math.atan2(ridge_y - (F + H - .12), (HIEN_Z + .45) - ridge_z)
    box(W_HOUSE + 1.1, .12, front_len, tex('rooftile'), 0, (ridge_y + F + H - .12) / 2, (ridge_z + HIEN_Z + .45) / 2, rx=front_ang, bev=0, solid=False)
    back_len = math.hypot((D_IN + .5) + (ridge_z - HZ), ridge_y - (F + H))
    back_ang = math.atan2(ridge_y - (F + H), (D_IN + .5) + (ridge_z - HZ))
    box(W_HOUSE + 1.1, .12, back_len, tex('rooftile'), 0, (ridge_y + F + H) / 2, (ridge_z + (HZ - D_IN - .5)) / 2, rx=-back_ang, bev=0, solid=False)
    box(W_HOUSE + 1.2, .18, .24, col('#6a3422'), 0, ridge_y + .08, ridge_z, bev=0, solid=False)

    # 6. Nội thất gian giữa: Bàn thờ nhỏ bà Tư (sát vách hậu z = -4.65, nhìn thẳng ra hiên)
    with at(0, -4.55, 0, y=F):
        ban_tho_ba_tu()
    # phản gỗ cũ bên trái trong nhà (tạo chiều sâu hậu cảnh)
    with at(-2.6, -3.6, 0, y=F):
        box(1.5, .42, 1.8, col('#3a281c'), 0, .21, 0, bev=.01, solid=True)

    # 7. Đạo cụ trên hiên & mép sân (Chương 4: Hai người mẹ nhặt rau)
    # chiếu cói nhỏ trải hiên chỗ 2 người ngồi
    box(2.1, .012, 1.15, col('#d4bc7e'), 0, F + .006, -0.72, bev=0, solid=False)
    # rổ rau mồng tơi giữa 2 người
    with at(0.0, -0.42, 0.2, y=F):
        ro_mong_toi()
    # mớ rau mồng tơi mẹ mang sang đặt bên cạnh
    for x, z, y0, k in ((.36, -.50, .5, 4), (.45, -.43, .9, 6)):
        with at(x, z, y0, y=F + .012):
            mo_mong_toi(8, k)
    # nón lá cũ treo cột hiên trái
    with at(-3.88, -0.02, 0.25, y=F + 1.48):
        non_la(.23)
    # ghế đẩu gỗ nhỏ bên phải hiên
    with at(2.35, -0.95, -0.3, y=F):
        ghe_con()
    # chum sành nhỏ hứng nước mưa đầu hiên bên trái + chổi rơm dựng tường phải
    with at(-4.45, 0.25, 0.4):
        chum(.64, .27, '#64422a', nap=True)
    with at(2.75, -1.78, 0.2, y=F):
        rod((0, .05, 0), (.08, 1.05, .04), .014, col('#9c7e48'), 6)
        cyl(.13, .03, .36, col('#bda058'), 0, .18, 0, 10)

    # 8. Vườn quê Bắc Bộ xung quanh (tạo lớp tiền cảnh – trung cảnh – hậu cảnh 3D)
    with at(5.6, 2.2, -PI / 2):
        rao_tre(8.5, 1.3)
    with at(-5.8, 2.4, PI / 2):
        rao_tre(8.0, 1.3, gap=(-1.0, 0.8))
    # cây cau, bụi chuối, tán nhãn (tạo bóng nắng loang xuống sân & làm tiền cảnh mờ)
    for x, z, h, s in ((-5.0, -0.8, 6.8, 2), (5.2, -1.2, 7.2, 5), (-6.8, 4.5, 6.5, 7)):
        with at(x, z, s):
            cay_cau(h, s)
    for x, z, h in ((6.4, 0.8, 2.4), (6.8, 3.2, 2.2), (-6.4, 1.2, 2.5)):
        with at(x, z, x):
            cay_chuoi(h, int(abs(x) * 3) + 2)
    # cây nhãn góc phải sân + vườn cây phía trước (tạo chiều sâu xanh mát cho góc W1 nhìn ra sân & góc toàn)
    with at(4.4, 5.2, 1):
        cay_xa(5.6, 2.6, 11)
    for x, z, hh, r in ((-3.8, 9.2, 5.4, 2.5), (0.6, 10.5, 5.8, 2.7), (4.8, 9.8, 5.2, 2.4), (-8.2, 7.5, 6.0, 2.6), (8.6, 6.8, 5.8, 2.5)):
        with at(x, z, x):
            cay_xa(hh, r, int(abs(x) * 7 + z) % 50)
    # lũy tre sau nhà + hàng rào tre xa phía bờ ao
    luy_tre([(-14, -9.2), (-5, -9.8), (5, -9.6), (14, -9.0)], 1.9, 4, 8.8, 4, 3, 4, 2)
    luy_tre([(-12, 13.5), (-3, 14.5), (6, 14.0), (14, 13.0)], 2.2, 3, 8.2, 9, 3, 4, 2)
    rr = random.Random(23)
    for k in range(45):
        x, z = rr.uniform(-9, 9), rr.uniform(-2, 9)
        if -5.1 < x < 5.1 and -2.2 < z < 5.9:
            continue
        with at(x, z, 0):
            co_bui(k, rr.randint(4, 7), rr.uniform(.15, .32))


SPEC = dict(
    outdoor=True,
    w=14,
    seats=[
        dict(id='baTu', pos=[-0.62, F, -0.58], yaw=0.45),
        dict(id='me', pos=[0.62, F, -0.58], yaw=-0.45),
    ],
    seatRow=1,
    panels=[],
    hien=dict(y=F, z=[-1.95, -0.15], x=[-4.0, 4.0]),
    door=[0, F, HZ],
    altar=[0, F + 1.21, -4.55],
    batNuoc=[0, F + 1.27, -4.41],
    denTho=[0.36, F + 1.38, -4.57],
    roRau=[0.0, F + 0.13, -0.42],
    yard=[0, 0, 2.4],
    sun=dict(day=[-.32, .88, .35], dusk=[-.55, .36, .75]),
    light=dict(
        day=dict(gain=1.0, hemi=2.3, key=2.9, keyCol='#fff3da', face=.65, sky='#d4e5f4'),
        dusk=dict(gain=.8, hemi=1.1, key=1.6, keyCol='#ffbe82', face=.45, sky='#6e5c78'),
    ),
)


def lights(st):
    d = [-v for v in SPEC['sun'][st]]
    if st == 'day':
        sun(d, 4.0, '#fff2d4', .03)
        sky('#cce0f5', 1.35)
        lamp(0.36, F + 1.44, -4.57, 22, '#ffae48', (.10, .10))   # đèn dầu bé trên bàn thờ
    else:
        sun(d, 1.6, '#ff9c54', .05)
        sky('#5a4a68', .55)
        lamp(0.36, F + 1.44, -4.57, 36, '#ff9a38', (.12, .12))
