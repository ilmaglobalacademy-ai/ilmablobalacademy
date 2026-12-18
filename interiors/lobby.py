"""ILMA GLOBAL ACADEMY - Academic Wing B entrance lobby / corridor (concept interior). 1 BU = 1 ft.
usage: python lobby.py OUT SAMPLES CAM W H     (CAM: entrance | corridor | lounge | all)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
ogee = ogee_old
def cyl(m, x, y, z0, z1, r, n=16, name=None):          # bmesh versions: bpy.ops gets very slow with thousands of objects
    me = bpy.data.meshes.new(name or m); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=r, depth=max(z1 - z0, 1e-4)); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m]); ob.location = (x, y, (z0 + z1) / 2); return link(ob)
def sphere(m, x, y, z, r, name=None, sx=1, sy=1, sz=1):
    me = bpy.data.meshes.new(name or m); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=r)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m]); ob.location = (x, y, z); ob.scale = (sx, sy, sz); return link(ob)
random.seed(21)
_box = box
def box(m, x0, x1, y0, y1, z0, h, name=None): return _box(m, x0, x1, y0, y1, z0, z0 + h, name)   # height-based, like build.py
T = lambda f: os.path.join(TEX, f)
imat('Marble_Light', T('marble_light.png'), 0, 0.06)
imat('P7LobbyMarble', T('p7_marble_lobby.png'), 0, 0.05); M['P7LobbyMarble'].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 0.8
imat('P7Medallion', T('p7_lobby_medallion.png'), 0.15, 0.1); imat('P7Reception', T('p7_reception.png'), 0.35, 0.3)
mat('Crystal', (0.95, 0.97, 1.0), 0.02, 0, (1.0, 0.9, 0.75), 2.0); mat('Leather_Green', (0.03, 0.2, 0.11), 0.55); imat('Marble_Green', T('marble_green.png'), 0, 0.15)
imat('Gold_Lattice', T('gold_lattice.png'), 2.0, 0.3); imat('Wing_Sign', T('wingsign_w.png'), 0.9, 0.3)
imat('Lobby_TV', T('lobby_tv.png'), 1.4, 0.1); imat('ILMA_Panel', T('ilma_panel_v.png'), 0.5, 0.3)
imat('Door_Band', T('door_band.png'), 0.4, 0.3); imat('Class_View', T('room_class.png'), 1.1, 0.3)
imat('Directory', T('directory_1st.png'), 0.7, 0.3); imat('Lift_Door', T('lift_door.png'), 0.9, 0.25); imat('Lift_Sign', T('lift_sign.png'), 0.8, 0.3)
mat('Glass_Green', (0.08, 0.35, 0.18), 0.05, 0, (0.1, 0.45, 0.22), 0.25, 0.45)
for c in ('B-101', 'B-102', 'B-103', 'B-104', 'B-105', 'owner', 'teachers', 'guest'): imat('Arch_' + c, T(f'archsign_{c}.png'), 0.8, 0.3)
for c in ('B-101', 'B-102', 'B-103', 'B-104', 'B-105'): imat('Plaque_' + c, T(f'plaque_{c}.png'), 0.6, 0.3)
imat('Rug', T('rug.png'), 0, 0.9)
imat('P8Exit', T('p8_exit.png'), 1.6, 0.3); imat('P8Washroom', T('p8_washroom.png'), 0.5, 0.35)
mat('Bin_Green', (0.05, 0.35, 0.18), 0.4); mat('Steel_Bin', (0.70, 0.71, 0.72), 0.28, 1.0); mat('Red_Paint', (0.75, 0.04, 0.03), 0.3); mat('Door_Wood', (0.36, 0.22, 0.12), 0.4, coat=0.3)
def dustbin(x, y, tag):
    cyl('Bin_Green', x, y, 0, 1.55, 0.42, 16, tag); cyl('Steel_Bin', x, y, 1.55, 1.68, 0.45, 16, tag + '_LID'); box('Gold', x - 0.2, x + 0.2, y - 0.43, y - 0.41, 0.9, 0.18, tag + '_LABEL') if False else None
def extinguisher(x, y, tag, wall='+x'):
    cyl('Red_Paint', x, y, 2.2, 3.9, 0.24, 16, tag); sphere('Red_Paint', x, y, 3.9, 0.24, tag + '_TOP', 1, 1, 0.6)
    cyl('Black_Frame', x, y, 4.0, 4.25, 0.07, 8, tag + '_VALVE')
for c in ('B-101w', 'B-102w', 'masjid', 'masjid_door'): imat('Arch_' + c, T(f'archsign_{c}.png'), 0.8, 0.3)
imat('Plaque_MASJID', T('plaque_masjid.png'), 0.6, 0.3); imat('Arabesque', T('arabesque_panel.png'), 0.6, 0.3)
mat('Lantern_Glow', (1, 0.85, 0.55), 0.3, 0, (1.0, 0.75, 0.4), 8.0)
mat('Chair_Green', (0.03, 0.28, 0.12), 0.45); mat('Desk_Top', (0.93, 0.89, 0.80), 0.35); mat('Leg_White', (0.85, 0.85, 0.83), 0.3, 0.5)
imat('Owner_View', T('view_owner.png'), 1.7, 0.3); imat('Teachers_View', T('view_teachers.png'), 1.7, 0.3)
for k in ('owner', 'teachers', 'classroom', 'guest'): imat('Sign_' + k, T(f'roomsign_{k}.png'), 0.7, 0.3)
mat('Marble_Beige', (0.80, 0.72, 0.62), 0.15, coat=0.4); mat('Wood_Slat', (0.42, 0.26, 0.13), 0.45); mat('Wood_Dark', (0.15, 0.09, 0.05), 0.4)
mat('Sofa_Cream', (0.86, 0.81, 0.72), 0.7); mat('Cushion_Green', (0.03, 0.18, 0.10), 0.8); mat('Black_Frame', (0.03, 0.03, 0.03), 0.3, 0.6)
mat('Glass_Clear', (0.85, 0.9, 0.92), 0.03, 0, None, 0, 0.12)
W, D, H = 10.0, 94.0, 11.0
RIGHT = [(17.5, 45.0, 'B-101'), (48.5, 60.5, 'MASJID'), (64.0, 91.5, 'B-102')]
PASS_L = 90.0                                         # length of the indoor passage to the masjid
FACIL = [(40.7, 47.3), (61.8, 66.2)]                 # Phase 8: notice board + washroom door on the passage's north wall
PROOMS = [(34.0, 54.0, 'B-103'), (54.0, 74.0, 'B-104'), (74.0, 94.0, 'B-105')]   # classrooms one after another on the passage (right side)
PDOOR = (25.0, 29.0)                                  # doors from the passage into B-101 (right) and B-102 (left)
LEFT = [(29.0, 41.0, 'owner', 25.4), (45.0, 57.0, 'guest', 41.4), (61.0, 73.0, 'teachers', 57.4)]   # (front y0, y1, key, sign-wall start)
WIN0 = 74.0                                           # garden windows on the left from here to the far end
GH = 8.2                                              # glass front height; arched sign above

def floor_quad(m, x0, x1, y0, y1, z, rep, name):
    return quad(m, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], ((0, 0), (rep, 0), (rep, rep * (y1 - y0) / (x1 - x0)), (0, rep * (y1 - y0) / (x1 - x0))), name)
def xplane(m, x, y0, y1, z0, z1, facing, name):        # vertical quad on a side wall, facing +x (left wall) or -x (right wall)
    if facing > 0: P = [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    else: P = [(x, y1, z0), (x, y0, z0), (x, y0, z1), (x, y1, z1)]
    return quad(m, P, ((0, 0), (1, 0), (1, 1), (0, 1)), name)
def plant_pot(x, y, s=1.0, name='PLANT'):
    cyl('Pot_White', x, y, 0.35 * s, 2.0 * s, 0.75 * s, 24, name + '_POT'); cyl('Gold', x, y, 0, 0.45 * s, 0.72 * s, 24, name + '_POT_GOLD_BASE')
    leafy(x, y, 2.4 * s + 0.6, 1.7 * s, 40, name + '_PALM')

# ------------------------------------------------------------- shell
CUR[0] = '01_SHELL'
floor_quad('P7LobbyMarble', -W, W, 0, D, 0, 2.5, 'FLOOR_MARBLE')
_c = [(math.cos(2 * math.pi * k / 72), math.sin(2 * math.pi * k / 72)) for k in range(72)]
quad('P7Medallion', [(3.2 * u, 9.6 + 3.2 * v, 0.016) for (u, v) in _c], [(0.5 + 0.5 * u, 0.5 + 0.5 * v) for (u, v) in _c], 'FLOOR_ENTRANCE_MEDALLION')
torus('Gold', 0, 9.6, 0.012, 3.22, 0.045, 'FLOOR_MEDALLION_GOLD_RING')
for x in (-3.6, 3.3): box('Marble_Green', x, x + 0.3, 1.5, D - 1.5, 0, 0.012, 'FLOOR_GREEN_INLAY')
for y in (1.5, 20, 40, 60, 80, D - 1.5): box('Marble_Green', -3.6, 3.6, y - 0.15, y + 0.15, 0, 0.012, 'FLOOR_GREEN_INLAY')
_l = [0.0] + [v for r in LEFT for v in r[:2]] + [WIN0]
for k in range(0, len(_l), 2): box('Wall_White', -W - 0.4, -W, _l[k], _l[k + 1], 0, H, 'WALL_LEFT')
for (a_, b_, _, _s) in LEFT: box('Wall_White', -W - 0.4, -W, a_, b_, GH, H - GH, 'WALL_LEFT_HEAD')
box('Wall_White', -W - 0.4, -W, D - 1.0, D, 0, H, 'WALL_LEFT')
box('Wall_White', -W - 0.4, -W, WIN0, D - 1.0, 0, 1.4, 'WINDOW_SILL_WALL'); box('Wall_White', -W - 0.4, -W, WIN0, D - 1.0, 9.0, H - 9.0, 'WINDOW_HEAD_WALL')
box('Glass_Clear', -W - 0.25, -W - 0.15, WIN0, D - 1.0, 1.4, 7.6, 'GARDEN_WINDOW_GLASS'); box('Marble_Beige', -W - 0.2, -W + 0.25, WIN0, D - 1.0, 1.35, 0.1, 'WINDOW_SILL')
for yy in [WIN0 + 4.0 * k for k in range(int((D - 1.0 - WIN0) / 4.0) + 1)] + [D - 1.0]: box('Black_Frame', -W - 0.3, -W - 0.1, yy - 0.08, yy + 0.08, 1.4, 7.6, 'WINDOW_MULLION')
for z in (1.45, 8.9): box('Black_Frame', -W - 0.3, -W - 0.1, WIN0, D - 1.0, z, 0.12, 'WINDOW_TRANSOM')
quad('Outside', [(-W - 14, WIN0 - 4, -2), (-W - 14, D + 6, -2), (-W - 14, D + 6, 16), (-W - 14, WIN0 - 4, 16)], ((0, 0), (1.4, 0), (1.4, 1), (0, 1)), 'GARDEN_VIEW_LEFT')
box('Wall_White', -W - 0.4, -W, 0, 17.9, H, 9.0, 'STAIRWELL_WALL_LEFT')
_e = [0.0] + [v for r in RIGHT for v in r[:2]] + [D]
for k in range(0, len(_e), 2): box('Wall_White', W, W + 0.4, _e[k], _e[k + 1], 0, H, 'WALL_RIGHT')
for (a_, b_, _) in RIGHT: box('Wall_White', W, W + 0.4, a_, b_, GH, H - GH, 'WALL_RIGHT_HEAD')
box('Marble_Green', -W, -W + 0.05, 0, D, 0, 0.5, 'SKIRTING')
CUR[0] = '02_CEILING'
SV = 17.5                                              # stairwell void over the staircase: x -W..-4.6, y 0..SV
box('Ceiling', -5.6, -4.6, SV, D, 9.6, 1.6, 'CEILING_SOFFIT'); box('Ceiling', 4.6, 5.6, 0, D, 9.6, 1.6, 'CEILING_SOFFIT'); box('Ceiling', 5.6, W, 0, 17.0, 9.6, 1.6, 'CEILING_SOFFIT')
box('Ceiling', -4.6, W, 0, D, H, 0.3, 'CEILING'); box('Ceiling', -W, -4.6, SV, D, H, 0.3, 'CEILING')
box('Cove', -4.6, -4.45, SV, D, 9.6, 0.12, 'CEILING_COVE_LIGHT'); box('Cove', 4.45, 4.6, 0, D, 9.6, 0.12, 'CEILING_COVE_LIGHT')
box('Wall_White', -W, -4.6, -0.4, 0, H, 9.0, 'STAIRWELL_WALL_FRONT'); box('Wall_White', -W, -4.6, SV, SV + 0.4, H, 9.0, 'STAIRWELL_WALL_BACK')
box('Ceiling', -W, -4.2, -0.4, SV + 0.4, H + 9.0, 0.3, 'STAIRWELL_CEILING'); box('Wall_White', -4.6, -4.2, -0.4, SV + 0.4, H + 7.5, 1.5, 'STAIRWELL_BULKHEAD')
box('Ceiling', -4.75, -4.45, 0, SV, 9.6, H - 9.6 + 0.3, 'STAIRWELL_EDGE_BEAM'); box('Cove', -4.8, -4.75, 0, SV, 9.7, 0.12, 'STAIRWELL_EDGE_LED')
for y in (3, 8, 13): cyl('Panel_Light', -7.3, y, H + 8.96, H + 9.0, 0.3, 12, 'STAIRWELL_DOWNLIGHT')
for x in (-7.3, 7.3):
    for y in range(4, int(D), 5):
        if not (x < 0 and y < SV): z_ = 9.6 if y < 17 else H; cyl('Panel_Light', x, y, z_ - 0.04, z_, 0.28, 12, 'DOWNLIGHT')
for y in (12, 26, 40, 54, 68, 82):
    box('Ceiling', -3.6, 3.6, y - 2.4, y + 2.4, H - 0.55, 0.5, 'CEILING_TRAY_FRAME')
    quad('Gold_Lattice', [(-3.0, y - 1.9, H - 0.56), (3.0, y - 1.9, H - 0.56), (3.0, y + 1.9, H - 0.56), (-3.0, y + 1.9, H - 0.56)], ((0, 0), (2, 0), (2, 1.3), (0, 1.3)), 'CEILING_GOLD_LATTICE')
    for (x0, x1, y0, y1) in [(-3.65, 3.65, y - 2.45, y - 2.35), (-3.65, 3.65, y + 2.35, y + 2.45)]: box('Cove', x0, x1, y0, y1, H - 0.62, 0.08, 'TRAY_COVE')
    zp = H - 2.3
    torus('Gold', 0, y, zp, 1.35, 0.07, 'PENDANT_GOLD_RING'); torus('Gold_Glow', 0, y, zp - 0.08, 1.28, 0.04, 'PENDANT_LED_RING')
    torus('Gold', 0, y, zp + 0.45, 0.85, 0.05, 'PENDANT_GOLD_RING_TOP'); torus('Gold_Glow', 0, y, zp + 0.39, 0.8, 0.03, 'PENDANT_LED_RING')
    for k in range(3):
        a = 2 * math.pi * k / 3; tube('Steel', [(1.35 * math.cos(a), y + 1.35 * math.sin(a), zp), (0.15 * math.cos(a), y + 0.15 * math.sin(a), H - 0.56)], 0.012, 'PENDANT_CABLE')
    for k in range(18):
        a = 2 * math.pi * k / 18; sphere('Crystal', 1.33 * math.cos(a), y + 1.33 * math.sin(a), zp - 0.28 - (k % 2) * 0.14, 0.055, 'PENDANT_CRYSTAL', 1, 1, 2.0)
# pilasters along both walls
CUR[0] = '03_PILASTERS'
for y in range(4, int(D), 12):
    for sx in (-1, 1):
        x = sx * W
        if y < 17 or sx > 0 or y < WIN0 + 1: continue     # staircase, rooms and lift occupy the rest
        box('Marble_Beige', x - 0.9 if sx > 0 else x, x if sx > 0 else x + 0.9, y - 1.0, y + 1.0, 0, 9.6, 'MARBLE_PILASTER')
        box('Gold_Glow', x - 0.92 if sx > 0 else x + 0.88, x - 0.88 if sx > 0 else x + 0.92, y - 0.05, y + 0.05, 0.6, 9.0, 'PILASTER_GOLD_LIGHT')

# ------------------------------------------------------------- entrance doors and arched sign
CUR[0] = '04_ENTRANCE'
for sx in (-1, 1):
    box('Black_Frame', sx * 4.2 - 0.2, sx * 4.2 + 0.2, -0.2, 0.2, 0, 9.0, 'DOOR_FRAME_JAMB')
    leaf = box('Glass_Clear', sx * 4.2 - 0.05 if sx < 0 else sx * 4.2 - 0.05, sx * 4.2 + 0.05, 0.2, 4.1, 0.1, 8.6, 'GLASS_DOOR_LEAF_OPEN')
    box('Black_Frame', sx * 4.2 - 0.08, sx * 4.2 + 0.08, 0.2, 4.1, 0.1, 0.35, 'DOOR_LEAF_RAIL'); box('Black_Frame', sx * 4.2 - 0.08, sx * 4.2 + 0.08, 0.2, 4.1, 8.4, 0.25, 'DOOR_LEAF_RAIL')
    box('Black_Frame', sx * 4.2 - 0.08, sx * 4.2 + 0.08, 3.95, 4.1, 0.1, 8.6, 'DOOR_LEAF_STILE')
    xplane('Door_Band', sx * 4.2 - sx * 0.07, 0.4, 3.9, 3.7, 4.4, -sx, 'DOOR_GREEN_BAND')
    tube('Black_Frame', [(sx * 4.2 - sx * 0.3, 1.0, 3.2), (sx * 4.2 - sx * 0.3, 1.0, 5.6)], 0.06, 'DOOR_HANDLE')
    box('Glass_Clear', sx * 4.3, sx * W, -0.05, 0.05, 0, 9.0, 'GLASS_SIDELIGHT'); box('Black_Frame', sx * 4.3 if sx > 0 else -W, sx * W if sx > 0 else -4.3, -0.15, 0.15, 8.9, 0.3, 'GLASS_SIDELIGHT_HEAD')
    for xx in (sx * 7.0, sx * W): box('Black_Frame', xx - 0.08, xx + 0.08, -0.12, 0.12, 0, 9.0, 'GLASS_MULLION')
box('Black_Frame', -4.4, 4.4, -0.2, 0.2, 9.0, 0.3, 'DOOR_HEAD'); box('Wall_White', -W, W, -0.4, 0, 9.3, 1.7, 'ENTRANCE_TRANSOM_WALL')
quad('Outside', [(-W - 4, -14, -1), (W + 4, -14, -1), (W + 4, -14, 14), (-W - 4, -14, 14)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'CAMPUS_VIEW_BEHIND')
# arched sign band over the corridor
YS = 5.5
box('Islamic_Green' if 'Islamic_Green' in M else 'Green_Wall', -6.2, 6.2, YS - 0.3, YS, 8.0, 1.6, 'ARCH_SIGN_BAND')
yplane('Wing_Sign', -6.0, 6.0, 8.05, 9.55, YS - 0.32, 'SIGN_ACADEMIC_WING_B')
box('Gold_Glow', -6.3, 6.3, YS - 0.35, YS, 7.92, 0.08, 'ARCH_SIGN_UNDERGLOW')
for sx in (-1, 1):                                       # gold lattice quarter-arches at both ends
    pts = [(sx * 6.2, 9.6), (sx * 6.2, 8.0)] + [(sx * (6.2 + 3.6 * (1 - math.cos(math.pi / 2 * t / 10))), 8.0 + 1.6 * math.sin(math.pi / 2 * t / 10)) for t in range(1, 11)]
    pts = [(sx * 6.2, 8.0)] + [(sx * (6.2 + 3.7 * math.sin(math.pi / 2 * t / 12)), 8.0 + 1.6 * (1 - math.cos(math.pi / 2 * t / 12))) for t in range(1, 13)] + [(sx * 9.9, 9.6), (sx * 6.2, 9.6)]
    if sx < 0: pts = list(reversed(pts))
    quad('Gold_Lattice', [(u, YS - 0.2, v) for (u, v) in pts], [((u + 10) / 3, (v - 8) / 1.6) for (u, v) in pts], 'ARCH_GOLD_LATTICE_END')
    tube('Gold_Glow', [(sx * (6.2 + 3.7 * math.sin(math.pi / 2 * t / 12)), YS - 0.3, 8.0 + 1.6 * (1 - math.cos(math.pi / 2 * t / 12))) for t in range(0, 13)], 0.05, 'ARCH_GLOW_EDGE')
box('Ceiling', -4.45, W, YS - 0.4, YS + 0.4, 9.55, 1.45, 'ARCH_BULKHEAD')
tube('Steel', [(-8.0, YS - 0.15, 9.6), (-8.0, YS - 0.15, H + 9.0)], 0.03, 'SIGN_HANGER'); tube('Steel', [(-5.0, YS - 0.15, 9.6), (-5.0, YS - 0.15, H)], 0.03, 'SIGN_HANGER')
plant_pot(-5.3, 2.0, 1.0, 'ENTRANCE_PALM')

# ------------------------------------------------------------- staircase to the 1st floor (left)
CUR[0] = '04b_STAIRCASE'
SX0, SX1, SY0, NST, RUN = -W, -6.4, 2.5, 16, 0.78
RISE = H / NST
for k in range(NST):
    y0 = SY0 + k * RUN; top = (k + 1) * RISE
    box('Marble_Light', SX0, SX1, y0, y0 + RUN, k * RISE, RISE, 'STAIR_STEP_MARBLE')
    box('Marble_Beige', SX0, SX1, y0, y0 + RUN, 0, k * RISE, 'STAIR_BODY') if k else None
    box('Cove', SX0 + 0.15, SX1 - 0.1, y0 - 0.03, y0 + 0.02, top - 0.14, 0.07, 'STAIR_NOSING_LED')
YL = SY0 + NST * RUN
box('Marble_Beige', SX0, SX1, YL, SV, 0, H, 'STAIR_LANDING'); box('Marble_Light', SX0, SX1, YL, SV, H - 0.05, 0.06, 'STAIR_LANDING_TOP')
quad('Marble_Green', [(SX1 + 0.02, SY0, 0.0), (SX1 + 0.02, YL, H), (SX1 + 0.02, YL, H - 1.0), (SX1 + 0.02, SY0 + 1.2, 0.0)], [(0, 0)] * 4, 'STAIR_GREEN_STRINGER')
quad('Marble_Beige', [(SX1 + 0.03, SY0 + 1.2, 0.0), (SX1 + 0.03, YL, H - 1.0), (SX1 + 0.03, YL, 0.0)], [(0, 0)] * 3, 'STAIR_SIDE_PANEL')
tube('Gold', [(SX1 + 0.05, SY0, 0.02), (SX1 + 0.05, YL, H + 0.02)], 0.04, 'STAIR_STRINGER_GOLD_EDGE')
# glass balustrade with ILMA decals and gold handrail
XB = SX1 + 0.12; NB = 8
for i in range(NB):
    ya = SY0 + (YL - SY0) * i / NB; yb = SY0 + (YL - SY0) * (i + 1) / NB
    za = (ya - SY0) / RUN * RISE + 0.25; zb = (yb - SY0) / RUN * RISE + 0.25
    quad('Glass_Green', [(XB, ya + 0.05, za), (XB, yb - 0.05, zb), (XB, yb - 0.05, zb + 2.9), (XB, ya + 0.05, za + 2.9)], [(0, 0)] * 4, 'STAIR_GREEN_GLASS_PANEL')
    ym = (ya + yb) / 2; zm = (za + zb) / 2 + 1.45
    xplane('Emblem', XB + 0.03, ym - 0.38, ym + 0.38, zm - 0.38, zm + 0.38, -1, 'STAIR_GLASS_ILMA_DECAL')
    tube('Gold', [(XB, ya, za - 0.15), (XB, ya, za + 3.25)], 0.045, 'STAIR_GOLD_POST')
tube('Gold', [(XB, SY0 - 0.3, 3.15), (XB, YL, H + 3.15), (XB, SV, H + 3.15)], 0.08, 'STAIR_GOLD_HANDRAIL')
tube('Gold_Glow', [(XB + 0.08, SY0 - 0.3, 3.0), (XB + 0.08, YL, H + 3.0), (XB + 0.08, SV, H + 3.0)], 0.03, 'STAIR_HANDRAIL_LED')
tube('Gold', [(XB, YL, H), (XB, YL, H + 3.25)], 0.045, 'STAIR_GOLD_POST'); tube('Gold', [(XB, SV, H), (XB, SV, H + 3.25)], 0.045, 'STAIR_GOLD_POST')
quad('Glass_Green', [(XB, YL, H + 0.1), (XB, SV, H + 0.1), (XB, SV, H + 3.0), (XB, YL, H + 3.0)], [(0, 0)] * 4, 'LANDING_GREEN_GLASS_PANEL')
tube('Gold', [(SX0 + 0.25, SY0, 3.2), (SX0 + 0.25, YL, H + 3.2)], 0.05, 'STAIR_WALL_HANDRAIL')
box('Green_Wall', -W, -W + 0.1, SV - 0.2, SV, H + 0.5, 6.5, 'UPPER_FLOOR_GREEN_PANEL') if False else None
box('Green_Wall', SX0 + 0.3, SX1 - 0.3, SV - 0.05, SV, H + 0.6, 6.0, 'UPPER_FLOOR_GREEN_PANEL'); box('Cove', SX0 + 0.3, SX1 - 0.3, SV - 0.08, SV - 0.05, H + 6.55, 0.08, 'UPPER_PANEL_LIGHT')
yplane('Emblem', -9.3, -7.3, H + 2.8, H + 4.8, SV - 0.07, 'UPPER_FLOOR_ILMA_EMBLEM')
plant_pot(-9.0, 2.7, 0.8, 'STAIR_FOOT_PLANT') if False else None
cyl('Pot_White', -8.3, 16.4, H, H + 1.6, 0.6, 20, 'LANDING_PLANT_POT'); leafy(-8.3, 16.4, H + 2.0, 1.2, 28, 'LANDING_PLANT')
# 1st-floor directory sign on a marble pillar
box('Marble_Beige', -6.3, -4.75, 15.2, 16.7, 0, 9.6, 'DIRECTORY_PILLAR'); box('Gold_Glow', -6.32, -4.73, 15.15, 15.2, 0.5, 9.0, 'DIRECTORY_PILLAR_LIGHT') if False else None
box('Gold', -6.55, -4.5, 15.08, 15.16, 3.2, 3.05, 'DIRECTORY_GOLD_FRAME')
yplane('Directory', -6.45, -4.6, 3.3, 6.15, 15.06, 'SIGN_1ST_FLOOR_DIRECTORY')
dp = ogee(2.05, 6.15, 7.0, 10); quad('Green_Wall', [(-5.525 + u, 15.06, v) for (u, v) in dp], [(0, 0)] * len(dp), 'DIRECTORY_ARCH_TOP')
tube('Gold', [(-5.525 + u, 15.03, v) for (u, v) in dp[2:] + dp[:1]], 0.04, 'DIRECTORY_ARCH_GOLD')

# ------------------------------------------------------------- left wall: TV on wood slats, lounge
CUR[0] = '05_LOUNGE_LEFT'
box('Wood_Dark', -W, -W + 0.08, 18.0, 25.0, 0, 9.6, 'WOOD_SLAT_BACK')
y = 18.15
while y < 24.9: box('Wood_Slat', -W + 0.08, -W + 0.38, y, y + 0.22, 0, 9.6, 'WOOD_SLAT'); y += 0.42
box('Cove', -W + 0.1, -W + 0.4, 17.85, 18.0, 0, 9.6, 'SLAT_EDGE_LIGHT'); box('Cove', -W + 0.1, -W + 0.4, 25.0, 25.15, 0, 9.6, 'SLAT_EDGE_LIGHT')
box('Black_Frame', -W + 0.4, -W + 0.55, 19.1, 23.9, 4.4, 2.9, 'TV_BEZEL')
xplane('Lobby_TV', -W + 0.57, 19.25, 23.75, 4.55, 7.15, 1, 'TV_SCREEN_ILMA')
quad('Rug', [(-9.55, 18.5, 0.02), (-4.9, 18.5, 0.02), (-4.9, 24.5, 0.02), (-9.55, 24.5, 0.02)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'WAITING_RUG')
SXF = -7.0
box('Sofa_Cream', SXF, SXF + 2.2, 19.4, 23.6, 0.35, 1.1, 'WAITING_SOFA_BASE'); box('Sofa_Cream', SXF + 1.6, SXF + 2.3, 19.4, 23.6, 1.45, 1.6, 'WAITING_SOFA_BACK')
for yy in (18.95, 23.6): box('Sofa_Cream', SXF, SXF + 2.3, yy, yy + 0.45, 0.35, 1.55, 'WAITING_SOFA_ARM')
for k in range(2):
    box('Sofa_Cream', SXF + 0.1, SXF + 1.7, 19.5 + k * 2.05, 21.45 + k * 2.05, 1.45, 0.35, 'WAITING_SOFA_CUSHION')
    pc = box('Cushion_Green', SXF + 1.25, SXF + 1.6, 20.0 + k * 2.05, 21.1 + k * 2.05, 1.75, 1.1, 'WAITING_SOFA_PILLOW'); pc.rotation_euler = (0, math.radians(14), 0)
for (lx, ly) in [(SXF + 0.15, 19.1), (SXF + 2.15, 19.1), (SXF + 0.15, 23.9), (SXF + 2.15, 23.9)]: cyl('Gold', lx, ly, 0, 0.35, 0.06, 8, 'WAITING_SOFA_LEG')
cyl('Gold', -8.6, 17.6, 0, 2.4, 0.35, 16, 'LAMP_TABLE'); cyl('Lantern_Glow' if 'Lantern_Glow' in M else 'Cove', -8.6, 17.6, 2.9, 3.8, 0.55, 20, 'TABLE_LAMP_SHADE')
for (y0, n) in [(76.5, 2), (84.5, 2)]:
    L = n * 2.6
    box('Sofa_Cream', -W + 0.6, -W + 3.4, y0, y0 + L, 0.35, 1.45, 'SOFA_BASE'); box('Sofa_Cream', -W + 0.6, -W + 1.3, y0, y0 + L, 1.45, 2.2, 'SOFA_BACK')
    for yy in (y0 - 0.5, y0 + L): box('Sofa_Cream', -W + 0.6, -W + 3.4, yy, yy + 0.5, 0.35, 1.6, 'SOFA_ARM')
    for k in range(n):
        box('Sofa_Cream', -W + 1.3, -W + 3.3, y0 + k * 2.6 + 0.05, y0 + (k + 1) * 2.6 - 0.05, 1.8, 0.4, 'SOFA_SEAT_CUSHION')
        c = box('Cushion_Green', -W + 1.35, -W + 1.75, y0 + k * 2.6 + 0.6, y0 + k * 2.6 + 2.0, 2.0, 1.5, 'SOFA_GREEN_PILLOW'); c.rotation_euler = (0, math.radians(-12), 0)
    for (lx, ly) in [(-W + 0.8, y0 + 0.2), (-W + 3.2, y0 + 0.2), (-W + 0.8, y0 + L - 0.2), (-W + 3.2, y0 + L - 0.2)]: cyl('Gold', lx, ly, 0, 0.35, 0.07, 8, 'SOFA_GOLD_LEG')
    tx, ty = -W + 5.0, y0 + L / 2
    cyl('Glass', tx, ty, 1.7, 1.78, 1.1, 32, 'SIDE_TABLE_TOP'); torus('Gold', tx, ty, 1.74, 1.1, 0.05, 'SIDE_TABLE_RIM'); torus('Gold', tx, ty, 0.05, 0.9, 0.04, 'SIDE_TABLE_FOOT')
    for k in range(3):
        a = 2 * math.pi * k / 3; tube('Gold', [(tx + 0.9 * math.cos(a), ty + 0.9 * math.sin(a), 0.05), (tx + 1.05 * math.cos(a), ty + 1.05 * math.sin(a), 1.7)], 0.035, 'SIDE_TABLE_LEG')
    cyl('Pot_White', tx, ty, 1.78, 2.2, 0.22, 12, 'TABLE_PLANT_POT'); leafy(tx, ty, 2.5, 0.35, 10, 'TABLE_PLANT')
    cyl('Gold', -W + 1.9, y0 - 1.3, 0, 2.3, 0.4, 16, 'LAMP_SIDE_TABLE'); cyl('Gold', -W + 1.9, y0 - 1.3, 2.3, 3.4, 0.06, 8, 'LAMP_STEM'); cyl('Lantern_Glow' if 'Lantern_Glow' in M else 'Cove', -W + 1.9, y0 - 1.3, 3.4, 4.3, 0.5, 20, 'TABLE_LAMP_SHADE')
plant_pot(-8.6, 91.6, 0.9, 'LOUNGE_PLANT')

# ------------------------------------------------------------- right wall: ILMA panel, lit planter, glass classroom fronts
CUR[0] = '06_RIGHT_WALL'
box('Green_Wall', W - 0.15, W, 1.2, 6.5, 0, 9.6, 'GREEN_FEATURE_WALL')
xplane('ILMA_Panel', W - 0.17, 2.5, 5.25, 2.6, 9.0, -1, 'ILMA_LOGO_PANEL')
box('Gold_Glow', W - 0.2, W - 0.15, 1.1, 1.2, 0, 9.6, 'FEATURE_WALL_GOLD_EDGE'); box('Gold_Glow', W - 0.2, W - 0.15, 6.5, 6.6, 0, 9.6, 'FEATURE_WALL_GOLD_EDGE')
RX0 = 5.9
box('Green_Wall', RX0, RX0 + 1.4, 1.6, 6.2, 0.18, 3.45, 'RECEPTION_DESK_BODY'); box('Gold_Glow', RX0 - 0.05, RX0 + 1.4, 1.55, 6.25, 0.0, 0.18, 'RECEPTION_TOE_LIGHT')
xplane('P7Reception', RX0 - 0.02, 1.75, 6.05, 1.95, 3.1, -1, 'RECEPTION_FRONT_PANEL')
box('Marble_Light', RX0 - 0.2, RX0 + 1.6, 1.45, 6.35, 3.62, 0.14, 'RECEPTION_TOP_MARBLE'); box('Gold', RX0 - 0.22, RX0 - 0.18, 1.45, 6.35, 3.6, 0.17, 'RECEPTION_TOP_GOLD_EDGE')
box('Green_Wall', RX0 + 1.4, W - 0.4, 1.6, 6.2, 0, 2.5, 'RECEPTION_WORK_BASE'); box('Desk_Top', RX0 + 1.4, W - 0.4, 1.55, 6.25, 2.5, 0.1, 'RECEPTION_WORK_TOP')
box('Black_Frame', RX0 + 1.75, RX0 + 1.85, 3.0, 4.6, 2.95, 1.05, 'RECEPTION_MONITOR'); xplane('Lobby_TV', RX0 + 1.87, 3.05, 4.55, 3.0, 3.95, 1, 'RECEPTION_MONITOR_SCREEN')
box('Black_Frame', RX0 + 1.85, RX0 + 2.0, 3.7, 3.9, 2.6, 0.4, 'RECEPTION_MONITOR_STAND')
cyl('Steel', RX0 + 3.0, 3.9, 0, 1.6, 0.08, 10, 'RECEPTION_CHAIR_POST'); box('Leather_Green', RX0 + 2.6, RX0 + 3.5, 3.45, 4.35, 1.6, 0.35, 'RECEPTION_CHAIR_SEAT'); box('Leather_Green', RX0 + 3.4, RX0 + 3.6, 3.45, 4.35, 1.95, 1.7, 'RECEPTION_CHAIR_BACK')
for y_ in (2.0, 5.8): cyl('Pot_White', RX0 + 0.6, y_, 3.76, 4.1, 0.2, 12, 'RECEPTION_PLANT_POT'); leafy(RX0 + 0.6, y_, 4.4, 0.32, 10, 'RECEPTION_PLANT')
box('Gold', RX0 + 0.4, RX0 + 0.9, 3.6, 4.2, 3.76, 0.05, 'RECEPTION_BELL_BASE'); sphere('Gold', RX0 + 0.65, 3.9, 3.85, 0.13, 'RECEPTION_BELL', 1, 1, 0.7)
# lift: green marble surround, gold doors with ILMA, gold lattice side panels, lift sign
CUR[0] = '06b_LIFT'
box('Marble_Green', W - 0.9, W, 7.0, 13.4, 0, 9.6, 'LIFT_GREEN_MARBLE_SURROUND')
for (a_, b_) in [(7.2, 8.05), (12.35, 13.2)]:
    xplane('Gold_Lattice', W - 0.93, a_, b_, 0.3, 9.3, -1, 'LIFT_GOLD_LATTICE_PANEL')
    for yy in (a_ - 0.04, b_ + 0.04): box('Gold_Glow', W - 0.96, W - 0.92, yy - 0.03, yy + 0.03, 0.3, 9.0, 'LIFT_LATTICE_GLOW')
xplane('Lift_Door', W - 0.95, 8.45, 11.95, 0.02, 7.7, -1, 'LIFT_GOLD_DOORS')
for (a_, b_, z0, h) in [(8.3, 8.45, 0, 7.85), (11.95, 12.1, 0, 7.85), (8.3, 12.1, 7.7, 0.15)]: box('Gold', W - 1.0, W - 0.9, a_, b_, z0, h, 'LIFT_DOOR_FRAME')
box('Green_Wall', W - 0.97, W - 0.9, 9.05, 11.35, 8.0, 1.3, 'LIFT_SIGN_BOX'); xplane('Lift_Sign', W - 0.98, 9.1, 11.3, 8.05, 9.25, -1, 'LIFT_SIGN')
box('Black_Frame', W - 0.96, W - 0.9, 12.12, 12.32, 3.6, 1.3, 'LIFT_CALL_PANEL'); box('Cove', W - 0.98, W - 0.96, 12.17, 12.27, 4.2, 0.12, 'LIFT_CALL_BUTTON'); box('Cove', W - 0.98, W - 0.96, 12.17, 12.27, 4.5, 0.12, 'LIFT_CALL_BUTTON')
def wall_poly(m, x, pts, uvs, name):                    # polygon on the right wall plane (y, z), facing -x into the corridor
    P = [(x, y, z) for (y, z) in pts]; U = list(uvs)
    A = sum((-pts[i][0]) * pts[(i + 1) % len(pts)][1] - (-pts[(i + 1) % len(pts)][0]) * pts[i][1] for i in range(len(pts)))
    if A < 0: P.reverse(); U.reverse()
    return quad(m, P, U, name)
def yface(m, x0, x1, z0, z1, y, facing, name):          # vertical quad on a room side wall, facing +y or -y
    P = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)] if facing > 0 else [(x1, y, z0), (x0, y, z0), (x0, y, z1), (x1, y, z1)]
    return quad(m, P, ((0, 0), (1, 0), (1, 1), (0, 1)), name)
def arch_sign(y0, y1, key, tag):                         # green arched room sign with gold lattice shoulders (above the glass front)
    w = y1 - y0 - 0.8; yc = (y0 + y1) / 2; zb, zs, zc = GH + 0.1, GH + 1.2, GH + 2.65
    arc = [(yc + w / 2 * math.cos(a), zs + (zc - zs) * math.sin(a)) for a in [math.pi * t / 40 for t in range(41)]]
    pts = [(yc + w / 2, zb), (yc - w / 2, zb)] + list(reversed(arc))[0:0] + [p for p in reversed(arc)][::-1][::-1]
    pts = [(yc + w / 2, zb), (yc - w / 2, zb)] + arc[::-1]
    wall_poly('Arch_' + key, W - 0.1, pts, [((yc + w / 2 - y) / w, (z - zb) / 2.55) for (y, z) in pts], tag + '_ARCH_SIGN')
    tube('Gold_Glow', [(W - 0.14, y, z) for (y, z) in arc], 0.055, tag + '_ARCH_SIGN_GLOW_EDGE')
    box('Gold_Glow', W - 0.16, W - 0.1, yc - w / 2 - 0.05, yc + w / 2 + 0.05, zb - 0.06, 0.07, tag + '_ARCH_SIGN_UNDERGLOW')
    for sx in (-1, 1):                                    # lattice spandrels filling the shoulders up to the ceiling
        q = [(yc + sx * w / 2 * math.cos(a), zs + (zc - zs) * math.sin(a)) for a in [math.pi / 2 * t / 16 for t in range(17)]]
        sp = [(yc + sx * (w / 2 + 0.35), zs - 0.25)] + q + [(yc + sx * (w / 2 + 0.35), zc + 0.05)]
        wall_poly('Gold_Lattice', W - 0.08, sp, [((y - yc) / 2.2, (z - zs) / 1.6) for (y, z) in sp], tag + '_ARCH_GOLD_LATTICE')
def glass_front(y0, y1, tag):
    yc = (y0 + y1) / 2
    box('Glass_Clear', W - 0.06, W + 0.04, y0, y1, 0, GH, tag + '_GLASS_FRONT')
    n = 4
    for k in range(n + 1):
        yy = y0 + (y1 - y0) * k / n; box('Black_Frame', W - 0.1, W + 0.05, yy - 0.07, yy + 0.07, 0, GH, 'GLASS_FRONT_MULLION')
    for dy in (-0.07, 0.07): box('Black_Frame', W - 0.11, W + 0.05, yc + dy - 0.03, yc + dy + 0.03, 0, GH, 'GLASS_DOOR_MEETING_STILE')
    for z in (0.05, GH - 0.15): box('Black_Frame', W - 0.1, W + 0.05, y0, y1, z, 0.15, 'GLASS_FRONT_TRANSOM')
    box('Gold', W - 0.12, W - 0.08, y0, y1, 0.05, 0.06, 'GLASS_FRONT_GOLD_SILL')
    box('Pot_White', W - 0.12, W - 0.08, y0 + 0.15, y1 - 0.15, 3.1, 0.6, 'GLASS_FROSTED_BAND')
    k = 0; yy = y0 + (y1 - y0) / 8
    while yy < y1:
        xplane('Emblem', W - 0.13, yy - 0.3, yy + 0.3, 3.18, 3.62, -1, tag + '_FROSTED_ILMA_EMBLEM'); yy += (y1 - y0) / 4
    for dy in (-0.45, 0.45): tube('Gold', [(W - 0.35, yc + dy, 2.2), (W - 0.35, yc + dy, 6.2)], 0.055, tag + '_DOOR_GOLD_HANDLE')
def office_room(y0, y1, view, tag, sk, s0):
    yc = (y0 + y1) / 2; RD = 5.5
    quad(view, [(W + RD, yc + 8.0, -0.3), (W + RD, yc - 8.0, -0.3), (W + RD, yc - 8.0, 8.7), (W + RD, yc + 8.0, 8.7)], ((0, 0), (1, 0), (1, 1), (0, 1)), tag + '_VIEW_BEHIND_GLASS')
    box('Wall_White', W, W + RD, y0 - 0.4, y0, 0, 9.6, tag + '_SIDE_WALL'); box('Wall_White', W, W + RD, y1, y1 + 0.4, 0, 9.6, tag + '_SIDE_WALL')
    box('Ceiling', W, W + RD, y0, y1, GH, 0.6, tag + '_CEILING'); box('Marble_Light', W, W + RD, y0, y1, -0.05, 0.05, tag + '_FLOOR')
    glass_front(y0, y1, tag)
    box('Wood_Dark', W - 0.1, W, s0 + 0.05, y0 - 0.45, 0, 9.6, tag + '_SIGN_WALL')
    yy = s0 + 0.15
    while yy < y0 - 0.6: box('Wood_Slat', W - 0.35, W - 0.1, yy, yy + 0.16, 0, 9.6, tag + '_SIGN_WALL_SLAT'); yy += 0.32
    sc = (s0 + y0 - 0.4) / 2
    xplane('Sign_' + sk, W - 0.42, sc - 1.25, sc + 1.25, 3.2, 7.1, -1, tag + '_NAME_SIGN')
    for zz in (3.1, 7.12): box('Gold_Glow', W - 0.44, W - 0.38, sc - 1.3, sc + 1.3, zz, 0.06, tag + '_SIGN_GLOW')
    arch_sign(y0, y1, sk, tag)
def class_room(y0, y1, code):                             # a real smart classroom behind the glass (rows of desks facing the screen)
    wide = (y1 - y0) > 20; CENT = [(y0 + y1) / 2 - 6.9, (y0 + y1) / 2 + 6.9] if wide else [(y0 + y1) / 2]
    tag = 'CLASSROOM_' + code.replace('-', '_'); CUR[0] = '06c_' + tag
    RD, CH = 22.0, 10.0; X1 = W + RD; yc = (y0 + y1) / 2
    box('Wall_White', W, X1, y0 - 0.4, y0, 0, CH, tag + '_SIDE_WALL'); box('Wall_White', W, X1, y1, y1 + 0.4, 0, CH, tag + '_SIDE_WALL')
    box('Wall_White', X1, X1 + 0.4, y0 - 0.4, y1 + 0.4, 0, CH, tag + '_FRONT_WALL')
    floor_quad('Marble_Light', W, X1, y0, y1, 0.0, 3, tag + '_FLOOR')
    box('Ceiling', W, X1, y0, y1, CH, 0.3, tag + '_CEILING')
    box('Ceiling', W, X1, y0, y0 + 1.6, CH - 0.7, 0.7, tag + '_CEILING_SOFFIT'); box('Ceiling', W, X1, y1 - 1.6, y1, CH - 0.7, 0.7, tag + '_CEILING_SOFFIT')
    for yy in (y0 + 1.6, y1 - 1.7): box('Cove', W, X1, yy, yy + 0.1, CH - 0.72, 0.06, tag + '_COVE_LIGHT')
    for xx in (W + 5, W + 15): box('Panel_Light', xx - 2.5, xx + 2.5, yc - 3.4, yc - 3.1, CH - 0.04, 0.04, tag + '_LINEAR_LIGHT'); box('Panel_Light', xx - 2.5, xx + 2.5, yc + 3.1, yc + 3.4, CH - 0.04, 0.04, tag + '_LINEAR_LIGHT')
    for yt in CENT:
        box('Ceiling', W + 8, W + 14, yt - 2.6, yt + 2.6, CH - 0.35, 0.35, tag + '_LATTICE_TRAY')
        quad('Gold_Lattice', [(W + 8.4, yt - 2.2, CH - 0.36), (W + 13.6, yt - 2.2, CH - 0.36), (W + 13.6, yt + 2.2, CH - 0.36), (W + 8.4, yt + 2.2, CH - 0.36)], ((0, 0), (2, 0), (2, 1.7), (0, 1.7)), tag + '_CEILING_GOLD_LATTICE')
    box('Black_Frame', W + 11, W + 11.6, yc - 0.3, yc + 0.3, CH - 1.2, 0.5, tag + '_PROJECTOR'); cyl('Steel', W + 11.3, yc, CH - 0.7, CH, 0.05, 8, tag + '_PROJECTOR_ROD')
    # front wall: wood slats, ILMA screen, two whiteboards, lit shelves, teacher desk
    box('Wood_Dark', X1 - 0.1, X1, y0, y1, 0, CH, tag + '_WOOD_BACK')
    yy = y0 + 0.1
    while yy < y1 - 0.1: box('Wood_Slat', X1 - 0.3, X1 - 0.1, yy, yy + 0.14, 0, CH - 0.7, tag + '_WOOD_SLAT'); yy += 0.3
    box('Black_Frame', X1 - 0.5, X1 - 0.3, yc - 2.35, yc + 2.35, 3.3, 2.75, tag + '_SCREEN_BEZEL'); xplane('Lobby_TV', X1 - 0.52, yc - 2.2, yc + 2.2, 3.45, 5.9, -1, tag + '_SMART_SCREEN')
    for sy in (-1, 1):
        a_, b_ = (yc + 2.6, yc + 4.5) if sy > 0 else (yc - 4.5, yc - 2.6)
        box('Leg_White', X1 - 0.45, X1 - 0.3, a_ - 0.08, b_ + 0.08, 3.1, 3.2, tag + '_WHITEBOARD_FRAME'); xplane('Whiteboard', X1 - 0.47, a_, b_, 3.2, 6.2, -1, tag + '_WHITEBOARD')
        c0, c1 = (yc + 4.75, y1 - 0.15) if sy > 0 else (y0 + 0.15, yc - 4.75)
        box('Wood_Slat', X1 - 1.2, X1 - 0.3, c0, c1, 0, 0.25, tag + '_SHELF_BASE')
        for z in (1.6, 3.2, 4.8, 6.4, 8.0): box('Shelf_White', X1 - 1.2, X1 - 0.3, c0, c1, z, 0.1, tag + '_SHELF'); box('Cove', X1 - 1.2, X1 - 0.3, c0, c1, z - 0.04, 0.03, tag + '_SHELF_LED')
        for z in (1.7, 4.9):
            q = c0 + 0.1
            while q < c1 - 0.2: box(random.choice(['Book_Green', 'Paper', 'Gold', 'Book_Green']), X1 - 1.0, X1 - 0.4, q, q + 0.12, z, random.uniform(0.9, 1.2), tag + '_BOOK'); q += 0.15
        for z in (3.3, 6.5): cyl('Pot_White', X1 - 0.75, (c0 + c1) / 2, z, z + 0.35, 0.18, 10, tag + '_SHELF_PLANT_POT'); leafy(X1 - 0.75, (c0 + c1) / 2, z + 0.75, 0.3, 8, tag + '_SHELF_PLANT')
        cyl('Globe_Blue', X1 - 0.75, (c0 + c1) / 2, 0, 0, 0.0, 4, tag + '_X') if False else None
    box('Wood_Slat', X1 - 4.6, X1 - 3.3, yc - 1.7, yc + 1.7, 0, 2.7, tag + '_TEACHER_DESK'); box('Desk_Top', X1 - 4.7, X1 - 3.2, yc - 1.8, yc + 1.8, 2.7, 0.1, tag + '_TEACHER_DESK_TOP')
    xplane('Emblem', X1 - 4.62, yc - 0.55, yc + 0.55, 1.0, 1.8, -1, tag + '_TEACHER_DESK_EMBLEM'); box('Cove', X1 - 4.62, X1 - 4.6, yc - 1.7, yc + 1.7, 0.05, 0.08, tag + '_TEACHER_DESK_GLOW')
    box('Chair_Green', X1 - 2.6, X1 - 2.3, yc - 0.8, yc + 0.8, 1.6, 2.4, tag + '_TEACHER_CHAIR_BACK'); box('Chair_Green', X1 - 3.2, X1 - 2.3, yc - 0.8, yc + 0.8, 1.4, 0.25, tag + '_TEACHER_CHAIR_SEAT')
    cyl('Pot_White', X1 - 4.1, yc + 2.6, 0, 1.2, 0.35, 16, tag + '_DESK_PLANT_POT'); leafy(X1 - 4.1, yc + 2.6, 2.2, 0.7, 14, tag + '_DESK_PLANT')
    # side walls: world map + clock (y0 side), garden windows (y1 side)
    yface('WorldMap', W + 9, W + 14, 3.6, 6.6, y0 + 0.02, 1, tag + '_WORLD_MAP'); box('Gold', W + 8.9, W + 14.1, y0, y0 + 0.02, 3.5, 3.2, tag + '_MAP_FRAME')
    cyl('Leg_White', W + 17, y0 + 0.05, 7.0, 7.0, 0.0, 4) if False else None
    yface('Outside', W + 6, X1 - 3, 3.2, 8.2, y1 - 0.03, -1, tag + '_GARDEN_WINDOW')
    for xx in [W + 6 + k * (RD - 9) / 4 for k in range(5)]: box('Black_Frame', xx - 0.08, xx + 0.08, y1 - 0.1, y1, 3.2, 5.0, tag + '_WINDOW_MULLION')
    for z in (3.1, 8.2): box('Black_Frame', W + 6, X1 - 3, y1 - 0.1, y1, z, 0.12, tag + '_WINDOW_TRANSOM')
    # student desks and green chairs with the ILMA emblem, 5 rows x 4, aisle in the middle
    for r in range(5):
        dx = W + 5.0 + r * 2.9
        for (a_, b_) in [(c_ + o0, c_ + o1) for c_ in CENT for (o0, o1) in [(0.9, 3.0), (3.25, 5.35), (-3.0, -0.9), (-5.35, -3.25)]]:
            box('Desk_Top', dx, dx + 1.2, a_, b_, 2.35, 0.1, tag + '_STUDENT_DESK')
            for (lx, ly) in [(dx + 0.05, a_ + 0.05), (dx + 1.1, a_ + 0.05), (dx + 0.05, b_ - 0.1), (dx + 1.1, b_ - 0.1)]: box('Leg_White', lx, lx + 0.05, ly, ly + 0.05, 0, 2.35, tag + '_DESK_LEG')
            cx = dx - 1.15; m_ = (a_ + b_) / 2
            box('Chair_Green', cx, cx + 0.95, m_ - 0.7, m_ + 0.7, 1.4, 0.18, tag + '_CHAIR_SEAT')
            box('Chair_Green', cx - 0.12, cx + 0.02, m_ - 0.7, m_ + 0.7, 1.75, 1.5, tag + '_CHAIR_BACK')
            xplane('Emblem', cx - 0.13, m_ - 0.38, m_ + 0.38, 2.4, 2.95, -1, tag + '_CHAIR_EMBLEM')
            for (lx, ly) in [(cx, m_ - 0.65), (cx + 0.85, m_ - 0.65), (cx, m_ + 0.6), (cx + 0.85, m_ + 0.6)]: box('Leg_White', lx, lx + 0.05, ly, ly + 0.05, 0, 1.4, tag + '_CHAIR_LEG')
    glass_front(y0, y1, tag); arch_sign(y0, y1, code + ('w' if wide else ''), tag)

def masjid_passage(y0, y1):
    """B-103 is now an indoor passage: a lit arcade from the corridor straight to the masjid door, so students walk
    from class to prayer without going outside."""
    tag = 'PASSAGE_TO_MASJID'; CUR[0] = '06e_' + tag
    X1 = W + PASS_L; CH = 10.5; yc = (y0 + y1) / 2
    floor_quad('Marble_Light', W, X1, y0, y1, 0.0, 4, tag + '_FLOOR')
    box('Marble_Green', W, X1, yc - 2.2, yc + 2.2, 0, 0.012, tag + '_GREEN_RUNNER')
    for e in (yc - 2.2, yc + 2.2): box('Gold', W, X1, e - 0.06, e + 0.06, 0, 0.016, tag + '_RUNNER_GOLD_EDGE')
    xx = W + 3.0
    while xx < X1 - 2: quad('Rug', [(xx, yc - 1.6, 0.02), (xx + 2.4, yc - 1.6, 0.02), (xx + 2.4, yc + 1.6, 0.02), (xx, yc + 1.6, 0.02)], ((0, 0), (1, 0), (1, 1), (0, 1)), tag + '_PRAYER_RUG_INLAY'); xx += 6.0
    box('Ceiling', W, X1, y0, y1, CH, 0.3, tag + '_CEILING')
    for e in (y0, y1 - 1.3): box('Ceiling', W, X1, e, e + 1.3, CH - 0.6, 0.6, tag + '_CEILING_SOFFIT')
    for e in (y0 + 1.3, y1 - 1.4): box('Cove', W, X1, e, e + 0.1, CH - 0.62, 0.06, tag + '_COVE_LIGHT')
    for sgn, yw in ((1, y0), (-1, y1)):                                  # side walls: arched niches with arabesque panels and lanterns
        segs = [(W, PROOMS[0][0]), (PROOMS[-1][1], X1)] if sgn > 0 else [(W, X1)]
        for (a0, a1) in segs:
            box('Wall_White', a0, a1, yw - 0.4 if sgn > 0 else yw, yw if sgn > 0 else yw + 0.4, 0, CH, tag + '_SIDE_WALL')
            box('Marble_Green', a0, a1, yw if sgn > 0 else yw - 0.1, yw + 0.1 if sgn > 0 else yw, 0, 0.7, tag + '_SKIRTING')
        k = 0; xc = W + 4.5
        while xc < X1 - 3:
            busy = (PDOOR[0] - 2.2 < xc < PDOOR[1] + 2.2) or (sgn > 0 and PROOMS[0][0] - 1.8 < xc < PROOMS[-1][1] + 1.8) or (sgn < 0 and any(f0 - 1.8 < xc < f1 + 1.8 for (f0, f1) in FACIL))
            if busy: xc += 6.0; continue
            pts = ogee(3.2, 1.0, 8.6, 14)
            for pp in (pts, list(reversed(pts))):
                quad('Arabesque', [(xc + u, yw + sgn * 0.03, v) for (u, v) in pp], [((u + 1.6) / 3.2, (v - 1.0) / 7.6) for (u, v) in pp], tag + '_NICHE_ARABESQUE')
            tube('Gold_Glow', [(xc + u, yw + sgn * 0.06, v) for (u, v) in pts[2:] + pts[:2]], 0.05, tag + '_NICHE_GOLD_GLOW')
            lx = xc + 3.0
            if lx < X1 - 3 and not (PDOOR[0] - 0.6 < lx < PDOOR[1] + 0.6) and not (sgn > 0 and PROOMS[0][0] - 0.6 < lx < PROOMS[-1][1] + 0.6) and not (sgn < 0 and any(f0 - 0.6 < lx < f1 + 0.6 for (f0, f1) in FACIL)):
                box('Gold', lx - 0.35, lx + 0.35, yw + sgn * 0.05, yw + sgn * 0.55, 6.6, 0.15, tag + '_LANTERN_BRACKET')
                box('Lantern_Glow', lx - 0.28, lx + 0.28, yw + sgn * 0.12, yw + sgn * 0.5, 6.75, 1.3, tag + '_WALL_LANTERN')
                box('Gold', lx - 0.35, lx + 0.35, yw + sgn * 0.05, yw + sgn * 0.55, 8.05, 0.15, tag + '_LANTERN_CAP')
            xc += 6.0; k += 1
    # pointed arches across the passage every 12 ft (frames you walk under)
    for xa in [W + 12.0] + [a for (a, b, c) in PROOMS] + [PROOMS[-1][1]]:
        for sy in (-1, 1): box('Wall_White', xa - 0.5, xa + 0.5, (y0 if sy < 0 else y1 - 1.0), (y0 + 1.0 if sy < 0 else y1), 0, CH)
        box('Gold_Glow', xa - 0.5, xa + 0.5, y0 + 1.0, y1 - 1.0, CH - 1.06, 0.06, tag + '_ARCH_HEAD_GLOW')
        box('Wall_White', xa - 0.5, xa + 0.5, y0, y1, CH - 1.0, 1.0, tag + '_ARCH_HEAD')
    # doors from the passage into the big classrooms: B-101 on the right, B-102 on the left
    for sgn, yw, code in ((1, y0, 'B-101'), (-1, y1, 'B-102')):
        d0, d1 = PDOOR; yi = yw + sgn * 0.02; yo = yw + sgn * 0.14
        box('Gold', d0 - 0.25, d1 + 0.25, min(yi, yo), max(yi, yo), 0, 8.0, tag + '_SIDE_DOOR_FRAME_' + code)
        box('Wood_Dark', d0, d1, min(yi, yo) + (0.04 if sgn > 0 else -0.04), max(yi, yo) + (0.04 if sgn > 0 else -0.04), 0, 7.6, tag + '_SIDE_DOOR_' + code)
        for (a0, a1) in ((d0 + 0.35, (d0 + d1) / 2 - 0.2), ((d0 + d1) / 2 + 0.2, d1 - 0.35)):
            yface('Glass_Green', a0, a1, 3.0, 6.8, yw + sgn * 0.2, sgn, tag + '_SIDE_DOOR_GLASS')
        box('Gold', (d0 + d1) / 2 - 0.03, (d0 + d1) / 2 + 0.03, min(yi, yo), max(yi, yo) + sgn * 0.06, 0, 7.6, tag + '_SIDE_DOOR_STILE')
        for dx in (-0.4, 0.4): tube('Gold', [((d0 + d1) / 2 + dx, yw + sgn * 0.35, 3.0), ((d0 + d1) / 2 + dx, yw + sgn * 0.35, 4.8)], 0.05, tag + '_SIDE_DOOR_HANDLE')
        yface('Plaque_' + code, d1 + 0.6, d1 + 2.2, 3.6, 7.0, yw + sgn * 0.05, sgn, tag + '_SIDE_DOOR_PLAQUE_' + code)
        box('Gold_Glow', d0 - 0.25, d1 + 0.25, min(yi, yo), max(yi, yo) + sgn * 0.04, 8.0, 0.08, tag + '_SIDE_DOOR_GLOW')
    for xp in (W + 6.0, X1 - 4.0):
        for sy in (-1, 1): plant_pot(xp, yc + sy * 4.6, 0.7, tag + '_PLANT')
    # masjid door at the far end: gold lattice double door in a green ogee arch, sign above
    pts = ogee(7.0, 0.0, 8.8, 18)
    quad('Green_Wall', [(X1 - 0.05, yc + 4.6 - 0.0, 0)] + [(X1 - 0.05, yc - 4.6, 0), (X1 - 0.05, yc - 4.6, CH), (X1 - 0.05, yc + 4.6, CH)], ((0, 0), (1, 0), (1, 1), (0, 1)), tag + '_END_GREEN_WALL')
    box('Wall_White', X1, X1 + 0.4, y0, y1, 0, CH, tag + '_END_WALL')
    for pp in (pts, list(reversed(pts))): quad('Gold_Lattice', [(X1 - 0.1, yc - u, v) for (u, v) in pp], [((u + 3.5) / 2.0, v / 2.0) for (u, v) in pp], tag + '_MASJID_DOOR_LATTICE')
    tube('Gold', [(X1 - 0.15, yc - u, v) for (u, v) in pts[2:] + pts[:2]], 0.09, tag + '_MASJID_DOOR_FRAME')
    tube('Gold_Glow', [(X1 - 0.18, yc - u * 1.12, v * 1.05) for (u, v) in pts[2:] + pts[:2]], 0.06, tag + '_MASJID_DOOR_GLOW')
    box('Gold', X1 - 0.2, X1 - 0.1, yc - 0.06, yc + 0.06, 0, 8.2, tag + '_DOOR_MEETING_STILE')
    for dy in (-0.5, 0.5): tube('Gold', [(X1 - 0.35, yc + dy, 3.0), (X1 - 0.35, yc + dy, 5.2)], 0.06, tag + '_DOOR_HANDLE')
    quad('Arch_masjid_door', [(X1 - 0.12, yc + 6.5, 9.2 - 2.55 + 1.15), (X1 - 0.12, yc - 6.5, 9.2 - 2.55 + 1.15), (X1 - 0.12, yc - 6.5, 9.2 + 1.15), (X1 - 0.12, yc + 6.5, 9.2 + 1.15)], ((0, 0), (1, 0), (1, 1), (0, 1)), tag + '_MASJID_SIGN')
    # entrance from the corridor: open arch, no glass, masjid sign above
    arch_sign(y0, y1, 'masjid', tag)
    box('Gold', W - 0.12, W - 0.08, y0, y1, 0.0, 0.03, tag + '_THRESHOLD_GOLD')
def plaque(sy0, sy1, code):                               # vertical ILMA / room-number plaque on the wall pier before the classroom
    sc = (sy0 + sy1) / 2; hw = min(1.1, (sy1 - sy0) / 2 - 0.25); tag = 'PLAQUE_' + code.replace('-', '_')
    xplane('Plaque_' + code, W - 0.1, sc - hw, sc + hw, 3.6, 7.0, -1, tag)
    rt = [(hw * (1 - (1 - math.cos(math.pi * t)) / 2), 7.0 + 1.0 * t) for t in [k / 12 for k in range(13)]]
    cap = [(sc - hw, 7.0), (sc + hw, 7.0)] + [(sc + u, v) for (u, v) in rt[1:]] + [(sc - u, v) for (u, v) in reversed(rt[1:-1])]
    wall_poly('Green_Wall', W - 0.1, cap, [(0, 0)] * len(cap), tag + '_OGEE_TOP')
    tube('Gold_Glow', [(W - 0.13, sc + hw, 7.0)] + [(W - 0.13, y, z) for (y, z) in cap[2:]] + [(W - 0.13, sc - hw, 7.0), (W - 0.13, sc - hw, 3.55), (W - 0.13, sc + hw, 3.55), (W - 0.13, sc + hw, 7.0)], 0.04, tag + '_GOLD_EDGE') if True else tube('Gold_Glow', [(W - 0.13, sc + hw, 7.0), (W - 0.13, sc + hw, 3.55), (W - 0.13, sc - hw, 3.55), (W - 0.13, sc - hw, 7.0)], 0.04, tag + '_GOLD_EDGE')
    plant_pot(W - 1.0, sc, 0.6, tag + '_PLANT')
for (y0, y1, code) in RIGHT:
    masjid_passage(y0, y1) if code == 'MASJID' else class_room(y0, y1, code)
    plaque(y0 - 3.0, y0, code)
PY0 = [r for r in RIGHT if r[2] == 'MASJID'][0][0]
for (a0, a1, code) in PROOMS:
    before = set(bpy.data.objects)
    class_room(0.0, a1 - a0, code)
    piv = bpy.data.objects.new('CLASSROOM_' + code.replace('-', '_') + '_ON_PASSAGE', None)
    piv.location = (a0, PY0 + W, 0); piv.rotation_euler = (0, 0, math.radians(-90)); link(piv)
    for ob in set(bpy.data.objects) - before:
        if ob.parent is None and ob is not piv: ob.parent = piv
    for xp in (a0 + 1.3, a1 - 1.3): plant_pot(xp, PY0 + 1.0, 0.55, 'PASSAGE_ROOM_PLANT')
# Phase 8: on the passage's north wall - notice board, washroom door + sign, dustbins, fire extinguisher
CUR[0] = '06f_PASSAGE_FACILITIES'
YN = RIGHT[1][1]                                         # north wall of the passage (y = 60.5), facing -y
box('Cork_Edge', 40.7, 47.3, YN - 0.12, YN, 3.4, 4.4, 'PASSAGE_NOTICE_BOARD_FRAME'); yplane('P6Notice', 40.9, 47.1, 3.6, 7.6, YN - 0.13, 'PASSAGE_NOTICE_BOARD')
box('Frame_Wood', 61.8, 66.2, YN - 0.2, YN, 0, 7.8, 'WASHROOM_DOOR_FRAME'); box('Door_Wood', 62.1, 65.9, YN - 0.24, YN - 0.18, 0, 7.5, 'WASHROOM_DOOR')
box('Steel_Bin', 62.5, 62.65, YN - 0.36, YN - 0.24, 3.4, 0.15, 'WASHROOM_DOOR_HANDLE'); box('Steel_Bin', 62.5, 62.65, YN - 0.36, YN - 0.24, 3.4, 0.15, 'WASHROOM_DOOR_HANDLE') if False else None
box('Gold', 62.0, 66.0, YN - 0.12, YN, 8.0, 2.3, 'WASHROOM_SIGN_FRAME'); yplane('P8Washroom', 62.1, 65.9, 8.08, 10.2, YN - 0.14, 'WASHROOM_SIGN')
for (bx, tg) in [(53.5, 'PASSAGE_DUSTBIN_A'), (77.5, 'PASSAGE_DUSTBIN_B')]: dustbin(bx, YN - 0.8, tg)
extinguisher(36.2, YN - 0.35, 'PASSAGE_FIRE_EXTINGUISHER'); box('Red_Paint', 35.7, 36.7, YN - 0.06, YN, 4.5, 0.5, 'EXTINGUISHER_SIGN')
for (yy, s_) in [(60.9, 1), (76.4, 1)]: box('Black_Frame', W - 0.35, W - 0.1, yy - 0.95, yy - 0.75, 7.6, 0.9, 'WALL_SCONCE') if False else None


def sofa(x0, x1, y0, y1, back, tag):                     # back: '+x' | '-x' | '+y' | '-y' (side the backrest is on)
    box('Sofa_Cream', x0, x1, y0, y1, 0.35, 1.25, tag + '_SOFA_BASE')
    bt = 0.75
    if back == '+x': box('Sofa_Cream', x1 - bt, x1, y0, y1, 1.6, 1.5, tag + '_SOFA_BACK'); arms = [(x0, x1, y0, y0 + 0.45), (x0, x1, y1 - 0.45, y1)]
    elif back == '-x': box('Sofa_Cream', x0, x0 + bt, y0, y1, 1.6, 1.5, tag + '_SOFA_BACK'); arms = [(x0, x1, y0, y0 + 0.45), (x0, x1, y1 - 0.45, y1)]
    elif back == '+y': box('Sofa_Cream', x0, x1, y1 - bt, y1, 1.6, 1.5, tag + '_SOFA_BACK'); arms = [(x0, x0 + 0.45, y0, y1), (x1 - 0.45, x1, y0, y1)]
    else: box('Sofa_Cream', x0, x1, y0, y0 + bt, 1.6, 1.5, tag + '_SOFA_BACK'); arms = [(x0, x0 + 0.45, y0, y1), (x1 - 0.45, x1, y0, y1)]
    for (a, b, c, d) in arms: box('Sofa_Cream', a, b, c, d, 0.35, 1.75, tag + '_SOFA_ARM')
    along_y = back in ('+x', '-x'); L = (y1 - y0) if along_y else (x1 - x0); n = max(1, int(L / 2.6)); step = (L - 0.9) / n
    for k in range(n):
        if along_y:
            a = y0 + 0.45 + k * step; xb = x1 - bt if back == '+x' else x0 + bt
            box('Sofa_Cream', min(xb, (x0 + x1) / 2) if back == '-x' else x0 + 0.05, max(xb, (x0 + x1) / 2) if back == '+x' else x1 - 0.05, a + 0.04, a + step - 0.04, 1.6, 0.35, tag + '_SOFA_CUSHION')
            px = xb - 0.35 if back == '+x' else xb + 0.05
            c = box('Cushion_Green' if k % 2 == 0 else 'Sofa_Cream', px, px + 0.3, a + 0.5, a + step - 0.5, 1.95, 1.2, tag + '_SOFA_PILLOW')
        else:
            a = x0 + 0.45 + k * step; yb = y1 - bt if back == '+y' else y0 + bt
            box('Sofa_Cream', a + 0.04, a + step - 0.04, y0 + 0.05 if back == '+y' else yb, yb if back == '+y' else y1 - 0.05, 1.6, 0.35, tag + '_SOFA_CUSHION')
            py = yb - 0.35 if back == '+y' else yb + 0.05
            box('Cushion_Green' if k % 2 == 0 else 'Sofa_Cream', a + 0.5, a + step - 0.5, py, py + 0.3, 1.95, 1.2, tag + '_SOFA_PILLOW')
    for (lx, ly) in [(x0 + 0.2, y0 + 0.2), (x1 - 0.2, y0 + 0.2), (x0 + 0.2, y1 - 0.2), (x1 - 0.2, y1 - 0.2)]: cyl('Gold', lx, ly, 0, 0.35, 0.07, 8, tag + '_SOFA_GOLD_LEG')

def floor_lamp(x, y, tag):
    cyl('Gold', x, y, 0, 0.1, 0.45, 20, tag + '_LAMP_BASE'); cyl('Gold', x, y, 0.1, 4.6, 0.05, 8, tag + '_LAMP_STEM')
    cyl('Lantern_Glow' if 'Lantern_Glow' in M else 'Cove', x, y, 4.6, 5.6, 0.6, 24, tag + '_LAMP_SHADE')

def guest_room(y0, y1, tag):
    """Guest room behind a glass front (built on the right-wall side, mirrored to the left afterwards)"""
    RD, CH = 15.0, 9.4; X1 = W + RD; yc = (y0 + y1) / 2
    box('Wall_White', W, X1, y0 - 0.4, y0, 0, CH, tag + '_SIDE_WALL'); box('Wall_White', W, X1, y1, y1 + 0.4, 0, CH, tag + '_SIDE_WALL')
    box('Wall_White', X1, X1 + 0.4, y0 - 0.4, y1 + 0.4, 0, CH, tag + '_BACK_WALL')
    floor_quad('Marble_Light', W, X1, y0, y1, 0.0, 3, tag + '_FLOOR')
    box('Ceiling', W, X1, y0, y1, CH, 0.3, tag + '_CEILING')
    box('Ceiling', W, X1, y0, y0 + 1.5, CH - 0.6, 0.6, tag + '_CEILING_SOFFIT'); box('Ceiling', W, X1, y1 - 1.5, y1, CH - 0.6, 0.6, tag + '_CEILING_SOFFIT')
    box('Ceiling', X1 - 1.5, X1, y0, y1, CH - 0.6, 0.6, tag + '_CEILING_SOFFIT')
    for yy in (y0 + 1.5, y1 - 1.6): box('Cove', W, X1 - 1.5, yy, yy + 0.1, CH - 0.62, 0.06, tag + '_COVE_LIGHT')
    box('Cove', X1 - 1.6, X1 - 1.5, y0 + 1.5, y1 - 1.5, CH - 0.62, 0.06, tag + '_COVE_LIGHT')
    cx = W + 7.0
    box('Ceiling', cx - 3.4, cx + 3.4, yc - 3.4, yc + 3.4, CH - 0.35, 0.35, tag + '_LATTICE_TRAY')
    quad('Gold_Lattice', [(cx - 3.0, yc - 3.0, CH - 0.36), (cx + 3.0, yc - 3.0, CH - 0.36), (cx + 3.0, yc + 3.0, CH - 0.36), (cx - 3.0, yc + 3.0, CH - 0.36)], ((0, 0), (2, 0), (2, 2), (0, 2)), tag + '_CEILING_GOLD_LATTICE')
    for (a, b) in [(cx - 3.45, cx + 3.45)]:
        for (c, d) in [(yc - 3.45, yc - 3.35), (yc + 3.35, yc + 3.45)]: box('Cove', a, b, c, d, CH - 0.42, 0.06, tag + '_TRAY_COVE')
    for (px, py) in [(W + 2.5, y0 + 2.8), (W + 2.5, y1 - 2.8), (X1 - 3, y0 + 2.8), (X1 - 3, y1 - 2.8), (cx, y0 + 2.8), (cx, y1 - 2.8)]: cyl('Panel_Light', px, py, CH - 0.64, CH - 0.6, 0.25, 12, tag + '_DOWNLIGHT')
    # back wall: big picture window onto the campus with cream curtains
    box('Wood_Dark', X1 - 0.12, X1, y0, y1, 0, CH, tag + '_BACK_WALL_FACE')
    xplane('Outside', X1 - 0.15, yc - 3.6, yc + 3.6, 1.2, 8.4, -1, tag + '_CAMPUS_WINDOW_VIEW')
    for yy in (yc - 3.6, yc - 1.2, yc + 1.2, yc + 3.6): box('Black_Frame', X1 - 0.3, X1 - 0.15, yy - 0.07, yy + 0.07, 1.2, 7.2, tag + '_WINDOW_MULLION')
    for z in (1.15, 8.35): box('Black_Frame', X1 - 0.3, X1 - 0.15, yc - 3.6, yc + 3.6, z, 0.12, tag + '_WINDOW_TRANSOM')
    for (a, b) in [(yc - 5.0, yc - 3.7), (yc + 3.7, yc + 5.0)]:
        for k in range(5): box('Curtain', X1 - 0.9, X1 - 0.35, a + (b - a) * k / 5, a + (b - a) * (k + 0.8) / 5, 0.05, CH - 0.7, tag + '_CURTAIN')
    box('Black_Frame', X1 - 1.0, X1 - 0.3, yc - 5.2, yc + 5.2, CH - 0.75, 0.12, tag + '_CURTAIN_TRACK')
    # side wall (y0): TV over a green-and-cream sideboard with a tea station
    yface('Wood_Slat', W + 2.5, X1 - 2.0, 0, CH - 0.6, y0 + 0.02, 1, tag + '_TV_WALL_WOOD')
    box('Black_Frame', cx - 3.0, cx + 3.0, y0, y0 + 0.2, 3.6, 3.5, tag + '_TV_BEZEL'); yface('Lobby_TV', cx - 2.85, cx + 2.85, 3.75, 6.95, y0 + 0.22, 1, tag + '_TV_SCREEN')
    box('Marble_Beige', W + 2.5, X1 - 2.0, y0, y0 + 1.6, 0, 2.6, tag + '_SIDEBOARD')
    for k in range(5):
        xa = W + 2.7 + k * (X1 - 4.7 - W) / 5; box('Green_Wall', xa, xa + (X1 - 4.7 - W) / 5 - 0.15, y0 + 1.6, y0 + 1.65, 0.3, 2.0, tag + '_SIDEBOARD_GREEN_DOOR')
        box('Gold', xa + 0.6, xa + 0.68, y0 + 1.65, y0 + 1.72, 1.0, 0.6, tag + '_SIDEBOARD_HANDLE')
    box('Cove', W + 2.5, X1 - 2.0, y0 + 1.6, y0 + 1.62, 2.55, 0.05, tag + '_SIDEBOARD_GLOW')
    cyl('Steel', W + 4.0, y0 + 0.8, 2.6, 3.4, 0.3, 16, tag + '_KETTLE'); cyl('Glass', W + 5.0, y0 + 0.8, 2.6, 3.4, 0.14, 10, tag + '_WATER_BOTTLE'); cyl('Glass', W + 5.4, y0 + 0.8, 2.6, 3.4, 0.14, 10, tag + '_WATER_BOTTLE')
    # side wall (y1): green ogee arch feature with the gold ILMA crest, gold lattice either side
    yface('Gold_Lattice', W + 3.0, X1 - 2.0, 0.2, CH - 0.7, y1 - 0.03, -1, tag + '_LATTICE_WALL')
    ap = ogee(5.2, 0.8, CH - 1.0, 20); ac = cx
    quad('Green_Wall', [(ac - u, y1 - 0.06, v) for (u, v) in ap], [(0, 0)] * len(ap), tag + '_GREEN_ARCH')
    tube('Gold_Glow', [(ac - u, y1 - 0.1, v) for (u, v) in ap[2:] + ap[:1]], 0.05, tag + '_ARCH_GOLD_GLOW')
    yface('Emblem', ac - 1.6, ac + 1.6, 4.4, 6.6, y1 - 0.08, -1, tag + '_ARCH_CREST')
    # rug, sofas, coffee table
    floor_quad('Rug', W + 2.6, X1 - 2.2, yc - 4.6, yc + 4.6, 0.02, 1, tag + '_RUG')
    sofa(X1 - 4.4, X1 - 1.6, yc - 4.2, yc + 4.2, '+x', tag + '_MAIN')
    sofa(W + 4.2, W + 9.6, y1 - 4.1, y1 - 1.4, '+y', tag + '_SIDE')
    sofa(W + 2.0, W + 4.6, yc - 3.2, yc + 0.6, '-x', tag + '_ARMCHAIR')
    tx, ty = cx + 0.6, yc - 0.3
    cyl('Glass', tx, ty, 1.55, 1.65, 1.5, 40, tag + '_COFFEE_TABLE_TOP'); torus('Gold', tx, ty, 1.6, 1.5, 0.05, tag + '_COFFEE_TABLE_RIM'); torus('Gold', tx, ty, 0.04, 1.3, 0.05, tag + '_COFFEE_TABLE_FOOT')
    torus('Gold', tx, ty, 0.8, 1.4, 0.03, tag + '_COFFEE_TABLE_RING')
    cyl('Gold', tx, ty, 1.65, 2.2, 0.28, 16, tag + '_FLOWER_VASE'); leafy(tx, ty, 2.6, 0.45, 12, tag + '_FLOWERS')
    box('Book_Green', tx - 0.9, tx - 0.2, ty + 0.4, ty + 0.95, 1.65, 0.15, tag + '_QURAN_BOOK'); box('Gold', tx - 0.75, tx - 0.35, ty + 0.55, ty + 0.8, 1.8, 0.01, tag + '_BOOK_GOLD')
    for (lx, ly) in [(X1 - 2.0, yc - 5.3), (X1 - 2.0, yc + 5.3)]: floor_lamp(lx, ly, tag)
    plant_pot(X1 - 1.4, y0 + 2.4, 0.75, tag + '_PLANT'); plant_pot(W + 1.6, y1 - 1.4, 0.6, tag + '_PLANT')
    glass_front(y0, y1, tag); arch_sign(y0, y1, 'guest', tag)

def room_sign_wall(s0, y0, sk, tag):                     # wood-slat wall with the tall ILMA name sign before a room
    box('Wood_Dark', W - 0.1, W, s0 + 0.05, y0 - 0.45, 0, 9.6, tag + '_SIGN_WALL')
    yy = s0 + 0.15
    while yy < y0 - 0.6: box('Wood_Slat', W - 0.35, W - 0.1, yy, yy + 0.16, 0, 9.6, tag + '_SIGN_WALL_SLAT'); yy += 0.32
    sc = (s0 + y0 - 0.4) / 2
    xplane('Sign_' + sk, W - 0.42, sc - 1.25, sc + 1.25, 3.2, 7.1, -1, tag + '_NAME_SIGN')
    for zz in (3.1, 7.12): box('Gold_Glow', W - 0.44, W - 0.38, sc - 1.3, sc + 1.3, zz, 0.06, tag + '_SIGN_GLOW')

def mirror_new(before):
    """mirror everything built since `before` across x = 0 (right-wall rooms become left-wall rooms), keeping images readable"""
    from mathutils import Matrix
    Mx = Matrix.Scale(-1, 4, (1, 0, 0))
    for ob in [o for o in bpy.data.objects if o.name not in before]:
        if ob.type not in ('MESH', 'CURVE'): continue
        if ob.data.users > 1: ob.data = ob.data.copy()
        ob.data.transform(ob.matrix_basis); ob.matrix_basis = Matrix.Identity(4)
        ob.data.transform(Mx)
        if ob.type == 'MESH':
            ob.data.flip_normals()
            for uvl in ob.data.uv_layers:
                for d in uvl.data: d.uv = (1.0 - d.uv[0], d.uv[1])
            ob.data.update()

CUR[0] = '06d_LEFT_ROOMS'
_before = set(o.name for o in bpy.data.objects)
for (y0, y1, key, s0) in LEFT:
    tag = {'owner': 'FOUNDER_CHAIRMAN_OFFICE', 'teachers': 'TEACHERS_OFFICE', 'guest': 'GUEST_ROOM'}[key]
    if key == 'guest': room_sign_wall(s0, y0, 'guest', tag); guest_room(y0, y1, tag)
    else: office_room(y0, y1, 'Owner_View' if key == 'owner' else 'Teachers_View', tag, key, s0)
    plant_pot(W - 1.0, y1 + 1.9, 0.6, tag + '_PLANT_AFTER')
mirror_new(_before)

# far end: glass doors to the garden
CUR[0] = '07_FAR_END'
box('Wall_White', -W, W, D, D + 0.4, 9.0, 2.0, 'FAR_TRANSOM')
box('Glass_Clear', -W, W, D - 0.05, D + 0.05, 0, 9.0, 'FAR_GLASS_WALL')
for xx in (-W, -6, -2.2, 2.2, 6, W): box('Black_Frame', xx - 0.1, xx + 0.1, D - 0.12, D + 0.12, 0, 9.0, 'FAR_MULLION')
quad('Outside', [(W + 6, D + 10, -1), (-W - 6, D + 10, -1), (-W - 6, D + 10, 14), (W + 6, D + 10, 14)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'GARDEN_VIEW_FAR_END')
box('Green_Wall', -2.2, 2.2, D - 0.4, D - 0.1, 9.1, 1.8, 'FAR_EXIT_SIGN_BOX'); yplane('P8Exit', -2.0, 2.0, 9.2, 10.8, D - 0.42, 'FIRE_EXIT_SIGN')
box('Gold', -2.3, 2.3, D - 0.44, D - 0.38, 9.02, 0.06, 'FAR_EXIT_SIGN_GOLD')
# Phase 8: corridor safety + facilities (dustbins, extinguishers) at the far end
dustbin(-6.4, D - 1.0, 'FAR_END_DUSTBIN'); extinguisher(W - 0.35, D - 1.4, 'FAR_END_FIRE_EXTINGUISHER')
for sx in (-1, 1): plant_pot(sx * 8.2, D - 2.2, 0.9, 'FAR_PALM')

# ------------------------------------------------------------- lights
CUR[0] = '08_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for y in range(6, int(D), 10): light('AREA', (0, y, H - 0.8), 260, (1.0, 0.84, 0.62), 4.0)
for x in (-7.3, 7.3):
    for y in range(6, int(D), 10): light('AREA', (x, y, 9.4), 90, (1.0, 0.82, 0.6), 1.5)
for (y0, y1, k, _s) in LEFT:
    if k == 'guest': light('AREA', (-(W + 7), (y0 + y1) / 2, 8.8), 650, (1.0, 0.86, 0.66), 8)
    else: light('AREA', (-(W + 3.5), (y0 + y1) / 2, 7.9), 260, (1.0, 0.88, 0.7), 4)
for (y0, y1, k) in RIGHT:
    if k == 'MASJID':
        for xx in range(int(W) + 6, int(W + PASS_L), 8): light('AREA', (xx, (y0 + y1) / 2, 9.8), 380, (1.0, 0.82, 0.55), 5)
        light('POINT', (W + PASS_L - 3, (y0 + y1) / 2, 6), 500, (1.0, 0.78, 0.45), 2)
    elif k.startswith('B'):
        for yy in ([(y0 + y1) / 2 - 6.9, (y0 + y1) / 2 + 6.9] if y1 - y0 > 20 else [(y0 + y1) / 2]):
            light('AREA', (W + 11, yy, 9.6), 700, (1.0, 0.9, 0.75), 8); light('AREA', (W + 19, yy, 9.0), 200, (1.0, 0.9, 0.75), 4)
    else: light('AREA', (W + 3.5, (y0 + y1) / 2, 7.9), 260, (1.0, 0.88, 0.7), 4)
for (a0, a1, code) in PROOMS:
    light('AREA', ((a0 + a1) / 2, PY0 - 11, 9.6), 700, (1.0, 0.9, 0.75), 8); light('AREA', ((a0 + a1) / 2, PY0 - 19, 9.0), 200, (1.0, 0.9, 0.75), 4)
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.95, 0.85, 0.7, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5

CUR[0] = '10_CAMERAS'
camdefs = {'passage': ((-6.0, 54.5, 5.4), (50, 54.5, 5.0), 74), 'passage2': ((30.0, 57.5, 5.4), (70, 47, 4.0), 74), 'room103': ((44, 50.5, 5.2), (44, 30, 4.0), 70), 'merged': ((-6.0, 20.0, 5.6), (30, 32, 4.0), 74), 'entrance': ((0, -4.0, 5.2), (0, 90, 6.0), 80), 'reception': ((-4.0, 13.0, 5.6), (8.0, 2.5, 3.2), 72), 'rightside': ((-6.0, 14.5, 5.6), (9.5, 60, 5.6), 72), 'leftside': ((6.0, 23.0, 5.6), (-9.5, 66, 5.6), 72), 'guest': ((4.0, 51.0, 5.2), (-24, 51.0, 4.2), 66), 'class101': ((-4.0, 51.75, 5.0), (34, 51.75, 5.4), 62), 'corridor': ((4.5, 20, 5.4), (-4, 56, 4.0), 74), 'lounge': ((5.5, 36, 5.6), (-9, 12, 3.5), 74),
           'doorview': ((0, -9, 4.8), (0, 30, 4.8), 40), 'founder': ((-4.5, 11, 5.4), (10, 22, 4.6), 70), 'stairs': ((3.5, 1.0, 5.6), (-9, 12, 7.0), 74), 'lift': ((-3, 4, 5.4), (10, 10.2, 5.0), 64), 'facil': ((38, 50.5, 5.4), (56, 60.5, 5.4), 76), 'farend': ((0, 78, 5.4), (0, 94, 8.4), 60)}
camobs = {}
for nm, (e, t, f) in camdefs.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 300
    ob = bpy.data.objects.new('CAMERA_LOBBY_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['entrance' if CAM == 'all' else CAM]
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -1.0
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'ILMA_WING_B_LOBBY.blend'), compress=True)
for nm in ([c for c in camdefs if c != 'doorview'] if CAM == 'all' else [CAM]):
    scene.camera = camobs[nm]
    scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'wingB_lobby_{nm}.png')
    bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
