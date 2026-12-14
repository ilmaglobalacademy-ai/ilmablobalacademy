# ================================================================= SITE (full campus)
import random
PALM_N = [0]
def blob(mat, x, y, r):
    lathe(mat, [(0, r * 0.6), (r * 0.6, r), (r * 1.2, r * 0.6), (r * 1.4, 0)], (x, y, 0.1), 8, smooth=True)
def palm(x, y, h=16):
    prev = list(CUR); PALM_N[0] += 1; set_group('Landscape', f'Palm Tree {PALM_N[0]:03d}')
    prof = [(0, 0.75), (0.6, 0.55)] + [(z, (0.55 - 0.23 * z / h) + (0.07 if i % 2 else 0)) for i, z in enumerate([0.6 + q * (h - 0.6) / 24 for q in range(1, 25)])]
    lathe('Palm_Trunk', prof, (x, y, 0), 10)
    lathe('Palm_Leaf', [(h - 0.4, 0.5), (h + 0.6, 0.75), (h + 1.4, 0.3)], (x, y, 0), 10, smooth=True)
    for k in range(9):
        a = 2 * math.pi * k / 9; pts = []
        for i in range(7):
            t = i / 6.0; d = 1.0 + 7.5 * t
            pts.append((x + d * math.cos(a), y + d * math.sin(a), h + 1.6 * math.sin(math.pi * t * 0.9) - 2.5 * t * t))
        tube('Palm_Leaf', pts, 0.45)
        for i in range(1, 6):                                   # leaflets along each frond
            px, py, pz = pts[i]; L = 2.2 * (1 - i / 7)
            for sd in (-1, 1):
                ang = a + sd * math.radians(70)
                tube('Palm_Leaf', [(px, py, pz), (px + L * math.cos(ang), py + L * math.sin(ang), pz - 0.9 * L)], 0.18)
    set_group(*prev)
principled('Roof_Grey', (0.62, 0.62, 0.60), 0.75)
principled('Court_Blue', (0.05, 0.16, 0.42), 0.6)
principled('Court_Blue2', (0.08, 0.30, 0.65), 0.6)
principled('Court_Orange', (0.85, 0.35, 0.08), 0.6)
principled('Court_Green', (0.05, 0.25, 0.12), 0.6)
principled('Line_White', (0.95, 0.95, 0.95), 0.5, emit=(1, 1, 1), estr=0.35)
principled('Field_A', (0.10, 0.42, 0.05), 0.75)
principled('Field_B', (0.07, 0.31, 0.04), 0.75)
principled('Seat_Green', (0.03, 0.25, 0.12), 0.5)
principled('Canvas', (0.95, 0.94, 0.90), 0.6, emit=(1.0, 0.92, 0.8), estr=0.25)
principled('Asphalt', (0.06, 0.06, 0.065), 0.8)
principled('Road_Yellow', (0.9, 0.7, 0.1), 0.6, emit=(1, 0.75, 0.2), estr=0.2)
principled('Paving_Light', (0.70, 0.64, 0.55), 0.5)
principled('Flower_Pink', (0.85, 0.18, 0.42), 0.6)
principled('Flower_White', (0.95, 0.92, 0.86), 0.6)
principled('Shrub', (0.035, 0.20, 0.035), 0.8)
principled('Head_Light', (1, 1, 1), 0.3, emit=(1.0, 0.95, 0.8), estr=30)
principled('Tail_Light', (1, 0.1, 0.05), 0.3, emit=(1.0, 0.05, 0.02), estr=15)
CARC = []
for i, c in enumerate([(0.85, 0.85, 0.85), (0.08, 0.08, 0.09), (0.5, 0.52, 0.55), (0.55, 0.05, 0.05), (0.1, 0.18, 0.4), (0.9, 0.88, 0.8)]):
    principled(f'Car_{i}', c, 0.25, 0.6, coat=1.0); CARC.append(f'Car_{i}')
principled('Car_Glass', (0.02, 0.025, 0.03), 0.05, coat=1.0)
for n, f in [('Lab_Library', 'label_blank.png'), ('Lab_Science', 'label_blank.png'), ('Lab_Medical', 'label_blank.png'),
             ('Lab_Digital', 'label_blank.png'), ('Lab_Dining', 'label_blank.png'), ('Gate_Sign', 'gate_blank.png'), ('Medallion', 'medallion.png')]:
    image_mat(n, os.path.join(TEX, f), 1.3)

def ring(mat, cx, cy, z, r0, r1, a0=0.0, a1=360.0, n=64):
    bm = bmf(mat)
    for k in range(n):
        A = math.radians(a0 + (a1 - a0) * k / n); B = math.radians(a0 + (a1 - a0) * (k + 1) / n)
        o0 = bm.verts.new((cx + r1 * math.cos(A), cy + r1 * math.sin(A), z)); o1 = bm.verts.new((cx + r1 * math.cos(B), cy + r1 * math.sin(B), z))
        if r0 <= 1e-6:
            c = bm.verts.new((cx, cy, z)); bm.faces.new([c, o0, o1])
        else:
            i0 = bm.verts.new((cx + r0 * math.cos(A), cy + r0 * math.sin(A), z)); i1 = bm.verts.new((cx + r0 * math.cos(B), cy + r0 * math.sin(B), z))
            bm.faces.new([i0, o0, o1, i1])

def ground_image(mat, x0, x1, y0, y1, z):
    me = bpy.data.meshes.new(mat + '_g'); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)]); me.update()
    uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    ob = bpy.data.objects.new(mat + '_Ground', me); ob.data.materials.append(MATS[mat]); scene.collection.objects.link(ob)

LIGHTS = []   # (loc, energy, color, size) point lights, created later
LAMP_N = [0]
def lamp(x, y, h=12, e=500):
    prev = list(CUR); LAMP_N[0] += 1; set_group('Street & Path Lights', f'Light Pole {LAMP_N[0]:03d}')
    box('Steel_Grey', x - 0.2, x + 0.2, y - 0.2, y + 0.2, 0, h)
    box('Garden_Light', x - 0.7, x + 0.7, y - 0.7, y + 0.7, h, 0.9)
    LIGHTS.append(((x, y, h - 0.5), e, (1.0, 0.78, 0.5), 0.8))
    set_group(*prev)

# ---- base ground, plaza, fountain
set_group('Landscape', 'Ground Lawn')
box('Lawn', -900, 1100, -900, 1100, -0.6, 0.5)
set_group('Landscape', 'Front Plaza & Garden Beds')
box('Paving', -5, 205, -45, 0, -0.1, 0.1)
FX, FY = 100.0, -30.0                                                # fountain centre (as in the reference: mid-plaza)
def rrect(x0, x1, y0, y1, r, n=6):
    pts = []
    for (cx, cy, a0) in [(x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)]:
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts
def perim(pts, step):
    out = []
    for (a, b) in zip(pts, pts[1:] + pts[:1]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); m = max(1, int(L / step))
        for k in range(m): out.append((a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m))
    return out
