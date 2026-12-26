#!/bin/sh
# Copyright by - @asbhaibsr — ui82.src.js -> static/play/ui82.js (guide ki lines tools/guide/lines.json se)
set -e
cd "$(dirname "$0")/../.."
python3 - <<'PY'
import json
L=json.load(open("tools/guide/lines.json",encoding="utf-8"))
t=json.dumps({x[0]:[x[1],x[2]] for x in L},ensure_ascii=False,separators=(",",":"))
s=open("tools/guide/ui82.src.js",encoding="utf-8").read().replace("__TIPS__",t)
open("/tmp/ui82.full.js","w",encoding="utf-8").write(s)
PY
ESB=${ESBUILD:-esbuild}
$ESB /tmp/ui82.full.js --minify --charset=utf8 --target=es2017 --banner:js="/* Copyright by - @asbhaibsr · ASB Rewards v82 — animation + guide. Source: tools/guide/ui82.src.js */" --outfile=static/play/ui82.js
