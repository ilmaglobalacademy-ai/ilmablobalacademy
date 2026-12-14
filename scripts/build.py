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

principled('Stone_White', (0.82, 0.74, 0.60), 0.45)
principled('Stone_Cream', (0.80, 0.68, 0.50), 0.5)
principled('Gold_Trim', (1.0, 0.71, 0.29), 0.18, 1.0, emit=(1.0, 0.7, 0.35), estr=0.12)
principled('Islamic_Green', (0.012, 0.16, 0.08), 0.35, coat=0.4)
principled('Dome_Green', (0.015, 0.36, 0.17), 0.05, 0.0, trans=0.45, coat=1.0)
principled('Interior_Warm', (0.06, 0.03, 0.01), 0.15, emit=(1.0, 0.45, 0.10), estr=2.2, coat=1.0)
principled('Interior_Warm_Dim', (0.05, 0.03, 0.01), 0.15, emit=(1.0, 0.42, 0.10), estr=1.1, coat=1.0)
principled('Entrance_Glass', (0.06, 0.035, 0.01), 0.1, emit=(1.0, 0.50, 0.15), estr=2.4, coat=1.0)
principled('Door_Light', (1.0, 0.95, 0.85), 0.3, emit=(1.0, 0.88, 0.66), estr=10.0)
principled('Letter_Cream', (0.98, 0.95, 0.86), 0.35, emit=(1.0, 0.95, 0.85), estr=1.6)
principled('Letter_Gold', (1.0, 0.75, 0.32), 0.2, 1.0, emit=(1.0, 0.72, 0.3), estr=0.8)
principled('Light_Strip', (1.0, 0.93, 0.8), 0.3, emit=(1.0, 0.84, 0.58), estr=9.0)
principled('Mullion_Dark', (0.6, 0.42, 0.15), 0.3, 1.0)
principled('Glass_Rail', (0.75, 0.88, 0.95), 0.05, alpha=0.18)
principled('Solar_Panel', (0.02, 0.04, 0.12), 0.12, 0.6)
principled('Steel_Grey', (0.4, 0.42, 0.45), 0.4, 0.8)
principled('Flood_Light', (1, 1, 1), 0.3, emit=(1.0, 0.97, 0.9), estr=60.0)
principled('Lawn', (0.06, 0.30, 0.03), 0.8)
principled('Paving', (0.55, 0.50, 0.43), 0.55)
principled('Water', (0.05, 0.25, 0.4), 0.05, emit=(0.25, 0.65, 1.0), estr=2.5)
principled('Palm_Trunk', (0.25, 0.17, 0.1), 0.8)
principled('Palm_Leaf', (0.03, 0.18, 0.04), 0.6)
principled('Tree_Dark', (0.025, 0.12, 0.03), 0.8)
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
image_mat('Sign_ILMA', os.path.join(TEX, 'sign_blank.png'), 1.4)
image_mat('Banner_W', os.path.join(TEX, 'banner_blank_w.png'), 1.3)
image_mat('Banner_E', os.path.join(TEX, 'banner_blank_e.png'), 1.3)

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

