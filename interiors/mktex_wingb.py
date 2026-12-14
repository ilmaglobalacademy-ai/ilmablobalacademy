"""Textures for the Wing B classroom fronts: arched room signs, vertical ILMA plaques."""
import math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
GREEN = (14, 72, 38); GOLD = (222, 184, 92); CREAM = (250, 240, 214)
EMB = Image.open(os.path.join(T, 'emblem.png')).convert('RGB')
def book(d, cx, cy, s, col):
    for sx in (-1, 1):
        pts = [(cx, cy - 0.15 * s), (cx + sx * 0.5 * s, cy - 0.32 * s), (cx + sx * 0.52 * s, cy + 0.36 * s), (cx, cy + 0.48 * s)]
        d.polygon(pts, fill=col, outline=GOLD, width=max(3, int(s * 0.04)))
        for k in range(3):
            f = 0.05 + 0.1 * k
            d.line([(cx + sx * 0.1 * s, cy - (0.1 - f) * s), (cx + sx * 0.42 * s, cy - (0.25 - f) * s)], fill=col, width=max(2, int(s * 0.03))) if False else d.line([(cx + sx * 0.1 * s, cy - (0.1 - f) * s), (cx + sx * 0.42 * s, cy - (0.25 - f) * s)], fill=GREEN, width=max(2, int(s * 0.03)))
    d.line([(cx, cy - 0.15 * s), (cx, cy + 0.48 * s)], fill=GOLD, width=max(3, int(s * 0.05)))
def fit(d, txt, size, maxw):
    while True:
        f = ImageFont.truetype(SER, size)
        if d.textlength(txt, font=f) <= maxw or size < 20: return f
        size -= 4
# arched room sign: geometry is w x 2.55 ft; spring at 1.1 ft, crown at 2.55
def arch_sign(label, w, fn):
    PX = 130; Wp, Hp = int(w * PX), int(2.55 * PX)
    im = Image.new('RGB', (Wp, Hp), GREEN); d = ImageDraw.Draw(im)
    def arc(inset):
        pts = []
        for t in range(0, 121):
            a = math.pi * t / 120; u = 0.5 - (0.5 - inset / w) * math.cos(a)
            v = 1.1 + (2.55 - 1.1 - inset) * math.sin(a)
            pts.append((u * Wp, Hp - v * PX))
        return [(inset * PX, Hp - inset * PX)] + pts + [(Wp - inset * PX, Hp - inset * PX)]
    d.line(arc(0.16) + [arc(0.16)[0]], fill=GOLD, width=10)
    d.line(arc(0.28) + [arc(0.28)[0]], fill=(180, 140, 60), width=3)
    book(d, Wp / 2, Hp - 1.95 * PX, 0.9 * PX, CREAM)
    f = fit(d, label, int(0.78 * PX), Wp * 0.8)
    tw = d.textlength(label, font=f)
    sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).text((Wp / 2 - tw / 2 + 4, Hp - 1.12 * PX + 4), label, font=f, fill=200)
    im.paste((0, 25, 10), (0, 0), sh.filter(ImageFilter.GaussianBlur(4)))
    d.text((Wp / 2 - tw / 2, Hp - 1.12 * PX), label, font=f, fill=CREAM)
    im.save(os.path.join(T, fn))
# vertical plaque (rect part 2.2 x 3.4 ft)
def plaque(code, fn):
    PX = 200; Wp, Hp = int(2.2 * PX), int(3.4 * PX)
    im = Image.new('RGB', (Wp, Hp), GREEN); d = ImageDraw.Draw(im)
    d.rectangle([14, -20, Wp - 15, Hp - 15], outline=GOLD, width=9)
    e = EMB.resize((int(Wp * 0.55), int(Wp * 0.55 * EMB.height / EMB.width))); im.paste(e, (int(Wp / 2 - e.width / 2), 40))
    y = 60 + e.height
    for (t, s) in [('ILMA', 120), ('GLOBAL', 62), ('ACADEMY', 62)]:
        f = fit(d, t, s, Wp * 0.82); tw = d.textlength(t, font=f); d.text((Wp / 2 - tw / 2, y), t, font=f, fill=CREAM); y += s * 1.12
    d.line([(70, y + 12), (Wp - 70, y + 12)], fill=GOLD, width=4)
    f = fit(d, code, 96, Wp * 0.8); tw = d.textlength(code, font=f); d.text((Wp / 2 - tw / 2, y + 30), code, font=f, fill=CREAM)
    im.save(os.path.join(T, fn))
for c in ('B-101', 'B-102', 'B-103'):
    arch_sign('Classroom ' + c, 11.4, f'archsign_{c}.png'); plaque(c, f'plaque_{c}.png')
arch_sign("Founder & Chairman Office", 9.8, 'archsign_owner.png'); arch_sign("Teachers' Office", 9.8, 'archsign_teachers.png')
print('ok')
# --- v3: extra classrooms + guest room
for c in ('B-104', 'B-105'):
    arch_sign('Classroom ' + c, 11.4, f'archsign_{c}.png'); plaque(c, f'plaque_{c}.png')
arch_sign('Guest Room', 11.0, 'archsign_guest.png')
arch_sign("Founder & Chairman Office", 11.0, 'archsign_owner.png'); arch_sign("Teachers' Office", 11.0, 'archsign_teachers.png')
_s = Image.open(os.path.join(T, 'roomsign_owner.png')).convert('RGB'); _d = ImageDraw.Draw(_s)
_bg = _s.getpixel((320, 740))
_d.rectangle([40, 772, 600, 950], fill=_bg)
_f = ImageFont.truetype(SER, 64)
for (_t, _y) in [('Guest Room', 800)]:
    _w = _d.textlength(_t, font=_f); _d.text((320 - _w / 2, _y), _t, font=_f, fill=CREAM)
_s.save(os.path.join(T, 'roomsign_guest.png'))
print('ok v3')
