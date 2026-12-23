# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import sys, numpy as np, glob
from PIL import Image
from scipy import ndimage
def dechk(pfx,out):
    f=glob.glob('/mnt/user-data/uploads/'+pfx+'*.png')[0]; A=np.array(Image.open(f).convert('RGB')).astype(int)
    mx=A.max(2); mn=A.min(2); cand=((mx-mn)<30)&(mn>188)
    lab,n=ndimage.label(cand); border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    # also big regions = background
    sizes=ndimage.sum(cand,lab,range(n+1)); bg=np.isin(lab,list(border))|(sizes[lab]>4000)&(lab>0)
    al=np.where(bg,0,255).astype(np.uint8); al=ndimage.binary_erosion(al>0,iterations=1)*255
    o=np.dstack([A.astype(np.uint8),al.astype(np.uint8)]); Image.fromarray(o,'RGBA').save(out); print(out, bg.mean())
dechk(sys.argv[1],sys.argv[2])
