"""ILMA GLOBAL ACADEMY - Academic Wing B entrance lobby / corridor (concept interior). 1 BU = 1 ft.
usage: python lobby.py OUT SAMPLES CAM W H     (CAM: entrance | corridor | lounge | all)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
random.seed(21)
_box = box
def box(m, x0, x1, y0, y1, z0, h, name=None): return _box(m, x0, x1, y0, y1, z0, z0 + h, name)   # height-based, like build.py
T = lambda f: os.path.join(TEX, f)
imat('Marble_Light', T('marble_light.png'), 0, 0.06); imat('Marble_Green', T('marble_green.png'), 0, 0.15)
imat('Gold_Lattice', T('gold_lattice.png'), 2.0, 0.3); imat('Wing_Sign', T('wingsign_w.png'), 0.9, 0.3)
imat('Lobby_TV', T('lobby_tv.png'), 1.4, 0.1); imat('ILMA_Panel', T('ilma_panel_v.png'), 0.5, 0.3)
imat('Door_Band', T('door_band.png'), 0.4, 0.3); imat('Class_View', T('room_class.png'), 1.1, 0.3)
imat('Directory', T('directory_1st.png'), 0.7, 0.3); imat('Lift_Door', T('lift_door.png'), 0.9, 0.25); imat('Lift_Sign', T('lift_sign.png'), 0.8, 0.3)
mat('Glass_Green', (0.08, 0.35, 0.18), 0.05, 0, (0.1, 0.45, 0.22), 0.25, 0.45)
for c in ('B-101', 'B-102', 'B-103', 'owner', 'teachers'): imat('Arch_' + c, T(f'archsign_{c}.png'), 0.8, 0.3)
for c in ('B-101', 'B-102', 'B-103'): imat('Plaque_' + c, T(f'plaque_{c}.png'), 0.6, 0.3)
mat('Chair_Green', (0.03, 0.28, 0.12), 0.45); mat('Desk_Top', (0.93, 0.89, 0.80), 0.35); mat('Leg_White', (0.85, 0.85, 0.83), 0.3, 0.5)
imat('Owner_View', T('view_owner.png'), 1.7, 0.3); imat('Teachers_View', T('view_teachers.png'), 1.7, 0.3)
for k in ('owner', 'teachers', 'classroom'): imat('Sign_' + k, T(f'roomsign_{k}.png'), 0.7, 0.3)
mat('Marble_Beige', (0.80, 0.72, 0.62), 0.15, coat=0.4); mat('Wood_Slat', (0.42, 0.26, 0.13), 0.45); mat('Wood_Dark', (0.15, 0.09, 0.05), 0.4)
mat('Sofa_Cream', (0.86, 0.81, 0.72), 0.7); mat('Cushion_Green', (0.03, 0.18, 0.10), 0.8); mat('Black_Frame', (0.03, 0.03, 0.03), 0.3, 0.6)
mat('Glass_Clear', (0.85, 0.9, 0.92), 0.03, 0, None, 0, 0.12)
W, D, H = 10.0, 94.0, 11.0
RIGHT = [(17.5, 28.5, 'owner'), (31.5, 42.5, 'teachers'), (45.5, 58.0, 'B-101'), (61.0, 73.5, 'B-102'), (76.5, 89.0, 'B-103')]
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
floor_quad('Marble_Light', -W, W, 0, D, 0, 5, 'FLOOR_MARBLE')
for x in (-3.6, 3.3): box('Marble_Green', x, x + 0.3, 1.5, D - 1.5, 0, 0.012, 'FLOOR_GREEN_INLAY')
for y in (1.5, 20, 40, 60, 80, D - 1.5): box('Marble_Green', -3.6, 3.6, y - 0.15, y + 0.15, 0, 0.012, 'FLOOR_GREEN_INLAY')
box('Wall_White', -W - 0.4, -W, 0, 30.0, 0, H, 'WALL_LEFT'); box('Wall_White', -W - 0.4, -W, D - 1.0, D, 0, H, 'WALL_LEFT')
box('Wall_White', -W - 0.4, -W, 30.0, D - 1.0, 0, 1.4, 'WINDOW_SILL_WALL'); box('Wall_White', -W - 0.4, -W, 30.0, D - 1.0, 9.0, H - 9.0, 'WINDOW_HEAD_WALL')
box('Glass_Clear', -W - 0.25, -W - 0.15, 30.0, D - 1.0, 1.4, 7.6, 'GARDEN_WINDOW_GLASS'); box('Marble_Beige', -W - 0.2, -W + 0.25, 30.0, D - 1.0, 1.35, 0.1, 'WINDOW_SILL')
for yy in [30.0 + 4.0 * k for k in range(int((D - 31.0) / 4.0) + 1)] + [D - 1.0]: box('Black_Frame', -W - 0.3, -W - 0.1, yy - 0.08, yy + 0.08, 1.4, 7.6, 'WINDOW_MULLION')
for z in (1.45, 8.9): box('Black_Frame', -W - 0.3, -W - 0.1, 30.0, D - 1.0, z, 0.12, 'WINDOW_TRANSOM')
quad('Outside', [(-W - 14, 26, -2), (-W - 14, D + 6, -2), (-W - 14, D + 6, 16), (-W - 14, 26, 16)], ((0, 0), (3, 0), (3, 1), (0, 1)), 'GARDEN_VIEW_LEFT')
box('Wall_White', -W - 0.4, -W, 0, 17.9, H, 9.0, 'STAIRWELL_WALL_LEFT')
_e = [0.0] + [v for r in RIGHT for v in r[:2]] + [D]
for k in range(0, len(_e), 2): box('Wall_White', W, W + 0.4, _e[k], _e[k + 1], 0, H, 'WALL_RIGHT')
for (a_, b_, _) in RIGHT: box('Wall_White', W, W + 0.4, a_, b_, GH, H - GH, 'WALL_RIGHT_HEAD')
box('Marble_Green', -W, -W + 0.05, 0, D, 0, 0.5, 'SKIRTING')
CUR[0] = '02_CEILING'
SV = 17.5                                              # stairwell void over the staircase: x -W..-4.6, y 0..SV
box('Ceiling', -W, -4.6, SV, D, 9.6, 1.6, 'CEILING_SOFFIT'); box('Ceiling', 4.6, 5.6, 0, D, 9.6, 1.6, 'CEILING_SOFFIT'); box('Ceiling', 5.6, W, 0, 17.0, 9.6, 1.6, 'CEILING_SOFFIT')
box('Ceiling', -4.6, W, 0, D, H, 0.3, 'CEILING'); box('Ceiling', -W, -4.6, SV, D, H, 0.3, 'CEILING')
box('Cove', -4.6, -4.45, SV, D, 9.6, 0.12, 'CEILING_COVE_LIGHT'); box('Cove', 4.45, 4.6, 0, D, 9.6, 0.12, 'CEILING_COVE_LIGHT')
box('Wall_White', -W, -4.6, -0.4, 0, H, 9.0, 'STAIRWELL_WALL_FRONT'); box('Wall_White', -W, -4.6, SV, SV + 0.4, H, 9.0, 'STAIRWELL_WALL_BACK')
box('Ceiling', -W, -4.2, -0.4, SV + 0.4, H + 9.0, 0.3, 'STAIRWELL_CEILING'); box('Wall_White', -4.6, -4.2, -0.4, SV + 0.4, H + 7.5, 1.5, 'STAIRWELL_BULKHEAD')
box('Ceiling', -4.75, -4.45, 0, SV, 9.6, H - 9.6 + 0.3, 'STAIRWELL_EDGE_BEAM'); box('Cove', -4.8, -4.75, 0, SV, 9.7, 0.12, 'STAIRWELL_EDGE_LED')
for y in (3, 8, 13): cyl('Panel_Light', -7.3, y, H + 8.96, H + 9.0, 0.3, 12, 'STAIRWELL_DOWNLIGHT')
for x in (-7.3, 7.3):
    for y in range(4, int(D), 5):
        if not (x < 0 and y < SV): z_ = 9.6 if (x < 0 or y < 17) else H; cyl('Panel_Light', x, y, z_ - 0.04, z_, 0.28, 12, 'DOWNLIGHT')
for y in (12, 26, 40, 54, 68, 82):
    box('Ceiling', -3.6, 3.6, y - 2.4, y + 2.4, H - 0.55, 0.5, 'CEILING_TRAY_FRAME')
    quad('Gold_Lattice', [(-3.0, y - 1.9, H - 0.56), (3.0, y - 1.9, H - 0.56), (3.0, y + 1.9, H - 0.56), (-3.0, y + 1.9, H - 0.56)], ((0, 0), (2, 0), (2, 1.3), (0, 1.3)), 'CEILING_GOLD_LATTICE')
    for (x0, x1, y0, y1) in [(-3.65, 3.65, y - 2.45, y - 2.35), (-3.65, 3.65, y + 2.35, y + 2.45)]: box('Cove', x0, x1, y0, y1, H - 0.62, 0.08, 'TRAY_COVE')
# pilasters along both walls
CUR[0] = '03_PILASTERS'
for y in range(4, int(D), 12):
    for sx in (-1, 1):
        x = sx * W
        if y < 17 or sx > 0: continue                     # staircase (left) and lift (right) occupy the entrance zone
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
plant_pot(-5.3, 2.0, 1.0, 'ENTRANCE_PALM'); plant_pot(6.8, 1.9, 1.05, 'ENTRANCE_PALM')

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
cyl('Gold', -8.6, 17.6, 0, 2.4, 0.35, 16, 'LAMP_TABLE'); cyl('Lantern_Glow' if 'Lantern_Glow' in M else 'Cove', -8.6, 17.6, 2.9, 3.8, 0.55, 20, 'TABLE_LAMP_SHADE')
for (y0, n) in [(26.0, 3), (37.5, 3), (49.0, 3), (60.5, 3), (72.0, 3), (83.5, 2)]:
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
plant_pot(-8.6, 35.9, 0.9, 'LOUNGE_PLANT')

# ------------------------------------------------------------- right wall: ILMA panel, lit planter, glass classroom fronts
CUR[0] = '06_RIGHT_WALL'
box('Green_Wall', W - 0.15, W, 1.2, 6.5, 0, 9.6, 'GREEN_FEATURE_WALL')
xplane('ILMA_Panel', W - 0.17, 2.5, 5.25, 2.6, 9.0, -1, 'ILMA_LOGO_PANEL')
box('Gold_Glow', W - 0.2, W - 0.15, 1.1, 1.2, 0, 9.6, 'FEATURE_WALL_GOLD_EDGE'); box('Gold_Glow', W - 0.2, W - 0.15, 6.5, 6.6, 0, 9.6, 'FEATURE_WALL_GOLD_EDGE')
box('Marble_Beige', W - 1.8, W - 0.15, 1.5, 6.3, 0, 2.2, 'LIT_PLANTER_BOX'); box('Cove', W - 1.84, W - 1.8, 1.5, 6.3, 0.1, 0.12, 'PLANTER_FLOOR_GLOW')
for k in range(4): leafy(W - 1.0, 2.1 + k * 1.2, 2.6, 0.65, 14, 'PLANTER_PLANT')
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
    tag = 'CLASSROOM_' + code.replace('-', '_'); CUR[0] = '06c_' + tag
    RD, CH = 22.0, 10.0; X1 = W + RD; yc = (y0 + y1) / 2
    box('Wall_White', W, X1, y0 - 0.4, y0, 0, CH, tag + '_SIDE_WALL'); box('Wall_White', W, X1, y1, y1 + 0.4, 0, CH, tag + '_SIDE_WALL')
    box('Wall_White', X1, X1 + 0.4, y0 - 0.4, y1 + 0.4, 0, CH, tag + '_FRONT_WALL')
    floor_quad('Marble_Light', W, X1, y0, y1, 0.0, 3, tag + '_FLOOR')
    box('Ceiling', W, X1, y0, y1, CH, 0.3, tag + '_CEILING')
    box('Ceiling', W, X1, y0, y0 + 1.6, CH - 0.7, 0.7, tag + '_CEILING_SOFFIT'); box('Ceiling', W, X1, y1 - 1.6, y1, CH - 0.7, 0.7, tag + '_CEILING_SOFFIT')
    for yy in (y0 + 1.6, y1 - 1.7): box('Cove', W, X1, yy, yy + 0.1, CH - 0.72, 0.06, tag + '_COVE_LIGHT')
    for xx in (W + 5, W + 15): box('Panel_Light', xx - 2.5, xx + 2.5, yc - 3.4, yc - 3.1, CH - 0.04, 0.04, tag + '_LINEAR_LIGHT'); box('Panel_Light', xx - 2.5, xx + 2.5, yc + 3.1, yc + 3.4, CH - 0.04, 0.04, tag + '_LINEAR_LIGHT')
    box('Ceiling', W + 8, W + 14, yc - 2.6, yc + 2.6, CH - 0.35, 0.35, tag + '_LATTICE_TRAY')
    quad('Gold_Lattice', [(W + 8.4, yc - 2.2, CH - 0.36), (W + 13.6, yc - 2.2, CH - 0.36), (W + 13.6, yc + 2.2, CH - 0.36), (W + 8.4, yc + 2.2, CH - 0.36)], ((0, 0), (2, 0), (2, 1.7), (0, 1.7)), tag + '_CEILING_GOLD_LATTICE')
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
        for (a_, b_) in [(yc + 0.9, yc + 3.0), (yc + 3.25, yc + 5.35), (yc - 3.0, yc - 0.9), (yc - 5.35, yc - 3.25)]:
            box('Desk_Top', dx, dx + 1.2, a_, b_, 2.35, 0.1, tag + '_STUDENT_DESK')
            for (lx, ly) in [(dx + 0.05, a_ + 0.05), (dx + 1.1, a_ + 0.05), (dx + 0.05, b_ - 0.1), (dx + 1.1, b_ - 0.1)]: box('Leg_White', lx, lx + 0.05, ly, ly + 0.05, 0, 2.35, tag + '_DESK_LEG')
            cx = dx - 1.15; m_ = (a_ + b_) / 2
            box('Chair_Green', cx, cx + 0.95, m_ - 0.7, m_ + 0.7, 1.4, 0.18, tag + '_CHAIR_SEAT')
            box('Chair_Green', cx - 0.12, cx + 0.02, m_ - 0.7, m_ + 0.7, 1.75, 1.5, tag + '_CHAIR_BACK')
            xplane('Emblem', cx - 0.13, m_ - 0.38, m_ + 0.38, 2.4, 2.95, -1, tag + '_CHAIR_EMBLEM')
            for (lx, ly) in [(cx, m_ - 0.65), (cx + 0.85, m_ - 0.65), (cx, m_ + 0.6), (cx + 0.85, m_ + 0.6)]: box('Leg_White', lx, lx + 0.05, ly, ly + 0.05, 0, 1.4, tag + '_CHAIR_LEG')
    glass_front(y0, y1, tag); arch_sign(y0, y1, code, tag)
def plaque(sy0, sy1, code):                               # vertical ILMA / room-number plaque on the wall pier before the classroom
    sc = (sy0 + sy1) / 2; hw = min(1.1, (sy1 - sy0) / 2 - 0.25); tag = 'PLAQUE_' + code.replace('-', '_')
    xplane('Plaque_' + code, W - 0.1, sc - hw, sc + hw, 3.6, 7.0, -1, tag)
    rt = [(hw * (1 - (1 - math.cos(math.pi * t)) / 2), 7.0 + 1.0 * t) for t in [k / 12 for k in range(13)]]
    cap = [(sc - hw, 7.0), (sc + hw, 7.0)] + [(sc + u, v) for (u, v) in rt[1:]] + [(sc - u, v) for (u, v) in reversed(rt[1:-1])]
    wall_poly('Green_Wall', W - 0.1, cap, [(0, 0)] * len(cap), tag + '_OGEE_TOP')
    tube('Gold_Glow', [(W - 0.13, sc + hw, 7.0)] + [(W - 0.13, y, z) for (y, z) in cap[2:]] + [(W - 0.13, sc - hw, 7.0), (W - 0.13, sc - hw, 3.55), (W - 0.13, sc + hw, 3.55), (W - 0.13, sc + hw, 7.0)], 0.04, tag + '_GOLD_EDGE') if True else tube('Gold_Glow', [(W - 0.13, sc + hw, 7.0), (W - 0.13, sc + hw, 3.55), (W - 0.13, sc - hw, 3.55), (W - 0.13, sc - hw, 7.0)], 0.04, tag + '_GOLD_EDGE')
    plant_pot(W - 1.0, sc, 0.6, tag + '_PLANT')
office_room(17.5, 28.5, 'Owner_View', 'FOUNDER_CHAIRMAN_OFFICE', 'owner', 13.7)
office_room(31.5, 42.5, 'Teachers_View', 'TEACHERS_OFFICE', 'teachers', 28.5)
for (y0, y1, code) in RIGHT[2:]:
    class_room(y0, y1, code)
    plaque(y0 - 3.0, y0, code)
for (yy, s_) in [(60.9, 1), (76.4, 1)]: box('Black_Frame', W - 0.35, W - 0.1, yy - 0.95, yy - 0.75, 7.6, 0.9, 'WALL_SCONCE') if False else None
plant_pot(8.6, 91.0, 0.9, 'RIGHT_PALM')

# far end: glass doors to the garden
CUR[0] = '07_FAR_END'
box('Wall_White', -W, W, D, D + 0.4, 9.0, 2.0, 'FAR_TRANSOM')
box('Glass_Clear', -W, W, D - 0.05, D + 0.05, 0, 9.0, 'FAR_GLASS_WALL')
for xx in (-W, -6, -2.2, 2.2, 6, W): box('Black_Frame', xx - 0.1, xx + 0.1, D - 0.12, D + 0.12, 0, 9.0, 'FAR_MULLION')
quad('Outside', [(W + 6, D + 10, -1), (-W - 6, D + 10, -1), (-W - 6, D + 10, 14), (W + 6, D + 10, 14)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'GARDEN_VIEW_FAR_END')
box('Green_Wall', -2.4, 2.4, D - 0.4, D - 0.1, 9.1, 0.8, 'FAR_EXIT_SIGN'); box('Gold', -2.5, 2.5, D - 0.42, D - 0.38, 9.05, 0.05, 'FAR_EXIT_SIGN_GOLD')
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
for (y0, y1, k) in RIGHT:
    if k.startswith('B'):
        light('AREA', (W + 11, (y0 + y1) / 2, 9.6), 700, (1.0, 0.9, 0.75), 8); light('AREA', (W + 19, (y0 + y1) / 2, 9.0), 200, (1.0, 0.9, 0.75), 4)
    else: light('AREA', (W + 3.5, (y0 + y1) / 2, 7.9), 260, (1.0, 0.88, 0.7), 4)
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.95, 0.85, 0.7, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5

CUR[0] = '10_CAMERAS'
camdefs = {'entrance': ((0, -4.0, 5.2), (0, 90, 6.0), 80), 'rightside': ((-6.0, 30.5, 5.6), (9.5, 72, 5.6), 72), 'class101': ((-4.0, 51.75, 5.0), (34, 51.75, 5.4), 62), 'corridor': ((4.5, 20, 5.4), (-4, 56, 4.0), 74), 'lounge': ((5.5, 36, 5.6), (-9, 12, 3.5), 74),
           'doorview': ((0, -9, 4.8), (0, 30, 4.8), 40), 'founder': ((-4.5, 11, 5.4), (10, 22, 4.6), 70), 'stairs': ((3.5, 1.0, 5.6), (-9, 12, 7.0), 74), 'lift': ((-3, 4, 5.4), (10, 10.2, 5.0), 64)}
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
