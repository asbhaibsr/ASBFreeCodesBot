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

v0 (1 Jan 2027, Asad): "mahine wala hatao, ye chalta rahega" — koi aakhri tareekh nahi. Top list me sirf POORI entry.
- Share ka har round tabhi poora jab us round ke baad kam se kam 1 dost link khole (wapas aa jaane se nahi). Pehle wale rehne do.
- Optional: site wale kaam tabhi gine jab 15 sec wahan rahe; ad wala link (captcha) ASB Links par, na bane to hamari site ka captcha page.
- v0 (1 Jan raat, Asad): dost ka link SEEDHA site khole (pehle captcha nahi — log chhod dete the). "Ek baar link verify" form save hone ke baad.
- Asad /win CODE (ya bot me naam dabao) = recharge ho gaya → naam upar "🏆 Recharge mil gaya" me, list se hata.
  Winner ek line ka message bhej sakta hai — Asad ko Telegram me, page par sirf aakhri 3 (baaki server se mit jaate).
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
    "on": True,                # v0: bas chalu / band — aakhri tareekh ab nahi (end / result purane, bas rakhe hain)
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
PTS = {"done": 1, "reg": 2, "sl": 1, "kh": 3, "up": 1, "site": 1, "gw": 2, "vis": 1, "tch": 2, "tgrp": 2, "tbk": 2, "gm": 1}   # v111 (Asad, 1 Jan): website dekho wapas (+1), dost link se aaye (+1 har dost)
# v0 (Asad, 2 Jan 2027): Telegram kaam — channel / group / backup channel join (bot asli member check karta hai), group me 1-2 baar baat
TGF = {"ch": "tch", "grp": "tgrp", "bk": "tbk"}      # chat key → entry ka field
TG: dict = {"ch": 0, "ch_l": "", "grp": 0, "grp_l": "", "bk": 0, "bk_l": "", "t": 0.0}
GM_CAP = 2            # group me itni baar baat tak chance (+1 har baar)
GM_GAP = 30           # do message ke beech kam se kam (spam nahi ginta)
_mem: dict = {}       # (chat, uid) → (samay, haan/na) — bot API par bojh kam
_gm: dict = {"last": {}, "full": set()}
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
TTL_DAYS = 365        # v0 (Asad: "ye chalta rahega"): pehle 45 din — ab saal bhar (top wala beech me gayab na ho)
MSG_MAX = 3           # page par winners ke sirf aakhri 3 message (baaki mit jaate — Asad ko Telegram me mil chuke)
SITE_MIN_S = 15       # optional "site dekho" kaam: itne second wahan rehna zaroori
CAP = [("🍎", "Seb", "Apple"), ("🚗", "Gaadi", "Car"), ("⭐", "Tara", "Star"), ("🐶", "Kutta", "Dog"), ("🎈", "Gubbara", "Balloon"),
       ("📱", "Phone", "Phone"), ("🌙", "Chaand", "Moon"), ("🍌", "Kela", "Banana"), ("⚽", "Football", "Football"), ("🐟", "Machhli", "Fish")]

S: dict = {"col": None, "config": None, "kh": None, "log": None, "secret": b"", "cfg_t": 0.0, "sl": None, "ledger": None, "entries": None,
           "hooks": {}}
_wins: dict = {"t": 0.0, "d": None}
_wait_t: dict = {}
_app_cache: dict = {}
_top: dict = {"t": 0.0, "rows": [], "n": 0, "rec": []}
_kh_cache: dict = {}
_ip_hits: dict = {}


# ---------------------------------------------------------------- setup
def init(col, config, kh_col, log_fn, secret: str, sl_hooks: Optional[dict] = None, ledger=None, entries=None) -> None:
    """sl_hooks = {"on": async () -> bool, "make": async (sec) -> {"short", "code"} | None, "views": async (code) -> int}"""
    S.update(col=col, config=config, kh=kh_col, log=log_fn, sl=sl_hooks or None, ledger=ledger, entries=entries,
             secret=hashlib.sha256(("asb-fr|" + str(secret or "")).encode()).digest(), cfg_t=0.0)


def set_hooks(**kw) -> None:
    """v0: bot ke kaam — msg_log(rec) (winner ka message log me, hatao button), win_dm(d) (winner ko Telegram)."""
    S["hooks"].update({k: v for k, v in kw.items() if callable(v)})


async def ensure_indexes() -> None:
    col = S["col"]
    if col is None:
        return
    await col.create_index("ph", unique=True)
    await col.create_index("tg", unique=True, sparse=True)
    await col.create_index("sl.sec", sparse=True)
    await col.create_index([("sc", -1), ("t", 1)])
    await col.create_index([("won", 1), ("won_at", -1)], sparse=True)
    await _ttl(col)
    await clean_tests()


async def _ttl(col) -> None:
    """Purana 45 din wala TTL → 365 din (index ka sirf samay badlo; na ho sake to index dobara)."""
    want = TTL_DAYS * 86400
    try:
        info = await col.index_information()
    except Exception:
        info = {}
    cur = (info.get("t_1") or {}).get("expireAfterSeconds")
    if cur == want:
        return
    if cur is not None:
        try:
            await col.database.command("collMod", col.name, index={"keyPattern": {"t": 1}, "expireAfterSeconds": want})
            return
        except Exception:
            log.warning("fr ttl collMod nahi hua — index dobara banega")
        try:
            await col.drop_index("t_1")
        except Exception:
            log.exception("fr ttl drop")
            return
    try:
        await col.create_index("t", expireAfterSeconds=want)
    except Exception:
        log.exception("fr ttl create")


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
    return bool(c.get("on"))        # v0 (Asad): koi aakhri tareekh nahi — chalta rahega


