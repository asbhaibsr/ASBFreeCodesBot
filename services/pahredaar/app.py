# Copyright by - @asbhaibsr — 🛡 Pahredaar (watchdog) — free Koyeb service par alag chalta hai.
# Kaam: har kuch minute me ASB ki saari cheezein check karna, koi band / dheema ho ya Koyeb deploy fail ho to Telegram par Asad ko turant message.
# Sirf Python ki apni library (kuch install nahi). Settings (Koyeb → Environment variables):
#   WD_TOKEN  = kisi bhi apne bot ka token (main bot wala bhi chalega — ye sirf message BHEJTA hai, updates nahi padhta)
#   WD_CHAT   = aapki Telegram ID (main bot ke ADMIN_ID jaisi)
#   WD_URLS   = (marzi) aur address, comma se:  Movie bot|https://xyz.koyeb.app/health
#   WD_REPOS  = (marzi) GitHub repo jinke deploy dekhne hain (default teeno ASB repo)
#   GH_TOKEN  = (marzi) GitHub token — bina iske bhi chalta hai (public repo)
import html
import json
import os
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

IST = timezone(timedelta(hours=5, minutes=30))
TOKEN = os.getenv("WD_TOKEN", "").strip()
CHAT = os.getenv("WD_CHAT", "").strip()
GH = os.getenv("GH_TOKEN", "").strip()
EVERY = max(60, int(os.getenv("WD_EVERY", "180") or 180))           # har 3 min
DEPLOY_EVERY = max(300, int(os.getenv("WD_DEPLOY_EVERY", "600") or 600))
SLOW_S = float(os.getenv("WD_SLOW", "8") or 8)
UA = "ASB-Pahredaar/1.0 (+https://asbrewards.online)"

TARGETS = [("ASB Rewards (bot + Mini App + website)", "https://asbrewards.online/health", "OK"),
           ("ASB Links (up.asbrewards.online)", "https://up.asbrewards.online/health", "ok")]
for part in (os.getenv("WD_URLS", "") or "").split(","):
    part = part.strip()
    if not part:
        continue
    name, _, url = part.rpartition("|")
    if url.startswith("https://") or url.startswith("http://"):
        TARGETS.append((name.strip() or url, url, ""))
REPOS = [r.strip() for r in (os.getenv("WD_REPOS", "") or "asbhaibsr/ASBFreeCodesBot:ASB Rewards bot,asbhaibsr/Asbhaibsr-:ASB Links,"
                                                         "asbhaibsr/asb-filter-bot:Movie bot").split(",") if r.strip()]

STATE = {"started": time.time(), "targets": {}, "repos": {}, "log": [], "sent": 0, "last_tg_err": "", "day": ""}
LOCK = threading.Lock()


def now_ist() -> datetime:
    return datetime.now(IST)


def log(msg: str) -> None:
    line = now_ist().strftime("%d %b %H:%M") + " · " + msg
    print(line, flush=True)
    with LOCK:
        STATE["log"].insert(0, line)
        del STATE["log"][60:]


def tg(text: str) -> None:
    """Telegram message (HTML). Token / ID na ho to sirf log."""
    log("📨 " + text.replace("\n", " ")[:160])
    if not TOKEN or not CHAT:
        return
    data = urllib.parse.urlencode({"chat_id": CHAT, "text": text[:4000], "parse_mode": "HTML",
                                   "disable_web_page_preview": "true"}).encode()
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"https://api.telegram.org/bot{TOKEN}/sendMessage", data=data,
                                                               headers={"User-Agent": UA}), timeout=20) as r:
                r.read()
            STATE["sent"] += 1
            return
        except urllib.error.HTTPError as e:
            STATE["last_tg_err"] = f"HTTP {e.code}"
            if e.code in (400, 401, 403, 404):
                return
        except Exception as e:      # net ki chhoti dikkat — thoda ruk ke phir
            STATE["last_tg_err"] = type(e).__name__
        time.sleep(5)


def fetch(url: str, timeout: float = 25, headers: dict = None):
    t0 = time.time()
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Cache-Control": "no-cache", **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read(200_000).decode("utf-8", "replace")
            return r.status, body, time.time() - t0, ""
    except urllib.error.HTTPError as e:
        return e.code, "", time.time() - t0, f"HTTP {e.code}"
    except Exception as e:
        return 0, "", time.time() - t0, type(e).__name__ + (": " + str(e)[:80] if str(e) else "")


def dur(sec: float) -> str:
    sec = int(sec)
    if sec < 90:
        return f"{sec} sec"
    if sec < 5400:
        return f"{sec // 60} min"
    return f"{sec // 3600} ghante {sec % 3600 // 60} min"


