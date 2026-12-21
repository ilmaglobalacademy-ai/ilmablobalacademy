"""ILMA GLOBAL ACADEMY - Phase 14 2nd-floor rooms (concept): Admin Office, Exam Office. 1 BU = 1 ft.
usage: ILMA_ROOM=admin|exam python office_rooms.py OUT SAMPLES CAM W H
Same shell as rooms8.py: x -20..20, y 0..32, h 13, tour door in the back wall (y = 0) at x = 0, windows on the left wall."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_r8 = open(os.path.join(HERE, 'rooms8.py')).read()
_head = _r8[:_r8.index('# =============================================================== LIBRARY')]
_head = _head.replace("random.seed({'library': 81, 'science': 82, 'computer': 83, 'dining': 84}[ROOM])", "random.seed({'admin': 141, 'exam': 142}[ROOM])")
_tail = _r8[_r8.index('# ------------------------------------------------------------- lights'):]
exec(_head)

imat('P14Amanah', P8('p14_amanah.png'), 0.15, 0.6); imat('P14Honesty', P8('p14_honesty.png'), 0.15, 0.6); imat('P14Token', P8('p14_token.png'), 1.4, 0.1)
imat('P14Admissions', P8('p14_admissions.png'), 0.1, 0.6); imat('P14Schedule', P8('p14_schedule.png'), 0.05, 0.6); imat('P14Results', P8('p14_results.png'), 0.05, 0.6)
imat('P14LblAdm', P8('p14_lbl_admission.png'), 0.6, 0.3); imat('P14LblFee', P8('p14_lbl_fee.png'), 0.6, 0.3); imat('P14LblEnq', P8('p14_lbl_enquiry.png'), 0.6, 0.3)
imat('P14Staff', P8('p14_staffonly.png'), 0.1, 0.5); imat('P14Conf', P8('p14_confidential.png'), 0.1, 0.5)
mat('Glass_Top', (0.7, 0.8, 0.8), 0.05, 0, None, 0, 0.35); mat('Almirah', (0.42, 0.45, 0.47), 0.35, 0.6); mat('Envelope', (0.70, 0.52, 0.30), 0.8)
mat('Machine_White', (0.92, 0.93, 0.93), 0.25); mat('Machine_Glass', (0.10, 0.13, 0.16), 0.05, 0.2); mat('Chrome', (0.85, 0.86, 0.88), 0.15, 1.0); mat('Counter_Green', (0.04, 0.26, 0.16), 0.45, 0, None, 0, 1.0, 0.4)

def green_feature(x0, x1, name='FEATURE_PANEL'):
    CUR[0] = '03_FEATURE_WALL'
    box('Green_Wall', x0, x1, D - 0.08, D, 0, H - 0.9, name)
    for x in (x0, x1): box('Gold_Glow', x - 0.05, x + 0.05, D - 0.2, D - 0.1, 0, H - 0.9, name + '_LIGHT')
def workstation(x, y, name='WORKSTATION'):
    """desk centred at x, back edge at y + 1.3; staff sits at y + 3 looking -y towards the counter"""
    box('Desk_Frame', x - 2.6, x + 2.6, y - 1.3, y + 1.3, 0, 2.4, name + '_DESK'); box('Desk_Top', x - 2.7, x + 2.7, y - 1.4, y + 1.4, 2.4, 2.55, name + '_TOP')
    box('Bezel', x - 1.3, x + 1.3, y - 0.9, y - 0.78, 3.1, 4.6, name + '_MONITOR'); bplane('Screen', x - 1.2, x + 1.2, 3.2, 4.5, y - 0.77, name + '_SCREEN')
    cyl('Bezel', x, y - 0.65, 2.55, 3.1, 0.1, 10, name + '_STAND'); box('Key_Grey', x - 1.1, x + 1.1, y + 0.1, y + 0.6, 2.55, 2.6, name + '_KEYBOARD')
    box(random.choice(BOOKS), x + 1.5, x + 2.4, y - 0.6, y + 0.6, 2.55, 2.9, name + '_FILES'); box('Paper', x - 2.4, x - 1.6, y - 0.4, y + 0.6, 2.55, 2.6, name + '_PAPERS')
    chair(x, y + 2.9, -1, 'Fabric_Green', name + '_CHAIR')

# =============================================================== ADMIN OFFICE
if ROOM == 'admin':
    room_shell('P6Wood', 7.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('P14Amanah', -2.25, 2.25, 2.6, 8.6, D - 0.08, 'AMANAH_POSTER', 'Gold')
    CUR[0] = '04_SERVICE_COUNTER'
    box('Counter_Green', -14.0, 14.0, 17.0, 18.6, 0, 3.4, 'SERVICE_COUNTER'); box('Wood', -14.2, 14.2, 16.7, 18.9, 3.4, 3.6, 'COUNTER_TOP')
    box('Gold', -14.0, 14.0, 16.96, 17.0, 0.5, 0.6, 'COUNTER_TRIM'); box('Gold_Glow', -14.0, 14.0, 16.95, 17.0, 3.25, 3.32, 'COUNTER_LIGHT')
    for x in (-14.0, -4.5, 4.5, 14.0): box('Chrome', x - 0.06, x + 0.06, 17.75, 17.85, 3.6, 7.0, 'GLASS_POST')
    for (a, b) in [(-14.0, -4.5), (-4.5, 4.5), (4.5, 14.0)]:
        box('Glass_Top', a + 0.06, b - 0.06, 17.77, 17.83, 4.9, 7.0, 'COUNTER_GLASS'); box('Chrome', a, b, 17.72, 17.88, 6.95, 7.05, 'GLASS_RAIL')
    for (x, m) in [(-9.25, 'P14LblAdm'), (0, 'P14LblFee'), (9.25, 'P14LblEnq')]:
        tube('Steel', [(x - 1.6, 17.8, H - 0.9), (x - 1.6, 17.8, 9.3)], 0.03, 'LABEL_WIRE'); tube('Steel', [(x + 1.6, 17.8, H - 0.9), (x + 1.6, 17.8, 9.3)], 0.03, 'LABEL_WIRE')
        box('Gold', x - 2.1, x + 2.1, 17.72, 17.88, 7.75, 9.35, 'COUNTER_LABEL_FRAME'); yplane(m, x - 2.0, x + 2.0, 7.8, 9.3, 17.71, 'COUNTER_LABEL')
        box('Paper', x - 0.8, x + 0.8, 16.9, 17.6, 3.6, 3.64, 'COUNTER_FORMS'); cyl('Steel_Brushed', x + 1.6, 17.4, 3.6, 3.95, 0.15, 10, 'COUNTER_PEN_CUP')
        workstation(x, 21.3, 'STAFF')
    CUR[0] = '05_RECORDS'
    bookcase_y(-18.0, -7.0, D, -1, 0, 7.6, 4, 'RECORD_RACK_L'); bookcase_y(7.0, 18.0, D, -1, 0, 7.6, 4, 'RECORD_RACK_R')
    box('Almirah', -19.9, -17.3, 22.0, 25.0, 0, 3.0, 'SAFE'); xplane('P14Staff', 20.5, 24.5, 6.3, 7.63, -19.98, 1, 'STAFF_ONLY_SIGN'); cyl('Chrome', -17.28, 23.5, 1.4, 1.6, 0.35, 16, 'SAFE_DIAL')
    CUR[0] = '06_WAITING'
    for r in range(2):
        for k in range(4): chair(-15.5 + k * 2.2, 6.5 + r * 3.4, 1, 'Fabric_Seat', 'WAITING_CHAIR')
    box('Bezel', W - 0.3, W, 6.0, 14.0, 6.0, 10.5, 'TOKEN_DISPLAY'); xplane('P14Token', 6.15, 13.85, 6.15, 10.35, W - 0.31, -1, 'TOKEN_SCREEN')
    bplane('P14Admissions', 8.0, 12.0, 3.0, 8.33, 0.02, 'ADMISSIONS_POSTER'); box('Frame_Wood', 7.85, 12.15, 0, 0.02, 2.85, 8.48, 'ADMISSIONS_POSTER_FRAME')
    box('Frame_Wood', 14.0, 16.0, 4.5, 6.0, 0, 3.4, 'BROCHURE_STAND')
    for k in range(3): box('P14Admissions' if False else random.choice(BOOKS), 14.2 + k * 0.6, 14.7 + k * 0.6, 4.6, 4.75, 3.4, 4.2, 'BROCHURE')
    box('Machine_White', W - 1.4, W - 0.1, 2.0, 3.4, 0, 3.6, 'WATER_DISPENSER'); cyl('Water', W - 0.75, 2.7, 3.6, 5.2, 0.55, 16, 'WATER_BOTTLE')
    plant(18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-18.4, 2.0, 0.9, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'counter': ((12, 5, 6.2), (-4, 19, 4.0), 72),
               'waiting': ((6, 14, 6.5), (-14, 6, 2.5), 72)}

# =============================================================== EXAM OFFICE
elif ROOM == 'exam':
    room_shell('P6Floor', 6.0, 'Wall_White')
    ceiling_lights((8, 16, 24), (-10, 0, 10))
    green_feature(-5.5, 5.5); sign(11.2, 8.0)
    poster('P14Honesty', -2.25, 2.25, 2.6, 8.6, D - 0.08, 'HONESTY_POSTER', 'Gold')
    CUR[0] = '04_ALMIRAHS'
    for k in range(4):
        x0 = -18.6 + k * 2.8; x1 = x0 + 2.6
        box('Almirah', x0, x1, D - 1.8, D, 0, 6.6, 'STEEL_ALMIRAH'); box('Black_Matte', (x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, D - 1.82, D - 1.8, 0.3, 6.3, 'ALMIRAH_DOOR_GAP')
        box('Chrome', (x0 + x1) / 2 + 0.1, (x0 + x1) / 2 + 0.2, D - 1.86, D - 1.8, 3.0, 3.8, 'ALMIRAH_HANDLE'); box('Gold', (x0 + x1) / 2 - 0.25, (x0 + x1) / 2 - 0.08, D - 1.86, D - 1.8, 3.2, 3.5, 'ALMIRAH_LOCK')
        yplane('P14Conf', x0 + 0.3, x1 - 0.3, 5.2, 5.75, D - 1.81, 'CONFIDENTIAL_LABEL')
    CUR[0] = '05_NOTICE_BOARDS'
    box('Frame_Wood', W - 0.2, W, 4.0, 15.0, 3.3, 8.8, 'SCHEDULE_BOARD_FRAME'); xplane('P14Schedule', 4.1, 14.9, 3.4, 8.7, W - 0.21, -1, 'SCHEDULE_BOARD')
    box('Frame_Wood', W - 0.2, W, 17.0, 28.0, 3.3, 8.8, 'RESULTS_BOARD_FRAME'); xplane('P14Results', 17.1, 27.9, 3.4, 8.7, W - 0.21, -1, 'RESULTS_BOARD')
    CUR[0] = '06_PAPER_TABLE'
    box('Desk_Frame', -6.0, 6.0, 12.0, 18.0, 0, 2.45, 'PAPER_TABLE'); box('Desk_Top', -6.2, 6.2, 11.8, 18.2, 2.45, 2.6, 'PAPER_TABLE_TOP')
    for (px, py) in [(-4.4, 13.4), (-2.0, 13.4), (0.4, 13.4), (2.8, 13.4)]:
        zz = 2.6
        for j in range(random.randint(3, 6)): box('Envelope', px - 0.9, px + 0.9, py - 0.6, py + 0.6, zz, zz + 0.12, 'SEALED_PACKET'); zz += 0.13
        box('Red_Paint', px - 0.15, px + 0.15, py - 0.62, py + 0.62, zz - 0.13, zz + 0.01, 'SEAL_TAPE')
    for (px, py) in [(-3.5, 16.4), (-0.5, 16.4), (2.5, 16.4), (4.8, 16.4)]:
        zz = 2.6
        for j in range(random.randint(6, 12)): box('Paper', px - 0.85, px + 0.85, py - 0.6, py + 0.6, zz, zz + 0.05, 'ANSWER_SHEETS'); zz += 0.055
    for (cx, cy, f) in [(-3, 10.2, 1), (3, 10.2, 1), (-3, 19.8, -1), (3, 19.8, -1)]: chair(cx, cy, f, 'Fabric_Seat', 'TABLE_CHAIR')
    CUR[0] = '07_OFFICER_DESK'
    box('Desk_Frame', 8.0, 15.0, 7.5, 10.0, 0, 2.45, 'OFFICER_DESK'); box('Wood', 7.8, 15.2, 7.3, 10.2, 2.45, 2.6, 'OFFICER_DESK_TOP')
    box('Bezel', 10.2, 12.8, 9.3, 9.45, 3.2, 4.7, 'OFFICER_MONITOR'); bplane('Screen', 10.3, 12.7, 3.3, 4.6, 9.46, 'OFFICER_SCREEN')
    cyl('Bezel', 11.5, 9.6, 2.6, 3.2, 0.1, 10, 'OFFICER_STAND'); box('Key_Grey', 10.4, 12.6, 8.3, 8.8, 2.6, 2.66, 'OFFICER_KEYBOARD')
    box('Book_2', 8.4, 9.8, 7.7, 9.0, 2.6, 2.8, 'MARKS_REGISTER'); box('Black_Matte', 13.6, 14.6, 7.8, 8.8, 2.6, 2.85, 'DESK_PHONE')
    chair(11.5, 11.8, -1, 'Fabric_Green', 'OFFICER_CHAIR')
    CUR[0] = '08_PRINTER'
    box('Machine_White', 9.0, 12.6, D - 3.0, D - 0.3, 0, 3.6, 'PHOTOCOPIER'); box('Bezel', 9.1, 12.5, D - 2.9, D - 0.4, 3.6, 3.75, 'PHOTOCOPIER_LID')
    box('Machine_Glass', 11.4, 12.4, D - 3.05, D - 2.95, 3.0, 3.4, 'PHOTOCOPIER_PANEL'); box('Paper', 9.4, 11.2, D - 3.4, D - 3.0, 2.2, 2.3, 'PRINTER_TRAY')
    for k in range(4): box('Paper', 14.0, 16.4, D - 2.6, D - 0.6, k * 0.42, k * 0.42 + 0.4, 'PAPER_REAMS'); box('Bin_Green', 14.0, 16.4, D - 2.62, D - 0.58, k * 0.42 + 0.18, k * 0.42 + 0.24, 'REAM_BAND')
    sphere('Black_Matte', 0, 16, H - 0.05, 0.45, 'CCTV_DOME', 1, 1, 0.6)
    bplane('P14Staff', 8.0, 12.0, 6.5, 7.83, 0.02, 'STAFF_ONLY_SIGN')
    plant(18.6, 30.6, 1.0, 'Pot_White', 'CORNER_PLANT'); plant(-18.4, 2.0, 0.9, 'Pot_White', 'CORNER_PLANT')
    bin_(-4.2, 1.0); extinguisher(4.0, 0.3)
    camdefs = {'front': ((0, 1.2, 7.0), (0, 32, 5.0), 82), 'almirah': ((4, 8, 6.0), (-14, 28, 3.5), 70),
               'boards': ((-8, 6, 6.2), (20, 16, 5.5), 72)}

exec(_tail)