async def sl_on() -> bool:
    try:
        return bool(S["sl"] and await S["sl"]["on"]())
    except Exception:
        return False


def tg_defaults(**kw) -> None:
    """Bot se: main channel (id + link), group link, env wale group / backup."""
    for k, v in kw.items():
        if k in TG and v and not TG.get(k):
            TG[k] = v
    S["tg_def"] = dict(kw)


async def tg_cfg() -> dict:
    """Admin ne /frgroup · /frbackup se jo joda (config 'fr_tg'), wo defaults ke upar. 60 sec cache."""
    if S["config"] is not None and time.time() - TG["t"] > 60:
        TG["t"] = time.time()
        try:
            d = await S["config"].find_one({"_id": "fr_tg"}) or {}
            base = S.get("tg_def") or {}
            for k in ("ch", "ch_l", "grp", "grp_l", "bk", "bk_l"):
                v = d.get(k, base.get(k))
                TG[k] = v if v else (0 if k in TGF else "")
        except Exception:
            log.warning("fr_tg load nahi hua")
    return TG


async def save_tg(key: str, chat_id: int, link: str) -> None:
    """key = ch / grp / bk. chat_id 0 = hata do."""
    if key not in TGF:
        return
    upd = {key: int(chat_id or 0), key + "_l": (link or "") if chat_id else ""}
    if S["config"] is not None:
        await S["config"].update_one({"_id": "fr_tg"}, {"$set": upd}, upsert=True)
    TG.update(upd)
    TG["t"] = time.time()
    _mem.clear()
    _gm["full"].clear()
    _top["t"] = 0.0


def tg_links() -> dict:
    return {k: TG[k + "_l"] for k in TGF if TG.get(k) and TG.get(k + "_l")}


async def _member(cid: int, uid: int) -> Optional[bool]:
    hk = S["hooks"].get("member")
    if not hk or not cid or not uid:
        return None
    key = (int(cid), int(uid))
    hit = _mem.get(key)
    if hit and time.time() - hit[0] < (600 if hit[1] else 20):      # join mila = 10 min, nahi = 20 sec baad phir dekho
        return hit[1]
    try:
        ok = await hk(int(cid), int(uid))
    except Exception:
        ok = None
    if ok is not None:
        if len(_mem) > 20000:
            _mem.clear()
        _mem[key] = (time.time(), bool(ok))
    return ok


async def grp_msg(uid: int, chat_id: int) -> bool:
    """Bot ko group me message dikha: Free Recharge se juda Telegram ho to +1 (GM_CAP tak, GM_GAP sec ke farak se)."""
    if not TG.get("grp") or int(chat_id) != int(TG["grp"]) or S["col"] is None:
        return False
    uid = int(uid)
    now = time.time()
    if uid in _gm["full"] or now - _gm["last"].get(uid, 0) < GM_GAP:
        return False
    if len(_gm["last"]) > 50000:
        _gm["last"].clear()
    _gm["last"][uid] = now
    r = await S["col"].update_one({"tg": uid, "n": {"$exists": True}, "gm": {"$not": {"$gte": GM_CAP}}}, {"$inc": {"gm": 1}})
    if not getattr(r, "modified_count", 0):
        d = await S["col"].find_one({"tg": uid}, {"gm": 1})
        if d and int(d.get("gm") or 0) >= GM_CAP:
            _gm["full"].add(uid)
        return False
    _top["t"] = 0.0
    return True


async def public_cfg() -> dict:
    c = await cfg()
    await tg_cfg()
    return {"open": is_open(c), "end_ts": 0, "max_rs": int(c.get("max_rs") or 0), "winners": int(c.get("winners") or 3), "sl": await sl_on(),
            "sl_day": int(c.get("sl_day") or 5), "pts": PTS, "app": {k: [v[1], v[2]] for k, v in APP.items()},
            "tgl": tg_links(), "gm_cap": GM_CAP}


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


def alt_parts(d: dict) -> list:
    """v0 (Asad, 2 Jan): share nahi karna? Neeche ke SAARE kaam (jo user khud kar sake) = entry poori. Har ek (naam, hua?)."""
    app = d.get("app") or {}
    out = [("kh", bool(d.get("kh"))), ("up", bool(d.get("up"))), ("site", bool(d.get("site")))]
    for k, f in TGF.items():
        if TG.get(k) and TG.get(k + "_l"):
            out.append((f, bool(d.get(f))))
    if TG.get("grp") and TG.get("grp_l"):
        out.append(("gm", int(d.get("gm") or 0) >= GM_CAP))
    out += [(k, int(app.get(k) or 0) >= 1) for k in APP] + [("gw", bool(app.get("gw")))]
    return out


def alt_done(d: dict) -> bool:
    return bool(d.get("tg")) and all(ok for _k, ok in alt_parts(d))


def entry_done(d: dict) -> bool:
    """v112 (Asad, 1 Jan): entry poori = form + share ke 3 round (2 dost + 3 dost + 1 group).
    v0 (Asad, 2 Jan): YA share ke bina — neeche ke saare kaam poore (alt_parts)."""
    return bool(d.get("n")) and (bool(d.get("done")) or share_done(d) or alt_done(d))      # ek baar poori = poori (baad me naya kaam jude to bhi)


def app_score(app: dict) -> int:
    app = app or {}
    return sum(min(int(app.get(k) or 0), cap) * pts for k, (_t, pts, cap) in APP.items())


