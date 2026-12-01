"""ASB App API: login (Telegram deep-link / ID+password), publisher requests, account delete, legal pages.
Sab kuch stdlib + aiohttp + pymongo se — koi nayi dependency nahi."""
import asyncio, base64, hashlib, hmac, json, logging, os, re, secrets, time
from datetime import datetime, timedelta, timezone
from aiohttp import web, ClientSession, ClientTimeout
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

log = logging.getLogger("app_api")
BOT_TOKEN = os.getenv("BOT_TOKEN", "")
SECRET = (os.getenv("APP_SECRET") or hashlib.sha256((BOT_TOKEN + "|asb-app").encode()).hexdigest()).encode()
UID_BASE = 10_000_000_000_000          # app-only users ki ID; Telegram IDs se kabhi nahi takrayegi
SESSION_DAYS = 30
BOT_USERNAME = os.getenv("BOT_LINK", "http://t.me/ASBFreeCodesBot").rstrip("/").split("/")[-1]
OWNER = int(os.getenv("ADMIN_ID", "7315805581"))
ADMIN_IDS = {OWNER} | {int(x) for x in re.findall(r"\d+", os.getenv("ADMINS", ""))}
SUPPORT = os.getenv("SUPPORT_USERNAME", "@asbhaibsr")
EMAIL = os.getenv("CONTACT_EMAIL", "arshadbulandshahr@gmail.com")
BAD = re.compile(r"\b(install|installs|rate us|rating|review|subscribe|like|follow|casino|betting|gambl\w*|loan|adult)\b", re.I)
DELETED: set = set()
_sem = asyncio.Semaphore(2)            # scrypt ~16MB/call: free tier RAM bachane ke liye
_hits: dict = {}


def now():
    return datetime.now(timezone.utc)


def _b(x: bytes) -> str:
    return base64.urlsafe_b64encode(x).rstrip(b"=").decode()


