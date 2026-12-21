"""Phase 12 textures: hostel common room / prayer room / study hall. Run with system python3 (PIL + raqm)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(HERE, 'mktex_p8.py')).read()
exec(_s[:_s.index('# ---------------------------------------------------------------- 72 screens')])
_i = _s.index('def sign('); exec(_s[_i:_s.index('def iqra(')])

sign('Common Room', 'Relax  ·  Play  ·  Connect', 'p8_sign_common.png')
sign('Prayer Room', 'Musalla  ·  Hostel', 'p8_sign_prayer.png')
sign('Study Hall', 'Silent Study Zone', 'p8_sign_study.png')

# TV screen (16:9)
W, H = 1280, 720; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im)
for y in range(H):
    t = y / H; d.line((0, y, W, y), fill=(int(10 + 20 * t), int(60 + 40 * (1 - t)), int(40 + 20 * t)))
d.rectangle((30, 30, W - 31, H - 31), outline=GOLD, width=6); emb(im, (W / 2, 220), 230)
d.text((W / 2, 420), 'ILMA Hostel', font=F(92, SERIF), fill=LGOLD, anchor='mm')
d.text((W / 2, 520), 'Common Room  ·  Family Time', font=F(44, FR), fill=CREAM, anchor='mm')
d.text((W / 2, 640), 'concept visual', font=F(24, FR), fill=(170, 200, 180), anchor='mm')
save(im, 'p12_tv.png')

# carrom board top (square)
S = 1024; im = Image.new('RGB', (S, S), (222, 190, 140)); d = ImageDraw.Draw(im)
for k in range(0, S, 6): d.line((k, 0, k, S), fill=(214 + (k * 7) % 12, 182 + (k * 5) % 10, 130))
d.rectangle((0, 0, S - 1, S - 1), outline=(40, 22, 10), width=70)
for (x, y) in [(110, 110), (S - 110, 110), (110, S - 110), (S - 110, S - 110)]: d.ellipse((x - 42, y - 42, x + 42, y + 42), fill=(15, 12, 10))
for k in range(4):
    for off in (210, 240):
        if k == 0: d.line((210, S - off, S - 210, S - off), fill=(30, 20, 10), width=4)
        if k == 1: d.line((210, off, S - 210, off), fill=(30, 20, 10), width=4)
        if k == 2: d.line((off, 210, off, S - 210), fill=(30, 20, 10), width=4)
        if k == 3: d.line((S - off, 210, S - off, S - 210), fill=(30, 20, 10), width=4)
for (x, y) in [(225, 225), (S - 225, 225), (225, S - 225), (S - 225, S - 225)]: pass
d.ellipse((S / 2 - 110, S / 2 - 110, S / 2 + 110, S / 2 + 110), outline=(170, 20, 20), width=6)
d.ellipse((S / 2 - 20, S / 2 - 20, S / 2 + 20, S / 2 + 20), fill=(170, 20, 20))
for (x, y, dx, dy) in [(150, 150, 1, 1), (S - 150, 150, -1, 1), (150, S - 150, 1, -1), (S - 150, S - 150, -1, -1)]:
    d.line((x, y, x + dx * 170, y + dy * 170), fill=(30, 20, 10), width=4)
save(im, 'p12_carrom.png')

# table tennis top (9 x 5 ft -> 1440 x 800)
W, H = 1440, 800; im = Image.new('RGB', (W, H), (18, 70, 120)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W - 1, H - 1), outline=(250, 250, 250), width=14); d.line((0, H / 2, W, H / 2), fill=(250, 250, 250), width=5)
save(im, 'p12_tt.png')

# study hall hadith poster (Sunan Ibn Majah 224)
W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
ar(d, (W / 2, 300), 'طَلَبُ الْعِلْمِ فَرِيضَةٌ', 104, LGOLD); ar(d, (W / 2, 450), 'عَلَى كُلِّ مُسْلِمٍ', 104, LGOLD)
for i, t in enumerate(['"Seeking knowledge is an', 'obligation upon', 'every Muslim."']):
    d.text((W / 2, 640 + i * 66), t, font=F(48, SERIF), fill=CREAM, anchor='mm')
d.text((W / 2, 880), 'Sunan Ibn Majah 224', font=F(38, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1040), 160)
save(im, 'p12_hadith.png')

# prayer room ayah poster (Qur'an 20:14)
W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
ar(d, (W / 2, 360), 'وَأَقِمِ الصَّلَاةَ لِذِكْرِي', 100, LGOLD)
for i, t in enumerate(['"...and establish prayer', 'for My remembrance."']):
    d.text((W / 2, 600 + i * 70), t, font=F(50, SERIF), fill=CREAM, anchor='mm')
d.text((W / 2, 800), "Qur'an 20:14", font=F(40, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1010), 170)
save(im, 'p12_ayah.png')

# small signs
def small(t1, t2, name):
    W, H = 1200, 400; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    d.rectangle((10, 10, W - 11, H - 11), outline=GREEN, width=14)
    d.text((W / 2, 150), t1, font=F(86, FB), fill=GREEN, anchor='mm'); d.text((W / 2, 270), t2, font=F(50, FR), fill=(90, 70, 40), anchor='mm')
    save(im, name)
small('PLEASE REMOVE SHOES', 'Keep the prayer area clean', 'p12_shoes.png')
small('SILENCE PLEASE', 'Study in progress', 'p12_quiet.png')