_gr = random.Random(5)
BEDS = [(-1, 9.5, -33, -15), (18.5, 29, -33, -15), (36, 80, -13.5, -4.5), (34, 76, -55, -36),
        (191, 201, -33, -15), (171, 181.5, -33, -15), (120, 164, -13.5, -4.5), (124, 166, -55, -36)]
for (x0, x1, y0, y1) in BEDS:                                          # rounded lawn beds: lit stone curb, clipped hedge, pink/white flower borders
    r = min(3.5, (x1 - x0) / 2 - 0.5, (y1 - y0) / 2 - 0.5)
    plan('Stone_Cream', rrect(x0, x1, y0, y1, r), 0, 0.75)
    plan('Lawn', rrect(x0 + 0.45, x1 - 0.45, y0 + 0.45, y1 - 0.45, max(0.5, r - 0.45)), 0.75, 0.08)
    inner = rrect(x0 + 1.3, x1 - 1.3, y0 + 1.3, y1 - 1.3, max(0.5, r - 1.3)); mid = rrect(x0 + 2.6, x1 - 2.6, y0 + 2.6, y1 - 2.6, max(0.4, r - 2.6))
    for (x, y) in perim(inner, 1.6): blob('Shrub', x, y, 1.0)
    for k, (x, y) in enumerate(perim(mid, 1.3)): blob('Flower_Pink' if k % 3 else 'Flower_White', x, y, 0.7)
    for (x, y) in perim(rrect(x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, r), 4.5): box('Garden_Light', x - 0.18, x + 0.18, y - 0.18, y + 0.18, 0.75, 0.25)
    for k in range(int((x1 - x0) * (y1 - y0) / 40)):
        blob(_gr.choice(['Shrub', 'Flower_Pink', 'Shrub', 'Flower_White']), _gr.uniform(x0 + 3.5, x1 - 3.5), _gr.uniform(y0 + 3.5, y1 - 3.5), _gr.uniform(0.6, 1.0))
    for k in range(3 if x1 - x0 > 20 else 1):                          # round topiary balls
        tx = x0 + (x1 - x0) * (k + 0.5) / (3 if x1 - x0 > 20 else 1); blob('Tree_Dark', tx, (y0 + y1) / 2 + (1.6 if k % 2 else -1.6), 1.3)
for (x0, x1) in [(16, 90), (110, 184)]:                               # low lit hedge along the top edge of the playing field
    box('Stone_Cream', x0, x1, -73.2, -70.8, 0, 0.7)
    for k in range(int((x1 - x0) / 1.8)): blob('Shrub', x0 + 0.9 + k * 1.8, -72, 0.8)
    for k in range(int((x1 - x0) / 6)): box('Garden_Light', x0 + 3 + k * 6 - 0.2, x0 + 3 + k * 6 + 0.2, -73.5, -73.2, 0, 1.3)
# light paving lines: central avenue, promenade borders and the diagonal "X" from the fountain to the beds
for (x0, x1, y0, y1) in [(89.6, 90.0, -70, -46), (110.0, 110.4, -70, -46), (89.6, 90.0, -14, 0), (110.0, 110.4, -14, 0),
                         (-3, 34, -34.4, -34.0), (166, 203, -34.4, -34.0), (-3, 34, -14.4, -14.0), (166, 203, -14.4, -14.0)]:
    box('Paving_Light', x0, x1, y0, y1, 0.0, 0.12)
for (dx, dy) in [(1, 1), (-1, 1), (1, -1), (-1, -1)]:
    a = math.atan2(dy, dx); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy * 0.25, ux * 0.25
    p0 = (FX + ux * 16, FY + uy * 16); p1 = (FX + ux * 34, FY + uy * 34)
    plan('Paving_Light', [(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny), (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)], 0.0, 0.12)
set_group('Landscape', 'Fountain')
ring('Stone_Cream', FX, FY, 0.05, 0, 15.8)
for k in range(32):                                                   # radial patterned white-stone ring around the basin
    ring('Paving_Light' if k % 2 else 'Stone_White', FX, FY, 0.07, 6.8, 9.6, k * 11.25, (k + 1) * 11.25, 3)
for rr in (6.9, 9.6): ring('Gold_Trim', FX, FY, 0.09, rr - 0.15, rr + 0.15)
ring('Lawn', FX, FY, 0.35, 10.0, 14.6, 0, 360, 64)                    # continuous green lawn ring
for k in range(48):
    aa = 2 * math.pi * k / 48
    blob('Flower_Pink' if k % 2 else 'Flower_White', FX + 14.0 * math.cos(aa), FY + 14.0 * math.sin(aa), 0.6)
    if k % 2 == 0: blob('Shrub', FX + 10.6 * math.cos(aa), FY + 10.6 * math.sin(aa), 0.6)
ring('Stone_Cream', FX, FY, 0.1, 14.6, 15.8); ring('Light_Strip', FX, FY, 0.12, 15.6, 15.8)
for k in range(16):
    aa = 2 * math.pi * (k + 0.5) / 16
    box('Garden_Light', FX + 16.4 * math.cos(aa) - 0.2, FX + 16.4 * math.cos(aa) + 0.2, FY + 16.4 * math.sin(aa) - 0.2, FY + 16.4 * math.sin(aa) + 0.2, 0, 1.0)
set_group('Landscape', 'Front Plaza & Garden Beds')
set_group('Landscape', 'Fountain')
lathe('Stone_White', [(0, 6.6), (1.6, 6.6), (1.6, 6.0), (1.0, 6.0)], (FX, FY, 0.3), 64)
lathe('Water', [(0, 6.0), (1.2, 6.0)], (FX, FY, 0.3), 64)
lathe('Stone_White', [(0, 0.8), (3.0, 0.8), (3.2, 2.6), (3.8, 2.6)], (FX, FY, 1.5), 32)
lathe('Water', [(0, 0.8), (4.0, 0.3), (6.0, 0)], (FX, FY, 5.3), 16, smooth=True)

# ---- campus paving: field surround, side paths, inner cross path
set_group('Landscape', 'Walkways')
box('Paving', -35, 235, -232, -45, -0.1, 0.1)
box('Paving', -45, -28, -270, 20, -0.1, 0.1); box('Paving', 228, 245, -270, 20, -0.1, 0.1)
box('Paving', -80, 308, -272, -258, -0.1, 0.1)
set_group('Boundary & Gate', 'Gate Plaza')
box('Paving_Light', 82, 118, -282, -232, -0.05, 0.1)
ring('Paving', 100, -255, 0.07, 0, 16)
ring('Gold_Trim', 100, -255, 0.09, 15.4, 16)
ground_image('Medallion', 90, 110, -265, -245, 0.11)
set_group('Landscape', 'Walkway Lawns')
for x0, x1 in [(-35, -20), (220, 235)]:
    for y0 in range(-225, -50, 35): box('Lawn', x0 + 2, x1 - 2, y0, y0 + 26, 0, 0.6)