def corner_block(x0, x1, outer, banner):
    set_group('Main Building', 'Corner Block West' if outer < 0 else 'Corner Block East')
    r, D, H = 5.0, 56.0, 66.0
    plan('Stone_White', corner_fp(x0, x1, r, 0, D), 0, H)
    plan('Stone_Cream', corner_fp(x0, x1, r, 0.4, D), H, 1.6)
    plan('Gold_Trim', corner_fp(x0, x1, r, 0.5, D - 0.5), H + 0.4, 0.3)
    WP = 'WINDOW_LEFT' if outer < 0 else 'WINDOW_RIGHT'; DP = 'DOOR_LEFT_WING' if outer < 0 else 'DOOR_RIGHT_WING'
    xc_ = (x0 + x1) / 2
    door(DP, 'y', 0.0, -1, xc_ - 3.2, xc_ + 3.2, 1.0, 9.8)
    window(WP, 'y', 0.0, -1, x0 + r + 0.4, xc_ - 3.8, 1.2, 10.3, nm=1, sill=False)
    window(WP, 'y', 0.0, -1, xc_ + 3.8, x1 - r - 0.4, 1.2, 10.3, nm=1, sill=False)
    box('Stone_White', x0 + r - 0.6, x1 - r + 0.6, -0.4, 0, 0, 1.0)
    with part('FACADE_PANELS', name=('CANOPY_LEFT_WING' if outer < 0 else 'CANOPY_RIGHT_WING')):
        box('Stone_Cream', x0 + r - 0.5, x1 - r + 0.5, -2.5, 0, 11.6, 0.6)
        box('Light_Strip', x0 + r - 0.5, x1 - r + 0.5, -2.5, -2.3, 11.4, 0.2)
        for xx in (x0 + r - 0.2, x1 - r + 0.2): box('Gold_Trim', xx - 0.12, xx + 0.12, -2.4, -2.2, 10.6, 1.0)
    with part('SIGNAGE_ALL', name=('BANNER_LEFT_KNOWLEDGE_FAITH_EXCELLENCE' if outer < 0 else 'BANNER_RIGHT_BUILDING_A_BETTER_GENERATION')):
        box('Islamic_Green', x0 + r, x1 - r, -0.18, 0, 14, 26)
        image_plane(banner, x0 + r, x1 - r, 14, 40, -0.2, -1)
        box('Gold_Trim', x0 + r - 0.3, x1 - r + 0.3, -0.3, 0, 13.6, 0.4)
        box('Gold_Trim', x0 + r - 0.3, x1 - r + 0.3, -0.3, 0, 40.0, 0.4)
        box('Gold_Trim', x0 + r - 0.3, x0 + r, -0.3, 0, 13.6, 26.8)
        box('Gold_Trim', x1 - r, x1 - r + 0.3, -0.3, 0, 13.6, 26.8)
    TEXTS.append(('Knowledge\nFaith\nExcellence' if outer < 0 else 'Building\na Better\nGeneration', (x0 + x1) / 2, -0.22, 22.6, (x1 - x0 - 2 * r) - 3.0, 9.0, 'Letter_Cream', -1,
                  'SIGN_3D_TEXT_' + ('KNOWLEDGE_FAITH_EXCELLENCE' if outer < 0 else 'BUILDING_A_BETTER_GENERATION')))
    for i in range(3):
      with part('WINDOWS_ALL', WP + '_ARCH'):
        xc = x0 + r + 3.0 + i * 6.0
        box('Stone_Cream', xc - 2.4, xc + 2.4, -0.6, 0, 44.0, 0.4)
        pts = [(-1.8, 0), (1.8, 0)] + [(1.8 * math.cos(math.radians(a)), 11.5 + 1.8 * math.sin(math.radians(a))) for a in range(0, 181, 15)]
        elev('Interior_Warm', pts, xc, 0.0, -1, 0.12, 44.5)
        po = [(-2.3, -0.4), (2.3, -0.4)] + [(2.3 * math.cos(math.radians(a)), 11.5 + 2.3 * math.sin(math.radians(a))) for a in range(0, 181, 15)]
        tube('Gold_Trim', [(xc + u, -0.15, 44.5 + v) for (u, v) in po[1:] + po[:1]], 0.12)
        box('Mullion_Dark', xc - 0.06, xc + 0.06, -0.22, -0.1, 44.5, 11.5)
    for (cx, s) in [(x0 + r, -1), (x1 - r, 1)]:
        px = cx + s * (r + 0.05) * math.cos(math.radians(45)); py = r - (r + 0.05) * math.sin(math.radians(45))
        box('Light_Strip', px - 0.25, px + 0.25, py - 0.25, py + 0.25, 1, H - 2)
    xs = x0 if outer < 0 else x1
    for f in range(5):
        for j in range(4):
            y0 = 9 + j * 11.5; m = 'Interior_Warm' if (f + j) % 3 else 'Interior_Warm_Dim'
            window(WP, 'x', xs, outer, y0, y0 + 8, f * 12 + 2, f * 12 + 10, m, nm=1)
        for j in range(2):
            xa = x0 + 3 + j * 12; window(WP, 'y', D, 1, xa, xa + 10, f * 12 + 2, f * 12 + 10, 'Interior_Warm', nm=2)

corner_block(0, 28, -1, 'Banner_W')
corner_block(172, 200, 1, 'Banner_E')

