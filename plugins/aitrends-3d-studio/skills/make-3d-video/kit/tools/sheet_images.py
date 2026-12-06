"""tools/sheet_images.py — 4.4.0 one labelled sheet for a group of approvals (sets, props, motions, faces), so the user approves a whole
group in one message instead of one turn per item (me-doa-1: S1–S5, props and motions 4a–4d were approved one by one in a 300k+ context).

  python tools/sheet_images.py --out build/approve_sets.jpg  S1=build/stills/aoLang.png  "S2 sân quê=build/stills/sanQue.png" ...
  python tools/sheet_images.py --out build/approve_props.jpg --dir build/stills/props        every image in a folder, label = file name

Options: --cols 3 (default: 2 for ≤ 4 images, else 3), --w 640 (cell width). Numbers each cell (1, 2, 3 …) so the user can answer
"2 và 5 sửa: …, còn lại ổn". Ends with RESULT ok|fail.
"""
import argparse, glob, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); ap.add_argument("--dir"); ap.add_argument("--cols", type=int); ap.add_argument("--w", type=int, default=640)
ap.add_argument("items", nargs="*", help="label=path or path"); a = ap.parse_args()
items = []
for it in a.items:
    lab, _, p = it.rpartition("=") if "=" in it else ("", "", it)
    items.append((lab or os.path.splitext(os.path.basename(p))[0], p))
if a.dir:
    items += [(os.path.splitext(os.path.basename(p))[0], p) for p in sorted(glob.glob(os.path.join(a.dir, "*"))) if p.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
missing = [p for _, p in items if not os.path.exists(p)]
if not items or missing: print(f"RESULT fail sheet_images: {'missing ' + ', '.join(missing) if missing else 'no images'}"); sys.exit(1)
cols = a.cols or (2 if len(items) <= 4 else 3); W = a.w
font = next((ImageFont.truetype(f, 26) for f in ("C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/Library/Fonts/Arial Bold.ttf") if os.path.exists(f)), None) or ImageFont.load_default()
cells = []
for i, (lab, p) in enumerate(items, 1):
    im = Image.open(p).convert("RGB"); h = round(im.height * W / im.width); im = im.resize((W, h))
    c = Image.new("RGB", (W, h + 40), "#111"); c.paste(im, (0, 40)); ImageDraw.Draw(c).text((10, 6), f"{i}. {lab}", fill="#fff", font=font); cells.append(c)
rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
H = [max(c.height for c in r) for r in rows]; sheet = Image.new("RGB", (cols * W + (cols - 1) * 8, sum(H) + (len(H) - 1) * 8), "#000")
y = 0
for r, h in zip(rows, H):
    for j, c in enumerate(r): sheet.paste(c, (j * (W + 8), y))
    y += h + 8
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True); sheet.save(a.out, quality=88)
print(f"RESULT ok sheet_images: {a.out} ({len(items)} images, {cols} columns, {sheet.width}x{sheet.height})")
