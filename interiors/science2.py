"""ILMA GLOBAL ACADEMY - Science Lab v2 (concept), modelled on the reference: white glossy lab, green feature wall with
the ILMA emblem and a science screen, black-top white benches, glass wall cabinets, big windows, oval ceiling with the
emblem and green ceiling bands. 1 BU = 1 ft. Room: x -20..20, y 0..32 (feature wall at y = 32), h 13.
Tour door in the back wall (y = 0) at x = 0.
usage: python science2.py OUT SAMPLES CAM W H     (CAM: front | <name> | all)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
random.seed(282)
W, D, H = 20.0, 32.0, 13.0
TX = lambda f: os.path.join(TEX, f)
IXB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; IB = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
IBL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'

# ------------------------------------------------------------- materials
mat('Floor', (0.93, 0.93, 0.92), 0.08, coat=1.0)                 # the tour swaps in polished marble
mat('Wall_White', (0.95, 0.95, 0.94), 0.35); mat('Ceiling', (0.96, 0.96, 0.95), 0.6)
mat('Lab_Top', (0.025, 0.025, 0.03), 0.18, coat=0.6); mat('Lab_Cab', (0.95, 0.95, 0.94), 0.3, coat=0.3)
mat('Cab_Gap', (0.55, 0.56, 0.56), 0.5); mat('Handle', (0.12, 0.12, 0.13), 0.3, 0.8)
mat('SL_Green', (0.03, 0.26, 0.11), 0.35); mat('SL_Letter', (0.02, 0.30, 0.12), 0.25, coat=0.5)
mat('White_Letter', (1, 1, 1), 0.3, 0, (1, 1, 1), 1.4); mat('Cream_Sub', (0.95, 0.95, 0.9), 0.3, 0, (1, 0.97, 0.9), 0.9)
mat('Black_Matte', (0.025, 0.025, 0.03), 0.5); mat('Seat_Black', (0.03, 0.03, 0.035), 0.35, coat=0.4)
mat('Chrome', (0.85, 0.86, 0.88), 0.12, 1.0); mat('Steel_Brushed', (0.70, 0.71, 0.72), 0.28, 1.0)
mat('Frame_Black', (0.06, 0.06, 0.07), 0.35, 0.4); mat('Glass_Cab', (0.85, 0.92, 0.95), 0.03, 0, None, 0, 0.12)
mat('Shelf_LED', (1, 0.97, 0.9), 0.3, 0, (1.0, 0.96, 0.88), 10.0); mat('Downlight', (1, 1, 1), 0.3, 0, (1.0, 0.97, 0.92), 30.0)
mat('Cove_Warm', (1, 0.95, 0.85), 0.3, 0, (1.0, 0.86, 0.62), 16.0)
mat('Bone', (0.93, 0.91, 0.85), 0.45); mat('PC_White', (0.92, 0.92, 0.93), 0.3)
LIQ = []
for n, c in [('Blue', (0.04, 0.30, 0.95)), ('Green', (0.08, 0.75, 0.25)), ('Yellow', (0.98, 0.80, 0.05)), ('Red', (0.90, 0.06, 0.08)),
             ('Cyan', (0.05, 0.70, 0.85)), ('Orange', (0.98, 0.45, 0.05)), ('Purple', (0.45, 0.10, 0.75))]:
    mat('Liquid_' + n, c, 0.05, 0, c, 0.45, 0.9); LIQ.append('Liquid_' + n)
mat('Lab_Glass', (0.88, 0.95, 1.0), 0.02, 0, None, 0, 0.18)
imat('SL_Feature', TX('sl_feature.png'), 0.35, 0.35); imat('SL_Ceil', TX('sl_ceil.png'), 0.5, 0.35)
imat('SL_Screen', TX('sl_screen.png'), 2.2, 0.08); imat('SL_Stem', TX('sl_stem.png'), 0.2, 0.5); imat('SL_Think', TX('sl_think.png'), 0.2, 0.5)
imat('Outside', TX('outside2.png'), 1.6)

# ------------------------------------------------------------- helpers
def leafy(px, py, z0, s, n, name):                                   # low-poly leaves (8-segment)
    for k in range(n):
        a = random.uniform(0, 2 * math.pi); tilt = random.uniform(25, 70); L = random.uniform(0.9, 1.5) * s
        lf = sphere('Leaf', px + math.cos(a) * L * 0.45, py + math.sin(a) * L * 0.45, z0 + random.uniform(0, 1.6) * s, 0.5, name, 0.28 * s, 1.5 * s, 0.07, 8)
        lf.rotation_euler = (math.radians(tilt), 0, a - math.pi / 2)
    cyl('Leaf', px, py, z0 - 0.8 * s, z0 + 0.6 * s, 0.05, 6, name + '_STEM')
def torus(m, x, y, z, R, r, name=None, seg=24, mseg=6):          # lighter than the classroom one (64 x 10)
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=mseg, location=(x, y, z))
    ob = bpy.context.active_object; ob.data.materials.append(M[m]); ob.name = name or m
    for c in ob.users_collection: c.objects.unlink(ob)
    return link(ob)
def cone(m, x, y, z0, z1, r0, r1, n=16, name=None):
    me = bpy.data.meshes.new(name or m); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r0, radius2=r1, depth=z1 - z0)
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m])
    ob.location = (x, y, (z0 + z1) / 2); return link(ob)
def xquad(m, x, y0, y1, z0, z1, face, name=None):           # vertical plane on a side wall; face +1 looks towards +x
    if face > 0: pts = [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    else: pts = [(x, y1, z0), (x, y0, z0), (x, y0, z1), (x, y1, z1)]
    return quad(m, pts, name=name)
def ellipse_mesh(m, cx, cy, z, rx, ry, n=64, name=None, down=True):
    P = [(cx, cy, z)] + [(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    F = [[0, k + 1, (k + 1) % n + 1] if not down else [0, (k + 1) % n + 1, k + 1] for k in range(n)]
    me = bpy.data.meshes.new(name or m); me.from_pydata(P, [], F); me.update(); uv = me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            vx, vy, _ = P[me.loops[li].vertex_index]; uv.data[li].uv = (0.5 + (vx - cx) / (2 * rx), 0.5 + (vy - cy) / (2 * ry))
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m]); return link(ob)
def side_text(body, m, x, y, z, size, face, font=IBL, name=None, extrude=0.12):
    t = text(body, m, x, y, z, size, font, name, extrude); t.rotation_euler = (math.radians(90), 0, math.radians(90 if face > 0 else -90)); return t

# ------------------------------------------------------------- room shell
CUR[0] = '01_ROOM_SHELL'
box('Floor', -W, W, 0, D, -0.2, 0.002, 'FLOOR_WHITE_MARBLE')
box('Ceiling', -W, W, 0, D, H, H + 0.3, 'CEILING')
box('Wall_White', -W, W, D, D + 0.4, 0, H, 'WALL_FRONT'); box('Wall_White', -W, W, -0.4, 0, 0, H, 'WALL_BACK')
WIN = (11.0, 27.0, 3.9, 9.7)                     # window opening on both side walls: y0, y1, z0, z1
for sx in (-1, 1):
    xo = sx * W; xa, xb = (xo, xo + 0.4) if sx > 0 else (xo - 0.4, xo)
    box('Wall_White', xa, xb, 0, WIN[0], 0, H, 'WALL_SIDE'); box('Wall_White', xa, xb, WIN[1], D, 0, H, 'WALL_SIDE')
    box('Wall_White', xa, xb, WIN[0], WIN[1], 0, WIN[2], 'WALL_SIDE_SILL'); box('Wall_White', xa, xb, WIN[0], WIN[1], WIN[3], H, 'WALL_SIDE_HEAD')
    CUR[0] = '07_WINDOWS'
    xquad('Outside', sx * (W + 3), WIN[0] - 4, WIN[1] + 4, 0, H + 2, -sx, 'CAMPUS_VIEW_BACKDROP')
    for y in (WIN[0], 15.0, 19.0, 23.0, WIN[1]):
        box('Frame_Black', xa - 0.05, xb + 0.05, y - 0.17, y + 0.17, WIN[2], WIN[3], 'WINDOW_MULLION')
    for z in (WIN[2], 7.3, WIN[3]): box('Frame_Black', xa - 0.05, xb + 0.05, WIN[0], WIN[1], z - 0.12, z + 0.12, 'WINDOW_TRANSOM')
    CUR[0] = '01_ROOM_SHELL'
for sx in (-1, 1): box('Frame_Black', sx * 2.6 - 0.22, sx * 2.6 + 0.22, 0, 0.16, 0, 7.85, 'DOOR_FRAME')
box('Frame_Black', -2.82, 2.82, 0, 0.16, 7.6, 7.95, 'DOOR_FRAME_HEAD')
for (x0, x1) in [(-W, -2.85), (2.85, W)]: box('SL_Green', x0, x1, 0, 0.05, 0, 0.35, 'SKIRTING_BACK')

# ------------------------------------------------------------- ceiling: oval tray with the emblem, green bands, downlights
CUR[0] = '02_CEILING'
OX, OY, ORX, ORY = 0.0, 17.0, 5.6, 4.4
ring = 48; Z1 = H - 0.9
for k in range(ring):                                            # dropped ceiling around the oval (a frame of segments)
    a0, a1 = 2 * math.pi * k / ring, 2 * math.pi * (k + 1) / ring
for (x0, x1, y0, y1) in [(-10.5, 10.5, 9.0, OY - ORY - 1.2), (-10.5, 10.5, OY + ORY + 1.2, 26.0)]: pass
# the tray: a lit cove ring, the green emblem oval recessed above it
torus('Cove_Warm', OX, OY, H - 0.55, 1.0, 0.09, 'OVAL_COVE_LIGHT', 64, 6).scale = (ORX + 0.5, ORY + 0.5, 1)
torus('Ceiling', OX, OY, H - 0.42, 1.0, 0.2, 'OVAL_TRAY_LIP', 64, 8).scale = (ORX + 0.9, ORY + 0.9, 1.6)
ellipse_mesh('SL_Ceil', OX, OY, H - 0.02, ORX, ORY, 72, 'CEILING_EMBLEM_OVAL')
torus('Gold', OX, OY, H - 0.06, 1.0, 0.07, 'OVAL_GOLD_RIM', 64, 6).scale = (ORX, ORY, 1)
# green bands (soffits) running front to back, lit along their inner edge
for sx in (-1, 1):
    xi, xo = sx * 9.0, sx * 12.2
    box('SL_Green', min(xi, xo), max(xi, xo), 0, D, H - 0.75, H, 'CEILING_GREEN_BAND')
    box('Cove_Warm', xi - 0.08 if sx > 0 else xi, xi if sx > 0 else xi + 0.08, 0.2, D - 0.2, H - 0.72, H - 0.08, 'BAND_COVE_LIGHT')
    box('Ceiling', min(xo, sx * W), max(xo, sx * W), 0, D, H - 0.75, H, 'CEILING_SIDE_DROP')
    box('Cove_Warm', min(xo, xo + sx * 0.08), max(xo, xo + sx * 0.08), 0.2, D - 0.2, H - 0.72, H - 0.66, 'SIDE_COVE_LIGHT')
for x in (-6.5, -3.0, 3.0, 6.5):
    for y in (3.5, 7.0, 27.0, 30.0): cyl('Downlight', x, y, H - 0.04, H - 0.01, 0.28, 16, 'DOWNLIGHT')
for x in (-16.0, 16.0):
    for y in (3.0, 7.5, 12.0, 16.5, 21.0, 25.5, 30.0): cyl('Downlight', x, y, H - 0.79, H - 0.76, 0.26, 16, 'DOWNLIGHT')
for x in (-10.6, 10.6):
    for y in (4.0, 10.0, 16.0, 22.0, 28.0): cyl('Downlight', x, y, H - 0.79, H - 0.76, 0.22, 16, 'DOWNLIGHT')

# ------------------------------------------------------------- feature wall (front)
CUR[0] = '03_FEATURE_WALL'
FX = 9.0; FY = D - 0.35
box('SL_Green', -FX, FX, FY, D, 0, 0.35, 'FEATURE_PLINTH')
quad('SL_Feature', [(-FX, FY, 0), (FX, FY, 0), (FX, FY, H), (-FX, FY, H)], name='FEATURE_GREEN_PANEL')
box('Wall_White', -FX, FX, FY, D, H - 0.75, H, 'FEATURE_HEAD') if False else None
for sx in (-1, 1):
    box('Wall_White', sx * FX - 0.25 if sx > 0 else sx * FX - 0.6, sx * FX + 0.6 if sx > 0 else sx * FX + 0.25, FY - 0.25, D, 0, H, 'FEATURE_PIER')
    box('Cove_Warm', sx * FX - 0.03, sx * FX + 0.03, FY - 0.27, FY - 0.2, 0.4, H - 0.4, 'FEATURE_LIGHT_STRIP')
text('ILMA GLOBAL ACADEMY', 'White_Letter', 0, FY - 0.05, 10.05, 1.08, IXB, 'FEATURE_TITLE', 0.06)
text('Learn  •  Grow  •  Achieve', 'Cream_Sub', 0, FY - 0.05, 9.05, 0.56, IB, 'FEATURE_MOTTO', 0.03)
# science screen
box('Black_Matte', -4.35, 4.35, FY - 0.25, FY, 3.95, 8.75, 'SCREEN_BEZEL')
quad('SL_Screen', [(-4.2, FY - 0.27, 4.1), (4.2, FY - 0.27, 4.1), (4.2, FY - 0.27, 8.6), (-4.2, FY - 0.27, 8.6)], name='SCIENCE_SCREEN')
# posters on white boards
for (m, x0) in [('SL_Stem', -8.35), ('SL_Think', 5.45)]:
    box('PC_White', x0 - 0.1, x0 + 3.0, FY - 0.12, FY, 3.85, 8.05, m.upper() + '_BOARD')
    quad(m, [(x0, FY - 0.14, 3.95), (x0 + 2.9, FY - 0.14, 3.95), (x0 + 2.9, FY - 0.14, 7.95), (x0, FY - 0.14, 7.95)], name=m.upper() + '_POSTER')

# ------------------------------------------------------------- side wall lettering
CUR[0] = '04_WALL_LETTERING'
side_text('SCIENCE LAB', 'SL_Letter', -W + 0.02, 16.6, 10.95, 2.05, +1, IBL, 'SCIENCE_LAB_LETTERS')
side_text('Explore • Experiment • Innovate', 'SL_Letter', W - 0.02, 15.2, 10.95, 1.22, -1, IXB, 'MOTTO_LETTERS', 0.09)
def atom(cx, cy, cz, r, axis, m='SL_Letter', name='ATOM_ICON'):
    for k, a in enumerate((0, 60, 120)):
        t = torus(m, cx, cy, cz, r, r * 0.07, name); t.scale = (1, 0.36, 1) if axis == 'x' else (0.36, 1, 1)
        t.rotation_euler = (0, math.radians(90), 0) if axis == 'y' else (math.radians(90), 0, 0)
        t.rotation_mode = 'XYZ'
        if axis == 'x': t.rotation_euler = (math.radians(90), math.radians(a), math.radians(90))
        else: t.rotation_euler = (math.radians(90), math.radians(a), 0)
    sphere(m, cx, cy, cz, r * 0.2, name + '_NUCLEUS')
atom(-W + 0.35, 6.0, 10.95, 0.95, 'x')
def microscope_icon(x, y, z, s, face):
    """green microscope symbol on a side wall (face -1 looks towards -x): u = right as seen from the room, v = up"""
    xx = x + face * 0.07; P = lambda u, v: (xx, y + face * u * s, z + v * s)
    def slab(u0, u1, v0, v1, nm):
        a, b = P(u0, v0), P(u1, v1); box('SL_Letter', xx - 0.07, xx + 0.07, min(a[1], b[1]), max(a[1], b[1]), min(a[2], b[2]), max(a[2], b[2]), nm)
    slab(-0.85, 0.85, -1.25, -1.06, 'MICROSCOPE_ICON_BASE'); slab(-0.62, -0.36, -1.06, -0.2, 'MICROSCOPE_ICON_PILLAR')
    slab(-0.45, 0.6, -0.66, -0.54, 'MICROSCOPE_ICON_STAGE')
    tube('SL_Letter', [P(-0.5, -0.25), P(-0.66, 0.2), P(-0.52, 0.62), P(-0.2, 0.86)], 0.1 * s, 'MICROSCOPE_ICON_ARM')
    tube('SL_Letter', [P(0.08, -0.32), P(-0.32, 0.95)], 0.17 * s, 'MICROSCOPE_ICON_TUBE')
    tube('SL_Letter', [P(-0.32, 0.95), P(-0.42, 1.28)], 0.12 * s, 'MICROSCOPE_ICON_EYEPIECE')
    tube('SL_Letter', [P(0.08, -0.32), P(0.12, -0.5)], 0.08 * s, 'MICROSCOPE_ICON_OBJECTIVE')
    sphere('SL_Letter', *P(-0.6, 0.12), 0.13 * s, 'MICROSCOPE_ICON_KNOB', seg=10)
microscope_icon(W - 0.08, 29.0, 10.95, 0.95, -1)

# ------------------------------------------------------------- benches
CUR[0] = '05_BENCHES'
TOP = 3.05
def cabinet_run(x0, x1, y0, y1, faces, name='LAB_COUNTER', kick=True):
    """white cabinets with doors on the given faces ('-y', '+y', '-x', '+x'), black top, green kick strip"""
    box('Lab_Cab', x0 + 0.12, x1 - 0.12, y0 + 0.12, y1 - 0.12, 0.35, TOP - 0.2, name + '_CABINET')
    if kick: box('SL_Green', x0 + 0.25, x1 - 0.25, y0 + 0.25, y1 - 0.25, 0, 0.35, name + '_KICK')
    box('Lab_Top', x0, x1, y0, y1, TOP - 0.2, TOP, name + '_TOP')
    for f in faces:
        if f in ('-y', '+y'):
            yy = y0 + 0.1 if f == '-y' else y1 - 0.1; n = max(1, round((x1 - x0 - 0.3) / 1.8)); w = (x1 - x0 - 0.3) / n
            for k in range(n + 1):
                xk = x0 + 0.15 + k * w; box('Cab_Gap', xk - 0.025, xk + 0.025, yy - 0.03, yy + 0.03, 0.4, TOP - 0.25, name + '_DOOR_GAP')
            for k in range(n):
                xc = x0 + 0.15 + (k + 0.5) * w + (w * 0.35 if k % 2 == 0 else -w * 0.35)
                box('Handle', xc - 0.04, xc + 0.04, yy - 0.08, yy + 0.08, 1.9, 2.45, name + '_HANDLE')
            box('Cab_Gap', x0 + 0.15, x1 - 0.15, yy - 0.03, yy + 0.03, TOP - 0.62, TOP - 0.58, name + '_DRAWER_LINE')
        else:
            xx = x0 + 0.1 if f == '-x' else x1 - 0.1; n = max(1, round((y1 - y0 - 0.3) / 1.8)); w = (y1 - y0 - 0.3) / n
            for k in range(n + 1):
                yk = y0 + 0.15 + k * w; box('Cab_Gap', xx - 0.03, xx + 0.03, yk - 0.025, yk + 0.025, 0.4, TOP - 0.25, name + '_DOOR_GAP')
            for k in range(n):
                yc = y0 + 0.15 + (k + 0.5) * w + (w * 0.35 if k % 2 == 0 else -w * 0.35)
                box('Handle', xx - 0.08, xx + 0.08, yc - 0.04, yc + 0.04, 1.9, 2.45, name + '_HANDLE')
            box('Cab_Gap', xx - 0.03, xx + 0.03, y0 + 0.15, y1 - 0.15, TOP - 0.62, TOP - 0.58, name + '_DRAWER_LINE')
def sink(cx, cy, axis='x', name='SINK'):
    hw, hd = (0.75, 0.5) if axis == 'x' else (0.5, 0.75)
    box('Steel_Brushed', cx - hw, cx + hw, cy - hd, cy + hd, TOP - 0.005, TOP + 0.01, name); box('Black_Matte', cx - hw + 0.1, cx + hw - 0.1, cy - hd + 0.1, cy + hd - 0.1, TOP + 0.005, TOP + 0.015, name + '_BOWL')
def tap(x, y, dx, dy, name='GOOSENECK_TAP'):
    tube('Chrome', [(x, y, TOP), (x, y, TOP + 1.5), (x + dx * 0.25, y + dy * 0.25, TOP + 1.75), (x + dx * 0.55, y + dy * 0.55, TOP + 1.5), (x + dx * 0.55, y + dy * 0.55, TOP + 1.3)], 0.05, name)
    cyl('Chrome', x, y, TOP, TOP + 0.1, 0.1, 12, name + '_BASE')
def beaker(x, y, r, h, liq, fill=0.55, name='BEAKER'):
    cyl('Lab_Glass', x, y, TOP, TOP + h, r, 20, name); cyl(liq, x, y, TOP + 0.02, TOP + h * fill, r * 0.92, 20, name + '_LIQUID')
def flask(x, y, s, liq, name='CONICAL_FLASK'):
    cone('Lab_Glass', x, y, TOP, TOP + 0.75 * s, 0.38 * s, 0.1 * s, 20, name); cyl('Lab_Glass', x, y, TOP + 0.75 * s, TOP + 1.15 * s, 0.1 * s, 14, name + '_NECK')
    cone(liq, x, y, TOP + 0.02, TOP + 0.42 * s, 0.35 * s, 0.2 * s, 20, name + '_LIQUID')
def cylinder_g(x, y, s, liq, name='GRADUATED_CYLINDER'):
    cyl('Lab_Glass', x, y, TOP, TOP + 0.06, 0.22 * s, 12, name + '_FOOT'); cyl('Lab_Glass', x, y, TOP + 0.06, TOP + 1.6 * s, 0.12 * s, 16, name)
    cyl(liq, x, y, TOP + 0.08, TOP + 1.0 * s, 0.105 * s, 16, name + '_LIQUID')
def round_flask(x, y, s, liq, name='ROUND_FLASK'):
    sphere('Lab_Glass', x, y, TOP + 0.33 * s, 0.33 * s, name, seg=20); cyl('Lab_Glass', x, y, TOP + 0.6 * s, TOP + 1.05 * s, 0.08 * s, 12, name + '_NECK')
    sphere(liq, x, y, TOP + 0.26 * s, 0.25 * s, name + '_LIQUID', 1, 1, 0.75, 16)
def test_rack(x, y, name='TEST_TUBE_RACK'):
    box('PC_White', x - 0.55, x + 0.55, y - 0.15, y + 0.15, TOP, TOP + 0.08, name); box('PC_White', x - 0.55, x + 0.55, y - 0.15, y + 0.15, TOP + 0.42, TOP + 0.48, name + '_TOP')
    for k in range(6):
        xx = x - 0.45 + k * 0.18; cyl('Lab_Glass', xx, y, TOP + 0.08, TOP + 0.85, 0.05, 10, 'TEST_TUBE'); cyl(LIQ[k % len(LIQ)], xx, y, TOP + 0.1, TOP + 0.45, 0.042, 10, 'TEST_TUBE_LIQUID')
def microscope(x, y, face=-1, name='MICROSCOPE'):
    s = face
    box('PC_White', x - 0.32, x + 0.32, y - 0.42, y + 0.42, TOP, TOP + 0.12, name + '_BASE')
    tube('PC_White', [(x, y - s * 0.32, TOP + 0.12), (x, y - s * 0.36, TOP + 0.75), (x, y - s * 0.12, TOP + 1.1)], 0.09, name + '_ARM')
    box('Black_Matte', x - 0.24, x + 0.24, y - 0.22, y + 0.22, TOP + 0.45, TOP + 0.5, name + '_STAGE')
    cyl('Black_Matte', x, y + s * 0.02, TOP + 0.62, TOP + 0.95, 0.09, 12, name + '_NOSEPIECE'); cyl('Chrome', x, y, TOP + 0.5, TOP + 0.64, 0.035, 8, name + '_OBJECTIVE')
    tube('Black_Matte', [(x, y - s * 0.05, TOP + 0.95), (x, y + s * 0.22, TOP + 1.38)], 0.055, name + '_EYEPIECE')
    cyl('Black_Matte', x + 0.34, y - s * 0.3, TOP + 0.6, TOP + 0.72, 0.08, 12, name + '_KNOB')
def dna(x, y, h=1.7, name='DNA_MODEL'):
    cyl('Black_Matte', x, y, TOP, TOP + 0.12, 0.38, 20, name + '_STAND'); cyl('Chrome', x, y, TOP + 0.12, TOP + 0.35 + h, 0.03, 8, name + '_ROD')
    cols = ['Liquid_Red', 'Liquid_Blue', 'Liquid_Yellow', 'Liquid_Green']; n = 22
    for k in range(n):
        z = TOP + 0.35 + h * k / (n - 1); a = k * 0.55; r = 0.26
        p1 = (x + r * math.cos(a), y + r * math.sin(a), z); p2 = (x - r * math.cos(a), y - r * math.sin(a), z)
        sphere('Liquid_Blue' if k % 2 else 'Liquid_Red', *p1, 0.06, name + '_BASE_A', seg=8); sphere('Liquid_Orange' if k % 2 else 'Liquid_Purple', *p2, 0.06, name + '_BASE_B', seg=8)
        tube(cols[k % 4], [p1, p2], 0.025, name + '_PAIR')
    for sgn in (1, -1):
        tube('PC_White', [(x + sgn * 0.26 * math.cos(k * 0.55), y + sgn * 0.26 * math.sin(k * 0.55), TOP + 0.35 + h * k / (n - 1)) for k in range(n)], 0.035, name + '_BACKBONE')
def stool(x, y, name='LAB_STOOL'):
    cyl('Seat_Black', x, y, 2.3, 2.52, 0.62, 24, name + '_SEAT')
    cyl('Chrome', x, y, 0.42, 2.3, 0.07, 12, name + '_COLUMN'); cyl('Black_Matte', x, y, 1.3, 1.6, 0.11, 12, name + '_GAS_LIFT')
    torus('Chrome', x, y, 1.0, 0.42, 0.035, name + '_FOOT_RING')
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3; ex, ey = x + 0.95 * math.cos(a), y + 0.95 * math.sin(a)
        tube('Chrome', [(x, y, 0.42), (ex, ey, 0.25)], 0.05, name + '_LEG'); sphere('Black_Matte', ex, ey, 0.12, 0.12, name + '_CASTER', seg=6)
def glass_row(x0, x1, y, kinds, name='GLASSWARE'):
    n = len(kinds)
    for k, kd in enumerate(kinds):
        x = x0 + (x1 - x0) * (k + 0.5) / n; liq = LIQ[(k * 3 + int(x0)) % len(LIQ)]
        if kd == 'b': beaker(x, y, 0.3, 0.75, liq)
        elif kd == 'B': beaker(x, y, 0.38, 1.1, liq, 0.6, 'TALL_BEAKER')
        elif kd == 'f': flask(x, y, 1.0, liq)
        elif kd == 'F': flask(x, y, 1.35, liq, 'LARGE_FLASK')
        elif kd == 'c': cylinder_g(x, y, 1.0, liq)
        elif kd == 'r': round_flask(x, y, 1.0, liq)
        elif kd == 't': test_rack(x, y)
        elif kd == 'm': microscope(x, y, -1)

# island A (centre front): the showpiece with a row of coloured flasks
cabinet_run(-7.5, 7.5, 10.8, 16.0, ['-y', '+y', '-x', '+x'], 'ISLAND_A')
sink(0, 13.4, 'x', 'ISLAND_A_SINK'); tap(0, 14.3, 0, -1, 'ISLAND_A_TAP')
glass_row(-6.6, -1.3, 12.2, ['B', 'F', 'B', 'f', 'b']); glass_row(1.4, 4.2, 12.2, ['c', 'f', 'b'])
glass_row(-5.8, -1.5, 14.9, ['t', 'r', 'c']); microscope(2.6, 15.0, 1, 'ISLAND_A_MICROSCOPE'); dna(5.6, 14.1)
# island B (behind it, towards the screen)
cabinet_run(-6.0, 6.0, 21.2, 24.6, ['-y', '+y', '-x', '+x'], 'ISLAND_B')
sink(-2.4, 22.9, 'x', 'ISLAND_B_SINK'); tap(-2.4, 23.8, 0, -1, 'ISLAND_B_TAP')
glass_row(-5.4, -3.8, 22.2, ['f', 'B']); glass_row(-0.8, 5.4, 22.4, ['b', 'c', 'f', 'b', 'r', 't'])
for (x, y) in [(-4.6, 9.0), (-1.6, 9.0), (1.6, 9.0), (4.6, 9.0), (-4.6, 17.9), (4.6, 17.9), (-9.3, 13.4), (9.3, 13.4),
               (-3.5, 19.4), (3.5, 19.4), (-7.8, 22.9), (7.8, 22.9)]: stool(x, y)
# wall counters along both side walls (sinks, microscopes, glassware)
for sx in (-1, 1):
    xw = sx * W; xin = xw - sx * 2.6
    x0, x1 = min(xw, xin), max(xw, xin)
    cabinet_run(x0, x1, 2.2, 29.6, ['+x' if sx < 0 else '-x'], 'WALL_COUNTER')
    box('Lab_Top', x0, x1, 2.2, 29.6, TOP, TOP + 0.02, 'WALL_COUNTER_TOP_EDGE') if False else None
    box('Wall_White' if False else 'PC_White', x0 + (0 if sx < 0 else 2.45), x0 + (0.15 if sx < 0 else 2.6), 2.2, 29.6, TOP, TOP + 0.55, 'COUNTER_UPSTAND')
    cx = (x0 + x1) / 2 - sx * 0.2
    sink(cx, 6.8, 'y', 'WALL_SINK'); tap(xw - sx * 0.35, 6.8, -sx, 0, 'WALL_TAP')
    sink(cx, 24.6, 'y', 'WALL_SINK'); tap(xw - sx * 0.35, 24.6, -sx, 0, 'WALL_TAP')
    microscope(cx, 13.2, -1, 'WALL_MICROSCOPE') if sx < 0 else microscope(cx, 13.2, 1, 'WALL_MICROSCOPE')
    for (y, kd) in [(3.4, 'b'), (4.2, 'F'), (9.0, 'c'), (9.8, 'f'), (10.6, 'b'), (16.4, 'r'), (17.4, 'B'), (18.4, 'f'), (20.4, 't'), (27.2, 'b'), (28.2, 'f')]:
        liq = random.choice(LIQ)
        if kd == 'b': beaker(cx, y, 0.3, 0.75, liq)
        elif kd == 'B': beaker(cx, y, 0.38, 1.1, liq, 0.6, 'TALL_BEAKER')
        elif kd == 'f': flask(cx, y, 1.0, liq)
        elif kd == 'F': flask(cx, y, 1.35, liq, 'LARGE_FLASK')
        elif kd == 'c': cylinder_g(cx, y, 1.0, liq)
        elif kd == 'r': round_flask(cx, y, 1.0, liq)
        elif kd == 't':
            box('PC_White', cx - 0.15, cx + 0.15, y - 0.55, y + 0.55, TOP, TOP + 0.08, 'TEST_TUBE_RACK')
            for k in range(6):
                yy = y - 0.45 + k * 0.18; cyl('Lab_Glass', cx, yy, TOP + 0.08, TOP + 0.85, 0.05, 10, 'TEST_TUBE'); cyl(LIQ[k % len(LIQ)], cx, yy, TOP + 0.1, TOP + 0.45, 0.042, 10, 'TEST_TUBE_LIQUID')
    # glass-door wall cabinets with coloured reagent bottles (back part of the wall, before the window)
    CUR[0] = '06_GLASS_CABINETS'
    gx0, gx1 = (xw, xw - sx * 1.4) if sx < 0 else (xw - sx * 1.4, xw); gx0, gx1 = min(gx0, gx1), max(gx0, gx1)
    gy0, gy1, gz0, gz1 = 2.2, 10.4, 5.0, 9.7
    front = gx1 if sx < 0 else gx0
    box('Lab_Cab', gx0, gx1, gy0, gy1, gz0, gz0 + 0.15, 'GLASS_CABINET_BOTTOM'); box('Lab_Cab', gx0, gx1, gy0, gy1, gz1 - 0.15, gz1, 'GLASS_CABINET_TOP')
    for y in (gy0, (gy0 + gy1) / 2, gy1): box('Lab_Cab', gx0, gx1, y - 0.1, y + 0.1, gz0, gz1, 'GLASS_CABINET_UPRIGHT')
    for z in (6.6, 8.15):
        box('PC_White', gx0, gx1, gy0, gy1, z - 0.06, z, 'GLASS_CABINET_SHELF')
    for z in (gz0 + 0.15, 6.6, 8.15):
        box('Shelf_LED', front - 0.25 if sx < 0 else front + 0.2, front - 0.2 if sx < 0 else front + 0.25, gy0 + 0.15, gy1 - 0.15, z + 1.42, z + 1.46, 'GLASS_CABINET_LED')
        yy = gy0 + 0.35
        while yy < gy1 - 0.35:
            if abs(yy - (gy0 + gy1) / 2) < 0.3: yy += 0.35; continue
            r = random.uniform(0.15, 0.24); hgt = random.uniform(0.55, 1.05); bx = (gx0 + gx1) / 2; liq = random.choice(LIQ)
            if random.random() < 0.35: flask(bx, yy, 0.95, liq, 'CABINET_FLASK') if False else None
            cyl('Lab_Glass', bx, yy, z, z + hgt, r, 10, 'REAGENT_BOTTLE'); cyl(liq, bx, yy, z + 0.02, z + hgt * random.uniform(0.45, 0.8), r * 0.9, 10, 'REAGENT_LIQUID')
            cyl('Black_Matte' if random.random() < 0.5 else 'PC_White', bx, yy, z + hgt, z + hgt + 0.15, r * 0.5, 8, 'REAGENT_CAP')
            yy += r * 2 + 0.14
    xquad('Glass_Cab', front + (0.01 if sx < 0 else -0.01), gy0, gy1, gz0, gz1, -sx, 'GLASS_CABINET_DOORS')
    for y in ((gy0 + gy1) / 2 - 0.25, (gy0 + gy1) / 2 + 0.25):
        box('Handle', front - 0.06 if sx < 0 else front, front if sx < 0 else front + 0.06, y - 0.03, y + 0.03, 6.8, 7.8, 'GLASS_CABINET_HANDLE')
    CUR[0] = '05_BENCHES'

# front corners: open white shelving beside the feature wall, with lit shelves, bottles and plants
CUR[0] = '06_OPEN_SHELVES'
for sx in (-1, 1):
    xa, xb = sorted((sx * 9.7, sx * 17.4))
    cabinet_run(xa, xb, D - 2.4, D, ['-y'], 'FRONT_COUNTER')
    box('Lab_Cab', xa, xb, D - 1.2, D, 6.0, 6.12, 'OPEN_SHELF_BOTTOM')
    for z in (7.6, 9.2, 10.8):
        box('Lab_Cab', xa, xb, D - 1.2, D, z - 0.1, z, 'OPEN_SHELF'); box('Shelf_LED', xa + 0.1, xb - 0.1, D - 1.15, D - 1.1, z - 0.14, z - 0.1, 'OPEN_SHELF_LED')
    for xx in (xa, (xa + xb) / 2, xb): box('Lab_Cab', xx - 0.08, xx + 0.08, D - 1.2, D, 6.0, 10.8, 'OPEN_SHELF_UPRIGHT')
    for z in (6.12, 7.6, 9.2):
        x = xa + 0.4
        while x < xb - 0.4:
            if abs(x - (xa + xb) / 2) < 0.25: x += 0.3; continue
            r = random.uniform(0.15, 0.25); hgt = random.uniform(0.55, 1.15); liq = random.choice(LIQ)
            if random.random() < 0.18:
                cyl('Pot_White', x, D - 0.6, z, z + 0.45, 0.25, 12, 'SHELF_POT'); leafy(x, D - 0.6, z + 0.55, 0.45, 6, 'SHELF_PLANT'); x += 0.75; continue
            cyl('Lab_Glass', x, D - 0.6, z, z + hgt, r, 10, 'REAGENT_BOTTLE'); cyl(liq, x, D - 0.6, z + 0.02, z + hgt * 0.65, r * 0.9, 10, 'REAGENT_LIQUID')
            x += r * 2 + 0.16
    cx = (xa + xb) / 2
    glass_row(xa + 0.6, xb - 0.6, D - 1.3, ['b', 'f', 'c', 'b'] if sx < 0 else ['r', 'B', 'f'])

# ------------------------------------------------------------- props: skeleton, telescope, plants
CUR[0] = '08_PROPS'
def skeleton(x, y, name='SKELETON_MODEL'):
    """anatomy teaching skeleton on a rolling stand (life size, about 5 ft 9 in)"""
    cyl('Black_Matte', x, y + 0.2, 0, 0.14, 0.95, 24, name + '_STAND_BASE')
    for k in range(5):
        a = 2 * math.pi * k / 5; sphere('Black_Matte', x + 0.85 * math.cos(a), y + 0.2 + 0.85 * math.sin(a), 0.1, 0.1, name + '_CASTER', seg=6)
    cyl('Chrome', x, y + 0.55, 0.14, 6.55, 0.05, 10, name + '_STAND_POLE'); tube('Chrome', [(x, y + 0.55, 6.5), (x, y + 0.2, 6.6), (x, y, 6.3)], 0.035, name + '_HOOK')
    sphere('Bone', x, y, 5.88, 0.4, name + '_SKULL', 0.82, 0.95, 1.05, 20)
    for s in (-1, 1): sphere('Black_Matte', x + s * 0.13, y - 0.31, 5.9, 0.085, name + '_EYE_SOCKET', 1, 0.6, 1, 10)
    sphere('Black_Matte', x, y - 0.36, 5.74, 0.04, name + '_NOSE', 1, 0.6, 1.4, 8)
    sphere('Bone', x, y - 0.1, 5.55, 0.25, name + '_JAW', 1, 1, 0.55, 14); box('PC_White', x - 0.13, x + 0.13, y - 0.33, y - 0.3, 5.6, 5.66, name + '_TEETH')
    tube('Bone', [(x, y + 0.05, 5.48), (x, y + 0.06, 5.18)], 0.06, name + '_NECK')
    tube('Bone', [(x, y + 0.06, 5.2), (x, y + 0.12, 4.5), (x, y + 0.06, 3.7), (x, y + 0.02, 3.3)], 0.07, name + '_SPINE')
    for k in range(10): cyl('Bone', x, y + 0.08, 3.5 + k * 0.17, 3.55 + k * 0.17, 0.1, 10, name + '_VERTEBRA')
    for k in range(7):
        z = 5.02 - k * 0.2; r = 0.46 + 0.06 * math.sin(math.pi * (k + 1) / 8) - (0.1 if k == 0 else 0)
        t = torus('Bone', x, y - 0.06, z, r, 0.038, name + '_RIB', 20, 5); t.scale = (1, 0.68, 1); t.rotation_euler = (math.radians(-12), 0, 0)
    box('Bone', x - 0.07, x + 0.07, y - 0.4, y - 0.34, 4.05, 5.1, name + '_STERNUM')
    for s in (-1, 1):
        tube('Bone', [(x + s * 0.12, y - 0.25, 5.2), (x + s * 0.6, y - 0.05, 5.25)], 0.05, name + '_CLAVICLE')
        sphere('Bone', x + s * 0.64, y, 5.18, 0.13, name + '_SHOULDER', seg=10)
        tube('Bone', [(x + s * 0.66, y, 5.12), (x + s * 0.74, y - 0.02, 4.12)], 0.065, name + '_HUMERUS'); sphere('Bone', x + s * 0.74, y - 0.02, 4.1, 0.085, name + '_ELBOW', seg=10)
        for d in (-0.05, 0.05): tube('Bone', [(x + s * (0.74 + d), y - 0.02, 4.08), (x + s * (0.8 + d * 0.5), y - 0.1, 3.18)], 0.035, name + '_FOREARM')
        box('Bone', x + s * 0.8 - 0.09, x + s * 0.8 + 0.09, y - 0.14, y - 0.06, 2.92, 3.16, name + '_PALM')
        for f in range(4): tube('Bone', [(x + s * 0.8 - 0.07 + f * 0.045, y - 0.1, 2.93), (x + s * 0.8 - 0.07 + f * 0.045, y - 0.12, 2.68)], 0.016, name + '_FINGER')
        sphere('Bone', x + s * 0.27, y + 0.02, 3.3, 0.3, name + '_PELVIS_WING', 1.0, 0.5, 0.8, 12)
        tube('Bone', [(x + s * 0.26, y - 0.02, 3.12), (x + s * 0.29, y - 0.05, 1.78)], 0.08, name + '_FEMUR'); sphere('Bone', x + s * 0.29, y - 0.1, 1.75, 0.11, name + '_KNEE', seg=10)
        tube('Bone', [(x + s * 0.29, y - 0.05, 1.7), (x + s * 0.28, y, 0.32)], 0.068, name + '_TIBIA'); tube('Bone', [(x + s * 0.37, y, 1.65), (x + s * 0.35, y + 0.02, 0.36)], 0.03, name + '_FIBULA')
        box('Bone', x + s * 0.28 - 0.1, x + s * 0.28 + 0.1, y - 0.42, y + 0.06, 0.18, 0.3, name + '_FOOT')
    sphere('Bone', x, y + 0.08, 3.15, 0.14, name + '_SACRUM', 1, 0.8, 1.2, 10)
skeleton(-10.6, 27.6)
cyl('PC_White', 0, 0.12, 9.4, 9.6, 0.95, 32, 'WALL_CLOCK').rotation_euler = (math.radians(90), 0, 0)
for o in [torus('Black_Matte', 0, 0.2, 9.5, 0.95, 0.07, 'WALL_CLOCK_RIM', 32, 6)]: o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, 0.2, 10.4)
bpy.data.objects['WALL_CLOCK'].location = (0, 0.1, 10.4)
for k in range(12):
    a = 2 * math.pi * k / 12; box('Black_Matte', 0.78 * math.sin(a) - 0.03, 0.78 * math.sin(a) + 0.03, 0.2, 0.23, 10.4 + 0.78 * math.cos(a) - 0.08, 10.4 + 0.78 * math.cos(a) + 0.08, 'CLOCK_TICK')
tube('Black_Matte', [(0, 0.24, 10.4), (0.32, 0.24, 10.75)], 0.035, 'CLOCK_HOUR_HAND'); tube('Black_Matte', [(0, 0.25, 10.4), (-0.15, 0.25, 11.1)], 0.025, 'CLOCK_MINUTE_HAND')
cyl('Liquid_Red', 4.3, 0.45, 2.2, 3.9, 0.25, 16, 'FIRE_EXTINGUISHER'); sphere('Liquid_Red', 4.3, 0.45, 3.9, 0.25, 'FIRE_EXTINGUISHER_TOP', 1, 1, 0.6, 12)
cyl('Black_Matte', 4.3, 0.45, 4.0, 4.25, 0.08, 8, 'FIRE_EXTINGUISHER_VALVE'); tube('Black_Matte', [(4.3, 0.45, 4.15), (4.55, 0.6, 4.1), (4.6, 0.65, 3.2)], 0.035, 'FIRE_EXTINGUISHER_HOSE')
imat('P8Periodic', TX('p8_periodic.png'), 0.15, 0.55); imat('P8Safety', TX('p8_safety.png'), 0.15, 0.6)
box('SL_Green', -15.2, -7.0, 0, 0.1, 4.15, 9.45, 'PERIODIC_TABLE_FRAME'); bplane('P8Periodic', -15.0, -7.2, 4.3, 9.3, 0.12, 'PERIODIC_TABLE')
box('SL_Green', 6.5, 9.7, 0, 0.1, 4.25, 8.65, 'SAFETY_RULES_FRAME'); bplane('P8Safety', 6.65, 9.55, 4.4, 8.5, 0.12, 'LAB_SAFETY_RULES')
box('PC_White', -5.2, -3.6, 0, 0.45, 4.6, 6.2, 'FIRST_AID_BOX'); box('Liquid_Green', -4.55, -4.25, 0.46, 0.48, 4.95, 5.85, 'FIRST_AID_CROSS'); box('Liquid_Green', -4.85, -3.95, 0.46, 0.48, 5.25, 5.55, 'FIRST_AID_CROSS')
def telescope(x, y, name='TELESCOPE'):
    apex = (x, y, 4.2)
    for k in range(3):
        a = 2 * math.pi * k / 3 + 0.4; tube('Black_Matte', [apex, (x + 1.15 * math.cos(a), y + 1.15 * math.sin(a), 0)], 0.045, name + '_TRIPOD_LEG')
    cyl('Black_Matte', x, y, 4.1, 4.45, 0.16, 12, name + '_MOUNT')
    tube('Black_Matte', [(x - 1.2, y - 0.25, 4.15), (x + 1.6, y + 0.35, 5.35)], 0.3, name + '_TUBE')
    tube('Chrome', [(x + 1.45, y + 0.32, 5.29), (x + 1.75, y + 0.38, 5.42)], 0.33, name + '_DEW_CAP')
    tube('Black_Matte', [(x - 1.1, y - 0.23, 4.2), (x - 1.5, y - 0.3, 4.15)], 0.1, name + '_EYEPIECE')
    tube('Chrome', [(x - 0.2, y - 0.03, 4.9), (x + 0.6, y + 0.13, 5.25)], 0.07, name + '_FINDER')
telescope(14.4, 20.0)
def plant(x, y, s=1.0, name='PLANT'):
    cyl('Pot_White', x, y, 0, 1.5 * s, 0.62 * s, 20, name + '_POT'); torus('Pot_White', x, y, 1.5 * s, 0.62 * s, 0.05, name + '_POT_RIM')
    leafy(x, y, 1.7 * s + 0.3, 1.25 * s, 26, name + '_LEAVES')
for (x, y, s) in [(-18.6, 1.3, 1.0), (18.6, 1.3, 1.0), (-8.6, 30.8, 0.9), (8.6, 30.8, 0.9), (-18.6, 30.7, 0.8), (18.6, 30.7, 0.8)]: plant(x, y, s)
for (x, y) in [(-W + 1.3, 22.0), (W - 1.3, 16.2)]:                       # small pots on the wall counters
    cyl('Pot_White', x, y, TOP, TOP + 0.55, 0.3, 14, 'COUNTER_POT'); leafy(x, y, TOP + 0.7, 0.55, 9, 'COUNTER_PLANT')
cyl('Pot_White', 6.4, 12.1, TOP, TOP + 0.5, 0.28, 14, 'ISLAND_POT'); leafy(6.4, 12.1, TOP + 0.65, 0.5, 8, 'ISLAND_PLANT')

# ------------------------------------------------------------- lights (render only) + cameras
CUR[0] = '09_LIGHTING'
def light(kind, loc, energy, color=(1, 0.95, 0.88), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for x in (-14, -5, 5, 14):
    for y in (5, 13, 21, 28): light('AREA', (x, y, H - 1.0), 320, (1.0, 0.96, 0.9), 3.0)
for sx in (-1, 1): light('AREA', (sx * (W + 2), 19, 7), 2200, (0.95, 0.97, 1.0), 14, (0, math.radians(90 * sx), 0))
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.85, 0.9, 0.95, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5
camdefs = {'front': ((0, 1.6, 6.6), (0, 32, 6.4), 84), 'island': ((-6, 7.5, 6.2), (2, 16, 2.5), 66),
           'wall': ((0, 16.5, 6.0), (0, 32, 7.0), 74), 'left': ((10, 6, 7.5), (-20, 18, 6), 80),
           'skel': ((-5, 22, 5.5), (-10.6, 27.6, 3.6), 55), 'right': ((-8, 10, 7.5), (20, 22, 8.5), 72), 'back': ((0, 20, 6.5), (0, 0, 6.5), 70)}
CUR[0] = '10_CAMERAS'; camobs = {}
for nm, (e, t, f) in camdefs.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 300
    ob = bpy.data.objects.new('CAMERA_SCIENCE_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['front' if CAM == 'all' else CAM]
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -0.8
blend = os.path.join(HERE, 'ILMA_SCIENCE.blend')
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
print('SCENE_SAVED', blend, len(bpy.data.objects))
if SAMPLES > 0:
    for nm in (list(camdefs) if CAM == 'all' else [CAM]):
        scene.camera = camobs[nm]
        scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'science_{nm}.png')
        bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