# ---- football field
set_group('Sports Facilities', 'Football Field')
box('Stone_Cream', 16, 184, -205, -75, 0, 0.45)
NS = 12; fx0, fx1, fy0, fy1 = 26.0, 174.0, -195.0, -85.0
for i in range(NS):
    a = 18 + i * (166.0 / NS); box('Field_A' if i % 2 == 0 else 'Field_B', a, a + 166.0 / NS, -203, -77, 0.45, 0.1)
Z = 0.57; LW = 0.35
def ln(x0, x1, y0, y1): box('Line_White', x0, x1, y0, y1, Z, 0.03)
ln(fx0, fx1, fy0 - LW, fy0 + LW); ln(fx0, fx1, fy1 - LW, fy1 + LW); ln(fx0 - LW, fx0 + LW, fy0, fy1); ln(fx1 - LW, fx1 + LW, fy0, fy1)
ln(100 - LW, 100 + LW, fy0, fy1); ring('Line_White', 100, -140, Z + 0.03, 14.6, 15.3); ring('Line_White', 100, -140, Z + 0.03, 0, 0.9, n=16)
for (cx_, cy_, a0_) in [(fx0, fy0, 0), (fx1, fy0, 90), (fx1, fy1, 180), (fx0, fy1, 270)]:
    ring('Line_White', cx_, cy_, Z + 0.03, 2.6, 3.1, a0_, a0_ + 90, 8)
for s in (-1, 1):
    set_group('Sports Facilities', 'Football Field')
    gx = fx0 if s < 0 else fx1; d = -s
    pb = gx + d * 27; gb = gx + d * 9
    ln(min(gx, pb), max(gx, pb), -140 - 33 - LW, -140 - 33 + LW); ln(min(gx, pb), max(gx, pb), -140 + 33 - LW, -140 + 33 + LW); ln(pb - LW, pb + LW, -173, -107)
    ln(min(gx, gb), max(gx, gb), -152 - LW, -152 + LW); ln(min(gx, gb), max(gx, gb), -128 - LW, -128 + LW); ln(gb - LW, gb + LW, -152, -128)
    sp = gx + d * 18; ring('Line_White', sp, -140, Z + 0.03, 0, 0.7, n=12)
    if s < 0: ring('Line_White', sp, -140, Z + 0.03, 14.6, 15.3, -53, 53, 24)
    else: ring('Line_White', sp, -140, Z + 0.03, 14.6, 15.3, 127, 233, 24)
    set_group('Sports Facilities', 'Football Goal West' if s < 0 else 'Football Goal East')
    bx = gx - d * 4
    for yy in (-152, -128): tube('Line_White', [(gx, yy, 0.5), (gx, yy, 8.5), (bx, yy, 8.0), (bx, yy, 0.5)], 0.25)
    tube('Line_White', [(gx, -152, 8.5), (gx, -128, 8.5)], 0.25); tube('Line_White', [(bx, -152, 8.0), (bx, -128, 8.0)], 0.15)
    add_prism('Glass_Rail', [(-152, 0.5), (-128, 0.5), (-128, 8.0), (-152, 8.0)], (bx, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 0), 0.05)

# ---- grandstands with white tensile canopies
def grandstand(front, back):
    s = 1 if back > front else -1; y0, y1 = -190, -88
    set_group('Sports Facilities', 'Grandstand East' if s > 0 else 'Grandstand West')
    for t in range(6):
        xa = front + s * t * 3.0; xb = xa + s * 3.0
        box('Stone_Cream', min(xa, xb), max(xa, xb), y0, y1, 0, 1.4 * (t + 1))
        box('Seat_Green', min(xa, xb) + 0.4, max(xa, xb) - 0.4, y0 + 1, y1 - 1, 1.4 * (t + 1), 0.5)
    box('Stone_White', min(back, back + s * 2), max(back, back + s * 2), y0 - 2, y1 + 2, 0, 12)
    waves = 5; nx, ny = 8, waves * 12; bm = bmf('Canvas'); V = []
    xin, xout = front - s * 2, back + s * 3
    for i in range(ny + 1):
        y = y0 - 2 + (y1 - y0 + 4) * i / ny; pk = abs(math.sin(math.pi * waves * i / ny)); row = []
        for j in range(nx + 1):
            t = j / nx; x = xin + (xout - xin) * t
            z = 17 + 8 * t + 4.5 * pk * (0.4 + 0.6 * t) - 2.5 * (1 - pk) * (1 - t)
            row.append(bm.verts.new((x, y, z)))
        V.append(row)
    for i in range(ny):
        for j in range(nx): bm.faces.new([V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]])
    for k in range(waves + 1):
        y = y0 - 2 + (y1 - y0 + 4) * k / waves
        tube('Steel_Grey', [(xout, y, 0), (xout, y, 23)], 0.35); tube('Steel_Grey', [(xin + s * 1, y, 0), (xin + s * 1, y, 15)], 0.25)
        LIGHTS.append(((front + s * 8, y, 14), 350, (1.0, 0.85, 0.6), 1))
grandstand(14, -6); grandstand(186, 206)
set_group('Sports Facilities', 'Field Floodlight Masts')
for (x, y) in [(16, -75), (184, -75), (16, -205), (184, -205)]:
    box('Steel_Grey', x - 0.5, x + 0.5, y - 0.5, y + 0.5, 0, 48)
    box('Flood_Light', x - 3, x + 3, y - 0.6, y + 0.6, 48, 4)

# ---- side academic buildings
BNAME = {'Lab_Library': 'Library & Research Center', 'Lab_Science': 'Science & Innovation Lab', 'Lab_Medical': 'Medical & Health Center',
         'Lab_Digital': 'Digital Skills & AI Center', 'Lab_Dining': 'Dining Hall & Cafeteria'}
BCODE = {'Lab_Library': 'LIBRARY', 'Lab_Science': 'SCIENCE_LAB', 'Lab_Medical': 'MEDICAL', 'Lab_Digital': 'DIGITAL_AI', 'Lab_Dining': 'DINING'}
BTEXT = {'Lab_Library': 'Library &\nResearch Center', 'Lab_Science': 'Science &\nInnovation Lab', 'Lab_Medical': 'Medical &\nHealth Center',
         'Lab_Digital': 'Digital Skills\n& AI Center', 'Lab_Dining': 'Dining Hall\n& Cafeteria'}
