# Copyright by - @asbhaibsr
"""🗑 Kachra DB (v85) — purane BAND bots ka free MongoDB, sirf thodi der wala data (TTL) rakhne ke liye.

Safety ke saath:
- Pata (URI) code / repo se KABHI nahi padha jaata. Sirf Asad khud deta hai: bot me `/junkdb <uri>` (message turant mitta hai)
  ya Koyeb secret `JUNK_MONGO_URI`. Main DB ke config "junkdb" me rakha jaata hai.
- Filter bot (@asfilter_bot) ke 4 DB (kzp8k, kvd5504, pv6aojo, ssbscwz) aur main DB KABHI nahi lete — na jodte, na mitate.
- Purana data apne aap NAHI mitta. Bot pehle dikhata hai us cluster me kaunse DB hain (kitne MB); Asad ✅ dabaye tabhi mitega.
  Hamara apna data alag "asb_junk" DB me rehta hai.
- Kachra DB band / dheema ho jaye to har kaam apne aap main DB par chala jaata hai (5 min baad phir koshish).
"""
import asyncio
import logging
import os
import re
import time
from datetime import datetime, timezone

from pymongo import AsyncMongoClient

log = logging.getLogger("asb-junk")
NEVER = ("kzp8k", "kvd5504", "pv6aojo", "ssbscwz")          # filter bot ke DB — kabhi nahi
KEEP_DBS = ("admin", "local", "config", "asb_junk")
J = {"db": None, "client": None, "host": "", "down_until": 0.0, "err": "", "since": None}


def host_of(uri: str) -> str:
    m = re.search(r"@([^/?]+)", uri or "")
    return (m.group(1) if m else "").lower()


def short(uri_or_host: str) -> str:
    h = host_of(uri_or_host) if "@" in (uri_or_host or "") else (uri_or_host or "")
    p = h.split(".")
    return p[1] if len(p) > 2 else (h or "?")


def allowed(uri: str, main_uri: str) -> bool:
    h = host_of(uri)
    return bool(h) and uri.startswith(("mongodb+srv://", "mongodb://")) and not any(x in h for x in NEVER) and h != host_of(main_uri)


async def _close():
    cl = J.get("client")
    J.update(db=None, client=None, host="")
    if cl is not None:
        try:
            await cl.close()
        except Exception:
            pass


async def init(config, main_uri: str, ttl: dict, extra: dict = None) -> None:
    """Startup par (peeche se) ya /junkdb ke baad. ttl = {collection: (field, seconds)}."""
    try:
        d = await config.find_one({"_id": "junkdb"}) or {}
        if d.get("off"):
            await _close()
            J["err"] = "admin ne band kiya"
            return
        uris = [u for u in (d.get("uris") or []) if isinstance(u, str)]
        env = os.getenv("JUNK_MONGO_URI", "").strip()
        if env:
            uris.insert(0, env)
        uris = [u for u in uris if allowed(u, main_uri)]
        if not uris:
            await _close()
            J["err"] = "koi DB nahi diya — /junkdb <uri> bhejo"
            return
        errs = []
        for u in uris:
            cl = None
            try:
                cl = AsyncMongoClient(u, serverSelectionTimeoutMS=7000, connectTimeoutMS=7000, socketTimeoutMS=15000,
                                      tz_aware=True, appName="asb-junk", maxPoolSize=5)
                await cl.admin.command("ping")
            except Exception as e:
                errs.append(f"{short(u)}: {type(e).__name__}")
                if cl is not None:
                    try:
                        await cl.close()
                    except Exception:
                        pass
                continue
            await _close()
            jd = cl["asb_junk"]
            for col, (fld, sec) in ttl.items():
                try:
                    await jd[col].create_index(fld, expireAfterSeconds=sec)
                except Exception:
                    pass
            for col, specs in (extra or {}).items():
                for spec, kw in specs:
                    try:
                        await jd[col].create_index(spec, **kw)
                    except Exception:
                        pass
            J.update(db=jd, client=cl, host=host_of(u), err="", since=datetime.now(timezone.utc))
            log.info("🗑 kachra DB jud gaya: %s", short(u))
            return
        await _close()
        J["err"] = "; ".join(errs)[:300] or "nahi juda"
        log.info("🗑 kachra DB nahi juda: %s", J["err"])
    except Exception as e:
        J["err"] = type(e).__name__
        log.exception("junk init")


async def old_dbs() -> list:
    """Kachra cluster ke purane DB (hamara asb_junk aur system DB chhod kar): [(naam, MB)]."""
    cl = J.get("client")
    if cl is None:
        return []
    out = []
    try:
        res = await asyncio.wait_for(cl.admin.command("listDatabases"), 10)
        for x in res.get("databases", []):
            n = str(x.get("name") or "")
            if n and n not in KEEP_DBS:
                out.append((n, round((x.get("sizeOnDisk") or 0) / 1048576, 1)))
    except Exception as e:
        log.warning("junk list: %s", type(e).__name__)
    return out


async def wipe(names: list) -> list:
    """Sirf admin ke ✅ ke baad. Filter bot / system / asb_junk kabhi nahi."""
    cl = J.get("client")
    if cl is None or any(x in (J.get("host") or "") for x in NEVER):
        return []
    done = []
    for n in names:
        if not isinstance(n, str) or n in KEEP_DBS or not re.fullmatch(r"[A-Za-z0-9_.-]{1,64}", n):
            continue
        try:
            await cl.drop_database(n)
            done.append(n)
        except Exception as e:
            log.warning("junk drop %s: %s", n, type(e).__name__)
    return done


class Col:
    """Kachra collection: kachra DB chalu ho to wahan, warna (ya galti par) main DB. Sirf await wale method."""

    def __init__(self, name: str, main):
        self._name, self._main = name, main

    def _pick(self):
        if J["db"] is not None and time.time() >= J["down_until"]:
            return J["db"][self._name]
        return None

    def __getattr__(self, attr):
        async def call(*a, **k):
            c = self._pick()
            if c is not None:
                try:
                    return await asyncio.wait_for(getattr(c, attr)(*a, **k), 8)
                except Exception as e:
                    J["down_until"] = time.time() + 300
                    J["err"] = f"{attr}: {type(e).__name__}"
                    log.warning("kachra DB galti (%s) — 5 min main DB", type(e).__name__)
            return await getattr(self._main, attr)(*a, **k)
        return call


async def stats() -> dict:
    if J["db"] is None:
        return {"on": False, "err": J["err"]}
    try:
        s = await asyncio.wait_for(J["db"].command("dbstats"), 8)
        mb = (s.get("dataSize", 0) + s.get("indexSize", 0)) / 1048576
    except Exception as e:
        return {"on": True, "host": J["host"], "err": type(e).__name__}
    return {"on": True, "host": J["host"], "mb": round(mb, 2), "down": time.time() < J["down_until"], "since": J["since"]}
