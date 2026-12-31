# Copyright by - @asbhaibsr — 🧪 Test Site — naya kaam (games / design) pehle yahan, phir Asad "haan" bole tab asli site par.
# Koyeb par alag free service: GitHub branch "test", Builder = Dockerfile, Dockerfile location = services/testsite/Dockerfile.
# Asli database / bot ko KABHI nahi chhoota: sirf static/ ki files + DEMO data (naqli user "Demo"). Koi save / withdraw / ad nahi.
# Google index nahi karta (noindex), ads ki script band (CSP), har page par "🧪 TEST" ka nishaan.
import json
import mimetypes
import os
import re
import base64
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = Path(os.getenv("TS_STATIC", str(HERE / "static"))).resolve()
if not (ROOT / "index.html").is_file():                       # local chalane par: repo ka static/
    ROOT = (HERE.parent.parent / "static").resolve()
DEMO = json.loads((HERE / "demo.json").read_text(encoding="utf-8"))
ICONS = json.loads((ROOT / "icons.json").read_text(encoding="utf-8")) if (ROOT / "icons.json").is_file() else {}
BRANCH = os.getenv("KOYEB_GIT_BRANCH", "") or os.getenv("TS_BRANCH", "test")
COMMIT = (os.getenv("KOYEB_GIT_SHA", "") or "")[:7]
CFG = {"bot_username": "ASBFreeCodesBot", "bot_link": "https://t.me/ASBFreeCodesBot", "post_rate": 100, "post_on": True, "post_max_vid": 40,
       "google_client_id": "", "test_site": True, "drop_gap_days": 2}
CSP = ("script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://telegram.org https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; "
       "frame-ancestors 'self'; object-src 'none'; base-uri 'self'")          # ads ki script (Monetag / AdsGram) yahan load hi nahi hoti
BADGE = ('<div style="position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#ff3d71;color:#fff;font:700 11px/1.2 system-ui,sans-serif;'
         'padding:4px 8px;border-radius:8px;pointer-events:none;opacity:.88">🧪 TEST · ' + (BRANCH or "test") + (" " + COMMIT if COMMIT else "") + '</div>'
         '<script>try{navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})})}catch(e){}'
         'try{if(!localStorage.getItem("asb_session"))localStorage.setItem("asb_session",JSON.stringify({token:"demo.demo",uid:1,name:"Demo",role:"user",mode:"user"}))}catch(e){}</script>')
SAFE = re.compile(r"^/[A-Za-z0-9_./-]*$")
SKIP_SW = {"/sw.js", "/tn/sw.js"}


def demo_api(path: str, body: dict) -> dict:
    """Asli API ki jagah naqli jawab — page design dekhne ke liye. Kuch bhi save nahi hota."""
    if path == "/api/app":
        return {"ok": True, **DEMO}
    if path == "/api/state":
        return {"ok": True, "v": 1, "drop": None}
    if path == "/api/spin":
        return {"ok": True, "status": "ok", "idx": 2, "prize_p": 10, "label": "10", "jit": 0, "left": 2, "balance_p": DEMO["me"]["balance_p"] + 10, "n": 4}
    if path == "/api/adsgram/task":
        return {"ok": True, "status": "ok" if body.get("s") == "go" else "demo"}
    if path in ("/api/withdraw", "/api/wdcheck", "/api/reward/redeem"):
        return {"ok": True, "status": "demo", "error": "Test site — yahan withdraw nahi hota"}
    if path == "/api/view/cfg":
        return {"api": ""}
    if path == "/api/webad":
        return {"on": False}
    return {"ok": True, "status": "demo"}


