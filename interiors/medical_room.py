"""ILMA GLOBAL ACADEMY - Phase 16 campus Medical Centre (concept). 1 BU = 1 ft.
usage: ILMA_ROOM=medical python medical_room.py OUT SAMPLES CAM W H
Same shell as rooms8.py: x -20..20, y 0..32, h 13, tour door in the back wall (y = 0) at x = 0, windows on the left wall."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('ILMA_ROOM', 'medical')
_r8 = open(os.path.join(HERE, 'rooms8.py')).read()
_head = _r8[:_r8.index('# =============================================================== LIBRARY')]
_head = _head.replace("random.seed({'library': 81, 'science': 82, 'computer': 83, 'dining': 84}[ROOM])", "random.seed(161)")
_tail = _r8[_r8.index('# ------------------------------------------------------------- lights'):]
exec(_head)

imat('P16Hadith', P8('p16_hadith.png'), 0.15, 0.6); imat('P16Eye', P8('p16_eyechart.png'), 0.1, 0.6); imat('P16Habits', P8('p16_habits.png'), 0.1, 0.6)
imat('P16Vitals', P8('p16_vitals.png'), 1.4, 0.1); imat('P16Reception', P8('p16_lbl_reception.png'), 0.6, 0.3); imat('P16Pharmacy', P8('p16_lbl_pharmacy.png'), 0.6, 0.3)
imat('P16Doctor', P8('p16_lbl_doctor.png'), 0.6, 0.3); imat('P13FirstAid', P8('p13_firstaid.png'), 0.1, 0.4)
mat('Machine_White', (0.92, 0.93, 0.93), 0.25); mat('Machine_Glass', (0.10, 0.13, 0.16), 0.05, 0.2); mat('Chrome', (0.85, 0.86, 0.88), 0.15, 1.0)
mat('Glass_Top', (0.7, 0.8, 0.8), 0.05, 0, None, 0, 0.35); mat('Mattress_White', (0.95, 0.95, 0.94), 0.8); mat('Exam_Green', (0.12, 0.42, 0.30), 0.6)
mat('Curtain_Green', (0.30, 0.55, 0.45), 0.9); mat('Counter_Green', (0.04, 0.26, 0.16), 0.45, 0, None, 0, 1.0, 0.4); mat('Oxygen_Green', (0.10, 0.45, 0.20), 0.3, 0.4)
BOTTLE = [mat(f'P16Med_{i}', c, 0.35) and f'P16Med_{i}' for i, c in enumerate([(0.95, 0.95, 0.95), (0.85, 0.30, 0.25), (0.25, 0.45, 0.85), (0.95, 0.75, 0.25), (0.35, 0.70, 0.45)])]

def green_feature(x0, x1, name='FEATURE_PANEL'):
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', x0, x1, D - 0.08, D, 0, H - 0.9, name)
    for x in (x0, x1): box('Gold_Glow', x - 0.05, x + 0.05, D - 0.2, D - 0.1, 0, H - 0.9, name + '_LIGHT')
def curtain_y(x, y0, y1, z0, z1, name='CURTAIN', folds=None):
    folds = folds or max(3, int((y1 - y0) / 0.9))
    grid('Curtain_Green', folds * 6, 3, lambda u, v: ((x + 0.14 * math.sin(u * folds * 2 * math.pi), y0 + (y1 - y0) * u, z0 + (z1 - z0) * v), (u * folds * 0.5, v)), name)
def hang_label(m, x, y, name):
    for dx in (-1.6, 1.6): tube('Steel', [(x + dx, y, H - 0.9), (x + dx, y, 9.3)], 0.03, name + '_WIRE')
    box('Gold', x - 2.1, x + 2.1, y - 0.08, y + 0.08, 7.75, 9.35, name + '_FRAME'); yplane(m, x - 2.0, x + 2.0, 7.8, 9.3, y - 0.09, name)
def medicine_shelf(x0, x1, yb, z0, z1, n, name):
    box('Shelf_White', x0, x1, yb - 0.1, yb, z0, z1, name + '_BACK')
    for k in range(n + 1):
        z = z0 + (z1 - z0) * k / n; box('Shelf_White', x0, x1, yb - 1.2, yb, z - 0.08, z, name + '_SHELF')
        if k < n:
            xx = x0 + 0.25
            while xx < x1 - 0.5:
                w = random.uniform(0.35, 0.6); h = random.uniform(0.5, (z1 - z0) / n - 0.3)
                if random.random() < 0.85: box(random.choice(BOTTLE), xx, xx + w, yb - 1.0, yb - 0.3, z, z + h, name + '_BOX')
                xx += w + 0.08
    for x in (x0, x1): box('Shelf_White', x - 0.06, x + 0.06, yb - 1.2, yb, z0, z1, name + '_SIDE')

room_shell('P6Floor', 6.0, 'Wall_White')
ceiling_lights((8, 16, 24), (-10, 0, 10))
green_feature(-5.5, 5.5); sign(11.2, 8.0)
poster('P16Hadith', -2.25, 2.25, 2.6, 8.6, D - 0.08, 'HADITH_POSTER', 'Gold')

CUR[0] = '04_RECEPTION'
box('Counter_Green', -18.5, -9.0, 6.0, 7.6, 0, 3.4, 'RECEPTION_COUNTER'); box('Wood', -18.7, -8.8, 5.8, 7.8, 3.4, 3.6, 'RECEPTION_TOP')
box('Counter_Green', -10.6, -9.0, 7.6, 11.0, 0, 3.4, 'RECEPTION_RETURN'); box('Wood', -10.8, -8.8, 7.6, 11.2, 3.4, 3.6, 'RECEPTION_RETURN_TOP')
box('Gold_Glow', -18.5, -9.0, 5.95, 6.0, 3.2, 3.28, 'RECEPTION_LIGHT')
box('Desk_Top', -18.5, -10.6, 7.6, 10.0, 2.4, 2.55, 'RECEPTION_DESK')
box('Bezel', -15.6, -13.0, 8.4, 8.55, 3.1, 4.6, 'RECEPTION_MONITOR'); yplane('Screen', -15.5, -13.1, 3.2, 4.5, 8.39, 'RECEPTION_SCREEN')
box('Book_2', -12.2, -10.9, 6.2, 7.4, 3.6, 3.75, 'PATIENT_REGISTER'); box('Paper', -12.15, -10.95, 6.25, 7.35, 3.75, 3.77, 'PATIENT_REGISTER_PAGE')
chair(-14.3, 11.4, -1, 'Fabric_Green', 'RECEPTION_CHAIR')
hang_label('P16Reception', -13.75, 6.8, 'RECEPTION_LABEL')
CUR[0] = '05_WAITING'
for r in range(2):
    for k in range(4): chair(8.5 + k * 2.3, 3.0 + r * 3.4, 1, 'Fabric_Seat', 'WAITING_CHAIR')
bplane('P16Habits', -4.0, -0.0 - 0.0 if False else -1.0, 3.0, 7.0, 0.02, 'HABITS_POSTER') if False else None
poster('P16Habits', 4.5, 8.5, 3.0, 8.33, None, 'HABITS_POSTER', 'Gold') if False else None
box('Frame_Wood', -12.15, -7.85, 0, 0.02, 2.85, 8.48, 'HABITS_FRAME'); bplane('P16Habits', -12.0, -8.0, 3.0, 8.33, 0.03, 'HABITS_POSTER')
box('Machine_White', 17.9, 19.4, 10.2, 11.6, 0, 3.6, 'WATER_DISPENSER'); cyl('Water', 18.65, 10.9, 3.6, 5.2, 0.55, 16, 'WATER_BOTTLE')

CUR[0] = '06_DOCTORS_ROOM'
# glass partition with a sliding door frames the doctor's room (x 6..20, y 16..32)
box('Chrome', 6.0, 6.12, 16.0, D, 0, 8.6, 'PARTITION_POST') if False else None
for y in (16.0, 21.0, 26.0, 31.9): box('Chrome', 5.94, 6.06, y - 0.06, y + 0.06, 0, 8.6, 'PARTITION_POST')
box('Glass_Top', 5.97, 6.03, 21.0, D, 0.3, 8.6, 'PARTITION_GLASS'); box('Chrome', 5.9, 6.1, 16.0, D, 8.55, 8.7, 'PARTITION_HEAD')
box('Machine_Glass', 5.95, 6.05, 21.0, D, 4.0, 4.6, 'PARTITION_FROST_BAND') if False else None
box('Glass_Top', 6.0, 20.0, 15.97, 16.03, 0.3, 8.6, 'PARTITION_GLASS_FRONT') if False else None
for x in (10.0, 14.0, 19.9): box('Chrome', x - 0.06, x + 0.06, 15.94, 16.06, 0, 8.6, 'PARTITION_POST')
box('Glass_Top', 10.0, 20.0, 15.97, 16.03, 0.3, 8.6, 'PARTITION_GLASS_FRONT'); box('Chrome', 6.0, 20.0, 15.9, 16.1, 8.55, 8.7, 'PARTITION_HEAD')
hang_label('P16Doctor', 13.0, 15.9, 'DOCTOR_LABEL')
box('Desk_Frame', 9.0, 15.5, 25.0, 27.4, 0, 2.45, 'DOCTOR_DESK'); box('Wood', 8.8, 15.7, 24.8, 27.6, 2.45, 2.6, 'DOCTOR_DESK_TOP')
box('Bezel', 13.0, 15.2, 27.0, 27.15, 3.1, 4.5, 'DOCTOR_MONITOR'); bplane('Screen', 13.1, 15.1, 3.2, 4.4, 27.16, 'DOCTOR_SCREEN')
box('Paper', 9.6, 10.8, 25.3, 26.3, 2.6, 2.64, 'PRESCRIPTION_PAD'); tube('Steel', [(11.0, 25.6, 2.66), (11.8, 25.9, 2.66)], 0.03, 'PEN')
tube('Black_Matte', [(10.2, 26.8, 2.62), (10.6, 27.0, 2.9), (11.2, 26.9, 2.62)], 0.05, 'STETHOSCOPE'); cyl('Chrome', 11.25, 26.85, 2.6, 2.68, 0.18, 12, 'STETHOSCOPE_HEAD')
chair(12.2, 28.9, -1, 'Fabric_Green', 'DOCTOR_CHAIR'); chair(11.0, 23.0, 1, 'Fabric_Seat', 'PATIENT_CHAIR'); chair(13.6, 23.0, 1, 'Fabric_Seat', 'PATIENT_CHAIR')
# examination couch with a curtain, vitals monitor and the eye chart
box('Chrome', 16.6, 19.6, 17.4, 23.4, 0, 2.2, 'EXAM_COUCH_BASE') if False else None
for (x, y) in [(16.9, 17.6), (19.4, 17.6), (16.9, 23.2), (19.4, 23.2)]: tube('Chrome', [(x, y, 0), (x, y, 2.3)], 0.07, 'COUCH_LEG')
box('Exam_Green', 16.6, 19.7, 17.3, 23.5, 2.3, 2.8, 'EXAM_COUCH'); box('Exam_Green', 16.6, 19.7, 22.0, 23.5, 2.8, 3.4, 'EXAM_COUCH_HEAD')
box('Paper', 16.9, 19.4, 17.4, 22.0, 2.8, 2.82, 'COUCH_PAPER_ROLL')
tube('Steel', [(15.8, 16.6, 9.6), (15.8, 24.4, 9.6)], 0.05, 'CURTAIN_RAIL'); curtain_y(15.8, 22.6, 24.3, 0.9, 9.5, 'EXAM_CURTAIN_OPEN', 3)
box('Bezel', W - 0.25, W, 18.6, 21.6, 4.6, 6.9, 'VITALS_MONITOR'); xplane('P16Vitals', 18.7, 21.5, 4.7, 6.8, W - 0.26, -1, 'VITALS_SCREEN')
box('Frame_Wood', W - 0.15, W, 26.4, 29.6, 3.6, 9.8, 'EYE_CHART_FRAME'); xplane('P16Eye', 26.5, 29.5, 3.7, 9.7, W - 0.16, -1, 'EYE_CHART')
box('Machine_White', 16.6, 18.2, 29.6, 31.2, 0, 0.25, 'WEIGHING_SCALE'); tube('Chrome', [(17.4, 31.0, 0.25), (17.4, 31.0, 6.4)], 0.06, 'HEIGHT_ROD')
box('Chrome', 17.0, 17.8, 30.6, 31.1, 6.2, 6.3, 'HEIGHT_HEAD'); box('Machine_Glass', 17.0, 17.8, 29.55, 29.6, 0.1, 0.2, 'SCALE_DISPLAY')
cyl('Machine_White', 8.0, 30.2, 0, 1.4, 0.45, 16, 'MEDICAL_WASTE_BIN'); cyl('Red_Paint', 8.0, 30.2, 1.4, 1.55, 0.47, 16, 'MEDICAL_WASTE_LID')

CUR[0] = '07_PHARMACY'
medicine_shelf(-18.6, -8.0, D, 0, 7.6, 5, 'PHARMACY_SHELF')
box('Counter_Green', -18.5, -8.0, 24.0, 25.6, 0, 3.4, 'PHARMACY_COUNTER'); box('Wood', -18.7, -7.8, 23.8, 25.8, 3.4, 3.6, 'PHARMACY_TOP')
box('Glass_Top', -18.5, -8.0, 24.75, 24.85, 3.6, 6.2, 'PHARMACY_GLASS'); box('Chrome', -18.5, -8.0, 24.7, 24.9, 6.15, 6.25, 'PHARMACY_GLASS_RAIL')
box('Machine_White', -14.6, -12.0, 24.1, 25.3, 3.6, 4.0, 'PHARMACY_TRAY'); box(BOTTLE[1], -14.2, -13.6, 24.3, 24.9, 4.0, 4.5, 'MEDICINE_PACK')
hang_label('P16Pharmacy', -13.25, 23.9, 'PHARMACY_LABEL')
box('Bin_Green', -5.2, -2.6, D - 0.6, D, 4.4, 7.0, 'FIRST_AID_BOX') if False else None
box('Bin_Green', 7.0, 9.6, D - 0.6, D, 4.4, 7.0, 'FIRST_AID_BOX'); yplane('P13FirstAid', 7.1, 9.5, 4.5, 6.9, D - 0.62, 'FIRST_AID_FRONT') if False else None
CUR[0] = '08_EMERGENCY'
# a stretcher trolley and an oxygen cylinder by the door
box('Mattress_White', -6.8, -2.8, 12.0, 18.0, 2.6, 3.0, 'STRETCHER_MATTRESS') if False else None
box('Chrome', -18.6, -16.0, 14.0, 20.0, 2.4, 2.55, 'STRETCHER_FRAME'); box('Mattress_White', -18.5, -16.1, 14.1, 19.9, 2.55, 2.95, 'STRETCHER_MATTRESS')
for (x, y) in [(-18.3, 14.4), (-16.3, 14.4), (-18.3, 19.6), (-16.3, 19.6)]: tube('Chrome', [(x, y, 0.3), (x, y, 2.4)], 0.06, 'STRETCHER_LEG'); sphere('Black_Matte', x, y, 0.2, 0.2, 'STRETCHER_WHEEL')
sphere('Mattress_White', -17.3, 19.2, 3.15, 0.6, 'STRETCHER_PILLOW', 1.4, 0.6, 0.3)
cyl('Oxygen_Green', -15.0, 20.2, 0, 4.2, 0.4, 16, 'OXYGEN_CYLINDER'); sphere('Oxygen_Green', -15.0, 20.2, 4.2, 0.4, 'OXYGEN_TOP', 1, 1, 0.6); cyl('Chrome', -15.0, 20.2, 4.4, 4.9, 0.12, 10, 'OXYGEN_VALVE')
box('Bin_Green', 7.4, 9.8, 0.0, 0.6, 4.4, 7.0, 'FIRST_AID_BOX'); bplane('P13FirstAid', 7.5, 9.7, 4.5, 6.9, 0.61, 'FIRST_AID_FRONT')
plant(-18.6, 30.6 - 9.0, 0.9, 'Pot_White', 'CORNER_PLANT') if False else None
plant(3.8, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-6.4, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(18.4, 13.6, 0.9, 'Pot_White', 'CORNER_PLANT')
bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'doctor': ((2, 12, 6.2), (16, 24, 3.5), 72),
           'pharmacy': ((4, 10, 6.2), (-14, 26, 3.5), 72)}
exec(_tail)