def check_targets() -> None:
    for name, url, want in TARGETS:
        st = STATE["targets"].setdefault(url, {"name": name, "fail": 0, "down_at": 0.0, "alerted": False, "slow": 0,
                                                "slow_alert": 0.0, "ok": 0, "bad": 0, "last": "", "ms": 0})
        code, body, took, err = fetch(url)
        good = code == 200 and (not want or want.lower() in body.lower())
        st["ms"] = int(took * 1000)
        if good:
            st["ok"] += 1
            if st["alerted"]:
                tg(f"✅ <b>{html.escape(name)}</b> wapas chalu ho gaya\nBand raha: ~{dur(time.time() - st['down_at'])}")
            st.update(fail=0, alerted=False, down_at=0.0, last=f"OK · {st['ms']} ms")
            if took > SLOW_S:
                st["slow"] += 1
                if st["slow"] >= 3 and time.time() - st["slow_alert"] > 3 * 3600:
                    st["slow_alert"] = time.time()
                    tg(f"🐢 <b>{html.escape(name)}</b> bahut dheema chal raha hai (~{took:.0f} sec me jawab)\nUsers ko app der se khulega.")
            else:
                st["slow"] = 0
        else:
            st["bad"] += 1
            st["fail"] += 1
            st["last"] = err or f"HTTP {code}" + ("" if code != 200 else " (jawab galat)")
            if st["fail"] == 1:
                st["down_at"] = time.time()
            if st["fail"] >= 2 and not st["alerted"]:       # 2 baar lagataar (≈ 6 min) — chhoti hichki par message nahi
                st["alerted"] = True
                tg(f"🔴 <b>{html.escape(name)}</b> band hai / khul nahi raha\n"
                   f"Galti: <code>{html.escape(st['last'])}</code>\nAddress: {html.escape(url)}\n\n"
                   "Koyeb me service kholo → Logs dekho. Wapas chalu hote hi main bata dunga.")


def gh(path: str):
    h = {"Accept": "application/vnd.github+json"}
    if GH:
        h["Authorization"] = "Bearer " + GH
    code, body, _t, _e = fetch("https://api.github.com" + path, timeout=20, headers=h)
    if code != 200:
        return None
    try:
        return json.loads(body)
    except ValueError:
        return None


def check_deploys() -> None:
    for item in REPOS:
        repo, _, label = item.partition(":")
        label = label or repo
        c = gh(f"/repos/{repo}/commits/main")
        if not c:
            continue
        sha = c.get("sha", "")
        msg = ((c.get("commit") or {}).get("message") or "").split("\n")[0][:80]
        states = []
        s = gh(f"/repos/{repo}/commits/{sha}/status") or {}
        for x in s.get("statuses") or []:
            states.append(x.get("state"))
        r = gh(f"/repos/{repo}/commits/{sha}/check-runs") or {}
        for x in r.get("check_runs") or []:
            states.append(x.get("conclusion") or x.get("status"))
        if not states:
            state = "none"
        elif any(x in ("failure", "error", "timed_out", "cancelled") for x in states):
            state = "failure"
        elif any(x in ("pending", "queued", "in_progress") for x in states):
            state = "pending"
        else:
            state = "success"
        rs = STATE["repos"].setdefault(repo, {"label": label, "sha": "", "state": "", "since": time.time(), "said": "", "first": True})
        if rs["sha"] != sha or rs["state"] != state:
            if rs["sha"] != sha:
                rs["since"] = time.time()
            rs.update(sha=sha, state=state, msg=msg)
        first = rs.pop("first", False)
        key = sha + ":" + state
        if first and state == "success":      # shuru me sab theek ho to chup
            rs["said"] = key
            continue
        if state == "failure" and rs["said"] != key:
            rs["said"] = key
            tg(f"❌ <b>{html.escape(label)}</b>: Koyeb deploy FAIL\nCommit <code>{sha[:7]}</code> — {html.escape(msg)}\n\n"
               "Purana version chalta rahega (users ko kuch nahi hota). Koyeb → service → Deployments me log dekho; "
               "Koyeb ki apni dikkat ho to thodi der baad Redeploy dabao.")
        elif state == "success" and rs["said"] != key and rs["said"].endswith(":failure"):
            rs["said"] = key
            tg(f"✅ <b>{html.escape(label)}</b>: naya version live\nCommit <code>{sha[:7]}</code> — {html.escape(msg)}")
        elif state == "success":
            rs["said"] = key
        elif state == "pending" and time.time() - rs["since"] > 45 * 60 and rs["said"] != key:
            rs["said"] = key
            tg(f"⏳ <b>{html.escape(label)}</b>: deploy 45 min se atka hua hai\nCommit <code>{sha[:7]}</code> — {html.escape(msg)}")


def self_ping() -> None:
    """Free Koyeb 1 ghante bina traffic ke so jata hai — apne hi public address par chhoti si dastak."""
    dom = (os.getenv("KOYEB_PUBLIC_DOMAIN") or os.getenv("WD_SELF") or "").strip().replace("https://", "").strip("/")
    if dom:
        fetch(f"https://{dom}/health", timeout=20)


