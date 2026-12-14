"""Textures for the ILMA campus mosque interior (central dome). Run with system python3 (PIL + raqm)."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex'); F = os.path.join(HERE, 'fonts')
AM = os.path.join(F, 'Amiri-Bold.ttf'); SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'
GREEN = (10, 72, 40); DGREEN = (5, 48, 26); GOLD = (226, 178, 84); LGOLD = (250, 214, 130); CREAM = (246, 240, 226)
random.seed(4)

def ar(d, xy, s, size, fill=GOLD, font=AM, anchor='mm'):
    d.text(xy, s, font=ImageFont.truetype(font, size, layout_engine=ImageFont.Layout.RAQM), fill=fill, anchor=anchor, direction='rtl', language='ar')
def star(d, cx, cy, r1, r2, n, **kw):
    pts = []
    for k in range(2 * n):
        r = r1 if k % 2 == 0 else r2; a = math.pi * k / n - math.pi / 2
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d.polygon(pts, **kw)

# ---- dome interior, top-down (planar projection): green ribbed dome, gold rosette, Allah medallion
S = 2048; c = S / 2; im = Image.new('RGB', (S, S), DGREEN); d = ImageDraw.Draw(im)
for r in range(int(c), 0, -2):                     # radial shading: lighter towards the crown
    t = 1 - r / c; col = tuple(int(DGREEN[i] + (GREEN[i] + 25 - DGREEN[i]) * t) for i in range(3)); d.ellipse((c - r, c - r, c + r, c + r), fill=col)
N = 32
for k in range(N):                                  # tile seams (rings) + ribs
    a = 2 * math.pi * k / N
    d.line((c + 120 * math.cos(a), c + 120 * math.sin(a), c + c * math.cos(a), c + c * math.sin(a)), fill=GOLD, width=7)
for r in range(260, int(c), 70): d.ellipse((c - r, c - r, c + r, c + r), outline=(30, 95, 55), width=4)
for k in range(N):                                  # small glints between ribs
    a = 2 * math.pi * (k + 0.5) / N
    for r in range(300, int(c) - 60, 140): x, y = c + r * math.cos(a), c + r * math.sin(a); d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=LGOLD)
for k in range(16):                                 # lobed gold ornaments near the rim
    a = 2 * math.pi * (k + 0.5) / 16; x, y = c + 0.82 * c * math.cos(a), c + 0.82 * c * math.sin(a)
    d.ellipse((x - 46, y - 46, x + 46, y + 46), outline=GOLD, width=8); star(d, x, y, 40, 18, 8, fill=GOLD)
for (rr, n, w) in [(620, 16, 0), (540, 12, 0)]:     # big rosette around the medallion
    star(d, c, c, rr, rr * 0.55, n, outline=GOLD, width=10)
for k in range(16):
    a = 2 * math.pi * k / 16
    for rr in (360, 470): x, y = c + rr * math.cos(a), c + rr * math.sin(a); star(d, x, y, 46, 20, 8, fill=GOLD)
d.ellipse((c - 300, c - 300, c + 300, c + 300), fill=GOLD); d.ellipse((c - 270, c - 270, c + 270, c + 270), fill=GREEN)
d.ellipse((c - 250, c - 250, c + 250, c + 250), outline=GOLD, width=6)
ar(d, (c, c + 20), 'الله', 300, LGOLD)
im.save(os.path.join(T, 'dome_inner.png'))

# ---- Allah medallion (round) for the mihrab top
S = 1024; im = Image.new('RGB', (S, S), GREEN); d = ImageDraw.Draw(im)
d.rectangle((0, 0, S, S), fill=GREEN); d.rectangle((18, 18, S - 18, S - 18), outline=GOLD, width=22); ar(d, (S / 2, S / 2 + 40), 'الله', 520, LGOLD)
im.save(os.path.join(T, 'allah_panel.png'))

# ---- Muhammad panel and ILMA mosque panel (portrait, arch drawn in Blender)
W, H = 768, 1024
im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im); d.rectangle((24, 24, W - 24, H - 24), outline=GOLD, width=14)
ar(d, (W / 2, H / 2 + 40), 'مُحَمَّد', 300, LGOLD); ar(d, (W / 2, H / 2 + 260), 'صلى الله عليه وسلم', 56, GOLD)
im.save(os.path.join(T, 'muhammad_panel.png'))
im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im); d.rectangle((24, 24, W - 24, H - 24), outline=GOLD, width=14)
em = Image.open(os.path.join(T, 'emblem.png')).convert('RGBA'); em.thumbnail((300, 300)); im.paste(em, (int(W / 2 - em.width / 2), 170), em)
y = 520
for (t, sz) in [('ILMA', 120), ('GLOBAL', 92), ('ACADEMY', 92), ('MOSQUE', 76)]:
    d.text((W / 2, y), t, font=ImageFont.truetype(SERIF, sz), fill=LGOLD, anchor='mm'); y += sz * 1.22
im.save(os.path.join(T, 'ilma_mosque_panel.png'))

# ---- calligraphy band (repeats around the drum)
W, H = 4096, 256; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im)
d.rectangle((0, 10, W, 22), fill=GOLD); d.rectangle((0, H - 22, W, H - 10), fill=GOLD)
seg = W / 4
for k in range(4):
    ar(d, (seg * k + seg / 2, H / 2 + 14), 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 118, LGOLD)
    star(d, seg * k, H / 2, 46, 20, 8, fill=GOLD)
im.save(os.path.join(T, 'calli_band.png'))

# ---- stained glass for drum + tall windows (arched shape cut in Blender)
W, H = 512, 1024; im = Image.new('RGB', (W, H), (230, 236, 230)); d = ImageDraw.Draw(im)
for y in range(0, H, 128):
    for x in range(0, W, 128):
        d.rectangle((x, y, x + 128, y + 128), fill=random.choice([(214, 232, 220), (235, 240, 226), (200, 222, 214), (238, 226, 190)]))
        star(d, x + 64, y + 64, 58, 26, 8, fill=random.choice([(40, 120, 80), (220, 180, 90), (70, 150, 110)]), outline=GOLD)
        d.ellipse((x + 50, y + 50, x + 78, y + 78), fill=(250, 238, 200))
for x in range(0, W + 1, 128): d.line((x, 0, x, H), fill=(60, 50, 30), width=8)
for y in range(0, H + 1, 128): d.line((0, y, W, y), fill=(60, 50, 30), width=8)
im.save(os.path.join(T, 'stained_glass.png'))

# ---- prayer carpet: one saff row (tiles along x): green with gold mihrab-arch outlines
W, H = 1024, 256; im = Image.new('RGB', (W, H), (12, 80, 50)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W, 14), fill=(232, 210, 150)); d.rectangle((0, H - 14, W, H), fill=(232, 210, 150))
for k in range(4):
    x0 = k * 256 + 16; x1 = x0 + 224; xm = (x0 + x1) / 2
    pts = [(x0, H - 30)] + [(x0 + (xm - x0) * (1 - math.cos(math.pi / 2 * t / 10)), H - 30 - 140 * math.sin(math.pi / 2 * t / 10)) for t in range(11)]
    pts = [(x0, H - 30), (x0, 90)] + [(xm - (xm - x0) * math.cos(math.pi / 2 * t / 10), 90 - 60 * math.sin(math.pi / 2 * t / 10)) for t in range(11)]
    pts += [(2 * xm - px, py) for (px, py) in reversed(pts)]
    d.line(pts + [pts[0]], fill=(222, 190, 110), width=8)
    d.line([(x0 + 14, H - 30), (x0 + 14, 98)], fill=(20, 100, 62), width=6); d.line([(x1 - 14, H - 30), (x1 - 14, 98)], fill=(20, 100, 62), width=6)
im = im.filter(ImageFilter.GaussianBlur(0.8))
im.save(os.path.join(T, 'carpet_saff.png'))

# ---- green+gold vertical arabesque panel (flanking the mihrab)
W, H = 256, 1024; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im)
d.rectangle((8, 8, W - 8, H - 8), outline=GOLD, width=10)
for y in range(80, H - 40, 120):
    star(d, W / 2, y, 70, 30, 8, outline=GOLD, width=6); d.ellipse((W / 2 - 18, y - 18, W / 2 + 18, y + 18), fill=GOLD)
    d.line((W / 2, y + 70, W / 2, y + 50 + 70), fill=GOLD, width=4)
im.save(os.path.join(T, 'arabesque_panel.png'))
print('ok')
