"""ILMA GLOBAL ACADEMY - campus mosque under the main building's central dome (concept interior). 1 BU = 1 ft.
usage: python mosque.py OUT SAMPLES CAM W H     (CAM: front | dome | side | mihrab | all)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 'classroom.py')).read()
exec(_src[:_src.index('# ------------------------------------------------------------- room shell')])
_i = _src.index('def leafy('); exec(_src[_i:_src.index('\n\n', _i)])
random.seed(11)
T = lambda f: os.path.join(TEX, f)
imat('Marble_Light', T('p7_marble_white.png'), 0, 0.05); M['Marble_Light'].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 0.8; imat('Marble_Green', T('marble_green.png'), 0, 0.2)
imat('Gold_Lattice', T('gold_lattice.png'), 2.4, 0.3); imat('Dome_Inner', T('p7_dome.png'), 0.55, 0.35)
imat('Allah_Panel', T('allah_panel.png'), 0.5, 0.3); imat('Muhammad_Panel', T('muhammad_panel.png'), 0.5, 0.3)
imat('ILMA_Mosque_Panel', T('ilma_mosque_panel.png'), 0.5, 0.3); imat('Calli_Band', T('calli_band.png'), 0.8, 0.3)
imat('Stained_Glass', T('stained_glass.png'), 2.2, 0.1); imat('Carpet', T('p7_carpet.png'), 0, 0.97)
imat('Arabesque', T('arabesque_panel.png'), 0.6, 0.3)
mat('Marble_White', (0.92, 0.90, 0.86), 0.18, coat=0.4); mat('Walnut', (0.30, 0.16, 0.07), 0.35, coat=0.5)
mat('Lantern_Glow', (1, 0.85, 0.55), 0.3, 0, (1.0, 0.75, 0.4), 10.0)
imat('P7Mihrab', T('p7_mihrab.png'), 0.35, 0.15)
mat('Crystal', (0.95, 0.97, 1.0), 0.02, 0, (1.0, 0.9, 0.75), 2.2)
mat('Mushaf_Maroon', (0.32, 0.04, 0.05), 0.45); mat('Mushaf_Navy', (0.03, 0.07, 0.22), 0.45); mat('Mushaf_Tan', (0.55, 0.38, 0.2), 0.5)
def crystal(x, y, z, r, name):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); ob.data.materials.append(M['Crystal']); ob.location = (x, y, z); ob.scale = (1, 1, 2.1); return link(ob)
W, D, H = 30.0, 40.0, 26.0        # hall half-width, depth, ceiling height
CX, CY, R = 0.0, 20.0, 15.0        # dome centre and radius
ZD = 37.0                          # springing of the dome (top of the drum)

def poly_v(m, pts2, plane, name, uvbox=None):
    """polygon in a vertical plane. plane=('y', y) -> pts (x,z) ; plane=('x', x) -> pts (y,z)"""
    ax, c = plane
    P = [(u, c, v) if ax == 'y' else (c, u, v) for (u, v) in pts2]
    if uvbox: u0, u1, v0, v1 = uvbox; uv = [((u - u0) / (u1 - u0), (v - v0) / (v1 - v0)) for (u, v) in pts2]
    else: uv = [(0, 0)] * len(pts2)
    return quad(m, P, uv, name)
def ogee_halves(w, z0, zt, n=16, zs=None):
    """right half (spring->apex) and left half (apex->spring); zs forces the springing height"""
    if zs is None: p = ogee(w, z0, zt, n); return p[2:3 + n], p[3 + n:]
    hh = w * 1.05; p = [(u, zs + v * (zt - zs) / hh) for (u, v) in ogee(w, 0, hh, n)]
    return p[2:3 + n], p[3 + n:]
def arch_frame(plane, uc, w, zs_top, wall_top, m='Marble_White', glow=True, name='ARCH', spring=None, lattice=False):
    """white spandrels above an ogee opening of width w whose apex is at zs_top, up to wall_top"""
    rh, lh = ogee_halves(w, 0, zs_top, 24, spring)
    if lattice:
        ax, c = plane; off = -0.12 if ax == 'y' else (0.12 if c < 0 else -0.12)
        for sgn in (-1, 1):
            e = uc + sgn * (w / 2 - 0.5); tri = [(e, spring + 1.6), (e, wall_top - 0.6), (e - sgn * 5.5, wall_top - 0.6)]
            poly_v('Gold_Lattice', tri, (ax, c + off), name + '_GOLD_LATTICE_SPANDREL', (e - 6, e + 6, spring, wall_top))
            ax2 = ax
            tube('Gold_Glow', [((u, c + off * 1.3, v) if ax == 'y' else (c + off * 1.3, u, v)) for (u, v) in tri + tri[:1]], 0.05, name + '_SPANDREL_GLOW')
    right = [(uc + u, v) for (u, v) in rh]; left = [(uc + u, v) for (u, v) in lh]
    poly_v(m, [(uc + w / 2, wall_top), (uc, wall_top)] + list(reversed(right)), plane, name + '_SPANDREL_R')
    poly_v(m, [(uc, wall_top), (uc - w / 2, wall_top)] + [left[-1]] + list(reversed(left))[1:], plane, name + '_SPANDREL_L')
    if glow:
        ax, c = plane; off = -0.08 if ax == 'y' else (0.08 if c < 0 else -0.08)
        pts = right + left[1:]
        tube('Gold_Glow', [((u, c + off, v) if ax == 'y' else (c + off, u, v)) for (u, v) in pts], 0.07, name + '_GOLD_OUTLINE')
    return right, left
def plant_pot(x, y, s=1.0, name='PLANT'):
    cyl('Pot_White', x, y, 0, 1.6 * s, 0.65 * s, 20, name + '_POT'); cyl('Gold', x, y, 0, 0.14, 0.68 * s, 20, name + '_POT_RING')
    cyl('Gold', x, y, 1.5 * s, 1.62 * s, 0.68 * s, 20, name + '_POT_RIM'); leafy(x, y, 1.9 * s + 0.4, 1.4 * s, 34, name + '_PALM')

# ------------------------------------------------------------- floor, carpet, shell
CUR[0] = '01_HALL_SHELL'
quad('Marble_Light', [(-W, 0, 0), (W, 0, 0), (W, D, 0), (-W, D, 0)], ((0, 0), (8, 0), (8, 8 * D / (2 * W)), (0, 8 * D / (2 * W))), 'FLOOR_MARBLE')
CUR[0] = '02_PRAYER_CARPET'
quad('Carpet', [(-W + 2, 2, 0.03), (W - 2, 2, 0.03), (W - 2, 34, 0.03), (-W + 2, 34, 0.03)], ((0, 0), ((2 * W - 4) / 12, 0), ((2 * W - 4) / 12, 8), (0, 8)), 'PRAYER_CARPET_SAFF_ROWS')
box('Gold', -W + 1.9, W - 1.9, 1.9, 2.0, 0, 0.05, 'CARPET_EDGE'); box('Gold', -W + 1.9, W - 1.9, 34.0, 34.1, 0, 0.05, 'CARPET_EDGE')
CUR[0] = '01_HALL_SHELL'
box('Marble_White', -W, W, -0.4, 0, 0, H, 'WALL_ENTRANCE'); box('Marble_White', -W, W, D, D + 0.4, 0, H, 'WALL_QIBLA')
box('Marble_Green', -W, W, D - 0.05, D, 0, 0.6, 'QIBLA_SKIRTING')
# ceiling with a round opening for the drum
N = 96; ring = []; sq = []
for k in range(N):
    a = 2 * math.pi * k / N; ca, sa = math.cos(a), math.sin(a)
    t = min(W / abs(ca) if abs(ca) > 1e-6 else 1e9, (D / 2) / abs(sa) if abs(sa) > 1e-6 else 1e9)
    ring.append((CX + R * ca, CY + R * sa, H)); sq.append((CX + t * ca, CY + t * sa, H))
for k in range(N):
    j = (k + 1) % N; quad('Ceiling', [sq[k], sq[j], ring[j], ring[k]], [(0, 0)] * 4, 'CEILING_AROUND_DOME')
torus('Gold', CX, CY, H - 0.1, R + 0.15, 0.18, 'DOME_OPENING_GOLD_RING'); torus('Gold_Glow', CX, CY, H - 0.35, R + 0.25, 0.1, 'DOME_OPENING_LED_RING')
for (x0, x1, y0, y1) in [(-W, W, 0, 1.2), (-W, W, D - 1.2, D), (-W, -W + 1.2, 0, D), (W - 1.2, W, 0, D)]: box('Marble_White', x0, x1, y0, y1, H - 1.4, H, 'CEILING_CORNICE')
for (x0, x1, y0, y1) in [(-W + 1.2, W - 1.2, 1.2, 1.35), (-W + 1.2, W - 1.2, D - 1.35, D - 1.2), (-W + 1.2, -W + 1.35, 1.2, D - 1.2), (W - 1.35, W - 1.2, 1.2, D - 1.2)]:
    box('Cove', x0, x1, y0, y1, H - 1.4, H - 1.3, 'CORNICE_COVE_LIGHT')
for x in (-24, -20, 20, 24):
    for y in range(4, int(D), 6): cyl('Panel_Light', x, y, H - 0.05, H, 0.3, 12, 'DOWNLIGHT')

# ------------------------------------------------------------- drum, dome, chandelier
CUR[0] = '03_DRUM_AND_DOME'
def band(m, r, z0, z1, rep, name, n=96):
    fl = -1 if m == 'Calli_Band' else 1                # seen from inside, u must decrease with the angle to read correctly
    for k in range(n):
        a0 = 2 * math.pi * k / n; a1 = 2 * math.pi * (k + 1) / n
        p = lambda a, z: (CX + r * math.cos(a), CY + r * math.sin(a), z)
        quad(m, [p(a0, z0), p(a1, z0), p(a1, z1), p(a0, z1)], ((fl * rep * k / n, 0), (fl * rep * (k + 1) / n, 0), (fl * rep * (k + 1) / n, 1), (fl * rep * k / n, 1)), name)
band('Marble_White', R, H, ZD, 1, 'DRUM_WALL')
band('Calli_Band', R - 0.08, ZD - 2.0, ZD - 0.4, 3, 'DRUM_CALLIGRAPHY_BAND')
band('Calli_Band', R - 0.08, H + 0.2, H + 1.4, 4, 'DRUM_LOWER_CALLIGRAPHY_BAND')
for z in (ZD - 2.1, ZD - 0.3, H + 1.5): torus('Gold', CX, CY, z, R - 0.1, 0.08, 'DRUM_GOLD_MOULDING')
torus('Marble_White', CX, CY, ZD, R - 0.3, 0.45, 'DOME_SPRING_CORNICE'); torus('Gold_Glow', CX, CY, ZD - 0.25, R - 0.6, 0.12, 'DOME_SPRING_LED')
NW = 24
for k in range(NW):
    a = 2 * math.pi * (k + 0.5) / NW; ca, sa = math.cos(a), math.sin(a); r = R - 0.12; w = 2.0
    pts = ogee(w, H + 2.0, ZD - 2.6, 10)
    P = [(CX + r * ca - u * sa, CY + r * sa + u * ca, v) for (u, v) in pts]
    quad('Stained_Glass', P, [((u + w / 2) / w, (v - H - 2.0) / (ZD - 4.6 - H)) for (u, v) in pts], 'DRUM_STAINED_GLASS_WINDOW')
    r2 = R - 0.2; tube('Gold', [(CX + r2 * ca - u * sa, CY + r2 * sa + u * ca, v) for (u, v) in pts[2:] + pts[:1]] , 0.06, 'DRUM_WINDOW_GOLD_FRAME')
    b = 2 * math.pi * k / NW; cb, sb = math.cos(b), math.sin(b)
    box('Gold_Glow', CX + (R - 0.3) * cb - 0.05, CX + (R - 0.3) * cb + 0.05, CY + (R - 0.3) * sb - 0.05, CY + (R - 0.3) * sb + 0.05, H + 1.6, ZD - 2.2, 'DRUM_PILASTER_LIGHT')
# dome shell (upper hemisphere) with planar top-down UVs
me = bpy.data.meshes.new('DOME'); bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=R - 0.3)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
uvl = bm.loops.layers.uv.new('UVMap')
for f in bm.faces:
    for l in f.loops: l[uvl].uv = (0.5 + l.vert.co.x / (2 * R), 0.5 + l.vert.co.y / (2 * R))
bm.to_mesh(me); bm.free()
dome = bpy.data.objects.new('DOME_INTERIOR_GREEN_GOLD', me); dome.data.materials.append(M['Dome_Inner'])
dome.location = (CX, CY, ZD); dome.scale = (1, 1, 0.82); link(dome)
for p in dome.data.polygons: p.use_smooth = True
DZ = (R - 0.3) * 0.82
for k in range(32):                                                    # gold ribs
    a = 2 * math.pi * k / 32
    pts = [(CX + (R - 0.45) * math.cos(t) * math.cos(a), CY + (R - 0.45) * math.cos(t) * math.sin(a), ZD + (R - 0.45) * 0.82 * math.sin(t)) for t in [math.radians(d) for d in range(0, 80, 5)]]
    tube('Gold', pts, 0.07, 'DOME_GOLD_RIB')
# tiered ring chandelier
CUR[0] = '04_CHANDELIER'
TOP = ZD + DZ - 0.5
cyl('Gold', CX, CY, TOP - 0.6, TOP, 0.22, 16, 'CHANDELIER_CANOPY')
RINGS = [(6.2, 21.0), (4.9, 17.4), (3.7, 14.6), (2.5, 12.4), (1.4, 11.0)]
for i, (rr, z) in enumerate(RINGS):
    hb = 0.95 - i * 0.1
    band('Gold_Lattice', rr, z - hb / 2, z + hb / 2, max(2, int(rr * 3)), f'CHANDELIER_RING_{i + 1}_LATTICE', 64)
    for zz in (z - hb / 2, z + hb / 2): torus('Gold', CX, CY, zz, rr, 0.09, f'CHANDELIER_RING_{i + 1}_GOLD')
    torus('Gold_Glow', CX, CY, z - hb / 2 - 0.08, rr - 0.08, 0.07, f'CHANDELIER_RING_{i + 1}_LED')
    for k in range(8):
        a = 2 * math.pi * k / 8; tube('Steel', [(CX + rr * math.cos(a), CY + rr * math.sin(a), z + hb / 2), (CX + 0.3 * math.cos(a), CY + 0.3 * math.sin(a), TOP - 0.6)], 0.018, 'CHANDELIER_CABLE')
for i, (rr, z) in enumerate(RINGS):
    hb = 0.95 - i * 0.1; nd = int(rr * 9)
    for k in range(nd):
        a = 2 * math.pi * (k + 0.5 * (i % 2)) / nd; lo = (k % 3) * 0.22
        crystal(CX + (rr - 0.05) * math.cos(a), CY + (rr - 0.05) * math.sin(a), z - hb / 2 - 0.42 - lo, 0.1 if k % 3 else 0.13, 'CHANDELIER_CRYSTAL')
for k in range(12):
    a = 2 * math.pi * k / 12; crystal(CX + 0.6 * math.cos(a), CY + 0.6 * math.sin(a), 9.9 - (k % 2) * 0.35, 0.12, 'CHANDELIER_CRYSTAL')
cyl('Gold', CX, CY, 9.8, 10.6, 0.35, 16, 'CHANDELIER_FINIAL'); sphere('Gold_Glow', CX, CY, 9.6, 0.3, 'CHANDELIER_DROP')

# ------------------------------------------------------------- piers and big arches around the dome square
CUR[0] = '05_PIERS_AND_ARCHES'
PX, PY0, PY1 = 16.5, 4.0, 36.0
for sx in (-1, 1):
    for py in (PY0, PY1):
        x = sx * PX
        box('Marble_White', x - 1.4, x + 1.4, py - 1.4, py + 1.4, 0, H, 'PIER_WHITE_MARBLE')
        box('Marble_Green', x - 1.5, x + 1.5, py - 1.5, py + 1.5, 0, 2.2, 'PIER_GREEN_BASE'); box('Gold', x - 1.52, x + 1.52, py - 1.52, py + 1.52, 2.2, 2.35, 'PIER_GOLD_BAND')
        box('Gold', x - 1.55, x + 1.55, py - 1.55, py + 1.55, 17.6, 18.0, 'PIER_GOLD_CAPITAL')
        for (fx, fy, ax) in [(x, py - 1.42, 'y'), (x - sx * 1.42, py, 'x')]:
            if ax == 'y': yplane('Arabesque', x - 0.6, x + 0.6, 3.2, 16.4, fy, 'PIER_ARABESQUE_INLAY')
            else: quad('Arabesque', [(fx, py + 0.6, 3.2), (fx, py - 0.6, 3.2), (fx, py - 0.6, 16.4), (fx, py + 0.6, 16.4)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'PIER_ARABESQUE_INLAY')
        box('Lantern_Glow', x - 0.35 + (-sx * 1.6 if False else 0), x + 0.35, py - 1.9, py - 1.5, 10.0, 11.4, 'PIER_LANTERN') if py == PY0 else None
arch_frame(('y', PY0 - 1.45), 0, 2 * PX - 2.8, 24.6, H, name='ARCH_FRONT', spring=17.6, lattice=True)
arch_frame(('y', PY1 - 1.45), 0, 2 * PX - 2.8, 24.6, H, name='ARCH_QIBLA', spring=17.6, lattice=True)
for sx in (-1, 1): arch_frame(('x', sx * (PX - 1.45)), CY, PY1 - PY0 - 2.8, 24.6, H, name='ARCH_SIDE', spring=17.6, lattice=True)

# ------------------------------------------------------------- side walls: tall arched windows
CUR[0] = '06_WINDOWS'
for sx in (-1, 1):
    x = sx * W
    quad('Outside', [(x + sx * 6, 0, -1), (x + sx * 6, D, -1), (x + sx * 6, D, H + 6), (x + sx * 6, 0, H + 6)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'CAMPUS_VIEW_BACKDROP')
    ys = [5.0, 13.0, 20.0, 27.0, 35.0]; ww = 5.2
    edges = [0.0] + [v for y in ys for v in (y - ww / 2, y + ww / 2)] + [D]
    for k in range(0, len(edges), 2): box('Marble_White', x - 0.2 * sx - 0.4, x - 0.2 * sx + 0.4, edges[k], edges[k + 1], 0, H, 'SIDE_WALL_PIER')
    for y in ys:
        box('Marble_White', x - 0.6, x + 0.6, y - ww / 2, y + ww / 2, 0, 1.0, 'WINDOW_SILL_WALL')
        arch_frame(('x', x - sx * 0.05), y, ww, 18.0, H, name='SIDE_WINDOW')
        rh, lh = ogee_halves(ww, 1.0, 18.0)
        tube('Mullion', [(x, y + u, v) for (u, v) in [(ww / 2, 1.0)] + rh + lh + [(-ww / 2, 1.0)]], 0.1, 'WINDOW_FRAME')
        for u in (-ww / 6, ww / 6): tube('Mullion', [(x, y + u, 1.0), (x, y + u, 15.0)], 0.06, 'WINDOW_MULLION')
        for z in (5.5, 10.5): tube('Mullion', [(x, y - ww / 2, z), (x, y + ww / 2, z)], 0.06, 'WINDOW_TRANSOM')
        tube('Gold', [(x, y + u * 0.6, v * 0.97 + 0.4) for (u, v) in rh[4:] + lh[:-4]], 0.05, 'WINDOW_GOLD_TRACERY')
    for y in (9.0, 31.0): box('Lantern_Glow', x - sx * 0.6 - 0.3, x - sx * 0.6 + 0.3, y - 0.3, y + 0.3, 9.5, 11.0, 'WALL_LANTERN'); box('Gold', x - sx * 0.6 - 0.35, x - sx * 0.6 + 0.35, y - 0.35, y + 0.35, 11.0, 11.3, 'WALL_LANTERN_CAP')

# ------------------------------------------------------------- qibla wall: mihrab, panels, minbar
CUR[0] = '07_MIHRAB_AND_QIBLA_WALL'
YQ = D - 0.02
# central gold-lattice field with arch top
pts = ogee(11.0, 0, 21.0, 16)
quad('Gold_Lattice', [(u, YQ - 0.05, v) for (u, v) in pts], [((u + 5.5) / 3.0, v / 3.0) for (u, v) in pts], 'MIHRAB_GOLD_LATTICE_FIELD')
tube('Gold_Glow', [(u, YQ - 0.12, v) for (u, v) in pts[2:] + pts[:2]], 0.09, 'MIHRAB_OUTER_GLOW')
yplane('Allah_Panel', -2.2, 2.2, 13.2, 17.4, YQ - 0.2, 'MIHRAB_ALLAH_MEDALLION'); box('Gold', -2.35, 2.35, YQ - 0.18, YQ - 0.1, 13.05, 17.55, 'MIHRAB_MEDALLION_FRAME')
# recessed niche
NW_, NT, ND = 5.6, 11.0, -0.09
npts = ogee(NW_, 0, NT, 16)
for (u, v) in [(0, 0)]: pass
quad('P7Mihrab', [(u, YQ + ND, v) for (u, v) in npts], [((u + NW_ / 2) / NW_, v / NT) for (u, v) in npts], 'MIHRAB_NICHE_BACK')
dpts = ogee(3.0, 0.05, 7.6, 12)
quad('Gold_Lattice', [(u, YQ + ND - 0.05, v) for (u, v) in dpts], [((u + 1.5) / 1.5, v / 1.5) for (u, v) in dpts], 'MIHRAB_LATTICE_DOOR')
tube('Gold', [(u, YQ + ND - 0.1, v) for (u, v) in dpts[2:] + dpts[:2]], 0.07, 'MIHRAB_DOOR_FRAME')
light_m = None
for k in (range(len(npts) - 1) if ND > 0 else []):
    a, b = npts[k], npts[k + 1]
    if k == 0: continue
    quad('Marble_White', [(a[0], YQ - 0.1, a[1]), (b[0], YQ - 0.1, b[1]), (b[0], YQ + ND, b[1]), (a[0], YQ + ND, a[1])], [(0, 0)] * 4, 'MIHRAB_NICHE_SOFFIT')
if ND > 0: quad('Marble_White', [(npts[-1][0], YQ - 0.1, npts[-1][1]), (npts[0][0], YQ - 0.1, 0), (npts[0][0], YQ + ND, 0), (npts[-1][0], YQ + ND, npts[-1][1])], [(0, 0)] * 4, 'MIHRAB_NICHE_SIDE')
if ND > 0: quad('Marble_Light', [(-NW_ / 2, YQ - 0.1, 0.02), (NW_ / 2, YQ - 0.1, 0.02), (NW_ / 2, YQ + ND, 0.02), (-NW_ / 2, YQ + ND, 0.02)], [(0, 0)] * 4, 'MIHRAB_NICHE_FLOOR')
tube('Gold_Glow', [(u, YQ - 0.18, v) for (u, v) in npts[2:] + npts[:2]], 0.08, 'MIHRAB_NICHE_GLOW')
light_pts = []
# flanking arabesque + lattice strips
for sx in (-1, 1):
    for (xc, wpan, m) in [(sx * 7.2, 2.6, 'Arabesque'), (sx * 10.3, 2.8, 'Gold_Lattice')]:
        yplane(m, xc - wpan / 2, xc + wpan / 2, 0.6, 19.5, YQ - 0.06, 'QIBLA_PANEL_' + m.upper())
        box('Gold_Glow', xc - wpan / 2 - 0.12, xc - wpan / 2 - 0.04, YQ - 0.1, YQ - 0.04, 0.6, 19.5, 'QIBLA_PANEL_GLOW'); box('Gold_Glow', xc + wpan / 2 + 0.04, xc + wpan / 2 + 0.12, YQ - 0.1, YQ - 0.04, 0.6, 19.5, 'QIBLA_PANEL_GLOW')
    # big green arched panels: ILMA mosque (left) and Muhammad (right)
    xc = sx * 21.0; pw = 7.0; pz0, pz1 = 5.5, 17.5
    pp = ogee(pw, pz0, pz1, 16)
    quad('ILMA_Mosque_Panel' if sx < 0 else 'Muhammad_Panel', [(xc + u, YQ - 0.08, v) for (u, v) in pp], [((u + pw / 2) / pw, (v - pz0) / (pz1 - pz0) * 1.0) for (u, v) in pp], 'PANEL_ILMA_MOSQUE' if sx < 0 else 'PANEL_MUHAMMAD')
    tube('Gold', [(xc + u, YQ - 0.14, v) for (u, v) in pp[2:] + pp[:2]], 0.1, 'PANEL_GOLD_FRAME')
    pa = ogee(pw + 2.4, 0, pz1 + 2.5, 16)
    tube('Gold_Glow', [(xc + u, YQ - 0.1, v) for (u, v) in pa[2:]], 0.06, 'PANEL_ARCH_GLOW')
    # low Quran shelves under the panels
    box('Walnut', xc - 3.2, xc + 3.2, YQ - 0.4, YQ, 0, 2.6, 'QURAN_SHELF_CABINET'); box('Walnut', xc - 3.2, xc + 3.2, YQ - 1.3, YQ, 2.45, 2.6, 'QURAN_SHELF_TOP'); box('Walnut', xc - 3.2, xc + 3.2, YQ - 1.3, YQ, 1.33, 1.43, 'QURAN_SHELF_MID')
    for ex in (xc - 3.2, xc + 3.1): box('Walnut', ex, ex + 0.1, YQ - 1.3, YQ, 0, 2.6, 'QURAN_SHELF_SIDE')
    box('Walnut', xc - 3.2, xc + 3.2, YQ - 1.3, YQ, 0, 0.25, 'QURAN_SHELF_PLINTH')
    for (gx0, gx1, gz0, gz1) in [(xc - 3.22, xc + 3.22, 2.5, 2.62), (xc - 3.22, xc + 3.22, 0.18, 0.28), (xc - 3.22, xc - 3.1, 0.18, 2.62), (xc + 3.1, xc + 3.22, 0.18, 2.62), (xc - 3.22, xc + 3.22, 1.33, 1.43)]:
        box('Gold', gx0, gx1, YQ - 1.34, YQ - 1.28, gz0, gz1, 'QURAN_SHELF_GOLD_EDGE')
    for zz in (0.3, 1.45):
        x = xc - 3.0
        while x < xc + 2.9: box(random.choice(('Book_Green', 'Book_Green', 'Mushaf_Maroon', 'Mushaf_Navy', 'Mushaf_Tan')), x, x + 0.22, YQ - 1.1, YQ - 0.4, zz, zz + random.uniform(0.8, 0.95), 'QURAN'); box('Gold', x, x + 0.22, YQ - 1.11, YQ - 1.1, zz + 0.3, zz + 0.6, 'QURAN_GOLD_SPINE'); x += 0.26
    box('Cove', xc - 3.1, xc + 3.1, YQ - 1.3, YQ - 1.2, 2.45, 2.55, 'QURAN_SHELF_LIGHT')
    for px in (sx * 13.2, sx * 26.0): plant_pot(px, YQ - 1.6, 1.05, 'QIBLA_PLANT')
    for lx in (sx * 14.6, sx * 27.0):
        box('Gold', lx - 0.4, lx + 0.4, YQ - 0.7, YQ - 0.2, 8.6, 8.8, 'WALL_SCONCE_BASE'); box('Lantern_Glow', lx - 0.32, lx + 0.32, YQ - 0.65, YQ - 0.25, 8.8, 10.8, 'WALL_SCONCE_LANTERN')
        box('Gold', lx - 0.4, lx + 0.4, YQ - 0.7, YQ - 0.2, 10.8, 11.0, 'WALL_SCONCE_CAP')
# minbar (wood, right of the mihrab)
CUR[0] = '08_MINBAR'
MX = 8.8; ytop = D - 1.6; steps = 9; rise = 0.62; run = 0.8
for k in range(steps):
    y1 = ytop - k * run; box('Walnut', MX - 1.2, MX + 1.2, y1 - run, y1, 0, (steps - k) * rise, 'MINBAR_STEP'); box('Gold', MX - 1.21, MX + 1.21, y1 - run - 0.01, y1 - run + 0.04, (steps - k) * rise - 0.06, (steps - k) * rise, 'MINBAR_STEP_GOLD_NOSING')
for sx in (-1, 1):
    xx = MX + sx * 1.25
    quad('Walnut', [(xx, ytop - steps * run, 0), (xx, ytop, 0), (xx, ytop, steps * rise + 3.2), (xx, ytop - steps * run, 3.0)], [(0, 0)] * 4, 'MINBAR_SIDE_PANEL')
    tube('Gold', [(xx, ytop - steps * run, 3.0), (xx, ytop, steps * rise + 3.2)], 0.06, 'MINBAR_HANDRAIL_GOLD')
    xo = xx + sx * 0.03; y0m = ytop - steps * run
    tri = [(xo, y0m + 1.2, 0.5), (xo, ytop - 0.4, 0.5), (xo, ytop - 0.4, steps * rise - 0.4)]
    quad('Gold_Lattice', tri, [(0, 0), (2, 0), (2, 2)], 'MINBAR_GOLD_LATTICE_PANEL')
    tube('Gold', tri + tri[:1], 0.05, 'MINBAR_PANEL_FRAME')
    box('Walnut', xx - 0.15, xx + 0.15, ytop - 0.3, ytop + 0.1, steps * rise, steps * rise + 5.2, 'MINBAR_CANOPY_POST')
box('Walnut', MX - 1.4, MX + 1.4, ytop - steps * run - 0.4, ytop - steps * run, 0, 4.8, 'MINBAR_GATE_FRAME')
box('Walnut', MX - 1.45, MX + 1.45, ytop - 1.2, ytop + 0.2, steps * rise + 5.2, steps * rise + 5.6, 'MINBAR_CANOPY_ROOF')
sphere('Green_Deep', MX, ytop - 0.5, steps * rise + 5.6, 0.95, 'MINBAR_DOME', 1, 1, 1.25); cyl('Gold', MX, ytop - 0.5, steps * rise + 6.7, steps * rise + 7.5, 0.05, 8, 'MINBAR_FINIAL')
# entrance wall doors
CUR[0] = '09_ENTRANCE'
for xc in (-10, 0, 10):
    pp = ogee(5.0, 0, 11.0, 12)
    quad('Glass', [(xc + u, 0.05, v) for (u, v) in pp], [(0, 0)] * len(pp), 'ENTRANCE_GLASS_DOOR')
    tube('Gold', [(xc + u, 0.1, v) for (u, v) in pp[2:] + pp[:2]], 0.08, 'ENTRANCE_DOOR_FRAME')

# ------------------------------------------------------------- lights
CUR[0] = '10_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for x in (-23, -12, 12, 23):
    for y in (6, 20, 34): light('AREA', (x, y, H - 1.0), 380, (1.0, 0.86, 0.66), 4.0)
for (rr, z) in RINGS: light('POINT', (CX, CY, z - 0.4), 900 * rr / 6, (1.0, 0.74, 0.40), rr * 0.6)
light('POINT', (CX, CY, ZD + 6), 2200, (1.0, 0.8, 0.5), 6)
light('AREA', (0, D - 3, 1.0), 700, (1.0, 0.76, 0.4), 10, (math.radians(-60), 0, 0))
for sx in (-1, 1): light('AREA', (sx * (W + 3), CY, 10), 5000, (1.0, 0.9, 0.78), 30, (0, math.radians(90 * sx), 0))
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.9, 0.8, 0.65, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4

# ------------------------------------------------------------- grand scale: the hall, arches, windows and dome grow by S;
# furniture and fittings (minbar, Qur'an shelves, plants, lanterns) keep human size and only move with the room
S = float(os.environ.get('ILMA_MOSQUE_S', '3.6'))
from mathutils import Matrix
HUMAN = ('MINBAR', 'QURAN', 'QIBLA_PLANT', 'WALL_SCONCE', 'WALL_LANTERN', 'PIER_LANTERN')
_anch = [(MX, D - 5.0)] + [(sx * 21.0, D) for sx in (-1, 1)] + [(sx * px, D - 1.6) for sx in (-1, 1) for px in (13.2, 26.0)] + \
        [(sx * lx, D - 0.45) for sx in (-1, 1) for lx in (14.6, 27.0)] + [(sx * (W - 0.6), y) for sx in (-1, 1) for y in (9.0, 31.0)] + [(sx * PX, PY0 - 1.7) for sx in (-1, 1)]
Ms = Matrix.Diagonal((S, S, S, 1.0))
for ob in list(bpy.data.objects):
    if ob.type in ('MESH', 'CURVE'):
        if ob.data.users > 1: ob.data = ob.data.copy()
        ob.data.transform(ob.matrix_basis); ob.matrix_basis = Matrix.Identity(4)
        if ob.name.startswith(HUMAN):
            vs = [v.co for v in ob.data.vertices] if ob.type == 'MESH' else [p.co.xyz for sp in ob.data.splines for p in (list(sp.points) + list(sp.bezier_points))]
            cx_ = sum(v.x for v in vs) / max(1, len(vs)); cy_ = sum(v.y for v in vs) / max(1, len(vs))
            ax_, ay_ = min(_anch, key=lambda a: (a[0] - cx_) ** 2 + (a[1] - cy_) ** 2)
            ob.data.transform(Matrix.Translation(((S - 1) * ax_, (S - 1) * ay_, 0)))
        else:
            ob.data.transform(Ms)
            if ob.type == 'MESH' and ob.name.startswith(('FLOOR_MARBLE', 'PRAYER_CARPET')):
                for uvl in ob.data.uv_layers:
                    for d_ in uvl.data: d_.uv = (d_.uv[0] * S, d_.uv[1] * S)
            if ob.type == 'CURVE':
                ob.data.bevel_depth *= 1.25                 # trims a little bolder on the grander arches
        if ob.type == 'MESH': ob.data.update()
    elif ob.type == 'LIGHT':
        ob.location = ob.location * S
        if ob.data.type == 'AREA': ob.data.size *= S; ob.data.energy *= S * S
        else: ob.data.energy *= S * S; ob.data.shadow_soft_size *= S
W, D, H, CX, CY, R, ZD = W * S, D * S, H * S, CX * S, CY * S, R * S, ZD * S

CUR[0] = '12_QURAN_REHALS'
imat('P7Quran', T('p7_quran_open.png'), 0.25, 0.6); imat('P7Cover', T('p7_mushaf_cover.png'), 0, 0.45)
def rehal(rx, ry, name='REHAL'):
    for sg in (-1, 1):
        b = box('Walnut', rx - 0.55, rx + 0.55, ry - 0.03, ry + 0.03, 0.0, 1.55, name + '_BOARD'); b.rotation_euler = (math.radians(sg * 34), 0, 0); b.location = (rx, ry, 0.62)
    quad('P7Cover', [(rx - 0.72, ry - 0.42, 0.93), (rx + 0.72, ry - 0.42, 0.93), (rx + 0.72, ry + 0.36, 1.53), (rx - 0.72, ry + 0.36, 1.53)], ((0, 0), (1, 0), (1, 1), (0, 1)), name + '_MUSHAF_COVER')
    quad('P7Quran', [(rx - 0.66, ry - 0.4, 0.965), (rx + 0.66, ry - 0.4, 0.965), (rx + 0.66, ry + 0.33, 1.53), (rx - 0.66, ry + 0.33, 1.53)], ((0, 0), (1, 0), (1, 1), (0, 1)), name + '_OPEN_MUSHAF')
    box('Green_Deep', rx - 0.75, rx + 0.75, ry - 2.2, ry - 0.9, 0.0, 0.28, name + '_FLOOR_CUSHION'); box('Gold', rx - 0.76, rx + 0.76, ry - 2.21, ry - 0.89, 0.26, 0.29, name + '_CUSHION_PIPING')
REHALS = [(sx * xc, 139.2) for sx in (-1, 1) for xc in (73.0, 78.2)]
for (rx, ry) in REHALS: rehal(rx, ry)

CUR[0] = '13_WUDU_AREA'
imat('P7Wudu', T('p7_wudu_tiles.png'), 0, 0.12); imat('P7WuduSign', T('p7_wudu_sign.png'), 0.7, 0.3)
mat('Water', (0.55, 0.78, 0.85), 0.02, 0, (0.4, 0.7, 0.8), 0.4, 0.55); mat('Towel', (0.95, 0.95, 0.92), 0.95)
WX0, WX1 = -92.0, -66.0
quad('P7Wudu', [(WX1, 0.03, 0), (WX0, 0.03, 0), (WX0, 0.03, 8.5), (WX1, 0.03, 8.5)], ((0, 0), ((WX1 - WX0) / 4, 0), ((WX1 - WX0) / 4, 8.5 / 4), (0, 8.5 / 4)), 'WUDU_TILE_WALL')
box('Gold', WX0, WX1, 0, 0.1, 8.5, 8.7, 'WUDU_TILE_GOLD_EDGE')
for (x0, x1) in [(WX0 - 0.6, WX0), (WX1, WX1 + 0.6)]: box('Marble_White', x0, x1, 0, 6.0, 0, 9.0, 'WUDU_MARBLE_SCREEN'); box('Gold', x0 - 0.02, x1 + 0.02, 5.9, 6.02, 0, 9.0, 'WUDU_SCREEN_GOLD_EDGE')
box('Marble_Green', WX0 + 0.4, WX1 - 0.4, 0.03, 1.65, 0, 0.9, 'WUDU_TROUGH_BASE'); box('Marble_White', WX0 + 0.4, WX1 - 0.4, 1.6, 1.85, 0, 1.25, 'WUDU_TROUGH_LIP')
quad('Water', [(WX0 + 0.45, 0.1, 1.05), (WX1 - 0.45, 0.1, 1.05), (WX1 - 0.45, 1.6, 1.05), (WX0 + 0.45, 1.6, 1.05)], [(0, 0)] * 4, 'WUDU_WATER')
box('Steel', WX0 + 0.4, WX1 - 0.4, 2.0, 2.25, 0, 0.02, 'WUDU_DRAIN_GRATE')
tube('Steel', [(WX0 + 0.6, 0.2, 4.3), (WX1 - 0.6, 0.2, 4.3)], 0.05, 'WUDU_TOWEL_RAIL')
for i in range(8):
    x = WX0 + 2.5 + i * 3.0
    tube('Steel', [(x, 0.03, 2.85), (x, 0.55, 2.85), (x, 0.62, 2.55)], 0.06, 'WUDU_TAP'); box('Steel', x - 0.18, x + 0.18, 0.2, 0.32, 2.98, 3.06, 'WUDU_TAP_HANDLE')
    if i in (1, 4, 6): tube('Water', [(x, 0.62, 2.5), (x, 0.62, 1.06)], 0.035, 'WUDU_WATER_STREAM')
    cyl('Marble_White', x, 2.8, 0, 1.2, 0.38, 20, 'WUDU_STOOL'); cyl('Green_Deep', x, 2.8, 1.2, 1.3, 0.4, 20, 'WUDU_STOOL_TOP')
    if i % 2 == 0: box('Towel', x - 0.5, x + 0.5, 0.12, 0.3, 3.3, 4.35, 'WUDU_TOWEL')
quad('P7WuduSign', [(-74.0, 0.12, 9.4), (-84.0, 0.12, 9.4), (-84.0, 0.12, 12.4), (-74.0, 0.12, 12.4)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'WUDU_SIGN')
box('Gold', -84.2, -73.8, 0, 0.1, 9.2, 12.6, 'WUDU_SIGN_FRAME'); box('Cove', WX0 + 0.5, WX1 - 0.5, 0.1, 0.25, 8.3, 8.42, 'WUDU_LED_STRIP')
light('AREA', (-79, 3.5, 11), 900, (1.0, 0.9, 0.75), 8, (0, 0, 0))

CUR[0] = '11_CAMERAS'
camdefs = {'front': ((0, 1.2, 5.6), (0, 40, 22.0), 92), 'dome': ((0, 7, 4.0), (0, 23, 40), 96),
           'side': ((-21, 5, 6.5), (8, 33, 12.0), 84), 'mihrab': ((0, 18, 6.0), (0, 40, 9.5), 78)}
camdefs = {k: ((e[0] * S, e[1] * S, e[2] if k != 'dome' else e[2]), (t[0] * S, t[1] * S, t[2] * S), f) for k, (e, t, f) in camdefs.items()}
camdefs['wudu'] = ((-79, 16, 6.5), (-79, 0, 4.0), 70); camdefs['rehal'] = ((-75.6, 133.5, 5.0), (-75.6, 143, 1.5), 60)
camobs = {}
for nm, (e, t, f) in camdefs.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 800
    ob = bpy.data.objects.new('CAMERA_MOSQUE_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['front' if CAM == 'all' else CAM]
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -1.7
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'ILMA_MOSQUE.blend'), compress=True)
for nm in (list(camdefs) if CAM == 'all' else [CAM]):
    scene.camera = camobs[nm]
    scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'mosque_{nm}.png')
    bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