def _ub(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _sig(p: str) -> str:
    return _b(hmac.new(SECRET, p.encode(), hashlib.sha256).digest()[:18])


def make_session(uid: int, name: str) -> str:
    p = _b(json.dumps({"u": int(uid), "e": int(time.time()) + SESSION_DAYS * 86400, "n": (name or "User")[:40]},
                      separators=(",", ":")).encode())
    return p + "." + _sig(p)


def session_user(tok):
    """Valid session -> {"id","first_name"} (Telegram initData jaisa), warna None."""
    try:
        p, s = str(tok).split(".")
        if not hmac.compare_digest(s, _sig(p)):
            return None
        d = json.loads(_ub(p))
        if d["e"] < time.time() or int(d["u"]) in DELETED:
            return None
        return {"id": int(d["u"]), "first_name": d.get("n") or "User"}
    except Exception:
        return None


def allow(key: str, n: int, per: int) -> bool:
    t = time.time()
    h = [x for x in _hits.get(key, []) if t - x < per]
    if len(h) >= n:
        _hits[key] = h
        return False
    h.append(t)
    _hits[key] = h
    if len(_hits) > 20000:
        _hits.clear()
    return True


def ip(request) -> str:
    return (request.headers.get("X-Forwarded-For", "").split(",")[0].strip() or request.remote or "?")


def jerr(msg, code=400):
    return web.json_response({"ok": False, "error": msg}, status=code)


def jok(**kw):
    return web.json_response({"ok": True, **kw}, headers={"Cache-Control": "no-store"})


async def hash_pw(pw: str, salt: bytes) -> bytes:
    async with _sem:
        return await asyncio.get_running_loop().run_in_executor(
            None, lambda: hashlib.scrypt(pw.encode(), salt=salt, n=2 ** 14, r=8, p=1, dklen=32))


async def tg_send(chat_id: int, text: str):
    if not BOT_TOKEN:
        return
    try:
        async with ClientSession(timeout=ClientTimeout(total=8)) as s:
            await s.post(f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage", json={"chat_id": chat_id, "text": text})
    except Exception:
        log.warning("tg_send fail")


def setup(app: web.Application, ctx: dict):
    D = lambda n: ctx["db"][n]

    async def body(request, key, n, per):
        if not ctx["db"]:
            return None, jerr("starting", 503)
        if not allow(f"{key}:{ip(request)}", n, per):
            return None, jerr("Bahut zyada koshish — thodi der baad try karo", 429)
        try:
            d = await request.json()
        except Exception:
            return None, jerr("bad request")
        return (d, None) if isinstance(d, dict) else (None, jerr("bad request"))

    async def who(d):
        u = session_user(d.get("session", ""))
        return (u, None) if u else (None, jerr("unauthorized", 401))

    async def api_register(request):
        d, e = await body(request, "reg", 15, 3600)
        if e:
            return e
        un = str(d.get("username", "")).strip().lower()
        pw = str(d.get("password", ""))
        name = re.sub(r"[<>]", "", str(d.get("name") or un)).strip()[:30] or un
        if not re.fullmatch(r"[a-z0-9_]{4,20}", un):
            return jerr("Username 4-20 akshar: a-z, 0-9 ya _")
        if not 6 <= len(pw) <= 64:
            return jerr("Password 6 se 64 akshar ka rakho")
        n = (await D("config").find_one_and_update({"_id": "app_uid"}, {"$inc": {"n": 1}}, upsert=True,
                                                    return_document=ReturnDocument.AFTER))["n"]
        uid, salt = UID_BASE + n, secrets.token_bytes(16)
        try:
            await D("accounts").insert_one({"_id": un, "uid": uid, "salt": salt, "pw": await hash_pw(pw, salt),
                                            "name": name, "created": now(), "fails": 0})
        except DuplicateKeyError:
            return jerr("Ye username pehle se hai, dusra chuno")
        await D("users").update_one({"_id": uid}, {"$set": {"name": name, "username": None, "last_seen": now(),
                                                            "nudge_n": 0, "junk": False, "app_only": True},
                                                   "$setOnInsert": {"joined_at": now(), "wrong_count": 0, "locked_until": None,
                                                                    "verified": False, "ref_count": 0, "bonus_tickets": 0,
                                                                    "streak": 0, "balance_p": 0, "earned_p": 0, "withdrawn_p": 0}},
                                    upsert=True)
        return jok(session=make_session(uid, name), uid=uid, name=name)

    async def api_login(request):
        d, e = await body(request, "login", 30, 600)
        if e:
            return e
        un, pw = str(d.get("username", "")).strip().lower(), str(d.get("password", ""))
        bad = jerr("Username ya password galat hai", 401)
        a = await D("accounts").find_one({"_id": un}) if re.fullmatch(r"[a-z0-9_]{4,20}", un) else None
        if not a or (a.get("lock_until") and a["lock_until"].replace(tzinfo=timezone.utc) > now()):
            return bad if not a else jerr("Kuch der ruko, 15 min baad try karo", 429)
        if not hmac.compare_digest(await hash_pw(pw, a["salt"]), a["pw"]):
            f = a.get("fails", 0) + 1
            await D("accounts").update_one({"_id": un}, {"$set": {"fails": 0 if f >= 5 else f,
                                                                  "lock_until": now() + timedelta(minutes=15) if f >= 5 else None}})
            return bad
        await D("accounts").update_one({"_id": un}, {"$set": {"fails": 0, "lock_until": None}})
        return jok(session=make_session(a["uid"], a["name"]), uid=a["uid"], name=a["name"])

    async def api_tg_start(request):
        d, e = await body(request, "tgs", 30, 600)
        if e:
            return e
        tok = secrets.token_urlsafe(12)
        await D("login_tokens").insert_one({"_id": tok, "uid": None, "name": None, "created": now()})
        return jok(tok=tok, link=f"https://t.me/{BOT_USERNAME}?start=login_{tok}")

    async def api_tg_poll(request):
        d, e = await body(request, "tgp", 120, 600)
        if e:
            return e
        t = await D("login_tokens").find_one({"_id": str(d.get("tok", ""))[:40]})
        if not t or now() - t["created"].replace(tzinfo=timezone.utc) > timedelta(minutes=10):
            return jerr("Link expire ho gaya, dobara try karo", 410)
        if t["uid"] is None:
            return jok(pending=True)
        await D("login_tokens").delete_one({"_id": t["_id"]})
        return jok(session=make_session(t["uid"], t["name"]), uid=t["uid"], name=t["name"])

    async def api_me(request):
        d, e = await body(request, "me", 120, 60)
        if e:
            return e
        u, e = await who(d)
        return e or jok(uid=u["id"], name=u["first_name"], role="admin" if u["id"] in ADMIN_IDS else "user")

    async def api_push(request):
        d, e = await body(request, "push", 30, 600)
        if e:
            return e
        u, e = await who(d)
        if e:
            return e
        await D("push_tokens").update_one({"_id": u["id"]}, {"$set": {"token": str(d.get("token", ""))[:300], "at": now()}}, upsert=True)
        return jok()

    async def api_pub_new(request):
        d, e = await body(request, "pub", 20, 3600)
        if e:
            return e
        u, e = await who(d)
        if e:
            return e
        kind = d.get("kind") if d.get("kind") in ("sponsor", "task", "ad") else "sponsor"
        title, det, contact = (str(d.get(k, "")).strip()[:n] for k, n in (("title", 80), ("details", 500), ("contact", 80)))
        if len(title) < 3 or len(det) < 10:
            return jerr("Title aur details poori likho")
        if BAD.search(title + " " + det):
            return jerr("Install / rating / review / subscribe jaise task ya gambling-loan-adult content Play Store rules ke karan allowed nahi")
        if not allow(f"pubu:{u['id']}", 3, 3600):
            return jerr("Ghante me 3 hi request", 429)
        rid = secrets.token_hex(4)
        await D("pub_requests").insert_one({"_id": rid, "uid": u["id"], "name": u["first_name"], "kind": kind, "title": title,
                                            "details": det, "contact": contact, "status": "pending", "at": now()})
        await tg_send(OWNER, f"📥 Publisher request #{rid}\n{kind.upper()} — {title}\n{det}\nContact: {contact or '-'}\nUser: {u['first_name']} ({u['id']})\nApp > Profile > Admin panel se approve/reject.")
        return jok(id=rid)

    async def api_pub_list(request):
        d, e = await body(request, "publ", 60, 600)
        if e:
            return e
        u, e = await who(d)
        if e:
            return e
        admin = u["id"] in ADMIN_IDS and d.get("all")
        flt = {"status": "pending"} if admin else {"uid": u["id"]}
        rows = [{"id": r["_id"], "kind": r["kind"], "title": r["title"], "details": r["details"], "contact": r.get("contact", ""),
                 "status": r["status"], "by": r["name"]} async for r in D("pub_requests").find(flt).sort("at", -1).limit(30)]
        return jok(rows=rows, admin=u["id"] in ADMIN_IDS)

    async def api_pub_decide(request):
        d, e = await body(request, "pubd", 60, 600)
        if e:
            return e
        u, e = await who(d)
        if e:
            return e
        if u["id"] not in ADMIN_IDS:
            return jerr("forbidden", 403)
        st = "approved" if d.get("ok") else "rejected"
        r = await D("pub_requests").find_one_and_update({"_id": str(d.get("id", ""))[:12], "status": "pending"},
                                                        {"$set": {"status": st, "by": u["id"], "decided": now()}})
        if r and r["uid"] < UID_BASE:
            await tg_send(r["uid"], f"Aapki publisher request '{r['title']}' {st} ho gayi. Detail ke liye {SUPPORT} se baat karo.")
        return jok(done=bool(r))

    async def api_delete(request):
        d, e = await body(request, "del", 5, 3600)
        if e:
            return e
        u, e = await who(d)
        if e:
            return e
        uid = u["id"]
        a = await D("accounts").find_one({"uid": uid})
        if a and not hmac.compare_digest(await hash_pw(str(d.get("password", "")), a["salt"]), a["pw"]):
            return jerr("Password galat hai", 401)
        usr = await D("users").find_one({"_id": uid}, {"balance_p": 1}) or {}
        if usr.get("balance_p", 0) > 0 and not d.get("forfeit"):
            return jerr("Aapke wallet me balance hai. Delete karne par wo chala jayega — confirm karo.", 409)
        DELETED.add(uid)
        await D("accounts").delete_many({"uid": uid})
        await D("push_tokens").delete_one({"_id": uid})
        await D("users").update_one({"_id": uid}, {"$set": {"name": "Deleted user", "username": None, "deleted_at": now(), "junk": True}})
        await tg_send(OWNER, f"🗑 Account delete request: {uid}. Pura data hatane ke liye bot me /deleteuser {uid} chalao (7 din ke andar).")
        return jok()

    async def appcfg(request):
        c = await D("config").find_one({"_id": "app_link"}) if ctx["db"] else None
        return web.json_response({"ok": True, "app_link": (c or {}).get("link", "")}, headers={"Cache-Control": "max-age=60"})

    def page(title, html):
        body_ = f"<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>{title}</title><style>body{{font:16px/1.6 system-ui;max-width:720px;margin:auto;padding:20px;color:#222}}h1{{font-size:24px}}</style><h1>{title}</h1>{html}"
        return web.Response(text=body_, content_type="text/html")

    CONTACT = f"<p>Contact: <a href='mailto:{EMAIL}'>{EMAIL}</a> / Telegram {SUPPORT}</p>"

    async def privacy(_r):
        return page("Privacy Policy - ASB Free Codes", f"""<p>ASB Free Codes is a free giveaway app. Entry is free; nothing is ever sold.</p>
<h3>Data we collect</h3><p>Name or username you choose, Telegram ID and name (only if you log in with Telegram), your entries, referrals, wallet balance, notification token, and basic device/IP data for fraud protection. We never ask for card details or OTP.</p>
<h3>Use</h3><p>To run giveaways, verify winners, prevent cheating and send notifications. Data is stored on MongoDB Atlas and our server. Ads may be shown by Google AdMob, which can use an advertising ID per Google's policy.</p>
<h3>Sharing</h3><p>We do not sell personal data. Winner names may be shown publicly as proof.</p>
<h3>Delete your data</h3><p>Use Profile > Delete account in the app, or see <a href='/delete-account'>/delete-account</a>. Data is erased within 7 days (payout records required by law may be kept).</p>{CONTACT}""")

    async def terms(_r):
        return page("Terms & Giveaway Rules", f"""<ul><li>Entry is 100% free. No purchase or payment is needed to enter or win.</li>
<li>Winners are picked by the method shown on each giveaway (random by tickets or first-come drop). Winner count, closing time and prize are shown on the giveaway.</li>
<li>One person, one account. Fake accounts, referral abuse, bots or multiple accounts lead to ban and loss of rewards.</li>
<li>Payouts are reviewed and sent manually; we may ask to verify identity.</li>
<li>Publisher promotions must be legal; app-install, rating/review, subscribe-for-reward, gambling, loan and adult promotions are not allowed.</li>
<li>Rewards are not affiliated with Google, Apple or Telegram.</li></ul>{CONTACT}""")

    async def delete_page(_r):
        return page("Delete your account", f"<p>Open the app > Profile > <b>Delete account</b>. Or email {EMAIL} / message {SUPPORT} from the same Telegram account with the text <i>Delete my account</i>. Your account and personal data are erased within 7 days.</p>")

    for path, h in (("register", api_register), ("login", api_login), ("tg/start", api_tg_start), ("tg/poll", api_tg_poll),
                    ("me", api_me), ("push", api_push), ("pub/new", api_pub_new), ("pub/list", api_pub_list),
                    ("pub/decide", api_pub_decide), ("delete", api_delete)):
        app.router.add_post("/api/v2/" + path, h)
    app.router.add_get("/api/appcfg", appcfg)
    app.router.add_get("/privacy", privacy)
    app.router.add_get("/terms", terms)
    app.router.add_get("/delete-account", delete_page)
