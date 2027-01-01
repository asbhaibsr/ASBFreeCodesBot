# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""🎁 Free Recharge Giveaway (v110) — asbrewards.online/freerecharge

Asad ka plan (31 Dec 2026): lucky logon ko 1 mahine ka free mobile recharge. Ek mahine baad page hata denge.
- Form: naam + mobile + SIM. Poora form SIRF Telegram log channel me jaata hai (server / DB me mobile number NAHI).
- DB me sirf chhota record (45 din baad apne aap mit jaata hai): refer code, pehla naam (top list ke liye),
  mobile ka hash (ek number = ek entry; hash se number wapas nahi banta), steps aur ginti.
- Entry poori = form + share ke 3 round (2 dost, 3 dost, 1 group) — har round ke baad 10 second ka intezaar. (v112: Khadaan zaroori nahi)
- Winners = top list ke 1, 2, 3 (poori entry wale). Baaki sab kaam optional — karne se naam upar.
  Ye user ka apna kaam hai, page kabhi jhootha "check fail" nahi dikhata.
- Zyada chance (top list me upar): har ASB Links shortlink poori karna (+1, asli check: ASB Links ki ginti),
  dost jo link se register kare (+2), Khadaan me khudai (+3, asli check), ASB Links site (+1), website (+1).
