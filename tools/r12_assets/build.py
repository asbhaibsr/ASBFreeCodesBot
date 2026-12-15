import json,re
src=open('/home/claude/r12/chupke.tpl.js').read()
at=open('/home/claude/r11/out/cc_at.min.json').read().strip()
ea=json.load(open('/home/claude/r11/out/tn25.json'))['en46']
need=['police','police2','police3','swat','swat2','beret','gunman','brute','agent','nin1','nin2','nin4','nin5','nin7','dog','dog2']
ea2={'w':1024,'h':1013,'f':{k:ea['f'][k] for k in need}}
# Hinglish strings -> English
strs=sorted(set(re.findall(r't\("([^"]+)"\)',src)))
EN=json.load(open('/home/claude/r12/en.json'))
miss=[s for s in strs if s not in EN]
if miss: print('MISSING EN',miss)
# also t(x[1]) and t(ch.n)/t(ch.e) strings
out=src.replace('__AT__',at).replace('__EA__',json.dumps(ea2,separators=(',',':'))).replace('__EN__',json.dumps(EN,ensure_ascii=False,separators=(',',':')))
open('/home/claude/asbfreecodesbot/static/play/chupke.js','w').write(out); print(len(out))
