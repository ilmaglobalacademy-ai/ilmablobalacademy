"""Phase 16 textures: campus Medical Centre. Run with system python3 (PIL + raqm)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(HERE, 'mktex_p8.py')).read()
exec(_s[:_s.index('# ---------------------------------------------------------------- 72 screens')])
_i = _s.index('def sign('); exec(_s[_i:_s.index('def iqra(')])

sign('Medical Centre', 'Health  ·  Care  ·  First Aid', 'p8_sign_medical.png')

# hadith poster: Sahih al-Bukhari 5678
W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
ar(d, (W / 2, 250), 'مَا أَنْزَلَ اللَّهُ دَاءً', 88, LGOLD); ar(d, (W / 2, 390), 'إِلَّا أَنْزَلَ لَهُ شِفَاءً', 88, LGOLD)
for i, t in enumerate(['"Allah has not sent down', 'any disease except that', 'He has also sent down', 'its cure."']):
    d.text((W / 2, 580 + i * 64), t, font=F(46, SERIF), fill=CREAM, anchor='mm')
d.text((W / 2, 870), 'Sahih al-Bukhari 5678', font=F(38, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1040), 150)
save(im, 'p16_hadith.png')

# eye chart
W, H = 600, 1200; im = Image.new('RGB', (W, H), (252, 252, 248)); d = ImageDraw.Draw(im); d.rectangle((6, 6, W - 7, H - 7), outline=(40, 40, 40), width=6)
rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D', 'D E F P O T E C']
y = 120
for k, r in enumerate(rows):
    s = int(150 * 0.72 ** k) + 14; d.text((W / 2, y), r, font=F(s, FB), fill=(10, 10, 10), anchor='mm'); y += s + 40
    d.line((40, y - 22, 120, y - 22), fill=(200, 30, 30), width=3) if k == 5 else None
save(im, 'p16_eyechart.png')

# healthy habits poster
W, H = 900, 1200; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W, 190), fill=GREEN); d.rectangle((0, 190, W, 200), fill=GOLD); d.text((W / 2, 98), 'Healthy Habits', font=F(70, SERIF), fill=LGOLD, anchor='mm')
for i, (ic, t) in enumerate([((40, 120, 200), 'Wash hands with soap'), ((60, 160, 220), 'Drink plenty of water'), ((230, 140, 40), 'Eat fruit and vegetables'),
                             ((40, 150, 80), 'Play and exercise daily'), ((120, 90, 200), 'Sleep early, wake for Fajr'), ((220, 60, 60), 'Brush your teeth twice')]):
    y = 290 + i * 145; d.ellipse((70, y - 48, 166, y + 48), fill=ic); d.text((118, y), str(i + 1), font=F(52, FB), fill='white', anchor='mm')
    d.text((210, y), t, font=F(46, FR), fill=(50, 45, 35), anchor='lm')
d.rectangle((0, H - 90, W, H), fill=GREEN); d.text((W / 2, H - 45), 'ILMA Medical Centre', font=F(34, FR), fill=CREAM, anchor='mm')
save(im, 'p16_habits.png')

def label(t, name):
    W, H = 1200, 300; im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im); d.rectangle((8, 8, W - 9, H - 9), outline=GOLD, width=10)
    d.text((W / 2, H / 2), t, font=F(110, FB), fill=LGOLD, anchor='mm'); save(im, name)
label('RECEPTION', 'p16_lbl_reception.png'); label('PHARMACY', 'p16_lbl_pharmacy.png'); label("DOCTOR'S ROOM", 'p16_lbl_doctor.png')

# BP / vitals monitor screen (4:3)
W, H = 800, 600; im = Image.new('RGB', (W, H), (8, 14, 18)); d = ImageDraw.Draw(im)
for x in range(0, W, 4):
    import math
    y = 150 + int(50 * math.sin(x / 9.0) * (1 if (x // 60) % 4 == 0 else 0.15)); d.point((x, y), fill=(60, 230, 120)); d.point((x, y + 1), fill=(60, 230, 120))
d.text((40, 300), 'BP', font=F(40, FB), fill=(240, 240, 240)); d.text((40, 350), '110/70', font=F(96, MONO), fill=(255, 210, 90))
d.text((480, 300), 'PULSE', font=F(40, FB), fill=(240, 240, 240)); d.text((480, 350), '78', font=F(96, MONO), fill=(90, 230, 140))
d.text((W / 2, H - 40), 'concept visual', font=F(24, FR), fill=(130, 150, 140), anchor='mm')
save(im, 'p16_vitals.png')
