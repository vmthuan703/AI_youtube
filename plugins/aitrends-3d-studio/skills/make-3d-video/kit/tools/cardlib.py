"""tools/cardlib.py — big outlined text cards (transparent 1080x1920 PNG) for Shorts: hook line and end question (used by make_short.py).
Nunito 900 from node_modules/@fontsource/nunito (vietnamese + latin-ext + latin subsets, picked glyph by glyph)."""
import os
from PIL import Image, ImageDraw, ImageFont
FONT_DIR = None


def set_root(root):
    global FONT_DIR, FC
    FONT_DIR = os.path.join(root, "node_modules", "@fontsource", "nunito", "files"); FC = {}


FC = {}
SUBS = ["vietnamese", "latin-ext", "latin"]


def _fonts(sz):
    out = []
    for s in SUBS:
        f = ImageFont.truetype(os.path.join(FONT_DIR, f"nunito-{s}-900-normal.woff2"), sz); out.append((f, bytes(f.getmask(""))))
    return out


def F(sz):
    if sz not in FC: FC[sz] = _fonts(sz)
    return FC[sz]


def pick(ch, sz):
    if ch == " ": return F(sz)[-1][0]
    for f, nd in F(sz):
        if bytes(f.getmask(ch)) != nd: return f
    return F(sz)[-1][0]


def width(t, sz): return sum(pick(c, sz).getlength(c) for c in t)


def line(d, t, y, sz, fill, stroke=14):
    while width(t, sz) > 990: sz -= 4
    x = 540 - width(t, sz) / 2
    for c in t:
        f = pick(c, sz); d.text((x, y), c, font=f, fill=fill, stroke_width=stroke, stroke_fill=(10, 8, 6, 255)); x += f.getlength(c)


def card(path, lines):
    """lines = [(text, y, size, (r,g,b,a))]"""
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for t, y, sz, col in lines: line(d, t, y, sz, col)
    im.save(path)
