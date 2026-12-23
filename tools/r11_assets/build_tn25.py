# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import atl, json, numpy as np
from PIL import Image
OUT='/home/claude/asbfreecodesbot/static/tn/a/'
def pack(items, W=1024, pad=2):
    # items: list of (name, img)
    items=sorted(items,key=lambda t:-t[1].height)
    x=y=rowh=0; pos={}
    for n,im in items:
        if x+im.width>W: x=0; y+=rowh+pad; rowh=0
        pos[n]=(x,y,im.width,im.height); x+=im.width+pad; rowh=max(rowh,im.height)
    H=y+rowh; sheet=Image.new('RGBA',(W,H),(0,0,0,0))
    for n,im in items: p=pos[n]; sheet.paste(im,(p[0],p[1]),im)
    return sheet,{k:list(v) for k,v in pos.items()}
def save(name, items, W=1024, q=80):
    sh,f=pack(items,W); sh.save(OUT+name+'.webp','WEBP',quality=q,method=6)
    print(name, sh.size, round(__import__('os').path.getsize(OUT+name+'.webp')/1024),'KB')
    return {"src":"a/"+name+".webp","f":f}
def ht(im,h):
    k=h/im.height; return im.resize((max(1,round(im.width*k)),h),Image.LANCZOS)
res={}
# ---- tiles (64px) ----
TN=['grass','dirt','stone','dstone','sand','snow','lrock','gravel','coal','copper','gold','dia','ruby','emer','sbrick','dbrick',
 'plank','plank2','gbrick','gbrick2','rbrick','rbrick2','cwall','glass','ladder','rope','shelf','torch','door','dooro','window','chest',
 None,'lava','water','ice1','ice2','ice3','web','mush',None,'lever','wood','leaves','cactus','ice','metal','spikes','hazard']
it=[]
for i,n in enumerate(TN):
    if not n: continue
    im=atl.get('e8bb0779',i)
    if n in('grass','dirt','stone','dstone','sand','snow','lrock','gravel','coal','copper','gold','dia','ruby','emer','sbrick','dbrick','plank','plank2','gbrick','gbrick2','rbrick','rbrick2','cwall','glass','lava','water','ice1','ice2','ice3','wood','leaves','ice','metal'):
        # square crop inset a bit, full tile
        w,h=im.size; s=min(w,h); im=im.crop(((w-s)//2,(h-s)//2+ (0 if h<=w else 0),(w-s)//2+s,(h-s)//2+s)).resize((64,64),Image.LANCZOS)
    else:
        im=atl.fit(im,72)
    it.append((n,im))
res['t25']=save('t25',it,W=1024,q=82)
# ---- hero ----
HN=['idle','pick1','rope1','rope2','pick2','place','batI','bat1','bat2','block','upper','fkick',None,'torch2','roll','dash','down','pup','torch1','hang','climb','wslide','crawl','swim','fall']
it=[(n,ht(atl.get('80d19065',i),150)) for i,n in enumerate(HN) if n]
res['h25']=save('h25',it,q=80)
# ---- fighters ----
ST=['i','w','p','k','b','h','ko']; FT=['bat','nin','bru','skl']; it=[]
for r,f in enumerate(FT):
    for c,s in enumerate(ST):
        im=atl.get('336f51b2',r*7+c); it.append((f+'_'+s, ht(im,150 if s!='ko' else 80)))
res['f25']=save('f25',it,q=80)
# ---- fx ----
X={2:'sl_b',3:'sl_o',4:'sl_p',5:'sl_b2',6:'sl_f',7:'ring',8:'vortex',11:'ex_o',12:'ex_b',13:'ex_y',14:'ex_ice',15:'ex_ice2',16:'ex_rock',17:'cloud',18:'ex_f',
   19:'dust',20:'dust2',21:'torn',23:'speed',24:'orb_b',25:'fball',26:'orb_p',28:'sp_b',29:'sp_p',30:'sp_r',31:'sp_y',33:'flame_p',34:'flame',37:'crys',
   40:'w_bat',41:'w_pipe',42:'w_sword',43:'w_knife',44:'w_axe',45:'w_ham',48:'w_gun',49:'w_gun2',50:'w_gren',52:'w_med',53:'w_shield',54:'w_crate',
   55:'heart',58:'hbroken',63:'coin',67:'gem_b',68:'gem_p',69:'gem_g',70:'star',71:'crown',72:'heal',75:'bang',76:'rslash',77:'dust3',78:'crack',79:'crack_l',80:'beam_r',81:'bolt'}
A,lab,out=atl.comps('2cf35b54')
it=[(n,atl.fit(atl.get('2cf35b54',i),110)) for i,n in X.items()]
res['x25']=save('x25',it,q=80)
json.dump(res,open('/home/claude/r11/out/tn25.json','w'),separators=(',',':'))
# ---- BGs ----
bg=Image.open(atl.up('aec32b95')).convert('RGB'); W,H=bg.size; hw,hh=W//2,H//2
for n,(x,y) in {'bg25_apart':(0,0),'bg25_mist':(1,0),'bg25_lava':(0,1),'bg25_fact':(1,1)}.items():
    q=bg.crop((x*hw+3,y*hh+3,(x+1)*hw-3,(y+1)*hh-3)).resize((800,450),Image.LANCZOS); q.save(OUT+n+'.webp','WEBP',quality=74,method=6)
print('ok')
