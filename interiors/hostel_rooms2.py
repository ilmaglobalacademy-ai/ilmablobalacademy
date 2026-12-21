"""ILMA GLOBAL ACADEMY - Phase 13 hostel rooms (concept): Warden Office (3F), Laundry Room (3F), Sick Bay (4F). 1 BU = 1 ft.
usage: ILMA_ROOM=warden|laundry|sickbay python hostel_rooms2.py OUT SAMPLES CAM W H
Same shell as rooms8.py: x -20..20, y 0..32, h 13, tour door in the back wall (y = 0) at x = 0, windows on the left wall."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_r8 = open(os.path.join(HERE, 'rooms8.py')).read()
_head = _r8[:_r8.index('# =============================================================== LIBRARY')]
_head = _head.replace("random.seed({'library': 81, 'science': 82, 'computer': 83, 'dining': 84}[ROOM])", "random.seed({'warden': 131, 'laundry': 132, 'sickbay': 133}[ROOM])")
_tail = _r8[_r8.index('# ------------------------------------------------------------- lights'):]
exec(_head)

imat('DormLogo', P8('dorm_logo.png'), 0.35, 0.4)
imat('P13Routine', P8('p13_routine.png'), 0.1, 0.6); imat('P13Rules', P8('p13_rules.png'), 0.1, 0.6); imat('P13CCTV', P8('p13_cctv.png'), 1.4, 0.1)
imat('P13Keys', P8('p13_keys.png'), 0.05, 0.6); imat('P13Name', P8('p13_nameplate.png'), 0.3, 0.3); imat('P13Purity', P8('p13_purity.png'), 0.15, 0.6)
imat('P13Dua', P8('p13_dua.png'), 0.15, 0.6); imat('P13FirstAid', P8('p13_firstaid.png'), 0.1, 0.4); imat('P13Rest', P8('p13_rest.png'), 0.1, 0.6)
imat('P13Signin', P8('p13_signin.png'), 0.1, 0.6)
mat('Sofa_Green', (0.04, 0.24, 0.15), 0.85); mat('Sofa_Cream', (0.86, 0.80, 0.68), 0.88); mat('Glass_Top', (0.7, 0.8, 0.8), 0.05, 0, None, 0, 0.35)
mat('Machine_White', (0.92, 0.93, 0.93), 0.25); mat('Machine_Glass', (0.10, 0.13, 0.16), 0.05, 0.2); mat('Chrome', (0.85, 0.86, 0.88), 0.15, 1.0)
mat('Mattress_White', (0.95, 0.95, 0.94), 0.8); mat('Blanket_Green', (0.12, 0.42, 0.30), 0.9); mat('Curtain_Green', (0.30, 0.55, 0.45), 0.9)
mat('Basket', (0.62, 0.48, 0.30), 0.85)
CLOTH = []
for i, c in enumerate([(0.85, 0.85, 0.88), (0.10, 0.25, 0.50), (0.06, 0.30, 0.18), (0.75, 0.62, 0.40), (0.55, 0.10, 0.12), (0.92, 0.90, 0.82), (0.25, 0.25, 0.28), (0.35, 0.55, 0.75)]):
    mat(f'P13Cloth_{i}', c, 0.92); CLOTH.append(f'P13Cloth_{i}')
BOTTLE = [mat(f'P13Bottle_{i}', c, 0.3) and f'P13Bottle_{i}' for i, c in enumerate([(0.10, 0.35, 0.85), (0.95, 0.50, 0.08), (0.95, 0.95, 0.95), (0.10, 0.60, 0.30), (0.75, 0.10, 0.40)])]

def sofa(x0, x1, y0, y1, name='SOFA'):
    """sofa against the left side, sitter looks +x"""
    box('Sofa_Green', x0, x1, y0, y1, 0.3, 1.5, name + '_BASE'); box('Sofa_Green', x0, x0 + 0.8, y0, y1, 1.5, 3.3, name + '_BACK')
    for yy in (y0 - 0.04, y1 - 0.56): box('Sofa_Green', x0 - 0.04, x1 + 0.04, yy, yy + 0.6, 0.25, 2.3, name + '_ARM')
    n = max(1, int((y1 - y0 - 1.2) / 2.6)); step = (y1 - y0 - 1.2) / n
    for k in range(n):
        a = y0 + 0.6 + k * step
        box('Sofa_Cream', x0 + 0.8, x1, a + 0.05, a + step - 0.05, 1.5, 1.95, name + '_SEAT')
        sphere('Cushion_Gold' if k % 2 else 'Sofa_Cream', x0 + 1.15, a + step / 2, 2.55, 0.75, name + '_CUSHION', 0.35, 1, 0.9)
def green_feature(x0, x1, name='FEATURE_PANEL'):
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', x0, x1, D - 0.08, D, 0, H - 0.9, name)
    for x in (x0, x1): box('Gold_Glow', x - 0.05, x + 0.05, D - 0.2, D - 0.1, 0, H - 0.9, name + '_LIGHT')
def disc_x(m, x, yc, zc, r, name, n=28):
    """flat disc on a right-wall machine front, facing -x"""
    pts = [(x, yc - r * math.cos(2 * math.pi * k / n), zc + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    uvs = [(0.5 - 0.5 * math.cos(2 * math.pi * k / n), 0.5 + 0.5 * math.sin(2 * math.pi * k / n)) for k in range(n)]
    return quad(m, pts, uvs, name)
def curtain(x0, x1, y, z0, z1, name='CURTAIN', folds=None):
    folds = folds or max(3, int((x1 - x0) / 0.9))
    grid('Curtain_Green', folds * 6, 3, lambda u, v: ((x0 + (x1 - x0) * u, y + 0.14 * math.sin(u * folds * 2 * math.pi), z0 + (z1 - z0) * v), (u * folds * 0.5, v)), name)
def curtain_y(x, y0, y1, z0, z1, name='CURTAIN', folds=None):
    folds = folds or max(3, int((y1 - y0) / 0.9))
    grid('Curtain_Green', folds * 6, 3, lambda u, v: ((x + 0.14 * math.sin(u * folds * 2 * math.pi), y0 + (y1 - y0) * u, z0 + (z1 - z0) * v), (u * folds * 0.5, v)), name)

# =============================================================== WARDEN OFFICE
if ROOM == 'warden':
    room_shell('P6Wood', 7.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('DormLogo', -4.0, 4.0, 2.6, 8.6, D - 0.08, 'HOSTEL_LOGO', 'Gold')
    poster('P13Routine', -14.5, -10.5, 3.2, 8.53, D, 'ROUTINE_POSTER', 'Gold'); poster('P13Rules', 10.5, 14.5, 3.2, 8.53, D, 'RULES_POSTER', 'Gold')
    CUR[0] = '04_WARDEN_DESK'
    box('Desk_Frame', -5.0, 5.0, 21.0, 24.0, 0, 2.45, 'WARDEN_DESK'); box('Wood', -5.2, 5.2, 20.8, 24.2, 2.45, 2.6, 'WARDEN_DESK_TOP')
    box('Gold', -5.0, 5.0, 20.96, 21.0, 0.9, 1.0, 'WARDEN_DESK_TRIM')
    box('Bezel', -1.7, 1.7, 23.0, 23.15, 3.2, 5.2, 'DESK_MONITOR'); bplane('Screen', -1.6, 1.6, 3.3, 5.1, 23.16, 'DESK_MONITOR_SCREEN')
    cyl('Bezel', 0, 23.3, 2.6, 3.2, 0.12, 10, 'DESK_MONITOR_STAND'); box('Bezel', -0.6, 0.6, 23.0, 23.6, 2.6, 2.65, 'DESK_MONITOR_FOOT')
    box('Key_Grey', -1.4, 1.4, 21.9, 22.6, 2.6, 2.66, 'DESK_KEYBOARD')
    box('Book_1', -4.3, -2.5, 21.3, 22.7, 2.6, 2.78, 'VISITOR_REGISTER'); box('Paper', -4.25, -2.55, 21.35, 22.65, 2.78, 2.8, 'VISITOR_REGISTER_PAGE')
    box('Black_Matte', 2.6, 3.5, 22.2, 23.2, 2.6, 2.85, 'DESK_PHONE'); cyl('Steel_Brushed', 4.3, 23.2, 2.6, 3.1, 0.22, 12, 'PEN_HOLDER')
    box('Gold', -1.45, 1.45, 20.72, 20.82, 2.6, 3.35, 'NAME_PLATE_FRAME'); yplane('P13Name', -1.35, 1.35, 2.66, 3.3, 20.71, 'NAME_PLATE')
    chair(0, 26.2, -1, 'Fabric_Green', 'WARDEN_CHAIR'); chair(-2.3, 18.3, 1, 'Fabric_Seat', 'VISITOR_CHAIR'); chair(2.3, 18.3, 1, 'Fabric_Seat', 'VISITOR_CHAIR')
    CUR[0] = '05_KEYS_AND_CCTV'
    box('Frame_Wood', W - 0.25, W, 4.0, 10.0, 3.0, 7.0, 'KEY_BOARD_FRAME'); xplane('P13Keys', 4.1, 9.9, 3.1, 6.9, W - 0.26, -1, 'KEY_BOARD')
    box('Bezel', W - 0.3, W, 13.0, 23.0, 3.6, 9.3, 'CCTV_MONITOR'); xplane('P13CCTV', 13.15, 22.85, 3.75, 9.15, W - 0.31, -1, 'CCTV_SCREEN')
    box('Frame_Wood', W - 1.6, W, 14.0, 22.0, 0, 2.5, 'CCTV_CONSOLE'); box('Wood', W - 1.65, W, 13.95, 22.05, 2.5, 2.62, 'CCTV_CONSOLE_TOP')
    box('Bezel', W - 1.2, W - 0.3, 15.0, 16.6, 2.62, 3.5, 'DVR_BOX'); box('LED_Green', W - 1.21, W - 1.2, 15.2, 15.4, 3.2, 3.3, 'DVR_LED')
    for y0 in (25.0, 27.8):
        box('Steel_Brushed', W - 2.0, W, y0, y0 + 2.6, 0, 4.4, 'FILING_CABINET')
        for z in (0.9, 2.0, 3.1, 4.1): box('Black_Matte', W - 2.03, W - 2.0, y0 + 0.9, y0 + 1.7, z - 0.05, z + 0.05, 'FILING_HANDLE')
    for k in range(4): box(BOOKS[k % len(BOOKS)], W - 1.6, W - 0.4, 25.4 + k * 0.5, 25.8 + k * 0.5, 4.4, 4.62, 'FILES')
    CUR[0] = '06_PARENTS_CORNER'
    quad('Rug' if 'Rug' in M else 'Fabric_Green', [(-19.2, 5.5, 0.01), (-9.5, 5.5, 0.01), (-9.5, 18.5, 0.01), (-19.2, 18.5, 0.01)], name='CORNER_RUG')
    sofa(-18.8, -15.4, 6.5, 17.5, 'PARENTS_SOFA')
    box('Frame_Wood', -13.8, -10.8, 9.5, 14.5, 0, 1.2, 'COFFEE_TABLE'); box('Glass_Top', -14.0, -10.6, 9.3, 14.7, 1.2, 1.32, 'COFFEE_TABLE_GLASS')
    cyl('Pot_White', -12.3, 13.4, 1.32, 1.9, 0.35, 12, 'TABLE_VASE'); leafy(-12.3, 13.4, 2.2, 0.5, 10, 'TABLE_FLOWERS')
    bplane('P13Signin', -15.0, -9.0, 6.4, 8.4, 0.02, 'SIGN_IN_SIGN')
    plant(18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(18.4, 2.0, 0.9, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'desk': ((-12, 6, 6.2), (6, 24, 3.2), 70),
               'cctv': ((-6, 8, 6.0), (20, 18, 5.5), 68)}

# =============================================================== LAUNDRY ROOM
elif ROOM == 'laundry':
    room_shell('P6Floor', 6.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('P13Purity', -2.25, 2.25, 2.6, 8.6, D - 0.08, 'PURITY_POSTER', 'Gold')
    CUR[0] = '04_MACHINES'
    for k in range(5):
        y0 = 3.6 + k * 2.6; y1 = y0 + 2.45; yc = (y0 + y1) / 2
        for (z0, kind) in ((0.0, 'WASHER'), (3.05, 'DRYER')):
            box('Black_Matte' if z0 == 0 else 'Machine_White', W - 2.35, W - 0.05, y0, y1, z0, z0 + 0.25, kind + '_BASE')
            box('Machine_White', W - 2.4, W - 0.05, y0, y1, z0 + 0.25, z0 + 3.0, kind)
            box('Steel_Brushed', W - 2.43, W - 2.4, y0 + 0.12, y1 - 0.12, z0 + 2.45, z0 + 2.88, kind + '_PANEL')
            box('LED_Green' if k % 2 == 0 else 'LED_Blue', W - 2.44, W - 2.43, y1 - 0.55, y1 - 0.3, z0 + 2.6, z0 + 2.72, kind + '_DISPLAY')
            cyl('Chrome', W - 2.43, y0 + 0.45, z0 + 2.62, z0 + 2.7, 0.1, 10, kind + '_KNOB')
            disc_x('Chrome', W - 2.41, yc, z0 + 1.35, 0.92, kind + '_DOOR_RING'); disc_x('Machine_Glass', W - 2.42, yc, z0 + 1.35, 0.72, kind + '_DOOR_GLASS')
        box('Chrome', W - 2.4, W - 0.05, y0 - 0.02, y0, 0, 6.05, 'STACK_GAP')
    CUR[0] = '05_SINK'
    box('Lab_Cab', W - 2.2, W, 18.0, 24.0, 0, 2.9, 'SINK_CABINET'); box('Lab_Top', W - 2.3, W, 17.9, 24.1, 2.9, 3.05, 'SINK_TOP')
    for y in (19.4, 22.6): box('Black_Matte', W - 2.23, W - 2.2, y - 0.4, y + 0.4, 2.3, 2.4, 'SINK_HANDLE')
    box('Steel_Brushed', W - 1.9, W - 0.4, 19.6, 22.4, 3.05, 3.08, 'SINK_BASIN')
    tube('Chrome', [(W - 0.3, 21.0, 3.05), (W - 0.3, 21.0, 4.0), (W - 1.1, 21.0, 4.0), (W - 1.1, 21.0, 3.7)], 0.06, 'SINK_TAP')
    for k, y in enumerate((18.4, 23.2)): cyl(BOTTLE[k], W - 0.5, y, 3.05, 3.9, 0.2, 12, 'HAND_WASH')
    CUR[0] = '06_SHELVES'
    for (x0, x1, nm) in [(7.5, 18.0, 'DETERGENT_SHELF'), (-18.0, -7.5, 'CLOTHES_CUBBY')]:
        box('Wood', x0, x1, D - 0.1, D, 0, 7.2, nm + '_BACK')
        for z in (0.0, 1.8, 3.6, 5.4, 7.2): box('Wood', x0, x1, D - 1.3, D, z - 0.1, z, nm + '_SHELF')
        xx = x0
        while xx <= x1 + 0.01: box('Wood', xx - 0.08, xx + 0.08, D - 1.3, D, 0, 7.2, nm + '_UPRIGHT'); xx += (x1 - x0) / 5
        for z in (0.0, 1.8, 3.6, 5.4):
            for c in range(5):
                cx0 = x0 + (x1 - x0) * c / 5 + 0.25; cx1 = x0 + (x1 - x0) * (c + 1) / 5 - 0.25
                if nm == 'DETERGENT_SHELF':
                    xx = cx0 + 0.25
                    while xx < cx1 - 0.2:
                        h = random.uniform(0.7, 1.2); cyl(random.choice(BOTTLE), xx, D - 0.7, z, z + h, 0.2, 12, 'DETERGENT'); cyl('Machine_White', xx, D - 0.7, z + h, z + h + 0.12, 0.09, 8, 'DETERGENT_CAP'); xx += 0.5
                else:
                    zz = z
                    for j in range(random.randint(2, 5)):
                        box(random.choice(CLOTH), cx0 + random.uniform(0, 0.1), cx1 - random.uniform(0, 0.1), D - 1.15, D - 0.15, zz, zz + 0.22, 'FOLDED_CLOTHES'); zz += 0.23
    CUR[0] = '07_FOLDING_TABLE'
    box('Desk_Top', -5.0, 5.0, 11.0, 16.0, 2.9, 3.05, 'FOLDING_TABLE')
    for (lx, ly) in [(-4.6, 11.4), (4.6, 11.4), (-4.6, 15.6), (4.6, 15.6)]: box('Desk_Frame', lx - 0.12, lx + 0.12, ly - 0.12, ly + 0.12, 0, 2.9, 'FOLDING_TABLE_LEG')
    box('Desk_Frame', -4.6, 4.6, 11.3, 15.7, 0.6, 0.7, 'FOLDING_TABLE_SHELF')
    for (sx, sy) in [(-3.2, 12.6), (-0.8, 14.4), (1.6, 12.6), (3.6, 14.6)]:
        zz = 3.05
        for j in range(random.randint(3, 6)): box(random.choice(CLOTH), sx - 0.75, sx + 0.75, sy - 0.6, sy + 0.6, zz, zz + 0.2, 'FOLDED_STACK'); zz += 0.21
    for (bx, by) in [(15.6, 5.2), (15.6, 9.6), (15.6, 14.0), (-6.4, 13.5)]:
        cyl('Basket', bx, by, 0, 1.7, 0.85, 18, 'LAUNDRY_BASKET'); sphere(random.choice(CLOTH), bx, by, 1.7, 0.75, 'BASKET_CLOTHES', 1, 1, 0.45)
    CUR[0] = '08_DRYING_RACKS'
    for (ya, yb) in [(5.5, 9.0), (19.5, 23.0)]:
        for x in (-18.4, -9.6):
            for y in (ya, yb): tube('Steel', [(x, y, 0), (x, y, 4.8)], 0.07, 'RACK_POST')
            tube('Steel', [(x, ya, 4.8), (x, yb, 4.8)], 0.06, 'RACK_TOP')
        for y in (ya + 0.4, (ya + yb) / 2, yb - 0.4):
            tube('Steel', [(-18.4, y, 4.75), (-9.6, y, 4.75)], 0.05, 'RACK_RAIL'); xx = -18.0
            while xx < -10.4:
                w = random.uniform(1.0, 1.8)
                if xx + w > -9.9: break
                if random.random() < 0.82: box(random.choice(CLOTH), xx, xx + w, y - 0.03, y + 0.03, random.uniform(2.4, 3.4), 4.75, 'DRYING_CLOTH')
                xx += w + 0.12
    CUR[0] = '09_IRONING'
    box('Fabric_Grey', 3.5, 9.0, 21.6, 23.0, 2.95, 3.05, 'IRONING_BOARD')
    for (a, b) in [(4.2, 8.0), (8.0, 4.2)]: tube('Steel', [(a, 22.3, 0), (b, 22.3, 2.95)], 0.05, 'IRONING_LEG')
    box('Chrome', 7.2, 8.3, 22.0, 22.6, 3.05, 3.2, 'IRON'); box('Bin_Green', 7.4, 8.2, 22.1, 22.5, 3.2, 3.45, 'IRON_HANDLE')
    plant(-18.6, 30.6 - 2.0, 0.9, 'Pot_White', 'CORNER_PLANT'); plant(18.4, 2.0, 0.9, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 4.5), 82), 'machines': ((-6, 3, 6.0), (20, 12, 3.0), 70),
               'racks': ((5, 3, 6.2), (-14, 16, 3.0), 70)}

# =============================================================== SICK BAY
elif ROOM == 'sickbay':
    room_shell('P6Floor', 6.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('P13Dua', -2.25, 2.25, 2.6, 8.6, D - 0.08, 'DUA_POSTER', 'Gold')
    CUR[0] = '04_BEDS'
    BEDS = (6.0, 12.5, 19.0, 25.5)
    for i, yc in enumerate(BEDS):
        X0, X1 = 13.2, 19.8
        for x in (X0 + 0.2, X1 - 0.2):
            for y in (yc - 1.4, yc + 1.4): tube('Steel', [(x, y, 0.25), (x, y, 1.6)], 0.07, 'BED_LEG'); sphere('Black_Matte', x, y, 0.15, 0.16, 'BED_WHEEL')
        box('Steel_Brushed', X0, X1, yc - 1.55, yc + 1.55, 1.45, 1.6, 'BED_FRAME')
        box('Mattress_White', X0 + 0.15, X1 - 0.15, yc - 1.45, yc + 1.45, 1.6, 2.25, 'MATTRESS')
        box('Blanket_Green', X0 + 0.1, X1 - 2.2, yc - 1.52, yc + 1.52, 2.25, 2.36, 'BLANKET'); box('Mattress_White', X1 - 2.5, X1 - 2.2, yc - 1.53, yc + 1.53, 2.25, 2.4, 'SHEET_FOLD')
        for (x0b, x1b, h) in ((X1 - 0.12, X1, 3.8), (X0, X0 + 0.12, 2.9)):
            box('Steel_Brushed', x0b, x1b, yc - 1.55, yc + 1.55, 1.6, h, 'BED_END'); box('Machine_White', x0b - 0.01, x1b + 0.01, yc - 1.4, yc + 1.4, 1.8, h - 0.15, 'BED_END_PANEL')
        sphere('Mattress_White', X1 - 1.1, yc, 2.55, 0.85, 'PILLOW', 0.5, 1.4, 0.32)
        box('Machine_White', W - 0.15, W, yc - 1.5, yc + 1.5, 4.4, 5.0, 'BED_WALL_PANEL'); box('Lamp_Glow', W - 0.17, W - 0.15, yc - 1.3, yc + 1.3, 4.55, 4.65, 'BED_READING_LIGHT')
        box('Bin_Green', W - 0.2, W - 0.15, yc + 1.0, yc + 1.3, 4.7, 4.85, 'CALL_BUTTON')
        tb0 = yc + 1.85
        box('Lab_Cab', 17.8, 19.8, tb0, tb0 + 1.2, 0, 2.6, 'BEDSIDE_TABLE'); box('Lab_Top', 17.75, 19.8, tb0 - 0.05, tb0 + 1.25, 2.6, 2.7, 'BEDSIDE_TOP')
        cyl('Water', 18.5, tb0 + 0.6, 2.7, 3.5, 0.18, 12, 'WATER_GLASS'); box('Book_3', 19.0, 19.6, tb0 + 0.25, tb0 + 0.95, 2.7, 2.85, 'BEDSIDE_BOOK')
        if i < len(BEDS) - 1:
            yd = yc + 3.25; tube('Steel', [(12.4, yd, 9.6), (W, yd, 9.6)], 0.05, 'CURTAIN_RAIL'); curtain(12.4, W - 0.1, yd, 0.9, 9.5, 'BED_CURTAIN')
        tube('Steel', [(12.4, yc - 3.25, 9.6), (12.4, yc + 3.25, 9.6)], 0.05, 'CURTAIN_RAIL_FRONT')
        curtain_y(12.4, yc + 2.0, yc + 3.15, 0.9, 9.5, 'BED_CURTAIN_OPEN', 3)
    CUR[0] = '05_NURSE_DESK'
    box('Desk_Frame', -17.0, -10.5, 20.0, 23.0, 0, 2.45, 'NURSE_DESK'); box('Desk_Top', -17.2, -10.3, 19.8, 23.2, 2.45, 2.6, 'NURSE_DESK_TOP')
    box('Bezel', -15.4, -12.6, 22.4, 22.55, 3.2, 4.9, 'NURSE_MONITOR'); bplane('Screen', -15.3, -12.7, 3.3, 4.8, 22.56, 'NURSE_MONITOR_SCREEN')
    cyl('Bezel', -14.0, 22.7, 2.6, 3.2, 0.1, 10, 'NURSE_MONITOR_STAND'); box('Key_Grey', -15.0, -13.0, 21.3, 21.9, 2.6, 2.66, 'NURSE_KEYBOARD')
    box('Book_0', -11.9, -10.7, 20.4, 21.8, 2.6, 2.76, 'HEALTH_REGISTER'); box('Paper', -11.85, -10.75, 20.45, 21.75, 2.76, 2.78, 'HEALTH_REGISTER_PAGE')
    box('Machine_White', -16.8, -15.8, 20.4, 21.4, 2.6, 2.9, 'THERMOMETER_TRAY'); tube('Steel', [(-16.6, 20.9, 2.95), (-16.0, 20.9, 2.95)], 0.03, 'THERMOMETER')
    chair(-13.7, 24.4, -1, 'Fabric_Green', 'NURSE_CHAIR')
    box('Machine_White', -8.6, -7.0, 24.0, 25.6, 0, 0.25, 'WEIGHING_SCALE'); box('Machine_Glass', -8.4, -7.2, 24.6, 25.2, 0.25, 0.27, 'SCALE_DISPLAY')
    CUR[0] = '06_MEDICINE'
    box('Lab_Cab', 7.6, 15.0, D - 1.4, D, 0, 3.0, 'MEDICINE_CUPBOARD'); box('Lab_Top', 7.5, 15.1, D - 1.5, D, 3.0, 3.15, 'MEDICINE_CUPBOARD_TOP')
    for x in (9.4, 11.3, 13.2): box('Black_Matte', x - 0.05, x + 0.05, D - 1.43, D - 1.4, 1.8, 2.5, 'CUPBOARD_HANDLE')
    box('Shelf_White', 7.8, 14.8, D - 0.1, D, 4.2, 8.4, 'MEDICINE_CABINET_BACK')
    for (z0, z1) in ((4.1, 4.25), (8.35, 8.5)): box('Shelf_White', 7.75, 14.85, D - 1.05, D, z0, z1, 'MEDICINE_CABINET_TOP')
    for x in (7.8, 14.7): box('Shelf_White', x - 0.05, x + 0.1, D - 1.05, D, 4.2, 8.4, 'MEDICINE_CABINET_SIDE')
    for z in (5.6, 7.0): box('Shelf_White', 7.9, 14.7, D - 0.95, D, z - 0.06, z, 'MEDICINE_SHELF')
    for z in (4.3, 5.62, 7.02):
        xx = 8.2
        while xx < 14.3: box(random.choice(BOTTLE + ['Machine_White', 'Paper']), xx, xx + 0.4, D - 0.8, D - 0.3, z, z + random.uniform(0.5, 1.0), 'MEDICINE_BOX'); xx += 0.55
    box('Glass_Top', 7.85, 14.75, D - 1.02, D - 0.98, 4.25, 8.35, 'MEDICINE_CABINET_GLASS'); box('Steel', 11.27, 11.33, D - 1.05, D - 0.98, 4.25, 8.35, 'MEDICINE_CABINET_MULLION')
    box('Bin_Green', -12.4, -9.4, D - 0.6, D, 4.4, 7.4, 'FIRST_AID_BOX'); yplane('P13FirstAid', -12.3, -9.5, 4.5, 7.3, D - 0.62, 'FIRST_AID_FRONT')
    CUR[0] = '07_WASH_BASIN'
    box('Machine_White', 16.4, 19.2, D - 1.4, D, 2.6, 3.1, 'WASH_BASIN'); box('Machine_White', 17.4, 18.2, D - 0.8, D, 0, 2.6, 'WASH_BASIN_PEDESTAL')
    tube('Chrome', [(17.8, D - 0.2, 3.1), (17.8, D - 0.2, 3.7), (17.8, D - 0.8, 3.7), (17.8, D - 0.8, 3.45)], 0.05, 'BASIN_TAP')
    box('Chrome', 16.5, 19.1, D - 0.06, D, 4.0, 7.0, 'MIRROR')
    bplane('P13Rest', 8.0, 14.0, 6.6, 8.6, 0.02, 'REST_SIGN')
    for x in (-16.0, -13.4, -10.8): chair(x, 2.4, 1, 'Fabric_Seat', 'WAITING_CHAIR')
    plant(-18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-18.4, 9.0, 0.8, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'beds': ((-4, 3, 6.5), (18, 17, 2.4), 72),
               'nurse': ((6, 9, 6.2), (-15, 24, 3.0), 70)}

exec(_tail)
