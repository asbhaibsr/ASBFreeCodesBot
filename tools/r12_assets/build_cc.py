# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import atl, json
from PIL import Image, ImageDraw
g=atl.get; fit=atl.fit
A='a9cc54e1'; B='7bfbabfc'
items=[]; CH=120
for k,i in {'n0':0,'n1':1,'n2':2,'n3':3,'n4':4,'nx':5,'gf':6,'gf2':7,'gb':8,'gko':9}.items(): items.append((k,fit(g(A,i),CH)))
for k,i in {'gl':22,'gm':23,'gw1':9,'gw2':10,'dog':26,'gsh':25,'gzz':12,'gko2':24}.items(): items.append((k,fit(g(B,i),CH)))
items.append(('cone',fit(g(A,10),140)))
em=g(A,12); items.append(('lz',fit(atl.trim(em.crop((0,0,int(em.height*1.15),em.height))),64)))
items.append(('lz0',fit(g(A,15),64)))
for k,i in {'shur':13,'gem':14}.items(): items.append((k,fit(g(A,i),72)))
for k,i in {'fl':16,'wall':17,'crate':18}.items(): items.append((k,fit(g(A,i),96).resize((96,96),Image.LANCZOS) if k!='crate' else fit(g(A,i),96)))
for k,i in {'fl2':38,'fl3':39,'fl4':40}.items(): items.append((k,g(B,i).resize((96,96),Image.LANCZOS)))
for k,i in {'barrel':46,'chest':78,'key':82,'coin':68,'alarm':35,'door':53}.items(): items.append((k,fit(g(B,i),80)))
# v25b: badi CC sheet (99cbf430, checker hata ke) — police pahredaar + rang-birange heere
atl.UP='/home/claude/r11/dk/'; C9='99cbf430'
for kk,ii in {'p_w1':9,'p_w2':11,'p_f':10,'p_b':12,'p_m':22,'p_l':23,'p_ko':24}.items(): items.append((kk,fit(g(C9,ii),CH)))
for kk,ii in {'gem1':35,'gem2':36,'gem3':37,'gem4':38}.items(): items.append((kk,fit(g(C9,ii),72)))
# v26: Chupke Chupke naya — daudne ke 8 frame, vaar, bomb, TNT, dil, aag, laser machine, deewar/khamba/jhanda/paudha
for kk in range(8): items.append(('r%d'%kk,fit(g(C9,kk),CH)))
for kk,ii in {'a0':19,'a1':20,'a2':21,'thr':29,'dash':27}.items(): items.append((kk,fit(g(C9,ii),CH)))
for kk,ii in {'bomb':49,'tnt':50,'heart':67,'fire':66,'brl2':47,'lzm':30,'plant':59,'stat':45}.items(): items.append((kk,fit(g(C9,ii),72)))
for kk,ii in {'w2':39,'w3':41,'crate2':42,'pil':61,'bars':54,'ban':56,'ban2':57}.items(): items.append((kk,fit(g(C9,ii),96)))
atl.UP='/mnt/user-data/uploads/'
at,pos=atl.pack(items,W=1024)
R='/home/claude/asbfreecodesbot/static/brand/'
at.save(R+'cc_at.webp',quality=78,method=6); print(at.size)
json.dump({'w':at.width,'h':at.height,'f':pos},open('/home/claude/r11/out/cc_at.min.json','w'),separators=(',',':'))
ic=fit(g(A,19),256); c=Image.new('RGBA',(256,256),(0,0,0,0)); c.paste(ic,((256-ic.width)//2,(256-ic.height)//2),ic); c.save(R+'cc_ic2.webp',quality=88,method=6)
bn=g(A,20); bn=bn.resize((960,int(960*bn.height/bn.width)),Image.LANCZOS); bg=Image.new('RGBA',(960,540),(20,14,40,255))
st=g(B,114); st=st.resize((960,int(960*st.height/st.width))); bg.alpha_composite(st,(0,540-st.height)); bg.alpha_composite(bn,(0,(540-bn.height)//2)); bg.convert('RGB').save(R+'cc_ban2.webp',quality=82,method=6)
import os; print({f:os.path.getsize(R+f) for f in os.listdir(R) if f.startswith('cc_')})
