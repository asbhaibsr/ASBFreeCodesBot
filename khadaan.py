# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""⛏ ASB Khadaan (v106) — gufa me gudda khud khudai karta hai.

Asad ka plan (31 Dec 2026):
- Start dabao → gudda khudai karta hai jab tak khana (energy) hai. Stop → camp me aaram.
- Khudai me peeche patthar girte hain (har patthar = 10 Sona). Patthar 8 ghante baad gayab. Gufa kabhi reset nahi.
- User patthar par tap karke Sona collect karta hai. Saari ginti SERVER par (time se) — tap / clicker se extra kuch nahi.
- Khana: roz 8 ghante free · ad = 2 ghante · task = 4 ghante · is mahine ka dost = 8 ghante + 10% tez.
- Sona → Wallet points (rate admin badal sakta hai), kade rules ke saath.
- Patthar Todo: 30 sec ka game — 1 giveaway chance lagta hai. Score server dobara banata hai (seed se).
"""
import asyncio
import logging
import random
import secrets
import statistics
import time
from datetime import date, datetime, timedelta, timezone
from typing import Awaitable, Callable, Optional

IST = timezone(timedelta(hours=5, minutes=30))
log = logging.getLogger("khadaan")

CFG = {
    "on": True,
    "rocks_8h": 100,       # 8 ghante kaam (1x speed) = itne patthar
    "sona_rock": 10,       # ek patthar = itna Sona
    "gold_every": 20,      # har ~20 me 1 "sone wala" patthar
    "gold_sona": 30,
    "life_h": 8,           # patthar itne ghante baad gayab
    "free_h": 3,           # roz ka free khana — v0 (2 Jan, Asad): 8 → 3 ghante, baaki ad / kaam / dost se
    "ad_h": 3, "ad_max": 8, "ad_min_s": 20, "ad_gap_s": 40,   # v0: ad = 3 ghante (pehle 2), din me 8 (pehle 6)
    "task_h": 4, "task_max": 3,
    "friend_h": 8, "friend_pct": 10, "friend_max": 10, "friend_active_d": 3,
    "energy_cap_h": 24,
    "rate": 25,            # itne Sona = 1 Wallet point (100 pts = ₹1) — v0 (2 Jan): 50 → 25, kamai dugni
    "move_min": 5000,      # kam se kam itna Sona ek saath badlo
    "move_db_days": 3,     # us hafte itne din Daily Bonus
    "move_ads": 5,         # us hafte Khadaan me itne ad
    "team_pct": 10,        # dost ke Sona ka itna % referrer ko (sirf is mahine ke dost)
    "game_s": 30, "game_max": 200,
    "remind_max": 2,
    # v108: ✋ Haath mode — user khud patthar todta hai (auto band rehta hai, energy bachi rehti hai)
    "hand_sona": 10, "hand_gold": 30,  # ek toota patthar = itna Sona (har ~20 me 1 sone wala)
    "hand_day": 1000,      # din me haath se zyada se zyada itna Sona (clicker bhi isse aage nahi) — v0: 1500 → 1000
    "hand_rps": 0.5,       # 1 second me zyada se zyada itne patthar — v0: 2 sec me 1 (pehle 1 sec me 1)
    "hand_tps": 8,         # 1 second me zyada se zyada itne tap (insaan ki had)
    "hand_en_s": 30,       # ek patthar = itne second ka khana
    "hand_hold_s": 180,    # aakhri tap ke itne second baad apne aap Auto wapas
    "hand_hpr": [5, 4, 3, 3],   # patthar todne ke liye vaar (Lakdi / Loha / Sona / Heera kudal)
    # v0 (1 Jan 2027, Asad: "haath se jaldi paise na kama sake, thora rukes dalo"): ⚡ Taakat bar
    "tk_max": 40,          # ek saath zyada se zyada itne patthar (0 = taakat band)
    "tk_regen_s": 90,      # 1 taakat itne second me wapas (40 = 1 ghanta)
    "tk_ad_max": 3,        # din me itni baar ad dekh kar taakat full
    # v0: 💸 withdraw ka naya rule — is hafte Khadaan me itna Sona jodna zaroori (0 = band)
    "wd_rule": True,
    "wd_need": 1000,
    "wd_need2": 5000,      # v0 (2 Jan, Asad): pehle withdraw ke baad (₹20+) — is hafte Khadaan me 5000 Sona
}
# admin Mini App se kaun-si setting badal sakta hai: key → (kam se kam, zyada se zyada) / bool
EDIT = {"on": bool, "wd_rule": bool, "rate": (1, 100000), "free_h": (0, 24), "ad_h": (0, 12), "rocks_8h": (10, 2000), "move_min": (0, 10 ** 7), "move_db_days": (0, 7),
        "move_ads": (0, 50), "ad_max": (0, 20), "hand_day": (0, 100000), "hand_rps": (0.1, 3.0), "tk_max": (0, 500),
        "tk_regen_s": (5, 3600), "tk_ad_max": (0, 10), "wd_need": (0, 10 ** 6), "wd_need2": (0, 10 ** 6)}
# v0 (2 Jan, Asad: "badge aur agli khadaan bahut aasaan — 1 se 2 mahine lagne chahiye, har khadaan ka apna kamai rule"):
# gehrai 1 m / minute (1x) — roz ~10 ghante khudai = ~600 m → har agli khadaan ~1–2 mahine.
PICKS = [(0, "lakdi", "Lakdi", 0), (30000, "loha", "Loha", 10), (90000, "sona", "Sona", 20), (180000, "heera", "Heera", 35)]
ZONES = [(0, "mitti", "Mitti"), (25000, "patthar", "Patthar"), (55000, "koyla", "Koyla"), (90000, "chandi", "Chandi"),
         (130000, "sona", "Sona"), (175000, "heera", "Heera"), (225000, "lava", "Lava Gufa")]
# har khadaan ka apna niyam: (ek patthar = Sona, har kitne me 1 sone wala, sone wala = Sona)
ZRULE = {"mitti": (10, 20, 30), "patthar": (12, 18, 40), "koyla": (14, 16, 50), "chandi": (16, 14, 60),
         "sona": (18, 12, 75), "heera": (20, 10, 90), "lava": (24, 8, 120)}
BADGES = [("bronze", "Patthar khadaan tak (25,000 m)"), ("silver", "Koyla khadaan tak (55,000 m)"), ("gold", "2,00,000 Sona jama"),
          ("diamond", "Sona khadaan tak (1,30,000 m)"), ("flame", "30 din lagatar collect"), ("team", "Is mahine 10 dost")]

S: dict = {}          # init() bharta hai: db collections + bot ke hooks
_top_cache: dict = {"t": 0.0, "wk": "", "rows": []}
_fr_cache: dict = {}  # uid -> (t, (month_total, active))


# ---------------------------------------------------------------- chhote helpers
def _now() -> float:
    return time.time()


def _dt(ts: float) -> datetime:
    return datetime.fromtimestamp(ts, timezone.utc)


def day_key(ts: Optional[float] = None) -> str:
    return datetime.fromtimestamp(ts if ts is not None else _now(), IST).date().isoformat()


def month_key(ts: Optional[float] = None) -> str:
    return datetime.fromtimestamp(ts if ts is not None else _now(), IST).strftime("%Y-%m")


def month_start_utc(ts: Optional[float] = None) -> datetime:
    d = datetime.fromtimestamp(ts if ts is not None else _now(), IST)
    return datetime(d.year, d.month, 1, tzinfo=IST).astimezone(timezone.utc)


def week_key(ts: Optional[float] = None) -> str:
    """bot / site_app jaisa hi: hafta Sunday se (us Sunday ki date)."""
    d = datetime.fromtimestamp(ts if ts is not None else _now(), IST).date()
    return (d - timedelta(days=(d.weekday() + 1) % 7)).isoformat()


def _imul(a: int, b: int) -> int:
    return (a * b) & 0xFFFFFFFF


def mulberry32(seed: int):
    """JS wale mulberry32 jaisa hi (Patthar Todo ka schedule dono taraf same bane)."""
    a = seed & 0xFFFFFFFF

    def nxt() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = _imul(a ^ (a >> 15), 1 | a)
        t = ((t + _imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


def game_schedule(seed: int) -> list:
    """[(t_ms, kind)] — kind 0 = patthar (10), 1 = sone wala (20), 2 = bomb (-30). JS me bhi bilkul yahi."""
    r, out, t = mulberry32(seed), [], 600
    while t < (CFG["game_s"] * 1000 - 1000):
        k = r()
        kind = 2 if k < 0.15 else (1 if k < 0.30 else 0)
        r(); r()                      # x, y (sirf phone par jagah)
        out.append((t, kind))
        t += 420 + int(r() * 380)
    return out


def zrule(depth: float) -> tuple:
    """Is gehrai wali khadaan ka niyam: (patthar Sona, har N me 1 sone wala, sone wala Sona)."""
    z, _ = zone_of(depth)
    return ZRULE.get(z[1], (CFG["sona_rock"], CFG["gold_every"], CFG["gold_sona"]))


def rock_value(uid: int, rid: int, depth: float = 0.0) -> int:
    """Har patthar ki keemat id + jis khadaan me nikla us ke niyam se tay (server hi ginta hai)."""
    rs, every, gs = zrule(depth)
    h = (uid * 2654435761 + rid * 40503) & 0xFFFFFFFF
    return gs if h % max(2, int(every)) == 0 else rs


def zone_of(depth: float) -> tuple:
    z = ZONES[0]
    for row in ZONES:
        if depth >= row[0]:
            z = row
    nxt = next((row for row in ZONES if row[0] > depth), None)
    return z, nxt


def pick_of(depth: float) -> tuple:
    p = PICKS[0]
    for row in PICKS:
        if depth >= row[0]:
            p = row
    nxt = next((row for row in PICKS if row[0] > depth), None)
    return p, nxt


# ---------------------------------------------------------------- setup
async def init(db, users, referrals, entries, config, wallet_apply, invalidate=None, notify=None, app_uid_base=10 ** 11):
    S.update(db=db, users=users, referrals=referrals, entries=entries, config=config, wallet_apply=wallet_apply,
             invalidate=invalidate, notify=notify, app_uid_base=app_uid_base,
             col=db["khadaan"], games=db["kh_games"], ads=db["kh_ads"])
    try:
        await S["col"].create_index("old")
        await S["col"].create_index("eend")
        await S["col"].create_index([("wk", 1), ("wsona", -1)])
        await S["games"].create_index("at", expireAfterSeconds=2 * 86400)
        await S["ads"].create_index("at", expireAfterSeconds=86400)
    except Exception:
        log.exception("khadaan index")
    await load_cfg()


async def load_cfg() -> None:
    try:
        d = await S["config"].find_one({"_id": "khadaan_cfg"}) or {}
        if not d.get("v0b"):        # v0 (2 Jan): purana rate 50 pada ho to naya 25 (admin ne khud badla ho to wahi rehta hai)
            upd = {"v0b": True}
            if int(d.get("rate") or 50) == 50:
                upd["rate"] = 25
                d["rate"] = 25
            await S["config"].update_one({"_id": "khadaan_cfg"}, {"$set": upd}, upsert=True)
        for k in EDIT:
            if k in d:
                CFG[k] = d[k]
    except Exception:
        log.exception("khadaan cfg")


async def save_cfg(**kw) -> dict:
    for k, v in kw.items():
        if k in CFG:
            CFG[k] = v
    S["gen"] = S.get("gen", 0) + 1          # rate / on-off badla → purane jawab turant bekaar
    await S["config"].update_one({"_id": "khadaan_cfg"}, {"$set": kw}, upsert=True)
    return dict(CFG)


def _inv(uid: int) -> None:
    f = S.get("invalidate")
    if f:
        try:
            f(uid)
        except Exception:
            pass


# ---------------------------------------------------------------- dost (is mahine)
async def friends(uid: int) -> tuple:
    """(is mahine ke pakke dost, unme se active) — 5 min cache."""
    c = _fr_cache.get(uid)
    now = _now()
    if c and now - c[0] < 300:
        return c[1]
    ids = [d["_id"] async for d in S["referrals"].find(
        {"ref": uid, "status": "credited", "credited_at": {"$gte": month_start_utc()}}, {"_id": 1}).limit(60)]
    act = 0
    if ids:
        act = await S["users"].count_documents(
            {"_id": {"$in": ids}, "last_seen": {"$gte": _dt(now - CFG["friend_active_d"] * 86400)}})
    res = (len(ids), act)
    _fr_cache[uid] = (now, res)
    if len(_fr_cache) > 5000:
        for k in list(_fr_cache)[:2000]:
            _fr_cache.pop(k, None)
    return res


def speed_of(depth: float, active_friends: int) -> float:
    p, _ = pick_of(depth)
    return 1.0 + p[3] / 100 + CFG["friend_pct"] * min(active_friends, CFG["friend_max"]) / 100


# ---------------------------------------------------------------- doc: banao / roll / settle
async def _get(uid: int) -> dict:
    d = await S["col"].find_one({"_id": uid})
    if d:
        return d
    u = await S["users"].find_one({"_id": uid}, {"task_n": 1}) or {}
    now = _now()
    d = {"_id": uid, "v": 0, "on": False, "ws": now, "en": 0.0, "depth": 0.0, "nid": 1, "rk": [], "acc": 0.0,
         "sona": 0, "tot": 0, "lost": 0, "day": "", "free": False, "ads": 0, "tasks": 0, "task_seen": int(u.get("task_n") or 0),
         "mon": month_key(now), "fr_used": 0, "wk": week_key(now), "wsona": 0, "wads": 0, "streak": 0, "sday": "", "best": 0,
         "mvday": "", "moved": 0, "mv_n": 0, "last_clk": 0.0, "old": None, "eend": None, "rem": {}, "games": 0,
         "created": _dt(now)}
    try:
        await S["col"].insert_one(d)
    except Exception:
        d = await S["col"].find_one({"_id": uid}) or d
    return d


def _roll(d: dict, now: float) -> None:
    """Din / hafta / mahina badle to gintiyan nayi."""
    dk, wk, mk = day_key(now), week_key(now), month_key(now)
    if d.get("day") != dk:
        d.update(day=dk, free=False, ads=0, tasks=0, games=0, tka=0)
    if d.get("wk") != wk:
        d.update(wk=wk, wsona=0, wads=0)
    if d.get("mon") != mk:
        d.update(mon=mk, fr_used=0)


def _settle(d: dict, now: float, speed: float) -> None:
    """ws se ab tak ki khudai: naye patthar, gehrai, khana kam. Purane patthar gayab."""
    ws = float(d.get("ws") or now)
    if now < ws:
        ws = now
    hu = float(d.get("hu") or 0)        # v108: Haath mode chalu tha to us waqt auto khudai band (khana bhi kharch nahi)
    if hu > ws:
        ws = min(now, hu)
    en = float(d.get("en") or 0)
    if d.get("on") and en > 0 and now > ws:
        dt = min(now - ws, en)
        per_s = CFG["rocks_8h"] / (8 * 3600) * speed
        acc = float(d.get("acc") or 0) + dt * per_s
        n = int(acc)
        acc -= n
        depth0 = float(d.get("depth") or 0)
        mps = speed / 60.0                     # 1 m / minute (1x)
        rk = list(d.get("rk") or [])
        nid = int(d.get("nid") or 1)
        for i in range(n):
            frac = (i + 1) / (n + 1)
            born = ws + dt * frac
            rk.append([nid, int(born), int((depth0 + mps * dt * frac) * 10)])
            nid += 1
        d.update(rk=rk, nid=nid, acc=acc, depth=depth0 + mps * dt, en=en - dt)
    d["ws"] = now
    life = CFG["life_h"] * 3600
    rk = d.get("rk") or []
    keep = [r for r in rk if r[1] >= now - life]
    if len(keep) > 400:
        keep = keep[-400:]
    if len(keep) != len(rk):
        d["lost"] = int(d.get("lost") or 0) + (len(rk) - len(keep))
    d["rk"] = keep
    d["old"] = _dt(keep[0][1]) if keep else None
    d["eend"] = _dt(now + float(d.get("en") or 0)) if (d.get("on") and float(d.get("en") or 0) > 0) else None


_FIELDS = ("on", "ws", "en", "depth", "nid", "rk", "acc", "sona", "tot", "lost", "day", "free", "ads", "tasks", "task_seen",
           "mon", "fr_used", "wk", "wsona", "wads", "streak", "sday", "best", "mvday", "moved", "mv_n", "last_clk", "old",
           "eend", "rem", "games", "hand", "hu", "ht", "hc", "hday", "hdsona", "hbot", "tk", "tkt", "tka")


def tk_on() -> bool:
    return int(CFG.get("tk_max") or 0) > 0


def tk_now(d: dict, now: float) -> float:
    """⚡ Abhi kitni taakat (har tk_regen_s second me 1 wapas, tk_max tak)."""
    mx = float(CFG.get("tk_max") or 0)
    if mx <= 0:
        return 0.0
    tk = d.get("tk")
    if tk is None:
        return mx
    rg = max(5.0, float(CFG.get("tk_regen_s") or 90))
    return max(0.0, min(mx, float(tk) + max(0.0, now - float(d.get("tkt") or now)) / rg))


async def _mutate(uid: int, fn) -> dict:
    """Optimistic lock: doc padho → fn(doc, now, speed) badle → v same ho tabhi likho (3 baar koshish)."""
    _forget(uid)
    for _ in range(4):
        d = await _get(uid)
        now = _now()
        _total, act = await friends(uid)
        speed = speed_of(float(d.get("depth") or 0), act)
        _roll(d, now)
        _settle(d, now, speed)
        res = await fn(d, now, speed)
        v = int(d.get("v") or 0)
        r = await S["col"].update_one({"_id": uid, "v": v}, {"$set": {k: d.get(k) for k in _FIELDS}, "$inc": {"v": 1}})
        if r.modified_count == 1 or r.matched_count == 1:
            return res if isinstance(res, dict) else {}
        await asyncio.sleep(0.05 + random.random() * 0.1)
    return {"status": "busy"}


# ---------------------------------------------------------------- state (Mini App ko sab kuch)
async def _user_ok(uid: int) -> tuple:
    u = await S["users"].find_one({"_id": uid}, {"verified": 1, "banned": 1, "wk": 1, "task_n": 1, "bonus_tickets": 1,
                                                  "name": 1}) or {}
    if not u:
        return None, "unregistered"
    if u.get("banned"):
        return u, "banned"
    if not u.get("verified"):
        return u, "unverified"
    return u, None


async def _chances(uid: int, u: dict) -> int:
    n = int(u.get("bonus_tickets") or 0)
    try:
        e = await S["entries"].find_one({"_id": uid}, {"tickets": 1})
        if e:
            n += max(0, int(e.get("tickets") or 1) - 1)
    except Exception:
        pass
    return n


def _view(d: dict, u: dict, now: float, speed: float, fr: tuple, chances: int) -> dict:
    depth = float(d.get("depth") or 0)
    z, zn = zone_of(depth)
    p, pn = pick_of(depth)
    en = float(d.get("en") or 0)
    tot_fr, act_fr = fr
    wk = (u or {}).get("wk") or {}
    db_days = int(wk.get("n") or 0) if wk.get("k") == week_key(now) else 0
    task_tok = max(0, min(CFG["task_max"] - int(d.get("tasks") or 0), int((u or {}).get("task_n") or 0) - int(d.get("task_seen") or 0)))
    sona = int(d.get("sona") or 0)
    rules = [
        {"k": "verify", "ok": bool((u or {}).get("verified")), "t": "Account verified"},
        {"k": "daily", "ok": db_days >= CFG["move_db_days"], "t": f"Is hafte {CFG['move_db_days']} din Daily Bonus",
         "have": min(db_days, CFG["move_db_days"]), "need": CFG["move_db_days"]},
        {"k": "ads", "ok": int(d.get("wads") or 0) >= CFG["move_ads"], "t": f"Is hafte Khadaan me {CFG['move_ads']} ad",
         "have": min(int(d.get("wads") or 0), CFG["move_ads"]), "need": CFG["move_ads"]},
        {"k": "min", "ok": sona >= CFG["move_min"], "t": f"Kam se kam {CFG['move_min']:,} Sona", "have": min(sona, CFG["move_min"]),
         "need": CFG["move_min"]},
        {"k": "today", "ok": d.get("mvday") != day_key(now), "t": "Din me 1 baar"},
    ]
    best = max(int(d.get("best") or 0), int(d.get("streak") or 0))
    badges = []
    for key, label in BADGES:
        ok = {"bronze": depth >= ZONES[1][0], "silver": depth >= ZONES[2][0], "gold": int(d.get("tot") or 0) >= 200000,
              "diamond": depth >= ZONES[4][0], "flame": best >= 30, "team": tot_fr >= 10}[key]
        badges.append({"k": key, "t": label, "ok": ok})
    rocks = []
    for r in (d.get("rk") or []):
        rd = (r[2] if len(r) > 2 else 0) / 10
        v = rock_value(d["_id"], r[0], rd)
        rocks.append([r[0], r[1], r[2], 1 if v > zrule(rd)[0] else 0, v])
    zr = zrule(depth)
    dk = day_key(now)
    hc = int(d.get("hc") or 0)
    hand_on = bool(d.get("hand")) and float(d.get("hu") or 0) > now
    return {
        "status": "ok", "now": now, "on": bool(d.get("on")), "working": bool(d.get("on")) and en > 0, "en": int(en),
        "en_cap": CFG["energy_cap_h"] * 3600, "depth": round(depth, 1), "zone": {"k": z[1], "t": z[2], "at": z[0], "rule": {"rock": zr[0], "every": zr[1], "gold": zr[2]}},
        "next_zone": {"k": zn[1], "t": zn[2], "at": zn[0]} if zn else None,
        "pick": {"k": p[1], "t": p[2], "pct": p[3]}, "next_pick": {"k": pn[1], "t": pn[2], "at": pn[0], "pct": pn[3]} if pn else None,
        "speed": round(speed, 2), "per_h": round(CFG["rocks_8h"] / 8 * speed, 1),
        "rocks": rocks, "life_s": CFG["life_h"] * 3600, "rock_sona": zr[0], "gold_sona": zr[2],
        "sona": sona, "tot": int(d.get("tot") or 0), "lost": int(d.get("lost") or 0),
        "rate": CFG["rate"], "pts_preview": sona // max(1, int(CFG["rate"])),
        "move": {"ok": all(r["ok"] for r in rules), "rules": rules, "min": CFG["move_min"]},
        "food": {"free": not d.get("free"), "free_h": CFG["free_h"],
                 "ads_left": max(0, CFG["ad_max"] - int(d.get("ads") or 0)), "ad_h": CFG["ad_h"],
                 "task": task_tok, "task_h": CFG["task_h"],
                 "friend": max(0, tot_fr - int(d.get("fr_used") or 0)), "friend_h": CFG["friend_h"]},
        "friends": {"month": tot_fr, "active": act_fr, "pct": CFG["friend_pct"], "max": CFG["friend_max"], "team_pct": CFG["team_pct"]},
        "helpers": min(act_fr, 5), "streak": int(d.get("streak") or 0), "best": best, "badges": badges,
        "wk_sona": int(d.get("wsona") or 0), "wk_ads": int(d.get("wads") or 0),
        "chances": chances, "game_s": CFG["game_s"], "game_max": CFG["game_max"], "moved": int(d.get("moved") or 0),
        "hand": hand_on, "hand_pref": bool(d.get("hand")), "hc": hc, "hand_day": CFG["hand_day"],
        "hand_used": int(d.get("hdsona") or 0) if d.get("hday") == dk else 0, "hand_hpr": _hpr(depth),
        "hand_sona": _hand_v(depth)[0], "hand_gold_v": _hand_v(depth)[1], "hand_tps": CFG["hand_tps"],
        "hand_gold": [i for i in range(60) if _hand_gold(d["_id"], hc + i, zr[1])], "hand_bot": d.get("hbot") == dk,
        "tk_on": tk_on(), "tk": round(tk_now(d, now), 2), "tk_max": int(CFG.get("tk_max") or 0), "tk_regen_s": int(CFG.get("tk_regen_s") or 90),
        "tk_ads_left": max(0, int(CFG.get("tk_ad_max") or 0) - (int(d.get("tka") or 0) if d.get("day") == dk else 0)),
        "wd": {"on": bool(CFG.get("wd_rule")) and int(CFG.get("wd_need") or 0) > 0, "need": int(CFG.get("wd_need") or 0),
               "have": int(d.get("wsona") or 0) if d.get("wk") == week_key(now) else 0},
    }


def _hand_v(depth: float) -> tuple:
    """✋ Haath se toda patthar: is khadaan ke niyam se (Mitti me pehle jaisa 10 / 30)."""
    rs, _e, gs = zrule(depth)
    return int(round(CFG["hand_sona"] * rs / 10)), int(round(CFG["hand_gold"] * gs / 30))


def _hpr(depth: float) -> int:
    p, _ = pick_of(depth)
    i = next((k for k, row in enumerate(PICKS) if row[1] == p[1]), 0)
    arr = CFG.get("hand_hpr") or [5, 4, 3, 3]
    return int(arr[min(i, len(arr) - 1)])


def _hand_gold(uid: int, idx: int, every: int = 0) -> bool:
    """Haath se toda k-va patthar sone wala hai ya nahi — server aur phone dono ek hi formula (pehle se tay)."""
    h = (int(uid) * 2654435761 + (int(idx) + 5_000_000) * 40503) & 0xFFFFFFFF
    return h % max(2, int(every or CFG["gold_every"])) == 0


_MEMO: dict = {}


async def state_cached(uid: int) -> dict:
    """v107: Mini App ka /api/kh/state — 4 sec ke andar dobara aaye (double tap / jaldi khola-band kiya) to wahi jawab, DB par dobara kaam nahi."""
    now = time.monotonic()
    hit = _MEMO.get(uid)
    if hit and now - hit[0] < 4 and hit[2] == S.get("gen", 0):
        return dict(hit[1], now=_now())
    r = await state(uid)
    if len(_MEMO) > 5000:
        for k in [k for k, v in _MEMO.items() if now - v[0] > 10]:
            _MEMO.pop(k, None)
    if isinstance(r, dict) and r.get("status") == "ok":
        _MEMO[uid] = (now, r, S.get("gen", 0))
    return r


def _forget(uid: int) -> None:
    _MEMO.pop(uid, None)


async def state(uid: int) -> dict:
    _forget(uid)
    if not CFG["on"]:
        return {"status": "off"}
    u, err = await _user_ok(uid)
    if err and err != "unverified":
        return {"status": err}

    async def fn(d, now, speed):
        return None
    await _mutate(uid, fn)
    d = await _get(uid)
    fr = await friends(uid)
    speed = speed_of(float(d.get("depth") or 0), fr[1])
    out = _view(d, u, _now(), speed, fr, await _chances(uid, u or {}))
    if err:
        out["unverified"] = True
    return out


async def mini(uid: int) -> Optional[dict]:
    """Home / icon ke liye chhota sa haal (ek find_one, kuch likhna nahi)."""
    if not CFG["on"]:
        return None
    d = await S["col"].find_one({"_id": uid}, {"on": 1, "en": 1, "ws": 1, "rk": 1, "sona": 1, "old": 1})
    if not d:
        return {"new": True}
    now = _now()
    en = max(0.0, float(d.get("en") or 0) - (max(0.0, now - float(d.get("ws") or now)) if d.get("on") else 0))
    life = CFG["life_h"] * 3600
    rk = [r for r in (d.get("rk") or []) if r[1] >= now - life]
    return {"on": bool(d.get("on")), "working": bool(d.get("on")) and en > 0, "en": int(en), "n": len(rk),
            "old": (rk[0][1] + life) if rk else None, "sona": int(d.get("sona") or 0)}


# ---------------------------------------------------------------- start / stop / khana
async def start(uid: int, on: bool) -> dict:
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}

    async def fn(d, now, speed):
        d["on"] = bool(on)
        _settle(d, now, speed)
        return {"status": "ok", "hungry": bool(on) and float(d.get("en") or 0) <= 0}
    r = await _mutate(uid, fn)
    if r.get("status") != "ok":
        return r
    st = await state(uid)
    st["hungry"] = r.get("hungry")
    return st


async def mode(uid: int, hand: bool) -> dict:
    """v108: ⚙ Auto ya ✋ Haath. Haath = auto khudai ruk jaati hai jab tak user tap karta rahe (3 min baad apne aap Auto)."""
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}

    async def fn(d, now, speed):
        d["hand"] = bool(hand)
        if hand:
            d["hu"] = now + CFG["hand_hold_s"]
            d["ht"] = now
        else:
            d["hu"] = min(float(d.get("hu") or 0), now)
        return {"status": "ok"}
    r = await _mutate(uid, fn)
    if r.get("status") != "ok":
        return r
    return await state(uid)


def _streak_touch(d: dict, now: float) -> None:
    dk = day_key(now)
    if d.get("sday") != dk:
        yest = (date.fromisoformat(dk) - timedelta(days=1)).isoformat()
        d["streak"] = int(d.get("streak") or 0) + 1 if d.get("sday") == yest else 1
        d["sday"] = dk
        d["best"] = max(int(d.get("best") or 0), d["streak"])


async def hand(uid: int, n: int, hits: int, ms: int, miss: int, sd: float) -> dict:
    """v108: haath se tode patthar (phone 8 sec me ek baar bhejta hai). Clicker rok: time se zyada tap nahi,
    1 sec me 1 patthar, din ki had, aur machine jaisa ek-dum barabar gap = us din haath bonus band."""
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    n, hits, miss = max(0, int(n or 0)), max(0, int(hits or 0)), max(0, int(miss or 0))

    async def fn(d, now, speed):
        dk = day_key(now)
        if d.get("hday") != dk:
            d.update(hday=dk, hdsona=0)
        if not d.get("hand"):
            return {"status": "auto"}
        d["hu"] = now + CFG["hand_hold_s"]
        if d.get("hbot") == dk:
            return {"status": "bot"}
        if not d.get("on") or float(d.get("en") or 0) <= 0:
            return {"status": "hungry"}
        if hits >= 24 and sd is not None and 0 <= float(sd) < 8:
            d["hbot"] = dk
            return {"status": "bot"}
        last = float(d.get("ht") or (now - 10))
        dt = max(0.0, min(120.0, now - last))
        hits_ok = min(hits, int(dt * CFG["hand_tps"] + 12))
        hpr = _hpr(float(d.get("depth") or 0))
        n_ok = max(0, min(n, hits_ok // max(1, hpr), int(dt * CFG["hand_rps"] + 2)))
        tk = tk_now(d, now)
        if tk_on():
            if n_ok > 0 and int(tk) <= 0:
                d["ht"] = now
                return {"status": "tired", "got": 0, "n": 0}
            n_ok = min(n_ok, int(tk))
        left = max(0, CFG["hand_day"] - int(d.get("hdsona") or 0))
        idx, got, gold, k = int(d.get("hc") or 0), 0, 0, 0
        dep0 = float(d.get("depth") or 0)
        hv, every = _hand_v(dep0), zrule(dep0)[1]
        for _ in range(n_ok):
            g = _hand_gold(uid, idx, every)
            v = hv[1] if g else hv[0]
            if got + v > left:
                break
            got += v
            gold += 1 if g else 0
            idx += 1
            k += 1
        d["ht"] = now
        if k:
            d["hc"] = idx
            d["hdsona"] = int(d.get("hdsona") or 0) + got
            d["sona"] = int(d.get("sona") or 0) + got
            d["tot"] = int(d.get("tot") or 0) + got
            d["wsona"] = int(d.get("wsona") or 0) + got
            d["depth"] = float(d.get("depth") or 0) + 2.0 * speed * k
            d["en"] = max(0.0, float(d.get("en") or 0) - CFG["hand_en_s"] * k)
            if tk_on():
                d["tk"], d["tkt"] = max(0.0, tk - k), now
            _streak_touch(d, now)
        return {"status": "ok", "got": got, "n": k, "gold": gold, "cap": left - got <= 0}
    r = await _mutate(uid, fn)
    if r.get("status") == "ok" and r.get("got"):
        asyncio.ensure_future(_team_share(uid, int(r["got"])))
    st = await state(uid)
    st.update({k: v for k, v in r.items() if k != "status"})
    st["hstatus"] = r.get("status", "error")
    return st


async def feed(uid: int, kind: str, nonce: str = "") -> dict:
    """kind: free / task / friend / ad (ad = nonce chahiye) / tk (v0: ad se ⚡ taakat full)."""
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    if kind in ("ad", "tk"):
        ok = await _ad_take(uid, nonce)
        if ok != "ok":
            return {"status": ok}
    tot_fr, _act = await friends(uid)
    task_n = int((u or {}).get("task_n") or 0)
    cap = CFG["energy_cap_h"] * 3600

    async def fn(d, now, speed):
        en = float(d.get("en") or 0)
        if kind == "tk":
            if not tk_on():
                return {"status": "bad"}
            if int(d.get("tka") or 0) >= int(CFG.get("tk_ad_max") or 0):
                return {"status": "limit"}
            d["tka"] = int(d.get("tka") or 0) + 1
            d["wads"] = int(d.get("wads") or 0) + 1
            d["tk"], d["tkt"] = float(CFG["tk_max"]), now
            return {"status": "ok", "add_h": 0, "kind": "tk"}
        if en >= cap - 60:
            return {"status": "full"}
        if kind == "free":
            if d.get("free"):
                return {"status": "used"}
            d["free"], add = True, CFG["free_h"]
        elif kind == "task":
            tok = min(CFG["task_max"] - int(d.get("tasks") or 0), task_n - int(d.get("task_seen") or 0))
            if tok <= 0:
                return {"status": "no_task"}
            d["tasks"] = int(d.get("tasks") or 0) + 1
            d["task_seen"] = int(d.get("task_seen") or 0) + 1
            add = CFG["task_h"]
        elif kind == "friend":
            if tot_fr - int(d.get("fr_used") or 0) <= 0:
                return {"status": "no_friend"}
            d["fr_used"] = int(d.get("fr_used") or 0) + 1
            add = CFG["friend_h"]
        elif kind == "ad":
            if int(d.get("ads") or 0) >= CFG["ad_max"]:
                return {"status": "limit"}
            d["ads"] = int(d.get("ads") or 0) + 1
            d["wads"] = int(d.get("wads") or 0) + 1
            add = CFG["ad_h"]
        else:
            return {"status": "bad"}
        d["en"] = min(cap, en + add * 3600)
        _settle(d, now, speed)
        return {"status": "ok", "add_h": add, "kind": kind}
    r = await _mutate(uid, fn)
    if r.get("status") != "ok":
        return r
    st = await state(uid)
    st.update(fed=r.get("kind"), add_h=r.get("add_h"))
    return st


# ---------------------------------------------------------------- ad (khana ke liye) — nonce + kam se kam dekhne ka time
async def ad_start(uid: int, why: str = "food") -> dict:
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    d = await _get(uid)
    _roll(d, _now())
    if why == "tk":
        if not tk_on():
            return {"status": "bad"}
        if int(d.get("tka") or 0) >= int(CFG.get("tk_ad_max") or 0):
            return {"status": "limit", "max": int(CFG.get("tk_ad_max") or 0)}
        if tk_now(d, _now()) >= float(CFG["tk_max"]) - 0.5:
            return {"status": "tk_full"}
    elif int(d.get("ads") or 0) >= CFG["ad_max"]:
        return {"status": "limit", "max": CFG["ad_max"]}
    elif float(d.get("en") or 0) >= CFG["energy_cap_h"] * 3600 - 60:
        return {"status": "full"}
    last = await S["ads"].find_one({"uid": uid, "done": True}, {"t": 1}, sort=[("t", -1)])
    if last and _now() - float(last.get("t") or 0) < CFG["ad_gap_s"]:
        return {"status": "wait", "wait": int(CFG["ad_gap_s"] - (_now() - float(last["t"])))}
    nonce = secrets.token_urlsafe(16)
    await S["ads"].insert_one({"_id": nonce, "uid": uid, "t0": _now(), "done": False, "at": _dt(_now())})
    return {"status": "ok", "nonce": nonce, "min": CFG["ad_min_s"]}


async def _ad_take(uid: int, nonce: str) -> str:
    if not nonce:
        return "expired"
    doc = await S["ads"].find_one({"_id": str(nonce)[:40]})
    if not doc or int(doc.get("uid") or 0) != uid or doc.get("done"):
        return "expired"
    if _now() - float(doc.get("t0") or 0) < CFG["ad_min_s"]:
        return "early"
    r = await S["ads"].update_one({"_id": doc["_id"], "done": False}, {"$set": {"done": True, "t": _now()}})
    return "ok" if r.modified_count == 1 else "expired"


# ---------------------------------------------------------------- collect (patthar par tap)
async def collect(uid: int, ids: list) -> dict:
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    try:
        want = [int(x) for x in (ids or [])][:60]
    except (TypeError, ValueError):
        return {"status": "bad"}
    if not want:
        return {"status": "bad"}

    async def fn(d, now, speed):
        last = float(d.get("last_clk") or 0)
        allow = int(12 * max(0.0, now - last) + 12)        # insaan se tez nahi (clicker rok)
        have = {r[0]: r for r in (d.get("rk") or [])}
        got_ids, sona = [], 0
        for rid in want:
            if rid in have and rid not in got_ids and len(got_ids) < allow:
                got_ids.append(rid)
                sona += rock_value(uid, rid, (have[rid][2] if len(have[rid]) > 2 else 0) / 10)
        if not got_ids:
            return {"status": "none"}
        gs = set(got_ids)
        d["rk"] = [r for r in d["rk"] if r[0] not in gs]
        d["sona"] = int(d.get("sona") or 0) + sona
        d["tot"] = int(d.get("tot") or 0) + sona
        d["wsona"] = int(d.get("wsona") or 0) + sona
        d["last_clk"] = now
        dk = day_key(now)
        if d.get("sday") != dk:
            yest = (date.fromisoformat(dk) - timedelta(days=1)).isoformat()
            d["streak"] = int(d.get("streak") or 0) + 1 if d.get("sday") == yest else 1
            d["sday"] = dk
            d["best"] = max(int(d.get("best") or 0), d["streak"])
        _settle(d, now, speed)
        return {"status": "ok", "ids": got_ids, "got": sona}
    r = await _mutate(uid, fn)
    if r.get("status") == "ok" and r.get("got"):
        asyncio.ensure_future(_team_share(uid, int(r["got"])))
    if r.get("status") == "ok":
        d = await S["col"].find_one({"_id": uid}, {"sona": 1, "tot": 1, "wsona": 1, "streak": 1})
        r.update(sona=int(d.get("sona") or 0), tot=int(d.get("tot") or 0), wk_sona=int(d.get("wsona") or 0),
                 streak=int(d.get("streak") or 0))
    return r


async def _team_share(uid: int, got: int) -> None:
    """Dost ne Sona collect kiya → bulane wale ko 10% (sirf is mahine ke pakke dost). Dost ka kuch nahi katta."""
    try:
        ref = await S["referrals"].find_one({"_id": uid, "status": "credited", "credited_at": {"$gte": month_start_utc()}},
                                            {"ref": 1})
        if not ref or not ref.get("ref"):
            return
        share = got * CFG["team_pct"] // 100
        if share <= 0:
            return
        rid = int(ref["ref"])
        await _get(rid)
        await S["col"].update_one({"_id": rid}, {"$inc": {"sona": share, "tot": share, "team": share, "v": 1}})
    except Exception:
        log.exception("team share")


# ---------------------------------------------------------------- Sona → Wallet
async def move(uid: int) -> dict:
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    st = await state(uid)
    if st.get("status") != "ok":
        return st
    if not st["move"]["ok"]:
        return {"status": "rules", "rules": st["move"]["rules"]}
    rate = max(1, int(CFG["rate"]))

    async def fn(d, now, speed):
        sona = int(d.get("sona") or 0)
        if d.get("mvday") == day_key(now):
            return {"status": "today"}
        if sona < CFG["move_min"]:
            return {"status": "low"}
        pts = sona // rate
        if pts <= 0:
            return {"status": "low"}
        use = pts * rate
        d["sona"] = sona - use
        d["mvday"] = day_key(now)
        d["mv_n"] = int(d.get("mv_n") or 0) + 1
        d["moved"] = int(d.get("moved") or 0) + pts
        return {"status": "ok", "pts": pts, "used": use, "n": d["mv_n"]}
    r = await _mutate(uid, fn)
    if r.get("status") != "ok":
        return r
    res = await S["wallet_apply"](uid, r["pts"], "khadaan", ref=f"{uid}:{r['n']}",
                                  note=f"⛏ Khadaan: {r['used']:,} Sona", earned_delta=r["pts"])
    if not res.get("ok") and res.get("reason") != "dup":     # wallet nahi bana → Sona wapas
        await S["col"].update_one({"_id": uid}, {"$inc": {"sona": r["used"], "moved": -r["pts"], "v": 1}, "$set": {"mvday": ""}})
        return {"status": "error"}
    _inv(uid)
    out = await state(uid)
    out.update(moved_pts=r["pts"], used=r["used"], balance_p=res.get("balance_p"))
    return out


# ---------------------------------------------------------------- Patthar Todo (1 giveaway chance)
async def game_start(uid: int) -> dict:
    u, err = await _user_ok(uid)
    if err:
        return {"status": err}
    took = await S["users"].find_one_and_update({"_id": uid, "bonus_tickets": {"$gt": 0}}, {"$inc": {"bonus_tickets": -1}})
    src = "bonus"
    if not took:
        took = await S["entries"].find_one_and_update({"_id": uid, "tickets": {"$gt": 1}}, {"$inc": {"tickets": -1}})
        src = "entry"
    if not took:
        return {"status": "no_chance"}
    gid = secrets.token_urlsafe(12)
    seed = random.randint(1, 2 ** 31 - 1)
    await S["games"].insert_one({"_id": gid, "uid": uid, "t0": _now(), "seed": seed, "done": False, "src": src, "at": _dt(_now())})
    _inv(uid)
    return {"status": "ok", "gid": gid, "seed": seed, "dur": CFG["game_s"], "max": CFG["game_max"]}


def judge(seed: int, hits: list) -> tuple:
    """(score, reason). hits = [[spawn_index, t_ms], ...]. Schedule seed se dobara banta hai."""
    sched = game_schedule(seed)
    seen, times, score = set(), [], 0
    for h in hits[:400]:
        try:
            idx, t = int(h[0]), int(h[1])
        except (TypeError, ValueError, IndexError):
            return 0, "bad"
        if idx in seen or idx < 0 or idx >= len(sched):
            continue
        st, kind = sched[idx]
        if not (st - 50 <= t <= st + 1650):
            continue
        seen.add(idx)
        times.append(t)
        score += {0: 10, 1: 20, 2: -30}[kind]
    times.sort()
    j = 0
    for i, t in enumerate(times):            # kisi bhi 1 second me 12 se zyada tap = clicker
        while times[j] < t - 1000:
            j += 1
        if i - j + 1 > 12:
            return 0, "fast"
    if len(times) >= 20:
        gaps = [b - a for a, b in zip(times, times[1:]) if b > a]
        if len(gaps) >= 15:
            m = statistics.mean(gaps)
            if m > 0 and statistics.pstdev(gaps) / m < 0.12:     # machine jaisa ek-saa tap
                return 0, "robot"
    return max(0, min(CFG["game_max"], score)), "ok"


async def game_end(uid: int, gid: str, hits: list) -> dict:
    g = await S["games"].find_one({"_id": str(gid)[:40]})
    if not g or int(g.get("uid") or 0) != uid:
        return {"status": "expired"}
    el = _now() - float(g.get("t0") or 0)
    if el < CFG["game_s"] - 3:
        return {"status": "early"}
    r0 = await S["games"].update_one({"_id": g["_id"], "done": False}, {"$set": {"done": True}})
    if r0.modified_count != 1:
        return {"status": "done"}
    if el > 600:
        return {"status": "expired"}
    score, why = judge(int(g["seed"]), hits if isinstance(hits, list) else [])
    await S["games"].update_one({"_id": g["_id"]}, {"$set": {"score": score, "why": why}})
    if score > 0:
        async def fn(d, now, speed):
            d["sona"] = int(d.get("sona") or 0) + score
            d["tot"] = int(d.get("tot") or 0) + score
            d["wsona"] = int(d.get("wsona") or 0) + score
            d["games"] = int(d.get("games") or 0) + 1
            return {"status": "ok"}
        await _mutate(uid, fn)
    d = await S["col"].find_one({"_id": uid}, {"sona": 1})
    return {"status": "ok", "score": score, "why": why, "sona": int((d or {}).get("sona") or 0)}


# ---------------------------------------------------------------- hafte ke Top 10
async def top(uid: int) -> dict:
    wk = week_key()
    now = _now()
    if _top_cache["wk"] != wk or now - _top_cache["t"] > 60:
        rows = [d async for d in S["col"].find({"wk": wk, "wsona": {"$gt": 0}}, {"wsona": 1}).sort("wsona", -1).limit(10)]
        names = {}
        if rows:
            async for u in S["users"].find({"_id": {"$in": [r["_id"] for r in rows]}}, {"name": 1}):
                names[u["_id"]] = (u.get("name") or "User")[:24]
        _top_cache.update(t=now, wk=wk, rows=[{"uid": r["_id"], "name": names.get(r["_id"], "User"), "sona": int(r["wsona"])}
                                              for r in rows])
    rows = [dict(r, me=(r["uid"] == uid)) for r in _top_cache["rows"]]
    for r in rows:
        r.pop("uid", None)
    d = await S["col"].find_one({"_id": uid}, {"wsona": 1, "wk": 1}) or {}
    return {"status": "ok", "rows": rows, "me": int(d.get("wsona") or 0) if d.get("wk") == wk else 0}


# ---------------------------------------------------------------- yaad dilao (bot DM) — patthar gayab hone wale / gudda bhookha
async def remind_once() -> int:
    notify = S.get("notify")
    if not notify or not CFG["on"]:
        return 0
    now = _now()
    sent = 0
    dk = day_key(now)
    life = CFG["life_h"] * 3600
    qs = [
        ("old", {"old": {"$lt": _dt(now - life + 2 * 3600), "$gt": _dt(now - life + 600)}},
         "⛏ <b>Aapke patthar 2 ghante me gayab ho jayenge!</b>\nGufa me jaakar tap karo — Sona collect karo 🪙"),
        ("hun", {"on": True, "eend": {"$lt": _dt(now), "$gt": _dt(now - 6 * 3600)}},
         "😴 <b>Aapka gudda bhookha hai</b> — khudai ruk gayi.\n🍌 Khana khilao, wo phir kaam par lag jayega!"),
    ]
    for kind, q, text in qs:
        q = dict(q)
        q["_id"] = {"$lt": S.get("app_uid_base") or 10 ** 11}
        async for d in S["col"].find(q, {"rem": 1, "old": 1, "eend": 1}).limit(80):
            rem = d.get("rem") or {}
            if rem.get("d") == dk and int(rem.get("n") or 0) >= CFG["remind_max"]:
                continue
            key = f"{kind}:{d.get('old') if kind == 'old' else d.get('eend')}"
            if rem.get("k") == key:
                continue
            n = (int(rem.get("n") or 0) + 1) if rem.get("d") == dk else 1
            r = await S["col"].update_one({"_id": d["_id"], "rem.k": {"$ne": key}},
                                          {"$set": {"rem": {"d": dk, "n": n, "k": key}}, "$inc": {"v": 1}})
            if r.modified_count != 1:
                continue
            try:
                await notify(int(d["_id"]), text)
                sent += 1
            except Exception:
                log.exception("khadaan remind")
    return sent


async def remind_loop() -> None:
    while True:
        await asyncio.sleep(600)
        try:
            h = datetime.now(IST).hour
            if 9 <= h < 22:
                n = await remind_once()
                if n:
                    log.info("khadaan reminders: %s", n)
        except Exception:
            log.exception("khadaan remind loop")


# ---------------------------------------------------------------- admin
async def admin_stats() -> dict:
    col = S["col"]
    n = await col.count_documents({})
    on = await col.count_documents({"on": True})
    wk = week_key()
    cur = await col.aggregate([{"$group": {"_id": None, "sona": {"$sum": "$sona"}, "tot": {"$sum": "$tot"},
                                           "moved": {"$sum": "$moved"}}}])
    agg = [d async for d in cur]
    a = agg[0] if agg else {}
    wkn = await col.count_documents({"wk": wk, "wsona": {"$gt": 0}})
    return {"users": n, "working": on, "week_active": wkn, "sona_now": int(a.get("sona") or 0), "sona_total": int(a.get("tot") or 0),
            "pts_moved": int(a.get("moved") or 0), "cfg": dict(CFG)}


def admin_cfg() -> dict:
    return {k: CFG.get(k) for k in EDIT}


async def admin_set(b: dict) -> dict:
    """v0: Mini App Admin → ⛏ Khadaan se setting badlo (sirf EDIT wali keys, had ke andar)."""
    kw = {}
    for k, rule in EDIT.items():
        if k not in b:
            continue
        v = b.get(k)
        if rule is bool:
            kw[k] = bool(v) if not isinstance(v, str) else v.lower() in ("1", "true", "on", "yes")
            continue
        lo, hi = rule
        try:
            x = float(str(v).strip())
        except (TypeError, ValueError):
            return {"ok": False, "error": f"{k}: number likho"}
        x = max(lo, min(hi, x))
        kw[k] = round(x, 2) if isinstance(lo, float) else int(x)
    if not kw:
        return {"ok": False, "error": "Kuch badla nahi"}
    await save_cfg(**kw)
    _MEMO.clear()
    return {"ok": True, "msg": "✅ Khadaan setting save", "cfg": admin_cfg()}


async def wd_check(uid: int, later: bool = False) -> Optional[dict]:
    """v0: withdraw se pehle — is hafte Khadaan me wd_need Sona jode ya nahi (pehle withdraw ke baad: wd_need2). Rule band = None."""
    need = int(CFG.get("wd_need2" if later else "wd_need") or 0)
    if not CFG.get("on") or not CFG.get("wd_rule") or need <= 0 or "col" not in S:
        return None
    d = await S["col"].find_one({"_id": uid}, {"wsona": 1, "wk": 1}) or {}
    have = int(d.get("wsona") or 0) if d.get("wk") == week_key() else 0
    return {"ok": have >= need, "have": min(have, need), "need": need}


async def expire_user(uid: int) -> None:
    """21 din inactive → Khadaan ka Sona bhi khatam (bot ke purane niyam jaisa)."""
    try:
        await S["col"].delete_one({"_id": uid})
    except Exception:
        log.exception("khadaan expire")
