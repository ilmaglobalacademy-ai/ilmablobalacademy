"""Wing B v4: merged classrooms (wide signs) and the indoor passage to the masjid."""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mktex_wingb.py')).read()
exec(src[:src.index("for c in ('B-101', 'B-102', 'B-103'):")])
arch_sign('Classroom B-101', 26.7, 'archsign_B-101w.png'); arch_sign('Classroom B-102', 26.7, 'archsign_B-102w.png')
arch_sign('Masjid  -  Mosque', 11.2, 'archsign_masjid.png')
arch_sign('Masjid  -  Prayer Hall', 13.0, 'archsign_masjid_door.png')
plaque('MASJID', 'plaque_masjid.png')
print('ok')
