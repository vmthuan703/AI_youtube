"""4.9 turn360_sheet.py — cut the --turn360 stills into a reusable 2D 360° set per role.

  python tools/turn360_sheet.py --stills <project>/build/turn360_render/build/stills_turn360 --roles TEO,MOM_QUE --out <project>/build/turn360

Each role: 15 PNG tiles (12 views + 3 face close-ups) (512², auto-cropped around the figure, the padding continues the background) + one <ROLE>_360.jpg sheet.
Called by `node render.mjs --project P --turn360 ...`; run it by hand only to re-cut.
"""
import argparse, glob, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops

VIEWS = ['00_truoc', '01_45', '02_nghieng_90', '03_135', '04_sau_180', '05_225', '06_nghieng_270', '07_315',
         '08_cao_nhin_xuong', '09_tu_tren_xuong', '10_thap_nhin_len', '11_nam', '12_can_so', '13_can_khoc', '14_can_gian']
LABELS = ['Trước 0°', '45°', 'Nghiêng 90°', '135°', 'Sau 180°', '225°', 'Nghiêng 270°', '315°', 'Cao nhìn xuống', 'Từ trên xuống', 'Thấp nhìn lên', 'Nằm', 'Cận: sợ', 'Cận: khóc', 'Cận: giận']


def font(bold, size):
    for f in (['C:/Windows/Fonts/segoeuib.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else
              ['C:/Windows/Fonts/segoeui.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']):
        if os.path.exists(f): return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def tile(path, close=False):
    im = Image.open(path).convert('RGB'); W, H = im.size; y0, y1 = round(H * 68 / 1080), round(H * 1012 / 1080)   # inside the cine bars
    im = im.crop((0, y0, W, y1)); W, H = im.size
    if close: return im.crop(((W - H) // 2, 0, (W + H) // 2, H)).resize((512, 512), Image.LANCZOS)   # face close-ups: the framed centre, no auto-crop
    g = im.convert('L'); m = Image.eval(g, lambda v: 255 if v < 90 else 0); s = im.convert('HSV').split()[1].point(lambda v: 255 if v > 70 else 0)
    x0, yA, x1, yB = ImageChops.lighter(m, s).getbbox() or (0, 0, W, H); p = round(40 * W / 1920)
    x0, yA, x1, yB = max(0, x0 - p), max(0, yA - p), min(W, x1 + p), min(H, yB + p)
    S = max(x1 - x0, yB - yA); cx, cy = (x0 + x1) // 2, (yA + yB) // 2; box = (cx - S // 2, cy - S // 2, cx - S // 2 + S, cy - S // 2 + S)
    cr = im.crop((max(0, box[0]), max(0, box[1]), min(W, box[2]), min(H, box[3])))
    t = Image.new('RGB', (S, S), cr.resize((1, 1), Image.BOX).getpixel((0, 0))); ox, oy = max(0, -box[0]), max(0, -box[1]); t.paste(cr, (ox, oy))
    if oy > 0: t.paste(cr.crop((0, 0, cr.width, 1)).resize((cr.width, oy)), (ox, 0))
    if oy + cr.height < S: t.paste(cr.crop((0, cr.height - 1, cr.width, cr.height)).resize((cr.width, S - oy - cr.height)), (ox, oy + cr.height))
    return t.resize((512, 512), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--roles', required=True); ap.add_argument('--out', required=True)
    a = ap.parse_args(); roles = a.roles.split(',')
    k = lambda f: float(os.path.basename(f).split('s_')[0])
    fs = sorted([f for f in glob.glob(os.path.join(a.stills, '*.jpeg')) + glob.glob(os.path.join(a.stills, '*.png')) if 's_' in os.path.basename(f)], key=k)
    if len(fs) < 15 * len(roles): print(f'need {15 * len(roles)} stills, found {len(fs)}'); sys.exit(1)
    F, Fb = font(False, 22), font(True, 34)
    for r, key in enumerate(roles):
        d = os.path.join(a.out, key); os.makedirs(d, exist_ok=True); tiles = []
        for i in range(15):
            t = tile(fs[r * 15 + i], close=i > 11); t.save(os.path.join(d, f'{key}_{VIEWS[i]}.png')); tiles.append(t)
        sh = Image.new('RGB', (4 * 400, 60 + 4 * 430), (236, 238, 244)); dr = ImageDraw.Draw(sh); dr.text((20, 10), f'{key} — bộ ảnh 360°', font=Fb, fill=(20, 20, 40))
        for i, t in enumerate(tiles):
            x, y = (i % 4) * 400, 60 + (i // 4) * 430; sh.paste(t.resize((400, 400)), (x, y)); dr.text((x + 10, y + 402), LABELS[i], font=F, fill=(40, 40, 60))
        sh.save(os.path.join(a.out, f'{key}_360.jpg'), quality=88)
        print(f'{key}: 15 views -> {d}')


if __name__ == '__main__':
    main()