def side_building(x0, x1, y0, y1, H, label, solar_on=True):
    bn = BNAME[label]; code = BCODE[label]
    set_group('Campus Buildings', bn)
    box('Stone_Cream', x0 - 1.2, x1 + 1.2, y0 - 1.2, y1 + 1.2, -0.2, 1.2)          # foundation plinth
    box('Stone_White', x0, x1, y0, y1, 1.0, H - 1.0)                                  # walls / mass
    box('Stone_Cream', x0 - 0.3, x1 + 0.3, y0 - 0.3, y1 + 0.3, 12.6, 0.9)              # first-floor slab band
    plan('Stone_Cream', [(x0 - 0.5, y0 - 0.5), (x1 + 0.5, y0 - 0.5), (x1 + 0.5, y1 + 0.5), (x0 - 0.5, y1 + 0.5)], H, 2.5)   # parapet / cornice
    box('Roof_Grey', x0 + 1, x1 - 1, y0 + 1, y1 - 1, H + 0.1, 0.3)                    # roof slab
    box('Gold_Trim', x0 - 0.6, x1 + 0.6, y0 - 0.7, y0 - 0.5, H + 2.0, 0.3)
    box('Light_Strip', x0 - 0.6, x1 + 0.6, y0 - 0.65, y0 - 0.5, H - 0.3, 0.25)
    for xs in (x0, x1):                                                                # corner pilasters
        box('Stone_Cream', xs - 1.0, xs + 1.0, y0 - 0.6, y0 + 1.0, 0, H + 2.5); box('Light_Strip', xs - 0.15, xs + 0.15, y0 - 0.75, y0 - 0.6, 1, H - 1)
    xc = (x0 + x1) / 2; w = x1 - x0
    # entrance: canopy, steps, doors
    with part('FACADE_PANELS', name=f'CANOPY_{code}'):
        box('Stone_Cream', xc - 6, xc + 6, y0 - 5, y0, 10.0, 0.8); box('Gold_Trim', xc - 6.1, xc + 6.1, y0 - 5.1, y0 - 4.9, 10.1, 0.5)
        for xx in (xc - 5.6, xc + 5.6): box('Gold_Trim', xx - 0.15, xx + 0.15, y0 - 4.9, y0 - 4.6, 1.2, 8.8)
    with part('STAIRS_ALL', name=f'STAIR_{code}_ENTRANCE'):
        for k in range(3): box('Stone_Cream', xc - 5 - k, xc + 5 + k, y0 - 2 - 1.2 * (k + 1), y0 - 2 - 1.2 * k, 0, 1.2 - 0.4 * k)
    door(f'DOOR_{code}', 'y', y0, -1, xc - 3.5, xc + 3.5, 1.2, 9.6)
    door(f'DOOR_{code}', 'y', y1, 1, xc - 3.0, xc + 3.0, 1.2, 9.2)
    # windows: front, sides, rear — each an individual object
    lx0, lx1 = x0 + w * 0.2, x1 - w * 0.2
    xs_ = [x0 + 3 + 6 * k for k in range(int((w - 6) / 6) + 1)]
    for xa in xs_:
        if xa + 4.4 < xc - 4.6 or xa > xc + 4.6: window(f'WINDOW_{code}', 'y', y0, -1, xa, xa + 4.4, 2.6, 9.6, nm=1)
        if xa + 4.4 < lx0 - 1.0 or xa > lx1 + 1.0: window(f'WINDOW_{code}', 'y', y0, -1, xa, xa + 4.4, 15.0, 22.0, 'Interior_Warm_Dim', nm=1)
        if abs(xa + 2.2 - xc) > 6: window(f'WINDOW_{code}', 'y', y1, 1, xa, xa + 4.4, 2.6, 9.6, nm=1)
        window(f'WINDOW_{code}', 'y', y1, 1, xa, xa + 4.4, 15.0, 22.0, 'Interior_Warm_Dim', nm=1)
    for xs, sg in ((x0, -1), (x1, 1)):
        for ya in [y0 + 4 + 6 * k for k in range(int((y1 - y0 - 8) / 6))]:
            for f in range(2): window(f'WINDOW_{code}', 'x', xs, sg, ya, ya + 4.4, 2.6 + f * 12.4, 9.6 + f * 12.4, 'Interior_Warm_Dim' if f else 'Interior_Warm', nm=1)
    # signage
    with part('SIGNAGE_ALL', name=f'SIGN_{code}'):
        box('Islamic_Green', lx0, lx1, y0 - 0.6, y0, 11, 11); box('Gold_Trim', lx0 - 0.3, lx1 + 0.3, y0 - 0.7, y0, 10.7, 0.3); box('Gold_Trim', lx0 - 0.3, lx1 + 0.3, y0 - 0.7, y0, 22, 0.3)
        image_plane(label, lx0 + 0.3, lx1 - 0.3, 11.2, 21.8, y0 - 0.62, -1)
    lw = lx1 - lx0; TEXTS.append((BTEXT[label], lx0 + lw * 0.62, y0 - 0.64, 16.5, lw * 0.6, 6.8, 'Letter_Cream', -1, f'SIGN_3D_TEXT_{code}'))
    # roof details
    if solar_on:
        solar(x0 + 4, x0 + w * 0.55, y0 + 6, y1 - 6, H + 0.4)
    with part('ROOF_DETAILS', name=f'ROOF_{code}_HVAC_AND_STAIR_KIOSK'):
        for k in range(3):
            ax = x1 - 8 - k * 7; box('Steel_Grey', ax - 2.5, ax + 2.5, y1 - 12, y1 - 6, H + 0.4, 3); lathe('Mullion_Dark', [(0, 1.6), (0.2, 1.6)], (ax, y1 - 9, H + 3.4), 16)
        box('Stone_White', x1 - 16, x1 - 4, y0 + 6, y0 + 16, H, 7); box('Stone_Cream', x1 - 16.3, x1 - 3.7, y0 + 5.7, y0 + 16.3, H + 7, 0.6)
        door(f'DOOR_{code}_ROOF', 'y', y0 + 6, -1, x1 - 12, x1 - 8, H + 0.3, H + 6.5, double=False)
        for xx in (x0 + 0.6, x1 - 0.6): box('Steel_Grey', xx - 0.25, xx + 0.25, y1 + 0.05, y1 + 0.5, 0.5, H)     # downpipes
    for xx in (x0 + 8, (x0 + x1) / 2, x1 - 8):
        LIGHTS.append(((xx, y0 - 6, 1.0), 450, (1.0, 0.75, 0.45), 1.0))
    with part('LIGHT_FIXTURES', name=f'FACADE_LIGHTS_{code}'):
        for xx in (x0 + 8, (x0 + x1) / 2, x1 - 8): box('Garden_Light', xx - 0.5, xx + 0.5, y0 - 6.5, y0 - 5.5, 0, 0.6)
    set_group('Campus Buildings', bn)
    box('Paving', x0 - 3, x1 + 3, y0 - 8, y0, -0.05, 0.1)

side_building(-78, -50, -40, 8, 28, 'Lab_Library')
side_building(-78, -50, -125, -80, 28, 'Lab_Science')
side_building(-78, -50, -210, -165, 26, 'Lab_Medical', solar_on=False)
side_building(252, 304, -40, 8, 28, 'Lab_Digital')
side_building(252, 304, -252, -207, 24, 'Lab_Dining')

