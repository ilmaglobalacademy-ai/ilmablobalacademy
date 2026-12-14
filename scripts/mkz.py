import sys
from PIL import Image
S=float(sys.argv[1])
for s in 'we':
  im=Image.open(f'tex/banner_blank_{s}.png').convert('RGB'); W,H=im.size
  bw=28-7-0.6; bh=(59.5-13.2)*S; nh=round(W*bh/bw); cut=H-nh
  out=Image.new('RGB',(W,nh)); out.paste(im.crop((0,0,W,700)),(0,0)); out.paste(im.crop((0,700+cut,W,H)),(0,700)); bar=1640-cut
  strip=out.crop((60,bar-40,61,bar+40)).resize((900-2*60-80,80)); out.paste(strip,(100,bar-40))
  from PIL import ImageDraw
  d=ImageDraw.Draw(out); GOLD=(212,170,80); nb=nh-int(nh*3.6/((59.5-13.2)*S))
  d.rectangle([330,nb-6,570,nb+6],fill=GOLD); d.polygon([(450,nb-22),(462,nb),(450,nb+22),(438,nb)],fill=GOLD)
  out.save(f'tex/banner_z_{s}.png')
im=Image.open('tex/sign_blank.png').convert('RGB'); W,H=im.size
nw=round(H*50/(9.2*S)); add=nw-W
out=Image.new('RGB',(nw,H)); out.paste(im.crop((0,0,1400,H)),(0,0)); out.paste(im.crop((1400,0,1401,H)).resize((add,H)),(1400,0)); out.paste(im.crop((1400,0,W,H)),(1400+add,0)); out.save('tex/sign_z.png')
print('ok', nh, nw)
