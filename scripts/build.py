"""ILMA Global Academy - main building, Blender scene (units: 1 BU = 1 ft).
Run:  python build.py [out.png] [samples] [cam]   (cam: front | low)
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'render.png')
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 96
CAM = sys.argv[3] if len(sys.argv) > 3 else 'front'
BLEND_NAME = os.environ.get('ILMA_BLEND', 'ILMA_GLOBAL_ACADEMY_PART_02.blend')
RES = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1600, 900)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------------------------------------------------------------- materials
MATS = {}
def principled(name, base, rough=0.5, metal=0.0, emit=None, estr=0.0, alpha=1.0, trans=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = estr
    if trans:
        b.inputs['Transmission Weight'].default_value = trans
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    MATS[name] = m
    return m

principled('Stone_White', (0.86, 0.82, 0.74), 0.42)
principled('Stone_Cream', (0.84, 0.76, 0.62), 0.48)
principled('Gold_Trim', (1.0, 0.71, 0.29), 0.18, 1.0, emit=(1.0, 0.7, 0.35), estr=0.12)
principled('Islamic_Green', (0.012, 0.16, 0.08), 0.35, coat=0.4)
principled('Dome_Green', (0.015, 0.36, 0.17), 0.05, 0.0, trans=0.45, coat=1.0)
principled('Interior_Warm', (0.06, 0.03, 0.01), 0.15, emit=(1.0, 0.55, 0.18), estr=3.4, coat=1.0)
principled('Interior_Warm_Dim', (0.05, 0.03, 0.01), 0.15, emit=(1.0, 0.5, 0.16), estr=2.0, coat=1.0)
principled('Entrance_Glass', (0.06, 0.035, 0.01), 0.1, emit=(1.0, 0.50, 0.15), estr=2.4, coat=1.0)
principled('Door_Light', (1.0, 0.95, 0.85), 0.3, emit=(1.0, 0.88, 0.66), estr=10.0)
principled('Letter_Cream', (0.98, 0.95, 0.86), 0.35, emit=(1.0, 0.95, 0.85), estr=1.6)
principled('Letter_Gold', (1.0, 0.75, 0.32), 0.2, 1.0, emit=(1.0, 0.72, 0.3), estr=0.8)
principled('Light_Strip', (1.0, 0.93, 0.8), 0.3, emit=(1.0, 0.84, 0.58), estr=9.0)
principled('Mullion_Dark', (0.6, 0.42, 0.15), 0.3, 1.0)
principled('Glass_Rail', (0.10, 0.38, 0.24), 0.05, alpha=0.42)
principled('Solar_Panel', (0.02, 0.04, 0.12), 0.12, 0.6)
principled('Steel_Grey', (0.4, 0.42, 0.45), 0.4, 0.8)
principled('Flood_Light', (1, 1, 1), 0.3, emit=(1.0, 0.97, 0.9), estr=60.0)
principled('Lawn', (0.06, 0.30, 0.03), 0.8)
principled('Paving', (0.62, 0.52, 0.45), 0.5)
principled('Water', (0.05, 0.25, 0.4), 0.05, emit=(0.25, 0.65, 1.0), estr=2.5)
principled('Palm_Trunk', (0.25, 0.17, 0.1), 0.8)
principled('Palm_Leaf', (0.03, 0.18, 0.04), 0.6)
principled('Tree_Dark', (0.045, 0.19, 0.05), 0.75)
principled('Garden_Light', (1, 0.9, 0.7), 0.3, emit=(1.0, 0.8, 0.5), estr=25.0)

def image_mat(name, path, estr=1.2):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = estr
    b.inputs['Roughness'].default_value = 0.4
    MATS[name] = m
    return m

TEX = os.path.join(HERE, 'tex')
ZS = float(os.environ.get('ILMA_ZS', '1.0'))
ROOMS = [] if os.environ.get('ILMA_ROOMS', '0') == '0' else ['Room_class', 'Room_library', 'Room_office', 'Room_lounge']; ROOMC = [0]
ROOM_PICK = ['Room_class', 'Room_class', 'Room_library', 'Room_class', 'Room_office', 'Room_class', 'Room_lounge'] if ROOMS else []
for _rk in ROOMS:
    image_mat(_rk, os.path.join(TEX, 'room_' + _rk[5:] + '.png'), 1.5 if _rk == 'Room_class' else 3.2); image_mat(_rk + '_Dim', os.path.join(TEX, 'room_' + _rk[5:] + '.png'), 1.0 if _rk == 'Room_class' else 2.0)
image_mat('Sign_ILMA', os.path.join(TEX, 'sign_z.png' if ZS < 1 else 'sign_blank_wide.png'), 1.4)
image_mat('Banner_W', os.path.join(TEX, 'banner_z_w.png' if ZS < 1 else 'banner_wide_w.png'), 1.3)
image_mat('Lattice', os.path.join(TEX, 'lattice.png'), 1.1)
image_mat('Wing_Lobby_View', os.path.join(TEX, 'wing_lobby_view.png'), 1.6); image_mat('Wing_Sign_W', os.path.join(TEX, 'wingsign_w.png'), 1.0); image_mat('Wing_Sign_E', os.path.join(TEX, 'wingsign_e.png'), 1.0)
principled('Flower_Pink', (0.85, 0.30, 0.50), 0.6); principled('Flower_White', (0.92, 0.90, 0.86), 0.6)
image_mat('Banner_E', os.path.join(TEX, 'banner_z_e.png' if ZS < 1 else 'banner_wide_e.png'), 1.3)

# ---------------------------------------------------------------- geometry batching (one mesh per material)
SMOOTH = set()
CUR = ['Landscape', 'Misc']
def set_group(coll, name):
    CUR[0] = coll; CUR[1] = name
COLLS = {}
LEFT_B = ('Library & Research Center', 'Science & Innovation Lab', 'Medical & Health Center')
SCHEME = os.environ.get('ILMA_SCHEME', 'P2')
PHASE = int(os.environ.get('ILMA_PHASE', '2'))
P2_TAGS = ('DOORS_ALL', 'WINDOWS_ALL', 'COLUMNS_ALL', 'PILLARS_ALL', 'ARCHES_ALL', 'DOMES_ALL', 'DOME_DECORATIONS', 'BALCONIES_ALL',
           'RAILINGS_ALL', 'STAIRS_ALL', 'FACADE_PANELS', 'ROOF_DETAILS', 'SOLAR_PANELS', 'SIGNAGE_ALL', 'LIGHT_FIXTURES')
def remap_p1(coll, name):
    if coll == 'Main Building':
        return '08_ROOFTOP_STRUCTURE' if name.startswith(('Dome', 'Roof')) else '02_MAIN_BUILDING_MASSING'
    if coll == 'Campus Buildings': return '03_LEFT_CAMPUS_BUILDINGS' if name in LEFT_B else '04_RIGHT_CAMPUS_BUILDINGS'
    if coll == 'Sports Facilities': return '04_RIGHT_CAMPUS_BUILDINGS' if 'Court' in name else '05_FOOTBALL_FIELD'
    if coll == 'Boundary & Gate': return '06_BOUNDARY_WALL' if name.startswith(('Wall', 'Side')) else '07_ENTRANCE_STRUCTURE'
    if coll == 'Landscape':
        if name in ('Walkways', 'Front Plaza & Garden Beds', 'Walkway Lawns'): return '09_SITE_PATHWAYS'
        if name in ('Ground Lawn', 'Fountain'): return '01_CAMPUS_MASTERPLAN'
        return '10_LANDSCAPE_VEGETATION'
    if coll == 'Roads & Vehicles': return '09_SITE_PATHWAYS' if name.startswith('Roads') else '13_VEHICLES'
    return {'Street & Path Lights': '11_LIGHT_FIXTURES', 'Lighting': '12_SCENE_LIGHTS', 'Cameras': '14_CAMERAS'}.get(coll, coll)
def remap_p2(coll, name):
    if coll in P2_TAGS: return coll
    if coll == 'Main Building' and name.startswith('Roof'): return 'SOLAR_PANELS' if 'Solar' in name else 'ROOF_DETAILS'
    if coll == 'Boundary & Gate' and name.startswith('Wall Pillar'): return 'PILLARS_ALL'
    if coll == 'Street & Path Lights': return 'LIGHT_FIXTURES'
    return remap_p1(coll, name)
def remap_final(coll, name):
    m = {'DOORS_ALL': '05_DOORS_ALL', 'WINDOWS_ALL': '06_WINDOWS_ALL', 'COLUMNS_ALL': '07_COLUMNS_AND_PILLARS', 'PILLARS_ALL': '07_COLUMNS_AND_PILLARS',
         'DOMES_ALL': '08_DOMES_AND_DECORATIONS', 'DOME_DECORATIONS': '08_DOMES_AND_DECORATIONS', 'ARCHES_ALL': '09_FACADE_DETAILS',
         'BALCONIES_ALL': '09_FACADE_DETAILS', 'RAILINGS_ALL': '09_FACADE_DETAILS', 'STAIRS_ALL': '09_FACADE_DETAILS', 'FACADE_PANELS': '09_FACADE_DETAILS',
         'SIGNAGE_ALL': '09_FACADE_DETAILS', 'ROOF_DETAILS': '10_ROOFTOP_AND_SOLAR', 'SOLAR_PANELS': '10_ROOFTOP_AND_SOLAR', 'LIGHT_FIXTURES': '19_LIGHTING'}
    if coll in m: return m[coll]
    if coll == 'Main Building': return '10_ROOFTOP_AND_SOLAR' if name.startswith('Roof') else '02_MAIN_BUILDING'
    if coll == 'Campus Buildings': return '03_LEFT_BUILDINGS' if name in LEFT_B else '04_RIGHT_BUILDINGS'
    if coll == 'Sports Facilities':
        return '13_BASKETBALL_COURT' if 'Basketball' in name else ('14_TENNIS_COURT' if 'Tennis' in name else '12_FOOTBALL_GROUND')
    if coll == 'Boundary & Gate': return '07_COLUMNS_AND_PILLARS' if name.startswith('Wall Pillar') else '11_BOUNDARY_AND_GATES'
    if coll == 'Landscape':
        if name == 'Fountain': return '17_FOUNTAIN'
        if name in ('Walkways', 'Walkway Borders'): return '18_WALKWAYS_AND_ROADS'
        if name == 'Ground Lawn': return '01_MASTERPLAN'
        if name.startswith(('Palm', 'Surrounding Forest', 'Tree', 'Campus Trees')): return '16_TREES_AND_PLANTS'
        return '15_LANDSCAPING'
    if coll == 'Roads & Vehicles': return '18_WALKWAYS_AND_ROADS'
    return {'Street & Path Lights': '19_LIGHTING', 'Lighting': '19_LIGHTING', 'Cameras': '20_CAMERAS'}.get(coll, coll)
def remap(coll, name=''):
    return {'P1': remap_p1, 'P2': remap_p2, 'FINAL': remap_final}[SCHEME](coll, name)
ORDER = {'P1': ['00_REFERENCE_IMAGES', '01_CAMPUS_MASTERPLAN', '02_MAIN_BUILDING_MASSING', '03_LEFT_CAMPUS_BUILDINGS', '04_RIGHT_CAMPUS_BUILDINGS',
         '05_FOOTBALL_FIELD', '06_BOUNDARY_WALL', '07_ENTRANCE_STRUCTURE', '08_ROOFTOP_STRUCTURE', '09_SITE_PATHWAYS',
         '10_LANDSCAPE_VEGETATION', '11_LIGHT_FIXTURES', '12_SCENE_LIGHTS', '13_VEHICLES', '14_CAMERAS'],
         'P2': ['00_REFERENCE_IMAGES', '01_CAMPUS_MASTERPLAN', '02_MAIN_BUILDING_MASSING', '03_LEFT_CAMPUS_BUILDINGS', '04_RIGHT_CAMPUS_BUILDINGS',
         '05_FOOTBALL_FIELD', '06_BOUNDARY_WALL', '07_ENTRANCE_STRUCTURE', '08_ROOFTOP_STRUCTURE', '09_SITE_PATHWAYS',
         '10_LANDSCAPE_VEGETATION', '12_SCENE_LIGHTS', '13_VEHICLES', '14_CAMERAS'] + list(P2_TAGS),
         'FINAL': ['00_REFERENCE_IMAGES', '01_MASTERPLAN', '02_MAIN_BUILDING', '03_LEFT_BUILDINGS', '04_RIGHT_BUILDINGS', '05_DOORS_ALL', '06_WINDOWS_ALL',
         '07_COLUMNS_AND_PILLARS', '08_DOMES_AND_DECORATIONS', '09_FACADE_DETAILS', '10_ROOFTOP_AND_SOLAR', '11_BOUNDARY_AND_GATES', '12_FOOTBALL_GROUND',
         '13_BASKETBALL_COURT', '14_TENNIS_COURT', '15_LANDSCAPING', '16_TREES_AND_PLANTS', '17_FOUNTAIN', '18_WALKWAYS_AND_ROADS', '19_LIGHTING',
         '20_CAMERAS', '21_RENDER_SETTINGS']}[SCHEME]
def get_coll(name, sub=''):
    name = remap(name, sub)
    if name not in COLLS:
        c = bpy.data.collections.new(name); scene.collection.children.link(c); COLLS[name] = c
    return COLLS[name]
for _c in ORDER:
    COLLS[_c] = bpy.data.collections.new(_c); scene.collection.children.link(COLLS[_c])
for _nm, _f, _loc, _rot, _sz in [('REF_01_Aerial_Campus', 'ref_aerial.webp', (100, -110, -2), (0, 0, 0), 620),
                                  ('REF_02_Main_Building_Front', 'ref_front.jpg', (100, -60, 50), (math.radians(90), 0, 0), 260)]:
    _img = bpy.data.images.load(os.path.join(TEX, _f)); _img.pack()
    _e = bpy.data.objects.new(_nm, None); _e.empty_display_type = 'IMAGE'; _e.data = _img; _e.empty_display_size = _sz
    _e.location = _loc; _e.rotation_euler = _rot; _e.hide_render = True; _e.hide_viewport = True
    COLLS['00_REFERENCE_IMAGES'].objects.link(_e)
class _Faces:
    def __init__(s, bm, idx): s.bm = bm; s.idx = idx
    def new(s, vs):
        f = s.bm.faces.new(vs); f.material_index = s.idx; return f
class _BM:
    def __init__(s, bm, idx): s.verts = bm.verts; s.faces = _Faces(bm, idx)
GROUPS = {}
def bmf(mat):
    g = GROUPS.setdefault((CUR[0], CUR[1]), {'bm': bmesh.new(), 'mats': []})
    if mat not in g['mats']: g['mats'].append(mat)
    return _BM(g['bm'], g['mats'].index(mat))

def add_prism(mat, pts, origin, U, V, N, depth, smooth=False):
    """Polygon pts (u,v) in plane (origin,U,V), extruded along N by depth."""
    bm = bmf(mat); o = Vector(origin); U = Vector(U); V = Vector(V); N = Vector(N)
    a = 0
    for i in range(len(pts)):
        p, q = pts[i], pts[(i + 1) % len(pts)]; a += p[0] * q[1] - q[0] * p[1]
    if a < 0: pts = list(reversed(pts))
    bot = [bm.verts.new(o + U * u + V * v) for (u, v) in pts]
    top = [bm.verts.new(o + U * u + V * v + N * depth) for (u, v) in pts]
    n = len(pts)
    bm.faces.new(list(reversed(bot))); bm.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([bot[i], bot[j], top[j], top[i]])

def box(mat, x0, x1, y0, y1, z0, h):
    add_prism(mat, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], (0, 0, z0), (1, 0, 0), (0, 1, 0), (0, 0, 1), h)

def plan(mat, pts, z0, h):
    add_prism(mat, pts, (0, 0, z0), (1, 0, 0), (0, 1, 0), (0, 0, 1), h)

def stand(xc, y, sgn, z=0):
    if sgn < 0: return (xc, y, z), (1, 0, 0), (0, 0, 1), (0, -1, 0)
    return (xc, y, z), (-1, 0, 0), (0, 0, 1), (0, 1, 0)

def elev(mat, pts, xc, y, sgn, depth, z=0):
    o, U, V, N = stand(xc, y, sgn, z); add_prism(mat, pts, o, U, V, N, depth)

from contextlib import contextmanager
CNT = {}
@contextmanager
def part(coll, prefix=None, name=None):
    prev = list(CUR)
    if name is None:
        CNT[prefix] = CNT.get(prefix, 0) + 1; name = f'{prefix}_{CNT[prefix]:03d}'
    set_group(coll, name)
    try: yield name
    finally: set_group(*prev)

def wbox(axis, u0, u1, n0, n1, z0, h, mat):
    if n0 > n1: n0, n1 = n1, n0
    if axis == 'y': box(mat, u0, u1, n0, n1, z0, h)
    else: box(mat, n0, n1, u0, u1, z0, h)

def window(prefix, axis, face, out, u0, u1, z0, z1, glass='Interior_Warm', nm=1, sill=True, frame='Gold_Trim'):
    with part('WINDOWS_ALL', prefix):
        if ROOMS and axis == 'y' and glass in ('Interior_Warm', 'Interior_Warm_Dim'):
            ROOMC[0] += 1; rk = ROOM_PICK[(ROOMC[0] * 7 + int(u0)) % len(ROOM_PICK)]
            wbox(axis, u0, u1, face, face + out * 0.03, z0, z1 - z0, 'Mullion_Dark')
            image_plane(rk + ('_Dim' if glass.endswith('Dim') else ''), u0, u1, z0, z1, face + out * 0.06, out)
        else:
            wbox(axis, u0, u1, face, face + out * 0.12, z0, z1 - z0, glass)                     # glass pane
        f0, f1 = face + out * 0.08, face + out * 0.34; t = 0.26                              # outer frame
        wbox(axis, u0 - t, u1 + t, f0, f1, z1, t, frame); wbox(axis, u0 - t, u1 + t, f0, f1, z0 - t, t, frame)
        wbox(axis, u0 - t, u0, f0, f1, z0, z1 - z0, frame); wbox(axis, u1, u1 + t, f0, f1, z0, z1 - z0, frame)
        i0, i1 = face + out * 0.1, face + out * 0.2                                          # inner frame, mullions, transom
        wbox(axis, u0, u1, i0, i1, z1 - 0.12, 0.12, 'Mullion_Dark'); wbox(axis, u0, u1, i0, i1, z0, 0.12, 'Mullion_Dark')
        for k in range(1, nm + 1):
            u = u0 + (u1 - u0) * k / (nm + 1); wbox(axis, u - 0.07, u + 0.07, i0, i1, z0, z1 - z0, 'Mullion_Dark')
        wbox(axis, u0, u1, i0, i1, z0 + (z1 - z0) * 0.72, 0.1, 'Mullion_Dark')
        if sill: wbox(axis, u0 - 0.45, u1 + 0.45, face, face + out * 0.75, z0 - 0.6, 0.32, 'Stone_Cream')

def door(prefix, axis, face, out, u0, u1, z0, z1, double=True, leaf='Door_Light'):
    with part('DOORS_ALL', prefix):
        wbox(axis, u0, u1, face, face + out * 0.18, z0, z1 - z0, leaf)                       # door leaf (glass)
        f0, f1 = face + out * 0.1, face + out * 0.5; t = 0.4                                  # outer frame
        wbox(axis, u0 - t, u1 + t, f0, f1, z1, t, 'Gold_Trim')
        wbox(axis, u0 - t, u0, f0, f1, z0, z1 - z0, 'Gold_Trim'); wbox(axis, u1, u1 + t, f0, f1, z0, z1 - z0, 'Gold_Trim')
        i0, i1 = face + out * 0.12, face + out * 0.3                                          # inner frame + transom + leaf stiles
        wbox(axis, u0, u1, i0, i1, z1 - 1.8, 0.16, 'Mullion_Dark'); wbox(axis, u0, u1, i0, i1, z0, 0.45, 'Mullion_Dark')
        wbox(axis, u0, u0 + 0.16, i0, i1, z0, z1 - z0, 'Mullion_Dark'); wbox(axis, u1 - 0.16, u1, i0, i1, z0, z1 - z0, 'Mullion_Dark')
        um = (u0 + u1) / 2; h0, h1 = face + out * 0.32, face + out * 0.5
        if double:
            wbox(axis, um - 0.1, um + 0.1, i0, i1, z0, z1 - z0, 'Mullion_Dark')
            for s_ in (-1, 1): wbox(axis, um + s_ * 0.45 - 0.06, um + s_ * 0.45 + 0.06, h0, h1, z0 + 2.8, 2.4, 'Gold_Trim')   # handles
        else:
            wbox(axis, u1 - 0.7, u1 - 0.58, h0, h1, z0 + 2.8, 2.4, 'Gold_Trim')
        for zz in (z0 + 0.8, (z0 + z1) / 2, z1 - 2.4): wbox(axis, u0 - 0.05, u0 + 0.1, i1, h0, zz, 0.45, 'Steel_Grey')        # hinges
        wbox(axis, u0 - 0.5, u1 + 0.5, face - out * 0.2, face + out * 1.1, z0 - 0.06, 0.14, 'Stone_Cream')                   # threshold / sill

FONT = None
def text3d(body, cx, y, cz, max_w, max_h, mat, facing=-1, depth=0.25, coll='SIGNAGE_ALL', name=None):
    global FONT
    if FONT is None:
        try: FONT = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
        except Exception: FONT = None
    cu = bpy.data.curves.new(name or body[:20], 'FONT'); cu.body = body
    if FONT: cu.font = FONT
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = 1.0; cu.extrude = depth / 2; cu.space_line = 1.05
    ob = bpy.data.objects.new(name or ('SIGN_TEXT_' + body.replace('\n', ' ')[:24]), cu); ob.data.materials.append(MATS[mat])
    get_coll(coll, ob.name).objects.link(ob)
    bpy.context.view_layer.update()
    w, h = ob.dimensions.x, ob.dimensions.y
    sc = min(max_w / max(w, 1e-3), max_h / max(h, 1e-3)); cu.size = sc
    ob.rotation_euler = (math.radians(90), 0, 0 if facing < 0 else math.radians(180))
    ob.location = (cx, y + facing * depth / 2, cz)
    return ob

def lathe(mat, profile, c, n=48, smooth=False):
    bm = bmf(mat); cx, cy, cz = c; rings = []
    for (z, r) in profile:
        if r <= 1e-6:
            rings.append([bm.verts.new((cx, cy, cz + z))])
        else:
            rings.append([bm.verts.new((cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n), cz + z)) for k in range(n)])
    for a, b in zip(rings[:-1], rings[1:]):
        if len(a) == 1 and len(b) == 1: continue
        if len(a) == 1:
            for k in range(n): bm.faces.new([a[0], b[k], b[(k + 1) % n]])
        elif len(b) == 1:
            for k in range(n): bm.faces.new([a[k], a[(k + 1) % n], b[0]])
        else:
            for k in range(n): bm.faces.new([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]])
    if len(rings[0]) > 1: bm.faces.new(list(reversed(rings[0])))
    if len(rings[-1]) > 1: bm.faces.new(rings[-1])
    if smooth: SMOOTH.add(mat)

TUBES = []
TEXTS = []
def tube(mat, pts, r):
    TUBES.append((CUR[0], CUR[1], mat, pts, r))

def image_plane(mat, x0, x1, z0, z1, y, facing):
    me = bpy.data.meshes.new(mat)
    if facing < 0: vs = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]
    else: vs = [(x1, y, z0), (x0, y, z0), (x0, y, z1), (x1, y, z1)]
    me.from_pydata(vs, [], [(0, 1, 2, 3)]); me.update()
    uv = me.uv_layers.new();
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    ob = bpy.data.objects.new(f'{CUR[1]} - {mat} Panel', me); ob.data.materials.append(MATS[mat])
    get_coll(CUR[0], CUR[1]).objects.link(ob)

# ================================================================= BUILDING
# ---- corner blocks
def corner_fp(x0, x1, r, off, D):
    pts = [(x0 - off, D + off)]
    for k in range(9):
        a = math.radians(180 + 90 * k / 8); pts.append((x0 + r + (r + off) * math.cos(a), r + (r + off) * math.sin(a)))
    for k in range(9):
        a = math.radians(270 + 90 * k / 8); pts.append((x1 - r + (r + off) * math.cos(a), r + (r + off) * math.sin(a)))
    pts.append((x1 + off, D + off)); return pts

def ogee_pts(w, z0, zt, n=14):
    zs = zt - w * 1.05
    right = [(w / 2 * (1 - (1 - math.cos(math.pi * t)) / 2), zs + (zt - zs) * t) for t in [k / n for k in range(n + 1)]]
    left = [(-u, v) for (u, v) in reversed(right[:-1])]
    return [(-w / 2, z0), (w / 2, z0)] + right + left


def octa(mat, x, y, r, z0, h, n=8):
    plan(mat, [(x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n)) for k in range(n)], z0, h)

def flat_poly(mat, pts3, uvs, nm):
    me = bpy.data.meshes.new(nm); me.from_pydata(pts3, [], [list(range(len(pts3)))]); me.update()
    uv = me.uv_layers.new()
    for i, c in enumerate(uvs): uv.data[i].uv = c
    ob = bpy.data.objects.new(f'{CUR[1]} - {nm}', me); ob.data.materials.append(MATS[mat]); get_coll(CUR[0], CUR[1]).objects.link(ob)

def wing_entrance(xc, x0, x1, outer):
    """'Academic Wing' entrance: stone surround, gold lattice pointed arch, green name band, sconces, steps, planters"""
    tag = 'LEFT' if outer < 0 else 'RIGHT'
    with part('FACADE_PANELS', name=f'WING_ENTRANCE_{tag}_SURROUND'):
        hw = 4.8
        for sx in (-1, 1): box('Stone_Cream', xc + sx * hw - (1.0 if sx < 0 else 0), xc + sx * hw + (1.0 if sx > 0 else 0), -1.2, 0, 0, 12.35)
        box('Stone_Cream', xc - hw - 1.0, xc + hw + 1.0, -1.2, 0, 12.0, 0.35)
        for sx in (-1, 1): box('Gold_Trim', xc + sx * hw - 0.08, xc + sx * hw + 0.08, -1.25, -1.15, 0.2, 11.8)
        image_plane('Lattice', xc - hw, xc + hw, 9.9, 12.0, -0.12, -1)
        arch = [(xc + sgn * hw * (1 - t), 9.9 + 1.95 * (t ** 0.6)) for sgn in (-1,) for t in [k / 16 for k in range(17)]]
        arch += [(xc + hw * (1 - t), 9.9 + 1.95 * (t ** 0.6)) for t in [k / 16 for k in range(15, -1, -1)]]
        flat_poly('Stone_Cream', [(u, -0.2, v) for (u, v) in arch], [((u - xc + hw) / (2 * hw), (v - 9.9) / 2) for (u, v) in arch], 'arch_fill')
        tube('Gold_Trim', [(u, -0.32, v + 0.05) for (u, v) in arch], 0.1)
        tube('Light_Strip', [(u, -0.4, v + 0.2) for (u, v) in arch], 0.05)
    with part('SIGNAGE_ALL', name=f'SIGN_ACADEMIC_WING_{"B" if outer < 0 else "A"}'):
        box('Islamic_Green', xc - hw, xc + hw, -0.35, -0.1, 8.35, 1.6)
        image_plane('Wing_Lobby_View', xc - 3.0, xc + 3.0, 1.0, 8.2, -0.2, -1)
        image_plane('Wing_Sign_W' if outer < 0 else 'Wing_Sign_E', xc - hw + 0.1, xc + hw - 0.1, 8.42, 9.88, -0.37, -1)
        box('Gold_Trim', xc - hw, xc + hw, -0.45, -0.3, 9.88, 0.12); box('Gold_Trim', xc - hw, xc + hw, -0.45, -0.3, 8.3, 0.12)
    with part('LIGHT_FIXTURES', name=f'WING_ENTRANCE_{tag}_SCONCES'):
        for sx in (-1, 1):
            x = xc + sx * 6.9
            box('Mullion_Dark', x - 0.35, x + 0.35, -0.5, 0, 5.4, 2.0); box('Light_Strip', x - 0.22, x + 0.22, -0.55, -0.5, 5.6, 1.6)
            box('Gold_Trim', x - 0.4, x + 0.4, -0.55, 0, 7.4, 0.12)
    with part('STAIRS_ALL', name=f'WING_ENTRANCE_{tag}_STEPS_AND_PLANTERS'):
        for k, (y0, h) in enumerate([(-5.1, 0.34), (-3.8, 0.67), (-2.5, 1.0)]):
            box('Stone_Cream', xc - 5.2, xc + 5.2, y0, -0.4, 0, h)
            box('Light_Strip', xc - 5.0, xc + 5.0, y0 - 0.03, y0, h - 0.14, 0.08)
        for (a, b) in [(x0 + 3.2, xc - 5.8), (xc + 5.8, x1 - 3.2)]:
            box('Stone_Cream', a, b, -5.0, -0.4, 0, 1.9); box('Lawn', a + 0.25, b - 0.25, -4.75, -0.65, 1.9, 0.1)
            for q in range(3): box('Light_Strip', a + (b - a) * (q + 0.5) / 3 - 0.2, a + (b - a) * (q + 0.5) / 3 + 0.2, -5.03, -5.0, 0.6, 0.35)
            x = a + 0.7
            while x < b - 0.5:
                octa('Tree_Dark', x, -1.4, 0.6, 2.0, 1.0)
                for yy in (-2.9, -4.0): octa('Flower_Pink' if (int(x * 3) + int(yy)) % 3 else 'Flower_White', x + 0.3 * math.sin(x * 7), yy, 0.45, 2.0, 0.55, 6)
                x += 1.1
        for sx in (-1, 1):
            x = xc + sx * 5.1
            octa('Stone_White', x, -1.6, 0.85, 1.0, 1.9, 16); octa('Gold_Trim', x, -1.6, 0.88, 1.0, 0.25, 16)
            for k in range(9):                                       # arching palm fronds
                a = 2 * math.pi * k / 9 + 0.3; L = 1.6 + 0.4 * (k % 3); top = 3.4 + 0.6 * (k % 2)
                pts = [(x + L * t * math.cos(a), -1.6 + L * t * math.sin(a), 2.8 + (top - 2.8) * math.sin(math.pi * 0.62 * t) * 1.3 - 0.8 * t * t) for t in [q / 6 for q in range(7)]]
                tube('Palm_Leaf', pts, 0.13)
            for k in range(5): tube('Palm_Leaf', [(x, -1.6, 2.8), (x + 0.3 * math.cos(k * 1.3), -1.6 + 0.3 * math.sin(k * 1.3), 4.3)], 0.09)
        for sx in (-1, 1):
            x = xc + sx * 7.6; octa('Mullion_Dark', x, -7.0, 0.32, 0, 2.3, 10); octa('Garden_Light', x, -7.0, 0.3, 1.8, 0.4, 10)


def corner_block(x0, x1, outer, banner):
    set_group('Main Building', 'Corner Block West' if outer < 0 else 'Corner Block East')
    r, D, H = 7.0, 56.0, 66.0
    plan('Stone_White', corner_fp(x0, x1, r, 0, D), 0, H)
    plan('Stone_Cream', corner_fp(x0, x1, r, 0.4, D), H, 1.6)
    plan('Gold_Trim', corner_fp(x0, x1, r, 0.5, D - 0.5), H + 0.4, 0.3)
    WP = 'WINDOW_LEFT' if outer < 0 else 'WINDOW_RIGHT'; DP = 'DOOR_LEFT_WING' if outer < 0 else 'DOOR_RIGHT_WING'
    xc_ = (x0 + x1) / 2
    door(DP, 'y', 0.0, -1, xc_ - 3.2, xc_ + 3.2, 1.0, 8.2)
    window(WP, 'y', 0.0, -1, x0 + r + 0.4, xc_ - 6.2, 1.2, 10.3, nm=1, sill=False)
    window(WP, 'y', 0.0, -1, xc_ + 6.2, x1 - r - 0.4, 1.2, 10.3, nm=1, sill=False)
    box('Stone_White', x0 + r - 0.6, x1 - r + 0.6, -0.4, 0, 0, 1.0)
    wing_entrance(xc_, x0, x1, outer)
    set_group('Main Building', 'Corner Block West' if outer < 0 else 'Corner Block East')
    with part('SIGNAGE_ALL', name=('BANNER_LEFT_KNOWLEDGE_FAITH_EXCELLENCE' if outer < 0 else 'BANNER_RIGHT_BUILDING_A_BETTER_GENERATION')):
        bx0, bx1, bz0, bz1 = x0 + r + 0.3, x1 - r - 0.3, 13.2, 59.5
        box('Stone_Cream', bx0 - 0.9, bx1 + 0.9, -0.5, 0, bz0 - 0.9, bz1 - bz0 + 1.8)
        box('Islamic_Green', bx0, bx1, -0.7, -0.5, bz0, bz1 - bz0)
        image_plane(banner, bx0, bx1, bz0, bz1, -0.72, -1)
        box('Gold_Trim', bx0 - 0.35, bx1 + 0.35, -0.85, -0.5, bz0 - 0.35, 0.35); box('Gold_Trim', bx0 - 0.35, bx1 + 0.35, -0.85, -0.5, bz1, 0.35)
        box('Gold_Trim', bx0 - 0.35, bx0, -0.85, -0.5, bz0, bz1 - bz0); box('Gold_Trim', bx1, bx1 + 0.35, -0.85, -0.5, bz0, bz1 - bz0)
        for xx in (bx0 - 0.6, bx1 + 0.6): box('Light_Strip', xx - 0.1, xx + 0.1, -0.62, -0.5, bz0, bz1 - bz0)
    _bh = (59.5 - 13.2) * ZS; _hp = round(900 * _bh / (x1 - x0 - 2 * r - 0.6)); _zt = 59.5 * ZS
    _ze = _zt - 595 / _hp * _bh; _zb = 13.2 * ZS + 5.0
    _bt_cz = (_ze + _zb) / 2 / ZS; _bt_mh = (_ze - _zb) * 0.82
    TEXTS.append(('Knowledge\nFaith\nExcellence' if outer < 0 else 'Building\na Better\nGeneration', (x0 + x1) / 2, -0.74, (_bt_cz if ZS < 1 else 33.0), (x1 - x0 - 2 * r) - 6.0, (_bt_mh if ZS < 1 else 17.0), 'Letter_Cream', -1,
                  'SIGN_3D_TEXT_' + ('KNOWLEDGE_FAITH_EXCELLENCE' if outer < 0 else 'BUILDING_A_BETTER_GENERATION')))
    for (cx, s) in [(x0 + r, -1), (x1 - r, 1)]:
        px = cx + s * (r + 0.05) * math.cos(math.radians(45)); py = r - (r + 0.05) * math.sin(math.radians(45))
        box('Light_Strip', px - 0.25, px + 0.25, py - 0.25, py + 0.25, 1, H - 2)
    xs = x0 if outer < 0 else x1
    with part('FACADE_PANELS', 'FACADE_PANEL_LATTICE'):            # tall lattice slit on the outer side face
        yc, w = 12.0, 6.0; z0, zt = 3.0, 58.0
        xf = xs + outer * 0.02; xg = xs + outer * 0.35
        pts = ogee_pts(w, z0, zt); big = ogee_pts(w + 1.2, z0 - 0.6, zt + 1.2)
        me = bpy.data.meshes.new('lat'); me.from_pydata([(xf + outer * 0.25, yc + u, v) for (u, v) in pts], [], [list(range(len(pts)))]); me.update()
        uv = me.uv_layers.new()
        for i, (u, v) in enumerate(pts): uv.data[i].uv = ((u + w / 2) / w, (v - z0) / (zt - z0))
        ob = bpy.data.objects.new(f'{CUR[1]} - lattice glass', me); ob.data.materials.append(MATS['Lattice']); get_coll(CUR[0], CUR[1]).objects.link(ob)
        me2 = bpy.data.meshes.new('latbg'); me2.from_pydata([(xf + outer * 0.15, yc + u, v) for (u, v) in big], [], [list(range(len(big)))]); me2.update()
        ob2 = bpy.data.objects.new(f'{CUR[1]} - lattice frame', me2); ob2.data.materials.append(MATS['Islamic_Green']); get_coll(CUR[0], CUR[1]).objects.link(ob2)
        tube('Gold_Trim', [(xg, yc + u * 1.04, v) for (u, v) in pts[1:] + pts[:2]], 0.14)
    for f in range(5):
        for j in range(4):
            if j == 0: continue
            y0 = 9 + j * 11.5; m = 'Interior_Warm' if (f + j) % 3 else 'Interior_Warm_Dim'
            window(WP, 'x', xs, outer, y0, y0 + 8, f * 12 + 2, f * 12 + 10, m, nm=1)
        nb_ = max(2, int((x1 - x0 - 4) / 12)); st_ = (x1 - x0 - 4) / nb_
        for j in range(nb_):
            xa = x0 + 3 + j * st_; window(WP, 'y', D, 1, xa, xa + st_ - 2, f * 12 + 2, f * 12 + 10, 'Interior_Warm', nm=2)

CW0, CW1 = -44.0, 4.0          # west corner block (east one mirrors: 196..244)
corner_block(CW0, CW1, -1, 'Banner_W')
corner_block(200 - CW1, 200 - CW0, 1, 'Banner_E')

# ---- loggia wings
def wing(a, b, n):
    set_group('Main Building', 'Wing West' if a < 100 else 'Wing East')
    WH = 60.0; CW = 0.85
    box('Stone_White', a, b, 10.2, 49.8, 0, WH)
    bw = (b - a) / n; k = 0
    for sgn in (-1, 1):
        if sgn < 0: g0, g1, s0, s1, f0, f1, r0, r1, l0, l1 = 10.0, 10.2, 6.0, 10.0, 5.7, 10.2, 6.2, 6.4, 5.55, 5.7
        else: g0, g1, s0, s1, f0, f1, r0, r1, l0, l1 = 49.8, 50.0, 50.0, 54.0, 49.8, 54.3, 53.6, 53.8, 54.3, 54.45
        for i in range(n + 1):
          with part('COLUMNS_ALL', 'COLUMN_MAIN'):
            x = a + i * bw
            box('Stone_White', x - CW, x + CW, f0 - 0.6, f1 + 0.6, 0, WH)
            box('Light_Strip', x - 0.12, x + 0.12, l0, l1, 0.5, WH - 1)
            fb0, fb1 = (f0 - 0.3, f1) if sgn < 0 else (f0, f1 + 0.3)
            box('Stone_Cream', x - CW - 0.3, x + CW + 0.3, fb0 - 0.6, fb1 + 0.6, 0, 1.6)                 # base
            box('Stone_Cream', x - CW - 0.25, x + CW + 0.25, fb0 - 0.6, fb1 + 0.6, WH - 2.2, 1.0)        # capital
            box('Gold_Trim', x - CW - 0.3, x + CW + 0.3, fb0 - 0.62, fb1 + 0.62, WH - 2.45, 0.25)
        for i in range(n):
            x0 = a + i * bw + CW; x1 = a + (i + 1) * bw - CW
            for f in range(6):
                z = f * 12 - (0.5 if f else 0)
                nmb = ('BALCONY_MAIN' if 1 <= f <= 4 else None)
                with part('BALCONIES_ALL' if nmb else CUR[0], nmb, None if nmb else CUR[1]):
                    box('Stone_White', x0, x1, s0, s1, z, 0.5 if f == 5 else 1.0)
                    ge = s0 - 0.1 if sgn < 0 else s1
                    box('Gold_Trim', x0, x1, ge, ge + 0.1, z + 0.1, 0.3)
            for f in range(5):
                z0 = f * 12 + (0.5 if f else 1.0); z1 = (f + 1) * 12 - 0.5; k += 1
                window('WINDOW_MAIN', 'y', g1 if sgn < 0 else g0, sgn, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.2,
                       'Interior_Warm' if (k * 7) % 3 else 'Interior_Warm_Dim', nm=1, sill=False)
                if f >= 1 and sgn < 0:
                    with part('BALCONY_FURNITURE', 'BALCONY_SET'):
                        mx = (x0 + x1) / 2; fz = f * 12 + 0.5; yb = (s0 + g0) / 2 + 1.0
                        lathe('Mullion_Dark', [(0, 0.9), (0.12, 0.9), (0.12, 0.12), (2.3, 0.12), (2.3, 1.1), (2.45, 1.1)], (mx, yb, fz), 16)
                        for dx in (-1.7, 1.7):
                            box('Mullion_Dark', mx + dx - 0.5, mx + dx + 0.5, yb - 0.5, yb + 0.5, fz + 1.4, 0.2)
                            box('Mullion_Dark', mx + dx - 0.5, mx + dx + 0.5, yb + 0.4, yb + 0.55, fz + 1.4, 1.6)
                            for (lx, ly) in [(-0.4, -0.4), (0.4, -0.4), (-0.4, 0.4), (0.4, 0.4)]: box('Mullion_Dark', mx + dx + lx - 0.05, mx + dx + lx + 0.05, yb + ly - 0.05, yb + ly + 0.05, fz, 1.4)
                        box('Shrub', x1 - 1.0, x1 - 0.3, s0 + 0.4, s0 + 1.1, fz, 0.9) if (int(x0) + f) % 2 else None
                if f >= 1:
                    with part('RAILINGS_ALL', 'RAILING_MAIN'):
                        box('Glass_Rail', x0, x1, r0, r1, f * 12 + 0.5, 3.2)
                        box('Gold_Trim', x0, x1, r0 - 0.05, r1 + 0.05, f * 12 + 3.7, 0.15)
                        np_ = max(2, int((x1 - x0) / 2.0))
                        for q in range(np_ + 1):
                            px = x0 + 0.1 + (x1 - x0 - 0.2) * q / np_
                            box('Gold_Trim', px - 0.06, px + 0.06, r0 - 0.04, r1 + 0.04, f * 12 + 0.5, 3.2)
                        box('Gold_Trim', x0, x1, r0 - 0.03, r1 + 0.03, f * 12 + 1.2, 0.06)
    box('Stone_Cream', a, b, 5.5, 54.5, WH, 1.6)
    box('Gold_Trim', a, b, 5.4, 5.5, WH + 0.6, 0.3)

wing(14, 41, 3); wing(159, 186, 3)

# ---- green lattice piers
def poly_image(mat, pts3, uvs, nm):
    me = bpy.data.meshes.new(nm); me.from_pydata(pts3, [], [list(range(len(pts3)))]); me.update()
    uv = me.uv_layers.new()
    for i, c in enumerate(uvs): uv.data[i].uv = c
    ob = bpy.data.objects.new(nm, me); ob.data.materials.append(MATS[mat]); get_coll(CUR[0], CUR[1]).objects.link(ob)

def ogee_panel(xc, w, z0, zt, yf, sgn, tex='Lattice'):
    """Green stained-glass lattice panel with ogee (pointed) top, gold outline, on a wall plane y=yf facing sgn."""
    pts = ogee_pts(w, z0, zt)
    big = ogee_pts(w + 0.9, z0 - 0.45, zt + 0.9)
    elev('Islamic_Green', big, xc, yf, sgn, 0.3)
    yy = yf + sgn * 0.32; ux = 1 if sgn < 0 else -1
    pts3 = [(xc + ux * u, yy, v) for (u, v) in pts]
    uvs = [((u + w / 2) / w if sgn < 0 else (w / 2 - u) / w, (v - z0) / (zt - z0)) for (u, v) in pts]
    poly_image(tex, pts3, uvs, f'{CUR[1]} - lattice glass')
    yo = yf + sgn * 0.42
    tube('Gold_Trim', [(xc + ux * u * 1.04, yo, v) for (u, v) in pts[1:] + pts[:2]], 0.14)
    lathe('Gold_Trim', [(0, 0.35), (0.5, 0.35), (1.2, 0.12), (1.8, 0)], (xc, yo, zt + 0.2), 10, smooth=True)

def pier(a, b, H, fy, by, kiosk):
    """Lattice tower (part 3, matched to the reference): projecting stone pilasters framing a recessed
    green lattice panel with a pointed top, crown cornice + parapet, and on the main towers a set-back
    stair-room kiosk with its own cornice, glow window and mast."""
    set_group('Main Building', f'Lattice Tower {a}-{b}')
    W = b - a; xc = (a + b) / 2
    pw = max(1.5, min(2.6, W * 0.17))             # pilaster width
    pd = 1.6 if kiosk else 1.0                    # how far the pilasters stand out of the face
    box('Stone_White', a, b, fy, by, 0, H)
    for sgn, yf in [(-1, fy), (1, by)]:
        yo = yf + sgn * pd
        ya, yb = (yo, yf) if sgn < 0 else (yf, yo)
        with part('FACADE_PANELS', 'FACADE_TOWER_PILASTERS'):
            for (p0, p1) in ((a, a + pw), (b - pw, b)):
                box('Stone_White', p0, p1, ya, yb, 0, H + 0.4)
                box('Stone_Cream', p0 - 0.15, p1 + 0.15, ya - 0.15 * (sgn < 0), yb + 0.15 * (sgn > 0), 0, 1.6)       # plinth
                box('Stone_Cream', p0 - 0.2, p1 + 0.2, ya - 0.2 * (sgn < 0), yb + 0.2 * (sgn > 0), H - 3.2, 0.7)  # capital band
                pm = (p0 + p1) / 2; ly = yo + sgn * 0.06
                for zl in ((H - 6.5,) + ((13.0,) if kiosk else ())):                                          # wall sconces
                    box('Mullion_Dark', pm - 0.28, pm + 0.28, min(ly, yo), max(ly, yo) + 0.0, zl, 1.5)
                    box('Light_Strip', pm - 0.18, pm + 0.18, ly - 0.05 if sgn < 0 else ly, ly if sgn < 0 else ly + 0.05, zl + 0.2, 1.1)
            # inner reveal (lit edge) between pilasters and the recessed panel
            box('Light_Strip', a + pw, a + pw + 0.12, ya, yb, 1.6, H - 5.5); box('Light_Strip', b - pw - 0.12, b - pw, ya, yb, 1.6, H - 5.5)
        with part('FACADE_PANELS', 'FACADE_PANEL_LATTICE'):
            pwid = W - 2 * pw - 1.4
            zb = 9.5 if (kiosk and sgn < 0) else 2.5
            ogee_panel(xc, pwid, zb, H - 5.2, yf, sgn)
            if kiosk and sgn < 0:                     # lit glazed base under the panel (as in the reference)
                box('Stone_Cream', a + pw, b - pw, yf - 0.5, yf, 7.9, 0.9)
                box('Interior_Warm', a + pw + 0.5, b - pw - 0.5, yf - 0.12, yf - 0.02, 0.4, 7.3)
                for k in range(4):
                    xm = a + pw + 0.5 + (W - 2 * pw - 1.0) * k / 3
                    box('Mullion_Dark', xm - 0.08, xm + 0.08, yf - 0.2, yf - 0.1, 0.4, 7.3)
            box('Gold_Trim', a + pw, b - pw, min(yf, yo), max(yf, yo), H - 4.3, 0.18)
    if not kiosk:                                   # flush pier: same cap as the wing roof, the roof runs over it
        box('Stone_Cream', a - 0.2, b + 0.2, fy - pd - 0.3, by + pd + 0.3, H, 1.6)
        box('Gold_Trim', a - 0.25, b + 0.25, fy - pd - 0.35, fy - pd - 0.3, H + 0.6, 0.3)
        return
    # crown: projecting cornice, gold line, light strip, solid parapet
    with part('FACADE_PANELS', 'FACADE_TOWER_CROWN'):
        cf = fy - pd - 0.6; cb = by + pd + 0.6
        box('Stone_Cream', a - 0.6, b + 0.6, cf, cb, H + 0.4, 1.0)
        box('Gold_Trim', a - 0.65, b + 0.65, cf - 0.05, cf, H + 0.55, 0.25)
        box('Light_Strip', a - 0.55, b + 0.55, cf - 0.08, cf - 0.03, H + 0.2, 0.15)
        for (x0, x1, y0, y1) in ((a - 0.6, b + 0.6, cf, cf + 0.7), (a - 0.6, b + 0.6, cb - 0.7, cb),
                                 (a - 0.6, a + 0.1, cf, cb), (b - 0.1, b + 0.6, cf, cb)):
            box('Stone_White', x0, x1, y0, y1, H + 1.4, 2.8)
        box('Stone_Cream', a - 0.75, b + 0.75, cf - 0.15, cf + 0.85, H + 4.2, 0.4)
        box('Roof_Grey', a + 0.1, b - 0.1, cf + 0.7, cb - 0.7, H + 1.4, 0.1)
    if kiosk:                                         # rooftop stair room, set back from the front
        set_group('Main Building', f'Tower Kiosk {a}-{b}')
        k0, k1 = a + 1.4, b - 1.4; ky0, ky1 = fy + 3.0, fy + 13.0; kz = H + 1.5; kh = 8.5
        box('Stone_White', k0, k1, ky0, ky1, kz, kh)
        box('Stone_Cream', k0 - 0.5, k1 + 0.5, ky0 - 0.5, ky1 + 0.5, kz + kh, 0.7)
        box('Gold_Trim', k0 - 0.55, k1 + 0.55, ky0 - 0.55, ky0 - 0.5, kz + kh + 0.15, 0.25)
        for (x0, x1, y0, y1) in ((k0 - 0.5, k1 + 0.5, ky0 - 0.5, ky0), (k0 - 0.5, k1 + 0.5, ky1, ky1 + 0.5),
                                 (k0 - 0.5, k0, ky0 - 0.5, ky1 + 0.5), (k1, k1 + 0.5, ky0 - 0.5, ky1 + 0.5)):
            box('Stone_White', x0, x1, y0, y1, kz + kh + 0.7, 1.4)
        box('Interior_Warm', xc - 2.2, xc + 2.2, ky0 - 0.08, ky0, kz + 0.3, 6.2)          # glowing door / window
        box('Mullion_Dark', xc - 2.4, xc + 2.4, ky0 - 0.14, ky0 - 0.06, kz + 6.5, 0.25)
        box('Light_Strip', xc - 0.25, xc + 0.25, ky0 - 0.2, ky0 - 0.12, kz + 7.0, 0.6)
        box('Steel_Grey', xc + 1.5, xc + 1.75, ky1 - 2.0, ky1 - 1.75, kz + kh + 0.7, 7.0)   # mast
        lathe('Light_Strip', [(0, 0.0), (0.01, 0.22), (0.22, 0.3), (0.45, 0)], (xc + 1.625, ky1 - 1.875, kz + kh + 7.7), 8, smooth=True)   # beacon (no crossbar)

pier(4, 14, 60, 6.0, 54.0, False); pier(186, 196, 60, 6.0, 54.0, False)
pier(41, 50, 60, 4.0, 56.0, False); pier(150, 159, 60, 4.0, 56.0, False)
pier(50, 62, 72, 2.5, 57.5, True); pier(138, 150, 72, 2.5, 57.5, True)

# ---- central block: pointed-arch grand entrance (two-centred arch), flanking lattice panels, glazing, sign band
set_group('Main Building', 'Central Block')
CX0, CX1 = 62.0, 138.0                             # part 4: centre block 76 ft wide (reference proportion)
CHW = (CX1 - CX0) / 2
box('Stone_White', CX0, CX1, 2, 54, 0, 62)
box('Stone_Cream', CX0 - 0.2, CX1 + 0.2, 1.8, 54.2, 62, 1.4)
AA, AH, AZ = 22.0, 23.0, 16.0                      # half-span, rise, springing height
AC = (AH * AH - AA * AA) / (2 * AA); ARAD = AA + AC
def parc(off, n=18):
    th = math.degrees(math.atan2(AH, -AC)); Rr = ARAD + off
    left = [(AC + Rr * math.cos(math.radians(180 + (th - 180) * k / n)), AZ + Rr * math.sin(math.radians(180 + (th - 180) * k / n))) for k in range(n + 1)]
    right = [(-u, v) for (u, v) in reversed(left)]
    return left + right[1:]
def zarch(x):
    x = abs(x); return AZ + math.sqrt(max(ARAD * ARAD - (x + AC) ** 2, 0))
frame_pts = [(-CHW, 0), (-AA, 0)] + parc(0) + [(AA, 0), (CHW, 0), (CHW, 60), (-CHW, 60)]
glass_pts = [(-AA, 0), (AA, 0)] + list(reversed(parc(0)))[1:-1]
def portal(sgn):
    face = 2.0 if sgn < 0 else 54.0
    tag = 'FRONT' if sgn < 0 else 'REAR'
    fo = face + sgn * 3.5
    set_group('ARCHES_ALL', 'ARCH_MAIN_ENTRANCE_' + tag)
    elev('Stone_White', frame_pts, 100, face, sgn, 3.5)
    box('Stone_Cream', CX0 - 0.2, CX1 + 0.2, face - 3.7 if sgn < 0 else face, face if sgn < 0 else face + 3.7, 60, 2.0)
    band = [(-AA - 2.6, 0)] + parc(2.6) + [(AA + 2.6, 0), (AA, 0)] + list(reversed(parc(0))) + [(-AA, 0)]
    elev('Stone_Cream', band, 100, fo, sgn, 1.1)
    ux = 1 if sgn < 0 else -1; yg = fo + sgn * 1.15
    for off, r in ((0.15, 0.2), (2.45, 0.16)):
        tube('Gold_Trim', [(100 + ux * u, yg, v) for (u, v) in [(-AA - off, 0)] + parc(off) + [(AA + off, 0)]], r)
    for xx in (-AA - 1.3, AA + 1.3):
        box('Stone_Cream', 100 + xx - 1.8, 100 + xx + 1.8, min(fo, fo + sgn * 2.0), max(fo, fo + sgn * 2.0), 0, 2.2)     # arch pedestals
    gy = face + sgn * 1.4
    set_group('WINDOWS_ALL', 'WINDOW_MAIN_ENTRANCE_GLASS_WALL_' + tag)
    elev('Entrance_Glass', glass_pts, 100, gy, sgn, 0.3)
    my = gy + sgn * 0.3; m0, m1 = (my - 0.12, my) if sgn < 0 else (my, my + 0.12)
    x = -AA + 2.5
    while x < AA - 0.5:
        box('Mullion_Dark', 100 + x - 0.12, 100 + x + 0.12, m0, m1, 0, zarch(x) - 0.2); x += 2.5
    z = 10.5
    while z < AZ + AH - 1:
        half = AA if z <= AZ else (math.sqrt(max(ARAD * ARAD - (z - AZ) ** 2, 0)) - AC)
        if half > 0.6: box('Mullion_Dark', 100 - half + 0.1, 100 + half - 0.1, m0, m1, z, 0.22 if z > 11 else 0.4)
        z += 4.2
    for d in range(6):
        x0 = 82 + d * 6.0; door('DOOR_MAIN', 'y', my, sgn, x0 + 0.5, x0 + 5.5, 0.15, 9.5)
    # flanking lattice panels and upper glazing
    for sx in (-1, 1):
        with part('FACADE_PANELS', 'FACADE_PANEL_LATTICE'):
            ogee_panel(100 + sx * 31.0, 7.0, 2.5, 38.5, fo, sgn)
    for (xa, xb) in [(CX0 + 1.0, 75.5), (76.5, 87.5), (88.5, 99.5), (100.5, 111.5), (112.5, 123.5), (124.5, CX1 - 1.0)]:
        window('WINDOW_MAIN', 'y', fo, sgn, xa, xb, 41.4 if (xa < 76 or xb > 124) else 42.2, 48.6, 'Interior_Warm', nm=2, sill=False)
    # sign band across the whole block
    set_group('SIGNAGE_ALL', 'SIGN_MAIN_ILMA_GLOBAL_ACADEMY_' + tag)
    b0, b1 = (fo - 0.25, fo) if sgn < 0 else (fo, fo + 0.25)
    box('Islamic_Green', CX0 - 0.4, CX1 + 0.4, b0, b1, 50.2, 9.6)
    image_plane('Sign_ILMA', CX0, CX1, 50.4, 59.6, b0 - 0.02 if sgn < 0 else b1 + 0.02, sgn)
    f0, f1 = (b0 - 0.2, b1) if sgn < 0 else (b0, b1 + 0.2)
    for zz in (49.8, 59.8): box('Gold_Trim', CX0 - 0.6, CX1 + 0.6, f0, f1, zz, 0.4)
    box('Light_Strip', CX0 - 0.5, CX1 + 0.5, f0 - 0.05 if sgn < 0 else f1, f0 if sgn < 0 else f1 + 0.05, 49.5, 0.3)
    TEXTS.append(('ILMA GLOBAL ACADEMY', 104.5 if sgn < 0 else 95.5, (b0 - 0.03) if sgn < 0 else (b1 + 0.03), 55.0, 56.0, 6.2, 'Letter_Cream', sgn, 'SIGN_3D_TEXT_ILMA_GLOBAL_ACADEMY_' + tag))
    dx = 135.0 if sgn < 0 else 65.0
    elev('Letter_Gold', [(0, -0.9), (0.6, 0), (0, 0.9), (-0.6, 0)], dx, b0 - 0.02 if sgn < 0 else b1 + 0.02, sgn, 0.15, 55.0)
    set_group('STAIRS_ALL', 'STAIR_MAIN_ENTRANCE_' + tag)
    for s_ in range(3):
        if sgn < 0: box('Stone_Cream', 82 - s_ * 1.5, 118 + s_ * 1.5, fo - 2.0 * (s_ + 1) - 2.0, fo - 2.0 * s_ - 2.0, 0, 0.6 * (3 - s_))
        else: box('Stone_Cream', 82 - s_ * 1.5, 118 + s_ * 1.5, fo + 2.0 * s_ + 2.0, fo + 2.0 * (s_ + 1) + 2.0, 0, 0.6 * (3 - s_))
    if sgn < 0: box('Stone_Cream', 80, 120, fo - 2.0, fo, 0, 1.8)
    else: box('Stone_Cream', 80, 120, fo, fo + 2.0, 0, 1.8)
portal(-1); portal(1)
set_group('Main Building', 'Central Block')

# ---- domes
DOME_PROF = [(0, 1.0), (0.12, 0.995), (0.25, 0.97), (0.38, 0.92), (0.5, 0.85), (0.62, 0.75), (0.73, 0.62), (0.83, 0.47), (0.91, 0.31), (0.97, 0.15), (1.0, 0.04), (1.04, 0)]
def dome_set(cx, cy, z0, rd, drum_h, nwin, ribs, rail):
    tag = CUR[1].upper().replace(' ', '_'); prev = list(CUR)
    set_group('DOMES_ALL', tag + '_BASE_DRUM')
    lathe('Stone_White', [(0, rd + 1.0), (1.0, rd + 1.0), (1.0, rd), (drum_h, rd), (drum_h, rd + 1.0), (drum_h + 1.2, rd + 1.0)], (cx, cy, z0), 64)
    lathe('Gold_Trim', [(0, rd + 1.06), (0.35, rd + 1.06)], (cx, cy, z0 + drum_h + 0.5), 64)
    lathe('Light_Strip', [(0, rd + 1.04), (0.15, rd + 1.04)], (cx, cy, z0 + 1.05), 64)
    ww = min(2 * rd * math.sin(math.radians(180.0 / nwin)) * 0.74, 4.0); hh = drum_h - 2.2
    wpts = [(-ww / 2, 0), (ww / 2, 0)] + [((ww / 2) * math.cos(math.radians(a)), hh - ww / 2 + (ww / 2) * math.sin(math.radians(a))) for a in range(0, 181, 15)]
    for k in range(nwin):
      with part('WINDOWS_ALL', 'WINDOW_' + tag):
        a = math.radians(360.0 * k / nwin + 90.0)
        n = Vector((math.cos(a), math.sin(a), 0)); t = Vector((-n.y, n.x, 0))
        p = Vector((cx, cy, z0 + 1.6)) + n * (rd - 0.05)
        add_prism('Interior_Warm', wpts, p, t, (0, 0, 1), n, 0.15)
        fr = [(u * 1.15, v * 1.06 - 0.1) for (u, v) in wpts]
        add_prism('Gold_Trim', fr, p - n * 0.02, t, (0, 0, 1), n, 0.08)
    base = z0 + drum_h + 1.2
    dprof = [(t * rd, f * rd) for (t, f) in DOME_PROF]
    set_group('DOMES_ALL', tag + '_GLASS_SHELL')
    nseg = ribs * 4; bm = bmf('Dome_Green'); SMOOTH.add('Dome_Green'); rings = []
    for (z, r) in dprof:
        if r <= 1e-6: rings.append([bm.verts.new((cx, cy, base + z))]); continue
        rings.append([bm.verts.new((cx + r * (1 + 0.022 * math.cos(ribs * (2 * math.pi * k / nseg - math.pi / 2))) * math.cos(2 * math.pi * k / nseg),
                                    cy + r * (1 + 0.022 * math.cos(ribs * (2 * math.pi * k / nseg - math.pi / 2))) * math.sin(2 * math.pi * k / nseg), base + z)) for k in range(nseg)])
    for a_, b_ in zip(rings[:-1], rings[1:]):
        if len(b_) == 1:
            for k in range(nseg): bm.faces.new([a_[k], a_[(k + 1) % nseg], b_[0]])
        else:
            for k in range(nseg): bm.faces.new([a_[k], a_[(k + 1) % nseg], b_[(k + 1) % nseg], b_[k]])
    bm.faces.new(list(reversed(rings[0])))
    set_group('DOME_DECORATIONS', tag + '_GOLD_RIBS_AND_PANEL_DIVISIONS')
    for k in range(ribs):
        a = math.radians(360.0 * k / ribs + 90.0)
        tube('Gold_Trim', [(cx + (r * 1.022 + 0.03) * math.cos(a), cy + (r * 1.022 + 0.03) * math.sin(a), base + z) for (z, r) in dprof[:-1]], 0.028 * rd / 4)
    for (z, r) in dprof[2:9:2]:
        tube('Gold_Trim', [(cx + (r + 0.04) * math.cos(math.radians(q * 5)), cy + (r + 0.04) * math.sin(math.radians(q * 5)), base + z) for q in range(73)], 0.03 * rd / 4)
    tube('Gold_Trim', [(cx + (rd + 0.1) * math.cos(math.radians(q * 5)), cy + (rd + 0.1) * math.sin(math.radians(q * 5)), base + 0.1) for q in range(73)], 0.09 * rd / 4)
    set_group('DOME_DECORATIONS', tag + '_CROWN_AND_CRESCENT')
    top = base + 1.04 * rd; s = rd / 15.0 * (1.5 if rd > 12 else 1.15)
    lathe('Gold_Trim', [(0, 3.4 * s), (0.6 * s, 3.0 * s), (1.4 * s, 2.0 * s), (2.2 * s, 1.0 * s), (2.8 * s, 0.45 * s)], (cx, cy, top - 1.0 * s), 32, smooth=True)
    lathe('Gold_Trim', [(0, 1.0 * s), (0.7 * s, 1.0 * s), (1.3 * s, 0.45 * s), (2.4 * s, 1.0 * s), (3.4 * s, 0.45 * s), (4.2 * s, 0.25 * s), (5.0 * s, 0.25 * s)], (cx, cy, top - 0.4), 24, smooth=True)
    cr = []
    for an in range(50, 311, 10): cr.append((math.cos(math.radians(an)), math.sin(math.radians(an))))
    for an in range(287, 72, -10): cr.append((0.45 + 0.8 * math.cos(math.radians(an)), 0.8 * math.sin(math.radians(an))))
    cr = [(p[1] * 1.6 * s, p[0] * 1.6 * s + 1.6 * s) for p in cr]
    elev('Gold_Trim', cr, cx, cy + 0.15 * s, -1, 0.3 * s, top + 4.4 * s)
    if rd > 12:
        set_group('DOME_DECORATIONS', tag + '_TERRACE_RING')
        rt = rd + 3.2
        lathe('Stone_White', [(0, rt), (1.6, rt), (1.6, rt + 0.7), (0, rt + 0.7)], (cx, cy, z0), 72)
        lathe('Gold_Trim', [(0, rt + 0.75), (0.25, rt + 0.75)], (cx, cy, z0 + 1.3), 72)
        lathe('Light_Strip', [(0, rt - 0.05), (0.2, rt - 0.05)], (cx, cy, z0 + 1.6), 72)
        lathe('Stone_Cream', [(0, rt), (0.3, rt)], (cx, cy, z0 - 0.25), 72)
        for k in range(24):
            a = math.radians(15 * k); box('Stone_Cream', cx + (rt + 0.35) * math.cos(a) - 0.45, cx + (rt + 0.35) * math.cos(a) + 0.45, cy + (rt + 0.35) * math.sin(a) - 0.45, cy + (rt + 0.35) * math.sin(a) + 0.45, z0, 2.2)
    if rail:
        set_group('DOME_DECORATIONS', tag + '_RAIL_AND_PLATFORM')
        for k in range(36):
            a = math.radians(10 * k); lathe('Shrub', [(0, 0.0), (0.01, 0.9), (0.8, 1.1), (1.5, 0)], (cx + (rd + 1.7) * math.cos(a), cy + (rd + 1.7) * math.sin(a), z0), 8, smooth=True)
        rr = rd + 2.4
        tube('Gold_Trim', [(cx + rr * math.cos(math.radians(360.0 * k / 64)), cy + rr * math.sin(math.radians(360.0 * k / 64)), z0 + 2.6) for k in range(65)], 0.14)
        for k in range(16):
            a = math.radians(360.0 * k / 16)
            box('Gold_Trim', cx + rr * math.cos(a) - 0.1, cx + rr * math.cos(a) + 0.1, cy + rr * math.sin(a) - 0.1, cy + rr * math.sin(a) + 0.1, z0, 2.6)
        box('Stone_Cream', cx - rr - 0.4, cx + rr + 0.4, cy - rr - 0.4, cy + rr + 0.4, z0 - 0.3, 0.3)
    set_group(*prev)

set_group('Main Building', 'Dome Central'); dome_set(100, 28, 63.4, 21.0, 10.0, 28, 44, False)
set_group('Main Building', 'Dome West'); dome_set(-20, 21, 67.9, 11.0, 5.0, 12, 28, True)
set_group('Main Building', 'Dome East'); dome_set(220, 21, 67.9, 11.0, 5.0, 12, 28, True)

# ---- roof equipment
def solar(x0, x1, y0, y1, z):
    nx = int((x1 - x0) / 6.0); ny = int((y1 - y0) / 4.0)
    for i in range(nx):
        for j in range(ny):
          with part('SOLAR_PANELS', 'SOLAR_PANEL'):
            px = x0 + i * 6.0; py = y0 + j * 4.0
            for yy in (py + 0.5, py + 2.9): box('Steel_Grey', px + 0.2, px + 5.4, yy, yy + 0.2, z, 0.25)          # rails
            box('Steel_Grey', px + 0.5, px + 0.75, py + 0.4, py + 3.2, z, 0.6); box('Steel_Grey', px + 4.85, px + 5.1, py + 0.4, py + 3.2, z, 0.6)
            box('Steel_Grey', px + 0.5, px + 0.75, py + 2.6, py + 3.2, z, 1.3); box('Steel_Grey', px + 4.85, px + 5.1, py + 2.6, py + 3.2, z, 1.3)
            o = Vector((px, py, z + 0.6)); U = (1, 0, 0); V = (0, math.cos(0.2), math.sin(0.2)); N = Vector((0, -math.sin(0.2), math.cos(0.2)))
            add_prism('Steel_Grey', [(0, 0), (5.6, 0), (5.6, 3.6), (0, 3.6)], o, U, V, N, 0.15)                     # frame
            add_prism('Solar_Panel', [(0.12, 0.12), (5.48, 0.12), (5.48, 3.48), (0.12, 3.48)], o + N * 0.15, U, V, N, 0.05)   # glass
            for q in range(1, 6): add_prism('Steel_Grey', [(0.12 + 5.36 * q / 6 - 0.02, 0.12), (0.12 + 5.36 * q / 6 + 0.02, 0.12), (0.12 + 5.36 * q / 6 + 0.02, 3.48), (0.12 + 5.36 * q / 6 - 0.02, 3.48)], o + N * 0.2, U, V, N, 0.01)
            for q in range(1, 4): add_prism('Steel_Grey', [(0.12, 0.12 + 3.36 * q / 4 - 0.02), (5.48, 0.12 + 3.36 * q / 4 - 0.02), (5.48, 0.12 + 3.36 * q / 4 + 0.02), (0.12, 0.12 + 3.36 * q / 4 + 0.02)], o + N * 0.2, U, V, N, 0.01)
set_group('Main Building', 'Roof Solar Arrays')
for gx in (5.6, 19.4, 33.2):                      # solar in groups of 2 columns x 2 bands, with maintenance walkways (reference)
    for (y0, y1) in ((9.0, 25.2), (27.6, 43.8)):
        solar(gx, gx + 12.0, y0, y1, 61.6); solar(200 - gx - 12.0, 200 - gx, y0, y1, 61.6)
solar(63, 75.2, 36, 53.5, 63.4); solar(124.8, 137, 36, 53.5, 63.4)
solar(-42, 2, 38, 55, 67.6); solar(198, 242, 38, 55, 67.6)
solar(-42, -32, 6, 34, 67.6); solar(-8, 2, 6, 34, 67.6); solar(198, 208, 6, 34, 67.6); solar(232, 242, 6, 34, 67.6)
set_group('Main Building', 'Roof Stair Kiosks')
for x in ():
    box('Stone_White', x - 4, x + 4, 49, 54, 61.6, 6); box('Gold_Trim', x - 4.3, x + 4.3, 48.7, 54.3, 67.6, 0.5)
set_group('Main Building', 'Roof Floodlights')
FLOODS = [(-41, 53), (1, 53), (199, 53), (241, 53)]
for (x, y) in FLOODS:
    box('Steel_Grey', x - 0.2, x + 0.2, y - 0.2, y + 0.2, 67.6, 12)
    box('Flood_Light', x - 1.8, x + 1.8, y - 0.4, y + 0.4, 79.6, 2.2)
set_group('Main Building', 'Roof Decks, Parapets & HVAC')
for (x0, x1, y0, y1, z) in [(4.2, 49.8, 6.3, 53.7, 61.6), (150.2, 195.8, 6.3, 53.7, 61.6), (CX0 + 0.5, CX1 - 0.5, 2.5, 53.5, 63.4), (-43.2, 3.2, 0.8, 55.2, 67.6), (196.8, 243.2, 0.8, 55.2, 67.6)]:
    box('Roof_Grey', x0, x1, y0, y1, z, 0.08)
for (x0, x1) in [(4, 50), (150, 196)]:
    for (y0, y1) in [(5.5, 6.3), (53.7, 54.5)]:
        box('Stone_White', x0, x1, y0, y1, 61.6, 2.4); box('Gold_Trim', x0, x1, y0 - 0.05, y1 + 0.05, 63.9, 0.15)
        for xx in [x0 + 0.5 + k * (x1 - x0 - 1) / 11 for k in range(12)]: box('Stone_Cream', xx - 0.45, xx + 0.45, y0 - 0.1, y1 + 0.1, 61.6, 3.2)
for (x0, x1, y0, y1) in [(-44, 4, 0, 1.0), (-44, 4, 55, 56), (196, 244, 0, 1.0), (196, 244, 55, 56)]:
    box('Stone_White', x0, x1, y0, y1, 67.6, 2.2)
    for xx in [x0 + 1 + k * (x1 - x0 - 2) / 5 for k in range(6)]: box('Stone_Cream', xx - 0.5, xx + 0.5, y0 - 0.1, y1 + 0.1, 67.6, 3.0)
def hvac(x, y, z):
    box('Steel_Grey', x - 1.6, x + 1.6, y - 1.1, y + 1.1, z, 1.8); lathe('Mullion_Dark', [(0, 0.8), (0.12, 0.8)], (x, y, z + 1.8), 14)
for (x, y) in [(66, 5), (70.5, 5), (129.5, 5), (134, 5), (68, 30), (132, 30)]: hvac(x, y, 63.5)
for (x, y) in [(22, 47.6), (28, 47.6), (34, 47.6), (166, 47.6), (172, 47.6), (178, 47.6)]: hvac(x, y, 61.7)
set_group('Main Building', 'Roof Stair Rooms')
def stair_room(x0, x1, y0, y1, z):
    h = 8.0; xc = (x0 + x1) / 2
    box('Stone_White', x0, x1, y0, y1, z, h)
    box('Stone_Cream', x0 - 0.4, x1 + 0.4, y0 - 0.4, y1 + 0.4, z + h, 0.6)
    box('Gold_Trim', x0 - 0.45, x1 + 0.45, y0 - 0.45, y0 - 0.4, z + h + 0.15, 0.25)
    for (a0, a1, b0, b1) in ((x0 - 0.4, x1 + 0.4, y0 - 0.4, y0 + 0.1), (x0 - 0.4, x1 + 0.4, y1 - 0.1, y1 + 0.4), (x0 - 0.4, x0 + 0.1, y0 - 0.4, y1 + 0.4), (x1 - 0.1, x1 + 0.4, y0 - 0.4, y1 + 0.4)):
        box('Stone_White', a0, a1, b0, b1, z + h + 0.6, 1.2)
    box('Interior_Warm', xc - 1.8, xc + 1.8, y0 - 0.08, y0, z + 0.2, 6.6)          # door to the roof
    box('Mullion_Dark', xc - 2.0, xc + 2.0, y0 - 0.14, y0 - 0.06, z + 6.8, 0.25)
    box('Light_Strip', xc - 0.25, xc + 0.25, y0 - 0.2, y0 - 0.12, z + 7.2, 0.5)
    box('Stone_Cream', xc - 2.2, xc + 2.2, y0 - 2.0, y0, z, 0.3)                    # landing
for (x0, x1) in [(5.5, 16.5), (183.5, 194.5)]: stair_room(x0, x1, 46.5, 53.7, 61.6)
for (x0, x1) in [(42.0, 49.4), (150.6, 158.0)]: stair_room(x0, x1, 47.5, 53.7, 61.6)
set_group('Main Building', 'Roof Decks, Parapets & HVAC')
for (x0, x1, y0, y1) in [(CX0, CX1, 2.0, 2.8), (CX0, CX1, 53.2, 54.0), (CX0, CX0 + 0.8, 2.0, 54.0), (CX1 - 0.8, CX1, 2.0, 54.0)]:   # centre roof parapet
    box('Stone_White', x0, x1, y0, y1, 63.4, 2.2); box('Gold_Trim', x0, x1, y0 - 0.05, y1 + 0.05, 65.5, 0.15)
for xx in [CX0 + 0.6 + k * (CX1 - CX0 - 1.2) / 12 for k in range(13)]:
    for (y0, y1) in [(1.9, 2.9), (53.1, 54.1)]: box('Stone_Cream', xx - 0.45, xx + 0.45, y0, y1, 63.4, 2.9)
for (x0, x1) in [(-44, -43), (3, 4), (196, 197), (243, 244)]:                                          # corner roof side parapets
    box('Stone_White', x0, x1, 1.0, 55.0, 67.6, 2.2)


# ---------------------------------------------------------------- bigger campus (user: building wider + deeper, height kept; bigger football ground)
# 1) each corner block moves out by DXW and a new flush pier + 3-bay wing fills the gap (same rhythm as the existing wing)
# 2) the building gets deeper: y in [0, 56] stretches by DK, the back moves back; domes move whole
# 3) the site is remapped with CMX/CMY (field zone scaled FSX x FSY, everything outside shifted) after the old XM warp
DXW = float(os.environ.get('ILMA_WIDEN', '37'))
DK = float(os.environ.get('ILMA_DEEP', '1.5'))
FSX, FSY = 1 + DXW / 84.0, float(os.environ.get('ILMA_FSY', '1.35'))
BD = 56.0 * DK
def CMY(y):
    if y < -205: return y - 130 * (FSY - 1)
    if y < -75: return -75 + (y + 75) * FSY
    if y <= 0: return y
    if y < 56: return y * DK
    return y + 56 * (DK - 1)
def CMX(x, y):
    if y < -230:                                   # gate zone: towers and gate block keep their size, gate wings stretch
        if 72 <= x <= 128: return x
        if 16 <= x < 72: return -21.0 + (x - 16) * 93.0 / 56.0 if DXW == 37 else 16 - DXW + (x - 16) * (56 + DXW) / 56.0
        if 128 < x <= 184: return 221.0 - (184 - x) * 93.0 / 56.0 if DXW == 37 else 184 + DXW - (184 - x) * (56 + DXW) / 56.0
    if x < 16: return x - DXW
    if x > 184: return x + DXW
    return 100 + (x - 100) * FSX
def CM(x, y): return CMX(x, y), CMY(y)
def _islands(bm, n0):
    bm.verts.index_update(); bm.verts.ensure_lookup_table(); seen = set(); out = []
    for v in bm.verts[n0:]:
        if v.index in seen: continue
        isl = []; st = [v]; seen.add(v.index)
        while st:
            a = st.pop(); isl.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in seen and b.index >= n0: seen.add(b.index); st.append(b)
        out.append(isl)
    return out
def _snap(): return ({k: len(g['bm'].verts) for k, g in GROUPS.items()}, len(TUBES), set(bpy.data.objects), len(TEXTS), len(LIGHTS) if 'LIGHTS' in globals() else 0)
def _apply(snap, f, whole_group, rigid):
    """f(x, y) -> (x', y'); whole_group(key) -> the group moves as one piece; rigid(xs, ys) -> an island moves as one piece"""
    vc, tn, objs, txn, ln = snap; gd = {}
    def mv(xs, ys):
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2; nx, ny = f(cx, cy); return nx - cx, ny - cy
    for k, g in GROUPS.items():
        bm = g['bm']; n0 = vc.get(k, 0)
        if len(bm.verts) <= n0: continue
        isls = _islands(bm, n0)
        if whole_group(k):
            allv = [v for i in isls for v in i]; d = mv([q.co.x for q in allv], [q.co.y for q in allv]); gd[k] = d
            for q in allv: q.co.x += d[0]; q.co.y += d[1]
            continue
        for isl in isls:
            xs = [q.co.x for q in isl]; ys = [q.co.y for q in isl]
            if rigid(xs, ys):
                d = mv(xs, ys)
                for q in isl: q.co.x += d[0]; q.co.y += d[1]
            else:
                for q in isl: q.co.x, q.co.y = f(q.co.x, q.co.y)
    for i in range(tn, len(TUBES)):
        coll, name, mat, pts, r = TUBES[i]; xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        if whole_group((coll, name)) or rigid(xs, ys):
            d = gd.get((coll, name)) or mv(xs, ys); pts = [(p[0] + d[0], p[1] + d[1], p[2]) for p in pts]
        else: pts = [(*f(p[0], p[1]), p[2]) for p in pts]
        TUBES[i] = (coll, name, mat, pts, r)
    for o in set(bpy.data.objects) - objs:
        if o.type == 'MESH' and o.data and len(o.data.vertices):
            M = o.matrix_world; W = [M @ v.co for v in o.data.vertices]; xs = [w.x for w in W]; ys = [w.y for w in W]
            cn = o.users_collection[0].name if o.users_collection else ''
            if whole_group((cn, o.name)) or rigid(xs, ys): d = mv(xs, ys); o.location.x += d[0]; o.location.y += d[1]
            else:
                Mi = M.inverted()
                for v, w in zip(o.data.vertices, W): w.x, w.y = f(w.x, w.y); v.co = Mi @ w
        elif o.type == 'MESH': pass
        else: o.location.x, o.location.y = f(o.location.x, o.location.y)
    for i in range(txn, len(TEXTS)):
        t = list(TEXTS[i]); t[1], t[2] = f(t[1], t[2]); TEXTS[i] = tuple(t)
    if 'LIGHTS' in globals():
        for i in range(ln, len(LIGHTS)):
            L = list(LIGHTS[i]); L[0] = (*f(L[0][0], L[0][1]), L[0][2]); LIGHTS[i] = tuple(L)
_S_ALL = ({}, 0, set(o for o in bpy.data.objects if o.type != 'MESH'), 0, 0)
if DXW > 0:
    _apply(_S_ALL, lambda x, y: ((x - DXW if x < 4 else x + DXW if x > 196 else x), y), lambda k: False, lambda xs, ys: True)
    CW0, CW1 = CW0 - DXW, CW1 - DXW
    FLOODS = [((x - DXW if x < 4 else x + DXW if x > 196 else x), y) for (x, y) in FLOODS]
    _nw = 4.0 - DXW                                # new west segment: flush pier [_nw, _nw + 10] + wing [_nw + 10, 4]
    pier(_nw, _nw + 10, 60, 6.0, 54.0, False); pier(200 - _nw - 10, 200 - _nw, 60, 6.0, 54.0, False)
    wing(_nw + 10, 4, max(1, int(round((DXW - 10) / 9.0)))); wing(196, 190 - _nw, max(1, int(round((DXW - 10) / 9.0))))
    set_group('Main Building', 'Roof Decks, Parapets & HVAC')
    for (x0, x1) in [(_nw, 4.0), (196.0, 200 - _nw)]:
        box('Roof_Grey', x0 + 0.2, x1 - 0.2, 6.3, 53.7, 61.6, 0.08)
        for (y0, y1) in [(5.5, 6.3), (53.7, 54.5)]:
            box('Stone_White', x0, x1, y0, y1, 61.6, 2.4); box('Gold_Trim', x0, x1, y0 - 0.05, y1 + 0.05, 63.9, 0.15)
            for xx in [x0 + 0.5 + k * (x1 - x0 - 1) / 8 for k in range(9)]: box('Stone_Cream', xx - 0.45, xx + 0.45, y0 - 0.1, y1 + 0.1, 61.6, 3.2)
    for (x, y) in [(_nw + 14, 47.6), (_nw + 22, 47.6), (186 - _nw, 47.6), (178 - _nw, 47.6)]: hvac(x, y, 61.7)
    set_group('Main Building', 'Roof Solar Arrays')
    for gx in (_nw + 1.6, _nw + 1.6 + 13.8):
        if gx + 12 > 3.8: continue
        for (y0, y1) in ((9.0, 25.2), (27.6, 43.8)):
            solar(gx, gx + 12.0, y0, y1, 61.6); solar(200 - gx - 12.0, 200 - gx, y0, y1, 61.6)
if DK != 1:
    _apply(_S_ALL, lambda x, y: (x, (y if y <= 0 else y * DK if y < 56 else y + 56 * (DK - 1))),
           lambda k: 'DOME' in k[1].upper(), lambda xs, ys: max(ys) - min(ys) < 12)
    FLOODS = [(x, y + 56 * (DK - 1)) for (x, y) in FLOODS]

# Site warp: x in [-20, 220] unchanged, beyond -48 / 248 shifted 26 ft outward, linear in between.
SPREAD = 26.0
def XM(x):
    if -20 <= x <= 220: return x
    if x < -48: return x - SPREAD
    if x > 248: return x + SPREAD
    return -20 + (x + 20) * (28 + SPREAD) / 28 if x < 0 else 220 + (x - 220) * (28 + SPREAD) / 28
_vc = {k: len(g['bm'].verts) for k, g in GROUPS.items()}; _tn = len(TUBES); _ln = len(LIGHTS) if 'LIGHTS' in globals() else 0
_objs = set(bpy.data.objects); _txn = len(TEXTS)
exec(open(os.path.join(HERE, 'site_campus.py')).read())
def _warp_site():
    for k, g in GROUPS.items():
        bm = g['bm']; bm.verts.index_update(); bm.verts.ensure_lookup_table(); n0 = _vc.get(k, 0)
        new = [v for v in bm.verts[n0:]]
        if not new: continue
        seen = set()
        for v in new:                                # rigid islands (trees, palms, lamps, people, cars) move whole; big ones stretch
            if v.index in seen: continue
            isl = []; stack = [v]; seen.add(v.index)
            while stack:
                a = stack.pop(); isl.append(a)
                for e in a.link_edges:
                    b = e.other_vert(a)
                    if b.index not in seen and b.index >= n0: seen.add(b.index); stack.append(b)
            xs = [q.co.x for q in isl]
            if max(xs) - min(xs) < 24:
                cx = (min(xs) + max(xs)) / 2; d = XM(cx) - cx
                for q in isl: q.co.x += d
            else:
                for q in isl: q.co.x = XM(q.co.x)
    for i in range(_tn, len(TUBES)):
        coll, name, mat, pts, r = TUBES[i]
        xs = [pp[0] for pp in pts]
        if max(xs) - min(xs) < 24:
            d = XM((min(xs) + max(xs)) / 2) - (min(xs) + max(xs)) / 2; pts = [(pp[0] + d, pp[1], pp[2]) for pp in pts]
        else: pts = [(XM(pp[0]), pp[1], pp[2]) for pp in pts]
        TUBES[i] = (coll, name, mat, pts, r)
    for o in set(bpy.data.objects) - _objs:
        if o.type == 'MESH' and o.data:
            M = o.matrix_world
            for v in o.data.vertices:
                w = M @ v.co; w.x = XM(w.x); v.co = M.inverted() @ w
        else: o.location.x = XM(o.location.x)
    for i in range(_txn, len(TEXTS)):
        t = list(TEXTS[i]); t[1] = XM(t[1]); TEXTS[i] = tuple(t)
    if 'LIGHTS' in globals():
        for i in range(_ln, len(LIGHTS)):
            L = list(LIGHTS[i]); L[0] = (XM(L[0][0]), L[0][1], L[0][2]); LIGHTS[i] = tuple(L)
_warp_site()
_WHOLE = ('COURT', 'GATE TOWER', 'GATE DOME', 'GATE LEAF', 'SIGN_MAIN_GATE', 'PALM TREE', 'CAR ', 'LIGHT POLE', 'FOUNTAIN', 'WALL PILLAR')
_STRETCH = ('FOOTBALL', 'GRANDSTAND', 'WALKWAY', 'GROUND LAWN', 'HEDGES', 'FRONT PLAZA', 'ROADS', 'SIDE & REAR', 'GATE PLAZA', 'GATE WING', 'WALL SECTION')
def _site_whole(k): n = (k[0] + ' ' + k[1]).upper(); return k[0] == 'Campus Buildings' or any(w in n for w in _WHOLE)
def _site_rigid(xs, ys): return (max(xs) - min(xs) < 24 and max(ys) - min(ys) < 24)
def _apply_site2():
    snap = (_vc, _tn, _objs, _txn, _ln)
    st = lambda k: any(w in (k[0] + ' ' + k[1]).upper() for w in _STRETCH)
    vc, tn, objs, txn, ln = snap
    # build a per-key snapshot where non-stretch groups are skipped in pass A and stretch groups skipped in pass B
    vcA = {k: (vc.get(k, 0) if st(k) else len(g['bm'].verts)) for k, g in GROUPS.items()}
    vcB = {k: (len(g['bm'].verts) if st(k) else vc.get(k, 0)) for k, g in GROUPS.items()}
    tubes = TUBES[tn:]
    TUBES[tn:] = [t for t in tubes if st((t[0], t[1]))]; nA = len(TUBES)
    _apply((vcA, tn, set(bpy.data.objects), len(TEXTS), len(LIGHTS) if 'LIGHTS' in globals() else 0), CM, lambda k: False, lambda xs, ys: False)
    TUBES[nA:] = [t for t in tubes if not st((t[0], t[1]))]
    _apply((vcB, nA, objs, txn, ln), CM, _site_whole, _site_rigid)
_apply_site2()

# ---------------------------------------------------------------- materialise grouped meshes (one named object per component group)
for (coll, name), g in GROUPS.items():
    me = bpy.data.meshes.new(name); g['bm'].to_mesh(me); g['bm'].free()
    for m in g['mats']: me.materials.append(MATS[m])
    for p in me.polygons:
        if g['mats'][p.material_index] in SMOOTH: p.use_smooth = True
    if len(me.vertices):
        xs = [v.co for v in me.vertices]; c = Vector((sum(v.x for v in xs), sum(v.y for v in xs), min(v.z for v in xs)))
        c.x /= len(xs); c.y /= len(xs); me.transform(Matrix.Translation(-c))
    else: c = Vector((0, 0, 0))
    ob = bpy.data.objects.new(name, me); ob.location = c
    get_coll(coll, name).objects.link(ob)
TG = {}
for (coll, name, mat, pts, r) in TUBES:
    TG.setdefault((coll, name, mat), []).append((pts, r))
for (coll, name, mat), lst in TG.items():
    cu = bpy.data.curves.new(f'{name} {mat} tubes', 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = 1.0; cu.bevel_resolution = 1; cu.use_fill_caps = True
    for pts, r in lst:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = r
    ob = bpy.data.objects.new(f'{name} - {mat} Tubes', cu); ob.data.materials.append(MATS[mat])
    get_coll(coll, name).objects.link(ob)

# ---------------------------------------------------------------- main-building height compression (match reference proportions ~4:1)
def _in_fp(x0, x1, y0, y1): return x0 > -2 - DXW and x1 < 202 + DXW and y0 > -9 and y1 < BD + 4
if ZS < 1:
    bpy.context.view_layer.update()
    SZ = Matrix.Scale(ZS, 4, (0, 0, 1))
    for o in list(scene.objects):
        if o.type not in ('MESH', 'CURVE'): continue
        bb = [o.matrix_world @ Vector(v) for v in o.bound_box]
        xs_ = [v.x for v in bb]; ys_ = [v.y for v in bb]; zs_ = [v.z for v in bb]
        if not _in_fp(min(xs_), max(xs_), min(ys_), max(ys_)) or max(zs_) <= 3: continue
        cn = (o.users_collection[0].name if o.users_collection else '').upper(); on = o.name.upper()
        rigid = ('DOME' in cn or 'DOME' in on or 'TREE' in cn or 'PLANT' in cn or 'PALM' in on or 'LANDSCAP' in cn or 'PEOPLE' in cn)
        if rigid and min(zs_) > 20: o.location.z -= (1 - ZS) * min(zs_)
        elif rigid: continue
        else: o.matrix_world = SZ @ o.matrix_world
for (b_, cx_, y_, cz_, mw_, mh_, mat_, fc_, nm_) in TEXTS:
    if ZS < 1 and 0 <= cx_ <= 200 and -3 < y_ < BD + 4: cz_ *= ZS
    text3d(b_, cx_, y_, cz_, mw_, mh_, mat_, fc_, name=nm_)

# ---------------------------------------------------------------- bow-fronted corner blocks (round front under the side domes)
# The front of each corner block curves outward like the reference: the ends meet the wings at y = 0,
# the middle comes forward by BOW feet. Everything on the block bends with it; domes, trees, people and
# planters move as a whole, so nothing floats or cuts into the curved wall.
BOW = float(os.environ.get('ILMA_BOW', '6.0'))
def bow_block(x0, x1, s, D=56.0):
    import bmesh
    xm, hw = (x0 + x1) / 2, (x1 - x0) / 2; R = (hw * hw + s * s) / (2 * s)
    def off(x): x = min(max(x, x0), x1); return s - (R - math.sqrt(R * R - (x - xm) ** 2))
    def dy(x, y): return -off(x) if y < 0 else (-off(x) * (1 - y / D) if y < D else 0.0)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    for o in list(scene.objects):
        if o.type not in ('MESH', 'CURVE', 'FONT'): continue
        bb = [o.matrix_world @ Vector(v) for v in o.bound_box]
        xs_ = [v.x for v in bb]; ys_ = [v.y for v in bb]; zs_ = [v.z for v in bb]
        if min(xs_) < x0 - 0.6 or max(xs_) > x1 + 0.6 or min(ys_) > D or max(ys_) < -14 or max(zs_) <= 0.35: continue
        cn = (o.users_collection[0].name if o.users_collection else '').upper(); on = o.name.upper()
        rigid = any(k in cn or k in on for k in ('DOME', 'TREE', 'PLANT', 'PALM', 'LANDSCAP', 'PEOPLE', 'PERSON', 'LAMP', 'FLOWER', 'SHRUB'))
        cx_, cy_ = (min(xs_) + max(xs_)) / 2, (min(ys_) + max(ys_)) / 2
        if rigid:
            o.location.y += dy(cx_, cy_); continue
        if o.type in ('CURVE', 'FONT'):        # bake text and tubes into meshes so they can bend
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            no = bpy.data.objects.new(o.name, me); no.matrix_world = o.matrix_world.copy()
            for c in o.users_collection: c.objects.link(no)
            bpy.data.objects.remove(o, do_unlink=True); o = no
        if o.data.users > 1: o.data = o.data.copy()
        bm = bmesh.new(); bm.from_mesh(o.data); M = o.matrix_world.copy(); bm.transform(M)
        k = x0 + 0.75
        while k < x1:                            # cut every 0.75 ft so flat faces can curve
            geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
            bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(k, 0, 0), plane_no=(1, 0, 0))
            k += 0.75
        for v in bm.verts: v.co.y += dy(v.co.x, v.co.y)
        bm.transform(M.inverted()); bm.to_mesh(o.data); bm.free(); o.data.update()
if BOW > 0:
    bow_block(CW0, CW1, BOW, BD); bow_block(200 - CW1, 200 - CW0, BOW, BD)

# ---------------------------------------------------------------- lights
def light(kind, loc, energy, color, size=1.0, rot=None, spot=None):
    ld = bpy.data.lights.new(f'L_{kind}', kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    if kind == 'SPOT' and spot: ld.spot_size = spot; ld.spot_blend = 0.6
    if kind in ('POINT', 'SPOT'): ld.shadow_soft_size = size
    ob = bpy.data.objects.new(ld.name, ld); ob.location = loc
    if rot: ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    get_coll('Lighting').objects.link(ob); return ob
# warm façade uplights
for x in [6, 22, 34, 44, 58, 64, 80, 92, 100, 108, 120, 136, 142, 156, 166, 178, 194] + [4 - DXW + 12, 4 - DXW + 24, 196 + DXW - 12, 196 + DXW - 24]:
    light('SPOT', (x, -7, 0.6), 1600, (1.0, 0.70, 0.38), 0.5, (math.radians(-72), 0, 0), math.radians(70))
# dome glow
light('POINT', (100, 28 * DK, 68.0), 450, (1.0, 0.72, 0.4), 3)
light('POINT', (-20 - DXW, 21 * DK, 72), 380, (1.0, 0.72, 0.4), 2.5)
light('POINT', (220 + DXW, 21 * DK, 72), 380, (1.0, 0.72, 0.4), 2.5)
# rooftop floodlights
for (x, y) in FLOODS:
    light('SPOT', (x, y - 1, 80.5), 6000, (1.0, 0.97, 0.9), 0.5, (math.radians(55), 0, 0), math.radians(60))
# plaza lights
for (x, y) in [(30, -24), (60, -24), (140, -24), (170, -24), (100, -48), (88, -10), (112, -10), (55, -45), (145, -45)]:
    x, y = CM(x, y); light('POINT', (x, y, 12), 700, (1.0, 0.8, 0.55), 1)
light('POINT', (100, -30, 3.5), 1500, (0.4, 0.75, 1.0), 1)
for (loc, e, col, sz) in LIGHTS: light('POINT', loc, e, col, sz)
for (x, y) in [CM(16, -75), CM(184, -75), CM(16, -205), CM(184, -205)]:
    o = light('SPOT', (x, y, 47), 25000, (1, 0.97, 0.92), 1, None, math.radians(70)); d = Vector((100, CMY(-140), 0)) - Vector((x, y, 47)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

if ZS < 1:
    for o in get_coll('Lighting').objects:
        if -2 - DXW < o.location.x < 202 + DXW and -6 < o.location.y < BD + 4: o.location.z *= ZS
# ---------------------------------------------------------------- world: dusk sky
world = bpy.data.worlds.new('Dusk'); scene.world = world; world.use_nodes = True
nt = world.node_tree; bg = nt.nodes['Background']
sky = nt.nodes.new('ShaderNodeTexSky')
try:
    sky.sky_type = 'MULTIPLE_SCATTERING'
except Exception:
    try: sky.sky_type = 'NISHITA'
    except Exception: pass
try:
    sky.sun_elevation = math.radians(40.0 if os.environ.get('ILMA_LIGHT') == 'day' else 3.0); sky.sun_rotation = math.radians(250)
except Exception: pass
nt.links.new(sky.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.0 if os.environ.get('ILMA_LIGHT') == 'day' else 0.32
sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 4.5 if os.environ.get('ILMA_LIGHT') == 'day' else 1.6; sun.color = (1.0, 0.58, 0.28); sun.angle = math.radians(3)
so = bpy.data.objects.new('Sun', sun); so.rotation_euler = (math.radians(40 if os.environ.get('ILMA_LIGHT') == 'day' else 74), 0, math.radians(-28)); scene.collection.objects.link(so)

# ---------------------------------------------------------------- camera + render
CAMS = [
    ('01 Top-Down Ortho', (100, -110, 1500), (100, -110, 0), 0, 800),
    ('02 Front Elevation Ortho', (100, -420, 40), (100, 0, 40), 0, 235),
    ('03 Front Aerial', (100, -610, 560), (100, -112, 0), 33, 0),
    ('04 Rear Aerial', (100, 560, 470), (100, -110, 0), 36, 0),
    ('05 Left Side Aerial', (-560, -90, 260), (100, -90, 10), 38, 0),
    ('06 Right Side Aerial', (760, -90, 260), (100, -90, 10), 38, 0),
    ('07 Main Entrance Close-up', (100, -72, 16), (100, 2, 30), 58, 0),
    ('08 Central Dome Close-up', (100, -40, 98 * ZS), (100, 28, 84 * ZS), 42, 0),
    ('09 Football Field Aerial', (100, -360, 190), (100, -140, 0), 44, 0),
    ('10a Library & Science Close-up', (40, -150, 70), (-95, -60, 12), 48, 0),
    ('10b Sports Courts Close-up', (190, -175, 75), (293, -128, 0), 50, 0),
    ('10c Digital & Dining Close-up', (200, -290, 80), (296, -120, 10), 50, 0),
    ('10d Main Gate Close-up', (100, -370, 32), (100, -282, 24), 50, 0),
    ('10e Medical Center Close-up', (-40, -265, 50), (-103, -185, 12), 50, 0),
]
if SCHEME == 'FINAL':
    FIN = {'01 Top-Down Ortho': 'CAMERA_01_TOP_ORTHOGRAPHIC', '03 Front Aerial': 'CAMERA_02_FRONT_AERIAL', '02 Front Elevation Ortho': 'CAMERA_03_MAIN_BUILDING_FRONT',
           '07 Main Entrance Close-up': 'CAMERA_04_MAIN_ENTRANCE_CLOSEUP', '08 Central Dome Close-up': 'CAMERA_05_MAIN_DOME_CLOSEUP',
           '05 Left Side Aerial': 'CAMERA_06_LEFT_SIDE', '06 Right Side Aerial': 'CAMERA_07_RIGHT_SIDE', '04 Rear Aerial': 'CAMERA_08_REAR_VIEW',
           '09 Football Field Aerial': 'CAMERA_09_FOOTBALL_GROUND'}
    CAMS = [(FIN.get(c[0], 'CAMERA_' + c[0].replace(' ', '_').replace('&', 'AND').upper()), *c[1:]) for c in CAMS]
    CAMS.append(('CAMERA_10_COMPLETE_CAMPUS', (-330, -560, 380), (110, -100, 0), 40, 0))
    LEGACY_F = {'campus': 'CAMERA_02_FRONT_AERIAL'}
CAMS = [(c[0], (*CM(c[1][0], c[1][1]), c[1][2]), (*CM(c[2][0], c[2][1]), c[2][2]), c[3], c[4] * 1.3) for c in CAMS]
CAMOBJ = {}
for (nm, eye, tgt, fov, ortho) in CAMS:
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'VERTICAL'; cd.clip_end = 6000
    cam = bpy.data.objects.new(nm, cd); get_coll('Cameras').objects.link(cam)
    eye = Vector(eye); tgt = Vector(tgt); cam.location = eye
    if ortho:
        cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = ortho
        if nm.startswith('01'): cam.rotation_euler = (0, 0, 0)
        else: cam.rotation_euler = (tgt - eye).to_track_quat('-Z', 'Y').to_euler()
        if nm.startswith('02') or 'MAIN_BUILDING_FRONT' in nm: cd.clip_start = 409
    else:
        cd.angle = math.radians(fov); cam.rotation_euler = (tgt - eye).to_track_quat('-Z', 'Y').to_euler()
    CAMOBJ[nm] = cam
LEGACY = {'campus': '03 Front Aerial', 'front': '07 Main Entrance Close-up', 'low': '07 Main Entrance Close-up', 'campus2': '10d Main Gate Close-up'}
if CAM.startswith('custom:'):
    _e, _t, _f = CAM[7:].split(';')
    cd = bpy.data.cameras.new('Ref Match'); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(float(_f)); cd.clip_end = 5000
    cam = bpy.data.objects.new('00 Reference Match', cd); get_coll('Cameras').objects.link(cam)
    _E = Vector([float(v) for v in _e.split(',')]); _T = Vector([float(v) for v in _t.split(',')])
    cam.location = _E; cam.rotation_euler = (_T - _E).to_track_quat('-Z', 'Y').to_euler()
    CAMOBJ['00 Reference Match'] = cam; scene.camera = cam
elif CAM == 'building':
    cd = bpy.data.cameras.new('Building Aerial'); cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(36); cd.clip_end = 5000
    cam = bpy.data.objects.new('00 Main Building Aerial', cd); get_coll('Cameras').objects.link(cam)
    cam.location = (100, -205, 150); cam.rotation_euler = (Vector((100, 14, 26)) - Vector((100, -205, 150))).to_track_quat('-Z', 'Y').to_euler()
    CAMOBJ['00 Main Building Aerial'] = cam; scene.camera = cam
else:
    _d = 'CAMERA_02_FRONT_AERIAL' if SCHEME == 'FINAL' else '03 Front Aerial'
    _k = (LEGACY_F.get(CAM, CAM) if SCHEME == 'FINAL' else LEGACY.get(CAM, CAM))
    scene.camera = CAMOBJ.get(_k, CAMOBJ[_d])

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = os.environ.get('ILMA_LOOK', 'Medium High Contrast')
except Exception: pass
scene.view_settings.exposure = 0.0 if os.environ.get('ILMA_LIGHT') == 'day' else -0.35
scene.cycles.use_fast_gi = False
scene.cycles.ao_bounces_render = 0
scene.render.filepath = OUT
scene.render.threads_mode = 'AUTO'

scene.camera = CAMOBJ.get('CAMERA_02_FRONT_AERIAL' if SCHEME == 'FINAL' else '03 Front Aerial', scene.camera) if CAM == 'all' else scene.camera
if SCHEME == 'FINAL':
    _t = bpy.data.texts.new('RENDER_SETTINGS_README')
    _t.write('ILMA GLOBAL ACADEMY - render settings\nEngine: Cycles, adaptive sampling + denoise, max bounces 6 (GI), soft shadows from area/point lights.\nView transform: Standard, exposure -0.6 (evening). Daylight variant: rebuild with ILMA_LIGHT=day or raise Sun strength to 4, World strength 1.0, exposure 0.\nCameras: collection 20_CAMERAS (CAMERA_01..10 + facility close-ups).\n')
    _e = bpy.data.objects.new('RENDER_SETTINGS_INFO (see Text Editor: RENDER_SETTINGS_README)', None); get_coll('21_RENDER_SETTINGS').objects.link(_e)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, BLEND_NAME), compress=True)
print('SCENE_SAVED')
if SAMPLES > 0 and CAM == 'all':
    os.makedirs(OUT, exist_ok=True)
    for nm, cam in CAMOBJ.items():
        scene.camera = cam
        scene.render.filepath = os.path.join(OUT, nm.replace(' ', '_').replace('&', 'and') + '.png')
        bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath, flush=True)
elif SAMPLES > 0:
    bpy.ops.render.render(write_still=True)
    print('RENDER_DONE', OUT)