# ---- loggia wings
def wing(a, b, n):
    set_group('Main Building', {28: 'Wing West A', 53: 'Wing West B', 132: 'Wing East B', 152: 'Wing East A'}[a])
    WH = 60.0
    box('Stone_White', a, b, 10.2, 49.8, 0, WH)
    bw = (b - a) / n; k = 0
    for sgn in (-1, 1):
        if sgn < 0: g0, g1, s0, s1, f0, f1, r0, r1, l0, l1 = 10.0, 10.2, 6.0, 10.0, 5.7, 10.2, 6.2, 6.4, 5.55, 5.7
        else: g0, g1, s0, s1, f0, f1, r0, r1, l0, l1 = 49.8, 50.0, 50.0, 54.0, 49.8, 54.3, 53.6, 53.8, 54.3, 54.45
        for i in range(n + 1):
          with part('COLUMNS_ALL', 'COLUMN_MAIN'):
            x = a + i * bw
            box('Stone_White', x - 0.5, x + 0.5, f0, f1, 0, WH)
            box('Light_Strip', x - 0.12, x + 0.12, l0, l1, 0.5, WH - 1)
            fb0, fb1 = (f0 - 0.3, f1) if sgn < 0 else (f0, f1 + 0.3)
            box('Stone_Cream', x - 0.8, x + 0.8, fb0, fb1, 0, 1.6)                 # base
            box('Stone_Cream', x - 0.75, x + 0.75, fb0, fb1, WH - 2.2, 1.0)        # capital
            box('Gold_Trim', x - 0.8, x + 0.8, fb0 - 0.02, fb1 + 0.02, WH - 2.45, 0.25)
        for i in range(n):
            x0 = a + i * bw + 0.5; x1 = a + (i + 1) * bw - 0.5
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

wing(28, 48, 3); wing(53, 68, 2); wing(132, 147, 2); wing(152, 172, 3)

# ---- green lattice piers
def pier(a, b, H, fy, by, kiosk):
    set_group('Main Building', f'Lattice Tower {a}-{b}')
    box('Stone_White', a, b, fy, by, 0, H)
    for sgn, yf in [(-1, fy), (1, by)]:
      with part('FACADE_PANELS', 'FACADE_PANEL_LATTICE'):
        y0, y1 = (yf - 0.15, yf) if sgn < 0 else (yf, yf + 0.15)
        t0, t1 = (yf - 0.28, yf - 0.15) if sgn < 0 else (yf + 0.15, yf + 0.28)
        xl, xr = a + 0.8, b - 0.8
        box('Islamic_Green', xl, xr, y0, y1, 2.5, H - 6)
        box('Gold_Trim', xl, xl + 0.18, t0, t1, 2.5, H - 6); box('Gold_Trim', xr - 0.18, xr, t0, t1, 2.5, H - 6)
        box('Gold_Trim', xl, xr, t0, t1, 2.5, 0.18); box('Gold_Trim', xl, xr, t0, t1, H - 3.68, 0.18)
        ty = (t0 + t1) / 2; il, ir = xl + 0.6, xr - 0.6; w = ir - il
        for zs, zb in [(H - 6 - 0.87 * w - 1.5, H * 0.45), (H * 0.45 - 0.87 * w - 2.0, 4.5)]:
            pts = [(il, ty, zb), (il, ty, zs)]
            for q in range(1, 9):
                an = math.radians(180 - 60 * q / 8); pts.append((ir + w * math.cos(an), ty, zs + w * math.sin(an)))
            for q in range(1, 9):
                an = math.radians(60 - 60 * q / 8); pts.append((il + w * math.cos(an), ty, zs + w * math.sin(an)))
            pts.append((ir, ty, zb)); tube('Gold_Trim', pts, 0.12)
        z = 6.0
        while z < H * 0.45 - 0.87 * w - 2.5:
            box('Gold_Trim', il, ir, t0, t1, z, 0.12); z += 3.5
        # glow behind the lattice edges + raised geometric studs
        for zz in range(int(H * 0.45) + 2, int(H - 8), 4):
            box('Gold_Trim', (a + b) / 2 - 0.35, (a + b) / 2 + 0.35, t0 - (0.1 if sgn < 0 else 0), t1 + (0.1 if sgn > 0 else 0), zz, 0.7)
        lx0, lx1 = (yf - 0.32, yf - 0.28) if sgn < 0 else (yf + 0.28, yf + 0.32)
        box('Light_Strip', a + 0.3, a + 0.55, lx0, lx1, 1, H - 2); box('Light_Strip', b - 0.55, b - 0.3, lx0, lx1, 1, H - 2)
    box('Stone_Cream', a - 0.3, b + 0.3, fy - 0.3, by + 0.3, H, 0.8)
    box('Gold_Trim', a - 0.35, b + 0.35, fy - 0.35, fy - 0.3, H + 0.2, 0.3)
    if kiosk:
        box('Stone_White', a + 0.6, b - 0.6, fy + 2, fy + 8, H + 0.8, 4.5)
        box('Interior_Warm', a + 1.0, b - 1.0, fy + 1.9, fy + 2, H + 1.5, 2.6)
        box('Gold_Trim', a + 0.3, b - 0.3, fy + 1.7, fy + 8.3, H + 5.3, 0.5)

