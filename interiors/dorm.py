"""ILMA GLOBAL ACADEMY - hostel dormitory (concept). 1 BU = 1 ft.
usage: python dorm.py OUT SAMPLES CAM W H      (CAM: front | <name> | all)
Room: x -11..11, y 0..46, h 12. Tour door in the back wall (y = 0) at x = 0; logo wall at y = 46.
16 bunk beds (8 bunk units), lit shelves between them, lockers by the door, a green runner down the aisle."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
random.seed(91)
W, D, H = 11.0, 46.0, 12.0
TT = lambda f: os.path.join(TEX, f)

# ------------------------------------------------------------- materials
imat('Dorm_Logo', TT('dorm_logo.png'), 0.12, 0.6); imat('Quilt', TT('dorm_quilt.png'), 0, 0.85)
imat('Pillow', TT('dorm_pillow.png'), 0.05, 0.8); imat('Runner', TT('dorm_runner.png'), 0, 0.95)
imat('Marble', TT('p7_marble_white.png'), 0, 0.08)
mat('Bunk_White', (0.90, 0.90, 0.89), 0.3, coat=0.4); mat('Green_Bright', (0.02, 0.32, 0.12), 0.35)
mat('Green_Soft', (0.20, 0.55, 0.28), 0.45); mat('Sheet', (0.93, 0.93, 0.91), 0.8); mat('Cushion_Green', (0.03, 0.28, 0.12), 0.8)
mat('Num_Text', (0.97, 0.97, 0.95), 0.4, 0, (1, 1, 1), 0.4); mat('Quote_Green', (0.02, 0.30, 0.12), 0.4)
mat('Fan_White', (0.92, 0.92, 0.91), 0.35); mat('Downlight', (1, 1, 1), 0.3, 0, (1.0, 0.95, 0.85), 22.0)
mat('Blind_Green', (0.03, 0.35, 0.15), 0.5); mat('Blind_White', (0.92, 0.92, 0.90), 0.5); mat('Globe_Gold', (0.85, 0.65, 0.3), 0.3, 1.0)
mat('Handle', (0.75, 0.75, 0.77), 0.25, 1.0)

def plant(x, y, z0, s=1.0, name='PLANT'):
    cyl('Pot_White', x, y, z0, z0 + 0.55 * s, 0.3 * s, 14, name + '_POT'); leafy(x, y, z0 + 0.75 * s, 0.55 * s, 12, name + '_LEAVES')
def book_row(x0, x1, y0, y1, z, hmax, axis):
    t = x0 if axis == 'x' else y0; end = x1 if axis == 'x' else y1
    while t < end - 0.12:
        w = random.uniform(0.1, 0.22); h = random.uniform(0.7, 1.0) * hmax; m = random.choice(BOOKS)
        if t + w > end: break
        if axis == 'x': box(m, t, t + w, y0, y1, z, z + h, 'BOOK')
        else: box(m, x0, x1, t, t + w, z, z + h, 'BOOK')
        t += w + 0.01
def wall_text(body, x, y, z, size, face):          # text on a side wall, face +1 looks towards +x
    t = text(body, 'Quote_Green', x, y, z, size, FB, 'WALL_QUOTE', 0.04)
    t.rotation_euler = (math.radians(90), 0, math.radians(90 if face > 0 else -90)); t.data.space_line = 0.95
    return t

# ------------------------------------------------------------- shell
CUR[0] = '01_ROOM_SHELL'
box('Floor', -W, W, 0, D, -0.2, 0, 'FLOOR_BASE')
quad('Marble', [(-W, 0, 0.002), (W, 0, 0.002), (W, D, 0.002), (-W, D, 0.002)], ((0, 0), (2 * W / 6, 0), (2 * W / 6, D / 6), (0, D / 6)), 'FLOOR_MARBLE')
box('Wall_White', -W, W, D, D + 0.4, 0, H, 'WALL_LOGO')
box('Wall_White', -W, -2.6, -0.4, 0, 0, H, 'WALL_BACK'); box('Wall_White', 2.6, W, -0.4, 0, 0, H, 'WALL_BACK'); box('Wall_White', -2.6, 2.6, -0.4, 0, 7.6, H, 'WALL_BACK_HEAD')
for s in (-1, 1):
    xo = s * W; xa, xb = (xo, xo + 0.4) if s > 0 else (xo - 0.4, xo)
    box('Wall_White', xa, xb, 0, D, 0, 8.2, 'WALL_SIDE'); box('Wall_White', xa, xb, 0, D, 10.8, H, 'WALL_SIDE_HEAD')
    box('Green_Bright', s * (W - 0.05) - 0.05, s * (W - 0.05) + 0.05, 0, D, 0, 0.4, 'SKIRTING')
for sx in (-1, 1): box('Green_Bright', sx * 2.6 - 0.22, sx * 2.6 + 0.22, 0, 0.16, 0, 7.85, 'DOOR_ARCHITRAVE')
box('Green_Bright', -2.82, 2.82, 0, 0.16, 7.6, 7.92, 'DOOR_ARCHITRAVE_HEAD')
CUR[0] = '02_RUNNER'
quad('Runner', [(-2.7, 1.0, 0.012), (2.7, 1.0, 0.012), (2.7, 44.2, 0.012), (-2.7, 44.2, 0.012)], name='RUNNER_CARPET')

# ------------------------------------------------------------- ceiling: tray with cove light, downlights, fans
CUR[0] = '03_CEILING'
box('Ceiling', -W, W, 0, D, H, H + 0.3, 'CEILING')
for (x0, x1, y0, y1) in [(-W, -W + 3.6, 0, D), (W - 3.6, W, 0, D), (-W, W, 0, 3.0), (-W, W, D - 3.0, D)]:
    box('Ceiling', x0, x1, y0, y1, H - 1.0, H, 'CEILING_SOFFIT')
for (x0, x1, y0, y1) in [(-W + 3.6, W - 3.6, 3.0, 3.12), (-W + 3.6, W - 3.6, D - 3.12, D - 3.0), (-W + 3.6, -W + 3.72, 3.0, D - 3.0), (W - 3.72, W - 3.6, 3.0, D - 3.0)]:
    box('Cove', x0, x1, y0, y1, H - 1.0, H - 0.9, 'COVE_LIGHT')
box('Ceiling', -W + 5.6, W - 5.6, 6, D - 6, H - 0.5, H, 'CEILING_INNER_TRAY')
for (x0, x1, y0, y1) in [(-W + 5.6, W - 5.6, 5.9, 6.0), (-W + 5.6, W - 5.6, D - 6.0, D - 5.9), (-W + 5.7, -W + 5.6, 6, D - 6), (W - 5.7, W - 5.6, 6, D - 6)]:
    box('Cove', min(x0, x1), max(x0, x1), y0, y1, H - 0.55, H - 0.5, 'COVE_LIGHT_INNER')
for s in (-1, 1):
    for y in [4.5 + 4.3 * k for k in range(10)]: cyl('Downlight', s * (W - 1.8), y, H - 1.04, H - 1.0, 0.22, 16, 'DOWNLIGHT')
for y in (4.5, D - 1.5):
    for x in (-6, -2, 2, 6): cyl('Downlight', x, y, H - 1.04, H - 1.0, 0.22, 16, 'DOWNLIGHT')
for fy in (10.5, 22.5, 34.5):
    cyl('Fan_White', 0, fy, H - 1.6, H, 0.07, 10, 'FAN_ROD'); cyl('Fan_White', 0, fy, H - 2.0, H - 1.6, 0.42, 20, 'FAN_MOTOR')
    cyl('Fan_White', 0, fy, H - 2.12, H - 2.0, 0.22, 16, 'FAN_CAP')
    for k in range(3):
        a = math.radians(120 * k + 15); cx, cy = 0 + math.cos(a) * 1.9, fy + math.sin(a) * 1.9
        b = box('Fan_White', cx - 1.5, cx + 1.5, cy - 0.28, cy + 0.28, H - 1.88, H - 1.84, 'FAN_BLADE'); b.rotation_euler = (0, 0, a)

# ------------------------------------------------------------- windows with green blinds (above the beds)
CUR[0] = '04_WINDOWS'
UNITS = [3.2 + i * 8.6 for i in range(4)]; BL = 6.9
for s in (-1, 1):
    xo = s * W
    quad('Outside', [(xo + s * 2.5, 0, 6), (xo + s * 2.5, D, 6), (xo + s * 2.5, D, 13), (xo + s * 2.5, 0, 13)] if s < 0 else
         [(xo + s * 2.5, D, 6), (xo + s * 2.5, 0, 6), (xo + s * 2.5, 0, 13), (xo + s * 2.5, D, 13)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'CAMPUS_VIEW')
    xa, xb = (xo, xo + 0.4) if s > 0 else (xo - 0.4, xo)
    edges = []
    for y0 in UNITS: edges += [y0 + BL / 2 - 2.4, y0 + BL / 2 + 2.4]
    cuts = [0] + edges + [D]
    for k in range(0, len(cuts), 2): box('Wall_White', xa, xb, cuts[k], cuts[k + 1], 8.2, 10.8, 'WALL_PIER')
    for y0 in UNITS:
        yc = y0 + BL / 2
        for (ya, yb) in [(yc - 2.45, yc - 2.3), (yc + 2.3, yc + 2.45)]: box('Green_Bright', xa - 0.05, xb + 0.05, ya, yb, 8.1, 10.9, 'WINDOW_FRAME')
        for z in (8.1, 10.75): box('Green_Bright', xa - 0.05, xb + 0.05, yc - 2.45, yc + 2.45, z, z + 0.15, 'WINDOW_FRAME')
        for j in range(14):                              # blinds: half drawn, slats tilted open
            z = 10.6 - j * 0.12
            box('Blind_Green' if j % 4 < 2 else 'Blind_White', xo - s * 0.12 - 0.03, xo - s * 0.12 + 0.03, yc - 2.3, yc + 2.3, z - 0.05, z, 'BLIND_SLAT')
        box('Blind_Green', xo - s * 0.12 - 0.08, xo - s * 0.12 + 0.08, yc - 2.35, yc + 2.35, 8.86, 8.94, 'BLIND_BAR')

# ------------------------------------------------------------- bunk beds
CUR[0] = '05_BUNK_BEDS'
num = 1
def bunk(s, y0, n1, n2):
    a, b = s * 7.2, s * 10.6; x0, x1 = min(a, b), max(a, b); y1 = y0 + BL; ax = a        # ax: aisle side
    for px in (x0, x1):
        for py in (y0, y1): box('Bunk_White', px - 0.16 + (0.16 if px == x0 else -0.16), px + 0.16 + (0.16 if px == x0 else -0.16), py - 0.16 + (0.16 if py == y0 else -0.16), py + 0.16 + (0.16 if py == y0 else -0.16), 0, 7.5, 'BUNK_POST')
    for py, nm in ((y0 + 0.1, 'FOOT'), (y1 - 0.1, 'HEAD')):
        box('Bunk_White', x0, x1, py - 0.1, py + 0.1, 1.5, 3.2 if nm == 'HEAD' else 2.6, 'BUNK_LOWER_' + nm + 'BOARD')
        box('Bunk_White', x0, x1, py - 0.1, py + 0.1, 4.6, 7.3 if nm == 'HEAD' else 6.6, 'BUNK_UPPER_' + nm + 'BOARD')
    # lower: drawer base, mattress, quilt, pillow
    box('Bunk_White', x0, x1, y0, y1, 0.22, 1.5, 'BUNK_BASE')
    for k, (ya, yb) in enumerate([(y0 + 0.35, y0 + 3.35), (y0 + 3.55, y1 - 0.35)]):
        box('Green_Soft' if k == 0 else 'Bunk_White', ax - s * 0.02 - 0.03, ax - s * 0.02 + 0.03, ya, yb, 0.35, 1.38, 'BUNK_DRAWER')
        box('Handle', ax - s * 0.06 - 0.03, ax - s * 0.06 + 0.03, (ya + yb) / 2 - 0.5, (ya + yb) / 2 + 0.5, 1.12, 1.2, 'DRAWER_HANDLE')
    box('Cove', ax - s * 0.1 - 0.02, ax - s * 0.1 + 0.02, y0 + 0.2, y1 - 0.2, 0.06, 0.12, 'UNDER_BED_GLOW')
    for (zb, nm) in ((1.5, 'LOWER'), (4.95, 'UPPER')):
        box('Sheet', x0 + 0.1, x1 - 0.1, y0 + 0.2, y1 - 0.2, zb, zb + 0.62, 'MATTRESS_' + nm)
        quad('Quilt', [(x0 + 0.05, y0 + 0.2, zb + 0.66), (x1 - 0.05, y0 + 0.2, zb + 0.66), (x1 - 0.05, y1 - 1.9, zb + 0.66), (x0 + 0.05, y1 - 1.9, zb + 0.66)],
             ((0, 0), (1.6, 0), (1.6, 2.4), (0, 2.4)), 'QUILT_' + nm)
        side = [(ax - s * 0.05, y0 + 0.2, zb + 0.66), (ax - s * 0.05, y1 - 1.9, zb + 0.66), (ax - s * 0.05, y1 - 1.9, zb + 0.05), (ax - s * 0.05, y0 + 0.2, zb + 0.05)]
        quad('Quilt', side if s > 0 else side[::-1], ((0, 0), (2.4, 0), (2.4, 0.3), (0, 0.3)), 'QUILT_DROP_' + nm)
        box('Quilt' if False else 'Sheet', x0 + 0.05, x1 - 0.05, y1 - 1.95, y1 - 1.6, zb + 0.6, zb + 0.72, 'SHEET_FOLD_' + nm)
        # ILMA pillow standing at the head, its print towards the foot (the door)
        pc = (x0 + x1) / 2; py = y1 - 0.75
        sphere('Sheet', pc, py + 0.3, zb + 1.15, 1.0, 'PILLOW_' + nm, 1.15, 0.22, 0.6, 20)
        p = quad('Pillow', [(pc - 1.1, py - 0.05, zb + 0.64), (pc + 1.1, py - 0.05, zb + 0.64), (pc + 1.1, py + 0.18, zb + 1.74), (pc - 1.1, py + 0.18, zb + 1.74)], name='PILLOW_PRINT_' + nm)
        sphere('Cushion_Green', pc + s * 1.05, py - 0.35, zb + 0.95, 0.5, 'CUSHION_' + nm, 0.75, 0.22, 0.75, 14)
    box('Bunk_White', x0, x1, y0, y1, 4.6, 4.95, 'BUNK_UPPER_DECK')
    box('Cove', x0 + 0.3, x1 - 0.3, y0 + 0.4, y1 - 0.4, 4.54, 4.6, 'READING_LIGHT_UNDER_DECK')
    # upper guard: a solid white rail board on the aisle side (open at the ladder), wall side rail
    box('Bunk_White', ax - 0.06, ax + 0.06, y0 + 1.8, y1, 5.6, 6.45, 'UPPER_GUARD_BOARD')
    box('Bunk_White', ax - 0.06, ax + 0.06, y0 + 1.8, y1, 6.95, 7.12, 'UPPER_GUARD_RAIL')
    for yy in (y0 + 1.8, y0 + 4.3, y1 - 0.1): box('Bunk_White', ax - 0.07, ax + 0.07, yy - 0.08, yy + 0.08, 6.4, 7.0, 'UPPER_GUARD_BAR')
    wx = s * 10.6; box('Bunk_White', wx - 0.06, wx + 0.06, y0, y1, 6.6, 6.75, 'UPPER_WALL_RAIL')
    # ladder at the foot end
    lx0, lx1 = min(ax, ax + s * 1.5), max(ax, ax + s * 1.5)
    for lx in (lx0 + 0.08, lx1 - 0.08): box('Bunk_White', lx - 0.08, lx + 0.08, y0 - 0.32, y0 - 0.12, 0, 6.6, 'LADDER_RAIL')
    for k in range(5): z = 1.1 + k * 1.05; box('Green_Bright', lx0 + 0.1, lx1 - 0.1, y0 - 0.5, y0 - 0.05, z, z + 0.14, 'LADDER_STEP')
    # number plates on the aisle side: upper bed and lower bed
    for (zc, n) in ((6.02, n1), (2.15, n2)):
        yc = y0 + 2.6 if zc > 4 else y1 - 1.0
        box('Green_Bright', ax - s * 0.0 - 0.07 + s * (-0.04), ax + 0.07 - s * 0.04, yc - 0.45, yc + 0.45, zc - 0.36, zc + 0.36, 'BED_NUMBER_PLATE')
        t = text(f'{n:02d}', 'Num_Text', ax - s * 0.13, yc, zc, 0.52, FB, f'BED_NUMBER_{n:02d}', 0.015)
        t.rotation_euler = (math.radians(90), 0, math.radians(-90 if s > 0 else 90))
    # also on the foot end (seen from the door)
    t = text(f'{n1:02d}', 'Num_Text', (x0 + x1) / 2, y0 - 0.02, 6.1, 0.4, FB, 'BED_NUMBER_END', 0.01)
    box('Green_Bright', (x0 + x1) / 2 - 0.4, (x0 + x1) / 2 + 0.4, y0 + 0.0, y0 + 0.02, 5.8, 6.4, 'BED_NUMBER_END_PLATE'); t.location.y = y0 - 0.03
def shelf_column(s, ya, yb):                      # lit shelves against the wall between two bunks
    xw = s * W; xi = s * (W - 1.3); x0, x1 = min(xw, xi), max(xw, xi)
    box('Bunk_White', x0, x1, ya, ya + 0.12, 0, 8.0, 'SHELF_SIDE'); box('Bunk_White', x0, x1, yb - 0.12, yb, 0, 8.0, 'SHELF_SIDE')
    box('Green_Bright', min(xw, xw - s * 0.08), max(xw, xw - s * 0.08), ya, yb, 0, 8.0, 'SHELF_BACK')
    for z in (0.0, 1.9, 3.8, 5.7, 7.6):
        box('Bunk_White', x0, x1, ya, yb, z, z + 0.12, 'SHELF_BOARD')
        if z < 7: box('Cove', x0 + 0.1, x1 - 0.1, ya + 0.15, yb - 0.15, z + 1.82, z + 1.88, 'SHELF_LED')
    for z, kind in ((0.12, 'drawer'), (1.92 + 0.0, 'books'), (3.92, 'plant'), (5.82, 'books')):
        if kind == 'books': book_row(x0 + 0.15, x1 - 0.2, ya + 0.2, yb - 0.2, z, 1.2, 'y')
        elif kind == 'plant': plant((x0 + x1) / 2, (ya + yb) / 2, z, 1.0, 'SHELF_PLANT')
        else: box('Green_Soft', x0 + 0.05, x1 - 0.02, ya + 0.15, yb - 0.15, 0.15, 1.75, 'SHELF_CABINET'); box('Handle', s * (W - 1.33) - 0.03, s * (W - 1.33) + 0.03, (ya + yb) / 2 - 0.3, (ya + yb) / 2 + 0.3, 1.4, 1.46, 'SHELF_HANDLE')
for s in (-1, 1):
    for i, y0 in enumerate(UNITS):
        n1 = (0 if s < 0 else 8) + i * 2 + 1; bunk(s, y0, n1, n1 + 1)
        if i < len(UNITS) - 1: shelf_column(s, y0 + BL + 0.05, y0 + 8.6 - 0.05)
    shelf_column(s, UNITS[-1] + BL + 0.05, UNITS[-1] + BL + 1.7)

# ------------------------------------------------------------- lockers by the door
CUR[0] = '06_LOCKERS'
for s in (-1, 1):
    for k in range(6):
        xa = s * (3.2 + k * 1.25); xb = s * (3.2 + (k + 1) * 1.25 - 0.05); x0, x1 = min(xa, xb), max(xa, xb)
        box('Bunk_White', x0, x1, 0, 1.6, 0, 7.2, 'LOCKER')
        for (za, zb, m) in ((0.3, 3.6, 'Green_Bright' if k % 2 == 0 else 'Bunk_White'), (3.8, 7.0, 'Bunk_White' if k % 2 == 0 else 'Green_Bright')):
            box(m, x0 + 0.06, x1 - 0.06, 1.6, 1.64, za, zb, 'LOCKER_DOOR')
            box('Handle', (x0 + x1) / 2 + 0.3 * (1 if s < 0 else -1) - 0.03, (x0 + x1) / 2 + 0.3 * (1 if s < 0 else -1) + 0.03, 1.64, 1.7, (za + zb) / 2 - 0.3, (za + zb) / 2 + 0.3, 'LOCKER_HANDLE')
            box('Gold', x0 + 0.35, x1 - 0.35, 1.64, 1.66, zb - 0.5, zb - 0.3, 'LOCKER_NUMBER_TAG')
    box('Cove', min(s * 3.2, s * 10.7), max(s * 3.2, s * 10.7), 1.4, 1.6, 7.2, 7.26, 'LOCKER_TOP_GLOW')

# ------------------------------------------------------------- logo wall with green pilasters and lit niches
CUR[0] = '07_LOGO_WALL'
yplane('Dorm_Logo', -4.6, 4.6, 3.3, 10.2, D - 0.02, 'LOGO_WALL_PANEL')
for s in (-1, 1):
    x0, x1 = sorted((s * 4.9, s * 6.0)); box('Green_Bright', x0, x1, D - 0.35, D, 0, H - 1.0, 'GREEN_PILASTER')
    box('Cove', x0 - 0.05, x0 + 0.02, D - 0.4, D - 0.3, 0.2, H - 1.1, 'PILASTER_LIGHT'); box('Cove', x1 - 0.02, x1 + 0.05, D - 0.4, D - 0.3, 0.2, H - 1.1, 'PILASTER_LIGHT')
    n0, n1 = sorted((s * 6.4, s * 9.6))
    box('Bunk_White', n0, n1, D - 1.2, D, 0, 3.0, 'NICHE_CABINET')
    for z in (4.2, 7.0):
        box('Bunk_White', n0, n1, D - 1.0, D, z, z + 0.12, 'NICHE_SHELF'); box('Cove', n0 + 0.1, n1 - 0.1, D - 0.9, D - 0.8, z + 2.6, z + 2.66, 'NICHE_LED')
        if z < 5: plant((n0 + n1) / 2, D - 0.5, z + 0.12, 1.0, 'NICHE_PLANT')
        else: book_row(n0 + 0.3, n1 - 0.3, D - 0.85, D - 0.15, z + 0.12, 1.1, 'x')
    box('Green_Bright', n0, n1, D - 0.06, D, 3.0, H - 1.0, 'NICHE_BACK_GREEN')
box('Bunk_White', -4.4, 4.4, D - 1.6, D, 0, 2.7, 'LOW_CABINET')
for k in range(4): box('Handle', -3.3 + k * 2.2 - 0.03, -3.3 + k * 2.2 + 0.03, D - 1.66, D - 1.6, 1.6, 2.2, 'CABINET_HANDLE')
box('Cove', -4.4, 4.4, D - 1.6, D - 1.5, 0.05, 0.12, 'CABINET_GLOW')
cyl('Globe_Gold', 0, D - 0.8, 2.7, 3.4, 0.08, 10, 'GLOBE_STAND'); sphere('Globe_Blue', 0, D - 0.8, 3.85, 0.5, 'GLOBE', 1, 1, 1, 24)
torus('Globe_Gold', 0, D - 0.8, 3.85, 0.56, 0.025, 'GLOBE_RING')
for x in (-3.4, -1.6, 1.6, 3.4): plant(x, D - 0.8, 2.7, 0.9, 'CABINET_PLANT')

# ------------------------------------------------------------- quotes on the side walls (near the logo wall)
CUR[0] = '08_QUOTES'
wall_text('Dream Big\nLearn Well\nBe Righteous', -W + 0.03, 41.8, 6.0, 0.95, +1)
wall_text('A Better Muslim\nA Brighter Future', W - 0.03, 41.8, 6.3, 0.9, -1)
for s in (-1, 1): box('Gold', s * (W - 0.03) - 0.03, s * (W - 0.03) + 0.03, 39.6, 44.0, 4.15, 4.25, 'QUOTE_UNDERLINE')
plant(-W + 0.9, 44.6, 0, 1.6, 'FLOOR_PLANT'); plant(W - 0.9, 44.6, 0, 1.6, 'FLOOR_PLANT')

# ------------------------------------------------------------- lights (render preview only) + cameras
CUR[0] = '09_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot; return link(ob)
for y in (6, 14, 22, 30, 38, 43):
    for x in (-6, 0, 6): light('AREA', (x, y, H - 0.6), 160, (1.0, 0.94, 0.84), 3.0)
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.9, 0.85, 0.78, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4
CUR[0] = '10_CAMERAS'
camdefs = {'front': ((0, 1.5, 5.6), (0, 46, 4.6), 78), 'bunk': ((-3.0, 9.5, 5.4), (8.5, 15.5, 3.8), 70), 'quote': ((3.0, 30, 5.6), (-11, 42, 7.0), 70), 'back': ((0, 43, 6.0), (0, 0, 3.8), 78)}
camobs = {}
for nm, (e, t, f) in camdefs.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 300
    ob = bpy.data.objects.new('CAMERA_DORM_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['front' if CAM == 'all' else CAM]
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -1.0
blend = os.path.join(HERE, 'ILMA_DORM.blend')
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
if SAMPLES > 0:
    for nm in (list(camdefs) if CAM == 'all' else [CAM]):
        scene.camera = camobs[nm]
        scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'dorm_{nm}.png')
        bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
print('SAVED', blend)