def court(x0, x1, y0, y1, outer, inner, kind):
    set_group('Sports Facilities', 'Basketball Court' if kind == 'basket' else 'Tennis Court')
    box('Stone_Cream', x0 - 1, x1 + 1, y0 - 1, y1 + 1, 0, 0.4)
    box(outer, x0, x1, y0, y1, 0.4, 0.1)
    m = 5; cx0, cx1, cy0, cy1 = x0 + m, x1 - m, y0 + m, y1 - m
    box(inner, cx0, cx1, cy0, cy1, 0.5, 0.02)
    z = 0.53; L = 0.25
    def l(a, b, c, d): box('Line_White', a, b, c, d, z, 0.02)
    l(cx0, cx1, cy0 - L, cy0 + L); l(cx0, cx1, cy1 - L, cy1 + L); l(cx0 - L, cx0 + L, cy0, cy1); l(cx1 - L, cx1 + L, cy0, cy1)
    mx = (cx0 + cx1) / 2; my = (cy0 + cy1) / 2
    l(mx - L, mx + L, cy0, cy1)
    if kind == 'basket':
        ring('Line_White', mx, my, z + 0.02, 5.6, 6.1)
        for s in (-1, 1):
            ex = cx0 if s < 0 else cx1; kx = ex - s * 19
            box('Court_Orange', min(ex, kx), max(ex, kx), my - 6, my + 6, z + 0.01, 0.02)
            ring('Line_White', ex, my, z + 0.03, 21.5, 22.0, -80 if s < 0 else 100, 80 if s < 0 else 260, 32)
            ring('Line_White', kx, my, z + 0.04, 5.6, 6.1, -90 if s < 0 else 90, 90 if s < 0 else 270, 24)
            ln_ = kx; box('Line_White', ln_ - 0.25, ln_ + 0.25, my - 6, my + 6, z + 0.03, 0.02)
            for yy in (my - 6, my + 6): box('Line_White', min(ex, kx), max(ex, kx), yy - 0.25, yy + 0.25, z + 0.03, 0.02)
            lathe('Court_Orange', [(0, 0.95), (0.12, 0.95), (0.12, 0.8), (0, 0.8)], (ex - s * 2.2, my, 10.0), 16)
            tube('Steel_Grey', [(ex + s * 2, my, 0), (ex + s * 2, my, 12), (ex - s * 1, my, 12)], 0.2)
            add_prism('Glass_Rail', [(my - 3, 11), (my + 3, 11), (my + 3, 14.5), (my - 3, 14.5)], (ex - s * 1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 0, 0), 0.1)
    else:
        for s in (-1, 1): l(mx + s * 21 - L, mx + s * 21 + L, cy0 + 4.5, cy1 - 4.5)
        l(cx0, cx1, cy0 + 4.5 - L, cy0 + 4.5 + L); l(cx0, cx1, cy1 - 4.5 - L, cy1 - 4.5 + L); l(mx - 21, mx + 21, my - L, my + L)
        box('Mullion_Dark', mx - 0.05, mx + 0.05, cy0 - 2, cy1 + 2, 0.5, 3.2); box('Line_White', mx - 0.12, mx + 0.12, cy0 - 2, cy1 + 2, 3.6, 0.15)
        for yy in (cy0 - 2.2, cy1 + 2.2): lathe('Steel_Grey', [(0, 0.2), (3.8, 0.2)], (mx, yy, 0.5), 12)
    for (a, b, c, d) in [(x0 - 1, x1 + 1, y0 - 1.1, y0 - 1), (x0 - 1, x1 + 1, y1 + 1, y1 + 1.1), (x0 - 1.1, x0 - 1, y0 - 1, y1 + 1), (x1 + 1, x1 + 1.1, y0 - 1, y1 + 1)]:
        add_prism('Glass_Rail', [(a, c), (b, c), (b, d), (a, d)], (0, 0, 0.4), (1, 0, 0), (0, 1, 0), (0, 0, 1), 9)
    for (x, y) in [(x0 - 1, y0 - 1), (x1 + 1, y0 - 1), (x0 - 1, y1 + 1), (x1 + 1, y1 + 1)]:
        box('Steel_Grey', x - 0.25, x + 0.25, y - 0.25, y + 0.25, 0, 22); box('Flood_Light', x - 1.2, x + 1.2, y - 1.2, y + 1.2, 22, 1)
        LIGHTS.append(((x + (2 if x < (x0 + x1) / 2 else -2), y + (2 if y < (y0 + y1) / 2 else -2), 20), 1500, (1, 0.97, 0.9), 1))
court(250, 306, -122, -76, 'Court_Blue', 'Court_Blue2', 'basket')
court(250, 306, -184, -138, 'Court_Green', 'Court_Blue', 'tennis')

# ---- boundary wall with arched green panels + main gate
WY = -285.0
WALL_N = [0]
def wall_run(xa, xb, H=11):
    n = int((xb - xa) / 16)
    for k in range(n + 1):
        x = xa + k * (xb - xa) / n
        WALL_N[0] += 1; set_group('Boundary & Gate', f'Wall Pillar {WALL_N[0]:03d}')
        box('Stone_Cream', x - 1.2, x + 1.2, WY - 0.8, WY + 3.8, 0, H + 2.5); box('Gold_Trim', x - 1.4, x + 1.4, WY - 1.0, WY + 4.0, H + 2.5, 0.4)
        box('Garden_Light', x - 0.6, x + 0.6, WY - 0.4, WY + 0.4 + 3, H + 2.9, 0.9)
        if k < n:
            set_group('Boundary & Gate', f'Wall Section {WALL_N[0]:03d}')
            box('Stone_White', x, x + (xb - xa) / n, WY, WY + 3, 0, H); box('Stone_Cream', x, x + (xb - xa) / n, WY - 0.3, WY + 3.3, H, 0.8)
            box('Light_Strip', x, x + (xb - xa) / n, WY - 0.35, WY - 0.2, H - 0.4, 0.2)
            xm = x + (xb - xa) / n / 2; hw = 4.5
            arch = [(-hw, 1.5), (hw, 1.5)] + [(hw * math.cos(math.radians(a)), H - 1.5 - hw + hw * math.sin(math.radians(a)) * 1.25) for a in range(0, 181, 15)]
            elev('Islamic_Green', arch, xm, WY, -1, 0.25)
            arch2 = [(p[0] * 1.08, p[1] * 1.02) for p in arch]
            elev('Gold_Trim', arch2, xm, WY + 0.05, -1, 0.15)
            if k % 2 == 0: image_plane('Medallion', xm - 2.6, xm + 2.6, 3.0, 8.2, WY - 0.3, -1)
