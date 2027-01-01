# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
#  Ref: 0x62686169
# ──────────────────────────────────────────────────────────────
"""
site_app.py — Telegram Mini App server for ASB Rewards Bot (aiohttp)

Routes
  GET  /                    -> Mini App page (static/index.html)
  GET  /health              -> plain "OK" (Koyeb health check + UptimeRobot monitor)
  GET  /api/state           -> bahut halka live drop status (sirf memory, DB nahi)
  POST /api/app             -> sab tabs ka data
  POST /api/claim           -> drop claim / lucky join
  POST /api/daily           -> daily bonus
  POST /api/remind          -> drop reminder ON
  POST /api/reward/redeem   -> reward card CLAIM (paisa seedha profile balance me)
  POST /api/invite          -> invite code lagao (referrer ki Telegram ID); preview=true to pehle sirf naam dikhao
  POST /api/withdraw        -> withdraw request (UPI / bank / mobile)
  POST /api/settings        -> user settings (streak reminder)
  POST /api/spin            -> Bonus Wheel spin (result server decide karta hai)
  POST /api/ad/open         -> sponsor ad ka link khola (bina-code ad ka timer)
  POST /api/ad/done         -> sponsor ad task complete (code check)
  POST /api/wdcheck         -> withdraw dabate hi eligibility check
  POST /api/ai/chat         -> AI Madad: app ke baare me sawal (free AI services, roz ki limit)
  GET  /spin/<file>.webp    -> spin wheel ke images (lamba cache)

Har POST me Telegram ka signed `initData` chahiye — bina Telegram ke koi data nahi dekh sakta.
Free tier ke liye: shared data cache, per-user cache, concurrency cap, rate limits.
"""

import asyncio
from collections import deque
import base64
import gzip
import zlib
import hashlib
import traceback
import hmac
import random
import html as htmllib
import ipaddress
import json
import logging
import math
import os
import re
import secrets
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

import aiohttp
import xml.etree.ElementTree as ET

import linkgrab      # v0: admin ke photo / video link -> apne paas save (posters / event photo hamesha khule)
import freerecharge   # v110: 🎁 Free Recharge giveaway (asbrewards.online/freerecharge)
import ai_help   # v16.7: Mini App ka AI Madad chat (free AI services, fallback ke saath)
from aiohttp import web
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from pymongo.errors import AutoReconnect, ConnectionFailure, PyMongoError, ServerSelectionTimeoutError

# v47: MongoDB free (M0) + Koyeb free par kabhi-kabhi DB se jawab nahi aata. Ye hissa bot.py aur Mini App dono use karte hain.
DB_HEALTH = {"down": False, "since": 0.0, "fails": 0, "last_err": "", "suspect": False, "alerted": False}


def is_db_conn_error(e) -> bool:
    """True = DB tak pahunch nahi paye (network / server selection / timeout). Code ki galti (DuplicateKey wagaira) nahi."""
    if isinstance(e, (ConnectionFailure, AutoReconnect, ServerSelectionTimeoutError)):   # NetworkTimeout, WaitQueueTimeout bhi isi me
        return True
    try:
        return isinstance(e, PyMongoError) and bool(getattr(e, "timeout", False))
    except Exception:
        return False


def db_note_fail(e) -> None:
    DB_HEALTH["fails"] = int(DB_HEALTH.get("fails") or 0) + 1
    DB_HEALTH["last_err"] = f"{type(e).__name__}: {str(e)[:160]}"
    DB_HEALTH["suspect"] = True        # monitor jaldi ping karke dekhega

logger = logging.getLogger("asb-web")

BASE_DIR = Path(__file__).parent
IST = timezone(timedelta(hours=5, minutes=30))


# ---------------------------------------------------------------- helpers
def short_name(name) -> str:
    """'Ravi Kumar Singh' -> 'Ravi' (public lists me sirf pehla naam)."""
    parts = str(name or "").strip().split()
    return (parts[0] if parts else "User")[:14]


def disp_name(name, n: int = 26) -> str:
    """Poora naam (channel / mini app results me) — bahut lamba ho to kaat do."""
    s = " ".join(str(name or "").split()) or "User"
    return s if len(s) <= n else s[: n - 1] + "…"


def week_start_ist(dt=None):
    """Hafta Sunday (IST) se shuru hota hai. Return: us Sunday ki date."""
    base = dt or datetime.now(timezone.utc)
    d = base.astimezone(IST).date()
    return d - timedelta(days=(d.weekday() + 1) % 7)  # Mon=0 .. Sun=6  ->  Sunday par 0


def week_key(dt=None) -> str:
    """Hafte ki key, jaise '2026-11-08' (us Sunday ki date)."""
    return week_start_ist(dt).isoformat()


def week_end_dt(dt=None):
    """Is hafte ka khatam hone ka time = agla Sunday 00:00 IST."""
    start = week_start_ist(dt) + timedelta(days=7)
    return datetime(start.year, start.month, start.day, tzinfo=IST)


def iso(dt) -> str:
    if dt is None:
        return ""
    if not isinstance(dt, datetime):      # galti se string / number save ho gaya ho to crash nahi
        return str(dt)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()


def video_label(url: str) -> str:
    u = (url or "").lower()
    if "youtu" in u:
        return "▶️ YouTube par dekho"
    if "instagram" in u:
        return "📸 Instagram par dekho"
    return "🔗 Video dekho"


def link_label(label, url) -> str:
    """Platform ka naam: admin ne diya ho to wahi, warna link se pehchan."""
    label = (label or "").strip()
    if label:
        return label
    u = (url or "").lower()
    if "youtu" in u:
        return "YouTube"
    if "instagram" in u:
        return "Instagram"
    if "t.me" in u or "telegram" in u:
        return "Telegram"
    if "facebook" in u or "fb.com" in u or "fb.watch" in u:
        return "Facebook"
    return "Link"


def link_text(link: dict) -> str:
    """Button ka text: admin ne jo likha bilkul wahi. Kuch na likha ho tabhi platform ka naam ('📸 Instagram')."""
    own = (link.get("label") or "").strip()
    if own:
        return own
    label = link_label(link.get("label"), link.get("url"))
    s = (label + " " + (link.get("url") or "")).lower()
    if "youtu" in s:
        emoji = "▶️"
    elif "instagram" in s or "insta" in s:
        emoji = "📸"
    elif "t.me" in s or "telegram" in s:
        emoji = "✈️"
    elif "facebook" in s or "fb." in s:
        emoji = "📘"
    elif "whatsapp" in s:
        emoji = "💬"
    else:
        emoji = "🔗"
    return f"{emoji} {label}"


def gw_links(gw) -> list:
    """Giveaway ke saare links (purane giveaway ka single video_url bhi chalta hai)."""
    gw = gw or {}
    links = [l for l in (gw.get("links") or []) if l.get("url")]
    if not links and gw.get("video_url"):
        links = [{"label": "", "url": gw["video_url"]}]
    return links


def fmt_when(dt) -> str:
    """Winner time, jaise '12 Nov, 09:00 PM IST'."""
    if dt is None:
        return ""
    if not isinstance(dt, datetime):
        return str(dt)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST).strftime("%d %b, %I:%M %p") + " IST"


def verify_init_data(init_data: str, bot_token: str, max_age: int = 7 * 86400):   # Mini App minimize karke din bhar khula rahe to bhi chale
    """Telegram Mini App initData verify karta hai. Valid ho to user dict, warna None."""
    if not init_data or len(init_data) > 4096:
        return None
    pairs = dict(parse_qsl(init_data, keep_blank_values=True))
    received = pairs.pop("hash", None)
    if not received:
        return None
    secret = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()

    def calc(exclude: tuple) -> str:
        check = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()) if k not in exclude)
        return hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()

    # Telegram ne 'signature' field jodi hai; dono tareeke try karte hain (dono secure hain)
    if not (hmac.compare_digest(calc(()), received) or hmac.compare_digest(calc(("signature",)), received)):
        return None
    try:
        age = time.time() - int(pairs.get("auth_date", "0"))
        if age > max_age or age < -300:        # v53: aage ki tareekh wala initData bhi nahi
            return None
        return json.loads(pairs["user"])
    except (ValueError, KeyError):
        return None


# ───────── v73 production guard: speed (p95), JSON log, double-tap rok, gzip, timeout, $-injection rok ─────────
PERF: deque = deque(maxlen=2000)          # (group, ms, status)
_IDEM: dict = {}                          # key -> (t, status, body, ctype)
_IDEM_SAFE = re.compile(r"^/api/(claim|withdraw|wdunlock|reward/redeem|entercode|buyticket|lvclaim|mis/claim|gtask/claim|"
                        r"vid/claim|gamer/claim|tn/claim|puzzle/claim|adr/claim|weekly|daily|kh/move|kh/feed|kh/game/start|kh/game/end)$")
_PG_NUM = re.compile(r"/(?:[0-9a-f]{8,}|\d+)(?=/|$)")


def _has_dollar_key(o, depth=0) -> bool:
    if depth > 12:
        return True
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(k, str) and k.startswith("$"):
                return True
            if _has_dollar_key(v, depth + 1):
                return True
    elif isinstance(o, list):
        return any(_has_dollar_key(v, depth + 1) for v in o[:500])
    return False


def _pct(xs, p):
    if not xs:
        return 0
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(p / 100 * (len(xs) - 1))))]


def perf_report() -> str:
    rows = list(PERF)
    if not rows:
        return "📈 Abhi koi request nahi aayi."
    ms = [r[1] for r in rows]
    err = sum(1 for r in rows if r[2] >= 500)
    by: dict = {}
    for g, t, _ in rows:
        by.setdefault(g, []).append(t)
    slow = sorted(((g, _pct(v, 95), len(v)) for g, v in by.items() if len(v) >= 5), key=lambda x: -x[1])[:8]
    out = [f"📈 <b>API speed</b> (pichhli {len(rows)} request)",
           f"p50 <b>{_pct(ms, 50):.0f} ms</b> · p95 <b>{_pct(ms, 95):.0f} ms</b> · p99 {_pct(ms, 99):.0f} ms",
           f"5xx error: {err} ({err * 100 / len(rows):.1f}%)", "", "🐢 Sabse dheemi (p95):"]
    out += [f"• {htmllib.escape(g)} — {p:.0f} ms ({n})" for g, p, n in slow]
    return "\n".join(out)


class RateLimiter:
    def __init__(self, per_minute: int):
        self.limit = per_minute
        self.hits: dict = {}

    def allow(self, key: str) -> bool:
        now = time.time()
        q = self.hits.get(key)
        if q is None:
            if len(self.hits) > 20000:          # purane (1 min se shant) hatao — sab ek saath reset nahi
                for k in [k for k, v in self.hits.items() if not v or now - v[-1] >= 60]:
                    del self.hits[k]
                if len(self.hits) > 20000:
                    self.hits.clear()
            q = self.hits[key] = deque()
        while q and now - q[0] >= 60:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True


# v54: asli IP — Koyeb X-Forwarded-For ke AAKHIR me jodne wala IP hi pakka maanta hai (pehle wale koi bhi likh sakta hai).
# Domain par Cloudflare Worker hai: wo visitor ka IP likhta hai, Koyeb uske baad Cloudflare ka IP jodta hai -> Cloudflare ho to ek pehle wala.
CF_NETS = [ipaddress.ip_network(n) for n in (
    "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18",
    "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13",
    "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22", "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32",
    "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32")]


def _ipobj(x: str):
    try:
        return ipaddress.ip_address(x.strip().strip("[]"))
    except ValueError:
        return None


EDGE_SECRET = os.getenv("EDGE_SECRET", "").strip()     # v55: Cloudflare Worker + Koyeb dono me same — tabhi Worker wala visitor IP maana jaata hai


def pick_ip(xff: str, remote: str = "", edge_ok: bool = True) -> str:
    ips = [i for i in (_ipobj(x) for x in str(xff or "").split(",")[:30]) if i is not None]
    while len(ips) > 1 and not ips[-1].is_global:        # andar ke (private) hop hatao
        ips.pop()
    if not ips:
        return remote or "unknown"
    last = ips[-1]
    if edge_ok and len(ips) > 1 and any(last in n for n in CF_NETS if n.version == last.version):
        return str(ips[-2])                                  # Cloudflare Worker ne jo visitor IP likha
    return str(last)


def _edge_ok(request) -> bool:
    if not EDGE_SECRET:
        return True
    got = str(request.headers.get("X-ASB-Edge", ""))
    return hmac.compare_digest(hashlib.sha256(got.encode()).digest(), hashlib.sha256(EDGE_SECRET.encode()).digest())


def client_ip(request: web.Request) -> str:
    return pick_ip(request.headers.get("X-Forwarded-For", ""), request.remote or "", _edge_ok(request))


# v55: 🛡 ye code kisi aur ne naam / notice badal kar chalaya -> uski site / bot chalti rahe, par log asli ASB par bheje jaayein.
# Asad ki apni jagah (domain / Koyeb address) par ye kabhi nahi chalta. Address hex me hain taaki "dhoondho-badlo" se na badlein.
_OWN_HOSTS = {bytes.fromhex(h).decode() for h in (
    "617362726577617264732e6f6e6c696e65", "7777772e617362726577617264732e6f6e6c696e65", "75702e617362726577617264732e6f6e6c696e65",
    "776f727279696e672d7468656f646f7369612d6173626861696273722d35643830313565312e617070732e6d69737472616c2e72756e",
    "7765616b2d6d61726162656c2d617273616473616966693738342d61656133376466612e636c6f75642e6d69737472616c2e72756e")}
_REAL_SITE = "https://" + bytes.fromhex("617362726577617264732e6f6e6c696e65").decode()
_REAL_SITE_FB = "https://" + bytes.fromhex("776f727279696e672d7468656f646f7369612d6173626861696273722d35643830313565312e617070732e6d69737472616c2e72756e").decode()

# v117: 🎮 / ⛏ game aur Khadaan ki files ka version = file ki apni likhai (hash). Pehle version haath se badalna padta tha —
# Khadaan badla par KHV "107-1" hi raha, isliye phone par 7 din purana Khadaan khulta tha (website par naya). Ab file badli = naya naam.
def _auto_play_versions(html: str, play_dir) -> str:
    memo: dict = {}

    def ver(name: str) -> str:
        if name not in memo:
            f = play_dir / (name + ".js")
            memo[name] = str(int(hashlib.md5(f.read_bytes()).hexdigest()[:8], 16)) if f.is_file() else ""
        return memo[name]
    try:
        kv = ver("khadaan")
        if kv:
            html = re.sub(r'var KHV="[0-9-]+";', 'var KHV="' + kv + '";', html, count=1)
        html = re.sub(r'(["\'/])([a-z0-9_]+)\.v[0-9]+(?:-[0-9]+)*(?=(?:\.js)?["\'])',
                      lambda m: (m.group(1) + m.group(2) + ".v" + ver(m.group(2))) if ver(m.group(2)) else m.group(0), html)
        allh = hashlib.md5("".join(sorted(f.name + ver(f.stem) for f in play_dir.glob("*.js") if re.fullmatch(r"[a-z0-9_]+", f.stem))).encode()).hexdigest()
        tag = str(int(allh[:7], 16))
        html = re.sub(r'GV="([0-9]+\.[0-9]+\.[0-9]+)"', lambda m: 'GV="' + m.group(1) + "." + tag + '"', html)
    except Exception:
        logger.exception("play versions")
    return html


_REAL_UP_FB = "https://" + bytes.fromhex("7765616b2d6d61726162656c2d617273616473616966693738342d61656133376466612e636c6f75642e6d69737472616c2e72756e").decode()
_REAL_BOT = "https://t.me/" + bytes.fromhex("415342467265654" + "36f646573426f74").decode()


def own_deploy(host: str = "") -> bool:
    """Asad ki apni jagah? (Koyeb ka apna address ya request ka host) — yahan copy-wala rasta kabhi nahi."""
    kd = os.getenv("KOYEB_PUBLIC_DOMAIN", "").strip().lower()
    h = str(host or "").split(":")[0].strip().lower()
    return kd in _OWN_HOSTS or h in _OWN_HOSTS or h in ("localhost", "127.0.0.1")


# ---------------------------------------------------------------- app login (email + password)
# App-only users ki ID Telegram ID ki range se bahut upar hoti hai, isliye kabhi takrati nahi.
APP_UID_BASE = 100_000_000_000
TOKEN_DAYS = 90
EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,24}$")
_PBKDF_ROUNDS = 120_000


def clean_fp(v) -> str:
    """Phone ki pehchan (browser se bana hash) — sirf hex, chhota."""
    return re.sub(r"[^a-f0-9]", "", str(v or "").lower())[:24]


def norm_email(v) -> str:
    return str(v or "").strip().lower()[:254]


def clean_name(v) -> str:
    s = re.sub(r"[\x00-\x1f\x7f<>]", "", str(v or "")).strip()
    return re.sub(r"\s+", " ", s)[:30]


# v73 SECURE: naye password Argon2id se (OWASP: m=12 MiB, t=3, p=1). Purane pbkdf2 wale chalte rahenge
# aur login par apne aap Argon2id me badal jaate hain (pw_needs_rehash).
try:
    from cryptography.hazmat.primitives.kdf.argon2 import Argon2id as _Argon2id
except Exception:  # purani cryptography — pbkdf2 hi chalega
    _Argon2id = None
_A2_M, _A2_T, _A2_P = 12288, 3, 1


def _a2(pw: bytes, salt: bytes, m: int, t: int, p: int) -> bytes:
    return _Argon2id(salt=salt, length=32, iterations=t, lanes=p, memory_cost=m).derive(pw)


def hash_password(pw: str) -> str:
    salt = secrets.token_bytes(16)
    if _Argon2id is not None:
        dk = _a2(pw.encode("utf-8"), salt, _A2_M, _A2_T, _A2_P)
        return "argon2id$m=%d,t=%d,p=%d$%s$%s" % (_A2_M, _A2_T, _A2_P, salt.hex(), dk.hex())
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), salt, _PBKDF_ROUNDS)
    return "pbkdf2$" + salt.hex() + "$" + dk.hex()


def pw_needs_rehash(stored: str) -> bool:
    return _Argon2id is not None and not str(stored or "").startswith("argon2id$")


def check_password(pw: str, stored: str) -> bool:
    try:
        if str(stored).startswith("argon2id$"):
            _, params, salt_hex, dk_hex = str(stored).split("$")
            kv = dict(x.split("=") for x in params.split(","))
            m, t, p = int(kv["m"]), int(kv["t"]), int(kv["p"])
            if _Argon2id is None or not (1024 <= m <= 65536 and 1 <= t <= 10 and 1 <= p <= 4):
                return False
            return hmac.compare_digest(_a2(pw.encode("utf-8"), bytes.fromhex(salt_hex), m, t, p).hex(), dk_hex)
        _, salt_hex, dk_hex = str(stored).split("$")
        dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), bytes.fromhex(salt_hex), _PBKDF_ROUNDS)
        return hmac.compare_digest(dk.hex(), dk_hex)
    except Exception:
        return False


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def _unb64(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def make_token(secret: bytes, uid: int, name: str, admin: bool, role: str = "user") -> str:
    days = 7 if admin else TOKEN_DAYS          # admin token chhota chalta hai
    body = json.dumps({"u": uid, "n": name, "a": 1 if admin else 0, "r": "p" if role == "publisher" else "u",
                       "e": int(time.time()) + days * 86400},
                      separators=(",", ":")).encode()
    payload = _b64(body)
    return payload + "." + _b64(hmac.new(secret, payload.encode(), hashlib.sha256).digest())


def media_kind(b: bytes) -> str:
    """v80: file ke pehle bytes se asli kism — "image" / "video" / "". Phone jo naam / type bataye us par bharosa nahi
    (koi .jpg naam se HTML ya zip bhej de to pakda jaye)."""
    b = bytes(b[:32])
    if b[:3] == b"\xff\xd8\xff" or b[:8] == b"\x89PNG\r\n\x1a\n" or (b[:4] == b"RIFF" and b[8:12] == b"WEBP") or b[:6] in (b"GIF87a", b"GIF89a"):
        return "image"
    if b[4:8] == b"ftyp":
        return "image" if b[8:12] in (b"heic", b"heix", b"hevc", b"heim", b"heis", b"mif1", b"msf1", b"avif", b"avis") else "video"
    if b[:4] == b"\x1a\x45\xdf\xa3":            # webm / mkv
        return "video"
    return ""


def verify_token(secret: bytes, token: str):
    """Valid token ho to {id, first_name, is_admin}, warna None."""
    try:
        payload, sig = str(token).split(".", 1)
        good = _b64(hmac.new(secret, payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, good):
            return None
        d = json.loads(_unb64(payload))
        if int(d["e"]) < time.time():
            return None
        return {"id": int(d["u"]), "first_name": str(d.get("n") or ""), "is_admin": bool(d.get("a")),
                "role": "publisher" if d.get("r") == "p" else "user"}
    except Exception:
        return None



# ---------------------------------------------------------------- Web Push crypto (RFC 8291 aes128gcm + RFC 8292 VAPID)
def _b64u(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def _unb64u(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def webpush_new_keys() -> tuple:
    """Naya VAPID key pair -> (private PEM text, public key base64url)."""
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    k = ec.generate_private_key(ec.SECP256R1())
    pem = k.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                          serialization.NoEncryption()).decode()
    pub = k.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    return pem, _b64u(pub)


def load_vapid_private(pem: str):
    from cryptography.hazmat.primitives import serialization
    return serialization.load_pem_private_key(pem.encode(), password=None)


def vapid_jwt(priv, aud: str, sub: str) -> str:
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
    head = _b64u(json.dumps({"typ": "JWT", "alg": "ES256"}, separators=(",", ":")).encode())
    body = _b64u(json.dumps({"aud": aud, "exp": int(time.time()) + 12 * 3600, "sub": sub}, separators=(",", ":")).encode())
    signing = f"{head}.{body}".encode()
    r, s = decode_dss_signature(priv.sign(signing, ec.ECDSA(hashes.SHA256())))
    return f"{head}.{body}." + _b64u(r.to_bytes(32, "big") + s.to_bytes(32, "big"))


def _hkdf(salt: bytes, ikm: bytes, info: bytes, length: int) -> bytes:
    prk = hmac.new(salt, ikm, hashlib.sha256).digest()
    return hmac.new(prk, info + b"\x01", hashlib.sha256).digest()[:length]


def webpush_encrypt(payload: bytes, p256dh_b64: str, auth_b64: str, _eph=None, _salt=None) -> bytes:
    """Message ko browser ki key se encrypt karo (sirf wahi phone padh sakta hai)."""
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    ua_pub_bytes, auth = _unb64u(p256dh_b64), _unb64u(auth_b64)
    ua_pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_pub_bytes)
    eph = _eph or ec.generate_private_key(ec.SECP256R1())
    as_pub = eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    secret = eph.exchange(ec.ECDH(), ua_pub)
    ikm = _hkdf(auth, secret, b"WebPush: info\x00" + ua_pub_bytes + as_pub, 32)
    salt = _salt or secrets.token_bytes(16)
    cek = _hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)
    nonce = _hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12)
    ct = AESGCM(cek).encrypt(nonce, payload + b"\x02", None)
    return salt + (4096).to_bytes(4, "big") + bytes([len(as_pub)]) + as_pub + ct


_COUNTS: dict = {}


async def cached_count(coll, key, flt: dict, ttl: float = 60.0) -> int:
    """count_documents poori collection scan karta hai — isliye thodi der cache."""
    now = time.time()
    hit = _COUNTS.get(key)
    if hit and now - hit[0] < ttl:
        return hit[1]
    n = await coll.count_documents(flt)
    if len(_COUNTS) > 4000:
        _COUNTS.clear()
    _COUNTS[key] = (now, n)
    return n


async def lst(cur) -> list:
    return [d async for d in cur]


async def nothing():
    return None


AD_CATS = ("social", "video", "app", "survey", "other")


def ad_cat(a: dict) -> str:
    """Task ki category: admin ne di ho to wahi, warna link dekh kar andaza."""
    c = str(a.get("cat") or "")
    if c in AD_CATS:
        return c
    urls = " ".join(str(l.get("url") or "") for l in (a.get("buttons") or [])).lower()
    if "play.google" in urls or ".apk" in urls:
        return "app"
    if "survey" in urls or "form" in urls:
        return "survey"
    if any(k in urls for k in ("t.me", "telegram", "instagram", "facebook", "twitter", "x.com", "whatsapp")):
        return "social"
    if "youtu" in urls:
        return "video"
    return "other"


def ad_public(a: dict) -> dict:
    lim, done = int(a.get("limit") or 0), int(a.get("done_count") or 0)
    return {"cat": ad_cat(a),
        "id": a["_id"], "title": a.get("title", ""), "desc": a.get("desc", ""),
        "buttons": [dict({"label": link_text(l), "url": l["url"]}, **({"show": True} if l.get("show") else {}))
                    for l in (a.get("buttons") or []) if l.get("url")],
        "spins": int(a.get("spins") or 0), "money_p": int(a.get("money_p") or 0),
        "has_code": bool(a.get("code")), "left": (max(0, lim - done) if lim else None),
        "proof": bool(a.get("proof")),
    }


_RM_KEY = b"asb-rm-7"


def _rm_obf(w: dict) -> dict:
    """Offline games ke task-words ko halka sa chhupao (XOR + base64) — app me seedhe padhne me na aayen."""
    out = {}
    for k, arr in (w or {}).items():
        if isinstance(arr, list):
            out[str(k)] = [base64.b64encode(bytes(b ^ _RM_KEY[i % len(_RM_KEY)]
                                                  for i, b in enumerate(str(x).encode("utf-8")))).decode() for x in arr]
    return out


def jerr(msg: str, status: int) -> web.Response:
    return web.json_response({"ok": False, "error": msg}, status=status, headers={"Cache-Control": "no-store"})


# ---------------------------------------------------------------- data builders
def drop_window(ctx: dict, live_at):
    if not isinstance(live_at, datetime):
        return ""
    return iso(live_at + timedelta(seconds=_int(ctx["public"].get("lucky_window"), 10)))


_PTS_CODE = re.compile(r"^PTS(\d{1,7})#[0-9a-f]+$")


def code_pts(code) -> int:
    """v35: points drop ka nakli code (bot.py jaisa) — asli redeem code nahi."""
    m = _PTS_CODE.match(str(code or ""))
    return int(m.group(1)) if m else 0


async def drop_shared(db: dict, ctx: dict, d: dict, wall_limit: int) -> dict:
    cur = db["drop_claims"].find({"drop": d["_id"], "rank": {"$ne": None}}).sort("rank", 1).limit(wall_limit)
    wall = [
        {"uid": w.get("uid"), "rank": w.get("rank"), "name": disp_name(w.get("name")), "uname": w.get("username"),
         "ms": w.get("ms", 0)}
        async for w in cur
    ]
    ld = (ctx.get("live") or {}).get("drop")
    queued = ld["queued"] if ld and ld.get("no") == d["_id"] else 0
    return {
        "no": d["_id"],
        "label": d.get("label", "Redeem Code"),
        "pts": _int(d.get("pts"), 0), "pts_total": _int(d.get("pts_total"), 0),
        "status": d.get("status"),
        "mode": d.get("mode", "fast"),
        "total": d.get("total", 0),
        "claimed": d.get("claimed_count", 0),
        "queued": queued,
        "go_live_at": iso(d.get("go_live_at")),
        "live_at": iso(d.get("live_at")),
        "window_ends": drop_window(ctx, d.get("live_at")) if d.get("mode") == "lucky" else "",
        "lucky_closed": bool(d.get("lucky_closed")),
        "ended_at": iso(d.get("ended_at")),
        "end_reason": d.get("end_reason"),
        "wall": wall,
        "_reminders": {x for x in (d.get("reminders") or []) if isinstance(x, (int, str))},
    }


IST_TZ = timezone(timedelta(hours=5, minutes=30))


def ist_today_str() -> str:
    return datetime.now(IST_TZ).date().isoformat()


def streak_cutoff(ctx: dict) -> str:
    """Isse purani last_claim wale ki streak toot chuki hai (freeze ke 1 din samet)."""
    grace = int((ctx.get("public") or {}).get("streak_grace", 0) or 0)
    return (datetime.now(IST_TZ).date() - timedelta(days=2 + max(0, grace))).isoformat()


def month_start_utc() -> datetime:
    n = datetime.now(IST_TZ)
    return n.replace(day=1, hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)


async def month_refs(db: dict, limit: int = 20) -> list:
    """Is mahine (IST) me kis user ke kitne refer pakke hue — Top > Referrers ke liye."""
    refs, users = db.get("referrals"), db["users"]
    if refs is None:
        return []
    rows = []
    cur = refs.aggregate([
            {"$match": {"status": "credited", "credited_at": {"$gte": month_start_utc()}}},
            {"$group": {"_id": "$ref", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}, {"$limit": limit * 2}])
    if hasattr(cur, "__await__"):          # pymongo async: aggregate() pehle await hota hai (warna Top > Referrers khaali)
        cur = await cur
    async for r in cur:
        rows.append(r)
    if not rows:
        return []
    info = {}
    async for u in users.find({"_id": {"$in": [r["_id"] for r in rows]}, "banned": {"$ne": True}},
                              {"name": 1, "username": 1}):
        info[u["_id"]] = u
    out = []
    for r in rows:
        u = info.get(r["_id"])
        if u:
            out.append({**u, "count": r["count"]})
    return out[:limit]


def spin_odds(weights: dict, pub: dict) -> list:
    """Bonus Wheel ke har inaam ka asli % (Rules & Odds ke liye) — wahi weights jo server use karta hai."""
    pts = list(pub.get("spin_points") or [])
    rows = []
    for high in (False, True):
        items = {}
        for k, v in (weights or {}).items():
            try:
                p, w = int(k), float(v)
            except (TypeError, ValueError):
                continue
            if w <= 0 or p == 4000 or p not in pts or (p >= 500 and not high):
                continue
            items[p] = w
        tot = sum(items.values()) or 1
        rows.append({p: round(items.get(p, 0) * 100 / tot, 2) for p in pts})
    return [{"p": p, "normal": rows[0][p], "high": rows[1][p]} for p in pts]


def plain_note(txt) -> str:
    """Admin ka giveaway note (Telegram HTML) -> saada text app me dikhane ke liye."""
    s = re.sub(r"<br\s*/?>", "\n", str(txt or ""))
    s = re.sub(r"<[^>]+>", "", s)
    return htmllib.unescape(s).strip()[:600]


def _int(v, d: int = 0) -> int:
    """None / galat value par crash nahi — default."""
    try:
        return int(v if v is not None else d)
    except (TypeError, ValueError):
        return d


def _rows(tag: str, rows, fn) -> list:
    """Har row alag se banao — ek kharab document poori app band na kare (log me aa jata hai)."""
    out = []
    for r in rows or []:
        try:
            out.append(fn(r))
        except Exception:
            logger.exception("bad row in %s: %s", tag, r.get("_id") if isinstance(r, dict) else "?")
    return out


def _safe(tag: str, fn, default):
    try:
        return fn()
    except Exception:
        logger.exception("build part failed: %s", tag)
        return default


async def _gather_safe(tag: str, *aws, defaults: list):
    """asyncio.gather jaisa, par jo query fail ho uski jagah default (app chalti rahe)."""
    res = await asyncio.gather(*aws, return_exceptions=True)
    out = []
    for i, r in enumerate(res):
        if isinstance(r, BaseException):
            logger.error("%s query %d failed: %r", tag, i, r)
            out.append(defaults[i])
        else:
            out.append(r)
    return out


def err_where(e: BaseException) -> str:
    """'TypeError: ... @ site_app.py:432 drop_shared' — galti kahan hui (sirf hamari files)."""
    tb = traceback.extract_tb(e.__traceback__)
    ours = [f for f in tb if f.filename.endswith(("site_app.py", "bot.py"))]
    f = (ours or tb or [None])[-1]
    loc = f" @ {os.path.basename(f.filename)}:{f.lineno} {f.name}" if f else ""
    return ((type(e).__name__ + ": " + str(e))[:100] + loc)[:170]


async def build_shared(db: dict, ctx: dict) -> dict:
    users, entries, winners = db["users"], db["entries"], db["winners"]
    sponsors, config, drops = db["sponsors"], db["config"], db["drops"]
    wk = week_key()
    spin_log, ads = db.get("spin_log"), db.get("ads")

    # sab queries ek saath (pehle line se chalti thi = 14+ round trip) — koi ek fail ho to baaki chalti rahe
    gmin = int(ctx["public"].get("gamer_top_min_s") or 60)
    (gw, n_users, n_winners, n_entries, ent_rows, win_rows, wk_rows, ref_rows, st_rows,
     sp_rows, active, hist_rows, ad_rows, spin_rows, gm_rows) = await _gather_safe(
        "shared",
        config.find_one({"_id": "giveaway"}),
        cached_count(users, "users_total", {"junk": {"$ne": True}}, 120),
        cached_count(winners, "winners_total", {}, 60),
        cached_count(entries, "entries_total", {}, 20),
        lst(entries.find({}).sort("entered_at", -1).limit(100)),
        lst(winners.find({}).sort("declared_at", -1).limit(20)),
        lst(users.find({f"wkc.{wk}": {"$gt": 0}, "banned": {"$ne": True}}).sort(
            [(f"wkc.{wk}", -1), (f"wkt.{wk}", 1)]).limit(20)),
        month_refs(db),
        lst(users.find({"streak": {"$gt": 0}, "last_claim": {"$gte": streak_cutoff(ctx)},
                        "banned": {"$ne": True}}).sort("streak", -1).limit(60)),
        lst(sponsors.find({"active": True})),
        drops.find_one({"status": {"$in": ["scheduled", "live"]}}),
        lst(drops.find({"status": "ended"}).sort("_id", -1).limit(5)),
        lst(ads.find({"active": True}).sort("created_at", -1).limit(12)) if ads is not None else nothing(),
        lst(spin_log.find({"p": {"$gte": 500}}).sort("at", -1).limit(8)) if spin_log is not None else nothing(),
        lst(users.find({f"gwk.{wk}": {"$gte": gmin}, "banned": {"$ne": True}}).sort(f"gwk.{wk}", -1).limit(20)),
        defaults=[None, 0, 0, 0, [], [], [], [], [], [], None, [], [], [], []],
    )
    scfg = (ctx.get("hooks") or {}).get("spin_cfg") or {}
    # v34: 🎯 aaj ka goal + 🎁 Sunday pot (bot.py ke goal_cfg jaisa hi default)
    def _gkey(h):      # bot.py goal_key jaisa: raat ke drop (8 baje) se agle drop tak = ek din
        return (datetime.now(timezone(timedelta(hours=5, minutes=30))) + timedelta(hours=24 - int(h) % 24)).date().isoformat()
    g_hour = int(os.getenv("GOAL_DROP_HOUR", "20"))
    g_doc, g_cfg, held, a_cfg = await _gather_safe("goal", config.find_one({"_id": f"goal:{_gkey(g_hour)}"}),
                                                   config.find_one({"_id": "goal_cfg"}),
                                                   lst(drops.find({"status": "held"}, {"rs": 1})),
                                                   config.find_one({"_id": "autodrop"}), defaults=[None, None, [], None])
    a_cfg = a_cfg or {}
    a_on = bool(a_cfg.get("on", os.getenv("AUTODROP", "1").strip().lower() not in ("0", "off", "no", "false")))
    a_val = _int(a_cfg.get("slots"), int(os.getenv("AUTODROP_SLOTS", "5"))) * _int(a_cfg.get("pts"), int(os.getenv("AUTODROP_PTS", "200")))
    g_cfg = g_cfg or {}
    if _int(g_cfg.get("drop_hour"), g_hour) != g_hour:
        g_hour = _int(g_cfg.get("drop_hour"), g_hour)
        try:
            g_doc = await config.find_one({"_id": f"goal:{_gkey(g_hour)}"})
        except Exception:
            g_doc = None
    goal_pub = {"on": bool(g_cfg.get("on", os.getenv("GOAL_ON", "0").strip().lower() in ("1", "on", "yes", "true"))), "target": _int(g_cfg.get("target"), int(os.getenv("GOAL_TARGET", "200"))),
                "n": _int((g_doc or {}).get("n"), 0),
                "rs": round(a_val / 100) if a_on else _int(g_cfg.get("rs"), int(os.getenv("GOAL_DROP_RS", "10"))),
                "auto": {"on": a_on, "slots": _int(a_cfg.get("slots"), int(os.getenv("AUTODROP_SLOTS", "5"))),
                         "pts": _int(a_cfg.get("pts"), int(os.getenv("AUTODROP_PTS", "200")))} ,
                "pot_rs": sum(_int(d.get("rs"), 0) for d in (held or [])),
                "need": _int(g_cfg.get("claim_need"), int(os.getenv("GOAL_CLAIM_NEED", "3"))),
                "sunday_hour": _int(g_cfg.get("sunday_hour"), int(os.getenv("SUNDAY_DROP_HOUR", "20"))), "hour": g_hour}

    def _gw():
        gl = gw_links(gw)
        return {
            "active": bool(gw and not gw.get("closing")),
            "closing": bool(gw and gw.get("closing")),
            "video_url": gl[0]["url"] if gl else "",
            "video_label": link_text(gl[0]) if gl else "",
            "links": _rows("gw links", gl, lambda l: {"label": link_text(l), "url": l["url"]}),
            "winner_text": _safe("winner_text", lambda: fmt_when((gw or {}).get("winner_at")), ""),
            "note": plain_note((gw or {}).get("note")) if gw and not gw.get("closing") else "",
            "entries": n_entries,
            "pts": int((gw or {}).get("pts") or 0) if gw and not gw.get("closing") else 0,       # v0: entry par points (admin ki marzi)
            "spins": int((gw or {}).get("spins") or 0) if gw and not gw.get("closing") else 0,
        }

    shared = {
        "giveaway": _safe("giveaway", _gw, {"active": bool(gw and not gw.get("closing")), "closing": False, "video_url": "",
                                            "video_label": "", "links": [], "winner_text": "", "note": "", "entries": n_entries}),
        "totals": {"users": n_users, "winners": n_winners},
        "goal": goal_pub,
        "entries_total": n_entries,
        "entries": _rows("entries", ent_rows, lambda e: {
            "uid": e["_id"], "name": disp_name(e.get("name")), "uname": e.get("username"),
            "tickets": _int(e.get("tickets"), 1), "at": iso(e.get("entered_at"))}),
        "winners": [],
        "board": {"refs": [], "streaks": [], "weekly": [], "gamers": []},
        "week": _safe("week", lambda: {
            "key": wk,
            "ends_at": iso(week_end_dt()),
            "prizes": list(ctx["public"].get("lb_prizes", [])),
            "min_refs": int(ctx["public"].get("lb_min_refs", 10)),
        }, {"key": wk, "ends_at": "", "prizes": [], "min_refs": 10}),
        "results": [],
        "sponsors": _rows("sponsors", sp_rows, lambda x: {"title": x.get("title", "Sponsor"), "link": x.get("link", "")}),
        "drops": {"current": None, "history": []},
        "ads": _rows("ads", ad_rows, ad_public),
        "spin": {
            "on": bool(scfg.get("on", True)),
            "odds": _safe("spin odds", lambda: spin_odds(scfg.get("w") or {}, ctx["public"]), []),
            "wins": _rows("spin wins", spin_rows, lambda x: {"name": disp_name(x.get("name")), "label": x.get("label", ""), "at": iso(x.get("at"))}),
        },
    }

    def _win(w):
        allw = w.get("winners_all") or []
        names = ", ".join(disp_name(x.get("name")) for x in allw) if allw else disp_name(w.get("name"))
        uids = [x.get("id") for x in allw] if allw else [w.get("winner_id")]
        return {"uid": w.get("winner_id"), "uids": uids, "name": names, "uname": w.get("username"),
                "at": iso(w.get("declared_at")), "no": w.get("giveaway_no"), "entries": w.get("entries_count", 0)}
    shared["winners"] = _rows("winners", win_rows, _win)
    shared["board"]["weekly"] = _rows("weekly", wk_rows, lambda u: {
        "uid": u["_id"], "name": disp_name(u.get("name"), 22), "uname": u.get("username"),
        "count": _int((u.get("wkc") or {}).get(wk), 0)})
    shared["board"]["gamers"] = _rows("gamers", gm_rows, lambda u: {      # 🎮 is hafte ke Top Gamers (sirf naam, koi inaam nahi)
        "uid": u["_id"], "name": disp_name(u.get("name"), 22), "uname": u.get("username"),
        "count": max(1, _int((u.get("gwk") or {}).get(wk), 0) // 60),
        "gs": _int((u.get("gmo") or {}).get("s"), 0) if (u.get("gmo") or {}).get("m") == datetime.now(IST).strftime("%Y-%m") else 0})
    shared["board"]["refs"] = _rows("month refs", ref_rows, lambda u: {     # sirf IS MAHINE ke pakke refer
        "uid": u["_id"], "name": disp_name(u.get("name")), "uname": u.get("username"), "count": _int(u.get("count"), 0)})
    today, grace = ist_today_str(), int(ctx["public"].get("streak_grace", 0) or 0)
    live = sorted(_rows("streaks", st_rows, lambda u: (eff_streak(u, today, grace), u)), key=lambda x: -x[0])
    for n_, u in live:      # sirf chalu streak (aaj/kal claim kiya) — tooti hui streak list me nahi
        if n_ <= 0 or len(shared["board"]["streaks"]) >= 20:
            continue
        shared["board"]["streaks"].append(
            {"uid": u["_id"], "name": disp_name(u.get("name")), "uname": u.get("username"), "count": n_}
        )
    names_cap = int(ctx["public"].get("result_names", 200))

    def _res(ix):
        ridx, w = ix
        allw = w.get("winners_all") or []
        losers = w.get("losers") or []
        total = _int(w.get("entries_count"), 0)
        return {
            "no": w.get("giveaway_no"),
            "at": iso(w.get("declared_at")),
            "total": total,
            "winners": [{"uid": x.get("id"), "name": disp_name(x.get("name")), "uname": x.get("username")} for x in allw],
            "losers": [
                {"uid": x.get("id"), "name": disp_name(x.get("name")), "uname": x.get("username")}
                for x in losers[:names_cap]
            ] if ridx < 2 else [],
            "losers_total": _int(w.get("losers_total"), max(0, total - len(allw))),
        }
    shared["results"] = _rows("results", list(enumerate(win_rows[:3])), _res)
    if active:
        try:
            shared["drops"]["current"] = await drop_shared(db, ctx, active, 60)
        except Exception:
            logger.exception("drop_shared current")
    if hist_rows:
        hs = await asyncio.gather(*[drop_shared(db, ctx, d, 12) for d in hist_rows], return_exceptions=True)
        shared["drops"]["history"] = [h for h in hs if not isinstance(h, BaseException)]
    return shared


_PID_KEY = hashlib.sha256(("pid|" + (os.getenv("APP_SECRET") or os.getenv("BOT_TOKEN", ""))).encode()).digest()
PID_MAP: dict = {}


_PID_OF: dict = {}


def _pid(u) -> str:
    """Public profile id (asli Telegram/app ID chhupa rehta hai). Har uid ka ek baar hi HMAC (payload me 100s rows)."""
    try:
        u = int(u)
    except (TypeError, ValueError):
        return ""
    p = _PID_OF.get(u)
    if p:
        return p
    p = hmac.new(_PID_KEY, str(u).encode(), hashlib.sha256).hexdigest()[:12]
    if len(PID_MAP) > 100000:
        PID_MAP.clear()
        _PID_OF.clear()
    PID_MAP[p] = u
    _PID_OF[u] = p
    return p


# ---- 🖼 profile photo: kis user ki photo hai (uid -> version). DB me sirf photo wale users — chhota sa map.
AV: dict = {}
AV_STATE = {"loaded": False}


def avatar_changed(uid: int, v) -> None:
    if v:
        AV[int(uid)] = int(v)
    else:
        AV.pop(int(uid), None)


def avatar_url(uid) -> str:
    try:
        v = AV.get(int(uid))
    except (TypeError, ValueError):
        return ""
    return f"/av/{_pid(uid)}.jpg?v={v}" if v else ""


def _av(uid) -> dict:
    u = avatar_url(uid) if AV else ""
    return {"av": u} if u else {}


async def avatars_load(db) -> None:
    if AV_STATE["loaded"] or not db or db.get("avatars") is None:
        return
    AV_STATE["loaded"] = True
    try:
        async for d in db["avatars"].find({}, {"uid": 1, "v": 1}):
            if d.get("uid") and d.get("v"):
                AV[int(d["uid"])] = int(d["v"])
    except Exception:
        AV_STATE["loaded"] = False
        logger.exception("avatars_load")


# ---- 🏅 level frame: kis user ka sabse bada level (uid -> 1..9). Sirf level wale users — chhota map.
LVB: dict = {}
LVB_STATE = {"loaded": False}


def level_changed(uid: int, lv) -> None:
    try:
        lv = int(lv or 0)
    except (TypeError, ValueError):
        return
    if lv >= 1:
        LVB[int(uid)] = max(lv, LVB.get(int(uid), 0))


def _lv(uid) -> dict:
    try:
        n = LVB.get(int(uid), 0) if LVB else 0
    except (TypeError, ValueError):
        return {}
    return {"lv": n} if n else {}


async def levels_load(db) -> None:
    if LVB_STATE["loaded"] or not db or db.get("users") is None:
        return
    LVB_STATE["loaded"] = True
    try:
        async for d in db["users"].find({"$or": [{"lv_best": {"$gte": 1}}, {"lv_done.0": {"$exists": True}}]},
                                        {"lv_best": 1, "lv_done": 1}):
            best = max([int(d.get("lv_best") or 0)] + [int(x) for x in (d.get("lv_done") or []) if isinstance(x, int)])
            if best >= 1:
                LVB[int(d["_id"])] = best
    except Exception:
        LVB_STATE["loaded"] = False
        logger.exception("levels_load")


def drop_public(v: dict, uid: int) -> dict:
    return {
        "no": v["no"], "label": v["label"], "status": v["status"], "mode": v["mode"], "total": v["total"],
        "claimed": v["claimed"], "queued": v["queued"], "go_live_at": v["go_live_at"], "live_at": v["live_at"],
        "window_ends": v["window_ends"], "lucky_closed": v["lucky_closed"], "ended_at": v["ended_at"],
        "end_reason": v["end_reason"], "reminded": uid in v["_reminders"],
        "wall": [{"rank": w["rank"], "name": w["name"], "uname": w["uname"], "ms": w["ms"], "me": w["uid"] == uid, "pid": _pid(w["uid"]), **_av(w["uid"]), **_lv(w["uid"])}
                 for w in v["wall"]],
    }


def personalize(sh: dict, uid: int) -> dict:
    cur = sh["drops"]["current"]
    return {
        "giveaway": sh["giveaway"],
        "goal": sh.get("goal") or {"on": False},
        "totals": sh["totals"],
        "sponsors": sh["sponsors"],
        "entries_total": sh["entries_total"],
        "entries": [{"name": e["name"], "uname": e["uname"], "tickets": e["tickets"], "at": e["at"], "me": e["uid"] == uid, "pid": _pid(e["uid"]), **_av(e["uid"]), **_lv(e["uid"])}
                    for e in sh["entries"]],
        "winners": [{"name": w["name"], "uname": w["uname"], "at": w["at"], "no": w["no"], "entries": w["entries"],
                     "me": uid in w["uids"], "pid": _pid((w["uids"] or [0])[0]), **_av((w["uids"] or [0])[0]), **_lv((w["uids"] or [0])[0])} for w in sh["winners"]],
        "board": {
            k: [{"name": x["name"], "uname": x["uname"], "count": x["count"], "me": x["uid"] == uid, "pid": _pid(x["uid"]),
                 **({"gs": x["gs"]} if "gs" in x else {}), **_av(x["uid"]), **_lv(x["uid"])} for x in sh["board"].get(k, [])]
            for k in ("refs", "streaks", "weekly", "gamers")
        },
        "week": sh["week"],
        "ads": sh.get("ads", []),
        "spin": sh.get("spin", {"on": True, "wins": []}),
        "results": [
            {
                "no": r["no"], "at": r["at"], "total": r["total"], "losers_total": r["losers_total"],
                "winners": [{"name": x["name"], "uname": x["uname"], "me": x["uid"] == uid, "pid": _pid(x["uid"]), **_av(x["uid"]), **_lv(x["uid"])} for x in r["winners"]],
                "losers": [{"name": x["name"], "uname": x["uname"], "me": x["uid"] == uid, "pid": _pid(x["uid"])} for x in r["losers"]],
            }
            for r in sh["results"]
        ],
        "drops": {
            "current": drop_public(cur, uid) if cur else None,
            "history": [drop_public(h, uid) for h in sh["drops"]["history"]],
        },
    }


def list_uids(sh: dict) -> tuple:
    """Shared data me jin users ke naam hain (unke liye 'me' flag alag) + drop reminder wale users."""
    ids, rem = set(), set()
    for e in sh.get("entries") or []:
        ids.add(e.get("uid"))
    for w in sh.get("winners") or []:
        ids.update(w.get("uids") or [])
    for k in ("refs", "streaks", "weekly"):
        for x in (sh.get("board") or {}).get(k) or []:
            ids.add(x.get("uid"))
    for r in sh.get("results") or []:
        for x in (r.get("winners") or []) + (r.get("losers") or []):
            ids.add(x.get("uid"))
    d = sh.get("drops") or {}
    for v in ([d.get("current")] if d.get("current") else []) + list(d.get("history") or []):
        for w in v.get("wall") or []:
            ids.add(w.get("uid"))
        rem.update(v.get("_reminders") or ())
    return ids, rem


class SharedPack:
    """v22 (10,000 users): shared hissa ek baar JSON + gzip; har request par sirf user ka chhota hissa banta hai."""

    __slots__ = ("ids", "rem", "raw", "gz_head", "zc")

    def __init__(self, sh: dict):
        self.ids, self.rem = list_uids(sh)
        base = json.dumps(personalize(sh, 0), separators=(",", ":")).encode()
        self.raw = b"{" + base[1:-1] + b","          # '{...shared...,'  (aage user ka hissa judega)
        self.zc = zlib.compressobj(6, zlib.DEFLATED, 31)
        self.gz_head = self.zc.compress(self.raw) + self.zc.flush(zlib.Z_SYNC_FLUSH)

    def fits(self, uid: int) -> bool:
        return uid not in self.ids and uid not in self.rem

    def body(self, extra: dict, gz: bool) -> bytes:
        tail = json.dumps(extra, separators=(",", ":")).encode()[1:]     # 'key:val,...}'
        if not gz:
            return self.raw + tail
        c = self.zc.copy()
        return self.gz_head + c.compress(tail) + c.flush()


def eff_streak(u: dict, today: str, grace: int = 0) -> int:
    """Asli streak: aaj ya kal claim kiya ho tabhi (🧊 freeze ho to ek din miss maaf). Warna toot chuki = 0."""
    s = int(u.get("streak") or 0)
    last = u.get("last_claim")
    if s <= 0 or not last:
        return 0
    try:
        from datetime import date as _date
        gap = (_date.fromisoformat(today) - _date.fromisoformat(str(last))).days
    except ValueError:
        return s
    if gap <= 1 + max(0, grace):
        return s
    if gap == 2 and grace < 1 and int(u.get("freezes") or 0) > 0:
        return s
    return 0


async def ref_window_start(db: dict, uid: int):
    """Refer list kab se dikhe: pichhle 30 din, aur pichhle withdraw ke baad wale hi (purane ka paisa mil chuka)."""
    since = datetime.now(timezone.utc) - timedelta(days=30)
    wdc = db.get("withdrawals")
    if wdc is not None:
        w = await wdc.find_one({"uid": uid, "status": {"$in": ["pending", "paid", "confirmed", "disputed"]}},
                               {"created_at": 1}, sort=[("created_at", -1)])
        wa = (w or {}).get("created_at")
        if wa is not None:
            if wa.tzinfo is None:
                wa = wa.replace(tzinfo=timezone.utc)
            since = max(since, wa)
    return since


async def friend_rows(db: dict, uid: int, limit: int = 15) -> list:
    """Mere dost + unka refer status (verify baaki / join baaki / pending / pakka / cancel)."""
    users, refs = db["users"], db.get("referrals")
    since = await ref_window_start(db, uid)
    fr = [
        d async for d in users.find(
            {"ref_by": uid, "$or": [{"ref_at": {"$gte": since}},
                                    {"ref_at": {"$exists": False}, "joined_at": {"$gte": since}}]},
            {"name": 1, "verified": 1, "ref_credited": 1, "banned": 1, "ref_at": 1, "joined_at": 1, "earned_p": 1}
        ).sort("ref_at", -1).limit(limit)
    ]
    rmap = {}
    ids = [d["_id"] for d in fr]
    if refs is not None and ids:
        async for r in refs.find({"_id": {"$in": ids}}):
            rmap[r["_id"]] = r
    now = datetime.now(timezone.utc)
    out = []
    for d in fr:
        r = rmap.get(d["_id"])
        days_left = None
        if d.get("banned"):
            st = "banned"
        elif r:
            st = r.get("status") or "pending"
            if st == "settling":
                st = "pending"
            ma = r.get("mature_at")
            if st in ("pending", "held") and ma is not None:
                if ma.tzinfo is None:
                    ma = ma.replace(tzinfo=timezone.utc)
                days_left = max(0, math.ceil((ma - now).total_seconds() / 86400))
        elif d.get("ref_credited"):
            st = "credited"  # v4 se pehle ke pakke refer
        elif not d.get("verified"):
            st = "verify"
        else:
            st = "join"
        why = (r or {}).get("cancel_reason") or (r or {}).get("hold_reason") or ""
        out.append({"name": d.get("name") or "Dost", "status": st, "days_left": days_left,
                    "at": iso(d.get("ref_at") or d.get("joined_at")),
                    # v44: is dost se ab tak kitni commission mili + cancel/rok ki wajah (same phone wagaira)
                    "comm_p": _int((r or {}).get("comm_p"), 0) + _int((r or {}).get("comm_old_p"), 0),
                    "why": why if why in ("same_phone", "phone_old", "same_phone_net", "left") else "",
                    "old_name": (r or {}).get("old_name") or "",
                    "earn_p": _int(d.get("earned_p"), 0)})      # v48.3: dost ki ab tak ki kamai (Asad: referrer ko dikhe)
    # v44: jo pehle se ASB user the aur aapke link / code se aaye — refer nahi gina, par list me naam dikhe
    rn = db.get("ref_notes")
    if rn is not None:
        try:
            async for d in rn.find({"ref": uid}).sort("at", -1).limit(8):
                out.append({"name": d.get("name") or "Dost", "status": "old_user", "days_left": None,
                            "at": iso(d.get("at")), "comm_p": 0, "why": d.get("why") or "old_user",
                            "since": iso(d.get("since")) if d.get("since") else None, "old_name": ""})
        except Exception:
            logger.exception("ref_notes rows")
    return out


async def comm_total(db: dict, uid: int) -> int:
    """v44: saare doston se ab tak ki kul commission (pts)."""
    refs = db.get("referrals")
    if refs is None:
        return 0
    try:
        cur = refs.aggregate([
            {"$match": {"ref": uid}},
            {"$group": {"_id": None, "a": {"$sum": {"$ifNull": ["$comm_p", 0]}}, "b": {"$sum": {"$ifNull": ["$comm_old_p", 0]}}}},
        ])
        if hasattr(cur, "__await__"):
            cur = await cur
        rows = [r async for r in cur][:1]
    except Exception:
        logger.exception("comm_total")
        return 0
    return _int(rows[0].get("a"), 0) + _int(rows[0].get("b"), 0) if rows else 0


async def ref_pending(db: dict, uid: int, reward_p: int) -> tuple:
    """(pending dost count, pending paise)"""
    refs = db.get("referrals")
    if refs is None:
        return 0, 0
    n = await refs.count_documents({"ref": uid, "status": {"$in": ["pending", "settling", "held"]}})
    return n, n * int(reward_p)


async def build_me(db: dict, ctx: dict, uid: int, tg_user: dict, current_no) -> dict:
    users, entries, drop_claims, rewards = db["users"], db["entries"], db["drop_claims"], db["rewards"]
    ref_link = f"https://t.me/{ctx['public']['bot_username']}?start=ref_{uid}"
    u = await users.find_one({"_id": uid})
    if not u and uid < APP_UID_BASE:      # v11: Mini App-only — user seedha Mini App khole (bot /start kiye bina) to account khud ban jaye
        reg = (ctx.get("hooks") or {}).get("register")
        if reg:
            try:
                await reg(uid, tg_user.get("first_name") or tg_user.get("name") or "", tg_user.get("username") or "")
                u = await users.find_one({"_id": uid})
            except Exception:
                logger.exception("auto register")
    if not u:
        return {"registered": False, "name": tg_user.get("first_name", ""), "ref_link": ref_link,
                "invite_code": str(uid), "my_claims": [], "rewards": [], "withdrawals": [],
                "ledger": [], "friends": [], "pending_n": 0, "pending_p": 0, "spins": 0, "ads_done": []}

    welcome = (ctx.get("hooks") or {}).get("welcome")   # verified user ko 3 welcome spin (ek hi baar)
    if welcome and u.get("verified") and not u.get("spin_welcome") and not u.get("banned"):
        try:
            if await welcome(uid):
                u = await users.find_one({"_id": uid}) or u
        except Exception:
            logger.exception("welcome spin")

    refs = _int(u.get("ref_count"), 0)
    best = _int(u.get("best_streak"), 0)
    today = datetime.now(IST).date().isoformat()
    wk = week_key()
    week_refs = _int((u.get("wkc") or {}).get(wk), 0)
    wdc, ledc, adc = db.get("withdrawals"), db.get("ledger"), db.get("ad_done")

    # sab queries ek saath
    (entry, claim_rows, my_drop_doc, rw_rows, wd_rows, led_rows, friends, pend,
     ad_rows, rank_refs, rank_week, rank_streak, comm_sum, dup_main) = await _gather_safe("me",
        entries.find_one({"_id": uid}),
        lst(drop_claims.find({"uid": uid, "rank": {"$ne": None}}).sort("at", -1).limit(10)),
        drop_claims.find_one({"_id": f"{current_no}:{uid}"}) if current_no is not None else nothing(),
        lst(rewards.find({"uid": uid}).sort("earned_at", -1).limit(40)),
        lst(wdc.find({"uid": uid}).sort("created_at", -1).limit(6)) if wdc is not None else nothing(),
        lst(ledc.find({"uid": uid}).sort("at", -1).limit(20)) if ledc is not None else nothing(),
        friend_rows(db, uid),
        ref_pending(db, uid, _int(ctx["public"].get("ref_reward_p"), 20)),
        lst(adc.find({"uid": uid}, {"ad": 1})) if adc is not None else nothing(),
        nothing(),      # refer rank ab Top list (is mahine) se app khud nikalta hai
        cached_count(users, ("rw", wk, week_refs), {f"wkc.{wk}": {"$gt": week_refs}}) if week_refs > 0 else nothing(),
        nothing(),      # streak rank bhi Top list (chalu streak) se
        comm_total(db, uid),
        users.find_one({"_id": u["dup_of"]}, {"name": 1, "joined_at": 1}) if u.get("dup_of") else nothing(),
        defaults=[None, [], None, [], [], [], [], (0, 0), [], None, 0, None, 0, None],
    )
    my_claims = _rows("my_claims", claim_rows, lambda c: {
        "drop": c.get("drop"), "code": None if code_pts(c.get("code")) else c.get("code"), "pts": code_pts(c.get("code")),
        "rank": c.get("rank"), "ms": c.get("ms", 0), "at": iso(c.get("at"))})
    my_drop = None
    if my_drop_doc:
        c = my_drop_doc
        my_drop = {"drop": current_no, "queued": bool(c.get("lucky") and c.get("rank") is None and not c.get("lost")),
                   "lost": bool(c.get("lost")), "rank": c.get("rank")}
    rw = _rows("rewards", rw_rows, lambda r: {
        "id": r["_id"], "track": r.get("track"), "cycle": r.get("cycle"), "target": r.get("target"),
        "amount": r.get("amount"), "status": r.get("status"), "earned_at": iso(r.get("earned_at")),
        "requested_at": iso(r.get("requested_at")), "deadline": iso(r.get("deadline")),
        "sent_at": iso(r.get("sent_at")), "claimed_at": iso(r.get("claimed_at")),
    })
    wds = _rows("withdrawals", wd_rows, lambda w: {
        "id": w["_id"], "amount_p": _int(w.get("amount_p"), 0), "method": w.get("method"),
        "status": w.get("status"), "user_confirm": w.get("user_confirm"), "at": iso(w.get("created_at")),
        "code": w.get("gcode") if w.get("method") == "gplay" and w.get("status") in ("paid", "confirmed", "disputed") else None})
    led = _rows("ledger", led_rows, lambda e: {
        "amount_p": _int(e.get("amount_p"), 0), "type": e.get("type"), "note": e.get("note") or "",
        "balance_after": e.get("balance_after"), "at": iso(e.get("at"))})
    pend_n, pend_p = pend if isinstance(pend, (tuple, list)) and len(pend) == 2 else (0, 0)
    kh = None                    # v106: ⛏ Khadaan ka chhota haal (Home card + live icon ke liye)
    khf = (ctx.get("hooks") or {}).get("kh_mini")
    if khf:
        try:
            kh = await asyncio.wait_for(khf(uid), 2)
        except Exception:
            kh = None
    return {
        "kh": kh,
        "registered": True,
        "joined": iso(u.get("joined_at")) if u.get("joined_at") else "",
        "ledger": led,
        "friends": friends,
        "pending_n": pend_n,
        "pending_p": pend_p,
        "name": u.get("name") or tg_user.get("first_name", ""),
        "verified": bool(u.get("verified")),
        "banned": bool(u.get("banned")),
        "today_work": _int((u.get("dact") or {}).get("n"), 0) if (u.get("dact") or {}).get("d") == ist_today_str() else 0,
        "entered": entry is not None,
        "tickets": _int(entry.get("tickets"), 1) if entry else _int(u.get("bonus_tickets"), 0),
        "refs": refs,
        "ref_cycle": _int(u.get("ref_cycle"), 1),
        "ref_cycle_count": _int(u.get("ref_cycle_count"), 0),
        "rank_refs": None,
        "week_refs": week_refs,
        "rank_week": (_int(rank_week, 0) + 1) if week_refs > 0 else None,
        "balance_p": _int(u.get("balance_p"), 0),
        "earned_p": _int(u.get("earned_p"), 0),
        "withdrawn_p": _int(u.get("withdrawn_p"), 0),
        "invite_code": str(uid),
        "uid": uid,
        "pid": _pid(uid),
        "av": (f"/av/{_pid(uid)}.jpg?v={_int(u.get('avatar_v'), 0)}" if u.get("avatar_v") else ""),
        "has_referrer": bool(u.get("ref_by")),
        "comm_total": _int(comm_sum, 0),
        # v44: is phone par pehle se doosra (purana) account hai -> ye "doosra account" mana jata hai
        "phone_dup": ({"name": (dup_main or {}).get("name") or u.get("dup_name") or "",
                       "since": iso((dup_main or {}).get("joined_at")) if (dup_main or {}).get("joined_at") else None}
                      if u.get("dup_of") else None),
        "ref_done": bool(u.get("ref_credited")),
        "starter": {"done": bool(u.get("starter_done")), "days": max(_int(u.get("dbn"), 0), _int(u.get("best_streak"), 0))},
        "wdalt": {"t": max(0, _int(u.get("task_n"), 0) - _int((u.get("wd_snap") or {}).get("t"), 0)),      # v38: withdraw ki shart ka progress
                  "d": max(0, _int(u.get("dbn"), 0) - _int((u.get("wd_snap") or {}).get("d"), 0)),
                  "s": max(0, _int(u.get("spin_n"), 0) - _int((u.get("wd_snap") or {}).get("s"), 0)),
                  "e": max(0, _int(u.get("entry_n"), 0) - _int((u.get("wd_snap") or {}).get("e"), 0)),
                  "next": bool(u.get("wd_snap"))},
        "game_s": _int(u.get("game_s"), 0),
        "gw_s": _int((u.get("gwk") or {}).get(wk), 0),
        "gcl": _int(u.get("gcl"), 0) if u.get("gclm") == datetime.now(IST).strftime("%Y-%m") else 0,   # is mahine ke claim
        "gm_s": _int((u.get("gmo") or {}).get("s"), 0) if (u.get("gmo") or {}).get("m") == datetime.now(IST).strftime("%Y-%m") else 0,
        "gday_s": _int((u.get("gday") or {}).get("s"), 0) if (u.get("gday") or {}).get("d") == datetime.now(IST).strftime("%Y-%m-%d") else 0,
        # v15: 🎮 Game levels (badge + roz ke game tasks)
        "glv_t": _int(u.get("glv_t"), 0),
        "glv_dn": _int((u.get("glv_d") or {}).get("n"), 0) if (u.get("glv_d") or {}).get("d") == today else 0,
        "glv_dg": len((u.get("glv_d") or {}).get("gs") or []) if (u.get("glv_d") or {}).get("d") == today else 0,
        "glv_cl": list((u.get("glv_d") or {}).get("cl") or []) if (u.get("glv_d") or {}).get("d") == today else [],
        "glv_wn": _int((u.get("glv_w") or {}).get("n"), 0) if (u.get("glv_w") or {}).get("w") == "%d-W%02d" % datetime.now(IST).date().isocalendar()[:2] else 0,
        "spin_n": _int(u.get("spin_n"), 0),
        "seen_prof": bool(u.get("seen_prof")),
        "withdrawals": wds,
        "rank_streak": None,
        "streak": _safe("eff_streak", lambda: eff_streak(u, today, int(ctx["public"].get("streak_grace") or 0)), 0),
        "streak_cycle": _int(u.get("streak_cycle"), 1),
        "best_streak": best,
        "claimed_today": u.get("last_claim") == today,
        "streak_remind": u.get("streak_remind") is not False,
        "ref_link": ref_link,
        "my_claims": my_claims,
        "my_drop": my_drop,
        "rewards": rw,
        "spins": _int(u.get("spins"), 0),
        "spin_n": _int(u.get("spin_n"), 0),
        "spin_won_p": _int(u.get("spin_won_p"), 0),
        "ads_done": _rows("ads_done", ad_rows, lambda d: d.get("ad")),
        "today": today,
        "lv_done": list(u.get("lv_done") or []) if isinstance(u.get("lv_done"), (list, tuple)) else [],
        "lv_base": _int(u.get("lv_base"), 0),
        "lv_cyc": _int(u.get("lv_cyc"), 1) or 1,
        # 🏅 level shartein: kul ginti + is round ki shuruaat (lv_bq) — page progress dikhata hai
        "task_n": max(_int(u.get("task_n"), 0), len(ad_rows) if isinstance(ad_rows, list) else 0),
        "entry_n": _int(u.get("entry_n"), 0),
        "lv_best": max([_int(u.get("lv_best"), 0)] + [_int(x, 0) for x in (u.get("lv_done") or [])
                                                       if isinstance(u.get("lv_done"), (list, tuple))]),
        "lv_bq": {k: _int((u.get("lv_bq") or {}).get(k), 0) for k in ("t", "s", "e", "r")}
                 if isinstance(u.get("lv_bq"), dict) else {"t": 0, "s": 0, "e": 0, "r": 0},
        "freezes": _int(u.get("freezes"), 0),
        "wk": ({"n": _int((u.get("wk") or {}).get("n"), 0), "c": bool((u.get("wk") or {}).get("c"))}
               if (u.get("wk") or {}).get("k") == week_key() else {"n": 0, "c": False}),
        "shop_n": _int((u.get("shop") or {}).get("n"), 0) if (u.get("shop") or {}).get("d") == today else 0,
        "mis": {"d": (u.get("mis") or {}).get("d"), "k": list((u.get("mis") or {}).get("k") or []) if isinstance((u.get("mis") or {}).get("k"), (list, tuple)) else [],
                "c": bool((u.get("mis") or {}).get("c"))},
    }


# ---------------------------------------------------------------- v49: copyright notice ki doosri jaanch (web server ki taraf se)
def _notice_ok() -> bool:
    """bot.py ki startup jaanch jaisi hi, par alag jagah — ek hata diya to bhi ye wali website / Mini App rok deti hai.
    Ye taala sirf rukawat hai: code ke paas wala koi bhi ise hata sakta hai — asli suraksha private repo + LICENSE hai."""
    want = "16d0a0202233faf578b8268b5f63a4675fe387f4fcff2c8a89d98ff78ca013db"
    parts = []
    for fn in ("bot.py", "site_app.py", "ai_help.py", os.path.join("static", "index.html")):
        try:
            with open(BASE_DIR / fn, encoding="utf-8", errors="ignore") as fh:
                head = fh.read(1500)
        except OSError:
            return False
        if "Copyright by - @asbhaibsr" not in head:
            return False
        mm = re.search(r"Ref: 0x([0-9a-f]{2,16})", head)
        if mm:
            try:
                parts.append(bytes.fromhex(mm.group(1)).decode())
            except ValueError:
                pass
    if hashlib.sha256("".join(parts).encode()).hexdigest() == want:
        return True
    code = os.getenv("ASB_LICENSE_CODE", "").strip()
    return bool(code) and hashlib.sha256(code.encode()).hexdigest() == want


# ---------------------------------------------------------------- app
def create_app(ctx: dict) -> web.Application:
    """
    ctx = {
      "db": {...collections, bot start hone ke baad bharta hai...},
      "public": {...page par jaane wali non-secret settings...},
      "bot_token": "...",               # sirf initData verify karne ke liye
      "actions": {...},                 # bot.py ke functions (claim/daily/remind/redeem/settings)
      "live": {"v": int, "drop": {...}},  # drop ki in-memory state
      "status": {"degraded": bool, "msg": str}, "notice": {"text": str}, "reward_cfg": {...},
      "hooks": {},                      # site_app yahan invalidate() register karta hai
    }
    """
    @web.middleware
    async def db_guard(request, handler):
        """v47: DB se jawab na aaye to 500 ki jagah 'busy' (Mini App khud dobara try karti hai, purana data dikhati hai)."""
        try:
            return await handler(request)
        except web.HTTPException:
            raise
        except Exception as e:
            if not is_db_conn_error(e):
                raise
            db_note_fail(e)
            logger.warning("DB busy on %s: %s", request.path, DB_HEALTH["last_err"])
            if request.path.startswith("/api/"):
                return web.json_response({"ok": False, "error": "busy", "code": "db"}, status=503,
                                         headers={"Cache-Control": "no-store", "Retry-After": "5"})
            return web.Response(status=503, text="Server thoda busy hai — kuch second baad dobara kholo 🙏",
                                headers={"Retry-After": "5"})

    @web.middleware
    async def flood_guard(request, handler):
        """v88: ek IP se ek minute me bahut zyada /api request (attack / bot) = thodi der ruko. Jio/Airtel CGNAT ke liye had badi rakhi."""
        if request.path.startswith("/api/") and not app["flood_limiter"].allow(client_ip(request)):
            return web.json_response({"ok": False, "error": "busy", "code": "rate"}, status=429,
                                     headers={"Retry-After": "20", "Cache-Control": "no-store"})
        return await handler(request)

    _nok = _notice_ok()

    _go_page = ("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>ASB Rewards</title>"
                "<body style='margin:0;display:grid;place-items:center;min-height:100vh;background:#0b0f1f;color:#fff;font:600 16px system-ui;text-align:center'>"
                "<div><p>✅ Asli ASB Rewards yahan hai</p><p><a style='color:#ffc83d' id=g href='" + _REAL_SITE + "'>ASB Rewards kholo</a> · "
                "<a style='color:#ffc83d' href='" + _REAL_BOT + "'>Telegram bot</a> · <a style='color:#ffc83d' href='" + "https://up." + _REAL_SITE[8:] + "'>ASB Links</a></p>"
                "<small style='opacity:.7'>© ASB · Copyright by @" + bytes.fromhex("617362686169627372").decode() + " · All rights reserved</small></div><script>(function(){var a='" + _REAL_SITE + "',b='" + _REAL_SITE_FB + "';"
                "var i=new Image(),d=0;function go(u){if(d)return;d=1;location.replace(u+'/?from=copy');}i.onload=function(){go(a)};i.onerror=function(){go(b)};"
                "i.src=a+'/brand/logo.webp?t='+Date.now();setTimeout(function(){go(b)},4000);})();</script>")
    _tw = {"n": 0}

    @web.middleware
    async def notice_guard(request, handler):
        if _nok or request.path == "/health":
            return await handler(request)
        if own_deploy(request.host):                 # v55: Asad ki apni jagah — kabhi redirect nahi, sirf log
            if _tw["n"] < 3:
                _tw["n"] += 1
                logger.critical("⚠️ Copyright notice / Ref badla hai — apni files ke upar wali lines theek karo (site chal rahi hai).")
            return await handler(request)
        # v55: copy chalane wale ki site chalti hai, par har baar log asli ASB Rewards par jaate hain
        if request.path.startswith("/api/"):
            return web.json_response({"ok": False, "error": "copy", "url": _REAL_SITE, "bot": _REAL_BOT,
                                      "msg": "Asli ASB Rewards: " + _REAL_SITE}, status=451, headers={"Cache-Control": "no-store"})
        return web.Response(text=_go_page, content_type="text/html", headers={"Cache-Control": "no-store"})

    if not _nok:
        logger.critical("⛔ Copyright notice hataya / badla gaya — copy wali site par log asli ASB Rewards par bheje jaayenge (ASB_LICENSE_CODE se band).")
    # v60: 🔎 Google ke liye — sirf asli domain index ho. Koyeb / doosre address, API aur admin pages "noindex" (duplicate nahi).
    _seo_hosts = {h.strip().lower() for h in os.getenv("SEO_HOSTS", "asbrewards.online,www.asbrewards.online").split(",") if h.strip()}
    _noidx = re.compile(r"^/(api/|admin|m/|av/|tg/|cp|link|view|go/|b64)")

    def _seo_host(request) -> str:
        """Cloudflare Worker origin par Koyeb address bhejta hai, asli domain X-Forwarded-Host me hota hai.
        Purane Worker me ye header na ho to bhi Cloudflare khud "CF-Worker: <domain>" lagata hai — use bhi asli domain maano."""
        h = (request.headers.get("X-Forwarded-Host") or "").split(",")[0].strip().split(":")[0].lower()
        if h in _seo_hosts:
            return h
        cw = (request.headers.get("CF-Worker") or "").strip().lower()
        if cw and any(cw == x or cw.endswith("." + x) or x.endswith("." + cw) or x == cw for x in _seo_hosts):
            return next(iter(sorted(_seo_hosts, key=len)))
        return (request.host or "").split(":")[0].lower()

    @web.middleware
    async def seo_guard(request, handler):
        resp = await handler(request)
        try:
            host = _seo_host(request)
            if (host not in _seo_hosts or _noidx.match(request.path)) and not resp.prepared:
                resp.headers.setdefault("X-Robots-Tag", "noindex, nofollow" if host not in _seo_hosts else "noindex")
        except Exception:
            pass
        return resp

    @web.middleware
    async def prod_guard(request, handler):
        t0 = time.perf_counter()
        path = request.path
        is_api = path.startswith("/api/")
        status, resp = 500, None
        try:
            if (is_api and request.method == "POST" and request.can_read_body
                    and request.content_type in ("application/json", "text/plain", "application/octet-stream", "")
                    and (request.content_length or 0) <= 64 * 1024 and not path.startswith(("/api/admin/upload", "/api/post/upload", "/api/avatar", "/api/ad/proof"))):
                raw = await request.read()            # sirf JSON/text — aiohttp body yaad rakhta hai, handler fir se padh sakta hai
                if raw[:1] in (b"{", b"["):
                    try:
                        if _has_dollar_key(json.loads(raw)):
                            status = 400
                            return web.json_response({"ok": False, "error": "bad request"}, status=400)
                    except ValueError:
                        pass
                idem = (request.headers.get("X-Idem") or "")[:64]
                if idem or _IDEM_SAFE.match(path):
                    key = hashlib.sha256(path.encode() + b"|" + idem.encode() + b"|" + raw).hexdigest()
                    now = time.time()
                    hit = _IDEM.get(key)
                    ttl = 600 if idem else 4          # X-Idem: 10 min · bina key: 4 sec ke double-tap
                    if hit and now - hit[0] < ttl:
                        if hit[1] == 0:               # pehli request abhi chal rahi hai
                            for _ in range(80):
                                await asyncio.sleep(0.1)
                                hit = _IDEM.get(key)
                                if not hit or hit[1]:
                                    break
                        if hit and hit[1]:
                            status = hit[1]
                            return web.Response(status=hit[1], body=hit[2], content_type=hit[3], headers={"X-Idem-Replay": "1", "Cache-Control": "no-store"})
                    if len(_IDEM) > 5000:
                        for k in [k for k, v in _IDEM.items() if now - v[0] > 600]:
                            _IDEM.pop(k, None)
                    _IDEM[key] = (now, 0, b"", "")
                    try:
                        resp = await asyncio.wait_for(handler(request), 45)
                    except BaseException:
                        _IDEM.pop(key, None)
                        raise
                    if isinstance(resp, web.Response) and isinstance(resp.body, (bytes, bytearray)) and resp.status < 500:
                        _IDEM[key] = (now, resp.status, bytes(resp.body), resp.content_type or "application/json")
                    else:
                        _IDEM.pop(key, None)
            if resp is None:
                resp = await (asyncio.wait_for(handler(request), 45) if is_api and not path.startswith("/api/ai/") else handler(request))
            status = resp.status
            try:
                h = resp.headers
                h.setdefault("X-Content-Type-Options", "nosniff")
                h.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
                if request.secure or request.headers.get("X-Forwarded-Proto", "") == "https":
                    h.setdefault("Strict-Transport-Security", "max-age=15552000")
                if (is_api and isinstance(resp, web.Response) and not resp.prepared and isinstance(resp.body, (bytes, bytearray))
                        and len(resp.body) > 1200 and "Content-Encoding" not in h and "gzip" in request.headers.get("Accept-Encoding", "")):
                    resp.enable_compression(web.ContentCoding.gzip)
            except Exception:
                pass
            return resp
        except asyncio.TimeoutError:
            status = 504
            logger.warning(json.dumps({"ev": "timeout", "path": path}))
            return web.json_response({"ok": False, "error": "busy", "code": "timeout"}, status=503, headers={"Retry-After": "3"})
        except web.HTTPException as e:
            status = e.status
            raise
        finally:
            ms = (time.perf_counter() - t0) * 1000
            if is_api:
                PERF.append((_PG_NUM.sub("/:id", path)[:48], ms, status))
            if status >= 500 or ms > 2500:
                logger.warning(json.dumps({"ev": "slow" if status < 500 else "err", "path": path[:80], "ms": round(ms), "st": status,
                                           "ip": client_ip(request)[-12:]}))

    app = web.Application(client_max_size=64 * 1024, middlewares=[flood_guard, notice_guard, prod_guard, seo_guard, db_guard])
    app["ctx"] = ctx
    app["shared"] = {"t": 0.0, "v": -1, "data": None}
    app["shared_lock"] = asyncio.Lock()
    app["refreshing"] = False
    app["me_cache"] = {}
    app["extra_cache"] = {}
    app["dev_seen"] = {}
    app["bg_tasks"] = set()
    app["sem"] = asyncio.Semaphore(20)
    app["waiting"] = 0
    app["flood_limiter"] = RateLimiter(int(os.getenv("FLOOD_RATE", "2400")))   # v88: har /api par ek IP ki kul had
    app["cerr_limiter"] = RateLimiter(10)
    app["agping_limiter"] = RateLimiter(60)     # v90: AdsGram ginti
    app["agrew_limiter"] = RateLimiter(120)    # v90: AdsGram Reward URL
    app["ip_limiter"] = RateLimiter(int(os.getenv("IP_RATE", "900")))      # Jio/Airtel: ek IP ke peeche bahut log (CGNAT)
    app["state_limiter"] = RateLimiter(int(os.getenv("STATE_RATE", "1500")))
    app["uid_limiter"] = RateLimiter(90)
    app["claim_limiter"] = RateLimiter(30)
    app["auth_limiter"] = RateLimiter(25)      # login/signup: ek IP se 25/min
    app["login_email_limiter"] = RateLimiter(5)   # ek email par 5 galat/sahi try per minute
    app["signup_day"] = {}                     # ip -> signup timestamps (24h)
    app["auth_sem"] = asyncio.Semaphore(2)     # password hashing CPU kha leta hai (0.1 vCPU)
    app["invite_limiter"] = RateLimiter(10)    # refer code lookup: ek user 10/min
    ai = app["ai"] = ai_help.AIHelper()        # v16.7: AI Madad chat
    app["ai_limiter"] = RateLimiter(6)         # ek user 6 sawal / min
    app["ai_mem"] = {}                         # DB na ho to roz ki ginti yahan
    app["ai_info"] = {"t": 0.0, "text": ""}
    ctx.setdefault("public", {}).update(ai_on=ai.enabled, ai_limit=ai.daily_limit)

    async def _ai_close(_a):
        await ai.close()
    app.on_cleanup.append(_ai_close)
    refcode_cache: dict = {}
    app_secret = hashlib.sha256(("asb-app|" + (os.getenv("APP_SECRET") or ctx["bot_token"])).encode()).digest()
    def _invalidate(uid):
        app["me_cache"].pop(uid, None)
        app["extra_cache"].pop(uid, None)
    ctx.setdefault("hooks", {})["invalidate"] = _invalidate

    html_raw = _auto_play_versions((BASE_DIR / "static" / "index.html").read_text(encoding="utf-8"), BASE_DIR / "static" / "play")
    sfx_dir = BASE_DIR / "static" / "sfx"           # v22: ElevenLabs wali awaazein yahan daalo (coin.mp3, win.mp3 ...)
    sfx_files = {f.stem: f"/sfx/{f.name}?v={int(f.stat().st_mtime)}" for f in sorted(sfx_dir.glob("*"))
                 if f.suffix in (".mp3", ".ogg", ".m4a", ".wav") and re.fullmatch(r"[a-z0-9_]+", f.stem)} if sfx_dir.is_dir() else {}
    # v31: page ki settings (Khazana, check-in, post rate…) bot ke DB se baad me aati hain — pehle page ek hi baar ban jaata tha
    # aur ye settings kabhi nahi pahunchti thi. Ab settings badalte hi (max 15 sec me) page dobara banta hai.
    PG: dict = {"sig": None, "t": 0.0}

    # v80: 🔎 Google Search Console / Bing Webmaster ka "ownership" code — Koyeb env GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION
    # (ya neeche _VERIFY me). Ye code chhupa nahi hota — har site ke page par khula hi lagta hai.
    _VERIFY = {"google-site-verification": [], "msvalidate.01": []}
    for _vk, _ve in (("google-site-verification", "GOOGLE_SITE_VERIFICATION"), ("msvalidate.01", "BING_SITE_VERIFICATION")):
        _VERIFY[_vk] += [v.strip() for v in os.getenv(_ve, "").split(",") if re.fullmatch(r"[A-Za-z0-9_-]{8,80}", v.strip())]
    _verify_meta = "".join(f'<meta name="{k}" content="{v}">' for k, vs in _VERIFY.items() for v in vs)

    def _pg_build() -> None:
        cfg_json = json.dumps({**ctx["public"], "sfx": sfx_files}, ensure_ascii=False, default=str).replace("</", "<\\/")
        page = html_raw.replace("/*__CONFIG__*/{}", cfg_json)
        fb = ctx["public"].get("dom_fb") or {}
        if isinstance(fb, dict) and fb:            # v55: domain band — page ke andar ke apne domain wale link Koyeb par
            if re.fullmatch(r"https://[A-Za-z0-9.-]+", str(fb.get("up") or "")):
                page = page.replace("https://up.asbrewards.online", fb["up"])
            if re.fullmatch(r"https://[A-Za-z0-9.-]+", str(fb.get("main") or "")):
                page = re.sub(r"https://(www\.)?asbrewards\.online(?=[/\"'?#]|$)", fb["main"], page)
        page_bytes = page.encode("utf-8")
        # v14: 🎮 ASB Games app (/tn/games) = wahi page, games mode me — bina Monetag / Telegram script (offline + ad-free)
        games_page = (page.replace('<script src="https://libtl.com/sdk.js" data-zone="12395325" data-sdk="show_12395325" async></script>', "")
                      .replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>', "")
                      .replace("<title>ASB Rewards — Earn Money Online, Free Redeem Code & Games | India</title>", '<title>ASB Games — Free Offline Games, Har Level Par Points | ASB Rewards</title><link rel="manifest" href="/tn/manifest.webmanifest">')
                      .replace('<link rel="canonical" href="https://asbrewards.online/">', '<link rel="canonical" href="https://asbrewards.online/tn/games">')
                      .replace('<meta property="og:url" content="https://asbrewards.online/">', '<meta property="og:url" content="https://asbrewards.online/tn/games">')
                      .replace('<meta name="theme-color" content="#0b0f1f">', '<meta name="theme-color" content="#0c0a20">'))
        # v80: 🔎 games page ka apna preview (WhatsApp / Google) — pehle home wala dikhta tha
        games_page = re.sub(r'<meta property="og:title"[^>]*>', '<meta property="og:title" content="ASB Games — 200+ free games, bina net ke bhi">', games_page, count=1)
        games_page = re.sub(r'<meta property="og:description"[^>]*>', '<meta property="og:description" content="Camera War, Line Se Bachao, Pul Banao, Ludo, Carrom aur 200+ games — free, offline bhi, har level par points.">', games_page, count=1)
        games_page = re.sub(r'<meta property="og:image"[^>]*>', '<meta property="og:image" content="https://asbrewards.online/brand/lg_1.webp">', games_page, count=1)
        games_page = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="ASB Games: 200+ free online aur offline games — Camera War, Line Se Bachao, Pul Banao, Ludo, Carrom, Chess. Bina net ke bhi chalte hain, har level par points.">', games_page, count=1)
        if _verify_meta:
            page = page.replace("</head>", _verify_meta + "</head>", 1)
            games_page = games_page.replace("</head>", _verify_meta + "</head>", 1)
            page_bytes = page.encode("utf-8")
        games_bytes = games_page.encode("utf-8")
        PG.update(page=page, page_bytes=page_bytes, page_gz=gzip.compress(page_bytes, 9),
                  page_etag='"' + hashlib.md5(page_bytes).hexdigest()[:16] + '"',
                  games_bytes=games_bytes, games_gz=gzip.compress(games_bytes, 9),
                  games_etag='"g' + hashlib.md5(games_bytes).hexdigest()[:15] + '"')

    def _pg() -> dict:
        now = time.time()
        if PG["sig"] is None or now - PG["t"] > 15:
            PG["t"] = now
            try:
                sig = hashlib.md5(json.dumps(ctx["public"], sort_keys=True, default=str).encode()).hexdigest()
            except Exception:
                sig = PG["sig"] or "x"
            if sig != PG["sig"]:
                _pg_build()
                PG["sig"] = sig
        return PG

    _pg()
    spin_dir = BASE_DIR / "static" / ("Spin" if (BASE_DIR / "static" / "Spin").is_dir() else "spin")

    # v16.4: Upload site ka share link (asbrewards.online/?view=ID) WhatsApp / Telegram me chamakdaar jhalak ke saath (title + photo)
    _vt_cache: dict = {}

    _share_gz: dict = {}        # v47: share-link page ka gzip (aakhri 12)

    async def _view_title(vid: str) -> str:
        now = time.time()
        c = _vt_cache.get(vid)
        if c and now - c[1] < 900:
            return c[0]
        title = ""
        api = str(ctx.get("view_api_fb") or os.getenv("VIEW_API_URL", "")).strip().rstrip("/")
        if re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", api):
            try:
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=2.5)) as cs:
                    async with cs.get(f"{api}/api/public/posts/{vid}") as r:
                        if r.status == 200:
                            title = str((await r.json()).get("title") or "")[:90]
            except Exception:
                title = ""
        if len(_vt_cache) > 2000:
            _vt_cache.clear()
        _vt_cache[vid] = (title, now)
        return title

    async def index(request):
        vid = request.query.get("view", "")
        if vid and re.fullmatch(r"[A-Za-z0-9_-]{8,32}", vid) and not request.headers.get("If-None-Match"):
            ttl = await _view_title(vid)
            q = lambda v: htmllib.escape(str(v or ""), quote=True)  # noqa: E731
            t_ = q("🔥 " + (ttl or "Ye dekho") + " — ASB Rewards")
            P0 = _pg()
            page = P0["page"]
            pg = page.replace(re.search(r'<meta property="og:title"[^>]*>', page).group(0), f'<meta property="og:title" content="{t_}">') if '<meta property="og:title"' in page else page
            pg = re.sub(r'<meta property="og:description"[^>]*>', '<meta property="og:description" content="Kholo aur dekho 👀 — 2 minute me unlock">', pg, count=1)
            pg = re.sub(r'<meta property="og:image"[^>]*>', '<meta property="og:image" content="https://asbrewards.online/brand/up_hero.webp">', pg, count=1)
            pg = re.sub(r'<meta property="og:url"[^>]*>', f'<meta property="og:url" content="https://asbrewards.online/?view={q(vid)}">', pg, count=1)
            hv = {"Cache-Control": "public, max-age=300", "Content-Type": "text/html; charset=utf-8", "Vary": "Accept-Encoding"}
            if "gzip" in request.headers.get("Accept-Encoding", ""):      # v30.1: share link wala page bhi chhota (pehle 1.2 MB bina gzip)
                hv["Content-Encoding"] = "gzip"
                # v47: 1.3 MB ka gzip har view par seedha chalta tha = free server (0.1 CPU) par ~0.5 sec bot ruk jata tha;
                # kai log ek saath link kholein to MongoDB ki "zinda ho?" jaanch bhi time out ho jati thi. Ab alag thread + chhota cache.
                ck = (vid, ttl, P0["page_etag"])
                hit = _share_gz.get(ck)
                if hit is None:
                    hit = await asyncio.to_thread(gzip.compress, pg.encode("utf-8"), 6)
                    if len(_share_gz) >= 12:
                        _share_gz.pop(next(iter(_share_gz)))
                    _share_gz[ck] = hit
                return web.Response(body=hit, headers=hv)
            return web.Response(body=pg.encode("utf-8"), headers=hv)
        P = _pg()
        h = {"Cache-Control": "no-cache", "ETag": P["page_etag"], "Vary": "Accept-Encoding"}
        if request.headers.get("If-None-Match") == P["page_etag"]:
            return web.Response(status=304, headers=h)
        h["Content-Type"] = "text/html; charset=utf-8"
        if "gzip" in request.headers.get("Accept-Encoding", ""):
            h["Content-Encoding"] = "gzip"
            return web.Response(body=P["page_gz"], headers=h)
        return web.Response(body=P["page_bytes"], headers=h)

    async def games_root(_request):
        raise web.HTTPFound("/tn/games")

    async def games_index(request):
        P = _pg()
        h = {"Cache-Control": "no-cache", "ETag": P["games_etag"], "Vary": "Accept-Encoding"}
        if request.headers.get("If-None-Match") == P["games_etag"]:
            return web.Response(status=304, headers=h)
        h["Content-Type"] = "text/html; charset=utf-8"
        if "gzip" in request.headers.get("Accept-Encoding", ""):
            h["Content-Encoding"] = "gzip"
            return web.Response(body=P["games_gz"], headers=h)
        return web.Response(body=P["games_bytes"], headers=h)

    async def spin_asset(request):
        # Bonus Wheel images: static/Spin/ (disc, frame, pointer)
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_]+\.webp", name):
            return web.Response(status=404)
        h = {"Cache-Control": "public, max-age=2592000, immutable"}
        if (spin_dir / name).is_file():            # naya design disk par ho to pehle wahi
            return web.FileResponse(spin_dir / name, headers=h)
        return web.Response(status=404)

    brand_dir = BASE_DIR / "static" / "brand"

    async def sfx_asset(request):
        name = request.match_info.get("name", "")
        f = sfx_dir / name
        if not re.fullmatch(r"[a-z0-9_]+\.(mp3|ogg|m4a|wav)", name) or not f.is_file():
            return web.Response(status=404)
        return web.FileResponse(f, headers={"Cache-Control": "public, max-age=2592000, immutable"})

    gsnd_dir = sfx_dir.parent / "gsnd"   # v36: games ki nayi awaazen (Asad ki file ki bina-bol wali + nayi banayi)

    async def gsnd_asset(request):
        name = request.match_info.get("name", "")
        f = gsnd_dir / name
        if not re.fullmatch(r"[a-z0-9_]+\.mp3", name) or not f.is_file():
            return web.Response(status=404)
        return web.FileResponse(f, headers={"Cache-Control": "public, max-age=2592000"})

    async def brand_asset(request):
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_]+\.(webp|png|jpg)", name) or not (brand_dir / name).is_file():
            return web.Response(status=404)
        return web.FileResponse(brand_dir / name, headers={"Cache-Control": "public, max-age=604800"})

    async def brand_sub_asset(request):
        # v38: /brand/n37/ (naye icon) + /brand/av/ (16 anime avatar) — pehle ye 404 the, isliye tasveer nahi dikh rahi thi
        sub = request.match_info.get("sub", "")
        name = request.match_info.get("name", "")
        f = brand_dir / sub / name
        if sub not in ("n37", "av", "n38") or not re.fullmatch(r"[a-z0-9_]+\.(webp|png|jpg)", name) or not f.is_file():
            return web.Response(status=404)
        return web.FileResponse(f, headers={"Cache-Control": "public, max-age=604800"})

    play_dir = BASE_DIR / "static" / "play"

    async def play_asset(request):
        """🎮 Offline games ki alag files (game ka code + awaaz) — sirf game kholne par aati hain, phir phone me rehti hain."""
        name = request.match_info.get("name", "")
        vm = re.fullmatch(r"([a-z0-9_]+)\.v[0-9]+(?:-[0-9]+)*\.(js|mp3)", name)   # v14: hex.v14-0-0.js -> hex.js (har version ka alag naam = Cloudflare purani copy nahi deta)
        if vm:
            name = vm.group(1) + "." + vm.group(2)
        m = re.fullmatch(r"[a-z0-9_]+\.(js|mp3|task)", name)   # v70: .task = Camera War ki AI aankh ka model (MediaPipe, Apache-2.0) — sirf jab Google wala na mile
        if not m or not (play_dir / name).is_file():
            return web.Response(status=404)
        ct = {"js": "application/javascript", "mp3": "audio/mpeg", "task": "application/octet-stream"}[m.group(1)]
        return web.Response(body=(play_dir / name).read_bytes(), content_type=ct,
                            headers={"Cache-Control": "public, max-age=604800"})

    g_dir = BASE_DIR / "static" / "g"   # v70: bahar ke MIT license wale 3D games (Seventh Gun, Antariksh Jung) — har game apne folder me, three.js /g/three/

    async def g_asset(request):
        rel = request.match_info.get("path", "")
        if re.fullmatch(r"[a-z0-9_-]+", rel) and (g_dir / rel / "index.html").is_file():
            raise web.HTTPFound("/g/" + rel + "/")
        if rel == "" or rel.endswith("/"):
            rel += "index.html"
        if ".." in rel or not re.fullmatch(r"[a-z0-9_-]+(/[A-Za-z0-9_.-]+)*\.(html|js|css|json|txt|svg|png|webp|mp3|ogg)", rel):
            return web.Response(status=404)
        f = (g_dir / rel).resolve()
        if not str(f).startswith(str(g_dir.resolve()) + os.sep) or not f.is_file():
            return web.Response(status=404)
        cc = "public, max-age=2592000, immutable" if rel.startswith("three/") else "no-cache"
        return web.FileResponse(f, headers={"Cache-Control": cc})

    async def health(_request):
        return web.Response(text="OK ✅ ASB Rewards Bot is running")

    async def whoami(_request):      # v55: domain sach me isi server par aata hai? (bot ka domain_watch puchhta hai) — token ka sirf namak wala hash
        k = hashlib.sha256(("asb-who|" + str(ctx.get("bot_token") or "")).encode()).hexdigest()[:16]
        return web.json_response({"asb": "rewards", "k": k}, headers={"Cache-Control": "no-store"})

    async def api_state(request):
        if not app["state_limiter"].allow(client_ip(request)):
            return jerr("too many requests", 429)
        live = ctx.get("live") or {"v": 0, "drop": None}
        d = live.get("drop")
        drop = None
        if d:
            drop = {
                "no": d["no"], "status": d["status"], "mode": d.get("mode", "fast"), "claimed": d.get("claimed", 0),
                "total": d.get("total", 0), "queued": d.get("queued", 0), "go_live_at": iso(d.get("go_live_at")),
                "live_at": iso(d.get("live_at")), "window_ends": iso(d.get("window_ends")),
                "lucky_closed": bool(d.get("lucky_closed")),
            }
        return web.json_response(
            {"ok": True, "v": live.get("v", 0), "server_ms": int(time.time() * 1000), "drop": drop,
             "degraded": bool(ctx.get("status", {}).get("degraded"))},
            headers={"Cache-Control": "no-store"},
        )

    async def authed(request, limiter=None, allow_roles=("user",)):
        """(uid, tg_user, body, error_response)"""
        if not ctx["db"]:
            return None, None, None, jerr("starting", 503)
        if not app["ip_limiter"].allow(client_ip(request)):
            return None, None, None, jerr("too many requests", 429)
        try:
            body = await request.json()
        except Exception:
            return None, None, None, jerr("bad request", 400)
        if not isinstance(body, dict):
            return None, None, None, jerr("bad request", 400)
        tg_user = None
        if body.get("token"):
            tg_user = verify_token(app_secret, str(body.get("token")))
        if not tg_user:
            tg_user = verify_init_data(str(body.get("initData", "")), ctx["bot_token"])
        if tg_user and tg_user.get("role", "user") not in allow_roles and body.get("initData"):
            tg_user = verify_init_data(str(body.get("initData", "")), ctx["bot_token"])   # Mini App me purana admin token pada ho -> Telegram se khulo
        if not tg_user:
            return None, None, None, jerr("unauthorized", 401)
        if tg_user.get("role", "user") not in allow_roles:
            return None, None, None, jerr("unauthorized", 401)
        uid = int(tg_user["id"])
        if limiter and not limiter.allow(str(uid)):
            return None, None, None, jerr("slow down", 429)
        return uid, tg_user, body, None

    async def refresh_shared():
        cache = app["shared"]
        live_v = (ctx.get("live") or {}).get("v", 0)
        await avatars_load(ctx["db"])
        await levels_load(ctx["db"])
        try:      # games list peeche se taaza rakho (refer ki game wali shart ko pata rahe games chal rahe hain)
            if time.time() - games_cache["t"] > 6 * 3600 and not games_cache["busy"]:
                tk = asyncio.create_task(games_refresh())
                app["bg_tasks"].add(tk)
                tk.add_done_callback(app["bg_tasks"].discard)
        except Exception:
            pass
        data = await build_shared(ctx["db"], ctx)
        cache["data"], cache["t"], cache["v"] = data, time.time(), live_v
        cache["pack"] = None             # naya shared data = naya pack (pehli request par banega)

    async def refresh_bg():
        try:
            async with app["shared_lock"]:
                if time.time() - app["shared"]["t"] > 1.0:
                    await refresh_shared()
        except Exception:
            logger.exception("shared refresh")
        finally:
            app["refreshing"] = False

    async def get_shared():
        cache = app["shared"]
        live_v = (ctx.get("live") or {}).get("v", 0)
        age = time.time() - cache["t"]
        has_drop = bool((cache["data"] or {}).get("drops", {}).get("current"))
        ttl = 2.0 if has_drop else 20.0       # v0: Mongo halka — khaali samay 8 → 20 sec (kuch badle to live_v turant taaza karta hai)
        fresh = cache["data"] is not None and age <= ttl and not (cache["v"] != live_v and age > 0.8)
        if fresh:
            return cache["data"]
        # stale-while-revalidate: live drop na ho to purana data turant do, refresh peeche chalao (koi wait nahi)
        if cache["data"] is not None and not has_drop and age < 120 and cache["v"] == live_v:
            if not app["refreshing"]:
                app["refreshing"] = True
                _t = asyncio.create_task(refresh_bg())
                app["bg_tasks"].add(_t)
                _t.add_done_callback(app["bg_tasks"].discard)
            return cache["data"]
        async with app["shared_lock"]:   # pehli baar / drop live / kuch badla: ek hi build, baaki us ka wait
            age = time.time() - cache["t"]
            if cache["data"] is None or age > 0.8:
                try:
                    await refresh_shared()
                except Exception as e:
                    # v47: DB ruk gaya to purana data (1 ghante tak) do — app khali / error na dikhaye
                    if not is_db_conn_error(e) or cache["data"] is None or age > 3600:
                        raise
                    db_note_fail(e)
                    logger.warning("shared: DB busy, purana data diya (%ds purana)", int(age))
            return cache["data"]

    async def get_me(uid, tg_user, shared):
        mc = app["me_cache"]
        hit = mc.get(uid)
        if hit and time.time() - hit[0] < 8:
            return hit[1]
        cur = shared["drops"]["current"]
        try:
            me = await build_me(ctx["db"], ctx, uid, tg_user, cur["no"] if cur else None)
        except Exception as e:
            # v47: DB ruk gaya to user ka aakhri data (1 ghante tak) — warna error
            if not is_db_conn_error(e) or not hit or time.time() - hit[0] > 3600:
                raise
            db_note_fail(e)
            return hit[1]
        if len(mc) > 5000:
            mc.clear()
        mc[uid] = (time.time(), me)
        return me

    async def compute(uid, tg_user):
        shared = await get_shared()
        me = await get_me(uid, tg_user, shared)
        return shared, me

    def visible_notices(items: list, joined: str) -> list:
        """Naye user ko join se pehle ke purane notification mat dikhao (test wale bhi), aur 30 din se purane bhi nahi."""
        cut = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
        if joined:
            try:
                j = (datetime.fromisoformat(joined.replace("Z", "+00:00")) - timedelta(hours=1)).isoformat()
                cut = max(cut, j)
            except ValueError:
                pass
        out = [n for n in items if str(n.get("at") or "") >= cut[:19]]
        return out[:20]

    async def api_app(request):
        uid, tg_user, _body, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        if app["waiting"] >= 150:  # overload: jaldi "busy" bolo, DB pe load mat badhao
            return jerr("busy", 503)
        app["waiting"] += 1
        daily_spin = 0
        try:
            async with app["sem"]:
                dsh = (ctx.get("hooks") or {}).get("daily_spin")
                if dsh:
                    try:
                        daily_spin = int(await dsh(uid) or 0)
                    except Exception:
                        logger.exception("daily spin")
                (shared, me), adm_ = await asyncio.gather(compute(uid, tg_user), is_admin(uid))
                me["is_admin"] = adm_
                me["app_user"] = uid >= APP_UID_BASE
        except Exception as e:
            if is_db_conn_error(e):      # v47: DB se jawab nahi — "busy" (app khud dobara try karti hai)
                db_note_fail(e)
                logger.warning("api_app: DB busy (%s)", DB_HEALTH["last_err"])
                return web.json_response({"ok": False, "error": "busy", "code": "db"}, status=503,
                                         headers={"Cache-Control": "no-store", "Retry-After": "5"})
            logger.exception("api_app failed")
            return web.json_response({"ok": False, "error": "server error", "code": err_where(e)}, status=500,
                                     headers={"Cache-Control": "no-store"})
        finally:
            app["waiting"] -= 1
        pack = None
        try:
            if app["shared"].get("data") is shared:
                pack = app["shared"].get("pack")
                if pack is None:
                    pack = app["shared"]["pack"] = SharedPack(shared)
            if pack is not None and not pack.fits(uid):
                pack = None
        except Exception:
            logger.exception("shared pack")
            pack = None
        payload = {} if pack is not None else personalize(shared, uid)
        dv, fpv, ipv = (re.sub(r"[^a-zA-Z0-9]", "", str(_body.get("dev") or ""))[:64], clean_fp(_body.get("fp")),
                        client_ip(request))
        dvc = re.sub(r"[^a-f0-9]", "", str(_body.get("devc") or "").lower())[:24]     # v49: is phone ki purani pehchan (data clear se pehle wali)
        hooks_ = ctx.get("hooks") or {}

        # v30.1: ye sab alag-alag DB kaam ek saath chalte hain (pehle ek ke baad ek — app khulne me der lagti thi)
        async def _dev():
            if (dv or fpv) and app["dev_seen"].get(uid) != (dv, fpv, ipv):
                if len(app["dev_seen"]) > 20000:
                    app["dev_seen"].clear()
                app["dev_seen"][uid] = (dv, fpv, ipv)
                try:
                    await note_device(uid, dv, fpv, ipv)
                except Exception:
                    logger.exception("note device")
            if dvc and len(dvc) == 24 and dvc != dv and app["dev_seen"].get(("c", uid)) != dvc:
                app["dev_seen"][("c", uid)] = dvc
                try:
                    await note_device(uid, dvc)
                except Exception:
                    logger.exception("note device c")

        async def _seen():
            seen = hooks_.get("seen")
            if not seen:
                return 0
            try:
                return int(await seen(uid) or 0)
            except Exception:
                logger.exception("seen hook")
                return 0

        async def _paid():
            hook = hooks_.get("paid_stats")
            if not hook:
                return 0, 0
            try:
                return await hook()
            except Exception:
                logger.exception("paid_stats")
                return 0, 0

        _r1 = await asyncio.gather(_dev(), _seen(), _paid())
        comeback = _r1[1]
        paid_p, paid_n = _r1[2]
        payload.update(
            ok=True, server_ms=int(time.time() * 1000), me=me,
            links={k: (v or "") for k, v in (ctx.get("links") or {}).items()},
            paid={"total_p": paid_p, "count": paid_n},
            v=(ctx.get("live") or {}).get("v", 0),
            notice=(ctx.get("notice") or {}).get("text", ""),
            status=dict(ctx.get("status") or {}),
            reward_cfg=ctx.get("reward_cfg") or {},
            notices=visible_notices(list(ctx.get("notices") or []), me.get("joined") or ""),
            mis_cfg=ctx.get("mis_cfg") or {},
            levels=ctx.get("levels") or [],
            chgoal=dict(ctx.get("chgoal") or {}),
            rm_wx=_rm_obf(ctx.get("rm_words") or {}),      # 🎮 game ke words chhupa kar (JSON me seedhe na dikhen)
            ads_cfg=dict(ctx.get("ads_cfg") or {}),
        )
        if comeback and isinstance(me, dict):
            me["comeback_spins"] = comeback      # 'wapas aao' bonus abhi mila (app ek hi baar dikhata hai)
        _utp = hooks_.get("utsav_pub")          # v0: 🎉 tyohaar event + 📰 posters (sabke liye ek cache — DB nahi)
        if _utp:
            try:
                payload["utsav"] = _utp(me if isinstance(me, dict) else {})
            except Exception:
                logger.exception("utsav pub")

        async def _hook(key, name):
            h = hooks_.get(name)
            if h:
                try:
                    v = h()
                    if asyncio.iscoroutine(v):
                        v = await v
                    payload[key] = v
                except Exception:
                    logger.exception("hook %s", name)

        async def _appx():
            if uid >= APP_UID_BASE and ctx["db"]:
                try:
                    await app_extras(uid, me, payload)
                except Exception:
                    logger.exception("app_extras")

        async def _extras():
            # inbox / ad count / withdraw rule: 30 sec yaad rakho (bheed me DB par load kam) — kuch badle to turant hat jata hai
            if not ctx["db"]:
                return None
            xc = app["extra_cache"].get(uid)
            if xc and time.time() - xc[0] < 30:
                return xc[1]
            ex = {}

            async def _inb():
                ex["items"] = await inbox_items(uid)

            async def _adr():
                ar = ctx["db"].get("ad_rewards")
                if ar is not None:
                    adoc = await ar.find_one({"_id": f"{uid}:{ist_day()}"}) or {}
                    ex["ad_n"], ex["ad_last"] = int(adoc.get("n") or 0), float(adoc.get("last") or 0)

            async def _wdg():
                wdi = hooks_.get("wd_info")
                if wdi:
                    ex["wdg"] = await wdi(uid)
            try:
                for r_ in await asyncio.gather(_inb(), _adr(), _wdg(), return_exceptions=True):
                    if isinstance(r_, Exception):
                        logger.error("inbox/ad/wd info: %r", r_)
            except Exception:
                logger.exception("inbox/ad/wd info")
            if len(app["extra_cache"]) > 20000:
                app["extra_cache"].clear()
            app["extra_cache"][uid] = (time.time(), ex)
            return ex

        _r2 = await asyncio.gather(_hook("boost", "boost"), _hook("recent_paid", "recent_paid"), _appx(), _extras())
        ex = _r2[3]
        if ex is not None:
            await inbox_merge(uid, payload, ex.get("items") or [])
            if "ad_n" in ex:
                last = ex.get("ad_last") or 0
                me["ad"] = {"n": ex["ad_n"], "max": AD_DAILY, "spins": AD_SPINS,
                            "wait": max(0, int(AD_GAP - (time.time() - last))) if last else 0}
            if ex.get("wdg"):
                me["wdg"] = ex["wdg"]
        if daily_spin:
            payload["daily_spin"] = daily_spin
        # v88: app khulte hi jo 3 chhote request alag jaate the (squad, khazana, post mile) — ab isi ek jawab me (Koyeb par kam request)
        wl = _body.get("with") if isinstance(_body, dict) else None
        if isinstance(wl, list) and wl:
            acts = ctx.get("actions") or {}
            bundle = {"squad": (uid, "me", "", "", -1), "quest": (uid, False), "post_mile": (uid,), "post_feed": (uid, "new", 0)}
            names = [n for n in dict.fromkeys(str(x)[:12] for x in wl[:6]) if n in bundle and acts.get(n)]

            async def _one(n):
                try:
                    return n, {"ok": True, **(await acts[n](*bundle[n]))}
                except Exception:
                    logger.exception("bundle %s", n)
                    return n, None
            if names:
                payload["_with"] = {n: v for n, v in await asyncio.gather(*[_one(n) for n in names]) if v is not None}
        if pack is not None:
            gz = "gzip" in request.headers.get("Accept-Encoding", "")
            h = {"Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", "Vary": "Accept-Encoding"}
            if gz:
                h["Content-Encoding"] = "gzip"
            return web.Response(body=pack.body(payload, gz), headers=h)
        resp = web.json_response(payload, headers={"Cache-Control": "no-store"})
        resp.enable_compression()   # JSON gzip — mobile data kam, load tez
        return resp

    def drop_no(body):
        try:
            return int(body.get("drop"))
        except (TypeError, ValueError):
            return None

    async def action(request, name, build_args):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        fn = ctx.get("actions", {}).get(name)
        if not fn:
            return jerr("starting", 503)
        args = build_args(uid, body)
        if args is None:
            return jerr("bad request", 400)
        res = await fn(*args)
        _invalidate(uid)
        if name in ("claim", "addone", "entercode"):   # sirf wahi actions jinse sabko dikhne wala data badalta hai
            app["shared"]["t"] = 0.0
        return web.json_response({"ok": True, **res}, headers={"Cache-Control": "no-store"})

    async def api_claim(request):
        if ctx["public"].get("drop_app_only"):
            try:
                b0 = await request.json()
            except Exception:
                b0 = {}
            if not (isinstance(b0, dict) and b0.get("token")):      # Telegram Mini App = sirf countdown, claim app me
                return web.json_response({"ok": True, "status": "app_only"}, headers={"Cache-Control": "no-store"})
        return await action(request, "claim", lambda uid, b: None if drop_no(b) is None else (uid, drop_no(b)))

    async def api_daily(request):
        return await action(request, "daily", lambda uid, b: (uid,))

    async def api_remind(request):
        return await action(request, "remind", lambda uid, b: None if drop_no(b) is None else (uid, drop_no(b)))

    async def api_redeem(request):
        return await action(request, "redeem", lambda uid, b: (uid, str(b.get("reward", ""))[:80]) if b.get("reward") else None)

    async def api_invite(request):
        resolved = None
        try:
            b0 = await request.json()
            tu = verify_token(app_secret, str((b0 or {}).get("token") or "")) if isinstance(b0, dict) else None
            raw = re.sub(r"\D", "", str((b0 or {}).get("code", "")))[:15] if isinstance(b0, dict) else ""
            if tu and len(raw) == 6 and ctx["db"] and ctx["db"].get("app_accounts") is not None \
                    and app["invite_limiter"].allow(tu["id"]):
                acc = await ctx["db"]["app_accounts"].find_one({"refcode": raw}, {"_id": 1})
                if acc:
                    resolved = str(acc["_id"])
        except Exception:
            resolved = None
        return await action(
            request, "invite",
            lambda uid, b: (uid, (resolved or str(b.get("code", "")))[:24], bool(b.get("preview"))) if b.get("code") else None,
        )

    async def api_wdunlock(request):
        """v49: ₹40 bhej kar UTR — Asad ke paas approve ke liye jata hai."""
        return await action(request, "wdunlock",
                            lambda uid, b: (uid, str(b.get("utr") or "")[:40]) if b.get("utr") else None)

    async def api_withdraw(request):
        def build(uid, b):
            method = str(b.get("method", ""))
            if method not in ("upi", "bank", "mobile", "gplay"):
                return None
            return (uid, method, str(b.get("detail", ""))[:90], str(b.get("name", ""))[:60], bool(b.get("starter")))

        return await action(request, "withdraw", build)

    async def api_ai_chat(request):
        """v16.7: AI Madad — app ke baare me sawal, chhota jawab. Roz ki limit + free AI services ka fallback."""
        uid, _u, body, err = await authed(request, app["ai_limiter"])
        if err:
            return err
        nc = {"Cache-Control": "no-store"}
        if not ai.enabled:
            return web.json_response({"ok": True, "status": "off"}, headers=nc)
        q = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", " ", str(body.get("q") or "")).strip()[:300]
        if len(q) < 2:
            return jerr("bad request", 400)
        lang = "hi" if body.get("lang") == "hi" else "en"
        hist = []
        for h in (body.get("hist") or [])[-4:] if isinstance(body.get("hist"), list) else []:
            if isinstance(h, dict) and h.get("t"):
                hist.append({"r": "a" if h.get("r") == "a" else "u", "t": str(h["t"])[:400]})
        day = datetime.now(IST).strftime("%Y%m%d")
        col = ctx["db"].get("ai_usage")
        n = 0
        try:
            if col is not None:
                doc = await col.find_one_and_update(
                    {"_id": f"{uid}:{day}"}, {"$inc": {"n": 1}, "$setOnInsert": {"at": datetime.now(timezone.utc)}},
                    upsert=True, return_document=ReturnDocument.AFTER)
                n = int((doc or {}).get("n", 1))
            else:
                raise RuntimeError("no col")
        except Exception:
            mem = app["ai_mem"]
            if len(mem) > 50000:
                mem.clear()
            k = f"{uid}:{day}"
            mem[k] = n = mem.get(k, 0) + 1
            col = None
        if n > ai.daily_limit:
            return web.json_response({"ok": True, "status": "limit", "left": 0}, headers=nc)
        inf = app["ai_info"]
        if time.time() - inf["t"] > 300 and ctx["db"].get("config") is not None:
            try:
                d = await ctx["db"]["config"].find_one({"_id": "ai_info"})
                inf["text"] = str((d or {}).get("text") or "")
            except Exception:
                pass
            inf["t"] = time.time()
        system = ai_help.build_system(ctx.get("public") or {}, lang, inf["text"])
        ans, prov = await ai.ask(system, q, lang, hist)
        if not ans:       # sab services busy -> ye sawal ginti me nahi
            try:
                if col is not None:
                    await col.update_one({"_id": f"{uid}:{day}"}, {"$inc": {"n": -1}})
                else:
                    app["ai_mem"][f"{uid}:{day}"] -= 1
            except Exception:
                pass
            return web.json_response({"ok": True, "status": "busy", "left": max(0, ai.daily_limit - n + 1)}, headers=nc)
        return web.json_response({"ok": True, "status": "ok", "a": ans, "left": max(0, ai.daily_limit - n)}, headers=nc)

    async def api_settings(request):
        return await action(request, "settings", lambda uid, b: (uid, bool(b.get("streak_remind"))))

    async def api_spin(request):
        return await action(request, "spin", lambda uid, b: (uid,))

    async def api_ad_open(request):
        return await action(request, "adopen", lambda uid, b: (uid, str(b.get("ad", ""))[:24]) if b.get("ad") else None)

    async def api_ad_done(request):
        return await action(
            request, "addone",
            lambda uid, b: (uid, str(b.get("ad", ""))[:24], str(b.get("code", ""))[:60]) if b.get("ad") else None,
        )

    async def api_entercode(request):
        def build(uid, b):
            return (uid, str(b.get("code") or "")[:100])
        return await action(request, "entercode", build)

    async def api_weekly(request):
        return await action(request, "weekly", lambda uid, b: (uid,))

    async def api_buyticket(request):
        return await action(request, "buyticket", lambda uid, b: (uid,))

    async def api_lvclaim(request):
        def build(uid, b):
            try:
                return (uid, int(b.get("idx")))
            except (TypeError, ValueError):
                return None
        return await action(request, "lvclaim", build)

    async def api_mis_share(request):
        return await action(request, "mis_share", lambda uid, b: (uid,))

    async def api_mis_claim(request):
        return await action(request, "mis_claim", lambda uid, b: (uid,))

    async def icon_asset(request):
        # Saare icons static/icons.json me base64 (ek hi text file) — alag image upload ki zaroorat nahi
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_]+\.webp", name):
            return web.Response(status=404)
        data = ICONS.get(name[:-5])
        if data is None:
            return web.Response(status=404)
        return web.Response(body=data, content_type="image/webp",
                            headers={"Cache-Control": "public, max-age=2592000, immutable"})

    async def api_wdcheck(request):
        return await action(request, "wdcheck", lambda uid, b: (uid,))

    # v82: 🎡 spin x2 — ASB Links chhota link (sirf captcha). Inam app me (login wala) milta hai, link ka aakhri page sirf "pahunch gaye" likhta hai.
    def _spin_n(uid, b):
        try:
            n = int(b.get("n"))
        except (TypeError, ValueError):
            return None
        return (uid, n) if 0 < n < 10_000_000 else None

    async def api_sl2x_start(request):
        return await action(request, "sl2x_start", _spin_n)

    async def api_sl2x_claim(request):
        return await action(request, "sl2x_claim", _spin_n)

    async def sl2x_done_page(request):
        sec = request.match_info.get("sec", "")
        try:        # v118: dost wala Free Recharge link (ASB Links ke baad yahan aata hai) → giveaway page
            _c = freerecharge.share_code(sec)
        except Exception:
            _c = ""
        if _c:
            raise web.HTTPFound("/freerecharge-" + _c, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})
        try:        # v110: /sl/<sec> Free Recharge ki shortlink ka bhi aakhri page hai
            if await freerecharge.owns_sec(sec):
                return await fr_sl_page(request)
        except web.HTTPException:
            raise
        except Exception:
            logger.exception("fr owns_sec")
        fn = ctx.get("hooks", {}).get("sl2x_arrive")
        try:
            r = await fn(sec) if fn else {"status": "bad"}
        except Exception:
            logger.exception("sl2x arrive")
            r = {"status": "bad"}
        st = r.get("status")
        back = htmllib.escape(str(ctx["public"].get("miniapp_link") or ctx["public"].get("bot_link") or "/"))
        msg = {"ok": ("✅", "Ho gaya!", "Ab ASB Rewards app me wapas jao — inam apne aap double ho jayega."),
               "done": ("🎉", "Inam mil chuka hai", "Ye link pehle hi poora ho chuka hai."),
               "fast": ("⏳", "Thoda jaldi aa gaye", "Link ka har page poora karo, phir dobara aao.")}.get(st, ("⚠️", "Link purana hai", "App me spin ke baad naya x2 link lo."))
        body = ('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<meta name="robots" content="noindex"><title>ASB Rewards x2</title><style>'
                'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(120% 70% at 50% 0,#3b1d8f,#0d0a24 70%);color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center}'
                '.c{padding:28px 22px;max-width:340px;animation:u .6s cubic-bezier(.34,1.56,.64,1)}@keyframes u{from{opacity:0;transform:translateY(30px) scale(.9)}}'
                '.i{font-size:64px;animation:p 1.4s ease-in-out infinite}@keyframes p{50%{transform:scale(1.12)}}h1{margin:8px 0 4px;font-size:1.5rem}p{color:#cfc8f5;margin:0 0 20px}'
                'a{display:inline-block;padding:14px 26px;border-radius:99px;background:linear-gradient(135deg,#ffc83d,#ff9f1c);color:#2a1400;font-weight:800;text-decoration:none}'
                '@media (prefers-reduced-motion:reduce){.c,.i{animation:none}}</style></head><body><div class="c">'
                f'<div class="i">{msg[0]}</div><h1>{msg[1]}</h1><p>{msg[2]}</p><a href="{back}">ASB Rewards kholo</a></div></body></html>')
        return web.Response(text=body, content_type="text/html", headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer"})


    # ------------------------------------------------ app login: signup / login
    async def ensure_user_doc(uid: int, name: str, ref_by=None):
        now = datetime.now(timezone.utc)
        first = {"joined_at": now, "verified_at": now, "wrong_count": 0, "locked_until": None,
                 "ref_count": 0, "bonus_tickets": 0, "streak": 0, "balance_p": 0,
                 "earned_p": 0, "withdrawn_p": 0}
        if ref_by:
            first.update({"ref_by": ref_by, "ref_via": "signup", "ref_at": now})
        res = await ctx["db"]["users"].update_one(
            {"_id": uid},
            {"$set": {"name": name, "last_seen": now, "nudge_n": 0, "junk": False, "app_user": True,
                      "verified": True},
             "$setOnInsert": first},
            upsert=True,
        )
        if res.upserted_id is not None:       # v14.4: website / app (Google, email) wale naye user bhi log channel me
            hk = (ctx.get("hooks") or {}).get("new_user_log")
            if hk:
                try:
                    hk(uid, name, "", "🌐 Website")
                except Exception:
                    logger.exception("new_user_log")

    async def new_refcode():
        """6 akshar ka numeric refer code (Telegram ID se alag range: 100000-999999)."""
        for _ in range(12):
            code = str(secrets.randbelow(900000) + 100000)
            if not await ctx["db"]["app_accounts"].find_one({"refcode": code}, {"_id": 1}):
                return code
        return None

    async def get_refcode(uid: int) -> str:
        accounts = ctx["db"]["app_accounts"]
        acc = await accounts.find_one({"_id": uid}, {"refcode": 1})
        if acc and acc.get("refcode"):
            return acc["refcode"]
        for _ in range(5):
            code = await new_refcode()
            if not code:
                break
            try:
                await accounts.update_one({"_id": uid, "refcode": {"$exists": False}}, {"$set": {"refcode": code}})
            except DuplicateKeyError:
                continue
            acc = await accounts.find_one({"_id": uid}, {"refcode": 1})
            if acc and acc.get("refcode"):
                return acc["refcode"]
        return str(uid)

    async def resolve_ref(code: str):
        """App refer code (6 ank) ya Telegram ID -> referrer ki uid (valid + banned nahi), warna None."""
        code = re.sub(r"\D", "", str(code or ""))[:15]
        if not code:
            return None
        acc = await ctx["db"]["app_accounts"].find_one({"refcode": code}, {"_id": 1}) if len(code) == 6 else None
        ref = int(acc["_id"]) if acc else int(code)
        ru = await ctx["db"]["users"].find_one({"_id": ref}, {"banned": 1})
        if not ru or ru.get("banned"):
            return None
        return ref

    def auth_resp(uid: int, name: str, admin: bool, role: str = "user") -> web.Response:
        return web.json_response(
            {"ok": True, "token": make_token(app_secret, uid, name, admin, role), "uid": uid, "name": name,
             "admin": admin, "role": role},
            headers={"Cache-Control": "no-store"},
        )

    def auth_ok(uid: int, name: str, email: str, role: str = "user") -> web.Response:
        admin = role == "user" and email in (ctx.get("admin_emails") or set())
        return auth_resp(uid, name, admin, role)

    async def read_auth_body(request):
        if not ctx["db"] or ctx["db"].get("app_accounts") is None:
            return None, jerr("server start ho raha hai, thodi der baad try karein", 503)
        if not app["auth_limiter"].allow(client_ip(request)):
            return None, jerr("bahut zyada try — 1 minute ruk kar dobara karein", 429)
        try:
            body = await request.json()
        except Exception:
            return None, jerr("bad request", 400)
        if not isinstance(body, dict):
            return None, jerr("bad request", 400)
        return body, None

    async def api_signup(request):
        body, err = await read_auth_body(request)
        if err:
            return err
        email, pw = norm_email(body.get("email")), str(body.get("password") or "")
        name, device = clean_name(body.get("name")), re.sub(r"[^a-zA-Z0-9]", "", str(body.get("device") or ""))[:64]
        fp = clean_fp(body.get("fp"))
        if not EMAIL_RE.match(email):
            return jerr("email sahi nahi hai", 400)
        if len(pw) < 6 or len(pw) > 128:
            return jerr("password kam se kam 6 akshar ka rakhein", 400)
        role = "publisher" if str(body.get("role") or "") == "publisher" else "user"
        company = clean_name(body.get("company")) if role == "publisher" else ""
        if role == "publisher":
            if len(company) < 2:
                return jerr("company / brand ka naam likhein", 400)
            name = name or company
        if not name:
            return jerr("apna naam likhein", 400)
        ip, now = client_ip(request), time.time()
        recent = [t for t in app["signup_day"].get(ip, []) if now - t < 86400]
        if len(recent) >= 20:
            return jerr("is network se aaj bahut account ban chuke hain, kal try karein", 429)
        if len(app["signup_day"]) > 5000:
            app["signup_day"].clear()
        accounts = ctx["db"]["app_accounts"]
        if await accounts.find_one({"email": email}, {"_id": 1}):
            return jerr("is email se account pehle se hai — login karein", 409)
        if device and await accounts.find_one({"device": device}, {"_id": 1}):
            return jerr("is phone par account pehle se hai — login karein", 409)
        ref_by = None
        refcode_in = re.sub(r"\D", "", str(body.get("refcode") or ""))[:15]
        if refcode_in and role == "user":
            ref_by = await resolve_ref(refcode_in)
            if not ref_by:
                return jerr("refer code galat hai — sahi code daalein ya khali chhod dein", 400)
        async with app["auth_sem"]:
            pw_hash = await asyncio.get_running_loop().run_in_executor(None, hash_password, pw)
        seq = await accounts.find_one_and_update(
            {"_id": "seq"}, {"$inc": {"n": 1}}, upsert=True, return_document=ReturnDocument.AFTER)
        uid = APP_UID_BASE + int(seq["n"])
        acc_doc = {"_id": uid, "email": email, "pw": pw_hash, "name": name,
                   "device": device, "fp": fp, "ip": ip, "created": datetime.now(timezone.utc)}
        if body.get("agree"):
            acc_doc["terms_at"] = datetime.now(timezone.utc)      # Terms + 18+ par tick kiya
        acc_doc["role"] = role
        if role == "publisher":
            acc_doc["company"] = company
        code = await new_refcode() if role == "user" else None
        if code:
            acc_doc["refcode"] = code
        try:
            await accounts.insert_one(dict(acc_doc))
        except DuplicateKeyError:
            if await accounts.find_one({"email": email}, {"_id": 1}):
                return jerr("is email se account pehle se hai — login karein", 409)
            acc_doc.pop("refcode", None)
            if role == "user":
                nc = await new_refcode()
                if nc:
                    acc_doc["refcode"] = nc
            try:
                await accounts.insert_one(dict(acc_doc))
            except DuplicateKeyError:
                return jerr("thodi der baad dobara try karein", 503)
        recent.append(now)
        app["signup_day"][ip] = recent
        if role == "publisher":
            return auth_ok(uid, name, email, role)
        await after_signup(uid, name, ref_by, device, fp, ip)
        return auth_ok(uid, name, email, role)

    async def after_signup(uid: int, name: str, ref_by, device: str, fp: str, ip: str):
        try:
            await ensure_user_doc(uid, name, ref_by)
            await note_device(uid, device, fp, ip)
        except Exception:
            logger.exception("signup user doc")      # login par dobara ban jayega
        hj = (ctx.get("hooks") or {}).get("ref_joined")
        if ref_by and hj:
            try:
                tk = asyncio.ensure_future(hj(int(ref_by), uid, name))
                app["bg_tasks"].add(tk)
                tk.add_done_callback(app["bg_tasks"].discard)
            except Exception:
                logger.exception("ref joined notify")
        try:
            inbox = ctx["db"].get("inbox")
            if inbox is not None:
                need = int(ctx["public"].get("ref_tasks") or 0)
                msg = "🎉 ASB Rewards me swagat hai, %s! Roz Daily Bonus lo, Tasks karo aur points collect karo 🎁" % name
                if ref_by and need:
                    msg += ("\n\n👥 Aapko dost ne bulaya hai! Bas %s karo — aapko +%s pts bonus aur dost ka refer pakka."
                            % (ctx["public"].get("ref_rule") or "1 giveaway entry + 1 task", ctx["public"].get("ref_friend_bonus") or 100))
                    if ctx["public"].get("google_client_id"):
                        msg += "\n🔐 Aur ek baar Profile me 'Google se jodo' dabao — fake account rokne ke liye zaroori hai."
                await inbox.insert_one({"uid": uid, "text": msg, "at": datetime.now(timezone.utc)})
        except Exception:
            logger.exception("welcome inbox")

    async def note_device(uid: int, device: str = "", fp: str = "", ip: str = ""):
        """Kis phone / network se account chala — fake refer (apne hi phone se naya account) pakadne ke liye.
        Har list me sirf aakhri 10 — DB chhota rahe."""
        users_c = ctx["db"]["users"]
        for field, val in (("devs", device), ("fps", fp), ("ips", ip)):
            if val:
                await users_c.update_one({"_id": uid, field: {"$ne": val}},
                                         {"$push": {field: {"$each": [val], "$slice": -10}}})
        if device:
            dl = ctx["db"].get("dev_links")
            if dl is not None:      # v49: phone -> accounts ka pakka itihaas (users.devs sirf aakhri 10 rakhta hai)
                try:
                    await dl.update_one({"_id": device}, {"$addToSet": {"uids": uid}, "$set": {"last": datetime.now(timezone.utc)},
                                                          "$setOnInsert": {"at": datetime.now(timezone.utc)}}, upsert=True)
                except Exception:
                    logger.exception("dev_links")
            try:
                await phone_mark(uid, device)
            except Exception:
                logger.exception("phone mark")

    async def phone_mark(uid: int, device: str):
        """v44: ek phone (ek install / ek browser) = ek account. Is phone par jitne account chale, unme sabse
        PURANA (pehle bana) asli maana jata hai; baaki sab par dup_of = purane ki ID. Kisi ko ban nahi karte —
        bas doosre account ke refer nahi ginte aur use / admin ko bata diya jata hai."""
        users_c = ctx["db"]["users"]
        rows = [d async for d in users_c.find({"devs": device},
                                              {"name": 1, "joined_at": 1, "dup_of": 1, "dup_dev": 1, "dup_ok": 1}).limit(12)]
        if len(rows) < 2:
            return

        def _k(d):
            j = d.get("joined_at")
            j = j.replace(tzinfo=None) if isinstance(j, datetime) else datetime(2100, 1, 1)
            return (j, int(d["_id"]))

        rows.sort(key=_k)
        main = rows[0]
        now = datetime.now(timezone.utc)
        if main.get("dup_of") and main.get("dup_dev") == device:      # pehle doosra mana tha — ab pata chala ye sabse purana hai
            await users_c.update_one({"_id": main["_id"]}, {"$unset": {"dup_of": "", "dup_dev": "", "dup_name": "", "dup_at": ""}})
            _invalidate(int(main["_id"]))
        hook = (ctx.get("hooks") or {}).get("phone_dup")
        for d in rows[1:]:
            if d.get("dup_of") == main["_id"] or d.get("dup_ok"):      # dup_ok = admin ne /dupok se chhoda
                continue
            if d.get("dup_of") and d.get("dup_dev") != device:      # kisi aur phone par pehle se doosra mana gaya — wahi rehne do
                continue
            await users_c.update_one({"_id": d["_id"]}, {"$set": {"dup_of": main["_id"], "dup_dev": device,
                                                                   "dup_name": (main.get("name") or "")[:40], "dup_at": now}})
            _invalidate(int(d["_id"]))
            if hook:
                tk = asyncio.create_task(hook(int(d["_id"]), int(main["_id"]), main.get("name") or ""))
                app["bg_tasks"].add(tk)
                tk.add_done_callback(app["bg_tasks"].discard)

    async def api_login(request):
        body, err = await read_auth_body(request)
        if err:
            return err
        email, pw = norm_email(body.get("email")), str(body.get("password") or "")
        if not email or not pw or len(pw) > 128:
            return jerr("email aur password likhein", 400)
        if not app["login_email_limiter"].allow(email):
            return jerr("is email par bahut try — 1 minute ruk kar dobara karein", 429)
        acc = await ctx["db"]["app_accounts"].find_one({"email": email})
        async with app["auth_sem"]:
            ok = await asyncio.get_running_loop().run_in_executor(
                None, check_password, pw, (acc or {}).get("pw") or "pbkdf2$00$00")
        if acc and not acc.get("pw"):
            return jerr("Ye account Google se bana hai — 'Google se continue' dabao", 401)
        if not acc or not ok:
            return jerr("email ya password galat hai", 401)
        if pw_needs_rehash(acc.get("pw")):
            try:
                async with app["auth_sem"]:
                    nh = await asyncio.get_running_loop().run_in_executor(None, hash_password, pw)
                await ctx["db"]["app_accounts"].update_one({"_id": acc["_id"], "pw": acc.get("pw")}, {"$set": {"pw": nh}})
            except Exception:
                logger.warning("pw rehash fail", exc_info=True)
        have = acc.get("role") or "user"
        want = "publisher" if str(body.get("role") or "") == "publisher" else "user"
        if have != want:
            return jerr("Ye Publisher account hai — Publisher login se aao" if have == "publisher"
                        else "Ye User account hai — User login se aao", 403)
        if have == "user":
            try:
                await ensure_user_doc(int(acc["_id"]), acc.get("name") or "")
                await note_device(int(acc["_id"]), re.sub(r"[^a-zA-Z0-9]", "", str(body.get("device") or ""))[:64],
                                  clean_fp(body.get("fp")), client_ip(request))
            except Exception:
                logger.exception("login user doc")
        return auth_ok(int(acc["_id"]), acc.get("name") or "", email, have)

    # ------------------------------------------------ 🔐 Google login (asli email — fake account kam)
    # v59: Google ka ID token ab site ke andar hi jaancha jaata hai (Google ki public keys, cache me) — har login par
    # Google ke "tokeninfo" address ko call nahi (Google use bhari bheed ke liye theek nahi maanta). aud / iss / exp / email jaanch wahi.
    _gkeys = {"keys": {}, "exp": 0.0, "forced": 0.0}

    async def _google_keys(force: bool = False) -> dict:
        if _gkeys["keys"] and time.time() < _gkeys["exp"]:
            if not force or time.time() - _gkeys["forced"] < 300:      # nayi key ke liye taaza fetch 5 min me ek hi baar
                return _gkeys["keys"]
            _gkeys["forced"] = time.time()
        try:
            import aiohttp as _aiohttp
            if push_http["session"] is None or push_http["session"].closed:
                push_http["session"] = _aiohttp.ClientSession(timeout=_aiohttp.ClientTimeout(total=15))
            async with push_http["session"].get("https://www.googleapis.com/oauth2/v3/certs") as r:
                if r.status != 200:
                    return _gkeys["keys"]
                d = await r.json(content_type=None)
                m = re.search(r"max-age=(\d+)", r.headers.get("Cache-Control", ""))
                ttl = min(max(int(m.group(1)) if m else 3600, 600), 86400)
            keys = {}
            for k in d.get("keys") or []:
                if k.get("kty") == "RSA" and k.get("kid") and k.get("n") and k.get("e"):
                    keys[str(k["kid"])] = k
            if keys:
                _gkeys.update(keys=keys, exp=time.time() + ttl)
        except Exception:
            logger.exception("google certs")
        return _gkeys["keys"]

    def _b64u(x: str) -> bytes:
        return base64.urlsafe_b64decode(x + "=" * (-len(x) % 4))

    def _rs256_ok(jwk: dict, signed: bytes, sig: bytes) -> bool:
        try:
            from cryptography.hazmat.primitives import hashes
            from cryptography.hazmat.primitives.asymmetric import padding, rsa
            n = int.from_bytes(_b64u(jwk["n"]), "big"); e = int.from_bytes(_b64u(jwk["e"]), "big")
            rsa.RSAPublicNumbers(e, n).public_key().verify(sig, signed, padding.PKCS1v15(), hashes.SHA256())
            return True
        except Exception:
            return False

    async def google_verify(cred: str):
        """Google ka ID token site ke andar hi check karo (RS256 sign + aud/iss/exp). Sahi ho to {sub, email, name}, warna None."""
        cid = str(ctx["public"].get("google_client_id") or "")
        if not cid or not cred or len(cred) > 4096 or cred.count(".") != 2:
            return None
        try:
            h64, p64, s64 = cred.split(".")
            hd = json.loads(_b64u(h64)); d = json.loads(_b64u(p64)); sig = _b64u(s64)
        except Exception:
            return None
        if hd.get("alg") != "RS256" or not hd.get("kid"):
            return None
        keys = await _google_keys()
        jwk = keys.get(str(hd["kid"]))
        if jwk is None:                                      # Google ne nayi key lagayi ho to ek baar taaza lo
            jwk = (await _google_keys(force=True)).get(str(hd["kid"]))
        if jwk is None or not _rs256_ok(jwk, (h64 + "." + p64).encode(), sig):
            return None
        if str(d.get("aud")) != cid or d.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
            return None
        try:
            if int(d.get("exp", 0)) < time.time() - 60:
                return None
        except (TypeError, ValueError):
            return None
        if str(d.get("email_verified")).lower() != "true" or not d.get("sub") or not d.get("email"):
            return None
        return {"sub": str(d["sub"]), "email": norm_email(d["email"]),
                "name": clean_name(d.get("name") or d.get("given_name") or "") or "Dost"}
    app["google_verify"] = google_verify          # tests isse badal sakte hain

    async def api_google(request):
        body, err = await read_auth_body(request)
        if err:
            return err
        g = await app["google_verify"](str(body.get("credential") or ""))
        if not g:
            return jerr("Google login nahi hua — dobara try karo", 401)
        accounts = ctx["db"]["app_accounts"]
        device = re.sub(r"[^a-zA-Z0-9]", "", str(body.get("device") or ""))[:64]
        fp, ip = clean_fp(body.get("fp")), client_ip(request)
        acc = await accounts.find_one({"google_sub": g["sub"]})
        if acc and acc.get("tg") and int(acc["_id"]) < APP_UID_BASE:     # v12: Telegram account jisse Google juda hai
            uid = int(acc["_id"])
            u = await ctx["db"]["users"].find_one({"_id": uid}, {"name": 1, "banned": 1}) or {}
            if u.get("banned"):
                return jerr("account restricted", 403)
            return auth_ok(uid, clean_name(u.get("name")) or acc.get("name") or g["name"], g["email"], "user")
        if not acc and body.get("existing_only"):
            return jerr("Ye Google abhi kisi ASB account se juda nahi — pehle 'Telegram se login' karo, phir Google jodo", 404)
        if not acc:
            acc = await accounts.find_one({"email": g["email"]})
            if acc:
                if (acc.get("role") or "user") != "user":
                    return jerr("Ye email Publisher account ki hai — Publisher login se aao", 403)
                if acc.get("google_sub") and acc["google_sub"] != g["sub"]:
                    return jerr("Ye email kisi aur Google account se judi hai", 409)
                await accounts.update_one({"_id": acc["_id"]}, {"$set": {"google_sub": g["sub"], "gmail": g["email"]}})
        if acc:
            uid = int(acc["_id"])
            try:
                await ensure_user_doc(uid, acc.get("name") or g["name"])
                await note_device(uid, device, fp, ip)
            except Exception:
                logger.exception("google login user doc")
            await ref_recheck(uid)
            return auth_ok(uid, acc.get("name") or g["name"], g["email"], "user")
        # naya account (Google se)
        now = time.time()
        recent = [t for t in app["signup_day"].get(ip, []) if now - t < 86400]
        if len(recent) >= 20:
            return jerr("is network se aaj bahut account ban chuke hain, kal try karein", 429)
        if device and await accounts.find_one({"device": device}, {"_id": 1}):
            return jerr("Is phone par pehle se account hai — usme login karo, phir Profile me 'Google se jodo' dabao", 409)
        ref_by = None
        refcode_in = re.sub(r"\D", "", str(body.get("refcode") or ""))[:15]
        if refcode_in:
            ref_by = await resolve_ref(refcode_in)          # galat code = bina refer ke (login mat roko)
        seq = await accounts.find_one_and_update(
            {"_id": "seq"}, {"$inc": {"n": 1}}, upsert=True, return_document=ReturnDocument.AFTER)
        uid = APP_UID_BASE + int(seq["n"])
        acc_doc = {"_id": uid, "email": g["email"], "pw": "", "name": g["name"], "google_sub": g["sub"], "gmail": g["email"],
                   "device": device, "fp": fp, "ip": ip, "role": "user", "created": datetime.now(timezone.utc)}
        if body.get("agree"):
            acc_doc["terms_at"] = datetime.now(timezone.utc)
        code = await new_refcode()
        if code:
            acc_doc["refcode"] = code
        try:
            await accounts.insert_one(dict(acc_doc))
        except DuplicateKeyError:
            return jerr("thodi der baad dobara try karo", 503)
        recent.append(now)
        app["signup_day"][ip] = recent
        await after_signup(uid, g["name"], ref_by, device, fp, ip)
        return auth_ok(uid, g["name"], g["email"], "user")

    async def api_google_link(request):
        """Pehle se bana (email wala) account + Google jodo — refer aur withdraw ke liye zaroori."""
        uid, _tg, body, err = await authed(request, app["auth_limiter"])
        if err:
            return err
        g = await app["google_verify"](str(body.get("credential") or ""))
        if not g:
            return jerr("Google se jod nahi paya — dobara try karo", 401)
        accounts = ctx["db"]["app_accounts"]
        other = await accounts.find_one({"google_sub": g["sub"], "_id": {"$ne": uid}}, {"_id": 1})
        if other:
            return jerr("Ye Google account pehle se dusre ASB account se juda hai", 409)
        if uid < APP_UID_BASE:          # v12: Telegram account + Google — website par agli baar Google se seedha login
            u = await ctx["db"]["users"].find_one({"_id": uid}, {"name": 1}) or {}
            try:      # email unique index hai — Telegram wale doc me nakli (kabhi login na hone wala) email "tg:<id>"
                await accounts.update_one({"_id": uid}, {"$set": {"google_sub": g["sub"], "gmail": g["email"], "role": "user", "tg": True},
                                                         "$setOnInsert": {"email": f"tg:{uid}", "pw": "", "name": clean_name(u.get("name")) or g["name"],
                                                                          "created": datetime.now(timezone.utc)}}, upsert=True)
            except DuplicateKeyError:
                return jerr("Ye Google account pehle se dusre ASB account se juda hai", 409)
            return web.json_response({"ok": True, "gmail": g["email"]}, headers={"Cache-Control": "no-store"})
        r = await accounts.update_one({"_id": uid, "role": {"$ne": "publisher"}},
                                      {"$set": {"google_sub": g["sub"], "gmail": g["email"]}})
        if not r.matched_count:
            return jerr("account nahi mila", 404)
        _invalidate(uid)
        gcache.pop(uid, None)
        await ref_recheck(uid)
        return web.json_response({"ok": True, "gmail": g["email"]}, headers={"Cache-Control": "no-store"})

    async def ref_recheck(uid: int):
        h = (ctx.get("hooks") or {}).get("ref_check")
        if h:
            try:
                await h(uid)
            except Exception:
                logger.exception("ref recheck")

    # ------------------------------------------------ installable app files (PWA / APK)
    static_dir = BASE_DIR / "static"
    MANIFEST = json.dumps({
        "id": "/", "name": "ASB Rewards", "short_name": "ASB Rewards", "start_url": "/?src=app", "scope": "/",
        "display": "standalone", "display_override": ["window-controls-overlay", "tabbed", "standalone", "minimal-ui"], "orientation": "portrait", "lang": "hi", "dir": "ltr",
        "description": "ASB Rewards — 200+ online games, 4 apne offline games (bina net ke), Daily Bonus, Bonus Wheel, tasks, "
                       "free code drops aur giveaway. Points ko UPI, bank ya Google Play code me redeem karo. Bilkul free.",
        "categories": ["games", "entertainment", "lifestyle"],
        "prefer_related_applications": False,
        "related_applications": [{"platform": "play", "id": "com.asbhaibsr.freecodes",
                                  "url": "https://play.google.com/store/apps/details?id=com.asbhaibsr.freecodes"}],
        "launch_handler": {"client_mode": ["navigate-existing", "auto"]},
        "handle_links": "preferred",
        "edge_side_panel": {"preferred_width": 420},
        "tab_strip": {"new_tab_button": {"url": "/"}},
        "note_taking": {"new_note_url": "/?go=tasks"},
        "file_handlers": [{"action": "/?go=me", "accept": {"image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"], "image/webp": [".webp"]}}],
        "widgets": [{"name": "ASB Daily Bonus", "short_name": "Bonus", "description": "Aaj ka Daily Bonus aur kaam ek nazar mein",
                     "tag": "asb-daily", "ms_ac_template": "/widgets/daily.json", "data": "/widgets/daily-data.json", "type": "application/json",
                     "screenshots": [{"src": "/brand/shot_1.webp", "sizes": "1080x1920", "label": "ASB Rewards daily bonus"}],
                     "icons": [{"src": "/icon-192.png", "sizes": "192x192"}], "auth": False, "update": 86400}],
        "share_target": {"action": "/", "method": "GET", "params": {"title": "title", "text": "text", "url": "url"}},
        "protocol_handlers": [{"protocol": "web+asbrewards", "url": "/?p=%s"}],
        "shortcuts": [
            {"name": "Daily Bonus", "short_name": "Bonus", "url": "/?go=daily", "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}]},
            {"name": "Games", "short_name": "Games", "url": "/?go=games", "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}]},
            {"name": "Tasks", "short_name": "Tasks", "url": "/?go=tasks", "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}]},
            {"name": "Redeem", "short_name": "Redeem", "url": "/?go=me", "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}]},
        ],
        "screenshots": [
            {"src": "/brand/shot_1.webp", "sizes": "1080x1920", "type": "image/webp", "form_factor": "narrow", "label": "Home — Daily Bonus, tasks, giveaway"},
            {"src": "/brand/shot_2.webp", "sizes": "1080x1920", "type": "image/webp", "form_factor": "narrow", "label": "200+ online games + offline games"},
            {"src": "/brand/shot_3.webp", "sizes": "1080x1920", "type": "image/webp", "form_factor": "narrow", "label": "Teer Nikalo — offline puzzle"},
            {"src": "/brand/lg_1.webp", "sizes": "960x540", "type": "image/webp", "form_factor": "wide", "label": "ASB Rewards games"},
        ],
        "background_color": "#0b0f1f", "theme_color": "#0b0f1f",
        "icons": [
            {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "/icon-mono-512.png", "sizes": "512x512", "type": "image/png", "purpose": "monochrome"},
            {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }, ensure_ascii=False).encode("utf-8")
    SW_BYTES = (static_dir / "sw.js").read_bytes() if (static_dir / "sw.js").exists() else b""

    async def manifest(_request):
        return web.Response(body=MANIFEST, content_type="application/manifest+json",
                            headers={"Cache-Control": "public, max-age=3600"})

    async def service_worker(_request):
        return web.Response(body=SW_BYTES, content_type="text/javascript",
                            headers={"Cache-Control": "no-cache", "Service-Worker-Allowed": "/"})

    async def icon_png(request):
        name = request.match_info.get("name", "")
        if name not in ("icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon-badge.png", "icon-mono-512.png"):
            return web.Response(status=404)
        f = static_dir / name
        if not f.exists():
            return web.Response(status=404)
        return web.Response(body=f.read_bytes(), content_type="image/png",
                            headers={"Cache-Control": "public, max-age=2592000"})

    async def assetlinks(_request):
        # PWABuilder jo assetlinks.json deta hai uska content env ASSETLINKS_JSON me daalo (ya static/assetlinks.json)
        # dono jagah ki entries jodo (env me purana app ho to bhi naya app verify ho)
        items, seen = [], set()
        sources = [os.getenv("ASSETLINKS_JSON", "").strip()]
        if (static_dir / "assetlinks.json").exists():
            sources.append((static_dir / "assetlinks.json").read_text(encoding="utf-8"))
        for raw in sources:
            try:
                data = json.loads(raw) if raw else []
            except ValueError:
                continue
            for e in data if isinstance(data, list) else [data]:
                try:
                    key = (e["target"]["package_name"], tuple(e["target"]["sha256_cert_fingerprints"]))
                except (KeyError, TypeError):
                    continue
                if key not in seen:
                    seen.add(key); items.append(e)
        return web.Response(text=json.dumps(items, indent=2), content_type="application/json",
                            headers={"Cache-Control": "public, max-age=300"})


    gcache: dict = {}

    async def app_extras(uid: int, me: dict, payload: dict):
        """App-only user ke liye: apna refer code/link, refer-progress, aur personal inbox (Notifications me)."""
        db = ctx["db"]
        code = refcode_cache.get(uid)
        if not code:
            code = await get_refcode(uid)
            if len(refcode_cache) > 20000:
                refcode_cache.clear()
            refcode_cache[uid] = code
        base = str(ctx["public"].get("app_url") or "").rstrip("/")
        me["invite_code"] = code
        me["ref_link"] = f"{base}/get?ref={code}"
        payload["sponsors"] = []            # Telegram channel join app users ke liye nahi
        gon = bool(ctx["public"].get("google_client_id"))
        g_ok = True
        if gon:
            ga = gcache.get(uid)
            if ga is None or time.time() - ga[0] > 60:
                acc = await db["app_accounts"].find_one({"_id": uid}, {"google_sub": 1, "gmail": 1}) or {}
                ga = (time.time(), acc.get("gmail") or ("y" if acc.get("google_sub") else ""))
                if len(gcache) > 20000:
                    gcache.clear()
                gcache[uid] = ga
            g_ok = bool(ga[1])
            me["google"] = ga[1] or ""
            me["google_need"] = not g_ok
        need = int(ctx["public"].get("ref_tasks") or 0)
        if need and me.get("has_referrer") and db.get("ad_done") is not None:
            uu = await db["users"].find_one({"_id": uid}, {"entry_n": 1, "ref_credited": 1, "task_n": 1, "dbn": 1}) or {}
            if not uu.get("ref_credited"):     # v14.3: koi bhi `need` kaam — giveaway entry, task, ya alag-alag din check-in
                e_n = min(int(uu.get("entry_n") or 0), need)
                t_n = max(int(uu.get("task_n") or 0), int(await db["ad_done"].count_documents({"uid": uid}, limit=need)))
                acts = min(need, e_n + t_n + int(uu.get("dbn") or 0))
                me["ref_task"] = {"entry": e_n >= 1, "task": t_n >= 1, "google": g_ok, "gneed": gon, "acts": acts, "acts_need": need,
                                  "done": acts + (int(g_ok) if gon else 0), "need": need + (1 if gon else 0)}

    async def inbox_items(uid: int) -> list:
        inbox = ctx["db"].get("inbox")
        if inbox is None:
            return []
        items = []
        async for d in inbox.find({"uid": uid}).sort("at", -1).limit(20):
            at = d.get("at")
            it = {"text": d.get("text", ""), "at": at.isoformat() if hasattr(at, "isoformat") else str(at), "mine": True}
            if d.get("code"):
                it["code"] = d["code"]
            items.append(it)
        return items

    async def inbox_merge(uid: int, payload: dict, items=None):
        """Personal inbox (winner code, withdraw status...) — app ke 🔔 Notifications + Mere Codes me."""
        if items is None:
            items = await inbox_items(uid)
        if items:
            merged = list(payload.get("notices") or []) + items
            payload["notices"] = sorted(merged, key=lambda n: str(n.get("at")), reverse=True)[:30]
            payload["me"]["win_codes"] = [{"code": i["code"], "at": i["at"]} for i in items if i.get("code")][:10]

    app["_app_extras"] = app_extras      # tests ke liye

    async def get_page(request):      # v11: app download hata diya — purane /get links Mini App par bhejo
        # v14.3: refer link (/get?ref=CODE) ka code pehle yahin gum ho jaata tha — ab bot ke start=ref_<id> par bhejo (refer judta hai)
        code = re.sub(r"\D", "", str(request.query.get("ref") or ""))[:15]
        if code and ctx.get("db"):
            try:
                ref = await resolve_ref(code)
            except Exception:
                ref = None
            bu = str(ctx["public"].get("bot_username") or "").strip()
            if ref and bu:
                raise web.HTTPFound(f"https://t.me/{bu}?start=ref_{int(ref)}")
        raise web.HTTPFound(ctx["public"].get("miniapp_link") or ctx["public"].get("bot_link") or "/")

    # ------------------------------------------------ 📄 ads.txt (GameMonetize sabse upar, baaki neeche)
    async def ads_txt(_request):
        body = ""
        f = static_dir / "ads.txt"
        if f.exists():
            body = f.read_text(encoding="utf-8")
        extra = os.getenv("ADS_TXT_EXTRA", "").replace("\\n", "\n").strip()   # Koyeb se aur lines jodni ho to
        if extra:
            body = body.rstrip("\n") + "\n" + extra + "\n"
        return web.Response(text=body, content_type="text/plain", charset="utf-8",
                            headers={"Cache-Control": "public, max-age=3600"})

    # ------------------------------------------------ 🎮 Games (GameMonetize feed) — sirf timepass, points nahi
    games_cache = {"t": 0.0, "v": [], "busy": False}
    # platform=1 = mobile wale games (GameMonetize ki nayi feed link); num=200 taaki list halki rahe
    GAMES_FEED_URL = os.getenv("GAMES_FEED_URL", "https://gamemonetize.com/feed.php?format=0&platform=1&num=200&page=1").strip()
    GAMES_MAX = max(20, min(300, int(os.getenv("GAMES_MAX", "200") or 200)))
    WALK_ON = os.getenv("GAMES_WALKTHROUGH", "1") != "0"           # 🎬 "Kaise khelein" video (GameMonetize walkthrough)
    WALK_ID = re.compile(r"^[A-Za-z0-9_-]{6,64}$")

    def _game_row(it):
        if not isinstance(it, dict):
            return None
        url = str(it.get("url") or it.get("link") or "").strip()
        title = " ".join(str(it.get("title") or it.get("name") or "").split())[:40]
        thumb = str(it.get("thumb") or it.get("thumbnail") or it.get("image") or "").strip()
        if not url.startswith("https://") or not title:
            return None
        if thumb and not thumb.startswith("https://"):
            thumb = ""
        cat = " ".join(str(it.get("category") or "").split())[:20]
        # walkthrough ka gameid = game URL me jo 32 akshar ka code hai (html5.gamemonetize.co/<code>/)
        m = re.search(r"/([a-z0-9]{24,40})/?(?:index\.html)?(?:[?#]|$)", url)
        gid = m.group(1) if m else str(it.get("id") or "").strip()
        return {"id": gid[:64] if WALK_ID.match(gid) else "", "t": title, "u": url[:300], "i": thumb[:300], "c": cat}

    async def games_refresh():
        if games_cache["busy"] or not GAMES_FEED_URL or GAMES_FEED_URL == "off":
            return
        games_cache["busy"] = True
        try:
            import aiohttp as _aiohttp
            if push_http["session"] is None or push_http["session"].closed:
                push_http["session"] = _aiohttp.ClientSession(timeout=_aiohttp.ClientTimeout(total=15))
            async with push_http["session"].get(GAMES_FEED_URL, headers={"User-Agent": "Mozilla/5.0 ASBRewards"}) as r:
                if r.status != 200:
                    raise RuntimeError(f"games feed {r.status}")
                data = await r.json(content_type=None)
            if isinstance(data, dict):
                data = data.get("games") or data.get("data") or data.get("items") or list(data.values())
            rows, seen = [], set()
            for it in data if isinstance(data, list) else []:
                g = _game_row(it)
                if g and g["u"] not in seen:
                    seen.add(g["u"])
                    rows.append(g)
                if len(rows) >= GAMES_MAX:
                    break
            if rows:
                games_cache["v"] = rows
            ctx["games_n"] = len(games_cache["v"])          # bot: refer ki "5 min game" shart tabhi jab games chal rahe hon
            games_cache["t"] = time.time()
        except Exception:
            logger.exception("games feed")
            games_cache["t"] = time.time() - 6 * 3600 + 600     # fail: 10 min baad dobara
        finally:
            games_cache["busy"] = False

    async def api_games(_request):
        if os.getenv("ONLINE_GAMES", "0") != "1":        # v8.9: dusron ke online games hata diye — sirf apne games
            return web.json_response({"games": [], "walk": False, "off": True}, headers={"Cache-Control": "public, max-age=600"})
        if time.time() - games_cache["t"] > 6 * 3600:
            if games_cache["v"]:
                tk = asyncio.create_task(games_refresh())     # purani list turant, nayi peeche se
                app["bg_tasks"].add(tk)
                tk.add_done_callback(app["bg_tasks"].discard)
            else:
                await games_refresh()
        return web.json_response({"ok": True, "games": games_cache["v"], "walk": WALK_ON},
                                 headers={"Cache-Control": "public, max-age=600"})

    async def walk_page(request):
        """🎬 GameMonetize walkthrough video — apne domain par (kamai domain se judti hai). Sirf user ke dabane par khulta hai."""
        gid = str(request.query.get("id") or "")
        if not WALK_ON or not WALK_ID.match(gid):
            return web.Response(status=404, text="video nahi mila", content_type="text/plain")
        try:
            h = max(180, min(900, int(request.query.get("h") or 360)))
        except ValueError:
            h = 360
        opts = json.dumps({"gameid": gid, "width": "100%", "height": f"{h}px", "color": "#3f007e", "getads": "true"})
        html = ("<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                "<title>Kaise khelein</title><style>html,body{margin:0;background:#0b0f1f;color:#fff;font-family:sans-serif;overflow:hidden}"
                "#gamemonetize-video{width:100%;min-height:" + str(h) + "px}#nf{display:none;padding:40px 18px;text-align:center;line-height:1.5}"
                "#nf b{display:block;font-size:17px;margin-bottom:6px}#nf small{opacity:.75}</style></head><body><div id='gamemonetize-video'></div>"
                "<div id='nf'><b>🎬 Is game ka video abhi nahi mila</b><small>Game khel kar khud seekho — ya thodi der baad dobara dekho.</small></div>"
                "<script>setTimeout(function(){var v=document.getElementById('gamemonetize-video');"
                "if(!v.querySelector('iframe,video,object')){v.style.display='none';document.getElementById('nf').style.display='block';}},9000);</script>"
                "<script>window.VIDEO_OPTIONS=" + opts + ";(function(a,b,c){var d=a.getElementsByTagName(b)[0];"
                "a.getElementById(c)||(a=a.createElement(b),a.id=c,a.src='https://api.gamemonetize.com/video.js',d.parentNode.insertBefore(a,d))})"
                "(document,'script','gamemonetize-video-api');</script></body></html>")
        return web.Response(text=html, content_type="text/html", charset="utf-8", headers={"Cache-Control": "no-store"})

    async def api_game_ping(request):
        def build(uid, b):
            try:
                return (uid, int(b.get("s") or 0))
            except (TypeError, ValueError):
                return None
        return await action(request, "gameping", build)

    fb_cache: dict = {"t": 0.0, "v": None}

    async def api_feedback(request):
        """⭐ App ka review: 1-5 star + chhoti baat. Ek user ka ek hi (naya bheje to purana badal jata hai)."""
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        col = (ctx.get("db") or {}).get("feedback")
        if col is None:
            return jerr("starting", 503)
        try:
            st = int(body.get("stars") or 0)
        except (TypeError, ValueError):
            st = 0
        if not 1 <= st <= 5:
            return jerr("1 se 5 star chuno", 400)
        txt = re.sub(r"\s+", " ", str(body.get("text") or "")).strip()[:200]
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"name": 1}) or {}
        await col.replace_one({"_id": uid}, {"_id": uid, "name": disp_name(u.get("name"), 22) or "User", "stars": st, "text": txt,
                                             "at": datetime.now(timezone.utc)}, upsert=True)
        fb_cache["t"] = 0.0
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    cerr_log = logging.getLogger("asb-miniapp")

    async def api_ag_task(request):            # v90: Mini App ka AdsGram Task poora → points (roz ki had bot me)
        def build(uid, b):                     # v90.6: s=go ("Karo" dabaya) / claim · away = app se bahar kitne ms · hid = bahar jana dikha
            s = str(b.get("s") or "claim")
            try:
                away = int(float(b.get("away") or 0))
            except (TypeError, ValueError):
                away = 0
            return (uid, "go" if s == "go" else "claim", max(-1, min(away, 3_600_000)), 1 if b.get("hid") else 0)
        return await action(request, "agtask", build)

    async def api_ag_ping(request):            # v90: AdsGram chala / nahi mila / Monetag backup — sirf ginti
        if not app["agping_limiter"].allow(client_ip(request)):
            return web.json_response({"ok": True})
        k, blk, msg = "", "", ""
        try:
            if (request.content_type or "").startswith("application/json"):
                b = await request.json()
                b = b if isinstance(b, dict) else {}
            else:
                b = await request.post()
            k, blk, msg = str(b.get("k") or ""), str(b.get("b") or ""), str(b.get("m") or "")
        except Exception:
            k = ""
        fn = ctx.get("actions", {}).get("agping")
        if fn and re.fullmatch(r"[a-z_]{2,16}", k):
            try:
                await fn(0, k, blk if re.fullmatch(r"[a-z0-9-]{1,20}", blk) else "", re.sub(r"[\x00-\x1f<>]", " ", msg)[:200])
            except Exception:
                pass
        return web.json_response({"ok": True})

    async def api_ag_reward(request):          # v90: AdsGram Reward URL (bot wala kaam) — GET ?uid=[userId]&b=bot
        if not app["agrew_limiter"].allow(client_ip(request)):
            return web.json_response({"ok": False}, status=429)
        q = request.query
        try:
            uid = int(re.sub(r"\D", "", str(q.get("uid") or q.get("userid") or ""))[:15] or 0)
        except ValueError:
            uid = 0
        fn = ctx.get("actions", {}).get("agrew")
        if not fn or uid <= 0:
            return web.json_response({"ok": False})
        try:
            res = await fn(uid, str(q.get("b") or "")[:8])
        except Exception:
            logger.exception("adsgram reward")
            return web.json_response({"ok": False})
        if res.get("status") == "ok":
            _invalidate(uid)
        return web.json_response({"ok": res.get("status") == "ok"}, headers={"Cache-Control": "no-store"})

    async def api_cerr(request):
        """v88: Mini App / website me JS galti — admin ko (bot ka errwatch batch karta hai). Ek IP 10/min."""
        if not app["cerr_limiter"].allow(client_ip(request)):
            return web.json_response({"ok": True})
        try:
            b = await request.json()
        except Exception:
            b = {}
        if not isinstance(b, dict):
            return web.json_response({"ok": True})

        def cl(k, n):
            return re.sub(r"[\x00-\x1f<>]", " ", str(b.get(k) or ""))[:n]
        msg, src, page = cl("m", 220), cl("s", 120), cl("p", 60)
        if msg and not re.search(r"Script error|ResizeObserver|extension|chrome-extension|top\.GLOBALS|Non-Error promise", msg, re.I):
            cerr_log.error("JS error (%s): %s · %s:%s · %s", page or "?", msg, src.rsplit("/", 1)[-1], cl("l", 8), cl("ua", 60))
        return web.json_response({"ok": True})

    async def api_feedback_list(_request):
        """Sirf aakhri 10 log (naya aaye to sabse purana list se bahar) + kul average."""
        col = (ctx.get("db") or {}).get("feedback")
        if col is None:
            return web.json_response({"ok": False})
        if fb_cache["v"] is None or time.time() - fb_cache["t"] > 60:
            rows = [d async for d in col.find({}).sort("at", -1).limit(10)]
            agg = [a async for a in await col.aggregate([{"$group": {"_id": None, "n": {"$sum": 1}, "avg": {"$avg": "$stars"}}}])]
            fb_cache["v"] = {"ok": True, "n": int(agg[0]["n"]) if agg else 0, "avg": round(float(agg[0]["avg"]), 1) if agg else 0,
                             "rows": [{"name": d.get("name") or "User", "stars": int(d.get("stars") or 0), "text": d.get("text") or "",
                                       "at": d["at"].isoformat() if hasattr(d.get("at"), "isoformat") else ""} for d in rows]}
            fb_cache["t"] = time.time()
        return web.json_response(fb_cache["v"], headers={"Cache-Control": "public, max-age=60"})

    async def api_hearts(request):
        return await action(request, "hearts", lambda uid, b: (uid, b.get("at")))

    async def api_why(request):
        return await action(request, "why", lambda uid, b: (uid, b.get("k")))

    async def api_gamer_claim(request):
        return await action(request, "gamerclaim", lambda uid, b: (uid,))

    # ------------------------------------------------ 🛡 Verify (captcha) — ab Mini App ke andar (pehle bot me hota tha)
    cap_fail: dict = {}

    def _cap_sig(uid: int, ans: int, exp: int) -> str:
        return hmac.new(app_secret, f"cap|{uid}|{ans}|{exp}".encode(), hashlib.sha256).hexdigest()[:32]

    def _vr(status: str, **kw):
        return web.json_response({"ok": True, "status": status, **kw}, headers={"Cache-Control": "no-store"})

    async def api_verify_q(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        users = (ctx.get("db") or {}).get("users")
        if users is None:
            return _vr("off")
        u = await users.find_one({"_id": uid}, {"verified": 1, "banned": 1})
        if not u:
            return _vr("unregistered")
        if u.get("banned"):
            return _vr("banned")
        if u.get("verified"):
            return _vr("already")
        a, b = secrets.randbelow(8) + 2, secrets.randbelow(8) + 2
        ans = a + b
        opts = {ans}
        while len(opts) < 4:
            opts.add(max(2, ans + secrets.choice([-4, -3, -2, -1, 1, 2, 3, 4])))
        options = sorted(opts)
        secrets.SystemRandom().shuffle(options)
        exp = int(time.time()) + 600
        return _vr("ok", q=f"{a} + {b}", options=options, exp=exp, sig=_cap_sig(uid, ans, exp))

    async def api_verify_a(request):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        users = (ctx.get("db") or {}).get("users")
        hk = (ctx.get("hooks") or {}).get("verify_done")
        if users is None or not hk:
            return _vr("off")
        try:
            pick, exp = int(body.get("pick")), int(body.get("exp"))
        except (TypeError, ValueError):
            return _vr("bad")
        now = time.time()
        f = cap_fail.get(uid)
        if f and f[0] >= 5 and now - f[1] < 600:
            return _vr("locked", wait=int(600 - (now - f[1])))
        if exp < now:
            return _vr("expired")
        if not hmac.compare_digest(str(body.get("sig") or ""), _cap_sig(uid, pick, exp)):
            n = (f[0] if f and now - f[1] < 600 else 0) + 1
            if len(cap_fail) > 20000:
                cap_fail.clear()
            cap_fail[uid] = (n, now)
            return _vr("wrong")
        cap_fail.pop(uid, None)
        u = await users.find_one({"_id": uid}, {"banned": 1})
        if not u:
            return _vr("unregistered")
        if u.get("banned"):
            return _vr("banned")
        res = await hk(uid)
        _invalidate(uid)
        return _vr("ok", welcome=int(res.get("welcome") or 0), ref=res.get("ref"))

    async def games_apk(_request):     # v14.4: ASB Games app (website ke "App download" button se)
        f = static_dir / "ASB-Games.apk"
        if not f.exists():
            return web.Response(status=404, text="ASB Games app jald aa raha hai", content_type="text/plain", charset="utf-8")
        return web.FileResponse(f, headers={"Content-Type": "application/vnd.android.package-archive",
                                            "Content-Disposition": 'attachment; filename="ASB-Games.apk"',
                                            "Cache-Control": "public, max-age=3600"})

    async def games_apk_beta(_request):   # v33.1: naya asli Android app (AdMob) — GitHub khud banata hai
        f = static_dir / "ASB-Games-beta.apk"
        if not f.exists():
            return web.Response(status=404, text="Beta app abhi ban raha hai — thodi der baad try karo", content_type="text/plain", charset="utf-8")
        return web.FileResponse(f, headers={"Content-Type": "application/vnd.android.package-archive",
                                            "Content-Disposition": 'attachment; filename="ASB-Games-beta.apk"',
                                            "Cache-Control": "no-cache"})

    async def app_ads_txt(_request):     # v33.1: AdMob ke liye zaroori (Koyeb env ADMOB_PUB_ID = pub-XXXXXXXXXXXXXXXX)
        raw = (os.getenv("ADMOB_PUB_ID", "") or "pub-4087557969310644").strip().lower()   # Asad ka AdMob publisher ID (public hota hai)      # "pub-123…", "123…" ya poora "ca-app-pub-123…~456" — sab chalega
        m = re.search(r"pub-(\d{6,})", raw) or re.match(r"(\d{6,})", raw)
        pub = ("pub-" + m.group(1)) if m else ""
        body = f"google.com, {pub}, DIRECT, f08c47fec0942fa0\n" if pub else ""
        extra = os.getenv("APP_ADS_TXT_EXTRA", "").replace("\\n", "\n").strip()
        if extra:
            body += extra + "\n"
        return web.Response(text=body, content_type="text/plain", charset="utf-8", headers={"Cache-Control": "public, max-age=3600"})

    app["adreq_limiter"] = RateLimiter(3)

    async def api_adreq(request):
        """📢 Advertiser: 'apna ad lagwao' form (website login page). Login nahi chahiye — admin ko Telegram par aata hai."""
        ip = client_ip(request)
        if not app["adreq_limiter"].allow(ip):
            return jerr("Thodi der baad try karein", 429)
        try:
            b = await request.json()
        except Exception:
            return jerr("bad request", 400)
        if not isinstance(b, dict):
            return jerr("bad request", 400)
        def clean(k, n):
            return re.sub(r"\s+", " ", str(b.get(k) or "")).strip()[:n]
        name, contact, link, msg = clean("name", 60), clean("contact", 80), clean("link", 200), clean("msg", 400)
        if len(name) < 2 or len(contact) < 4:
            return jerr("Naam aur contact (Telegram / WhatsApp / email) likho", 400)
        doc = {"name": name, "contact": contact, "link": link, "msg": msg, "ip": ip, "at": datetime.now(timezone.utc)}
        col = (ctx.get("db") or {}).get("ad_requests")
        if col is not None:
            try:
                if await col.count_documents({"ip": ip, "at": {"$gt": datetime.now(timezone.utc) - timedelta(hours=24)}}, limit=5) >= 5:
                    return jerr("Aaj ke liye kaafi request aa gayi — team aapse contact karegi", 429)
                await col.insert_one(doc)
            except Exception:
                logger.exception("adreq save")
        e = htmllib.escape
        await notify_admin_tg("📢 <b>Naya Advertiser request</b> (website)\n\n"
                              f"👤 {e(name)}\n📞 {e(contact)}\n🔗 {e(link) or '—'}\n💬 {e(msg) or '—'}")
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def apk_file(_request):      # v11: APK hata diya — purane link par saaf jawab
        return web.Response(status=410, text="ASB Rewards ab Telegram Mini App me chalta hai — app download nahi hai.",
                            content_type="text/plain", charset="utf-8")


    # ------------------------------------------------ admin check (server-side, token par bharosa nahi)
    admin_cache: dict = {}

    async def is_admin(uid: int) -> bool:
        if uid < APP_UID_BASE:
            return uid in (ctx.get("admin_uids") or set())
        hit = admin_cache.get(uid)
        if hit and hit[1] > time.time():
            return hit[0]
        acc = await ctx["db"]["app_accounts"].find_one({"_id": uid}, {"email": 1, "role": 1})
        ok = bool(acc) and (acc.get("role") or "user") == "user" and acc.get("email") in (ctx.get("admin_emails") or set())
        if len(admin_cache) > 5000:
            admin_cache.clear()
        admin_cache[uid] = (ok, time.time() + 60)
        return ok

    async def admin_authed(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"])
        if err:
            return None, None, err
        if not await is_admin(uid):
            return None, None, jerr("admin only", 403)
        return uid, body, None

    def iso(x):
        return x.isoformat() if hasattr(x, "isoformat") else str(x or "")

    def bump_live():
        lv = ctx.get("live")
        if isinstance(lv, dict):
            lv["v"] = int(lv.get("v", 0)) + 1

    async def notify_admin_tg(text: str):
        fn = (ctx.get("hooks") or {}).get("notify_admin")
        if fn:
            try:
                await fn(text)
            except Exception:
                logger.exception("notify_admin hook")

    # ------------------------------------------------ Telegram se login (OTP nahi): bot confirm karta hai
    app["tg_poll_limiter"] = RateLimiter(40)

    async def api_tg_start(request):
        if not ctx["db"] or ctx["db"].get("tg_logins") is None:
            return jerr("server start ho raha hai, thodi der baad try karein", 503)
        if not app["auth_limiter"].allow(client_ip(request)):
            return jerr("bahut zyada try — 1 minute ruk kar dobara karein", 429)
        token = secrets.token_urlsafe(18)
        await ctx["db"]["tg_logins"].insert_one(
            {"_id": token, "uid": None, "exp": datetime.now(timezone.utc) + timedelta(minutes=10)})
        bot_user = ctx["public"].get("bot_username") or ""
        return web.json_response({"ok": True, "token": token, "link": f"https://t.me/{bot_user}?start=login_{token}"},
                                 headers={"Cache-Control": "no-store"})

    async def api_handoff(request):
        """v38: Telegram Mini App se website (games) kholo — wahi account, dobara login nahi (10 min ka ek-baar token)."""
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        if not ctx["db"] or ctx["db"].get("tg_logins") is None:
            return jerr("server start ho raha hai", 503)
        token = secrets.token_urlsafe(18)
        await ctx["db"]["tg_logins"].insert_one({"_id": token, "uid": int(uid), "handoff": True,
                                                 "exp": datetime.now(timezone.utc) + timedelta(minutes=10)})
        nxt = str((body or {}).get("next") or "/tn/games")
        if not re.fullmatch(r"/[A-Za-z0-9/_\-]{0,40}", nxt):
            nxt = "/tn/games"
        g = str((body or {}).get("g") or "")
        gq = f"&g={g}" if re.fullmatch(r"[a-z0-9]{2,12}", g) else ""      # v42: seedha wahi game khule
        base = (os.getenv("WEB_BASE", "") or "https://asbrewards.online").rstrip("/")     # v38.2: Koyeb ka pata nahi — apni website
        return web.json_response({"ok": True, "url": f"{base}{nxt}?lt={token}{gq}"}, headers={"Cache-Control": "no-store"})

    # ================= v39: 🧭 Explore & Utility Tool task =================
    # Collection "explore_sessions" (ExploreTaskSession):
    #   _id        str    taskToken = <random 24>.<HMAC(uid|random) 16> — ek hi baar chalta hai
    #   uid        int    telegramUserId (app user ka id bhi)
    #   tool       str    "sens" (Sensitivity / DPI) | "text" (Text / Code formatter) | "check" (Giveaway checklist)
    #   status     str    "started" -> "completed"  (ya "expired")
    #   t0 / tc    float  bana kab / poora kab (unix sec, server ka time)
    #   exp        float  t0 + 10 min
    #   day        str    IST din "YYYY-MM-DD" (roz ki limit)
    #   reward_p   int    kitne points mile      active int: page kitne sec dikha     acts int: tool kitni baar use hua
    #   ip_h, ua_h str    sha256[:16] (asli IP save nahi)
    #   purge_at   date   t0 + 4 din -> TTL index apne aap hata deta hai
    # Index: (uid, day, status), (uid, status, tc), TTL purge_at
    # Settings: config/_id "explore" {on, pts, max, cool (min), sec, slot1:{src,zone}, slot2:{src,zone}} — bot me /explore
    ex_key = hashlib.sha256(b"explore|" + app_secret).digest()
    EX_DEF = {"on": os.getenv("EXPLORE_ON", "0") == "1",   # v42: Asad ne hataya — band (admin /explore on se wapas)
              "pts": int(os.getenv("EXPLORE_PTS", "5")), "max": int(os.getenv("EXPLORE_MAX", "5")),
              "cool": int(os.getenv("EXPLORE_COOL_MIN", "10")), "sec": int(os.getenv("EXPLORE_SEC", "35"))}
    ex_cache = {"t": 0.0, "c": None}
    ex_tools = ("sens", "text", "check")

    async def ex_cfg() -> dict:
        if ex_cache["c"] is not None and time.time() - ex_cache["t"] < 30:
            return ex_cache["c"]
        c = dict(EX_DEF)
        try:
            doc = await dbc("config").find_one({"_id": "explore"}) or {}
            for k in ("on", "pts", "max", "cool", "sec", "slot1", "slot2"):
                if k in doc:
                    c[k] = doc[k]
        except Exception:
            logger.exception("explore cfg")
        c["sec"] = max(20, int(c.get("sec") or 35))
        ex_cache.update(t=time.time(), c=c)
        return c

    _ex_ix = {"done": False}

    def dbc(name: str):
        """ctx['db'] me collection na ho to bhi (users wale database se) mil jaye — KeyError se 500 nahi."""
        d = ctx["db"]
        try:
            return d[name]
        except KeyError:
            return d["users"].database[name]

    async def ex_col():
        col = dbc("explore_sessions")
        if not _ex_ix["done"]:
            _ex_ix["done"] = True
            try:
                await col.create_index([("uid", 1), ("day", 1), ("status", 1)])
                await col.create_index([("uid", 1), ("status", 1), ("tc", -1)])
                await col.create_index("purge_at", expireAfterSeconds=0)
            except Exception:
                logger.exception("explore index")
        return col

    def ex_sig(uid: int, rnd: str) -> str:
        return _b64(hmac.new(ex_key, f"{int(uid)}|{rnd}".encode(), hashlib.sha256).digest())[:16]

    async def ex_doc(token: str):
        if not re.fullmatch(r"[A-Za-z0-9_\-]{20,40}\.[A-Za-z0-9_\-]{16}", token or ""):
            return None
        d = await (await ex_col()).find_one({"_id": token})
        if not d or not hmac.compare_digest(ex_sig(d.get("uid"), token.split(".")[0]), token.split(".")[1]):
            return None
        return d

    async def ex_state(uid: int, c: dict) -> dict:
        col = await ex_col()
        today = datetime.now(IST).date().isoformat()
        done = await col.count_documents({"uid": uid, "day": today, "status": "completed"})
        last = await col.find_one({"uid": uid, "status": "completed"}, sort=[("tc", -1)], projection={"tc": 1})
        wait = max(0, int(int(c["cool"]) * 60 - (time.time() - float(last.get("tc") or 0)))) if last else 0
        return {"on": bool(c["on"]), "done": done, "max": int(c["max"]), "left": max(0, int(c["max"]) - done), "wait": wait,
                "pts": int(c["pts"]), "sec": int(c["sec"])}

    def ex_base() -> str:
        return (os.getenv("WEB_BASE", "") or "https://asbrewards.online").rstrip("/")

    async def api_explore_state(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        return web.json_response({"ok": True, **(await ex_state(int(uid), await ex_cfg()))}, headers={"Cache-Control": "no-store"})

    async def api_explore_start(request):
        """Mini App: 'Start Task' — 10 min ka ek-baar token, us user ke Telegram ID se juda."""
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        uid = int(uid)
        c = await ex_cfg()
        st = await ex_state(uid, c)
        if not st["on"]:
            return web.json_response({"ok": True, "status": "off", **st})
        if st["left"] <= 0:
            return web.json_response({"ok": True, "status": "limit", **st})
        if st["wait"] > 0:
            return web.json_response({"ok": True, "status": "cooldown", **st})
        col = await ex_col()
        now = time.time()
        open_ = await col.find_one({"uid": uid, "status": "started", "exp": {"$gt": now + 60}})
        if open_:                                    # khula hua token dobara do — naye token ki line nahi
            token, tool = open_["_id"], open_.get("tool") or "sens"
        else:
            rnd = secrets.token_urlsafe(24)
            token = f"{rnd}.{ex_sig(uid, rnd)}"
            tool = ex_tools[st["done"] % len(ex_tools)]
            await col.insert_one({"_id": token, "uid": uid, "tool": tool, "status": "started", "t0": now, "exp": now + 600,
                                  "day": datetime.now(IST).date().isoformat(), "tc": None, "reward_p": 0,
                                  "purge_at": datetime.now(timezone.utc) + timedelta(days=4)})
        return web.json_response({"ok": True, "status": "ok", "token": token, "tool": tool, "exp_s": 600,
                                  "url": f"{ex_base()}/explore-tool?token={token}", **st}, headers={"Cache-Control": "no-store"})

    async def api_explore_info(request):
        """Tool page: token sahi hai? kitne sec, kitne points, kaunsa tool, ad slots."""
        if not ctx["db"]:
            return jerr("starting", 503)
        if not app["ip_limiter"].allow(client_ip(request)):
            return jerr("too many requests", 429)
        c = await ex_cfg()
        slots = [x for x in (c.get("slot1"), c.get("slot2")) if isinstance(x, dict) and re.match(r"^https://[\w.-]+/", str(x.get("src") or ""))]
        out = {"ok": True, "sec": int(c["sec"]), "pts": int(c["pts"]), "bot": str(ctx["public"].get("bot_username") or ""),
               "slots": [{"src": x["src"], "zone": str(x.get("zone") or "")} for x in slots][:2]}
        d = await ex_doc(request.query.get("token", ""))
        if not d:
            return web.json_response({**out, "status": "invalid", "tool": "sens"}, headers={"Cache-Control": "no-store"})
        stt = d.get("status")
        if stt == "started" and time.time() > float(d.get("exp") or 0):
            stt = "expired"
        return web.json_response({**out, "status": stt, "tool": d.get("tool") or "sens", "reward_p": int(d.get("reward_p") or 0),
                                  "left_s": max(0, int(float(d.get("exp") or 0) - time.time()))}, headers={"Cache-Control": "no-store"})

    async def api_explore_complete(request):
        """35 sec (sirf jab page dikh raha ho) + kam se kam 1 asli kaam ke baad — server dobara sab jaanchta hai, phir points."""
        if not ctx["db"]:
            return jerr("starting", 503)
        if not app["ip_limiter"].allow(client_ip(request)):
            return jerr("too many requests", 429)
        try:
            body = await request.json()
        except Exception:
            body = {}
        d = await ex_doc(str(body.get("token") or ""))
        if not d:
            return web.json_response({"ok": True, "status": "invalid"})
        uid = int(d["uid"])
        c = await ex_cfg()
        bot_u = str(ctx["public"].get("bot_username") or "")
        if d.get("status") == "completed":
            return web.json_response({"ok": True, "status": "already", "pts": int(d.get("reward_p") or 0), "bot": bot_u})
        now = time.time()
        if d.get("status") != "started" or now > float(d.get("exp") or 0):
            await (await ex_col()).update_one({"_id": d["_id"], "status": "started"}, {"$set": {"status": "expired"}})
            return web.json_response({"ok": True, "status": "expired"})
        need = int(c["sec"])
        if now - float(d.get("t0") or now) < need:
            return web.json_response({"ok": True, "status": "early", "wait": int(need - (now - float(d["t0"]))) + 1})
        try:
            active, acts = int(body.get("active") or 0), int(body.get("acts") or 0)
        except (TypeError, ValueError):
            active, acts = 0, 0
        if acts < 1:
            return web.json_response({"ok": True, "status": "need_interact"})
        if active < need - 2:
            return web.json_response({"ok": True, "status": "early", "wait": need - active})
        st = await ex_state(uid, c)
        if not st["on"]:
            return web.json_response({"ok": True, "status": "off"})
        if st["left"] <= 0:
            return web.json_response({"ok": True, "status": "limit", **st})
        if st["wait"] > 0:
            return web.json_response({"ok": True, "status": "cooldown", **st})
        pts = max(0, int(c["pts"]))
        ip_h = hashlib.sha256(client_ip(request).encode()).hexdigest()[:16]
        ua_h = hashlib.sha256((request.headers.get("User-Agent") or "").encode()).hexdigest()[:16]
        col = await ex_col()
        got = await col.find_one_and_update({"_id": d["_id"], "status": "started"},
                                            {"$set": {"status": "completed", "tc": now, "reward_p": pts, "active": active,
                                                      "acts": min(acts, 999), "ip_h": ip_h, "ua_h": ua_h}})
        if not got:
            return web.json_response({"ok": True, "status": "already", "bot": bot_u})
        cr = (ctx.get("hooks") or {}).get("credit")
        ok = True
        if cr and pts:
            try:
                ok = await asyncio.wait_for(cr(uid, pts, "explore", f"explore:{d['_id'][:24]}", "🧭 Explore tool task"), 8)
            except Exception:
                logger.exception("explore credit")
                ok = False
        if not ok:                                   # points nahi jude — token wapas khulao, user dobara daba sake
            await col.update_one({"_id": d["_id"]}, {"$set": {"status": "started", "tc": None, "reward_p": 0}})
            return web.json_response({"ok": True, "status": "retry"})
        try:
            await ctx["db"]["users"].update_one({"_id": uid}, {"$inc": {"task_n": 1}})     # 1 task gina jayega (withdraw / goal)
            gb = (ctx.get("hooks") or {}).get("goal_bump")
            if gb:
                await asyncio.wait_for(gb(uid), 3)
        except Exception:
            pass
        _invalidate(uid)
        return web.json_response({"ok": True, "status": "ok", "pts": pts, "left": max(0, st["left"] - 1), "max": st["max"], "bot": bot_u},
                                 headers={"Cache-Control": "no-store"})

    async def explore_page(request):
        f = BASE_DIR / "static" / "explore.html"
        if not f.is_file():
            return web.Response(status=404)
        return web.FileResponse(f, headers={"Cache-Control": "no-cache", "X-Robots-Tag": "noindex"})

    # ================= v40: 🎯 Game Tasks — har game ka apne aap task (naye games ke bhi) =================
    # Progress PHONE me (localStorage) — server par sirf: start (kab shuru hua) + claim (points). Collection "gtask", _id = uid:
    #   g: {game: {s: kitne task poore, stp: chal raha step, st: shuru ka time}}, day, n_day, p_day, last, gr_by, gr_day, gr_n
    # Task kya hai — dono taraf ek hi formula (gt_gen) — client jo bhi bheje, server khud N / points nikalta hai.
    # v42: aasaan game = 50 level, mushkil = 20-30, dost wale (Ludo/Chess/Carrom) = 3-5 jeet. Naya game = 30.
    GT_BASEN = {"water": 50, "shelf": 50, "rm": 50, "tn": 50, "jam": 50, "line": 50, "hex": 50, "dabba": 30, "phal": 30,
                "bhool": 20, "maze": 20, "chupke": 20, "trust": 15, "ludo": 5, "carrom": 5, "chess": 3}
    GT_SOCIAL = {"ludo", "carrom", "chess"}
    GT_TYPES = ("win", "streak", "day", "fast")
    GT_PTS = {"win": 60, "streak": 80, "day": 70, "fast": 80}
    GT_DAY_MAX, GT_DAY_PTS, GT_GAP = int(os.getenv("GT_DAY_MAX", "6")), int(os.getenv("GT_DAY_PTS", "400")), int(os.getenv("GT_GAP", "120"))
    GR_PTS, GR_DAY = int(os.getenv("GT_SHARE_PTS", "50")), int(os.getenv("GT_SHARE_DAY", "10"))
    try:      # games ki list apne aap index.html + play/*.js se — naya game aaya to uska task bhi apne aap
        _ix = (BASE_DIR / "static" / "index.html").read_text(encoding="utf-8", errors="ignore")
        for _pf in sorted((BASE_DIR / "static" / "play").glob("*.js")):
            _ix += _pf.read_text(encoding="utf-8", errors="ignore")
        GT_GAMES = set(re.findall(r'\{k:"([a-z0-9]{2,12})",n:"[^"]*",sub:"', _ix)) | {"trust"}
    except Exception:
        GT_GAMES = {"bhool", "dabba", "rm", "tn", "hex", "maze", "line", "chupke", "phal", "jam", "water", "shelf", "trust"}

    def gt_gen(game: str, step: int) -> dict:
        """Client (index.html v42 gen) me bilkul yahi hisaab — dono jagah same N / points."""
        base = GT_BASEN.get(game, 30)
        if game in GT_SOCIAL:
            n = base + step
            return {"ty": "win", "n": n, "pts": min(250, 60 + 10 * step), "win": 0, "min": n * 60}
        c, ty = step // 4, GT_TYPES[step % 4]
        big = int(base * (1 + 0.2 * c) + 0.5)
        k = {"win": 1.0, "streak": 0.3, "day": 0.6, "fast": 0.2}[ty]
        n = max(2, int(big * k + 0.5))
        return {"ty": ty, "n": n, "pts": min(250, GT_PTS[ty] + 15 * c), "win": (30 if base >= 30 else 45) if ty == "fast" else 0, "min": n * 25}

    async def gt_doc(uid: int) -> dict:
        return await dbc("gtask").find_one({"_id": uid}) or {"_id": uid, "g": {}}

    async def api_gtask_state(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        d = await gt_doc(int(uid))
        return web.json_response({"ok": True, "g": {k: {"s": int(v.get("s") or 0), "on": v.get("stp") == v.get("s") and bool(v.get("st"))}
                                                     for k, v in (d.get("g") or {}).items()}, "games": sorted(GT_GAMES)},
                                 headers={"Cache-Control": "no-store"})

    async def api_gtask_start(request):
        """Ek call me kai games ke task shuru — sirf time likhta hai (pehle se chal raha ho to purana time hi rehta hai)."""
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        uid = int(uid)
        d = await gt_doc(uid)
        g = d.get("g") or {}
        out, setp = {}, {}
        for it in (body.get("items") or [])[:40]:
            game = str((it or {}).get("game") or "")
            if game not in GT_GAMES:
                continue
            cur = g.get(game) or {}
            s_ = int(cur.get("s") or 0)
            if cur.get("stp") == s_ and cur.get("st"):
                out[game] = {"s": s_, "ok": True}
                continue
            setp[f"g.{game}.stp"] = s_
            setp[f"g.{game}.st"] = time.time()
            out[game] = {"s": s_, "ok": True}
        if setp:
            await dbc("gtask").update_one({"_id": uid}, {"$set": setp}, upsert=True)
        return web.json_response({"ok": True, "g": out}, headers={"Cache-Control": "no-store"})

    async def api_gtask_claim(request):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        uid = int(uid)
        game = str(body.get("game") or "")
        try:
            step = int(body.get("step"))
        except (TypeError, ValueError):
            step = -1
        if game not in GT_GAMES or step < 0:
            return web.json_response({"ok": True, "status": "bad"})
        col = dbc("gtask")
        d = await gt_doc(uid)
        cur = (d.get("g") or {}).get(game) or {}
        s_ = int(cur.get("s") or 0)
        if step < s_:
            return web.json_response({"ok": True, "status": "already", "s": s_})
        if step != s_ or cur.get("stp") != s_ or not cur.get("st"):
            return web.json_response({"ok": True, "status": "not_started", "s": s_})
        tk = gt_gen(game, step)
        now = time.time()
        if now - float(cur["st"]) < tk["min"]:
            return web.json_response({"ok": True, "status": "early", "wait": int(tk["min"] - (now - float(cur["st"]))) + 1})
        today = datetime.now(IST).date().isoformat()
        nd, pd = (int(d.get("n_day") or 0), int(d.get("p_day") or 0)) if d.get("day") == today else (0, 0)
        if nd >= GT_DAY_MAX or pd + tk["pts"] > GT_DAY_PTS:
            return web.json_response({"ok": True, "status": "limit", "max": GT_DAY_MAX})
        if now - float(d.get("last") or 0) < GT_GAP:
            return web.json_response({"ok": True, "status": "gap", "wait": int(GT_GAP - (now - float(d.get("last") or 0))) + 1})
        # ek hi baar: filter me purana s + stp — do request saath aayein to ek hi chalegi
        r = await col.update_one({"_id": uid, f"g.{game}.s": cur.get("s", None) if "s" in cur else None, f"g.{game}.stp": s_},
                                 {"$set": {f"g.{game}.s": s_ + 1, f"g.{game}.stp": s_ + 1, f"g.{game}.st": now,
                                           "day": today, "n_day": nd + 1, "p_day": pd + tk["pts"], "last": now}})
        if not getattr(r, "modified_count", 1):
            return web.json_response({"ok": True, "status": "already", "s": s_ + 1})
        cr = (ctx.get("hooks") or {}).get("credit")
        ok = True
        if cr:
            try:
                ok = await asyncio.wait_for(cr(uid, tk["pts"], "game_task", f"gt:{uid}:{game}:{step}", f"🎯 Game task · {game} #{step + 1}"), 8)
            except Exception:
                logger.exception("gtask credit")
                ok = False
        if not ok:
            await col.update_one({"_id": uid}, {"$set": {f"g.{game}.s": s_, f"g.{game}.stp": s_, f"g.{game}.st": float(cur["st"]),
                                                         "n_day": nd, "p_day": pd}})
            return web.json_response({"ok": True, "status": "retry"})
        try:
            await ctx["db"]["users"].update_one({"_id": uid}, {"$inc": {"task_n": 1}})     # withdraw / goal wala 1 task
            gb = (ctx.get("hooks") or {}).get("goal_bump")
            if gb:
                await asyncio.wait_for(gb(uid), 3)
        except Exception:
            pass
        # 📤 dost wala inaam: is user ka PEHLA game task + link kisi aur ne bheja tha -> bhejne wale ko (ek dost = ek baar)
        gr_paid = 0
        try:
            gr = int(str(body.get("gr") or "0")[:15] or 0)
        except ValueError:
            gr = 0
        if gr and gr != uid and not d.get("gr_by") and sum(int((v or {}).get("s") or 0) for v in (d.get("g") or {}).values()) == 0:
            await col.update_one({"_id": uid}, {"$set": {"gr_by": gr}})
            sd = await gt_doc(gr)
            ok_user = await ctx["db"]["users"].find_one({"_id": gr, "banned": {"$ne": True}}, {"_id": 1})
            me_u = await ctx["db"]["users"].find_one({"_id": uid}, {"verified": 1, "banned": 1}) or {}
            if not me_u.get("verified") or me_u.get("banned"):
                ok_user = None          # dost asli (verified) hona chahiye
            gn = int(sd.get("gr_n") or 0) if sd.get("gr_day") == today else 0
            if ok_user and gn < GR_DAY and cr:
                await col.update_one({"_id": gr}, {"$set": {"gr_day": today, "gr_n": gn + 1}}, upsert=True)
                try:
                    if await asyncio.wait_for(cr(gr, GR_PTS, "game_share", f"gr:{uid}", "📤 Dost ne game task poora kiya"), 8):
                        gr_paid = GR_PTS
                        _invalidate(gr)
                except Exception:
                    logger.exception("gtask share credit")
        _invalidate(uid)
        nxt = gt_gen(game, step + 1)
        return web.json_response({"ok": True, "status": "ok", "pts": tk["pts"], "s": s_ + 1, "next": nxt, "gr_paid": gr_paid},
                                 headers={"Cache-Control": "no-store"})

    # ================= v41: 🌐 Online room — dost ke saath khelo (Ludo / Chess / aage ke games) =================
    # Sirf RAM me (DB nahi): room = {game, seats, ev[]}. Har chaal ek chhota event, phone 1.5 sec me poochta hai "naya kya hai".
    # 40 min koi hal-chal nahi = room khatam. Server par bas ek list — game ka saara hisaab phone par.
    ROOMS: dict = {}
    RM_MAX, RM_EV, RM_TTL = 1000, 800, 2400
    RM_GAMES = {"ludo": 4, "chess": 2, "carrom": 2, "cam": 4}

    def rm_gc():
        now = time.time()
        for k in [k for k, v in ROOMS.items() if now - v["at"] > RM_TTL]:
            ROOMS.pop(k, None)

    def rm_lim(request) -> bool:
        lim = app.get("ip_limiter")
        try:
            return (not lim) or lim.allow("rm:" + client_ip(request))
        except Exception:
            return True

    async def rm_body(request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:
            return {}

    def rm_pub(r: dict) -> dict:
        return {"game": r["g"], "max": r["max"], "seats": [{"n": x["n"]} for x in r["seats"]], "on": r["on"], "n": len(r["ev"]) + r["base"]}

    # v69: rooms ab MongoDB me bhi — deploy / restart / 2 server ek saath chalne par bhi code chale ("code nahi mila" wali dikkat).
    # DB na mile to purana RAM wala tareeka. Room aur uske event 40 min koi hal-chal na ho to apne aap mit jaate hain (TTL).
    _rmix = {"ok": False}

    def rm_cols():
        try:
            d = ctx.get("db")
            if not d or d.get("users") is None:
                return None
            return dbc("rooms"), dbc("room_ev")
        except Exception:
            return None

    async def rm_ready():
        cols = rm_cols()
        if not cols:
            return None
        if not _rmix["ok"]:
            _rmix["ok"] = True
            try:
                await cols[0].create_index("exp", expireAfterSeconds=0)
                await cols[1].create_index("exp", expireAfterSeconds=0)
                await cols[1].create_index([("c", 1), ("i", 1)], unique=True)
            except Exception as e:
                logger.warning("room index: %s", e)
        return cols

    def rm_exp():
        return datetime.now(timezone.utc) + timedelta(seconds=RM_TTL)

    def rm_pub_d(r: dict) -> dict:
        return {"game": r["g"], "max": r["max"], "seats": [{"n": x["n"]} for x in r.get("seats") or []], "on": bool(r.get("on")), "n": int(r.get("n") or 0)}

    async def api_room_new(request):
        rm_gc()
        b = await rm_body(request)
        g = str(b.get("game") or "")
        if g not in RM_GAMES:
            return jerr("game")
        mx = max(2, min(RM_GAMES[g], int(b.get("max") or 2)))
        pid = secrets.token_urlsafe(9)
        seat0 = {"pid": pid, "n": str(b.get("name") or "Player 1")[:16]}
        cfg = b.get("cfg") if isinstance(b.get("cfg"), dict) else {}
        cols = await rm_ready()
        if cols:
            try:
                for _ in range(12):
                    code = "".join(secrets.choice("ABCDEFGHJKMNPQRSTUVWXYZ23456789") for _ in range(5))
                    doc = {"_id": code, "g": g, "max": mx, "seats": [seat0], "on": False, "cfg": cfg, "n": 0, "exp": rm_exp()}
                    try:
                        await cols[0].insert_one(doc)
                    except Exception as e:
                        if "duplicate" in str(e).lower() or "E11000" in str(e):
                            continue
                        raise
                    return web.json_response({"ok": True, "code": code, "pid": pid, "seat": 0, **rm_pub_d(doc)}, headers={"Cache-Control": "no-store"})
            except Exception as e:
                logger.warning("room new (DB) fail, RAM par: %s", e)
        if len(ROOMS) >= RM_MAX:
            return web.json_response({"ok": False, "error": "busy"})
        code = ""
        for _ in range(20):
            code = "".join(secrets.choice("ABCDEFGHJKMNPQRSTUVWXYZ23456789") for _ in range(5))
            if code not in ROOMS:
                break
        ROOMS[code] = {"g": g, "max": mx, "seats": [seat0], "ev": [], "base": 0, "on": False, "at": time.time(), "cfg": cfg}
        return web.json_response({"ok": True, "code": code, "pid": pid, "seat": 0, **rm_pub(ROOMS[code])}, headers={"Cache-Control": "no-store"})

    def rm_code(b) -> str:
        return re.sub(r"[^A-Z0-9]", "", str(b.get("code") or "").upper())[:8]

    async def api_room_join(request):
        if not rm_lim(request):
            return jerr("slow", 429)
        b = await rm_body(request)
        code = rm_code(b)
        name = str(b.get("name") or "")[:16]
        pid = str(b.get("pid") or "")
        if code not in ROOMS:
            cols = await rm_ready()
            if cols:
                try:
                    r = await cols[0].find_one({"_id": code})
                    if not r or str(b.get("game") or r["g"]) != r["g"]:
                        return web.json_response({"ok": False, "error": "nahi_mila"})
                    for i, x in enumerate(r["seats"]):
                        if pid and x["pid"] == pid:          # wapas aaya (net gaya tha)
                            await cols[0].update_one({"_id": code}, {"$set": {"exp": rm_exp()}})
                            return web.json_response({"ok": True, "code": code, "pid": pid, "seat": i, "cfg": r.get("cfg") or {}, **rm_pub_d(r)},
                                                     headers={"Cache-Control": "no-store"})
                    npid = secrets.token_urlsafe(9)
                    r2 = await cols[0].find_one_and_update(
                        {"_id": code, "on": False, "seats.%d" % (int(r["max"]) - 1): {"$exists": False}},
                        {"$push": {"seats": {"pid": npid, "n": name or "Player %d" % (len(r["seats"]) + 1)}}, "$set": {"exp": rm_exp()}},
                        return_document=ReturnDocument.AFTER)
                    if not r2:
                        return web.json_response({"ok": False, "error": "bhara"})
                    seat = next(i for i, x in enumerate(r2["seats"]) if x["pid"] == npid)
                    return web.json_response({"ok": True, "code": code, "pid": npid, "seat": seat, "cfg": r2.get("cfg") or {}, **rm_pub_d(r2)},
                                             headers={"Cache-Control": "no-store"})
                except Exception as e:
                    logger.warning("room join (DB): %s", e)
                    return web.json_response({"ok": False, "error": "busy"})
        r = ROOMS.get(code)
        if not r or str(b.get("game") or r["g"]) != r["g"]:
            return web.json_response({"ok": False, "error": "nahi_mila"})
        for i, x in enumerate(r["seats"]):
            if pid and x["pid"] == pid:          # wapas aaya (net gaya tha)
                r["at"] = time.time()
                return web.json_response({"ok": True, "code": code, "pid": pid, "seat": i, "cfg": r["cfg"], **rm_pub(r)})
        if r["on"] or len(r["seats"]) >= r["max"]:
            return web.json_response({"ok": False, "error": "bhara"})
        pid = secrets.token_urlsafe(9)
        r["seats"].append({"pid": pid, "n": name or "Player %d" % (len(r["seats"]) + 1)})
        r["at"] = time.time()
        return web.json_response({"ok": True, "code": code, "pid": pid, "seat": len(r["seats"]) - 1, "cfg": r["cfg"], **rm_pub(r)},
                                 headers={"Cache-Control": "no-store"})

    async def api_room_send(request):
        b = await rm_body(request)
        code = rm_code(b)
        pid = str(b.get("pid") or "")
        d = b.get("d")
        try:
            raw = json.dumps(d, separators=(",", ":"))
        except Exception:
            raw = ""
        if not raw or len(raw) > 1500:
            return jerr("bada")
        if code not in ROOMS:
            cols = await rm_ready()
            if cols:
                try:
                    r0 = await cols[0].find_one({"_id": code}, {"seats": 1})
                    if not r0:
                        return web.json_response({"ok": False, "error": "nahi_mila"})
                    seat = next((i for i, x in enumerate(r0["seats"]) if x["pid"] == pid), -1)
                    if seat < 0:
                        return web.json_response({"ok": False, "error": "seat"})
                    st = {"exp": rm_exp()}
                    if isinstance(d, dict) and d.get("t") == "start" and seat == 0:
                        st["on"] = True
                    r = await cols[0].find_one_and_update({"_id": code}, {"$inc": {"n": 1}, "$set": st}, {"n": 1},
                                                          return_document=ReturnDocument.AFTER)
                    if not r:
                        return web.json_response({"ok": False, "error": "nahi_mila"})
                    i = int(r["n"]) - 1
                    await cols[1].insert_one({"_id": "%s:%d" % (code, i), "c": code, "i": i, "s": seat, "d": d, "at": time.time(), "exp": rm_exp()})
                    return web.json_response({"ok": True, "n": i + 1})
                except Exception as e:
                    logger.warning("room send (DB): %s", e)
                    return web.json_response({"ok": False, "error": "busy"})
        r = ROOMS.get(code)
        if not r:
            return web.json_response({"ok": False, "error": "nahi_mila"})
        seat = next((i for i, x in enumerate(r["seats"]) if x["pid"] == pid), -1)
        if seat < 0:
            return web.json_response({"ok": False, "error": "seat"})
        if isinstance(d, dict) and d.get("t") == "start" and seat == 0:
            r["on"] = True
        r["ev"].append({"s": seat, "d": d})
        if len(r["ev"]) > RM_EV:
            cut = len(r["ev"]) - RM_EV
            r["ev"] = r["ev"][cut:]
            r["base"] += cut
        r["at"] = time.time()
        return web.json_response({"ok": True, "n": len(r["ev"]) + r["base"]})

    async def api_room_poll(request):
        b = await rm_body(request)
        code = rm_code(b)
        try:
            since = max(0, int(b.get("since") or 0))
        except (TypeError, ValueError):
            since = 0
        if code not in ROOMS:
            cols = await rm_ready()
            if cols:
                try:
                    r = await cols[0].find_one({"_id": code}, {"seats.pid": 0, "cfg": 0})
                    if not r:
                        return web.json_response({"ok": False, "error": "nahi_mila"})
                    out, frm = [], since
                    if int(r.get("n") or 0) > since:
                        evs = await cols[1].find({"c": code, "i": {"$gte": since}}, {"_id": 0, "i": 1, "s": 1, "d": 1, "at": 1}).sort("i", 1).to_list(200)
                        if evs and evs[0]["i"] > since and time.time() - float(evs[0].get("at") or 0) > 5:
                            frm = evs[0]["i"]              # purane event mit gaye (40 min) — jo bache hain wahan se
                        nxt = frm
                        for e in evs:                      # sirf lagaataar wale — beech ka abhi likha ja raha ho to agli baar
                            if e["i"] != nxt:
                                break
                            out.append({"s": e["s"], "d": e["d"]})
                            nxt += 1
                    return web.json_response({"ok": True, "ev": out, "from": frm, **rm_pub_d(r)}, headers={"Cache-Control": "no-store"})
                except Exception as e:
                    logger.warning("room poll (DB): %s", e)
                    return web.json_response({"ok": False, "error": "busy"})
        r = ROOMS.get(code)
        if not r:
            return web.json_response({"ok": False, "error": "nahi_mila"})
        i = max(0, since - r["base"])
        return web.json_response({"ok": True, "ev": r["ev"][i:i + 200], "from": max(since, r["base"]), **rm_pub(r)},
                                 headers={"Cache-Control": "no-store"})

    async def api_tg_poll(request):
        if not ctx["db"] or ctx["db"].get("tg_logins") is None:
            return jerr("server start ho raha hai", 503)
        if not app["tg_poll_limiter"].allow(client_ip(request)):
            return jerr("slow down", 429)
        try:
            body = await request.json()
        except Exception:
            return jerr("bad request", 400)
        token = str((body or {}).get("token") or "") if isinstance(body, dict) else ""
        if not re.fullmatch(r"[A-Za-z0-9_\-]{10,40}", token):
            return jerr("bad request", 400)
        coll = ctx["db"]["tg_logins"]
        d = await coll.find_one({"_id": token})
        if not d:
            return jerr("expired", 404)
        if d.get("uid") is None:
            return web.json_response({"ok": True, "pending": True}, headers={"Cache-Control": "no-store"})
        got = await coll.find_one_and_update({"_id": token, "used": {"$ne": True}}, {"$set": {"used": True}})
        if not got:
            return jerr("expired", 404)
        uid = int(d["uid"])
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"name": 1, "banned": 1}) or {}
        if u.get("banned"):
            return jerr("account restricted", 403)
        name = clean_name(u.get("name") or "") or "Friend"
        return auth_resp(uid, name, uid in (ctx.get("admin_uids") or set()), "user")

    # ------------------------------------------------ Publisher (sponsor / task / ad lagwane wale)
    PUB_KINDS = ("task", "ad", "sponsor", "video", "editor")
    URL_OK = re.compile(r"^https?://[^\s<>\"']{4,300}$")
    app["pub_limiter"] = RateLimiter(6)

    def esc(v) -> str:
        return htmllib.escape(str(v or ""), quote=False)

    async def pub_authed(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"], allow_roles=("publisher",))
        return uid, body, err

    def req_view(d):
        return {"id": str(d["_id"]), "kind": d.get("kind"), "title": d.get("title"), "desc": d.get("desc"),
                "link": d.get("link"), "budget": d.get("budget"), "status": d.get("status", "new"),
                "at": iso(d.get("created"))}

    def msg_view(d):
        return {"from": d.get("from"), "text": d.get("text"), "at": iso(d.get("at"))}

    async def company_of(uid: int) -> str:
        acc = await ctx["db"]["app_accounts"].find_one({"_id": uid}, {"company": 1, "name": 1, "email": 1}) or {}
        return acc.get("company") or acc.get("name") or "Publisher"

    async def api_pub_me(request):
        uid, _b, err = await pub_authed(request)
        if err:
            return err
        db = ctx["db"]
        reqs = [req_view(d) async for d in db["pub_requests"].find({"pub": uid}).sort("created", -1).limit(30)]
        msgs = [msg_view(d) async for d in db["pub_msgs"].find({"pub": uid}).sort("at", -1).limit(40)]
        msgs.reverse()
        return web.json_response({"ok": True, "company": await company_of(uid), "requests": reqs, "msgs": msgs,
                                  "contact": {"telegram": "@asbhaibsr", "email": "arshadbulandshahr@gmail.com"}},
                                 headers={"Cache-Control": "no-store"})

    async def api_pub_submit(request):
        uid, body, err = await pub_authed(request)
        if err:
            return err
        if not app["pub_limiter"].allow(str(uid)):
            return jerr("thodi der baad try karein", 429)
        kind = str(body.get("kind") or "")
        title, desc = clean_name(body.get("title"))[:80], str(body.get("desc") or "").strip()[:800]
        link = str(body.get("link") or "").strip()
        budget, contact = str(body.get("budget") or "").strip()[:60], str(body.get("contact") or "").strip()[:80]
        if kind not in PUB_KINDS:
            return jerr("type chunein", 400)
        if len(title) < 3:
            return jerr("title kam se kam 3 akshar ka likhein", 400)
        if len(desc) < 10:
            return jerr("description thoda detail me likhein (kam se kam 10 akshar)", 400)
        if not URL_OK.match(link):
            return jerr("sahi https link daalein", 400)
        if body.get("accept") is not True:
            return jerr("Content Policy accept karein", 400)
        db = ctx["db"]
        since = datetime.now(timezone.utc) - timedelta(hours=24)
        if await db["pub_requests"].count_documents({"pub": uid, "created": {"$gte": since}}, limit=15) >= 15:
            return jerr("aaj ke liye request limit poori ho gayi", 429)
        rid = "r" + format(int(time.time() * 1000), "x")
        await db["pub_requests"].insert_one({"_id": rid, "pub": uid, "kind": kind, "title": title, "desc": desc,
                                             "link": link, "budget": budget, "contact": contact, "status": "new",
                                             "created": datetime.now(timezone.utc)})
        co = await company_of(uid)
        await notify_admin_tg(
            f"📢 <b>Naya Publisher Request</b>\n👤 {esc(co)}\n🧩 {esc(kind)}\n📝 {esc(title)}\n🔗 {esc(link)}\n"
            f"💰 {esc(budget) or '-'}\n📞 {esc(contact) or '-'}\n\nApp → Admin Panel → Publishers me dekhein.")
        return web.json_response({"ok": True, "id": rid}, headers={"Cache-Control": "no-store"})

    async def api_pub_msg(request):
        uid, body, err = await pub_authed(request)
        if err:
            return err
        if not app["pub_limiter"].allow("m" + str(uid)):
            return jerr("thodi der baad try karein", 429)
        text = str(body.get("text") or "").strip()[:500]
        if not text:
            return jerr("message likhein", 400)
        await ctx["db"]["pub_msgs"].insert_one({"pub": uid, "from": "pub", "text": text, "at": datetime.now(timezone.utc)})
        await notify_admin_tg(f"💬 <b>Publisher message</b> — {esc(await company_of(uid))}\n\n{esc(text)}\n\nJawab: App → Admin Panel → Publishers.")
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ Admin panel (app ke andar)
    def ad_view(d):
        return {"id": str(d["_id"]), "title": d.get("title"), "desc": d.get("desc"), "code": d.get("code") or "",
                "buttons": d.get("buttons") or [], "spins": int(d.get("spins") or 0),
                "money_p": int(d.get("money_p") or 0), "limit": int(d.get("limit") or 0),
                "done": int(d.get("done_count") or 0), "active": bool(d.get("active")), "proof": bool(d.get("proof")),
                "cat": d.get("cat") or ""}

    async def api_admin_ads(request):
        uid, _b, err = await admin_authed(request)
        if err:
            return err
        rows = [ad_view(d) async for d in ctx["db"]["ads"].find({}).sort("created_at", -1).limit(60)]
        return web.json_response({"ok": True, "ads": rows}, headers={"Cache-Control": "no-store"})

    async def api_admin_ad_save(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        title, desc = " ".join(str(body.get("title") or "").split())[:300], str(body.get("desc") or "").strip()[:4000]
        code = str(body.get("code") or "").strip()[:40] or None
        if not title or not desc:
            return jerr("title aur description zaroori hain", 400)
        btns = []
        for b in (body.get("buttons") or [])[:4]:
            if isinstance(b, dict) and URL_OK.match(str(b.get("url") or "")):
                btns.append(dict({"label": clean_name(b.get("label"))[:20] or "Open", "url": str(b["url"])},
                                 **({"show": True} if b.get("show") else {})))
        try:
            spins = int(body.get("spins") or 0)
            limit = int(body.get("limit") or 0)
            money_p = int(body.get("points")) if str(body.get("points") or "").strip() else int(round(float(body.get("money") or 0) * 100))
        except (TypeError, ValueError):
            return jerr("spins / limit / ₹ number me likhein", 400)
        if not (0 <= spins <= 20 and 0 <= limit <= 100000 and 0 <= money_p <= 50000):
            return jerr("spins 0-20, limit 0-100000, points 0-50,000 ke beech rakhein", 400)
        fields = {"title": title, "desc": desc, "code": code, "buttons": btns, "spins": spins, "proof": bool(body.get("proof")),
                  "money_p": money_p, "limit": limit, "cat": str(body.get("cat") or "") if str(body.get("cat") or "") in AD_CATS else ""}
        ads_c = ctx["db"]["ads"]
        aid = str(body.get("id") or "")[:24]
        if aid:
            await ads_c.update_one({"_id": aid}, {"$set": fields})
        else:
            aid = "a" + format(int(time.time() * 1000), "x")
            await ads_c.insert_one({"_id": aid, "active": True, "done_count": 0,
                                    "created_at": datetime.now(timezone.utc), **fields})
        bump_live()
        return web.json_response({"ok": True, "id": aid}, headers={"Cache-Control": "no-store"})

    async def api_admin_ad_toggle(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        await ctx["db"]["ads"].update_one({"_id": str(body.get("id") or "")[:24]}, {"$set": {"active": bool(body.get("active"))}})
        bump_live()
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def api_admin_ad_delete(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        await ctx["db"]["ads"].delete_one({"_id": str(body.get("id") or "")[:24]})
        bump_live()
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def api_admin_pubs(request):
        uid, _b, err = await admin_authed(request)
        if err:
            return err
        db = ctx["db"]
        names: dict = {}

        async def nm(pid):
            if pid not in names:
                names[pid] = await company_of(pid)
            return names[pid]
        reqs = []
        async for d in db["pub_requests"].find({}).sort("created", -1).limit(50):
            v = req_view(d)
            v.update(pub=d.get("pub"), company=await nm(d.get("pub")), contact=d.get("contact") or "")
            reqs.append(v)
        msgs = []
        async for d in db["pub_msgs"].find({}).sort("at", -1).limit(60):
            v = msg_view(d)
            v.update(pub=d.get("pub"), company=await nm(d.get("pub")))
            msgs.append(v)
        return web.json_response({"ok": True, "requests": reqs, "msgs": msgs}, headers={"Cache-Control": "no-store"})

    async def api_admin_pub_status(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        rid, status = str(body.get("id") or "")[:24], str(body.get("status") or "")
        if status not in ("new", "approved", "live", "done", "rejected"):
            return jerr("galat status", 400)
        r = await ctx["db"]["pub_requests"].find_one({"_id": rid})
        if not r:
            return jerr("request nahi mili", 404)
        await ctx["db"]["pub_requests"].update_one({"_id": rid}, {"$set": {"status": status}})
        await ctx["db"]["pub_msgs"].insert_one({"pub": r["pub"], "from": "admin",
                                                "text": f"Aapki request “{r.get('title')}” ka status: {status.upper()}",
                                                "at": datetime.now(timezone.utc)})
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def api_admin_pub_reply(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        try:
            pid = int(body.get("pub"))
        except (TypeError, ValueError):
            return jerr("bad request", 400)
        text = str(body.get("text") or "").strip()[:500]
        if not text:
            return jerr("message likhein", 400)
        await ctx["db"]["pub_msgs"].insert_one({"pub": pid, "from": "admin", "text": text, "at": datetime.now(timezone.utc)})
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ account delete (Play Store ki zaroorat)
    async def api_account_delete(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"], allow_roles=("user", "publisher"))
        if err:
            return err
        if str(body.get("confirm") or "").strip().upper() != "DELETE":
            return jerr("confirm me DELETE likhein", 400)
        if uid < APP_UID_BASE:
            return jerr("Telegram account ka data hatane ke liye support se contact karein: @asbhaibsr", 400)
        db = ctx["db"]
        await db["app_accounts"].delete_one({"_id": uid})
        for col, flt in (("inbox", {"uid": uid}), ("pub_msgs", {"pub": uid})):
            if db.get(col) is not None:
                await db[col].delete_many(flt)
        await db["users"].update_one({"_id": uid}, {"$set": {"name": "Deleted user", "banned": True,
                                                              "deleted_at": datetime.now(timezone.utc)},
                                                    "$unset": {"username": ""}})
        refcode_cache.pop(uid, None)
        admin_cache.pop(uid, None)
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ legal pages (Play Store)
    LEGAL = {n: (static_dir / (n + ".html")).read_bytes() if (static_dir / (n + ".html")).exists() else b"<h1>Coming soon</h1>"
             for n in ("privacy", "terms", "delete-account", "games-privacy", "games-support", "b64-tool")}

    def legal_handler(name):
        async def h(_request):
            return web.Response(body=LEGAL[name], content_type="text/html", charset="utf-8",
                                headers={"Cache-Control": "public, max-age=600"})
        return h

    PB_UID = ("uid", "user_id", "userid", "userID", "subid", "sub_id", "sub1", "s1", "aff_sub", "ml_sub1", "ext_user_id", "player_id")
    PB_TX = ("tx", "txid", "tx_id", "transaction_id", "transactionID", "trans_id", "transid", "click_id", "conversion_id", "lead_id")
    PB_PTS = ("points", "currency", "currencyAmount", "reward", "virtual_currency", "coins", "amount_local")
    PB_USD = ("payout", "revenue", "amount", "usd", "payout_usd", "sum")
    PB_REV = ("2", "-1", "reversed", "reversal", "chargeback", "rejected", "declined", "fraud", "cancel", "cancelled", "canceled", "reject")
    PB_OK = ("1", "credit", "credited", "approved", "accepted", "completed", "complete", "success", "ok", "paid", "reward")

    def timewall_sig_ok(request, q: dict, secret: str) -> bool:
        """TimeWall {signature}: HMAC-SHA256(secret, URL-tak-? + sorted(naam+value) bina signature)."""
        sig = str(q.get("signature") or "").lower()
        if not sig:
            return False
        base = str((ctx.get("public") or {}).get("app_url") or "").rstrip("/") + request.path
        parts = "".join(k + str(q[k]) for k in sorted(k for k in q if k != "signature"))
        want = hmac.new(secret.encode(), (base + parts).encode(), hashlib.sha256).hexdigest()
        return hmac.compare_digest(want, sig)

    async def mg_postback(request):
        """v16.6: Monetag (Mini App SDK zone) ka postback — har ad dikhne / click par Monetag GET bhejta hai. Sirf ginti: valued (paid) / non_valued, kamai."""
        hooks = ctx.get("hooks") or {}
        db_ = ctx.get("db")
        # v16.6b: Monetag ko HAMESHA turant 200 (URL save karte waqt check / test call me {macros} khali ya waise hi aate hain) — ginti sirf sahi key + asli event par
        q = request.query
        if not db_ or not hooks.get("postback_key") or "{" in str(q.get("event", "")) or not q.get("event"):
            return web.Response(text="ok")
        try:
            want = await asyncio.wait_for(hooks["postback_key"](), 5)
        except Exception:
            return web.Response(text="ok")
        if not want or not hmac.compare_digest(str(q.get("key", "")), str(want)):
            logger.warning("monetag postback bad key from %s", client_ip(request))
            return web.Response(text="ok")
        ev = "click" if q.get("event") == "click" else "imp"
        rv = "v" if q.get("reward") == "valued" else "nv"
        try:
            price = max(0.0, min(5.0, float(q.get("price") or 0)))
        except ValueError:
            price = 0.0
        inc = {f"{ev}_{rv}": 1}
        if rv == "v" and price:
            inc["usd"] = price
        try:
            await db_["config"].update_one({"_id": "mgpb_" + datetime.now(IST).strftime("%Y%m%d")},
                                           {"$inc": inc, "$set": {"t": time.time()}}, upsert=True)
        except Exception:
            logger.exception("monetag postback")
        return web.Response(text="ok")

    async def offer_postback(request):
        """Survey / offer partner yahan batata hai ki user ne offer poora kiya -> points. URL me ?key= secret zaruri."""
        hooks = ctx.get("hooks") or {}
        if not ctx["db"] or not hooks.get("offer_postback"):
            return web.Response(text="0 starting", status=503)
        q = dict(request.query)
        if request.method == "POST":
            try:
                q.update({k: str(v) for k, v in (await request.post()).items()})
            except Exception:
                pass
        want = await hooks["postback_key"]() if hooks.get("postback_key") else ""
        if not want or not hmac.compare_digest(str(q.get("key", "")), str(want)):
            logger.warning("postback bad key from %s", client_ip(request))
            return web.Response(text="0 bad key", status=403)
        net0 = str(request.match_info.get("net", "")).lower()
        tws = os.getenv("TIMEWALL_SECRET", "").strip()
        if net0 == "timewall" and tws and not timewall_sig_ok(request, q, tws):
            logger.warning("timewall postback bad signature from %s", client_ip(request))
            return web.Response(text="0 bad signature", status=403)
        ips = [x.strip() for x in os.getenv("POSTBACK_IPS", "").split(",") if x.strip()]
        if ips and client_ip(request) not in ips:
            return web.Response(text="0 ip", status=403)

        def first(names):
            for k in names:
                if str(q.get(k, "")).strip() != "":
                    return str(q[k]).strip()
            return None
        try:
            uid = int(float(first(PB_UID) or "x"))
        except ValueError:
            return web.Response(text="0 uid", status=400)
        pts_raw, usd_raw = first(PB_PTS), first(PB_USD)
        try:
            pts_v = int(round(float(pts_raw))) if pts_raw is not None else None
            usd = float(usd_raw) if usd_raw is not None else 0.0
        except ValueError:
            return web.Response(text="0 amount", status=400)
        st = str(first(("status", "type", "state", "event")) or "1").lower()
        reverse = st in PB_REV or (pts_v is not None and pts_v < 0) or usd < 0
        if not reverse and st not in PB_OK:      # hold / pending / hold_cancelled / anjaana type: abhi points nahi
            logger.info("postback %s uid=%s type=%s — skip", net0, uid, st)
            return web.Response(text="1")
        try:
            r = await hooks["offer_postback"](request.match_info.get("net", "partner"), uid, first(PB_TX) or "",
                                              abs(pts_v) if pts_v is not None else None, abs(usd), reverse)
        except Exception:
            logger.exception("offer postback")
            return web.Response(text="0 error", status=500)
        logger.info("postback %s uid=%s %s", request.match_info.get("net"), uid, r)
        if not r.get("ok"):
            return web.Response(text="0 " + str(r.get("error", "fail"))[:40], status=400)
        return web.Response(text="1")

    RULES_TPL = (static_dir / "rules.html").read_text(encoding="utf-8") if (static_dir / "rules.html").exists() else "<h1>Rules</h1>"

    async def rules_page(_request):
        """Giveaway & Reward Rules — Bonus Wheel ke odds live (wahi jo server use karta hai)."""
        pub = ctx.get("public") or {}

        def name(p):
            return "Agli baar (no points)" if p == 0 else f"{p:,} pts"

        rows = []
        for o in sorted(pub.get("spin_bonus") or [], key=lambda x: x["p"]):
            need = []
            if o.get("streak"):
                need.append(f'{int(o["streak"])}+ day streak')
            if o.get("refs"):
                need.append(f'{int(o["refs"])}+ confirmed friends')
            rows.append(f'<tr><td>{htmllib.escape(name(int(o["p"])))}</td><td class="n">{float(o["pct"]):g}%</td>'
                        f'<td>{htmllib.escape(" and ".join(need) or "everyone")}</td></tr>')
        mp = int(pub.get("min_withdraw_p") or 5000)
        fill = {
            "{{ODDS}}": "\n".join(rows) or '<tr><td colspan="3">—</td></tr>',
            "{{HIGH}}": str(int(pub.get("spin_high_chance") or 20)),
            "{{LOOP}}": htmllib.escape(" → ".join(name(int(x)) for x in (pub.get("spin_loop") or []))) or "—",
            "{{BIG}}": f"{int(pub.get('big_spin_p') or 4000):,} points",
            "{{WB}}": f"{int(pub.get('welcome_bonus_p') or 500):,} points",
            "{{WIN}}": str(int(pub.get('welcome_bonus_in') or 3)),
            "{{GAMER}}": htmllib.escape(", ".join(f"{x[1]} — {int(x[0]) / 3600:g} hours in the month → {int(x[2]):,} points"
                                                   for x in (pub.get("gamer_tiers") or []))) or "—",
            "{{GCAP}}": f"{int(pub.get('gamer_day_cap_s') or 7200) / 3600:g} hours",
            "{{CGPTS}}": f"{int((ctx.get('chgoal') or {}).get('pts') or 0):,} points",
            "{{CGSTEP}}": f"{int((ctx.get('chgoal') or {}).get('step') or 1000):,}",
            "{{UNLOCKFEE}}": str(int(pub.get("wd_unlock_fee") or 40)),
            "{{WELCOME}}": " → ".join(f"{int(x):,} pts" for x in (pub.get("spin_welcome_seq") or [])) or "—",
            "{{WINDOW}}": str(int(pub.get("lucky_window") or 10)),
            "{{REF_PTS}}": f"{int(pub.get('ref_reward_p') or 0):,} points",
            "{{FRIEND_PTS}}": f"{int(pub.get('ref_friend_bonus') or 0):,} points",
            "{{REF_RULE}}": htmllib.escape(str(pub.get("ref_rule") or "completes the required activity")),
            "{{MIN_PTS}}": f"{mp:,} points (₹{mp / 100:g})",
            "{{PCT}}": str(int(pub.get("ref_pct") or 0)),
            "{{BOT}}": htmllib.escape(str(pub.get("bot_username") or "ASBFreeCodesBot")),
            "{{CHANNEL}}": htmllib.escape(str(pub.get("channel_link") or "")),
        }
        html_ = RULES_TPL
        for k, v in fill.items():
            html_ = html_.replace(k, v)
        return web.Response(text=html_, content_type="text/html", charset="utf-8", headers={"Cache-Control": "public, max-age=300"})


    # ------------------------------------------------ 📲 Push notifications (Web Push, VAPID — bina kisi paid service)
    push_state: dict = {"vapid": None}

    async def vapid_keys():
        """VAPID key pair: pehli baar bana kar DB (config) me save; baad me wahi use hoti hai."""
        if push_state["vapid"]:
            return push_state["vapid"]
        cfgc = ctx["db"].get("config") if ctx["db"] else None
        if cfgc is None:
            return None
        doc = await cfgc.find_one({"_id": "vapid"})
        if not doc:
            pem, pub = webpush_new_keys()
            doc = {"_id": "vapid", "pem": pem, "pub": pub}
            try:
                await cfgc.insert_one(doc)
            except DuplicateKeyError:
                doc = await cfgc.find_one({"_id": "vapid"})
        push_state["vapid"] = (load_vapid_private(doc["pem"]), doc["pub"])
        return push_state["vapid"]

    async def api_push_key(request):
        keys = await vapid_keys()
        if not keys:
            return jerr("starting", 503)
        return web.json_response({"ok": True, "key": keys[1]}, headers={"Cache-Control": "public, max-age=3600"})

    async def api_push_sub(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"], allow_roles=("user", "publisher"))
        if err:
            return err
        sub = body.get("sub") if isinstance(body.get("sub"), dict) else {}
        ep = str(sub.get("endpoint") or "")
        keys = sub.get("keys") if isinstance(sub.get("keys"), dict) else {}
        p256, auth = str(keys.get("p256dh") or ""), str(keys.get("auth") or "")
        if not re.match(r"^https://[^\s]{10,700}$", ep) or not (60 <= len(p256) <= 120) or not (16 <= len(auth) <= 40):
            return jerr("bad subscription", 400)
        sid = hashlib.sha256(ep.encode()).hexdigest()[:32]
        await ctx["db"]["push_subs"].update_one(
            {"_id": sid}, {"$set": {"uid": uid, "ep": ep, "p256dh": p256, "auth": auth, "at": datetime.now(timezone.utc)}},
            upsert=True)
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    push_http: dict = {"session": None}

    async def push_send(title: str, body: str, url: str = "/", uids=None, image: str = "") -> dict:
        """Sabko (uids=None) ya kuch users ko push bhejo. Expired subscription apne aap hat jati hai."""
        out = {"sent": 0, "gone": 0, "fail": 0}
        db = ctx["db"]
        if not db or db.get("push_subs") is None:
            return out
        keys = await vapid_keys()
        if not keys:
            return out
        priv, pub = keys
        flt = {} if uids is None else {"uid": {"$in": [int(u) for u in uids]}}
        pj = {"asb": 1, "title": title[:80], "body": body[:180], "url": url or "/"}   # asb=1: SW pehchaane ki ye hamara push hai (Monetag ka nahi)
        if image:
            pj["image"] = image[:300]       # photo wala notification: badi rangeen photo dikhegi
        payload = json.dumps(pj, ensure_ascii=False).encode()
        try:
            import aiohttp as _aiohttp
        except Exception:
            return out
        if push_http["session"] is None or push_http["session"].closed:
            push_http["session"] = _aiohttp.ClientSession(timeout=_aiohttp.ClientTimeout(total=15))
        sess = push_http["session"]
        sem = asyncio.Semaphore(20)
        jwt_cache: dict = {}

        async def one(d):
            async with sem:
                try:
                    aud = re.match(r"^(https://[^/]+)", d["ep"]).group(1)
                    if aud not in jwt_cache:
                        jwt_cache[aud] = vapid_jwt(priv, aud, "mailto:arshadbulandshahr@gmail.com")
                    data = webpush_encrypt(payload, d["p256dh"], d["auth"])
                    async with sess.post(d["ep"], data=data, headers={
                        "Content-Encoding": "aes128gcm", "TTL": "86400", "Urgency": "high",
                        "Content-Type": "application/octet-stream",
                        "Authorization": f"vapid t={jwt_cache[aud]}, k={pub}"}) as r:
                        if r.status in (200, 201, 202):
                            out["sent"] += 1
                        elif r.status in (404, 410):
                            out["gone"] += 1
                            await db["push_subs"].delete_one({"_id": d["_id"]})
                        else:
                            out["fail"] += 1
                            txt = (await r.text())[:160]
                            out["err"] = f"HTTP {r.status} {txt}"
                            if r.status in (401, 403):     # key badal gayi thi — purana jod bekaar, hatao (app dobara jodega)
                                await db["push_subs"].delete_one({"_id": d["_id"]})
                except Exception as e:
                    out["fail"] += 1
                    out["err"] = type(e).__name__ + ": " + str(e)[:120]

        batch = []
        async for d in db["push_subs"].find(flt):
            batch.append(one(d))
            if len(batch) >= 200:
                await asyncio.gather(*batch)
                batch = []
        if batch:
            await asyncio.gather(*batch)
        if out.get("err"):
            logger.warning("push fail: %s (sent=%d fail=%d)", out["err"], out["sent"], out["fail"])
        ctx["push_last"] = dict(out, at=datetime.now(timezone.utc).isoformat())
        return out

    ctx["push"] = push_send
    push_test_at: dict = {}

    async def api_push_test(request):
        """Apne hi phone par test notification — sab theek hai ya nahi, turant pata chale."""
        uid, _tg, body, err = await authed(request, app["uid_limiter"], allow_roles=("user", "publisher"))
        if err:
            return err
        if time.time() - push_test_at.get(uid, 0) < 20:
            return jerr("20 second ruk kar dobara try karo", 429)
        push_test_at[uid] = time.time()
        subs = await ctx["db"]["push_subs"].count_documents({"uid": uid})
        if not subs:
            return web.json_response({"ok": True, "subs": 0, "sent": 0}, headers={"Cache-Control": "no-store"})
        res = await push_send("✅ ASB Rewards — test", "Notification sahi chal rahi hai 🎉 Drop aur winner ki khabar aise hi aayegi.", "/?tab=notif", [uid])
        return web.json_response({"ok": True, "subs": subs, **res}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ app admin: Giveaway / Drops / Withdraw / Broadcast (bot.py ke functions)
    async def api_admin_op(request):
        uid, body, err = await admin_authed(request)
        if err:
            return err
        op = str(body.get("op") or "")
        fn = (ctx.get("admin_api") or {}).get(op)
        if not fn:
            return jerr("unknown op", 400)
        name = clean_name((await ctx["db"]["users"].find_one({"_id": uid}, {"name": 1}) or {}).get("name")) or "Admin"
        try:
            res = await fn({"uid": uid, "name": name}, body.get("args") if isinstance(body.get("args"), dict) else {})
        except Exception:
            logger.exception("admin op %s", op)
            return jerr("server error", 500)
        return web.json_response(res, status=200 if res.get("ok") else 400, headers={"Cache-Control": "no-store"})


    # ------------------------------------------------ 🖼 /m/<id>: bot se bane photo/video link — app ke andar chalte hain
    media_http: dict = {"s": None}
    fpath_cache: dict = {}

    async def _tg_session():
        import aiohttp as _aiohttp
        if media_http["s"] is None or media_http["s"].closed:
            media_http["s"] = _aiohttp.ClientSession(timeout=_aiohttp.ClientTimeout(total=None, sock_connect=10, sock_read=60))
        return media_http["s"]

    media_docs: dict = {}

    async def _media_doc(mid: str):
        if not re.fullmatch(r"[A-Za-z0-9]{4,16}", mid or "") or not ctx["db"] or ctx["db"].get("media") is None:
            return None
        hit = media_docs.get(mid)
        if hit and time.time() - hit[1] < 300:            # video ke kai range request = DB par baar-baar nahi
            return hit[0]
        d = await ctx["db"]["media"].find_one({"_id": mid})
        if len(media_docs) > 3000:
            media_docs.clear()
        media_docs[mid] = (d, time.time())
        return d

    (ctx.setdefault("hooks", {}))["media_forget"] = lambda mid: media_docs.pop(mid, None)

    # ---- 📼 badi video (20MB+): Telegram MTProto se tukdon (512KB) me — pura file server par nahi aata
    mt = {"c": None, "fail": 0.0, "lock": asyncio.Lock(), "ch": {}}
    mt_sem = asyncio.Semaphore(int(os.getenv("MT_STREAMS", "25")))     # ek saath kitne video tukde (Koyeb me MT_STREAMS se badlo)
    MT_REQ = 512 * 1024

    async def _mt_client():
        cfg = ctx.get("mtproto")
        if not cfg:
            return None
        c = mt["c"]
        if c is not None and c.is_connected():
            return c
        if time.time() - mt["fail"] < 120:
            return None
        async with mt["lock"]:
            c = mt["c"]
            if c is not None and c.is_connected():
                return c
            try:
                from telethon import TelegramClient
                from telethon.sessions import StringSession
            except Exception:
                logger.warning("telethon install nahi — 20MB se badi video band")
                mt["fail"] = time.time()
                return None
            conf = ctx["db"]["config"]
            saved = ((await conf.find_one({"_id": "mt_session"})) or {}).get("s") or ""
            try:
                try:
                    c = TelegramClient(StringSession(saved), int(cfg["api_id"]), str(cfg["api_hash"]), receive_updates=False)
                except TypeError:
                    c = TelegramClient(StringSession(saved), int(cfg["api_id"]), str(cfg["api_hash"]))
                await c.start(bot_token=ctx["bot_token"])
                ss = c.session.save()
                if ss and ss != saved:
                    await conf.replace_one({"_id": "mt_session"}, {"_id": "mt_session", "s": ss}, upsert=True)
                mt["c"] = c
                return c
            except Exception:
                logger.exception("mtproto start")
                mt["fail"] = time.time()
                return None

    async def _mt_document(c, chat, msg_id):
        from telethon.tl import functions, types as tlt
        key = (int(chat), int(msg_id))
        hit = mt["ch"].get(key)
        if hit and time.time() - hit[1] < 1800:
            return hit[0]
        cs = str(chat)
        ch_id = int(cs[4:]) if cs.startswith("-100") else abs(int(chat))
        res = await c(functions.channels.GetChannelsRequest(id=[tlt.InputChannel(ch_id, 0)]))     # bot: access_hash 0 chalta hai
        ch = res.chats[0]
        got = await c(functions.channels.GetMessagesRequest(channel=tlt.InputChannel(ch.id, ch.access_hash), id=[tlt.InputMessageID(int(msg_id))]))
        m = (got.messages or [None])[0]
        media = getattr(m, "media", None)
        docu = getattr(media, "document", None) or getattr(media, "photo", None)
        if docu is None:
            return None
        if len(mt["ch"]) > 500:
            mt["ch"].clear()
        mt["ch"][key] = (docu, time.time())
        return docu

    async def _mt_stream(request, doc):
        if not doc.get("chat") or not doc.get("msg"):
            return web.Response(status=404, text="Ye video ab nahi mili")
        c = await _mt_client()
        if c is None:
            return web.Response(status=503, text="Badi video abhi nahi chal rahi, thodi der baad try karo")
        try:
            docu = await _mt_document(c, doc["chat"], doc["msg"])
        except Exception:
            logger.exception("mt document")
            docu = None
        if docu is None:
            return web.Response(status=404, text="Ye video ab nahi mili")
        size = int(getattr(docu, "size", 0) or doc.get("size") or 0)
        if size <= 0:
            return web.Response(status=502)
        start, end, part = 0, size - 1, False
        rng = re.match(r"bytes=(\d*)-(\d*)", request.headers.get("Range", ""))
        if rng and (rng.group(1) or rng.group(2)):
            part = True
            if rng.group(1):
                start = int(rng.group(1))
                end = min(int(rng.group(2)), size - 1) if rng.group(2) else size - 1
            else:
                start = max(0, size - int(rng.group(2)))
            end = min(end, start + 8 * 1024 * 1024 - 1)     # ek request me max 8MB — player khud aage maang leta hai
            if start >= size or end < start:
                return web.Response(status=416, headers={"Content-Range": f"bytes */{size}"})
        try:
            await asyncio.wait_for(mt_sem.acquire(), 25)
        except asyncio.TimeoutError:
            return web.Response(status=503, text="Abhi bahut log video dekh rahe hain, thodi der baad try karo")
        try:
            resp = web.StreamResponse(status=206 if part else 200)
            resp.content_type = doc.get("mime") or getattr(docu, "mime_type", None) or "video/mp4"
            resp.headers["Accept-Ranges"] = "bytes"
            resp.headers["Content-Length"] = str(end - start + 1)
            if part:
                resp.headers["Content-Range"] = f"bytes {start}-{end}/{size}"
            resp.headers["Cache-Control"] = "public, max-age=86400"
            await resp.prepare(request)
            aligned = start - start % MT_REQ
            skip, left = start - aligned, end - start + 1
            async for chunk in c.iter_download(docu, offset=aligned, request_size=MT_REQ, chunk_size=MT_REQ, file_size=size):
                if skip:
                    chunk, skip = chunk[skip:], 0
                if len(chunk) > left:
                    chunk = chunk[:left]
                await resp.write(chunk)
                left -= len(chunk)
                if left <= 0:
                    break
            await resp.write_eof()
            return resp
        except (ConnectionResetError, asyncio.CancelledError):
            raise
        except Exception:
            logger.exception("mt stream")
            return web.Response(status=502)
        finally:
            mt_sem.release()

    def _linkify(h: str) -> str:
        return re.sub(r'(?<!href=")(?<!">)(https?://[^\s<"]+)', r'<a href="\1" target="_blank" rel="noopener">\1</a>', h or "")

    async def media_info(request):
        """App ke andar seedha dikhane ke liye (task ke upar video/photo/text ka box)."""
        mid = request.match_info.get("mid", "")
        doc = await _media_doc(mid)
        if not doc:
            return web.json_response({"ok": False}, status=404)
        return web.json_response({"ok": True, "kind": doc.get("kind") or "file", "mime": doc.get("mime") or "",
                                  "size": int(doc.get("size") or 0), "html": _linkify(doc.get("html") or ""),
                                  "raw": f"/m/{mid}/raw"}, headers={"Cache-Control": "public, max-age=300"})

    async def _file_path(file_id: str):
        hit = fpath_cache.get(file_id)
        if hit and time.time() - hit[1] < 3000:     # Telegram file link ~1 ghanta chalta hai
            return hit[0]
        sess = await _tg_session()
        async with sess.get(f"https://api.telegram.org/bot{ctx['bot_token']}/getFile", params={"file_id": file_id}) as r:
            data = await r.json(content_type=None)
        fp = (data or {}).get("result", {}).get("file_path") if (data or {}).get("ok") else None
        if fp:
            if len(fpath_cache) > 2000:
                fpath_cache.clear()
            fpath_cache[file_id] = (fp, time.time())
        return fp

    async def api_admin_upload(request):
        """Admin Panel se photo/video upload -> Telegram log channel -> app link (/m/<id>). 20MB tak."""
        tu = verify_token(app_secret, request.headers.get("X-Token", ""))
        if not tu and request.headers.get("X-Init-Data"):     # v0: Telegram Mini App wala admin bhi (event / poster ki photo)
            tu = verify_init_data(request.headers.get("X-Init-Data", "")[:4096], ctx["bot_token"])
        if not tu:
            return jerr("unauthorized", 401)
        uid = int(tu["id"])
        if not await is_admin(uid):
            return jerr("sirf admin", 403)
        hooks = ctx.get("hooks") or {}
        if not hooks.get("media_save") or not hooks.get("media_chat"):
            return jerr("server start ho raha hai", 503)
        try:
            reader = await request.multipart()
            part = await reader.next()
            while part is not None and part.name != "file":
                part = await reader.next()
        except Exception:
            return jerr("file nahi mili", 400)
        if part is None:
            return jerr("file nahi mili", 400)
        fname = (part.filename or "file")[:80]
        mime = part.headers.get("Content-Type", "application/octet-stream")
        buf = bytearray()
        while True:
            chunk = await part.read_chunk(256 * 1024)
            if not chunk:
                break
            buf += chunk
            if len(buf) > 20 * 1024 * 1024:
                return jerr("File 20MB se badi hai — chhoti (compress) karke daalo", 413)
        if not buf:
            return jerr("khali file", 400)
        url, kind, er = await _store_media(bytes(buf), fname, mime, uid)
        if er:
            return jerr(er, 502)
        return web.json_response({"ok": True, "url": url, "kind": kind}, headers={"Cache-Control": "no-store"})

    async def _store_media(buf: bytes, fname: str, mime: str, uid: int):
        """Photo / video -> Telegram log channel -> (app link /m/<id>, kind, ""). Galti par (None, "", wajah)."""
        hooks = ctx.get("hooks") or {}
        kind = "video" if mime.startswith("video/") else ("photo" if mime.startswith("image/") and "gif" not in mime else "file")
        if kind != "file" and media_kind(buf) != ("image" if kind == "photo" else "video"):
            kind, mime = "file", "application/octet-stream"     # v80: andar kuch aur nikla — document ki tarah, photo / video nahi
        method, field = {"video": ("sendVideo", "video"), "photo": ("sendPhoto", "photo"), "file": ("sendDocument", "document")}[kind]
        import aiohttp as _aiohttp
        chat = hooks["media_chat"]()
        form = _aiohttp.FormData()
        form.add_field("chat_id", str(chat))
        form.add_field(field, bytes(buf), filename=fname, content_type=mime)
        if kind == "video":
            form.add_field("supports_streaming", "true")
        sess = await _tg_session()
        try:
            async with sess.post(f"https://api.telegram.org/bot{ctx['bot_token']}/{method}", data=form) as r:
                data = await r.json(content_type=None)
        except Exception:
            logger.exception("tg upload")
            return None, "", "Telegram tak file nahi pahunchi, dobara try karo"
        if not (data or {}).get("ok"):
            return None, "", "Telegram ne file nahi li: " + str((data or {}).get("description") or "")[:120]
        res = data["result"]
        if kind == "photo":
            fid = res["photo"][-1]["file_id"]
        else:
            obj = res.get("video") or res.get("animation") or res.get("document") or {}
            fid = obj.get("file_id")
        if not fid:
            return None, "", "file id nahi mili"
        url = await hooks["media_save"](fid, kind, mime, len(buf), chat, res.get("message_id"), uid)
        return url, kind, ""

    grab_gap: dict = {}

    async def api_admin_grab(request):
        """v0 (Asad: "banner wali image nahi aa rahi"): admin ka link (Drive / Telegram post / Dropbox / imgbb / ChatGPT…)
        -> server asli photo / video laata hai -> log channel me save -> hamesha chalne wala /m/ link."""
        tu = verify_token(app_secret, request.headers.get("X-Token", ""))
        if not tu and request.headers.get("X-Init-Data"):
            tu = verify_init_data(request.headers.get("X-Init-Data", "")[:4096], ctx["bot_token"])
        if not tu:
            return jerr("unauthorized", 401)
        uid = int(tu["id"])
        if not await is_admin(uid):
            return jerr("sirf admin", 403)
        hooks = ctx.get("hooks") or {}
        if not hooks.get("media_save") or not hooks.get("media_chat"):
            return jerr("server start ho raha hai", 503)
        try:
            b = await request.json()
        except Exception:
            b = {}
        link = str((b or {}).get("url") or "").strip()[:2000]
        if not re.match(r"^https?://", link, re.I):
            return web.json_response({"ok": False, "error": "Poora link do (https:// se)"}, headers={"Cache-Control": "no-store"})
        wait = 1.5 - (time.time() - grab_gap.get(uid, 0))      # ek saath kai link: mana nahi, thoda ruk kar baari-baari
        grab_gap[uid] = time.time() + max(0.0, wait)
        if wait > 0:
            await asyncio.sleep(min(wait, 6))
        try:
            buf, mime, k, _final = await linkgrab.fetch(await _tg_session(), link, media_kind)
        except linkgrab.GrabError as e:
            return web.json_response({"ok": False, "error": str(e)}, headers={"Cache-Control": "no-store"})
        except Exception:
            logger.exception("admin grab")
            return web.json_response({"ok": False, "error": "Link se photo nahi aayi — photo Upload karo"}, headers={"Cache-Control": "no-store"})
        ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/webm": "webm",
               "video/quicktime": "mov"}.get(mime, "mp4" if k == "video" else "jpg")
        url, kind, er = await _store_media(buf, "link." + ext, mime, uid)
        if er:
            return web.json_response({"ok": False, "error": er}, headers={"Cache-Control": "no-store"})
        return web.json_response({"ok": True, "url": url, "kind": kind, "size": len(buf)}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ 📸 Task proof (screenshot): user bheje -> log channel me Approve / Reject / Reply buttons
    proof_rate: dict = {}

    async def api_ad_proof_submit(request):
        # app/browser user: X-Token  ·  Telegram Mini App user: X-Init-Data (Telegram ka initData)
        tu = verify_token(app_secret, request.headers.get("X-Token", "")) or \
            verify_init_data(request.headers.get("X-Init-Data", ""), ctx["bot_token"])
        if not tu or tu.get("role", "user") != "user":
            return jerr("unauthorized", 401)
        uid = int(tu["id"])
        nowt = time.time()
        if nowt - proof_rate.get(uid, 0) < 8:
            return jerr("thoda ruko, phir bhejo", 429)
        proof_rate[uid] = nowt
        if len(proof_rate) > 5000:
            proof_rate.clear()
        hooks = ctx.get("hooks") or {}
        chat = hooks["proof_chat"]() if hooks.get("proof_chat") else None
        if not chat or not ctx.get("db"):
            return jerr("server start ho raha hai", 503)
        db = ctx["db"]
        adid, fname, mime, buf = "", "proof.jpg", "image/jpeg", bytearray()
        try:
            reader = await request.multipart()
            while True:
                part = await reader.next()
                if part is None:
                    break
                if part.name == "ad":
                    adid = (await part.text()).strip()[:24]
                elif part.name == "file":
                    fname = (part.filename or "proof.jpg")[:80]
                    mime = part.headers.get("Content-Type", "image/jpeg")
                    while True:
                        chunk = await part.read_chunk(256 * 1024)
                        if not chunk:
                            break
                        buf += chunk
                        if len(buf) > 8 * 1024 * 1024:
                            return jerr("Screenshot 8MB se badi hai — chhoti karke bhejo", 413)
        except Exception:
            return jerr("file nahi mili", 400)
        if not adid or not buf:
            return jerr("pehle screenshot chuno", 400)
        if not mime.startswith("image/") or "gif" in mime or media_kind(buf) != "image":
            return jerr("sirf photo (screenshot) bhejo", 400)
        u = await db["users"].find_one({"_id": uid}, {"banned": 1, "verified": 1, "name": 1})
        if not u:
            return jerr("pehle register karein", 403)
        if u.get("banned"):
            return jerr("account restricted hai", 403)
        if not u.get("verified"):
            return jerr("pehle bot me Verify karein", 403)
        ad = await db["ads"].find_one({"_id": adid})
        if not ad or not ad.get("active"):
            return jerr("ye task band ho chuka hai", 410)
        if not ad.get("proof"):
            return jerr("is task me proof nahi chahiye", 400)
        pid = f"{adid}:{uid}"
        if await db["ad_done"].find_one({"_id": pid}, {"_id": 1}):
            return jerr("ye task pehle hi complete hai", 409)
        prev = await db["ad_proofs"].find_one({"_id": pid})
        if prev and prev.get("status") == "pending":
            return jerr("aapka proof check ho raha hai — thoda ruko", 409)
        tries = int((prev or {}).get("tries") or 0)
        if tries >= 5:
            return jerr("proof bhejne ki limit poori — admin se sampark karein", 429)
        name = " ".join(str(u.get("name") or "User").split())[:40]
        title = " ".join(str(ad.get("title") or "").split())
        cap = (f"📸 <b>Task Proof</b>  (koshish {tries + 1})\n👤 {esc(name)}  (<code>{uid}</code>)\n"
               f"📝 {esc(title[:140])}\n💰 +{int(ad.get('money_p') or 0)} pts · 🎡 {int(ad.get('spins') or 0)} spin")
        markup = {"inline_keyboard": [[{"text": "✅ Approve", "callback_data": f"ap:ok:{pid}"},
                                       {"text": "❌ Reject", "callback_data": f"ap:no:{pid}"}],
                                      [{"text": "💬 Reply", "callback_data": f"ap:re:{pid}"}]]}
        import aiohttp as _aiohttp
        form = _aiohttp.FormData()
        form.add_field("chat_id", str(chat))
        form.add_field("photo", bytes(buf), filename=fname, content_type=mime)
        form.add_field("caption", cap[:1000])
        form.add_field("parse_mode", "HTML")
        form.add_field("reply_markup", json.dumps(markup))
        sess = await _tg_session()
        try:
            async with sess.post(f"https://api.telegram.org/bot{ctx['bot_token']}/sendPhoto", data=form) as r:
                data = await r.json(content_type=None)
        except Exception:
            logger.exception("proof upload")
            return jerr("Telegram tak photo nahi pahunchi, dobara try karo", 502)
        if not (data or {}).get("ok"):
            logger.warning("proof sendPhoto: %s", str((data or {}).get("description"))[:160])
            return jerr("Proof bhej nahi paye — admin ko batao (log channel me bot admin hona chahiye)", 502)
        res = data["result"]
        try:
            fid = res["photo"][-1]["file_id"]
        except Exception:
            return jerr("photo id nahi mili", 502)
        await db["ad_proofs"].update_one(
            {"_id": pid},
            {"$set": {"ad": adid, "uid": uid, "name": name, "title": title[:200], "status": "pending", "fid": fid,
                      "chat": chat, "mid": res.get("message_id"), "at": datetime.now(timezone.utc),
                      "money_p": int(ad.get("money_p") or 0), "spins": int(ad.get("spins") or 0), "reason": ""},
             "$inc": {"tries": 1}}, upsert=True)
        return web.json_response({"ok": True, "status": "pending"}, headers={"Cache-Control": "no-store"})

    async def api_ad_proofs(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        out = {}
        async for d in ctx["db"]["ad_proofs"].find({"uid": uid}).sort("at", -1).limit(80):
            out[str(d.get("ad"))] = {"st": d.get("status"), "tries": int(d.get("tries") or 0), "why": str(d.get("reason") or "")[:300]}
        return web.json_response({"ok": True, "proofs": out}, headers={"Cache-Control": "no-store"})

    async def api_admin_proof_img(request):
        """Admin Panel me screenshot dikhane ke liye (sirf admin, token header se)."""
        tu = verify_token(app_secret, request.headers.get("X-Token", ""))
        if not tu or not await is_admin(int(tu["id"])):
            return web.Response(status=403)
        d = await ctx["db"]["ad_proofs"].find_one({"_id": str(request.query.get("id", ""))[:60]}, {"fid": 1})
        if not d or not d.get("fid"):
            return web.Response(status=404)
        try:
            fp = await _file_path(d["fid"])
            if not fp:
                return web.Response(status=502)
            sess = await _tg_session()
            async with sess.get(f"https://api.telegram.org/file/bot{ctx['bot_token']}/{fp}") as up:
                if up.status != 200:
                    return web.Response(status=502)
                body = await up.content.read(9 * 1024 * 1024)
        except Exception:
            logger.exception("proof img")
            return web.Response(status=502)
        return web.Response(body=body, content_type="image/jpeg", headers={"Cache-Control": "private, max-age=600"})

    async def media_page(request):
        mid = request.match_info.get("mid", "")
        doc = await _media_doc(mid)
        if not doc:
            return web.Response(status=404, text="Ye link nahi mila", content_type="text/plain")
        raw = f"/m/{mid}/raw"
        cap = _linkify(doc.get("html") or "").replace("\n", "<br>")
        if doc.get("kind") == "text":
            body = '<div class="t">' + (cap or htmllib.escape(doc.get("text") or "")) + '</div>'
            cap = ""
        elif doc.get("kind") == "video":
            body = f'<video src="{raw}" controls playsinline autoplay preload="metadata"></video>'
        elif doc.get("kind") == "photo":
            body = f'<img src="{raw}" alt="">'
        else:
            body = f'<a class="b" href="{raw}">⬇️ File download karo</a>'
        if cap:
            body += '<div class="t c">' + cap + '</div>'
        page = ('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<meta name="theme-color" content="#0b0f1f"><title>ASB Rewards</title><style>'
                'html,body{margin:0;background:#0b0f1f;color:#f3f5ff;font-family:system-ui,sans-serif;min-height:100%}'
                '.w{max-width:720px;margin:0 auto;padding:16px;text-align:center}video,img{width:100%;max-height:78vh;border-radius:16px;background:#000;display:block}'
                '.b{display:block;margin:16px auto 0;padding:14px;border-radius:14px;background:linear-gradient(135deg,#ffc83d,#ff9a1f);color:#2a1600;font-weight:800;text-decoration:none;max-width:320px}'
                '.t{text-align:left;font-size:18px;line-height:1.6;background:#151b36;border:1px solid #2a3360;border-radius:18px;padding:18px 18px 20px;white-space:pre-wrap;word-wrap:break-word}'
                '.t.c{margin-top:14px;font-size:16px}.t a{color:#7cc4ff}.t code,.t pre{background:#0b0f1f;border:1px dashed #ffc83d;color:#ffd76a;padding:2px 8px;border-radius:8px;cursor:pointer;font-size:1.05em}'
                '.ok{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#22c55e;color:#04210f;font-weight:800;padding:10px 18px;border-radius:999px;display:none}'
                '</style></head><body><div class="w">' + body +
                '<a class="b" href="/">🎁 ASB Rewards kholo</a></div><div class="ok" id="ok">✅ Copy ho gaya</div>'
                '<script>document.querySelectorAll(".t code,.t pre").forEach(function(e){e.title="Tap = copy";e.addEventListener("click",function(){'
                'try{navigator.clipboard.writeText(e.textContent);var o=document.getElementById("ok");o.style.display="block";setTimeout(function(){o.style.display="none"},1500)}catch(x){}})})</script>'
                '</body></html>')
        return web.Response(text=page, content_type="text/html", headers={"Cache-Control": "public, max-age=600"})

    async def media_raw(request):
        doc = await _media_doc(request.match_info.get("mid", ""))
        if not doc or not doc.get("file_id"):
            return web.Response(status=404)
        if int(doc.get("size") or 0) > 20 * 1024 * 1024:            # Bot API 20MB se badi nahi deta
            return await _mt_stream(request, doc)
        try:
            fp = await _file_path(doc["file_id"])
        except Exception:
            logger.exception("getFile")
            fp = None
        if not fp:
            if ctx.get("mtproto"):
                return await _mt_stream(request, doc)
            return web.Response(status=502, text="Telegram se file nahi mili, thodi der baad try karo")
        hdr = {}
        if request.headers.get("Range"):
            hdr["Range"] = request.headers["Range"]       # video aage-peeche karne ke liye
        sess = await _tg_session()
        up = await sess.get(f"https://api.telegram.org/file/bot{ctx['bot_token']}/{fp}", headers=hdr)
        try:
            if up.status not in (200, 206):
                fpath_cache.pop(doc["file_id"], None)
                return web.Response(status=502)
            resp = web.StreamResponse(status=up.status)
            resp.content_type = doc.get("mime") or up.headers.get("Content-Type") or "application/octet-stream"
            for h in ("Content-Length", "Content-Range"):
                if up.headers.get(h):
                    resp.headers[h] = up.headers[h]
            resp.headers["Accept-Ranges"] = "bytes"
            resp.headers["Cache-Control"] = "public, max-age=86400"
            await resp.prepare(request)
            async for chunk in up.content.iter_chunked(64 * 1024):
                await resp.write(chunk)
            await resp.write_eof()
            return resp
        finally:
            up.release()

    # ------------------------------------------------ 📺 Rewarded ad (OPTIONAL) — user tick karke khud dekhe to +spin
    # Ad dekhna kabhi zaroori nahi. Gap + roz ki limit + ek-baar-wala nonce + kam se kam dekhne ka time: sab server par.
    AD_SPINS = max(1, int(os.getenv("AD_REWARD_SPINS", "1")))
    AD_GAP = max(0, int(os.getenv("AD_GAP_SEC", "90")))
    AD_DAILY = max(1, int(os.getenv("AD_DAILY_MAX", "10")))
    AD_MIN_WATCH = max(3, int(os.getenv("AD_MIN_WATCH_SEC", "25")))   # v90.8 (Asad): video bonus 25 sec se pehle nahi    # v90: AdsGram ad poora dekhne par hi "done" deta hai — chhote ad (6-10 sec) bhi gine
    ad_nonce: dict = {}

    def ist_day() -> str:
        return datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%Y%m%d")

    def _adr(status: str, **kw):
        return web.json_response({"ok": True, "status": status, **kw}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ ⛏ v106: Khadaan (gufa me gudda) — saara hisaab bot ke khadaan.py me
    app["kh_limiter"] = RateLimiter(120)

    async def kh_action(request, name, build_args):
        uid, _u, body, err = await authed(request, app["kh_limiter"])
        if err:
            return err
        fn = ctx.get("actions", {}).get(name)
        if not fn:
            return jerr("starting", 503)
        args = build_args(uid, body if isinstance(body, dict) else {})
        if args is None:
            return jerr("bad request", 400)
        try:
            res = await fn(*args)
        except Exception:
            logger.exception("khadaan %s", name)
            return web.json_response({"ok": True, "status": "error"}, headers={"Cache-Control": "no-store"})
        if name in ("kh_move", "kh_gstart"):
            _invalidate(uid)
        return web.json_response({"ok": True, **(res or {})}, headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ 🎉 v0: Utsav (tyohaar event) + 📰 posters — saara hisaab bot ke utsav.py me
    app["ut_limiter"] = RateLimiter(90)

    async def ut_action(request):
        act = request.match_info.get("act", "")
        if act not in ("me", "claim", "adstart", "hunt", "code", "top", "pstat"):
            return jerr("not found", 404)
        uid, _u, body, err = await authed(request, app["ut_limiter"])
        if err:
            return err
        b = body if isinstance(body, dict) else {}
        if act == "pstat":
            fn = (ctx.get("hooks") or {}).get("utsav_pstat")
            n = bool(fn and fn(str(b.get("id") or "")[:16], str(b.get("k") or "")[:2], str(uid)))
            return web.json_response({"ok": True, "n": n}, headers={"Cache-Control": "no-store"})
        fn = ctx.get("actions", {}).get("ut_" + act)
        if not fn:
            return jerr("starting", 503)
        try:
            if act == "me":
                res = await fn(uid, bool(b.get("full")))
            elif act == "claim":
                res = await fn(uid, str(b.get("kind") or "")[:8], bool(b.get("x2")), str(b.get("nonce") or "")[:20])
            elif act == "hunt":
                i = b.get("i")
                res = await fn(uid, i if isinstance(i, int) and not isinstance(i, bool) else -1, str(b.get("tok") or "")[:20])
            else:
                res = await fn(uid)
        except Exception:
            logger.exception("utsav %s", act)
            return web.json_response({"ok": True, "status": "error"}, headers={"Cache-Control": "no-store"})
        return web.json_response({"ok": True, **(res or {})}, headers={"Cache-Control": "no-store"})

    app.router.add_post("/api/utsav/{act}", ut_action)

    _ev_tpl: dict = {"m": 0.0, "t": ""}

    async def event_page(request):
        """asbrewards.online/event/<id> — share wala halka page (OG photo + countdown + inaam), phir Mini App / website."""
        eid = str(request.match_info.get("eid", "")).lower()
        fn = (ctx.get("hooks") or {}).get("utsav_page")
        info = None
        if fn and re.fullmatch(r"[a-z0-9-]{3,24}", eid):
            try:
                info = await fn(eid)
            except Exception:
                logger.exception("event page")
        if not info:
            raise web.HTTPFound("/")
        f = static_dir / "event.html"
        try:
            mt = f.stat().st_mtime
            if mt != _ev_tpl["m"]:
                _ev_tpl.update(m=mt, t=_auto_play_versions(f.read_text(encoding="utf-8"), play_dir))
        except OSError:
            raise web.HTTPFound("/?go=utsav")
        pub = ctx.get("public") or {}
        ml = str(pub.get("miniapp_link") or "")
        base = ml.split("?")[0] if re.match(r"https://t\.me/[^/]+/[^/?]+", ml) else f"https://t.me/{pub.get('bot_username') or 'ASBFreeCodesBot'}/Asbrewards"
        host = request.headers.get("X-Forwarded-Host") or request.host or "asbrewards.online"
        site = ("https://" + host.split(",")[0].strip()) if re.fullmatch(r"[A-Za-z0-9.-]{3,80}(:\d+)?", host.split(",")[0].strip()) else "https://asbrewards.online"
        q = lambda v: htmllib.escape(str(v or ""), quote=True)  # noqa: E731
        ended = info.get("phase") == "ended"
        title = str(info.get("title") or "ASB Event")
        desc = ("Event khatam — agla jaldi aa raha hai 🎉" if ended else (str(info.get("sub") or "") or "Roz free tohfa — abhi kholo 🎁"))
        data = {"id": eid, "title": title, "sub": info.get("sub") or "", "phase": info.get("phase"), "start": info.get("start"), "end": info.get("end"),
                "art": info.get("art") or "cu", "emoji": info.get("emoji") or "🎉", "look": info.get("look") or {}, "rw": info.get("rw") or {},
                "rules": info.get("rules") or [], "item": info.get("item") or "", "item_n": info.get("item_n") or [],
                "tg": f"{base}?startapp=ev", "web": "/?go=utsav", "channel": pub.get("channel_link") or ""}
        html_ = (_ev_tpl["t"].replace("{{TITLE}}", q(title)).replace("{{DESC}}", q(desc))
                 .replace("{{OG}}", q(f"{site}/brand/ev_{data['art']}_og.jpg")).replace("{{URL}}", q(f"{site}/event/{eid}"))
                 .replace("{{BG}}", q(f"/brand/ev_{data['art']}_bg.webp?v=1"))
                 .replace("{{DATA}}", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")))
        return web.Response(text=html_, content_type="text/html", headers={"Cache-Control": "public, max-age=120"})

    app.router.add_get("/event/{eid}", event_page)

    def _kh_ids(b):
        v = b.get("ids")
        return [int(x) for x in v[:60] if isinstance(x, int) or (isinstance(x, str) and x.isdigit())] if isinstance(v, list) else None

    def _kh_hits(b):
        v = b.get("hits")
        if not isinstance(v, list):
            return None
        out = []
        for h in v[:400]:
            if isinstance(h, list) and len(h) == 2 and all(isinstance(x, int) for x in h):
                out.append([h[0], h[1]])
        return out

    async def api_kh_state(request):
        return await kh_action(request, "kh_state", lambda uid, b: (uid,))

    async def api_kh_start(request):
        return await kh_action(request, "kh_start", lambda uid, b: (uid, bool(b.get("on"))))

    async def api_kh_feed(request):
        def build(uid, b):
            k = str(b.get("kind") or "")
            return (uid, k, str(b.get("nonce") or "")[:40]) if k in ("free", "task", "friend", "ad", "tk") else None
        return await kh_action(request, "kh_feed", build)

    async def api_kh_ad(request):
        return await kh_action(request, "kh_ad", lambda uid, b: (uid, "tk" if b.get("why") == "tk" else "food"))

    async def api_kh_collect(request):
        return await kh_action(request, "kh_collect", lambda uid, b: (uid, _kh_ids(b)) if _kh_ids(b) else None)

    async def api_kh_move(request):
        return await kh_action(request, "kh_move", lambda uid, b: (uid,))

    async def api_kh_gstart(request):
        return await kh_action(request, "kh_gstart", lambda uid, b: (uid,))

    async def api_kh_gend(request):
        def build(uid, b):
            h = _kh_hits(b)
            return (uid, str(b.get("gid") or "")[:40], h) if h is not None and b.get("gid") else None
        return await kh_action(request, "kh_gend", build)

    async def api_kh_mode(request):       # v108: ⚙ Auto / ✋ Haath
        return await kh_action(request, "kh_mode", lambda uid, b: (uid, bool(b.get("hand"))))

    def _kh_int(b, k, hi):
        try:
            return max(0, min(hi, int(b.get(k) or 0)))
        except (TypeError, ValueError):
            return 0

    async def api_kh_hand(request):       # v108: haath se tode patthar (8 sec ka batch)
        def build(uid, b):
            try:
                sd = float(b.get("sd")) if b.get("sd") is not None else None
            except (TypeError, ValueError):
                sd = None
            return (uid, _kh_int(b, "n", 200), _kh_int(b, "hits", 2000), _kh_int(b, "ms", 600000), _kh_int(b, "miss", 2000), sd)
        return await kh_action(request, "kh_hand", build)

    async def api_kh_top(request):
        return await kh_action(request, "kh_top", lambda uid, b: (uid,))

    async def api_adr_start(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        db = ctx.get("db") or {}
        ar, users = db.get("ad_rewards"), db.get("users")
        if ar is None or users is None:
            return _adr("off")
        u = await users.find_one({"_id": uid}, {"banned": 1}) or {}
        if u.get("banned"):
            return _adr("banned")
        now = time.time()
        doc = await ar.find_one({"_id": f"{uid}:{ist_day()}"}) or {}
        n, last = int(doc.get("n") or 0), float(doc.get("last") or 0)
        if n >= AD_DAILY:
            return _adr("limit", n=n, max=AD_DAILY)
        wait = max(0, int(AD_GAP - (now - last))) if last else 0
        if wait > 0:
            return _adr("wait", wait=wait, n=n, max=AD_DAILY)
        if len(ad_nonce) > 5000:
            for k in [k for k, v in ad_nonce.items() if now - v[1] > 900]:
                ad_nonce.pop(k, None)
        nonce = secrets.token_urlsafe(16)
        ad_nonce[nonce] = (uid, now)
        try:        # v15.4: DB me bhi — server restart / deploy ke beech ad dekha ho tab bhi bonus mile
            await ar.insert_one({"_id": "n:" + nonce, "uid": uid, "t": now, "at": datetime.now(timezone.utc)})
        except Exception:
            logger.exception("ad nonce save")
        return _adr("ok", nonce=nonce, n=n, max=AD_DAILY, spins=AD_SPINS, min=AD_MIN_WATCH)

    async def api_adr_claim(request):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        db = ctx.get("db") or {}
        ar, users = db.get("ad_rewards"), db.get("users")
        if ar is None or users is None:
            return _adr("off")
        nk = str(body.get("nonce") or "")[:40]
        ent = ad_nonce.get(nk)            # v90.8: pehle sirf dekho — jaldi ("early") aaye to nonce bacha rahe, baad me Claim chal jaye
        nd = None
        try:
            if not ent and nk:
                nd = await ar.find_one({"_id": "n:" + nk})
                if nd:
                    ent = (int(nd.get("uid") or 0), float(nd.get("t") or 0))
        except Exception:
            logger.exception("ad nonce load")
        now = time.time()
        if not ent or ent[0] != uid or now - ent[1] > 900:
            return _adr("expired")
        if now - ent[1] < AD_MIN_WATCH:
            return _adr("early")
        got = ad_nonce.pop(nk, None)       # ek nonce = ek hi baar
        try:
            gone = await ar.find_one_and_delete({"_id": "n:" + nk})
        except Exception:
            gone = None
            logger.exception("ad nonce del")
        if not got and not gone:
            return _adr("expired")
        key = f"{uid}:{ist_day()}"
        try:
            await ar.update_one(
                {"_id": key, "n": {"$lt": AD_DAILY}, "last": {"$lte": now - AD_GAP}},
                {"$inc": {"n": 1}, "$set": {"last": now, "at": datetime.now(timezone.utc)}},
                upsert=True,
            )
        except DuplicateKeyError:        # doc pehle se hai par limit / gap abhi baaki — kuch nahi milega
            doc = await ar.find_one({"_id": key}) or {}
            n = int(doc.get("n") or 0)
            return _adr("limit" if n >= AD_DAILY else "wait", n=n, max=AD_DAILY,
                        wait=max(0, int(AD_GAP - (now - float(doc.get("last") or 0)))))
        await users.update_one({"_id": uid}, {"$inc": {"spins": AD_SPINS}})
        gb = (ctx.get("hooks") or {}).get("goal_bump")      # v34: ad dekhna = 1 kaam (drop claim ke liye)
        if gb:
            try:
                await asyncio.wait_for(gb(uid), 3)
            except Exception:
                pass
        _invalidate(uid)
        doc = await ar.find_one({"_id": key}) or {}
        u = await users.find_one({"_id": uid}, {"spins": 1}) or {}
        return _adr("ok", spins=int(u.get("spins") or 0), got=AD_SPINS, n=int(doc.get("n") or 1), max=AD_DAILY, gap=AD_GAP)

    # ------------------------------------------------ 🔓 ?view=<id> unlock — Upload Site API ka address (sirf URL, koi secret nahi)
    VIEW_API_URL0 = os.getenv("VIEW_API_URL", "").strip().rstrip("/")

    def view_api() -> str:          # v55: domain band ho to bot (domain_watch) Koyeb wala address yahan rakhta hai
        return str(ctx.get("view_api_fb") or VIEW_API_URL0)

    async def api_view_cfg(request):
        va = view_api()
        ok = bool(re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", va) or re.fullmatch(r"http://(localhost|127\.0\.0\.1)(:\d+)?", va))
        return web.json_response({"api": va if ok else ""}, headers={"Cache-Control": "no-store"})

    # v14.4: 🔐 view "pass" — upload site par view tabhi ginta hai jab dekhne wala yahan login + verified ho.
    # Upload site ye pass /api/view/check par bhej kar puchhti hai (server se server). Pass sirf ye server bana sakta hai.
    def _vp_key() -> bytes:
        return hashlib.sha256(("asb-viewpass|" + str(ctx.get("bot_token") or "")).encode()).digest()

    def _vp_sign(obj: dict) -> str:
        raw = base64.urlsafe_b64encode(json.dumps(obj, separators=(",", ":")).encode()).decode().rstrip("=")
        return raw + "." + hmac.new(_vp_key(), raw.encode(), hashlib.sha256).hexdigest()[:40]

    def _vp_verify(tok: str):
        try:
            raw, sig = str(tok or "").split(".", 1)
            if not hmac.compare_digest(sig, hmac.new(_vp_key(), raw.encode(), hashlib.sha256).hexdigest()[:40]):
                return None
            obj = json.loads(base64.urlsafe_b64decode(raw + "=" * (-len(raw) % 4)))
            return obj if isinstance(obj, dict) and float(obj.get("e") or 0) > time.time() else None
        except Exception:
            return None

    app["vpass_limiter"] = RateLimiter(30)
    app["vcheck_limiter"] = RateLimiter(1200)

    async def api_view_pass(request):
        uid, _u, body, err = await authed(request, app["vpass_limiter"])
        if err:
            return err
        vid = str(body.get("view") or "")
        if not re.fullmatch(r"[A-Za-z0-9_-]{8,32}", vid):
            return jerr("bad view", 400)
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"verified": 1, "banned": 1, "spin_n": 1, "seen_prof": 1})
        if not u or u.get("banned"):
            return web.json_response({"ok": False, "error": "blocked"})
        if not u.get("verified"):
            return web.json_response({"ok": False, "error": "verify"})
        if _int(u.get("spin_n"), 0) < 1 or not u.get("seen_prof"):     # v15: app explore kiya ho (1 bonus + profile)
            return web.json_response({"ok": False, "error": "explore"})
        return web.json_response({"ok": True, "pass": _vp_sign({"u": int(uid), "p": vid, "e": int(time.time()) + 900})},
                                 headers={"Cache-Control": "no-store"})

    async def api_view_check(request):
        if not app["vcheck_limiter"].allow(client_ip(request)):
            return jerr("slow down", 429)
        try:
            b = await request.json()
        except Exception:
            return jerr("bad request", 400)
        obj = _vp_verify((b or {}).get("pass") if isinstance(b, dict) else "")
        if not obj:
            return web.json_response({"ok": False}, headers={"Cache-Control": "no-store"})
        try:                                  # v30: viewer inaam ke liye — upload site ne is post ka view pass kiya
            fn = ctx.get("actions", {}).get("view_mark")
            if fn:
                await fn(int(obj.get("u")), str(obj.get("p")))
        except Exception:
            pass
        return web.json_response({"ok": True, "u": str(obj.get("u")), "p": str(obj.get("p"))}, headers={"Cache-Control": "no-store"})

    # v53: 🔗 ASB Links pass — Mini App / main website user ka ASB Links account (upload site) isi se khulta hai.
    # Pass 2 min chalta hai, ek hi baar; upload site ise /api/links/check par server se server puchhti hai. Alag chaabi (view pass se mel nahi).
    def _lp_key() -> bytes:
        return hashlib.sha256(("asb-linkpass|" + str(ctx.get("bot_token") or "")).encode()).digest()

    def _lp_sign(obj: dict) -> str:
        raw = base64.urlsafe_b64encode(json.dumps(obj, separators=(",", ":")).encode()).decode().rstrip("=")
        return raw + "." + hmac.new(_lp_key(), raw.encode(), hashlib.sha256).hexdigest()[:40]

    lp_used: dict = {}
    app["lpass_limiter"] = RateLimiter(10)

    async def api_links_pass(request):
        uid, tg_user, _b, err = await authed(request, app["lpass_limiter"])
        if err:
            return err
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"banned": 1, "name": 1, "username": 1}) or {}
        if u.get("banned"):
            return web.json_response({"ok": False, "error": "blocked"})
        name = str(u.get("name") or (tg_user or {}).get("first_name") or (tg_user or {}).get("name") or "User")[:40]
        uname = str(u.get("username") or (tg_user or {}).get("username") or "")[:40]
        return web.json_response({"ok": True, "api": view_api() if re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", view_api()) else "",
                                  "pass": _lp_sign({"u": int(uid), "n": name, "un": uname, "r": secrets.token_urlsafe(9), "e": int(time.time()) + 120})},
                                 headers={"Cache-Control": "no-store"})

    async def api_links_check(request):
        if not app["vcheck_limiter"].allow(client_ip(request)):
            return jerr("slow down", 429)
        try:
            b = await request.json()
            raw, sig = str((b or {}).get("pass") or "").split(".", 1)
        except Exception:
            return web.json_response({"ok": False}, headers={"Cache-Control": "no-store"})
        no = web.json_response({"ok": False}, headers={"Cache-Control": "no-store"})
        if len(raw) > 400 or not hmac.compare_digest(sig, hmac.new(_lp_key(), raw.encode(), hashlib.sha256).hexdigest()[:40]):
            return no
        try:
            obj = json.loads(base64.urlsafe_b64decode(raw + "=" * (-len(raw) % 4)))
        except Exception:
            return no
        now = time.time()
        if not isinstance(obj, dict) or float(obj.get("e") or 0) < now or raw in lp_used:
            return no
        lp_used[raw] = now
        if len(lp_used) > 5000:
            for k in [k for k, t in lp_used.items() if now - t > 300]:
                lp_used.pop(k, None)
        return web.json_response({"ok": True, "u": str(obj.get("u")), "name": str(obj.get("n") or ""), "uname": str(obj.get("un") or "")},
                                 headers={"Cache-Control": "no-store"})

    def _vu_args(uid, b):
        vid = str(b.get("view") or "")
        return (uid, vid) if re.fullmatch(r"[A-Za-z0-9_-]{8,32}", vid) else None

    async def api_view_open(request):        # v30: post khuli (server ki ghadi)
        return await action(request, "view_open", _vu_args)

    async def api_view_reward(request):      # v30: 2 min baad dekhne wale ko +pts
        return await action(request, "view_reward", _vu_args)

    # ------------------------------------------------ 🎬 Video program (bot.py ke functions)
    # ---- 🖼 profile photo
    av_cache: dict = {}

    async def av_img(request):
        m = re.fullmatch(r"([0-9a-f]{12})\.jpg", request.match_info.get("name", ""))
        col = (ctx.get("db") or {}).get("avatars") if ctx.get("db") else None
        if not m or col is None:
            return web.Response(status=404)
        pid, v = m.group(1), request.query.get("v", "")
        hit = av_cache.get(pid)
        if hit and (not v or hit[0] == v):
            data = hit[1]
        else:
            d = await col.find_one({"_id": pid}, {"img": 1, "v": 1})
            if not d or not d.get("img"):
                return web.Response(status=404, headers={"Cache-Control": "public, max-age=120"})
            data = bytes(d["img"])
            if len(av_cache) > 400:
                av_cache.clear()
            av_cache[pid] = (str(d.get("v") or ""), data)
        ctype = "image/png" if data[:4] == b"\x89PNG" else ("image/webp" if data[:4] == b"RIFF" else "image/jpeg")
        return web.Response(body=data, headers={"Content-Type": ctype,
                                                "Cache-Control": "public, max-age=2592000, immutable" if v else "public, max-age=300"})

    async def api_avatar(request):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        fn = ctx.get("actions", {}).get("avatar")
        if not fn:
            return jerr("starting", 503)
        op = {"del": "del", "preset": "preset"}.get(str(body.get("op") or ""), "set")
        data = b""
        if op == "preset":              # v37: 16 free anime avatar (Asad ki tasveer) — static/brand/av/av_NN.jpg
            try:
                n = int(body.get("n") or 0)
            except (TypeError, ValueError):
                n = 0
            f = BASE_DIR / "static" / "brand" / "av" / f"av_{n:02d}.jpg"
            if not (1 <= n <= 16) or not f.is_file():
                return web.json_response({"ok": True, "status": "bad", "msg": "Ye avatar nahi mila"},
                                         headers={"Cache-Control": "no-store"})
            data = f.read_bytes()
        if op == "set":
            m = re.fullmatch(r"data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)", str(body.get("img") or ""))
            try:
                data = base64.b64decode(m.group(1), validate=True) if m else b""
            except (ValueError, TypeError):
                data = b""
            if not data:
                return web.json_response({"ok": True, "status": "bad", "msg": "Photo sahi nahi hai — dobara chuno"},
                                         headers={"Cache-Control": "no-store"})
        res = await fn(uid, op, data)
        _invalidate(uid)
        app["shared"]["t"] = 0.0          # leaderboard / winners me nayi photo jaldi dikhe
        av_cache.pop(_pid(uid), None)
        return web.json_response({"ok": True, **res}, headers={"Cache-Control": "no-store"})

    async def api_squad(request):
        def args(uid, b):
            try:
                idx = int(b.get("i", -1))
            except (TypeError, ValueError):
                idx = -1
            return (uid, str(b.get("op") or "me")[:10], str(b.get("code") or "")[:10], str(b.get("name") or "")[:24], idx)
        return await action(request, "squad", args)

    async def api_vid_me(request):
        return await action(request, "vid_me", lambda uid, b: (uid,))

    async def api_vid_submit(request):
        return await action(request, "vid_submit", lambda uid, b: (
            uid, "promo" if b.get("kind") == "promo" else "clip", str(b.get("link") or "").strip()[:300],
            str(b.get("note") or "")[:300], b.get("consent") is True))

    async def api_vid_claim(request):
        def build(uid, b):
            try:
                return (uid, str(b.get("id") or "")[:32], int(b.get("idx")))
            except (TypeError, ValueError):
                return None
        return await action(request, "vid_claim", build)


    # ------------------------------------------------ 📤 v12: Creator posts (user ki 1 post, link Mini App me khulta hai, view par points)
    def _hdr_user(request):
        """Multipart upload me JSON body nahi hoti — login header se: X-Token (website) ya X-Init-Data (Mini App)."""
        tu = verify_token(app_secret, request.headers.get("X-Token", "")) if request.headers.get("X-Token") else None
        if not tu and request.headers.get("X-Init-Data"):
            tu = verify_init_data(request.headers.get("X-Init-Data", ""), ctx["bot_token"])
        if not tu or tu.get("role", "user") != "user":
            return None
        return int(tu["id"])

    async def api_post_upload(request):
        """Creator ki photo / chhota video -> Telegram log channel (unlimited jagah) -> media id. Video max ~40 sec, file 20MB."""
        if not ctx["db"]:
            return jerr("starting", 503)
        if not app["ip_limiter"].allow(client_ip(request)):
            return jerr("too many requests", 429)
        uid = _hdr_user(request)
        if not uid:
            return jerr("unauthorized", 401)
        if not app["claim_limiter"].allow(f"up{uid}"):
            return jerr("thoda ruko", 429)
        hooks = ctx.get("hooks") or {}
        if not hooks.get("media_save") or not hooks.get("media_chat"):
            return jerr("server start ho raha hai", 503)
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"banned": 1, "post_ban": 1})
        if not u or u.get("banned") or u.get("post_ban"):
            return jerr("Aap abhi post nahi daal sakte", 403)
        try:
            reader = await request.multipart()
            part = await reader.next()
            while part is not None and part.name != "file":
                part = await reader.next()
        except Exception:
            return jerr("file nahi mili", 400)
        if part is None:
            return jerr("file nahi mili", 400)
        mime = (part.headers.get("Content-Type") or "").lower()
        if mime not in ("image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm", "video/3gpp"):
            return jerr("Sirf photo (JPG/PNG) ya video (MP4) daalo", 415)
        kind = "video" if mime.startswith("video/") else "photo"
        cap = (20 if kind == "video" else 8) * 1024 * 1024
        buf = bytearray()
        while True:
            chunk = await part.read_chunk(256 * 1024)
            if not chunk:
                break
            buf += chunk
            if len(buf) > cap:
                return jerr(("Video" if kind == "video" else "Photo") + f" {cap // 1048576}MB se badi hai — chhoti karke daalo", 413)
        if len(buf) < 200:
            return jerr("khali file", 400)
        if media_kind(buf) != kind:                 # v80: naam .jpg / .mp4 par andar kuch aur — mana
            return jerr("Sirf photo (JPG/PNG) ya video (MP4) daalo", 415)
        import aiohttp as _aiohttp
        chat = hooks["media_chat"]()
        method, field = ("sendVideo", "video") if kind == "video" else ("sendPhoto", "photo")
        form = _aiohttp.FormData()
        form.add_field("chat_id", str(chat))
        form.add_field("caption", f"📤 creator upload · {uid}")
        form.add_field(field, bytes(buf), filename=("v.mp4" if kind == "video" else "p.jpg"), content_type=mime)
        if kind == "video":
            form.add_field("supports_streaming", "true")
        sess = await _tg_session()
        try:
            async with sess.post(f"https://api.telegram.org/bot{ctx['bot_token']}/{method}", data=form) as r:
                data = await r.json(content_type=None)
        except Exception:
            logger.exception("post upload")
            return jerr("Upload nahi hua, dobara try karo", 502)
        if not (data or {}).get("ok"):
            return jerr("Ye file nahi chali: " + str((data or {}).get("description") or "")[:100], 502)
        res = data["result"]
        if kind == "photo":
            fid = res["photo"][-1]["file_id"]
        else:
            obj = res.get("video") or res.get("animation") or res.get("document") or {}
            fid = obj.get("file_id")
            mx = int(ctx["public"].get("post_max_vid") or 40)
            if int(obj.get("duration") or 0) > mx + 3:
                try:
                    async with sess.post(f"https://api.telegram.org/bot{ctx['bot_token']}/deleteMessage",
                                         json={"chat_id": chat, "message_id": res.get("message_id")}) as _r:
                        pass
                except Exception:
                    pass
                return jerr(f"Video {mx} second se lamba hai — chhota karke daalo", 413)
        if not fid:
            return jerr("file id nahi mili", 502)
        url = await hooks["media_save"](fid, kind, mime, len(buf), chat, res.get("message_id"), uid)
        return web.json_response({"ok": True, "mid": url.rstrip("/").split("/")[-1], "kind": kind}, headers={"Cache-Control": "no-store"})

    def _postid(b):   # v104: pehle naam _pid tha — upar wale avatar _pid(uid) ko chhupa deta tha ('int' has no .get)
        return re.sub(r"[^A-Za-z0-9]", "", str(b.get("id") or ""))[:20]

    async def api_post_me(request):
        return await action(request, "post_me", lambda uid, b: (uid,))

    async def api_post_mile(request):
        return await action(request, "post_mile", lambda uid, b: (uid,))

    async def api_post_save(request):
        return await action(request, "post_save", lambda uid, b: (
            uid, str(b.get("title") or ""), str(b.get("desc") or ""), str(b.get("btn_t") or ""), str(b.get("btn_u") or ""),
            re.sub(r"[^A-Za-z0-9_\-]", "", str(b.get("mid") or ""))[:40]))

    async def api_post_del(request):
        return await action(request, "post_del", lambda uid, b: (uid, _postid(b)))

    async def api_post_feed(request):
        def build(uid, b):
            try:
                return (uid, str(b.get("sort") or "new")[:5], int(b.get("skip") or 0))
            except (TypeError, ValueError):
                return None
        return await action(request, "post_feed", build)

    async def api_post_get(request):
        return await action(request, "post_get", lambda uid, b: (uid, _postid(b)))

    async def api_post_view(request):
        def build(uid, b):
            try:
                return (uid, _postid(b), int(b.get("s") or 0))
            except (TypeError, ValueError):
                return None
        return await action(request, "post_view", build)

    async def api_post_report(request):
        return await action(request, "post_report", lambda uid, b: (uid, _postid(b), str(b.get("why") or "")[:40]))

    async def api_post_click(request):
        return await action(request, "post_click", lambda uid, b: (uid, _postid(b)))

    async def post_page(request):
        """asbrewards.online/p/<id> — bahar (WhatsApp / YouTube) share hone wala link. Jhalak + 'Telegram me dekho'.
        Poori post aur view sirf Mini App me (wahi creator ke points banate hain)."""
        _q = lambda v: htmllib.escape(str(v or ""), quote=True)  # noqa: E731
        pid = re.sub(r"[^A-Za-z0-9]", "", request.match_info.get("pid", ""))[:20]
        col = (ctx.get("db") or {}).get("posts")
        d = await col.find_one({"_id": pid, "status": "live"}, {"title": 1, "name": 1, "media": 1}) if (col is not None and pid) else None
        pub = ctx.get("public") or {}
        bot_user = pub.get("bot_username") or ""
        ml = str(pub.get("miniapp_link") or "")
        tg_url = (f"{ml}?startapp=p_{pid}" if re.fullmatch(r"https://t\.me/[A-Za-z0-9_]+/[A-Za-z0-9_]+", ml)
                  else f"https://t.me/{bot_user}?start=p_{pid}")
        if request.query.get("go") == "1":
            raise web.HTTPFound(tg_url)
        title = _q((d or {}).get("title") or "ASB Rewards")
        name = _q((d or {}).get("name") or "")
        md = (d or {}).get("media") or {}
        img = f"/m/{md['mid']}/raw" if md.get("kind") == "photo" else "/brand/splash.webp?v=21"
        found = bool(d)
        body = (f'<div class="c"><img class="ph" src="{img}" alt=""><h1>{title}</h1>'
                + (f'<p class="by">📤 {name}</p>' if name else "")
                + ('<p class="nt">Poori post Telegram Mini App me dekho 👇</p>' if found else '<p class="nt">Ye post ab nahi hai 🙁</p>')
                + f'<a class="b" href="{_q(tg_url)}">🚀 Telegram me dekho</a>'
                + ADSTERRA_WEB
                + '<p class="ft">ASB Rewards · <a href="/rules">Rules</a></p></div>')
        og_img = f"https://{request.host}{img}"
        page = ("<!doctype html><html lang='hi'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                f"<title>{title} · ASB Rewards</title><meta property='og:title' content='{title}'>"
                f"<meta property='og:description' content='📤 {name} ki post — ASB Rewards par dekho'><meta property='og:image' content='{og_img}'>"
                "<meta name='twitter:card' content='summary_large_image'><style>"
                "body{margin:0;background:#0b0f1f;color:#fff;font:16px/1.5 system-ui,sans-serif;display:flex;justify-content:center;padding:18px}"
                ".c{max-width:420px;width:100%;text-align:center}.ph{width:100%;max-height:60vh;object-fit:cover;border-radius:18px;background:#1a2040}"
                "h1{font-size:1.35rem;margin:14px 0 4px}.by{opacity:.7;margin:0}.nt{opacity:.85}"
                ".b{display:block;margin:16px 0;padding:15px;border-radius:16px;background:linear-gradient(135deg,#ffcf3d,#ff9d00);color:#1a1200;"
                "font-weight:800;text-decoration:none;font-size:1.05rem}.ft{opacity:.5;font-size:.8rem}.ft a{color:#fff}"
                "</style></head><body>" + body + "</body></html>")
        return web.Response(text=page, content_type="text/html", headers={"Cache-Control": "public, max-age=120"})

    ADSTERRA_WEB = ""      # v16.1: Adsterra poori tarah hata diya — sirf Monetag (website zone /api/webad se)

    # ------------------------------------------------ 🧩 v12.2: Roz ki Puzzle (3x3) — server chalein dobara chala kar check karta hai
    PUZ_DONE = list(range(1, 9)) + [0]

    def _puz_adj(a, z):
        return abs(a - z) == 3 or (abs(a - z) == 1 and a // 3 == z // 3)

    def _puz_board(seed: str):
        rnd = random.Random(seed)
        b, z, last = PUZ_DONE[:], 8, -1
        for _ in range(90):
            nb = [i for i in range(9) if _puz_adj(i, z) and i != last]
            n = rnd.choice(nb)
            b[z], b[n] = b[n], b[z]
            last, z = z, n
        return b if b != PUZ_DONE else _puz_board(seed + "x")

    def _puz_sig(uid, day, ts, board):
        return hmac.new(app_secret, f"puz|{uid}|{day}|{ts}|{board}".encode(), hashlib.sha256).hexdigest()[:32]

    async def api_puz_start(request):
        uid, _u, _b, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        day = datetime.now(IST).strftime("%Y-%m-%d")
        u = await ctx["db"]["users"].find_one({"_id": uid}, {"puz_d": 1}) or {}
        ts = int(time.time())
        board = _puz_board(f"{uid}|{day}|{ts // 600}")
        bs = "".join(map(str, board))
        return web.json_response({"ok": True, "board": board, "ts": ts, "sig": _puz_sig(uid, day, ts, bs), "done": u.get("puz_d") == day},
                                 headers={"Cache-Control": "no-store"})

    async def api_puz_claim(request):
        uid, _u, body, err = await authed(request, app["claim_limiter"])
        if err:
            return err
        day = datetime.now(IST).strftime("%Y-%m-%d")
        bs = re.sub(r"[^0-8]", "", str(body.get("board") or ""))[:9]
        try:
            ts = int(body.get("ts") or 0)
            moves = [int(m) for m in (body.get("moves") or [])][:600]
        except (TypeError, ValueError):
            return jerr("bad request", 400)
        if len(bs) != 9 or sorted(bs) != list("012345678") or not hmac.compare_digest(_puz_sig(uid, day, ts, bs), str(body.get("sig") or "")):
            return web.json_response({"ok": True, "status": "bad"}, headers={"Cache-Control": "no-store"})
        if not 8 <= time.time() - ts <= 3600:
            return web.json_response({"ok": True, "status": "bad"}, headers={"Cache-Control": "no-store"})
        b = [int(x) for x in bs]
        z = b.index(0)
        for m in moves:
            if not 0 <= m < 9 or not _puz_adj(m, z):
                return web.json_response({"ok": True, "status": "bad"}, headers={"Cache-Control": "no-store"})
            b[z], b[m] = b[m], 0
            z = m
        if b != PUZ_DONE:
            return web.json_response({"ok": True, "status": "bad"}, headers={"Cache-Control": "no-store"})
        r = await ctx["db"]["users"].update_one({"_id": uid, "puz_d": {"$ne": day}, "banned": {"$ne": True}}, {"$set": {"puz_d": day}})
        if not r.modified_count:
            return web.json_response({"ok": True, "status": "done"}, headers={"Cache-Control": "no-store"})
        gs = (ctx.get("hooks") or {}).get("grant_spins")
        if gs:
            await gs(uid, 1, f"puz:{uid}:{day}", "🧩 Roz ki puzzle")
        _invalidate(uid)
        return web.json_response({"ok": True, "status": "ok"}, headers={"Cache-Control": "no-store"})

    async def api_games_dl(_request):
        h = (ctx.get("hooks") or {}).get("games_dl")
        url = (h() if h else "") or ""
        return web.json_response({"url": url if re.match(r"^https?://", url) else ""}, headers={"Cache-Control": "public, max-age=120"})

    # ------------------------------------------------ 😂 v12: TRUST NOTHING (alag games app, /tn/ par bhi khulta hai)
    tn_dir = BASE_DIR / "static" / "tn"
    tn_top_cache: dict = {"t": 0.0, "v": None}

    async def tn_file(request):
        name = request.match_info.get("name", "") or "index.html"
        m = re.fullmatch(r"[a-z0-9_\-]+\.(html|js|png|webp|json|webmanifest|mp3|svg)", name)
        if not m or not (tn_dir / name).is_file():
            return web.Response(status=404)
        ct = {"html": "text/html", "js": "application/javascript", "png": "image/png", "webp": "image/webp", "json": "application/json",
              "webmanifest": "application/manifest+json", "mp3": "audio/mpeg", "svg": "image/svg+xml"}[m.group(1)]
        hdr = {"Cache-Control": "no-cache" if m.group(1) in ("html", "js", "webmanifest") else "public, max-age=604800"}
        if name == "sw.js":
            hdr["Service-Worker-Allowed"] = "/tn/"
        return web.Response(body=(tn_dir / name).read_bytes(), content_type=ct, headers=hdr)

    async def tn_asset(request):
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_\-]+\.webp", name) or not (tn_dir / "a" / name).is_file():
            return web.Response(status=404)
        return web.Response(body=(tn_dir / "a" / name).read_bytes(), content_type="image/webp",
                            headers={"Cache-Control": "public, max-age=2592000"})

    async def tn_b(request):   # v32: TRUST NOTHING 2.0 (Safar) ki tasveerein
        name = request.match_info.get("name", "")
        m = re.fullmatch(r"[a-z0-9_\-]+\.(webp|json)", name)
        if not m or not (tn_dir / "b" / name).is_file():
            return web.Response(status=404)
        return web.Response(body=(tn_dir / "b" / name).read_bytes(), content_type="image/webp" if m.group(1) == "webp" else "application/json",
                            headers={"Cache-Control": "public, max-age=2592000"})

    async def tn_root(_request):
        raise web.HTTPFound("/tn/")

    async def api_tn_score(request):
        def build(uid, b):
            try:
                return (uid, int(b.get("lv") or 1), int(b.get("d") or 0))
            except (TypeError, ValueError):
                return None
        return await action(request, "tn_score", build)

    async def api_game_lv(request):
        def build(uid, b):
            g = str(b.get("g") or "")[:10]
            try:
                n = max(1, min(5, int(b.get("n") or 1)))
            except (TypeError, ValueError):
                n = 1
            return (uid, g, n) if re.fullmatch(r"[a-z]{2,10}", g) else None
        return await action(request, "game_lv", build)

    async def api_game_task(request):
        def build(uid, b):
            k = str(b.get("k") or "")[:8]
            return (uid, k) if re.fullmatch(r"[a-z0-9]{2,8}", k) else None
        return await action(request, "game_task", build)

    async def api_quest(request):           # v29: 💎 Aaj ka Khazana (claim=0 sirf progress)
        return await action(request, "quest", lambda uid, b: (uid, bool(b.get("claim"))))

    async def api_cards_sync(request):
        return await action(request, "cards_sync", lambda uid, b: (uid,))

    async def api_seen_prof(request):
        uid, _u, _b, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        try:
            await ctx["db"]["users"].update_one({"_id": uid, "seen_prof": {"$ne": True}}, {"$set": {"seen_prof": True}})
        except Exception:
            logger.exception("seen_prof")
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def api_tn_claim(request):
        def build(uid, b):
            k = str(b.get("k") or "")
            return (uid, k) if k in ("c1", "c2", "c3") else None
        return await action(request, "tn_claim", build)

    async def api_tn_top(request):
        """v14: ?p=day (aaj kitne level aage badhe) | week (is hafte) | all (sabse best)"""
        col = (ctx.get("db") or {}).get("users")
        if col is None:
            return web.json_response({"ok": False})
        per = request.query.get("p", "all")
        if per not in ("day", "week", "all"):
            per = "all"
        c = tn_top_cache.setdefault(per, {"t": 0.0, "v": None}) if per != "all" else tn_top_cache
        if c["v"] is None or time.time() - c["t"] > 60:
            if per == "all":
                rows = [d async for d in col.find({"tn_best": {"$gte": 1}, "banned": {"$ne": True}}, {"name": 1, "tn_best": 1, "tn_deaths": 1})
                        .sort([("tn_best", -1), ("tn_deaths", 1)]).limit(20)]
                out = [{"name": disp_name(d.get("name"), 18) or "Player", "lv": int(d.get("tn_best") or 1), "d": int(d.get("tn_deaths") or 0)} for d in rows]
            else:
                td = datetime.now(timezone(timedelta(hours=5, minutes=30))).date()
                fld, key = ("tn_d0", "d") if per == "day" else ("tn_w0", "w")
                val = td.isoformat() if per == "day" else "%d-W%02d" % td.isocalendar()[:2]
                pipe = [{"$match": {fld + "." + key: val, "banned": {"$ne": True}}},
                        {"$project": {"name": 1, "tn_best": 1, "g": {"$subtract": [{"$ifNull": ["$tn_best", 0]}, {"$ifNull": ["$" + fld + ".lv0", 0]}]}}},
                        {"$match": {"g": {"$gt": 0}}}, {"$sort": {"g": -1, "tn_best": -1}}, {"$limit": 20}]
                rows = [d async for d in await col.aggregate(pipe)]
                out = [{"name": disp_name(d.get("name"), 18) or "Player", "lv": int(d.get("tn_best") or 1), "g": int(d.get("g") or 0)} for d in rows]
            c["v"] = {"ok": True, "p": per, "rows": out}
            c["t"] = time.time()
        return web.json_response(c["v"], headers={"Cache-Control": "public, max-age=60", "Access-Control-Allow-Origin": "*"})

    # v48.2: 📺 ad jaanch — phone batata hai ki Monetag ka SDK aaya ya nahi, aur reward ad ka natija. Sirf ginti (din ke hisaab se),
    # koi user / phone ki jaankari nahi. Admin /adcheck se dekhta hai. Ad dikhane ka code isse bilkul nahi badalta.
    ADPING_KEYS = ("tg_sdk_ok", "tg_sdk_no", "web_sdk_ok", "web_sdk_no", "rw_ok", "rw_skip", "rw_nosdk", "rw_err", "auto_try")
    app["adping_lim"] = RateLimiter(20)

    async def api_adping(request):
        db = ctx.get("db") or {}
        cfg_col = db.get("config")
        if cfg_col is None or not app["adping_lim"].allow(client_ip(request)):
            return web.json_response({"ok": False}, headers={"Cache-Control": "no-store"})
        try:
            body = await request.json()
        except Exception:
            body = {}
        k = str((body or {}).get("k") or "")
        if k not in ADPING_KEYS:
            return web.json_response({"ok": False}, headers={"Cache-Control": "no-store"})
        day = datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%Y%m%d")
        try:
            await cfg_col.update_one({"_id": f"adping:{day}"}, {"$inc": {k: 1}, "$set": {"at": datetime.now(timezone.utc)}}, upsert=True)
        except Exception:
            logger.warning("adping save failed")
        return web.json_response({"ok": True}, headers={"Cache-Control": "no-store"})

    async def api_webad(_request):
        """v16.1: 🌐 website (browser) ka Monetag zone — admin panel se badalta hai. Telegram / games app isko nahi chalate."""
        a = ctx.get("ads_cfg") or {}
        tags = [{"src": a.get(k1, ""), "zone": str(a.get(k2, "") or "")} for k1, k2 in (("web_src", "web_zone"), ("web_src2", "web_zone2"))
                if re.match(r"^https://[\w.-]+/", a.get(k1, "") or "")]
        on = a.get("web", "on") == "on" and bool(tags)
        first = tags[0] if on else {"src": "", "zone": ""}
        link = a.get("web_link", "") if re.match(r"^https://[\w.-]+/", a.get("web_link", "") or "") else ""
        gz = []          # v43: games pages ke liye Asad ke zone — Vignette (break par) + doosra tag (Onclick / IPP)
        # v43.3: Vignette (12535171) wapas. Games home ka doosra tag (zone 12535170, al5sm.com/tag.min.js) hataya —
        # Asad: poore page par chhupa rehta tha, dikhta nahi tha, kahin bhi tap karo to wahi dabta tha
        for kz, ks, dz, ds in (("vig", "WEB_VIG", "12535171", "https://n6wxm.com/vignette.min.js"),):
            z, sr = str(a.get(kz + "_zone") or os.getenv(ks + "_ZONE", dz)), str(a.get(kz + "_src") or os.getenv(ks + "_SRC", ds))
            if a.get(kz, "on") != "off" and z.isdigit() and re.match(r"^https://[\w.-]+/", sr):
                gz.append({"k": kz, "zone": z, "src": sr})
        return web.json_response({"on": on, "src": first["src"], "zone": first["zone"], "tags": tags if on else [], "games": gz,
                                  "link": link if a.get("web", "on") == "on" else ""},          # v38: website games ke "ad dekho" ke liye
                                 headers={"Cache-Control": "public, max-age=120"})

    # ---- v24: 🛠 admin ka code-paste (ASB Games app) — Asad apna HTML/JS (jaise ad code) yahan se lagata hai.
    # Sirf tab chalta hai jab Koyeb me GAMES_ADMIN_KEY set ho. Key galat ho to kuch save nahi hota.
    gcode_cache: dict = {"t": 0.0, "v": None}
    gcode_limiter = RateLimiter(8)   # ek IP se 8 save-try / min (key guess karna mushkil)

    async def api_games_code(_request):
        on = bool((os.getenv("GAMES_ADMIN_KEY") or "").strip())
        if gcode_cache["v"] is None or time.time() - gcode_cache["t"] > 30:
            d = {}
            try:
                db_ = ctx.get("db") or {}
                if db_.get("config") is not None:
                    d = await db_["config"].find_one({"_id": "games_code"}) or {}
            except Exception:
                logger.exception("games_code read")
            gcode_cache["v"] = {"html": str(d.get("html") or ""), "at": _int(d.get("at"), 0)}
            gcode_cache["t"] = time.time()
        v = gcode_cache["v"]
        return web.json_response({"ok": True, "on": on, "html": v["html"] if on else "", "at": v["at"]},
                                 headers={"Cache-Control": "no-store"})

    gcode_bad: list = []

    async def api_games_code_save(request):
        key_env = (os.getenv("GAMES_ADMIN_KEY") or "").strip()
        if not key_env:
            return web.json_response({"ok": False, "error": "off"}, status=403, headers={"Cache-Control": "no-store"})
        if not gcode_limiter.allow(client_ip(request)):
            return web.json_response({"ok": False, "error": "slow"}, status=429, headers={"Cache-Control": "no-store"})
        if (request.content_length or 0) > 60_000:
            return web.json_response({"ok": False, "error": "too_big"}, status=413, headers={"Cache-Control": "no-store"})
        try:
            body = await request.json()
        except Exception:
            body = {}
        if not isinstance(body, dict):
            body = {}
        given = str(body.get("key") or "")
        nowf = time.time()
        gcode_bad[:] = [t_ for t_ in gcode_bad if nowf - t_ < 3600]
        if len(gcode_bad) >= 20:            # v54: ghante me 20 galat key (kisi bhi IP se) = 1 ghanta sab band — andaaza lagana bekaar
            return web.json_response({"ok": False, "error": "locked"}, status=429, headers={"Cache-Control": "no-store"})
        if not hmac.compare_digest(hashlib.sha256(given.encode()).digest(), hashlib.sha256(key_env.encode()).digest()):
            gcode_bad.append(nowf)
            logger.warning("games_code: galat admin key (ip %s)", client_ip(request))
            return web.json_response({"ok": False, "error": "bad_key"}, status=403, headers={"Cache-Control": "no-store"})
        html_code = body.get("html")
        html_code = "" if html_code is None else str(html_code)
        if len(html_code.encode()) > 55_000:
            return web.json_response({"ok": False, "error": "too_big"}, status=413, headers={"Cache-Control": "no-store"})
        db_ = ctx.get("db") or {}
        if db_.get("config") is None:
            return web.json_response({"ok": False, "error": "db"}, status=503, headers={"Cache-Control": "no-store"})
        now = int(time.time())
        await db_["config"].update_one({"_id": "games_code"}, {"$set": {"html": html_code, "at": now}}, upsert=True)
        gcode_cache["v"] = {"html": html_code, "at": now}
        gcode_cache["t"] = time.time()
        logger.info("games_code: admin ne code badla (%d bytes)", len(html_code))
        return web.json_response({"ok": True, "at": now}, headers={"Cache-Control": "no-store"})

    gc_cache: dict = {"t": 0.0, "v": None}

    async def api_games_contest(_request):
        """v16: 🎮 ASB Games app ka Weekly Contest — is hafte ke Top 20 (naam + kitne min khele). Login nahi chahiye."""
        db_ = ctx.get("db") or {}
        col = db_.get("users")
        if col is None:
            return web.json_response({"ok": False})
        if gc_cache["v"] is None or time.time() - gc_cache["t"] > 60:
            wk = week_key()
            ws = week_start_ist()
            ends = datetime(ws.year, ws.month, ws.day, 23, 50, tzinfo=IST) + timedelta(days=6)
            iso_wk = "%d-W%02d" % datetime.now(IST).date().isocalendar()[:2]
            rows = [d async for d in col.find({f"gwk.{wk}": {"$gte": 60}, "banned": {"$ne": True}, "junk": {"$ne": True}},
                                              {"name": 1, f"gwk.{wk}": 1, "glv_w": 1}).sort([(f"gwk.{wk}", -1)]).limit(20)]
            out = []
            for d in rows:
                gw = d.get("glv_w") or {}
                out.append({"name": disp_name(d.get("name"), 18) or "Player", "min": int(_int((d.get("gwk") or {}).get(wk), 0) // 60),
                            "lv": _int(gw.get("n"), 0) if gw.get("w") == iso_wk else 0})
            last = {}
            try:
                last = await db_["config"].find_one({"_id": "gcontest"}) or {}
            except Exception:
                logger.exception("gcontest last")
            pub = ctx.get("public") or {}
            gc_cache["v"] = {"ok": True, "wk": wk, "ends_at": ends.isoformat(), "prize": _int(pub.get("game_contest_pts"), 0),
                             "min_min": _int(pub.get("game_contest_min"), 30), "rows": out,
                             "last": {"name": str(last.get("name") or ""), "wk": str(last.get("wk") or "")}}
            gc_cache["t"] = time.time()
        return web.json_response(gc_cache["v"], headers={"Cache-Control": "public, max-age=60"})

    # ------------------------------------------------ 👤 Public profile (naam par tap — app ke andar)
    async def api_profile(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        pid_ = str(body.get("pid") or "")[:12]
        target = PID_MAP.get(pid_)
        if not target and re.fullmatch(r"[0-9a-f]{12}", pid_):      # v90.5: proof wala link — bot restart ke baad DB se
            d_ = await ctx["db"]["users"].find_one({"pid": pid_}, {"_id": 1})
            if d_:
                target = int(d_["_id"])
                PID_MAP[pid_] = target
        if not target:
            return jerr("profile nahi mili", 404)
        u = await ctx["db"]["users"].find_one({"_id": target}, {"name": 1, "joined_at": 1, "earned_p": 1, "ref_count": 1, "lv_base": 1,
                                                                 "lv_cyc": 1, "streak": 1, "last_claim": 1, "freezes": 1,
                                                                 "verified": 1, "app_user": 1, "banned": 1, "balance_p": 1,
                                                                 "best_streak": 1, "lv_best": 1, "lv_done": 1, "entry_n": 1,
                                                                 "task_n": 1, "spin_n": 1, "withdrawn_p": 1, "gmo": 1}) or {}
        if not u or u.get("banned"):
            return jerr("profile nahi mili", 404)
        lv, idx = ctx.get("levels") or [], 0
        for i, x in enumerate(lv):
            if int(u.get("earned_p") or 0) - int(u.get("lv_base") or 0) >= int(x.get("p") or 0):
                idx = i
        ja = u.get("joined_at")
        return web.json_response({"ok": True, "name": clean_name(u.get("name")) or "User", "level": idx + 1,
                                  "level_name": (lv[idx]["n"] if lv else "Bronze"), "round": int(u.get("lv_cyc") or 1), "refs": int(u.get("ref_count") or 0),
                                  "streak": eff_streak(u, datetime.now(IST).date().isoformat(),
                                                       int(ctx["public"].get("streak_grace") or 0)),
                                  "verified": bool(u.get("verified")),
                                  "joined": ja.strftime("%b %Y") if hasattr(ja, "strftime") else "", "me": target == uid,
                                  "av": avatar_url(target),
                                  # 👀 sabko dikhe: balance, best streak, level badge, Gamer badge (is mahine), achievements ki ginti
                                  "balance_p": _int(u.get("balance_p"), 0), "earned_p": _int(u.get("earned_p"), 0),
                                  "best_streak": _int(u.get("best_streak"), 0),
                                  "lv_best": max([_int(u.get("lv_best"), 0)] + [_int(x, 0) for x in (u.get("lv_done") or [])
                                                                               if isinstance(u.get("lv_done"), (list, tuple))]),
                                  "gm_s": _int((u.get("gmo") or {}).get("s"), 0) if (u.get("gmo") or {}).get("m") == datetime.now(IST).strftime("%Y-%m") else 0,
                                  "ach": {"entry_n": _int(u.get("entry_n"), 0), "task_n": _int(u.get("task_n"), 0),
                                          "spin_n": _int(u.get("spin_n"), 0), "best_streak": _int(u.get("best_streak"), 0),
                                          "refs": _int(u.get("ref_count"), 0), "withdrawn_p": _int(u.get("withdrawn_p"), 0)}},
                                 headers={"Cache-Control": "no-store"})

    async def on_prepare(_request, response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        # v53: pakki security — HTTPS hi, camera / mic / jagah band, page ko sirf Telegram ya apni site frame kar sake
        response.headers.setdefault("Strict-Transport-Security", "max-age=15552000")
        response.headers.setdefault("Permissions-Policy", "camera=(self), microphone=(), geolocation=(), payment=()")
        response.headers.setdefault("X-Permitted-Cross-Domain-Policies", "none")
        if (response.content_type or "").startswith("text/html") and "Content-Security-Policy" not in response.headers:
            response.headers["Content-Security-Policy"] = "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org https://telegram.org" + ((" " + view_api()) if view_api().startswith("https://") else "") + "; base-uri 'self'; object-src 'none'; upgrade-insecure-requests"

    app.on_response_prepare.append(on_prepare)
    app.router.add_get("/", index)
    app.router.add_get("/health", health)

    # v86: ✅ Payment proofs — website, Mini App aur ASB Links site ke liye (naam + amount + screenshot); UPI / number kabhi nahi
    _pp_cache: dict = {"t": 0.0, "v": None}
    _pp_ml = {"upi": "UPI", "bank": "Bank", "mobile": "Mobile", "gplay": "Google Play"}

    async def api_proofs(request):
        now = time.time()
        if _pp_cache["v"] is None or now - _pp_cache["t"] > 60:
            col = (ctx.get("db") or {}).get("withdrawals")
            items, total_p, n = [], 0, 0
            if col is not None:
                try:
                    async for w in col.find({"status": {"$in": ["paid", "confirmed"]}},
                                            {"name": 1, "amount_p": 1, "method": 1, "paid_at": 1, "proof_file": 1}).sort("paid_at", -1).limit(30):
                        pa = w.get("paid_at")
                        items.append({"id": str(w["_id"]), "n": disp_name(w.get("name"), 22), "a": int(w.get("amount_p") or 0),
                                      "m": _pp_ml.get(w.get("method"), ""), "t": pa.isoformat() if pa else "",
                                      "img": f"/api/proofs/img/{w['_id']}" if w.get("proof_file") else ""})
                    agg = [x async for x in await col.aggregate([{"$match": {"status": {"$in": ["paid", "confirmed"]}}},
                                                                 {"$group": {"_id": None, "s": {"$sum": "$amount_p"}, "n": {"$sum": 1}}}])]
                    if agg:
                        total_p, n = int(agg[0].get("s") or 0), int(agg[0].get("n") or 0)
                except Exception:
                    logger.exception("api_proofs")
            _pp_cache.update(t=now, v={"ok": True, "items": items, "total_p": total_p, "n": n,
                                       "channel": os.getenv("PAYPROOF_LINK", "https://t.me/+_AFQYKV8UNdjMjFl")})
        return web.json_response(_pp_cache["v"], headers={"Cache-Control": "public, max-age=60", "Access-Control-Allow-Origin": "*"})

    _pp_img: dict = {}

    async def api_proof_img(request):
        wid = request.match_info.get("wid", "")
        if not re.fullmatch(r"[0-9a-zA-Z_-]{6,60}", wid):
            return web.Response(status=404)
        hit = _pp_img.get(wid)
        if hit:
            return web.Response(body=hit, content_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400", "Access-Control-Allow-Origin": "*"})
        col = (ctx.get("db") or {}).get("withdrawals")
        w = await col.find_one({"_id": wid, "status": {"$in": ["paid", "confirmed"]}}, {"proof_file": 1}) if col is not None else None
        if not w or not w.get("proof_file"):
            return web.Response(status=404)
        try:
            fp = await _file_path(w["proof_file"])
            if not fp:
                return web.Response(status=404)
            sess = await _tg_session()
            async with sess.get(f"https://api.telegram.org/file/bot{ctx['bot_token']}/{fp}") as r:
                if r.status != 200:
                    return web.Response(status=502)
                body = await r.read()
        except Exception:
            logger.exception("proof img")
            return web.Response(status=502)
        if len(body) < 3_000_000:
            if len(_pp_img) > 60:
                _pp_img.clear()
            _pp_img[wid] = body
        return web.Response(body=body, content_type="image/jpeg", headers={"Cache-Control": "public, max-age=86400", "Access-Control-Allow-Origin": "*"})

    _pp_page = static_dir / "proofs.html"

    async def proofs_page(_request):
        if not _pp_page.exists():
            return web.Response(status=404)
        return web.Response(text=_pp_page.read_text(encoding="utf-8"), content_type="text/html", headers={"Cache-Control": "no-cache"})

    app.router.add_get("/api/proofs", api_proofs)
    app.router.add_post("/api/cerr", api_cerr)
    app.router.add_post("/api/adsgram/task", api_ag_task)      # v90
    app.router.add_post("/api/adsgram/ping", api_ag_ping)
    app.router.add_get("/api/adsgram/reward", api_ag_reward)
    app.router.add_get("/api/proofs/img/{wid}", api_proof_img)
    app.router.add_get("/proofs", proofs_page)
    app.router.add_get("/api/whoami", whoami)
    app.router.add_get("/api/state", api_state)
    app.router.add_post("/api/app", api_app)
    app.router.add_post("/api/claim", api_claim)
    app.router.add_post("/api/daily", api_daily)
    app.router.add_post("/api/remind", api_remind)
    app.router.add_post("/api/reward/redeem", api_redeem)
    app.router.add_post("/api/invite", api_invite)
    app.router.add_post("/api/withdraw", api_withdraw)
    app.router.add_post("/api/settings", api_settings)
    app.router.add_post("/api/ai/chat", api_ai_chat)     # v16.7: AI Madad
    app.router.add_post("/api/spin", api_spin)
    app.router.add_post("/api/sl2x/start", api_sl2x_start)
    app.router.add_post("/api/sl2x/claim", api_sl2x_claim)
    app.router.add_get("/sl/{sec}", sl2x_done_page)
    app.router.add_post("/api/ad/open", api_ad_open)
    app.router.add_post("/api/ad/done", api_ad_done)
    app.router.add_post("/api/wdcheck", api_wdcheck)
    app.router.add_post("/api/wdunlock", api_wdunlock)
    app.router.add_get("/spin/{name}", spin_asset)
    app.router.add_get("/brand/{name}", brand_asset)
    app.router.add_get("/brand/{sub}/{name}", brand_sub_asset)
    app.router.add_get("/play/{name}", play_asset)
    app.router.add_get("/sfx/{name}", sfx_asset)
    app.router.add_get("/gsnd/{name}", gsnd_asset)
    app.router.add_get("/g/{path:.*}", g_asset)   # v70: 3D games (Seventh Gun, Antariksh Jung)
    app.router.add_get("/icons/{name}", icon_asset)
    app.router.add_post("/api/entercode", api_entercode)
    app.router.add_post("/api/buyticket", api_buyticket)
    app.router.add_post("/api/weekly", api_weekly)
    app.router.add_post("/api/lvclaim", api_lvclaim)
    app.router.add_post("/api/mis/share", api_mis_share)
    app.router.add_post("/api/mis/claim", api_mis_claim)
    app.router.add_post("/api/auth/signup", api_signup)
    app.router.add_post("/api/auth/login", api_login)
    app.router.add_post("/api/auth/google", api_google)
    app.router.add_post("/api/auth/google_link", api_google_link)
    app.router.add_get("/manifest.webmanifest", manifest)
    async def widget_file(request):
        n = request.match_info["name"]
        if n == "daily.json":
            d = {"type": "AdaptiveCard", "$schema": "http://adaptivecards.io/schemas/adaptive-card.json", "version": "1.5",
                 "body": [{"type": "TextBlock", "text": "${title}", "weight": "Bolder", "size": "Medium", "wrap": True},
                          {"type": "TextBlock", "text": "${sub}", "wrap": True}],
                 "actions": [{"type": "Action.OpenUrl", "title": "Kholo", "url": "${url}"}]}
        elif n == "daily-data.json":
            d = {"title": "🎁 ASB Rewards", "sub": "Aaj ka Daily Bonus, kaam aur games app mein", "url": "/?go=daily"}
        else:
            raise web.HTTPNotFound()
        return web.json_response(d, headers={"Cache-Control": "public, max-age=3600"})
    app.router.add_get("/widgets/{name}", widget_file)
    app.router.add_get("/get", get_page)
    app.router.add_get("/m/{mid}", media_page)
    app.router.add_get("/m/{mid}/raw", media_raw)
    app.router.add_get("/m/{mid}/info", media_info)
    app.router.add_post("/api/admin/upload", api_admin_upload)
    app.router.add_post("/api/admin/grab", api_admin_grab)
    app.router.add_post("/api/ad/proof", api_ad_proof_submit)
    app.router.add_post("/api/ad/proofs", api_ad_proofs)
    app.router.add_get("/api/admin/proof_img", api_admin_proof_img)
    app.router.add_post("/api/auth/tg/start", api_tg_start)
    app.router.add_post("/api/auth/tg/poll", api_tg_poll)
    app.router.add_post("/api/auth/handoff", api_handoff)
    app.router.add_post("/api/explore/state", api_explore_state)
    app.router.add_post("/api/explore/start", api_explore_start)
    app.router.add_get("/api/explore/info", api_explore_info)
    app.router.add_post("/api/explore/complete", api_explore_complete)
    app.router.add_get("/explore-tool", explore_page)
    app.router.add_post("/api/gtask/state", api_gtask_state)
    app.router.add_post("/api/gtask/start", api_gtask_start)
    app.router.add_post("/api/gtask/claim", api_gtask_claim)
    app.router.add_post("/api/room/new", api_room_new)
    app.router.add_post("/api/room/join", api_room_join)
    app.router.add_post("/api/room/send", api_room_send)
    app.router.add_post("/api/room/poll", api_room_poll)
    app.router.add_post("/api/pub/me", api_pub_me)
    app.router.add_post("/api/pub/submit", api_pub_submit)
    app.router.add_post("/api/pub/msg", api_pub_msg)
    app.router.add_post("/api/admin/ads", api_admin_ads)
    app.router.add_post("/api/admin/ad_save", api_admin_ad_save)
    app.router.add_post("/api/admin/ad_toggle", api_admin_ad_toggle)
    app.router.add_post("/api/admin/ad_delete", api_admin_ad_delete)
    app.router.add_post("/api/admin/pubs", api_admin_pubs)
    app.router.add_post("/api/admin/pub_status", api_admin_pub_status)
    app.router.add_post("/api/admin/pub_reply", api_admin_pub_reply)
    app.router.add_post("/api/account/delete", api_account_delete)
    app.router.add_post("/api/push/key", api_push_key)
    app.router.add_post("/api/push/sub", api_push_sub)
    app.router.add_post("/api/push/test", api_push_test)
    app.router.add_post("/api/admin/op", api_admin_op)
    app.router.add_post("/api/adr/start", api_adr_start)
    for _p, _h in (("state", api_kh_state), ("start", api_kh_start), ("feed", api_kh_feed), ("ad", api_kh_ad),
                   ("collect", api_kh_collect), ("move", api_kh_move), ("game/start", api_kh_gstart),
                   ("game/end", api_kh_gend), ("top", api_kh_top), ("mode", api_kh_mode), ("hand", api_kh_hand)):
        app.router.add_post("/api/kh/" + _p, _h)        # v106: ⛏ Khadaan
    app.router.add_post("/api/adr/claim", api_adr_claim)
    app.router.add_post("/api/verify/q", api_verify_q)
    app.router.add_post("/api/verify/a", api_verify_a)
    app.router.add_get("/api/view/cfg", api_view_cfg)
    app.router.add_post("/api/view/pass", api_view_pass)
    app.router.add_post("/api/view/check", api_view_check)
    app.router.add_post("/api/links/pass", api_links_pass)
    app.router.add_post("/api/links/check", api_links_check)
    app.router.add_post("/api/view/open", api_view_open)
    app.router.add_post("/api/view/reward", api_view_reward)
    app.router.add_post("/api/vid/me", api_vid_me)
    app.router.add_post("/api/squad", api_squad)
    app.router.add_post("/api/avatar", api_avatar)
    app.router.add_get("/av/{name}", av_img)
    app.router.add_post("/api/vid/submit", api_vid_submit)
    app.router.add_post("/api/vid/claim", api_vid_claim)
    app.router.add_post("/api/profile", api_profile)
    # v15.4: Google search ke liye
    async def robots_txt(_request):
        host = _seo_host(_request)
        if host not in _seo_hosts:              # v60: Koyeb wala address Google me na aaye (asli domain hi aaye)
            return web.Response(text="User-agent: *\nDisallow: /\n", content_type="text/plain", headers={"Cache-Control": "public, max-age=3600"})
        return web.Response(text="User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /m/\nDisallow: /av/\nDisallow: /tg/\n"
                                 "Sitemap: https://asbrewards.online/sitemap.xml\nSitemap: https://up.asbrewards.online/sitemap.xml\n",
                            content_type="text/plain", headers={"Cache-Control": "public, max-age=86400"})

    async def sitemap_xml(_request):
        day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        urls = [("/", "daily", "1.0"), ("/earn-money-online", "weekly", "0.9"), ("/free-redeem-code", "weekly", "0.9"), ("/about", "monthly", "0.6"), ("/join", "weekly", "0.7"),
                ("/tn/games", "weekly", "0.8"), ("/proofs", "daily", "0.7"), ("/rules", "monthly", "0.5"), ("/terms", "yearly", "0.3"), ("/privacy", "yearly", "0.3"),
                ("/games/privacy", "yearly", "0.3"), ("/games/support", "monthly", "0.4"), ("/tn/", "monthly", "0.6")]
        body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(
            f"<url><loc>https://asbrewards.online{u}</loc><lastmod>{day}</lastmod><changefreq>{c}</changefreq><priority>{p}</priority></url>" for u, c, p in urls) + "</urlset>"
        return web.Response(text=body, content_type="application/xml", headers={"Cache-Control": "public, max-age=86400"})

    app.router.add_get("/robots.txt", robots_txt)
    app.router.add_get("/sitemap.xml", sitemap_xml)

    # v80: 🤖 /llms.txt — ChatGPT / Gemini / Perplexity jaise AI tools ko site ka saaf parichay (llmstxt.org wala tareeka)
    _llms = ("# ASB Rewards\n\n"
             "> Free rewards community for India on Telegram and the web: daily check-in points, Bonus Wheel, a points drop every night at 8 PM, free code drops, giveaways, "
             "200+ free games (many work offline) and ASB Links (earn by sharing short links). 100 points = Rs 1, paid to UPI, bank "
             "or as a Google Play redeem code. No joining fee; ASB never asks for OTP, UPI PIN or passwords.\n\n"
             "Made by @asbhaibsr. Languages: Hinglish (Hindi + English), English.\n\n"
             "## Main pages\n\n"
             "- [Home](https://asbrewards.online/): daily points, drops, giveaway, redeem\n"
             "- [Earn money online](https://asbrewards.online/earn-money-online): the ways to earn points and how payout works\n"
             "- [Free Google Play redeem code](https://asbrewards.online/free-redeem-code): code drops and redeeming points as a Google Play code\n"
             "- [ASB Games](https://asbrewards.online/tn/games): 200+ free browser games (Camera War, Line Se Bachao, Pul Banao, Ludo, Carrom, Chess), offline play, points per level\n"
             "- [Payment proofs](https://asbrewards.online/proofs): real payouts with name, amount and date (UPI / account hidden)\n"
             "- [About](https://asbrewards.online/about): who runs ASB Rewards, products, FAQ\n"
             "- [All links](https://asbrewards.online/join): Telegram bot, channel, group\n\n"
             "## Rules and policies\n\n"
             "- [Giveaway and reward rules](https://asbrewards.online/rules): odds, limits, one account per person\n"
             "- [Privacy policy](https://asbrewards.online/privacy)\n"
             "- [Terms of use](https://asbrewards.online/terms)\n"
             "- [ASB Games privacy](https://asbrewards.online/games/privacy) and [support](https://asbrewards.online/games/support)\n\n"
             "## Telegram\n\n"
             "- Bot: https://t.me/ASBFreeCodesBot (open and press START)\n\n"
             "## Optional\n\n"
             "- [ASB Links](https://up.asbrewards.online/): link shortener — shorten a link, share it, earn on real visits\n")

    async def llms_txt(request):
        if _seo_host(request) not in _seo_hosts:
            raise web.HTTPNotFound()
        return web.Response(text=_llms, content_type="text/plain", charset="utf-8", headers={"Cache-Control": "public, max-age=86400"})
    app.router.add_get("/llms.txt", llms_txt)

    # v80: ⚡ IndexNow — Bing, Yandex, Seznam ko naye / badle page turant batao (Bing Webmaster account ke bina bhi).
    # Key public hoti hai (indexnow.org ka niyam: site par /<key>.txt me wahi key). Din me ek hi baar bhejte hain.
    _INDEXNOW_KEY = "a340c69d19ff9322793788eb9b5e3e91"

    async def indexnow_key(_request):
        return web.Response(text=_INDEXNOW_KEY, content_type="text/plain", headers={"Cache-Control": "public, max-age=86400"})
    app.router.add_get("/" + _INDEXNOW_KEY + ".txt", indexnow_key)

    _indexnow_t: dict = {}

    async def _indexnow_ping(_app):
        async def run():
            await asyncio.sleep(120)                 # deploy ke baad site poori jaag jaye
            try:
                kv = ctx["db"]["config"]
                d = await kv.find_one({"_id": "indexnow"}) or {}
                if time.time() - float(d.get("t") or 0) < 20 * 3600:
                    return
                await kv.update_one({"_id": "indexnow"}, {"$set": {"t": time.time()}}, upsert=True)
                urls = ["https://asbrewards.online" + u for u in ("/", "/earn-money-online", "/free-redeem-code", "/about", "/join", "/tn/games", "/proofs",
                                                                  "/rules", "/terms", "/privacy", "/games/privacy", "/games/support", "/llms.txt")]
                body = {"host": "asbrewards.online", "key": _INDEXNOW_KEY,
                        "keyLocation": f"https://asbrewards.online/{_INDEXNOW_KEY}.txt", "urlList": urls}
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as cs:
                    async with cs.post("https://api.indexnow.org/indexnow", json=body) as r:
                        logger.info("IndexNow: %s urls -> HTTP %s", len(urls), r.status)
            except Exception as e:  # noqa: BLE001 — search engine na mile to bhi site chalti rahe
                logger.info("IndexNow skip: %s", e)
        if os.getenv("INDEXNOW", "1") != "0" and os.getenv("KOYEB_PUBLIC_DOMAIN", "").strip() != "":
            _indexnow_t["t"] = asyncio.create_task(run())
    app.on_startup.append(_indexnow_ping)
    app.router.add_get("/privacy", legal_handler("privacy"))
    app.router.add_get("/terms", legal_handler("terms"))
    app.router.add_get("/rules", rules_page)
    # v60: 🔎 search ke liye asli HTML pages (earn money online, free redeem code, about)
    _seo_pages = {}
    for _slug in ("earn-money-online", "free-redeem-code", "about"):
        _f = static_dir / ("seo-" + _slug + ".html")
        if _f.exists():
            # v119: footer ka saal apne aap (naya saal aate hi agle deploy par badal jaata hai)
            _b = re.sub(r"© 20\d\d ASB Rewards", "© " + str(datetime.now(timezone(timedelta(hours=5, minutes=30))).year) + " ASB Rewards",
                        _f.read_text(encoding="utf-8")).encode("utf-8")
            _seo_pages["/" + _slug] = (_b, gzip.compress(_b, 9))

    def _seo_page(path):
        async def h(request):
            b, gz = _seo_pages[path]
            hd = {"Cache-Control": "public, max-age=3600", "Content-Type": "text/html; charset=utf-8", "Vary": "Accept-Encoding"}
            if "gzip" in request.headers.get("Accept-Encoding", ""):
                hd["Content-Encoding"] = "gzip"
                return web.Response(body=gz, headers=hd)
            return web.Response(body=b, headers=hd)
        return h
    for _pth in list(_seo_pages):
        app.router.add_get(_pth, _seo_page(_pth))

    # v66: 🔗 Instagram bio ka "saare links ek jagah" page — /join (v67: naya design + funny awaaz + website wale ads). Channel / group / bot ke link
    # wahi jo bot ki settings (env) me hain; ASB Links bot ka username ASB Links site ke /api/family se (30 min cache).
    _join_f = static_dir / "join.html"
    _join_raw = _join_f.read_text(encoding="utf-8") if _join_f.exists() else ""
    _join_lb: dict = {"u": "", "t": 0.0}
    _tg_ok = re.compile(r"https://t\.me/[A-Za-z0-9_+/]{3,64}")

    async def _join_lbot(links_base: str) -> str:
        env_u = os.getenv("ASB_LINKS_BOT", "").strip().lstrip("@")
        if re.fullmatch(r"[A-Za-z0-9_]{5,32}", env_u):
            return "https://t.me/" + env_u
        now = time.time()
        if now - _join_lb["t"] < (1800 if _join_lb["u"] else 300):
            return _join_lb["u"]
        _join_lb["t"] = now
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=3)) as cs:
                async with cs.get(links_base + "/api/family") as r:
                    if r.status == 200:
                        u = str((await r.json()).get("lbot") or "")
                        if _tg_ok.fullmatch(u):
                            _join_lb["u"] = u
        except Exception:
            pass
        return _join_lb["u"]

    async def join_page(request):
        if not _join_raw:
            raise web.HTTPNotFound()
        pub = ctx["public"]
        esc = lambda s: htmllib.escape(str(s or ""), quote=True)
        links = str(view_api() or "").rstrip("/")
        if not re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", links):
            links = "https://up.asbrewards.online"
        fb = pub.get("dom_fb") or {}
        if isinstance(fb, dict) and re.fullmatch(r"https://[A-Za-z0-9.-]+", str(fb.get("up") or "")):
            links = fb["up"]
        ch = str(pub.get("channel_link") or "")
        gr = str(pub.get("group_link") or "")
        lbot = await _join_lbot(links)
        sup = str(pub.get("support_link") or "")
        page = _join_raw
        page = page.replace("{{CHANNEL}}", esc(ch if _tg_ok.fullmatch(ch) else pub.get("bot_link")))
        # v67: naya ek-screen design — group / ASB Links bot ka sirf link; khaali ho to page khud wo tile chhupa deta hai
        page = page.replace("{{GROUP}}", esc(gr) if _tg_ok.fullmatch(gr) else "")
        page = page.replace("{{LBOT}}", esc(lbot) if lbot else "").replace("{{LBOTNAME}}", esc("@" + lbot.rsplit("/", 1)[-1]) if lbot else "")
        try:
            dh = min(23, max(0, int(os.getenv("GOAL_DROP_HOUR", "20"))))
        except ValueError:
            dh = 20
        page = page.replace("{{DROP_HOUR}}", str(dh))
        page = page.replace("{{BOT}}", esc(pub.get("bot_link"))).replace("{{BOTNAME}}", esc(pub.get("bot_username")))
        page = page.replace("{{LINKS}}", esc(links))
        page = page.replace("{{SUPPORT}}", esc(sup if _tg_ok.fullmatch(sup) else pub.get("bot_link")))
        page = page.replace("{{SUPPORTNAME}}", esc(pub.get("support_username") or "@" + str(pub.get("bot_username") or "")))
        return web.Response(text=page, content_type="text/html", charset="utf-8", headers={"Cache-Control": "public, max-age=300"})

    async def join_redirect(_request):
        raise web.HTTPFound("/join")

    # v110: 🎁 Free Recharge giveaway — /freerecharge (aur dost ka link /freerecharge-<code>). Form sirf Telegram log channel me.
    _fr_f = static_dir / "freerecharge.html"
    _fr_raw = _fr_f.read_text(encoding="utf-8") if _fr_f.exists() else ""
    _fr_ip = RateLimiter(90)      # v111: kadam 1 par page har 5 sec poochhta hai (Khadaan hua?) + ek IP par kai log

    def _fr_base(request) -> str:
        h = _seo_host(request)
        if h in _seo_hosts:
            return "https://asbrewards.online"
        return "https://" + h if re.fullmatch(r"[A-Za-z0-9.-]+(:\d+)?", h or "") and h not in ("localhost", "127.0.0.1") else str(request.url.origin())

    async def fr_page(request):
        if not _fr_raw:
            raise web.HTTPNotFound()
        ref = freerecharge.valid_code(request.match_info.get("code", ""))
        if request.match_info.get("code") and not ref:
            raise web.HTTPFound("/freerecharge")
        pub = ctx["public"]
        esc = lambda v: htmllib.escape(str(v or ""), quote=True)
        links = str(view_api() or "").rstrip("/")
        if not re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", links):
            links = "https://up.asbrewards.online"
        ch = str(pub.get("channel_link") or "")
        try:
            pc = await freerecharge.public_cfg() if freerecharge.S["col"] is not None else {}
        except Exception:
            pc = {}
        page = (_fr_raw.replace("{{BOTNAME}}", esc(pub.get("bot_username"))).replace("{{BOT}}", esc(pub.get("bot_link")))
                .replace("{{CHANNEL}}", esc(ch if _tg_ok.fullmatch(ch) else pub.get("bot_link"))).replace("{{LINKS}}", esc(links))
                .replace("{{BASE}}", esc(_fr_base(request))).replace("{{REF}}", ref)
                .replace("{{CFG}}", json.dumps(pc, separators=(",", ":")).replace("<", "\\u003c")))
        return web.Response(text=page, content_type="text/html", charset="utf-8",
                            headers={"Cache-Control": "no-cache", "Referrer-Policy": "strict-origin-when-cross-origin"})

    async def _fr_body(request):
        if freerecharge.S["col"] is None:
            return None, jerr("busy", 503)
        if not _fr_ip.allow(client_ip(request)):
            return None, jerr("rate", 429)
        try:
            b = await request.json()
        except Exception:
            return None, jerr("bad request", 400)
        return (b if isinstance(b, dict) else {}), None

    def _fr_ok(d: dict) -> web.Response:
        return web.json_response(d, headers={"Cache-Control": "no-store"})

    async def api_fr_reg(request):
        b, err = await _fr_body(request)
        if err:
            return err
        try:
            ms = float(b.get("ms") or 0)
        except (TypeError, ValueError):
            ms = 0.0
        if str(b.get("hp") or "") or not (2.5 <= ms / 1000 <= 86400):    # bot / bahut tez = nahi
            return _fr_ok({"ok": False, "error": "slow", "msg": "Form dhyan se bharein, phir dobara dabayein."})
        return _fr_ok(await freerecharge.register(b.get("name"), b.get("mobile"), b.get("sim"), b.get("ref"), client_ip(request), _fr_base(request),
                                                  code=b.get("code"), key=b.get("key"), rnum=b.get("rnum")))

    async def api_fr_pre(request):
        """v111: kadam 1 (Khadaan) se pehle khaali record — code + chaabi."""
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.pre(b.get("ref"), client_ip(request)))

    _fr_chk_ip = RateLimiter(900)      # v114: saari jaanch ek hi jagah (ASB Links server) se aati hai — kam had = share link "not_found"

    async def api_fr_chk(request):
        """v111: ASB Links poochhta hai — ye entry / link asli hai? (bina key share link banane se pehle)"""
        if freerecharge.S["col"] is None:
            return jerr("busy", 503)
        if not _fr_chk_ip.allow(client_ip(request)):
            return jerr("rate", 429)
        q = request.query
        ok = await freerecharge.chk(str(q.get("code") or "")[:12], str(q.get("sec") or "")[:48])
        return web.json_response({"ok": bool(ok)}, headers={"Cache-Control": "no-store"})

    async def api_fr_me(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.me(b.get("code"), b.get("key")))

    async def api_fr_mark(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.mark(b.get("code"), b.get("key"), str(b.get("step") or "")))

    async def api_fr_visit(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.visit(b.get("ref"), client_ip(request), request.headers.get("User-Agent", "")))

    async def api_fr_sl(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.sl_start(b.get("code"), b.get("key"), _fr_base(request)))

    async def api_fr_del(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.self_del(b.get("code"), b.get("key")))

    async def api_fr_top(_request):
        if freerecharge.S["col"] is None:
            return jerr("busy", 503)
        return web.json_response(await freerecharge.top(), headers={"Cache-Control": "public, max-age=30"})

    _fr_wait_ip = RateLimiter(600)      # v0: share ke baad har 5 sec "dost aaya?" — ek IP par bahut log (Jio / Airtel)

    async def api_fr_wait(request):
        """v0: round ka halka check — dost ne link khola to round apne aap poora."""
        if freerecharge.S["col"] is None:
            return jerr("busy", 503)
        if not _fr_wait_ip.allow(client_ip(request)):
            return jerr("rate", 429)
        try:
            b = await request.json()
        except Exception:
            b = {}
        b = b if isinstance(b, dict) else {}
        return _fr_ok(await freerecharge.wait_chk(b.get("code"), b.get("key")))

    async def api_fr_wins(_request):
        """v0: upar ki patti — recharge wale naam + aakhri 3 message (60 sec cache)."""
        if freerecharge.S["col"] is None:
            return jerr("busy", 503)
        return web.json_response(await freerecharge.wins(), headers={"Cache-Control": "public, max-age=60"})

    async def api_fr_msg(request):
        b, err = await _fr_body(request)
        if err:
            return err
        return _fr_ok(await freerecharge.post_msg(str(b.get("text") or "")[:400], code=b.get("code"), key=b.get("key")))

    async def api_fr_cap(request):
        """v0: hamare 'ad wala link' page ka captcha — a nahi = sawaal, a = jawab."""
        b, err = await _fr_body(request)
        if err:
            return err
        sec = str(b.get("sec") or "")[:48]
        if b.get("a") is None:
            return _fr_ok(await freerecharge.cap_get(sec))
        return _fr_ok(await freerecharge.cap_try(sec, b.get("a")))

    async def fr_go_page(request):
        """v0 (Asad: "link wala captcha nahi aa raha"): ASB Links ka link na bane to yahi page — captcha + 10 sec (ad) → +1 chance."""
        sec = request.match_info.get("sec", "")
        if not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec):
            raise web.HTTPFound("/freerecharge")
        body = freerecharge.go_html(sec)
        return web.Response(text=body, content_type="text/html", headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer"})

    async def fr_sl_page(request):
        """Shortlink ka aakhri page — chance gin kar wapas Free Recharge page par."""
        sec = request.match_info.get("sec", "")
        try:
            st = (await freerecharge.sl_arrive(sec)).get("status") if freerecharge.S["col"] is not None else "bad"
        except Exception:
            logger.exception("fr sl arrive")
            st = "busy"
        if st == "ok":
            raise web.HTTPFound("/freerecharge?sl=ok")
        if st == "cap":         # v0: hamara captcha page — pehle captcha
            raise web.HTTPFound("/freerecharge/go/" + sec, headers={"Cache-Control": "no-store"})
        ic, h1, p1 = {"fast": ("⏳", "Thoda jaldi aa gaye", "Link ke saare page poore karke aayein. Phir neeche button dabayein."),
                      "wait": ("🔄", "Ginti ho rahi hai", "ASB Links ne abhi ye link khulna nahi gina. 10 second baad 'Dobara check karo' dabayein."),
                      "busy": ("⏳", "Server busy", "Thodi der baad dobara check karein.")}.get(st, ("⚠️", "Link purana hai", "Free Recharge page se naya link lein."))
        again = st in ("fast", "wait", "busy")
        body = ('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<meta name="robots" content="noindex"><title>ASB Free Recharge</title><style>'
                'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(120% 70% at 50% 0,#3b1d8f,#0d0a24 70%);color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center}'
                '.c{padding:28px 22px;max-width:340px}.i{font-size:60px}h1{margin:8px 0 4px;font-size:1.4rem}p{color:#cfc8f5;margin:0 0 20px}'
                'a{display:block;margin:10px auto;max-width:260px;padding:14px 20px;border-radius:99px;background:linear-gradient(135deg,#ffc83d,#ff9f1c);color:#2a1400;font-weight:800;text-decoration:none}'
                'a.s{background:rgba(255,255,255,.12);color:#fff}</style></head><body><div class="c">'
                f'<div class="i">{ic}</div><h1>{h1}</h1><p>{p1}</p>'
                + (f'<a href="/sl/{htmllib.escape(sec, quote=True)}">🔄 Dobara check karo</a>' if again else "")
                + '<a class="s" href="/freerecharge">Free Recharge page</a></div></body></html>')
        return web.Response(text=body, content_type="text/html", headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer"})

    app.router.add_get("/freerecharge", fr_page)
    app.router.add_get("/freerecharge-{code}", fr_page)
    app.router.add_get("/freerecharge/sl/{sec}", fr_sl_page)
    app.router.add_get("/freerecharge/go/{sec}", fr_go_page)
    app.router.add_post("/api/fr/wait", api_fr_wait)
    app.router.add_get("/api/fr/wins", api_fr_wins)
    app.router.add_post("/api/fr/msg", api_fr_msg)
    app.router.add_post("/api/fr/cap", api_fr_cap)
    app.router.add_post("/api/fr/reg", api_fr_reg)
    app.router.add_post("/api/fr/pre", api_fr_pre)
    app.router.add_get("/api/fr/chk", api_fr_chk)
    app.router.add_post("/api/fr/me", api_fr_me)
    app.router.add_post("/api/fr/mark", api_fr_mark)
    app.router.add_post("/api/fr/visit", api_fr_visit)
    app.router.add_post("/api/fr/sl", api_fr_sl)
    app.router.add_get("/api/fr/top", api_fr_top)
    app.router.add_post("/api/fr/del", api_fr_del)
    app.router.add_get("/join", join_page)
    for _jp in ("/bio", "/insta", "/start"):
        app.router.add_get(_jp, join_redirect)
    app.router.add_get("/walk", walk_page)
    app.router.add_get("/api/mgpb", mg_postback)
    app.router.add_post("/api/mgpb", mg_postback)
    app.router.add_get("/api/postback/{net}", offer_postback)
    app.router.add_post("/api/postback/{net}", offer_postback)
    app.router.add_get("/delete-account", legal_handler("delete-account"))
    app.router.add_get("/ASB-FreeCodes.apk", apk_file)
    app.router.add_get("/ASB-Games.apk", games_apk)
    app.router.add_get("/ASB-Games-beta.apk", games_apk_beta)
    app.router.add_get("/app-ads.txt", app_ads_txt)
    app.router.add_post("/api/adreq", api_adreq)
    app.router.add_get("/ads.txt", ads_txt)
    app.router.add_get("/api/games", api_games)
    app.router.add_post("/api/game/ping", api_game_ping)
    app.router.add_post("/api/gamer/claim", api_gamer_claim)
    app.router.add_post("/api/hearts", api_hearts)
    app.router.add_post("/api/why", api_why)
    app.router.add_post("/api/feedback", api_feedback)
    app.router.add_get("/api/feedback/list", api_feedback_list)
    app.router.add_post("/api/post/upload", api_post_upload)
    app.router.add_post("/api/post/me", api_post_me)
    app.router.add_post("/api/post/mile", api_post_mile)
    app.router.add_post("/api/post/save", api_post_save)
    app.router.add_post("/api/post/del", api_post_del)
    app.router.add_post("/api/post/feed", api_post_feed)
    app.router.add_post("/api/post/get", api_post_get)
    app.router.add_post("/api/post/view", api_post_view)
    app.router.add_post("/api/post/report", api_post_report)
    app.router.add_post("/api/post/click", api_post_click)
    app.router.add_get("/p/{pid}", post_page)
    app.router.add_get("/tn", tn_root)
    app.router.add_get("/tn/games", games_index)
    app.router.add_get("/games", games_root)
    app.router.add_get("/tn/", tn_file)
    app.router.add_get("/tn/{name}", tn_file)
    app.router.add_get("/tn/a/{name}", tn_asset)
    app.router.add_get("/tn/b/{name}", tn_b)
    app.router.add_post("/api/tn/score", api_tn_score)
    app.router.add_post("/api/game/lv", api_game_lv)
    app.router.add_post("/api/game/task", api_game_task)
    app.router.add_post("/api/quest", api_quest)
    app.router.add_post("/api/seen/prof", api_seen_prof)
    app.router.add_post("/api/cards/sync", api_cards_sync)
    app.router.add_post("/api/tn/claim", api_tn_claim)
    app.router.add_post("/api/puzzle/start", api_puz_start)
    app.router.add_post("/api/puzzle/claim", api_puz_claim)
    app.router.add_get("/api/games/dl", api_games_dl)
    app.router.add_get("/api/tn/top", api_tn_top)
    app.router.add_get("/api/games/contest", api_games_contest)
    app.router.add_get("/api/games/code", api_games_code)
    app.router.add_post("/api/games/code/save", api_games_code_save)
    app.router.add_get("/api/webad", api_webad)
    app.router.add_post("/api/adping", api_adping)
    app.router.add_get("/games/privacy", legal_handler("games-privacy"))
    app.router.add_get("/games/support", legal_handler("games-support"))
    app.router.add_get("/tools/b64", legal_handler("b64-tool"))
    async def games_app_link(_request):
        # "Dost ko bulao" link: Play Store par aate hi Koyeb env PLAY_STORE_URL daalo, tab tak website wala games page
        u = os.getenv("PLAY_STORE_URL", "").strip()
        raise web.HTTPFound(u if re.match(r"^https://play\.google\.com/", u) else "/tn/games")
    app.router.add_get("/games/app", games_app_link)
    app.router.add_get("/sw.js", service_worker)
    app.router.add_get("/{name:icon-[a-z0-9\\-]+\\.png}", icon_png)
    app.router.add_get("/.well-known/assetlinks.json", assetlinks)
    return app


async def start_server(ctx: dict, port: int) -> web.AppRunner:
    app = create_app(ctx)
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    await web.TCPSite(runner, "0.0.0.0", port).start()
    logger.info("Mini App + health server running on port %s", port)
    return runner




def _load_icons() -> dict:
    """static/icons.json = {"l_gift": "<base64 webp>", ...}. File na mile to icons khali (app emoji se chalega)."""
    try:
        raw = json.loads((BASE_DIR / "static" / "icons.json").read_text(encoding="utf-8"))
        return {k: base64.b64decode(v) for k, v in raw.items()}
    except Exception:
        logger.warning("static/icons.json load nahi hui — icons nahi dikhenge")
        return {}


ICONS = _load_icons()