def score(d: dict) -> int:
    return (PTS["done"] * entry_done(d) + PTS["reg"] * int(d.get("regs") or 0) + PTS["sl"] * int(d.get("slc") or 0)
            + PTS["vis"] * min(int(d.get("vis") or 0), VIS_CAP)
            + PTS["kh"] * bool(d.get("kh")) + PTS["up"] * bool(d.get("up")) + PTS["site"] * bool(d.get("site"))
            + PTS["gw"] * bool((d.get("app") or {}).get("gw")) + app_score(d.get("app"))
            + sum(PTS[f] * bool(d.get(f)) for f in TGF.values()) + PTS["gm"] * min(int(d.get("gm") or 0), GM_CAP))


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
    return bool(await _log_id(text))


async def _log_id(text: str):
    """Log channel me bhejo. Bot message ka number de to wahi (int), warna True / False."""
    try:
        r = await S["log"](text) if S["log"] else False
    except Exception:
        log.exception("fr log send")
        return False
    return r if isinstance(r, int) and not isinstance(r, bool) else bool(r)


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
async def register(name, mobile, sim, ref, ip: str, base_url: str, code=None, key=None, rnum=None) -> dict:
    """v112 (Asad): form sabse pehle — Telegram / Khadaan zaroori nahi. Purana kadam-1 record (code + chaabi) ho to wahi bharta hai."""
    c = await cfg()
    if not is_open(c):
        return {"ok": False, "error": "closed", "msg": "Giveaway khatam ho gaya. Result ka intezaar karein."}
    d0 = await _owner(code, key) if code else None
    if d0 and d0.get("n"):      # pehle hi form bhar chuka (dobara dabaya) — wahi entry
        return {"ok": True, "code": d0["_id"], "key": key, "name": d0.get("n"), "link": base_url.rstrip("/") + "/freerecharge-" + d0["_id"]}
    nm, ph = norm_name(name), norm_phone(mobile)
    sk = str(sim or "").strip().lower()
    if not nm:
        return {"ok": False, "error": "name", "msg": "Apna sahi naam likhein (sirf akshar)."}
    if not ph:
        return {"ok": False, "error": "mobile", "msg": "10 ank ka sahi mobile number likhein."}
    if sk not in SIMS:
        return {"ok": False, "error": "sim", "msg": "Apni SIM company chunein."}
    rn = ""
    if rnum not in (None, "", False):          # v0 (Asad): "recharge dusre number par" — sirf log channel me, DB me nahi
        rn = norm_phone(rnum)
        if not rn:
            return {"ok": False, "error": "rnum", "msg": "Recharge wala 10 ank ka sahi number likhein."}
        if rn == ph:
            rn = ""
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
    sent = await _log_id(f"🎁 <b>Free Recharge — nayi entry</b>\n"
                      f"👤 Naam: <b>{_esc(nm)}</b>\n"
                      f"📱 Mobile: <code>{ph}</code>\n"
                      + (f"📲 <b>Recharge is number par:</b> <code>{rn}</code>\n" if rn else "")
                      + f"📶 SIM{' (recharge wale ki)' if rn else ''}: {_esc(SIMS[sk])}\n"
                      f"🔑 Code: <code>{code}</code>" + (f" · Telegram <code>{int(tg)}</code>" if tg else "") + "\n"
                      f"👥 Kisne bulaya: {by_txt}\n"
                      f"🕒 {_now_ist()}")
    if not sent:      # form kahin save nahi hua = entry bhi nahi (number kho na jaye)
        if fresh:
            await col.delete_one({"_id": code})
        else:
            await col.update_one({"_id": code}, {"$set": {"ph": "pre:" + code, "pre": True}, "$unset": {"n": "", "sim": ""}})
        return {"ok": False, "error": "busy", "msg": "Abhi entry save nahi hui. 1 minute baad dobara try karein."}
    if isinstance(sent, int) and not isinstance(sent, bool) and sent > 0:
        await col.update_one({"_id": code}, {"$set": {"lm": sent}})       # log message ka number — Asad bot me naam dabaye to wahi message
    if by:
        await col.update_one({"_id": by}, {"$inc": {"regs": 1}})
        await _rescore(by)
    _top["t"] = 0.0
    # v0 (Asad, 1 Jan raat): dost ko bhejne wala link = SEEDHA site (pehle captcha / ad wala page nahi — log wahin chhod dete the).
    # Captcha + ad wala "ek baar link verify" ab form save hone ke BAAD aata hai (sl_start), wo bhi optional (naam upar).
    return {"ok": True, "code": code, "key": key, "name": first_name(nm), "link": link, "direct": link}


async def _share(d: dict) -> str:
    """v111: dost ko bhejne wala link — ASB Links par apne aap (captcha + ad page). v0: ab use nahi hota (dost ko seedha site)."""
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


def _round_ok(d: dict, k: str, now: float) -> bool:
    """v0 (Asad: "log wapas aa jaate hain, kaam poora nahi karte"): round tabhi poora jab round shuru hone ke baad
    kam se kam 1 dost ne link khola (vis badha). Sirf share dabakar wapas aana ab nahi ginta."""
    rs = d.get("rs") or {}
    return rs.get("k") == k and int(d.get("vis") or 0) > int(rs.get("v") or 0) and now - float(rs.get("t") or 0) >= SHARE_GAP


