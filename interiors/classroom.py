"""ILMA GLOBAL ACADEMY - smart classroom interior (concept). Units: 1 BU = 1 ft.
Room: x -20..20, y 0..32 (feature wall at y=32), z 0..12.
usage: python classroom.py OUT.png SAMPLES CAM W H   (CAM: front | back | side | all)"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'tex')
LAT = '/tmp/claude-0/s/246383619282/school/blender/tex/lattice.png'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
a = sys.argv[1:]
OUT = a[0] if a else os.path.join(HERE, 'classroom.png'); SAMPLES = int(a[1]) if len(a) > 1 else 64
CAM = a[2] if len(a) > 2 else 'front'; RW = int(a[3]) if len(a) > 3 else 1920; RH = int(a[4]) if len(a) > 4 else 1080

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COLLS = {}
def coll(name):
    if name not in COLLS:
        c = bpy.data.collections.new(name); scene.collection.children.link(c); COLLS[name] = c
    return COLLS[name]
CUR = ['01_ROOM_SHELL']

M = {}
def mat(name, col, rough=0.5, metal=0.0, emit=None, estr=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if coat: b.inputs['Coat Weight'].default_value = coat
    M[name] = m; return m
def imat(name, path, estr=0.0, rough=0.4):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if estr: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = estr
    b.inputs['Roughness'].default_value = rough; M[name] = m; return m

mat('Wall_White', (0.90, 0.87, 0.82), 0.6); mat('Ceiling', (0.92, 0.91, 0.88), 0.7)
mat('Green_Wall', (0.03, 0.17, 0.10), 0.45); mat('Green_Deep', (0.02, 0.12, 0.07), 0.4)
mat('Gold', (0.92, 0.70, 0.32), 0.22, 1.0); mat('Gold_Glow', (1, 0.8, 0.45), 0.3, 0, (1.0, 0.72, 0.35), 6.0)
mat('Cove', (1, 0.95, 0.85), 0.3, 0, (1.0, 0.82, 0.55), 12.0); mat('Panel_Light', (1, 1, 1), 0.3, 0, (1.0, 0.97, 0.9), 18.0)
mat('Floor', (0.80, 0.78, 0.75), 0.06, coat=1.0); mat('Floor_Line', (0.55, 0.55, 0.55), 0.3)
mat('Desk_Top', (0.86, 0.76, 0.60), 0.35); mat('Desk_Frame', (0.30, 0.33, 0.33), 0.35, 0.6)
mat('Chair_Green', (0.10, 0.22, 0.17), 0.5); mat('Bezel', (0.03, 0.03, 0.035), 0.25, 0.3)
mat('Book_Green', (0.02, 0.18, 0.10), 0.5); mat('Paper', (0.95, 0.93, 0.88), 0.7)
mat('Wood', (0.40, 0.24, 0.12), 0.45); mat('Shelf_White', (0.93, 0.92, 0.89), 0.5)
mat('Leaf', (0.07, 0.30, 0.08), 0.6); mat('Pot', (0.55, 0.38, 0.24), 0.6); mat('Pot_White', (0.9, 0.9, 0.88), 0.4)
mat('Glass', (0.75, 0.85, 0.9), 0.05, 0, None, 0, 0.15); mat('Mullion', (0.12, 0.12, 0.13), 0.3, 0.7)
mat('Curtain', (0.82, 0.74, 0.62), 0.9); mat('Steel', (0.6, 0.6, 0.62), 0.3, 1.0); mat('Laptop', (0.75, 0.75, 0.77), 0.3, 0.8)
mat('Globe_Blue', (0.08, 0.3, 0.6), 0.3); mat('Cream_Letter', (0.97, 0.93, 0.82), 0.4, 0, (1, 0.93, 0.8), 0.6)
mat('Gold_Letter', (0.95, 0.72, 0.30), 0.25, 1.0, (1.0, 0.75, 0.35), 1.5)
imat('Screen', os.path.join(TEX, 'screen2.png'), 2.0, 0.08); imat('Whiteboard', os.path.join(TEX, 'p6_whiteboard.png'), 0.25, 0.15)
imat('Tablet', os.path.join(TEX, 'p6_tablet.png'), 1.6, 0.1); imat('Greenboard', os.path.join(TEX, 'greenboard.png'), 0.3)
imat('Emblem', os.path.join(TEX, 'emblem.png'), 0.9); imat('Lattice', LAT, 1.6); imat('WorldMap', os.path.join(TEX, 'worldmap2.png'), 0.5)
imat('Outside', os.path.join(TEX, 'outside2.png'), 1.6)
imat('ArchLattice', os.path.join(TEX, 'arch_lattice.png'), 1.6, 0.35); imat('Medallion', os.path.join(TEX, 'ceiling_medallion.png'), 1.2, 0.3)
mat('Shelf_Warm', (0.96, 0.90, 0.80), 0.45); mat('Arch_Glow', (1, 0.8, 0.5), 0.3, 0, (1.0, 0.68, 0.3), 2.5)
BOOKS = [mat(f'Book_{i}', c, 0.6).name for i, c in enumerate([(0.45, 0.1, 0.07), (0.05, 0.25, 0.14), (0.7, 0.55, 0.25), (0.1, 0.15, 0.35), (0.8, 0.78, 0.7),
         (0.75, 0.18, 0.12), (0.95, 0.62, 0.12), (0.12, 0.45, 0.62), (0.42, 0.2, 0.5), (0.9, 0.42, 0.5), (0.2, 0.55, 0.3), (0.06, 0.06, 0.08), (0.55, 0.35, 0.2)])]
# ---- Phase 6 materials (realistic textures)
P6 = lambda f: os.path.join(TEX, f)
imat('P6Floor', P6('p6_floor.png'), 0, 0.12); imat('P6Wood', P6('p6_wood.png'), 0, 0.42)
imat('P6Notice', P6('p6_notice.png'), 0.15, 0.8); imat('P6Pillars', P6('p6_pillars.png'), 0.15, 0.55); imat('P6Solar', P6('p6_solar.png'), 0.2, 0.5)
imat('P6Tables', P6('p6_tables.png'), 0.15, 0.55); imat('P6Curtain', P6('p6_curtain.png'), 0, 0.9); imat('P6Globe', P6('p6_globe.png'), 0.1, 0.3)
ART = [imat('P6Art_' + n, P6(f'p6_art_{n}.png'), 0.12, 0.7).name for n in ('aisha', 'yusuf', 'zayd', 'maryam')]
mat('Fabric_Green', (0.07, 0.20, 0.14), 0.88); mat('Fabric_Seat', (0.09, 0.24, 0.17), 0.9); mat('Ceiling_Grid', (0.80, 0.79, 0.76), 0.5)
mat('AC_White', (0.93, 0.93, 0.92), 0.3); mat('AC_Vent', (0.25, 0.26, 0.27), 0.5); mat('Clock_Face', (0.97, 0.96, 0.93), 0.3)
mat('Frame_Wood', (0.30, 0.17, 0.08), 0.4); mat('Cork_Edge', (0.62, 0.45, 0.28), 0.8)
BAGS = [mat(f'Bag_{i}', c, 0.75).name for i, c in enumerate([(0.08, 0.2, 0.45), (0.6, 0.08, 0.1), (0.05, 0.3, 0.2), (0.85, 0.5, 0.1), (0.35, 0.12, 0.4), (0.1, 0.1, 0.12)])]
BOTTLES = [mat(f'Bottle_{i}', c, 0.25, 0.3).name for i, c in enumerate([(0.1, 0.5, 0.8), (0.9, 0.3, 0.4), (0.2, 0.7, 0.4), (0.95, 0.7, 0.15), (0.75, 0.75, 0.78)])]
PBOX = [mat(f'PencilBox_{i}', c, 0.45).name for i, c in enumerate([(0.9, 0.2, 0.25), (0.15, 0.4, 0.85), (0.98, 0.75, 0.1), (0.3, 0.7, 0.35), (0.6, 0.3, 0.75)])]

def link(ob): coll(CUR[0]).objects.link(ob); return ob
def box(m, x0, x1, y0, y1, z0, z1, name=None):
    me = bpy.data.meshes.new(name or m); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m])
    ob.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); ob.scale = (x1 - x0, y1 - y0, z1 - z0)
    return link(ob)
def quad(m, pts, uvs=((0, 0), (1, 0), (1, 1), (0, 1)), name=None):
    me = bpy.data.meshes.new(name or m); me.from_pydata(pts, [], [list(range(len(pts)))]); me.update()
    uv = me.uv_layers.new()
    for i, c in enumerate(uvs): uv.data[i].uv = c
    ob = bpy.data.objects.new(name or m, me); ob.data.materials.append(M[m]); return link(ob)
def yplane(m, x0, x1, z0, z1, y, name=None):          # faces -y (towards the room/camera)
    return quad(m, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], name=name)
def bplane(m, x0, x1, z0, z1, y, name=None):          # faces +y (back wall, towards the room)
    return quad(m, [(x1, y, z0), (x0, y, z0), (x0, y, z1), (x1, y, z1)], name=name)
def grid(m, nu, nv, fn, name):                         # fn(u, v) -> (pos, uv) on a (nu+1)x(nv+1) lattice
    P = []; UV = []
    for j in range(nv + 1):
        for i in range(nu + 1):
            a, b = fn(i / nu, j / nv); P.append(a); UV.append(b)
    F = [[j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i] for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new(name); me.from_pydata(P, [], F); me.update(); uv = me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices: uv.data[li].uv = UV[me.loops[li].vertex_index]
    ob = bpy.data.objects.new(name, me); ob.data.materials.append(M[m]); return link(ob)
def cyl(m, x, y, z0, z1, r, n=16, name=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
    ob = bpy.context.active_object; ob.data.materials.append(M[m]); ob.name = name or m
    for c in ob.users_collection: c.objects.unlink(ob)
    return link(ob)
def torus(m, x, y, z, R, r, name=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=10, location=(x, y, z))
    ob = bpy.context.active_object; ob.data.materials.append(M[m]); ob.name = name or m
    for c in ob.users_collection: c.objects.unlink(ob)
    bpy.ops.object.shade_smooth() if False else None
    return link(ob)
def sphere(m, x, y, z, r, name=None, sx=1, sy=1, sz=1, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(8, seg // 2), radius=r, location=(x, y, z))
    ob = bpy.context.active_object; ob.data.materials.append(M[m]); ob.name = name or m; ob.scale = (sx, sy, sz)
    for c in ob.users_collection: c.objects.unlink(ob)
    for p in ob.data.polygons: p.use_smooth = True
    return link(ob)
def text(body, m, x, y, z, size, font=FB, name=None, extrude=0.03):
    cu = bpy.data.curves.new(name or body, 'FONT'); cu.body = body; cu.font = bpy.data.fonts.load(font)
    cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = extrude
    ob = bpy.data.objects.new(name or ('TEXT_' + body[:20]), cu); ob.data.materials.append(M[m])
    ob.location = (x, y, z); ob.rotation_euler = (math.radians(90), 0, 0); return link(ob)
def ogee(w, z0, zt, n=20):
    zs = zt - w * 0.78
    right = []
    for k in range(n + 1):
        a = math.pi / 2 * k / n
        right.append((w / 2 * math.cos(a) * (1 + 0.14 * math.sin(2 * a)), zs + (zt - zs) * math.sin(a) ** 1.25))
    return [(-w / 2, z0), (w / 2, z0)] + right + [(-u, v) for (u, v) in reversed(right[:-1])]
def ogee_old(w, z0, zt, n=16):
    zs = zt - w * 1.05
    right = [(w / 2 * (1 - (1 - math.cos(math.pi * t)) / 2), zs + (zt - zs) * t) for t in [k / n for k in range(n + 1)]]
    return [(-w / 2, z0), (w / 2, z0)] + right + [(-u, v) for (u, v) in reversed(right[:-1])]
def tube(m, pts, r, name=None):
    cu = bpy.data.curves.new(name or 'tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 2
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    ob = bpy.data.objects.new(name or 'tube', cu); ob.data.materials.append(M[m]); return link(ob)

# ------------------------------------------------------------- room shell
CUR[0] = '01_ROOM_SHELL'
box('Floor', -20, 20, 0, 32, -0.2, 0, 'FLOOR_TILES')
quad('P6Floor', [(-20, 0, 0.002), (20, 0, 0.002), (20, 32, 0.002), (-20, 32, 0.002)], ((0, 0), (40 / 6, 0), (40 / 6, 32 / 6), (0, 32 / 6)), 'FLOOR_PORCELAIN_TILES')
box('Ceiling', -20, 20, 0, 32, 12, 12.3, 'CEILING')
box('Wall_White', -20, 20, 32, 32.4, 0, 12, 'WALL_FRONT')
box('Wall_White', -20, 20, -0.4, 0, 0, 12, 'WALL_BACK')
box('Wall_White', 20, 20.4, 0, 32, 0, 12, 'WALL_RIGHT')
box('Wall_White', -20.4, -20, 0, 32, 0, 0.9, 'WALL_LEFT_SILL'); box('Wall_White', -20.4, -20, 0, 32, 11.3, 12, 'WALL_LEFT_HEAD')
# ceiling: dropped soffit with cove light, central round tray, linear light panels
CUR[0] = '02_CEILING_AND_LIGHTS'
for (x0, x1, y0, y1) in [(-20, 20, 0, 3), (-20, 20, 29, 32), (-20, -17, 0, 32), (17, 20, 0, 32)]:
    box('Ceiling', x0, x1, y0, y1, 11.0, 12, 'CEILING_SOFFIT')
for (x0, x1, y0, y1) in [(-17, 17, 3, 3.15), (-17, 17, 28.85, 29), (-17, -16.85, 3, 29), (16.85, 17, 3, 29)]:
    box('Cove', x0, x1, y0, y1, 11.0, 11.12, 'COVE_LIGHT_STRIP')
for x in (-11, 11):
    for y in (6, 13, 20, 26):
        box('Panel_Light', x - 2.2, x + 2.2, y - 0.35, y + 0.35, 11.95, 12.0, 'CEILING_LINEAR_LIGHT')
for x in (-14, 14):
    box('Mullion', x - 0.3, x + 0.3, 3.5, 28.5, 11.9, 11.95, 'AC_DIFFUSER')
def _seg(a0, a1, fixed, along_x):
    t = a0; step = 0.5; run = None
    while t <= a1 + 1e-6:
        px, py = (t, fixed) if along_x else (fixed, t)
        inside = math.hypot(px, py - 18) < 7.6
        if not inside and run is None: run = t
        if (inside or t + step > a1 + 1e-6) and run is not None:
            e = t if inside else a1
            if e - run > 0.4:
                if along_x: box('Ceiling_Grid', run, e, fixed - 0.04, fixed + 0.04, 11.97, 12.0, 'CEILING_TILE_GRID')
                else: box('Ceiling_Grid', fixed - 0.04, fixed + 0.04, run, e, 11.97, 12.0, 'CEILING_TILE_GRID')
            run = None
        t += step
for gy in range(5, 29, 2): _seg(-17, 17, gy, True)
for gx in range(-15, 17, 2): _seg(3, 29, gx, False)
cyl('Ceiling', 0, 18, 11.4, 12, 7.2, 64, 'CEILING_TRAY')
_c = [(-math.cos(2 * math.pi * k / 72), math.sin(2 * math.pi * k / 72)) for k in range(72)]   # clockwise from above: faces down
quad('Medallion', [(4.8 * u, 18 + 4.8 * v, 11.36) for (u, v) in _c], [(0.5 + 0.5 * u, 0.5 + 0.5 * v) for (u, v) in _c], 'CEILING_GOLD_MEDALLION')
torus('Gold', 0, 18, 11.34, 4.85, 0.1, 'CEILING_TRAY_GOLD_RING')
torus('Cove', 0, 18, 11.35, 7.1, 0.07, 'TRAY_COVE_LIGHT')
for R, z, r in [(4.4, 10.3, 0.17), (2.9, 9.7, 0.15)]:
    torus('Gold', 0, 18, z, R, r, 'CHANDELIER_GOLD_RING'); torus('Gold_Glow', 0, 18, z - r * 0.8, R, r * 0.5, 'CHANDELIER_LED_RING')
for k in range(6):
    a = math.radians(60 * k); tube('Steel', [(4.4 * math.cos(a), 18 + 4.4 * math.sin(a), 10.3), (4.4 * math.cos(a), 18 + 4.4 * math.sin(a), 11.34)], 0.02, 'CHANDELIER_HANGER')
    tube('Steel', [(2.9 * math.cos(a + 0.5), 18 + 2.9 * math.sin(a + 0.5), 9.7), (2.9 * math.cos(a + 0.5), 18 + 2.9 * math.sin(a + 0.5), 11.34)], 0.02, 'CHANDELIER_HANGER')

# ------------------------------------------------------------- feature wall
CUR[0] = '03_FEATURE_WALL'
YF = 31.9
box('Green_Wall', -14.5, 14.5, YF, 32, 0.6, 11.0, 'FEATURE_WALL_GREEN')
box('Cove', -14.5, 14.5, YF - 0.06, YF, 0.6, 0.7, 'FEATURE_WALL_FLOOR_GLOW')
for sx in (-1, 1):
    xc = sx * 10.7; w = 5.0; pts = ogee(w, 0.6, 10.0)
    big = ogee(w + 0.8, 0.6, 10.55); halo = ogee(w + 1.6, 0.6, 11.0)
    quad('Arch_Glow', [(xc + u, YF - 0.03, v) for (u, v) in halo], [(0, 0)] * len(halo), 'LATTICE_ARCH_HALO')
    quad('Gold', [(xc + u, YF - 0.05, v) for (u, v) in big], [(0, 0)] * len(big), 'LATTICE_ARCH_FRAME')
    quad('ArchLattice', [(xc + u, YF - 0.1, v) for (u, v) in pts], [((u + w / 2) / w, (v - 0.6) / 9.4) for (u, v) in pts], 'LATTICE_ARCH_GLOW_PANEL')
    tube('Gold', [(xc + u * 1.03, YF - 0.15, v) for (u, v) in pts[1:] + pts[:2]], 0.06, 'LATTICE_ARCH_GOLD_OUTLINE')
yplane('Emblem', -7.3, -4.5, 8.3, 10.3, YF - 0.05, 'LOGO_EMBLEM')
text('ILMA GLOBAL ACADEMY', 'Gold_Letter', 2.1, YF - 0.1, 9.75, 0.95, FB, 'SIGN_ILMA_GLOBAL_ACADEMY')
text('—  Knowledge • Faith • Excellence  —', 'Cream_Letter', 2.1, YF - 0.1, 8.75, 0.5, FR, 'SIGN_TAGLINE')
box('Cove', -14.5, 14.5, YF - 0.08, YF, 10.95, 11.0, 'FEATURE_WALL_TOP_LED')
# smart board
CUR[0] = '04_TEACHING_WALL'
box('Steel', -4.85, 4.85, YF - 0.33, YF - 0.05, 2.8, 8.25, 'SMART_SCREEN_FRAME'); box('Bezel', -4.75, 4.75, YF - 0.37, YF - 0.05, 2.9, 8.15, 'SMART_SCREEN_BEZEL')
yplane('Screen', -4.55, 4.55, 3.05, 7.98, YF - 0.38, 'SMART_SCREEN_DISPLAY')
box('Bezel', -0.4, 0.4, YF - 0.5, YF - 0.3, 8.1, 8.35, 'SMART_SCREEN_CAMERA')
box('Green_Deep', -6.5, 6.5, YF - 0.6, YF - 0.1, 2.6, 2.75, 'TEACHING_LEDGE')
box('Cove', -6.5, 6.5, YF - 0.62, YF - 0.6, 2.45, 2.6, 'TEACHING_LEDGE_GLOW')
# whiteboard + green board
box('Steel', -8.75, -5.15, YF - 0.12, YF - 0.05, 4.1, 7.3, 'WHITEBOARD_FRAME'); yplane('Whiteboard', -8.6, -5.3, 4.25, 7.15, YF - 0.13, 'WHITEBOARD')
box('Steel', -8.7, -5.2, YF - 0.45, YF - 0.12, 4.0, 4.08, 'WHITEBOARD_MARKER_TRAY')
for k, c in enumerate(('Book_7', 'Book_5', 'Book_11')): box(c, -8.4 + k * 0.45, -8.0 + k * 0.45, YF - 0.35, YF - 0.25, 4.08, 4.16, 'WHITEBOARD_MARKER')
box('Gold', 4.95, 8.05, YF - 0.12, YF - 0.05, 3.25, 7.45, 'GREEN_BOARD_FRAME'); yplane('Greenboard', 5.1, 7.9, 3.4, 7.3, YF - 0.13, 'GREEN_BOARD_QURAN')
# teacher desk
CUR[0] = '05_TEACHER_DESK'
box('Green_Wall', -9.6, -4.2, 26.6, 28.6, 0, 2.7, 'TEACHER_DESK_BODY'); box('Desk_Top', -9.75, -4.05, 26.45, 28.75, 2.7, 2.85, 'TEACHER_DESK_TOP')
quad('P6Wood', [(-9.75, 26.45, 2.852), (-4.05, 26.45, 2.852), (-4.05, 28.75, 2.852), (-9.75, 28.75, 2.852)], ((0, 0), (1, 0), (1, 0.8), (0, 0.8)), 'TEACHER_DESK_WOOD')
box('Gold', -9.6, -4.2, 26.58, 26.6, 0.2, 0.3, 'TEACHER_DESK_GOLD_LINE')
yplane('Emblem', -7.55, -6.25, 1.25, 2.35, 26.57, 'TEACHER_DESK_LOGO')
text('ILMA\nGLOBAL ACADEMY', 'Gold_Letter', -6.9, 26.55, 0.75, 0.28, FB, 'TEACHER_DESK_TEXT', 0.01)
box('Laptop', -6.4, -5.0, 27.3, 28.2, 2.85, 2.9, 'LAPTOP_BASE')
lp = box('Laptop', -6.4, -5.0, 28.15, 28.22, 2.9, 3.85, 'LAPTOP_LID'); lp.rotation_euler = (math.radians(-12), 0, 0)
box('Chair_Green', -7.6, -6.0, 29.0, 30.4, 1.5, 1.9, 'TEACHER_CHAIR_SEAT'); box('Chair_Green', -7.6, -6.0, 30.2, 30.5, 1.9, 4.6, 'TEACHER_CHAIR_BACK')
cyl('Steel', -6.8, 29.7, 0, 1.5, 0.12, 8, 'TEACHER_CHAIR_POST')
cyl('Pot_White', -8.9, 27.6, 2.85, 3.3, 0.25, 12, 'DESK_PLANT_POT')
DESKPLANT = (-8.9, 27.6)

# ------------------------------------------------------------- student desks (3 rows x 4) with tablets and books
CUR[0] = '06_STUDENT_DESKS'
random.seed(4); n = 0
for y in (9.0, 15.0, 21.0):
    for x in (-13.5, -6.5, 6.5, 13.5):
        n += 1; tag = f'{n:02d}'
        box('Desk_Top', x - 2.6, x + 2.6, y - 1.2, y + 1.2, 2.5, 2.62, f'DESK_{tag}_TOP')
        u0 = random.uniform(0, 0.4)
        quad('P6Wood', [(x - 2.6, y - 1.2, 2.622), (x + 2.6, y - 1.2, 2.622), (x + 2.6, y + 1.2, 2.622), (x - 2.6, y + 1.2, 2.622)], ((u0, 0), (u0 + 0.6, 0), (u0 + 0.6, 1), (u0, 1)), f'DESK_{tag}_WOOD_GRAIN')
        quad('P6Wood', [(x - 2.6, y - 1.201, 2.5), (x + 2.6, y - 1.201, 2.5), (x + 2.6, y - 1.201, 2.62), (x - 2.6, y - 1.201, 2.62)], ((u0, 0.0), (u0 + 0.6, 0.0), (u0 + 0.6, 0.05), (u0, 0.05)), f'DESK_{tag}_WOOD_EDGE')
        box('Desk_Frame', x - 2.5, x + 2.5, y - 1.15, y - 1.05, 1.2, 2.5, f'DESK_{tag}_MODESTY_PANEL')
        box('Desk_Top', x - 2.45, x + 2.45, y - 1.05, y - 1.0, 1.25, 2.45, f'DESK_{tag}_PANEL_WOOD')
        for lx in (x - 2.4, x + 2.4):
            box('Desk_Frame', lx - 0.08, lx + 0.08, y - 1.1, y + 1.1, 0, 0.12, f'DESK_{tag}_FOOT'); box('Desk_Frame', lx - 0.08, lx + 0.08, y - 0.08, y + 0.08, 0, 2.5, f'DESK_{tag}_LEG')
        tb = box('Bezel', x - 0.75, x + 0.75, y + 0.2, y + 0.28, 2.62, 3.75, f'TABLET_{tag}'); tb.rotation_euler = (math.radians(-14), 0, 0)
        sc = quad('Tablet', [(-0.68, 0, -0.52), (0.68, 0, -0.52), (0.68, 0, 0.52), (-0.68, 0, 0.52)], name=f'TABLET_{tag}_SCREEN')
        sc.location = (x, y + 0.04 - 0.13, 3.19); sc.rotation_euler = (math.radians(-14), 0, 0)
        box('Book_Green', x - 2.3, x - 1.2, y - 0.6, y + 0.3, 2.62, 2.9, f'QURAN_{tag}'); box('Gold', x - 2.0, x - 1.5, y - 0.62, y - 0.6, 2.7, 2.82, f'QURAN_{tag}_GOLD')
        box('Paper', x + 1.0, x + 1.9, y - 0.9, y - 0.2, 2.62, 2.63, f'NOTEBOOK_{tag}')
        pen = box('Desk_Frame', x + 2.0, x + 2.06, y - 0.9, y - 0.2, 2.62, 2.66, f'PEN_{tag}'); pen.rotation_euler = (0, 0, math.radians(20))
        # chair (behind desk, towards the camera)
        cy = y - 2.4
        box('Desk_Frame', x - 0.95, x + 0.95, cy - 0.85, cy + 0.85, 1.48, 1.56, f'CHAIR_{tag}_SEAT_SHELL')
        box('Fabric_Seat', x - 0.92, x + 0.92, cy - 0.82, cy + 0.82, 1.56, 1.76, f'CHAIR_{tag}_SEAT_FABRIC')
        bk = box('Fabric_Green', x - 0.95, x + 0.95, cy - 1.0, cy - 0.85, 2.15, 3.55, f'CHAIR_{tag}_BACK_FABRIC'); bk.rotation_euler = (math.radians(-8), 0, 0)
        for sx in (-0.98, 0.98):
            tube('Steel', [(x + sx, cy - 0.78, 1.5), (x + sx, cy - 0.93, 2.1), (x + sx, cy - 1.12, 3.6)], 0.035, f'CHAIR_{tag}_BACK_TUBE')
        tube('Steel', [(x - 0.98, cy - 1.12, 3.6), (x + 0.98, cy - 1.12, 3.6)], 0.035, f'CHAIR_{tag}_BACK_TUBE')
        for (lx, ly) in [(x - 0.85, cy - 0.75), (x + 0.85, cy - 0.75), (x - 0.85, cy + 0.75), (x + 0.85, cy + 0.75)]:
            cyl('Steel', lx, ly, 0.03, 1.5, 0.05, 10, f'CHAIR_{tag}_LEG'); cyl('Bezel', lx, ly, 0, 0.05, 0.065, 10, f'CHAIR_{tag}_FOOT_CAP')
        for lx in (x - 0.85, x + 0.85): tube('Steel', [(lx, cy - 0.75, 0.45), (lx, cy + 0.75, 0.45)], 0.03, f'CHAIR_{tag}_RAIL')
        # small items: pencil box, water bottle, school bag
        box(PBOX[n % len(PBOX)], x + 0.15, x + 0.85, y - 1.0, y - 0.72, 2.62, 2.76, f'PENCIL_BOX_{tag}')
        bx, by = x + 2.25, y + 0.75; bm_ = BOTTLES[n % len(BOTTLES)]
        cyl(bm_, bx, by, 2.62, 3.42, 0.13, 14, f'WATER_BOTTLE_{tag}'); cyl('Steel', bx, by, 3.42, 3.56, 0.1, 14, f'WATER_BOTTLE_{tag}_CAP')
        bg = BAGS[n % len(BAGS)]
        if n % 3 != 1:
            b1 = box(bg, x - 0.7, x + 0.7, cy - 1.55, cy - 1.12, 1.85, 3.25, f'SCHOOL_BAG_{tag}'); b1.rotation_euler = (math.radians(-8), 0, 0)
            box(bg, x - 0.5, x + 0.5, cy - 1.7, cy - 1.5, 2.0, 2.7, f'SCHOOL_BAG_{tag}_POCKET')
            tube('Bezel', [(x - 0.45, cy - 1.13, 3.25), (x - 0.4, cy - 1.0, 3.62)], 0.03, f'SCHOOL_BAG_{tag}_STRAP'); tube('Bezel', [(x + 0.45, cy - 1.13, 3.25), (x + 0.4, cy - 1.0, 3.62)], 0.03, f'SCHOOL_BAG_{tag}_STRAP')
        else:
            fb = box(bg, x + 1.25, x + 2.45, cy - 0.3, cy + 0.15, 0, 1.3, f'SCHOOL_BAG_{tag}_FLOOR'); fb.rotation_euler = (math.radians(-10), 0, math.radians(15))

def leafy(px, py, z0, s, n, name):
    for k in range(n):
        a = random.uniform(0, 2 * math.pi); tilt = random.uniform(25, 70); L = random.uniform(0.9, 1.5) * s
        lf = sphere('Leaf', px + math.cos(a) * L * 0.45, py + math.sin(a) * L * 0.45, z0 + random.uniform(0, 1.6) * s, 0.5, name, 0.28 * s, 1.5 * s, 0.07)
        lf.rotation_euler = (math.radians(tilt), 0, a - math.pi / 2)
    cyl('Leaf', px, py, z0 - 0.8 * s, z0 + 0.6 * s, 0.05, 6, name + '_STEM')

# ------------------------------------------------------------- left: window wall with campus view
CUR[0] = '07_WINDOWS'
quad('Outside', [(-23, 32, 0), (-23, 0, 0), (-23, 0, 14), (-23, 32, 14)], ((1, 0), (0, 0), (0, 1), (1, 1)), 'CAMPUS_VIEW_BACKDROP')
for k in range(9):
    y = k * 4.0; box('Mullion', -20.3, -20.0, y - 0.15, y + 0.15, 0.9, 11.3, 'WINDOW_MULLION')
for z in (0.9, 4.0, 11.3): box('Mullion', -20.3, -20.0, 0, 32, z - 0.1, z + 0.1, 'WINDOW_TRANSOM')
box('Wall_White', -20.0, -19.2, 0, 32, 0.9, 1.0, 'WINDOW_SILL')
for (y0, y1) in [(0.3, 3.1), (28.9, 31.7)]:
    folds = 7
    grid('P6Curtain', folds * 6, 4, lambda u, v, y0=y0, y1=y1: ((-19.65 + 0.16 * math.sin(u * folds * 2 * math.pi) + 0.05 * v * math.sin(u * 9.0), y0 + (y1 - y0) * (u * (0.92 + 0.08 * v) + (0.04 * v if y0 > 10 else 0)), 0.5 + 10.75 * v), (u * folds * 0.5, v)), 'CURTAIN_PLEATED')
    tube('Gold', [(-19.6, y0 + (y1 - y0) * 0.55, 5.2), (-19.85, y0 + (y1 - y0) * 0.55, 5.2)], 0.04, 'CURTAIN_TIEBACK_HOOK')
tube('Steel', [(-19.62, 0.1, 11.3), (-19.62, 31.9, 11.3)], 0.045, 'CURTAIN_ROD')
for (px, py, s) in [(-18.6, 27.0, 1.0), (-18.6, 4.0, 0.8)]:
    cyl('Pot', px, py, 1.0, 1.0 + 1.2 * s, 0.6 * s, 16, 'PLANT_POT')
    leafy(px, py, 1.0 + 1.6 * s, s, 26, 'PLANT_LEAVES')
cyl('Pot', -12.0, 29.6, 0, 1.6, 0.8, 16, 'FLOOR_PLANT_POT')
leafy(-12.0, 29.6, 2.6, 1.6, 40, 'FLOOR_PLANT_LEAVES')

# ------------------------------------------------------------- right: bookshelves, world map, door, globe
CUR[0] = '08_BOOKSHELVES_AND_DECOR'
box('Shelf_Warm', 19.8, 20, 14, 26, 0, 11.0, 'BOOKSHELF_BACK'); box('Shelf_White', 17.9, 20, 13.8, 14.1, 0, 11.0, 'BOOKSHELF_SIDE'); box('Shelf_White', 17.9, 20, 25.9, 26.2, 0, 11.0, 'BOOKSHELF_SIDE'); box('Shelf_White', 17.9, 20, 13.8, 26.2, 10.9, 11.2, 'BOOKSHELF_TOP')
for k in range(6):
    z = 1.0 + k * 1.75
    box('Shelf_White', 17.9, 20, 14, 26, z - 0.08, z, 'BOOKSHELF_SHELF'); box('Cove', 17.95, 18.0, 14.1, 25.9, z + 1.55, z + 1.6, 'BOOKSHELF_LIGHT')
    if k == 0: continue
    yy = 14.3
    while yy < 25.6:
        bw = random.uniform(0.12, 0.32); bh = random.uniform(0.85, 1.45); dd = random.uniform(0.9, 1.25); r_ = random.random()
        if r_ < 0.08: yy += 0.5; continue
        if r_ < 0.18:                                   # flat stack
            zz = z
            for q in range(random.randint(2, 5)):
                th = random.uniform(0.1, 0.2); box(random.choice(BOOKS), 18.45, 18.45 + random.uniform(0.9, 1.15), yy, yy + random.uniform(0.75, 0.95), zz, zz + th, 'BOOK_STACK'); zz += th
            yy += 1.05; continue
        if r_ < 0.26:                                   # leaning book
            lb = box(random.choice(BOOKS), 18.4, 18.4 + dd, yy, yy + bw, z, z + bh, 'BOOK_LEANING'); lb.rotation_euler = (math.radians(random.choice((-1, 1)) * random.uniform(12, 22)), 0, 0)
            lb.location.z = z + bh / 2 - 0.05; yy += bw + 0.35; continue
        box(random.choice(BOOKS), 19.6 - dd, 19.6, yy, yy + bw, z, z + bh, 'BOOK'); yy += bw + random.uniform(0.0, 0.05)
box('Gold', 19.95, 20, 2.9, 12.1, 6.4, 11.1, 'WORLD_MAP_FRAME')
quad('WorldMap', [(19.94, 3.0, 6.5), (19.94, 12.0, 6.5), (19.94, 12.0, 11.0), (19.94, 3.0, 11.0)], ((0, 0), (1, 0), (1, 1), (0, 1)), 'WORLD_MAP_PANEL')
box('Wood', 19.8, 20, 27.0, 30.6, 0, 8.2, 'DOOR_WOOD'); box('Wall_White', 19.7, 20, 26.8, 30.8, 8.2, 8.5, 'DOOR_HEAD')
box('Glass', 19.75, 19.8, 28.0, 28.6, 3.0, 7.0, 'DOOR_VISION_PANEL'); box('Steel', 19.6, 19.7, 27.4, 27.6, 3.8, 4.0, 'DOOR_HANDLE')
box('Shelf_White', 17.6, 20, 8.5, 12.5, 0, 3.0, 'LOW_CABINET'); cyl('Wood', 18.8, 10.5, 3.0, 4.0, 0.08, 8, 'GLOBE_STAND')
gl = sphere('P6Globe', 18.8, 10.5, 4.6, 0.6, 'GLOBE', seg=40); gl.rotation_euler = (math.radians(23.5), 0, math.radians(200))
mer = torus('Gold', 18.8, 10.5, 4.6, 0.68, 0.025, 'GLOBE_MERIDIAN'); mer.rotation_euler = (math.radians(90 - 23.5), 0, math.radians(90))
for k, c in enumerate(BOOKS[5:9]): box(c, 17.8, 18.6, 8.8 + k * 0.32, 9.08 + k * 0.32, 3.0, 3.0 + random.uniform(0.7, 1.0), 'CABINET_BOOK')
for y in (13.0, 26.8): box('Cove', 19.9, 19.95, y - 0.05, y + 0.05, 0.5, 11.0, 'WALL_LIGHT_STRIP')
cyl('Pot_White', 19.0, 15.0, 11.0, 11.5, 0.35, 12, 'HANGING_PLANT_POT')
for k in range(10): sphere('Leaf', 19.0 + random.uniform(-0.3, 0.3), 15.0 + random.uniform(-0.5, 0.5), 10.8 - k * 0.45, 0.32, 'HANGING_PLANT_VINE')

leafy(DESKPLANT[0], DESKPLANT[1], 3.4, 0.45, 14, 'DESK_PLANT')
CUR[0] = '11_BACK_WALL_DISPLAYS'
box('Frame_Wood', -20, 20, 0, 0.12, 3.0, 3.18, 'BACK_WALL_DADO_RAIL'); box('Frame_Wood', -20, 20, 0, 0.08, 0, 0.45, 'BACK_WALL_SKIRTING')
box('Frame_Wood', 19.92, 20, 0, 13.8, 0, 0.45, 'RIGHT_WALL_SKIRTING')
def framed(mname, x0, x1, z0, z1, fw=0.15, fm='Frame_Wood', name='FRAME'):
    box(fm, x0 - fw, x1 + fw, 0, 0.1, z0 - fw, z1 + fw, name + '_FRAME'); bplane(mname, x0, x1, z0, z1, 0.115, name)
framed('P6Notice', -11.8, -3.4, 4.2, 9.6, 0.22, 'Gold', 'NOTICE_BOARD')
box('Frame_Wood', -2.9, 2.9, 0, 0.14, 0, 8.0, 'BACK_DOOR_ARCHITRAVE'); box('AC_Vent', -2.6, 2.6, 0.14, 0.16, 0, 7.7, 'BACK_DOOR_OPENING')
box('Gold', -2.9, 2.9, 0, 0.18, 7.9, 8.05, 'BACK_DOOR_GOLD_LINE')
framed('P6Pillars', 3.6, 7.1, 4.3, 9.3, 0.12, 'Frame_Wood', 'CHART_FIVE_PILLARS')
framed('P6Solar', 8.1, 13.1, 5.0, 8.5, 0.12, 'Frame_Wood', 'CHART_SOLAR_SYSTEM')
framed('P6Tables', 14.1, 18.6, 5.0, 8.5, 0.12, 'Frame_Wood', 'CHART_TIMES_TABLE')
for k, a_ in enumerate(ART):
    ax = -18.0 + (k % 2) * 3.0; az = 6.6 - (k // 2) * 2.5
    framed(a_, ax, ax + 2.4, az, az + 1.8, 0.1, 'Shelf_White', 'STUDENT_ART')
box('Paper', -18.0, -12.6, 0, 0.06, 8.6, 9.3, 'ART_CORNER_BANNER'); text('OUR ART CORNER', 'Gold_Letter', -15.3, 0.08, 8.95, 0.42, FB, 'ART_CORNER_TEXT', 0.01).rotation_euler = (math.radians(90), 0, math.radians(180))
for ax0 in (-17.0, 8.6):                                         # wall-mounted split AC units
    box('AC_White', ax0, ax0 + 4.6, 0, 0.8, 9.75, 10.85, 'AC_SPLIT_UNIT'); box('AC_Vent', ax0 + 0.2, ax0 + 4.4, 0.62, 0.82, 9.77, 9.92, 'AC_SPLIT_VENT')
    box('Cove', ax0 + 3.9, ax0 + 4.1, 0.8, 0.82, 10.5, 10.56, 'AC_SPLIT_LED')
ck = cyl('Clock_Face', 0, 0.12, 10.25, 10.35, 0.7, 40, 'WALL_CLOCK'); ck.rotation_euler = (math.radians(90), 0, 0); ck.location = (0, 0.15, 10.3)
rk = torus('Frame_Wood', 0, 0.2, 10.3, 0.72, 0.06, 'WALL_CLOCK_RIM'); rk.rotation_euler = (math.radians(90), 0, 0)
for k in range(12):
    a_ = math.radians(30 * k); box('Bezel', -0.02 + 0.58 * math.sin(a_), 0.02 + 0.58 * math.sin(a_), 0.2, 0.22, 10.27 + 0.58 * math.cos(a_), 10.33 + 0.58 * math.cos(a_), 'WALL_CLOCK_TICK')
tube('Bezel', [(0, 0.23, 10.3), (0.3, 0.23, 10.48)], 0.03, 'WALL_CLOCK_HOUR'); tube('Bezel', [(0, 0.25, 10.3), (-0.08, 0.25, 10.82)], 0.02, 'WALL_CLOCK_MINUTE')
# ------------------------------------------------------------- lights
CUR[0] = '09_LIGHTING'
def light(kind, loc, energy, color=(1, 0.9, 0.75), size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(kind, kind); ld.energy = energy; ld.color = color
    if kind == 'AREA': ld.size = size
    ob = bpy.data.objects.new('LIGHT_' + kind, ld); ob.location = loc; ob.rotation_euler = rot
    try: ob.visible_camera = False
    except Exception: pass
    return link(ob)
for x in (-11, 11):
    for y in (6, 13, 20, 26): light('AREA', (x, y, 11.8), 280, (1.0, 0.88, 0.72), 3.0)
light('POINT', (0, 18, 9.8), 1100, (1.0, 0.72, 0.38), 2.5)
for sx in (-1, 1): light('AREA', (sx * 10.7, 30.6, 5.5), 260, (1.0, 0.72, 0.35), 4.0, (math.radians(-90), 0, 0))
light('AREA', (-22, 16, 7), 1500, (0.9, 0.95, 1.0), 12, (0, math.radians(-90), 0))
light('AREA', (0, 29, 2.0), 300, (1.0, 0.8, 0.5), 8, (math.radians(-100), 0, 0))
w = bpy.data.worlds.new('World'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.75, 0.8, 0.85, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4

# ------------------------------------------------------------- cameras
CUR[0] = '10_CAMERAS'
CAMS = {'front': ((0, 1.2, 6.2), (0, 32, 5.6), 78), 'side': ((-15, 3, 7.5), (8, 26, 4.0), 72), 'back': ((14, 28.5, 7.0), (-8, 4, 3.0), 75),
        'student': ((-6.5, 4.5, 4.3), (-1, 32, 5.6), 70)}
camobs = {}
for nm, (e, t, f) in CAMS.items():
    cd = bpy.data.cameras.new(nm); cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(f); cd.clip_end = 300
    ob = bpy.data.objects.new('CAMERA_CLASSROOM_' + nm.upper(), cd); ob.location = e
    ob.rotation_euler = (Vector(t) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); link(ob); camobs[nm] = ob
scene.camera = camobs['front' if CAM == 'all' else CAM]

# ------------------------------------------------------------- render
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
try: scene.cycles.device = 'CPU'
except Exception: pass
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RW, RH, 100
scene.view_settings.view_transform = 'Standard'
try: scene.view_settings.look = 'Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -1.1
blend = os.path.join(HERE, 'ILMA_CLASSROOM.blend')
try: bpy.ops.file.pack_all()
except Exception as e: print('pack failed', e)
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
shots = list(CAMS) if CAM == 'all' else [CAM]
for nm in shots:
    scene.camera = camobs[nm]
    scene.render.filepath = OUT if CAM != 'all' else os.path.join(OUT, f'classroom_{nm}.png')
    bpy.ops.render.render(write_still=True); print('RENDER_DONE', scene.render.filepath)
