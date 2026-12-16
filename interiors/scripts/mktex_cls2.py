"""Classroom v2 textures: smart screen (mosque wallpaper), arch lattice glow, window campus view, world map."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, random
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
GOLD = (226, 184, 96)
random.seed(7)

def grad(d, box, top, bot):
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0 - 1)
        d.line([(x0, y), (x1, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bot)))

def mosque(d, cx, base, s, body=(238, 226, 205), dome=(230, 186, 118), shade=(196, 150, 92)):
    """front view of a grand mosque: big dome on a drum, two side domes, four minarets, arched base"""
    W = 520 * s
    d.rectangle([cx - W / 2, base - 120 * s, cx + W / 2, base], fill=body)                 # base hall
    for k in range(11):                                                                       # arcade
        x = cx - W / 2 + 30 * s + k * (W - 60 * s) / 10
        d.rounded_rectangle([x - 11 * s, base - 95 * s, x + 11 * s, base - 20 * s], int(11 * s), fill=(150, 130, 110))
    d.rectangle([cx - 110 * s, base - 200 * s, cx + 110 * s, base - 110 * s], fill=body)  # drum
    for k in range(7):
        x = cx - 90 * s + k * 30 * s; d.rounded_rectangle([x - 7 * s, base - 185 * s, x + 7 * s, base - 130 * s], int(7 * s), fill=(160, 140, 115))
    d.ellipse([cx - 125 * s, base - 345 * s, cx + 125 * s, base - 120 * s], fill=dome)     # main dome
    d.chord([cx - 125 * s, base - 345 * s, cx + 125 * s, base - 120 * s], 90, 270, fill=shade)
    d.ellipse([cx - 95 * s, base - 345 * s, cx + 95 * s, base - 120 * s], fill=dome)
    d.rectangle([cx - 125 * s, base - 232 * s, cx + 125 * s, base - 195 * s], fill=body)
    d.line([(cx, base - 345 * s), (cx, base - 385 * s)], fill=GOLD, width=max(2, int(5 * s)))
    d.ellipse([cx - 8 * s, base - 395 * s, cx + 8 * s, base - 379 * s], fill=GOLD)
    for sx in (-1, 1):
        x = cx + sx * 190 * s                                                                 # side domes
        d.rectangle([x - 50 * s, base - 165 * s, x + 50 * s, base - 110 * s], fill=body)
        d.ellipse([x - 55 * s, base - 235 * s, x + 55 * s, base - 125 * s], fill=dome); d.rectangle([x - 55 * s, base - 170 * s, x + 55 * s, base - 150 * s], fill=body)
        for mx in (cx + sx * 300 * s, cx + sx * 255 * s * 0 + sx * 380 * s):              # minarets
            h = 470 * s if abs(mx - cx) > 350 * s else 420 * s
            d.rectangle([mx - 11 * s, base - h, mx + 11 * s, base], fill=body)
            for b in (0.45, 0.72): d.rectangle([mx - 17 * s, base - h * b - 8 * s, mx + 17 * s, base - h * b], fill=(220, 205, 180))
            d.polygon([(mx - 14 * s, base - h), (mx, base - h - 60 * s), (mx + 14 * s, base - h)], fill=dome)

# ---------------------------------------------------------------- smart screen
W, H = 1920, 1080
im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
grad(d, (0, 0, W, 760), (24, 58, 150), (150, 170, 222))
grad(d, (0, 620, W, 760), (150, 170, 222), (236, 196, 170))
for k in range(26):                                                                           # soft clouds
    x, y, r = random.randint(700, 1900), random.randint(80, 520), random.randint(40, 120)
    d.ellipse([x - r * 2, y - r * 0.5, x + r * 2, y + r * 0.5], fill=(180, 195, 235))
im = im.filter(ImageFilter.GaussianBlur(10)); d = ImageDraw.Draw(im)
mosque(d, 1450, 760, 1.25)
for k, (x, h) in enumerate([(720, 70), (800, 95), (1900, 80)]): d.rectangle([x, 760 - h, x + 60, 760], fill=(200, 190, 180))
# water + reflection
ref = im.crop((0, 260, W, 760)).transpose(Image.FLIP_TOP_BOTTOM).resize((W, 320))
ref = Image.blend(ref, Image.new('RGB', ref.size, (40, 80, 150)), 0.45).filter(ImageFilter.GaussianBlur(4))
im.paste(ref, (0, 760)); d = ImageDraw.Draw(im)
for k in range(60): y = 770 + k * 5; d.line([(0, y), (W, y)], fill=(70, 110, 175), width=1)
im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im)
# status bar + clock
for k, x in enumerate((40, 90)): d.rounded_rectangle([x, 30, x + 30, 60], 8, outline='white', width=3)
for k, x in enumerate((1700, 1760, 1820)): d.ellipse([x, 32, x + 26, 58], outline='white', width=3)
d.text((80, 110), '10:24', font=ImageFont.truetype(FB, 140), fill='white'); d.text((520, 190), 'AM', font=ImageFont.truetype(FB, 56), fill='white')
d.text((86, 275), 'Tue, Dec 14, 2026', font=ImageFont.truetype(FR, 44), fill='white')
apps = [('Whiteboard', (40, 130, 245), (90, 175, 255)), ('Classroom', (30, 160, 95), (80, 205, 130)), ('Files', (245, 150, 30), (255, 195, 80)),
        ('Apps', (140, 70, 220), (185, 120, 245)), ('Internet', (30, 130, 230), (90, 180, 250))]
for i, (n, c0, c1) in enumerate(apps):
    x, y = 300 + i * 205, 600
    tile = Image.new('RGB', (150, 150)); grad(ImageDraw.Draw(tile), (0, 0, 150, 150), c1, c0)
    mask = Image.new('L', (150, 150), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 149, 149], 34, fill=255)
    im.paste(tile, (x, y), mask); d = ImageDraw.Draw(im); cx, cy = x + 75, y + 75
    if i == 0: d.polygon([(cx - 35, cy + 35), (cx - 28, cy + 15), (cx + 22, cy - 35), (cx + 35, cy - 22), (cx - 15, cy + 28)], fill='white')
    if i == 1:
        for ox, r in ((-26, 15), (26, 15), (0, 19)): d.ellipse([cx + ox - r, cy - 30 - r * 0.2, cx + ox + r, cy - 30 + r * 1.8], fill='white')
        d.chord([cx - 50, cy + 2, cx + 50, cy + 70], 180, 360, fill='white')
    if i == 2: d.rounded_rectangle([cx - 42, cy - 28, cx + 42, cy + 34], 8, fill='white'); d.rounded_rectangle([cx - 42, cy - 38, cx - 5, cy - 20], 6, fill='white')
    if i == 3:
        for ox in (-22, 22):
            for oy in (-22, 22): d.rounded_rectangle([cx + ox - 17, cy + oy - 17, cx + ox + 17, cy + oy + 17], 6, fill='white')
    if i == 4:
        d.ellipse([cx - 42, cy - 42, cx + 42, cy + 42], outline='white', width=7); d.ellipse([cx - 18, cy - 42, cx + 18, cy + 42], outline='white', width=6)
        d.line([(cx - 42, cy), (cx + 42, cy)], fill='white', width=6)
    f = ImageFont.truetype(FB, 30); w = d.textlength(n, font=f); d.text((cx - w / 2 + 2, y + 167), n, font=f, fill=(20, 30, 60)); d.text((cx - w / 2, y + 165), n, font=f, fill='white')
for k in range(5): d.ellipse([60 + k * 34, 1020, 76 + k * 34, 1036], fill=(255, 255, 255) if k == 0 else (190, 200, 230))
d.rounded_rectangle([880, 1030, 1040, 1038], 4, fill=(230, 235, 250))
im.save('tex/screen2.png')

# ---------------------------------------------------------------- arch lattice: gold arabesque on a warm glowing panel
S = 128
tile = Image.new('RGB', (S, S), (250, 196, 110)); d = ImageDraw.Draw(tile)
grad(d, (0, 0, S, S), (255, 214, 140), (240, 170, 80))
c = S / 2
def star(d, cx, cy, R, r, w, col):
    pts = []
    for k in range(16):
        a = math.pi / 8 * k; rr = R if k % 2 == 0 else r; pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.line(pts + [pts[0]], fill=col, width=w)
gc = (150, 105, 35)
for (x, y) in [(0, 0), (S, 0), (0, S), (S, S), (c, c)]:
    star(d, x, y, 40, 28, 7, gc); d.ellipse([x - 12, y - 12, x + 12, y + 12], outline=gc, width=5)
for (x, y) in [(c, 0), (0, c), (S, c), (c, S)]:
    d.polygon([(x, y - 22), (x + 22, y), (x, y + 22), (x - 22, y)], outline=gc, width=6)
d.line([(0, 0), (S, S)], fill=gc, width=4); d.line([(S, 0), (0, S)], fill=gc, width=4)
big = Image.new('RGB', (S * 4, S * 8))
for i in range(4):
    for j in range(8): big.paste(tile, (i * S, j * S))
big.filter(ImageFilter.GaussianBlur(0.8)).save('tex/arch_lattice.png')

# ceiling disc: round gold arabesque medallion
D = 1024; im = Image.new('RGB', (D, D), (20, 70, 48)); d = ImageDraw.Draw(im); c = D / 2
for R in range(500, 0, -6): d.ellipse([c - R, c - R, c + R, c + R], fill=(int(30 + 40 * (1 - R / 500)), int(80 + 30 * (1 - R / 500)), 55))
for ring, n, R, r in [(440, 24, 40, 26), (320, 16, 52, 34), (190, 10, 56, 38)]:
    for k in range(n):
        a = 2 * math.pi * k / n; star(d, c + ring * math.cos(a), c + ring * math.sin(a), R, r, 9, GOLD)
    d.ellipse([c - ring, c - ring, c + ring, c + ring], outline=GOLD, width=8)
star(d, c, c, 120, 80, 12, GOLD); d.ellipse([c - 40, c - 40, c + 40, c + 40], fill=GOLD)
d.ellipse([8, 8, D - 8, D - 8], outline=GOLD, width=18)
im.save('tex/ceiling_medallion.png')

# ---------------------------------------------------------------- window view: campus garden and the main building
W, H = 2048, 900
im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
grad(d, (0, 0, W, 640), (95, 160, 230), (205, 228, 245))
for k in range(18):
    x, y, r = random.randint(0, W), random.randint(40, 300), random.randint(30, 80)
    for j in range(4): d.ellipse([x + j * r * 0.6 - r, y - r * 0.5, x + j * r * 0.6 + r, y + r * 0.5], fill=(245, 248, 252))
im = im.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(im)
mosque(d, 1300, 600, 0.75, body=(242, 236, 222), dome=(40, 120, 100), shade=(25, 90, 75))
d.rectangle([150, 430, 900, 600], fill=(240, 233, 218))                                       # school wing
for r in range(2):
    for k in range(12): d.rounded_rectangle([175 + k * 60, 455 + r * 70, 205 + k * 60, 505 + r * 70], 12, fill=(70, 130, 115))
d.rectangle([0, 600, W, H], fill=(95, 165, 70))
for k in range(9):                                                                             # trees + palms
    x = 60 + k * 240 + random.randint(-40, 40); r = random.randint(50, 80)
    d.rectangle([x - 6, 520, x + 6, 640], fill=(110, 85, 60)); d.ellipse([x - r, 470 - r * 0.6, x + r, 560], fill=(45, 120, 50))
for k in range(30):
    x = random.randint(0, W); y = random.randint(650, 880); c0 = random.choice([(235, 110, 150), (250, 245, 240), (240, 190, 70)])
    d.ellipse([x - 30, y - 10, x + 30, y + 10], fill=c0)
d.rectangle([0, 700, W, 730], fill=(215, 200, 180))
im.filter(ImageFilter.GaussianBlur(2)).save('tex/outside2.png')

# ---------------------------------------------------------------- world map: gold continents on deep green
W, H = 1200, 700
im = Image.new('RGB', (W, H), (14, 66, 44)); d = ImageDraw.Draw(im)
def P(pts): return [((lon + 180) / 360 * (W - 80) + 40, (90 - lat) / 180 * (H - 60) + 30) for lon, lat in pts]
CONT = [
    [(-168, 66), (-140, 70), (-95, 74), (-80, 68), (-60, 60), (-55, 50), (-66, 44), (-75, 35), (-81, 25), (-97, 26), (-97, 18), (-87, 14), (-80, 8), (-92, 15), (-105, 20), (-117, 32), (-124, 42), (-125, 50), (-135, 58), (-150, 60), (-165, 60)],
    [(-80, 10), (-70, 12), (-50, 0), (-35, -7), (-40, -22), (-48, -28), (-58, -38), (-65, -55), (-72, -50), (-73, -35), (-71, -18), (-80, -5)],
    [(-10, 36), (-17, 15), (-15, 10), (-8, 5), (8, 4), (10, -2), (13, -15), (20, -35), (30, -32), (40, -15), (40, -5), (51, 11), (43, 12), (34, 28), (25, 32), (10, 37)],
    [(-10, 36), (-9, 44), (-2, 44), (-5, 48), (5, 52), (8, 58), (5, 62), (15, 70), (30, 71), (60, 70), (90, 76), (140, 72), (180, 68), (160, 60), (140, 55), (135, 40), (122, 40), (120, 30), (108, 20), (105, 10), (100, 2), (95, 15), (80, 8), (72, 20), (60, 25), (55, 25), (43, 13), (35, 30), (27, 37), (12, 45), (3, 42)],
    [(114, -22), (122, -18), (130, -12), (137, -12), (142, -10), (146, -18), (153, -26), (150, -37), (141, -38), (131, -32), (115, -34), (113, -26)],
    [(-50, 60), (-25, 70), (-20, 80), (-45, 82), (-60, 78), (-55, 68)],
]
for c in CONT: d.polygon(P(c), fill=(222, 178, 84))
d.rectangle([10, 10, W - 10, H - 10], outline=GOLD, width=10)
im.filter(ImageFilter.GaussianBlur(1.5)).save('tex/worldmap2.png')
print('ok')
