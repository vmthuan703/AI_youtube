"""blender/tex_que.py — 4.2.0 painted textures of the countryside (sun-baked earth, pond mud, old brick steps with moss, dry straw).

  python blender/tex_que.py        (opencv-python; writes blender/tex/q_*.jpg. Already run: the pictures ship with the kit)
Floors repeat every 9 m ('floor' uv), so 2048 px = 9 m.
"""
import os
import numpy as np, cv2
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); R = np.random.default_rng(42)
hexc = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)


def noise(h, w, s):   # tiles in both directions; s = feature size in px
    n = R.random((h, w)).astype(np.float32); f = np.fft.fft2(n); y = np.fft.fftfreq(h)[:, None] * h; x = np.fft.fftfreq(w)[None] * w
    a = np.real(np.fft.ifft2(f * np.exp(-((y * s / h) ** 2 + (x * s / w) ** 2) * 2))); return (a - a.min()) / (a.max() - a.min())


def mix(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
def save(n, im): cv2.imwrite(f'{O}/{n}.jpg', im.clip(0, 255), [1, 88])
def ones(h, w, c): return np.ones((h, w, 3), np.float32) * hexc(c)


def dat():
    """sun-baked yard earth: dusty ochre, darker trodden paths, dry grass patches, small stones, cracks"""
    S = 2048; im = ones(S, S, '#b89a6a'); im = mix(im, hexc('#9c7d52'), noise(S, S, 60) * .7)
    im = mix(im, hexc('#cdb48a'), (noise(S, S, 25) > .62) * .45)
    g = noise(S, S, 45); im = mix(im, hexc('#8a8c4a'), np.clip((g - .6) * 4, 0, 1) * .8); im = mix(im, hexc('#6f7a3a'), np.clip((g - .7) * 5, 0, 1) * .7)
    for _ in range(2600):   # pebbles
        x, y = R.integers(0, S, 2); r = int(R.integers(2, 6)); c = tuple(map(float, hexc(R.choice(['#8f8170', '#cbbfa8', '#6e6152']))))
        cv2.ellipse(im, (int(x), int(y)), (r, max(1, int(r * .7))), float(R.random() * 180), 0, 360, c, -1, cv2.LINE_AA)
    for _ in range(40):   # dry cracks
        x, y = R.integers(0, S, 2).astype(float); a = R.random() * 6.3
        for i in range(60):
            x2, y2 = x + np.cos(a) * 7, y + np.sin(a) * 7
            if 0 <= x2 < S and 0 <= y2 < S: cv2.line(im, (int(x), int(y)), (int(x2), int(y2)), tuple(map(float, hexc('#7a6040'))), 1, cv2.LINE_AA)
            x, y = x2, y2; a += R.normal() * .5
    for _ in range(9000):  # grass blades in the green patches
        x, y = R.integers(0, S, 2)
        if g[y, x] < .62: continue
        cv2.line(im, (int(x), int(y)), (int(x + R.normal() * 3), int(y - R.integers(5, 14))), tuple(map(float, hexc(R.choice(['#7d9a3c', '#a4a854', '#5f7a2e'])))), 1, cv2.LINE_AA)
    save('q_dat', im)


def bun():
    """pond-edge mud: wet dark brown, glossy patches, footprints of water, rotting leaves"""
    S = 2048; im = ones(S, S, '#4a3b26'); im = mix(im, hexc('#5e4c30'), noise(S, S, 50) * .8); im = mix(im, hexc('#2f2617'), (noise(S, S, 30) > .6) * .5)
    im = mix(im, hexc('#6a6a3a'), np.clip((noise(S, S, 70) - .65) * 4, 0, 1) * .6)   # green slime
    for _ in range(500):
        x, y = R.integers(0, S, 2); cv2.ellipse(im, (int(x), int(y)), (int(R.integers(6, 16)), int(R.integers(3, 8))), float(R.random() * 180), 0, 360, tuple(map(float, hexc(R.choice(['#7a5a2a', '#5a4422', '#3b4a22'])))), -1, cv2.LINE_AA)
    save('q_bun', im)


def gach_reu():
    """old red-brown bricks of the pond steps, worn edges, thick moss and lichen (9 m wide picture: bricks 22 x 6 cm)"""
    H, W = 1024, 2560; im = ones(H, W, '#9a5a3c'); bw, bh = int(W / 9 * .22), int(W / 9 * .065)
    for r in range(H // bh + 1):
        off = (r % 2) * bw // 2
        for c in range(-1, W // bw + 1):
            x0, y0 = c * bw + off, r * bh; k = R.random(); cc = hexc('#9a5a3c') * (.75 + .4 * k) + hexc('#5a4a3a') * .15 * R.random()
            cv2.rectangle(im, (x0 + 2, y0 + 2), (x0 + bw - 3, y0 + bh - 3), tuple(map(float, cc)), -1)
        cv2.line(im, (0, r * bh), (W, r * bh), tuple(map(float, hexc('#6e6656'))), 3)
    im = mix(im, hexc('#4a3a2c'), noise(H, W, 40) * .35)
    m = noise(H, W, 35); im = mix(im, hexc('#4f6a2a'), np.clip((m - .45) * 3, 0, 1) * .9); im = mix(im, hexc('#6f8a34'), np.clip((m - .65) * 5, 0, 1) * .7)
    y = np.arange(H)[:, None] / H; im = mix(im, hexc('#3a4a20'), np.clip(y - .4, 0, 1) * np.ones((1, W)) * .8)   # lower = wetter, greener
    im = mix(im, hexc('#c8c4a8'), (noise(H, W, 8) > .8) * .25)   # lichen dots
    save('q_gach_reu', im)


def rom():
    """dry straw (hay stack, thatch): golden strands"""
    S = 1024; im = ones(S, S, '#c9a456'); im = mix(im, hexc('#a07e3a'), noise(S, S, 30) * .6)
    for _ in range(14000):
        x, y = R.integers(0, S, 2); a = R.normal() * .5 + 1.2; L = R.integers(10, 40)
        cv2.line(im, (int(x), int(y)), (int(x + np.cos(a) * L), int(y + np.sin(a) * L)), tuple(map(float, hexc(R.choice(['#e3c470', '#b8913f', '#8a6a2a', '#f0d890'])))), 1, cv2.LINE_AA)
    save('q_rom', im)


def san_gach():
    """sân gạch đỏ vuông 30 cm (gạch lá nem / gạch Bát Tràng cũ): mỗi viên một sắc, mép sứt, rêu xanh và đất ở kẽ, vết mòn lối đi"""
    S = 2048; b = int(S / 9 * .3); im = ones(S, S, '#5d5a4a')
    for r in range(S // b + 1):
        for c in range(S // b + 1):
            k = R.random(); cc = hexc('#a5583a') * (.8 + .35 * k) + hexc('#6a5a46') * .18 * R.random(); x0, y0 = c * b, r * b
            cv2.rectangle(im, (x0 + 3, y0 + 3), (min(S - 1, x0 + b - 4), min(S - 1, y0 + b - 4)), tuple(map(float, cc)), -1)
            if R.random() < .3: cv2.circle(im, (int(x0 + R.integers(4, b - 4)), int(y0 + R.choice([4, b - 4]))), int(R.integers(3, 8)), tuple(map(float, hexc('#6a5a46'))), -1)
    im = mix(im, hexc('#4a3c2c'), noise(S, S, 50) * .3); im = mix(im, hexc('#c89a74'), np.clip((noise(S, S, 120) - .55) * 3, 0, 1) * .35)   # sun-faded patches
    m = noise(S, S, 18); grout = np.zeros((S, S), np.float32)
    for i in range(0, S, b): grout[:, max(0, i - 4):i + 4] = 1; grout[max(0, i - 4):i + 4, :] = 1
    im = mix(im, hexc('#4f6a2a'), grout * np.clip((m - .4) * 3, 0, 1) * .85)   # moss in the joints
    save('q_san_gach', im)


def tuong_bep():
    """tường bếp quê: vôi vàng cũ, khói ám đen dần lên phía mái, vữa bong lộ gạch, vệt nước chảy (ảnh tường 9 x 3,6 m)"""
    H, W = 1024, 2560; im = ones(H, W, '#c2ab7c'); im = mix(im, hexc('#a68e62'), noise(H, W, 60) * .6)
    m = np.zeros((H, W), np.float32)
    for _ in range(4):   # vữa bong thành mảng méo, bên trong lộ gạch
        x, y = int(R.integers(0, W)), int(R.integers(H * .45, H * .95)); pts = []
        for k in range(14):
            a = k / 14 * 6.283; r = R.uniform(.55, 1.0); pts.append([x + np.cos(a) * r * R.integers(50, 130), y + np.sin(a) * r * R.integers(25, 60)])
        cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0, cv2.LINE_AA)
    br = ones(H, W, '#8e5a3e'); bh, bw = 22, 70
    for r in range(H // bh + 1):
        cv2.line(br, (0, r * bh), (W, r * bh), tuple(map(float, hexc('#6a5c4c'))), 3)
        for c in range(W // bw + 1): x0 = c * bw + (r % 2) * bw // 2; cv2.line(br, (x0, r * bh), (x0, r * bh + bh), tuple(map(float, hexc('#6a5c4c'))), 3)
    br = mix(br, hexc('#6e4a34'), noise(H, W, 10) * .5); edge = cv2.GaussianBlur(m, (0, 0), 3)
    im = mix(im, hexc('#e0cfa8'), np.clip(edge * 4 - m * 4, 0, 1) * .5); im = mix(im, br, m * .75)
    y = (1 - np.arange(H)[:, None] / H) * np.ones((1, W)); n = noise(H, W, 90)
    soot = np.clip(y * 1.15 + (n - .5) * .7 - .15, 0, 1) ** 1.3; im = mix(im, hexc('#1e1a16'), soot * .92)
    st = np.zeros((H, W), np.float32)
    for _ in range(22):   # vệt nước chảy từ mái, mờ, loang
        x = int(R.integers(0, W)); L = int(R.integers(200, 700)); cv2.line(st, (x, 0), (x + int(R.normal() * 10), L), float(R.uniform(.3, .7)), int(R.integers(3, 12)), cv2.LINE_AA)
    st = cv2.GaussianBlur(st, (0, 0), 4) * np.clip(1.2 - np.arange(H)[:, None] / H * 1.6, 0, 1); im = mix(im, hexc('#2a221a'), st)
    im = mix(im, hexc('#0e0c0a'), (noise(H, W, 6) > .78) * soot * .4)
    save('q_tuong_bep', im)


def nen_dat():
    """nền đất nện trong bếp: nâu xám, mòn bóng lối đi, vệt chổi rơm, tro rơi, mẩu rơm vụn"""
    S = 2048; im = ones(S, S, '#6e5a44'); im = mix(im, hexc('#56463a'), noise(S, S, 50) * .7); im = mix(im, hexc('#8a7458'), np.clip((noise(S, S, 120) - .5) * 3, 0, 1) * .4)
    for _ in range(1400):   # vệt chổi
        x, y = R.integers(0, S, 2); a = R.normal() * .3 + .6; L = R.integers(30, 90)
        cv2.line(im, (int(x), int(y)), (int(x + np.cos(a) * L), int(y + np.sin(a) * L)), tuple(map(float, hexc(R.choice(['#7c6650', '#5a4a3a'])))), 1, cv2.LINE_AA)
    im = mix(im, hexc('#9a9690'), np.clip((noise(S, S, 40) - .72) * 5, 0, 1) * .5)   # tro
    for _ in range(3000):   # rơm vụn
        x, y = R.integers(0, S, 2); a = R.random() * 6.3; L = R.integers(6, 20)
        cv2.line(im, (int(x), int(y)), (int(x + np.cos(a) * L), int(y + np.sin(a) * L)), tuple(map(float, hexc(R.choice(['#c9a456', '#a07e3a'])))), 1, cv2.LINE_AA)
    save('q_nen_dat', im)


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1: [globals()[f]() for f in sys.argv[1:]]; raise SystemExit
    dat(); bun(); gach_reu(); rom(); san_gach(); print('wrote q_dat q_bun q_gach_reu q_rom q_san_gach')