pier(48, 53, 64, 4.0, 56.0, False); pier(147, 152, 64, 4.0, 56.0, False)
pier(68, 75, 70, 2.5, 57.5, True); pier(125, 132, 70, 2.5, 57.5, True)

# ---- central block + wide arch portals
set_group('Main Building', 'Central Block')
box('Stone_White', 75, 125, 2, 54, 0, 66)
box('Stone_Cream', 74.8, 125.2, 1.8, 54.2, 66, 1.4)
R = 22.2; zc = 43.0 - R
aL = math.degrees(math.atan2(28 - zc, -21)); aR = math.degrees(math.atan2(28 - zc, 21))
def arc(a0, a1, n, rad):
    return [(rad * math.cos(math.radians(a0 + (a1 - a0) * i / n)), zc + rad * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
frame_pts = [(-25, 0), (-21, 0)] + arc(aL, aR, 28, R) + [(21, 0), (25, 0), (25, 64), (-25, 64)]
glass_pts = [(-21, 0), (21, 0)] + arc(aR, aL, 28, R)[1:-1]
def portal(sgn):
    set_group('Main Building', 'Entrance Portal Front' if sgn < 0 else 'Entrance Portal Rear')
    face = 2.0 if sgn < 0 else 54.0
    tag = 'FRONT' if sgn < 0 else 'REAR'
    set_group('ARCHES_ALL', 'ARCH_MAIN_ENTRANCE_' + tag)
    elev('Stone_White', frame_pts, 100, face, sgn, 3.5)
    box('Stone_Cream', 74.8, 125.2, face - 3.7 if sgn < 0 else face, face if sgn < 0 else face + 3.7, 64, 2.0)
    gy = face + sgn * 1.4
    set_group('WINDOWS_ALL', 'WINDOW_MAIN_ENTRANCE_GLASS_WALL_' + tag)
    elev('Entrance_Glass', glass_pts, 100, gy, sgn, 0.3)
    my = gy + sgn * 0.3; m0, m1 = (my - 0.1, my) if sgn < 0 else (my, my + 0.1)
    x = -21 + 3.0
    while x < 20.5:
        top = zc + math.sqrt(max(R * R - x * x, 0)) - 0.2
        box('Mullion_Dark', 100 + x - 0.12, 100 + x + 0.12, m0, m1, 0, top); x += 3.0
    z = 11.0
    while z < 42:
        half = 21.0 if z <= 28 else math.sqrt(max(R * R - (z - zc) ** 2, 0))
        box('Mullion_Dark', 100 - half + 0.2, 100 + half - 0.2, m0, m1, z, 0.22); z += 5.5
    for d in range(4):
        x0 = 88 + d * 6.0; door('DOOR_MAIN', 'y', my, sgn, x0 + 0.5, x0 + 5.5, 0.15, 9.5)
    set_group('ARCHES_ALL', 'ARCH_MAIN_ENTRANCE_' + tag)
    fo = face + sgn * 3.5; gf = fo + sgn * 0.12
    f0, f1 = (gf - 0.15, gf) if sgn < 0 else (gf, gf + 0.15)
    tube('Gold_Trim', [(100 + (R + 1.0) * math.cos(math.radians(aR + (aL - aR) * q / 28)), gf, zc + (R + 1.0) * math.sin(math.radians(aR + (aL - aR) * q / 28))) for q in range(29)], 0.3)
    for sx in (-1, 1):
        xj = 100 + sx * 21.9; box('Gold_Trim', xj - 0.2, xj + 0.2, f0, f1, 0, 28.0)
    set_group('SIGNAGE_ALL', 'SIGN_MAIN_ILMA_GLOBAL_ACADEMY_' + tag)
    b0, b1 = (fo - 0.15, fo) if sgn < 0 else (fo, fo + 0.15)
    box('Islamic_Green', 76.5, 123.5, b0, b1, 47.5, 8.5)
    image_plane('Sign_ILMA', 76.5, 123.5, 47.5, 56.0, b0 - 0.02 if sgn < 0 else b1 + 0.02, sgn)
    for zz in (47.1, 56.0): box('Gold_Trim', 76.2, 123.8, f0, f1, zz, 0.4)
    TEXTS.append(('ILMA GLOBAL ACADEMY', 103.2 if sgn < 0 else 96.8, (b0 - 0.03) if sgn < 0 else (b1 + 0.03), 51.75, 36.0, 4.4, 'Letter_Cream', sgn, 'SIGN_3D_TEXT_ILMA_GLOBAL_ACADEMY_' + tag))
    set_group('STAIRS_ALL', 'STAIR_MAIN_ENTRANCE_' + tag)
    for s in range(3):
        if sgn < 0: box('Stone_Cream', 78 - s * 1.5, 122 + s * 1.5, fo - 2.0 * (s + 1), fo - 2.0 * s, 0, 0.6 * (3 - s))
        else: box('Stone_Cream', 78 - s * 1.5, 122 + s * 1.5, fo + 2.0 * s, fo + 2.0 * (s + 1), 0, 0.6 * (3 - s))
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
    ww = min(2 * rd * math.sin(math.radians(180.0 / nwin)) * 0.5, 3.2); hh = drum_h - 2.6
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
    lathe('Dome_Green', dprof, (cx, cy, base), 64, smooth=True)
    set_group('DOME_DECORATIONS', tag + '_GOLD_RIBS_AND_PANEL_DIVISIONS')
    for k in range(ribs):
        a = math.radians(360.0 * k / ribs + 90.0)
        tube('Gold_Trim', [(cx + (r + 0.05) * math.cos(a), cy + (r + 0.05) * math.sin(a), base + z) for (z, r) in dprof[:-1]], 0.045 * rd / 4)
    for (z, r) in dprof[2:9:2]:
        tube('Gold_Trim', [(cx + (r + 0.04) * math.cos(math.radians(q * 5)), cy + (r + 0.04) * math.sin(math.radians(q * 5)), base + z) for q in range(73)], 0.03 * rd / 4)
    tube('Gold_Trim', [(cx + (rd + 0.1) * math.cos(math.radians(q * 5)), cy + (rd + 0.1) * math.sin(math.radians(q * 5)), base + 0.1) for q in range(73)], 0.09 * rd / 4)
    set_group('DOME_DECORATIONS', tag + '_CROWN_AND_CRESCENT')
    top = base + 1.04 * rd; s = rd / 15.0
    lathe('Gold_Trim', [(0, 1.0 * s), (0.7 * s, 1.0 * s), (1.3 * s, 0.45 * s), (2.4 * s, 1.0 * s), (3.4 * s, 0.45 * s), (4.2 * s, 0.25 * s), (5.0 * s, 0.25 * s)], (cx, cy, top - 0.4), 24, smooth=True)
    cr = []
    for an in range(50, 311, 10): cr.append((math.cos(math.radians(an)), math.sin(math.radians(an))))
    for an in range(287, 72, -10): cr.append((0.45 + 0.8 * math.cos(math.radians(an)), 0.8 * math.sin(math.radians(an))))
    cr = [(p[1] * 1.6 * s, p[0] * 1.6 * s + 1.6 * s) for p in cr]
    elev('Gold_Trim', cr, cx, cy + 0.15 * s, -1, 0.3 * s, top + 4.4 * s)
    if rail:
        set_group('DOME_DECORATIONS', tag + '_RAIL_AND_PLATFORM')
        rr = rd + 2.4
        tube('Gold_Trim', [(cx + rr * math.cos(math.radians(360.0 * k / 64)), cy + rr * math.sin(math.radians(360.0 * k / 64)), z0 + 2.6) for k in range(65)], 0.14)
        for k in range(16):
            a = math.radians(360.0 * k / 16)
            box('Gold_Trim', cx + rr * math.cos(a) - 0.1, cx + rr * math.cos(a) + 0.1, cy + rr * math.sin(a) - 0.1, cy + rr * math.sin(a) + 0.1, z0, 2.6)
        box('Stone_Cream', cx - rr - 0.4, cx + rr + 0.4, cy - rr - 0.4, cy + rr + 0.4, z0 - 0.3, 0.3)
    set_group(*prev)

set_group('Main Building', 'Dome Central'); dome_set(100, 28, 67.4, 15.0, 9.0, 16, 16, False)
set_group('Main Building', 'Dome West'); dome_set(14, 28, 67.9, 8.0, 6.0, 8, 12, True)
set_group('Main Building', 'Dome East'); dome_set(186, 28, 67.9, 8.0, 6.0, 8, 12, True)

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
for a, b in [(28.6, 47.6), (53.6, 67.6), (132.6, 146.6), (152.6, 171.6)]: solar(a, b, 12, 48, 61.6)
solar(76, 84.5, 46, 54, 67.4); solar(116, 124.5, 46, 54, 67.4)
solar(2, 26, 41, 55, 67.6); solar(174, 198, 41, 55, 67.6)
set_group('Main Building', 'Roof Stair Kiosks')
for x in (40, 160):
    box('Stone_White', x - 4, x + 4, 49, 54, 61.6, 6); box('Gold_Trim', x - 4.3, x + 4.3, 48.7, 54.3, 67.6, 0.5)
set_group('Main Building', 'Roof Floodlights')
FLOODS = [(3, 3), (25, 3), (175, 3), (197, 3), (3, 53), (197, 53)]
for (x, y) in FLOODS:
    box('Steel_Grey', x - 0.2, x + 0.2, y - 0.2, y + 0.2, 67.6, 12)
    box('Flood_Light', x - 1.8, x + 1.8, y - 0.4, y + 0.4, 79.6, 2.2)

exec(open(os.path.join(HERE, 'site_campus.py')).read())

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

for (b_, cx_, y_, cz_, mw_, mh_, mat_, fc_, nm_) in TEXTS:
    text3d(b_, cx_, y_, cz_, mw_, mh_, mat_, fc_, name=nm_)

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
for x in [6, 22, 34, 44, 58, 64, 80, 92, 100, 108, 120, 136, 142, 156, 166, 178, 194]:
    light('SPOT', (x, -7, 0.6), 800, (1.0, 0.72, 0.42), 0.5, (math.radians(-72), 0, 0), math.radians(70))
# dome glow
light('POINT', (100, 28, 72.5), 4000, (1.0, 0.75, 0.45), 3)
light('POINT', (14, 28, 71), 2500, (1.0, 0.75, 0.45), 2)
light('POINT', (186, 28, 71), 2500, (1.0, 0.75, 0.45), 2)
# rooftop floodlights
for (x, y) in FLOODS:
    light('SPOT', (x, y - 1, 80.5), 6000, (1.0, 0.97, 0.9), 0.5, (math.radians(55), 0, 0), math.radians(60))
# plaza lights
for (x, y) in [(30, -20), (60, -20), (140, -20), (170, -20), (100, -38), (88, -10), (112, -10)]:
    light('POINT', (x, y, 12), 700, (1.0, 0.8, 0.55), 1)
light('POINT', (100, -20, 3.5), 1500, (0.4, 0.75, 1.0), 1)
for (loc, e, col, sz) in LIGHTS: light('POINT', loc, e, col, sz)
for (x, y) in [(16, -75), (184, -75), (16, -205), (184, -205)]:
    o = light('SPOT', (x, y, 47), 25000, (1, 0.97, 0.92), 1, None, math.radians(70)); d = Vector((100, -140, 0)) - Vector((x, y, 47)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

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
bg.inputs['Strength'].default_value = 1.0 if os.environ.get('ILMA_LIGHT') == 'day' else 0.35
sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 4.5 if os.environ.get('ILMA_LIGHT') == 'day' else 1.6; sun.color = (1.0, 0.62, 0.32); sun.angle = math.radians(3)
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
    ('08 Central Dome Close-up', (100, -40, 98), (100, 28, 84), 42, 0),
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
if CAM == 'building':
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
try: scene.view_settings.look = 'None'
except Exception: pass
scene.view_settings.exposure = 0.0 if os.environ.get('ILMA_LIGHT') == 'day' else -0.6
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
