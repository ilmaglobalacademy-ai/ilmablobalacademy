from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BAN='/tmp/claude-0/s/246383619282/school/blender/tex/banner_blank_w.png'
G=(18,78,52); GOLD=(222,180,90)
emb=Image.open(BAN).convert('RGBA').crop((150,170,750,600))
# emblem with transparent-ish background (keep green bg) -> just save
emb.convert('RGB').save('tex/emblem.png')
# smart screen
W,H=1600,900; im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H; d.line([(0,y),(W,y)],fill=(int(30+60*t),int(80+90*t),int(170+60*t)))
# mosque silhouette right side
cx=1150
d.rectangle([900,560,1450,700],fill=(235,215,190)); d.ellipse([1040,380,1260,600],fill=(240,205,160)); d.rectangle([1040,490,1260,600],fill=(235,215,190))
for mx in (960,1390): d.rectangle([mx-14,330,mx+14,640],fill=(240,225,200)); d.polygon([(mx-18,330),(mx,270),(mx+18,330)],fill=(240,205,160))
d.rectangle([0,700,W,H],fill=(90,150,210)); 
for k in range(40): d.line([(0,705+k*5),(W,705+k*5)],fill=(110,170,225),width=1)
d.text((70,80),'10:24',font=ImageFont.truetype(FB,120),fill='white'); d.text((420,140),'AM',font=ImageFont.truetype(FB,50),fill='white')
d.text((75,225),'Mon, Dec 14, 2026',font=ImageFont.truetype(FR,40),fill='white')
apps=[('Whiteboard',(60,140,240)),('Classroom',(60,180,110)),('Files',(240,160,50)),('Apps',(150,90,220)),('Internet',(60,150,230))]
for i,(n,c) in enumerate(apps):
    x=420+i*160; d.rounded_rectangle([x,470,x+110,580],24,fill=c); d.rounded_rectangle([x+35,505,x+75,545],6,outline='white',width=6)
    f=ImageFont.truetype(FR,26); w=d.textlength(n,font=f); d.text((x+55-w/2,595),n,font=f,fill='white')
im.save('tex/screen.png')
# whiteboard
im=Image.new('RGB',(800,700),(250,250,247)); d=ImageDraw.Draw(im)
d.text((180,50),"Today's Class",font=ImageFont.truetype(FR,64),fill=(40,40,70))
for k,t in enumerate(['Science','Islamic Studies','English','Math']):
    y=180+k*120; d.rectangle([90,y+10,140,y+60],outline=(40,40,70),width=5); d.text((175,y),t,font=ImageFont.truetype(FR,58),fill=(40,40,70))
im.save('tex/whiteboard.png')
# tablet screen
im=Image.new('RGB',(800,560),G); d=ImageDraw.Draw(im)
im.paste(emb.convert('RGB').resize((300,215)),(250,60)); d=ImageDraw.Draw(im)
for t,y,s in (('ILMA',300,90),('GLOBAL ACADEMY',410,58)):
    f=ImageFont.truetype(FB,s); w=d.textlength(t,font=f); d.text((400-w/2,y),t,font=f,fill='white')
im.save('tex/tablet.png')
# green board with emblem + quran
im=Image.new('RGB',(600,800),(14,60,40)); d=ImageDraw.Draw(im); d.rectangle([12,12,588,788],outline=GOLD,width=10)
im.paste(emb.convert('RGB').resize((300,215)),(150,140)); d=ImageDraw.Draw(im)
d.polygon([(130,560),(300,500),(470,560),(470,600),(300,545),(130,600)],fill=(245,235,210)); d.line([(300,500),(300,590)],fill=GOLD,width=6)
d.line([(180,660),(420,520)],fill=GOLD,width=10); d.line([(180,520),(420,660)],fill=GOLD,width=10)
im.save('tex/greenboard.png')
# world map panel (stylised)
im=Image.new('RGB',(900,600),(16,70,46)); d=ImageDraw.Draw(im); d.rectangle([8,8,892,592],outline=GOLD,width=8)
for (x,y,rx,ry) in [(230,200,150,90),(280,400,70,120),(470,180,80,70),(490,360,80,120),(660,210,170,110),(760,440,70,45)]:
    d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=(220,175,80))
im.filter(ImageFilter.GaussianBlur(2)).save('tex/worldmap.png')
# outside view for windows: campus garden + building
im=Image.new('RGB',(600,900)); d=ImageDraw.Draw(im)
for y in range(900): t=y/900; d.line([(0,y),(600,y)],fill=(int(150+80*t),int(200+40*t),int(240-20*t)))
d.rectangle([0,560,600,900],fill=(90,160,70)); d.rectangle([60,380,560,600],fill=(240,232,215))
for k in range(7): d.rectangle([80+k*68,420,120+k*68,560],fill=(60,120,100))
d.ellipse([220,250,400,430],fill=(30,110,90)); d.rectangle([220,340,400,400],fill=(240,232,215))
for x in (40,560,300): d.ellipse([x-60,560,x+60,680],fill=(50,130,50))
im.filter(ImageFilter.GaussianBlur(3)).save('tex/outside.png')
print('ok')
