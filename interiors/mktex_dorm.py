"""Textures for the hostel dormitory (concept): logo wall, quilt, pillow, runner carpet."""
import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex')
LOGO = '/home/user/ilmaglobalacademy/assets/logo-full.png'
INTER_B = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; INTER_M = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
SER = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
for f in ('/usr/share/fonts/truetype/playfair/PlayfairDisplay-Bold.ttf',):
    if os.path.exists(f): SER = f
random.seed(7)
logo = Image.open(LOGO).convert('RGBA')
top = logo.crop((0, 0, 640, 530))                     # emblem + ILMA + GLOBAL ACADEMY

# 1) logo wall: the school logo on the warm white wall, with the motto underneath
WALL = (244, 240, 233)
W, H = 1600, 1200
im = Image.new('RGB', (W, H), WALL)
g = Image.new('L', (W, H), 0); dg = ImageDraw.Draw(g)
for r in range(700, 0, -10): dg.ellipse([W / 2 - r * 1.2, 520 - r, W / 2 + r * 1.2, 520 + r], fill=int(22 * (1 - r / 700)))
im = Image.composite(Image.new('RGB', (W, H), (255, 250, 238)), im, g.filter(ImageFilter.GaussianBlur(40)))
lg = top.resize((int(640 * 1.62), int(530 * 1.62)), Image.LANCZOS)
sh = Image.new('RGBA', lg.size, (0, 0, 0, 0)); sh.putalpha(lg.split()[3].point(lambda a: a * 0.22))
im.paste((90, 80, 60), (int((W - lg.width) / 2) + 8, 30 + 14), sh.split()[3].filter(ImageFilter.GaussianBlur(10)))
im.paste(lg, (int((W - lg.width) / 2), 30), lg)
d = ImageDraw.Draw(im)
f = ImageFont.truetype(INTER_M, 64); t = 'Learn  \u00b7  Grow  \u00b7  Achieve'
w = d.textlength(t, font=f); d.text(((W - w) / 2, 940), t, font=f, fill=(14, 72, 40))
d.line([(W / 2 - 330, 1050), (W / 2 + 330, 1050)], fill=(200, 158, 70), width=5)
im.save(os.path.join(T, 'dorm_logo.png'))

# 2) quilted comforter: deep green with a diamond quilting pattern
S = 1024
q = Image.new('RGB', (S, S), (16, 98, 50)); px = q.load()
for y in range(S):
    for x in range(S):
        u, v = (x + y) % 128, (x - y) % 128
        a = min(u, 128 - u, v, 128 - v) / 64.0          # 0 on the stitch lines, 1 in the puff
        k = 0.62 + 0.38 * math.sin(a * math.pi / 2) ** 0.7 + random.uniform(-0.03, 0.03)
        px[x, y] = (int(20 * k), int(118 * k), int(60 * k))
d = ImageDraw.Draw(q)
for o in range(-S, 2 * S, 128):
    for t0 in range(0, 2 * S, 14):
        d.line([(o + t0, t0), (o + t0 + 6, t0 + 6)], fill=(70, 160, 100), width=2)
        d.line([(o - t0 + S, t0), (o - t0 + S - 6, t0 + 6)], fill=(70, 160, 100), width=2)
q = q.filter(ImageFilter.GaussianBlur(0.8)); q.save(os.path.join(T, 'dorm_quilt.png'))

# 3) pillow: white cotton with the ILMA emblem and name
P = Image.new('RGB', (768, 480), (248, 247, 243)); d = ImageDraw.Draw(P)
for i in range(0, 768, 3): d.line([(i, 0), (i, 480)], fill=(240, 239, 234))
em = logo.crop((150, 0, 490, 328)).resize((200, 193), Image.LANCZOS); P.paste(em, (284, 70), em)
f = ImageFont.truetype(SER, 44); t = 'ILMA GLOBAL ACADEMY'; w = d.textlength(t, font=f); d.text(((768 - w) / 2, 300), t, font=f, fill=(14, 80, 42))
f = ImageFont.truetype(INTER_M, 24); t = 'Learn \u00b7 Grow \u00b7 Achieve'; w = d.textlength(t, font=f); d.text(((768 - w) / 2, 362), t, font=f, fill=(170, 130, 50))
m = Image.new('L', P.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 767, 479], 60, fill=255)
v = Image.new('L', P.size, 0); dv = ImageDraw.Draw(v)
for r in range(0, 120, 4): dv.rounded_rectangle([r, r, 767 - r, 479 - r], 60, outline=int(60 * (1 - r / 120)), width=4)
P = Image.composite(Image.new('RGB', P.size, (205, 203, 196)), P, v.filter(ImageFilter.GaussianBlur(12)))
P.save(os.path.join(T, 'dorm_pillow.png'))

# 4) runner carpet: green pile with the emblem and name woven in white
RW, RH = 640, 5300
R = Image.new('RGB', (RW, RH)); px = R.load()
for y in range(RH):
    for x in range(RW):
        n = random.uniform(-1, 1)
        px[x, y] = (int(14 + 5 * n), int(104 + 12 * n), int(52 + 6 * n))
R = R.filter(ImageFilter.GaussianBlur(0.6)); d = ImageDraw.Draw(R)
d.rectangle([22, 22, RW - 23, RH - 23], outline=(36, 140, 76), width=8)
em = logo.crop((150, 0, 490, 328)).convert('RGBA')
lum = em.convert('L'); a = ImageChops.multiply(em.split()[3], lum.point(lambda p: int(255 * min(1, 0.25 + p / 200))))
white = Image.new('RGB', em.size, (236, 240, 232)); white.putalpha(a.point(lambda p: int(p * 0.92)))
white = white.resize((300, 289), Image.LANCZOS)
for (cy, flip) in ((1250, False), (RH - 900, False)):
    lay = Image.new('RGBA', (RW, 820), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    lay.paste(white, ((RW - 300) // 2, 40), white)
    f = ImageFont.truetype(SER, 150); t = 'ILMA'; w = dl.textlength(t, font=f); dl.text(((RW - w) / 2, 370), t, font=f, fill=(236, 240, 232, 235))
    f = ImageFont.truetype(SER, 46); t = 'GLOBAL ACADEMY'; w = dl.textlength(t, font=f); dl.text(((RW - w) / 2, 560), t, font=f, fill=(236, 240, 232, 235))
    if flip: lay = lay.rotate(180)
    R.paste(lay, (0, cy - 410), lay)
R.save(os.path.join(T, 'dorm_runner.png'))
print('ok')
