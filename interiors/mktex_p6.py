"""Phase 6 classroom textures: floor tile, desk wood, lesson whiteboard, tablet lesson, notice board,
charts, student art, curtain fabric, globe."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import math, random, os
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex')
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
AR = os.path.join(HERE, 'fonts', 'Amiri-Bold.ttf')
def F(s, b=True): return ImageFont.truetype(FB if b else FR, s)
random.seed(61)

def noise(w, h, scale, amp, seed):
    r = random.Random(seed)
    small = Image.new('L', (max(2, w // scale), max(2, h // scale)))
    small.putdata([128 + int(r.uniform(-amp, amp)) for _ in range(small.width * small.height)])
    return small.resize((w, h), Image.BICUBIC)

# 51 floor: 2x2 polished porcelain tiles (3 ft each) with soft veins and grout
def floor():
    S = 1024; im = Image.new('RGB', (S, S), (214, 208, 198)); d = ImageDraw.Draw(im)
    base = Image.merge('RGB', [noise(S, S, 64, 10, 1)] * 3)
    im = ImageChops.add(im, base, 1, -128)
    v = Image.new('L', (S, S), 0); dv = ImageDraw.Draw(v)
    for k in range(9):
        x, y = random.uniform(0, S), random.uniform(0, S); a = random.uniform(0, math.pi)
        pts = []
        for i in range(40):
            a += random.uniform(-0.35, 0.35); x += math.cos(a) * 22; y += math.sin(a) * 22; pts.append((x, y))
        dv.line(pts, fill=random.randint(40, 90), width=random.randint(1, 3))
    v = v.filter(ImageFilter.GaussianBlur(2.2))
    im = Image.composite(Image.new('RGB', (S, S), (168, 160, 150)), im, v)
    d = ImageDraw.Draw(im)
    for t in (0, S // 2):
        d.rectangle([t - 3, 0, t + 3, S], fill=(150, 145, 138)); d.rectangle([0, t - 3, S, t + 3], fill=(150, 145, 138))
    d.rectangle([S - 3, 0, S, S], fill=(150, 145, 138)); d.rectangle([0, S - 3, S, S], fill=(150, 145, 138))
    im.save(os.path.join(T, 'p6_floor.png'))

# 52 desk top: light oak grain, worn front edge
def wood():
    W, H = 1024, 512; im = Image.new('RGB', (W, H)); px = im.load()
    rr = random.Random(5); waves = [(rr.uniform(0.004, 0.02), rr.uniform(0, 6.28), rr.uniform(4, 14)) for _ in range(6)]
    for y in range(H):
        off = sum(a * math.sin(y * f + p) for f, p, a in waves)
        for x in range(0, W):
            g = math.sin((y + off + 0.03 * x) * 0.32) * 0.5 + 0.5
            g = g ** 3
            c = (222 - 46 * g, 190 - 46 * g, 146 - 40 * g); px[x, y] = tuple(int(v) for v in c)
    im = im.filter(ImageFilter.GaussianBlur(0.8))
    n = Image.merge('RGB', [noise(W, H, 8, 14, 3)] * 3); im = ImageChops.add(im, n, 1, -128)
    d = ImageDraw.Draw(im, 'RGBA')
    for k in range(6):                                  # knots
        x, y = random.randint(60, W - 60), random.randint(40, H - 40)
        for r in range(26, 2, -4): d.ellipse([x - r * 1.8, y - r * 0.6, x + r * 1.8, y + r * 0.6], outline=(120, 82, 44, 70), width=2)
    for x in range(W):                                  # worn, lighter strip along the front edge (y high = front)
        a = int(55 * (0.5 + 0.5 * math.sin(x * 0.05)) * random.uniform(0.6, 1))
        d.line([(x, H - 26), (x, H)], fill=(255, 240, 215, a))
    d.rectangle([0, 0, W, 6], fill=(110, 78, 46, 255)); d.rectangle([0, H - 6, W, H], fill=(110, 78, 46, 255))
    im.save(os.path.join(T, 'p6_wood.png'))

def marker(d, xy, text, size, col, rot_seed=0):
    d.text(xy, text, font=F(size, True), fill=col)

# 54 whiteboard lesson: the water cycle
def whiteboard():
    W, H = 1200, 1050; im = Image.new('RGB', (W, H), (247, 248, 245)); d = ImageDraw.Draw(im)
    for k in range(30):                                  # faint erased smudges
        x, y = random.randint(0, W), random.randint(0, H)
        d.ellipse([x, y, x + random.randint(80, 260), y + random.randint(20, 60)], fill=(238, 240, 238))
    im = im.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(im)
    BL, RD, GR = (30, 50, 120), (190, 40, 40), (20, 120, 70)
    d.text((40, 30), 'Thursday, 17 December', font=F(36, False), fill=BL)
    d.text((40, 90), 'SCIENCE: The Water Cycle', font=F(60), fill=GR)
    d.line([(40, 165), (850, 165)], fill=GR, width=5)
    # sun
    d.ellipse([930, 60, 1060, 190], outline=(230, 150, 20), width=8)
    for a in range(0, 360, 30):
        r = math.radians(a); d.line([(995 + 80 * math.cos(r), 125 + 80 * math.sin(r)), (995 + 110 * math.cos(r), 125 + 110 * math.sin(r))], fill=(230, 150, 20), width=6)
    # cloud
    for (x, y, r) in [(600, 330, 70), (680, 300, 85), (770, 330, 70), (690, 360, 70)]: d.ellipse([x - r, y - r, x + r, y + r], outline=BL, width=6)
    d.rectangle([560, 340, 820, 420], fill=(247, 248, 245))
    d.line([(540, 400), (840, 400)], fill=BL, width=6)
    # rain
    for k in range(9): x = 600 + k * 26; d.line([(x, 440), (x - 14, 500)], fill=BL, width=5)
    # sea + mountain
    d.polygon([(40, 760), (220, 520), (400, 760)], outline=(110, 80, 40), width=6)
    for k in range(5): y = 790 + k * 26; d.arc([40 + (k % 2) * 30, y - 20, 1160, y + 20], 0, 180, fill=(40, 110, 200), width=5)
    d.line([(40, 770), (1160, 770)], fill=(40, 110, 200), width=6)
    # arrows
    def arrow(p, q, col):
        d.line([p, q], fill=col, width=7); a = math.atan2(q[1] - p[1], q[0] - p[0])
        for s in (-0.5, 0.5): d.line([q, (q[0] - 34 * math.cos(a + s), q[1] - 34 * math.sin(a + s))], fill=col, width=7)
    arrow((900, 740), (820, 430), RD); arrow((620, 520), (460, 700), RD)
    d.text((850, 590), '1. Evaporation', font=F(36), fill=RD)
    d.text((560, 210), '2. Condensation', font=F(40), fill=RD)
    d.text((40, 440), '3. Precipitation', font=F(38), fill=RD)
    d.text((40, 950), 'Homework: draw the cycle + label it (p. 42)', font=F(36, False), fill=BL)
    im.save(os.path.join(T, 'p6_whiteboard.png'))

# tablet: today's lesson on every desk
def tablet():
    W, H = 800, 560; im = Image.new('RGB', (W, H), (250, 250, 247)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 70], fill=(16, 84, 56)); d.text((24, 16), 'ILMA Classroom  ·  Science', font=F(30), fill=(255, 255, 255))
    d.text((24, 92), 'Lesson 7: The Water Cycle', font=F(36), fill=(16, 84, 56))
    for (x, y, r, c) in [(560, 240, 70, (120, 170, 230)), (640, 220, 60, (120, 170, 230))]: d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    d.rectangle([420, 380, 780, 470], fill=(70, 140, 220)); d.ellipse([700, 110, 770, 180], fill=(250, 190, 40))
    for i, t in enumerate(['Evaporation', 'Condensation', 'Precipitation', 'Collection']):
        y = 170 + i * 70; d.ellipse([28, y, 66, y + 38], fill=(46, 160, 110)); d.text((38, y + 2), str(i + 1), font=F(26), fill='white')
        d.text((84, y + 2), t, font=F(30, False), fill=(40, 40, 40))
    d.rounded_rectangle([24, 480, 330, 540], 14, fill=(46, 160, 110)); d.text((52, 492), 'Start Quiz  ▶', font=F(30), fill='white')
    im.save(os.path.join(T, 'p6_tablet.png'))

def paper(w, h, col=(252, 250, 242)):
    return Image.new('RGB', (w, h), col)

# 55 notice board (cork) with pinned notes
def notice():
    W, H = 1400, 900; im = Image.new('RGB', (W, H), (176, 128, 78))
    n = Image.merge('RGB', [noise(W, H, 3, 40, 9)] * 3); im = ImageChops.add(im, n, 1, -128)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W - 1, H - 1], outline=(196, 150, 60), width=26); d.rectangle([26, 26, W - 27, H - 27], outline=(120, 84, 40), width=4)
    d.text((W // 2, 80), 'NOTICE BOARD', font=F(64), fill=(16, 70, 46), anchor='mm')
    notes = [((70, 150, 470, 520), (255, 250, 210), 'PRAYER TIMES', ['Fajr      5:30', 'Zuhr     12:30', 'Asr       3:45', 'Maghrib   5:30', 'Isha      7:00']),
             ((520, 140, 900, 470), (210, 240, 255), 'TIMETABLE', ['8:00  Qur\'an', '8:45  English', '9:30  Maths', '10:30 Science', '11:15 Computer']),
             ((950, 160, 1330, 500), (255, 225, 230), 'STAR OF THE WEEK', ['', '      ★', '', 'Well done,', 'Class B-101!']),
             ((90, 560, 650, 830), (230, 255, 225), 'HADITH OF THE DAY', ['"Seeking knowledge is an', 'obligation upon every', 'Muslim."', '— Sunan Ibn Majah 224']),
             ((720, 540, 1300, 830), (255, 255, 255), 'SCIENCE FAIR', ['Friday · School Hall', 'Bring your project!', 'Theme: Water & Life'])]
    for (box, col, title, lines) in notes:
        x0, y0, x1, y1 = box; sh = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
        nt = Image.new('RGB', (x1 - x0, y1 - y0), col); nd = ImageDraw.Draw(nt)
        nd.text((20, 18), title, font=F(34), fill=(16, 70, 46))
        nd.line([(20, 64), (x1 - x0 - 20, 64)], fill=(16, 70, 46), width=3)
        for i, ln in enumerate(lines):
            size = 72 if '★' in ln else 30
            nd.text((24, 80 + i * 46 - (20 if '★' in ln else 0)), ln, font=F(size, '★' in ln), fill=(220, 160, 20) if '★' in ln else (40, 40, 40))
        rot = random.uniform(-3, 3); nt = nt.convert('RGBA').rotate(rot, expand=True, resample=Image.BICUBIC)
        shadow = Image.new('RGBA', nt.size, (0, 0, 0, 0)); shadow.paste((0, 0, 0, 90), mask=nt.split()[3]); shadow = shadow.filter(ImageFilter.GaussianBlur(6))
        im.paste(shadow, (x0 + 8, y0 + 10), shadow); im.paste(nt, (x0, y0), nt)
        px = x0 + (x1 - x0) // 2; d = ImageDraw.Draw(im); d.ellipse([px - 12, y0 - 4, px + 12, y0 + 20], fill=random.choice([(210, 40, 40), (40, 120, 210), (40, 170, 90)]))
    im.save(os.path.join(T, 'p6_notice.png'))

# charts
def chart_pillars():
    W, H = 700, 1000; im = paper(W, H, (250, 246, 232)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 150], fill=(16, 84, 56)); d.text((W // 2, 75), '5 PILLARS OF ISLAM', font=F(48), fill=(245, 215, 140), anchor='mm')
    items = [('Shahadah', 'Faith'), ('Salah', 'Prayer'), ('Zakah', 'Charity'), ('Sawm', 'Fasting'), ('Hajj', 'Pilgrimage')]
    cols = [(46, 160, 110), (40, 120, 200), (230, 160, 40), (150, 90, 190), (200, 70, 70)]
    for i, (a, b) in enumerate(items):
        y = 190 + i * 160; d.rounded_rectangle([40, y, W - 40, y + 130], 24, fill=cols[i])
        d.ellipse([60, y + 15, 160, y + 115], fill=(255, 255, 255)); d.text((110, y + 65), str(i + 1), font=F(56), fill=cols[i], anchor='mm')
        d.text((190, y + 20), a, font=F(48), fill='white'); d.text((190, y + 80), b, font=F(32, False), fill='white')
    im.save(os.path.join(T, 'p6_pillars.png'))

def chart_solar():
    W, H = 1000, 700; im = Image.new('RGB', (W, H), (14, 20, 48)); d = ImageDraw.Draw(im)
    for k in range(200): x, y = random.randint(0, W), random.randint(0, H); d.point((x, y), fill=(255, 255, 255))
    d.text((W // 2, 60), 'OUR SOLAR SYSTEM', font=F(54), fill=(255, 220, 120), anchor='mm')
    d.ellipse([-260, 160, 120, 640], fill=(255, 190, 40))
    pl = [(30, (170, 160, 150), 'Mercury'), (42, (230, 190, 120), 'Venus'), (44, (60, 130, 220), 'Earth'), (34, (210, 90, 50), 'Mars'), (90, (220, 170, 120), 'Jupiter'), (76, (230, 210, 150), 'Saturn'), (56, (150, 220, 230), 'Uranus'), (54, (70, 100, 220), 'Neptune')]
    x = 175
    for k, (r, c, n) in enumerate(pl):
        r = int(r * 0.62); x += r + 22; d.ellipse([x - r, 400 - r, x + r, 400 + r], fill=c)
        if n == 'Saturn': d.ellipse([x - r * 1.7, 400 - r * 0.35, x + r * 1.7, 400 + r * 0.35], outline=(240, 220, 170), width=6)
        yy = 400 + 100 if k % 2 == 0 else 400 - 100
        d.line([(x, 400 + (r + 6) * (1 if k % 2 == 0 else -1)), (x, yy + (-18 if k % 2 == 0 else 18))], fill=(120, 130, 170), width=2)
        d.text((x, yy), n, font=F(26), fill='white', anchor='mm'); x += r
    im.save(os.path.join(T, 'p6_solar.png'))

def chart_abc():
    W, H = 900, 700; im = paper(W, H, (255, 253, 245)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 110], fill=(200, 70, 70)); d.text((W // 2, 55), 'TIMES TABLE  ×', font=F(48), fill='white', anchor='mm')
    for i in range(10):
        for j, n in enumerate((2, 5, 10)):
            d.text((60 + j * 290, 140 + i * 54), f'{n} × {i + 1} = {n * (i + 1)}', font=F(34, False), fill=(40, 40, 90))
    im.save(os.path.join(T, 'p6_tables.png'))

# student art: crayon drawings
def kid(name, draw):
    W, H = 600, 450; im = paper(W, H, (255, 255, 250)); d = ImageDraw.Draw(im); draw(d, W, H)
    d.text((W - 20, H - 20), name, font=F(26), fill=(60, 60, 160), anchor='rb')
    im = im.filter(ImageFilter.GaussianBlur(0.6)); im.save(os.path.join(T, f'p6_art_{name.split()[0].strip(',').lower()}.png'))
def art_mosque(d, W, H):
    d.rectangle([0, 330, W, H], fill=(110, 200, 90)); d.ellipse([440, 30, 540, 130], fill=(255, 210, 40))
    d.rectangle([180, 200, 420, 340], fill=(250, 240, 210), outline=(60, 60, 60), width=4)
    d.pieslice([210, 90, 390, 290], 180, 360, fill=(40, 160, 90), outline=(60, 60, 60), width=4)
    for x in (130, 450): d.rectangle([x, 120, x + 24, 340], fill=(250, 240, 210), outline=(60, 60, 60), width=4); d.polygon([(x - 4, 120), (x + 12, 80), (x + 28, 120)], fill=(40, 160, 90))
    d.rectangle([280, 270, 320, 340], fill=(120, 80, 40)); d.text((30, 30), 'My Masjid', font=F(36), fill=(200, 50, 50))
def art_family(d, W, H):
    d.rectangle([0, 340, W, H], fill=(120, 200, 100)); d.ellipse([20, 20, 120, 120], fill=(255, 200, 40))
    d.polygon([(330, 160), (460, 60), (590, 160)], fill=(200, 60, 60)); d.rectangle([350, 160, 570, 340], fill=(250, 220, 150), outline=(80, 60, 40), width=4)
    for k, x in enumerate((90, 170, 240)):
        h = 140 - k * 20; d.ellipse([x - 22, 340 - h - 44, x + 22, 340 - h], fill=(240, 200, 160)); d.line([(x, 340 - h), (x, 300)], fill=(40, 40, 140), width=8)
        d.line([(x, 300), (x - 18, 340)], fill=(40, 40, 140), width=6); d.line([(x, 300), (x + 18, 340)], fill=(40, 40, 140), width=6)
    d.text((140, 30), 'My Family', font=F(36), fill=(40, 120, 60))
def art_rocket(d, W, H):
    d.rectangle([0, 0, W, H], fill=(30, 30, 90))
    for k in range(40): x, y = random.randint(0, W), random.randint(0, H); d.ellipse([x, y, x + 5, y + 5], fill=(255, 255, 200))
    d.polygon([(300, 60), (360, 160), (360, 330), (240, 330), (240, 160)], fill=(230, 230, 240), outline=(200, 60, 60))
    d.ellipse([270, 170, 330, 230], fill=(90, 170, 240)); d.polygon([(240, 270), (190, 340), (240, 330)], fill=(220, 60, 60)); d.polygon([(360, 270), (410, 340), (360, 330)], fill=(220, 60, 60))
    d.polygon([(255, 335), (300, 420), (345, 335)], fill=(255, 160, 30)); d.text((20, 20), 'I will be a scientist!', font=F(30), fill=(255, 220, 90))
def art_tree(d, W, H):
    d.rectangle([0, 360, W, H], fill=(110, 190, 90)); d.rectangle([270, 220, 330, 370], fill=(130, 80, 40))
    for (x, y, r) in [(300, 150, 110), (210, 200, 80), (390, 200, 80)]: d.ellipse([x - r, y - r, x + r, y + r], fill=(50, 150, 60))
    for k in range(9): x, y = random.randint(200, 400), random.randint(80, 260); d.ellipse([x, y, x + 22, y + 22], fill=(220, 40, 40))
    d.text((20, 20), 'Plant a tree = Sadaqah', font=F(28), fill=(40, 100, 50))

# 58 curtain fabric: linen weave
def curtain():
    W, H = 512, 1024; im = Image.new('RGB', (W, H), (214, 196, 168)); px = im.load()
    for y in range(H):
        for x in range(W):
            v = 10 * math.sin(x * 1.9) * math.sin(y * 1.7) + random.uniform(-6, 6)
            r, g, b = px[x, y]; px[x, y] = (int(r + v), int(g + v), int(b + v))
    d = ImageDraw.Draw(im); d.rectangle([0, H - 40, W, H - 28], fill=(196, 160, 90))
    im.save(os.path.join(T, 'p6_curtain.png'))

# globe: simple earth map
def globe():
    W, H = 1024, 512; im = Image.new('RGB', (W, H), (40, 100, 190)); d = ImageDraw.Draw(im)
    blobs = [(250, 170, 120, 90), (300, 330, 60, 100), (520, 160, 70, 60), (540, 300, 70, 110), (720, 180, 150, 90), (840, 370, 60, 40), (500, 470, 400, 30)]
    for (x, y, rx, ry) in blobs:
        for k in range(30):
            cx, cy = x + random.uniform(-rx, rx) * 0.7, y + random.uniform(-ry, ry) * 0.7
            r = random.uniform(15, 45); d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=(90, 160, 70) if cy < 450 else (240, 240, 245))
    im = im.filter(ImageFilter.GaussianBlur(1.5)); im.save(os.path.join(T, 'p6_globe.png'))

floor(); wood(); whiteboard(); tablet(); notice(); chart_pillars(); chart_solar(); chart_abc()
kid('Aisha, 6', art_mosque); kid('Yusuf, 7', art_family); kid('Zayd, 8', art_rocket); kid('Maryam, 6', art_tree)
curtain(); globe()
print('ok')