- Top list: sirf pehla naam + chance. Mobile number kahin public nahi.
"""
import hashlib
import hmac
import html as htmllib
import logging
import re
import secrets
import time
from datetime import date, datetime, timedelta, timezone
from typing import Optional

IST = timezone(timedelta(hours=5, minutes=30))
log = logging.getLogger("freerecharge")

CFG = {
    "on": True,
    "end": "2027-01-31",       # is din raat 11:59 (IST) tak registration
    "result": "2027-02-02",    # winners ka elaan
    "max_rs": 0,               # recharge ki max value (0 = "jald batayenge")
    "winners": 3,              # page par likha hua winners (Asad /fr winners 1 se badle)
    "sl_day": 5,               # ek entry din me itni shortlink se chance badha sakti hai
    "sl_min_s": 15,            # shortlink kholne ke itne second se pehle wapas = nahi ginta
}
SIMS = {"jio": "Jio", "airtel": "Airtel", "vi": "Vi", "bsnl": "BSNL", "mtnl": "MTNL"}
SHARE = ("s1", "s2", "s3")      # 2 dost · 3 dost · 1 group
SHARE_GAP = 8                   # do round ke beech kam se kam (page 10 sec dikhata hai)
PTS = {"done": 1, "reg": 2, "sl": 1, "kh": 3, "up": 1, "site": 1, "gw": 2, "vis": 1}   # v111 (Asad, 1 Jan): website dekho wapas (+1), dost link se aaye (+1 har dost)
VIS_CAP = 60          # dost jo link khol kar aaye — itne tak hi chance (nakli ginti se bachav)
# v110.4 (Asad): ASB ke saare kaam se chance — Telegram judne ke baad wallet ki entries (ledger) se asli ginti, registration ke baad wali
APP = {   # naam: (ledger types, har baar chance, zyada se zyada kitni baar)
    "daily": (("checkin",), 1, 31),
    "spin": (("spin",), 1, 20),
    "task": (("ad", "adsgram", "offer"), 1, 30),
    "game": (("game_lv", "game_task", "gamer", "contest", "tn_challenge"), 1, 20),
    "quest": (("quest",), 2, 31),
}
CLEAN_BEFORE = datetime(2026, 12, 31, 17, 53, tzinfo=timezone.utc)   # 31 Dec 23:23 IST se pehle ki entries = sirf Asad + Claude ke test (tab kul 1 entry thi)
_ALPHA = "abcdefghjkmnpqrstuvwxyz23456789"
TTL_DAYS = 45

S: dict = {"col": None, "config": None, "kh": None, "log": None, "secret": b"", "cfg_t": 0.0, "sl": None, "ledger": None, "entries": None}
_app_cache: dict = {}
_top: dict = {"t": 0.0, "rows": [], "n": 0}
_kh_cache: dict = {}
_ip_hits: dict = {}


# ---------------------------------------------------------------- setup
def init(col, config, kh_col, log_fn, secret: str, sl_hooks: Optional[dict] = None, ledger=None, entries=None) -> None:
    """sl_hooks = {"on": async () -> bool, "make": async (sec) -> {"short", "code"} | None, "views": async (code) -> int}"""
    S.update(col=col, config=config, kh=kh_col, log=log_fn, sl=sl_hooks or None, ledger=ledger, entries=entries,
             secret=hashlib.sha256(("asb-fr|" + str(secret or "")).encode()).digest(), cfg_t=0.0)


async def ensure_indexes() -> None:
    col = S["col"]
    if col is None:
        return
    await col.create_index("ph", unique=True)
    await col.create_index("tg", unique=True, sparse=True)
    await col.create_index("sl.sec", sparse=True)
    await col.create_index([("sc", -1), ("t", 1)])
    await col.create_index("t", expireAfterSeconds=TTL_DAYS * 86400)     # ek mahine baad sab apne aap saaf
    await clean_tests()


async def clean_tests() -> int:
    """v110.4 (Asad, 31 Dec): page banne ke waqt ki test entries ek baar hatao (sirf ek baar chalta hai)."""
    conf = S["config"]
    if conf is None or await conf.find_one({"_id": "fr_clean1"}):
        return 0
    n = 0
    async for d in S["col"].find({"t": {"$lt": CLEAN_BEFORE}}, {"n": 1}):
        await S["col"].delete_one({"_id": d["_id"]})
        n += 1
    await conf.update_one({"_id": "fr_clean1"}, {"$set": {"n": n, "at": datetime.now(timezone.utc)}}, upsert=True)
    _top["t"] = 0.0
    if n:
        await _log(f"🧹 <b>Free Recharge</b> · {n} test entry hata di (page banne ke waqt wali)")
    return n


async def cfg() -> dict:
    if S["config"] is not None and time.time() - S["cfg_t"] > 60:
        S["cfg_t"] = time.time()
        try:
            d = await S["config"].find_one({"_id": "fr_cfg"}) or {}
            for k in CFG:
                if k in d:
                    CFG[k] = d[k]
        except Exception:
            log.warning("fr_cfg load nahi hua")
    return CFG


async def save_cfg(**kw) -> dict:
    for k, v in kw.items():
        if k in CFG:
            CFG[k] = v
    if S["config"] is not None:
        await S["config"].update_one({"_id": "fr_cfg"}, {"$set": {k: CFG[k] for k in CFG}}, upsert=True)
    S["cfg_t"] = time.time()
    _top["t"] = 0.0
    return CFG


def end_ts(c: dict) -> float:
    try:
        d = date.fromisoformat(str(c.get("end")))
    except ValueError:
        d = date(2027, 1, 31)
    return datetime(d.year, d.month, d.day, 23, 59, 59, tzinfo=IST).timestamp()


def is_open(c: dict, now: Optional[float] = None) -> bool:
    return bool(c.get("on")) and (now if now is not None else time.time()) <= end_ts(c)


async def sl_on() -> bool:
    try:
        return bool(S["sl"] and await S["sl"]["on"]())
    except Exception:
        return False


async def public_cfg() -> dict:
    c = await cfg()
    return {"open": is_open(c), "end": str(c.get("end")), "end_ts": int(end_ts(c)), "result": str(c.get("result")),
            "max_rs": int(c.get("max_rs") or 0), "winners": int(c.get("winners") or 3), "sl": await sl_on(),
            "sl_day": int(c.get("sl_day") or 5), "pts": PTS, "app": {k: [v[1], v[2]] for k, v in APP.items()}}


# ---------------------------------------------------------------- chhote helpers
def norm_phone(v) -> str:
    d = re.sub(r"\D", "", str(v or ""))
    if len(d) == 12 and d.startswith("91"):
        d = d[2:]
    elif len(d) == 11 and d.startswith("0"):
        d = d[1:]
    return d if re.fullmatch(r"[6-9]\d{9}", d) and len(set(d)) > 2 else ""


_NAME_OK = re.compile(r"^[A-Za-z\u0900-\u097F .'\-]{2,40}$")


def norm_name(v) -> str:
    s = re.sub(r"\s+", " ", str(v or "")).strip()
    if not _NAME_OK.fullmatch(s) or not re.search(r"[A-Za-z\u0900-\u097F]{2}", s):
        return ""
    return s


def first_name(full: str) -> str:
    p = (full or "").split()
    return (p[0] if p else "User")[:14]


def valid_code(c) -> str:
    c = str(c or "").strip().lower()
    return c if re.fullmatch(r"[a-z0-9]{4,10}", c) else ""


def _h(v: str, n: int = 32) -> str:
    return hmac.new(S["secret"], v.encode(), hashlib.sha256).hexdigest()[:n]


def _new_code() -> str:
    return "".join(secrets.choice(_ALPHA) for _ in range(6))


def _ip_ok(ip: str, limit: int = 8, win: float = 3600.0) -> bool:
    """Ek IP se ghante me itni hi entry (Jio / Airtel me bahut log ek IP share karte hain — had badi)."""
    now = time.time()
    k = _h("ip|" + str(ip), 16)
    q = [t for t in _ip_hits.get(k, []) if now - t < win]
    if len(_ip_hits) > 20000:
        _ip_hits.clear()
    if len(q) >= limit:
        _ip_hits[k] = q
        return False
    q.append(now)
    _ip_hits[k] = q
    return True


def _is_dup(e: Exception) -> bool:
    return type(e).__name__ == "DuplicateKeyError" or getattr(e, "code", None) == 11000


def _esc(s) -> str:
    return htmllib.escape(str(s or ""), quote=False)


def _now_ist() -> str:
    return datetime.now(IST).strftime("%d %b %Y, %I:%M %p")


def _day() -> str:
    return datetime.now(IST).date().isoformat()


def share_done(d: dict) -> bool:
    return all(d.get(k) for k in SHARE)


def entry_done(d: dict) -> bool:
    """v112 (Asad, 1 Jan): entry poori = sirf form + share ke 3 round (5 dost + 1 group). Khadaan / baaki sab optional (naam upar)."""
    return bool(d.get("n")) and share_done(d)


def app_score(app: dict) -> int:
    app = app or {}
    return sum(min(int(app.get(k) or 0), cap) * pts for k, (_t, pts, cap) in APP.items())


def score(d: dict) -> int:
    return (PTS["done"] * entry_done(d) + PTS["reg"] * int(d.get("regs") or 0) + PTS["sl"] * int(d.get("slc") or 0)
            + PTS["vis"] * min(int(d.get("vis") or 0), VIS_CAP)
            + PTS["kh"] * bool(d.get("kh")) + PTS["up"] * bool(d.get("up")) + PTS["site"] * bool(d.get("site"))
            + PTS["gw"] * bool((d.get("app") or {}).get("gw")) + app_score(d.get("app")))


async def _app_counts(tg: int, since) -> Optional[dict]:
    """Telegram user ne registration ke baad ASB me kya kiya (wallet entries + giveaway entry). 2 min cache."""
    if not tg or S["ledger"] is None:
        return None
    hit = _app_cache.get(tg)
    if hit and time.time() - hit[0] < 120:
        return hit[1]
    out = {}
    for k, (types, _p, cap) in APP.items():
        out[k] = min(cap, await S["ledger"].count_documents({"uid": int(tg), "at": {"$gte": since}, "type": {"$in": list(types)}}))
    if S["entries"] is not None:
        e = await S["entries"].find_one({"_id": int(tg)}, {"entered_at": 1}) or {}
        ea = e.get("entered_at")
        try:
            out["gw"] = 1 if ea and (ea if ea.tzinfo else ea.replace(tzinfo=timezone.utc)) >= since else 0
        except Exception:
            out["gw"] = 0
    if len(_app_cache) > 5000:
        _app_cache.clear()
    _app_cache[tg] = (time.time(), out)
    return out


async def _rescore(code: str) -> Optional[dict]:
    d = await S["col"].find_one({"_id": code})
    if not d:
        return None
    sc = score(d)
    if sc != int(d.get("sc") or 0):
        await S["col"].update_one({"_id": code}, {"$set": {"sc": sc}})
        d["sc"] = sc
        _top["t"] = 0.0
    return d


async def _log(text: str) -> bool:
    try:
        return bool(await S["log"](text)) if S["log"] else False
    except Exception:
        log.exception("fr log send")
        return False


# ---------------------------------------------------------------- v111: pehla kadam (Khadaan) — khaali record
async def pre(ref, ip: str) -> dict:
    """Page par 'Telegram me kholo' dabate hi chhota khaali record (code + chaabi). Form isi par baad me (Khadaan ke baad)."""
    c = await cfg()
    if not is_open(c):
        return {"ok": False, "error": "closed", "msg": "Giveaway khatam ho gaya. Result ka intezaar karein."}
    if not _ip_ok("pre|" + str(ip), 40):      # v111: asli rok = 1 Telegram + 1 number; IP had sirf spam ke liye (Jio/Airtel me ek IP par bahut log)
        return {"ok": False, "error": "rate", "msg": "Bahut zyada koshish. Thodi der baad try karein."}
    col = S["col"]
    by = valid_code(ref)
    if by and not await col.find_one({"_id": by, "n": {"$exists": True}}, {"_id": 1}):
        by = ""
    key = secrets.token_urlsafe(18)
    now = datetime.now(timezone.utc)
    for _ in range(6):
        code = _new_code()
        doc = {"_id": code, "k": _h("k|" + key), "ph": "pre:" + code, "pre": True, "by": by, "t": now, "regs": 0, "vis": 0, "vh": [], "sc": 0,
               "slc": 0, "s1": 0.0, "s2": 0.0, "s3": 0.0, "up": False, "site": False, "kh": False, "done": False}
        try:
            await col.insert_one(doc)
            break
        except Exception as e:
            if not _is_dup(e):
                raise
    else:
        return {"ok": False, "error": "busy", "msg": "Thodi der baad try karein."}
    if secrets.randbelow(40) == 0:      # purane adhoore (2 din, Telegram nahi juda) kabhi-kabhi saaf
        try:
            await col.delete_many({"pre": True, "tg": {"$exists": False}, "t": {"$lt": now - timedelta(days=2)}})
        except Exception:
            pass
    return {"ok": True, "code": code, "key": key}


# ---------------------------------------------------------------- register (kadam 2: form)
async def register(name, mobile, sim, ref, ip: str, base_url: str, code=None, key=None) -> dict:
    """v112 (Asad): form sabse pehle — Telegram / Khadaan zaroori nahi. Purana kadam-1 record (code + chaabi) ho to wahi bharta hai."""
    c = await cfg()
    if not is_open(c):
        return {"ok": False, "error": "closed", "msg": "Giveaway khatam ho gaya. Result ka intezaar karein."}
    d0 = await _owner(code, key) if code else None
    if d0 and d0.get("n"):      # pehle hi form bhar chuka (dobara dabaya) — wahi entry
        return {"ok": True, "code": d0["_id"], "key": key, "name": d0.get("n"), "link": await _share(d0) or (base_url.rstrip("/") + "/freerecharge-" + d0["_id"])}
    nm, ph = norm_name(name), norm_phone(mobile)
    sk = str(sim or "").strip().lower()
    if not nm:
        return {"ok": False, "error": "name", "msg": "Apna sahi naam likhein (sirf akshar)."}
    if not ph:
        return {"ok": False, "error": "mobile", "msg": "10 ank ka sahi mobile number likhein."}
    if sk not in SIMS:
        return {"ok": False, "error": "sim", "msg": "Apni SIM company chunein."}
    if not _ip_ok(ip, 25):
        return {"ok": False, "error": "rate", "msg": "Bahut zyada koshish. Thodi der baad try karein."}
    col = S["col"]
    phh = _h("ph|" + ph)
    if await col.find_one({"ph": phh}, {"_id": 1}):
        return {"ok": False, "error": "dup", "msg": "Ye number pehle se register hai. Jis phone se register kiya tha, usi me page kholein."}
    by = (d0 or {}).get("by") or valid_code(ref)
    if by and d0 and by == d0["_id"]:
        by = ""
    byd = await col.find_one({"_id": by, "n": {"$exists": True}}, {"_id": 1, "n": 1}) if by else None
    if not byd:
        by = ""
    now = datetime.now(timezone.utc)
    fresh = d0 is None
    try:
        if fresh:
            key = secrets.token_urlsafe(18)
            for _ in range(6):
                code = _new_code()
                if not await col.find_one({"_id": code}, {"_id": 1}):
                    break
            else:
                return {"ok": False, "error": "busy", "msg": "Thodi der baad try karein."}
            await col.insert_one({"_id": code, "k": _h("k|" + key), "n": first_name(nm), "ph": phh, "sim": sk, "by": by, "t": now, "regs": 0, "vis": 0,
                                  "vh": [], "sc": 0, "slc": 0, "s1": 0.0, "s2": 0.0, "s3": 0.0, "up": False, "site": False, "kh": False, "done": False})
        else:
            code = d0["_id"]
            r = await col.update_one({"_id": code, "n": {"$exists": False}},
                                     {"$set": {"n": first_name(nm), "ph": phh, "sim": sk, "by": by, "t": now}, "$unset": {"pre": ""}})
            if not getattr(r, "modified_count", 1):
                return {"ok": False, "error": "busy", "msg": "Thodi der baad try karein."}
    except Exception as e:
        if _is_dup(e):
            return {"ok": False, "error": "dup", "msg": "Ye number pehle se register hai."}
        raise
    link = base_url.rstrip("/") + "/freerecharge-" + code
    by_txt = f"<code>{_esc(by)}</code> ({_esc(byd.get('n'))})" if byd else "—"
    tg = (d0 or {}).get("tg")
    sent = await _log(f"🎁 <b>Free Recharge — nayi entry</b>\n"
                      f"👤 Naam: <b>{_esc(nm)}</b>\n"
                      f"📱 Mobile: <code>{ph}</code>\n"
                      f"📶 SIM: {_esc(SIMS[sk])}\n"
                      f"🔑 Code: <code>{code}</code>" + (f" · Telegram <code>{int(tg)}</code>" if tg else "") + "\n"
                      f"👥 Kisne bulaya: {by_txt}\n"
                      f"🕒 {_now_ist()}")
    if not sent:      # form kahin save nahi hua = entry bhi nahi (number kho na jaye)
        if fresh:
            await col.delete_one({"_id": code})
        else:
            await col.update_one({"_id": code}, {"$set": {"ph": "pre:" + code, "pre": True}, "$unset": {"n": "", "sim": ""}})
        return {"ok": False, "error": "busy", "msg": "Abhi entry save nahi hui. 1 minute baad dobara try karein."}
    if by:
        await col.update_one({"_id": by}, {"$inc": {"regs": 1}})
        await _rescore(by)
    _top["t"] = 0.0
    d = await col.find_one({"_id": code}) or {"_id": code}
    short = await _share(d)
    return {"ok": True, "code": code, "key": key, "name": first_name(nm), "link": short or link, "direct": link}


async def _share(d: dict) -> str:
    """v111: dost ko bhejne wala link — ASB Links par apne aap (captcha + ad page), Asad ko kuch daalna nahi padta."""
    if d.get("sh"):
        return str(d["sh"])
    hook = (S["sl"] or {}).get("share")
    if not hook or not d.get("n"):
        return ""
    now = time.time()
    if now - float(d.get("sh_t") or 0) < 90:      # abhi abhi koshish hui thi
        return ""
    await S["col"].update_one({"_id": d["_id"]}, {"$set": {"sh_t": now}})
    try:
        short = await hook(d["_id"])
    except Exception:
        log.exception("fr share link")
        short = ""
    if short and re.fullmatch(r"https://[A-Za-z0-9.-]+/[A-Za-z0-9_-]{6,32}", str(short)):
        await S["col"].update_one({"_id": d["_id"]}, {"$set": {"sh": str(short)}})
        d["sh"] = str(short)
        return str(short)
    return ""


async def chk(code: str = "", sec: str = "") -> bool:
    """ASB Links poochhta hai: ye entry / link asli hai? (tabhi wo bina key link banata hai)"""
    if S["col"] is None:
        return False
    if code:
        c = valid_code(code)
        return bool(c and await S["col"].find_one({"_id": c, "n": {"$exists": True}}, {"_id": 1}))
    if sec:
        return await owns_sec(sec)
    return False


async def _owner(code, key) -> Optional[dict]:
    code = valid_code(code)
    if not code or not key or len(str(key)) > 64:
        return None
    d = await S["col"].find_one({"_id": code})
    if not d or not hmac.compare_digest(str(d.get("k") or ""), _h("k|" + str(key))):
        return None
    return d


async def _kh_done(tg: int) -> bool:
    """Telegram user ne Khadaan me khudai shuru ki? (gehrai > 0 ya chal rahi hai)"""
    if not tg or S["kh"] is None:
        return False
    hit = _kh_cache.get(tg)
    if hit and time.time() - hit[0] < (300 if hit[1] else 4):     # v111: "nahi" sirf 4 sec yaad — khudai karke lautte hi page aage badhe
        return hit[1]
    k = await S["kh"].find_one({"_id": int(tg)}, {"depth": 1, "on": 1, "tot": 1}) or {}
    ok = bool(float(k.get("depth") or 0) > 0 or k.get("on") or int(k.get("tot") or 0) > 0)
    if len(_kh_cache) > 5000:
        _kh_cache.clear()
    _kh_cache[tg] = (time.time(), ok)
    return ok


async def _refresh(d: dict) -> dict:
    """Khadaan check + chance + 'entry poori' ek baar log channel me."""
    col = S["col"]
    if d.get("tg") and not d.get("kh") and await _kh_done(int(d["tg"])):
        await col.update_one({"_id": d["_id"]}, {"$set": {"kh": True}})
        d["kh"] = True
    if d.get("tg"):
        since = d["t"] if d["t"].tzinfo else d["t"].replace(tzinfo=timezone.utc)
        app = await _app_counts(int(d["tg"]), since)
        if app is not None and app != (d.get("app") or {}):
            await col.update_one({"_id": d["_id"]}, {"$set": {"app": app}})
            d["app"] = app
    if entry_done(d) and not d.get("done"):
        r = await col.update_one({"_id": d["_id"], "done": {"$ne": True}}, {"$set": {"done": True, "done_at": datetime.now(timezone.utc)}})
        d["done"] = True
        if getattr(r, "modified_count", 1):
            await _log(f"✅ <b>Free Recharge — entry poori</b>\n🔑 Code: <code>{d['_id']}</code> · {_esc(d.get('n'))}")
    sc = score(d)
    if sc != int(d.get("sc") or 0):
        await col.update_one({"_id": d["_id"]}, {"$set": {"sc": sc}})
        d["sc"] = sc
        _top["t"] = 0.0
    return d


def _view(d: dict) -> dict:
    sld = d.get("sld") or {}
    return {"share": {k: bool(d.get(k)) for k in SHARE}, "done": entry_done(d), "kh": bool(d.get("kh")), "tg": bool(d.get("tg")),
            "reg": bool(d.get("n")), "short": str(d.get("sh") or ""),
            "up": bool(d.get("up")), "site": bool(d.get("site")), "regs": int(d.get("regs") or 0), "vis": int(d.get("vis") or 0),
            "slc": int(d.get("slc") or 0), "sl_today": int(sld.get(_day()) or 0), "sc": int(d.get("sc") or 0),
            "app": {k: int((d.get("app") or {}).get(k) or 0) for k in list(APP) + ["gw"]}}


async def me(code, key) -> dict:
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    d = await _refresh(d)
    if d.get("n") and not d.get("sh"):
        await _share(d)
    rank = None
    try:
        sc = int(d.get("sc") or 0)
        rank = (1 + await S["col"].count_documents({"n": {"$exists": True}, "$or": [{"sc": {"$gt": sc}}, {"sc": sc, "t": {"$lt": d["t"]}}]})) if d.get("n") else None
    except Exception:
        pass
    return {"ok": True, "code": d["_id"], "name": d.get("n"), "rank": rank, **_view(d)}


async def mark(code, key, step: str) -> dict:
    if step not in SHARE + ("up", "site"):
        return {"ok": False, "error": "step"}
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    if not d.get("n"):
        return {"ok": False, "error": "step1", "msg": "Pehle form bharein (kadam 2)."}
    now = time.time()
    if step in SHARE:
        i = SHARE.index(step)
        if d.get(step):
            return {"ok": True, **_view(d)}
        if i and not d.get(SHARE[i - 1]):
            return {"ok": False, "error": "order", "msg": "Pehle upar wala round poora karein."}
        if i and now - float(d.get(SHARE[i - 1]) or 0) < SHARE_GAP:
            return {"ok": False, "error": "wait", "msg": "Pehle share karke wapas aayein."}
        await S["col"].update_one({"_id": d["_id"]}, {"$set": {step: now}})
        d[step] = now
    elif not d.get(step):
        await S["col"].update_one({"_id": d["_id"]}, {"$set": {step: True}})
        d[step] = True
    d = await _refresh(d)
    return {"ok": True, **_view(d)}


async def visit(ref, ip: str, ua: str = "") -> dict:
    """Refer link se koi aaya — ek IP + browser ek hi baar ginta hai (sirf dikhane ke liye, chance me nahi)."""
    code = valid_code(ref)
    if not code:
        return {"ok": False}
    hv = _h("v|" + str(ip) + "|" + str(ua)[:120], 10)
    push = {"vh": {"$each": [hv], "$slice": -600}}
    r = await S["col"].update_one({"_id": code, "n": {"$exists": True}, "vh": {"$ne": hv}, "vis": {"$lt": VIS_CAP}},
                                  {"$push": push, "$inc": {"vis": 1, "sc": PTS["vis"]}})      # v111: dost aaya = +1 chance (VIS_CAP tak)
    if not getattr(r, "modified_count", 0):
        await S["col"].update_one({"_id": code, "vh": {"$ne": hv}, "vis": {"$lt": 5000}}, {"$push": push, "$inc": {"vis": 1}})
    return {"ok": True}


async def top(n: int = 20) -> dict:
    if time.time() - _top["t"] < 45 and _top["rows"]:
        return {"ok": True, "rows": _top["rows"], "total": _top["n"]}
    rows = []
    cur = S["col"].find({"n": {"$exists": True}}, {"n": 1, "sc": 1, "done": 1}).sort([("sc", -1), ("t", 1)]).limit(n)
    async for d in cur:
        rows.append({"n": d.get("n") or "User", "c": int(d.get("sc") or 0), "ok": bool(d.get("done"))})
    try:
        total = await S["col"].count_documents({"n": {"$exists": True}})
    except Exception:
        total = len(rows)
    _top.update(t=time.time(), rows=rows, n=int(total))
    return {"ok": True, "rows": rows, "total": int(total)}


# ---------------------------------------------------------------- 🔗 zyada chance: ASB Links shortlink
async def sl_start(code, key) -> dict:
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    c = await cfg()
    if not is_open(c):
        return {"ok": False, "error": "closed", "msg": "Giveaway khatam ho gaya."}
    if not entry_done(d):
        return {"ok": False, "error": "first", "msg": "Pehle entry poori karein (5 dost + 1 group ko bhejo)."}
    if not await sl_on():
        return {"ok": False, "error": "off", "msg": "Abhi ye link band hai. Thodi der baad aayein."}
    sld = d.get("sld") or {}
    if int(sld.get(_day()) or 0) >= int(c.get("sl_day") or 5):
        return {"ok": False, "error": "cap", "msg": "Aaj ke links poore. Kal phir chance badhayein."}
    old = d.get("sl") or {}
    if old.get("short") and time.time() - float(old.get("t0") or 0) < 1800:
        return {"ok": True, "short": old["short"]}      # wahi link dobara (naya banane ki zaroorat nahi)
    sec = secrets.token_urlsafe(18)
    # v114: pehle sec DB me — ASB Links bina-key link banane se pehle main site se isi ko pakka karta hai (warna "not_found")
    await S["col"].update_one({"_id": d["_id"]}, {"$set": {"sl": {"sec": sec, "code": "", "short": "", "t0": time.time()}}})
    try:
        r = await S["sl"]["make"](sec)
    except Exception:
        log.exception("fr sl make")
        r = None
    if not r or not r.get("short"):
        await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$unset": {"sl": ""}})
        return {"ok": False, "error": "link", "msg": "Link abhi nahi bana. 1 minute baad try karein."}
    await S["col"].update_one({"_id": d["_id"]}, {"$set": {"sl": {"sec": sec, "code": str(r.get("code") or ""), "short": r["short"],
                                                                   "t0": time.time()}}})
    return {"ok": True, "short": r["short"]}


def share_token(code: str) -> str:
    """v118: dost wala link ASB Links ki purani API se bhi ban sake — ASB Links main site ke sirf /sl/<20-40> pate maanta hai.
    /sl/frs_<code>_<12 hex> → seedha /freerecharge-<code> (ek code = hamesha wahi token, isliye ASB Links par bhi wahi link)."""
    c = valid_code(code)
    return f"frs_{c}_{_h('frs|' + c, 12)}" if c and S.get("secret") else ""


def share_code(tok: str) -> str:
    m = re.fullmatch(r"frs_([a-z0-9]{4,10})_([0-9a-f]{12})", tok or "")
    return m.group(1) if m and S.get("secret") and hmac.compare_digest(share_token(m.group(1)), tok) else ""


async def owns_sec(sec: str) -> bool:
    """/sl/<sec> page Inam x2 ka bhi hai — ye sec Free Recharge ka hai?"""
    if S["col"] is None or not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec or ""):
        return False
    return bool(await S["col"].find_one({"sl.sec": sec}, {"_id": 1}))


async def sl_arrive(sec: str) -> dict:
    """Shortlink ka aakhri page. Return status: ok / fast / wait / bad / cap"""
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec or ""):
        return {"status": "bad"}
    col = S["col"]
    d = await col.find_one({"sl.sec": sec})
    if not d:
        return {"status": "bad"}
    c = await cfg()
    sl = d.get("sl") or {}
    if time.time() - float(sl.get("t0") or 0) < int(c.get("sl_min_s") or 15):
        return {"status": "fast"}
    v = 0
    try:
        v = int(await S["sl"]["views"](str(sl.get("code") or ""))) if sl.get("code") else 0
    except Exception:
        log.exception("fr sl views")
    if 0 <= v < 1:   # ASB Links ne abhi tak ye khulna nahi gina (seedha aakhri page khola = bypass). v111: -1 = bina key wala link (gupt pata + samay hi jaanch)
        return {"status": "wait"}
    day = _day()
    r = await col.update_one({"_id": d["_id"], "sl.sec": sec},
                             {"$unset": {"sl": ""}, "$inc": {"slc": 1, "sld." + day: 1}})
    if not getattr(r, "modified_count", 1):
        return {"status": "bad"}
    await _rescore(d["_id"])
    return {"status": "ok"}


# ---------------------------------------------------------------- bot se: /start fr_<code>
async def tg_link(code, uid: int, tg_name: str = "") -> str:
    """Return: ok / same / other / taken / nf"""
    code = valid_code(code)
    if not code or S["col"] is None:
        return "nf"
    d = await S["col"].find_one({"_id": code}, {"tg": 1, "n": 1})
    if not d:
        return "nf"
    if d.get("tg"):
        return "same" if int(d["tg"]) == int(uid) else "taken"
    od = await S["col"].find_one({"tg": int(uid)}, {"_id": 1, "n": 1})
    if od and not od.get("n"):       # v111: purana adhoora (form nahi bhara) — browser badla / data saaf hua. Naya wala jodo
        await S["col"].delete_one({"_id": od["_id"], "n": {"$exists": False}})
        od = await S["col"].find_one({"tg": int(uid)}, {"_id": 1})
    if od:
        return "other"
    try:
        r = await S["col"].update_one({"_id": code, "tg": {"$exists": False}}, {"$set": {"tg": int(uid)}})
    except Exception as e:
        if _is_dup(e):
            return "other"
        raise
    if not getattr(r, "modified_count", 1):
        return "taken"
    await _log(f"🔗 <b>Free Recharge</b> · code <code>{code}</code> ({_esc(d.get('n'))}) Telegram se juda: "
               f"<code>{int(uid)}</code> {_esc(tg_name)}")
    return "ok"


async def self_del(code, key) -> dict:
    """User khud apni entry hataye (page par 'Meri entry hatao')."""
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    await admin_del(d["_id"])
    await _log(f"🗑 <b>Free Recharge</b> · code <code>{d['_id']}</code> ({_esc(d.get('n'))}) ne apni entry khud hata di")
    return {"ok": True}


async def admin_del(code) -> bool:
    """Galat / nakli entry hatao (/fr del <code>). Bulane wale ki ginti bhi theek."""
    code = valid_code(code)
    d = await S["col"].find_one({"_id": code}, {"by": 1}) if code else None
    if not d:
        return False
    await S["col"].delete_one({"_id": code})
    if d.get("by"):
        await S["col"].update_one({"_id": d["by"], "regs": {"$gt": 0}}, {"$inc": {"regs": -1}})
        await _rescore(d["by"])
    _top["t"] = 0.0
    return True


async def admin_text() -> str:
    c = await cfg()
    col = S["col"]
    total = await col.count_documents({"n": {"$exists": True}})
    done = await col.count_documents({"done": True})
    pre_n = await col.count_documents({"pre": True})
    lines = [f"🎁 <b>Free Recharge</b> · {'🟢 chalu' if is_open(c) else '🔴 band'}",
             f"Entry: <b>{total}</b> · poori: <b>{done}</b> · adhoore (form nahi): {pre_n} · winners (top list ke): {c['winners']}",
             f"Aakhri din: {c['end']} · Result: {c['result']} · Max: {('₹' + str(c['max_rs'])) if c.get('max_rs') else 'abhi nahi bataya'}",
             f"Shortlink: {'🟢' if await sl_on() else '🔴'} · din me {c['sl_day']} · share link: ASB Links par apne aap",
             "", "🏆 <b>Top 10</b> (code · naam · chance · poori?)"]
    i = 0
    async for d in col.find({"n": {"$exists": True}}, {"n": 1, "sc": 1, "done": 1, "tg": 1, "regs": 1, "slc": 1, "vis": 1}).sort([("sc", -1), ("t", 1)]).limit(10):
        i += 1
        lines.append(f"{i}. <code>{d['_id']}</code> · {_esc(d.get('n'))} · {int(d.get('sc') or 0)} "
                     f"(dost {int(d.get('regs') or 0)}, aaye {int(d.get('vis') or 0)}, link {int(d.get('slc') or 0)}) · {'✅' if d.get('done') else '—'}"
                     f"{(' · tg ' + str(d['tg'])) if d.get('tg') else ''}")
    lines += ["", "Badlo: /fr winners 1 · /fr max 299 · /fr end 2027-01-31 · /fr result 2027-02-02 · /fr links 5 · /fr off · /fr on · /fr del CODE",
              "Mobile number log channel me code ke saath hai (yahan nahi)."]
    return "\n".join(lines)