async def _done_tick(d: dict) -> None:
    if entry_done(d) and not d.get("done"):
        r = await S["col"].update_one({"_id": d["_id"], "done": {"$ne": True}}, {"$set": {"done": True, "done_at": datetime.now(timezone.utc)}})
        d["done"] = True
        _top["t"] = 0.0
        if getattr(r, "modified_count", 1):
            await _log(f"✅ <b>Free Recharge — entry poori</b>\n🔑 Code: <code>{d['_id']}</code> · {_esc(d.get('n'))}")


async def _round_tick(d: dict) -> dict:
    """Chalu round: dost aa gaya to round apne aap poora (page har kuch second poochhta hai)."""
    k = (d.get("rs") or {}).get("k")
    now = time.time()
    if k in SHARE and not d.get(k) and _round_ok(d, k, now):
        await S["col"].update_one({"_id": d["_id"]}, {"$set": {k: now}, "$unset": {"rs": ""}})
        d[k] = now
        d.pop("rs", None)
        await _done_tick(d)
    return d


async def _refresh(d: dict) -> dict:
    """Khadaan check + chance + 'entry poori' ek baar log channel me."""
    col = S["col"]
    await tg_cfg()
    await _round_tick(d)
    if d.get("tg"):                          # v0: channel / group / backup — asli member? (chhodo to chance wapas ghat jaata)
        upd = {}
        for k, f in TGF.items():
            if TG.get(k) and TG.get(k + "_l"):
                ok = await _member(TG[k], int(d["tg"]))
                if ok is not None and bool(d.get(f)) != ok:
                    upd[f] = ok
        if upd:
            await col.update_one({"_id": d["_id"]}, {"$set": upd})
            d.update(upd)
    if d.get("tg") and not d.get("kh") and await _kh_done(int(d["tg"])):
        await col.update_one({"_id": d["_id"]}, {"$set": {"kh": True}})
        d["kh"] = True
    if d.get("tg"):
        since = d["t"] if d["t"].tzinfo else d["t"].replace(tzinfo=timezone.utc)
        app = await _app_counts(int(d["tg"]), since)
        if app is not None and app != (d.get("app") or {}):
            await col.update_one({"_id": d["_id"]}, {"$set": {"app": app}})
            d["app"] = app
    await _done_tick(d)
    sc = score(d)
    if sc != int(d.get("sc") or 0):
        await col.update_one({"_id": d["_id"]}, {"$set": {"sc": sc}})
        d["sc"] = sc
        _top["t"] = 0.0
    return d


def _view(d: dict) -> dict:
    sld = d.get("sld") or {}
    rs = d.get("rs") or {}
    return {"share": {k: bool(d.get(k)) for k in SHARE}, "done": entry_done(d), "kh": bool(d.get("kh")), "tg": bool(d.get("tg")),
            "rk": rs.get("k") if rs.get("k") in SHARE and not d.get(rs.get("k")) else "",
            "won": bool(d.get("won")), "wm": bool(d.get("wm")),
            "reg": bool(d.get("n")), "short": "",
            "up": bool(d.get("up")), "site": bool(d.get("site")), "regs": int(d.get("regs") or 0), "vis": int(d.get("vis") or 0),
            "slc": int(d.get("slc") or 0), "sl_today": int(sld.get(_day()) or 0), "sc": int(d.get("sc") or 0),
            "app": {k: int((d.get("app") or {}).get(k) or 0) for k in list(APP) + ["gw"]},
            "tch": bool(d.get("tch")), "tgrp": bool(d.get("tgrp")), "tbk": bool(d.get("tbk")), "gm": min(int(d.get("gm") or 0), GM_CAP),
            "alt": [sum(1 for _k, ok in alt_parts(d) if ok) + (1 if d.get("tg") else 0), len(alt_parts(d)) + 1],
            "alt_left": [k for k, ok in alt_parts(d) if not ok][:20]}


async def me(code, key) -> dict:
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    d = await _refresh(d)        # v0: ASB Links wala share link ab nahi banta — dost ko seedha site ka link
    rank = None
    try:
        sc = int(d.get("sc") or 0)
        rank = (1 + await S["col"].count_documents({"n": {"$exists": True}, "done": True, "won": {"$ne": True},
                                                      "$or": [{"sc": {"$gt": sc}}, {"sc": sc, "t": {"$lt": d["t"]}}]})) \
            if d.get("n") and d.get("done") and not d.get("won") else None
    except Exception:
        pass
    return {"ok": True, "code": d["_id"], "name": d.get("n"), "rank": rank, **_view(d)}


async def mark(code, key, step: str) -> dict:
    if step not in SHARE + ("up", "site") + tuple("go:" + k for k in SHARE + ("up", "site")):
        return {"ok": False, "error": "step"}
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    if not d.get("n"):
        return {"ok": False, "error": "step1", "msg": "Pehle form bharein (kadam 2)."}
    now = time.time()
    if step.startswith("go:"):                  # v0: kaam shuru hua (share / site khuli) — yahin se ginti
        k = step[3:]
        if k in SHARE:
            i = SHARE.index(k)
            if d.get(k):
                return {"ok": True, **_view(d)}
            if i and not d.get(SHARE[i - 1]):
                return {"ok": False, "error": "order", "msg": "Pehle upar wala round poora karein."}
            if (d.get("rs") or {}).get("k") != k:           # dobara bheja to pehli ginti hi (pehle aaye dost bhi ginein)
                rs = {"k": k, "t": now, "v": int(d.get("vis") or 0)}
                await S["col"].update_one({"_id": d["_id"]}, {"$set": {"rs": rs}})
                d["rs"] = rs
        elif not d.get(k):
            await S["col"].update_one({"_id": d["_id"]}, {"$set": {"xs." + k: now}})
        return {"ok": True, **_view(d)}
    if step in SHARE:
        i = SHARE.index(step)
        if d.get(step):
            return {"ok": True, **_view(d)}
        if i and not d.get(SHARE[i - 1]):
            return {"ok": False, "error": "order", "msg": "Pehle upar wala round poora karein."}
        await _round_tick(d)
        if not d.get(step):
            return {"ok": False, "error": "nofriend", "msg": "Abhi koi dost link par nahi aaya. Link bhejo — jaise hi koi khole, round poora.", **_view(d)}
    elif not d.get(step):
        t0 = float((d.get("xs") or {}).get(step) or 0)
        if not t0 or now - t0 < SITE_MIN_S:
            return {"ok": False, "error": "early", "msg": f"Kam se kam {SITE_MIN_S} second wahan ruko, phir aao.", **_view(d)}
        await S["col"].update_one({"_id": d["_id"]}, {"$set": {step: True}})
        d[step] = True
    d = await _refresh(d)
    return {"ok": True, **_view(d)}