class H(BaseHTTPRequestHandler):
    server_version = "ASB-TestSite/1.0"

    def log_message(self, *a):
        pass

    def head(self, code: int, ct: str, n: int, extra: dict = None):
        self.send_response(code)
        self.send_header("Content-Type", ct)
        self.send_header("Content-Length", str(n))
        self.send_header("Cache-Control", "no-store")                 # hamesha taaza — naya kaam turant dikhe
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Content-Security-Policy", CSP)
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()

    def send(self, code: int, body: bytes, ct: str, extra: dict = None):
        self.head(code, ct, len(body), extra)
        if self.command != "HEAD":
            self.wfile.write(body)

    def js(self, obj: dict, code: int = 200):
        self.send(code, json.dumps(obj, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def html(self, text: str):
        text = text.replace("/*__CONFIG__*/{}", json.dumps(CFG))
        text = re.sub(r'<script src="https://libtl\.com[^<]*</script>', "", text)
        i = text.rfind("</body>")
        text = (text[:i] + BADGE + text[i:]) if i >= 0 else text + BADGE
        self.send(200, text.encode("utf-8"), "text/html; charset=utf-8")

    def file(self, f: Path):
        f = f.resolve()
        if not str(f).startswith(str(ROOT) + os.sep) or not f.is_file():
            return self.send(404, b"nahi mila", "text/plain; charset=utf-8")
        if f.suffix == ".html":
            return self.html(f.read_text(encoding="utf-8", errors="replace"))
        ct = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        if f.suffix == ".js":
            ct = "application/javascript"
        elif f.suffix == ".webmanifest":
            ct = "application/manifest+json"
        self.send(200, f.read_bytes(), ct)

    def lab(self):
        games = sorted(p.name for p in (ROOT / "g").iterdir() if (p / "index.html").is_file()) if (ROOT / "g").is_dir() else []
        rows = "".join(f'<a class="r" href="/g/{g}/">🎮 <b>/g/{g}</b><small>3D game</small></a>' for g in games)
        page = ("<!doctype html><html lang='hi'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                "<meta name='robots' content='noindex,nofollow'><title>🧪 ASB Test Site</title><style>body{margin:0;background:#0d0b22;color:#efeaff;"
                "font:15px/1.45 system-ui,sans-serif;padding:18px}h1{font-size:1.35rem;margin:0}p{opacity:.8}.r{display:flex;flex-direction:column;"
                "gap:2px;padding:14px;margin:10px 0;border-radius:14px;background:#1b1842;color:inherit;text-decoration:none}.r small{opacity:.7}"
                ".w{padding:10px 12px;border-radius:12px;background:#3a1530;color:#ffc2d6;font-size:.85rem}</style></head><body>"
                f"<h1>🧪 ASB Test Site</h1><p>Branch <b>{BRANCH}</b>{(' · commit ' + COMMIT) if COMMIT else ''} — yahan naya kaam pehle dikhta hai. "
                "Pasand aaye to Claude ko “haan” bolo, tab asli site par jayega.</p>"
                "<div class='w'>⚠️ Ye asli site nahi: user “Demo” naqli hai, points / withdraw / ads kuch nahi chalta, kuch save nahi hota.</div>"
                "<a class='r' href='/app/'>📱 <b>ASB Rewards app (demo)</b><small>Mini App / website ka design — naqli data ke saath</small></a>"
                "<a class='r' href='/tn/'>🕹 <b>ASB Games</b><small>chhote games (/tn/)</small></a>" + rows +
                "</body></html>")
        self.send(200, page.encode("utf-8"), "text/html; charset=utf-8")

    def route(self, body: dict):
        path = self.path.split("?", 1)[0]
        if not SAFE.match(path) or ".." in path:
            return self.send(404, b"nahi mila", "text/plain; charset=utf-8")
        if path in ("/health", "/ping"):
            return self.send(200, b"OK test site", "text/plain; charset=utf-8")
        if path == "/robots.txt":
            return self.send(200, b"User-agent: *\nDisallow: /\n", "text/plain; charset=utf-8")
        if path.startswith("/api/") or path.startswith("/up/api/"):
            return self.js(demo_api(path, body))
        if self.command == "POST":
            return self.js({"ok": False, "error": "test site"}, 405)
        if path == "/":
            return self.lab()
        if path in ("/app", "/index.html"):
            return self.send(302, b"", "text/plain", {"Location": "/app/"})
        if path == "/app/":
            return self.file(ROOT / "index.html")
        if path in SKIP_SW:
            return self.send(404, b"", "text/plain")
        m = re.fullmatch(r"/icons/([a-z0-9_]+)\.webp", path)
        if m:
            data = ICONS.get(m.group(1))
            return self.send(200, base64.b64decode(data), "image/webp") if data else self.send(404, b"", "text/plain")
        m = re.fullmatch(r"(/play/[a-z0-9_]+)\.v[0-9-]+\.(js|mp3)", path)
        if m:
            path = m.group(1) + "." + m.group(2)
        m = re.fullmatch(r"/spin/([a-z]+\.webp)", path)          # asli site jaisa: /spin/*.webp → static/Spin/
        if m and (ROOT / "Spin" / m.group(1)).is_file():
            return self.file(ROOT / "Spin" / m.group(1))
        if path in ("/tn", "/g"):
            return self.send(302, b"", "text/plain", {"Location": path + "/"})
        f = ROOT / path.lstrip("/")
        if f.is_dir():
            if not path.endswith("/"):
                return self.send(302, b"", "text/plain", {"Location": path + "/"})
            f = f / "index.html"
        if not f.exists() and (ROOT / (path.strip("/") + ".html")).is_file():     # /rules → rules.html
            f = ROOT / (path.strip("/") + ".html")
        return self.file(f)

    def do_GET(self):
        self.route({})

    def do_HEAD(self):
        self.route({})

    def do_POST(self):
        try:
            n = min(int(self.headers.get("Content-Length") or 0), 200_000)
            raw = self.rfile.read(n) if n else b""
            body = json.loads(raw.decode() or "{}") if raw[:1] in (b"{", b"[") else {}
        except Exception:
            body = {}
        self.route(body if isinstance(body, dict) else {})


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000") or 8000)
    print(f"🧪 Test site · port {port} · static {ROOT}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), H).serve_forever()