wall_run(-84, 40); wall_run(160, 312)
set_group('Landscape', 'Walkways')
box('Paving', -45, 245, 62, 78, -0.1, 0.1)
set_group('Boundary & Gate', 'Side & Rear Boundary Walls')
for (xa, xb) in [(-84, 312)]:
    box('Stone_White', xa, xa + 2, WY, 95, 0, 9); box('Stone_White', xb - 2, xb, WY, 95, 0, 9); box('Stone_White', xa, xb, 93, 95, 0, 9)
# gate wings (taller, with emblem panels)
for (xa, xb) in [(40, 72), (128, 160)]:
    set_group('Boundary & Gate', 'Gate Wing West' if xa < 100 else 'Gate Wing East')
    box('Stone_White', xa, xb, WY - 1, WY + 4, 0, 20); box('Stone_Cream', xa - 0.4, xb + 0.4, WY - 1.4, WY + 4.4, 20, 1.2)
    box('Gold_Trim', xa - 0.5, xb + 0.5, WY - 1.5, WY + 4.5, 21.2, 0.3)
    for xm in (xa + 8, xb - 8):
        hw = 6; arch = [(-hw, 2), (hw, 2)] + [(hw * math.cos(math.radians(a)), 12 + hw * math.sin(math.radians(a)) * 1.1) for a in range(0, 181, 15)]
        elev('Islamic_Green', arch, xm, WY - 1, -1, 0.25); elev('Gold_Trim', [(p[0] * 1.08, p[1] * 1.03) for p in arch], xm, WY - 0.95, -1, 0.15)
        image_plane('Medallion', xm - 4, xm + 4, 6, 14, WY - 1.3, -1)
        LIGHTS.append(((xm, WY - 7, 0.8), 600, (1.0, 0.75, 0.45), 0.8))
# gate towers with domes
for (xa, xb) in [(72, 85), (115, 128)]:
    set_group('Boundary & Gate', 'Gate Tower West' if xa < 100 else 'Gate Tower East')
    box('Stone_White', xa, xb, WY - 3, WY + 6, 0, 40); box('Stone_Cream', xa - 0.5, xb + 0.5, WY - 3.5, WY + 6.5, 40, 1.5)
    box('Gold_Trim', xa - 0.6, xb + 0.6, WY - 3.6, WY + 6.6, 41.5, 0.3)
    box('Islamic_Green', xa + 2.5, xb - 2.5, WY - 3.3, WY - 3, 6, 30)
    xc = (xa + xb) / 2; pa = [(-3.5, 0), (3.5, 0)] + [(3.5 * math.cos(math.radians(a)), 22 + 5 * math.sin(math.radians(a))) for a in range(0, 181, 15)]
    tube('Gold_Trim', [(xc + p[0], WY - 3.35, 7 + p[1]) for p in pa[1:] + pa[:1]], 0.18)
    for zz in (12, 20, 28): box('Gold_Trim', xa + 2.5, xb - 2.5, WY - 3.45, WY - 3.3, zz, 0.25)
    for xs in (xa, xb): box('Light_Strip', xs - 0.15, xs + 0.15, WY - 3.15, WY - 2.85, 0, 40)
    set_group('Boundary & Gate', 'Gate Dome West' if xa < 100 else 'Gate Dome East')
    dome_set(xc, WY + 1.5, 41.8, 5.0, 3.5, 8, 12, False)
    LIGHTS.append(((xc, WY - 9, 1.0), 1400, (1.0, 0.75, 0.45), 1)); LIGHTS.append(((xc, WY + 1.5, 49), 600, (1.0, 0.75, 0.45), 1))
# arch beam + sign
set_group('SIGNAGE_ALL', 'SIGN_MAIN_GATE')
box('Stone_White', 85, 115, WY - 2, WY + 5, 25, 13); box('Stone_Cream', 84.5, 115.5, WY - 2.5, WY + 5.5, 38, 1.2)
gpts = [(-15, 0), (15, 0), (15, 25)] + [(15 * math.cos(math.radians(a)), 22 + 3 * math.sin(math.radians(a))) for a in range(0, 181, 10)][1:-1] + [(-15, 25)]
image_plane('Gate_Sign', 85.4, 114.6, 27, 36.5, WY - 2.05, -1)
TEXTS.append(('ILMA GLOBAL ACADEMY', 101.6, WY - 2.07, 33.2, 23.0, 3.0, 'Letter_Cream', -1, 'SIGN_3D_TEXT_GATE_ILMA_GLOBAL_ACADEMY'))
TEXTS.append(('— LEARN · PRAY · INNOVATE —', 101.6, WY - 2.07, 29.4, 17.0, 1.5, 'Letter_Gold', -1, 'SIGN_3D_TEXT_GATE_LEARN_PRAY_INNOVATE'))
box('Gold_Trim', 85, 115, WY - 2.2, WY - 2, 26.5, 0.4); box('Gold_Trim', 85, 115, WY - 2.2, WY - 2, 36.6, 0.4)
box('Light_Strip', 85, 115, WY - 2.1, WY + 5, 24.8, 0.25)
# open gold gates
for (hx, sg) in [(85, 1), (115, -1)]:
    set_group('Boundary & Gate', 'Gate Leaf West' if sg > 0 else 'Gate Leaf East')
    ang = math.radians(70); ex, ey = hx + sg * 15 * math.cos(ang), WY + 15 * math.sin(ang)
    for k in range(13):
        t = k / 12; px, py = hx + (ex - hx) * t, WY + (ey - WY) * t
        tube('Gold_Trim', [(px, py, 0.3), (px, py, 16 + 2 * math.sin(math.pi * t))], 0.12)
    for zz in (1.5, 8, 15): tube('Gold_Trim', [(hx, WY, zz), (ex, ey, zz)], 0.15)
LIGHTS.append(((100, WY + 4, 22), 2500, (1.0, 0.8, 0.55), 2))

