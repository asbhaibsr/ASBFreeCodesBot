# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import sys, atl
from PIL import Image, ImageDraw, ImageFont
p=sys.argv[1]; thr=int(sys.argv[3]) if len(sys.argv)>3 else 150; dil=int(sys.argv[4]) if len(sys.argv)>4 else 2
A,lab,out=atl.comps(p,thr,dil)
im=Image.fromarray(A); v=Image.new('RGB',im.size,(40,40,40)); v.paste(im,(0,0),im); d=ImageDraw.Draw(v)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
for i,(b,li) in enumerate(out):
    d.rectangle(b,outline=(255,0,0),width=2); d.text((b[0]+2,b[1]+2),str(i),fill=(255,255,0),font=f,stroke_width=3,stroke_fill=(0,0,0))
v.thumbnail((1500,1500)); v.save(sys.argv[2],quality=80); print(p,len(out))
