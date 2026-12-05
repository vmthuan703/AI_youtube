"""blender/tex_ctl.py — con_tu_tuong_lai textures: tile_vang (kitchen tiles yellowed with dirty grout), tuong_am (rented-room wall with rising damp and mould).
  python blender/tex_ctl.py   (opencv-python; writes blender/tex/tile_vang.jpg, tuong_am.jpg)"""
import os, numpy as np, cv2
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); R = np.random.default_rng(11)
def noise(h, w, s, o=4):
    a = np.zeros((h, w), np.float32); k = 1
    for i in range(o):
        n = R.random((max(2, h // (s >> i or 1) + 2), max(2, w // (s >> i or 1) + 2)), np.float32); a += k * cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); k *= .5
    return (a - a.min()) / (a.max() - a.min())
def hexc(c): return np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
def mix(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
# ---- tile_vang: 1024 px = 1 m (box uv), 4 x 4 tiles of 25 cm; glaze yellowed unevenly, grout dark with grease
N = 1024; P = N // 4; t = np.zeros((N, N, 3), np.float32)
for i in range(4):
    for j in range(4):
        base = mix(hexc('#efe4c2')[None, None], hexc('#d9c07c')[None, None], np.array([[R.random() * .7 + .15]], np.float32))[0, 0]
        t[j * P:(j + 1) * P, i * P:(i + 1) * P] = base
t = mix(t, hexc('#c9a95e'), noise(N, N, 300) ** 1.6 * .55)            # broad nicotine-yellow cast
t = mix(t, hexc('#a8843f'), (noise(N, N, 90, 5) > .72) * noise(N, N, 30) * .45)   # grease blotches
yy = np.arange(N)[:, None] / N; t = mix(t, hexc('#b89a58'), np.repeat(np.clip(1 - yy * 1.4, 0, 1) ** 2 * .25, N, 1))   # runs from the top
for k in range(0, N, P):   # glaze highlight on each tile's upper edge, grout lines
    t[k + 6:k + 16, :] = t[k + 6:k + 16, :] * .92 + 255 * .08
g = np.zeros((N, N), np.float32)
for k in range(0, N + 1, P): cv2.line(g, (k, 0), (k, N), 1, 9); cv2.line(g, (0, k), (N, k), 1, 9)
g = cv2.GaussianBlur(g, (5, 5), 0); dirt = mix(np.ones((N, N, 3), np.float32) * hexc('#8a7752'), hexc('#4a3e2c'), noise(N, N, 40))
t = mix(t, dirt, g * .95); t = mix(t, hexc('#6a5634'), cv2.GaussianBlur(g, (31, 31), 0) * .35)
for _ in range(4):   # hairline cracks
    x, y = R.integers(0, N), R.integers(0, N); a = R.random() * 6.28
    for i in range(60): x2, y2 = x + np.cos(a) * 5, y + np.sin(a) * 5; cv2.line(t, (int(x), int(y)), (int(x2), int(y2)), tuple(map(float, hexc('#6a5a40'))), 1, cv2.LINE_AA); x, y = x2, y2; a += R.normal() * .3
cv2.imwrite(O + '/tile_vang.jpg', t.clip(0, 255), [1, 90])
# ---- tuong_am: wall map 9 x 3.6 m (uv 'wall', row 0 = 3.6 m): old pale paint, rising damp with tide marks, black-green mould at the foot and in streaks
W, H = 2560, 1024; m = W / 9; ht = 3.6 - (np.arange(H)[:, None] / m).repeat(W, 1)
im = np.ones((H, W, 3), np.float32) * hexc('#e6e0c8'); im = mix(im, hexc('#d4cba8'), noise(H, W, 400) * .6); im = mix(im, hexc('#f0ead6'), (noise(H, W, 120) > .62) * .3)
edge = .5 + .5 * noise(1, W, 140)[0][None, :] ** 1.2 + .3 * noise(H, W, 26) - .1          # damp front height 0.55..1.2 m, ragged
d = np.clip((edge - ht) / .35, 0, 1)
im = mix(im, hexc('#7d7658'), d * .7); im = mix(im, hexc('#4f4b3a'), np.clip((edge - .25 - ht) / .4, 0, 1) * (.45 + .35 * noise(H, W, 60)))
for k in (0, .09, .2):   # tide lines (salt and dirt rings)
    im = mix(im, hexc('#5e5640'), np.exp(-((ht - edge + k) / .03) ** 2) * (.3 - k * .9) * (.5 + noise(H, W, 40)))
mould = (noise(H, W, 14, 5) * np.clip(1 - ht / .55, 0, 1) ** 1.2 + noise(H, W, 80) * .25) ; im = mix(im, hexc('#2c3426'), np.clip((mould - .45) * 2.6, 0, 1))
spk = (R.random((H, W)) < .02 * np.clip(1 - ht / .9, 0, 1)).astype(np.float32); spk = cv2.dilate(spk, np.ones((3, 3))); im = mix(im, hexc('#1f261c'), spk * .8)
st = noise(1, W, 90)[0] ** 4; L = st * 1.6; f = np.clip((ht - (3.6 - L[None, :])) / np.maximum(L[None, :], .01), 0, 1) * (.4 + .6 * noise(H, W, 20)) * (st[None, :] > .08)
im = mix(im, hexc('#7a7050'), f * .5); im = mix(im, hexc('#3a4030'), f * (noise(H, W, 12) > .7) * .5)   # streaks from the ceiling with mould spots
pe = (noise(H, W, 50, 5) > .8) & (ht < edge + .1) & (ht > .3); er = cv2.dilate(pe.astype(np.uint8), np.ones((5, 5))) > 0; im[er] = im[er] * .7; im[pe] = hexc('#cfc4a0')   # a little flaking inside the damp
cv2.imwrite(O + '/tuong_am.jpg', im.clip(0, 255), [1, 88])
print('RESULT ok tile_vang.jpg tuong_am.jpg')
