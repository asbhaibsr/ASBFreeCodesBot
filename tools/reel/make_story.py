# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""v45 STORY reel: "✍️ Apni script se reel" ab script ki har line ko app ki images se HOTA HUA dikhata hai.

Script ki har line = ek scene (20-30 sec total). Line ke shabd dekh kar "kya ho raha hai" chunta hai
(points milna, paisa nikalna, dost bulana, giveaway code, game, bot command, website…) aur wahi app ki
asli images (mascot, icons, banners, avatars, badges, game art, Mini App ke asli screenshots) se animate karta hai:
coins udte hain, number ginta hai, gift khulta hai, chat me message aata hai, ungli button dabati hai…
Caption chhota rehta hai, kahani tasveer batati hai. Saath me ElevenLabs ke liye Hindi (Devanagari) awaaz ka script + timing.

Local test:  REEL_DATA='{"feature":"custom","script":"Hook: ...\\n1. ...\\n2. ..."}' DRY_RUN=1 CHROME=/path/chrome python3 make_story.py
"""
import hashlib, html, json, os, random, re, sys, urllib.parse
from datetime import datetime
from pathlib import Path

D = Path(__file__).resolve().parent
ROOT = D.parent.parent
sys.path.insert(0, str(D))
from make_day import run, tg_send, timings, hn  # noqa: E402

BR = "../../static/brand/"
_have = {}


def im(name):
    """static/brand ki image ka path (reel page se), na mile to None."""
    if name not in _have:
        p = ROOT / "static" / "brand" / name
        if not p.exists() and (ROOT / "static" / name).exists():
            _have[name] = "../../static/" + name
        else:
            _have[name] = (BR + name) if p.exists() else None
    return _have[name]


def ims(names):
    return [x for x in (im(n) for n in names) if x]


# ---------- sab images (asset library) ----------
MASCOT = {k: f"ms_{k}.webp" for k in ("bye", "cry", "down", "game", "gift", "money", "party", "phone", "run", "sad", "search", "shock", "sleep", "stop", "think", "thumb")}
AVAS = [f"av/av_{i:02d}.jpg" for i in range(1, 17)]
GAME_ICONS = ["ic2_tn.webp", "ic2_hex.webp", "ic2_teer.webp", "ic2_dabba.webp", "ic2_bhool.webp", "ic2_jam.webp", "ic2_shelf.webp", "ic2_water.webp",
              "ic2_maze.webp", "ic2_line.webp", "ic2_rm.webp", "ic2_app.webp"]
GAME_BANNERS = ["games_banner.webp", "asbgames_banner.webp", "tn14_banner.webp", "tn_banner.webp", "rm_banner.webp", "dj_banner.webp", "mz_banner.webp",
                "jm_banner.webp", "sh_banner.webp", "wb_banner.webp", "bb_banner.webp", "rs_banner.webp", "ln_banner.webp"]
BADGES = [f"badge_{i}.webp" for i in range(1, 11)]
GBADGES = [f"gbadge_{i}.webp" for i in range(1, 6)] + [f"gamer_{i}.webp" for i in range(1, 4)]
COINS = ["s32cncoin.webp", "s32cnstar.webp", "sh_coin.webp", "mz_coin.webp"]
ICONS = ["s32i3bag.webp", "s32i3bell.webp", "s32i3cal.webp", "s32i3chest.webp", "s32i3crown.webp", "s32i3friends.webp", "s32i3game.webp", "s32i3gift.webp",
         "s32i3mega.webp", "s32i3play.webp", "s32i3rocket.webp", "s32i3search.webp", "s32i3shield.webp", "s32i3trophy.webp", "s32i3wallet.webp", "s32i3wheel.webp",
         "ic_bonus.webp", "ic_creator.webp", "ic_earnmoney.webp", "ic_games.webp", "ic_gametask.webp", "wallet_coins.webp", "wallet_chest.webp", "ch_goal.webp"]
BGS = [f"bgs_{i}.webp" for i in range(1, 7)] + ["s32bg_lnbg_bokeh.webp", "s32bg_lnbg_purple.webp", "s32bg_lnbg_city.webp", "s32bg_path_space.webp", "s32bg_tb_space.webp"]
GRADS = [("#2a1470", "#0d0826"), ("#4b1690", "#120a2e"), ("#0f3b6e", "#07101f"), ("#5a1040", "#14061a"), ("#0d4a3a", "#061512"), ("#4a2a00", "#140b00")]

# ---------- line ke shabd -> "kya ho raha hai" ----------
CONCEPTS = [
    ("bot", ["bot", "telegram", "command", "/start", "start dab", "start par", "बॉट", "टेलीग्राम", "कमांड", "स्टार्ट", "chat", "message bhej", "मैसेज"]),
    ("website", ["website", "web site", "site", "asbrewards", ".online", "browser", "chrome", "वेबसाइट", "साइट", "link khol", "लिंक खोल"]),
    ("video", ["video", "clip", "free fire", "freefire", " ff ", "edit", "reel", "short", "वीडियो", "क्लिप", "फ्री फायर", "रील", "एडिट"]),
    ("money", ["withdraw", "redeem", "upi", "paisa", "paise", "paison", "rupay", "rupee", "₹", "payment", "bank", "nikal", "google play code", "paytm",
               "विड्रॉ", "रिडीम", "पैसा", "पैसे", "रुपये", "रुपए", "यूपीआई", "पेमेंट", "बैंक", "निकाल"]),
    ("refer", ["refer", "dost", "invite", "friend", "share", "bulao", "दोस्त", "रेफर", "इनवाइट", "शेयर", "बुलाओ", "बुलाएं"]),
    ("giveaway", ["giveaway", "give away", "entry", "code", "ticket", "gift", "गिवअवे", "एंट्री", "कोड", "टिकट", "गिफ्ट"]),
    ("drop", ["drop", "claim", "fast", "jaldi", "pehle aao", "live", "ड्रॉप", "क्लेम", "जल्दी", "लाइव"]),
    ("wheel", ["wheel", "spin", "bonus", "ghuma", "व्हील", "स्पिन", "बोनस", "घुमा"]),
    ("daily", ["daily", "roz", "rozana", "check-in", "checkin", "check in", "streak", "har din", "रोज़", "रोज", "डेली", "स्ट्रीक", "चेक-इन", "हर दिन"]),
    ("task", ["task", "kaam", "mission", "tasks", "टास्क", "काम", "मिशन"]),
    ("creator", ["creator", "post", "views", "view", "upload", "followers", "क्रिएटर", "पोस्ट", "व्यूज", "व्यूज़", "अपलोड"]),
    ("contest", ["contest", "winner", "top", "leaderboard", "rank", "jeet", "jeeto", "prize", "inaam", "कॉन्टेस्ट", "विनर", "टॉप", "जीत", "इनाम", "रैंक"]),
    ("badge", ["badge", "level", "achievement", "frame", "bronze", "silver", "gold", "बैज", "लेवल"]),
    ("game", ["game", "khel", "trust nothing", "puzzle", "गेम", "खेल", "पज़ल"]),
    ("login", ["login", "log in", "sign in", "google", "account", "लॉगिन", "अकाउंट", "गूगल"]),
    ("notif", ["notification", "notif", "bell", "alert", "nayi update", "नोटिफिकेशन", "अलर्ट"]),
    ("approve", ["approve", "approval", "verify", "check karte", "pass", "safe", "trust", "sahi", "अप्रूव", "वेरिफाई", "पास", "सेफ", "भरोसा"]),
    ("time", ["ghante", "ghanta", "minute", "second", "wait", "intezaar", "time", "jaldi se", "घंटे", "घंटा", "मिनट", "समय", "इंतज़ार"]),
    ("points", ["point", "pts", "coin", "kamai", "kamao", "kamaye", "earn", "reward", "पॉइंट", "प्वाइंट", "कॉइन", "कमाई", "कमाओ", "कमाएं", "कमा", "रिवॉर्ड"]),
    ("free", ["free", "muft", "फ्री", "मुफ्त"]),
]
SHOT_OF = {"money": "redeem", "refer": "refer", "giveaway": "entry", "wheel": "spin", "daily": "daily", "game": "games", "creator": "creator",
           "drop": "drops", "task": "tasks", "points": "redeem", "website": "redeem", "free": "entry"}
UI_WORDS = ["app", "mini app", "home", "tab", "button", "dabao", "dabaye", "click", "tap", "kholo", "kholen", "kholiye", "screen", "page", "menu", "profile",
            "ऐप", "होम", "टैब", "बटन", "दबा", "क्लिक", "खोल", "स्क्रीन", "पेज", "मेन्यू", "प्रोफाइल"]


W2 = {"command": 2, "कमांड": 2, "/start": 2, "withdraw": 2, "redeem": 2, "giveaway": 2, "refer": 2, "free fire": 2, "फ्री फायर": 2}


def concept_scores(line: str):
    low = f" {line.lower()} "
    sc = []
    for i, (name, words) in enumerate(CONCEPTS):
        hit = sum(low.count(w) * W2.get(w, 1) for w in words)
        if hit:
            sc.append((-hit, i, name))
    return [(n, -h) for h, _, n in sorted(sc)]


def concepts_of(line: str):
    return [n for n, _ in concept_scores(line)]


def nums_of(line: str):
    out = {}
    m = re.search(r"(?:₹|rs\.?|inr)\s*([\d,]+)", line, re.I) or re.search(r"([\d,]+)\s*(?:₹|rupay|rupee|rs\b|रुपये|रुपए)", line, re.I)
    if m:
        out["rs"] = int(m.group(1).replace(",", ""))
    m = re.search(r"([\d,]+)\s*(?:points?|pts|coins?|पॉइंट|प्वाइंट)", line, re.I)
    if m:
        out["pts"] = int(m.group(1).replace(",", ""))
    m = re.search(r"([\d,]+)\s*(?:views?|व्यू)", line, re.I)
    if m:
        out["views"] = int(m.group(1).replace(",", ""))
    m = re.search(r"([\d,]+)\s*(?:ghante|ghanta|hours?|घंटे)", line, re.I)
    if m:
        out["hrs"] = int(m.group(1).replace(",", ""))
    m = re.search(r"([\d,]+)\s*(?:din|days?|दिन)", line, re.I)
    if m:
        out["days"] = int(m.group(1).replace(",", ""))
    m = re.search(r"(?<![\w/])(/[a-z_]{2,20})", line, re.I)
    if m:
        out["cmd"] = m.group(1)
    m = re.search(r"\b([A-Z][A-Z0-9]{3,9})\b", line)
    if m and m.group(1) not in ("ASB", "UPI", "HOOK", "STEP", "END", "FREE", "LIVE", "CODE", "TRUST", "NOTHING", "GOOGLE", "PLAY", "APP"):
        out["code"] = m.group(1)
    m = re.search(r"\b(\d{1,7})\b", line)
    if m and "n" not in out:
        out["n"] = int(m.group(1))
    return out


# ---------- script padhna ----------
def parse_script(txt: str) -> dict:
    hook, steps, end, res = "", [], "", ""
    want_hook = False
    for raw in str(txt or "").splitlines():
        ln = raw.strip().strip("*").strip()
        if not ln:
            continue
        low = ln.lower()
        if re.match(r"^(steps?|scenes?|स्टेप्स?)\s*[:：\-]?\s*$", low):
            continue
        mh = re.match(r"^(hook|shuru|हुक)\s*[:：\-]\s*(.*)$", ln, re.I)
        me = re.match(r"^(end|ant|last|cta|अंत)\s*[:：\-]\s*(.*)$", ln, re.I)
        mr = re.match(r"^(result|natija|नतीजा)\s*[:：\-]\s*(.*)$", ln, re.I)
        ms = re.match(r"^(?:step\s*|स्टेप\s*)?(\d+)\s*[.):：\-]\s*(.+)$", ln, re.I) or re.match(r"^[•\-–*▪►✅👉]\s*(.+)$", ln)
        if mh:
            hook = mh.group(2).strip()
            want_hook = not hook
        elif me:
            end = me.group(2).strip()
        elif mr:
            res = mr.group(2).strip()
        elif want_hook:
            hook, want_hook = ln, False
        elif ms:
            steps.append(ms.groups()[-1].strip())
        elif not hook:
            hook = ln
        else:
            steps.append(ln)
    if res:
        steps.append(res)
    if not steps and hook:
        steps = [hook]
    return {"hook": hook[:160] or "Ye dekho! 👇", "steps": [x[:220] for x in steps], "end": end[:160]}


STOP = set("bahut kuch sab koi kya kaise kab jab tab yahan wahan bhai "
           "aur ab phir fir to ki ke ka ko me mein par pe se hi bhi bas ye yeh wo woh hai hain ho hota hoti hote apna apni apne aap aapko sabse pehle ek "
           "and the a an to of in on for is are your you this that it with और अब फिर तो की के का को में पर पे से ही भी बस ये यह वो वह है हैं हो होता होती "
           "अपना अपनी अपने आप आपको सबसे पहले एक".split())


def short_cap(line: str, hi_words=()) -> str:
    """Screen par chhota caption: 'Title: detail' ho to title, warna pehle ~6 shabd."""
    t = re.sub(r"\s+", " ", line).strip()
    m = re.match(r"^(.{2,40}?)\s*[:：]\s+(.+)$", t)
    if m and len(m.group(1).split()) <= 5:
        t = m.group(1)
    t = re.sub(r"[।.!?]+$", "", t)
    if len(t.split(" ")) > 10:
        parts = [x.strip() for x in re.split(r"[,;–—।]", t) if len(x.strip().split(" ")) >= 2]
        t = parts[0] if parts and len(parts[0].split(" ")) <= 10 else " ".join(t.split(" ")[:8])
    if "*" not in t:  # ek zaroori shabd peela
        for w in t.split(" "):
            wl = w.lower().strip(",.!?:")
            if len(wl) > 2 and wl not in STOP and any(h in wl or wl in h for h in hi_words):
                t = t.replace(w, f"*{w}*", 1)
                break
    return t


def hook_cap(t: str) -> str:
    t = re.sub(r"\s+", " ", t).strip()
    if len(t.split(" ")) <= 16:
        return t
    m = re.match(r"^(.+?[?!।])\s", t)
    return m.group(1) if m and len(m.group(1).split(" ")) <= 16 else " ".join(t.split(" ")[:12]) + "…"


# ---------- layer helpers ----------
def L(k, **kw):
    kw["k"] = k
    return kw


def mascot(pose, x, y, w=400, t0=0.0, **kw):
    src = im(MASCOT.get(pose, "ms_thumb.webp")) or im("ms_thumb.webp")
    return L("img", src=src, x=x, y=y, w=w, t0=t0, **({"in": "rise", "loop": "bob", "z": 30} | kw))


def coins_fly(n, frm, to, t0, gap, dur=.55, w=110, rnd=None, src=None):
    out = []
    for i in range(n):
        a = t0 + i * gap
        fx = frm[0] + (rnd.uniform(-160, 160) if rnd else 0)
        fy = frm[1] + (rnd.uniform(-60, 60) if rnd else 0)
        out.append(L("img", src=src or im(COINS[i % 2]), x=to[0], y=to[1], w=w, t0=a, t1=a + dur, inD=dur, **{"in": "fly"}, **{"from": [fx, fy]}, arc=220, fs0=.8, z=40))
    return out


def confetti(x, y, t0, seed=1, n=46):
    return L("confetti", x=x, y=y, t0=t0, seed=seed, n=n, z=60, **{"in": "none"})


def tapf(x, y, at, frm=None, z=70):
    frm = frm or [x + 260, y + 420]
    return [L("tap", x=x + 30, y=y + 70, t0=at - .55, path=[[at - .55, frm[0], frm[1]], [at - .05, x + 30, y + 70]], press=[at], z=z, **{"in": "fade"}, inD=.2),
            L("rip", x=x, y=y, w=180, t0=at, t1=at + .55, z=z - 1, **{"in": "none"})]


# ---------- recipes: har "baat" ko dikhane ka tareeqa ----------
class Ctx:
    def __init__(self, line, d, rng, nums, occ, shot=None, allc=()):
        self.line, self.d, self.rng, self.nums, self.occ, self.shot, self.allc = line, d, rng, nums, occ, shot, allc

    def f(self, x):  # scene ka hissa -> second
        return round(self.d * x, 2)

    def pick(self, names, k=1):
        pool = ims(names)
        self.rng.shuffle(pool)
        return pool[:k] if k > 1 else (pool[0] if pool else None)


def r_hook(c):
    pose = c.rng.choice(["think", "shock", "search"])
    lay = [mascot(pose, 540, 1340, 560, .15, **{"in": "drop"}), L("text", text="?", x=820, y=760, w=200, fs=220, color="#ffd23f", t0=.5, loop="swing", z=31)]
    icons = [ICON_OF.get(x) for x in c.allc if ICON_OF.get(x)] or ICONS[:6]
    icons = list(dict.fromkeys(icons))[:4]
    while len(icons) < 4:
        icons.append(c.rng.choice(ICONS))
    pos = [(190, 700), (890, 1030), (170, 1120), (880, 1520)]
    for i, (n, (x, y)) in enumerate(zip(icons, pos)):
        if im(n):
            lay.append(L("img", src=im(n), x=x, y=y, w=210, t0=.45 + i * .22, loop="float", ph=i * .7, z=20))
    return dict(layers=lay, sfx=[["whoosh", .05], ["pop", .5], ["pop", .7], ["pop", .95]], bgimg=c.pick(BGS))


def r_points(c):
    n = c.nums.get("pts") or c.nums.get("n") or c.rng.choice([100, 250, 500, 1000])
    w = c.pick(["s32i3wallet.webp", "wallet_coins.webp", "ic_earnmoney.webp"])
    lay = [L("count", x=540, y=640, w=1000, fs=150, n0=0, n1=n, c0=c.f(.18), c1=c.f(.7), suf=" pts", t0=.1, z=50),
           L("img", src=w, x=540, y=1130, w=420, t0=.2, loop="pulse", z=20)]
    lay += coins_fly(8, (540, 2150), (540, 1130), c.f(.16), c.d * .06, rnd=c.rng)
    lay += [mascot("party", 830, 1560, 380, c.f(.62)), confetti(540, 1100, c.f(.7), seed=c.occ + 3)]
    return dict(layers=lay, sfx=[["coin1", c.f(.25)], ["coins", c.f(.3)], ["win", c.f(.7)]])


def r_money(c):
    amt = c.nums.get("rs") or c.rng.choice([10, 50, 100])
    w = c.pick(["wallet_coins.webp", "s32i3wallet.webp"])
    lay = [L("img", src=w, x=260, y=820, w=330, t0=.1, loop="pulse", z=20),
           L("count", x=540, y=560, w=900, fs=140, n0=0, n1=amt, pre="₹", c0=c.f(.12), c1=c.f(.5), t0=.1, z=50),
           L("arrow", x1=360, y1=950, x2=700, y2=1170, t0=c.f(.25), dd=.6, lift=160, z=25, **{"in": "none"}),
           L("notif", icon=im("ms_money.webp") or w, title=f"✅ ₹{amt} mil gaye!", sub="UPI · abhi abhi", x=600, y=1230, w=820, fs=30, t0=c.f(.42), z=45, **{"in": "right"}),
           mascot("money", 330, 1560, 400, c.f(.55))]
    lay += coins_fly(5, (260, 820), (330, 1500), c.f(.6), .12, rnd=c.rng, w=90)
    lay.append(confetti(600, 1230, c.f(.45), seed=7))
    return dict(layers=lay, sfx=[["coin1", c.f(.15)], ["whoosh", c.f(.4)], ["ding", c.f(.45)], ["coins", c.f(.6)]])


def r_refer(c):
    avs = c.pick(AVAS, 4)
    lay = [mascot("phone", 250, 1280, 400, .1, **{"in": "left"}), L("img", src=im("s32i3friends.webp"), x=540, y=640, w=230, t0=.2, loop="float", z=20)]
    spots = [(760, 860), (900, 1180), (760, 1500), (560, 1690)]
    for i, (a, (x, y)) in enumerate(zip(avs, spots)):
        t = c.f(.18) + i * c.d * .14
        lay += [L("arrow", x1=360, y1=1180, x2=x - 90, y2=y, t0=t - .25, dd=.45, lift=80, bend=0, z=15, **{"in": "none"}),
                L("ava", src=a, x=x, y=y, w=190, t0=t, z=30, loop="bob", ph=i * .4),
                L("pill", text="+pts", x=x + 90, y=y - 100, fs=34, bg="#22c55e", t0=t + .35, z=35)]
    return dict(layers=lay, sfx=[["pop", c.f(.2)], ["coin1", c.f(.25)], ["pop", c.f(.34)], ["coin1", c.f(.39)], ["pop", c.f(.48)], ["coin1", c.f(.53)]])


def r_giveaway(c):
    code = c.nums.get("code") or c.rng.choice(["ASB7K", "WIN50", "ASB2X", "GIFT9"])
    box = c.pick(["ic_bonus.webp", "s32i3gift.webp", "g_gift.webp", "s32cngift.webp"])
    tb = c.f(.42)
    lay = [L("img", src=box, x=540, y=1000, w=440, t0=.1, shake=[c.f(.15), c.f(.28)], t1=tb, z=30),
           L("img", src=im("s32fxstarburst.webp"), x=540, y=1000, w=640, t0=tb, loop="spin", spd=40, z=25, **{"in": "zoom"}),
           L("pill", text="🔑 CODE", x=540, y=860, fs=40, bg="#7c5cff", t0=tb + .1, z=40),
           L("type", text=code, x=540, y=1010, w=640, fs=110, color="#ffd23f", bg="rgba(20,8,50,.88)", cls="codebox", t0=tb + .15, cps=10, wait=.2, z=41, **{"in": "fade"}),
           L("img", src=im("ach_1.webp"), x=840, y=1250, w=200, t0=tb + .6, loop="float", z=35, **{"in": "fly"}, **{"from": [540, 1000]}),
           confetti(540, 1000, tb, seed=11), mascot("gift", 270, 1530, 380, .25)]
    return dict(layers=lay, sfx=[["pop", c.f(.15)], ["pop", c.f(.28)], ["win", tb], ["pen", tb + .3]])


def r_drop(c):
    tg = c.f(.42)
    lay = [L("cdn", x=540, y=950, w=800, fs=300, seq=["3", "2", "1", "LIVE!"], step=tg / 3, t0=.05, t1=tg + .2, z=40, **{"in": "none"}),
           L("img", src=im("drops_banner.webp") or im("s32i3rocket.webp"), x=540, y=880, w=880, t0=tg + .2, z=30, **{"in": "zoom"}),
           L("btn", text="⚡ CLAIM NOW", x=540, y=1260, fs=58, c="g", t0=tg + .35, press=[c.f(.72)], z=40),
           L("pill", text="🎁 Code aapka!", x=540, y=1420, fs=44, bg="#ff3d71", t0=c.f(.78), z=42),
           mascot("run", 230, 1600, 360, .2, **{"in": "left"})]
    lay += tapf(560, 1270, c.f(.72))
    lay.append(confetti(540, 1260, c.f(.76), seed=5))
    return dict(layers=lay, sfx=[["tick1", .1], ["tick1", tg / 3], ["tick1", tg * 2 / 3], ["ding", tg], ["pop", c.f(.72)], ["win", c.f(.76)]])


def r_wheel(c):
    n = c.nums.get("pts") or c.rng.choice([50, 100, 200])
    wsrc = c.pick(["s32i3wheel.webp", "ach_3.webp", "n37/ic_wheel.webp"])
    ts = c.f(.6)
    lay = [L("img", src=wsrc, x=540, y=1000, w=640, t0=.1, path=[[.3, 540, 1000, 1, 0], [ts, 540, 1000, 1, 1800 + c.rng.randint(0, 300)]], z=25),
           L("pill", text=f"🎉 +{n} points!", x=540, y=1000, fs=64, bg="#ff3d71", t0=ts + .05, z=45),
           mascot("shock", 250, 1580, 360, .2, t1=ts), mascot("party", 250, 1580, 380, ts + .1, **{"in": "pop"}),
           confetti(540, 1000, ts, seed=13)]
    return dict(layers=lay, sfx=[["rise", .3], ["rise", c.f(.35)], ["win", ts]])


def r_daily(c):
    days = min(7, c.nums.get("days") or 7)
    lay = [L("img", src=im("s32i3cal.webp") or im("card_streak.webp"), x=540, y=660, w=250, t0=.1, loop="float", z=20)]
    gap = c.d * .55 / days
    for i in range(days):
        x = 540 + (i - (days - 1) / 2) * 140
        lay.append(L("day", text=str(i + 1), x=x, y=1000, w=118, fs=46, t0=.15 + i * .06, onAt=c.f(.2) + i * gap, z=30))
    fl = im("ui5_streak.webp") or im("ach_4.webp")
    path = [[c.f(.2) + i * gap, 540 + (i - (days - 1) / 2) * 140, 880] for i in range(days)]
    lay.append(L("img", src=fl, x=path[0][1], y=880, w=120, t0=c.f(.18), path=path, z=35))
    lay += [L("pill", text=f"🔥 {days} din = bada inaam 🎁", x=540, y=1200, fs=48, bg="#ff8a00", t0=c.f(.8), z=40),
            mascot("thumb", 540, 1560, 380, c.f(.3))]
    return dict(layers=lay, sfx=[["tick1", c.f(.2) + i * gap] for i in range(days)] + [["win", c.f(.8)]])


def r_task(c):
    items = c.rng.sample(["📢 Channel join karo", "🎮 Game khelo", "▶️ Video dekho", "🎁 Entry karo", "👥 Dost bulao", "🔥 Check-in karo"], 3)
    lay = [L("img", src=im("ic_gametask.webp") or im("ach_2.webp"), x=540, y=620, w=230, t0=.1, loop="float", z=20)]
    for i, it in enumerate(items):
        ok = c.f(.3) + i * c.d * .17
        lay.append(L("chk", text=it, pt="+50", x=540, y=870 + i * 150, w=900, t0=.15 + i * .12, okAt=ok, z=30, **{"in": "left"}))
        lay += coins_fly(2, (880, 870 + i * 150), (540, 1420), ok + .1, .1, w=80)
    lay += [L("img", src=im("s32i3wallet.webp"), x=540, y=1420, w=230, t0=.3, loop="pulse", z=25), mascot("thumb", 860, 1600, 320, c.f(.5))]
    return dict(layers=lay, sfx=[["tick1", c.f(.3) + i * c.d * .17] for i in range(3)] + [["coins", c.f(.4)]])


def r_creator(c):
    v = c.nums.get("views") or 1000
    lay = [L("img", src=c.pick(["creator_banner.webp", "app_postpts.webp", "n37/app_postpts.webp", "video_banner.webp"]), x=540, y=760, w=880, t0=.1, z=20, **{"in": "zoom"}),
           L("img", src=im("n37/ic_video.webp") or im("s32i3play.webp"), x=200, y=1130, w=170, t0=c.f(.2), loop="float", z=30),
           L("count", x=600, y=1130, w=700, fs=120, n0=0, n1=v, c0=c.f(.25), c1=c.f(.75), suf=" 👁", t0=c.f(.2), z=40),
           L("bar", x=540, y=1290, w=820, label="Views ", b0=c.f(.25), b1=c.f(.75), t0=c.f(.22), z=35, **{"in": "fade"}),
           L("pill", text="💰 Views = points", x=540, y=1420, fs=46, bg="#22c55e", t0=c.f(.78), z=40),
           mascot("phone", 830, 1640, 300, c.f(.4))]
    return dict(layers=lay, sfx=[["rise", c.f(.25)], ["win", c.f(.78)]])


def r_video(c):
    if "bot" in c.allc:  # "video bot ko bhejo" -> chat me video jaata dikhe
        return r_bot(c)
    lay = [L("img", src=c.pick(["ic_creator.webp", "s32i3play.webp", "n37/ic_video.webp"]), x=540, y=760, w=340, t0=.1, loop="float", z=25),
           L("bar", x=540, y=1010, w=820, label="Upload ", b0=c.f(.2), b1=c.f(.55), t0=.2, z=30, **{"in": "fade"}),
           L("img", src=im("s32i3shield.webp"), x=540, y=1200, w=220, t0=c.f(.6), z=35),
           L("pill", text="✅ APPROVED", x=540, y=1350, fs=60, bg="#22c55e", t0=c.f(.64), shake=[c.f(.66)], z=40, **{"in": "drop"}),
           mascot("game", 250, 1620, 340, .25), L("img", src=im("wallet_coins.webp"), x=850, y=1620, w=230, t0=c.f(.68), z=30)]
    lay += coins_fly(4, (540, 1350), (850, 1620), c.f(.7), .1, w=80)
    return dict(layers=lay, sfx=[["rise", c.f(.2)], ["ding", c.f(.55)], ["win", c.f(.64)], ["coins", c.f(.7)]])


def r_bot(c, caption=""):
    """Telegram chat: line ke hisaab se — command bhejna, menu ke button, ya video bhejna."""
    low = c.line.lower()
    has_video = any(w in f" {low} " for w in dict(CONCEPTS)["video"])
    cmd = c.nums.get("cmd")
    cmd_word = "command" in low or "कमांड" in low
    if has_video and not cmd and not cmd_word:
        msgs = [{"me": True, "text": "🎬 *meri_clip.mp4*", "img": c.pick(["video_banner.webp", "tn14_banner.webp", "app_postpts.webp"]), "at": c.f(.15)},
                {"text": "✅ *Video mil gaya!*\nCheck hote hi points milenge 🎉", "at": c.f(.5), "typing": True},
                {"text": "💰 +50 points wallet me", "at": c.f(.8), "typing": True}]
        sfx = [["whoosh", c.f(.15)], ["ding", c.f(.5)], ["coins", c.f(.8)]]
    elif (c.occ >= 1 or (cmd_word and has_video)) and not cmd:
        hi = 0 if has_video else (1 if "giveaway" in c.allc or "giveaway" in low else 2)
        msgs = [{"me": True, "text": "/start", "at": c.f(.12)},
                {"text": "Kya karna hai? 👇", "at": c.f(.35), "typing": True, "btns": ["🎬 Video bhejo", "🎁 Giveaway", "💰 Kamao", "👥 Dost bulao"], "hi": hi, "hiAt": c.f(.62)},
                {"text": "✅ Chalo shuru karte hain!", "at": c.f(.82), "typing": True}]
        sfx = [["pop", c.f(.12)], ["ding", c.f(.35)], ["pop", c.f(.62)], ["ding", c.f(.82)]]
    else:
        msgs = [{"me": True, "text": cmd or "/start", "at": c.f(.15)},
                {"text": "Namaste! 👋 *ASB Free Codes* me swagat 🎉", "at": c.f(.42), "typing": True, "img": im("home_hero.webp") if c.occ % 2 == 0 else im("earn_banner.webp")},
                {"me": True, "text": "👍 Shukriya!", "at": c.f(.66)},
                {"text": "✅ Ho gaya!", "at": c.f(.85), "typing": True}]
        sfx = [["pop", c.f(.15)], ["ding", c.f(.42)], ["pop", c.f(.66)], ["ding", c.f(.85)]]
    lay = [L("chat", x=500, y=1150, w=860, h=1180, msgs=msgs, title="ASB Free Codes Bot", icon=im("logo.webp"), t0=.05, z=20, **{"in": "rise"}),
           mascot("phone", 960, 1760, 230, c.f(.3), z=40)]
    return dict(layers=lay, sfx=sfx)


def r_website(c):
    src = (c.shot or {}).get("src") or c.pick(["home_hero.webp", "earn_banner.webp", "lg_2.webp"])
    lay = [L("brow", src=src, url="asbrewards.online", x=540, y=1140, w=900, h=1200, t0=.05, scroll=260 if c.shot else 0, s0=c.f(.45), s1=c.f(.85), load=c.f(.3), z=20, **{"in": "zoom"}),
           mascot("thumb", 900, 1680, 280, c.f(.4), z=40)]
    lay += tapf(560, 1000, c.f(.62))
    return dict(layers=lay, sfx=[["pen", .3], ["pen", .6], ["ding", c.f(.3)], ["pop", c.f(.62)]])


def r_contest(c):
    avs = c.pick(AVAS, 3)
    lay = [L("img", src=c.pick(["s32fxtrophy.webp", "s32i3trophy.webp", "g_trophy.webp"]), x=540, y=640, w=280, t0=.1, loop="float", z=20)]
    pods = [(540, 1080, "🥇 1st", "#ffb000", c.f(.55)), (250, 1180, "🥈 2nd", "#9aa4b8", c.f(.35)), (830, 1230, "🥉 3rd", "#cd7f32", c.f(.18))]
    for a, (x, y, lab, col, t) in zip(avs, pods):
        lay += [L("ava", src=a, x=x, y=y, w=210, t0=t, z=30, **{"in": "rise"}), L("pill", text=lab, x=x, y=y + 150, fs=40, bg=col, t0=t + .15, z=31)]
    lay += [L("img", src=im("s32fxcrown.webp") or im("s32i3crown.webp"), x=540, y=950, w=160, t0=c.f(.65), z=35, **{"in": "drop"}),
            confetti(540, 1000, c.f(.65), seed=17), mascot("party", 540, 1620, 340, c.f(.7))]
    return dict(layers=lay, sfx=[["pop", c.f(.18)], ["pop", c.f(.35)], ["pop", c.f(.55)], ["win", c.f(.65)]])


def r_badge(c):
    bs = c.pick(BADGES + GBADGES, 5)
    lay = []
    for i, b in enumerate(bs):
        t = .15 + i * c.d * .12
        lay += [L("img", src=b, x=170 + i * 185, y=1350 - i * 140, w=200, t0=t, z=30, loop="float", ph=i * .3),
                L("pill", text=f"Lv {i + 1}", x=170 + i * 185, y=1470 - i * 140, fs=30, bg="#7c5cff", t0=t + .1, z=31)]
    lay += [L("img", src=im("s32fxcrown.webp"), x=910, y=600, w=170, t0=c.f(.75), z=35, **{"in": "drop"}), mascot("party", 230, 1650, 300, c.f(.5)),
            confetti(910, 750, c.f(.75), seed=19)]
    return dict(layers=lay, sfx=[["tick1", .15 + i * c.d * .12] for i in range(5)] + [["win", c.f(.75)]])


GAME_NAMED = [(["trust nothing", "trust", "ट्रस्ट"], "tn14_banner.webp", "ic2_tn.webp"), (["rang milao", "hex", "रंग मिलाओ"], "rm_banner.webp", "ic2_hex.webp"),
              (["teer", "arrow", "तीर"], "rs_banner.webp", "ic2_teer.webp"), (["dabba", "block", "डब्बा"], "dj_banner.webp", "ic2_dabba.webp"),
              (["bhool", "भूल"], "bb_banner.webp", "ic2_bhool.webp"), (["maze", "मेज़"], "mz_banner.webp", "ic2_maze.webp"),
              (["jam", "car", "bus", "जाम"], "jm_banner.webp", "ic2_jam.webp"), (["shelf", "dukaan", "jalebi", "samosa", "दुकान"], "sh_banner.webp", "ic2_shelf.webp"),
              (["rang bharo", "bottle", "water", "बोतल"], "wb_banner.webp", "ic2_water.webp"), (["ek line", "line", "लाइन"], "ln_banner.webp", "ic2_line.webp"),
              (["ludo", "लूडो"], "ld_ban2.webp", None), (["carrom", "कैरम"], "cr_ban.webp", None), (["chess", "शतरंज"], "cs_ban.webp", None),
              (["phal", "fruit", "फल"], "pk_ban2.webp", None), (["chupke", "chor", "चुपके"], "cc_ban2.webp", None)]


def r_game(c):
    low = c.line.lower()
    named = next(((b, i) for ws, b, i in GAME_NAMED if any(w in low for w in ws) and im(b)), None)
    ban = im(named[0]) if named else c.pick(GAME_BANNERS)
    icons = c.pick([x for x in GAME_ICONS if not named or x != named[1]], 6)
    if named and named[1] and im(named[1]):
        icons = [im(named[1])] + icons[:5]
    lay = [L("img", src=ban, x=540, y=760, w=900, t0=.05, z=20, **{"in": "zoom"})]
    for i, g in enumerate(icons):
        x, y = 210 + (i % 3) * 330, 1200 + (i // 3) * 300
        lay.append(L("img", src=g, x=x, y=y, w=240, t0=c.f(.2) + i * .16, loop="bob", ph=i * .3, press=[c.f(.7)] if i == 0 else None, z=30))
    lay += tapf(210, 1200, c.f(.7))
    lay += [L("img", src=im("g_3stars.webp") or im("s32fx3star.webp"), x=540, y=1000, w=360, t0=c.f(.8), z=45), mascot("game", 880, 1700, 260, c.f(.4), z=40)]
    return dict(layers=lay, sfx=[["pop", c.f(.2) + i * .16] for i in range(6)] + [["pop", c.f(.7)], ["win", c.f(.8)]])


def r_login(c):
    lay = [L("img", src=im("login_banner.webp") or im("lg_1.webp"), x=540, y=760, w=880, t0=.05, z=20, **{"in": "zoom"}),
           L("btn", text="🔵 Google se login", x=540, y=1150, w=760, fs=46, c="v", t0=c.f(.2), z=30, press=[c.f(.55)]),
           L("btn", text="✈️ Telegram se login", x=540, y=1320, w=760, fs=46, t0=c.f(.3), z=30),
           L("img", src=im("s32i3shield.webp"), x=840, y=1560, w=240, t0=c.f(.68), z=45),
           L("pill", text="✅ Login ho gaya", x=540, y=1480, fs=44, bg="#22c55e", t0=c.f(.7), z=46),
           mascot("thumb", 230, 1640, 320, c.f(.5))]
    lay += tapf(540, 1150, c.f(.55))
    return dict(layers=lay, sfx=[["pop", c.f(.55)], ["ding", c.f(.68)]])


def r_notif(c):
    lay = [L("img", src=im("s32i3bell.webp"), x=540, y=1050, w=380, t0=.1, shake=[c.f(.2), c.f(.5)], z=25),
           L("notif", icon=im("logo.webp"), title="🔔 ASB Rewards", sub=(c.line[:38] + ("…" if len(c.line) > 38 else "")), x=540, y=640, w=900, fs=30, t0=c.f(.2), z=40, **{"in": "drop"}),
           L("notif", icon=im("ic_bonus.webp"), title="🎁 Naya inaam!", sub="Abhi app kholo", x=540, y=800, w=900, fs=30, t0=c.f(.5), z=41, **{"in": "drop"}),
           mascot("shock", 540, 1560, 380, c.f(.25))]
    return dict(layers=lay, sfx=[["ding", c.f(.2)], ["ding", c.f(.5)]])


def r_approve(c):
    lay = [L("img", src=im("s32i3shield.webp"), x=540, y=900, w=440, t0=.1, loop="pulse", z=25),
           L("pill", text="✅ 100% SAFE", x=540, y=1220, fs=64, bg="#22c55e", t0=c.f(.4), shake=[c.f(.42)], z=40, **{"in": "drop"}),
           mascot("thumb", 540, 1600, 360, c.f(.25)), confetti(540, 1220, c.f(.42), seed=23)]
    return dict(layers=lay, sfx=[["pop", .1], ["win", c.f(.42)]])


def r_time(c):
    h = c.nums.get("hrs") or 24
    lay = [L("img", src=im("ui5_stopwatch.webp") or im("ic_gametime.webp"), x=540, y=900, w=380, t0=.1, loop="swing", z=25),
           L("count", x=540, y=1240, w=800, fs=130, n0=h, n1=0, c0=c.f(.2), c1=c.f(.75), suf=" ghante", t0=.15, z=40),
           mascot("think", 240, 1620, 320, .3, t1=c.f(.78)), mascot("party", 240, 1620, 340, c.f(.8), **{"in": "pop"}),
           L("img", src=im("ic_bonus.webp"), x=830, y=1600, w=260, t0=c.f(.8), z=30)]
    return dict(layers=lay, sfx=[["rise", c.f(.2)], ["ding", c.f(.78)]])


def r_free(c):
    lay = [L("img", src=c.pick(["ic_bonus.webp", "wallet_chest.webp", "s32fxchest.webp", "s32cnchest.webp"]), x=540, y=950, w=480, t0=.1, shake=[c.f(.3)], z=25),
           L("text", text="FREE!", x=540, y=640, w=900, fs=170, color="#ffd23f", t0=c.f(.15), loop="pulse", z=40),
           confetti(540, 950, c.f(.35), seed=29), mascot("party", 540, 1580, 380, c.f(.3))]
    return dict(layers=lay, sfx=[["pop", c.f(.15)], ["win", c.f(.35)]])


def r_generic(c):
    """Koi khaas baat na mili: line ke shabd se image dhundo (filename), warna mascot + bade shabd."""
    words = [w for w in re.findall(r"[a-zA-Z]{3,}", c.line.lower()) if w not in STOP]
    found = []
    for w in words:
        for p in sorted((ROOT / "static" / "brand").rglob(f"*{w}*")):
            if p.suffix in (".webp", ".png", ".jpg") and "_at" not in p.stem and not p.stem.startswith("at_"):
                found.append("../../" + str(p.relative_to(ROOT)).replace(os.sep, "/"))
                break
    found = list(dict.fromkeys(found))[:3]
    lay = []
    if not found:  # app ki bahut si cheezein ek saath (collage)
        pool = c.pick(ICONS + GAME_ICONS + BADGES[:4], 9)
        for i, f in enumerate(pool):
            lay.append(L("img", src=f, x=230 + (i % 3) * 310, y=700 + (i // 3) * 290, w=230, t0=.15 + i * c.d * .07, loop="float", ph=i * .5, z=25))
        lay.append(mascot(c.rng.choice(["party", "thumb", "phone"]), 540, 1650, 330, c.f(.55)))
        return dict(layers=lay, sfx=[["pop", .15 + i * c.d * .07] for i in range(9)])
    for i, f in enumerate(found):
        x = 540 if len(found) == 1 else 250 + i * (580 / max(1, len(found) - 1))
        lay.append(L("img", src=f, x=x, y=900 + (i % 2) * 120, w=420 if len(found) == 1 else 300, t0=.15 + i * .3, loop="float", ph=i, z=25))
    kws = [w for w in re.split(r"[\s,]+", re.sub(r"[।.!?:]", "", c.line)) if len(w) > 3 and w.lower() not in STOP][:3]
    for i, w in enumerate(kws):
        lay.append(L("pill", text=w, x=[270, 810, 540][i], y=[1250, 1250, 1380][i], fs=48, bg=["#7c5cff", "#ff3d71", "#22c55e"][i], t0=c.f(.35) + i * .25, z=35))
    lay.append(mascot(c.rng.choice(["thumb", "phone", "search"]), 540, 1640, 340, c.f(.2)))
    return dict(layers=lay, sfx=[["pop", .15], ["pop", c.f(.35)], ["pop", c.f(.35) + .25]])


def r_appshot(c):
    """Mini App ki ASLI screen phone me — zoom, ungli button dabati hai, phir us cheez ka icon phone se bahar."""
    sh = c.shot
    W, ar = 560, 726 / 390
    ih = W * ar
    pw, ph = W + 28, int(ih * .9) + 28
    px, py = 420, 1150
    tap = sh.get("tap")
    lay = []
    if tap:
        fx, fy = tap[0] + tap[2] / 2, tap[1] + tap[3] / 2
        sc = 1.55
        zoom = [[0, 1, .5, .5], [c.f(.3), 1, .5, .5], [c.f(.55), sc, fx, fy], [c.d, sc, fx, fy]]
        H = ph - 28
        tx = min(0, max(W - W * sc, W / 2 - fx * W * sc))
        ty = min(0, max(min(0, H - ih * sc), H / 2 - fy * ih * sc))
        sx = px - pw / 2 + 14 + tx + fx * W * sc
        sy = py - ph / 2 + 14 + ty + fy * ih * sc
        lay.append(L("phone", src=sh["src"], x=px, y=py, w=pw, h=ph, ar=ar, zoom=zoom, ring=tap, ringAt=c.f(.55), t0=0, z=20, **{"in": "rise"}))
        lay += tapf(sx, sy, c.f(.68))
    else:
        lay.append(L("phone", src=sh["src"], x=px, y=py, w=pw, h=ph, ar=ar, zoom=[[0, 1, .5, 0], [c.f(.4), 1, .5, 0], [c.d, 1.3, .5, .55]], t0=0, z=20, **{"in": "rise"}))
    ic = ICON_OF.get(c.allc[0] if c.allc else "", "ic_bonus.webp")
    lay += [L("img", src=im(ic) or im("ic_bonus.webp"), x=880, y=820, w=230, t0=c.f(.75), z=40, **{"in": "fly"}, **{"from": [px, py]}, loop="float"),
            mascot("point", 900, 1600, 300, c.f(.2), z=40)]
    return dict(layers=lay, sfx=[["whoosh", .05], ["pop", c.f(.68)], ["ding", c.f(.75)]])


def r_end(c, users=0, bot="@ASBFreeCodesBot"):
    lay = [L("img", src=im("logo.webp"), x=540, y=760, w=760, t0=.1, loop="pulse", z=30),
           L("btn", text="🔎 Telegram par search karo", x=540, y=1060, w=880, fs=46, c="v", t0=.5, z=35),
           L("type", text=bot, x=540, y=1200, w=900, fs=66, color="#ffd23f", t0=.8, cps=18, z=36, **{"in": "fade"}),
           mascot("bye", 540, 1580, 380, .3)]
    if users >= 100:
        lay.append(L("pill", text=f"👥 {users:,}+ log jud chuke", x=540, y=1330, fs=40, bg="#22c55e", t0=1.3, z=36))
    lay.append(confetti(540, 760, .4, seed=31))
    return dict(layers=lay, sfx=[["pop", .1], ["pop", .5], ["ding", 1.2]])


RECIPES = {"points": r_points, "money": r_money, "refer": r_refer, "giveaway": r_giveaway, "drop": r_drop, "wheel": r_wheel, "daily": r_daily, "task": r_task,
           "creator": r_creator, "video": r_video, "bot": r_bot, "website": r_website, "contest": r_contest, "badge": r_badge, "game": r_game, "login": r_login,
           "notif": r_notif, "approve": r_approve, "time": r_time, "free": r_free}
ICON_OF = {"points": "s32cnstack.webp", "money": "wallet_coins.webp", "refer": "s32i3friends.webp", "giveaway": "ic_bonus.webp", "drop": "s32i3rocket.webp",
           "wheel": "s32i3wheel.webp", "daily": "s32i3cal.webp", "task": "ic_gametask.webp", "creator": "ic_creator.webp", "video": "s32i3play.webp",
           "bot": "s32i3mega.webp", "website": "s32i3search.webp", "contest": "s32i3trophy.webp", "badge": "badge_6.webp", "game": "ic_games.webp",
           "login": "s32i3shield.webp", "notif": "s32i3bell.webp", "approve": "s32i3shield.webp", "time": "ui5_stopwatch.webp", "free": "s32i3gift.webp"}


# ---------- Hindi awaaz (Devanagari) ----------
DICT = {"app": "ऐप", "points": "पॉइंट्स", "point": "पॉइंट", "pts": "पॉइंट्स", "free": "फ्री", "code": "कोड", "giveaway": "गिवअवे", "entry": "एंट्री", "bot": "बॉट",
        "telegram": "टेलीग्राम", "game": "गेम", "games": "गेम्स", "video": "वीडियो", "refer": "रेफर", "dost": "दोस्त", "aur": "और", "kaise": "कैसे", "kare": "करें",
        "karo": "करो", "kholo": "खोलो", "dabao": "दबाओ", "milte": "मिलते", "milta": "मिलता", "milega": "मिलेगा", "hain": "हैं", "hai": "है", "ho": "हो", "me": "में",
        "mein": "में", "par": "पर", "se": "से", "ka": "का", "ki": "की", "ke": "के", "ko": "को", "ye": "ये", "yeh": "यह", "aap": "आप", "apna": "अपना", "apni": "अपनी",
        "apne": "अपने", "roz": "रोज़", "paise": "पैसे", "paisa": "पैसा", "kamao": "कमाओ", "kamai": "कमाई", "home": "होम", "wallet": "वॉलेट", "redeem": "रिडीम",
        "withdraw": "विड्रॉ", "upi": "यूपीआई", "bank": "बैंक", "daily": "डेली", "bonus": "बोनस", "task": "टास्क", "tasks": "टास्क", "drop": "ड्रॉप", "claim": "क्लेम",
        "creator": "क्रिएटर", "post": "पोस्ट", "views": "व्यूज़", "website": "वेबसाइट", "link": "लिंक", "bio": "बायो", "abhi": "अभी", "join": "जॉइन", "search": "सर्च",
        "sabse": "सबसे", "pehle": "पहले", "phir": "फिर", "bas": "बस", "naya": "नया", "nayi": "नई", "level": "लेवल", "badge": "बैज", "wheel": "व्हील", "spin": "स्पिन",
        "dekho": "देखो", "bhejo": "भेजो", "daalo": "डालो", "jeeto": "जीतो", "inaam": "इनाम", "kya": "क्या", "kyun": "क्यों", "chahiye": "चाहिए", "tak": "तक",
        "din": "दिन", "ghante": "घंटे", "har": "हर", "sirf": "सिर्फ", "bilkul": "बिल्कुल", "asb": "ए एस बी", "rewards": "रिवॉर्ड्स", "ji": "जी", "haan": "हाँ", "nahi": "नहीं",
        "start": "स्टार्ट", "invite": "इनवाइट", "check": "चेक", "in": "इन", "streak": "स्ट्रीक", "jaante": "जानते", "jaye": "जाए", "jaaye": "जाए", "kamaye": "कमाएं",
        "kamaen": "कमाएं", "to": "तो", "asbfreecodesbot": "ए एस बी फ्री कोड्स बॉट", "online": "ऑनलाइन", "asbrewards": "ए एस बी रिवॉर्ड्स", "mini": "मिनी",
        "button": "बटन", "click": "क्लिक", "tap": "टैप", "kaam": "काम", "khelo": "खेलो", "jaldi": "जल्दी", "sab": "सब", "log": "लोग", "wala": "वाला", "wali": "वाली",
        "wale": "वाले", "dabaye": "दबाएं", "kholen": "खोलें", "karein": "करें", "kijiye": "कीजिए", "liye": "लिए", "tab": "टैब", "profile": "प्रोफाइल", "upload": "अपलोड",
        "submit": "सबमिट", "approve": "अप्रूव", "fire": "फायर", "clip": "क्लिप", "channel": "चैनल", "group": "ग्रुप", "notification": "नोटिफिकेशन", "on": "ऑन",
        "rakho": "रखो", "milenge": "मिलेंगे", "mil": "मिल", "jayenge": "जाएंगे", "gaye": "गए", "gaya": "गया", "hoga": "होगा", "hogi": "होगी", "dikhega": "दिखेगा", "command": "कमांड", "reel": "रील", "reels": "रील्स", "shorts": "शॉर्ट्स", "instagram": "इंस्टाग्राम",
        "youtube": "यूट्यूब", "google": "गूगल", "play": "प्ले", "login": "लॉगिन", "account": "अकाउंट", "contest": "कॉन्टेस्ट", "winner": "विनर", "top": "टॉप",
        "bhi": "भी", "bhai": "भाई", "kuch": "कुछ", "bahut": "बहुत", "aaya": "आया", "aayi": "आई", "aaye": "आए", "naye": "नए", "saath": "साथ", "sath": "साथ",
        "dosto": "दोस्तों", "doston": "दोस्तों", "khel": "खेल", "khelo": "खेलो", "sakte": "सकते", "sakta": "सकता", "sakti": "सकती", "crown": "क्राउन",
        "rocket": "रॉकेट", "ludo": "लूडो", "carrom": "कैरम", "chess": "चेस", "puzzle": "पज़ल", "milta": "मिलता", "milti": "मिलती", "lo": "लो", "do": "दो",
        "karna": "करना", "karte": "करते", "kar": "कर", "raha": "रहा", "rahe": "रहे", "rahi": "रही", "tha": "था", "thi": "थी", "the": "थे", "hota": "होता",
        "hoti": "होती", "hote": "होते", "jaise": "जैसे", "kitne": "कितने", "kitna": "कितना", "kab": "कब", "jab": "जब", "kaun": "कौन", "kahan": "कहाँ",
        "yahan": "यहाँ", "wahan": "वहाँ", "ab": "अब", "fir": "फिर", "jaldi": "जल्दी", "pakka": "पक्का", "pakke": "पक्के", "sach": "सच", "mast": "मस्त",
        "zabardast": "ज़बरदस्त", "shandaar": "शानदार", "dekhiye": "देखिए", "jaaniye": "जानिए", "jaano": "जानो", "samjho": "समझो", "seekho": "सीखो",
        "paao": "पाओ", "pao": "पाओ", "lijiye": "लीजिए", "dijiye": "दीजिए", "chalo": "चलो", "shuru": "शुरू", "khatam": "खत्म", "poora": "पूरा", "poore": "पूरे",
        "pura": "पूरा", "chhota": "छोटा", "bada": "बड़ा", "badi": "बड़ी", "bade": "बड़े", "ghar": "घर", "baithe": "बैठे", "mobile": "मोबाइल", "phone": "फोन",
        "hindi": "हिंदी", "india": "इंडिया", "users": "यूज़र्स", "user": "यूज़र", "member": "मेंबर", "members": "मेंबर्स", "number": "नंबर", "aaj": "आज",
        "kal": "कल", "hafte": "हफ्ते", "mahine": "महीने", "saal": "साल", "lakh": "लाख", "hazaar": "हज़ार", "sau": "सौ", "wala": "वाला", "drops": "ड्रॉप्स",
        "badge": "बैज", "badges": "बैज", "crown": "क्राउन", "trophy": "ट्रॉफी", "safe": "सेफ", "trusted": "ट्रस्टेड", "real": "रियल", "asli": "असली", "mehnat": "मेहनत", "kismat": "किस्मत"}


def _translit_google(words):
    """Roman shabd -> Devanagari (Google Input Tools, har shabd alag). Fail ho to jitna mila utna."""
    out = {}
    try:
        import requests
        ses = requests.Session()
        url = "https://inputtools.google.com/request"
        for w in words[:80]:
            try:
                r = ses.get(url, params={"text": w, "itc": "hi-t-i0-und", "num": 1, "cp": 0, "cs": 1, "ie": "utf-8", "oe": "utf-8"}, timeout=8)
                j = r.json()
                if j and j[0] == "SUCCESS" and j[1] and j[1][0][1]:
                    out[w.lower()] = j[1][0][1][0]
                elif not out:
                    print("translit:", r.status_code, r.text[:160], flush=True)
            except Exception as e:
                print("translit word fail:", w, repr(e)[:120], flush=True)
                if not out:
                    break
    except Exception as e:
        print("translit fail:", repr(e), flush=True)
    print(f"translit: {len(out)}/{len(words)} shabd Hindi me", flush=True)
    return out


def to_hindi(lines):
    """Har line Devanagari me (ElevenLabs Hindi sahi bole). Emoji / * hataye, ankde Hindi shabd."""
    clean = []
    for t in lines:
        t = re.sub(r"[*_`#]", "", t or "")
        t = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d]", "", t)
        t = re.sub(r"^\s*([^:：]{2,40})[:：]\s+", lambda m: m.group(1) + " — ", t)
        t = re.sub(r"₹\s*([\d,]+)", r"\1 रुपये", t).replace("₹", " रुपये ").replace("@", " ")
        t = re.sub(r"(?<![\w\u0900-\u097F])/([A-Za-z]\w*)", r"स्लैश \1", t).replace("/", " या ")
        clean.append(re.sub(r"\s+", " ", t).strip())
    roman = sorted({w.lower() for t in clean for w in re.findall(r"[A-Za-z][A-Za-z']*", t)})
    mp = {w: DICT[w] for w in roman if w in DICT}
    rest = [w for w in roman if w not in mp]
    if rest and os.environ.get("NO_TRANSLIT") != "1":
        mp.update(_translit_google(rest))

    def conv(t):
        t = re.sub(r"[A-Za-z][A-Za-z']*", lambda m: mp.get(m.group(0).lower(), m.group(0)), t)
        t = re.sub(r"\d[\d,]*", lambda m: hn(int(m.group(0).replace(",", ""))) if len(m.group(0).replace(",", "")) < 9 else m.group(0), t)
        t = re.sub(r"\s+", " ", t).strip()
        if t and t[-1] not in "।!?.…":
            t += "।"
        return t
    return [conv(t) for t in clean]


def voice_secs(txt: str) -> float:
    return len(re.findall(r"\S+", txt or "")) / 2.6


# ---------- poori reel ----------
def build_story(data: dict, shots_meta: dict | None = None):
    sc_ = parse_script(data.get("script") or "")
    steps = sc_["steps"][:6]
    seed = int(hashlib.md5((sc_["hook"] + "|".join(steps) + datetime.now().strftime("%Y%m%d")).encode()).hexdigest()[:8], 16)
    rng = random.Random(seed)
    shots_meta = shots_meta or {}
    bot = data.get("bot") or "@ASBFreeCodesBot"
    users = int(data.get("users") or 0)
    end_line = sc_["end"] or f"Telegram par search karo {bot} — bilkul free!"
    vo_lines = [sc_["hook"]] + steps + [end_line]

    # har scene kitna lamba (awaaz ke hisaab se), total 20-30 sec
    ds = [min(3.6, max(2.4, .6 + voice_secs(sc_["hook"])))]
    ds += [min(5.5, max(3.0, .9 + voice_secs(s))) for s in steps]
    ds.append(3.4)
    tot = sum(ds)
    if tot < 20:
        k = (20 - ds[0] - ds[-1]) / max(.1, sum(ds[1:-1]))
        ds = [ds[0]] + [min(8.5, x * k) for x in ds[1:-1]] + [ds[-1]]
    elif tot > 30:
        k = (30 - ds[0] - ds[-1]) / max(.1, sum(ds[1:-1]))
        ds = [ds[0]] + [max(2.6, x * k) for x in ds[1:-1]] + [ds[-1]]
    ds = [round(x, 2) for x in ds]

    allc = []
    for s in steps:
        allc += concepts_of(s)
    allc = list(dict.fromkeys(allc))
    scenes, used, prev, picked = [], {}, None, []
    hk = r_hook(Ctx(sc_["hook"], ds[0], rng, {}, 0, allc=allc))
    scenes.append({"id": "hook", "d": ds[0], "cap": hook_cap(sc_["hook"]), "capFs": 66 if len(hook_cap(sc_["hook"])) <= 30 else (58 if len(hook_cap(sc_["hook"])) <= 60 else 50), "grad": GRADS[0], **hk})
    shot_used = {}
    for i, s in enumerate(steps, 1):
        scs = concept_scores(s)
        cs = [n for n, _ in scs]
        name = cs[0] if cs else None
        if name and name == prev and len(scs) > 1 and scs[1][1] == scs[0][1]:
            name = cs[1]
        occ = used.get(name, 0)
        used[name] = occ + 1
        hi_words = [w for n in cs[:2] for w in dict(CONCEPTS)[n]] if cs else []
        cap = short_cap(s, hi_words)
        low = s.lower()
        feat = SHOT_OF.get(name)
        shots = shots_meta.get(feat) or []
        shot = None
        if shots:
            k = shot_used.get(feat, 0)
            cand = shots[k % len(shots)]
            if (D / cand["src"]).exists():
                shot = {"src": cand["src"], "tap": cand.get("tap")}
        ui = any(w in low for w in UI_WORDS)
        ctx = Ctx(s, ds[i], rng, nums_of(s), occ, shot, cs or allc)
        if name == "website":
            r = r_website(ctx)
        elif name == "bot":
            r = r_bot(ctx, cap)
        elif shot and (ui or occ >= 1) and name not in ("bot", "video") and not (name == "game" and any(w in low for ws, _, _ in GAME_NAMED for w in ws)):
            r = r_appshot(ctx)
            shot_used[feat] = shot_used.get(feat, 0) + 1
            name = f"{name}+asli screen"
        elif name in RECIPES:
            r = RECIPES[name](ctx)
        else:
            r = r_generic(ctx)
            name = name or "generic"
        picked.append(name)
        prev = name.split("+")[0]
        scenes.append({"id": f"s{i}", "step": i, "d": ds[i], "cap": cap, "capFs": 66 if len(cap) <= 30 else 56, "grad": GRADS[i % len(GRADS)], **r})
    en = r_end(Ctx(end_line, ds[-1], rng, {}, 0), users, bot)
    scenes.append({"id": "end", "d": ds[-1], "cap": short_cap(end_line) if sc_["end"] else "Abhi join karo — *100% FREE* 👇", "grad": GRADS[1], **en})
    for s in scenes:
        s["sfx"] = [x for x in s.get("sfx", []) if x and x[1] is not None and x[1] < s["d"]]
        if s.get("bgimg") is None:
            s["bgimg"] = rng.choice(ims(BGS)) if rng.random() < .55 else None
    reel = {"day": seed % 1000 + 1, "feature": "story", "tpl": "story_tpl.html", "music_vol": 0.5, "steps": len(steps), "scenes": scenes}
    return reel, vo_lines, picked, sc_, len(sc_["steps"]) - len(steps)


def needed_shots(script: str):
    sc_ = parse_script(script)
    out = set()
    for s in sc_["steps"][:6]:
        for c in concepts_of(s)[:2]:
            if SHOT_OF.get(c):
                out.add(SHOT_OF[c])
    return sorted(out)


VOICE_PROMPT = ("Young Indian male voice, 20-25 saal, energetic aur friendly, YouTube Shorts / Reels jaisa tez aur saaf Hindi. "
                "Hook line excited aur curious, beech ki lines confident, aakhri line khush aur inviting. Background noise nahi.")


def make(data: dict, chat: str, dry: bool):
    script = data.get("script") or ""
    meta = {}
    if os.environ.get("NO_CAPTURE") != "1":
        try:
            from capture import capture
            need = needed_shots(script)
            if need:
                meta = capture(need)
        except Exception as ce:
            print("capture fail — sirf images:", repr(ce), flush=True)
    reel, vo_lines, picked, sc_, dropped = build_story(data, meta)
    name = "story_reel"
    (D / f"{name}.json").write_text(json.dumps(reel, ensure_ascii=False, indent=1), encoding="utf-8")
    run([sys.executable, "audio.py", f"{name}.json"])
    run([sys.executable, "render.py", f"{name}.json", "scenes"])
    out = D / "ASB-Story-reel.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{name}_video.mp4", "-i", f"{name}_audio.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)])
    tm = timings(reel)
    hi = to_hindi(vo_lines)
    total = sum(s["d"] for s in reel["scenes"])
    rows = []
    for (sid, a, b), line, s in zip(tm, hi, reel["scenes"]):
        lab = "Hook" if sid == "hook" else ("End" if sid == "end" else f"Scene {s.get('step')}")
        rows.append(f"[{a:04.1f}–{b:04.1f}s] {lab} ({b - a:.1f}s)\n{line}")
    voice = "\n\n".join(rows)
    plain = "\n".join(hi)
    shown = "\n".join(f"{i}. {p}" for i, p in enumerate(picked, 1))
    caption = (f"{sc_['hook']}\n\n" + "\n".join(f"✅ {short_cap(x)}" for x in sc_["steps"][:6]) +
               f"\n\n👉 Telegram par search karo: {data.get('bot') or '@ASBFreeCodesBot'}\nApp 100% FREE · link bio me 👆\n\n#ASBRewards #FreeRedeemCode #EarnMoneyOnline #ReelsIndia")
    print(voice, "\n\n", shown, "\n\n", caption, flush=True)
    if dry or not chat:
        print("DRY RUN — Telegram par nahi bheja:", out)
        return out
    with open(out, "rb") as fh:
        tg_send("sendVideo", {"chat_id": chat, "caption": f"🎬 Aapki script wali reel ready ({total:.0f} sec, {len(reel['scenes'])} scene)" +
                              (f"\n⚠️ {dropped} line chhod di (max 6 scene)" if dropped else ""),
                              "supports_streaming": "true", "width": "1080", "height": "1920"}, {"video": (out.name, fh, "video/mp4")})
    tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML",
                            "text": "🎙 <b>ElevenLabs awaaz</b>\n\n<b>1. Voice prompt</b> (Voice Design / style me daalo):\n<pre>" + html.escape(VOICE_PROMPT) + "</pre>\n"
                                    "<b>2. Settings:</b> Model <i>Eleven Multilingual v2</i> (ya v3), Stability ~45%, Similarity ~75%, Style ~30%, Speed 1.05\n\n"
                                    "<b>3. Ye text paste karo</b> (ek saath, har line apne scene ki):\n<pre>" + html.escape(plain) + "</pre>"})
    tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML",
                            "text": "⏱ <b>Har scene ka time</b> (awaaz isi hisaab se jodo):\n\n<pre>" + html.escape(voice) + "</pre>\n\n🎞 <b>Video me kya dikhaya:</b>\n<pre>" + html.escape(shown) + "</pre>"})
    tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML", "text": "📝 <b>Instagram caption</b> (daba kar copy):\n\n<pre>" + html.escape(caption) + "</pre>"})
    return out


def main():
    data = json.loads(os.environ.get("REEL_DATA") or (Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1 else "{}"))
    chat = str(data.get("chat") or os.environ.get("REEL_CHAT", ""))
    dry = os.environ.get("DRY_RUN") == "1"
    try:
        make(data, chat, dry)
    except Exception as e:
        print("FAILED:", repr(e), flush=True)
        if chat and not dry and os.environ.get("BOT_TOKEN"):
            try:
                tg_send("sendMessage", {"chat_id": chat, "text": f"⚠️ Reel nahi bani: {str(e)[:300]}\nGitHub → Actions → Reel me detail dekho, ya /reelmake dobara chalao."})
            except Exception:
                pass
        raise


if __name__ == "__main__":
    main()
