"""
site_app.py — Telegram Mini App server for ASB FreeCodes Bot (aiohttp)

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
  POST /api/spin            -> lucky spin (result server decide karta hai)
  POST /api/ad/open         -> sponsor ad ka link khola (bina-code ad ka timer)
  POST /api/ad/done         -> sponsor ad task complete (code check)
  POST /api/wdcheck         -> withdraw dabate hi eligibility check
  GET  /spin/<file>.webp    -> spin wheel ke images (lamba cache)

Har POST me Telegram ka signed `initData` chahiye — bina Telegram ke koi data nahi dekh sakta.
Free tier ke liye: shared data cache, per-user cache, concurrency cap, rate limits.
"""

import asyncio
from collections import deque
import base64
import gzip
import hashlib
import hmac
import html as htmllib
import json
import logging
import math
import os
import re
import secrets
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qsl

from aiohttp import web
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

logger = logging.getLogger("asb-web")

BASE_DIR = Path(__file__).parent
IST = timezone(timedelta(hours=5, minutes=30))


# ---------------------------------------------------------------- helpers
def mask_name(name) -> str:
    """'Ravi Kumar' -> 'Ra***' (privacy ke liye)."""
    n = str(name or "").strip() or "User"
    return (n[:2] if len(n) > 2 else n[:1]) + "***"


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
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST).strftime("%d %b, %I:%M %p") + " IST"


def verify_init_data(init_data: str, bot_token: str, max_age: int = 86400):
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
        if time.time() - int(pairs.get("auth_date", "0")) > max_age:
            return None
        return json.loads(pairs["user"])
    except (ValueError, KeyError):
        return None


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


def client_ip(request: web.Request) -> str:
    fwd = request.headers.get("X-Forwarded-For", "")
    return (fwd.split(",")[0].strip() if fwd else request.remote) or "unknown"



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


def hash_password(pw: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), salt, _PBKDF_ROUNDS)
    return "pbkdf2$" + salt.hex() + "$" + dk.hex()


def check_password(pw: str, stored: str) -> bool:
    try:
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
        "buttons": [{"label": link_text(l), "url": l["url"]} for l in (a.get("buttons") or []) if l.get("url")],
        "spins": int(a.get("spins") or 0), "money_p": int(a.get("money_p") or 0),
        "has_code": bool(a.get("code")), "left": (max(0, lim - done) if lim else None),
    }


def jerr(msg: str, status: int) -> web.Response:
    return web.json_response({"ok": False, "error": msg}, status=status, headers={"Cache-Control": "no-store"})


