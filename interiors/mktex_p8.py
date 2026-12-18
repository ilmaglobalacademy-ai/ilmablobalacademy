"""Phase 8 textures: office screens + certificates, room signs, periodic table, lab safety, code screens, dining menu, exit / washroom signs.
Run with system python3 (PIL + raqm)."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex'); FD = os.path.join(HERE, 'fonts')
AM = os.path.join(FD, 'Amiri-Bold.ttf'); SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
GREEN = (14, 72, 44); DGREEN = (8, 50, 30); GOLD = (222, 180, 90); LGOLD = (250, 214, 130); CREAM = (248, 242, 228)
random.seed(8)
def F(s, f=FB): return ImageFont.truetype(f, s)
def ar(d, xy, s, size, fill=GOLD):
    d.text(xy, s, font=ImageFont.truetype(AM, size, layout_engine=ImageFont.Layout.RAQM), fill=fill, anchor='mm', direction='rtl', language='ar')
def emb(im, xy, w):
    e = Image.open(os.path.join(T, 'emblem.png')).convert('RGBA'); e.thumbnail((w, w)); im.paste(e, (int(xy[0] - e.width / 2), int(xy[1] - e.height / 2)), e)
def save(im, n): im.save(os.path.join(T, n)); print('saved', n, im.size)

# ---------------------------------------------------------------- 72 screens
def laptop():
    W, H = 800, 520; im = Image.new('RGB', (W, H), (244, 246, 248)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 64), fill=GREEN); emb(im, (40, 32), 50); d.text((80, 18), 'ILMA Teacher Portal', font=F(26), fill='white')
    d.text((W - 20, 22), 'Class VI-A  ·  Period 3', font=F(20, FR), fill=LGOLD, anchor='ra')
    d.text((30, 90), "Today's attendance", font=F(26), fill=(30, 40, 50))
    names = ['Aisha', 'Yusuf', 'Zayd', 'Maryam', 'Ibrahim', 'Fatima', 'Hamza', 'Khadija']
    for k, n in enumerate(names):
        y = 140 + k * 42; d.rectangle((30, y, 420, y + 34), fill='white', outline=(220, 224, 228)); d.text((46, y + 6), n, font=F(20, FR), fill=(40, 50, 60))
        ok = k != 5; d.rounded_rectangle((320, y + 5, 408, y + 29), 10, fill=(40, 160, 90) if ok else (220, 150, 40)); d.text((364, y + 17), 'Present' if ok else 'Late', font=F(15), fill='white', anchor='mm')
    d.text((460, 90), 'Lesson plan', font=F(26), fill=(30, 40, 50))
    for k, t in enumerate(['1. Recap: fractions', '2. Group activity', '3. Quiz on tablets', '4. Homework p. 58']):
        d.text((470, 145 + k * 50), t, font=F(22, FR), fill=(50, 60, 70))
    d.rounded_rectangle((470, 380, 760, 440), 14, fill=GREEN); d.text((615, 410), 'Start class', font=F(24), fill='white', anchor='mm')
    save(im, 'p8_laptop.png')
def dash(title, kind, name):
    W, H = 900, 520; im = Image.new('RGB', (W, H), (12, 28, 46)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 60), fill=(16, 50, 40)); emb(im, (36, 30), 46); d.text((72, 15), title, font=F(28), fill='white')
    d.text((W - 20, 20), 'concept dashboard', font=F(18, FR), fill=(150, 190, 170), anchor='ra')
    if kind == 'build':
        stages = [('Land & plan', 'Done'), ('Design (3D)', 'Done'), ('Fundraising', 'In progress'), ('Foundation', 'Planned'), ('Main building', 'Planned'), ('Masjid & dome', 'Planned')]
        cc = {'Done': (60, 190, 120), 'In progress': (230, 180, 80), 'Planned': (70, 90, 110)}
        for k, (s_, st) in enumerate(stages):
            y = 100 + k * 66; d.text((40, y), s_, font=F(26, FR), fill='white')
            d.rounded_rectangle((560, y, 820, y + 40), 18, fill=cc[st]); d.text((690, y + 20), st, font=F(22), fill=(30, 30, 30) if st == 'In progress' else 'white', anchor='mm')
    elif kind == 'time':
        days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']; subj = ['Quran', 'English', 'Maths', 'Science', 'Arabic', 'Computer', 'Islamic St.']
        cols = [(60, 150, 110), (70, 130, 200), (220, 160, 70), (150, 110, 200), (200, 90, 90), (60, 170, 190), (120, 160, 80)]
        for i, dname in enumerate(days):
            x = 60 + i * 168; d.text((x + 70, 90), dname, font=F(24), fill='white', anchor='mm')
            for j in range(6):
                k = (i * 2 + j * 3) % 7; y = 120 + j * 62; d.rounded_rectangle((x, y, x + 150, y + 54), 8, fill=cols[k]); d.text((x + 75, y + 27), subj[k], font=F(18), fill='white', anchor='mm')
    else:
        for k in range(12):
            h = [80, 120, 150, 140, 190, 210, 230, 220, 260, 290, 300, 330][k]; x = 60 + k * 66
            d.rectangle((x, 470 - h, x + 40, 470), fill=(60, 190, 130) if k % 4 else (230, 180, 80))
        d.text((60, 90), 'Website visitors (sample data)', font=F(24, FR), fill=(180, 210, 200))
    save(im, name)

# ---------------------------------------------------------------- 73 concept certificates
def cert(title, line1, line2, name):
    W, H = 1100, 800; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=16); d.rectangle((52, 52, W - 53, H - 53), outline=GREEN, width=5)
    for (x, y) in [(70, 70), (W - 70, 70), (70, H - 70), (W - 70, H - 70)]: d.regular_polygon((x, y, 26), 8, fill=GOLD)
    emb(im, (W / 2, 160), 150)
    d.text((W / 2, 285), title, font=F(60, SERIF), fill=GREEN, anchor='mm')
    d.text((W / 2, 380), line1, font=F(34, FR), fill=(60, 50, 40), anchor='mm'); d.text((W / 2, 440), line2, font=F(34, FR), fill=(60, 50, 40), anchor='mm')
    d.line((180, 620, 460, 620), fill=(80, 70, 60), width=3); d.line((640, 620, 920, 620), fill=(80, 70, 60), width=3)
    d.text((320, 650), 'Founder', font=F(24, FR), fill=(80, 70, 60), anchor='mm'); d.text((780, 650), 'ILMA Global Academy', font=F(24, FR), fill=(80, 70, 60), anchor='mm')
    d.text((W / 2, 715), 'concept visual', font=F(20, FR), fill=(150, 140, 120), anchor='mm')
    save(im, name)

# ---------------------------------------------------------------- room signs + Iqra poster
def sign(t1, t2, name):
    W, H = 1600, 400; im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im)
    d.rectangle((12, 12, W - 13, H - 13), outline=GOLD, width=10); emb(im, (170, H / 2), 250)
    d.text((W / 2 + 140, 160), t1, font=F(110, SERIF), fill=LGOLD, anchor='mm'); d.text((W / 2 + 140, 290), t2, font=F(54, FR), fill=CREAM, anchor='mm')
    save(im, name)
def iqra():
    W, H = 900, 1200; im = Image.new('RGB', (W, H), DGREEN); d = ImageDraw.Draw(im); d.rectangle((20, 20, W - 21, H - 21), outline=GOLD, width=12)
    ar(d, (W / 2, 330), 'اقْرَأْ بِاسْمِ رَبِّكَ', 110, LGOLD); ar(d, (W / 2, 500), 'الَّذِي خَلَقَ', 110, LGOLD)
    d.text((W / 2, 700), '"Read in the name of', font=F(46, SERIF), fill=CREAM, anchor='mm'); d.text((W / 2, 765), 'your Lord who created."', font=F(46, SERIF), fill=CREAM, anchor='mm')
    d.text((W / 2, 870), "Qur'an 96:1", font=F(38, FR), fill=GOLD, anchor='mm'); emb(im, (W / 2, 1030), 170)
    save(im, 'p8_iqra.png')

# ---------------------------------------------------------------- 75 periodic table + safety rules
EL = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe '
      'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr '
      'Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split()
def periodic():
    W, H = 1800, 1100; im = Image.new('RGB', (W, H), (250, 248, 240)); d = ImageDraw.Draw(im)
    d.text((W / 2, 60), 'PERIODIC TABLE OF THE ELEMENTS', font=F(56), fill=GREEN, anchor='mm')
    cw, ch, x0, y0 = 94, 104, 54, 120
    def pos(z):
        if z == 1: return 1, 1
        if z == 2: return 1, 18
        if z <= 10: return 2, (z - 2 if z <= 4 else z + 8)
        if z <= 18: return 3, (z - 10 if z <= 12 else z)
        if z <= 36: return 4, z - 18
        if z <= 54: return 5, z - 36
        if z in range(57, 72): return 9, z - 57 + 3
        if z in range(89, 104): return 10, z - 89 + 3
        p = 6 if z <= 86 else 7; base = 54 if p == 6 else 86; zz = z - base
        return p, (zz if zz <= 2 else zz - 14)
    def col(z):
        if z in (1, 6, 7, 8, 15, 16, 34): return (140, 200, 120)
        if z in (2, 10, 18, 36, 54, 86, 118): return (150, 190, 230)
        if z in (9, 17, 35, 53, 85, 117): return (190, 220, 120)
        if z in (3, 11, 19, 37, 55, 87): return (240, 150, 120)
        if z in (4, 12, 20, 38, 56, 88): return (250, 200, 120)
        if z in (5, 14, 32, 33, 51, 52): return (200, 200, 150)
        if 57 <= z <= 71: return (240, 180, 210)
        if 89 <= z <= 103: return (230, 160, 190)
        if z in (13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116): return (190, 190, 200)
        return (240, 220, 160)
    for z, s in enumerate(EL, 1):
        p, g = pos(z); x = x0 + (g - 1) * cw; y = y0 + (p - 1) * ch + (30 if p >= 9 else 0)
        d.rectangle((x, y, x + cw - 6, y + ch - 6), fill=col(z), outline=(90, 90, 90), width=2)
        d.text((x + 8, y + 6), str(z), font=F(18, FR), fill=(40, 40, 40)); d.text((x + cw / 2 - 3, y + ch / 2 + 6), s, font=F(38), fill=(20, 20, 30), anchor='mm')
    save(im, 'p8_periodic.png')
def safety():
    W, H = 900, 1200; im = Image.new('RGB', (W, H), (255, 252, 240)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 170), fill=(220, 160, 20)); d.text((W / 2, 85), 'LAB SAFETY RULES', font=F(70), fill=(30, 30, 30), anchor='mm')
    rules = ['Wear safety goggles', 'Tie back long hair', 'No food or drink', 'Read labels twice', 'Report every spill', 'Wash hands after work', 'Use flames only with a teacher']
    for k, r in enumerate(rules):
        y = 240 + k * 130; d.ellipse((60, y, 140, y + 80), fill=GREEN); d.text((100, y + 40), str(k + 1), font=F(44), fill='white', anchor='mm'); d.text((175, y + 40), r, font=F(48, FR), fill=(40, 40, 40), anchor='lm')
    save(im, 'p8_safety.png')

# ---------------------------------------------------------------- 76 computer lab screens + projector
def code():
    W, H = 800, 500; im = Image.new('RGB', (W, H), (30, 32, 38)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 34), fill=(45, 48, 56)); d.text((14, 6), 'lesson5.py — ILMA Code Lab', font=F(18, FR), fill=(200, 200, 210))
    lines = [('# Lesson 5: loops', (110, 160, 110)), ('names = ["Aisha", "Yusuf", "Zayd"]', (220, 220, 220)), ('', None), ('for name in names:', (200, 140, 220)),
             ('    print("Assalamu alaikum,", name)', (230, 200, 120)), ('', None), ('total = 0', (220, 220, 220)), ('for n in range(1, 11):', (200, 140, 220)),
             ('    total += n', (220, 220, 220)), ('print("Sum 1..10 =", total)', (230, 200, 120))]
    for k, (t, c) in enumerate(lines):
        d.text((14, 50 + k * 40), f'{k + 1:>2}', font=F(22, MONO), fill=(110, 110, 120))
        if c: d.text((60, 50 + k * 40), t, font=F(22, MONO), fill=c)
    save(im, 'p8_code.png')
    im = Image.new('RGB', (W, H), (245, 247, 250)); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 34), fill=(70, 110, 200)); d.text((14, 6), 'Block coding · Make the robot walk', font=F(18, FR), fill='white')
    blocks = [('when green flag clicked', (230, 180, 40)), ('repeat 10', (240, 160, 60)), ('   move 10 steps', (70, 120, 220)), ('   turn 15 degrees', (70, 120, 220)), ('say "Bismillah!"', (150, 90, 210))]
    for k, (t, c) in enumerate(blocks):
        d.rounded_rectangle((40 + (30 if t.startswith('   ') else 0), 70 + k * 70, 420, 120 + k * 70), 10, fill=c); d.text((60 + (30 if t.startswith('   ') else 0), 82 + k * 70), t.strip(), font=F(22), fill='white')
    d.rectangle((470, 70, 760, 400), fill='white', outline=(200, 200, 210), width=3); d.ellipse((580, 190, 660, 270), fill=(14, 120, 80)); d.rectangle((600, 270, 640, 340), fill=(14, 120, 80))
    save(im, 'p8_blocks.png')
    W, H = 1600, 900; im = Image.new('RGB', (W, H), (10, 40, 30)); d = ImageDraw.Draw(im); emb(im, (130, 110), 160)
    d.text((240, 70), 'Digital Skills & AI Center', font=F(64), fill=LGOLD); d.text((240, 150), 'Lesson 1 · What is Artificial Intelligence?', font=F(42, FR), fill=CREAM)
    for k, t in enumerate(['Computers learn from examples', 'AI helps doctors, farmers and teachers', 'We use technology with good manners (adab)', 'Project: build a tiny chatbot']):
        d.ellipse((120, 300 + k * 120, 150, 330 + k * 120), fill=GOLD); d.text((180, 292 + k * 120), t, font=F(46, FR), fill='white')
    save(im, 'p8_projector.png')

# ---------------------------------------------------------------- 77 dining: menu board + hadith
def menu():
    W, H = 1400, 1000; im = Image.new('RGB', (W, H), (24, 28, 26)); d = ImageDraw.Draw(im); d.rectangle((14, 14, W - 15, H - 15), outline=GOLD, width=12)
    d.text((W / 2, 90), "TODAY'S MENU", font=F(80), fill=LGOLD, anchor='mm'); d.text((W / 2, 165), '100% Halal  ·  Fresh  ·  Healthy', font=F(40, FR), fill=(170, 220, 180), anchor='mm')
    items = ['Vegetable pulao', 'Dal and roti', 'Chicken curry', 'Fresh salad', 'Seasonal fruit', 'Milk / water']
    for k, t in enumerate(items):
        y = 250 + k * 80; d.text((150, y), '•  ' + t, font=F(50, FR), fill='white')
    ar(d, (W / 2, 770), 'بِسْمِ اللَّهِ', 90, LGOLD)
    d.text((W / 2, 865), '"Mention the name of Allah, eat with your right hand,', font=F(30, FR), fill=CREAM, anchor='mm')
    d.text((W / 2, 910), 'and eat from what is nearer to you."  — Sahih al-Bukhari 5376', font=F(30, FR), fill=CREAM, anchor='mm')
    save(im, 'p8_menu.png')

# ---------------------------------------------------------------- 78/79 corridor: exit sign, washroom sign
def exit_sign():
    W, H = 800, 320; im = Image.new('RGB', (W, H), (10, 140, 70)); d = ImageDraw.Draw(im)
    d.rectangle((260, 40, 380, 280), fill='white'); d.rectangle((280, 60, 360, 280), fill=(10, 140, 70))           # door
    cx = 160; d.ellipse((cx - 24, 50, cx + 24, 98), fill='white')                                                     # running man
    for seg in [((cx, 100), (cx - 20, 180)), ((cx - 20, 180), (cx + 30, 240)), ((cx - 20, 180), (cx - 70, 260)), ((cx - 5, 125), (cx + 55, 140)), ((cx - 5, 125), (cx - 60, 150))]:
        d.line(seg, fill='white', width=22)
    d.polygon([(420, 160), (480, 110), (480, 140), (560, 140), (560, 180), (480, 180), (480, 210)], fill='white')
    d.text((685, 160), 'EXIT', font=F(88), fill='white', anchor='mm')
    save(im, 'p8_exit.png')
def washroom():
    W, H = 900, 500; im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im); d.rectangle((10, 10, W - 11, H - 11), outline=GOLD, width=8)
    for (cx, dress) in [(260, False), (640, True)]:
        d.ellipse((cx - 38, 60, cx + 38, 136), fill='white')
        if dress: d.polygon([(cx - 70, 300), (cx + 70, 300), (cx + 30, 150), (cx - 30, 150)], fill='white')
        else: d.rectangle((cx - 45, 150, cx + 45, 300), fill='white')
        d.rectangle((cx - 35, 300, cx - 10, 380), fill='white'); d.rectangle((cx + 10, 300, cx + 35, 380), fill='white')
    d.line((450, 60, 450, 380), fill=GOLD, width=6)
    d.text((W / 2, 440), 'WASHROOMS', font=F(54), fill=LGOLD, anchor='mm')
    save(im, 'p8_washroom.png')

laptop(); dash('Campus build progress', 'build', 'p8_dash_build.png'); dash('Weekly timetable', 'time', 'p8_dash_time.png'); dash('Visitors', 'visits', 'p8_dash_visits.png')
cert('Founding Vision 2026', 'ILMA Global Academy — an Islamic', 'English-medium school, Play to Class XII', 'p8_cert_vision.png')
cert('Student of the Month', 'Awarded for excellence in Qur\'an,', 'character and studies (sample)', 'p8_cert_student.png')
sign('Library', '& Research Center', 'p8_sign_library.png'); sign('Science Lab', '& Innovation', 'p8_sign_science.png')
sign('Computer Lab', 'Digital Skills & AI Center', 'p8_sign_computer.png'); sign('Dining Hall', '& Cafeteria', 'p8_sign_dining.png')
iqra(); periodic(); safety(); code(); menu(); exit_sign(); washroom()
print('ok')
