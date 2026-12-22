"""Phase 19: share previews (assets/share/<place>.jpg) + share pages (visit/<place>.html)."""
import json, html, os
from PIL import Image, ImageDraw, ImageFont
S = '/tmp/claude-0/s/246383619282/scratchpad/p19/raw/'
R = '/home/user/ilmaglobalacademy/'
SITE = 'https://academy.ilmah.in/'
SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
meta = json.load(open(S + 'meta.json'))
os.makedirs(R + 'assets/share', exist_ok=True); os.makedirs(R + 'visit', exist_ok=True)
emb = Image.open(R + 'assets/emblem.png').convert('RGBA'); emb.thumbnail((92, 92))
# title shown in the preview and in the share text (clean, no emoji)
TITLE = {'campus': 'The ILMA Campus', 'mosque': 'The Campus Masjid', 'roofB': 'The Roof Garden', 'dorm': "Boys' Hostel Dormitory",
         'lobby3': "Boys' Hostel Floor", 'lobbyA3': "Girls' Hostel Floor"}
DESC = {'campus': 'Walk the planned ILMA Global Academy campus in 3D: the main building with its green dome, the masjid, the sports ground, the labs, the library and the gardens.'}
F = lambda f, s: ImageFont.truetype(f, s)
pages = []
for k, m in meta.items():
    title = TITLE.get(k) or m['t']
    desc = DESC.get(k) or m['d'].replace(' The door behind you leads back to the campus.', '').replace(' The door behind you leads back to the corridor.', '')
    im = Image.open(S + k + '.png').convert('RGB').resize((1200, 630))
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for y in range(380, 630):  # dark band at the bottom
        a = int(min(1, (y - 380) / 150) * 215); d.line([(0, y), (1200, y)], fill=(4, 16, 42, a))
    im = Image.alpha_composite(im.convert('RGBA'), ov); d = ImageDraw.Draw(im)
    im.alpha_composite(emb, (40, 630 - 40 - emb.height))
    x = 40 + emb.width + 22
    d.text((x, 470), 'ILMA GLOBAL ACADEMY  ·  3D VIRTUAL TOUR', font=F(FB, 19), fill=(232, 198, 106))
    ts = 58
    while d.textlength(title, font=F(SERIF, ts)) > 1200 - x - 250 and ts > 36: ts -= 2
    d.text((x, 496), title, font=F(SERIF, ts), fill=(250, 244, 228))
    d.text((x, 566), 'Walk inside in 3D  ▸', font=F(FB, 22), fill=(243, 210, 122))
    # required label: this is a concept, not the real school
    lab = 'Concept visualisation · planned campus'; lw = d.textlength(lab, font=F(FB, 17))
    d.rounded_rectangle([1200 - lw - 56, 24, 1176, 62], 19, fill=(4, 16, 42, 200), outline=(232, 198, 106), width=2)
    d.text((1200 - lw - 38, 33), lab, font=F(FB, 17), fill=(250, 236, 200))
    im.convert('RGB').save(R + 'assets/share/' + k + '.jpg', quality=80, optimize=True, progressive=True)
    t = html.escape(title + ' · ILMA Global Academy 3D Tour'); ds = html.escape(desc + ' Concept visualisation of the planned campus.')
    url = SITE + 'visit/' + k + '.html'; img = SITE + 'assets/share/' + k + '.jpg?v=p19'; go = '../tour.html?place=' + k + '&src=share'
    open(R + 'visit/' + k + '.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{ds}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ILMA Global Academy">
<meta property="og:title" content="{t}"><meta property="og:description" content="{ds}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{html.escape(title)}: concept visualisation of the planned ILMA Global Academy campus">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#081738"><link rel="icon" href="../assets/favicon.png" type="image/png">
<meta http-equiv="refresh" content="0; url={go}">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#081738;color:#f3e6c4;font:16px/1.5 system-ui,sans-serif;text-align:center}}a{{color:#e8c66a}}</style>
</head><body><p>Opening the 3D tour: <a href="{go}">{html.escape(title)}</a><br><small>Concept visualisation of the planned campus.</small></p>
<script>location.replace({json.dumps(go)});</script></body></html>
''')
    pages.append((k, title))
print(len(pages), 'pages'); print(', '.join(k for k, _ in pages))
json.dump({k: t for k, t in pages}, open(S + '../titles.json', 'w'))
