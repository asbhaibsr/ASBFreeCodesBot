# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import numpy as np, json, glob
from PIL import Image
from scipy import ndimage
UP='/mnt/user-data/uploads/'
def up(pfx): return glob.glob(UP+pfx+'*.png')[0]
_cache={}
def comps(pfx, thr=150, dil=2, minarea=900):
    k=(pfx,thr,dil)
    if k in _cache: return _cache[k]
    im=Image.open(up(pfx)).convert('RGBA'); A=np.array(im); a=A[:,:,3]
    m=a>thr; md=ndimage.binary_dilation(m,iterations=dil)
    lab,n=ndimage.label(md); objs=ndimage.find_objects(lab); out=[]
    for i,s in enumerate(objs):
        sub=m[s]&(lab[s]==i+1)
        if sub.sum()<minarea: continue
        ys=np.where(sub.any(1))[0]; xs=np.where(sub.any(0))[0]
        b=tuple(int(v) for v in (s[1].start+xs[0], s[0].start+ys[0], s[1].start+xs[-1]+1, s[0].start+ys[-1]+1))
        out.append((b,i+1))
    out.sort(key=lambda t:((t[0][1]+t[0][3])//2//60, t[0][0]))
    # match comp.py rounding
    out.sort(key=lambda t:(round((t[0][1]+t[0][3])/2/60), t[0][0]))
    _cache[k]=(A,lab,out); return _cache[k]
def get(pfx, idx, thr=150, dil=2, pad=3):
    A,lab,out=comps(pfx,thr,dil); b,li=out[idx]
    mask=ndimage.binary_dilation(lab==li,iterations=3)
    x0,y0,x1,y1=max(0,b[0]-pad),max(0,b[1]-pad),min(A.shape[1],b[2]+pad),min(A.shape[0],b[3]+pad)
    sub=A[y0:y1,x0:x1].copy(); sub[:,:,3]=(sub[:,:,3]*mask[y0:y1,x0:x1]).astype(np.uint8)
    return trim(Image.fromarray(sub))
def trim(im):
    bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    return im.crop(bb) if bb else im
def split(im, frac=(0.35,0.7)):
    """split at least-alpha column in middle range -> (left,right)"""
    a=np.array(im)[:,:,3].astype(float).sum(0); w=len(a)
    lo,hi=int(w*frac[0]),int(w*frac[1]); c=lo+int(np.argmin(a[lo:hi]))
    return trim(im.crop((0,0,c,im.height))), trim(im.crop((c,0,w,im.height)))
def fit(im, maxside):
    k=maxside/max(im.size)
    if k<1: im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    return im
def pack(items, W=1024, gap=2):
    """items: list of (name, img). shelf pack, tallest first"""
    items=sorted(items,key=lambda t:-t[1].height)
    x=y=0; sh=0; pos={}
    for n,im in items:
        if x+im.width>W: x=0; y+=sh+gap; sh=0
        pos[n]=(x,y,im.width,im.height); x+=im.width+gap; sh=max(sh,im.height)
    H=y+sh; at=Image.new('RGBA',(W,H),(0,0,0,0))
    for n,im in items: at.paste(im,pos[n][:2])
    return at,pos