async def wait_chk(code, key) -> dict:
    """v0: share ke baad page har kuch second poochhta hai — halka (sirf round ka haal, koi ginti / rank nahi)."""
    c = valid_code(code)
    now = time.time()
    if not c or now - _wait_t.get(c, 0) < 3:
        return {"ok": False, "error": "soon"}
    if len(_wait_t) > 20000:
        _wait_t.clear()
    _wait_t[c] = now
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    await _round_tick(d)
    rs = d.get("rs") or {}
    return {"ok": True, "share": {k: bool(d.get(k)) for k in SHARE}, "done": entry_done(d), "vis": int(d.get("vis") or 0),
            "rk": rs.get("k") if rs.get("k") in SHARE and not d.get(rs.get("k")) else "", "rv": max(0, int(d.get("vis") or 0) - int(rs.get("v") or 0))}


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
    if time.time() - _top["t"] < 45 and (_top["rows"] or _top["rec"]):
        return {"ok": True, "rows": _top["rows"], "total": _top["n"], "recent": _top["rec"]}
    rows = []
    q = {"n": {"$exists": True}, "done": True, "won": {"$ne": True}}      # v0: list me sirf poori entry; recharge mil gaya to upar wali patti me
    cur = S["col"].find(q, {"n": 1, "sc": 1, "done": 1}).sort([("sc", -1), ("t", 1)]).limit(n)
    async for d in cur:
        rows.append({"n": d.get("n") or "User", "c": int(d.get("sc") or 0), "ok": True})
    try:
        total = await S["col"].count_documents(q)
    except Exception:
        total = len(rows)
    # v0 (Asad ne "fake users" maange the — nahi; sach wali list): aakhri 6 ASLI registration, sirf pehla naam + kitne min pehle
    rec, now = [], datetime.now(timezone.utc)
    try:
        async for d in S["col"].find({"n": {"$exists": True}}, {"n": 1, "t": 1}).sort("t", -1).limit(6):
            t0 = d.get("t")
            if isinstance(t0, datetime):
                t0 = t0 if t0.tzinfo else t0.replace(tzinfo=timezone.utc)
                rec.append({"n": first_name(d.get("n") or ""), "m": max(0, int((now - t0).total_seconds() // 60))})
    except Exception:
        log.exception("fr recent")
        rec = []
    _top.update(t=time.time(), rows=rows, n=int(total), rec=rec)
    return {"ok": True, "rows": rows, "total": int(total), "recent": rec}


# ---------------------------------------------------------------- 🔗 zyada chance: ASB Links shortlink
async def sl_start(code, key, base_url: str = "") -> dict:
    d = await _owner(code, key)
    if not d:
        return {"ok": False, "error": "nf"}
    c = await cfg()
    if not is_open(c):
        return {"ok": False, "error": "closed", "msg": "Giveaway khatam ho gaya."}
    if not d.get("n"):      # v0: form save hone ke baad hi (pehle nahi)
        return {"ok": False, "error": "first", "msg": "Pehle naam aur number bhar ke Register karein."}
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
    own = False
    if (not r or not r.get("short")) and re.fullmatch(r"https?://[A-Za-z0-9.-]+(:\d+)?", str(base_url or "").rstrip("/")):
        r, own = {"short": str(base_url).rstrip("/") + "/freerecharge/go/" + sec, "code": ""}, True     # v0: ASB Links na bane to hamara captcha page — kaam hamesha mile
    if not r or not r.get("short"):
        await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$unset": {"sl": ""}})
        return {"ok": False, "error": "link", "msg": "Link abhi nahi bana. 1 minute baad try karein."}
    await S["col"].update_one({"_id": d["_id"]}, {"$set": {"sl": {"sec": sec, "code": str(r.get("code") or ""), "short": r["short"],
                                                                   "t0": time.time(), **({"own": True} if own else {})}}})
    return {"ok": True, "short": r["short"]}


CAP_WAIT = 10        # captcha ke baad itne second (ad dikhta hai), tabhi "Aage"
CAP_TRIES = 5


def _cap_q(n: int = 0) -> dict:
    rnd = secrets.SystemRandom()
    o = rnd.sample(range(len(CAP)), 6)
    return {"o": o, "a": rnd.randrange(6), "n": n}


def _cap_pub(q: dict) -> dict:
    t = CAP[q["o"][q["a"]]]
    return {"opts": [CAP[i][0] for i in q["o"]], "ask": [t[1], t[2]]}


def go_html(sec: str) -> str:
    """v0 (Asad: "link wala captcha nahi aa raha"): ASB Links ka link na bane to hamari site ka page — captcha + 10 sec (ad) → +1 chance."""
    se = htmllib.escape(sec, quote=True)
    body = ('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta name="robots" content="noindex"><title>ASB Free Recharge · 1 kadam</title><style>'
            'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(120% 70% at 50% 0,#3b1d8f,#0d0a24 70%);color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center}'
            '.c{padding:26px 20px;max-width:360px;width:100%;box-sizing:border-box}.i{font-size:54px;line-height:1}h1{margin:8px 0 2px;font-size:1.3rem}p{color:#cfc8f5;margin:0 0 16px}'
            '.q{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.q button{font-size:34px;padding:12px 0;border-radius:18px;border:1px solid rgba(255,255,255,.18);'
            'background:rgba(255,255,255,.08);color:#fff;cursor:pointer;transition:transform .15s}.q button:active{transform:scale(.92)}'
            '.ask{display:inline-block;padding:8px 16px;border-radius:99px;background:rgba(255,200,61,.16);border:1px solid rgba(255,200,61,.5);color:#ffe39a;font-weight:800}'
            '.shake{animation:sh .4s}@keyframes sh{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}'
            '.ring{width:88px;height:88px;margin:10px auto;border-radius:50%;display:grid;place-items:center;font-size:30px;font-weight:900;'
            'background:conic-gradient(#ffc83d var(--p,0%),rgba(255,255,255,.12) 0)}.ring b{width:70px;height:70px;border-radius:50%;background:#1a1142;display:grid;place-items:center}'
            'a.go{display:block;margin:14px auto 0;max-width:260px;padding:14px 20px;border-radius:99px;background:linear-gradient(135deg,#ffc83d,#ff9f1c);color:#2a1400;font-weight:800;text-decoration:none}'
            'a.s{display:block;margin:12px auto 0;color:#cfc8f5;font-size:.9rem}.hide{display:none!important}.er{color:#fda4af;font-weight:700;min-height:1.4em}'
            '</style></head><body><div class="c"><div class="i">🎯</div><h1 id="h">1 chhota kaam — +1 chance</h1>'
            '<div id="s1"><p>Neeche wo dabao jo likha hai 👇</p><span class="ask" id="ask">…</span><div class="q" id="q"></div><div class="er" id="er"></div></div>'
            '<div id="s2" class="hide"><p>✅ Sahi! Bas thoda ruko…</p><div class="ring" id="rg"><b id="n">10</b></div>'
            f'<a class="go hide" id="go" href="/freerecharge/sl/{se}">✅ Aage badho — +1 chance</a></div>'
            '<a class="s" href="/freerecharge">‹ Free Recharge page</a></div><script>(function(){"use strict";'
            f'var SEC="{se}",L=/^en/i.test(navigator.language||"")?1:0,$=function(i){{return document.getElementById(i);}};'
            'function api(b){b.sec=SEC;return fetch("/api/fr/cap",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json();});}'
            'function wait(s){$("s1").classList.add("hide");$("s2").classList.remove("hide");var t0=Date.now(),T=Math.max(0,s|0);'
            '(function f(){var l=Math.max(0,T-Math.floor((Date.now()-t0)/1000));$("n").textContent=l;$("rg").style.setProperty("--p",(T?(100-l/T*100):100)+"%");'
            'if(l>0){setTimeout(f,250);return;}$("rg").classList.add("hide");$("go").classList.remove("hide");})();}'
            'function show(r){if(!r||!r.ok&&!r.opts){$("er").textContent=(r&&r.msg)||"Link purana hai — page se naya lo";$("q").innerHTML="";return;}'
            'if(r.done){wait(r.left);return;}$("ask").textContent="👆 "+(r.ask?r.ask[L]:"")+" wala dabao";var q=$("q");q.innerHTML="";'
            'r.opts.forEach(function(e,i){var b=document.createElement("button");b.type="button";b.textContent=e;b.addEventListener("click",function(){pick(i);});q.appendChild(b);});}'
            'function pick(i){api({a:i}).then(function(r){if(r&&r.ok){wait(r.left);return;}var q=$("q");q.classList.remove("shake");void q.offsetWidth;q.classList.add("shake");'
            '$("er").textContent=(r&&r.msg)||"Galat";if(r&&r.opts)show(r);else $("q").innerHTML="";}).catch(function(){$("er").textContent="Net check karo";});}'
            'api({}).then(show).catch(function(){$("er").textContent="Net check karo";});'
            'fetch("/api/webad").then(function(r){return r.json();}).then(function(j){if(!j||!j.on)return;(j.tags&&j.tags.length?j.tags:[{src:j.src,zone:j.zone}]).forEach(function(t){'
            r'if(!t||!/^https:\/\/[\w.-]+\//.test(t.src||""))return;var sc=document.createElement("script");sc.src=t.src;sc.async=true;sc.setAttribute("data-cfasync","false");'
            'if(t.zone&&t.src.indexOf("/"+t.zone)<0)sc.dataset.zone=String(t.zone);document.body.appendChild(sc);});}).catch(function(){});'
            '})();</script></body></html>')
    return body


async def cap_get(sec: str) -> dict:
    """Hamara 'ad wala link' page: captcha ka sawaal (ek link = ek sawaal, tab tak wahi)."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec or "") or S["col"] is None:
        return {"ok": False, "error": "bad"}
    d = await S["col"].find_one({"sl.sec": sec}, {"sl": 1})
    sl = (d or {}).get("sl") or {}
    if not d or not sl.get("own"):
        return {"ok": False, "error": "bad"}
    if sl.get("cap"):
        return {"ok": True, "done": True, "left": max(0, int(CAP_WAIT - (time.time() - float(sl.get("ct") or 0))))}
    q = sl.get("cq")
    if not q:
        q = _cap_q()
        await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$set": {"sl.cq": q}})
    return {"ok": True, "done": False, **_cap_pub(q)}


async def cap_try(sec: str, pick) -> dict:
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec or "") or S["col"] is None:
        return {"ok": False, "error": "bad"}
    d = await S["col"].find_one({"sl.sec": sec}, {"sl": 1})
    sl = (d or {}).get("sl") or {}
    if not d or not sl.get("own"):
        return {"ok": False, "error": "bad", "msg": "Link purana hai — Free Recharge page se naya lo."}
    if sl.get("cap"):
        return {"ok": True, "left": max(0, int(CAP_WAIT - (time.time() - float(sl.get("ct") or 0))))}
    q = sl.get("cq") or {}
    try:
        pick = int(pick)
    except (TypeError, ValueError):
        pick = -1
    if q and pick == q.get("a"):
        now = time.time()
        await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$set": {"sl.cap": True, "sl.ct": now}, "$unset": {"sl.cq": ""}})
        return {"ok": True, "left": CAP_WAIT}
    n = int(q.get("n") or 0) + 1
    if n >= CAP_TRIES:
        await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$unset": {"sl": ""}})
        return {"ok": False, "error": "many", "msg": "Bahut baar galat. Free Recharge page se naya link lo."}
    q = _cap_q(n)
    await S["col"].update_one({"_id": d["_id"], "sl.sec": sec}, {"$set": {"sl.cq": q}})
    return {"ok": False, "error": "wrong", "msg": "Galat — dhyan se dekho", **_cap_pub(q)}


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
    if sl.get("own") and not sl.get("cap"):     # v0: hamara captcha page — pehle captcha (seedha aakhri page = wapas captcha par)
        return {"status": "cap"}
    if time.time() - float(sl.get("t0") or 0) < int(c.get("sl_min_s") or 15):
        return {"status": "fast"}
    if sl.get("own"):                       # captcha ke baad 10 sec (ad dikhta hai)
        if time.time() - float(sl.get("ct") or 0) < CAP_WAIT:
            return {"status": "fast"}
        v = -1
    else:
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


# ---------------------------------------------------------------- 🏆 v0: recharge mil gaya (Asad /win) + winner ka message
def _ts(v) -> float:
    if isinstance(v, datetime):
        return (v if v.tzinfo else v.replace(tzinfo=timezone.utc)).timestamp()
    try:
        return float(v or 0)
    except (TypeError, ValueError):
        return 0.0


async def win(code) -> dict:
    """Asad ne recharge kar diya: naam top list se hata, upar '🏆 Recharge mil gaya' me. Telegram juda ho to winner ko DM."""
    code = valid_code(code)
    d = await S["col"].find_one({"_id": code}) if code and S["col"] is not None else None
    if not d or not d.get("n"):
        return {"ok": False, "error": "nf"}
    if d.get("won"):
        return {"ok": True, "already": True, "d": d}
    now = datetime.now(timezone.utc)
    await S["col"].update_one({"_id": code}, {"$set": {"won": True, "won_at": now}})
    d.update(won=True, won_at=now)
    _top["t"] = 0.0
    _wins["t"] = 0.0
    hk = S["hooks"].get("win_dm")
    if hk and d.get("tg"):
        try:
            await hk(d)
        except Exception:
            log.exception("fr win dm")
    return {"ok": True, "d": d}


async def unwin(code) -> bool:
    """Galti se /win — wapas top list me."""
    code = valid_code(code)
    if not code or S["col"] is None:
        return False
    r = await S["col"].update_one({"_id": code, "won": True}, {"$unset": {"won": "", "won_at": ""}})
    _top["t"] = 0.0
    _wins["t"] = 0.0
    return bool(getattr(r, "modified_count", 0))


async def _msgs() -> list:
    doc = await S["config"].find_one({"_id": "fr_msgs"}) or {} if S["config"] is not None else {}
    return list(doc.get("list") or [])[-MSG_MAX:][::-1]          # naya sabse pehle


async def wins() -> dict:
    """Page ke upar: recharge wale naam + aakhri 3 message. 60 sec cache (server par bojh nahi)."""
    if _wins["d"] is not None and time.time() - _wins["t"] < 60:
        return _wins["d"]
    rows = []
    async for d in S["col"].find({"won": True}, {"n": 1, "won_at": 1}).sort("won_at", -1).limit(12):
        rows.append({"n": d.get("n") or "User", "at": int(_ts(d.get("won_at")) * 1000)})
    total = await S["col"].count_documents({"won": True}) if rows else 0
    out = {"ok": True, "rows": rows, "total": int(total), "msgs": [{"n": m.get("n"), "m": m.get("m"), "at": m.get("at")} for m in await _msgs()]}
    _wins.update(t=time.time(), d=out)
    return out


_LINKY = re.compile(r"(https?://\S*|www\.\S*|t\.me/\S*|@[A-Za-z0-9_]{3,}|\b[\w-]+\.(?:com|in|net|org|me|link|xyz|online|site|app|io|co)\b\S*)", re.I)


def clean_msg(t) -> str:
    t = re.sub(r"[<>]", "", str(t or ""))
    t = _LINKY.sub("", t)
    t = re.sub(r"\d[\d\s-]{6,}\d", "", t)             # phone / lamba number nahi
    return re.sub(r"\s+", " ", t).strip()[:140]


async def post_msg(text, code=None, key=None, tg=None) -> dict:
    """Winner ka ek line ka message (page se code+chaabi, ya Telegram reply se). Ek winner = ek message."""
    if S["col"] is None or S["config"] is None:
        return {"ok": False, "error": "busy"}
    d = await _owner(code, key) if code else (await S["col"].find_one({"tg": int(tg)}) if tg else None)
    if not d:
        return {"ok": False, "error": "nf"}
    if not d.get("won"):
        return {"ok": False, "error": "notwon", "msg": "Message recharge milne ke baad likh sakte ho."}
    if d.get("wm"):
        return {"ok": False, "error": "done", "msg": "Aapka message pehle hi lag chuka hai."}
    m = clean_msg(text)
    if len(m) < 3:
        return {"ok": False, "error": "short", "msg": "Thoda likho (link / number nahi)."}
    rec = {"id": secrets.token_hex(4), "n": d.get("n") or "User", "m": m, "at": int(time.time() * 1000), "code": d["_id"]}
    await S["config"].update_one({"_id": "fr_msgs"}, {"$push": {"list": {"$each": [rec], "$slice": -MSG_MAX}}}, upsert=True)
    await S["col"].update_one({"_id": d["_id"]}, {"$set": {"wm": True}})
    _wins["t"] = 0.0
    hk = S["hooks"].get("msg_log")
    try:
        if hk:
            await hk(rec)
        else:
            await _log(f"💬 <b>Free Recharge — winner ka message</b>\n👤 {_esc(rec['n'])} · <code>{rec['code']}</code>\n“{_esc(m)}”")
    except Exception:
        log.exception("fr msg log")
    return {"ok": True}


async def del_msg(mid) -> bool:
    if S["config"] is None:
        return False
    r = await S["config"].update_one({"_id": "fr_msgs"}, {"$pull": {"list": {"id": str(mid)[:16]}}})
    _wins["t"] = 0.0
    return bool(getattr(r, "modified_count", 0))


async def admin_rows(n: int = 15, won: bool = False) -> list:
    """Bot ke liye: top list (poori entry) ya recharge wale — naam dabao = detail."""
    q = {"won": True} if won else {"n": {"$exists": True}, "done": True, "won": {"$ne": True}}
    rows = []
    async for d in S["col"].find(q, {"n": 1, "sc": 1, "tg": 1, "won_at": 1}).sort([("won_at", -1)] if won else [("sc", -1), ("t", 1)]).limit(n):
        rows.append({"code": d["_id"], "n": d.get("n") or "User", "sc": int(d.get("sc") or 0), "tg": d.get("tg")})
    return rows


async def set_proof(code, upd: dict) -> None:
    """Winner ka Payment Proof post (msg id) yaad rakho — dobara post na ho."""
    code = valid_code(code)
    if code and S["col"] is not None:
        await S["col"].update_one({"_id": code}, {"$set": {k: upd[k] for k in ("pp_msg", "pp_ch") if k in upd}})


async def admin_one(code) -> Optional[dict]:
    code = valid_code(code)
    return await S["col"].find_one({"_id": code}) if code and S["col"] is not None else None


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
    await tg_cfg()
    col = S["col"]
    total = await col.count_documents({"n": {"$exists": True}})
    done = await col.count_documents({"done": True})
    pre_n = await col.count_documents({"pre": True})
    won_n = await col.count_documents({"won": True})
    lines = [f"🎁 <b>Free Recharge</b> · {'🟢 chalu (koi aakhri din nahi)' if is_open(c) else '🔴 band'}",
             f"Entry: <b>{total}</b> · poori: <b>{done}</b> · adhoore (form nahi): {pre_n} · 🏆 recharge mil gaya: <b>{won_n}</b>",
             f"Max: {('₹' + str(c['max_rs'])) if c.get('max_rs') else 'abhi nahi bataya'}",
             f"Shortlink: {'🟢' if await sl_on() else '🔴'} · din me {c['sl_day']} · share link: ASB Links par apne aap",
             "📢 Channel: " + ("✅" if TG.get("ch") and TG.get("ch_l") else "❌")
             + " · 👥 Group: " + ("✅" if TG.get("grp") and TG.get("grp_l") else "❌ (group me /frgroup likho)")
             + " · 🛟 Backup: " + ("✅" if TG.get("bk") and TG.get("bk_l") else "❌ (backup channel me /frbackup post karo)"),
             "", "🏆 <b>Top 10</b> (code · naam · chance · poori?)"]
    i = 0
    async for d in col.find({"n": {"$exists": True}, "done": True, "won": {"$ne": True}},
                            {"n": 1, "sc": 1, "done": 1, "tg": 1, "regs": 1, "slc": 1, "vis": 1}).sort([("sc", -1), ("t", 1)]).limit(10):
        i += 1
        lines.append(f"{i}. <code>{d['_id']}</code> · {_esc(d.get('n'))} · {int(d.get('sc') or 0)} "
                     f"(dost {int(d.get('regs') or 0)}, aaye {int(d.get('vis') or 0)}, link {int(d.get('slc') or 0)}) · {'✅' if d.get('done') else '—'}"
                     f"{(' · tg ' + str(d['tg'])) if d.get('tg') else ''}")
    lines += ["", "🏆 Recharge kar diya: <code>/win CODE</code> (ya neeche 🏆 Top list → naam dabao)",
              "Badlo: /fr max 299 · /fr links 5 · /fr off · /fr on · /fr del CODE",
              "Mobile number log channel me code ke saath hai (naam dabao = wahi message)."]
    return "\n".join(lines)