# ---- roads outside
set_group('Roads & Vehicles', 'Roads, Sidewalks & Zebra Crossing')
box('Paving', -900, 1100, -300, WY - 1, -0.1, 0.25)
box('Asphalt', -900, 1100, -350, -300, -0.15, 0.2)
for x in range(-880, 1100, 30): box('Road_Yellow', x, x + 14, -325.4, -324.6, 0.06, 0.02)
for k in range(10): box('Line_White', 84 + k * 3.4, 86 + k * 3.4, -348, -302, 0.06, 0.02)
box('Paving', 314, 329, -300, 900, -0.1, 0.25); box('Asphalt', 329, 372, -350, 900, -0.15, 0.2)
for y in range(-290, 900, 30): box('Road_Yellow', 350.1, 350.9, y, y + 14, 0.06, 0.02)
random.seed(3)
CAR_N = [0]
def car(x, y, along_x, sgn):
    CAR_N[0] += 1; set_group('Roads & Vehicles', f'Car {CAR_N[0]:02d}')
    c = random.choice(CARC); L, W = 15.5, 6.4
    if along_x: x0, x1, y0, y1 = x - L / 2, x + L / 2, y - W / 2, y + W / 2
    else: x0, x1, y0, y1 = x - W / 2, x + W / 2, y - L / 2, y + L / 2
    box(c, x0, x1, y0, y1, 1.0, 2.6)
    if along_x: box('Car_Glass', x0 + 4, x1 - 3.5, y0 + 0.4, y1 - 0.4, 3.6, 1.8); box(c, x0 + 4.6, x1 - 4.2, y0 + 0.6, y1 - 0.6, 5.2, 0.3)
    else: box('Car_Glass', x0 + 0.4, x1 - 0.4, y0 + 4, y1 - 3.5, 3.6, 1.8); box(c, x0 + 0.6, x1 - 0.6, y0 + 4.6, y1 - 4.2, 5.2, 0.3)
    for s in (-1, 1):
        if along_x:
            fx = x1 if sgn > 0 else x0; bx_ = x0 if sgn > 0 else x1
            box('Head_Light', fx - 0.1, fx + 0.1, y + s * 2.3 - 0.5, y + s * 2.3 + 0.5, 2.3, 0.6); box('Tail_Light', bx_ - 0.1, bx_ + 0.1, y + s * 2.3 - 0.5, y + s * 2.3 + 0.5, 2.3, 0.6)
        else:
            fy = y1 if sgn > 0 else y0; by_ = y0 if sgn > 0 else y1
            box('Head_Light', x + s * 2.3 - 0.5, x + s * 2.3 + 0.5, fy - 0.1, fy + 0.1, 2.3, 0.6); box('Tail_Light', x + s * 2.3 - 0.5, x + s * 2.3 + 0.5, by_ - 0.1, by_ + 0.1, 2.3, 0.6)
for k in range(16):
    x = -380 + k * 55 + random.uniform(-10, 10)
    if 70 < x < 130: continue
    if random.random() < 0.5: car(x, -313, True, 1)
    else: car(x, -337, True, -1)
for k in range(9):
    y = -250 + k * 70 + random.uniform(-10, 10); car(339, y, False, -1) if k % 2 else car(361, y, False, 1)
for x in range(-340, 312, 50): lamp(x, -296, 22, 900)
for y in range(-240, 500, 60): lamp(322, y, 22, 900)

# ---- internal lamps & palms
for y in range(-255, 15, 30): lamp(-47, y); lamp(247, y)
for x in range(-70, 300, 40):
    if not (60 < x < 140): lamp(x, -262)
for x in range(0, 210, 40): lamp(x, -228); lamp(x, -50)
PALMS = [(4.3, -24), (23.7, -24), (195.7, -24), (176.3, -24), (41, -9), (53, -9), (65, -9), (76, -9), (124, -9), (135, -9), (147, -9), (159, -9),
         (39, -45.5), (50, -40), (60, -50), (71, -45.5), (129, -45.5), (140, -50), (150, -40), (161, -45.5), (-8, 10), (208, 10), (-8, 35), (208, 35), (-8, 58), (208, 58)]
for y in range(-222, -55, 22): PALMS += [(-24, y), (224, y)]
for y in range(-262, 10, 24): PALMS += [(-36, y + 12), (236, y + 12)]
for x in range(-150, 350, 24):
    if not (55 < x < 145): PALMS.append((x, -277))
for x in range(-20, 225, 26):
    if not (75 < x < 125): PALMS.append((x, -219))
PALMS += [(78, -238), (122, -238), (78, -270), (122, -270)]
for (x, y) in [(-135, 15), (-50, -60), (-50, -145), (-55, -225), (250, -60), (250, -135), (250, -190), (340, -60), (340, -130), (345, 20), (-145, -60), (-150, -140), (-150, -225)]:
    PALMS.append((x, y))
for (x, y) in PALMS: palm(x, y, (10.5 + (hash((x, y)) % 3)) if (-5 < x < 205 and -60 < y < 0) else (16 + (hash((x, y)) % 5)))
# hedges / garden beds, flowers, shrubs
def blob(mat, x, y, r):
    lathe(mat, [(0, r * 0.6), (r * 0.6, r), (r * 1.2, r * 0.6), (r * 1.4, 0)], (x, y, 0.1), 8, smooth=True)
set_group('Landscape', 'Flower Beds & Shrubs')
for k in range(40):
    a = 2 * math.pi * k / 40
    if min(abs(math.degrees(a) % 90 - 0), abs(math.degrees(a) % 90 - 90)) > 9: blob(['Flower_Pink', 'Shrub', 'Flower_White', 'Shrub'][k % 4], 100 + 19.2 * math.cos(a), -20 + 19.2 * math.sin(a), 0.9)
for (x0, x1, yy) in [(-28, -12, -45), (212, 228, -45)]:
    for xx in range(x0, x1, 3): blob('Shrub', xx, yy, 1.2)
for x in range(-40, 245, 5):
    if -20 < x < 220 and not (75 < x < 125): blob('Shrub', x, -230.5, 1.0)
for y in range(-225, -50, 5): blob('Shrub', -22.5, y, 0.9); blob('Shrub', 222.5, y, 0.9)
for (bx0, bx1, by) in [(-78, -50, -48), (-78, -50, -133), (-78, -50, -218), (252, 304, -48), (252, 304, -260)]:
    for xx in range(int(bx0), int(bx1), 4): blob('Flower_Pink' if xx % 8 == 0 else 'Shrub', xx + 2, by - 1.5, 0.9)
set_group('Landscape', 'Hedges')
for (a, b, c, d) in [(-78, -50, -268, -262), (150, 306, -268, -262), (-78, -50, -252, -248), (150, 306, -252, -248)]:
    box('Tree_Dark', a, b, c, d, 0, 1.6)

# ---- surrounding trees (outside the walls)
set_group('Landscape', 'Surrounding Forest')
random.seed(7)
def tree(x, y, r):
    lathe('Tree_Dark', [(0, 0.8), (r * 0.4, 0.8), (r * 0.5, r * 0.8), (r * 1.0, r), (r * 1.5, r * 0.8), (r * 1.85, 0)], (x, y, 0), 12, smooth=True)
cnt = 0
while cnt < 1100:
    x = random.uniform(-480, 680); y = random.uniform(-560, 560)
    inside = (-94 < x < 320 and -292 < y < 105)
    road = (-352 < y < -288) or (312 < x < 374 and y > -352)
    if inside or road: continue
    tree(x, y, random.uniform(10, 17)); cnt += 1
set_group('Landscape', 'Campus Trees Behind Building')
_tr = random.Random(17)
for _k in range(150):                                                  # dense lush grove behind and beside the main building
    x = _tr.uniform(-80, 308); y = _tr.uniform(64, 91)
    if _tr.random() < 0.3: x = _tr.choice([_tr.uniform(-28, -12), _tr.uniform(212, 228)]); y = _tr.uniform(-5, 64)
    tree(x, y, _tr.uniform(6, 10))

