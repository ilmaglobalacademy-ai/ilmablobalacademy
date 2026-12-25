"""Science lab (reference look) textures."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math, random
T = '/tmp/claude-0/s/246383619282/school/classroom/tex/'
EMB = Image.open('/home/user/ilmaglobalacademy/assets/tour/tex/chest_emblem.png').convert('RGBA')
IB = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; IX = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
IS = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'; IM = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
F = lambda p, s: ImageFont.truetype(p, s)
G1, G2 = (24, 96, 52), (14, 70, 38)

def grad(w, h, top, bot):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / (h - 1); d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return im
def put_emblem(im, cx, cy, w):
    e = EMB.resize((w, int(w * EMB.height / EMB.width)), Image.LANCZOS)
    glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); g = e.split()[3].point(lambda a: int(a * 0.55))
    sh = Image.new('RGBA', e.size, (255, 230, 160, 0)); sh.putalpha(g); glow.paste(sh, (cx - e.width // 2, cy - e.height // 2), sh)
    glow = glow.filter(ImageFilter.GaussianBlur(w * 0.04)); base = im.convert('RGBA'); base.alpha_composite(glow)
    base.alpha_composite(e, (cx - e.width // 2, cy - e.height // 2)); return base.convert('RGB')

# 1. feature panel: 18 ft x 13 ft, deep green with a soft centre glow; the emblem sits above the 3D lettering
W, H = 2048, 1480
im = grad(W, H, (26, 104, 56), (12, 66, 36))
glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).ellipse([W * 0.2, H * 0.02, W * 0.8, H * 0.55], fill=70); glow = glow.filter(ImageFilter.GaussianBlur(180))
im = Image.composite(Image.new('RGB', (W, H), (60, 150, 90)), im, glow)
im = put_emblem(im, W // 2, int(H * (1 - 11.55 / 13)), 300)
im.save(T + 'sl_feature.png')

# 2. ceiling oval: green with the emblem
W, H = 1024, 820
im = grad(W, H, (22, 98, 52), (16, 80, 42)); im = put_emblem(im, W // 2, H // 2 + 10, 470); im.save(T + 'sl_ceil.png')

# 3. TV: glowing atom on a dark blue science dashboard
W, H = 1600, 900
im = grad(W, H, (6, 22, 58), (4, 12, 34)); d = ImageDraw.Draw(im)
for x in range(0, W, 40): d.line([(x, 0), (x, H)], fill=(12, 36, 80))
for y in range(0, H, 40): d.line([(0, y), (W, y)], fill=(12, 36, 80))
lay = Image.new('RGB', (W, H), 0); ld = ImageDraw.Draw(lay); cx, cy = W // 2, H // 2 + 10
def ell(dr, a, rx, ry, col, wd):
    pts = []
    for k in range(181):
        t = 2 * math.pi * k / 180; x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)))
    dr.line(pts, fill=col, width=wd)
for a in (0, math.pi / 3, -math.pi / 3): ell(ld, a, 300, 105, (80, 190, 255), 14)
ld.ellipse([cx - 55, cy - 55, cx + 55, cy + 55], fill=(150, 230, 255))
for a, t in ((0, 0.6), (math.pi / 3, 2.2), (-math.pi / 3, 4.1)):
    x, y = 300 * math.cos(t), 105 * math.sin(t); px, py = cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)
    ld.ellipse([px - 20, py - 20, px + 20, py + 20], fill=(200, 245, 255))
im = Image.blend(im, Image.composite(lay, im, lay.convert('L')), 1.0)
blur = lay.filter(ImageFilter.GaussianBlur(26)); im = Image.fromarray(__import__('numpy').clip(__import__('numpy').asarray(im, 'int16') + __import__('numpy').asarray(blur, 'int16') * 0.9, 0, 255).astype('uint8'))
d = ImageDraw.Draw(im); c = (90, 170, 235); f = F(IS, 26)
d.text((60, 50), 'ILMA SCIENCE  ·  ATOMIC STRUCTURE', font=F(IB, 34), fill=(170, 220, 255))
for i in range(6): d.rounded_rectangle([60, 150 + i * 60, 60 + random.randint(140, 300), 172 + i * 60], 6, fill=(30, 80, 150))
d.rounded_rectangle([40, 120, 380, 540], 14, outline=c, width=3)
d.rounded_rectangle([1220, 120, 1560, 420], 14, outline=c, width=3); d.text((1245, 140), 'Electron shells', font=f, fill=(170, 220, 255))
for k in range(3): d.ellipse([1300 + k * 0, 200 - k * 0, 1480, 380], outline=(60, 140, 220), width=2)
pts = [(1240 + i * 10, 640 - 60 * math.sin(i / 4) - i * 2) for i in range(32)]; d.rounded_rectangle([1220, 470, 1560, 760], 14, outline=c, width=3); d.line(pts, fill=(110, 230, 160), width=4)
d.rounded_rectangle([40, 590, 380, 820], 14, outline=c, width=3); d.text((65, 610), 'Proton  +', font=f, fill=(255, 180, 150)); d.text((65, 660), 'Neutron  0', font=f, fill=(200, 210, 230)); d.text((65, 710), 'Electron  −', font=f, fill=(150, 220, 255))
im.save(T + 'sl_screen.png')

# 4. posters
def poster(fn, draw):
    W, H = 900, 1200; im = Image.new('RGB', (W, H), (250, 251, 249)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 26], fill=G1); d.rectangle([0, H - 26, W, H], fill=G1); draw(im, d, W, H); im.save(T + fn)
def stem(im, d, W, H):
    d.text((70, 90), 'STEM', font=F(IX, 200), fill=G2)
    for i, (w, ic) in enumerate([('Science', 'atom'), ('Technology', 'chip'), ('Engineering', 'gear'), ('Mathematics', 'pi')]):
        y = 420 + i * 175; d.text((70, y), w, font=F(IB, 82), fill=(30, 40, 38))
    # small line icons
    cx, cy = 690, 1020
    for a in (0, 60, 120):
        bb = [cx - 110, cy - 40, cx + 110, cy + 40]; ic = Image.new('RGBA', (240, 240), (0, 0, 0, 0)); idr = ImageDraw.Draw(ic); idr.ellipse([10, 80, 230, 160], outline=G1 + (255,), width=8)
        ic = ic.rotate(a, resample=Image.BICUBIC); im.paste(ic, (cx - 120, cy - 120), ic)
    d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=G1)
def think(im, d, W, H):
    for i, w in enumerate(['Think', 'Discover', 'Create']): d.text((70, 110 + i * 175), w, font=F(IX, 128), fill=G2)
    # flask icon
    cx, top = W // 2, 720
    d.line([(cx - 50, top), (cx - 50, top + 140), (cx - 190, top + 380), (cx + 190, top + 380), (cx + 50, top + 140), (cx + 50, top)], fill=G1, width=14, joint='curve')
    d.line([(cx - 80, top), (cx + 80, top)], fill=G1, width=14)
    d.polygon([(cx - 120, top + 270), (cx + 120, top + 270), (cx + 180, top + 372), (cx - 180, top + 372)], fill=(90, 180, 120))
    for (x, y, r) in [(cx - 30, top + 230, 16), (cx + 20, top + 190, 11), (cx + 5, top + 150, 8)]: d.ellipse([x - r, y - r, x + r, y + r], outline=G1, width=5)
    for (x, y) in [(140, 860), (760, 820), (180, 1050), (720, 1060)]:
        d.ellipse([x - 22, y - 22, x + 22, y + 22], outline=(120, 170, 140), width=6); d.line([(x + 18, y - 18), (x + 50, y - 50)], fill=(120, 170, 140), width=6); d.ellipse([x + 42, y - 72, x + 78, y - 36], outline=(120, 170, 140), width=6)
poster('sl_stem.png', stem); poster('sl_think.png', think)
print('ok')
