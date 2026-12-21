"""ILMA GLOBAL ACADEMY - Phase 12 hostel facility rooms (concept): Common Room (3F), Prayer Room (4F), Study Hall (4F). 1 BU = 1 ft.
usage: ILMA_ROOM=common|prayer|study python hostel_rooms.py OUT SAMPLES CAM W H
Same shell as rooms8.py: x -20..20, y 0..32, h 13, tour door in the back wall (y = 0) at x = 0, windows on the left wall."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_r8 = open(os.path.join(HERE, 'rooms8.py')).read()
_head = _r8[:_r8.index('# =============================================================== LIBRARY')]
_head = _head.replace("random.seed({'library': 81, 'science': 82, 'computer': 83, 'dining': 84}[ROOM])", "random.seed({'common': 121, 'prayer': 122, 'study': 123}[ROOM])")
_tail = _r8[_r8.index('# ------------------------------------------------------------- lights'):]
exec(_head)

imat('P7MarbleW', P8('p7_marble_white.png'), 0, 0.15); imat('P7Carpet', P8('p7_carpet.png'), 0, 0.92); imat('P7Mihrab', P8('p7_mihrab.png'), 0.3, 0.15)
imat('P7Quran', P8('p7_quran_open.png'), 0.1, 0.6); imat('P7Mushaf', P8('p7_mushaf_cover.png'), 0.05, 0.4)
imat('Allah_Panel', P8('allah_panel.png'), 0.5, 0.3); imat('Muhammad_Panel', P8('muhammad_panel.png'), 0.5, 0.3)
imat('P12TV', P8('p12_tv.png'), 1.5, 0.1); imat('P12Carrom', P8('p12_carrom.png'), 0, 0.35); imat('P12TT', P8('p12_tt.png'), 0, 0.4)
imat('P12Hadith', P8('p12_hadith.png'), 0.15, 0.6); imat('P12Ayah', P8('p12_ayah.png'), 0.15, 0.6)
imat('P12Shoes', P8('p12_shoes.png'), 0.1, 0.6); imat('P12Quiet', P8('p12_quiet.png'), 0.1, 0.6); imat('Rug', P8('rug.png'), 0, 0.9); imat('DormLogo', P8('dorm_logo.png'), 0.35, 0.4)
mat('Sofa_Green', (0.04, 0.24, 0.15), 0.85); mat('Sofa_Cream', (0.86, 0.80, 0.68), 0.88); mat('Net', (0.95, 0.95, 0.95), 0.8, 0, None, 0, 0.55)
mat('Paddle_Red', (0.75, 0.05, 0.05), 0.5); mat('Ball_White', (0.98, 0.98, 0.96), 0.3); mat('Coin_Black', (0.05, 0.04, 0.04), 0.3); mat('Coin_Cream', (0.92, 0.86, 0.70), 0.3)
mat('Mushaf_Maroon', (0.32, 0.04, 0.05), 0.4); mat('Mushaf_Green', (0.03, 0.22, 0.12), 0.4); mat('Shoe_Dark', (0.08, 0.07, 0.07), 0.5); mat('Shoe_Tan', (0.55, 0.36, 0.2), 0.6)
mat('Glass_Top', (0.7, 0.8, 0.8), 0.05, 0, None, 0, 0.35)

def sofa(x0, x1, y0, y1, face, name='SOFA'):
    """sofa in the box x0..x1, y0..y1; face: '+x' '-x' '+y' '-y' = direction the sitter looks"""
    box('Sofa_Green', x0, x1, y0, y1, 0.3, 1.5, name + '_BASE')
    for (cx0, cx1, cy0, cy1) in [(x0, x1, y0, y1)]: pass
    if face in ('+x', '-x'):
        bx = (x0, x0 + 0.8) if face == '+x' else (x1 - 0.8, x1)
        box('Sofa_Green', bx[0], bx[1], y0, y1, 1.5, 3.3, name + '_BACK')
        for yy in (y0 - 0.04, y1 - 0.56): box('Sofa_Green', x0 - 0.04, x1 + 0.04, yy, yy + 0.6, 0.25, 2.3, name + '_ARM')
        n = max(1, int((y1 - y0 - 1.2) / 2.6)); step = (y1 - y0 - 1.2) / n
        for k in range(n):
            a = y0 + 0.6 + k * step; sx0 = x0 + 0.8 if face == '+x' else x0; sx1 = x1 if face == '+x' else x1 - 0.8
            box('Sofa_Cream', sx0, sx1, a + 0.05, a + step - 0.05, 1.5, 1.95, name + '_SEAT')
            cx = bx[1] + 0.35 if face == '+x' else bx[0] - 0.35
            sphere('Cushion_Gold' if k % 2 else 'Sofa_Cream', cx, a + step / 2, 2.55, 0.75, name + '_CUSHION', 0.35, 1, 0.9)
    else:
        by = (y0, y0 + 0.8) if face == '+y' else (y1 - 0.8, y1)
        box('Sofa_Green', x0, x1, by[0], by[1], 1.5, 3.3, name + '_BACK')
        for xx in (x0 - 0.04, x1 - 0.56): box('Sofa_Green', xx, xx + 0.6, y0 - 0.04, y1 + 0.04, 0.25, 2.3, name + '_ARM')
        n = max(1, int((x1 - x0 - 1.2) / 2.6)); step = (x1 - x0 - 1.2) / n
        for k in range(n):
            a = x0 + 0.6 + k * step; sy0 = y0 + 0.8 if face == '+y' else y0; sy1 = y1 if face == '+y' else y1 - 0.8
            box('Sofa_Cream', a + 0.05, a + step - 0.05, sy0, sy1, 1.5, 1.95, name + '_SEAT')
            cy = by[1] + 0.35 if face == '+y' else by[0] - 0.35
            sphere('Cushion_Gold' if k % 2 else 'Sofa_Cream', a + step / 2, cy, 2.55, 0.75, name + '_CUSHION', 1, 0.35, 0.9)
    for (lx, ly) in [(x0 + 0.3, y0 + 0.3), (x1 - 0.3, y0 + 0.3), (x0 + 0.3, y1 - 0.3), (x1 - 0.3, y1 - 0.3)]: cyl('Brass', lx, ly, 0, 0.3, 0.12, 8, name + '_FOOT')

def green_feature(x0, x1, name='FEATURE_PANEL'):
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', x0, x1, D - 0.08, D, 0, H - 0.9, name)
    for x in (x0, x1): box('Gold_Glow', x - 0.05, x + 0.05, D - 0.2, D - 0.1, 0, H - 0.9, name + '_LIGHT')

# =============================================================== COMMON ROOM
if ROOM == 'common':
    room_shell('P6Wood', 7.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('DormLogo', -4.0, 4.0, 2.6, 8.6, D - 0.08, 'HOSTEL_LOGO', 'Gold')
    CUR[0] = '04_GAMES_SHELVES'
    bookcase_y(-18.0, -7.0, D, -1, 0, 7.6, 4, 'GAMES_SHELF_L'); bookcase_y(7.0, 18.0, D, -1, 0, 7.6, 4, 'GAMES_SHELF_R')
    for (x, m) in [(-15.5, 'Red_Paint'), (-12.5, 'Bin_Green'), (12.0, 'Gold'), (15.0, 'Book_3')]:
        box(m, x - 1.0, x + 1.0, D - 1.2, D - 0.2, 7.7, 8.0, 'BOARD_GAME_BOX'); box('Paper', x - 0.9, x + 0.9, D - 1.1, D - 0.3, 8.0, 8.25, 'BOARD_GAME_BOX')
    CUR[0] = '05_TV_LOUNGE'
    box('Green_Wall', W - 0.1, W, 7.0, 23.0, 0, H - 0.9, 'TV_WALL_PANEL')
    for y in (7.0, 23.0): box('Gold_Glow', W - 0.2, W - 0.1, y - 0.05, y + 0.05, 0, H - 0.9, 'TV_WALL_LIGHT')
    box('Bezel', W - 0.36, W - 0.1, 10.4, 19.6, 3.7, 8.8, 'TV'); xplane('P12TV', 10.6, 19.4, 3.9, 8.6, W - 0.37, -1, 'TV_SCREEN')
    box('Frame_Wood', W - 1.8, W - 0.1, 9.5, 20.5, 0, 1.7, 'TV_CONSOLE'); box('Wood', W - 1.85, W - 0.1, 9.45, 20.55, 1.7, 1.85, 'TV_CONSOLE_TOP')
    cyl('Pot_White', W - 1.0, 10.4, 1.85, 2.9, 0.4, 14, 'CONSOLE_POT'); leafy(W - 1.0, 10.4, 3.4, 0.7, 14, 'CONSOLE_PLANT')
    for k in range(5): box(BOOKS[k % len(BOOKS)], W - 1.4, W - 0.4, 19.0, 19.9, 1.85 + 0.18 * k, 2.0 + 0.18 * k, 'CONSOLE_BOOKS')
    quad('Rug', [(6.5, 6.5, 0.01), (17.8, 6.5, 0.01), (17.8, 23.5, 0.01), (6.5, 23.5, 0.01)], ((0, 0), (0, 1), (1, 1), (1, 0)), 'LOUNGE_RUG')
    sofa(6.5, 9.8, 8.0, 22.0, '+x', 'SOFA_MAIN'); sofa(10.2, 17.2, 4.6, 7.6, '+y', 'SOFA_SIDE'); sofa(10.2, 17.2, 22.4, 25.4, '-y', 'SOFA_SIDE')
    box('Frame_Wood', 11.8, 15.8, 12.0, 18.0, 0, 1.2, 'COFFEE_TABLE'); box('Glass_Top', 11.6, 16.0, 11.8, 18.2, 1.2, 1.32, 'COFFEE_TABLE_GLASS')
    cyl('Pot_White', 13.8, 15.0, 1.32, 1.9, 0.35, 12, 'TABLE_VASE'); leafy(13.8, 15.0, 2.2, 0.5, 10, 'TABLE_FLOWERS')
    box('Book_1', 12.4, 13.6, 13.0, 14.6, 1.32, 1.5, 'TABLE_BOOK'); box('Paper', 12.45, 13.55, 13.05, 14.55, 1.5, 1.52, 'TABLE_BOOK')
    CUR[0] = '06_TABLE_TENNIS'
    TX0, TX1, TY0, TY1 = -8.0, -3.0, 11.5, 20.5
    box('Bezel', TX0, TX1, TY0, TY1, 2.35, 2.5, 'TT_TABLE')
    quad('P12TT', [(TX0, TY0, 2.502), (TX1, TY0, 2.502), (TX1, TY1, 2.502), (TX0, TY1, 2.502)], ((0, 1), (0, 0), (1, 0), (1, 1)), 'TT_TABLE_TOP')
    for (lx, ly) in [(TX0 + 0.6, TY0 + 1.2), (TX1 - 0.6, TY0 + 1.2), (TX0 + 0.6, TY1 - 1.2), (TX1 - 0.6, TY1 - 1.2)]: box('Steel', lx - 0.1, lx + 0.1, ly - 0.1, ly + 0.1, 0, 2.35, 'TT_LEG')
    for y in (TY0 + 1.2, TY1 - 1.2): box('Steel', TX0 + 0.6, TX1 - 0.6, y - 0.06, y + 0.06, 0.4, 0.55, 'TT_BRACE')
    mid = (TY0 + TY1) / 2
    box('Net', TX0 - 0.25, TX1 + 0.25, mid - 0.02, mid + 0.02, 2.5, 3.0, 'TT_NET'); box('Ball_White', TX0 - 0.25, TX1 + 0.25, mid - 0.04, mid + 0.04, 2.97, 3.03, 'TT_NET_TAPE')
    for x in (TX0 - 0.3, TX1 + 0.3): box('Black_Matte', x - 0.06, x + 0.06, mid - 0.1, mid + 0.1, 2.3, 3.05, 'TT_NET_POST')
    for (px, py) in [(TX0 + 1.4, TY0 + 1.4), (TX1 - 1.2, TY1 - 1.6)]:
        cyl('Paddle_Red', px, py, 2.5, 2.56, 0.32, 20, 'TT_PADDLE'); box('Wood', px - 0.06, px + 0.06, py - 0.75, py - 0.3, 2.5, 2.58, 'TT_PADDLE_HANDLE')
    sphere('Ball_White', -4.6, 17.4, 2.62, 0.07, 'TT_BALL')
    CUR[0] = '07_CARROM'
    CX, CY = -14.5, 24.5
    box('Frame_Wood', CX - 1.2, CX + 1.2, CY - 1.2, CY + 1.2, 0, 2.3, 'CARROM_STAND'); box('Frame_Wood', CX - 1.75, CX + 1.75, CY - 1.75, CY + 1.75, 2.3, 2.5, 'CARROM_BOARD')
    quad('P12Carrom', [(CX - 1.75, CY - 1.75, 2.502), (CX + 1.75, CY - 1.75, 2.502), (CX + 1.75, CY + 1.75, 2.502), (CX - 1.75, CY + 1.75, 2.502)], name='CARROM_TOP')
    for k in range(12):
        a = k * math.pi * 2 / 12; r = 0.16 if k % 2 else 0.3
        cyl('Coin_Black' if k % 2 else 'Coin_Cream', CX + r * math.cos(a), CY + r * math.sin(a), 2.5, 2.55, 0.08, 12, 'CARROM_COIN')
    cyl('Paddle_Red', CX, CY, 2.5, 2.56, 0.08, 12, 'CARROM_QUEEN'); cyl('Ball_White', CX, CY - 1.2, 2.5, 2.56, 0.11, 14, 'CARROM_STRIKER')
    for (dx, dy) in [(-2.8, 0), (2.8, 0), (0, -2.8), (0, 2.8)]: stool(CX + dx, CY + dy, 'CARROM_STOOL')
    CUR[0] = '08_BEANBAG_CORNER'
    quad('Rug', [(-19.2, 3.0, 0.01), (-12.5, 3.0, 0.01), (-12.5, 9.5, 0.01), (-19.2, 9.5, 0.01)], name='CORNER_RUG')
    for (bx, by, m) in [(-17.6, 5.0, 'Beanbag_Green'), (-14.6, 5.6, 'Beanbag_Cream'), (-17.2, 8.2, 'Beanbag_Green')]: sphere(m, bx, by, 0.9, 1.15, 'BEANBAG', 1, 1, 0.75, 20)
    plant(18.6, 30.4, 1.1, 'Pot_White', 'CORNER_PLANT'); plant(-18.6, 30.4, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(18.4, 2.0, 0.9, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'tv': ((-4, 5, 6.2), (20, 15, 4.5), 72),
               'games': ((4, 4, 6.5), (-11, 20, 2.5), 72)}

# =============================================================== PRAYER ROOM
elif ROOM == 'prayer':
    room_shell('P7MarbleW', 6.0, 'Wall_White')
    ceiling_lights((8, 24), (-10, 10))
    CUR[0] = '03_QIBLA_WALL'
    green_feature(-9.0, 9.0)
    NW, ZS = 5.0, 7.0
    npts = [(-NW / 2, 0), (NW / 2, 0), (NW / 2, ZS)] + [(NW / 2 * math.cos(math.pi * k / 16), ZS + NW / 2 * math.sin(math.pi * k / 16)) for k in range(1, 16)] + [(-NW / 2, ZS)]
    quad('P7Mihrab', [(u, D - 0.12, v) for (u, v) in npts], [((u + NW / 2) / NW, v / (ZS + NW / 2)) for (u, v) in npts], 'MIHRAB_NICHE')
    arc = [(NW / 2 + 0.18, D - 0.25, 0)] + [((NW / 2 + 0.18) * math.cos(math.pi * k / 24), D - 0.25, ZS + (NW / 2 + 0.18) * math.sin(math.pi * k / 24)) for k in range(25)] + [(-NW / 2 - 0.18, D - 0.25, 0)]
    tube('Gold', arc, 0.16, 'MIHRAB_ARCH_TRIM')
    for sx in (-1, 1): box('P7MarbleW', sx * (NW / 2 + 0.6) - 0.45, sx * (NW / 2 + 0.6) + 0.45, D - 0.9, D - 0.08, 0, ZS + 0.3, 'MIHRAB_PILASTER'); box('Gold', sx * (NW / 2 + 0.6) - 0.55, sx * (NW / 2 + 0.6) + 0.55, D - 1.0, D - 0.08, ZS + 0.3, ZS + 0.55, 'MIHRAB_CAPITAL')
    box('Gold_Glow', -NW / 2, NW / 2, D - 0.6, D - 0.5, 0.02, 0.12, 'MIHRAB_FLOOR_LIGHT')
    sign(11.0, 6.4)
    yplane('Muhammad_Panel', -7.6, -4.6, 5.0, 9.0, D - 0.1, 'MUHAMMAD_PANEL'); yplane('Allah_Panel', 4.3, 7.9, 5.2, 8.8, D - 0.1, 'ALLAH_PANEL')
    poster('P12Ayah', -16.2, -12.2, 3.6, 8.93, D, 'AYAH_POSTER', 'Gold')
    CUR[0] = '04_SAFF_CARPET'
    quad('P7Carpet', [(-18.6, 3.6, 0.012), (18.6, 3.6, 0.012), (18.6, 29.6, 0.012), (-18.6, 29.6, 0.012)], ((0, 0), (37.2 / 11.2, 0), (37.2 / 11.2, 26 / 3.7), (0, 26 / 3.7)), 'SAFF_CARPET')
    for (x0, x1, y0, y1) in [(-18.7, 18.7, 3.5, 3.6), (-18.7, 18.7, 29.6, 29.7), (-18.7, -18.6, 3.5, 29.7), (18.6, 18.7, 3.5, 29.7)]: box('Gold', x0, x1, y0, y1, 0, 0.05, 'CARPET_EDGE')
    CUR[0] = '05_QURAN_SHELVES'
    BOOKS[:] = ['Mushaf_Maroon', 'Mushaf_Green', 'Mushaf_Maroon', 'Book_Green']
    bookcase_x(6.0, 18.0, W, -1, 0, 7.2, 4, 'QURAN_SHELF')
    box('Frame_Wood', W - 1.6, W, 20.5, 27.5, 0, 2.4, 'REHAL_TABLE'); box('Wood', W - 1.65, W, 20.4, 27.6, 2.4, 2.55, 'REHAL_TABLE_TOP')
    for y in (21.8, 24.0, 26.2):
        box('Wood', W - 0.75, W - 0.55, y - 0.8, y + 0.8, 2.55, 3.45, 'REHAL_BACK')
        for dy in (-0.75, 0.75): box('Wood', W - 1.45, W - 0.55, y + dy - 0.05, y + dy + 0.05, 2.55, 2.75, 'REHAL_SIDE')
        quad('Wood', [(W - 1.45, y + 0.8, 2.7), (W - 1.45, y - 0.8, 2.7), (W - 0.6, y - 0.8, 3.42), (W - 0.6, y + 0.8, 3.42)], name='REHAL_REST')
        quad('P7Quran', [(W - 1.42, y + 0.75, 2.74), (W - 1.42, y - 0.75, 2.74), (W - 0.63, y - 0.75, 3.42), (W - 0.63, y + 0.75, 3.42)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'OPEN_QURAN')
    for k, y in enumerate((7.5, 10.5, 13.5, 16.5)):
        box('Mushaf_Maroon', W - 1.25, W - 0.35, y - 0.55, y + 0.55, 7.25, 7.45, 'MUSHAF_STACK')
    CUR[0] = '06_CHANDELIER'
    for (cx, cy) in [(0, 12.0), (0, 21.5)]:
        tube('Gold', [(cx, cy, H), (cx, cy, H - 1.8)], 0.05, 'CHANDELIER_ROD')
        torus('Gold', cx, cy, H - 2.0, 2.0, 0.09, 'CHANDELIER_RING'); torus('Gold', cx, cy, H - 2.5, 1.2, 0.07, 'CHANDELIER_RING')
        for k in range(12):
            a = k * math.pi / 6; sphere('Lamp_Glow', cx + 2.0 * math.cos(a), cy + 2.0 * math.sin(a), H - 1.85, 0.17, 'CHANDELIER_BULB')
        for k in range(8):
            a = k * math.pi / 4 + 0.2; sphere('Lamp_Glow', cx + 1.2 * math.cos(a), cy + 1.2 * math.sin(a), H - 2.38, 0.14, 'CHANDELIER_BULB')
    CUR[0] = '07_SHOE_RACKS'
    for (x0, x1) in [(-18.5, -5.0), (5.0, 18.5)]:
        box('Frame_Wood', x0, x1, 0, 1.4, 0, 0.15, 'SHOE_RACK'); box('Frame_Wood', x0, x1, 0, 1.4, 3.0, 3.15, 'SHOE_RACK_TOP')
        for z in (1.0, 2.0): box('Wood', x0, x1, 0, 1.4, z, z + 0.08, 'SHOE_RACK_SHELF')
        xx = x0
        while xx <= x1 + 0.01: box('Frame_Wood', xx - 0.07, xx + 0.07, 0, 1.4, 0, 3.15, 'SHOE_RACK_SIDE'); xx += (x1 - x0) / 4
        for z in (0.15, 1.08, 2.08):
            xx = x0 + 0.4
            while xx < x1 - 0.8:
                if random.random() < 0.6:
                    m = random.choice(('Shoe_Dark', 'Shoe_Tan', 'Black_Matte'))
                    for dx in (0, 0.36): box(m, xx + dx, xx + dx + 0.3, 0.2, 1.15, z, z + 0.35, 'SHOE')
                xx += 0.95
        bplane('P12Shoes', (x0 + x1) / 2 - 2.4, (x0 + x1) / 2 + 2.4, 4.6, 6.2, 0.02, 'SHOES_SIGN')
    plant(-18.6, 31.0, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(18.6, 31.0, 1.0, 'Pot_White', 'CORNER_PLANT')
    camdefs = {'front': ((0, 1.6, 6.5), (0, 32, 5.5), 80), 'mihrab': ((0, 17, 5.5), (0, 32, 6.0), 62),
               'shelf': ((-8, 9, 6.0), (20, 18, 3.0), 70)}

# =============================================================== STUDY HALL
elif ROOM == 'study':
    room_shell('P6Wood', 7.0, 'Wall_White')
    ceiling_lights((7, 15, 23), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    CUR[0] = '03_FEATURE_WALL'
    poster('DormLogo', -4.0, 4.0, 2.6, 8.6, D - 0.08, 'HOSTEL_LOGO', 'Gold')
    poster('P12Hadith', -14.0, -10.0, 3.4, 8.73, D, 'HADITH_POSTER', 'Gold'); poster('P12Quiet', 9.0, 15.0, 6.0, 8.0, D, 'QUIET_SIGN')
    CUR[0] = '04_STUDY_CARRELS'
    for c in (11.0, 21.0):
        for (ax0, ax1) in [(-17.6, -2.6), (2.6, 17.6)]:
            n = 4; w = (ax1 - ax0) / n
            box('Fabric_Green', ax0, ax1, c - 0.07, c + 0.07, 2.62, 4.9, 'CARREL_CENTER_SCREEN')
            box('Gold', ax0, ax1, c - 0.09, c + 0.09, 4.9, 4.98, 'CARREL_SCREEN_CAP')
            for k in range(n + 1):
                x = ax0 + k * w; box('Fabric_Green', x - 0.06, x + 0.06, c - 2.3, c + 2.3, 2.62, 4.6, 'CARREL_SIDE_SCREEN')
                box('Desk_Frame', x - 0.1, x + 0.1, c - 2.1, c + 2.1, 0, 2.5, 'CARREL_LEG_PANEL')
            for s in (-1, 1):
                ya, yb = (c - 2.3, c) if s < 0 else (c, c + 2.3)
                box('Desk_Top', ax0, ax1, ya, yb, 2.5, 2.62, 'CARREL_DESK')
                box('Wood', ax0 + 0.1, ax1 - 0.1, c + s * 0.07 + (0 if s > 0 else -0.85), c + s * 0.07 + (0.85 if s > 0 else 0), 4.0, 4.08, 'CARREL_SHELF')
                for k in range(n):
                    x0 = ax0 + k * w; xm = x0 + w / 2; ys = c + s * 1.6
                    box('LED_Blue' if False else 'Lamp_Glow', x0 + 0.4, x0 + w - 0.4, c + s * 0.95 - 0.04, c + s * 0.95 + 0.04, 3.93, 3.97, 'CARREL_TASK_LIGHT')
                    book_row(x0 + 0.3, x0 + w * 0.55, min(c + s * 0.12, c + s * 0.8), max(c + s * 0.12, c + s * 0.8), 4.08, 0.75, 'x')
                    box('Paper', xm - 0.55, xm + 0.55, ys - 0.38, ys + 0.38, 2.62, 2.66, 'CARREL_NOTEBOOK'); box(random.choice(BOOKS), xm + 0.7, xm + 1.3, c + s * 1.1 - 0.4, c + s * 1.1 + 0.4, 2.62, 2.85, 'CARREL_BOOKS')
                    tube('Steel', [(xm - 0.9, ys + s * 0.2, 2.66), (xm - 0.9, ys + s * 0.2, 2.72)], 0.03, 'CARREL_PEN')
                    chair(xm, c + s * 3.1, -s, 'Fabric_Green', 'CARREL_CHAIR')
    CUR[0] = '05_SHELVES'
    bookcase_x(4.0, 28.0, W, -1, 0, 8.6, 5, 'RIGHT_WALL_BOOKCASE')
    box('Wood', -19.2, -15.0, 28.0, 31.2, 0, 2.6, 'NEWSPAPER_TABLE')
    plant(-18.4, 2.0, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(18.4, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-17.8, 30.6, 0.8, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 4.5), 80), 'carrel': ((-8.5, 6.0, 5.6), (-11.5, 11, 2.6), 64),
               'aisle': ((15, 3, 6.5), (-6, 22, 2.5), 70)}

exec(_tail)
