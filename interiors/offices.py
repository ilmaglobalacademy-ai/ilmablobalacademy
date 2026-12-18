"""ILMA GLOBAL ACADEMY - Founder & Chairman office and Teachers' Office (concept interiors). 1 BU = 1 ft.
usage: ILMA_ROOM=owner|teachers python offices.py OUT SAMPLES CAM W H     (CAM: front | side | back | all)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
ROOM = os.environ.get('ILMA_ROOM', 'owner')

imat('Marble_Dark', os.path.join(TEX, 'marble_dark.png'), 0, 0.15); imat('Marble_Light', os.path.join(TEX, 'marble_light.png'), 0, 0.1)
imat('Marble_Green', os.path.join(TEX, 'marble_green.png'), 0, 0.2); imat('Gold_Lattice', os.path.join(TEX, 'gold_lattice.png'), 1.2, 0.3)
imat('Dash1', os.path.join(TEX, 'dash1.png'), 1.8, 0.1); imat('Dash2', os.path.join(TEX, 'dash2.png'), 1.8, 0.1); imat('Dash3', os.path.join(TEX, 'dash3.png'), 1.8, 0.1)
imat('Teachers_TV', os.path.join(TEX, 'teachers_tv.png'), 1.6, 0.1); imat('Teachers_Plaque', os.path.join(TEX, 'teachers_plaque.png'), 1.0, 0.3)
imat('Rug', os.path.join(TEX, 'rug.png'), 0, 0.9)
mat('Wood_Slat', (0.30, 0.18, 0.09), 0.45); mat('Wood_Dark', (0.12, 0.07, 0.04), 0.4); mat('Walnut', (0.36, 0.22, 0.12), 0.3, coat=0.5)
mat('Leather_Brown', (0.22, 0.12, 0.07), 0.45); mat('Leather_Cream', (0.80, 0.74, 0.64), 0.5); mat('Leather_Green', (0.05, 0.20, 0.12), 0.4)
mat('Cushion_Green', (0.03, 0.17, 0.09), 0.8); mat('Chrome', (0.8, 0.8, 0.82), 0.15, 1.0); mat('Black_Gloss', (0.02, 0.02, 0.02), 0.1)
mat('Green_Glow', (0.15, 0.35, 0.25), 0.05, 0, (0.75, 0.95, 0.7), 0.35); mat('Cup', (0.95, 0.95, 0.93), 0.2)
mat('Trophy', (0.9, 0.68, 0.28), 0.2, 1.0)
# ---- Phase 8: real screen content, concept certificates, filing cabinets
P8 = lambda f: os.path.join(TEX, f)
imat('P8Laptop', P8('p8_laptop.png'), 1.6, 0.08); imat('P8DashBuild', P8('p8_dash_build.png'), 1.7, 0.08)
imat('P8DashTime', P8('p8_dash_time.png'), 1.7, 0.08); imat('P8DashVisits', P8('p8_dash_visits.png'), 1.7, 0.08)
imat('P8CertVision', P8('p8_cert_vision.png'), 0.12, 0.5); imat('P8CertStudent', P8('p8_cert_student.png'), 0.12, 0.5)
mat('Cabinet_Steel', (0.42, 0.45, 0.46), 0.35, 0.85); mat('Cabinet_Handle', (0.85, 0.85, 0.87), 0.15, 1.0)
def _rot_y(cx, cz, dx, dz, a): return (cx + dx * math.cos(a) + dz * math.sin(a), cz - dx * math.sin(a) + dz * math.cos(a))
def _rot_x(cy, cz, dy, dz, a): return (cy + dy * math.cos(a) - dz * math.sin(a), cz + dy * math.sin(a) + dz * math.cos(a))
def file_cabinet(x0, x1, y0, y1, h, drawers, label='Gold', name='FILE_CABINET', face=1):
    """steel filing cabinet; face=+1 drawers face +y, -1 face -y"""
    box('Cabinet_Steel', x0, x1, y0, y1, 0, h, name + '_BODY')
    yf = y1 if face > 0 else y0; e = 0.03 * face
    n = 0; w = 1.5; x = x0 + 0.05
    while x + w <= x1 + 0.01:
        for k in range(drawers):
            z0 = 0.15 + k * (h - 0.25) / drawers; z1 = z0 + (h - 0.25) / drawers - 0.08
            box('Cabinet_Steel', x + 0.04, x + w - 0.04, min(yf, yf + e), max(yf, yf + e), z0, z1, name + '_DRAWER')
            box('Cabinet_Handle', x + w / 2 - 0.35, x + w / 2 + 0.35, min(yf + e, yf + 3 * e), max(yf + e, yf + 3 * e), z1 - 0.45, z1 - 0.35, name + '_HANDLE')
            box(label, x + w / 2 - 0.22, x + w / 2 + 0.22, min(yf + e, yf + 2 * e), max(yf + e, yf + 2 * e), z1 - 0.3, z1 - 0.12, name + '_LABEL')
        x += w; n += 1
    box('Gold', x0, x1, y0, y1, h, h + 0.04, name + '_TOP_TRIM')
def certificate(m, x0, x1, z0, z1, y, name='CERT', face=1):
    fw = 0.18; plane = bplane if face > 0 else yplane; d = 0.06 * face
    (box('Gold', x0 - fw, x1 + fw, min(y, y + d), max(y, y + d), z0 - fw, z1 + fw, name + '_FRAME'))
    plane('Paper', x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.05, y + d * 1.1, name + '_MAT')
    plane(m, x0, x1, z0, z1, y + d * 1.25, name)
    box('Glass', x0 - fw, x1 + fw, min(y + d * 1.3, y + d * 1.5), max(y + d * 1.3, y + d * 1.5), z0 - fw, z1 + fw, name + '_GLASS')

def tbox(m, x0, x1, y0, y1, z0, z1, name=None, uvs=4.0):
    """box with generated UVs (for marble / wood textures)"""
    me = bpy.data.meshes.new(name or m); bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    bmesh.ops.create_cube(bm, size=1.0, calc_uvs=True); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m])
    ob.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); ob.scale = (x1 - x0, y1 - y0, z1 - z0)
    return link(ob)
def floor_quad(m, x0, x1, y0, y1, z, rep, name):
    return quad(m, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], ((0, 0), (rep, 0), (rep, rep * (y1 - y0) / (x1 - x0)), (0, rep * (y1 - y0) / (x1 - x0))), name)
def shell(W, D, H, floor='Marble_Light'):
    CUR[0] = '01_ROOM_SHELL'
    floor_quad(floor, -W, W, 0, D, 0, 6, 'FLOOR_MARBLE')
    box('Ceiling', -W, W, 0, D, H, H + 0.3, 'CEILING'); box('Wall_White', -W, W, D, D + 0.4, 0, H, 'WALL_FRONT')
    box('Wall_White', -W, W, -0.4, 0, 0, H, 'WALL_BACK'); box('Wall_White', W, W + 0.4, 0, D, 0, H, 'WALL_RIGHT')
    box('Wall_White', -W - 0.4, -W, 0, D, 0, 0.9, 'WALL_LEFT_SILL'); box('Wall_White', -W - 0.4, -W, 0, D, H - 0.7, H, 'WALL_LEFT_HEAD')
    CUR[0] = '07_WINDOWS'
    quad('Outside', [(-W - 3, D, 0), (-W - 3, 0, 0), (-W - 3, 0, H + 2), (-W - 3, D, H + 2)], ((1, 0), (0, 0), (0, 1), (1, 1)), 'CAMPUS_VIEW_BACKDROP')
    k = 0.0
    while k <= D: box('Mullion', -W - 0.3, -W, k - 0.15, k + 0.15, 0.9, H - 0.7, 'WINDOW_MULLION'); k += 4.2
    for z in (0.9, H - 0.7): box('Mullion', -W - 0.3, -W, 0, D, z - 0.1, z + 0.1, 'WINDOW_TRANSOM')
    for (y0, y1) in [(0.3, 2.0), (D - 2.0, D - 0.3)]: box('Curtain', -W + 0.1, -W + 0.5, y0, y1, 0.9, H - 0.8, 'CURTAIN')
def ceiling(W, D, H, cy, tray_w, tray_d, rings):
    CUR[0] = '02_CEILING_AND_LIGHTS'
    for (x0, x1, y0, y1) in [(-W, W, 0, 2.5), (-W, W, D - 2.5, D), (-W, -W + 3, 0, D), (W - 3, W, 0, D)]:
        box('Ceiling', x0, x1, y0, y1, H - 1.0, H, 'CEILING_SOFFIT')
    for (x0, x1, y0, y1) in [(-W + 3, W - 3, 2.5, 2.65), (-W + 3, W - 3, D - 2.65, D - 2.5), (-W + 3, -W + 3.15, 2.5, D - 2.5), (W - 3.15, W - 3, 2.5, D - 2.5)]:
        box('Cove', x0, x1, y0, y1, H - 1.0, H - 0.88, 'COVE_LIGHT_STRIP')
    box('Ceiling', -tray_w / 2 - 1, tray_w / 2 + 1, cy - tray_d / 2 - 1, cy + tray_d / 2 + 1, H - 0.55, H - 0.05, 'CEILING_TRAY')
    quad('Gold_Lattice', [(-tray_w / 2, cy - tray_d / 2, H - 0.56), (tray_w / 2, cy - tray_d / 2, H - 0.56), (tray_w / 2, cy + tray_d / 2, H - 0.56), (-tray_w / 2, cy + tray_d / 2, H - 0.56)],
         ((0, 0), (tray_w / 6, 0), (tray_w / 6, tray_d / 6), (0, tray_d / 6)), 'CEILING_GOLD_LATTICE')
    for (x0, x1, y0, y1) in [(-tray_w / 2 - 1, tray_w / 2 + 1, cy - tray_d / 2 - 1, cy - tray_d / 2 - 0.85), (-tray_w / 2 - 1, tray_w / 2 + 1, cy + tray_d / 2 + 0.85, cy + tray_d / 2 + 1)]:
        box('Cove', x0, x1, y0, y1, H - 0.6, H - 0.55, 'TRAY_COVE')
    for (R, z, r, yy) in rings:
        torus('Gold', 0, yy, z, R, r, 'CHANDELIER_GOLD_RING'); torus('Gold_Glow', 0, yy, z - r * 0.8, R, r * 0.55, 'CHANDELIER_LED_RING')
        for k in range(3):
            a = math.radians(120 * k + 30); tube('Steel', [(R * math.cos(a), yy + R * math.sin(a), z), (R * math.cos(a), yy + R * math.sin(a), H - 0.55)], 0.02, 'CHANDELIER_HANGER')
    for x in (-W + 6, W - 6):
        for y in range(5, int(D) - 3, 6): cyl('Panel_Light', x, y, H - 1.04, H - 1.0, 0.35, 16, 'DOWNLIGHT')
def arch_sign(yf, z0, zt, w, fill, lines, sub=None):
    """green arch panel with glowing gold outline, emblem and gold 3D lettering"""
    def arch(w, z0, zt):
        zs = zt - min(w * 0.62, (zt - z0) * 0.45); hh = w * 1.05
        return [(-w / 2, z0), (w / 2, z0)] + [(u, zs + v * (zt - zs) / hh) for (u, v) in ogee(w, 0, hh)[2:]]
    pts = arch(w, z0, zt); big = arch(w + 0.6, z0, zt + 0.5)
    quad('Gold_Glow', [(u, yf - 0.04, v) for (u, v) in big], [(0, 0)] * len(big), 'ARCH_GLOW_OUTLINE')
    quad(fill, [(u, yf - 0.08, v) for (u, v) in pts], [((u + w / 2) / w, (v - z0) / (zt - z0)) for (u, v) in pts], 'ARCH_PANEL')
    yplane('Emblem', -1.4, 1.4, zt - 3.4, zt - 1.1, yf - 0.1, 'ARCH_LOGO_EMBLEM')
    z = zt - 4.1
    for (t, sz) in lines: text(t, 'Gold_Letter', 0, yf - 0.14, z, sz, FB, 'SIGN_' + t.replace(' ', '_')[:24]); z -= sz * 1.15
    return z
def slats(x0, x1, yf, z0, z1, name):
    box('Wood_Dark', x0, x1, yf - 0.05, yf, z0, z1, name + '_BACK')
    x = x0 + 0.15
    while x < x1 - 0.1: box('Wood_Slat', x, x + 0.22, yf - 0.35, yf - 0.05, z0, z1, name + '_SLAT'); x += 0.42
    for xx in (x0, x1): box('Cove', xx - 0.05, xx + 0.05, yf - 0.4, yf - 0.3, z0, z1, name + '_LIGHT')
def shelves(x0, x1, yf, z0, z1, n, items, name, depth=1.4, mat_='Wood_Slat'):
    box(mat_, x0, x1, yf - 0.1, yf, z0, z1, name + '_BACK')
    for k in range(n + 1):
        z = z0 + (z1 - z0) * k / n; box(mat_, x0, x1, yf - depth, yf, z - 0.08, z, name + '_SHELF')
        if k < n: box('Cove', x0 + 0.1, x1 - 0.1, yf - depth + 0.05, yf - depth + 0.12, z + (z1 - z0) / n - 0.2, z + (z1 - z0) / n - 0.12, name + '_LIGHT')
    for xx in (x0, x1): box(mat_, xx - 0.08, xx + 0.08, yf - depth, yf, z0, z1, name + '_SIDE')
    for k in range(n):
        z = z0 + (z1 - z0) * k / n; items(x0, x1, yf - depth / 2, z, k)
def binders(x0, x1, y, z, k):
    x = x0 + 0.3
    for i in range(int((x1 - x0 - 0.6) / 0.32)): box('Book_Green', x, x + 0.28, y - 0.4, y + 0.4, z, z + 1.15, 'BINDER_GREEN'); box('Gold', x + 0.06, x + 0.22, y - 0.42, y - 0.4, z + 0.7, z + 0.85, 'BINDER_LABEL'); x += 0.32
def trophy(x, y, z):
    cyl('Wood_Dark', x, y, z, z + 0.25, 0.22, 12, 'TROPHY_BASE'); cyl('Trophy', x, y, z + 0.25, z + 0.6, 0.05, 8, 'TROPHY_STEM')
    sphere('Trophy', x, y, z + 0.8, 0.26, 'TROPHY_CUP', 1, 1, 1.1)
def decor(x0, x1, y, z, k):
    c = (x0 + x1) / 2
    if k % 3 == 0: binders(x0, x1, y, z, k)
    elif k % 3 == 1: trophy(c - 0.8, y, z); trophy(c + 0.9, y, z); sphere('Globe_Blue', c, y, z + 0.6, 0.45, 'SHELF_GLOBE')
    else: binders(x0, (x0 + x1) / 2, y, z, k); trophy(c + 0.9, y, z)
def office_chair(x, y, facing, seat='Leather_Green', back_h=3.2, name='CHAIR'):
    s = 1 if facing > 0 else -1          # +1: sitter looks towards +y
    box(seat, x - 1.0, x + 1.0, y - 1.0, y + 1.0, 1.55, 1.95, name + '_SEAT')
    bk = box(seat, x - 1.0, x + 1.0, y - s * 1.05 - 0.2, y - s * 1.05 + 0.2, 1.95, 1.95 + back_h, name + '_BACK'); bk.rotation_euler = (math.radians(-8 * s), 0, 0)
    for sx in (-1, 1): box('Chrome', x + sx * 1.05 - 0.06, x + sx * 1.05 + 0.06, y - 0.8, y + 0.6, 2.4, 2.5, name + '_ARM'); box('Chrome', x + sx * 1.05 - 0.05, x + sx * 1.05 + 0.05, y - 0.2, y - 0.1, 1.95, 2.45, name + '_ARM_POST')
    cyl('Chrome', x, y, 0.35, 1.55, 0.09, 8, name + '_POST')
    for k in range(5):
        a = math.radians(72 * k); tube('Chrome', [(x, y, 0.35), (x + 1.0 * math.cos(a), y + 1.0 * math.sin(a), 0.15)], 0.05, name + '_BASE')
def laptop(x, y, facing, name='LAPTOP'):
    s = 1 if facing > 0 else -1
    box('Laptop', x - 0.75, x + 0.75, y - 0.5, y + 0.5, ZT, ZT + 0.05, name + '_BASE')
    a = math.radians(-12 * s); cy, cz = y + s * 0.5, ZT + 0.55
    lid = box('Laptop', x - 0.75, x + 0.75, cy - 0.03, cy + 0.03, ZT + 0.05, ZT + 1.05, name + '_LID'); lid.rotation_euler = (a, 0, 0)
    P = [_rot_x(cy, cz, -s * 0.035, dz, a) for dz in (-0.44, 0.44)]
    xs = (x + 0.68, x - 0.68) if s < 0 else (x - 0.68, x + 0.68)      # u runs left->right for the viewer
    quad('P8Laptop', [(xs[0], P[0][0], P[0][1]), (xs[1], P[0][0], P[0][1]), (xs[1], P[1][0], P[1][1]), (xs[0], P[1][0], P[1][1])], name=name + '_SCREEN')
def plant_pot(x, y, s=1.0, pot='Pot_White', name='PLANT'):
    cyl(pot, x, y, 0, 1.4 * s, 0.6 * s, 16, name + '_POT'); box('Gold', x - 0.62 * s, x + 0.62 * s, y - 0.62 * s, y + 0.62 * s, 0, 0.12, name + '_POT_RING')
    leafy(x, y, 1.6 * s + 0.4, 1.3 * s, 30, name + '_LEAVES')

ZT = 2.95
if ROOM == 'owner':
    W, D, H = 22.0, 30.0, 12.0
    shell(W, D, H); ceiling(W, D, H, 15.0, 22, 14, [(3.6, 10.0, 0.18, 15.0), (2.3, 9.3, 0.15, 15.0)])
    CUR[0] = '03_FEATURE_WALL'
    YF = 29.9
    slats(-6.6, 6.6, YF, 0, 11.0, 'FEATURE_WOOD_SLATS')
    arch_sign(YF - 0.4, 0.0, 10.4, 10.0, 'Marble_Green', [('ILMA', 1.0), ('GLOBAL ACADEMY', 0.62)])
    for sx in (-1, 1):
        shelves(sx * 7.2 - 3.0, sx * 7.2 + 3.0, YF, 0.2, 10.6, 5, decor, 'SHELF_WALL_' + ('L' if sx < 0 else 'R'))
        slats(sx * 11.2 - 1.6, sx * 11.2 + 1.6, YF, 0, 11.0, 'SIDE_SLATS')
        CUR[0] = '03_FEATURE_WALL'
        leafy(sx * 7.2, YF - 0.8, 10.3, 0.9, 22, 'HANGING_VINE')
    # executive desk
    CUR[0] = '04_EXECUTIVE_DESK'
    DY0, DY1 = 17.0, 20.2
    tbox('Marble_Dark', -9.5, 9.5, DY0, DY1, 0, 2.8, 'DESK_BODY_MARBLE')
    tbox('Marble_Dark', -10.0, 10.0, DY0 - 0.5, DY1 + 0.4, 2.8, ZT, 'DESK_TOP_MARBLE')
    box('Gold', -10.02, 10.02, DY0 - 0.52, DY0 - 0.48, 2.8, ZT, 'DESK_TOP_GOLD_EDGE')
    for sx in (-1, 1):                                        # glowing gold V trims
        tube('Gold_Glow', [(sx * 9.4, DY0 - 0.04, 2.7), (sx * 5.6, DY0 - 0.04, 0.2), (sx * 3.2, DY0 - 0.04, 0.2)], 0.06, 'DESK_GOLD_LED_TRIM')
        tube('Gold_Glow', [(sx * 4.6, DY0 - 0.04, 2.7), (sx * 3.2, DY0 - 0.04, 0.2)], 0.06, 'DESK_GOLD_LED_TRIM')
    box('Gold_Glow', -10, 10, DY0 - 0.6, DY1 + 0.5, 0, 0.06, 'DESK_FLOOR_GLOW')
    yplane('Emblem', -0.9, 0.9, 1.55, 2.6, DY0 - 0.06, 'DESK_LOGO')
    text('ILMA', 'Gold_Letter', 0, DY0 - 0.08, 1.15, 0.5, FB, 'DESK_TEXT_ILMA', 0.01)
    text('GLOBAL ACADEMY', 'Gold_Letter', 0, DY0 - 0.08, 0.72, 0.3, FB, 'DESK_TEXT_GA', 0.01)
    text('Founder & Chairman', 'Cream_Letter', 0, DY0 - 0.08, 0.38, 0.22, FR, 'DESK_TEXT_FOUNDER', 0.01)
    laptop(0, 18.6, -1, 'DESK_LAPTOP')
    cyl('Black_Gloss', 5.0, 18.6, ZT, ZT + 0.1, 0.35, 16, 'GLOBE_BASE'); cyl('Gold', 5.0, 18.6, ZT + 0.1, ZT + 0.9, 0.04, 8, 'GLOBE_STAND')
    sphere('Black_Gloss', 5.0, 18.6, ZT + 1.5, 0.6, 'DESK_GLOBE'); torus('Gold', 5.0, 18.6, ZT + 1.5, 0.66, 0.03, 'GLOBE_MERIDIAN')
    box('Paper', 7.0, 8.6, 18.0, 19.2, ZT, ZT + 0.5, 'MOSQUE_MODEL_BASE'); sphere('Paper', 7.8, 18.6, ZT + 0.75, 0.42, 'MOSQUE_MODEL_DOME')
    box('Glass', 6.9, 8.7, 17.9, 19.3, ZT, ZT + 1.5, 'MOSQUE_MODEL_CASE')
    for x in (-3.0, 2.2): box('Black_Gloss', x - 0.35, x + 0.35, 18.4, 18.8, ZT, ZT + 0.45, 'PEN_HOLDER'); tube('Gold', [(x, 18.6, ZT + 0.4), (x + 0.1, 18.6, ZT + 0.9)], 0.02, 'PEN')
    box('Cushion_Green', -6.2, -5.0, 18.2, 19.0, ZT, ZT + 0.35, 'TISSUE_BOX'); cyl('Gold', -7.5, 18.6, ZT, ZT + 0.6, 0.3, 12, 'DESK_PLANT_POT'); leafy(-7.5, 18.6, ZT + 0.8, 0.55, 16, 'DESK_PLANT')
    # executive chair
    box('Leather_Brown', -1.4, 1.4, 21.3, 23.3, 1.6, 2.2, 'EXEC_CHAIR_SEAT'); bk = box('Leather_Brown', -1.4, 1.4, 23.1, 23.6, 2.2, 5.5, 'EXEC_CHAIR_BACK'); bk.rotation_euler = (math.radians(8), 0, 0)
    for k in range(3): box('Wood_Dark', -1.38, 1.38, 23.05, 23.1, 2.6 + k * 0.9, 2.65 + k * 0.9, 'EXEC_CHAIR_STITCH')
    for sx in (-1, 1): box('Leather_Brown', sx * 1.4 - 0.25 * (1 + sx) / 2 - 0.0, sx * 1.4 + 0.25 * (1 - sx) / 2, 21.4, 23.2, 2.2, 3.0, 'EXEC_CHAIR_ARM')
    cyl('Chrome', 0, 22.3, 0.35, 1.6, 0.12, 8, 'EXEC_CHAIR_POST')
    for k in range(5):
        a = math.radians(72 * k); tube('Chrome', [(0, 22.3, 0.35), (1.2 * math.cos(a), 22.3 + 1.2 * math.sin(a), 0.15)], 0.06, 'EXEC_CHAIR_BASE')
    # guest seating
    CUR[0] = '05_LOUNGE'
    floor_quad('Rug', -11, 11, 2.5, 15.5, 0.02, 1, 'RUG')
    for sx in (-1, 1):
        x = sx * 7.0; y = 9.0
        box('Leather_Cream', x - 2.0, x + 2.0, y - 2.0, y + 2.0, 0.4, 1.9, 'ARMCHAIR_BASE'); box('Leather_Cream', x - 1.6, x + 1.6, y - 1.6, y + 1.6, 1.9, 2.3, 'ARMCHAIR_CUSHION')
        box('Leather_Cream', x - 2.0, x + 2.0, y - 2.0, y - 1.4, 1.9, 4.0, 'ARMCHAIR_BACK')
        for xx in (x - 2.0, x + 1.5): box('Leather_Cream', xx, xx + 0.5, y - 2.0, y + 2.0, 1.9, 3.1, 'ARMCHAIR_ARM')
        tube('Gold', [(x - 2.05, y + 2.0, 3.1), (x - 2.05, y - 2.0, 3.1), (x - 2.05, y - 2.0, 4.0), (x + 2.05, y - 2.0, 4.0), (x + 2.05, y - 2.0, 3.1), (x + 2.05, y + 2.0, 3.1)], 0.05, 'ARMCHAIR_GOLD_TRIM')
        pl = box('Cushion_Green', x - 0.9, x + 0.9, y - 1.4, y - 1.0, 2.3, 3.7, 'ARMCHAIR_PILLOW'); pl.rotation_euler = (math.radians(-12), 0, 0)
        for (lx, ly) in [(x - 1.8, y - 1.8), (x + 1.8, y - 1.8), (x - 1.8, y + 1.8), (x + 1.8, y + 1.8)]: cyl('Gold', lx, ly, 0, 0.4, 0.08, 8, 'ARMCHAIR_LEG')
    cyl('Black_Gloss', 0, 9.0, 1.65, 1.8, 2.6, 48, 'COFFEE_TABLE_TOP'); torus('Gold', 0, 9.0, 1.72, 2.62, 0.06, 'COFFEE_TABLE_RIM')
    torus('Gold', 0, 9.0, 0.05, 2.3, 0.05, 'COFFEE_TABLE_FOOT_RING')
    for k in range(4):
        a = math.radians(90 * k + 45); tube('Gold', [(2.3 * math.cos(a), 9 + 2.3 * math.sin(a), 0.05), (2.5 * math.cos(a), 9 + 2.5 * math.sin(a), 1.65)], 0.05, 'COFFEE_TABLE_LEG')
    box('Book_Green', -1.6, -0.2, 8.0, 9.0, 1.8, 2.1, 'QURAN_ON_TABLE'); box('Gold', -1.3, -0.5, 7.98, 8.0, 1.85, 2.05, 'QURAN_GOLD')
    cyl('Cup', 1.2, 8.6, 1.8, 2.2, 0.22, 16, 'TEA_CUP'); cyl('Cup', 1.2, 8.6, 1.8, 1.84, 0.4, 16, 'SAUCER')
    cyl('Chrome', 0.3, 9.8, 1.8, 2.3, 0.3, 12, 'TABLE_PLANT_POT'); leafy(0.3, 9.8, 2.5, 0.5, 14, 'TABLE_PLANT')
    # sofa by the window
    box('Leather_Cream', -21.5, -18.6, 4.0, 13.0, 0.4, 1.9, 'SOFA_BASE'); box('Leather_Cream', -21.7, -21.0, 4.0, 13.0, 1.9, 3.8, 'SOFA_BACK')
    for y in (4.0, 12.5): box('Leather_Cream', -21.5, -18.6, y, y + 0.5, 1.9, 2.9, 'SOFA_ARM')
    for y in (5.5, 8.5, 11.0): pl = box('Cushion_Green', -21.0, -20.6, y - 0.8, y + 0.8, 1.9, 3.4, 'SOFA_PILLOW'); pl.rotation_euler = (0, math.radians(14), 0)
    plant_pot(-19.5, 16.5, 1.3, 'Pot_White', 'FLOOR_PLANT'); plant_pot(19.5, 3.5, 1.1, 'Gold', 'FLOOR_PLANT')
    # right wall: world map + workstation with 3 monitors
    CUR[0] = '06_WORKSTATION_AND_MAP'
    box('Gold_Glow', 21.9, 22.0, 8.0, 27.0, 6.2, 6.3, 'MAP_GLOW'); box('Gold_Glow', 21.9, 22.0, 8.0, 27.0, 11.1, 11.2, 'MAP_GLOW')
    quad('WorldMap', [(21.94, 27.0, 6.3), (21.94, 8.0, 6.3), (21.94, 8.0, 11.1), (21.94, 27.0, 11.1)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'WORLD_MAP_GOLD')
    box('Shelf_White', 19.0, 22.0, 13.0, 27.0, 2.6, 2.8, 'WORK_DESK_TOP'); box('Shelf_White', 19.2, 22.0, 13.2, 15.5, 0, 2.6, 'WORK_DESK_DRAWERS'); box('Shelf_White', 19.2, 22.0, 24.5, 26.8, 0, 2.6, 'WORK_DESK_DRAWERS')
    for k, tx in enumerate(['P8DashTime', 'P8DashBuild', 'P8DashVisits']):
        yc = 16.6 + k * 4.0
        box('Black_Gloss', 20.6, 20.8, yc - 1.85, yc + 1.85, 3.6, 5.9, 'MONITOR_BEZEL')
        quad(tx, [(20.58, yc + 1.75, 3.7), (20.58, yc - 1.75, 3.7), (20.58, yc - 1.75, 5.8), (20.58, yc + 1.75, 5.8)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'MONITOR_SCREEN')
        cyl('Chrome', 20.9, yc, 2.8, 3.6, 0.06, 8, 'MONITOR_STAND')
    office_chair(17.4, 20.6, 1, 'Leather_Brown', 2.6, 'WORK_CHAIR')
    # back wall: filing cabinets + concept certificates (Phase 8)
    CUR[0] = '07_FILES_AND_CERTIFICATES'
    file_cabinet(-21.5, -15.5, 0.0, 2.0, 4.4, 4, 'Gold', 'FILE_CABINET', 1)
    trophy(-20.0, 1.0, 4.44); trophy(-18.5, 1.0, 4.44); trophy(-17.0, 1.0, 4.44)
    certificate('P8CertVision', -13.6, -8.4, 5.2, 9.0, 0.0, 'CERT_FOUNDING_VISION', 1)
    certificate('P8CertStudent', 4.6, 9.0, 5.6, 8.8, 0.0, 'CERT_STUDENT_OF_MONTH', 1)
    for cx in (-11.0, 6.8): cyl('Panel_Light', cx, 1.2, 10.4, 10.5, 0.3, 12, 'CERT_SPOTLIGHT')
    camdefs = {'front': ((0, 1.0, 6.5), (0, 30, 5.2), 80), 'side': ((-17, 2.5, 8.0), (6, 24, 3.5), 74), 'back': ((15, 27.0, 7.5), (-6, 4, 3.0), 76), 'guest': ((7.0, 9.0, 4.3), (0, 30, 4.0), 70), 'files': ((-4, 14.0, 6.0), (-10, 0, 5.0), 78), 'desk': ((0, 21.3, 5.4), (0, 18.0, 3.0), 55), 'monitors': ((14.5, 20.6, 5.0), (21, 20.6, 4.6), 76)}
else:
    W, D, H = 20.0, 34.0, 12.0
    shell(W, D, H); ceiling(W, D, H, 17.0, 16, 22, [(4.2, 10.0, 0.18, 14.0), (2.8, 9.5, 0.15, 21.0)])
    CUR[0] = '03_FEATURE_WALL'
    YF = 33.9
    box('Green_Wall', -11.5, 11.5, YF - 0.1, YF, 0, 12, 'FEATURE_WALL_GREEN')
    zb = arch_sign(YF - 0.2, 0.0, 10.6, 10.5, 'Green_Wall', [('ILMA', 1.0), ('GLOBAL ACADEMY', 0.62)])
    box('Gold', -3.1, 3.1, YF - 0.3, YF - 0.22, 3.55, 4.95, 'PLAQUE_FRAME'); yplane('Teachers_Plaque', -3.0, 3.0, 3.6, 4.9, YF - 0.32, 'PLAQUE_TEACHERS_OFFICE')
    for sx in (-1, 1):
        x = sx * 7.6; w = 2.6
        box('Gold_Glow', x - w / 2 - 0.15, x + w / 2 + 0.15, YF - 0.15, YF - 0.1, 0.3, 11.4, 'LATTICE_SCREEN_GLOW')
        quad('Lattice', [(x - w / 2, YF - 0.2, 0.4), (x + w / 2, YF - 0.2, 0.4), (x + w / 2, YF - 0.2, 11.3), (x - w / 2, YF - 0.2, 11.3)], ((0, 0), (1, 0), (1, 3), (0, 3)), 'LATTICE_SCREEN')
        slats(sx * 15.7 - 4.2, sx * 15.7 + 4.2, YF, 0, 12, 'SIDE_WOOD_SLATS')
        CUR[0] = '03_FEATURE_WALL'
        plant_pot(sx * 9.8, YF - 1.6, 1.2, 'Pot_White', 'WALL_PLANT')
    box('Shelf_White', -9, 9, YF - 1.6, YF - 0.2, 0, 2.6, 'BACK_CREDENZA'); box('Gold', -9, 9, YF - 1.62, YF - 1.6, 2.3, 2.4, 'CREDENZA_GOLD_LINE')
    # conference table
    CUR[0] = '04_CONFERENCE_TABLE'
    TY0, TY1 = 6.0, 27.0
    box('Walnut', -5.0, 5.0, TY0, TY1, 2.75, ZT, 'TABLE_TOP_WALNUT'); box('Gold', -5.02, 5.02, TY0 - 0.02, TY1 + 0.02, 2.72, 2.76, 'TABLE_EDGE_GOLD')
    quad('P6Wood', [(-5.0, TY0, ZT + 0.004), (5.0, TY0, ZT + 0.004), (5.0, TY1, ZT + 0.004), (-5.0, TY1, ZT + 0.004)], ((0, 0), (1.0, 0), (1.0, 2.1), (0, 2.1)), 'TABLE_TOP_WOOD_GRAIN')
    box('Green_Glow', -1.6, 1.6, TY0 + 2.5, TY1 - 2.5, ZT - 0.02, ZT + 0.012, 'TABLE_GLASS_INLAY'); box('Gold_Glow', -1.7, 1.7, TY0 + 2.4, TY1 - 2.4, ZT - 0.03, ZT - 0.01, 'TABLE_INLAY_LIGHT')
    box('Walnut', -2.5, 2.5, TY0 + 0.5, TY1 - 0.5, 0, 2.75, 'TABLE_PEDESTAL'); box('Gold_Glow', -2.55, 2.55, TY0 + 0.45, TY0 + 0.5, 0.2, 2.6, 'TABLE_PEDESTAL_GLOW')
    yplane('Emblem', -0.8, 0.8, 1.45, 2.4, TY0 + 0.42, 'TABLE_LOGO'); text('ILMA', 'Gold_Letter', 0, TY0 + 0.4, 1.05, 0.42, FB, 'TABLE_TEXT_ILMA', 0.01)
    text('GLOBAL ACADEMY', 'Gold_Letter', 0, TY0 + 0.4, 0.62, 0.26, FB, 'TABLE_TEXT_GA', 0.01)
    for y in (12.0, 21.0):
        box('Pot_White', -0.9, 0.9, y - 0.6, y + 0.6, ZT, ZT + 0.6, 'CENTERPIECE_PLANTER'); leafy(0, y, ZT + 0.9, 0.6, 18, 'CENTERPIECE_PLANT')
        for k in range(8): sphere('Paper', random.uniform(-0.6, 0.6), y + random.uniform(-0.5, 0.5), ZT + 1.1 + random.uniform(0, 0.6), 0.1, 'WHITE_FLOWER')
    n = 0
    for y in (9.0, 13.5, 18.0, 22.5):
        for sx in (-1, 1):
            n += 1; x = sx * 6.6
            CUR[0] = '05_CHAIRS'
            ch_y = y
            # chair faces the table (towards x=0): build facing +y then rotate parts? simpler: side chairs as boxes oriented along x
            box('Leather_Green', x - 1.0, x + 1.0, ch_y - 1.0, ch_y + 1.0, 1.55, 1.95, f'CHAIR_{n:02d}_SEAT')
            bx = x + sx * 1.05
            box('Leather_Green', bx - 0.2, bx + 0.2, ch_y - 1.0, ch_y + 1.0, 1.95, 5.4, f'CHAIR_{n:02d}_BACK')
            for k in range(3): box('Black_Gloss', bx - 0.21 * sx - 0.02, bx - 0.21 * sx + 0.02, ch_y - 0.95, ch_y + 0.95, 2.6 + k * 0.9, 2.64 + k * 0.9, f'CHAIR_{n:02d}_STITCH')
            for sy in (-1, 1): box('Chrome', x - 0.8, x + 0.6, ch_y + sy * 1.05 - 0.06, ch_y + sy * 1.05 + 0.06, 2.4, 2.5, f'CHAIR_{n:02d}_ARM')
            cyl('Chrome', x, ch_y, 0.35, 1.55, 0.09, 8, f'CHAIR_{n:02d}_POST')
            for k in range(5):
                a = math.radians(72 * k); tube('Chrome', [(x, ch_y, 0.35), (x + 1.0 * math.cos(a), ch_y + 1.0 * math.sin(a), 0.15)], 0.05, f'CHAIR_{n:02d}_BASE')
            CUR[0] = '04_CONFERENCE_TABLE'
            lx = sx * 3.4
            box('Laptop', lx - 0.5, lx + 0.5, y - 0.75, y + 0.75, ZT, ZT + 0.05, f'LAPTOP_{n:02d}_BASE')
            a = math.radians(-12 * sx); cx, cz = lx - sx * 0.5, ZT + 0.525
            lid = box('Laptop', cx - 0.03, cx + 0.03, y - 0.75, y + 0.75, ZT + 0.05, ZT + 1.0, f'LAPTOP_{n:02d}_LID'); lid.rotation_euler = (0, a, 0)
            Pq = [_rot_y(cx, cz, sx * 0.035, dz, a) for dz in (-0.42, 0.42)]
            ys = (y - 0.68, y + 0.68) if sx > 0 else (y + 0.68, y - 0.68)   # screen faces the chair at +sx
            quad('P8Laptop', [(Pq[0][0], ys[0], Pq[0][1]), (Pq[0][0], ys[1], Pq[0][1]), (Pq[1][0], ys[1], Pq[1][1]), (Pq[1][0], ys[0], Pq[1][1])], name=f'LAPTOP_{n:02d}_SCREEN')
            nx = sx * 4.4; box('Book_Green', nx - 0.45, nx + 0.45, y - 1.6, y - 0.9, ZT, ZT + 0.12, f'NOTEBOOK_{n:02d}'); box('Gold', nx - 0.2, nx + 0.2, y - 1.4, y - 1.1, ZT + 0.12, ZT + 0.13, f'NOTEBOOK_{n:02d}_LOGO')
    office_chair(0, TY1 + 2.0, -1, 'Leather_Green', 3.4, 'HEAD_CHAIR')
    # right wall: shelves + TV
    CUR[0] = '06_SHELVES_AND_TV'
    for (y0, y1) in [(3.0, 11.0), (24.0, 31.5)]:
        box('Shelf_White', W - 1.6, W, y0, y1, 0, 3.0, 'CABINET'); box('Gold', W - 1.62, W - 1.6, y0, y1, 2.7, 2.8, 'CABINET_GOLD_LINE')
        for k in range(1, 5):
            z = 3.0 + k * 1.9; box('Shelf_White', W - 1.4, W, y0, y1, z - 0.08, z, 'WALL_SHELF'); box('Cove', W - 1.4, W - 1.3, y0 + 0.1, y1 - 0.1, z - 0.15, z - 0.08, 'SHELF_LIGHT')
            if k in (1, 3):
                yy = y0 + 0.4
                while yy < y1 - 0.8: box('Book_Green', W - 1.2, W - 0.2, yy, yy + 0.28, z, z + 1.15, 'BINDER_GREEN'); yy += 0.32
            elif k == 2: trophy(W - 0.7, y0 + 2, z); sphere('Globe_Blue', W - 0.7, y1 - 2, z + 0.6, 0.45, 'SHELF_GLOBE')
        leafy(W - 0.7, (y0 + y1) / 2, 11.0, 0.9, 20, 'HANGING_VINE')
    box('Black_Gloss', W - 0.3, W - 0.1, 12.0, 23.0, 4.0, 10.6, 'WALL_TV_BEZEL')
    quad('Teachers_TV', [(W - 0.32, 22.8, 4.2), (W - 0.32, 12.2, 4.2), (W - 0.32, 12.2, 10.4), (W - 0.32, 22.8, 10.4)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'WALL_TV_SCREEN')
    box('Cove', W - 0.1, W, 3.0, 31.5, 0.05, 0.15, 'WALL_FLOOR_GLOW')
    for (px, py, s) in [(-18.6, 4.0, 1.1), (-18.6, 30.0, 1.3), (17.8, 32.0, 1.0)]: plant_pot(px, py, s, 'Pot_White', 'FLOOR_PLANT')
    camdefs = {'front': ((0, 1.0, 7.2), (0, 34, 4.6), 76), 'side': ((-16, 2.5, 8.5), (6, 26, 3.0), 74), 'back': ((13, 31.5, 8.0), (-4, 4, 2.6), 76), 'head': ((0, 24.5, 5.0), (0, 2, 3.5), 70), 'laptops': ((8.6, 11.3, 6.2), (3.0, 13.6, 3.2), 55)}

# ------------------------------------------------------------- lights
CUR[0] = '09_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for x in (-W + 6, 0, W - 6):
    for y in range(5, int(D) - 3, 8): light('AREA', (x, y, H - 1.2), 220, (1.0, 0.85, 0.65), 3.0)
light('POINT', (0, D / 2, H - 2.8), 700, (1.0, 0.72, 0.38), 2.5)
light('AREA', (-W - 2, D / 2, 7), 1400, (1.0, 0.85, 0.7), 12, (0, math.radians(-90), 0))
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.9, 0.75, 0.6, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35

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
blend = os.path.join(HERE, 'ILMA_OWNER_OFFICE.blend' if ROOM == 'owner' else 'ILMA_TEACHERS_OFFICE.blend')
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
for nm in (list(camdefs) if CAM == 'all' else [CAM]):
    scene.camera = camobs[nm]
    scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'{ROOM}_office_{nm}.png')
    bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
