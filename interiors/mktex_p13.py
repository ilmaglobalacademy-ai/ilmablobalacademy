"""Phase 13 textures: hostel warden office / laundry room / sick bay. Run with system python3 (PIL + raqm)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(HERE, 'mktex_p8.py')).read()
exec(_s[:_s.index('# ---------------------------------------------------------------- 72 screens')])
_i = _s.index('def sign('); exec(_s[_i:_s.index('def iqra(')])

sign('Warden Office', 'Hostel Care  ·  Safety', 'p8_sign_warden.png')
sign('Laundry Room', 'Wash  ·  Dry  ·  Fold', 'p8_sign_laundry.png')
sign('Sick Bay', 'Care  ·  Rest  ·  Recover', 'p8_sign_sickbay.png')

def portrait(title, lines, name, foot='ILMA Hostel'):
    W, H = 900, 1200; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 190), fill=GREEN); d.rectangle((0, 190, W, 200), fill=GOLD)
    d.text((W / 2, 98), title, font=F(64, SERIF), fill=LGOLD, anchor='mm')
    y = 270
    for (a, b) in lines:
        if a: d.text((70, y), a, font=F(38, FB), fill=GREEN, anchor='lm')
        d.text((300 if a else 70, y), b, font=F(36, FR), fill=(60, 50, 35), anchor='lm'); y += 98
        d.line((60, y - 49, W - 60, y - 49), fill=(220, 208, 180), width=2)
    d.rectangle((0, H - 90, W, H), fill=GREEN); d.text((W / 2, H - 45), foot, font=F(32, FR), fill=CREAM, anchor='mm')
    save(im, name)

portrait('Daily Routine', [('Fajr', 'Salah & Qur\'an'), ('Morning', 'Breakfast'), ('School', 'Classes'), ('Zuhr', 'Salah & lunch'),
                           ('Asr', 'Salah & sports'), ('Maghrib', 'Salah & study'), ('Night', 'Dinner'), ('Isha', 'Salah & lights out'), ('', 'concept timetable')], 'p13_routine.png')
portrait('Hostel Rules', [('1', 'Pray salah on time'), ('2', 'Respect everyone'), ('3', 'Keep rooms clean'), ('4', 'Silence in study hours'),
                          ('5', 'Sign out before leaving'), ('6', 'Lights out on time'), ('7', 'Tell the warden if unwell'), ('8', 'Help each other')], 'p13_rules.png')

# CCTV monitor wall (16:9)
W, H = 1600, 900; im = Image.new('RGB', (W, H), (6, 10, 12)); d = ImageDraw.Draw(im)
cams = ['3F CORRIDOR', '4F CORRIDOR', 'LIFT LOBBY', 'STAIRS', 'COMMON ROOM', 'HOSTEL ENTRANCE']
for k, c in enumerate(cams):
    x0 = 20 + (k % 3) * 527; y0 = 20 + (k // 3) * 440; x1 = x0 + 507; y1 = y0 + 420
    for yy in range(y0, y1): d.line((x0, yy, x1, yy), fill=(28 + (yy - y0) // 12, 44 + (yy - y0) // 10, 40 + (yy - y0) // 14))
    cx = (x0 + x1) / 2; vy = y0 + 170
    for t in (-1, 1):
        d.line((cx + t * 40, vy, cx + t * 260, y1), fill=(120, 140, 130), width=3); d.line((cx + t * 40, vy, cx + t * 260, y0), fill=(90, 105, 100), width=2)
    d.rectangle((cx - 40, vy - 60, cx + 40, vy + 60), outline=(150, 170, 160), width=3)
    for j in range(1, 4): d.line((cx - 40 - j * 55, vy - 60 - j * 30, cx - 40 - j * 55, vy + 60 + j * 70), fill=(80, 95, 90), width=2); d.line((cx + 40 + j * 55, vy - 60 - j * 30, cx + 40 + j * 55, vy + 60 + j * 70), fill=(80, 95, 90), width=2)
    d.rectangle((x0, y0, x0 + 300, y0 + 40), fill=(0, 0, 0)); d.text((x0 + 12, y0 + 20), 'CAM %d  %s' % (k + 1, c), font=F(22, MONO), fill=(220, 230, 220), anchor='lm')
    d.ellipse((x1 - 36, y0 + 12, x1 - 18, y0 + 30), fill=(220, 30, 30)); d.text((x1 - 44, y0 + 21), 'REC', font=F(20, MONO), fill=(230, 230, 230), anchor='rm')
    d.rectangle((x0, y0, x1, y1), outline=(60, 70, 70), width=3)
save(im, 'p13_cctv.png')

# key board (landscape 3:2)
W, H = 1200, 800; im = Image.new('RGB', (W, H), (120, 82, 46)); d = ImageDraw.Draw(im)
for k in range(0, W, 5): d.line((k, 0, k, H), fill=(112 + (k * 7) % 14, 76 + (k * 3) % 9, 42))
d.rectangle((0, 0, W - 1, H - 1), outline=(70, 45, 22), width=24); d.text((W / 2, 70), 'ROOM KEYS', font=F(54, FB), fill=CREAM, anchor='mm')
for r in range(3):
    for c in range(5):
        x = 160 + c * 220; y = 200 + r * 200
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=(200, 190, 170)); d.line((x, y, x, y + 70), fill=(200, 190, 170), width=4)
        d.rounded_rectangle((x - 38, y + 70, x + 38, y + 130), 10, fill=(15, 80, 45) if (r + c) % 2 else (200, 160, 70))
        d.text((x, y + 100), '%d0%d' % (3 + r, c + 1) if r < 2 else ('SPARE', 'STORE', 'LAUNDRY', 'COMMON', 'STUDY')[c], font=F(24 if r < 2 else 15, FB), fill=CREAM, anchor='mm')
save(im, 'p13_keys.png')

# name plate
W, H = 800, 200; im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im); d.rectangle((6, 6, W - 7, H - 7), outline=GOLD, width=8)
d.text((W / 2, H / 2), 'HOSTEL WARDEN', font=F(70, SERIF), fill=LGOLD, anchor='mm'); save(im, 'p13_nameplate.png')

# laundry hadith poster: Sahih Muslim 223
W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
ar(d, (W / 2, 360), 'الطُّهُورُ شَطْرُ الْإِيمَانِ', 104, LGOLD)
for i, t in enumerate(['"Purity is', 'half of faith."']):
    d.text((W / 2, 600 + i * 72), t, font=F(56, SERIF), fill=CREAM, anchor='mm')
d.text((W / 2, 810), 'Sahih Muslim 223', font=F(40, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1010), 170)
save(im, 'p13_purity.png')

# sick bay dua poster: Sahih al-Bukhari 5743
W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
for i, t in enumerate(['أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ', 'اشْفِ أَنْتَ الشَّافِي', 'لَا شِفَاءَ إِلَّا شِفَاؤُكَ', 'شِفَاءً لَا يُغَادِرُ سَقَمًا']):
    ar(d, (W / 2, 150 + i * 105), t, 60, LGOLD)
for i, t in enumerate(['"Remove the harm, O Lord of', 'mankind, and heal, for You are', 'the Healer. There is no healing', 'but Your healing, a healing that', 'leaves no illness."']):
    d.text((W / 2, 640 + i * 56), t, font=F(38, SERIF), fill=CREAM, anchor='mm')
d.text((W / 2, 945), 'Sahih al-Bukhari 5743', font=F(36, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1070), 140)
save(im, 'p13_dua.png')

# first aid box front
S = 600; im = Image.new('RGB', (S, S), (20, 120, 60)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, S - 1, S - 1), outline=(10, 80, 40), width=20); d.rectangle((S / 2 - 50, 120, S / 2 + 50, 400), fill='white'); d.rectangle((160, 210, 440, 310), fill='white')
d.text((S / 2, 490), 'FIRST AID', font=F(62, FB), fill='white', anchor='mm'); save(im, 'p13_firstaid.png')

def small(t1, t2, name):
    W, H = 1200, 400; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    d.rectangle((10, 10, W - 11, H - 11), outline=GREEN, width=14)
    d.text((W / 2, 150), t1, font=F(80, FB), fill=GREEN, anchor='mm'); d.text((W / 2, 270), t2, font=F(48, FR), fill=(90, 70, 40), anchor='mm')
    save(im, name)
small('QUIET PLEASE', 'Students resting', 'p13_rest.png')
small('VISITORS SIGN IN', 'Parents & guardians welcome', 'p13_signin.png')
