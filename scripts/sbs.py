import sys
from PIL import Image, ImageDraw, ImageFont
R='/tmp/claude-0/-home-user/aef0e203-1f41-5d9e-bc9f-2dd9ceca7c63/images/'
hq=Image.open(sys.argv[1]).convert('RGB').resize((1600,733), Image.LANCZOS)
out=sys.argv[2]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
def lab(im,t):
    d=ImageDraw.Draw(im); d.rectangle([0,0,im.width,46],fill=(10,30,60)); d.text((14,7),t,font=F,fill=(230,190,90)); return im
def pair(a,b,ta,tb,vertical=False):
    a=lab(a.copy(),ta); b=lab(b.copy(),tb)
    if vertical:
        c=Image.new('RGB',(a.width,a.height+b.height+10),(255,255,255)); c.paste(a,(0,0)); c.paste(b,(0,a.height+10))
    else:
        c=Image.new('RGB',(a.width+b.width+10,max(a.height,b.height)),(255,255,255)); c.paste(a,(0,0)); c.paste(b,(a.width+10,0))
    return c
ref=Image.open(R+'10.jpg').convert('RGB')
pair(ref,hq,'REFERENCE (AI image)','BLENDER MODEL - same camera',True).save(out+'_full.jpg',quality=90)
for n,(x0,x1),nm in [('11',(0,586),'LEFT PART'),('12',(507,1093),'CENTRE PART'),('13',(1014,1600),'RIGHT PART')]:
    im=Image.open(R+n+'.jpg').convert('RGB'); top=391 if n=='11' else 427; bot=1607 if n=='11' else 1571
    rc=im.crop((0,top,921,bot)); h=rc.height
    bc=hq.crop((x0,0,x1,733)).resize((921,int(733*921/586)),Image.LANCZOS)
    rc=rc.resize((921,bc.height))
    pair(rc,bc,'REFERENCE '+nm,'BLENDER '+nm).save(out+'_'+n+'.jpg',quality=90)
print('ok')
