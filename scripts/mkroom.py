import random
from PIL import Image, ImageDraw, ImageFilter
W=H=512
def room(kind, seed):
    rnd=random.Random(seed); im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    bx0,by0,bx1,by1=140,150,372,330   # back wall
    # ceiling, floor, side walls
    d.polygon([(0,0),(W,0),(bx1,by0),(bx0,by0)],fill=(255,226,170))
    d.polygon([(0,H),(W,H),(bx1,by1),(bx0,by1)],fill=(95,52,24))
    d.polygon([(0,0),(bx0,by0),(bx0,by1),(0,H)],fill=(215,140,65))
    d.polygon([(W,0),(bx1,by0),(bx1,by1),(W,H)],fill=(205,132,60))
    d.rectangle([bx0,by0,bx1,by1],fill=(250,196,115))
    # floor planks
    for k in range(1,9):
        t=k/9; d.line([(bx0+(bx1-bx0)*t,by1),(W*t,H)],fill=(100,58,30),width=2)
    # ceiling lights (rows receding)
    for r,t in enumerate([0.15,0.45,0.75]):
        y=int(by0*(1-t)*0.9+8); w=int((W-(W-(bx1-bx0))*(1-t)*0)*0.18*(1-t*0.6))
        for cx in (W*0.3, W*0.7):
            cx=int(bx0+(cx-bx0)*(1-t*0.55)) if cx<W/2 else int(bx1+(cx-bx1)*(1-t*0.55))
            d.rectangle([cx-w,y-5,cx+w,y+5],fill=(255,250,225))
    if kind=='library':
        for sx0,sx1 in ((bx0+6,bx0+105),(bx1-105,bx1-6)):
            d.rectangle([sx0,by0+20,sx1,by1-5],fill=(80,45,22))
            for sh in range(5):
                yy=by0+28+sh*30
                x=sx0+4
                while x<sx1-6:
                    bw=rnd.randint(4,9); col=rnd.choice([(150,40,30),(30,80,50),(40,60,120),(170,130,50),(200,190,160)])
                    d.rectangle([x,yy,x+bw,yy+24],fill=col); x+=bw+1
    elif kind=='class':
        d.rectangle([bx0+40,by0+40,bx1-40,by0+110],fill=(30,70,45)); d.rectangle([bx0+36,by0+36,bx1-36,by0+40],fill=(180,140,60))
    elif kind=='office':
        for k in range(3): d.rectangle([bx0+20+k*72,by0+40,bx0+70+k*72,by0+90],fill=(90,120,150))
    else:
        d.ellipse([bx0+80,by0+30,bx1-80,by0+100],fill=(240,220,170))
    # furniture rows (desks + chairs) in perspective
    for row,t in enumerate([0.15,0.4,0.65]):
        y=int(by1+(H-by1)*t); sc=0.55+t*0.9
        n=3 if kind!='lounge' else 2
        for k in range(n):
            cx=int(W/2+(k-(n-1)/2)*150*sc)
            dw=int(48*sc); dh=int(10*sc)
            col=(70,40,20) if kind!='lounge' else (40,90,70)
            d.rectangle([cx-dw,y-int(26*sc),cx+dw,y-int(26*sc)+dh],fill=col)
            d.rectangle([cx-dw+4,y-int(26*sc)+dh,cx-dw+8,y],fill=(50,30,15)); d.rectangle([cx+dw-8,y-int(26*sc)+dh,cx+dw-4,y],fill=(50,30,15))
            if rnd.random()<0.6:  # person silhouette
                px=cx+rnd.randint(-20,20); hh=int(48*sc)
                d.ellipse([px-int(7*sc),y-hh-int(30*sc),px+int(7*sc),y-hh-int(16*sc)],fill=(40,30,30))
                d.rectangle([px-int(9*sc),y-hh-int(16*sc),px+int(9*sc),y-int(26*sc)],fill=rnd.choice([(20,40,80),(240,240,235),(30,30,30),(20,70,40)]))
    # plant
    px=rnd.choice([40,470]); d.rectangle([px-14,H-120,px+14,H-80],fill=(150,110,70)); d.ellipse([px-40,H-200,px+40,H-110],fill=(40,110,45))
    im=im.filter(ImageFilter.GaussianBlur(1.2))
    # glass sheen
    ov=Image.new('RGB',(W,H),(40,60,70)); im=Image.blend(im,ov,0.08)
    return im
for i,k in enumerate(['class','library','office','lounge']):
    room(k,i).save(f'tex/room_{k}.png')
print('ok')
