"""tools/the25d/dong_goi.py — đóng gói thẻ của một vai (PNG rời) thành bộ ảnh + json cho engine/nguoi25d (7.0.0).

  python tools/the25d/dong_goi.py <thư mục thẻ> <json của vai> <id trong kit> [--ra engine/nguoi25d/vai] [--ten "Tên"]
Mỗi góc nhìn 0/45/90/135/180 = 1 ảnh màu + 1 ảnh khối (normal, nửa cỡ). Ô lưới trống bị bỏ để bóng và độ mờ nét ôm sát người.
"""
import argparse, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
RONG, KE = 4096, 8


def buoc(n):   # cỡ ô lưới (đơn vị vẽ): tay cần mịn để khuỷu cong tròn
    return 2.5 if n in ("tayA", "tayB") else 4 if n in ("aoA", "aoB") else 6


def khoi(n):   # độ nổi khối của từng loại thẻ (như bộ Blender đã duyệt)
    return .35 if n.startswith("mat_") else .2 if n.startswith("mieng_") else .4 if n == "tocsau" else .5 if n in ("toc", "non") else .55


def xep(ds):   # xếp hàng (cao trước), trả vị trí và chiều cao ảnh
    x = y = cao = 0; ra = {}
    for n, w, h in sorted(ds, key=lambda q: (-q[2], q[0])):
        if x + w > RONG: x, y, cao = 0, y + cao + KE, 0
        ra[n] = (x, y); x += w + KE; cao = max(cao, h)
    return ra, y + cao


def nhe(k, s):
    a = np.array(k).astype("f4") / 127.5 - 1; a[..., :2] *= s; a[..., 2] = 1 - s + s * a[..., 2]; a /= np.linalg.norm(a, axis=2, keepdims=True); return Image.fromarray(((a * .5 + .5) * 255).round().astype("uint8"))


def goc(a):
    td, M, v, ra, id_ = a; the = {}; im = {}; V = M["views"][v]
    for n in V["the"]:
        im[n] = (Image.open(f"{td}/{v}_{n}.png").convert("RGBA"), Image.open(f"{td}/{v}_{n}_n.png").convert("RGB"))
    vt, cao = xep([(n, *i[0].size) for n, i in im.items()]); cao = (cao + 3) // 4 * 4
    A = np.zeros((cao, RONG, 4), "uint8"); N = Image.new("RGB", (RONG // 2, cao // 2), (128, 128, 255))
    for n, (c, k) in im.items():
        x, y = vt[n]; w, h = c.size; m = np.array(c); A[y:y + h, x:x + w] = m; N.paste(nhe(k.resize((max(1, w // 2), max(1, h // 2))), khoi(n)), (x // 2, y // 2))
        x0, y0, W, H = V["the"][n]; o = buoc(n); nx, ny = max(2, int(np.ceil(W / o))), max(2, int(np.ceil(H / o))); al = m[..., 3] > 8; bit = []
        xs, ys = np.linspace(0, w, nx + 1), np.linspace(0, h, ny + 1)
        for j in range(ny):
            for i in range(nx): bit.append(bool(al[max(0, int(ys[j]) - 1):int(ys[j + 1]) + 2, max(0, int(xs[i]) - 1):int(xs[i + 1]) + 2].any()))
        the[n] = dict(o=[round(q, 3) for q in (x0, y0, W, H)], a=[x, y, w, h], n=[nx, ny], m=np.packbits(bit).tobytes().hex())
    im_ = Image.fromarray(A); im_.save(f"{ra}/{id_}_{v}.webp", quality=90, alpha_quality=96, method=5, exact=True); N.save(f"{ra}/{id_}_{v}_n.webp", quality=88, method=5)
    V = {k: x for k, x in V.items() if k not in ("the", "GOC")}; V["the"] = the; V["anh"] = [RONG, cao]; return v, V


def mau_ao(td):   # màu áo chiếm nhiều nhất ở góc 0: để cổng soi áo có chìm vào bối cảnh không
    p = np.array(Image.open(f"{td}/0_than.png").convert("RGBA")); p = p[p[..., 3] > 250][:, :3]; p = p[p.max(1) > 30]; k = (p // 12).astype(int) @ np.array([10000, 100, 1]); u, c = np.unique(k, return_counts=True)
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in p[k == u[c.argmax()]].mean(0))


def main():
    p = argparse.ArgumentParser(); p.add_argument("the"); p.add_argument("json"); p.add_argument("id"); p.add_argument("--ra", default="engine/nguoi25d/vai"); p.add_argument("--ten", default=""); p.add_argument("--them", default="{}"); a = p.parse_args()
    M = json.load(open(a.json, encoding="utf8")); os.makedirs(a.ra, exist_ok=True)
    with ThreadPoolExecutor(5) as ex: V = dict(ex.map(goc, [(a.the, M, v, a.ra, a.id) for v in M["views"]]))
    R = {k: M[k] for k in ("hs", "gu", "nghieng", "mieng", "vayxoe", "vai") if k in M}
    R = {"id": a.id, "ten": a.ten or a.id, "ao": mau_ao(a.the), **{"hs": 1, "gu": 0, "nghieng": 0, "mieng": "flat", "vayxoe": False, "vai": 16}, **R, **json.loads(a.them), "views": V}
    json.dump(R, open(f"{a.ra}/{a.id}.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    c = sum(os.path.getsize(f"{a.ra}/{f}") for f in os.listdir(a.ra) if f.split(".")[0] == a.id or f.startswith(a.id + "_") and f[len(a.id) + 1].isdigit())
    print(a.id, f"{c / 1e6:.2f} MB", {v: x["anh"][1] for v, x in V.items()})


if __name__ == "__main__": main()