# ================================================================= PHASE 3 additions
if PHASE >= 3:
    # fountain water jets
    set_group('Landscape', 'Fountain')
    tube('Water', [(FX, FY, 6.6), (FX, FY, 16.0)], 0.3)
    for k in range(12):
        a = 2 * math.pi * k / 12; pts = []
        for i in range(9):
            t = i / 8; r = 1.0 + 4.2 * t; pts.append((FX + r * math.cos(a), FY + r * math.sin(a), 2.0 + 4.5 * math.sin(math.pi * t) - 0.8 * t))
        tube('Water', pts, 0.12)
    for k in range(24):
        a = 2 * math.pi * k / 24; box('Garden_Light', FX + 6.9 * math.cos(a) - 0.2, FX + 6.9 * math.cos(a) + 0.2, FY + 6.9 * math.sin(a) - 0.2, FY + 6.9 * math.sin(a) + 0.2, 0.1, 0.12)
    # walkway borders + decorative paving bands
    set_group('Landscape', 'Walkway Borders')
    for (a_, b_, c_, d_) in [(-35, 235, -232.4, -232), (-35, 235, -45.4, -45), (-35.4, -35, -232, -45), (235, 235.4, -232, -45),
                             (-45.4, -45, -270, 20), (-28, -27.6, -270, 20), (245, 245.4, -270, 20), (227.6, 228, -270, 20),
                             (82, 82.4, -282, -232), (117.6, 118, -282, -232)]:
        box('Stone_Cream', a_, b_, c_, d_, 0, 0.35)
    for yy in range(-225, -50, 12): box('Paving_Light', 82, 118, yy, yy + 1.2, 0.0, 0.11)
    for xx in range(-30, 235, 14):
        if not (16 <= xx <= 184): continue
        box('Paving_Light', xx, xx + 1.2, -231, -206, 0.0, 0.11)
    # decorative planters with small trees + extra campus trees
    set_group('Landscape', 'Planters & Decorative Trees')
    PL = [(30, -228), (170, -228), (-20, -250), (220, -250)]
    for (bx, bx1, by) in [(-78, -50, -40), (-78, -50, -125), (-78, -50, -210), (252, 304, -40), (252, 304, -252)]:
        PL += [(bx1 + 6 if bx < 0 else bx - 6, by - 6)]
    for (x, y) in PL:
        lathe('Stone_Cream', [(0, 2.2), (2.4, 2.6), (2.4, 2.2), (2.2, 2.2)], (x, y, 0), 16); ring('Shrub', x, y, 2.3, 0, 2.2, n=16)
        lathe('Palm_Trunk', [(0, 0.25), (4, 0.18)], (x, y, 2.3), 8)
        lathe('Tree_Dark', [(0, 0.0), (0.01, 1.6), (1.6, 2.4), (3.2, 1.6), (4.2, 0)], (x, y, 5.5), 12, smooth=True)
    set_group('Landscape', 'Campus Trees')
    random.seed(11)
    for (x, y) in [(-70, 40), (-40, 84), (-60, 70), (260, 60), (295, 45), (300, 80), (-66, -240), (290, -195), (-66, -150), (290, -60)]:
        r = random.uniform(6, 9)
        lathe('Palm_Trunk', [(0, 0.6), (r, 0.45)], (x, y, 0), 8)
        lathe('Tree_Dark', [(0, 0.8), (r * 0.6, 0.8), (r * 0.7, r * 0.8), (r * 1.1, r), (r * 1.6, r * 0.8), (r * 1.9, 0)], (x, y, r * 0.3), 12, smooth=True)
    # ground cover along the inner side of the front wall
    set_group('Landscape', 'Flower Beds & Shrubs')
    for x in range(-80, 308, 4):
        if 36 < x < 164: continue
        blob('Flower_Pink' if (x // 4) % 3 == 0 else 'Shrub', x + 2, -279.5, 0.8)
    # side pedestrian gates in the side walls
    for (xa, nm) in [(-84, 'Side Gate West'), (310, 'Side Gate East')]:
        set_group('Boundary & Gate', nm)
        box('Stone_Cream', xa - 1, xa + 3, -120, -116, 0, 14); box('Stone_Cream', xa - 1, xa + 3, -104, -100, 0, 14)
        box('Islamic_Green', xa - 0.5, xa + 2.5, -116, -104, 11, 3); box('Gold_Trim', xa - 0.6, xa + 2.6, -116, -104, 14, 0.3)
        for k in range(9):
            yy = -115.5 + k * 1.4; tube('Gold_Trim', [(xa + 1, yy, 0.2), (xa + 1, yy, 10.5)], 0.1)

# ---- people (simple low-poly figures for scale and life)
set_group('Landscape', 'People')
principled('Cloth_Green', (0.03, 0.20, 0.10), 0.8); principled('Cloth_White', (0.88, 0.87, 0.82), 0.8)
principled('Cloth_Navy', (0.04, 0.06, 0.14), 0.8); principled('Cloth_Black', (0.02, 0.02, 0.02), 0.8); principled('Skin', (0.42, 0.27, 0.17), 0.6)
random.seed(21)
def person(x, y):
    h = random.uniform(4.6, 6.0); c = random.choice(['Cloth_Green', 'Cloth_White', 'Cloth_Navy', 'Cloth_Black', 'Cloth_Green', 'Cloth_White'])
    lathe(c, [(0, 0.38), (h * 0.5, 0.42), (h * 0.78, 0.55), (h * 0.84, 0.3), (h * 0.86, 0)], (x, y, 0), 8, smooth=True)
    lathe(random.choice(['Skin', 'Skin', 'Cloth_Black', 'Cloth_White']), [(0, 0), (0.05, 0.22), (0.25, 0.42), (0.55, 0.38), (0.8, 0.2), (0.85, 0)], (x, y, h * 0.84), 8, smooth=True)
def free(x, y):
    if (x - FX) ** 2 + (y - FY) ** 2 < 17 ** 2: return False
    if any(a - 1 < x < b + 1 and c - 1 < y < d + 1 for (a, b, c, d) in BEDS): return False
    if 15 < x < 185 and -74 < y < -70: return False
    if 14 < x < 186 and -206 < y < -74: return False
    if -6 < x < 206 and -192 < y < -86 and not (16 < x < 184): return False
    return True
n = 0
while n < 250:
    zone = random.random()
    if zone < 0.55: x, y = random.uniform(2, 198), random.choice([random.uniform(-34, -15), random.uniform(-69, -57), random.uniform(-14, -2)])
    elif zone < 0.75: x, y = random.choice([random.uniform(-32, 12), random.uniform(188, 232), random.uniform(20, 180)]), random.uniform(-228, -48)
    elif zone < 0.88: x, y = random.uniform(84, 116), random.uniform(-280, -232)
    else: x, y = random.uniform(-40, 240), random.uniform(-268, -252)
    if not free(x, y): continue
    person(x, y); n += 1
