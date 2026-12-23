# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import atl, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
g=atl.get; fit=atl.fit; sp=atl.split
S737='ee5c0b24'; S740='4ce1ab4d'; S735='538c49b0'
def halfcrop(im,side):
    w=im.width; return atl.trim(im.crop((0,0,int(w*.53),im.height)) if side==0 else im.crop((int(w*.47),0,w,im.height)))
items=[]; F=108
fruits={ # key: (whole, pieces, juice)
 'wm':(g(S737,0),[g(S737,18),g(S737,19)],'r'),
 'ap':(g(S737,1),list(sp(g(S737,20))),'r'),
 'or':(g(S737,2),[g(S737,16),g(S737,21)],'o'),
 'le':(g(S737,3),[g(S737,17),g(S737,22)],'y'),
 'ba':(g(S737,4),[halfcrop(g(S737,4),0),sp(g(S737,23))[1]],'y'),
 'pi':(g(S737,5),[halfcrop(g(S737,5),0),sp(g(S737,24))[1]],'y'),
 'mg':(g(S737,6),[halfcrop(g(S737,6),0),sp(g(S737,25))[1]],'o'),
 'pe':(g(S737,7),[halfcrop(g(S737,7),0),sp(g(S737,26))[1]],'o'),
 'gr':(g(S737,8),[halfcrop(g(S737,8),0),sp(g(S737,27))[1]],'p'),
 'co':(g(S737,9),list(sp(g(S737,28))),'w'),
 'st':(g(S737,11),[halfcrop(g(S737,11),0),sp(g(S737,29))[1]],'r'),
 'kw':(atl.trim(g(S737,12).crop((0,0,int(g(S737,12).width*.5),g(S737,12).height))),list(sp(g(S737,30))),'g'),
 'pr':(g(S737,13),[halfcrop(g(S737,13),0),sp(g(S737,31))[1]],'g'),
 'ch':(g(S737,14),list(sp(g(S737,32))),'r'),
 'bl':(g(S737,15),[halfcrop(g(S737,15),0),halfcrop(g(S737,15),1)],'b'),
 'pg':(atl.trim(g(S740,15).crop((0,0,int(g(S740,15).width*.56),g(S740,15).height))),[halfcrop(atl.trim(g(S740,15).crop((0,0,int(g(S740,15).width*.56),g(S740,15).height))),0),sp(g(S740,15))[1]],'r'),
 'df':(sp(g(S740,16))[0],[halfcrop(sp(g(S740,16))[0],0),sp(g(S740,16))[1]],'p'),
}
meta={}
for k,(w,ps,j) in fruits.items():
    items.append((k,fit(w,F)))
    for i,p in enumerate(ps): items.append((k+'_'+str(i),fit(p,int(F*.92))))
    meta[k]=j
spl={'r':42,'o':44,'y':45,'g':46,'b':43,'p':47}
for c,i in spl.items(): items.append(('j_'+c,fit(g(S737,i),100)))
wsp=g(S737,43); a=wsp.getchannel('A'); L=ImageEnhance.Brightness(wsp.convert('L').convert('RGB')).enhance(1.6); L.putalpha(a); items.append(('j_w',fit(L,100)))
sp_map={'bomb':(S737,34),'skull':(S737,33),'gold':(S737,35),'ice':(S737,36),'chili':(S737,37),
 'bfire':(S740,27),'bice':(S740,26),'bgold':(S740,25)}
for k,(s,i) in sp_map.items(): items.append((k,fit(g(s,i),F)))
for k,i in {'star':28,'coin':29,'dia':30,'mag':31,'shield':32,'zap':33,'snow':34,'torn':35,'heart':36,'trophy':64}.items():
    items.append(('i_'+k,fit(g(S740,i),84)))
items.append(('i_timer',fit(g(S735,47),84))); items.append(('i_target',fit(g(S735,54),84)))
for k,i in {'w':38,'f':39,'b':40,'r':41}.items(): items.append(('t_'+k,fit(g(S737,i),230)))
items.append(('t_s',fit(g(S740,37),230)))
items.append(('p_win',fit(g(S740,62),340))); items.append(('p_over',fit(g(S740,63),300)))
# v25b: bache hue sheets se — naye phal (papita, aaloobukhara), janwar (mat kaato), kaante
SAB='aaba4264'; SC6='c62861fe'
for kk,ii,jj in (('pp',23,'o'),('pl',24,'p')):
    w=g(SAB,ii); items.append((kk,fit(w,F))); items.append((kk+'_0',fit(halfcrop(w,0),int(F*.92)))); items.append((kk+'_1',fit(halfcrop(w,1),int(F*.92)))); meta[kk]=jj
for kk,ii in (('a_par',59),('a_bee',61),('a_mon',62),('a_pan',63),('a_tur',64)): items.append((kk,fit(g(SC6,ii),F)))
for kk,ii in (('h_sp',55),('h_saw',56),('h_mace',58)): items.append((kk,fit(g(SC6,ii),F)))
at,pos=atl.pack(items,W=1024)
print('atlas',at.size)
R='/home/claude/asbfreecodesbot/static/brand/'
at.save(R+'pk_at.webp',quality=74,method=6)
json.dump({'w':at.width,'h':at.height,'f':pos,'j':meta},open('/home/claude/r11/out/pk_at.json','w'),separators=(',',':'))
# backgrounds
bg=Image.open(atl.up('59def18c')).convert('RGB'); W,H=bg.size; names=['dojo','farm','garden','night']
for i,n in enumerate(names):
    x=(i%2)*W//2; y=(i//2)*H//2; q=bg.crop((x+6,y+6,x+W//2-6,y+H//2-6)).resize((720,480),Image.LANCZOS)
    q.save(R+'pk_bg_%s.webp'%n,quality=78,method=6)
# logo / banner / icon
logo=g(S735,49)
b=Image.open(R+'pk_bg_dojo.webp').resize((960,640)).crop((0,50,960,590)).filter(ImageFilter.GaussianBlur(1.5))
lg=fit(logo,820); b.paste(lg,((960-lg.width)//2,(540-lg.height)//2),lg); b.save(R+'pk_ban2.webp',quality=82,method=6)
ic=Image.new('RGBA',(256,256),(0,0,0,0)); m=Image.new('L',(256,256),0); ImageDraw.Draw(m).rounded_rectangle((0,0,255,255),48,fill=255)
bgi=Image.open(R+'pk_bg_dojo.webp').resize((384,256)).crop((64,0,320,256)).convert('RGBA'); ic.paste(bgi,(0,0),m)
f1=fit(g(S735,1),210); ic.alpha_composite(f1,((256-f1.width)//2,(256-f1.height)//2+10))
sw=fit(g(S740,37),190); ic.alpha_composite(sw,(30,8)); ic.save(R+'pk_ic2.webp',quality=88,method=6)
import os; print({f:os.path.getsize(R+f) for f in os.listdir(R) if f.startswith('pk_')})
