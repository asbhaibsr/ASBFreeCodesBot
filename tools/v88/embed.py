# Copyright by - @asbhaibsr — v88: boot88 (loading) + bridge88 ko index.html me daalta hai (dobara chalao to purana hata kar naya)
import re, subprocess, sys
ESB = sys.argv[1] if len(sys.argv) > 1 else "esbuild"
def mini(path):
    return subprocess.run([ESB, path, "--minify", "--charset=utf8", "--target=es2017"], capture_output=True, text=True, check=True).stdout.strip()
p = "static/index.html"
s = open(p, encoding="utf-8").read()
boot = mini("tools/v88/boot88.src.js")
bridge = open("tools/v88/bridge88.src.js", encoding="utf-8").read().strip()
s = re.sub(r"<script>/\*x88\*/.*?</script>\n", "", s, flags=re.S)
s = re.sub(r"/\*b88\{\*/.*?/\*\}b88\*/\n", "", s, flags=re.S)
anchor = '<div id="auth" hidden>'
assert s.count(anchor) == 1
s = s.replace(anchor, "<script>/*x88*/" + boot + "</script>\n" + anchor, 1)
end = "\nboot();\n})();"
assert s.count(end) == 1
s = s.replace(end, "\n/*b88{*/" + bridge + "/*}b88*/\n" + end, 1)
# v90: AdsGram — head me chhota jaal (Monetag ke call pakadta hai) + IIFE ke andar asli code
ag = mini("tools/v88/ag90.src.js")
s = re.sub(r"/\*ag90\{\*/.*?/\*\}ag90\*/\n", "", s, flags=re.S)
s = s.replace(end, "\n/*ag90{*/" + ag + "/*}ag90*/\n" + end, 1)
s = re.sub(r"<script>/\*ag90h\*/.*?</script>\n", "", s, flags=re.S)          # v90: purana jaal hata (Monetag ab Mini App me nahi)
lt = '<script src="https://libtl.com/sdk.js" data-zone="12395325" data-sdk="show_12395325" async></script>\n'
s = s.replace(lt, "")                                                        # v90: Telegram Mini App se Monetag SDK hata — ab sirf AdsGram
s = re.sub(r"/play/ui82\.v[0-9-]+\.js", "/play/ui82.v88-0-0.js", s)
s = re.sub(r"/play/v88\.v[0-9-]+\.js", "/play/v88.v109-0-0.js", s)
if "/play/v88.v" not in s:
    s = s.replace('s.src="/play/ui82.v88-0-0.js";s.async=true;document.head.appendChild(s);',
                  's.src="/play/ui82.v88-0-0.js";s.async=true;document.head.appendChild(s);var s2=document.createElement("script");s2.src="/play/v88.v109-0-0.js";s2.async=true;document.head.appendChild(s2);', 1)
assert "/play/v88.v109-0-0.js" in s
open(p, "w", encoding="utf-8").write(s)
print("ok", len(s))
