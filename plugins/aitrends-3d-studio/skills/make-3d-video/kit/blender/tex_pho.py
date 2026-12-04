"""blender/tex_pho.py — 4.0 painted textures of the modern street (plaster, pavement, glass, shelves, wood slats, tiles).

  python blender/tex_pho.py        (opencv-python; writes blender/tex/p_*.jpg. Already run: the pictures ship with the kit)
"""
import os
import numpy as np, cv2
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); R = np.random.default_rng(11)
hexc = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)


def noise(h, w, s):   # tiles in both directions
    n = R.random((h, w)).astype(np.float32); f = np.fft.fft2(n); y = np.fft.fftfreq(h)[:, None] * h; x = np.fft.fftfreq(w)[None] * w
    a = np.real(np.fft.ifft2(f * np.exp(-((y * s / h) ** 2 + (x * s / w) ** 2) * 2))); return (a - a.min()) / (a.max() - a.min())


def mix(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
def save(n, im): cv2.imwrite(f'{O}/{n}.jpg', im.clip(0, 255), [1, 86])
def ones(h, w, c): return np.ones((h, w, 3), np.float32) * hexc(c)


# plaster 9 x 3.6 m: soft clouds, faint brush marks, light rain streaks
for n, a, b, d in [('p_trang', '#f4f0e8', '#e2dccf', '#b9b2a2'), ('p_xam', '#b9bcc0', '#a2a6ac', '#7e8288'), ('p_kem', '#f3dfb6', '#e6cb98', '#b79a66'), ('p_hong', '#e6ab92', '#d69478', '#a0684e'),
                   ('p_ngoc', '#a9d0c4', '#8fbcae', '#62897c'), ('p_vang', '#f2c766', '#e4b24a', '#a67c2a'), ('p_xanh', '#a8c4de', '#8fb0cf', '#5f7f9c'), ('p_be_tong', '#9d9c98', '#86857f', '#62615c')]:
    H, W = 640, 1600; im = mix(ones(H, W, a), hexc(b), noise(H, W, 160) * .7); im = mix(im, hexc('#ffffff'), (noise(H, W, 40) > .66) * .1)
    st = np.tile(noise(1, W, 9) ** 4, (H, 1)) * noise(H, W, 220); im = mix(im, hexc(d), np.clip(st * 1.1, 0, .34)); im = mix(im, hexc(d), (noise(H, W, 5) > .8) * .16); save(n, im)
# terrazzo pavement: 40 cm slabs, 9 m square
H = W = 1440; k = 64; im = mix(ones(H, W, '#c3bdb2'), hexc('#a8a297'), noise(H, W, 200) * .6)
for i in range(0, H, k):
    for j in range(0, W, k):
        q = R.random() * .22; im[i:i + k, j:j + k] *= .9 + q * .7
        if ((i // k) % 6 == 0) or ((j // k) % 6 == 0): im[i:i + k, j:j + k] = im[i:i + k, j:j + k] * .55 + hexc('#b5523e') * .45
for c, m in (('#efe9dc', .8), ('#6d685f', .81)): im = mix(im, hexc(c), (noise(H, W, 3) > m) * .5)
for i in range(0, H, k): im[i:i + 2] *= .66; im[:, i:i + 2] *= .66
save('p_via_he', im)
# road: worn wheel tracks, patches, hair cracks; 9 m square
im = mix(ones(1024, 1024, '#64656a'), hexc('#54555b'), noise(1024, 1024, 180) * .8); im = mix(im, hexc('#8b8c90'), (noise(1024, 1024, 3) > .7) * .3); im = mix(im, hexc('#4a4a50'), (noise(1024, 1024, 60) > .72) * .35)
for _ in range(9):
    x, y, a = R.random() * 1024, R.random() * 1024, R.random() * 6.3
    for i in range(120):
        x2, y2 = x + np.cos(a) * 5, y + np.sin(a) * 5; cv2.line(im, (int(x), int(y)), (int(x2), int(y2)), (58, 54, 52), 1, cv2.LINE_AA); x, y = x2, y2; a += R.normal() * .4
save('p_nhua', im)
# glass 9 x 3.6 m: sky above, the opposite roofs, a bright slanted reflection, curtains behind
H, W = 640, 1600; y = np.linspace(0, 1, H)[:, None].repeat(W, 1); im = mix(ones(H, W, '#b8dcf0'), hexc('#4f7f9c'), y)
x = 0
while x < W:
    w = int(60 + R.random() * 120); h = int(H * (.2 + R.random() * .3)); cv2.rectangle(im, (x, H - h), (x + w, H), tuple(map(float, hexc(['#47697f', '#5b7f94', '#3c5a70'][R.integers(3)]))), -1); x += w
for i in range(-2, 14):
    p = np.array([[i * 260, H], [i * 260 + 60, H], [i * 260 + 330, 0], [i * 260 + 270, 0]]); o = im.copy(); cv2.fillPoly(o, [p], (255, 250, 240)); im = im * .82 + o * .18
save('p_kinh', im)
# shop shelves 9 x 3.6 m: warm back wall, five boards of goods
for n, wall, cols in [('p_hang', '#f1e3c8', ['#d0453c', '#e9b23a', '#3f8f5c', '#3e77b4', '#f4efe4', '#8a5ba0', '#e07b3a']), ('p_ao', '#efe9e2', ['#e7c6c0', '#4a5a78', '#f2ece0', '#7d8f76', '#c98a6a', '#2f2f38', '#d9b45a'])]:
    H, W = 900, 2250; m = 250; im = ones(H, W, wall)
    if n == 'p_hang':
        for s in range(6):
            yb = H - 40 - s * 125; x = 0
            while x < W:
                w = int(14 + R.random() * 34); h = int(45 + R.random() * 55); c = hexc(cols[R.integers(len(cols))]) * (.8 + R.random() * .3); g = 1 + int(R.random() * 4)
                for _ in range(g):
                    if x >= W: break
                    cv2.rectangle(im, (x, yb - h), (x + w - 3, yb), tuple(map(float, c)), -1); cv2.rectangle(im, (x + 3, yb - int(h * .6)), (x + w - 6, yb - int(h * .3)), tuple(map(float, np.minimum(255, c * 1.5 + 40))), -1); x += w
                x += int(R.random() * 10)
            cv2.rectangle(im, (0, yb), (W, yb + 14), tuple(map(float, hexc('#a9764a'))), -1); im[yb + 14:yb + 34] *= .72
    else:
        for yb in (H - 470, H - 90):
            cv2.rectangle(im, (0, yb - 320), (W, yb - 314), (60, 60, 66), -1); x = 10
            while x < W:
                w = int(34 + R.random() * 26); h = int(170 + R.random() * 110); c = hexc(cols[R.integers(len(cols))]); p = np.array([[x + w * .3, yb - 312], [x + w * .7, yb - 312], [x + w, yb - 285], [x + w * .9, yb - 312 + h], [x + w * .1, yb - 312 + h], [x, yb - 285]], int); cv2.fillPoly(im, [p], tuple(map(float, c))); cv2.polylines(im, [p], True, tuple(map(float, c * .7)), 2); x += w + (int(R.random() * 90) if R.random() > .8 else 2)
    save(n, im)
# vertical slats, small brick tiles, louvred shutter (9 x 3.6 m)
H, W = 640, 1600
im = ones(H, W, '#a8713f')
for i in range(0, W, 16): im[:, i:i + 16] *= .84 + R.random() * .3; im[:, i:i + 5] *= .42
save('p_lam', mix(im, hexc('#7d4f28'), noise(H, W, 60) * .35))
im = ones(H, W, '#d9cfc0')
for r, i in enumerate(range(0, H, 14)):
    for j in range(-(r % 2) * 22, W, 44): im[i + 1:i + 13, max(0, j + 1):j + 43] = hexc('#b4583c') * (.78 + R.random() * .36)
save('p_gach', im)
im = ones(H, W, '#b9c2c8') * (.86 + .14 * np.sin(np.arange(H) / H * np.pi * 2 * 40))[:, None, None]; save('p_cuon', mix(im, hexc('#8c8f90'), noise(H, W, 90) * .35))
