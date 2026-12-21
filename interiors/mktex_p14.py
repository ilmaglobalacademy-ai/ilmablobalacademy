"""Phase 14 textures: 2nd floor Admin Office / Exam Office. Run with system python3 (PIL + raqm)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(HERE, 'mktex_p8.py')).read()
exec(_s[:_s.index('# ---------------------------------------------------------------- 72 screens')])
_i = _s.index('def sign('); exec(_s[_i:_s.index('def iqra(')])

sign('Admin Office', 'Admissions  ·  Accounts  ·  Records', 'p8_sign_admin.png')
sign('Exam Office', 'Examinations  ·  Results', 'p8_sign_exam.png')

def verse(arabic, lines, ref, name, size=96):
    W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
    for i, t in enumerate(arabic): ar(d, (W / 2, 260 + i * 140 - (len(arabic) - 1) * 50), t, size, LGOLD)
    for i, t in enumerate(lines): d.text((W / 2, 560 + i * 64), t, font=F(44, SERIF), fill=CREAM, anchor='mm')
    d.text((W / 2, 600 + len(lines) * 64 + 30), ref, font=F(38, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1050), 150)
    save(im, name)
verse(['إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا', 'الْأَمَانَاتِ إِلَىٰ أَهْلِهَا'], ['"Indeed, Allah commands you', 'to render trusts to', 'whom they are due."'], "Qur'an 4:58", 'p14_amanah.png', 62)
verse(['مَنْ غَشَّنَا فَلَيْسَ مِنَّا'], ['"Whoever cheats us', 'is not one of us."'], 'Sahih Muslim 101', 'p14_honesty.png', 92)

def label(t, name, bg=GREEN, fg=LGOLD):
    W, H = 1200, 300; im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im); d.rectangle((8, 8, W - 9, H - 9), outline=GOLD, width=10)
    d.text((W / 2, H / 2), t, font=F(110, FB), fill=fg, anchor='mm'); save(im, name)
label('ADMISSIONS', 'p14_lbl_admission.png'); label('FEE COUNTER', 'p14_lbl_fee.png'); label('ENQUIRY', 'p14_lbl_enquiry.png')
label('STAFF ONLY', 'p14_staffonly.png', CREAM, GREEN); label('CONFIDENTIAL', 'p14_confidential.png', (150, 20, 20), (255, 240, 230))

# token display (16:9)
W, H = 1280, 720; im = Image.new('RGB', (W, H), (6, 30, 20)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W, 130), fill=GREEN); d.text((W / 2, 65), 'NOW SERVING', font=F(70, FB), fill=LGOLD, anchor='mm')
for i, (tok, ctr) in enumerate([('A-012', 'Admissions'), ('F-031', 'Fee Counter'), ('E-007', 'Enquiry')]):
    y = 230 + i * 165; d.rounded_rectangle((60, y - 65, W - 60, y + 65), 18, fill=(12, 58, 38))
    d.text((120, y), tok, font=F(96, MONO), fill=(255, 210, 90), anchor='lm'); d.text((W - 120, y), ctr, font=F(64, FR), fill=CREAM, anchor='rm')
d.text((W / 2, H - 30), 'concept visual', font=F(24, FR), fill=(150, 190, 170), anchor='mm')
save(im, 'p14_token.png')

# admissions poster (portrait)
W, H = 900, 1200; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
d.rectangle((0, 0, W, 420), fill=GREEN); emb(im, (W / 2, 150), 210)
d.text((W / 2, 320), 'ADMISSIONS', font=F(86, SERIF), fill=LGOLD, anchor='mm')
for i, t in enumerate(['Play Group to Class XII', 'English medium', 'Islamic values', "Boys' & girls' hostel", 'Smart classrooms']):
    d.text((W / 2, 520 + i * 92), t, font=F(48, FR if i else FB), fill=GREEN if i == 0 else (60, 50, 35), anchor='mm')
d.rectangle((0, H - 130, W, H), fill=GREEN); d.text((W / 2, H - 65), 'Ask at the Admissions counter', font=F(40, FR), fill=CREAM, anchor='mm')
save(im, 'p14_admissions.png')

# exam schedule board (landscape 2:1)
W, H = 1600, 800; im = Image.new('RGB', (W, H), (150, 110, 70)); d = ImageDraw.Draw(im)
for k in range(0, W, 4): d.line((k, 0, k, H), fill=(140 + (k * 5) % 18, 102 + (k * 3) % 10, 64))
d.rectangle((0, 0, W - 1, H - 1), outline=(70, 45, 22), width=26)
d.rectangle((60, 50, W - 60, 140), fill=GREEN); d.text((W / 2, 95), 'TERM EXAM SCHEDULE', font=F(56, FB), fill=LGOLD, anchor='mm')
cols = ['Day', 'Primary', 'Middle', 'Secondary']; rows = [('Day 1', 'English', 'English', 'English'), ('Day 2', 'Maths', 'Maths', 'Physics'), ('Day 3', 'Science', 'Science', 'Chemistry'),
        ('Day 4', 'Islamic Studies', 'Islamic Studies', 'Biology'), ('Day 5', 'Arabic', 'Social Science', 'Maths')]
x0 = 90; cw = (W - 180) / 4
d.rectangle((x0, 170, W - 90, 740), fill=(250, 248, 240))
for j, c in enumerate(cols): d.text((x0 + cw * j + cw / 2, 205), c, font=F(38, FB), fill=GREEN, anchor='mm')
for i, r in enumerate(rows):
    y = 270 + i * 90; d.line((x0, y - 40, W - 90, y - 40), fill=(200, 190, 170), width=2)
    for j, c in enumerate(r): d.text((x0 + cw * j + cw / 2, y + 5), c, font=F(34, FB if j == 0 else FR), fill=(60, 50, 35), anchor='mm')
d.text((W / 2, 715), 'concept schedule', font=F(26, FR), fill=(140, 120, 90), anchor='mm')
save(im, 'p14_schedule.png')

# results notice board (landscape 2:1) with pinned sheets
W, H = 1600, 800; im = Image.new('RGB', (W, H), (150, 110, 70)); d = ImageDraw.Draw(im)
for k in range(0, W, 4): d.line((k, 0, k, H), fill=(140 + (k * 5) % 18, 102 + (k * 3) % 10, 64))
d.rectangle((0, 0, W - 1, H - 1), outline=(70, 45, 22), width=26)
d.rectangle((60, 50, W - 60, 140), fill=GREEN); d.text((W / 2, 95), 'RESULTS & NOTICES', font=F(56, FB), fill=LGOLD, anchor='mm')
for i, t in enumerate(['Class Toppers', 'Merit List', 'Re-test Notice', 'Report Card Day', 'Hifz Progress', 'Exam Rules']):
    x = 110 + (i % 3) * 480; y = 180 + (i // 3) * 290; c = [(250, 248, 240), (235, 245, 235), (255, 245, 215)][i % 3]
    d.rectangle((x, y, x + 420, y + 260), fill=c); d.text((x + 210, y + 40), t, font=F(36, FB), fill=GREEN, anchor='mm')
    for k in range(6): d.line((x + 40, y + 90 + k * 26, x + 380 - (k % 3) * 40, y + 90 + k * 26), fill=(150, 140, 120), width=5)
    d.ellipse((x + 200, y - 10, x + 220, y + 10), fill=(200, 30, 30))
save(im, 'p14_results.png')
