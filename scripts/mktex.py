from PIL import Image, ImageDraw, ImageFont
import os
T='tex'; EM=Image.open('/tmp/claude-0/s/246383619282/school/emblem.png').convert('RGBA')
GREEN=(10,72,40); GOLD=(214,170,80); CREAM=(250,244,228)
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
def label(name, lines, W=1200, H=360):
    im=Image.new('RGB',(W,H),GREEN); d=ImageDraw.Draw(im)
    d.rectangle([10,10,W-11,H-11],outline=GOLD,width=8); d.rectangle([26,26,W-27,H-27],outline=GOLD,width=3)
    e=EM.resize((int(240*1.1),int(170*1.1))); im.paste(e,(50,(H-e.size[1])//2),e)
    f=F(76 if len(lines)>1 else 90); y0=H//2-len(lines)*48
    for i,t in enumerate(lines): d.text((340,y0+i*96),t,fill=CREAM,font=f)
    im.save(os.path.join(T,name))
label('lab_library.png',['Library &','Research Center'])
label('lab_science.png',['Science &','Innovation Lab'])
label('lab_medical.png',['Medical &','Health Center'])
label('lab_digital.png',['Digital Skills','& AI Center'])
label('lab_dining.png',['Dining Hall','& Cafeteria'])
# gate sign
W,H=2400,480; im=Image.new('RGB',(W,H),GREEN); d=ImageDraw.Draw(im)
d.rectangle([12,12,W-13,H-13],outline=GOLD,width=10); d.rectangle([32,32,W-33,H-33],outline=GOLD,width=4)
e=EM.resize((300,212)); im.paste(e,(70,(H-212)//2),e)
f=F(170); t='ILMA GLOBAL ACADEMY'; w=d.textlength(t,font=f); d.text(((W-w)//2+120,60),t,fill=CREAM,font=f)
f2=F(80); t2='— LEARN · PRAY · INNOVATE —'; w2=d.textlength(t2,font=f2); d.text(((W-w2)//2+120,280),t2,fill=GOLD,font=f2)
im.save(os.path.join(T,'gate_sign.png'))
# emblem medallion (green disc with emblem) for wall panels / gate floor
S=512; im=Image.new('RGB',(S,S),GREEN); d=ImageDraw.Draw(im)
d.ellipse([20,20,S-21,S-21],outline=GOLD,width=14); e=EM.resize((360,255)); im.paste(e,((S-360)//2,(S-255)//2),e)
im.save(os.path.join(T,'medallion.png'))
print('ok')
# ---- blank boards (text will be real 3D lettering in Blender)
def blank(name, W, H, em_pos, em_w):
    im=Image.new('RGB',(W,H),GREEN); d=ImageDraw.Draw(im)
    b=max(8,W//150); d.rectangle([b,b,W-b-1,H-b-1],outline=GOLD,width=b); d.rectangle([3*b,3*b,W-3*b-1,H-3*b-1],outline=GOLD,width=max(3,b//2))
    e=EM.resize((em_w,int(em_w*170/240))); im.paste(e,em_pos(e.size),e); return im,d
im,d=blank('x',2350,425,lambda s:(60,(425-s[1])//2),330); im.save('tex/sign_blank.png')
for side in ('w','e'):
    im,d=blank('x',900,1300,lambda s:((900-s[0])//2,110),420); d.rectangle([300,1170,600,1182],fill=GOLD); im.save(f'tex/banner_blank_{side}.png')
im,d=blank('x',1200,360,lambda s:(50,(360-s[1])//2),264); im.save('tex/label_blank.png')
im,d=blank('x',2400,480,lambda s:(70,(480-s[1])//2),300); im.save('tex/gate_blank.png')
print('blank ok')
