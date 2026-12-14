import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
GOLD=(222,180,90)
def marble(base, vein, n, path, size=1024, seed=1):
    r=random.Random(seed); im=Image.new('RGB',(size,size),base); d=ImageDraw.Draw(im)
    for k in range(n):
        x,y=r.uniform(0,size),r.uniform(0,size); a=r.uniform(0,math.pi); pts=[]
        for t in range(60):
            a+=r.uniform(-.25,.25); x+=math.cos(a)*14; y+=math.sin(a)*14; pts.append((x,y))
        d.line(pts,fill=vein,width=r.choice([1,2,2,3]))
    im.filter(ImageFilter.GaussianBlur(1.1)).save(path)
marble((20,20,22),(150,140,125),40,'tex/marble_dark.png')
marble((215,212,206),(150,145,140),30,'tex/marble_light.png',seed=3)
marble((16,52,36),(120,150,120),30,'tex/marble_green.png',seed=5)
# gold islamic lattice for ceilings
S=512; im=Image.new('RGB',(S,S),(30,40,28)); d=ImageDraw.Draw(im)
for i in range(5):
    for j in range(5):
        cx,cy=i*128,j*128
        for rot in (0,45):
            pts=[(cx+60*math.cos(math.radians(rot+90*k+45*0)),cy+60*math.sin(math.radians(rot+90*k))) for k in range(4)]
            d.polygon(pts,outline=GOLD); 
        star=[(cx+(56 if k%2==0 else 30)*math.cos(math.radians(22.5*k)),cy+(56 if k%2==0 else 30)*math.sin(math.radians(22.5*k))) for k in range(16)]
        d.line(star+[star[0]],fill=GOLD,width=7)
        d.ellipse([cx-12,cy-12,cx+12,cy+12],outline=GOLD,width=5)
im.filter(ImageFilter.GaussianBlur(.8)).save('tex/gold_lattice.png')
# dashboards (3 monitors)
def dash(title,seed,path,mosque=False):
    r=random.Random(seed); W,H=800,450; im=Image.new('RGB',(W,H),(12,28,52)); d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,40],fill=(18,42,78)); d.text((16,8),title,font=ImageFont.truetype(FB,22),fill='white')
    if mosque:
        for y in range(40,H): d.line([(0,y),(W,y)],fill=(60+y//6,110+y//8,180))
        d.rectangle([180,260,620,380],fill=(240,232,215)); d.ellipse([300,150,500,350],fill=(40,120,110)); d.rectangle([300,250,500,300],fill=(240,232,215))
        for x in (200,600): d.rectangle([x-12,170,x+12,380],fill=(245,240,230))
    else:
        for k in range(14):
            h=r.randint(60,300); x=40+k*52; d.rectangle([x,420-h,x+30,420],fill=(40,170,220) if k%3 else (230,180,80))
        pts=[(40+k*52+15,380-r.randint(60,260)) for k in range(14)]; d.line(pts,fill=(120,230,160),width=4)
    im.save(path)
dash('Student Progress',1,'tex/dash1.png'); dash('Admissions · 2026',2,'tex/dash2.png'); dash('ILMA Campus',3,'tex/dash3.png',True)
# teachers' office TV
W,H=900,560; im=Image.new('RGB',(W,H),(14,72,48)); d=ImageDraw.Draw(im); d.rectangle([10,10,W-10,H-10],outline=GOLD,width=6)
emb=Image.open('tex/emblem.png').resize((90,65)); im.paste(emb,(40,40)); d=ImageDraw.Draw(im)
d.text((150,50),"Teachers' Office",font=ImageFont.truetype(FB,52),fill='white'); d.line([(40,125),(W-40,125)],fill=GOLD,width=3)
for k,t in enumerate(['Meeting','Timetable','Academic Plan','Student Progress','Notices']):
    y=160+k*76; d.rectangle([60,y+8,92,y+40],outline='white',width=4); d.text((120,y),t,font=ImageFont.truetype(FR,44),fill='white')
im.save('tex/teachers_tv.png')
# small plaque
im=Image.new('RGB',(900,180),(14,72,48)); d=ImageDraw.Draw(im); d.rectangle([6,6,894,174],outline=GOLD,width=8)
d.text((450,90),"Teachers' Office",font=ImageFont.truetype(FB,80),fill='white',anchor='mm'); im.save('tex/teachers_plaque.png')
# rug
im=Image.new('RGB',(1024,640),(70,66,60)); d=ImageDraw.Draw(im); d.rectangle([20,20,1004,620],outline=(200,190,170),width=14)
for i in range(0,1024,64):
    for j in range(0,640,64): d.regular_polygon((i+32,j+32,22),8,fill=(110,104,95),outline=(180,170,150))
im.filter(ImageFilter.GaussianBlur(1)).save('tex/rug.png')
print('ok')
