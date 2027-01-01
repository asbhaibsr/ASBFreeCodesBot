# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""🎉 ASB Utsav (v0) — tyohaar event + 📰 launch posters.

Asad ka plan (1 Jan 2027):
- Admin Panel → 🎉 Event: tyohaar chuno (date pehle se bhari) → photo dekho → Start. Custom event me rang, effect, title animation khud.
- Inaam ke alag hisse: points (ek baar / roz / 5 cheezein dhundo / Top 10 / dost bulao), redeem codes, ek link.
- Event ke points "event kamai" me jama hote hain; end date par sab wallet me, Top 10 ko inaam, bache code Asad ko Telegram par,
  baaki saara event data apne aap delete + Asad ko chhoti report.
- 📰 Posters: Mini App khulte hi Free Fire jaisi tasveerein (swipe), tap = link ya app ka hissa, "aaj mat dikhao" — admin ke 📢 tab se.
"""
import asyncio
import hashlib
import hmac
import logging
import math
import re
import secrets
import time
from datetime import datetime, timedelta, timezone
from typing import Optional

IST = timezone(timedelta(hours=5, minutes=30))
log = logging.getLogger("utsav")

CFG = {
    "ad_min_s": 12,        # 2x ke liye ad kam se kam itne second
    "hunt_gap_s": 1.2,     # do cheezein dhundne ke beech kam se kam
    "max_days": 45,        # ek event zyada se zyada itne din
    "top_n": 10,
    "codes_max": 500,
    "posters_max": 12,
    "new_days": 7,         # poster audience "naye" = itne din ke andar jude
}

# tyohaar: art = tasveeron ka set (ev_<art>_bg/pos/ban/og + ev_<item>), fx = effect, ta = title animation
PRESETS = {
    "rday": {"name": "Republic Day", "emoji": "🇮🇳", "art": "rd", "item": "rd_st", "item_n": ["Patang", "Kite"],
             "title": "Republic Day Utsav 🇮🇳", "sub": "Roz tiranga tohfa — 5 patang dhundo!",
             "c": ["#ff9933", "#ffffff", "#138808"], "fx": "patang", "ta": "lahar", "gw": ["Tiranga tohfa", "Tiranga gift"],
             "greet": ["Happy Republic Day!", "Happy Republic Day!"]},
    "ramzan": {"name": "Ramzan", "emoji": "🌙", "art": "id", "item": "id_st", "item_n": ["Lantern", "Lantern"],
               "title": "Ramzan Special 🌙", "sub": "Poore mahine roz tohfa — 5 lantern dhundo!",
               "c": ["#ffd36b", "#1b2a7a", "#0b1240"], "fx": "lantern", "ta": "chamak", "gw": ["Ramzan tohfa", "Ramzan gift"],
               "greet": ["Ramzan Mubarak!", "Ramadan Mubarak!"]},
    "eid": {"name": "Eid", "emoji": "🌙", "art": "id", "item": "id_st", "item_n": ["Lantern", "Lantern"],
            "title": "Eid Mubarak 🌙", "sub": "Eidi lo, lantern dhundo, dost ko Eidi bhejo!",
            "c": ["#ffd36b", "#2637a8", "#0b1240"], "fx": "taare", "ta": "chamak", "gw": ["Eidi", "Eidi"],
            "greet": ["Eid Mubarak!", "Eid Mubarak!"]},
    "holi": {"name": "Holi", "emoji": "🎨", "art": "ho", "item": "ho_st", "item_n": ["Gubbara", "Balloon"],
             "title": "Holi Dhamaka 🎨", "sub": "Rang barse, tohfe barse — 5 gubbare dhundo!",
             "c": ["#ff2d95", "#ffd400", "#00c2ff"], "fx": "rang", "ta": "uchhal", "gw": ["Holi ka rang", "Holi colours"],
             "greet": ["Happy Holi!", "Happy Holi!"]},
    "bakrid": {"name": "Bakrid", "emoji": "🌙", "art": "id", "item": "id_st", "item_n": ["Lantern", "Lantern"],
               "title": "Bakrid Mubarak 🌙", "sub": "Roz tohfa — 5 lantern dhundo!",
               "c": ["#ffd36b", "#1f7a4a", "#0b1240"], "fx": "taare", "ta": "chamak", "gw": ["Eidi", "Eidi"],
               "greet": ["Bakrid Mubarak!", "Eid al-Adha Mubarak!"]},
    "iday": {"name": "Independence Day", "emoji": "🇮🇳", "art": "rd", "item": "rd_st", "item_n": ["Patang", "Kite"],
             "title": "Azadi Utsav 🇮🇳", "sub": "15 August special — 5 patang dhundo!",
             "c": ["#ff9933", "#ffffff", "#138808"], "fx": "patang", "ta": "lahar", "gw": ["Azadi tohfa", "Freedom gift"],
             "greet": ["Happy Independence Day!", "Happy Independence Day!"]},
    "diwali": {"name": "Diwali", "emoji": "🪔", "art": "cu", "item": "cu_st", "item_n": ["Sitara", "Star"],
               "title": "Diwali Dhamaka 🪔", "sub": "Roshni ke tohfe — 5 sitare dhundo!",
               "c": ["#ffb300", "#ff6a00", "#6a1b9a"], "fx": "diya", "ta": "chamak", "gw": ["Diwali tohfa", "Diwali gift"],
               "greet": ["Happy Diwali!", "Happy Diwali!"]},
    "newyear": {"name": "New Year", "emoji": "🎆", "art": "cu", "item": "cu_st", "item_n": ["Sitara", "Star"],
                "title": "Naya Saal Dhamaka 🎆", "sub": "Naye saal ke tohfe — 5 sitare dhundo!",
                "c": ["#ffd23f", "#8b5cf6", "#1a0b3d"], "fx": "aatish", "ta": "ghoom", "gw": ["New Year tohfa", "New Year gift"],
                "greet": ["Happy New Year!", "Happy New Year!"]},
    "custom": {"name": "Custom", "emoji": "✨", "art": "cu", "item": "cu_st", "item_n": ["Sitara", "Star"],
               "title": "ASB Mega Event ✨", "sub": "Roz tohfa — 5 sitare dhundo!",
               "c": ["#ffd23f", "#8b5cf6", "#1a0b3d"], "fx": "confetti", "ta": "chamak", "gw": ["Tohfa", "Gift"],
               "greet": ["Swagat hai!", "Welcome!"]},
}
# IST "YYYY-MM-DDTHH:MM" — chaand wale tyohaar ki date aage-peeche ho sakti hai (Asad form me badal sakta hai)
DATES = {
    "rday": [("2027-01-24T00:00", "2027-01-26T23:59"), ("2028-01-24T00:00", "2028-01-26T23:59")],
    "ramzan": [("2027-02-09T00:00", "2027-03-09T18:00")],
    "eid": [("2027-03-09T18:00", "2027-03-12T23:59")],
    "holi": [("2027-03-20T00:00", "2027-03-23T23:59")],
    "bakrid": [("2027-05-16T00:00", "2027-05-19T23:59")],
    "iday": [("2027-08-13T00:00", "2027-08-15T23:59"), ("2028-08-13T00:00", "2028-08-15T23:59")],
    "diwali": [("2027-10-26T00:00", "2027-10-31T23:59"), ("2028-10-14T00:00", "2028-10-19T23:59")],
    "newyear": [("2027-12-31T18:00", "2028-01-02T23:59")],
}
FX = ("confetti", "taare", "barf", "phool", "gubbare", "aatish", "rang", "lantern", "patang", "diya")
TA = ("chamak", "uchhal", "ghoom", "lahar", "neon", "type")
RFX = ("coins", "gift", "chest")
ACTS = ("event", "khadaan", "giveaway", "freerecharge", "games", "tasks", "refer", "wallet", "daily", "url")
SPOTS = ("home", "earn", "top", "me", "notif", "refer")       # Mini App ke hisse jahan cheezein chhupti hain
# v0 (Asad: "kahan lagana hai wo bhi chun sake"): event card kahan dikhe
PLACES = ("home_top", "home_mid", "home_end", "earn", "drops", "top", "me")
GAL_MAX = 8
DEF_RW = {"pts": {"once": 0, "daily": 20, "hunt": 30, "ref": 50, "top": [500, 300, 200, 100, 100], "fx": "coins", "x2": True,
                  "adb": 10, "stamp": 0, "stamp_n": 5},
          "codes": {"on": False, "label": "", "mode": "first", "n": 0},
          "link": {"on": False, "label": "", "url": ""}}
DEF_EXT = {"teaser": True, "start_line": True, "chan": True, "lastday": True}

S: dict = {}              # init() bharta hai
_C = {"ev": [], "po": [], "pub": None, "t": 0.0, "v": 0}
_top_c: dict = {}         # ev -> (t, rows)
_ads: dict = {}           # uid -> (nonce, t0)
_hunt_t: dict = {}        # uid -> aakhri dhundne ka time
_pst: dict = {}           # (poster, k) -> ginti (har minute DB me)
_pseen: dict = {"d": "", "s": set()}


# ---------------------------------------------------------------- chhote helpers
def _now() -> float:
    return time.time()


def _dt(ts: float) -> datetime:
    return datetime.fromtimestamp(ts, timezone.utc)


def _ts(v) -> float:
    if isinstance(v, datetime):
        return (v if v.tzinfo else v.replace(tzinfo=timezone.utc)).timestamp()
    try:
        return float(v or 0)
    except (TypeError, ValueError):
        return 0.0


def day_key(ts: Optional[float] = None) -> str:
    return datetime.fromtimestamp(ts if ts is not None else _now(), IST).date().isoformat()


def ist_midnight(ts: Optional[float] = None) -> float:
    d = datetime.fromtimestamp(ts if ts is not None else _now(), IST)
    return (d.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)).timestamp()


def parse_ist(s: str) -> Optional[float]:
    """'2027-01-24T10:00' (IST) -> unix ts"""
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})", str(s or "").strip())
    if not m:
        return None
    try:
        return datetime(*[int(x) for x in m.groups()], tzinfo=IST).timestamp()
    except ValueError:
        return None


def fmt_ist(ts: float) -> str:
    return datetime.fromtimestamp(ts, IST).strftime("%Y-%m-%dT%H:%M")


def _nm(s, n=24) -> str:
    s = re.sub(r"[\u0000-\u001f<>]", "", str(s or "")).strip()
    return s[:n] or "User"


def _tok(ev: str, uid: int, day: str, i: int) -> str:
    return hmac.new(S.get("secret", b"x"), f"{ev}|{uid}|{day}|{i}".encode(), hashlib.sha256).hexdigest()[:10]


def spots_for(ev: str, uid: int, day: str) -> list:
    """Aaj ki 5 cheezein kis hisse me (har user + har din alag)."""
    h = hashlib.sha256(f"{ev}|{uid}|{day}".encode()).digest()
    pool, out = list(SPOTS), []
    for i in range(5):
        k = pool.pop(h[i] % len(pool)) if pool else SPOTS[h[i] % len(SPOTS)]
        out.append([k, h[10 + i] % 100, h[20 + i] % 100])      # [hissa, x %, y %]
        if not pool:
            pool = list(SPOTS)
    return out


def _clean_url(u: str, allow_rel=True) -> str:
    u = str(u or "").strip()
    if not u:
        return ""
    if allow_rel and re.fullmatch(r"/(m/[A-Za-z0-9]{4,16}|brand/[a-z0-9_]+\.(webp|png|jpg))", u):
        return u
    if re.fullmatch(r"https://[^\s<>\"']{4,400}", u):
        return u
    return ""


def _mtype(u: str, hint: str = "") -> str:
    if re.search(r"\.(mp4|webm|mov)(\?|$)", u or "", re.I):
        return "video"
    if hint in ("photo", "video"):
        return hint
    return "photo" if u else ""


def _hh(e: dict) -> dict:
    h = e.get("hh") if isinstance(e.get("hh"), dict) else {}
    return {"on": bool(h.get("on")), "a": str(h.get("a") or "20:00"), "b": str(h.get("b") or "21:00"), "x": 3 if int(h.get("x") or 2) >= 3 else 2}


def _hm(s: str) -> int:
    m = re.fullmatch(r"(\d{1,2}):(\d{2})", str(s or "").strip())
    return (int(m.group(1)) % 24) * 60 + min(59, int(m.group(2))) if m else -1


def hh_mult(e: dict, now: Optional[float] = None) -> int:
    """⏰ Happy Hour: roz IST a–b ke beech tohfa / dhundo / ad bonus x2 ya x3."""
    h = _hh(e)
    if not h["on"]:
        return 1
    a, b = _hm(h["a"]), _hm(h["b"])
    if a < 0 or b < 0 or a == b:
        return 1
    t = datetime.fromtimestamp(_now() if now is None else now, IST)
    m = t.hour * 60 + t.minute
    inside = a <= m < b if a < b else (m >= a or m < b)
    return h["x"] if inside else 1


def _tasks(e: dict, d: dict, day: str) -> dict:
    """✅ Aaj ke kaam (jo chalu hain): 🎁 tohfa · 🔍 5 cheezein · 📺 ad bonus. Sab poore = aaj ka stamp."""
    pt = (e.get("rw") or DEF_RW).get("pts") or {}
    h = d.get("hunt") or {}
    out = {}
    if int(pt.get("daily") or 0) > 0:
        out["gift"] = day in (d.get("days") or [])
    if int(pt.get("hunt") or 0) > 0:
        out["hunt"] = h.get("ok") == day
    if int(pt.get("adb") or 0) > 0 or pt.get("x2"):
        out["ad"] = day in (d.get("ab") or []) or day in (d.get("x2") or [])
    return out


def stamp_need(e: dict) -> int:
    pt = (e.get("rw") or DEF_RW).get("pts") or {}
    days = max(1, int(math.ceil((_ts(e.get("end")) - _ts(e.get("start"))) / 86400)))
    return max(1, min(int(pt.get("stamp_n") or 5), days))


async def _stamp_try(e: dict, d: dict, day: str) -> dict:
    """Aaj ke saare kaam poore → aaj ka 🎫 stamp (ek din = ek stamp)."""
    tk = _tasks(e, d, day)
    if tk and all(tk.values()) and day not in (d.get("sd") or []) and int(((e.get("rw") or {}).get("pts") or {}).get("stamp") or 0) > 0:
        await S["u"].update_one({"_id": d["_id"], "sd": {"$ne": day}}, {"$push": {"sd": day}})
        d = await S["u"].find_one({"_id": d["_id"]}) or d
    return d


def _ev_live(e: dict, now: float) -> bool:
    return e.get("status") == "live" and _ts(e.get("start")) <= now < _ts(e.get("end"))


def current(now: Optional[float] = None) -> Optional[dict]:
    now = _now() if now is None else now
    for e in _C["ev"]:
        if _ev_live(e, now):
            return e
    return None


def upcoming(now: Optional[float] = None) -> Optional[dict]:
    now = _now() if now is None else now
    nx = [e for e in _C["ev"] if e.get("status") == "live" and _ts(e.get("start")) > now]
    return min(nx, key=lambda e: _ts(e.get("start"))) if nx else None


def _pre(e: dict) -> dict:
    return PRESETS.get(e.get("kind")) or PRESETS["custom"]


def site_url() -> str:
    return (S.get("site") or "https://asbrewards.online").rstrip("/")


def ev_link(eid: str) -> str:
    return f"{site_url()}/event/{eid}"


def art_url(e: dict, part: str) -> str:
    return f"/brand/ev_{e.get('art') or _pre(e)['art']}_{part}.webp?v=1"


# ---------------------------------------------------------------- init + cache
async def init(db, users, config, wallet_apply, inbox_add=None, notify_admin=None, live_bump=None, app_push=None,
               chan_post=None, site: str = "", secret: bytes = b"", app_uid_base: int = 10 ** 12, media_kind=None) -> None:
    S.update(ev=db["utsav_ev"], u=db["utsav_u"], c=db["utsav_c"], po=db["utsav_po"], users=users, config=config,
             wallet=wallet_apply, inbox=inbox_add, admin=notify_admin, bump=live_bump, push=app_push, chan=chan_post,
             site=site, secret=secret or secrets.token_bytes(16), base=app_uid_base, media_kind=media_kind)
    for fn in (lambda: S["u"].create_index([("ev", 1), ("pts", -1), ("t", 1)]),
               lambda: S["c"].create_index([("ev", 1), ("uid", 1)])):
        try:
            await fn()
        except Exception:
            log.exception("utsav index")
    await reload()


async def reload() -> None:
    evs = [e async for e in S["ev"].find({"status": {"$in": ["draft", "live", "ending"]}})]
    pos = [p async for p in S["po"].find({})]
    _C["ev"], _C["po"] = evs, sorted(pos, key=lambda p: (int(p.get("order") or 0), str(p.get("_id"))))
    _C["pub"], _C["v"] = None, _C["v"] + 1


def _bump() -> None:
    _C["pub"] = None
    if S.get("bump"):
        try:
            S["bump"]()
        except Exception:
            log.exception("bump")


def _pub_ev(e: dict, now: float) -> dict:
    p, rw = _pre(e), e.get("rw") or DEF_RW
    pts, cd, lk = rw.get("pts") or {}, rw.get("codes") or {}, rw.get("link") or {}
    left = max(0, int(cd.get("n") or 0) - int((e.get("st") or {}).get("codes") or 0)) if cd.get("on") else 0
    bud = int(e.get("budget") or 0)
    return {
        "id": e["_id"], "kind": e.get("kind"), "title": e.get("title") or p["title"], "sub": e.get("sub") or "",
        "start": int(_ts(e.get("start")) * 1000), "end": int(_ts(e.get("end")) * 1000),
        "media": e.get("media") or "", "mtype": e.get("mtype") or "", "art": e.get("art") or p["art"],
        "gal": _gal(e), "place": [x for x in (e.get("place") or ["home_top"]) if x in PLACES] or ["home_top"], "hh": _hh(e),
        "item": p["item"], "item_n": p["item_n"], "gw": p["gw"], "greet": p["greet"], "emoji": p["emoji"],
        "look": e.get("look") or {"c": p["c"], "fx": p["fx"], "ta": p["ta"]},
        "rules": [r for r in (e.get("rules") or []) if r][:3],
        "rw": {"once": int(pts.get("once") or 0), "daily": int(pts.get("daily") or 0), "hunt": int(pts.get("hunt") or 0),
               "ref": int(pts.get("ref") or 0), "top": [int(x) for x in (pts.get("top") or [])][:CFG["top_n"]],
               "fx": pts.get("fx") or "coins", "x2": bool(pts.get("x2")), "adb": int(pts.get("adb") or 0),
               "stamp": int(pts.get("stamp") or 0), "stamp_n": stamp_need(e),
               "codes": {"on": bool(cd.get("on")), "label": cd.get("label") or "", "mode": cd.get("mode") or "first", "left": left},
               "link": {"on": bool(lk.get("on") and lk.get("url")), "label": lk.get("label") or "", "url": lk.get("url") or ""},
               "over": bool(bud and int(e.get("spent") or 0) >= bud)},
        "link": ev_link(e["_id"]),
    }


def _gal(e: dict) -> list:
    g = [x for x in (e.get("gal") or []) if isinstance(x, dict) and x.get("u")][:GAL_MAX]
    if not g and e.get("media"):
        g = [{"u": e["media"], "k": e.get("mtype") or "photo"}]
    return [{"u": x["u"], "k": "video" if x.get("k") == "video" else "photo"} for x in g]


def _pub_po(p: dict) -> dict:
    return {"id": str(p["_id"]), "media": p.get("media") or "", "mtype": p.get("mtype") or "photo", "act": p.get("act") or "url",
            "url": p.get("url") or "", "title": p.get("title") or "", "aud": p.get("aud") or "all", "end": int(_ts(p.get("end")) * 1000)}


def pub(now: Optional[float] = None) -> dict:
    now = _now() if now is None else now
    c = _C["pub"]
    if c is not None and now - _C["t"] < 30:
        return c
    cur, nx = current(now), upcoming(now)
    pos = [p for p in _C["po"] if p.get("on", True) and (not p.get("start") or _ts(p.get("start")) <= now)
           and (not p.get("end") or now < _ts(p.get("end")))][:CFG["posters_max"]]
    d = {"ev": _pub_ev(cur, now) if cur else None,
         "next": ({"id": nx["_id"], "title": nx.get("title"), "start": int(_ts(nx.get("start")) * 1000), "art": nx.get("art") or _pre(nx)["art"],
                   "emoji": _pre(nx)["emoji"]} if nx and (nx.get("ext") or {}).get("teaser", True) and _ts(nx.get("start")) - now <= 86400 else None),
         "posters": [_pub_po(p) for p in pos], "v": _C["v"]}
    _C["pub"], _C["t"] = d, now
    return d


def pub_for(me: Optional[dict]) -> dict:
    """/api/app ke payload ke liye: naye / purane user ke hisaab se posters."""
    d = pub()
    if not d["posters"]:
        return d
    new = False
    try:
        j = str((me or {}).get("joined") or "")
        if j:
            new = _now() - datetime.fromisoformat(j.replace("Z", "+00:00")).timestamp() < CFG["new_days"] * 86400
    except ValueError:
        new = False
    ps = [p for p in d["posters"] if p["aud"] == "all" or (p["aud"] == "new") == new]
    return {**d, "posters": ps} if len(ps) != len(d["posters"]) else d


def brief(en: bool = False) -> Optional[dict]:
    """/start message ke liye: chal raha event (chhota)."""
    e = current()
    if not e or not (e.get("ext") or DEF_EXT).get("start_line", True):
        return None
    p = _pre(e)
    return {"id": e["_id"], "title": e.get("title") or p["title"], "sub": e.get("sub") or p["sub"], "emoji": p["emoji"]}


# ---------------------------------------------------------------- user side
async def _user_ok(uid: int) -> tuple:
    u = await S["users"].find_one({"_id": uid}, {"verified": 1, "banned": 1, "name": 1, "junk": 1}) or {}
    if not u:
        return None, "unregistered"
    if u.get("banned"):
        return u, "banned"
    if not u.get("verified"):
        return u, "unverified"
    return u, None


def _uid_key(ev: str, uid: int) -> str:
    return f"{ev}|{uid}"


async def _doc(ev: str, uid: int, name: str = "") -> dict:
    k = _uid_key(ev, uid)
    d = await S["u"].find_one({"_id": k})
    if d:
        return d
    d = {"_id": k, "ev": ev, "uid": uid, "nm": _nm(name), "pts": 0, "once": False, "days": [], "x2": [], "hunt": {"d": "", "f": [], "ok": ""},
         "hn": 0, "code": None, "refs": 0, "rf": [], "t": 0.0, "at": _now()}
    try:
        await S["u"].insert_one(dict(d))
    except Exception:
        return await S["u"].find_one({"_id": k}) or d
    try:
        await S["ev"].update_one({"_id": ev}, {"$inc": {"st.users": 1}})
    except Exception:
        log.exception("utsav users")
    return d


async def _spend(e: dict, amt: int, stat: str) -> bool:
    """Budget se points rakh lo (ek saath, race-safe). Budget 0 = koi had nahi."""
    bud = int(e.get("budget") or 0)
    flt: dict = {"_id": e["_id"], "status": "live"}
    if bud:
        flt["spent"] = {"$lte": bud - amt}
    r = await S["ev"].update_one(flt, {"$inc": {"spent": amt, f"st.{stat}": 1, "st.pts": amt}})
    if getattr(r, "matched_count", 0):
        e["spent"] = int(e.get("spent") or 0) + amt
        return True
    return False


async def _unspend(e: dict, amt: int, stat: str) -> None:
    await S["ev"].update_one({"_id": e["_id"]}, {"$inc": {"spent": -amt, f"st.{stat}": -1, "st.pts": -amt}})
    e["spent"] = int(e.get("spent") or 0) - amt


def _me_view(e: dict, d: dict, uid: int, now: float) -> dict:
    day = day_key(now)
    h = d.get("hunt") or {}
    found = list(h.get("f") or []) if h.get("d") == day else []
    rw = (e.get("rw") or DEF_RW).get("pts") or {}
    return {"pts": int(d.get("pts") or 0), "once": bool(d.get("once")), "today": day in (d.get("days") or []),
            "x2": day in (d.get("x2") or []), "days": list(d.get("days") or [])[-60:], "day": day,
            "hunt": {"spots": spots_for(e["_id"], uid, day), "tok": [_tok(e["_id"], uid, day, i) for i in range(5)],
                     "found": found, "done": h.get("ok") == day, "n": int(d.get("hn") or 0), "on": int(rw.get("hunt") or 0) > 0},
            "code": d.get("code") or "", "refs": int(d.get("refs") or 0),
            "ab": day in (d.get("ab") or []), "tasks": _tasks(e, d, day), "sd": list(d.get("sd") or [])[-60:], "stamp": bool(d.get("stamp")),
            "hh": hh_mult(e, now)}


async def u_me(uid: int, full: bool = False) -> dict:
    e = current()
    if not e:
        return {"status": "no_event", "pub": pub()}
    now = _now()
    d = await S["u"].find_one({"_id": _uid_key(e["_id"], uid)}) or {"pts": 0, "days": [], "x2": [], "hunt": {}}
    out = {"status": "ok", "ev": e["_id"], "me": _me_view(e, d, uid, now)}
    if full:
        out["rank"] = (await S["u"].count_documents({"ev": e["_id"], "pts": {"$gt": int(d.get("pts") or 0)}}) + 1) if d.get("pts") else 0
        out["top"] = await top_rows(e)
        out["pub"] = _pub_ev(e, now)
    return out


async def u_adstart(uid: int) -> dict:
    e = current()
    pt = ((e or {}).get("rw") or {}).get("pts") or {}
    if not e or not (pt.get("x2") or int(pt.get("adb") or 0) > 0):
        return {"status": "off"}
    n = secrets.token_hex(6)
    if len(_ads) > 20000:
        _ads.clear()
    _ads[uid] = (n, _now())
    return {"status": "ok", "nonce": n}


async def u_claim(uid: int, kind: str, x2: bool = False, nonce: str = "") -> dict:
    """🎁 Aaj ka tohfa (roz) ya ek baar wala. Points event kamai me — event khatam hone par wallet me.
    v0: "adb" = 📺 ad dekh kar roz ka bonus · "stamp" = 🎫 stamp card poora (ek baar). ⏰ Happy Hour me tohfa / ad bonus x2-x3."""
    if kind in ("adb", "stamp"):
        return await _claim2(uid, kind, nonce)
    if kind not in ("daily", "once"):
        return {"status": "bad"}
    e = current()
    if not e:
        return {"status": "no_event"}
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    amt = int(((e.get("rw") or {}).get("pts") or {}).get(kind) or 0)
    if amt <= 0:
        return {"status": "off"}
    now, day = _now(), day_key()
    got2 = False
    if x2 and ((e.get("rw") or {}).get("pts") or {}).get("x2"):
        a = _ads.get(uid)
        if a and a[0] == str(nonce or "") and now - a[1] >= CFG["ad_min_s"]:
            got2 = True
            _ads.pop(uid, None)
    hx = hh_mult(e, now) if kind == "daily" else 1
    give = amt * (2 if got2 else 1) * hx
    d = await _doc(e["_id"], uid, (u or {}).get("name"))
    if (kind == "daily" and day in (d.get("days") or [])) or (kind == "once" and d.get("once")):
        return {"status": "done", "me": _me_view(e, d, uid, now)}
    if not await _spend(e, give, "claims"):
        return {"status": "budget_over"}
    if kind == "daily":
        upd = {"$push": {"days": day}, "$inc": {"pts": give}, "$set": {"t": now, "nm": _nm((u or {}).get("name"))}}
        if got2:
            upd["$push"] = {"days": day, "x2": day}
        r = await S["u"].update_one({"_id": d["_id"], "days": {"$ne": day}}, upd)
    else:
        r = await S["u"].update_one({"_id": d["_id"], "once": {"$ne": True}},
                                    {"$set": {"once": True, "t": now, "nm": _nm((u or {}).get("name"))}, "$inc": {"pts": give}})
    if not getattr(r, "matched_count", 0):
        await _unspend(e, give, "claims")
        d = await S["u"].find_one({"_id": d["_id"]}) or d
        return {"status": "done", "me": _me_view(e, d, uid, now)}
    _pub_dirty(e)
    d = await S["u"].find_one({"_id": d["_id"]}) or d
    if kind == "daily":
        d = await _stamp_try(e, d, day)
    return {"status": "ok", "amt": give, "x2": got2, "hh": hx, "fx": ((e.get("rw") or {}).get("pts") or {}).get("fx") or "coins", "me": _me_view(e, d, uid, now)}


async def _claim2(uid: int, kind: str, nonce: str) -> dict:
    e = current()
    if not e:
        return {"status": "no_event"}
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    pt = (e.get("rw") or {}).get("pts") or {}
    now, day = _now(), day_key()
    d = await _doc(e["_id"], uid, (u or {}).get("name"))
    if kind == "adb":
        base = int(pt.get("adb") or 0)
        if base <= 0:
            return {"status": "off"}
        if day in (d.get("ab") or []):
            return {"status": "done", "me": _me_view(e, d, uid, now)}
        a = _ads.get(uid)
        if not (a and a[0] == str(nonce or "") and now - a[1] >= CFG["ad_min_s"]):
            return {"status": "early" if a and a[0] == str(nonce or "") else "expired"}
        _ads.pop(uid, None)
        hx = hh_mult(e, now)
        give = base * hx
        if not await _spend(e, give, "claims"):
            return {"status": "budget_over"}
        r = await S["u"].update_one({"_id": d["_id"], "ab": {"$ne": day}},
                                    {"$push": {"ab": day}, "$inc": {"pts": give}, "$set": {"t": now, "nm": _nm((u or {}).get("name"))}})
    else:
        base, need = int(pt.get("stamp") or 0), stamp_need(e)
        if base <= 0:
            return {"status": "off"}
        if d.get("stamp"):
            return {"status": "done", "me": _me_view(e, d, uid, now)}
        if len(set(d.get("sd") or [])) < need:
            return {"status": "need", "have": len(set(d.get("sd") or [])), "need": need}
        hx, give = 1, base
        if not await _spend(e, give, "claims"):
            return {"status": "budget_over"}
        r = await S["u"].update_one({"_id": d["_id"], "stamp": {"$ne": True}},
                                    {"$set": {"stamp": True, "t": now, "nm": _nm((u or {}).get("name"))}, "$inc": {"pts": give}})
    if not getattr(r, "matched_count", 0):
        await _unspend(e, give, "claims")
        d = await S["u"].find_one({"_id": d["_id"]}) or d
        return {"status": "done", "me": _me_view(e, d, uid, now)}
    _pub_dirty(e)
    d = await S["u"].find_one({"_id": d["_id"]}) or d
    if kind == "adb":
        d = await _stamp_try(e, d, day)
    return {"status": "ok", "amt": give, "hh": hx, "kind": kind, "fx": "chest" if kind == "stamp" else (pt.get("fx") or "coins"),
            "me": _me_view(e, d, uid, now)}


async def u_hunt(uid: int, i: int, tok: str) -> dict:
    """🔍 Aaj ki 5 chhupi cheezein. Paanchon mili = hunt inaam (roz)."""
    e = current()
    if not e:
        return {"status": "no_event"}
    if not isinstance(i, int) or not 0 <= i < 5:
        return {"status": "bad"}
    now, day = _now(), day_key()
    if not hmac.compare_digest(_tok(e["_id"], uid, day, i), str(tok or "")):
        return {"status": "bad"}
    if now - _hunt_t.get(uid, 0) < CFG["hunt_gap_s"]:
        return {"status": "slow"}
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    _hunt_t[uid] = now
    if len(_hunt_t) > 50000:
        _hunt_t.clear()
    d = await _doc(e["_id"], uid, (u or {}).get("name"))
    k = d["_id"]
    if (d.get("hunt") or {}).get("d") != day:
        await S["u"].update_one({"_id": k, "hunt.d": {"$ne": day}}, {"$set": {"hunt": {"d": day, "f": [], "ok": ""}}})
    await S["u"].update_one({"_id": k, "hunt.d": day, "hunt.f": {"$ne": i}}, {"$push": {"hunt.f": i}})
    d = await S["u"].find_one({"_id": k}) or d
    h = d.get("hunt") or {}
    out = {"status": "ok", "found": list(h.get("f") or []), "amt": 0}
    amt = int(((e.get("rw") or {}).get("pts") or {}).get("hunt") or 0) * hh_mult(e, now)
    if len(set(h.get("f") or [])) >= 5 and h.get("ok") != day and amt > 0:
        if await _spend(e, amt, "hunts"):
            r = await S["u"].update_one({"_id": k, "hunt.ok": {"$ne": day}},
                                        {"$set": {"hunt.ok": day, "t": now, "nm": _nm((u or {}).get("name"))}, "$inc": {"pts": amt, "hn": 1}})
            if getattr(r, "matched_count", 0):
                out.update(amt=amt, done=True, fx=((e.get("rw") or {}).get("pts") or {}).get("fx") or "coins")
                _pub_dirty(e)
            else:
                await _unspend(e, amt, "hunts")
        else:
            out["over"] = True
    d = await S["u"].find_one({"_id": k}) or d
    if out.get("done"):
        d = await _stamp_try(e, d, day)
    out["me"] = _me_view(e, d, uid, now)
    return out


async def u_code(uid: int) -> dict:
    """🎟 Redeem code (pehle aao pehle pao). Code user ke 🔔 me bhi save."""
    e = current()
    if not e:
        return {"status": "no_event"}
    cd = (e.get("rw") or {}).get("codes") or {}
    if not cd.get("on") or cd.get("mode") != "first":
        return {"status": "off"}
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    d = await _doc(e["_id"], uid, (u or {}).get("name"))
    if d.get("code"):
        return {"status": "ok", "code": d["code"], "again": True}
    c = await S["c"].find_one_and_update({"ev": e["_id"], "uid": None}, {"$set": {"uid": uid, "at": _now()}})
    if not c:
        return {"status": "khatam"}
    r = await S["u"].update_one({"_id": d["_id"], "code": None}, {"$set": {"code": c["code"]}})
    if not getattr(r, "matched_count", 0):
        await S["c"].update_one({"_id": c["_id"]}, {"$set": {"uid": None}})
        d = await S["u"].find_one({"_id": d["_id"]}) or d
        return {"status": "ok", "code": d.get("code") or "", "again": True}
    await S["ev"].update_one({"_id": e["_id"]}, {"$inc": {"st.codes": 1}})
    (e.setdefault("st", {}))["codes"] = int((e.get("st") or {}).get("codes") or 0) + 1
    _pub_dirty(e)
    if S.get("inbox"):
        try:
            await S["inbox"](uid, f"🎟 {e.get('title')}: aapka {cd.get('label') or 'redeem'} code", code=c["code"])
        except Exception:
            log.exception("code inbox")
    return {"status": "ok", "code": c["code"]}


async def top_rows(e: dict) -> list:
    hit = _top_c.get(e["_id"])
    if hit and _now() - hit[0] < 60:
        return hit[1]
    rows = []
    async for d in S["u"].find({"ev": e["_id"], "pts": {"$gt": 0}}).sort([("pts", -1), ("t", 1)]).limit(CFG["top_n"]):
        rows.append({"n": d.get("nm") or "User", "p": int(d.get("pts") or 0), "me": 0, "u": int(d.get("uid") or 0)})
    if len(_top_c) > 20:
        _top_c.clear()
    _top_c[e["_id"]] = (_now(), rows)
    return rows


async def u_top(uid: int) -> dict:
    e = current()
    if not e:
        return {"status": "no_event"}
    rows = [{**r, "me": 1 if r["u"] == uid else 0} for r in await top_rows(e)]
    for r in rows:
        r.pop("u", None)
    return {"status": "ok", "rows": rows}


async def on_ref(ref_uid: int, friend_uid: int) -> None:
    """👥 Event ke dauran dost pakka hua (refer credited) = referrer ki event kamai me bonus."""
    e = current()
    if not e or not ref_uid or ref_uid == friend_uid:
        return
    amt = int(((e.get("rw") or {}).get("pts") or {}).get("ref") or 0)
    if amt <= 0:
        return
    try:
        u = await S["users"].find_one({"_id": ref_uid}, {"name": 1, "banned": 1}) or {}
        if not u or u.get("banned"):
            return
        d = await _doc(e["_id"], ref_uid, u.get("name"))
        if friend_uid in (d.get("rf") or []):
            return
        if not await _spend(e, amt, "refs"):
            return
        r = await S["u"].update_one({"_id": d["_id"], "rf": {"$ne": friend_uid}},
                                    {"$push": {"rf": friend_uid}, "$inc": {"pts": amt, "refs": 1}, "$set": {"t": _now()}})
        if not getattr(r, "matched_count", 0):
            await _unspend(e, amt, "refs")
            return
        _pub_dirty(e)
        if S.get("inbox"):
            await S["inbox"](ref_uid, f"🎉 {e.get('title')}: dost juda! +{amt} points event kamai me")
    except Exception:
        log.exception("utsav ref")


def _pub_dirty(e: dict) -> None:
    """Budget / codes ginti badli — public cache jaldi taaza ho (har claim par clients ko reload nahi)."""
    if _C["pub"] is not None:
        _C["t"] = min(_C["t"], _now() - 20)


def pstat(pid: str, k: str, key: str) -> bool:
    """📰 poster dekha (v) / dabaya (t) — ek user / din ek hi baar; har minute DB me."""
    if k not in ("v", "t") or not re.fullmatch(r"[a-z0-9]{4,16}", str(pid or "")):
        return False
    day = day_key()
    if _pseen["d"] != day:
        _pseen["d"], _pseen["s"] = day, set()
    sk = (pid, k, str(key)[:64])
    if sk in _pseen["s"]:
        return False
    if len(_pseen["s"]) > 200000:
        return False
    _pseen["s"].add(sk)
    _pst[(pid, k)] = _pst.get((pid, k), 0) + 1
    return True


async def _flush_pst() -> None:
    if not _pst:
        return
    items = list(_pst.items())
    _pst.clear()
    for (pid, k), n in items:
        try:
            await S["po"].update_one({"_id": pid}, {"$inc": {"views" if k == "v" else "taps": n}})
        except Exception:
            log.exception("poster stat")


# ---------------------------------------------------------------- admin
def _err(msg: str) -> dict:
    return {"ok": False, "error": msg}


def _preset_rows(now: float) -> list:
    rows = []
    for k, p in PRESETS.items():
        nxt = None
        for a, b in DATES.get(k, []):
            sa, sb = parse_ist(a), parse_ist(b)
            if sa and sb and sb > now:
                nxt = (a, b)
                break
        rows.append({"k": k, "name": p["name"], "emoji": p["emoji"], "art": p["art"], "item": p["item"], "title": p["title"], "sub": p["sub"],
                     "c": p["c"], "fx": p["fx"], "ta": p["ta"], "gw": p["gw"], "item_n": p["item_n"], "greet": p["greet"],
                     "start": nxt[0] if nxt else "", "end": nxt[1] if nxt else ""})
    rows.sort(key=lambda r: (r["k"] == "custom", not r["start"], r["start"] or "9"))
    return rows


def _ev_row(e: dict, now: float) -> dict:
    st = dict(e.get("st") or {})
    ph = "draft" if e.get("status") == "draft" else ("ended" if e.get("status") in ("ended", "ending") else
                                                      ("live" if _ev_live(e, now) else ("soon" if _ts(e.get("start")) > now else "ended")))
    out = {k: e.get(k) for k in ("_id", "kind", "title", "sub", "media", "mtype", "art", "look", "rules", "rw", "budget", "ext", "status")}
    out.update(gal=_gal(e), place=e.get("place") or ["home_top"], hh=_hh(e))
    out.update(start=fmt_ist(_ts(e.get("start"))), end=fmt_ist(_ts(e.get("end"))), phase=ph, st=st, spent=int(e.get("spent") or 0),
               link=ev_link(e["_id"]), report=e.get("report") or "")
    return out


async def a_list(by: dict, b: dict) -> dict:
    now = _now()
    evs = [e async for e in S["ev"].find({}).sort("start", -1).limit(30)]
    pos = [p async for p in S["po"].find({})]
    pos.sort(key=lambda p: (int(p.get("order") or 0), str(p.get("_id"))))
    codes = {}
    for e in evs:
        if ((e.get("rw") or {}).get("codes") or {}).get("on") and e.get("status") in ("draft", "live"):
            codes[e["_id"]] = [c.get("code") async for c in S["c"].find({"ev": e["_id"], "uid": None})][:CFG["codes_max"]]
    return {"ok": True, "presets": _preset_rows(now), "events": [_ev_row(e, now) for e in evs], "codes": codes,
            "posters": [{**{k: p.get(k) for k in ("media", "mtype", "act", "url", "title", "aud", "on", "order")}, "id": str(p["_id"]),
                         "views": int(p.get("views") or 0), "taps": int(p.get("taps") or 0),
                         "start": fmt_ist(_ts(p.get("start"))) if p.get("start") else "", "end": fmt_ist(_ts(p.get("end"))) if p.get("end") else ""}
                        for p in pos],
            "fx": FX, "ta": TA, "rfx": RFX, "acts": ACTS, "places": PLACES, "site": site_url(), "now": fmt_ist(now)}


def _int(v, lo=0, hi=10 ** 7) -> int:
    try:
        return max(lo, min(hi, int(float(str(v).strip() or 0))))
    except (TypeError, ValueError):
        return lo


def _slug(kind: str, start: float) -> str:
    return f"{kind}{datetime.fromtimestamp(start, IST).strftime('%y')}"


async def a_save(by: dict, b: dict) -> dict:
    """Event banao / badlo. b.go = True → Start (live), warna draft."""
    x = b.get("ev") if isinstance(b.get("ev"), dict) else {}
    kind = str(x.get("kind") or "")
    if kind not in PRESETS:
        return _err("Tyohaar chuno")
    p = PRESETS[kind]
    title = re.sub(r"[<>]", "", str(x.get("title") or "")).strip()[:60]
    if len(title) < 2:
        return _err("Title likho (Home par dikhega)")
    sub = re.sub(r"[<>]", "", str(x.get("sub") or "")).strip()[:90]
    st, en = parse_ist(x.get("start")), parse_ist(x.get("end"))
    if not st or not en:
        return _err("Shuru aur khatam ki date + time chuno")
    now = _now()
    if en <= st:
        return _err("Khatam ki date shuru ke baad honi chahiye")
    if en - st > CFG["max_days"] * 86400:
        return _err(f"Event {CFG['max_days']} din se lamba nahi ho sakta")
    go = bool(b.get("go"))
    if go and en <= now:
        return _err("Khatam ki date nikal chuki hai — aage ki date chuno")
    media = _clean_url(x.get("media"))
    if x.get("media") and not media:
        return _err("Photo / video ka link sahi nahi (https:// ya bot ke /link wala)")
    mtype = _mtype(media, str(x.get("mtype") or ""))
    if media.startswith("/m/") or "/m/" in media:
        mk = S.get("media_kind")
        if mk:
            try:
                k2 = await mk(media)
                if k2 in ("photo", "video"):
                    mtype = k2
                elif k2 == "text":
                    return _err("Ye link photo / video ka nahi, text page ka hai")
            except Exception:
                log.exception("media kind")
    # v0: kai photo / video (slideshow) — pehla wala hi "media"
    gal = []
    for g in (x.get("gal") if isinstance(x.get("gal"), list) else [])[:GAL_MAX]:
        u0 = g.get("u") if isinstance(g, dict) else g
        u1 = _clean_url(u0)
        if u0 and not u1:
            return _err("Ek photo / video ka link sahi nahi (https:// ya bot ke /link wala)")
        if not u1:
            continue
        k1 = _mtype(u1, str(g.get("k") or "") if isinstance(g, dict) else "")
        if "/m/" in u1 and S.get("media_kind"):
            try:
                k2 = await S["media_kind"](u1)
                if k2 in ("photo", "video"):
                    k1 = k2
                elif k2 == "text":
                    return _err("Ek link photo / video ka nahi, text page ka hai")
            except Exception:
                log.exception("media kind")
        gal.append({"u": u1, "k": k1})
    if gal:
        media, mtype = gal[0]["u"], gal[0]["k"]
    place = [q for q in (x.get("place") if isinstance(x.get("place"), list) else []) if q in PLACES] or ["home_top"]
    hi = x.get("hh") if isinstance(x.get("hh"), dict) else {}
    hh = {"on": bool(hi.get("on")), "a": str(hi.get("a") or "20:00")[:5], "b": str(hi.get("b") or "21:00")[:5], "x": 3 if _int(hi.get("x"), 2, 3) >= 3 else 2}
    if hh["on"] and (_hm(hh["a"]) < 0 or _hm(hh["b"]) < 0 or hh["a"] == hh["b"]):
        return _err("Happy Hour ka time sahi likho (jaise 20:00 se 21:00)")
    lk = x.get("look") if isinstance(x.get("look"), dict) else {}
    cols = [c for c in (lk.get("c") or []) if isinstance(c, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", c)][:3]
    look = {"c": cols if len(cols) == 3 else p["c"], "fx": lk.get("fx") if lk.get("fx") in FX else p["fx"],
            "ta": lk.get("ta") if lk.get("ta") in TA else p["ta"]}
    rules = [re.sub(r"[<>]", "", str(r or "")).strip()[:90] for r in (x.get("rules") or [])][:3]
    rw_in = x.get("rw") if isinstance(x.get("rw"), dict) else {}
    pi = rw_in.get("pts") if isinstance(rw_in.get("pts"), dict) else {}
    top = [_int(v, 0, 100000) for v in (pi.get("top") or [])][:CFG["top_n"]]
    while top and not top[-1]:
        top.pop()
    pts = {"once": _int(pi.get("once"), 0, 5000), "daily": _int(pi.get("daily"), 0, 5000), "hunt": _int(pi.get("hunt"), 0, 5000),
           "ref": _int(pi.get("ref"), 0, 5000), "top": top, "fx": pi.get("fx") if pi.get("fx") in RFX else "coins", "x2": bool(pi.get("x2")),
           "adb": _int(pi.get("adb"), 0, 5000), "stamp": _int(pi.get("stamp"), 0, 100000), "stamp_n": _int(pi.get("stamp_n") or 5, 1, 45)}
    ci = rw_in.get("codes") if isinstance(rw_in.get("codes"), dict) else {}
    codes_list = None
    if ci.get("on") and "list" in ci:
        raw = ci.get("list")
        raw = raw if isinstance(raw, list) else re.split(r"[\n,]+", str(raw or ""))
        seen, codes_list = set(), []
        for c in raw:
            c = re.sub(r"\s+", "", str(c or ""))[:40]
            if 4 <= len(c) and c not in seen and re.fullmatch(r"[A-Za-z0-9_\-]{4,40}", c):
                seen.add(c)
                codes_list.append(c)
        codes_list = codes_list[:CFG["codes_max"]]
    li = rw_in.get("link") if isinstance(rw_in.get("link"), dict) else {}
    lurl = _clean_url(li.get("url"), allow_rel=False)
    if li.get("on") and not lurl:
        return _err("Inaam wala link https:// se likho")
    rw = {"pts": pts, "codes": {"on": bool(ci.get("on")), "label": re.sub(r"[<>]", "", str(ci.get("label") or "")).strip()[:40],
                                "mode": "top" if ci.get("mode") == "top" else "first", "n": 0},
          "link": {"on": bool(li.get("on") and lurl), "label": re.sub(r"[<>]", "", str(li.get("label") or "")).strip()[:30] or "Kholo", "url": lurl}}
    if not (pts["once"] or pts["daily"] or pts["hunt"] or pts["ref"] or pts["adb"] or pts["stamp"] or top or rw["codes"]["on"] or rw["link"]["on"]):
        return _err("Kam se kam ek inaam chuno (points / code / link)")
    if rw["codes"]["on"] and codes_list is not None and not codes_list and not x.get("_id"):
        return _err("Redeem codes paste karo (har line me ek)")
    ei = x.get("ext") if isinstance(x.get("ext"), dict) else {}
    ext = {k: bool(ei.get(k, v)) for k, v in DEF_EXT.items()}
    budget = _int(x.get("budget"), 0, 10 ** 8)
    eid = str(x.get("_id") or "")
    old = await S["ev"].find_one({"_id": eid}) if eid else None
    if eid and not old:
        return _err("Event nahi mila — list dobara kholo")
    if old and old.get("status") in ("ended", "ending"):
        return _err("Khatam hua event badla nahi ja sakta — naya banao")
    if go or (old and old.get("status") == "live"):
        for e in _C["ev"]:
            if e["_id"] != eid and e.get("status") == "live" and _ts(e.get("start")) < en and st < _ts(e.get("end")):
                return _err(f"Is samay pehle se event hai: {e.get('title')} — dates alag rakho ya use band karo")
    if not old:
        base = _slug(kind, st)
        eid, n = base, 1
        while await S["ev"].find_one({"_id": eid}, {"_id": 1}):
            n += 1
            eid = f"{base}-{n}"
    live = go or bool(old and old.get("status") == "live")        # chalta event "save" se draft nahi banta (band = ⏹)
    if live and not go and en <= now:
        return _err("Khatam ki date nikal chuki hai — aage ki date chuno")
    doc = {"kind": kind, "title": title, "sub": sub, "start": _dt(st), "end": _dt(en), "media": media, "mtype": mtype, "art": p["art"],
           "gal": gal, "place": place, "hh": hh,
           "look": look, "rules": rules, "rw": rw, "budget": budget, "ext": ext, "status": "live" if live else "draft", "by": int(by.get("uid") or 0)}
    if old:
        doc["rw"]["codes"]["n"] = int(((old.get("rw") or {}).get("codes") or {}).get("n") or 0)
        await S["ev"].update_one({"_id": eid}, {"$set": doc})
    else:
        doc.update(_id=eid, spent=0, st={"users": 0, "claims": 0, "hunts": 0, "codes": 0, "refs": 0, "pts": 0}, at=_now())
        await S["ev"].insert_one(doc)
    if codes_list is not None and rw["codes"]["on"]:
        taken = {c.get("code") async for c in S["c"].find({"ev": eid, "uid": {"$ne": None}})}
        await S["c"].delete_many({"ev": eid, "uid": None})
        fresh = [c for c in codes_list if c not in taken]
        if fresh:
            await S["c"].insert_many([{"_id": f"{eid}:{secrets.token_hex(5)}", "ev": eid, "code": c, "uid": None} for c in fresh])
        await S["ev"].update_one({"_id": eid}, {"$set": {"rw.codes.n": len(taken) + len(fresh)}})
    await reload()
    _bump()
    e = await S["ev"].find_one({"_id": eid})
    msg = ("✅ Event chalu! " if go and st <= now else ("⏰ Event set — " + fmt_ist(st).replace("T", " ") + " par apne aap shuru. " if go else "💾 Draft save. ")) \
        + ev_link(eid)
    return {"ok": True, "msg": msg, "ev": _ev_row(e, _now()) if e else None}


async def a_act(by: dict, b: dict) -> dict:
    eid, do = str(b.get("id") or ""), str(b.get("do") or "")
    e = await S["ev"].find_one({"_id": eid}) if eid else None
    if not e:
        return _err("Event nahi mila")
    if do == "stop":
        if e.get("status") != "live":
            return _err("Event chal nahi raha")
        if _ts(e.get("start")) > _now():      # abhi shuru hi nahi hua → wapas draft
            await S["ev"].update_one({"_id": eid}, {"$set": {"status": "draft"}})
            await reload()
            _bump()
            return {"ok": True, "msg": "Event roka — draft me wapas"}
        await S["ev"].update_one({"_id": eid}, {"$set": {"end": _dt(_now())}})
        await reload()
        asyncio.ensure_future(end_event(eid))
        return {"ok": True, "msg": "⏹ Event band — kamai wallet me ja rahi hai, report Telegram par aayegi"}
    if do == "delete":
        if e.get("status") == "live" and _ts(e.get("start")) <= _now():
            return _err("Chalta event delete nahi hota — pehle band karo")
        if e.get("status") == "ending":
            return _err("Abhi hisaab chal raha hai, thodi der baad")
        await S["c"].delete_many({"ev": eid})
        await S["u"].delete_many({"ev": eid})
        await S["ev"].delete_one({"_id": eid})
        await reload()
        _bump()
        return {"ok": True, "msg": "🗑 Event hata diya"}
    return _err("Galat kaam")


async def a_po_save(by: dict, b: dict) -> dict:
    x = b.get("po") if isinstance(b.get("po"), dict) else {}
    media = _clean_url(x.get("media"))
    if not media:
        return _err("Poster ki photo / video daalo (upload ya bot ka /link)")
    act = x.get("act") if x.get("act") in ACTS else "url"
    url = _clean_url(x.get("url"), allow_rel=False) if act == "url" else ""
    if act == "url" and not url:
        return _err("Tap par kaunsa link khule? https:// se likho")
    st = parse_ist(x.get("start")) if x.get("start") else None
    en = parse_ist(x.get("end")) if x.get("end") else None
    if en and st and en <= st:
        return _err("Khatam ki date shuru ke baad rakho")
    mtype = _mtype(media, str(x.get("mtype") or ""))
    if "/m/" in media and S.get("media_kind"):
        try:
            k2 = await S["media_kind"](media)
            if k2 in ("photo", "video"):
                mtype = k2
        except Exception:
            log.exception("media kind")
    doc = {"media": media, "mtype": mtype, "act": act, "url": url, "title": re.sub(r"[<>]", "", str(x.get("title") or "")).strip()[:60],
           "aud": x.get("aud") if x.get("aud") in ("all", "new", "old") else "all",
           "start": _dt(st) if st else None, "end": _dt(en) if en else None, "on": bool(x.get("on", True))}
    pid = str(x.get("id") or "")
    if pid:
        r = await S["po"].update_one({"_id": pid}, {"$set": doc})
        if not getattr(r, "matched_count", 0):
            return _err("Poster nahi mila")
    else:
        if len(_C["po"]) >= 30:
            return _err("30 se zyada poster nahi — purane hatao")
        pid = secrets.token_hex(4)
        mx = max([int(p.get("order") or 0) for p in _C["po"]] + [0])
        await S["po"].insert_one({"_id": pid, **doc, "order": mx + 1, "views": 0, "taps": 0, "at": _now()})
    await reload()
    _bump()
    return {"ok": True, "msg": "✅ Poster save — Mini App khulte hi dikhega", "id": pid}


async def a_po_act(by: dict, b: dict) -> dict:
    pid, do = str(b.get("id") or ""), str(b.get("do") or "")
    p = next((x for x in _C["po"] if str(x["_id"]) == pid), None)
    if not p:
        return _err("Poster nahi mila")
    if do in ("on", "off"):
        await S["po"].update_one({"_id": pid}, {"$set": {"on": do == "on"}})
    elif do == "del":
        await S["po"].delete_one({"_id": pid})
    elif do in ("up", "down"):
        lst = list(_C["po"])
        i = lst.index(p)
        j = i - 1 if do == "up" else i + 1
        if 0 <= j < len(lst):
            lst[i], lst[j] = lst[j], lst[i]
            for n, q in enumerate(lst):
                await S["po"].update_one({"_id": q["_id"]}, {"$set": {"order": n + 1}})
    else:
        return _err("Galat kaam")
    await reload()
    _bump()
    return {"ok": True, "msg": {"on": "Poster chalu", "off": "Poster band", "del": "🗑 Poster hata diya"}.get(do, "Order badla")}


# ---------------------------------------------------------------- end date: kamai wallet me, data saaf, report
async def end_event(eid: str) -> Optional[str]:
    e = await S["ev"].find_one_and_update({"_id": eid, "status": "live"}, {"$set": {"status": "ending", "ending_at": _now()}})
    if not e:
        e = await S["ev"].find_one({"_id": eid, "status": "ending"})
        if not e:
            return None
    await reload()
    _bump()
    title = e.get("title") or _pre(e)["title"]
    pts_rw = (e.get("rw") or {}).get("pts") or {}
    cd = (e.get("rw") or {}).get("codes") or {}
    n_users, paid, fails, top_paid = 0, 0, 0, 0
    rows = [d async for d in S["u"].find({"ev": eid, "pts": {"$gt": 0}}).sort([("pts", -1), ("t", 1)])]
    for d in rows:
        uid, amt = int(d.get("uid") or 0), int(d.get("pts") or 0)
        try:
            r = await S["wallet"](uid, amt, "utsav", ref=f"{eid}:{uid}", note=f"🎉 {title}"[:100])
            if r.get("ok") or r.get("reason") == "dup":
                n_users += 1
                paid += amt
            else:
                fails += 1
        except Exception:
            fails += 1
            log.exception("utsav wallet")
        await asyncio.sleep(0.02)
    top = [int(x) for x in (pts_rw.get("top") or [])]
    winners = []
    for i, d in enumerate(rows[:len(top)]):
        prize = top[i] if i < len(top) else 0
        if prize <= 0:
            continue
        uid = int(d.get("uid") or 0)
        try:
            r = await S["wallet"](uid, prize, "utsav_top", ref=f"{eid}:top:{uid}", note=f"🏆 {title} #{i + 1}"[:100])
            if r.get("ok") or r.get("reason") == "dup":
                top_paid += prize
                winners.append((i + 1, d.get("nm") or "User", prize))
                if S.get("inbox"):
                    await S["inbox"](uid, f"🏆 {title}: aap Top #{i + 1}! +{prize} points wallet me")
        except Exception:
            log.exception("utsav top")
    given_top = 0
    if cd.get("on") and cd.get("mode") == "top":
        free = [c async for c in S["c"].find({"ev": eid, "uid": None})]
        for i, d in enumerate(rows[:len(free)]):
            uid = int(d.get("uid") or 0)
            c = free[i]
            await S["c"].update_one({"_id": c["_id"]}, {"$set": {"uid": uid}})
            given_top += 1
            if S.get("inbox"):
                try:
                    await S["inbox"](uid, f"🎟 {title}: Top list ka inaam — aapka {cd.get('label') or 'redeem'} code", code=c["code"])
                except Exception:
                    log.exception("top code inbox")
    left = [c.get("code") async for c in S["c"].find({"ev": eid, "uid": None})]
    first = not e.get("notified")
    if first:
        await S["ev"].update_one({"_id": eid}, {"$set": {"notified": True}})
    if S.get("inbox") and first:
        for d in rows:
            try:
                await S["inbox"](int(d["uid"]), f"🎉 {title} khatam! Aapke {int(d.get('pts') or 0)} points wallet me jud gaye 💰")
            except Exception:
                pass
            await asyncio.sleep(0.01)
    if S.get("push") and rows and first:
        try:
            S["push"]("🎉 " + title[:60], "Event khatam — aapki kamai wallet me jud gayi 💰", "/?tab=me", [int(d["uid"]) for d in rows][:5000])
        except Exception:
            log.exception("utsav push")
    st = dict(e.get("st") or {})
    rep = (f"🎉 <b>{_esc(title)}</b> khatam\n"
           f"👥 Log: <b>{st.get('users', 0)}</b> · kamai mili: <b>{n_users}</b>\n"
           f"💰 Wallet me: <b>{paid}</b> pts + Top inaam <b>{top_paid}</b> pts (≈ ₹{(paid + top_paid) / 100:g})\n"
           f"🎁 Tohfe: {st.get('claims', 0)} · 🔍 Hunt: {st.get('hunts', 0)} · 👥 Dost: {st.get('refs', 0)} · 🎟 Code diye: {st.get('codes', 0) + given_top}")
    if winners:
        rep += "\n🏆 " + " · ".join(f"#{r} {_esc(n)} ({p})" for r, n, p in winners[:3])
    if fails:
        rep += f"\n⚠️ {fails} user ka wallet update nahi hua (dobara chalega)"
    if S.get("admin") and (first or not fails):
        try:
            await S["admin"](rep if first else "✅ " + _esc(title) + ": baaki wallet bhi update ho gaye")
            if left and first:
                for i in range(0, len(left), 60):
                    chunk = left[i:i + 60]
                    await S["admin"](f"🎟 <b>{_esc(title)}</b> — bache hue codes ({len(left)}):\n<code>" + "\n".join(_esc(c) for c in chunk) + "</code>")
        except Exception:
            log.exception("utsav report")
    if fails:        # dobara try agle loop me (wallet ref se double nahi hota)
        await S["ev"].update_one({"_id": eid}, {"$inc": {"retry": 1}})
        if int(e.get("retry") or 0) < 5:
            return "retry"
    await S["u"].delete_many({"ev": eid})
    await S["c"].delete_many({"ev": eid})
    await S["ev"].update_one({"_id": eid}, {"$set": {"status": "ended", "ended_at": _now(), "report": re.sub(r"<[^>]+>", "", rep),
                                                     "paid": paid + top_paid}})
    _top_c.pop(eid, None)
    await reload()
    _bump()
    return "ended"


def _esc(s) -> str:
    return str(s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ---------------------------------------------------------------- peeche chalne wala loop
async def tick() -> None:
    now = _now()
    for e in list(_C["ev"]):
        try:
            ext = e.get("ext") or DEF_EXT
            if e.get("status") == "ending" or (e.get("status") == "live" and _ts(e.get("end")) <= now):
                await end_event(e["_id"])
                continue
            if e.get("status") != "live":
                continue
            st, en = _ts(e.get("start")), _ts(e.get("end"))
            if st <= now and not e.get("posted"):
                await S["ev"].update_one({"_id": e["_id"]}, {"$set": {"posted": True}})
                e["posted"] = True
                _bump()
                await _announce(e, "start", ext)
            elif 0 < st - now <= 86400 and ext.get("teaser", True) and not e.get("teased"):
                await S["ev"].update_one({"_id": e["_id"]}, {"$set": {"teased": True}})
                e["teased"] = True
                _C["pub"] = None
                await _announce(e, "teaser", ext)
            if st <= now and 0 < en - now <= 86400 and en - st > 2 * 86400 and ext.get("lastday", True) and not e.get("ld"):
                await S["ev"].update_one({"_id": e["_id"]}, {"$set": {"ld": True}})
                e["ld"] = True
                await _announce(e, "lastday", ext)
        except Exception:
            log.exception("utsav tick %s", e.get("_id"))
    await _flush_pst()


async def _announce(e: dict, what: str, ext: dict) -> None:
    p = _pre(e)
    title = e.get("title") or p["title"]
    rw = (e.get("rw") or {}).get("pts") or {}
    lines = []
    if rw.get("daily"):
        lines.append(f"🎁 Roz tohfa: {rw['daily']} pts")
    if rw.get("hunt"):
        lines.append(f"🔍 5 {p['item_n'][0]} dhundo: {rw['hunt']} pts")
    if rw.get("top"):
        lines.append(f"🏆 Top {len(rw['top'])} ko inaam")
    body = {"start": f"{p['emoji']} <b>{_esc(title)}</b> shuru!\n" + _esc(e.get("sub") or p["sub"]),
            "teaser": f"⏰ <b>Kal se: {_esc(title)}</b>\n" + _esc(e.get("sub") or p["sub"]),
            "lastday": f"⏳ <b>Aakhri din: {_esc(title)}</b>\nAaj ka tohfa le lo — kal event khatam!"}[what]
    if what != "lastday" and lines:
        body += "\n\n" + "\n".join(lines)
    if S.get("push"):
        try:
            S["push"]({"start": "🎉 ", "teaser": "⏰ ", "lastday": "⏳ "}[what] + title[:60],
                      {"start": "Event shuru — aaj ka tohfa kholo 🎁", "teaser": "Kal se event — taiyaar raho!",
                       "lastday": "Aakhri din! Aaj ka tohfa le lo"}[what], "/?go=utsav")
        except Exception:
            log.exception("utsav push")
    if ext.get("chan", True) and S.get("chan"):
        try:
            img = e.get("media") if e.get("mtype") == "photo" and str(e.get("media") or "").startswith("https://") else ""
            await S["chan"](body, img or f"{site_url()}/brand/ev_{e.get('art') or p['art']}_og.jpg", e["_id"])
        except Exception:
            log.exception("utsav chan")


async def loop() -> None:
    await asyncio.sleep(20)
    while True:
        try:
            await tick()
        except Exception:
            log.exception("utsav loop")
        await asyncio.sleep(30)


def page_info(eid: str) -> Optional[dict]:
    """/event/<id> share page ke liye (memory se)."""
    for e in _C["ev"]:
        if e["_id"] == eid:
            return {**_pub_ev(e, _now()), "phase": "live" if _ev_live(e, _now()) else ("soon" if _ts(e.get("start")) > _now() else "ended"),
                    "status": e.get("status")}
    return None


async def page_info_db(eid: str) -> Optional[dict]:
    p = page_info(eid)
    if p:
        return p
    if not re.fullmatch(r"[a-z0-9-]{3,24}", eid or ""):
        return None
    e = await S["ev"].find_one({"_id": eid}, {"title": 1, "kind": 1, "art": 1, "start": 1, "end": 1, "status": 1})
    if not e:
        return None
    pr = _pre(e)
    return {"id": eid, "title": e.get("title") or pr["title"], "art": e.get("art") or pr["art"], "phase": "ended", "status": e.get("status"),
            "emoji": pr["emoji"], "sub": "", "start": int(_ts(e.get("start")) * 1000), "end": int(_ts(e.get("end")) * 1000)}
