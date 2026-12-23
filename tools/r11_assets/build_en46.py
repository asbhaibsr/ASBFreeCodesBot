# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
import atl, json
from PIL import Image
S='e42a812d'
names="police police2 police3 swat swat2 beret gunman brute lumber agent nin1 nin2 nin3 nin4 nin5 nin6 nin7 mage wraith skel zombie mummy vamp goblin troll demon wolf witch ghostgirl ghost dog dog2 rat crow bat spider scorp snake frog fish barrel mace crate golem totem plant cactus flame icegolem lavagolem".split()
assert len(names)==50
items=[(n,atl.fit(atl.get(S,i),150)) for i,n in enumerate(names)]
at,pos=atl.pack(items,W=1024)
at.save('/home/claude/asbfreecodesbot/static/tn/a/en46.webp',quality=68,method=6)
json.dump(pos,open('out/en46.json','w'),separators=(',',':'))
print(at.size)
d=json.load(open('out/tn25.json')); d['en46']={'src':'a/en46.webp','f':{k:list(v) for k,v in pos.items()}}
json.dump(d,open('out/tn25.json','w'),separators=(',',':')); print('merged')
