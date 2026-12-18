"""Phase 7 textures: mosque carpet, polished marble, mihrab girih, dome calligraphy, wudu tiles + sign, Qur'an, lobby medallion + reception.
Run with system python3 (PIL + raqm + numpy)."""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(HERE, 'tex'); F = os.path.join(HERE, 'fonts')
AM = os.path.join(F, 'Amiri-Bold.ttf'); AMR = os.path.join(F, 'Amiri-Regular.ttf') if os.path.exists(os.path.join(F, 'Amiri-Regular.ttf')) else AM
SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'; SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
GREEN = (10, 72, 40); DGREEN = (5, 48, 26); GOLD = (226, 178, 84); LGOLD = (250, 214, 130); CREAM = (246, 240, 226)
random.seed(7); rng = np.random.default_rng(7)
def AF(size, f=AM): return ImageFont.truetype(f, size, layout_engine=ImageFont.Layout.RAQM)
def ar(d, xy, s, size, fill=GOLD, font=AM, anchor='mm'):
    d.text(xy, s, font=AF(size, font), fill=fill, anchor=anchor, direction='rtl', language='ar')
def noise(w, h, scale, oct=5, seed=0, tile=True):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        gw, gh = max(2, int(w / scale * 2 ** o)), max(2, int(h / scale * 2 ** o))
        g = r.random((gh, gw)).astype(np.float32)
        if tile: g = np.pad(g, ((0, 1), (0, 1)), mode='wrap')
        im = Image.fromarray((g * 255).astype(np.uint8)).resize(((gw + 1) * w // gw if tile else w, (gh + 1) * h // gh if tile else h), Image.BICUBIC)
        a = np.asarray(im, np.float32)[:h, :w] / 255.0
        out += a * amp; tot += amp; amp *= 0.5
    return out / tot
def star(d, cx, cy, r1, r2, n, rot=0, **kw):
    pts = [(cx + (r1 if k % 2 == 0 else r2) * math.cos(math.pi * k / n - math.pi / 2 + rot), cy + (r1 if k % 2 == 0 else r2) * math.sin(math.pi * k / n - math.pi / 2 + rot)) for k in range(2 * n)]
    d.polygon(pts, **kw)
def save(im, n): im.save(os.path.join(T, n)); print('saved', n, im.size)

# ---------------------------------------------------------------- 61 prayer carpet (4 mats across = 12 ft, one row = 4 ft deep)
def carpet():
    W, H = 2048, 680; base = np.zeros((H, W, 3), np.float32)
    col = np.array([18, 74, 48], np.float32)
    im = Image.new('RGB', (W, H), tuple(int(c) for c in col)); d = ImageDraw.Draw(im)
    mw = W // 4; DG = (12, 52, 34); GD = (196, 158, 86); RD = (110, 28, 30); CR = (226, 214, 180)
    for k in range(4):
        x0 = k * mw
        d.rectangle((x0, 0, x0 + mw, H), fill=(18, 74, 48))
        d.rectangle((x0 + 14, 14, x0 + mw - 14, H - 14), outline=GD, width=6)                      # border
        d.rectangle((x0 + 30, 30, x0 + mw - 30, H - 30), outline=DG, width=10)
        for yy in range(44, H - 40, 26):                                                       # border dots
            for xx in (x0 + 22, x0 + mw - 22): d.ellipse((xx - 4, yy - 4, xx + 4, yy + 4), fill=GD)
        # arch (mihrab) pointing to the qibla = top of the image
        cx = x0 + mw / 2; aw = mw - 110; top = 70; spring = 250; bot = H - 70
        pts = [(cx - aw / 2, bot), (cx - aw / 2, spring)]
        for t in range(0, 31):
            a = math.pi * t / 30; px = cx - aw / 2 * math.cos(a); py = spring - (spring - top) * (math.sin(a) ** 0.8)
            pts.append((px, py))
        pts += [(cx + aw / 2, spring), (cx + aw / 2, bot)]
        d.polygon(pts, fill=RD); d.line(pts + [pts[0]], fill=GD, width=7)
        inner = [((p[0] - cx) * 0.86 + cx, (p[1] - bot) * 0.92 + bot) for p in pts]
        d.polygon(inner, fill=(128, 36, 36)); d.line(inner + [inner[0]], fill=CR, width=3)
        star(d, cx, 330, 58, 26, 8, fill=GD); star(d, cx, 330, 34, 16, 8, fill=RD)                # medallion
        for j in range(3):
            yy = 450 + j * 58; d.ellipse((cx - 18, yy - 18, cx + 18, yy + 18), outline=GD, width=4)
        lamp = [(cx, top + 30), (cx - 16, top + 70), (cx + 16, top + 70)]; d.polygon(lamp, fill=GD)         # hanging lamp motif
        d.line((cx, top + 6, cx, top + 30), fill=GD, width=3)
        for sx in (-1, 1):
            for j in range(5): star(d, cx + sx * (aw / 2 - 30), 300 + j * 70, 12, 5, 6, fill=GD)
    a = np.asarray(im, np.float32)
    n1 = noise(W, H, 6, 3, 1)[..., None]; n2 = noise(W, H, 160, 4, 2)[..., None]
    fib = rng.random((H, W, 1)).astype(np.float32)                                              # pile fibres
    a = a * (0.82 + 0.25 * n1) * (0.9 + 0.18 * n2) * (0.93 + 0.1 * fib)
    rows = (np.abs(np.arange(H) - H / 2) / (H / 2))[:, None, None]                              # soft pile shading across the row
    a *= (1.04 - 0.08 * rows ** 3)
    g = a.mean(axis=2, keepdims=True); a = (g + (a - g) * 0.72) * 0.74                           # calmer, deeper wool colours
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    save(out, 'p7_carpet.png')

# ---------------------------------------------------------------- 62 polished white marble, 2x2 slabs with fine joints
def marble(name, base=(236, 232, 224), vein=(150, 146, 140), seed=3, tiles=2, S=1024, gold_joint=False):
    t = S // tiles; out = np.zeros((S, S, 3), np.float32)
    for i in range(tiles):
        for j in range(tiles):
            n = noise(t, t, 300, 6, seed + i * 7 + j * 13, tile=False)
            yy, xx = np.mgrid[0:t, 0:t].astype(np.float32)
            ang = random.uniform(0, math.pi); f = random.uniform(0.010, 0.018)
            v = np.abs(np.sin((xx * math.cos(ang) + yy * math.sin(ang)) * f + n * 9.0))
            veins = np.clip(1 - v / 0.06, 0, 1) ** 1.6 * 0.85 + np.clip(1 - v / 0.25, 0, 1) * 0.15
            cloud = noise(t, t, 120, 5, seed + 99 + i + j, tile=False)
            b = np.array(base, np.float32) * (0.95 + 0.07 * cloud[..., None])
            vc = np.array(vein, np.float32)
            tilei = b * (1 - veins[..., None]) + vc * veins[..., None]
            out[j * t:(j + 1) * t, i * t:(i + 1) * t] = tilei
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    jc = (184, 150, 90) if gold_joint else (178, 172, 164)
    for k in range(tiles + 1):
        p = k * t; d.line((p, 0, p, S), fill=jc, width=3); d.line((0, p, S, p), fill=jc, width=3)
    save(im.filter(ImageFilter.GaussianBlur(0.5)), name)

# ---------------------------------------------------------------- 63 mihrab niche: white marble with gold-inlaid 8-point girih and green stars
def mihrab():
    W, H = 1024, 2048; im = Image.open(os.path.join(T, 'p7_marble_white.png')).convert('RGB').resize((W, W)); bg = Image.new('RGB', (W, H)); bg.paste(im, (0, 0)); bg.paste(im, (0, W))
    d = ImageDraw.Draw(bg); s = 128
    for gy in range(-1, H // s + 2):
        for gx in range(-1, W // s + 2):
            cx, cy = gx * s + (s / 2 if gy % 2 else 0), gy * s
            star(d, cx, cy, s * 0.42, s * 0.24, 8, fill=(14, 82, 48), outline=GOLD, width=5)
            star(d, cx, cy, s * 0.18, s * 0.1, 8, rot=math.pi / 8, fill=GOLD)
            for k in range(4):
                a = math.pi / 2 * k + math.pi / 4; x2, y2 = cx + s * 0.42 * math.cos(a), cy + s * 0.42 * math.sin(a)
                d.line((x2, y2, cx + s * 0.7 * math.cos(a), cy + s * 0.7 * math.sin(a)), fill=GOLD, width=4)
    d.rectangle((0, 0, W - 1, H - 1), outline=GOLD, width=26); d.rectangle((40, 40, W - 41, H - 41), outline=(14, 82, 48), width=10)
    save(bg, 'p7_mihrab.png')

# ---------------------------------------------------------------- 64 dome: existing rosette dome + a ring of Surah al-Ikhlas, mirrored so it reads from below
IKHLAS = 'قُلْ هُوَ اللَّهُ أَحَدٌ ۞ اللَّهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُولَدْ ۞ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۞'
def dome():
    src = Image.open(os.path.join(T, 'dome_inner.png')).convert('RGB'); S = src.width; c = S / 2
    # remove the old (mirrored-from-below) Allah text by repainting the centre disc
    d = ImageDraw.Draw(src); d.ellipse((c - 270, c - 270, c + 270, c + 270), fill=GREEN); d.ellipse((c - 250, c - 250, c + 250, c + 250), outline=GOLD, width=6)
    # ring band
    r0, r1 = 680, 792
    _yy, _xx = np.mgrid[0:S, 0:S].astype(np.float32); _r = np.sqrt((_xx - c) ** 2 + (_yy - c) ** 2)
    _a = np.asarray(src, np.float32).copy()
    _a[(_r >= r0 - 10) & (_r <= r1 + 10)] = GOLD; _a[(_r >= r0) & (_r <= r1)] = (6, 56, 30)
    src = Image.fromarray(_a.astype(np.uint8)); d = ImageDraw.Draw(src)
    # repaint what the ring covered inside r0 (keep it simple: the inner rosette stays, ring is over the lobes' inner part)
    # text strip -> polar warp
    L = int(2 * math.pi * (r0 + r1) / 2); Hs = r1 - r0 - 14
    strip = Image.new('L', (L, Hs), 0); sd = ImageDraw.Draw(strip)
    full = (IKHLAS + ' ') * 2
    fs = 74
    while True:
        bb = sd.textbbox((0, 0), full, font=AF(fs), direction='rtl', language='ar')
        if bb[2] - bb[0] <= L * 0.97 or fs < 30: break
        fs -= 2
    sd.text((L / 2, Hs / 2 + 4), full, font=AF(fs), fill=255, anchor='mm', direction='rtl', language='ar')
    st = np.asarray(strip, np.float32) / 255.0
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    dx, dy = xx - c, yy - c; rr = np.sqrt(dx * dx + dy * dy); th = np.arctan2(dy, dx)
    # text reads clockwise in the (mirrored) image; letters' tops point to the centre
    u = ((th + math.pi) / (2 * math.pi) * L).astype(np.int32) % L
    v = ((rr - (r0 + 7)) / Hs * Hs).astype(np.int32)
    m = (v >= 0) & (v < Hs)
    alpha = np.zeros((S, S), np.float32); alpha[m] = st[(Hs - 1 - v[m]), u[m]]
    a = np.asarray(src, np.float32); g = np.array(LGOLD, np.float32)
    a = a * (1 - alpha[..., None]) + g * alpha[..., None]
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img); ar(d, (c, c + 20), 'الله', 300, LGOLD)
    img = ImageOps.mirror(img)                                   # seen from below the planar top-down UV is mirrored: pre-mirror the whole design
    save(img, 'p7_dome.png')

# ---------------------------------------------------------------- 67 wudu: glossy green/white zellige tiles + sign
def wudu():
    S = 1024; im = Image.new('RGB', (S, S), (240, 238, 230)); d = ImageDraw.Draw(im); t = 64
    cols = [(18, 98, 70), (22, 112, 82), (14, 86, 60), (236, 234, 226), (230, 228, 218)]
    for j in range(S // t):
        for i in range(S // t):
            c0 = cols[3 + (i + j) % 2] if (i + j) % 3 else random.choice(cols[:3])
            jit = random.randint(-8, 8); c0 = tuple(max(0, min(255, x + jit)) for x in c0)
            d.rectangle((i * t + 2, j * t + 2, i * t + t - 3, j * t + t - 3), fill=c0)
    for j in range(0, S, t * 4):
        for i in range(0, S, t * 4): star(d, i + t * 2, j + t * 2, t * 0.9, t * 0.45, 8, fill=(18, 98, 70), outline=GOLD, width=3)
    a = np.asarray(im, np.float32) * (0.95 + 0.08 * noise(S, S, 40, 3, 5)[..., None])
    save(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 'p7_wudu_tiles.png')
    W, H = 1400, 420; im = Image.new('RGB', (W, H), GREEN); d = ImageDraw.Draw(im)
    d.rectangle((14, 14, W - 15, H - 15), outline=GOLD, width=10)
    ar(d, (W / 2, 150), 'الوضوء', 150, LGOLD)
    d.text((W / 2, 320), 'WUDU AREA', font=ImageFont.truetype(SERIF, 96), fill=LGOLD, anchor='mm')
    save(im, 'p7_wudu_sign.png')

# ---------------------------------------------------------------- 66 Qur'an: green leather cover + an open mushaf (al-Fatiha | al-Baqarah 1-5)
FATIHA = ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ﴿٢﴾', 'الرَّحْمَٰنِ الرَّحِيمِ ﴿٣﴾ مَالِكِ يَوْمِ الدِّينِ ﴿٤﴾',
          'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ﴿٥﴾ اهْدِنَا الصِّرَاطَ', 'الْمُسْتَقِيمَ ﴿٦﴾ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ', 'غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ ﴿٧﴾']
BAQARAH = ['الٓمٓ ﴿١﴾ ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ ﴿٢﴾', 'الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ وَيُقِيمُونَ الصَّلَاةَ',
           'وَمِمَّا رَزَقْنَاهُمْ يُنفِقُونَ ﴿٣﴾ وَالَّذِينَ يُؤْمِنُونَ بِمَا', 'أُنزِلَ إِلَيْكَ وَمَا أُنزِلَ مِن قَبْلِكَ وَبِالْآخِرَةِ هُمْ', 'يُوقِنُونَ ﴿٤﴾ أُولَٰئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ ۖ',
           'وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ ﴿٥﴾']
def quran():
    W, H = 512, 720; im = Image.new('RGB', (W, H), (12, 70, 40)); d = ImageDraw.Draw(im)
    d.rectangle((18, 18, W - 19, H - 19), outline=GOLD, width=8); d.rectangle((40, 40, W - 41, H - 41), outline=GOLD, width=3)
    star(d, W / 2, H / 2, 150, 70, 8, outline=GOLD, width=6); d.ellipse((W / 2 - 92, H / 2 - 92, W / 2 + 92, H / 2 + 92), fill=(12, 70, 40), outline=GOLD, width=4)
    ar(d, (W / 2, H / 2 + 10), 'القرآن الكريم', 50, LGOLD)
    a = np.asarray(im, np.float32) * (0.9 + 0.16 * noise(W, H, 8, 3, 9)[..., None]); save(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 'p7_mushaf_cover.png')
    W, H = 1400, 1000; im = Image.new('RGB', (W, H), (246, 238, 214)); d = ImageDraw.Draw(im)
    for (x0, lines, title) in [(W / 2 + 20, FATIHA, 'سُورَةُ الْفَاتِحَةِ'), (20, BAQARAH, 'سُورَةُ الْبَقَرَةِ')]:
        d.rectangle((x0 + 30, 40, x0 + W / 2 - 70, H - 40), outline=(176, 130, 60), width=8)
        d.rectangle((x0 + 60, 70, x0 + W / 2 - 100, 170), fill=(18, 90, 58), outline=GOLD, width=4)
        ar(d, (x0 + W / 4 - 20, 118), title, 50, LGOLD)
        y = 240
        for ln in lines:
            fs = 46
            while d.textbbox((0, 0), ln, font=AF(fs, AMR), direction='rtl', language='ar')[2] > W / 2 - 200 and fs > 24: fs -= 2
            ar(d, (x0 + W / 4 - 20, y), ln, fs, (30, 26, 22), AMR); y += 112
    sh = np.ones((H, W), np.float32); xs = np.abs(np.arange(W) - W / 2) / 60.0; sh *= (0.72 + 0.28 * np.clip(xs, 0, 1))[None, :]
    a = np.asarray(im, np.float32) * sh[..., None]; save(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 'p7_quran_open.png')

# ---------------------------------------------------------------- 68/69 lobby: floor medallion + reception desk front
def lobby():
    S = 1024; c = S / 2; im = Image.open(os.path.join(T, 'p7_marble_white.png')).convert('RGB').resize((S, S)); d = ImageDraw.Draw(im)
    d.ellipse((8, 8, S - 8, S - 8), fill=(14, 82, 48)); d.ellipse((26, 26, S - 26, S - 26), outline=GOLD, width=10)
    star(d, c, c, 470, 250, 8, fill=(236, 232, 222), outline=GOLD, width=8); star(d, c, c, 470, 250, 8, rot=math.pi / 8, outline=GOLD, width=5)
    star(d, c, c, 300, 160, 16, fill=(14, 82, 48), outline=GOLD, width=5)
    d.ellipse((c - 175, c - 175, c + 175, c + 175), fill=(236, 232, 222), outline=GOLD, width=8)
    em = Image.open(os.path.join(T, 'emblem.png')).convert('RGBA'); em.thumbnail((300, 300)); im.paste(em, (int(c - em.width / 2), int(c - em.height / 2)), em)
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255); im.putalpha(mask)
    save(im, 'p7_lobby_medallion.png')
    W, H = 1600, 420; im = Image.new('RGB', (W, H), (12, 66, 38)); d = ImageDraw.Draw(im)
    for x in range(0, W, 40): d.line((x, 0, x, H), fill=(10, 58, 33), width=14)            # fluted panel
    d.rectangle((0, 0, W, 26), fill=GOLD); d.rectangle((0, H - 22, W, H), fill=GOLD)
    em = Image.open(os.path.join(T, 'emblem.png')).convert('RGBA'); em.thumbnail((230, 230)); im.paste(em, (110, int(H / 2 - em.height / 2)), em)
    d.text((W / 2 + 150, 175), 'ILMA GLOBAL ACADEMY', font=ImageFont.truetype(SERIF, 80), fill=LGOLD, anchor='mm')
    d.text((W / 2 + 150, 300), 'RECEPTION  ·  ENQUIRIES', font=ImageFont.truetype(SANS, 52), fill=CREAM, anchor='mm')
    save(im, 'p7_reception.png')

carpet(); marble('p7_marble_white.png'); marble('p7_marble_lobby.png', (232, 226, 214), (166, 150, 126), 11, 2, 1024, True)
mihrab(); dome(); wudu(); quran(); lobby()
print('ok')