# ---------------------------------------------------------------- data builders
def drop_window(ctx: dict, live_at):
    if not live_at:
        return ""
    return iso(live_at + timedelta(seconds=ctx["public"].get("lucky_window", 10)))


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
        "_reminders": set(d.get("reminders", [])),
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
    async for r in refs.aggregate([
            {"$match": {"status": "credited", "credited_at": {"$gte": month_start_utc()}}},
            {"$group": {"_id": "$ref", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}, {"$limit": limit * 2}]):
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


def plain_note(txt) -> str:
    """Admin ka giveaway note (Telegram HTML) -> saada text app me dikhane ke liye."""
    s = re.sub(r"<br\s*/?>", "\n", str(txt or ""))
    s = re.sub(r"<[^>]+>", "", s)
    return htmllib.unescape(s).strip()[:600]


async def build_shared(db: dict, ctx: dict) -> dict:
    users, entries, winners = db["users"], db["entries"], db["winners"]
    sponsors, config, drops = db["sponsors"], db["config"], db["drops"]
    wk = week_key()
    spin_log, ads = db.get("spin_log"), db.get("ads")

    # sab queries ek saath (pehle line se chalti thi = 14+ round trip)
    (gw, n_users, n_winners, n_entries, ent_rows, win_rows, wk_rows, ref_rows, st_rows,
     sp_rows, active, hist_rows, ad_rows, spin_rows) = await asyncio.gather(
        config.find_one({"_id": "giveaway"}),
        cached_count(users, "users_total", {"junk": {"$ne": True}}, 120),
        cached_count(winners, "winners_total", {}, 60),
        entries.count_documents({}),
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
    )
    gl = gw_links(gw)
    scfg = (ctx.get("hooks") or {}).get("spin_cfg") or {}
    shared = {
        "giveaway": {
            "active": bool(gw and not gw.get("closing")),
            "closing": bool(gw and gw.get("closing")),
            "video_url": gl[0]["url"] if gl else "",
            "video_label": link_text(gl[0]) if gl else "",
            "links": [{"label": link_text(l), "url": l["url"]} for l in gl],
            "winner_text": fmt_when((gw or {}).get("winner_at")),
            "note": plain_note((gw or {}).get("note")) if gw and not gw.get("closing") else "",
            "entries": n_entries,
        },
        "totals": {"users": n_users, "winners": n_winners},
        "entries_total": n_entries,
        "entries": [
            {"uid": e["_id"], "name": disp_name(e.get("name")), "uname": e.get("username"),
             "tickets": int(e.get("tickets", 1)), "at": iso(e.get("entered_at"))}
            for e in ent_rows
        ],
        "winners": [],
        "board": {"refs": [], "streaks": [], "weekly": []},
        "week": {
            "key": wk,
            "ends_at": iso(week_end_dt()),
            "prizes": list(ctx["public"].get("lb_prizes", [])),
            "min_refs": int(ctx["public"].get("lb_min_refs", 10)),
        },
        "results": [],
        "sponsors": [{"title": x.get("title", "Sponsor"), "link": x.get("link", "")} for x in sp_rows],
        "drops": {"current": None, "history": []},
        "ads": [ad_public(x) for x in (ad_rows or [])],
        "spin": {
            "on": bool(scfg.get("on", True)),
            "wins": [{"name": disp_name(x.get("name")), "label": x.get("label", ""), "at": iso(x.get("at"))}
                     for x in (spin_rows or [])],
        },
    }
    for w in win_rows:
        allw = w.get("winners_all") or []
        names = ", ".join(disp_name(x.get("name")) for x in allw) if allw else disp_name(w.get("name"))
        uids = [x.get("id") for x in allw] if allw else [w.get("winner_id")]
        shared["winners"].append(
            {"uid": w.get("winner_id"), "uids": uids, "name": names, "uname": w.get("username"),
             "at": iso(w.get("declared_at")), "no": w.get("giveaway_no"), "entries": w.get("entries_count", 0)}
        )
    for u in wk_rows:
        shared["board"]["weekly"].append(
            {"uid": u["_id"], "name": disp_name(u.get("name"), 22), "uname": u.get("username"),
             "count": int((u.get("wkc") or {}).get(wk, 0))}
        )
    for u in ref_rows:      # sirf IS MAHINE ke pakke refer
        shared["board"]["refs"].append(
            {"uid": u["_id"], "name": disp_name(u.get("name")), "uname": u.get("username"), "count": int(u.get("count", 0))}
        )
    today, grace = ist_today_str(), int(ctx["public"].get("streak_grace", 0) or 0)
    live = sorted(((eff_streak(u, today, grace), u) for u in st_rows), key=lambda x: -x[0])
    for n_, u in live:      # sirf chalu streak (aaj/kal claim kiya) — tooti hui streak list me nahi
        if n_ <= 0 or len(shared["board"]["streaks"]) >= 20:
            continue
        shared["board"]["streaks"].append(
            {"uid": u["_id"], "name": disp_name(u.get("name")), "uname": u.get("username"), "count": n_}
        )
    names_cap = int(ctx["public"].get("result_names", 200))
    for ridx, w in enumerate(win_rows[:3]):
        allw = w.get("winners_all") or []
        losers = w.get("losers") or []
        shared["results"].append(
            {
                "no": w.get("giveaway_no"),
                "at": iso(w.get("declared_at")),
                "total": int(w.get("entries_count", 0)),
                "winners": [{"uid": x.get("id"), "name": disp_name(x.get("name")), "uname": x.get("username")} for x in allw],
                "losers": [
                    {"uid": x.get("id"), "name": disp_name(x.get("name")), "uname": x.get("username")}
                    for x in losers[:names_cap]
                ] if ridx < 2 else [],
                "losers_total": int(w.get("losers_total", max(0, int(w.get("entries_count", 0)) - len(allw)))),
            }
        )
    if active:
        shared["drops"]["current"] = await drop_shared(db, ctx, active, 60)
    if hist_rows:
        shared["drops"]["history"] = list(await asyncio.gather(*[drop_shared(db, ctx, d, 12) for d in hist_rows]))
    return shared


_PID_KEY = hashlib.sha256(("pid|" + (os.getenv("APP_SECRET") or os.getenv("BOT_TOKEN", ""))).encode()).digest()
PID_MAP: dict = {}


def _pid(u) -> str:
    """Public profile id (asli Telegram/app ID chhupa rehta hai)."""
    try:
        u = int(u)
    except (TypeError, ValueError):
        return ""
    p = hmac.new(_PID_KEY, str(u).encode(), hashlib.sha256).hexdigest()[:12]
    if len(PID_MAP) > 100000:
        PID_MAP.clear()
    PID_MAP[p] = u
    return p


def drop_public(v: dict, uid: int) -> dict:
    return {
        "no": v["no"], "label": v["label"], "status": v["status"], "mode": v["mode"], "total": v["total"],
        "claimed": v["claimed"], "queued": v["queued"], "go_live_at": v["go_live_at"], "live_at": v["live_at"],
        "window_ends": v["window_ends"], "lucky_closed": v["lucky_closed"], "ended_at": v["ended_at"],
        "end_reason": v["end_reason"], "reminded": uid in v["_reminders"],
        "wall": [{"rank": w["rank"], "name": w["name"], "uname": w["uname"], "ms": w["ms"], "me": w["uid"] == uid, "pid": _pid(w["uid"])}
                 for w in v["wall"]],
    }


def personalize(sh: dict, uid: int) -> dict:
    cur = sh["drops"]["current"]
    return {
        "giveaway": sh["giveaway"],
        "totals": sh["totals"],
        "sponsors": sh["sponsors"],
        "entries_total": sh["entries_total"],
        "entries": [{"name": e["name"], "uname": e["uname"], "tickets": e["tickets"], "at": e["at"], "me": e["uid"] == uid, "pid": _pid(e["uid"])}
                    for e in sh["entries"]],
        "winners": [{"name": w["name"], "uname": w["uname"], "at": w["at"], "no": w["no"], "entries": w["entries"],
                     "me": uid in w["uids"], "pid": _pid((w["uids"] or [0])[0])} for w in sh["winners"]],
        "board": {
            k: [{"name": x["name"], "uname": x["uname"], "count": x["count"], "me": x["uid"] == uid, "pid": _pid(x["uid"])} for x in sh["board"][k]]
            for k in ("refs", "streaks", "weekly")
        },
        "week": sh["week"],
        "ads": sh.get("ads", []),
        "spin": sh.get("spin", {"on": True, "wins": []}),
        "results": [
            {
                "no": r["no"], "at": r["at"], "total": r["total"], "losers_total": r["losers_total"],
                "winners": [{"name": x["name"], "uname": x["uname"], "me": x["uid"] == uid, "pid": _pid(x["uid"])} for x in r["winners"]],
                "losers": [{"name": x["name"], "uname": x["uname"], "me": x["uid"] == uid, "pid": _pid(x["uid"])} for x in r["losers"]],
            }
            for r in sh["results"]
        ],
        "drops": {
            "current": drop_public(cur, uid) if cur else None,
            "history": [drop_public(h, uid) for h in sh["drops"]["history"]],
        },
    }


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
            {"name": 1, "verified": 1, "ref_credited": 1, "banned": 1, "ref_at": 1, "joined_at": 1}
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
        out.append({"name": d.get("name") or "Dost", "status": st, "days_left": days_left,
                    "at": iso(d.get("ref_at") or d.get("joined_at"))})
    return out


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

    refs = int(u.get("ref_count", 0))
    best = int(u.get("best_streak", 0))
    today = datetime.now(IST).date().isoformat()
    wk = week_key()
    week_refs = int((u.get("wkc") or {}).get(wk, 0))
    wdc, ledc, adc = db.get("withdrawals"), db.get("ledger"), db.get("ad_done")

    # sab queries ek saath
    (entry, claim_rows, my_drop_doc, rw_rows, wd_rows, led_rows, friends, pend,
     ad_rows, rank_refs, rank_week, rank_streak) = await asyncio.gather(
        entries.find_one({"_id": uid}),
        lst(drop_claims.find({"uid": uid, "rank": {"$ne": None}}).sort("at", -1).limit(10)),
        drop_claims.find_one({"_id": f"{current_no}:{uid}"}) if current_no is not None else nothing(),
        lst(rewards.find({"uid": uid}).sort("earned_at", -1).limit(40)),
        lst(wdc.find({"uid": uid}).sort("created_at", -1).limit(6)) if wdc is not None else nothing(),
        lst(ledc.find({"uid": uid}).sort("at", -1).limit(20)) if ledc is not None else nothing(),
        friend_rows(db, uid),
        ref_pending(db, uid, int(ctx["public"].get("ref_reward_p", 20))),
        lst(adc.find({"uid": uid}, {"ad": 1})) if adc is not None else nothing(),
        nothing(),      # refer rank ab Top list (is mahine) se app khud nikalta hai
        cached_count(users, ("rw", wk, week_refs), {f"wkc.{wk}": {"$gt": week_refs}}) if week_refs > 0 else nothing(),
        nothing(),      # streak rank bhi Top list (chalu streak) se
    )
    my_claims = [
        {"drop": c.get("drop"), "code": c.get("code"), "rank": c.get("rank"), "ms": c.get("ms", 0), "at": iso(c.get("at"))}
        for c in claim_rows
    ]
    my_drop = None
    if my_drop_doc:
        c = my_drop_doc
        my_drop = {"drop": current_no, "queued": bool(c.get("lucky") and c.get("rank") is None and not c.get("lost")),
                   "lost": bool(c.get("lost")), "rank": c.get("rank")}
    rw = [{
        "id": r["_id"], "track": r.get("track"), "cycle": r.get("cycle"), "target": r.get("target"),
        "amount": r.get("amount"), "status": r.get("status"), "earned_at": iso(r.get("earned_at")),
        "requested_at": iso(r.get("requested_at")), "deadline": iso(r.get("deadline")),
        "sent_at": iso(r.get("sent_at")), "claimed_at": iso(r.get("claimed_at")),
    } for r in rw_rows]
    wds = [{"id": w["_id"], "amount_p": int(w.get("amount_p", 0)), "method": w.get("method"),
            "status": w.get("status"), "user_confirm": w.get("user_confirm"), "at": iso(w.get("created_at")),
            "code": w.get("gcode") if w.get("method") == "gplay" and w.get("status") in ("paid", "confirmed", "disputed") else None}
           for w in (wd_rows or [])]
    led = [{"amount_p": int(e.get("amount_p", 0)), "type": e.get("type"), "note": e.get("note") or "",
            "balance_after": e.get("balance_after"), "at": iso(e.get("at"))} for e in (led_rows or [])]
    pend_n, pend_p = pend
    return {
        "registered": True,
        "joined": iso(u.get("joined_at")) if u.get("joined_at") else "",
        "ledger": led,
        "friends": friends,
        "pending_n": pend_n,
        "pending_p": pend_p,
        "name": u.get("name") or tg_user.get("first_name", ""),
        "verified": bool(u.get("verified")),
        "banned": bool(u.get("banned")),
        "entered": entry is not None,
        "tickets": int(entry.get("tickets", 1)) if entry else int(u.get("bonus_tickets", 0)),
        "refs": refs,
        "ref_cycle": int(u.get("ref_cycle", 1)),
        "ref_cycle_count": int(u.get("ref_cycle_count", 0)),
        "rank_refs": None,
        "week_refs": week_refs,
        "rank_week": (rank_week + 1) if week_refs > 0 else None,
        "balance_p": int(u.get("balance_p", 0)),
        "earned_p": int(u.get("earned_p", 0)),
        "withdrawn_p": int(u.get("withdrawn_p", 0)),
        "invite_code": str(uid),
        "uid": uid,
        "has_referrer": bool(u.get("ref_by")),
        "withdrawals": wds,
        "rank_streak": None,
        "streak": eff_streak(u, today, int(ctx["public"].get("streak_grace") or 0)),
        "streak_cycle": int(u.get("streak_cycle", 1)),
        "best_streak": best,
        "claimed_today": u.get("last_claim") == today,
        "streak_remind": u.get("streak_remind") is not False,
        "ref_link": ref_link,
        "my_claims": my_claims,
        "my_drop": my_drop,
        "rewards": rw,
        "spins": int(u.get("spins", 0)),
        "spin_n": int(u.get("spin_n", 0)),
        "spin_won_p": int(u.get("spin_won_p", 0)),
        "ads_done": [d.get("ad") for d in (ad_rows or [])],
        "today": today,
        "lv_done": list(u.get("lv_done") or []),
        "lv_base": int(u.get("lv_base") or 0),
        "lv_cyc": int(u.get("lv_cyc") or 1),
        "freezes": int(u.get("freezes", 0)),
        "wk": ({"n": int((u.get("wk") or {}).get("n", 0)), "c": bool((u.get("wk") or {}).get("c"))}
               if (u.get("wk") or {}).get("k") == week_key() else {"n": 0, "c": False}),
        "shop_n": int((u.get("shop") or {}).get("n", 0)) if (u.get("shop") or {}).get("d") == today else 0,
        "mis": {"d": (u.get("mis") or {}).get("d"), "k": list((u.get("mis") or {}).get("k") or []),
                "c": bool((u.get("mis") or {}).get("c"))},
    }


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
    app = web.Application(client_max_size=64 * 1024)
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
    app["ip_limiter"] = RateLimiter(int(os.getenv("IP_RATE", "900")))      # Jio/Airtel: ek IP ke peeche bahut log (CGNAT)
    app["state_limiter"] = RateLimiter(int(os.getenv("STATE_RATE", "1500")))
    app["uid_limiter"] = RateLimiter(90)
    app["claim_limiter"] = RateLimiter(30)
    app["auth_limiter"] = RateLimiter(25)      # login/signup: ek IP se 25/min
    app["login_email_limiter"] = RateLimiter(5)   # ek email par 5 galat/sahi try per minute
    app["signup_day"] = {}                     # ip -> signup timestamps (24h)
    app["auth_sem"] = asyncio.Semaphore(2)     # password hashing CPU kha leta hai (0.1 vCPU)
    app["invite_limiter"] = RateLimiter(10)    # refer code lookup: ek user 10/min
    refcode_cache: dict = {}
    app_secret = hashlib.sha256(("asb-app|" + (os.getenv("APP_SECRET") or ctx["bot_token"])).encode()).digest()
    def _invalidate(uid):
        app["me_cache"].pop(uid, None)
        app["extra_cache"].pop(uid, None)
    ctx.setdefault("hooks", {})["invalidate"] = _invalidate

    html_raw = (BASE_DIR / "static" / "index.html").read_text(encoding="utf-8")
    cfg_json = json.dumps(ctx["public"], ensure_ascii=False).replace("</", "<\\/")
    page = html_raw.replace("/*__CONFIG__*/{}", cfg_json)
    page_bytes = page.encode("utf-8")
    page_gz = gzip.compress(page_bytes, 9)           # 85KB -> ~20KB (ek baar bana kar rakha)
    page_etag = '"' + hashlib.md5(page_bytes).hexdigest()[:16] + '"'
    spin_dir = BASE_DIR / "static" / ("Spin" if (BASE_DIR / "static" / "Spin").is_dir() else "spin")

    async def index(request):
        h = {"Cache-Control": "no-cache", "ETag": page_etag, "Vary": "Accept-Encoding"}
        if request.headers.get("If-None-Match") == page_etag:
            return web.Response(status=304, headers=h)
        h["Content-Type"] = "text/html; charset=utf-8"
        if "gzip" in request.headers.get("Accept-Encoding", ""):
            h["Content-Encoding"] = "gzip"
            return web.Response(body=page_gz, headers=h)
        return web.Response(body=page_bytes, headers=h)

    async def spin_asset(request):
        # Images site_app.py ke andar hi embedded hain (neeche SPIN_IMAGES_B64) —
        # static/spin/ folder server par na ho tab bhi wheel poora dikhega.
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_]+\.webp", name):
            return web.Response(status=404)
        h = {"Cache-Control": "public, max-age=2592000, immutable"}
        if (spin_dir / name).is_file():            # naya design disk par ho to pehle wahi
            return web.FileResponse(spin_dir / name, headers=h)
        data = SPIN_IMAGES.get(name[:-5])
        if data is not None:
            return web.Response(body=data, content_type="image/webp", headers=h)
        return web.Response(status=404)

    brand_dir = BASE_DIR / "static" / "brand"

    async def brand_asset(request):
        name = request.match_info.get("name", "")
        if not re.fullmatch(r"[a-z0-9_]+\.(webp|png)", name) or not (brand_dir / name).is_file():
            return web.Response(status=404)
        return web.FileResponse(brand_dir / name, headers={"Cache-Control": "public, max-age=604800"})

    async def health(_request):
        return web.Response(text="OK ✅ ASB FreeCodes Bot is running")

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
        data = await build_shared(ctx["db"], ctx)
        cache["data"], cache["t"], cache["v"] = data, time.time(), live_v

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
        ttl = 2.0 if has_drop else 8.0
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
                await refresh_shared()
            return cache["data"]

    async def get_me(uid, tg_user, shared):
        mc = app["me_cache"]
        hit = mc.get(uid)
        if hit and time.time() - hit[0] < 8:
            return hit[1]
        cur = shared["drops"]["current"]
        me = await build_me(ctx["db"], ctx, uid, tg_user, cur["no"] if cur else None)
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
                shared, me = await compute(uid, tg_user)
                me["is_admin"] = await is_admin(uid)
                me["app_user"] = uid >= APP_UID_BASE
        except Exception:
            logger.exception("api_app failed")
            return jerr("server error", 500)
        finally:
            app["waiting"] -= 1
        payload = personalize(shared, uid)
        dv, fpv, ipv = (re.sub(r"[^a-zA-Z0-9]", "", str(_body.get("dev") or ""))[:64], clean_fp(_body.get("fp")),
                        client_ip(request))
        if (dv or fpv) and app["dev_seen"].get(uid) != (dv, fpv, ipv):
            if len(app["dev_seen"]) > 20000:
                app["dev_seen"].clear()
            app["dev_seen"][uid] = (dv, fpv, ipv)
            try:
                await note_device(uid, dv, fpv, ipv)
            except Exception:
                logger.exception("note device")
        seen = (ctx.get("hooks") or {}).get("seen")
        comeback = 0
        if seen:
            try:
                comeback = int(await seen(uid) or 0)
            except Exception:
                logger.exception("seen hook")
        paid_p, paid_n = 0, 0
        hook = (ctx.get("hooks") or {}).get("paid_stats")
        if hook:
            try:
                paid_p, paid_n = await hook()
            except Exception:
                logger.exception("paid_stats")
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
        )
        if comeback and isinstance(me, dict):
            me["comeback_spins"] = comeback      # 'wapas aao' bonus abhi mila (app ek hi baar dikhata hai)
        for key, name in (("boost", "boost"), ("recent_paid", "recent_paid")):
            h = (ctx.get("hooks") or {}).get(name)
            if h:
                try:
                    payload[key] = h()
                    if asyncio.iscoroutine(payload[key]):
                        payload[key] = await payload[key]
                except Exception:
                    logger.exception("hook %s", name)
        if uid >= APP_UID_BASE and ctx["db"]:
            try:
                await app_extras(uid, me, payload)
            except Exception:
                logger.exception("app_extras")
        if ctx["db"]:
            # inbox / ad count / withdraw rule: 30 sec yaad rakho (bheed me DB par load kam) — kuch badle to turant hat jata hai
            xc = app["extra_cache"].get(uid)
            if xc and time.time() - xc[0] < 30:
                ex = xc[1]
            else:
                ex = {}
                try:
                    ex["items"] = await inbox_items(uid)
                    ar = ctx["db"].get("ad_rewards")
                    if ar is not None:
                        adoc = await ar.find_one({"_id": f"{uid}:{ist_day()}"}) or {}
                        ex["ad_n"], ex["ad_last"] = int(adoc.get("n") or 0), float(adoc.get("last") or 0)
                    wdi = (ctx.get("hooks") or {}).get("wd_info")
                    if wdi:
                        ex["wdg"] = await wdi(uid)
                except Exception:
                    logger.exception("inbox/ad/wd info")
                if len(app["extra_cache"]) > 20000:
                    app["extra_cache"].clear()
                app["extra_cache"][uid] = (time.time(), ex)
            await inbox_merge(uid, payload, ex.get("items") or [])
            if "ad_n" in ex:
                last = ex.get("ad_last") or 0
                me["ad"] = {"n": ex["ad_n"], "max": AD_DAILY, "spins": AD_SPINS,
                            "wait": max(0, int(AD_GAP - (time.time() - last))) if last else 0}
            if ex.get("wdg"):
                me["wdg"] = ex["wdg"]
        if daily_spin:
            payload["daily_spin"] = daily_spin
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

    async def api_withdraw(request):
        def build(uid, b):
            method = str(b.get("method", ""))
            if method not in ("upi", "bank", "mobile", "gplay"):
                return None
            return (uid, method, str(b.get("detail", ""))[:90], str(b.get("name", ""))[:60])

        return await action(request, "withdraw", build)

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


    # ------------------------------------------------ app login: signup / login
    async def ensure_user_doc(uid: int, name: str, ref_by=None):
        now = datetime.now(timezone.utc)
        first = {"joined_at": now, "verified_at": now, "wrong_count": 0, "locked_until": None,
                 "ref_count": 0, "bonus_tickets": 0, "streak": 0, "balance_p": 0,
                 "earned_p": 0, "withdrawn_p": 0}
        if ref_by:
            first.update({"ref_by": ref_by, "ref_via": "signup", "ref_at": now})
        await ctx["db"]["users"].update_one(
            {"_id": uid},
            {"$set": {"name": name, "last_seen": now, "nudge_n": 0, "junk": False, "app_user": True,
                      "verified": True},
             "$setOnInsert": first},
            upsert=True,
        )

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
                msg = "🎉 ASB Rewards me swagat hai, %s! Roz Daily Bonus lo, Tasks karo aur Free Redeem Codes jeeto." % name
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
    async def google_verify(cred: str):
        """Google ka ID token Google se hi check karwao. Sahi ho to {sub, email, name}, warna None."""
        cid = str(ctx["public"].get("google_client_id") or "")
        if not cid or not cred or len(cred) > 4096 or cred.count(".") != 2:
            return None
        try:
            import aiohttp as _aiohttp
            if push_http["session"] is None or push_http["session"].closed:
                push_http["session"] = _aiohttp.ClientSession(timeout=_aiohttp.ClientTimeout(total=15))
            async with push_http["session"].get("https://oauth2.googleapis.com/tokeninfo",
                                                params={"id_token": cred}) as r:
                if r.status != 200:
                    return None
                d = await r.json(content_type=None)
        except Exception:
            logger.exception("google verify")
            return None
        if str(d.get("aud")) != cid or d.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
            return None
        try:
            if int(d.get("exp", 0)) < time.time():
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
        if uid < APP_UID_BASE:
            return jerr("Telegram account ko Google ki zaroorat nahi", 400)
        g = await app["google_verify"](str(body.get("credential") or ""))
        if not g:
            return jerr("Google se jod nahi paya — dobara try karo", 401)
        accounts = ctx["db"]["app_accounts"]
        other = await accounts.find_one({"google_sub": g["sub"], "_id": {"$ne": uid}}, {"_id": 1})
        if other:
            return jerr("Ye Google account pehle se dusre ASB account se juda hai", 409)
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
        "display": "standalone", "orientation": "portrait", "lang": "hi",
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
            uu = await db["users"].find_one({"_id": uid}, {"entry_n": 1, "ref_credited": 1}) or {}
            if not uu.get("ref_credited"):
                e_ok = int(uu.get("entry_n") or 0) >= 1
                t_ok = int(await db["ad_done"].count_documents({"uid": uid}, limit=1)) >= 1
                me["ref_task"] = {"entry": e_ok, "task": t_ok, "google": g_ok, "gneed": gon,
                                  "done": int(e_ok) + int(t_ok) + (int(g_ok) if gon else 0), "need": 3 if gon else 2}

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

    GET_HTML = (static_dir / "get.html").read_bytes() if (static_dir / "get.html").exists() else b"<h1>ASB Rewards</h1>"

    async def get_page(_request):
        return web.Response(body=GET_HTML, content_type="text/html", charset="utf-8",
                            headers={"Cache-Control": "no-cache"})

    async def apk_file(_request):
        f = static_dir / "ASB-FreeCodes.apk"
        if not f.exists():
            return web.Response(status=404, text="APK abhi upload nahi hua. Thodi der baad try karein.",
                                content_type="text/plain", charset="utf-8")
        # file ko tukdon me bhejo (poori RAM me nahi) — 100 log ek saath download karein to bhi server na atke
        return web.FileResponse(f, headers={"Content-Type": "application/vnd.android.package-archive",
                                            "Content-Disposition": 'attachment; filename="ASB-Rewards.apk"',
                                            "Cache-Control": "no-cache"})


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
                "done": int(d.get("done_count") or 0), "active": bool(d.get("active"))}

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
        title, desc = clean_name(body.get("title"))[:60], str(body.get("desc") or "").strip()[:800]
        code = str(body.get("code") or "").strip()[:40] or None
        if not title or not desc:
            return jerr("title aur description zaroori hain", 400)
        btns = []
        for b in (body.get("buttons") or [])[:4]:
            if isinstance(b, dict) and URL_OK.match(str(b.get("url") or "")):
                btns.append({"label": clean_name(b.get("label"))[:20] or "Open", "url": str(b["url"])})
        try:
            spins = int(body.get("spins") or 0)
            limit = int(body.get("limit") or 0)
            money_p = int(body.get("points")) if str(body.get("points") or "").strip() else int(round(float(body.get("money") or 0) * 100))
        except (TypeError, ValueError):
            return jerr("spins / limit / ₹ number me likhein", 400)
        if not (0 <= spins <= 20 and 0 <= limit <= 100000 and 0 <= money_p <= 50000):
            return jerr("spins 0-20, limit 0-100000, points 0-50,000 ke beech rakhein", 400)
        fields = {"title": title, "desc": desc, "code": code, "buttons": btns, "spins": spins,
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
             for n in ("privacy", "terms", "delete-account")}

    def legal_handler(name):
        async def h(_request):
            return web.Response(body=LEGAL[name], content_type="text/html", charset="utf-8",
                                headers={"Cache-Control": "public, max-age=600"})
        return h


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
        pj = {"title": title[:80], "body": body[:180], "url": url or "/"}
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

    async def _media_doc(mid: str):
        if not re.fullmatch(r"[A-Za-z0-9]{4,16}", mid or "") or not ctx["db"] or ctx["db"].get("media") is None:
            return None
        return await ctx["db"]["media"].find_one({"_id": mid})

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
        kind = "video" if mime.startswith("video/") else ("photo" if mime.startswith("image/") and "gif" not in mime else "file")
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
            return jerr("Telegram tak file nahi pahunchi, dobara try karo", 502)
        if not (data or {}).get("ok"):
            return jerr("Telegram ne file nahi li: " + str((data or {}).get("description") or "")[:120], 502)
        res = data["result"]
        if kind == "photo":
            fid = res["photo"][-1]["file_id"]
        else:
            obj = res.get("video") or res.get("animation") or res.get("document") or {}
            fid = obj.get("file_id")
        if not fid:
            return jerr("file id nahi mili", 502)
        url = await hooks["media_save"](fid, kind, mime, len(buf), chat, res.get("message_id"), uid)
        return web.json_response({"ok": True, "url": url, "kind": kind}, headers={"Cache-Control": "no-store"})

    async def media_page(request):
        mid = request.match_info.get("mid", "")
        doc = await _media_doc(mid)
        if not doc:
            return web.Response(status=404, text="Ye link nahi mila", content_type="text/plain")
        raw = f"/m/{mid}/raw"
        if doc.get("kind") == "video":
            body = f'<video src="{raw}" controls playsinline autoplay preload="metadata"></video>'
        elif doc.get("kind") == "photo":
            body = f'<img src="{raw}" alt="">'
        else:
            body = f'<a class="b" href="{raw}">⬇️ File download karo</a>'
        page = ('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<meta name="theme-color" content="#0b0f1f"><title>ASB Rewards</title><style>'
                'html,body{margin:0;background:#0b0f1f;color:#f3f5ff;font-family:system-ui,sans-serif;min-height:100%}'
                '.w{max-width:720px;margin:0 auto;padding:16px;text-align:center}video,img{width:100%;max-height:78vh;border-radius:16px;background:#000;display:block}'
                '.b{display:block;margin:16px auto 0;padding:14px;border-radius:14px;background:linear-gradient(135deg,#ffc83d,#ff9a1f);color:#2a1600;font-weight:800;text-decoration:none;max-width:320px}'
                '</style></head><body><div class="w">' + body +
                '<a class="b" href="/">🎁 ASB Rewards kholo</a></div></body></html>')
        return web.Response(text=page, content_type="text/html", headers={"Cache-Control": "public, max-age=600"})

    async def media_raw(request):
        doc = await _media_doc(request.match_info.get("mid", ""))
        if not doc:
            return web.Response(status=404)
        try:
            fp = await _file_path(doc["file_id"])
        except Exception:
            logger.exception("getFile")
            fp = None
        if not fp:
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

    # ------------------------------------------------ 📺 Rewarded ads (Monetag Rewarded Popup): gap + roz ki limit server par
    AD_POINTS = int(os.getenv("AD_REWARD_POINTS", "0"))
    AD_SPINS = int(os.getenv("AD_REWARD_SPINS", "1"))
    AD_GAP = int(os.getenv("AD_GAP_SEC", "90"))
    AD_DAILY = int(os.getenv("AD_DAILY_MAX", "15"))
    ad_nonce: dict = {}

    def ist_day() -> str:
        return datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%Y%m%d")

    async def api_adr_start(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        coll = ctx["db"].get("ad_rewards")
        if coll is None:
            return jerr("starting", 503)
        doc = await coll.find_one({"_id": f"{uid}:{ist_day()}"}) or {}
        n, last = int(doc.get("n") or 0), float(doc.get("last") or 0)
        if n >= AD_DAILY:
            return web.json_response({"ok": False, "status": "limit", "error": "Aaj ke ads poore ho gaye, kal aana 🙏"})
        wait = int(AD_GAP - (time.time() - last))
        if wait > 0:
            return web.json_response({"ok": False, "status": "wait", "secs": wait,
                                      "error": f"Agla ad {wait // 60}:{wait % 60:02d} min baad"})
        nonce = secrets.token_urlsafe(12)
        if len(ad_nonce) > 5000:
            ad_nonce.clear()
        ad_nonce[nonce] = (uid, time.time())
        return web.json_response({"ok": True, "nonce": nonce, "points": AD_POINTS, "left": AD_DAILY - n},
                                 headers={"Cache-Control": "no-store"})

    async def api_adr_claim(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        ent = ad_nonce.pop(str(body.get("nonce") or ""), None)
        if not ent or ent[0] != uid or not (4 <= time.time() - ent[1] <= 900):
            return jerr("ad poora nahi dekha gaya", 400)
        coll, day = ctx["db"]["ad_rewards"], ist_day()
        key = f"{uid}:{day}"
        try:
            got = await coll.find_one_and_update(
                {"_id": key, "n": {"$lt": AD_DAILY}},
                {"$inc": {"n": 1}, "$set": {"last": time.time(), "at": datetime.now(timezone.utc)}},
                upsert=True, return_document=ReturnDocument.AFTER)
        except DuplicateKeyError:
            return jerr("Aaj ke ads poore ho gaye", 429)
        n = int((got or {}).get("n") or 1)
        hooks = ctx.get("hooks") or {}
        try:
            if AD_SPINS > 0 and hooks.get("grant_spins"):
                await hooks["grant_spins"](uid, AD_SPINS, f"ads:{key}:{n}", "ad watch")
            if AD_POINTS > 0 and hooks.get("credit"):
                await hooks["credit"](uid, AD_POINTS, "ad_watch", f"adw:{key}:{n}", "Ad bonus")
        except Exception:
            logger.exception("ad reward")
            return jerr("Inaam add nahi hua, thodi der baad try karo", 500)
        _invalidate(uid)
        return web.json_response({"ok": True, "points": AD_POINTS, "spins": AD_SPINS, "left": max(0, AD_DAILY - n),
                                  "gap": AD_GAP},
                                 headers={"Cache-Control": "no-store"})

    # ------------------------------------------------ 🎬 Video program (bot.py ke functions)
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


    # ------------------------------------------------ 👤 Public profile (naam par tap — app ke andar)
    async def api_profile(request):
        uid, _tg, body, err = await authed(request, app["uid_limiter"])
        if err:
            return err
        target = PID_MAP.get(str(body.get("pid") or "")[:12])
        if not target:
            return jerr("profile nahi mili", 404)
        u = await ctx["db"]["users"].find_one({"_id": target}, {"name": 1, "joined_at": 1, "earned_p": 1, "ref_count": 1, "lv_base": 1,
                                                                 "lv_cyc": 1, "streak": 1, "last_claim": 1, "freezes": 1,
                                                                 "verified": 1, "app_user": 1, "banned": 1}) or {}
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
                                  "joined": ja.strftime("%b %Y") if hasattr(ja, "strftime") else "", "me": target == uid},
                                 headers={"Cache-Control": "no-store"})

    async def on_prepare(_request, response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")

    app.on_response_prepare.append(on_prepare)
    app.router.add_get("/", index)
    app.router.add_get("/health", health)
    app.router.add_get("/api/state", api_state)
    app.router.add_post("/api/app", api_app)
    app.router.add_post("/api/claim", api_claim)
    app.router.add_post("/api/daily", api_daily)
    app.router.add_post("/api/remind", api_remind)
    app.router.add_post("/api/reward/redeem", api_redeem)
    app.router.add_post("/api/invite", api_invite)
    app.router.add_post("/api/withdraw", api_withdraw)
    app.router.add_post("/api/settings", api_settings)
    app.router.add_post("/api/spin", api_spin)
    app.router.add_post("/api/ad/open", api_ad_open)
    app.router.add_post("/api/ad/done", api_ad_done)
    app.router.add_post("/api/wdcheck", api_wdcheck)
    app.router.add_get("/spin/{name}", spin_asset)
    app.router.add_get("/brand/{name}", brand_asset)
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
    app.router.add_get("/get", get_page)
    app.router.add_get("/m/{mid}", media_page)
    app.router.add_get("/m/{mid}/raw", media_raw)
    app.router.add_post("/api/admin/upload", api_admin_upload)
    app.router.add_post("/api/auth/tg/start", api_tg_start)
    app.router.add_post("/api/auth/tg/poll", api_tg_poll)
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
    app.router.add_post("/api/adr/claim", api_adr_claim)
    app.router.add_post("/api/vid/me", api_vid_me)
    app.router.add_post("/api/squad", api_squad)
    app.router.add_post("/api/vid/submit", api_vid_submit)
    app.router.add_post("/api/vid/claim", api_vid_claim)
    app.router.add_post("/api/profile", api_profile)
    app.router.add_get("/privacy", legal_handler("privacy"))
    app.router.add_get("/terms", legal_handler("terms"))
    app.router.add_get("/delete-account", legal_handler("delete-account"))
    app.router.add_get("/ASB-FreeCodes.apk", apk_file)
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


# ----------------------------------------------------------------------
# Spin wheel ke images (webp) — base64 me embedded. Inhe edit mat karna.
# ----------------------------------------------------------------------
SPIN_IMAGES_B64 = {
    "disc": (
        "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"
        "AAAAAAAAAAAAAAAAAAAAAA=="
    ),
    "frame": (
        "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"
        "IzlNYAAAAAAA"
    ),
    "pointer": (
        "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"
        "AAAAAA=="
    ),
    "burst": (
        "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"
        "uxoeLCBA3hIbgAAAAAAAAA=="
    ),
    "mini": (
        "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"
    ),
}
SPIN_IMAGES = {k: base64.b64decode(v) for k, v in SPIN_IMAGES_B64.items()}


def _load_icons() -> dict:
    """static/icons.json = {"l_gift": "<base64 webp>", ...}. File na mile to icons khali (app emoji se chalega)."""
    try:
        raw = json.loads((BASE_DIR / "static" / "icons.json").read_text(encoding="utf-8"))
        return {k: base64.b64decode(v) for k, v in raw.items()}
    except Exception:
        logger.warning("static/icons.json load nahi hui — icons nahi dikhenge")
        return {}


ICONS = _load_icons()