def daily() -> None:
    d = now_ist()
    key = d.strftime("%Y%m%d")
    if d.hour != 9 or STATE["day"] == key:
        return
    STATE["day"] = key
    lines = []
    for st in STATE["targets"].values():
        tot = st["ok"] + st["bad"]
        pct = 100.0 * st["ok"] / tot if tot else 100.0
        lines.append(f"{'✅' if not st['alerted'] else '🔴'} {html.escape(st['name'])}: {pct:.1f}% chalu · {st['ms']} ms")
        st["ok"] = st["bad"] = 0
    for rs in STATE["repos"].values():
        lines.append(f"{'✅' if rs['state'] == 'success' else ('❌' if rs['state'] == 'failure' else '⏳')} "
                     f"{html.escape(rs['label'])} deploy: {rs['state']}")
    tg("🛡 <b>Pahredaar ki subah ki report</b>\n" + "\n".join(lines) + "\n\nMain har 3 min me check kar raha hoon.")


def loop() -> None:
    time.sleep(8)
    tg("🛡 <b>Pahredaar chalu</b>\nHar 3 min me site / ASB Links check, har 10 min me Koyeb deploy.\n"
       "Kuch band hua ya deploy fail hua to yahin message aayega.")
    last_dep, last_ping = 0.0, 0.0
    while True:
        t0 = time.time()
        for fn in (check_targets,):
            try:
                fn()
            except Exception as e:
                log("check galti: " + repr(e)[:120])
        if time.time() - last_dep >= DEPLOY_EVERY:
            last_dep = time.time()
            try:
                check_deploys()
            except Exception as e:
                log("deploy check galti: " + repr(e)[:120])
        if time.time() - last_ping >= 20 * 60:
            last_ping = time.time()
            try:
                self_ping()
            except Exception:
                pass
        try:
            daily()
        except Exception:
            pass
        time.sleep(max(5, EVERY - (time.time() - t0)))


PAGE = """<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Pahredaar · ASB</title>
<style>body{margin:0;font:15px/1.5 system-ui,sans-serif;background:#0c0b1d;color:#ece9ff;padding:18px}h1{font-size:1.3rem;margin:0 0 4px}
.c{background:#17153a;border-radius:14px;padding:12px 14px;margin:10px 0}.ok{color:#5ee6a8}.bad{color:#ff7b7b}.mut{opacity:.7;font-size:.85rem}
pre{white-space:pre-wrap;font-size:.8rem;opacity:.85}</style></head><body><h1>🛡 Pahredaar</h1><p class="mut">%s</p>%s<h3>Haal ki baatein</h3><pre>%s</pre></body></html>"""


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code: int, body: str, ct: str = "text/html; charset=utf-8"):
        b = body.encode()
        self.send_response(code)
        self.send_header("Content-Type", ct)
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        p = self.path.split("?")[0]
        if p in ("/health", "/ping"):
            return self._send(200, "OK pahredaar", "text/plain; charset=utf-8")
        if p == "/robots.txt":
            return self._send(200, "User-agent: *\nDisallow: /\n", "text/plain; charset=utf-8")
        if p != "/":
            return self._send(404, "not found", "text/plain; charset=utf-8")
        cards = []
        for st in STATE["targets"].values():
            cls = "bad" if st["alerted"] or st["fail"] else "ok"
            cards.append(f"<div class='c'><b>{html.escape(st['name'])}</b><br><span class='{cls}'>{html.escape(st['last'] or '…')}</span></div>")
        for rs in STATE["repos"].values():
            cls = "bad" if rs["state"] == "failure" else "ok"
            cards.append(f"<div class='c'><b>{html.escape(rs['label'])}</b> deploy<br><span class='{cls}'>{html.escape(rs['state'])}</span> "
                         f"<span class='mut'>{html.escape(rs['sha'][:7])} {html.escape(rs.get('msg', ''))}</span></div>")
        info = (f"Chalu: {dur(time.time() - STATE['started'])} · Telegram: "
                + ("✅ set" if TOKEN and CHAT else "⚠️ WD_TOKEN / WD_CHAT nahi — sirf yahin dikhega")
                + (f" · aakhri galti: {html.escape(STATE['last_tg_err'])}" if STATE["last_tg_err"] else "")
                + f" · bheje: {STATE['sent']}")
        with LOCK:
            lg = "\n".join(html.escape(x) for x in STATE["log"][:40])
        self._send(200, PAGE % (info, "".join(cards) or "<p>Pehla check chal raha hai…</p>", lg))


if __name__ == "__main__":
    threading.Thread(target=loop, daemon=True).start()
    port = int(os.getenv("PORT", "8000") or 8000)
    log(f"Pahredaar port {port} par · {len(TARGETS)} address · {len(REPOS)} repo")
    ThreadingHTTPServer(("0.0.0.0", port), H).serve_forever()
