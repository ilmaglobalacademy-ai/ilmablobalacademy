"""ILMA GLOBAL ACADEMY - Phase 8 concept interiors: Library, Science Lab, Computer Lab, Dining Hall. 1 BU = 1 ft.
usage: ILMA_ROOM=library|science|computer|dining python rooms8.py OUT SAMPLES CAM W H     (CAM: front | <name> | all)
Room: x -20..20, y 0..32, h 13. Tour door in the back wall (y = 0) at x = 0; windows on the left wall (x = -20)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
ROOM = os.environ.get('ILMA_ROOM', 'library')
random.seed({'library': 81, 'science': 82, 'computer': 83, 'dining': 84}[ROOM])
W, D, H = 20.0, 32.0, 13.0
P8 = lambda f: os.path.join(TEX, f)

# ------------------------------------------------------------- materials
imat('P8Sign', P8(f'p8_sign_{ROOM}.png'), 0.35, 0.35)
imat('P8Iqra', P8('p8_iqra.png'), 0.15, 0.6); imat('P8Periodic', P8('p8_periodic.png'), 0.15, 0.55); imat('P8Safety', P8('p8_safety.png'), 0.15, 0.6)
imat('P8Code', P8('p8_code.png'), 1.6, 0.08); imat('P8Blocks', P8('p8_blocks.png'), 1.6, 0.08); imat('P8Projector', P8('p8_projector.png'), 1.1, 0.4)
imat('P8Menu', P8('p8_menu.png'), 0.6, 0.3)
mat('Lab_Top', (0.03, 0.03, 0.035), 0.35); mat('Lab_Cab', (0.90, 0.91, 0.90), 0.45); mat('Lab_Door', (0.05, 0.22, 0.14), 0.4)
mat('Liquid_Blue', (0.05, 0.35, 0.9), 0.05, 0, (0.1, 0.4, 1.0), 0.6, 0.85); mat('Liquid_Green', (0.1, 0.8, 0.3), 0.05, 0, (0.2, 0.9, 0.3), 0.6, 0.85)
mat('Liquid_Amber', (0.95, 0.55, 0.05), 0.05, 0, (1.0, 0.55, 0.1), 0.6, 0.85); mat('Liquid_Red', (0.85, 0.08, 0.12), 0.05, 0, (0.9, 0.1, 0.15), 0.5, 0.85)
mat('Flame', (0.3, 0.5, 1.0), 0.3, 0, (0.3, 0.55, 1.0), 6.0, 0.8); mat('Black_Matte', (0.025, 0.025, 0.03), 0.55); mat('Key_Grey', (0.16, 0.16, 0.18), 0.5)
mat('PC_White', (0.88, 0.88, 0.89), 0.35); mat('LED_Green', (0.2, 1, 0.4), 0.3, 0, (0.2, 1.0, 0.4), 8.0); mat('LED_Blue', (0.2, 0.5, 1), 0.3, 0, (0.2, 0.5, 1.0), 6.0)
mat('Brass', (0.85, 0.62, 0.30), 0.25, 1.0); mat('Lamp_Shade', (0.03, 0.30, 0.15), 0.15, 0, None, 0, 1.0, 1.0); mat('Lamp_Glow', (1, 0.9, 0.7), 0.3, 0, (1.0, 0.85, 0.55), 14.0)
mat('Steel_Brushed', (0.70, 0.71, 0.72), 0.28, 1.0); mat('Tray_Steel', (0.78, 0.79, 0.80), 0.2, 1.0); mat('Plate', (0.97, 0.97, 0.95), 0.15)
mat('Rice', (0.96, 0.94, 0.86), 0.7); mat('Curry', (0.85, 0.45, 0.08), 0.5); mat('Dal', (0.95, 0.72, 0.15), 0.45); mat('Salad', (0.25, 0.6, 0.15), 0.6)
mat('Apple', (0.75, 0.05, 0.05), 0.35); mat('Banana', (0.95, 0.8, 0.15), 0.5); mat('Roti', (0.85, 0.65, 0.38), 0.8); mat('Water', (0.7, 0.85, 1.0), 0.05, 0, None, 0, 0.35)
mat('Bench_Wood', (0.42, 0.26, 0.13), 0.45, coat=0.3); mat('Red_Paint', (0.75, 0.04, 0.03), 0.3); mat('Beanbag_Green', (0.05, 0.28, 0.16), 0.85); mat('Beanbag_Cream', (0.85, 0.78, 0.62), 0.85)
mat('Cushion_Gold', (0.75, 0.52, 0.18), 0.8); mat('Fabric_Grey', (0.25, 0.27, 0.28), 0.85); mat('Bin_Green', (0.05, 0.35, 0.18), 0.4)

# ------------------------------------------------------------- helpers
def cone(m, x, y, z0, z1, r0, r1, n=16, name=None):
    me = bpy.data.meshes.new(name or m); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r0, radius2=r1, depth=z1 - z0)
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m])
    ob.location = (x, y, (z0 + z1) / 2); return link(ob)
def xplane(m, y0, y1, z0, z1, x, face=-1, name=None):      # vertical plane on a side wall; face -1 looks towards -x
    if face < 0: pts = [(x, y1, z0), (x, y0, z0), (x, y0, z1), (x, y1, z1)]
    else: pts = [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    return quad(m, pts, name=name)
def floor_quad(m, rep):
    quad(m, [(-W, 0, 0.002), (W, 0, 0.002), (W, D, 0.002), (-W, D, 0.002)], ((0, 0), (2 * W / rep, 0), (2 * W / rep, D / rep), (0, D / rep)), 'FLOOR')
def room_shell(floor_m, rep, wall='Wall_White'):
    CUR[0] = '01_ROOM_SHELL'
    box('Floor', -W, W, 0, D, -0.2, 0, 'FLOOR_BASE'); floor_quad(floor_m, rep)
    box('Ceiling', -W, W, 0, D, H, H + 0.3, 'CEILING')
    box(wall, -W, W, D, D + 0.4, 0, H, 'WALL_FRONT'); box('Wall_White', -W, W, -0.4, 0, 0, H, 'WALL_BACK')
    box(wall, W, W + 0.4, 0, D, 0, H, 'WALL_RIGHT')
    box('Wall_White', -W - 0.4, -W, 0, D, 0, 0.9, 'WALL_LEFT_SILL'); box('Wall_White', -W - 0.4, -W, 0, D, H - 0.7, H, 'WALL_LEFT_HEAD')
    for (x0, x1, y0, y1) in [(-W, W, -0.02, 0.0), (-W, W, D, D + 0.02)]: pass
    box('Wood_Dark' if 'Wood_Dark' in M else 'Frame_Wood', -W, W, D - 0.06, D, 0, 0.45, 'SKIRTING_FRONT'); box('Frame_Wood', W - 0.06, W, 0, D, 0, 0.45, 'SKIRTING_RIGHT')
    box('Frame_Wood', -W, -3.0, 0, 0.06, 0, 0.45, 'SKIRTING_BACK'); box('Frame_Wood', 3.0, W, 0, 0.06, 0, 0.45, 'SKIRTING_BACK')
    CUR[0] = '07_WINDOWS'
    quad('Outside', [(-W - 3, D, 0), (-W - 3, 0, 0), (-W - 3, 0, H + 2), (-W - 3, D, H + 2)], ((1, 0), (0, 0), (0, 1), (1, 1)), 'CAMPUS_VIEW_BACKDROP')
    for k in range(9): y = k * 4.0; box('Mullion', -W - 0.3, -W, y - 0.15, y + 0.15, 0.9, H - 0.7, 'WINDOW_MULLION')
    for z in (0.9, 4.0, H - 0.7): box('Mullion', -W - 0.3, -W, 0, D, z - 0.1, z + 0.1, 'WINDOW_TRANSOM')
    box('Wall_White', -W, -W + 0.8, 0, D, 0.9, 1.0, 'WINDOW_SILL')
    for (y0, y1) in [(0.3, 3.1), (D - 3.1, D - 0.3)]:
        folds = 7
        grid('P6Curtain', folds * 6, 4, lambda u, v, y0=y0, y1=y1: ((-W + 0.35 + 0.16 * math.sin(u * folds * 2 * math.pi) + 0.05 * v * math.sin(u * 9.0), y0 + (y1 - y0) * u, 0.5 + (H - 1.25) * v), (u * folds * 0.5, v)), 'CURTAIN_PLEATED')
    tube('Steel', [(-W + 0.38, 0.1, H - 0.7), (-W + 0.38, D - 0.1, H - 0.7)], 0.045, 'CURTAIN_ROD')
    # tour door frame (the tour adds the door leaf itself)
    CUR[0] = '01_ROOM_SHELL'
    for sx in (-1, 1): box('Frame_Wood', sx * 2.6 - 0.25, sx * 2.6 + 0.25, 0, 0.18, 0, 7.85, 'DOOR_ARCHITRAVE')
    box('Frame_Wood', -2.85, 2.85, 0, 0.18, 7.6, 7.95, 'DOOR_ARCHITRAVE_HEAD')
def ceiling_lights(rows, cols, tray=True):
    CUR[0] = '02_CEILING_AND_LIGHTS'
    for (x0, x1, y0, y1) in [(-W, W, 0, 2.5), (-W, W, D - 2.5, D), (-W, -W + 2.5, 0, D), (W - 2.5, W, 0, D)]:
        box('Ceiling', x0, x1, y0, y1, H - 0.9, H, 'CEILING_SOFFIT')
    for (x0, x1, y0, y1) in [(-W + 2.5, W - 2.5, 2.5, 2.62), (-W + 2.5, W - 2.5, D - 2.62, D - 2.5), (-W + 2.5, -W + 2.62, 2.5, D - 2.5), (W - 2.62, W - 2.5, 2.5, D - 2.5)]:
        box('Cove', x0, x1, y0, y1, H - 0.9, H - 0.8, 'COVE_LIGHT_STRIP')
    for x in cols:
        for y in rows: box('Panel_Light', x - 1.6, x + 1.6, y - 1.6, y + 1.6, H - 0.06, H - 0.01, 'CEILING_LED_PANEL'); box('Ceiling_Grid', x - 1.7, x + 1.7, y - 1.7, y + 1.7, H - 0.04, H - 0.02, 'CEILING_PANEL_FRAME')
    for x in (-13, 13): box('Mullion', x - 0.3, x + 0.3, 4, D - 4, H - 0.08, H - 0.03, 'AC_DIFFUSER')
def sign(zc=11.25, w=8.0):
    CUR[0] = '03_FEATURE_WALL'
    h = w / 4.0
    box('Gold', -w / 2 - 0.15, w / 2 + 0.15, D - 0.12, D, zc - h / 2 - 0.15, zc + h / 2 + 0.15, 'ROOM_SIGN_FRAME')
    yplane('P8Sign', -w / 2, w / 2, zc - h / 2, zc + h / 2, D - 0.14, 'ROOM_SIGN')
    box('Gold_Glow', -w / 2 - 0.3, w / 2 + 0.3, D - 0.3, D - 0.2, zc - h / 2 - 0.4, zc - h / 2 - 0.32, 'ROOM_SIGN_LIGHT')
def poster(m, x0, x1, z0, z1, y=None, name='POSTER', fm='Frame_Wood'):
    y = D if y is None else y
    box(fm, x0 - 0.15, x1 + 0.15, y - 0.1, y, z0 - 0.15, z1 + 0.15, name + '_FRAME'); yplane(m, x0, x1, z0, z1, y - 0.12, name)
def chair(x, y, face, seat='Fabric_Seat', name='CHAIR'):
    """school chair; face +1: sitter looks towards +y"""
    s = 1 if face > 0 else -1
    box(seat, x - 0.8, x + 0.8, y - 0.8, y + 0.8, 1.45, 1.6, name + '_SEAT')
    box(seat, x - 0.8, x + 0.8, y - s * 0.85 - 0.08, y - s * 0.85 + 0.08, 2.3, 3.4, name + '_BACK')
    for (dx, dy) in [(-0.7, -0.7), (0.7, -0.7), (-0.7, 0.7), (0.7, 0.7)]: tube('Steel', [(x + dx, y + dy, 0), (x + dx, y + dy, 1.45)], 0.05, name + '_LEG')
    for dx in (-0.7, 0.7): tube('Steel', [(x + dx, y - s * 0.7, 1.45), (x + dx, y - s * 0.85, 3.3)], 0.04, name + '_BACK_POST')
def stool(x, y, name='STOOL'):
    cyl('Black_Matte', x, y, 2.35, 2.5, 0.6, 20, name + '_SEAT')
    for k in range(4):
        a = math.radians(90 * k + 45); tube('Steel', [(x + 0.3 * math.cos(a), y + 0.3 * math.sin(a), 2.35), (x + 0.55 * math.cos(a), y + 0.55 * math.sin(a), 0)], 0.04, name + '_LEG')
    torus('Steel', x, y, 0.8, 0.48, 0.03, name + '_FOOT_RING')
def book_row(x0, x1, y0, y1, z, hmax=1.2, axis='x', lean=True):
    """a row of books standing on a shelf; books along x (axis 'x') or along y"""
    t = x0 if axis == 'x' else y0; end = x1 if axis == 'x' else y1
    while t < end - 0.15:
        w = random.uniform(0.12, 0.28)
        if t + w > end: break
        h = random.uniform(0.72, 1.0) * hmax; m = random.choice(BOOKS)
        if random.random() < 0.06: t += random.uniform(0.2, 0.5); continue
        if axis == 'x': box(m, t, t + w, y0 + random.uniform(0, 0.12), y1, z, z + h, 'BOOK')
        else: box(m, x0 + random.uniform(0, 0.12), x1, t, t + w, z, z + h, 'BOOK')
        t += w + 0.01
def bookcase_y(x0, x1, yb, face, z0, z1, n, name='BOOKCASE', depth=1.3):
    """bookcase against a wall, books facing -y (face=-1, back at yb) or +y (face=+1)"""
    yf = yb + face * depth; ya, yz = min(yb, yf), max(yb, yf)
    box('Wood', x0, x1, min(yb, yb + face * 0.1), max(yb, yb + face * 0.1), z0, z1, name + '_BACK')
    for k in range(n + 1):
        z = z0 + (z1 - z0) * k / n; box('Wood', x0, x1, ya, yz, z - 0.1, z, name + '_SHELF')
    xx = x0
    while xx <= x1 + 0.01:
        box('Wood', xx - 0.08, xx + 0.08, ya, yz, z0, z1, name + '_UPRIGHT'); xx += 3.0 if (x1 - xx) > 3.0 or abs(x1 - xx) < 0.01 else (x1 - xx)
    box('Wood', x0 - 0.1, x1 + 0.1, ya - 0.05, yz + 0.05, z1, z1 + 0.25, name + '_CROWN')
    for k in range(n):
        z = z0 + (z1 - z0) * k / n
        book_row(x0 + 0.15, x1 - 0.15, ya + 0.15 if face < 0 else ya + 0.15, yz - 0.1, z, min(1.25, (z1 - z0) / n - 0.25), 'x')
        box('Cove', x0 + 0.1, x1 - 0.1, (yf - face * 0.12) - 0.03, (yf - face * 0.12) + 0.03, z + (z1 - z0) / n - 0.22, z + (z1 - z0) / n - 0.14, name + '_LED')
def bookcase_x(y0, y1, xb, face, z0, z1, n, name='BOOKCASE', depth=1.3):
    xf = xb + face * depth; xa, xz = min(xb, xf), max(xb, xf)
    box('Wood', min(xb, xb + face * 0.1), max(xb, xb + face * 0.1), y0, y1, z0, z1, name + '_BACK')
    for k in range(n + 1):
        z = z0 + (z1 - z0) * k / n; box('Wood', xa, xz, y0, y1, z - 0.1, z, name + '_SHELF')
    yy = y0
    while yy <= y1 + 0.01:
        box('Wood', xa, xz, yy - 0.08, yy + 0.08, z0, z1, name + '_UPRIGHT'); yy += 3.0 if (y1 - yy) > 3.0 or abs(y1 - yy) < 0.01 else (y1 - yy)
    box('Wood', xa - 0.05, xz + 0.05, y0 - 0.1, y1 + 0.1, z1, z1 + 0.25, name + '_CROWN')
    for k in range(n):
        z = z0 + (z1 - z0) * k / n
        book_row(xa + 0.15, xz - 0.1, y0 + 0.15, y1 - 0.15, z, min(1.25, (z1 - z0) / n - 0.25), 'y')
        box('Cove', xf - face * 0.12 - 0.03, xf - face * 0.12 + 0.03, y0 + 0.1, y1 - 0.1, z + (z1 - z0) / n - 0.22, z + (z1 - z0) / n - 0.14, name + '_LED')
def plant(x, y, s=1.0, pot='Pot_White', name='PLANT'):
    cyl(pot, x, y, 0, 1.4 * s, 0.6 * s, 16, name + '_POT'); leafy(x, y, 1.6 * s + 0.4, 1.2 * s, 26, name + '_LEAVES')
def bin_(x, y, name='DUSTBIN'):
    cyl('Bin_Green', x, y, 0, 1.6, 0.45, 16, name); cyl('Steel_Brushed', x, y, 1.6, 1.75, 0.48, 16, name + '_LID')
def extinguisher(x, y, wall_x=None, name='FIRE_EXTINGUISHER'):
    cyl('Red_Paint', x, y, 2.2, 3.9, 0.25, 16, name); sphere('Red_Paint', x, y, 3.9, 0.25, name + '_TOP', 1, 1, 0.6)
    cyl('Black_Matte', x, y, 4.0, 4.25, 0.08, 8, name + '_VALVE'); tube('Black_Matte', [(x, y, 4.15), (x + 0.25, y - 0.2, 4.1), (x + 0.3, y - 0.25, 3.2)], 0.035, name + '_HOSE')

camdefs = {}
# =============================================================== LIBRARY
if ROOM == 'library':
    room_shell('P6Wood', 7.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    sign(11.2, 8.0)
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', -3.2, 3.2, D - 0.08, D, 0, H - 0.9, 'IQRA_PANEL_GREEN')
    poster('P8Iqra', -2.4, 2.4, 2.6, 9.0, D - 0.08, 'IQRA_POSTER', 'Gold')
    for sx in (-1, 1): box('Gold_Glow', sx * 3.2 - 0.05, sx * 3.2 + 0.05, D - 0.2, D - 0.1, 0, H - 0.9, 'IQRA_PANEL_LIGHT')
    CUR[0] = '04_BOOKCASES'
    bookcase_y(-18.0, -3.8, D, -1, 0, 9.6, 6, 'FRONT_BOOKCASE_L'); bookcase_y(3.8, 18.0, D, -1, 0, 9.6, 6, 'FRONT_BOOKCASE_R')
    bookcase_x(2.6, 28.0, W, -1, 0, 9.6, 6, 'RIGHT_WALL_BOOKCASE')
    for (y0, y1) in [(12.5, 22.5)]:                       # low double-sided island bookcase near the windows
        bookcase_x(y0, y1, -12.0, 1, 0, 4.6, 3, 'ISLAND_BOOKCASE_A'); bookcase_x(y0, y1, -12.0, -1, 0, 4.6, 3, 'ISLAND_BOOKCASE_B')
        for yy in (14.0, 17.5, 21.0): cyl('Pot_White', -12.0, yy, 4.85, 5.5, 0.35, 12, 'ISLAND_POT'); leafy(-12.0, yy, 5.8, 0.55, 12, 'ISLAND_PLANT')
    CUR[0] = '05_READING_TABLES'
    for tx in (-1.5, 8.5):
        for ty in (9.0, 16.5, 24.0):
            box('Wood', tx - 3.6, tx + 3.6, ty - 1.6, ty + 1.6, 2.6, 2.75, 'READING_TABLE_TOP')
            quad('P6Wood', [(tx - 3.6, ty - 1.6, 2.752), (tx + 3.6, ty - 1.6, 2.752), (tx + 3.6, ty + 1.6, 2.752), (tx - 3.6, ty + 1.6, 2.752)], ((0, 0), (1, 0), (1, 0.45), (0, 0.45)), 'READING_TABLE_GRAIN')
            for dx in (-3.2, 3.2): box('Frame_Wood', tx + dx - 0.15, tx + dx + 0.15, ty - 1.3, ty + 1.3, 0, 2.6, 'READING_TABLE_LEG')
            box('Frame_Wood', tx - 3.0, tx + 3.0, ty - 0.08, ty + 0.08, 1.9, 2.3, 'READING_TABLE_RAIL')
            for dx in (-1.8, 1.8):
                chair(tx + dx, ty - 2.3, 1, 'Fabric_Green', 'READING_CHAIR'); chair(tx + dx, ty + 2.3, -1, 'Fabric_Green', 'READING_CHAIR')
            for dx in (-1.8, 1.8):                         # green banker's lamps
                lx = tx + dx * 0.0 + (dx * 0.55)
                cyl('Brass', lx, ty, 2.75, 2.85, 0.28, 16, 'LAMP_BASE'); tube('Brass', [(lx, ty, 2.85), (lx, ty, 3.75)], 0.035, 'LAMP_STEM')
                sh = cyl('Lamp_Shade', lx, ty, 3.75, 3.95, 0.24, 16, 'LAMP_SHADE'); sh.scale = (2.6, 1.0, 1.0)
                box('Lamp_Glow', lx - 0.5, lx + 0.5, ty - 0.14, ty + 0.14, 3.72, 3.75, 'LAMP_GLOW')
            for k in range(3):                             # open books and a few stacked
                bx = tx + random.uniform(-3.0, 3.0); by = ty + random.choice((-1, 1)) * 0.9
                box('Paper', bx - 0.5, bx + 0.5, by - 0.35, by + 0.35, 2.75, 2.8, 'OPEN_BOOK'); box(random.choice(BOOKS), bx - 0.52, bx + 0.52, by - 0.37, by + 0.37, 2.75, 2.77, 'OPEN_BOOK_COVER')
    CUR[0] = '06_READING_CORNER'
    floor_q = quad('Rug', [(-19.2, 3.0, 0.01), (-13.6, 3.0, 0.01), (-13.6, 10.5, 0.01), (-19.2, 10.5, 0.01)], name='READING_RUG') if 'Rug' in M else None
    if floor_q is None:
        imat('Rug', os.path.join(TEX, 'rug.png'), 0, 0.9)
        quad('Rug', [(-19.2, 3.0, 0.01), (-13.6, 3.0, 0.01), (-13.6, 10.5, 0.01), (-19.2, 10.5, 0.01)], name='READING_RUG')
    for (bx, by, m) in [(-17.6, 5.0, 'Beanbag_Green'), (-15.2, 6.2, 'Beanbag_Cream'), (-17.4, 8.8, 'Beanbag_Green')]:
        sphere(m, bx, by, 0.9, 1.15, 'BEANBAG', 1, 1, 0.75, 20)
    cyl('Wood', -15.6, 8.9, 1.3, 1.4, 0.8, 24, 'CORNER_TABLE'); cyl('Wood', -15.6, 8.9, 0, 1.3, 0.12, 8, 'CORNER_TABLE_LEG')
    cyl('Brass', -18.8, 10.6, 0, 0.12, 0.45, 16, 'FLOOR_LAMP_BASE'); tube('Brass', [(-18.8, 10.6, 0.1), (-18.8, 10.6, 5.6), (-18.2, 10.2, 6.0)], 0.05, 'FLOOR_LAMP_POLE')
    cyl('Lamp_Shade', -18.2, 10.2, 5.6, 6.3, 0.55, 20, 'FLOOR_LAMP_SHADE'); cyl('Lamp_Glow', -18.2, 10.2, 5.58, 5.6, 0.5, 20, 'FLOOR_LAMP_GLOW')
    cyl('Steel', -14.6, 3.6, 0, 2.6, 0.12, 8, 'GLOBE_STAND'); sphere('P6Globe', -14.6, 3.6, 3.4, 0.8, 'LIBRARY_GLOBE', 1, 1, 1, 24); torus('Brass', -14.6, 3.6, 3.4, 0.86, 0.04, 'GLOBE_MERIDIAN')
    CUR[0] = '08_LIBRARIAN_DESK'
    box('Wood', 10.0, 17.0, 3.0, 5.0, 0, 3.4, 'LIBRARIAN_DESK'); box('Green_Wall', 10.0, 17.0, 2.95, 3.0, 0.4, 3.0, 'LIBRARIAN_DESK_FRONT')
    box('Wood', 9.8, 17.2, 2.8, 5.2, 3.4, 3.55, 'LIBRARIAN_DESK_TOP'); text('LIBRARY DESK', 'Gold_Letter', 13.5, 2.9, 1.5, 0.36, FB, 'LIBRARIAN_DESK_TEXT', 0.01)
    box('Bezel', 12.3, 14.7, 4.4, 4.5, 3.9, 5.4, 'LIBRARIAN_MONITOR'); yplane('P8Code', 12.4, 14.6, 4.0, 5.3, 4.39, 'LIBRARIAN_SCREEN_BACK') if False else None
    xplane('Screen', 4.4, 4.4, 0, 0, 0) if False else None
    cyl('Steel', 13.5, 4.6, 3.55, 3.9, 0.08, 8, 'LIBRARIAN_MONITOR_STAND')
    for k in range(4): box(random.choice(BOOKS), 15.3, 16.6, 3.4 + 0.15 * k, 4.4 - 0.1 * k, 3.55 + 0.2 * k, 3.75 + 0.2 * k, 'RETURNED_BOOKS')
    chair(13.5, 6.4, -1, 'Fabric_Green', 'LIBRARIAN_CHAIR')
    plant(18.6, 30.4, 1.1, 'Pot_White', 'CORNER_PLANT'); plant(-18.6, 30.4, 1.0, 'Pot_White', 'CORNER_PLANT')
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.5), 82), 'tables': ((-6, 3.5, 7.5), (8.5, 20, 2.5), 70),
               'corner': ((-8, 14, 6.0), (-18, 5, 2.0), 70), 'shelves': ((4, 10, 5.5), (20, 20, 5), 72)}

# =============================================================== SCIENCE LAB
elif ROOM == 'science':
    room_shell('P6Floor', 6.0)
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    sign(11.4, 7.2)
    CUR[0] = '03_FEATURE_WALL'
    poster('P8Periodic', -5.0, 5.0, 3.6, 9.71, None, 'PERIODIC_TABLE', 'Steel')
    poster('P8Safety', -10.6, -7.4, 4.2, 8.47, None, 'LAB_SAFETY_RULES', 'Steel')
    box('Whiteboard', 6.6, 12.0, D - 0.1, D, 4.0, 8.4, 'LAB_WHITEBOARD_BACK') if 'Whiteboard' in M else None
    yplane('Whiteboard', 6.7, 11.9, 4.1, 8.3, D - 0.12, 'LAB_WHITEBOARD')
    # teacher's demonstration bench
    CUR[0] = '04_LAB_BENCHES'
    def bench(x0, x1, y0, y1, name, sink=True, stools=(-1, 1)):
        box('Lab_Cab', x0 + 0.15, x1 - 0.15, y0 + 0.2, y1 - 0.2, 0, 2.85, name + '_CABINET')
        for (yy, s) in [(y0 + 0.19, -1), (y1 - 0.19, 1)]:
            xx = x0 + 0.3
            while xx + 1.4 <= x1 - 0.2:
                box('Lab_Door', xx, xx + 1.3, yy - 0.02 if s < 0 else yy, yy if s < 0 else yy + 0.02, 0.3, 2.6, name + '_DOOR'); box('Steel', xx + 0.55, xx + 0.75, yy - 0.05 if s < 0 else yy + 0.02, yy - 0.02 if s < 0 else yy + 0.05, 2.2, 2.3, name + '_HANDLE'); xx += 1.45
        box('Lab_Top', x0, x1, y0, y1, 2.85, 3.05, name + '_TOP')
        cx = (x0 + x1) / 2; cy = (y0 + y1) / 2
        if sink:
            box('Steel_Brushed', cx - 0.7, cx + 0.7, cy - 0.45, cy + 0.45, 3.04, 3.06, name + '_SINK'); box('Black_Matte', cx - 0.6, cx + 0.6, cy - 0.35, cy + 0.35, 3.05, 3.07, name + '_SINK_BOWL')
            tube('Steel_Brushed', [(cx, cy + 0.55, 3.05), (cx, cy + 0.55, 4.3), (cx, cy + 0.2, 4.45), (cx, cy + 0.05, 4.1)], 0.05, name + '_GOOSENECK_TAP')
            for dx in (-0.25, 0.25): cyl('Steel_Brushed', cx + dx, cy + 0.55, 3.05, 3.4, 0.05, 8, name + '_GAS_VALVE')
        for (sxs, side) in [(stools, -1), (stools, 1)]:
            pass
        return cx, cy
    def glassware(x, y, kind, liq):
        if kind == 'beaker':
            cyl('Glass', x, y, 3.05, 3.6, 0.2, 16, 'BEAKER'); cyl(liq, x, y, 3.07, 3.32, 0.18, 16, 'BEAKER_LIQUID')
        elif kind == 'flask':
            cone('Glass', x, y, 3.05, 3.5, 0.26, 0.07, 16, 'CONICAL_FLASK'); cyl('Glass', x, y, 3.5, 3.75, 0.07, 12, 'FLASK_NECK'); cone(liq, x, y, 3.07, 3.25, 0.23, 0.15, 16, 'FLASK_LIQUID')
        elif kind == 'round':
            sphere('Glass', x, y, 3.3, 0.24, 'ROUND_FLASK', 1, 1, 1, 16); cyl('Glass', x, y, 3.5, 3.8, 0.06, 12, 'ROUND_FLASK_NECK'); sphere(liq, x, y, 3.24, 0.17, 'ROUND_FLASK_LIQUID', 1, 1, 0.7, 12)
        elif kind == 'tubes':
            box('Wood', x - 0.45, x + 0.45, y - 0.12, y + 0.12, 3.05, 3.35, 'TEST_TUBE_RACK')
            for k in range(5):
                xx = x - 0.36 + k * 0.18; cyl('Glass', xx, y, 3.1, 3.75, 0.04, 8, 'TEST_TUBE'); cyl(random.choice(['Liquid_Blue', 'Liquid_Green', 'Liquid_Amber', 'Liquid_Red']), xx, y, 3.12, 3.38, 0.032, 8, 'TEST_TUBE_LIQUID')
    def microscope(x, y, face=-1):
        s = face
        box('Black_Matte', x - 0.3, x + 0.3, y - 0.4, y + 0.4, 3.05, 3.15, 'MICROSCOPE_BASE')
        tube('PC_White', [(x, y - s * 0.3, 3.15), (x, y - s * 0.35, 3.7), (x, y - s * 0.15, 4.0)], 0.07, 'MICROSCOPE_ARM')
        box('Black_Matte', x - 0.22, x + 0.22, y - 0.2, y + 0.2, 3.45, 3.5, 'MICROSCOPE_STAGE'); box('Glass', x - 0.12, x + 0.12, y - 0.05, y + 0.05, 3.5, 3.51, 'MICROSCOPE_SLIDE')
        cyl('PC_White', x, y, 3.6, 3.95, 0.08, 12, 'MICROSCOPE_NOSEPIECE'); cyl('Steel', x, y, 3.5, 3.62, 0.03, 8, 'MICROSCOPE_OBJECTIVE')
        tube('Black_Matte', [(x, y - s * 0.05, 3.95), (x, y + s * 0.2, 4.35)], 0.045, 'MICROSCOPE_EYEPIECE')
        cyl('Steel', x + 0.32, y - s * 0.3, 3.6, 3.7, 0.06, 10, 'MICROSCOPE_FOCUS_KNOB')
    def burner(x, y):
        cyl('Steel', x, y, 3.05, 3.1, 0.14, 12, 'BUNSEN_BASE'); cyl('Steel_Brushed', x, y, 3.1, 3.55, 0.04, 8, 'BUNSEN_BARREL'); cone('Flame', x, y, 3.55, 3.85, 0.04, 0.005, 10, 'BUNSEN_FLAME')
        tube('Black_Matte', [(x, y, 3.08), (x + 0.4, y + 0.3, 3.06)], 0.02, 'BUNSEN_HOSE')
    LIQ = ['Liquid_Blue', 'Liquid_Green', 'Liquid_Amber', 'Liquid_Red']
    for bx in (-8.0, 8.0):
        for by in (9.0, 15.5, 22.0):
            cx, cy = bench(bx - 6.0, bx + 6.0, by - 1.7, by + 1.7, 'LAB_BENCH')
            for (k, dx) in enumerate((-4.6, -2.6, 2.6, 4.6)):
                for side in (-1, 1):
                    xx = cx + dx; yy = cy + side * 1.05
                    kind = ['beaker', 'flask', 'tubes', 'round'][(k + (side > 0) + int(bx > 0)) % 4]
                    if k == 1 and side < 0: microscope(xx, yy, side)
                    elif k == 2 and side > 0: burner(xx, yy)
                    else: glassware(xx + random.uniform(-0.3, 0.3), yy, kind, random.choice(LIQ))
                    stool(xx, cy + side * 2.75, 'LAB_STOOL')
            box('Paper', cx - 1.5, cx - 0.7, cy - 0.3, cy + 0.3, 3.05, 3.07, 'LAB_WORKSHEET')
    CUR[0] = '05_DEMO_BENCH'
    bench(-5.0, 5.0, 25.8, 28.4, 'DEMO_BENCH', sink=True)
    microscope(-2.6, 27.1, 1); glassware(2.4, 27.1, 'flask', 'Liquid_Blue'); glassware(3.2, 26.9, 'beaker', 'Liquid_Green'); burner(-3.6, 27.3)
    box('Bezel', -1.4, -0.4, 26.5, 26.6, 3.05, 3.75, 'DEMO_TABLET_STAND') if False else None
    CUR[0] = '06_FUME_HOOD_AND_STORAGE'
    box('Lab_Cab', 12.5, 19.6, 28.6, D, 0, 3.0, 'FUME_HOOD_BASE'); box('Lab_Top', 12.4, 19.7, 28.4, D, 3.0, 3.2, 'FUME_HOOD_TOP')
    box('Lab_Cab', 12.5, 12.8, 28.6, D, 3.2, 8.4, 'FUME_HOOD_SIDE'); box('Lab_Cab', 19.3, 19.6, 28.6, D, 3.2, 8.4, 'FUME_HOOD_SIDE')
    box('Lab_Cab', 12.5, 19.6, 28.4, D, 8.4, 9.6, 'FUME_HOOD_CANOPY'); box('Glass', 12.8, 19.3, 28.55, 28.62, 5.2, 8.4, 'FUME_HOOD_SASH'); box('Steel', 12.8, 19.3, 28.5, 28.62, 5.1, 5.25, 'FUME_HOOD_SASH_HANDLE')
    box('Panel_Light', 12.9, 19.2, 30.0, 31.6, 8.35, 8.4, 'FUME_HOOD_LIGHT'); text('FUME HOOD', 'Cream_Letter', 16.05, 28.36, 8.75, 0.4, FB, 'FUME_HOOD_TEXT', 0.01)
    glassware(14.5, 30.5, 'round', 'Liquid_Amber'); glassware(16.5, 30.6, 'flask', 'Liquid_Red')
    tube('Steel', [(16, 31.5, 9.6), (16, 31.5, H)], 0.4, 'FUME_HOOD_DUCT')
    for (y0, y1) in [(3.0, 11.0), (18.0, 26.0)]:              # chemical storage with glass doors (right wall)
        box('Lab_Cab', W - 1.8, W, y0, y1, 0, 7.6, 'CHEMICAL_CABINET'); box('Glass', W - 1.85, W - 1.8, y0 + 0.1, y1 - 0.1, 3.0, 7.4, 'CHEMICAL_CABINET_GLASS')
        box('Lab_Door', W - 1.85, W - 1.8, y0 + 0.1, y1 - 0.1, 0.2, 2.8, 'CHEMICAL_CABINET_DOOR')
        for z in (3.1, 4.6, 6.1):
            box('Lab_Cab', W - 1.7, W, y0, y1, z - 0.06, z, 'CHEMICAL_SHELF'); yy = y0 + 0.4
            while yy < y1 - 0.4:
                m = random.choice(['Liquid_Amber', 'Glass', 'Liquid_Blue', 'Paper', 'Liquid_Green']); r = random.uniform(0.13, 0.22)
                cyl(m, W - 0.9, yy, z, z + random.uniform(0.5, 0.9), r, 10, 'CHEMICAL_BOTTLE'); yy += r * 2 + 0.12
        text('CHEMICALS', 'Gold_Letter', W - 1.9, (y0 + y1) / 2, 7.9, 0.42, FB, 'CHEMICAL_LABEL', 0.01).rotation_euler = (math.radians(90), 0, math.radians(-90))
    box('Lab_Cab', W - 1.4, W, 12.5, 16.5, 0, 0.1, 'EYE_WASH_BASE'); box('LED_Green', W - 0.1, W - 0.05, 13.6, 15.4, 6.0, 6.6, 'EYE_WASH_SIGN_GLOW'); text('EYE WASH', 'Cream_Letter', W - 0.12, 14.5, 6.3, 0.3, FB, 'EYE_WASH_TEXT', 0.01).rotation_euler = (math.radians(90), 0, math.radians(-90))
    tube('Steel_Brushed', [(W - 0.2, 14.5, 3.4), (W - 0.8, 14.5, 3.6)], 0.05, 'EYE_WASH_STATION'); cyl('Steel_Brushed', W - 0.85, 14.5, 3.55, 3.7, 0.22, 12, 'EYE_WASH_BOWL')
    extinguisher(W - 0.4, 17.0); bin_(-18.4, 1.6, 'LAB_DUSTBIN'); plant(-18.6, 30.4, 1.0, 'Pot_White', 'CORNER_PLANT')
    # human skeleton model? (kept simple: molecule model on the demo bench)
    for (dx, dz, m) in [(0, 0, 'Liquid_Red'), (0.35, 0.25, 'PC_White'), (-0.35, 0.25, 'PC_White')]:
        sphere(m, 0.8 + dx, 27.2, 3.5 + dz, 0.14 if m == 'Liquid_Red' else 0.1, 'WATER_MOLECULE_MODEL')
    for dx in (0.35, -0.35): tube('Steel', [(0.8, 27.2, 3.5), (0.8 + dx, 27.2, 3.75)], 0.02, 'MOLECULE_BOND')
    cyl('Black_Matte', 0.8, 27.2, 3.05, 3.15, 0.15, 12, 'MOLECULE_STAND'); tube('Steel', [(0.8, 27.2, 3.15), (0.8, 27.2, 3.36)], 0.02, 'MOLECULE_ROD')
    camdefs = {'front': ((0, 1.2, 7.5), (0, 32, 5.0), 82), 'bench': ((-3, 6.0, 5.8), (-10, 15.5, 2.6), 62),
               'wall': ((0, 14, 6.5), (0, 32, 6.5), 70), 'hood': ((6, 20, 6.0), (17, 30, 5), 70)}

# =============================================================== COMPUTER LAB
elif ROOM == 'computer':
    room_shell('P6Floor', 6.0)
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    sign(11.6, 7.2)
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', -9.2, 9.2, D - 0.06, D, 0.0, H - 0.9, 'SCREEN_WALL_GREEN')
    box('Black_Matte', -7.3, 7.3, D - 0.2, D - 0.06, 2.4, 10.55, 'PROJECTOR_SCREEN_BORDER'); yplane('P8Projector', -7.0, 7.0, 2.6, 10.475, D - 0.22, 'PROJECTOR_SCREEN')
    box('Black_Matte', -0.9, 0.9, 14.0, 15.4, H - 1.1, H - 0.6, 'CEILING_PROJECTOR'); cyl('Glass', 0, 15.45, H - 0.85, H - 0.85 + 0.01, 0.2, 16, 'PROJECTOR_LENS') if False else None
    tube('Steel', [(0, 14.7, H - 0.6), (0, 14.7, H)], 0.06, 'PROJECTOR_MOUNT'); box('LED_Blue', -0.6, -0.4, 15.38, 15.42, H - 0.9, H - 0.85, 'PROJECTOR_LED')
    CUR[0] = '04_PC_ROWS'
    k = 0
    for ry in (8.0, 13.5, 19.0, 24.0):
        for (x0, x1) in [(-17.5, -2.2), (2.2, 17.5)]:
            box('PC_White', x0, x1, ry - 1.2, ry + 1.2, 2.5, 2.65, 'PC_DESK_TOP'); box('Bench_Wood', x0, x1, ry - 1.2, ry + 1.2, 2.649, 2.651, 'PC_DESK_EDGE') if False else None
            quad('P6Wood', [(x0, ry - 1.2, 2.652), (x1, ry - 1.2, 2.652), (x1, ry + 1.2, 2.652), (x0, ry + 1.2, 2.652)], ((0, 0), ((x1 - x0) / 8, 0), ((x1 - x0) / 8, 0.3), (0, 0.3)), 'PC_DESK_WOOD')
            box('Desk_Frame', x0 + 0.1, x1 - 0.1, ry + 1.0, ry + 1.15, 0.3, 2.5, 'PC_DESK_MODESTY_PANEL')
            for xx in (x0 + 0.15, x1 - 0.15): box('Desk_Frame', xx - 0.08, xx + 0.08, ry - 1.1, ry + 1.1, 0, 2.5, 'PC_DESK_LEG')
            box('Black_Matte', x0 + 0.2, x1 - 0.2, ry + 0.75, ry + 1.0, 2.1, 2.35, 'CABLE_TRAY')     # cable management tray under the desk
            n = 5; step = (x1 - x0) / n
            for i in range(n):
                cx = x0 + step * (i + 0.5); k += 1
                box('Bezel', cx - 0.95, cx + 0.95, ry + 0.55, ry + 0.65, 3.15, 4.4, 'MONITOR_BEZEL')
                yplane('P8Code' if (i + (ry > 15)) % 2 == 0 else 'P8Blocks', cx - 0.88, cx + 0.88, 3.22, 4.33, ry + 0.54, 'MONITOR_SCREEN')
                box('Bezel', cx - 0.1, cx + 0.1, ry + 0.66, ry + 0.74, 2.65, 3.4, 'MONITOR_STAND'); box('Bezel', cx - 0.35, cx + 0.35, ry + 0.5, ry + 0.85, 2.65, 2.68, 'MONITOR_FOOT')
                box('Key_Grey', cx - 0.75, cx + 0.75, ry - 0.45, ry - 0.0, 2.65, 2.7, 'KEYBOARD'); grid('Black_Matte', 1, 1, lambda u, v, cx=cx, ry=ry: ((cx - 0.7 + 1.4 * u, ry - 0.42 + 0.38 * v, 2.705), (u, v)), 'KEYBOARD_KEYS')
                sphere('Black_Matte', cx + 1.05, ry - 0.2, 2.68, 0.1, 'MOUSE', 0.75, 1.15, 0.45, 10); box('Key_Grey', cx + 0.8, cx + 1.35, ry - 0.55, ry + 0.1, 2.65, 2.66, 'MOUSE_PAD')
                box('Black_Matte', cx - 0.3, cx + 0.3, ry + 0.1, ry + 1.05, 0.05, 1.9, 'PC_TOWER'); box('LED_Blue', cx - 0.05, cx + 0.05, ry + 0.09, ry + 0.1, 1.6, 1.75, 'PC_TOWER_LED')
                tube('Black_Matte', [(cx, ry + 0.7, 3.2), (cx + 0.05, ry + 0.9, 2.7), (cx + 0.1, ry + 0.95, 2.35)], 0.025, 'MONITOR_CABLE')
                tube('Black_Matte', [(cx - 0.6, ry - 0.05, 2.66), (cx - 0.6, ry + 0.5, 2.66), (cx - 0.5, ry + 0.9, 2.4)], 0.015, 'KEYBOARD_CABLE')
                tube('Black_Matte', [(cx + 0.1, ry + 1.0, 1.7), (cx + 0.2, ry + 0.95, 2.1)], 0.03, 'TOWER_CABLE')
                CUR[0] = '05_CHAIRS'
                chair(cx, ry - 1.9, 1, 'Fabric_Seat', 'LAB_CHAIR')
                CUR[0] = '04_PC_ROWS'
            tube('Black_Matte', [(x0 + 0.4, ry + 0.9, 2.2), (x0 + 0.4, ry + 0.95, 0.05), (x0 + 0.4, ry + 1.4, 0.03)], 0.06, 'CABLE_DROP')
        box('Steel', -17.5, 17.5, ry + 1.3, ry + 1.6, 0.0, 0.08, 'FLOOR_CABLE_RACEWAY')
    CUR[0] = '06_TEACHER_DESK'
    box('Wood', -16.0, -10.0, 27.2, 29.6, 2.65, 2.8, 'TEACHER_PC_DESK'); box('Green_Wall', -16.0, -10.0, 27.15, 27.2, 0.3, 2.65, 'TEACHER_DESK_FRONT')
    for xx in (-15.9, -10.1): box('Desk_Frame', xx - 0.08, xx + 0.08, 27.3, 29.5, 0, 2.65, 'TEACHER_DESK_LEG')
    box('Bezel', -14.2, -11.8, 28.8, 28.9, 3.3, 4.8, 'TEACHER_MONITOR'); bplane('P8Code', -14.1, -11.9, 3.37, 4.73, 28.91, 'TEACHER_SCREEN') if False else None
    xplane('P8Code', 27.0, 27.0, 0, 0, 0) if False else None
    quad('P8Code', [(-11.9, 28.92, 3.37), (-14.1, 28.92, 3.37), (-14.1, 28.92, 4.73), (-11.9, 28.92, 4.73)], name='TEACHER_SCREEN')
    office_ch = chair(-13.0, 30.4, -1, 'Fabric_Green', 'TEACHER_CHAIR')
    CUR[0] = '07_SERVER_AND_EXTRAS'
    box('Black_Matte', 16.6, 19.6, 27.6, 30.6, 0, 7.0, 'NETWORK_RACK'); box('Glass', 16.55, 19.65, 27.55, 27.6, 0.2, 6.8, 'NETWORK_RACK_DOOR')
    for z in [0.8 + 0.55 * i for i in range(11)]:
        box('Key_Grey', 16.8, 19.4, 27.62, 27.7, z, z + 0.4, 'RACK_UNIT')
        for j in range(6): box('LED_Green' if (j + int(z * 10)) % 3 else 'LED_Blue', 17.0 + j * 0.25, 17.08 + j * 0.25, 27.58, 27.62, z + 0.25, z + 0.31, 'RACK_LED')
    tube('Black_Matte', [(18.1, 30.0, 7.0), (18.1, 30.0, H - 0.9), (18.1, 2.0, H - 0.9)], 0.18, 'CEILING_CABLE_TRAY') if False else None
    box('Steel', W - 0.9, W - 0.5, 2.0, 30.0, H - 1.6, H - 1.4, 'WALL_CABLE_TRAY')
    for y in range(3, 30, 3): tube('Black_Matte', [(W - 0.7, y, H - 1.4), (W - 0.7, y + 1.5, H - 1.45)], 0.04, 'TRAY_CABLE')
    box('Whiteboard', W - 0.1, W, 6.0, 16.0, 3.8, 8.0, 'RIGHT_WHITEBOARD_BACK') if False else None
    xplane('Whiteboard', 6.0, 16.0, 3.9, 7.9, W - 0.06, -1, 'RIGHT_WHITEBOARD'); box('Steel', W - 0.12, W, 5.85, 16.15, 3.75, 3.9, 'RIGHT_WHITEBOARD_TRAY')
    bin_(-18.4, 1.6, 'LAB_DUSTBIN'); plant(-18.6, 30.4, 1.0, 'Pot_White', 'CORNER_PLANT'); extinguisher(W - 0.4, 2.6)
    camdefs = {'front': ((0, 1.2, 7.5), (0, 32, 5.0), 82), 'row': ((-1.0, 4.5, 5.0), (-12, 12, 3.0), 66),
               'screen': ((0, 11.0, 5.2), (0, 32, 6.5), 66), 'pc': ((-8.0, 5.6, 4.4), (-8.0, 8.6, 3.5), 58)}

# =============================================================== DINING HALL
else:
    room_shell('P6Floor', 6.0)
    ceiling_lights((7, 14, 21), (-12, 0, 12))
    sign(11.6, 7.2)
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', -W, W, D - 0.06, D, 3.4, H - 0.9, 'KITCHEN_WALL_GREEN')
    poster('P8Menu', -4.2, 4.2, 4.6, 10.6, D - 0.06, 'MENU_BOARD', 'Gold')
    # serving counter + open kitchen behind it
    CUR[0] = '04_SERVING_COUNTER'
    CY0, CY1 = 24.6, 27.0
    box('Steel_Brushed', -15.0, 15.0, CY0, CY1, 0, 3.0, 'SERVING_COUNTER'); box('Green_Wall', -15.0, 15.0, CY0 - 0.05, CY0, 0.3, 2.6, 'SERVING_COUNTER_FRONT')
    box('Gold', -15.0, 15.0, CY0 - 0.08, CY0 - 0.05, 2.55, 2.65, 'SERVING_COUNTER_GOLD_LINE')
    box('Steel_Brushed', -15.2, 15.2, CY0 - 0.9, CY0, 2.6, 2.7, 'TRAY_SLIDE')
    for k in range(4): tube('Steel_Brushed', [(-15.2, CY0 - 0.2 - 0.2 * k, 2.72), (15.2, CY0 - 0.2 - 0.2 * k, 2.72)], 0.025, 'TRAY_SLIDE_RAIL')
    box('Steel_Brushed', -15.0, 15.0, CY0, CY1, 3.0, 3.1, 'COUNTER_TOP')
    box('Glass', -14.8, 14.8, CY0 + 0.1, CY0 + 0.15, 3.9, 5.2, 'SNEEZE_GUARD'); box('Steel', -14.8, 14.8, CY0 + 0.05, CY0 + 0.95, 5.2, 5.28, 'SNEEZE_GUARD_SHELF')
    for x in (-14.7, -5, 5, 14.7): tube('Steel', [(x, CY0 + 0.5, 3.1), (x, CY0 + 0.5, 5.2)], 0.04, 'SNEEZE_GUARD_POST')
    FOODS = ['Rice', 'Curry', 'Dal', 'Salad', 'Roti', 'Curry', 'Rice', 'Dal']
    for i, x in enumerate([-13.0 + 3.6 * i for i in range(8)]):
        box('Steel', x - 1.5, x + 1.5, CY0 + 0.3, CY1 - 0.3, 2.85, 3.12, 'FOOD_PAN'); box(FOODS[i], x - 1.35, x + 1.35, CY0 + 0.45, CY1 - 0.45, 3.1, 3.17, 'FOOD_IN_PAN')
        tube('Steel', [(x + 0.6, CY0 + 1.2, 3.1), (x + 0.6, CY0 + 0.6, 3.8)], 0.025, 'SERVING_LADLE')
        box('Lamp_Glow', x - 1.2, x + 1.2, CY0 + 0.6, CY1 - 0.6, 5.08, 5.12, 'HEAT_LAMP')
    for k in range(6): box('Tray_Steel', 15.6, 17.4, 25.0, 26.4, 2.4 + k * 0.07, 2.45 + k * 0.07, 'TRAY_STACK')
    box('Steel_Brushed', 15.4, 17.6, 24.8, 26.6, 0, 2.4, 'TRAY_STAND')
    CUR[0] = '05_KITCHEN'
    box('Steel_Brushed', -18.5, 18.5, 30.0, D, 0, 3.0, 'KITCHEN_BACK_COUNTER'); box('Steel', -18.5, 18.5, 30.0, D, 3.0, 3.1, 'KITCHEN_BACK_TOP')
    for (x, r) in [(-12.5, 0.9), (-9.5, 0.75), (9.5, 0.8), (12.5, 0.95)]:
        cyl('Black_Matte', x, 31.0, 3.1, 3.2, 1.0, 16, 'STOVE_BURNER'); cyl('Steel_Brushed', x, 31.0, 3.2, 3.2 + r * 1.3, r, 24, 'COOKING_POT'); cyl('Steel', x, 31.0, 3.2 + r * 1.3, 3.25 + r * 1.3, r + 0.05, 24, 'POT_LID')
    for sx in (-1, 1):
        box('Steel_Brushed', sx * 11 - 3.5, sx * 11 + 3.5, 29.6, D, 8.0, 9.0, 'KITCHEN_HOOD'); cone('Steel_Brushed', sx * 11, 30.8, 9.0, 10.2, 2.2, 0.8, 4, 'KITCHEN_HOOD_TOP').rotation_euler = (0, 0, math.radians(45))
        box('Steel_Brushed', sx * 15 - 2.5, sx * 15 + 2.5, 30.6, D, 4.6, 4.75, 'KITCHEN_WALL_SHELF')
        for j in range(5): cyl(random.choice(['Steel', 'Plate', 'Steel_Brushed']), sx * 15 - 2 + j, 31.3, 4.75, 5.4, 0.3, 12, 'KITCHEN_JAR')
    box('Steel_Brushed', -2.0, 2.0, 30.6, D, 3.1, 4.6, 'KITCHEN_SINK_SPLASH') if False else None
    # tables, benches, trays
    CUR[0] = '06_DINING_TABLES'
    TY0, TY1 = 6.5, 21.5
    for tx in (-12.0, 0.0, 12.0):
        box('PC_White', tx - 1.9, tx + 1.9, TY0, TY1, 2.6, 2.75, 'DINING_TABLE_TOP')
        quad('P6Wood', [(tx - 1.9, TY0, 2.752), (tx + 1.9, TY0, 2.752), (tx + 1.9, TY1, 2.752), (tx - 1.9, TY1, 2.752)], ((0, 0), (0.4, 0), (0.4, 1.6), (0, 1.6)), 'DINING_TABLE_GRAIN')
        for ty in (TY0 + 1.0, (TY0 + TY1) / 2, TY1 - 1.0): box('Desk_Frame', tx - 1.5, tx + 1.5, ty - 0.1, ty + 0.1, 0, 2.6, 'DINING_TABLE_LEG')
        for sx in (-1, 1):
            bx = tx + sx * 2.9
            box('Bench_Wood', bx - 0.65, bx + 0.65, TY0 + 0.2, TY1 - 0.2, 1.5, 1.65, 'DINING_BENCH')
            for ty in (TY0 + 1.0, (TY0 + TY1) / 2, TY1 - 1.0): box('Desk_Frame', bx - 0.5, bx + 0.5, ty - 0.08, ty + 0.08, 0, 1.5, 'DINING_BENCH_LEG')
            for j, sy in enumerate([TY0 + 1.2 + 2.5 * i for i in range(6)]):
                if random.random() < 0.15: continue
                px = tx + sx * 1.15
                box('Tray_Steel', px - 0.6, px + 0.6, sy - 0.85, sy + 0.85, 2.75, 2.8, 'MEAL_TRAY')
                cyl('Plate', px, sy - 0.25, 2.8, 2.83, 0.42, 20, 'PLATE'); sphere('Rice', px - 0.12, sy - 0.25, 2.86, 0.2, 'RICE', 1, 1, 0.45, 12); sphere('Curry', px + 0.17, sy - 0.22, 2.85, 0.14, 'PLATE_CURRY', 1, 1, 0.35, 12); sphere('Salad', px + 0.05, sy - 0.48, 2.85, 0.08, 'PLATE_SALAD', 1.4, 1, 0.5, 10)
                cyl('Steel', px + 0.2, sy + 0.45, 2.8, 2.95, 0.2, 14, 'KATORI_BOWL'); cyl(random.choice(['Curry', 'Dal']), px + 0.2, sy + 0.45, 2.95, 2.965, 0.18, 14, 'BOWL_FOOD')
                cyl('Roti', px - 0.3, sy + 0.5, 2.8, 2.84, 0.2, 14, 'ROTI'); sphere(random.choice(['Apple', 'Banana']), px + 0.25, sy - 0.65, 2.9, 0.1, 'FRUIT', 1, 1.6 if random.random() < 0.5 else 1, 1, 10)
                cyl('Water', px - sx * 0.85, sy + 0.6, 2.75, 3.15, 0.12, 12, 'WATER_GLASS')
        cyl('Pot_White', tx, (TY0 + TY1) / 2, 2.75, 3.15, 0.25, 12, 'TABLE_VASE'); leafy(tx, (TY0 + TY1) / 2, 3.3, 0.35, 10, 'TABLE_FLOWERS')
    CUR[0] = '07_WATER_AND_HANDWASH'
    box('Steel_Brushed', W - 2.2, W, 3.0, 7.0, 0, 3.4, 'WATER_COOLER'); box('Steel', W - 2.25, W - 2.2, 3.4, 6.6, 1.6, 2.2, 'WATER_COOLER_DRIP')
    for y in (4.0, 5.0, 6.0): tube('Steel', [(W - 2.2, y, 3.0), (W - 2.5, y, 2.9), (W - 2.5, y, 2.7)], 0.04, 'WATER_TAP')
    text('DRINKING WATER', 'Gold_Letter', W - 0.05, 5.0, 4.0, 0.38, FB, 'WATER_SIGN', 0.01).rotation_euler = (math.radians(90), 0, math.radians(-90))
    box('PC_White', W - 1.8, W, 9.5, 17.5, 2.4, 3.0, 'HANDWASH_COUNTER')
    for y in (10.8, 13.5, 16.2):
        box('Steel_Brushed', W - 1.6, W - 0.4, y - 0.6, y + 0.6, 2.95, 3.02, 'HANDWASH_BASIN'); tube('Steel', [(W - 0.3, y, 3.0), (W - 0.3, y, 3.7), (W - 0.8, y, 3.7)], 0.04, 'HANDWASH_TAP')
        box('Mirror' if 'Mirror' in M else 'Glass', W - 0.05, W, y - 1.0, y + 1.0, 4.4, 7.0, 'HANDWASH_MIRROR')
    box('Gold', W - 0.06, W, 9.5, 17.5, 3.9, 4.0, 'HANDWASH_TILE_LINE')
    text('WASH YOUR HANDS', 'Gold_Letter', W - 0.05, 13.5, 7.6, 0.38, FB, 'HANDWASH_SIGN', 0.01).rotation_euler = (math.radians(90), 0, math.radians(-90))
    bin_(W - 0.9, 19.0, 'DUSTBIN'); bin_(-18.4, 1.6, 'DUSTBIN'); plant(-18.6, 22.6, 1.0, 'Pot_White', 'CORNER_PLANT'); extinguisher(W - 0.4, 22.0)
    camdefs = {'front': ((0, 1.2, 7.5), (0, 32, 4.5), 82), 'counter': ((-6, 14, 6.5), (0, 27, 3.0), 70),
               'tray': ((-9.5, 10.5, 5.0), (-10.8, 13.0, 2.6), 60), 'side': ((-17, 3.0, 8.0), (8, 22, 2.5), 74)}

# ------------------------------------------------------------- lights
CUR[0] = '09_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for x in (-12, 0, 12):
    for y in (6, 14, 22, 29): light('AREA', (x, y, H - 0.4), 260, (1.0, 0.93, 0.82), 3.2)
light('AREA', (-W - 2, D / 2, 7), 1600, (1.0, 0.88, 0.72), 14, (0, math.radians(-90), 0))
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.9, 0.78, 0.65, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35

CUR[0] = '10_CAMERAS'
camobs = {}
for nm, (e, t, f) in camdefs.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 300
    ob = bpy.data.objects.new(f'CAMERA_{ROOM.upper()}_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['front' if CAM == 'all' else CAM]
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -1.0
blend = os.path.join(HERE, f'ILMA_{ROOM.upper()}.blend')
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
for nm in (list(camdefs) if CAM == 'all' else [CAM]):
    scene.camera = camobs[nm]
    scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'{ROOM}_{nm}.png')
    bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
