#!/bin/sh
# Copyright by - @asbhaibsr — ui82.src.js + tools/motion/m83core.src.js -> static/play/ui82.js (guide ki lines tools/guide/lines.json se)
set -e
cd "$(dirname "$0")/../.."
python3 - <<'PY'
import json
L=json.load(open("tools/guide/lines.json",encoding="utf-8"))
t=json.dumps({x[0]:[x[1],x[2]] for x in L},ensure_ascii=False,separators=(",",":"))
core=open("tools/motion/m83core.src.js",encoding="utf-8").read()
s=open("tools/guide/ui82.src.js",encoding="utf-8").read().replace("__TIPS__",t).replace("/*__M83CORE__*/",core)
open("/tmp/ui82.full.js","w",encoding="utf-8").write(s)
PY
ESB=${ESBUILD:-esbuild}
$ESB /tmp/ui82.full.js --minify --charset=utf8 --target=es2017 --banner:js="/* Copyright by - @asbhaibsr · ASB Rewards v83 — motion system + guide. Source: tools/guide/ui82.src.js, tools/motion/m83core.src.js */" --outfile=static/play/ui82.js

# v83: website ke baaki page (bio, rules, privacy…) ke liye alag chhoti file
python3 - <<'PY'
core=open("tools/motion/m83core.src.js",encoding="utf-8").read()
s=open("tools/motion/page83.src.js",encoding="utf-8").read().replace("/*__M83CORE__*/",core)
open("/tmp/page83.full.js","w",encoding="utf-8").write(s)
PY
$ESB /tmp/page83.full.js --minify --charset=utf8 --target=es2017 --banner:js="/* Copyright by - @asbhaibsr · ASB Rewards v83 — page motion. Source: tools/motion/page83.src.js, tools/motion/m83core.src.js */" --outfile=static/play/pg83.js
$ESB tools/motion/fluid.src.js --minify --target=es2017 --banner:js="/*! WebGL fluid — MIT License, Copyright (c) 2017 Pavel Dobryakov, adapted by Thomas Kabalin; ASB changes (c) @asbhaibsr. Full license: /g/fluid/LICENSE.txt */" --outfile=static/play/fl83.js
