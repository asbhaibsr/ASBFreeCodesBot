# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
#  Ref: 0x6173
# ──────────────────────────────────────────────────────────────
"""
ASB Rewards Bot (@ASBFreeCodesBot)  —  Telegram rewards bot
Stack : Python 3.12 + aiogram 3 + MongoDB Atlas (PyMongo Async) + aiohttp website
Deploy: Koyeb (free web service)  ->  website + health server on $PORT
Bot   : http://t.me/ASBFreeCodesBot

Features: Giveaway codes, lock system, referral tickets, daily streak bonus,
human verification (captcha), sponsor channels, leaderboard, random winner,
promo broadcast (with button), winner proof post, website + Telegram Mini App.
v2.1: multi-platform links, winner date/time, edit + repost giveaway, multi-winner,
      entry-close at winner time, 1-hour reminder, past-winners proof button.
v3  : wallet (refer = Rs 0.20), invite code (= Telegram ID), withdraw (UPI/bank/mobile) with
      user confirm, weekly leaderboard prizes, small-caps menu, new-user log (batched),
      blocked-winner auto replacement, result post with participants (quote style).
v4  : paise ka ledger (har credit/debit ka record), invite-code anti-fraud (48h, attempts limit,
      confirm), refer 3 din baad pakka (pending), refer tracker, multi-admin withdraw, proof post,
      FAQ + problem report, simple Hinglish messages, welcome image + video links (admin se set),
      Mini App 5 tab me, admin: /balance /adjust /refs /dash.
v5  : Bonus Wheel (pehle 'Lucky Spin'), sponsor tasks (ads), withdraw gate (3 pakke dost).
v6.1: naya Mini App (icon grid, alag tabs, notification), code bot + app dono me, aaj ke 4 kaam, hafte ka
      mission, levels, streak freeze, ticket shop, Bonus Points Hour, 'wapas aao' DM, live payouts,
      admin: /funnel /user /deleteuser /boost /updatemsg, segment + schedule broadcast, FAQ, fraud alert.
"""

import asyncio
import contextvars
import functools
import hashlib
import math
import html
import inspect
import logging
import os
import random
import re
import secrets
import sys
import time
import aiohttp  # v16.4: upload-site post task check
from collections import deque
from datetime import date, datetime, timedelta, timezone
from typing import Awaitable, Callable, Optional
from urllib.parse import quote

from aiogram import BaseMiddleware, Bot, Dispatcher, F, Router
from aiogram.client.default import DefaultBotProperties
from aiogram.client.session.middlewares.base import BaseRequestMiddleware
from aiogram.enums import ParseMode
from aiogram.exceptions import (
    TelegramAPIError,
    TelegramBadRequest,
    TelegramForbiddenError,
    TelegramNetworkError,
    TelegramRetryAfter,
)
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.types import (
    BotCommand,
    BufferedInputFile,
    BotCommandScopeAllPrivateChats,
    BotCommandScopeChat,
    CallbackQuery,
    Chat,
    ChatMemberUpdated,
    ErrorEvent,
    FSInputFile,
    InlineKeyboardButton,
    InlineQuery,
    InlineQueryResultArticle,
    InlineQueryResultPhoto,
    InputTextMessageContent,
    InlineKeyboardMarkup,
    MenuButtonWebApp,
    Message,
    MessageId,
    User,
    WebAppInfo,
)
from aiogram.methods import (
    AnswerCallbackQuery, CopyMessage, EditMessageCaption, EditMessageMedia, EditMessageReplyMarkup, EditMessageText, ForwardMessage,
    SendAnimation, SendAudio, SendDocument, SendMediaGroup, SendMessage, SendPhoto, SendSticker, SendVideo, SendVoice,
)
import pymongo
from pymongo import AsyncMongoClient, ReturnDocument
from pymongo.errors import ConfigurationError, DuplicateKeyError, OperationFailure, ServerSelectionTimeoutError
from aiogram.dispatcher.event.bases import SkipHandler   # v86: catch-all ke baad wale commands bhi chalein
import freerecharge   # v110: 🎁 Free Recharge giveaway page (asbrewards.online/freerecharge) — alag file
import khadaan   # v106: ⛏ ASB Khadaan (gufa me gudda khud khudai karta hai) — alag file
import utsav     # v0: 🎉 tyohaar event + 📰 launch posters — alag file
import junkdb   # v85: 🗑 kachra DB (Asad ka diya purana band bot ka free MongoDB) — URI sirf Asad deta hai

import site_app
from site_app import (
    DB_HEALTH, db_note_fail, is_db_conn_error,
    APP_UID_BASE, disp_name, eff_streak, fmt_when, friend_rows, gw_links, link_label, link_text, ref_pending, short_name,
    week_end_dt, week_key, week_start_ist,
)

try:  # local testing ke liye .env support (Koyeb par env variables use hote hain)
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass

# ======================================================================
#  CONFIG / VARIABLES
# ======================================================================
BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()          # BotFather se (SECRET)
MONGO_URI = os.getenv("MONGO_URI", "").strip()          # MongoDB Atlas URI (SECRET)
DB_NAME = os.getenv("DB_NAME", "asb_freecodes_bot")

BOT_NAME = "ASB Rewards Bot"
BOT_LINK = os.getenv("BOT_LINK", "http://t.me/ASBFreeCodesBot")
BOT_USERNAME = BOT_LINK.rstrip("/").split("/")[-1]

WEBSITE_URL = os.getenv(
    "WEBSITE_URL", "https://worrying-theodosia-asbhaibsr-5d8015e1.apps.mistral.run"
).rstrip("/")

ADMIN_ID = int(os.getenv("ADMIN_ID", "7315805581"))
SUPPORT_USERNAME = os.getenv("SUPPORT_USERNAME", "@asbhaibsr")
SUPPORT_LINK = f"https://t.me/{SUPPORT_USERNAME.lstrip('@')}"

# ---- Play Store / Meta safe wording (v21)
BOT_DISPLAY_NAME = os.getenv("BOT_DISPLAY_NAME", "ASB Rewards Bot")      # Telegram par dikhne wala naam (username same)
SPONSOR_NOTE = ("Giveaway hamari taraf se hai — Google, Instagram/Meta ya Telegram iske sponsor nahi hain. "
                "Google Play, Google LLC ka trademark hai.")
SPONSOR_NOTE_EN = ("Run by us — Google, Instagram/Meta and Telegram are not sponsors. "        # v108: channel posts English
                   "Google Play is a trademark of Google LLC.")
# Admin jab giveaway / drop / task / notice banaye to ye shabd na likhe (gambling jaisa lagta hai — ads / Play Store reject)
RISKY_WORDS = ("jeeto", "jeetne", "jeet lo", "jeeta", "lucky", "jackpot", "casino", "bet", "betting", "satta", "lottery",
               "gamble", "gambling", "rummy", "teen patti", "paise kamao", "paisa kamao", "paise jeeto", "free money",
               "guaranteed", "double paisa", "paisa double", "cash prize", "100% jeet")
_RISKY_RE = re.compile(r"(?<![a-z])(" + "|".join(                   # 'luckydraw' bhi pakdo, par 'better' / 'sattar' nahi
    re.escape(w) + (r"(?![a-z])" if w in ("bet", "satta") else "") for w in sorted(RISKY_WORDS, key=len, reverse=True)) + ")")
RISKY_HINT = ""      # v0 (Asad): "savdhani wale sab mat lagao" — admin ko shabdon ki chetavni band (sirf Telegram, malik wahi)


def risky_words(text) -> list:
    """Text me jo risky shabd mile unki list (chhote akshar, bina duplicate)."""
    found = []
    for w in _RISKY_RE.findall((text or "").lower()):
        if w not in found:
            found.append(w)
    return found


def risky_warn(found: list) -> str:
    return ("⚠️ <b>Dhyan do:</b> is text me <b>" + esc(", ".join(found)) + "</b> likha hai.\n"
            "Aise shabd gambling jaise lagte hain — Play Store / Instagram ads reject kar sakte hain.\n\n"
            "✏️ Badal kar dobara bhejo. Phir bhi yahi rakhna hai to <b>same message dobara</b> bhej do.\n\n" + RISKY_HINT)

TASK_CHANNEL_LINK = os.getenv("TASK_CHANNEL_LINK", "https://t.me/asfreecodes")
TASK_CHANNEL_ID = int(os.getenv("TASK_CHANNEL_ID", "-1002892671107"))

LOG_CHANNEL_LINK = os.getenv("LOG_CHANNEL_LINK", "https://t.me/+Te9_yU3XUQE4MTg1")
LOG_CHANNEL_ID = int(os.getenv("LOG_CHANNEL_ID", "-1003099940809"))
PROOF_REVIEW_CHAT_ID = int(os.getenv("PROOF_REVIEW_CHAT_ID", "0") or 0)     # task proof (screenshot) yahan aate hain; 0 = LOG_CHANNEL_ID

MAX_WRONG_ATTEMPTS = int(os.getenv("MAX_WRONG_ATTEMPTS", "3"))   # isse zyada galat => lock
LOCK_HOURS = int(os.getenv("LOCK_HOURS", "6"))
SEND_RATE = float(os.getenv("SEND_RATE", "25"))                  # messages / second (limit ~30)
REQUIRE_JOIN = os.getenv("REQUIRE_JOIN", "false").lower() == "true"
WINNER_NOTIFY = os.getenv("WINNER_NOTIFY", "entries").lower()    # "entries" ya "all"
PORT = int(os.getenv("PORT", "8000"))

REFERRAL_TICKETS = int(os.getenv("REFERRAL_TICKETS", "1"))       # per verified referral
MAX_BONUS_TICKETS = int(os.getenv("MAX_BONUS_TICKETS", "20"))    # random pick me cap (1 + 20)
MAX_SPONSORS = int(os.getenv("MAX_SPONSORS", "5"))
POST_WINNER_TO_CHANNEL = os.getenv("POST_WINNER_TO_CHANNEL", "true").lower() == "true"
STREAK_REWARDS = {3: 1, 7: 2, 14: 3, 30: 5}                      # streak din -> bonus tickets
DROP_TIMEOUT_MIN = float(os.getenv("DROP_TIMEOUT_MIN", "10"))     # live drop max kitni der chalega
DROP_MAX_CODES = int(os.getenv("DROP_MAX_CODES", "50"))
BULK_RATE = float(os.getenv("BULK_RATE", "12"))                    # broadcast/DM fan-out speed (msg/sec)
LUCKY_WINDOW = int(os.getenv("LUCKY_WINDOW", "10"))                 # lucky drop join window (sec)
DROP_APP_ONLY = os.getenv("DROP_APP_ONLY", "1").strip().lower() not in ("0", "no", "off", "false")
STREAK_GRACE_DAYS = int(os.getenv("STREAK_GRACE_DAYS", "0"))        # 0 = sakht (ek din miss = streak reset)
REFERRAL_REQUIRE_JOIN = False      # ab refer ke liye channel join zaroori nahi — dost ki giveaway entries se qualify hota hai
STREAK_REMIND_HOUR = int(os.getenv("STREAK_REMIND_HOUR", "20"))     # IST
STREAK_REMIND_MIN = int(os.getenv("STREAK_REMIND_MIN", "5"))        # kam se kam itni streak par reminder
STREAK_REMIND_MAX = int(os.getenv("STREAK_REMIND_MAX", "400"))
MAX_CONCURRENT_UPDATES = int(os.getenv("MAX_CONCURRENT_UPDATES", "25"))
MAX_QUEUE = int(os.getenv("MAX_QUEUE", "300"))
USER_THROTTLE_SEC = float(os.getenv("USER_THROTTLE_SEC", "0.6"))
MEM_ALERT_MB = float(os.getenv("MEM_ALERT_MB", "380"))
LOAD_ALERT_PER_MIN = int(os.getenv("LOAD_ALERT_PER_MIN", "900"))
ALERT_COOLDOWN_SEC = float(os.getenv("ALERT_COOLDOWN_SEC", "600"))
MINIAPP_LINK = os.getenv("MINIAPP_LINK", "").strip()              # optional: https://t.me/ASBFreeCodesBot/app (BotFather /newapp)
GAMES_APP_URL = os.getenv("GAMES_APP_URL", "").strip()            # v12: TRUST NOTHING games app ka download link (khali = /tn/ web game)
# v11: sab kuch Telegram Mini App me. Bot sirf /start par ek jawab deta hai; baaki notification / nudge / broadcast / referral ping band.
BOT_SILENT = os.getenv("BOT_SILENT", "1").strip().lower() not in ("0", "no", "off", "false")
# Paisa / code wale 1-to-1 DM (Redeem Code, withdraw paid/reject, proof result, admin reply, winner): 1 = DM bhi + app ke 🔔 me bhi, 0 = sirf app ke 🔔 me
BOT_TX_DM = os.getenv("BOT_TX_DM", "1").strip().lower() not in ("0", "no", "off", "false")
PAYOUT_NOTE = os.getenv("PAYOUT_NOTE", "⏳ Payout abhi slow chal raha hai — request daal sakte ho, admin ek-ek karke bhejta hai.").strip()

# ---- v3: wallet / invite / weekly leaderboard
REF_REWARD_PAISE = int(round(float(os.getenv("REF_REWARD_RS", "2")) * 100))         # har pakke refer par (200 pts)
REF_FRIEND_BONUS_P = int(os.getenv("REF_FRIEND_BONUS_PTS", "100"))                     # naye dost ko bhi (pts)
REF_COMMISSION_PCT = int(os.getenv("REF_COMMISSION_PCT", "10"))                        # dost ki kamai ka % hamesha (sirf 1 level)
REF_COMM_TYPES = ("spin", "ad", "ad_watch", "video", "level", "card", "offer")                  # in kamaiyon par commission
REF_FRIEND_TASKS = max(1, int(os.getenv("REF_FRIEND_TASKS", "2")))   # dost ke pehle itne task poore hon tab refer pakka
REF_GAME_SEC = 0   # v14: games ab Mini App me nahi (alag ASB Games app) — "dost 5 min game khele" wali shart band, warna refer hamesha atak jaate  # dost itne min game khele (0 = band). Games live na ho to shart nahi lagti
REF_RULE_TEXT = "verify + koi bhi 3 kaam (giveaway entry, task ya alag-alag din Daily Check-in)"   # v14.3: sirf giveaway entry par atakta tha
CHECKIN_CFG = {"on": True, "pts": [5, 5, 10, 10, 15, 15, 30]}   # v14.3: 🔥 roz ka check-in — 7 din ka chakkar (din 1..7 par itne pts). /checkin se badlo


def _gamer_tiers(raw: str) -> list:
    """'180:Gamer:1000,...' -> [[10800,'Gamer',1000], ...] (kul game minute -> second, naam, claim points)."""
    out = []
    for part in (raw or "").split(","):
        bits = [b.strip() for b in part.split(":")]
        try:
            if len(bits) >= 2 and bits[1]:
                out.append([max(60, int(float(bits[0]) * 60)), bits[1][:20], max(0, min(50000, int(bits[2]))) if len(bits) > 2 and bits[2] else 0])
        except ValueError:
            continue
    out = sorted(out)[:3]
    return out if len(out) == 3 else [[10800, "Gamer", 1000], [36000, "Pro Gamer", 2000], [90000, "Game Master", 3000]]


# 🎮 Gamer badge: is mahine ke game time se badge; har badge par mahine me EK BAAR points (ASB Rewards ki taraf se — loyalty).
# Lamba rakha hai: 3 ghante / 10 ghante / 25 ghante, roz max 2 ghante ginte hain; har mahine (IST) naye sire se.
GAMER_TIERS = _gamer_tiers(os.getenv("GAMER_TIERS", "180:Gamer:1000,600:Pro Gamer:2000,1500:Game Master:3000"))
GAMER_DAY_CAP_S = max(600, int(float(os.getenv("GAMER_DAY_CAP_MIN", "120")) * 60))   # roz kitna game time ginega
GAMER_TOP_MIN_S = 60                                   # Top Gamers list me aane ke liye is hafte kam se kam 1 min


def gamer_month() -> str:
    """Badge ka mahina (IST) — har mahine badge time + claim naye shuru."""
    return today_ist()[:7]


def gamer_month_s(u: dict, month: str) -> int:
    gm = (u or {}).get("gmo") or {}
    return int(gm.get("s") or 0) if gm.get("m") == month else 0


def gamer_claimed(u: dict, month: str) -> int:
    return int((u or {}).get("gcl") or 0) if (u or {}).get("gclm") == month else 0


def gamer_tier(sec: int) -> int:
    """Kul game second se badge number (0 = abhi koi nahi, 1..3)."""
    return sum(1 for t in GAMER_TIERS if int(sec or 0) >= t[0])


MIN_WITHDRAW_PAISE = int(round(float(os.getenv("MIN_WITHDRAW_RS", "50")) * 100))     # kam se kam withdraw
LB_PRIZES_RS = [int(x) for x in os.getenv("LB_PRIZES_RS", "15,10,5").split(",") if x.strip()]  # weekly top 3
LB_MIN_REFS = int(os.getenv("LB_MIN_REFS", "10"))                                    # prize ke liye us hafte ke min refers
GROUP_LINK = os.getenv("GROUP_LINK", "https://t.me/+DeGNFAXMuIg0MTk9")
RESULT_MAX_NAMES = int(os.getenv("RESULT_MAX_NAMES", "300"))                          # channel result me max participant naam
RESULT_STORE_NAMES = int(os.getenv("RESULT_STORE_NAMES", "1500"))                     # DB me max participant naam
REPLACE_TRIES = int(os.getenv("REPLACE_TRIES", "8"))                                  # blocked winner ke badle max naye try

# ---- v4: ledger / anti-fraud / trust
def _id_set(text: str) -> set:
    out = set()
    for x in re.split(r"[,\s]+", text or ""):
        x = x.strip()
        if x.lstrip("-").isdigit():
            out.add(int(x))
    return out


# ---- 📺 Ads (Monetag) — Admin Panel → Settings ya /ads se badlo (Koyeb env ki zarurat nahi)
DEFAULT_DIRECT_LINK = "https://uplcm.com/4/12394688"
ADS_CFG = {
    "direct": [],                                    # Direct Links (ek se zyada = baari baari / random)
    "inapp": os.getenv("INAPP_AD", "on"),            # In-App Interstitial: on / off
    "banner": os.getenv("INPAGE_AD", "off"),         # Banner (In-Page Push / Vignette): off / tg / all
    "banner_src": "https://nap5k.com/tag.min.js",
    "banner_zone": "12396616",
    "walls": [],                                     # Survey / Offer partners: [{"name", "url" (with {uid})}]
    # v16.1: 🌐 sirf WEBSITE (browser) ka Monetag zone — Telegram Mini App me TMA SDK alag chalta hai, ASB Games app me koi ad nahi
    "web": os.getenv("WEB_AD", "on"),
    "web_src": os.getenv("WEB_AD_SRC", "https://nap5k.com/tag.min.js"),        # v16.2: Monetag website In-Page Push
    "web_zone": os.getenv("WEB_AD_ZONE", "12470719"),
    "web_src2": os.getenv("WEB_AD_SRC2", "https://n6wxm.com/vignette.min.js"),  # v16.2: Monetag website Vignette
    "web_zone2": os.getenv("WEB_AD_ZONE2", "12470718"),
    "web_link": os.getenv("WEB_AD_LINK", "https://uplcm.com/4/12470717"),      # v16.2: website ka Direct Link (sponsor button)
}


def ads_public() -> dict:
    return {"direct": list(ADS_CFG["direct"]) or [DEFAULT_DIRECT_LINK], "inapp": ADS_CFG["inapp"], "banner": ADS_CFG["banner"],
            "banner_src": ADS_CFG["banner_src"], "banner_zone": ADS_CFG["banner_zone"],
            "walls": [dict(w) for w in (ADS_CFG.get("walls") or [])],
            "web": ADS_CFG.get("web", "on"), "web_src": ADS_CFG.get("web_src", ""), "web_zone": ADS_CFG.get("web_zone", ""),
            "web_src2": ADS_CFG.get("web_src2", ""), "web_zone2": ADS_CFG.get("web_zone2", ""), "web_link": ADS_CFG.get("web_link", "")}


def parse_walls(text) -> tuple:
    """'TimeWall | https://...{uid}...' har line me ek partner. (walls, galat_lines)"""
    walls, bad = [], []
    for line in str(text or "").splitlines():
        line = line.strip()
        if not line:
            continue
        name, _, url = line.partition("|") if "|" in line else ("", "", line)
        name, url = name.strip()[:24] or "Partner", url.strip()
        if re.match(r"^https://[\w.-]+\.[a-z]{2,}/\S{0,400}$", url, re.I) and "{uid}" in url:
            walls.append({"name": name, "url": url})
        else:
            bad.append(line[:60])
    return walls[:6], bad


OFFER_PTS_PER_USD = int(os.getenv("OFFER_PTS_PER_USD", "4000"))   # partner ka $1 -> user ko kitne pts (100 pts = ₹1)
OFFER_MAX_PTS = int(os.getenv("OFFER_MAX_PTS", "50000"))           # ek offer par zyada se zyada (galti / fraud se bachav)


def parse_direct_links(text) -> tuple:
    """Har line me ek link. (links, galat_lines)"""
    raw = text if isinstance(text, list) else re.split(r"[\s,]+", str(text or ""))
    good, bad = [], []
    for x in raw:
        x = str(x).strip()
        if not x or x in good:
            continue
        if re.match(r"^https://[\w.-]+\.[a-z]{2,}(/\S{0,300})?$", x, re.I):
            good.append(x)
        else:
            bad.append(x[:60])
    return good[:10], bad


def parse_ad_tag(text: str):
    """Monetag ka banner code (In-Page Push / Vignette) paste karo -> (src, zone). Sirf zone number bhi chalega."""
    t = str(text or "").strip()
    if re.fullmatch(r"\d{5,10}", t):
        return ADS_CFG["banner_src"], t
    m = re.search(r'src=["\'](https://[\w.-]+\.[a-z]{2,}/[\w./-]{1,80})["\']', t, re.I)
    z = re.search(r'data-zone=["\']?(\d{5,10})', t)
    if m and z:
        return m.group(1), z.group(1)
    v = re.search(r"s\.src\s*=\s*'https://'\s*\+\s*d\s*\+\s*'(/\d{1,4}/)'\s*\+\s*z.*?\}\)\(\s*'([\w.-]+\.[a-z]{2,})'\s*,\s*(\d{5,10})", t, re.S | re.I)
    if v:
        return f"https://{v.group(2)}{v.group(1)}{v.group(3)}", v.group(3)
    # Monetag OnClick / Multitag (function(s,u,z,p){...})(document.createElement('script'),'https://x.com/tag.min.js',123456,...)
    w = re.search(r"createElement\(\s*['\"]script['\"]\s*\)\s*,\s*['\"](https://[\w.-]+\.[a-z]{2,}/[\w./-]{1,80})['\"]\s*,\s*(\d{5,10})", t, re.I)
    if w:
        return w.group(1), w.group(2)
    return None


async def ads_save() -> None:
    await config.replace_one({"_id": "ads"}, {"_id": "ads", **ADS_CFG}, upsert=True)
    site_ctx["ads_cfg"] = ads_public()
    live_state["v"] += 1


def ads_status_text() -> str:
    b = {"off": "⛔ Band", "tg": "📱 Sirf Mini App", "all": "✅ App + Mini App"}.get(ADS_CFG["banner"], ADS_CFG["banner"])
    links = ads_public()["direct"]
    return ("📺 <b>Ads (Monetag)</b>\n\n"
            "🎁 <b>Reward ad</b> (optional — user tick + Cancel ke baad khud dekhe): bonus spin (roz limit + gap), game me dil / hint\n"
            f"⏱ <b>Auto ad</b> (4–7 min gap + leaderboard dekhne / task complete / daily bonus ke baad kabhi-kabhi; do ad ke beech kam se kam 3 min; game / wheel / popup me kabhi nahi): <b>{'✅ ON' if ADS_CFG['inapp'] != 'off' else '⛔ OFF'}</b>\n"
            f"🖼 <b>Banner</b>: <b>{b}</b> · zone {esc(ADS_CFG['banner_zone'])}\n"
            f"🔗 <b>Direct Links</b> ({len(links)}) — sirf 'Sponsored ↗' link par (tick + Cancel popup ke baad):\n"
            + "\n".join(f"  {i + 1}. <code>{esc(x)}</code>" for i, x in enumerate(links)) + "\n\n"
            "<b>Badlo:</b>\n<code>/ads inapp on</code> · <code>/ads inapp off</code>\n"
            "<code>/ads banner off</code> · <code>/ads banner tg</code> · <code>/ads banner all</code>\n"
            "<code>/ads links</code> — phir saare Direct Links bhejo (har line me ek)\n"
            "<code>/ads tag</code> — phir Monetag ka banner code paste karo\n"
            "<code>/adcheck</code> — ads aa rahe hain ya nahi, din ke hisaab se ginti\n\n"
            "📋 Surveys: PubScale approve hone par judenge.")


STAFF = {ADMIN_ID} | _id_set(os.getenv("ADMINS", ""))                               # sab admin (withdraw / wallet kaam)
INVITE_MAX_AGE_HOURS = float(os.getenv("INVITE_MAX_AGE_HOURS", "48"))                # invite code sirf itne ghante tak naye user
INVITE_MAX_WRONG = int(os.getenv("INVITE_MAX_WRONG", "5"))                           # ek din me max galat invite code
INVITE_BLOCK_HOURS = float(os.getenv("INVITE_BLOCK_HOURS", "24"))                    # limit ke baad block
REF_MATURE_DAYS = float(os.getenv("REF_MATURE_DAYS", "0"))                           # dost itne din channel me rahe tab refer pakka
REF_TASKS_NEEDED = int(os.getenv("REF_TASKS_NEEDED", "3"))                           # dost itne kaam (entry/task) kare tab refer qualify (0 = off)
REF_BURST_COUNT = int(os.getenv("REF_BURST_COUNT", "8"))                             # itne refers ...
REF_BURST_WINDOW_MIN = int(os.getenv("REF_BURST_WINDOW_MIN", "10"))                  # ... itne minute me = fraud flag
REF_NUDGE_HOURS = float(os.getenv("REF_NUDGE_HOURS", "24"))                          # adhoora dost ko yaad dilana
PROOF_CHANNEL_ID = int(os.getenv("PROOF_CHANNEL_ID", "0") or 0) or TASK_CHANNEL_ID   # (purana) payment proof yahan post hota tha
# v86: Asad ka naya "Payment Proof" channel — sirf paid proof (screenshot) + poore stats ka button
PAYPROOF_CH = int(os.getenv("PAYPROOF_CHANNEL_ID", "-1005865377021") or 0)
PAYPROOF_LINK = os.getenv("PAYPROOF_LINK", "https://t.me/+_AFQYKV8UNdjMjFl").strip()
PROOF_MAIN_ON = os.getenv("PROOF_MAIN", "on").strip().lower() not in ("0", "off", "false", "no")   # v87: main channel par chhota proof + proof channel ka button
UPI_MAX_ACCTS = int(os.getenv("UPI_MAX_ACCTS", "2") or 2)      # v86: ek UPI max 2 account
DROP_GAP_DAYS = int(os.getenv("DROP_GAP_DAYS", "1") or 0)   # v105 (Asad, 31 Dec): drop jeeta to agle 1 din koi drop nahi — dusron ko mauka
DROP_GAP = 0 if DROP_GAP_DAYS > 0 else int(os.getenv("DROP_GAP", "3") or 0)      # v86: purana niyam (drop ginti se) — sirf jab din wala band ho
WD_ETA_TEXT = os.getenv("WD_ETA_TEXT", "24-48 ghante")
REPORT_PER_HOUR = int(os.getenv("REPORT_PER_HOUR", "3"))                             # problem report limit
AUTOPOST_HOURS = float(os.getenv("AUTOPOST_HOURS", "12"))                            # channel par auto post har itne ghante
AUTOPOST_DEFAULT_ON = os.getenv("AUTOPOST", "true").strip().lower() not in ("0", "false", "off", "no")
AUTOPOST_DELETE_OLD = os.getenv("AUTOPOST_DELETE_OLD", "true").strip().lower() not in ("0", "false", "off", "no")

# ======================================================================
#  VIDEO / IMAGE LINKS  —  yahan seedha link daalo.  Khaali "" = wo button / image dikhega hi nahi.
# ======================================================================
ENTRY_VIDEO_URL = ""   # Entry kaise karein — ab Admin Panel → Settings se lagao (purani video hata di)
DROP_VIDEO_URL = ""    # Drop kaise claim karein — Admin Panel → Settings
BOT_VIDEO_URL = ""        # <-- poora bot kaise kaam karta hai: video ka link yahan daalna (baad me)
WELCOME_IMAGE_URL = ""    # <-- /start message ke saath image: image ka link yahan daalna (baad me)
LINKS = {
    "welcome_image": WELCOME_IMAGE_URL.strip(),
    "entry_video": ENTRY_VIDEO_URL.strip(),
    "drop_video": DROP_VIDEO_URL.strip(),
    "bot_video": BOT_VIDEO_URL.strip(),
    "entry_video_show": "", "drop_video_show": "", "bot_video_show": "",   # "1" = app me seedha dikhao
    "download": "",          # /dlink se set hota hai; khali = Mini App me "Coming soon"
}

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("asb-bot")


# v88 (Asad): "kahin bhi chhoti si galti aaye to bot khud bata de" — har ERROR (aur kaam ki WARNING) admin ko,
# 1 minute me ek saath (ek hi galti baar-baar = 30 min me ek baar + ginti). Token / DB pata chhupa kar.
ERRWATCH = {"q": [], "seen": {}, "on": os.getenv("ERR_ALERTS", "1").strip().lower() not in ("0", "off", "false", "no")}
_EW_NOISE = re.compile(r"FloodWait|flood control|Retry after|TelegramRetryAfter|message is not modified|query is too old|bot was blocked|"
                       r"user is deactivated|chat not found|alert \(quiet\)|alert_admin fail|ServerDisconnected|Connection reset by peer|"
                       r"Cannot connect to host api\.telegram\.org|Request timeout error|Unclosed client session|Failed to fetch updates|Sleep for|"
                       r"Connection(Reset)?Error: Connection lost|Cannot write to closing transport|ClientConnectionResetError|"
                       r"MongoClient background task encountered an error.*(NetworkTimeout|timed out|AutoReconnect)", re.I)   # v101: Atlas ka heartbeat ek baar ruka (pymongo khud dobara judta hai) — asli DB band ho to doosri galtiyan aati hain   # v90.7: user ne beech me app band kiya — galti nahi
_EW_DBDOWN = re.compile(r"ServerSelectionTimeoutError|AutoReconnect|NetworkTimeout|ConnectionFailure|"
                        r"No replica set members|mongodb\.net:\d+: (timed out|\[Errno)", re.I)
_EW_WARN = re.compile(r"fail|error|galti|exception|traceback|nahi hua|nahi gaya|timeout|invalid|denied|refused|crash", re.I)
_EW_HIDE = re.compile(r"\b\d{6,12}:[\w-]{30,}\b|mongodb(\+srv)?://\S+|X-API-Key\S*|api_key=\S+", re.I)


class _ErrWatch(logging.Handler):
    def emit(self, rec):
        try:
            if not ERRWATCH["on"] or rec.name.startswith(("aiogram.event",)) and rec.levelno < logging.ERROR:
                return
            if rec.levelno < logging.ERROR and not _EW_WARN.search(rec.getMessage()):
                return
            msg = rec.getMessage()
            if rec.exc_info and rec.exc_info[1] is not None:
                e = rec.exc_info[1]
                tb = rec.exc_info[2]
                while tb is not None and tb.tb_next is not None:
                    tb = tb.tb_next
                where = f" @{tb.tb_frame.f_code.co_name}:{tb.tb_lineno}" if tb is not None else ""
                msg += f" · {type(e).__name__}: {e}{where}"
            if _EW_NOISE.search(msg):
                return
            # v104 (Asad: "kitne sare errors"): DB tak pahunch hi nahi (Atlas / network) to har loop ka alag 🔴 nahi —
            # monitor ko turant ping karne ko kaho; 3 min se zyada band rahe to sirf EK "Database connect nahi ho raha" + wapas aane par 🟢
            if _EW_DBDOWN.search(msg):
                try:
                    DB_HEALTH["suspect"] = True
                except Exception:
                    pass
                return
            msg = _EW_HIDE.sub("***", msg)[:400]
            sig = rec.name + "|" + re.sub(r"\d+", "#", msg)[:90]
            now = time.time()
            s = ERRWATCH["seen"].get(sig)
            if s and now - s[0] < 1800:
                s[1] += 1
                return
            if len(ERRWATCH["seen"]) > 3000:
                ERRWATCH["seen"].clear()
            ERRWATCH["seen"][sig] = [now, 0]
            if len(ERRWATCH["q"]) < 60:
                ERRWATCH["q"].append(("🔴" if rec.levelno >= logging.ERROR else "🟡", rec.name, msg, sig))
        except Exception:
            pass


logging.getLogger().addHandler(_ErrWatch(level=logging.WARNING))

IST = timezone(timedelta(hours=5, minutes=30))

# shared state (Mini App server bhi yahi dicts padhta hai)
REWARD_CFG = {
    "streak": [[20, 10], [50, 20], [100, 40], [200, 75]],
    "refer": [[15, 10], [30, 20], [50, 35], [100, 70], [200, 150]],
}
STATUS = {"degraded": False, "msg": ""}
NOTICE = {"text": ""}
live_state = {"v": 0, "drop": None}

# ======================================================================
#  v5: SPIN + SPONSOR ADS + WITHDRAW GATE  (constants)
# ======================================================================
# Wheel ke 7 slice — image me upar se clockwise: yellow, green, blue, purple, magenta, cyan, orange
SPIN_SLICES = [
    {"p": 5, "label": "₹0.05"},
    {"p": 500, "label": "₹5"},
    {"p": 0, "label": "Agli baar"},
    {"p": 10, "label": "₹0.10"},
    {"p": 4000, "label": "₹40"},
    {"p": 50, "label": "₹0.50"},
    {"p": 1000, "label": "₹10"},
]
SPIN_IDX = {s["p"]: i for i, s in enumerate(SPIN_SLICES)}
SPIN_ENABLED_DEFAULT = os.getenv("SPIN_ENABLED", "1") != "0"
SPIN_HIGH_CHANCE = int(os.getenv("SPIN_HIGH_CHANCE", "20"))       # itne chance ho tabhi ₹5 / ₹10 aa sakte hain
SPIN_DAILY_CAP_P = int(round(float(os.getenv("SPIN_DAILY_CAP_RS", "300")) * 100))  # roz ka max spin payout (0 = no cap)
SPIN_WELCOME_SPINS = int(os.getenv("SPIN_WELCOME_SPINS", "3"))    # har user ko shuru me free spin
SPIN_PER_REFER = int(os.getenv("SPIN_PER_REFER", "1"))            # har pakke (active) refer par
SPIN_PER_REDEEM = int(os.getenv("SPIN_PER_REDEEM", "1"))          # reward card redeem par
SPIN_PER_WIN = int(os.getenv("SPIN_PER_WIN", "1"))                # giveaway winner ko
SPIN_STREAK_DAYS = {7: 1, 14: 1, 30: 2}                           # daily streak milestone par bonus spin
# random spin ke weights (paise -> weight). 4000 kabhi random me nahi aata, 500/1000 sirf chance >= SPIN_HIGH_CHANCE par.
SPIN_W_DEFAULT = {"5": 55, "0": 35, "10": 10, "50": 0, "500": 1.5, "1000": 0.5}
# 🔁 v6.3: har user ka spin ek tay loop me chalta hai (welcome spin ke baad). 0 = "Agli baar"
SPIN_LOOP = [int(x) for x in os.getenv("SPIN_LOOP", "5,0,5,10,5,0,10,5,10,50,5,10,0,50,5,0").split(",") if x.strip().lstrip("-").isdigit()]
SPIN_LOOP = [p for p in SPIN_LOOP if p in SPIN_IDX] or [5, 0, 10]
# Kabhi kabhi bada inaam (har spin par % chance): (inaam, chance %, min streak, min pakke dost)
SPIN_BONUS = [
    (4000, float(os.getenv("SPIN_B4200_PCT", "1")), int(os.getenv("SPIN_B4200_STREAK", "200")), int(os.getenv("SPIN_B4200_REFS", "100"))),
    (1000, float(os.getenv("SPIN_B1000_PCT", "1")), 0, int(os.getenv("SPIN_B1000_REFS", "20"))),
    (500, float(os.getenv("SPIN_B500_PCT", "2")), int(os.getenv("SPIN_B500_STREAK", "20")), 0),
]


def _parse_welcome_seq(raw: str) -> list:
    default = []                      # v6.6: welcome spin bhi normal loop se (40 wala ab pehle ₹10 ke baad)
    if not (raw or "").strip():
        return []
    out = []
    for part in (raw or "").split(","):
        try:
            p = int(round(float(part.strip()) * 100))
        except ValueError:
            return default
        if p not in SPIN_IDX:
            return default
        out.append(p)
    return out or default


SPIN_WELCOME_SEQ = _parse_welcome_seq(os.getenv("SPIN_WELCOME_SEQ", ""))  # khaali = welcome spin bhi loop se
# 🎁 Pehla ₹10 nikalne (Paid) ke baad ek SPECIAL spin = ₹40 (sirf ek baar, jinhe pehle 42 wala nahi mila)
BIG_SPIN_P = int(round(float(os.getenv("BIG_SPIN_RS", "40")) * 100))
# 🎉 Naye user ki pehli 3 spin me se KISI EK par (user ke hisaab se alag — 1st, 2nd ya 3rd) ₹5 = 500 pts
WELCOME_BONUS_P = int(round(float(os.getenv("WELCOME_BONUS_RS", "5")) * 100))
WELCOME_BONUS_IN = max(1, int(os.getenv("WELCOME_BONUS_IN", "3")))


def welcome_bonus_at(uid: int) -> int:
    """Is user ko 500 wala inaam kaunsi spin par (0, 1 ya 2) — har user ka alag, par hamesha wahi."""
    return ((int(uid) * 2654435761) >> 7) % WELCOME_BONUS_IN

# withdraw rule (chhupa hua): itne pakke (3 din channel me ruke) dost chahiye — sirf withdraw dabane par dikhta hai
WD_MIN_ACTIVE_REFS = int(os.getenv("WD_MIN_ACTIVE_REFS", "1"))      # pehle withdraw ke liye pakke dost
WD_NEXT_REFS = int(os.getenv("WD_NEXT_REFS", "1"))                  # refer wali baari me itne NAYE pakke dost
# 🔁 Refer loop: har WD_REF_EVERY withdraw me se pehle wale par dost chahiye, baaki free.
# 3 = 1st withdraw: 1 dost · 2nd + 3rd: free · 4th: 1 naya dost · 5th + 6th: free ... (1 = har baar dost)
WD_REF_EVERY = max(1, int(os.getenv("WD_REF_EVERY", "3")))
# v38 (Asad): har withdraw (₹10 ho ya ₹50) se pehle — 1 naya pakka dost YA (3 task + 3 din Daily Bonus + 10 spin), pichle withdraw ke baad
WD_ALT_ON = os.getenv("WD_ALT_ON", "1") == "1"
WD_ALT_TASKS = int(os.getenv("WD_ALT_TASKS", "3"))
WD_ALT_DAYS = int(os.getenv("WD_ALT_DAYS", "3"))
WD_ALT_SPINS = int(os.getenv("WD_ALT_SPINS", "10"))
# v43: pehle ₹10 ke BAAD wale withdraw (₹50+): 1 naya dost YA 5 task + 5 din Daily Bonus + 2 giveaway entry · sirf Ravivaar (IST) ko
WD2_TASKS = int(os.getenv("WD2_TASKS", "5"))
WD2_DAYS = int(os.getenv("WD2_DAYS", "5"))
WD2_ENTRIES = int(os.getenv("WD2_ENTRIES", "2"))
WD_SUNDAY_ONLY = os.getenv("WD_SUNDAY_ONLY", "1") == "1"


def wd_day_ok() -> bool:
    return (not WD_SUNDAY_ONLY) or datetime.now(IST).weekday() == 6


def wd_next_day() -> str:
    d = datetime.now(IST)
    add = (6 - d.weekday()) % 7 or 7
    return (d + timedelta(days=add)).strftime("%d %b")
WD_RULE_TEXT = (f"pehle withdraw par {WD_MIN_ACTIVE_REFS} pakka dost, phir {WD_REF_EVERY - 1} withdraw bina dost ke, "
                f"phir {WD_NEXT_REFS} naya dost — aise hi chalta rahega") if WD_REF_EVERY > 1 else \
               f"pehle withdraw par {WD_MIN_ACTIVE_REFS} pakka dost, uske baad har withdraw par {WD_NEXT_REFS} naya dost"
if WD_ALT_ON:
    WD_RULE_TEXT = (f"pehla ₹10: 1 pakka dost YA {WD_ALT_TASKS} task + {WD_ALT_DAYS} din Daily Bonus + {WD_ALT_SPINS} spin · "
                    f"uske baad ₹50+: 1 naya dost YA {WD2_TASKS} task + {WD2_DAYS} din Daily Bonus + {WD2_ENTRIES} giveaway entry "
                    "(pichle withdraw ke baad) · ₹50+ withdraw sirf Ravivaar (Sunday) ko")


def _parse_fee_bp(raw: str) -> tuple:
    """'5,2,3' -> (500, 200, 300) basis points: platform charge, app kharch, server kharch."""
    out = []
    for x in (raw or "").split(","):
        try:
            out.append(max(0, int(round(float(x) * 100))))
        except ValueError:
            out.append(0)
    out = (out + [0, 0, 0])[:3]
    return tuple(out)


# 🎁 Pehla withdraw (sirf ek baar): chhota amount, bina dost, bina charge — naye user ko jaldi pehla paisa
STARTER_WD_P = int(round(float(os.getenv("STARTER_WD_RS", "10")) * 100))     # 0 = band
STARTER_DAYS = int(os.getenv("STARTER_DAYS", "5"))       # itne din Daily Bonus
STARTER_TASKS = int(os.getenv("STARTER_TASKS", "3"))     # itne task

# 🧾 Withdraw bill (% me): Platform charge, App kharch, Server kharch. "Tax" nahi likhna.
WD_FEE_BP = _parse_fee_bp(os.getenv("WD_FEES", "5,2,3"))
# Level ke saath App kharch kam: "level_index:app%" (Gold=2, Sapphire=4, Diamond=6)
WD_APP_FEE_BY_LEVEL = []
for _p in os.getenv("WD_APP_FEE_LEVELS", "2:1.5,4:1,6:0.5").split(","):
    try:
        _a, _b = _p.split(":")
        WD_APP_FEE_BY_LEVEL.append((int(_a), max(0, int(round(float(_b) * 100)))))
    except ValueError:
        continue
WD_APP_FEE_BY_LEVEL.sort()
AD_OPEN_WAIT_SEC = int(os.getenv("AD_OPEN_WAIT_SEC", "10"))       # bina-code wale ad me link kholne ke baad itna wait
AD_MAX_ACTIVE = int(os.getenv("AD_MAX_ACTIVE", "12"))

# ======================================================================
#  v6: Aaj ke 4 kaam · Notification list
# ======================================================================
MIS_BONUS_SPINS = int(os.getenv("MIS_BONUS_SPINS", "1"))                      # 4 kaam poore par bonus spin
MIS_KEYS = ["daily", "task", "spin", "share"]
BOOST = {"mult": 1, "until": None}                       # Bonus Points Hour (admin /boost) — task inaam ×mult
WEEKEND_BOOST_MULT = int(os.getenv("WEEKEND_BOOST_MULT", "2"))   # 2 = Sat/Sun par task inaam double (1 = band)
SHOP_SPINS_PER_TICKET = int(os.getenv("SHOP_SPINS_PER_TICKET", "3"))   # N spin = 1 giveaway chance
SHOP_MAX_PER_DAY = int(os.getenv("SHOP_MAX_PER_DAY", "3"))
NUDGE_PER_RUN = int(os.getenv("NUDGE_PER_RUN", "40"))      # ek round me max itne wapas-aao DM
FRAUD_REFS_PER_HOUR = int(os.getenv("FRAUD_REFS_PER_HOUR", "8"))
WEEKLY_DAYS = int(os.getenv("WEEKLY_DAYS", "5"))      # hafte me itne din Daily Bonus
WEEKLY_SPINS = int(os.getenv("WEEKLY_SPINS", "3"))    # to itni bonus spin
DAILY_FREE_SPINS = int(os.getenv("DAILY_FREE_SPINS", "1"))   # app kholte hi roz itni free spin


def _parse_levels(raw: str) -> list:
    """LEVELS_CFG='Silver:20:2,Gold:100:3,Diamond:500:5' -> naam : kul kamai ₹ : bonus spin"""
    out = [{"n": "Bronze", "p": 0, "s": 0}]
    for part in (raw or "").split(","):
        try:
            bits = part.strip().split(":")
            n, rup, sp = bits[:3]
            pt = int(bits[3]) if len(bits) > 3 else 0
            out.append({"n": n.strip()[:12], "p": int(round(float(rup) * 100)), "s": int(sp), "pt": pt})
        except ValueError:
            continue
    return sorted(out, key=lambda x: x["p"])


LEVELS = _parse_levels(os.getenv("LEVELS_CFG", "Silver:25:1:25,Gold:75:1:50,Emerald:150:2:75,Sapphire:300:2:100,Ruby:500:3:150,Diamond:800:3:200,Platinum:1200:4:300,Legend:1800:5:400,Cosmic:2500:6:600"))   # naam:kamai ₹:spin:points

# 🏅 Har level ki extra shartein (kamai ke saath): task:spin:entry:refer — Silver se Cosmic tak, is round me
LEVEL_REQS_RAW = os.getenv("LEVEL_REQS", "1:2:2:0,3:5:5:1,5:10:10:2,8:15:15:2,10:20:20:3,13:26:26:3,16:33:33:4,20:40:40:4,25:50:50:5")
REQ_KEYS = ("t", "s", "e", "r")          # task, spin, entry, refer
_rq_rows = []
for _p in LEVEL_REQS_RAW.split(","):
    try:
        _rq_rows.append(dict(zip(REQ_KEYS, (max(0, int(x)) for x in _p.split(":")[:4]))))
    except ValueError:
        _rq_rows.append({})
for _i, _lv in enumerate(LEVELS):
    _rq = _rq_rows[_i - 1] if 1 <= _i <= len(_rq_rows) else {}
    _lv["rq"] = {k: int(_rq.get(k, 0)) for k in REQ_KEYS} if _i else {k: 0 for k in REQ_KEYS}


def app_fee_bp(level_idx: int) -> int:
    """Level jitna bada, App kharch utna kam."""
    bp = WD_FEE_BP[1]
    for lv_i, v in WD_APP_FEE_BY_LEVEL:
        if level_idx >= lv_i:
            bp = min(bp, v)
    return bp


for _i, _lv in enumerate(LEVELS):
    _lv["af"] = app_fee_bp(_i)

def fee_text() -> str:
    """'5% platform + 2% app + 3% server' (level badha to app kharch kam)."""
    f = lambda bp: f"{bp / 100:g}%"
    return f"{f(WD_FEE_BP[0])} platform charge + {f(WD_FEE_BP[1])} app kharch + {f(WD_FEE_BP[2])} server kharch (level badhao, app kharch kam)"
          # page par "is level par App kharch x%" dikhane ke liye

NOTICE_LOG: list = []      # admin ke notice (naya upar) — Mini App ke 🔔 tab me; memory me, DB me ek hi doc


# website ke liye shared context (db collections bot start hone par bharte hain)
# Google login ka Client ID (public hota hai, secret nahi). Band karna ho to Koyeb env GOOGLE_CLIENT_ID=off
GOOGLE_CLIENT_ID_DEFAULT = "19794501918-vhf9r6et14qa8b7v9vpsn81qdjb9a694.apps.googleusercontent.com"
site_ctx = {
    "live": live_state,
    "status": STATUS,
    "notice": NOTICE,
    "notices": NOTICE_LOG,
    "mis_cfg": {"bonus_spins": MIS_BONUS_SPINS, "keys": MIS_KEYS},
    "levels": LEVELS,
    "reward_cfg": REWARD_CFG,
    "hooks": {},
    "links": LINKS,
    "db": {},
    "actions": {},
    "bot_token": BOT_TOKEN,
    "admin_emails": {e.strip().lower() for e in os.getenv("APP_ADMIN_EMAILS", "").split(",") if e.strip()},
    "admin_uids": {ADMIN_ID},
    "public": {
        "bot_username": BOT_USERNAME,
        "bot_link": f"https://t.me/{BOT_USERNAME}",
        "channel_link": TASK_CHANNEL_LINK,
        "support_username": SUPPORT_USERNAME,
        "support_link": SUPPORT_LINK,
        "lucky_window": LUCKY_WINDOW,
        "group_link": GROUP_LINK,
        "lb_prizes": LB_PRIZES_RS,
        "lb_min_refs": LB_MIN_REFS,
        "min_withdraw_p": MIN_WITHDRAW_PAISE,
        "ref_reward_p": REF_REWARD_PAISE,
        "ref_mature_days": REF_MATURE_DAYS,
        "ref_tasks": REF_TASKS_NEEDED,
        "ref_rule": REF_RULE_TEXT, "ref_friend_bonus": REF_FRIEND_BONUS_P, "ref_pct": REF_COMMISSION_PCT, "wd_next_refs": WD_NEXT_REFS,
        "wd_rule": WD_RULE_TEXT, "wd_ref_every": WD_REF_EVERY,
        "ref_game_s": REF_GAME_SEC, "checkin_pts": CHECKIN_CFG["pts"], "checkin_on": CHECKIN_CFG["on"],
        "gamer_tiers": GAMER_TIERS, "gamer_top_min_s": GAMER_TOP_MIN_S, "gamer_day_cap_s": GAMER_DAY_CAP_S,
        "game_contest_pts": int(os.getenv("GAME_CONTEST_PTS", "1000")), "game_contest_min": int(os.getenv("GAME_CONTEST_MIN_MIN", "30")),
        "starter": {"amount_p": STARTER_WD_P, "days": WD_ALT_DAYS if WD_ALT_ON else STARTER_DAYS, "tasks": WD_ALT_TASKS if WD_ALT_ON else STARTER_TASKS,
                    "spins": WD_ALT_SPINS if WD_ALT_ON else 0, "alt": WD_ALT_ON},
        "big_spin_p": BIG_SPIN_P, "welcome_bonus_p": WELCOME_BONUS_P, "welcome_bonus_in": WELCOME_BONUS_IN,
        "wd_fees": [WD_FEE_BP[0] / 100, WD_FEE_BP[1] / 100, WD_FEE_BP[2] / 100],
        "app_url": WEBSITE_URL,
        "wd_eta": WD_ETA_TEXT,
        "drop_gap_days": DROP_GAP_DAYS,
        "result_names": 200,
        "spin_slices": [x["label"] for x in SPIN_SLICES],
        "spin_points": [x["p"] for x in SPIN_SLICES],
        "spin_high_chance": SPIN_HIGH_CHANCE,
        "spin_loop": SPIN_LOOP, "spin_bonus": [{"p": p, "pct": c, "streak": st, "refs": rf} for p, c, st, rf in SPIN_BONUS],
        "spin_welcome_seq": SPIN_WELCOME_SEQ,
        "inpage": os.getenv("INPAGE_AD", "off"),
        "inapp": os.getenv("INAPP_AD", "on"),       # Monetag In-App Interstitial (apne aap, time ke hisaab se)
        "inactive_days": int(os.getenv("INACTIVE_DAYS", "21")),   # Monetag In-Page Push: all = app + Mini App, tg = sirf Mini App, off = band
        "streak_grace": STREAK_GRACE_DAYS,
        "drop_app_only": False,               # v11: drop claim Mini App ke andar hota hai (app / APK hata diya)
        "miniapp_link": MINIAPP_LINK or BOT_LINK, "payout_note": PAYOUT_NOTE,
        "google_client_id": (lambda v: "" if v.lower() in ("off", "0", "no") else v)(os.getenv("GOOGLE_CLIENT_ID", GOOGLE_CLIENT_ID_DEFAULT).strip()),   # Google login (env "off" = band)
    },
}

# ======================================================================
#  GLOBALS (main() me set hote hain)
# ======================================================================
bot: Bot = None  # type: ignore
mongo: AsyncMongoClient = None  # type: ignore
users = entries = states = config = winners = sponsors = sponsor_joins = None
drops = drop_codes = drop_claims = rewards = withdrawals = None
ledger = referrals = deleted_users = None
dev_links = wd_unlocks = None   # v49: phone ki pehchan ka itihaas (kis phone par kaun) + ₹40 withdraw unlock requests
ref_notes = None          # v44: purane user ne kisi ka refer link / code dabaya — referrer ko naam ke saath bataya
spin_log = spin_grants = ads = ad_done = inbox_col = tg_logins = media_col = None
sl2x_col = None   # v82: spin x2 (ASB Links)
posts = post_views = post_reports = None          # v12: creator posts
drop_tasks: dict = {}

router = Router()
vrouter = Router()   # video + /link jaise handlers (main router se pehle chalte hain)
router.message.filter(F.chat.type == "private")

broadcast_lock = asyncio.Lock()
_tasks: set = set()

OK, JUNK, FAIL = "ok", "junk", "fail"
JUNK_HINTS = (
    "chat not found",
    "user is deactivated",
    "peer_id_invalid",
    "bot was blocked",
    "bot can't initiate",
    "have no rights to send",
)


# ======================================================================
#  SMALL HELPERS
# ======================================================================
BOOT_AT = datetime.now(timezone.utc)      # v44: is process ke shuru hone ka waqt (commission backfill ki seema)


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def today_ist() -> str:
    return datetime.now(IST).date().isoformat()


def live_streak(u: dict) -> int:
    """Toot chuki streak 0 dikhe (DB me agla claim hone par reset hoti hai)."""
    return eff_streak(u or {}, today_ist(), STREAK_GRACE_DAYS)


def fmt_ist(dt: datetime) -> str:
    return dt.astimezone(IST).strftime("%d %b %Y, %I:%M %p")


def fmt_td(td: timedelta) -> str:
    total = max(int(td.total_seconds()), 0)
    h, rem = divmod(total, 3600)
    return f"{h} ghante {rem // 60} minute"


def esc(value) -> str:
    return html.escape(str(value or ""))


_SC_MAP = str.maketrans(
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ",
)


def sc(text: str) -> str:
    """'Enter Code' -> 'ᴇɴᴛᴇʀ ᴄᴏᴅᴇ' (small-caps style text)."""
    return str(text).translate(_SC_MAP)


def rs(paise) -> str:
    """paise -> '₹50' ya '₹0.20'."""
    p = int(paise or 0)
    return f"₹{p // 100}" if p % 100 == 0 else f"₹{p / 100:.2f}"


def pts(paise) -> str:
    """paise -> '1,500 pts' (100 pts = ₹1)."""
    return f"{int(paise or 0):,} pts"


def prizes_line() -> str:
    return " / ".join(pts(p * 100) for p in LB_PRIZES_RS)


def full_name(u: User) -> str:
    return " ".join(p for p in (u.first_name, u.last_name) if p) or "User"


def is_admin(uid: int) -> bool:
    """Owner panel (giveaway, broadcast, drops...) sirf main ADMIN_ID ke liye."""
    return uid == ADMIN_ID


def is_staff(uid: int) -> bool:
    """Withdraw / wallet / refers ke kaam sab admins (ADMINS env) kar sakte hain."""
    return uid in STAFF


def spawn(coro) -> None:
    task = asyncio.create_task(coro)
    _tasks.add(task)
    task.add_done_callback(_tasks.discard)


# v22: rangeen buttons (Telegram Bot API 9.4 "style": success = hara, danger = laal, primary = neela).
# Purane Telegram app me normal button dikhta hai. Band karna ho to Koyeb env: BTN_STYLE=0
BTN_STYLE_ON = os.getenv("BTN_STYLE", "1") != "0"


def btn(
    text: str,
    data: Optional[str] = None,
    url: Optional[str] = None,
    web_app: Optional[str] = None,
    style: Optional[str] = None,
) -> InlineKeyboardButton:
    kw = dict(text=text, callback_data=data, url=url, web_app=WebAppInfo(url=web_app) if web_app else None)
    if style and BTN_STYLE_ON:
        try:
            return InlineKeyboardButton(**kw, style=style)
        except Exception:          # library ko 'style' nahi pata — normal button
            pass
    return InlineKeyboardButton(**kw)


def kb(*rows: list) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[list(r) for r in rows])


def ref_link(uid: int) -> str:
    return f"https://t.me/{BOT_USERNAME}?start=ref_{uid}"


def code_where_text(gw: Optional[dict]) -> str:
    """v0 (Asad: code kahin bhi — video, app, Instagram, YouTube, channel…): note ho to note, link ho to neeche button."""
    gw = gw or {}
    links, note = gw_links(gw), gw.get("note")
    if not links and not note:
        return ""
    lines = ["🔑 <b>Code kahan hai?</b>"]
    if note:
        lines.append(note)
    if links:
        lines.append("👇 Neeche ke link me chhupa hai")
    return "\n".join(lines)


def gw_pts_line(gw: Optional[dict]) -> str:
    p = int((gw or {}).get("pts") or 0)
    return f"💰 Entry par <b>+{p} points</b> bhi (₹{p / 100:g})" if p > 0 else ""


def when_line(gw: Optional[dict]) -> str:
    wa = (gw or {}).get("winner_at")
    return f"⏰ <b>Winner:</b> {esc(fmt_when(wa))}" if wa else ""


def code_links_rows(gw: Optional[dict]) -> list:
    return [[btn(link_text(l), url=l["url"])] for l in gw_links(gw)]


def giveaway_post_text(gw: dict) -> str:
    """v0 (Asad: "entry message chhota aur badhiya"): kya · code kahan · kya karna — bas."""
    parts = [f"🎁 <b>{sc('giveaway live')}</b> 🔥", ""]
    where = code_where_text(gw)
    parts.append(where or "🔑 Secret <b>code</b> dhundo")
    parts += ["", "✅ Code mile → <b>🔑 Enter code</b> dabao → entry FREE"]
    for x in (gw_pts_line(gw), when_line(gw)):
        if x:
            parts.append(x)
    parts += ["", "<i>Free · random winner · Google / Meta / Telegram sponsor nahi</i>"]      # ek chhoti line — rules button neeche
    return "\n".join(parts)


def giveaway_post_kb(gw: dict) -> InlineKeyboardMarkup:
    rows = [[btn("🚀 Open Mini App", url=app_link())]] + list(code_links_rows(gw))
    rows.append([btn("🔑 Enter code", url=app_link()), btn("📜 Rules", url=f"{WEBSITE_URL}/rules")])
    rows += entry_video_row()
    return kb(*rows)


def dl_link() -> str:
    """v11: app download hata diya — ab sab Mini App me. (purane buttons ke liye Mini App link)"""
    return app_link()


APP_INSTALL_NOTE = "📲 <b>Telegram Mini App</b> me sab kuch — redeem bhi."


def app_drop_url() -> str:
    """v11: Drop Mini App me claim hota hai — channel post ka button Mini App kholta hai."""
    return app_link()


def app_link() -> str:
    """Channel posts ke liye Mini App link (BotFather direct link ho to wahi, warna bot deep-link)."""
    return MINIAPP_LINK or f"https://t.me/{BOT_USERNAME}?start=drop"


def prof_link(uid: int) -> str:
    """v90.5: user ki public profile ka Telegram link (proof me naam dabao → Mini App me uski profile khule)."""
    pid = site_app._pid(uid)
    base = (MINIAPP_LINK or f"https://t.me/{BOT_USERNAME}/Asbrewards").split("?")[0]
    return f"{base}?startapp=u_{pid}" if pid else app_link()


async def prof_link_save(uid: int) -> str:
    """Link ke saath pid DB me bhi — bot restart ke baad bhi purane proof ka link chale."""
    pid = site_app._pid(uid)
    if pid:
        try:
            await users.update_one({"_id": int(uid)}, {"$set": {"pid": pid}})
        except Exception:
            pass
    return prof_link(uid)


# ---------------------------------------------------------------- keyboards
def main_menu_kb(verified: bool = True, c: Optional[dict] = None) -> InlineKeyboardMarkup:
    """v22 main menu. Upar: verify (zaroorat ho to) → LIVE giveaway entry (jab chalu ho) → app → video program.
    Beech me roz ke kaam (bonus, wheel, squad, invite, wallet, proof). Sabse neeche: ASB Games app."""
    c = c or {}
    gw_live, entered = bool(c.get("gw")), bool(c.get("in"))
    if c.get("en", True):                      # v108: English default (Hindi Telegram → neeche wala Hinglish)
        return _main_menu_en(verified, c, gw_live, entered)
    rows = []
    if not verified:
        rows.append([btn("🛡 " + sc("verify karo — 1 tap") + " ✅", "verify", style="success")])
    if gw_live:
        rows.append([btn("✅ " + sc("entry ho gayi — status dekho"), "g:gw", style="success") if entered
                     else btn("🔴 " + sc("giveaway live — entry karo") + " 🎁", "g:gw", style="danger")])
    spins = int(c.get("spins") or 0)
    rows += [
        [btn("🚀 " + sc("asb rewards kholo"), web_app=WEBSITE_URL, style="primary")],
        [btn("🎬 " + sc("video banao · points pao") + " 🔥", "g:video", style="success")],
        [btn(("✅ " + sc("bonus liya")) if c.get("claimed") else ("🎁 " + sc("daily bonus lo")), "daily"),
         btn("🎡 " + sc("bonus wheel") + (f" ({spins})" if spins > 0 else ""), web_app=spin_open_url())],
        [btn("👥 " + sc("squad banao"), "g:squad"), btn("🤝 " + sc("dost bulao"), "refer")],
        [btn("💳 " + sc("wallet"), "earn"), btn("🏆 " + sc("winners proof"), "winners")],
    ]
    if not gw_live:
        rows.append([btn("🎟 " + sc("giveaway"), "g:gw"), btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK)])
        rows.append([btn("📖 " + sc("guide & madad"), "help"), btn("➕ " + sc("aur"), "more")])
    else:
        rows.append([btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK), btn("📖 " + sc("guide & madad"), "help")])
        rows.append([btn("➕ " + sc("aur options"), "more")])
    rows.append([btn("🎮 " + sc("asb games app — troll games"), "g:app", style="primary")])
    return kb(*rows)


def _main_menu_en(verified: bool, c: dict, gw_live: bool, entered: bool) -> InlineKeyboardMarkup:
    rows = []
    if not verified:
        rows.append([btn("🛡 " + sc("verify — 1 tap") + " ✅", "verify", style="success")])
    if gw_live:
        rows.append([btn("✅ " + sc("you're in — see status"), "g:gw", style="success") if entered
                     else btn("🔴 " + sc("giveaway live — enter now") + " 🎁", "g:gw", style="danger")])
    spins = int(c.get("spins") or 0)
    rows += [
        [btn("🚀 " + sc("open asb rewards"), web_app=WEBSITE_URL, style="primary")],
        [btn("🎬 " + sc("make videos · get points") + " 🔥", "g:video", style="success")],
        [btn(("✅ " + sc("bonus claimed")) if c.get("claimed") else ("🎁 " + sc("daily bonus")), "daily"),
         btn("🎡 " + sc("bonus wheel") + (f" ({spins})" if spins > 0 else ""), web_app=spin_open_url())],
        [btn("👥 " + sc("make a squad"), "g:squad"), btn("🤝 " + sc("invite friends"), "refer")],
        [btn("💳 " + sc("wallet"), "earn"), btn("🏆 " + sc("winners proof"), "winners")],
    ]
    if not gw_live:
        rows.append([btn("🎟 " + sc("giveaway"), "g:gw"), btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK)])
        rows.append([btn("📖 " + sc("guide & help"), "help"), btn("➕ " + sc("more"), "more")])
    else:
        rows.append([btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK), btn("📖 " + sc("guide & help"), "help")])
        rows.append([btn("➕ " + sc("more options"), "more")])
    rows.append([btn("🎮 " + sc("asb games app — troll games"), "g:app", style="primary")])
    return kb(*rows)


def more_kb() -> InlineKeyboardMarkup:
    return kb(
        [btn("🥇 " + sc("top players"), "top"), btn("📋 " + sc("rules & faq"), "faq")],
        [btn("ℹ️ " + sc("about / proof"), "about"), btn("👥 " + sc("group"), url=GROUP_LINK)],
        [btn("🆘 " + sc("report a problem"), "report"), btn("👤 " + sc("support"), url=SUPPORT_LINK)],
        [btn("⬅️ " + sc("menu"), "menu")],
    )


async def menu_ctx(uid: int) -> dict:
    """Menu ke liye ek saath: verify, points, spins, streak, aaj bonus liya?, giveaway live?, entry hui?"""
    c = {"verified": False, "bal": 0, "spins": 0, "streak": 0, "claimed": False, "gw": None, "in": False, "en": _ULANG.get(uid, True)}
    try:
        u = await users.find_one({"_id": uid}, {"verified": 1, "balance_p": 1, "spins": 1, "streak": 1, "last_claim": 1,
                                                "freezes": 1}) or {}
        c.update(verified=bool(u.get("verified")), bal=int(u.get("balance_p") or 0), spins=int(u.get("spins") or 0),
                 streak=live_streak(u), claimed=u.get("last_claim") == today_ist())
        gw = await get_giveaway()
        if gw and gw.get("code") and not gw.get("closing") and not entries_closed(gw):
            c["gw"] = gw
            c["in"] = await has_entered(uid)
    except Exception:                       # menu kabhi na ruke
        logger.exception("menu_ctx")
    return c


async def user_menu(uid: int, c: Optional[dict] = None) -> InlineKeyboardMarkup:
    c = c if c is not None else await menu_ctx(uid)
    return main_menu_kb(c.get("verified", False), c)


def channel_kb() -> InlineKeyboardMarkup:
    return kb([btn("📢 Join Channel", url=TASK_CHANNEL_LINK)])


def retry_kb(gw: Optional[dict] = None) -> InlineKeyboardMarkup:
    rows = code_links_rows(gw) if gw else []
    rows += [
        [btn("🔑 Dobara Code Daalo", "enter_code")],
        [btn("📢 Join Channel", url=TASK_CHANNEL_LINK)],
        *entry_video_row(),
    ]
    return kb(*rows)


def back_kb() -> InlineKeyboardMarkup:
    return kb([btn("⬅️ Menu", "menu")])


# v0 (1 Jan 2027, Asad: "commands / settings button ke andar button ho, aasan"): upar 10 group, andar asli button (callback wahi purane)
ADMIN_GROUPS = {
    "today": ("📅 Aaj ka kaam", [[("📅 Aaj ka Dashboard", "adm:dash"), ("📊 Stats", "adm:stats")],
                                [("💸 Withdrawals", "wa:list"), ("📥 Reward Requests", "adm:rw")]]),
    "gw": ("🎁 Giveaway", [[("➕ Naya Giveaway Code", "adm:add"), ("✏️ Edit Giveaway", "adm:edit")],
                          [("🏆 Winner Chuno", "adm:winner"), ("📣 Repost", "adm:repost")],
                          [("📱 Free Recharge (top list · /win)", "frx:home")]]),
    "drop": ("⚡ Drop + Goal", [[("⚡ Drop (points / code)", "adm:drop")], [("🎯 Goal + Sunday Drop", "adx:goal")]]),
    "msg": ("📢 Message bhejo", [[("📢 Broadcast", "adm:bc"), ("🔔 Notification", "adm:notice")],
                                [("📣 Update Message", "adx:upd")]]),
    "users": ("👤 Users", [[("🔎 User Dekho", "adx:usr"), ("📈 Funnel", "adx:funnel")]]),
    "pts": ("⚙️ Points settings", [[("🎡 Spin Settings", "adm:spin"), ("🎯 Reward Cards", "adm:rwcfg")],
                                  [("🔥 Check-in Points", "adx:ci"), ("⚡ Bonus Hour", "adx:boost")],
                                  [("😂 Game Challenge", "adx:tnp")]]),
    "sp": ("🤝 Sponsor", [[("🤝 Sponsors", "adm:sponsors"), ("📢 Sponsor Ads", "adm:ads")]]),
    "vid": ("🎬 Video tools", [[("🎥 Feature Reel", "adx:reelmake"), ("🎬 3D Reel", "adx:video3d")],
                              [("🧠 Fact Video", "adx:factvideo"), ("📱 Screen Reel", "adx:screenreel")]]),
    "clean": ("🧹 Safai", [[("🧹 Clear Junk", "adm:junk")], [("🗑 User Data Delete", "adx:del")]]),
}


def admin_kb() -> InlineKeyboardMarkup:
    """v0: pehle group chuno → andar kaam ke button. Poora panel Mini App me (tiles wala)."""
    g = [(k, v[0]) for k, v in ADMIN_GROUPS.items()]
    rows = [[btn("📱 Poora Admin Panel (Mini App)", web_app=f"{WEBSITE_URL.rstrip('/')}/?adm=home", style="primary")]]
    for i in range(0, len(g), 2):
        rows.append([btn(t, f"adm:g_{k}") for k, t in g[i:i + 2]])
    rows.append([btn("📋 Saare commands", "adm:g_cmds")])
    return kb(*rows)


def admin_group_kb(key: str) -> Optional[InlineKeyboardMarkup]:
    grp = ADMIN_GROUPS.get(key)
    if not grp:
        return None
    rows = [[btn(t, cbd, style="danger" if cbd == "adx:del" else None) for t, cbd in r] for r in grp[1]]
    rows.append([btn("⬅️ Admin Panel", "adm:home")])
    return kb(*rows)


def admin_cmds_text() -> str:
    lines = ["📋 <b>Saare admin commands</b> — tap karke bhejo:\n"]
    for c, d in STAFF_COMMANDS + OWNER_COMMANDS:
        lines.append(f"/{c} — {esc(d.replace('👑 ', ''))}")
    return "\n".join(lines)[:4000]


def admin_back_kb() -> InlineKeyboardMarkup:
    return kb([btn("⬅️ Admin Panel", "adm:home")])


def admin_cancel_kb() -> InlineKeyboardMarkup:
    return kb([btn("❌ Cancel", "adm:home")])


ADMIN_HOME_TEXT = (                  # v0: pehle group, phir andar ka kaam
    "👑 <b>Admin Panel</b>\n\n"
    "Neeche group chuno — andar us kaam ke button hain.\n"
    "<i>Sab kuch tiles me: upar wala <b>Poora Admin Panel</b>.</i>"
)


# ---------------------------------------------------------------- texts
def _video_row(key: str, label: str) -> list:
    """Video link set ho to ek button row, warna khaali (kuch nahi dikhta)."""
    u = (LINKS.get(key) or "").strip()
    return [[btn(label, url=u)]] if u.startswith(("http://", "https://")) else []


def entry_video_row() -> list:
    return _video_row("entry_video", "▶️ How to enter — watch video")


def drop_video_row() -> list:
    return _video_row("drop_video", "▶️ How to claim — watch video")


def bot_video_row() -> list:
    return _video_row("bot_video", "▶️ How the bot works — watch video")


def _gw_status_line(c: Optional[dict], en: bool = False) -> str:
    c = c or {}
    if not c.get("gw"):
        return ""
    wa = c["gw"].get("winner_at")
    when = f" · result {esc(fmt_when(wa))}" if wa else ""
    if en:
        return (f"✅ <b>You're in the giveaway</b>{when}" if c.get("in")
                else f"🔴 <b>Giveaway is LIVE!</b> Tap the top button — entry is FREE{when}")
    if c.get("in"):
        return f"✅ <b>Aapki giveaway entry ho chuki hai</b>{when}"
    return f"🔴 <b>Giveaway LIVE hai!</b> Sabse upar ka button dabao — entry FREE{when}"


_ULANG: dict = {}       # v108: uid → English? (Telegram language se; default English)
_ULANG_PIN: dict = {}   # v110: user ne khud /language se chuna (DB users.lang) — Telegram ki bhasha se upar


def _uen(u) -> bool:
    """v108: English default — sirf Hindi wale Telegram par Hinglish. v110: user ki apni pasand (/language) sabse upar."""
    en = not (getattr(u, "language_code", "") or "en").lower().startswith("hi")
    pin = _ULANG_PIN.get(getattr(u, "id", None))
    if pin is not None:
        en = pin
    if getattr(u, "id", None):
        if len(_ULANG) > 200000:
            _ULANG.clear()
        _ULANG[u.id] = en
    return en


def welcome_text(name: str, c: Optional[dict] = None, en: bool = False) -> str:
    """Naye user ka swagat (photo caption — 1024 akshar se chhota)."""
    c = c or {}
    gl = _gw_status_line(c)
    if en:
        gl = _gw_status_line(c, True)
        gift_en = (f"🎁 <b>Welcome gift:</b> verify to get <b>{SPIN_WELCOME_SPINS} FREE spins</b> 🎡\n\n"
                   if SPIN_WELCOME_SPINS > 0 and not c.get("verified") else "")
        return (f"👋 <b>Hi {esc(name)}!</b> Welcome to ASB Rewards 🎉\n\n" + (gl + "\n\n" if gl else "") + gift_en
                + "💰 Do small daily tasks → collect points → redeem to <b>UPI / Google Play code</b>\n"
                "⚡ 8 PM Points Drop  ·  🎁 Daily Bonus  ·  ⛏ Khadaan\n\n"
                "✅ 100% FREE  ·  🔒 Never OTP  ·  🏆 Proof of every winner\n"
                "<i>100 points = ₹1 · 18+ · Google / Telegram are not sponsors</i>\n\n"
                "👇 <b>Tap the first button below to start!</b>")
    gift = ("🎁 <b>Welcome gift:</b> verify karte hi <b>{n} FREE spins</b> 🎡\n\n".format(n=SPIN_WELCOME_SPINS)
            if SPIN_WELCOME_SPINS > 0 and not c.get("verified") else "")
    return (                                   # v82: chhota aur saaf (Asad: "bade box nahi, chhote message")
        f"👋 <b>Namaste {esc(name)}!</b> ASB Rewards me swagat 🎉\n\n"
        + (gl + "\n\n" if gl else "")
        + gift
        + "💰 Roz chhote kaam karo → points jodo → <b>UPI / Google Play code</b> me redeem\n"
        "⚡ Raat 8 baje Points Drop  ·  🎁 Daily Bonus  ·  🎟 Giveaway\n\n"
        "✅ Bilkul FREE  ·  🔒 OTP kabhi nahi  ·  🏆 Har winner ka proof\n"
        "<i>100 points = ₹1 · 18+ · Google / Telegram iske sponsor nahi</i>\n\n"
        "👇 <b>Neeche pehla button dabao — shuru!</b>"
    )


def bar10(p: float) -> str:
    n = max(0, min(10, int(round(p * 10))))
    return "▰" * n + "▱" * (10 - n)


def menu_text(name: str, c: Optional[dict] = None, en: bool = False) -> str:
    """Wapas menu par aane wala chhota message — points, spins, streak ek nazar me."""
    c = c or {}
    if en:
        L_ = [f"🏠 <b>{sc('asb rewards')}</b>  ·  Hi {esc(name)} 👋", ""]
        gl_ = _gw_status_line(c, True)
        if gl_:
            L_ += [gl_, ""]
        L_.append(f"💰 <b>{pts(c.get('bal'))}</b>   🎡 <b>{int(c.get('spins') or 0)}</b> spins   🔥 <b>{int(c.get('streak') or 0)}</b> day streak")
        if MIN_WITHDRAW_PAISE > 0:
            pr_ = max(0.0, min(1.0, int(c.get("bal") or 0) / MIN_WITHDRAW_PAISE))
            L_.append(f"🎯 ₹{MIN_WITHDRAW_PAISE // 100} redeem: {bar10(pr_)} {int(pr_ * 100)}%")
        L_.append("🛡 <i>Verify in 1 tap first — then everything unlocks.</i>" if not c.get("verified")
                  else "🎁 <i>Today's Daily Bonus is waiting — grab it!</i>" if not c.get("claimed")
                  else "✅ <i>Bonus claimed today. Come back tomorrow — keep the streak!</i>")
        L_ += ["", "👇 What next?"]
        return "\n".join(L_)
    lines = [f"🏠 <b>{sc('asb rewards')}</b>  ·  Namaste {esc(name)} 👋", ""]
    gl = _gw_status_line(c)
    if gl:
        lines += [gl, ""]
    lines.append(f"💰 <b>{pts(c.get('bal'))}</b>   🎡 <b>{int(c.get('spins') or 0)}</b> spin   🔥 <b>{int(c.get('streak') or 0)}</b> din streak")
    if MIN_WITHDRAW_PAISE > 0:                     # v83: withdraw tak kitna — chhoti progress patti
        pr = max(0.0, min(1.0, int(c.get("bal") or 0) / MIN_WITHDRAW_PAISE))
        lines.append(f"🎯 ₹{MIN_WITHDRAW_PAISE // 100} withdraw: {bar10(pr)} {int(pr * 100)}%")
    if not c.get("verified"):
        lines.append("🛡 <i>Pehle 1 tap me verify karo — phir sab chalu.</i>")
    elif not c.get("claimed"):
        lines.append("🎁 <i>Aaj ka Daily Bonus abhi baaki hai — le lo!</i>")
    else:
        lines.append("✅ <i>Aaj ka bonus mil gaya. Kal phir aana — streak mat todna!</i>")
    lines += ["", "👇 Kya karna hai?"]
    return "\n".join(lines)


def help_text(en: bool = False) -> str:
    if en:                                     # v108: English
        return (
            "❓ <b>Help</b>\n\n"
            "<b>🔑 Giveaway:</b> Verify → join the channel → find the code hidden in the video / post → send it (bot or app).\n\n"
            "<b>⚡ Drop:</b> every night at 8 PM in the Mini App. Finish today's tasks first, then tap <b>CLAIM NOW</b> when it goes live — "
            "first to claim get the points.\n\n"
            "<b>⛏ Khadaan:</b> mine rocks (Auto or by hand) — sona turns into points.\n\n"
            "<b>🎬 Video:</b> post our app video on YouTube / Instagram (send the link) or send a Free Fire edit via /video — get points.\n\n"
            f"💸 <b>Redeem:</b> UPI or Google Play code. A friend counts once they verify + do 3 tasks. Paid in turn within {WD_ETA_TEXT.replace('ghante', 'hours')}.\n\n"
            f"⚠️ {MAX_WRONG_ATTEMPTS}+ wrong codes = {LOCK_HOURS}h lock. One entry per giveaway.\n\n"
            "🔒 We never ask for OTP, password, UPI PIN or money.\n"
            "🆘 Problem? Tap <b>Support</b> below."
        )
    return (
        "❓ <b>Madad</b>\n\n"
        "<b>🔑 Entry:</b> Verify → channel join → video / post me chhupa code dhundo → code bhejo "
        "(bot ya app, dono me chalega).\n\n"
        "<b>⚡ Drop:</b> roz raat 8 baje <b>Points Drop</b> Mini App me. Live hote hi <b>CLAIM NOW</b> dabao — "
        "jo pehle dabaye uske wallet me points. Us din ke kaam pehle pure rakho.\n\n"
        "<b>🎬 Video:</b> App ki video apne YouTube/Instagram par daalo (link bhejo) ya Free Fire edit video /video se bhejo — points milte hain.\n\n"
        f"💸 <b>Redeem:</b> {WD_RULE_TEXT}. Dost tab pakka jab wo {REF_RULE_TEXT} kare. "
        f"Charges {fee_text()}. Payment baari-baari {WD_ETA_TEXT} me.\n\n"
        f"⚠️ Galat code {MAX_WRONG_ATTEMPTS}+ baar = {LOCK_HOURS} ghante lock. Ek giveaway me ek entry.\n\n"
        f"{APP_INSTALL_NOTE}\n\n"
        "🆘 Dikkat? Neeche <b>Support</b> button dabao."
    )


def entry_confirmed_text(
    admin_msg: Optional[str], tickets: int = 1, entry_no: Optional[int] = None, winner_at: Optional[datetime] = None,
    pts_got: int = 0,
) -> str:
    head = f"🔢 Entry <b>#{entry_no}</b>  ·  " if entry_no else ""
    lines = ["🎉 <b>Entry pakki!</b> ✅", f"{head}🎟 Entries: <b>{tickets}</b>"]
    if pts_got:
        lines.append(f"💰 <b>+{pts_got} points</b> wallet me")
    if winner_at:
        lines.append(f"⏰ Winner: <b>{esc(fmt_when(winner_at))}</b>")
    lines += ["", "🏆 Winner ko DM aayega · 🤝 dost bulao = zyada entries"]
    base = "\n".join(lines)
    if admin_msg:
        base += "\n\n━━━━━━━━━━━━━━\n📩 <b>Admin:</b>\n\n" + admin_msg
    return base


# v34 (Asad: "mere paise kam jaayen"): winner ko code ki jagah POINTS bhi de sakte ho — code wali jagah likho
#   "₹20"  -> 2,000 pts   |   "P2000" / "2000 pts" -> 2,000 pts.   Asli paisa tabhi jaata hai jab user ₹50 tak pahunch kar withdraw kare.
_PRIZE_RE = re.compile(r"^\s*(?:(?:p|pts|points?)\s*[:=]?\s*(\d{2,6})|(\d{2,6})\s*(?:p|pts|points?)|(?:₹|rs\.?|inr)\s*(\d{1,4}))\s*$", re.I)


def prize_points(code) -> int:
    m = _PRIZE_RE.match(str(code or ""))
    if not m:
        return 0
    if m.group(3):
        return int(m.group(3)) * 100
    return int(m.group(1) or m.group(2))


def prize_label(code) -> str:
    pp = prize_points(code)
    return f"{pts(pp)} (₹{pp / 100:g}) — wallet me" if pp else f"Code: {code}"


def win_prize_kb(reroll: Optional[str] = None):
    rows = [[btn("💰 1,000 pts (₹10)", "adm:win_p:1000"), btn("💰 2,000 pts (₹20)", "adm:win_p:2000")],
            [btn("💰 5,000 pts (₹50)", "adm:win_p:5000"), btn("💰 500 pts (₹5)", "adm:win_p:500")]]
    if reroll:
        rows.append([btn("🔄 Dusra random", reroll)])
    rows.append([btn("❌ Cancel", "adm:home")])
    return kb(*rows)


def win_count_kb():
    nums = [x for x in (1, 2, 3, 5, 10) if x <= MAX_WINNERS]
    return kb([btn(f"🎲 {x} winner" if x == 1 else f"🎲 {x}", f"adm:win_n:{x}") for x in nums[:3]],
              [btn(f"🎲 {x}", f"adm:win_n:{x}") for x in nums[3:]] or [btn("🎲 Random", "adm:win_n:1")],
              [btn("❌ Cancel", "adm:home")])


async def pick_random_winners(k: int, exclude: set) -> list:
    out, ex = [], set(exclude)
    for _ in range(k):
        p_ = await pick_random_winner(ex)
        if not p_:
            break
        out.append(p_); ex.add(p_["_id"])
    return out


async def multi_pick_text(picked: list, k: int) -> str:
    rows = []
    for i, p_ in enumerate(picked, 1):
        u = await users.find_one({"_id": p_["_id"]}) or {}
        rows.append(f"{i}. {esc(u.get('name'))}  (<code>{p_['_id']}</code>) · 🎟 {p_.get('tickets', 1)}")
    more = "" if len(picked) == k else f"\n⚠️ Sirf {len(picked)} entry mili."
    return ("🎲 <b>Random Winners</b>\n\n" + "\n".join(rows) + more + "\n\n"
            "Sab dobara chahiye? <b>🔄 Dusra random</b>. Kisi ek ko badalna ho to agle step me 🔄 #1 / #2 milega.\n"
            "Step 2/2 — <b>Har winner ka inaam chuno</b> 👇 (points seedha wallet me).")


def winner_pts_text(p: int) -> str:
    return (
        "🏆 <b>Mubarak ho, aap WINNER ho!</b>\n\n"
        f"🎁 Inaam: <b>{pts(p)}</b> (₹{p / 100:g}) — aapke wallet me jud gaye ✅\n\n"
        f"Points jodte raho (Daily Bonus, Tasks, Games) — {pts(MIN_WITHDRAW_PAISE)} hote hi Mini App → Wallet se "
        "<b>Google Play code / UPI</b> le lo."
    )


def winner_dm_text(code: str) -> str:
    return (
        "🏆 <b>Mubarak ho, aap WINNER ho!</b>\n\n"
        f"🎁 Redeem Code: <code>{esc(code)}</code>\n"
        "<i>(tap karke copy karo)</i>\n\n"
        "Play Store → Profile → Payments → <b>Redeem code</b>\n"
        "Code app me <b>Profile → Mere Redeem Codes</b> me bhi save hai."
    )


def non_winner_text(winner_label: str, n: int = 1) -> str:
    who = f"<b>{winner_label}</b>" + ("" if n == 1 else f" ({n} winners)")
    return (
        f"📢 Result aa gaya — winner: {who} 🎉\n\n"
        "Is baar nahi, agli baar aapki baari! 😊 Naye giveaway aur drops ke liye bane raho."
    )


# ======================================================================
#  DATABASE HELPERS
# ======================================================================
# v47: MongoDB free (M0) + Koyeb free — DB se kabhi-kabhi kuch second jawab nahi aata (ServerSelectionTimeoutError).
#   * har collection call ek "retry" wrapper se jaati hai: server hi na mila (= query gayi hi nahi) to 1-2 sec ruk kar 1 baar dobara
#     (read wali query network toote par bhi dobara). Paise / points ke transaction (session=) me dobara nahi.
#   * DB "down" ho to har call jaldi fail (DB_FAST_FAIL_SEC) — users 12-12 sec atke nahi, bot hang na ho.
#   * pymongo khud dobara judta hai; monitor_loop DB wapas aate hi normal kar deta hai (bot restart ki zarurat nahi).
DB_FAST_FAIL_SEC = float(os.getenv("DB_FAST_FAIL_SEC", "4"))
_DB_RETRY_ANY = frozenset({
    "find_one", "find_one_and_update", "find_one_and_replace", "find_one_and_delete", "update_one", "update_many",
    "insert_one", "insert_many", "replace_one", "delete_one", "delete_many", "bulk_write", "count_documents",
    "estimated_document_count", "distinct", "aggregate", "create_index", "create_indexes", "drop_index",
})
_DB_RETRY_READ = frozenset({"find_one", "count_documents", "estimated_document_count", "distinct"})


async def _db_call(fn, name: str, *a, **kw):
    tries = 0
    while True:
        try:
            if DB_HEALTH["down"]:
                with pymongo.timeout(DB_FAST_FAIL_SEC):
                    return await fn(*a, **kw)
            return await fn(*a, **kw)
        except Exception as e:
            if not is_db_conn_error(e):
                raise
            db_note_fail(e)
            safe = isinstance(e, ServerSelectionTimeoutError) or name in _DB_RETRY_READ
            if tries >= 1 or not safe or DB_HEALTH["down"] or kw.get("session") is not None:
                raise
            tries += 1
            await asyncio.sleep(1.0 + random.random())


class _RCol:
    """Collection jaisa hi — bas upar wale methods retry ke saath."""
    __slots__ = ("_c",)

    def __init__(self, c):
        object.__setattr__(self, "_c", c)

    def __getattr__(self, name):
        a = getattr(self._c, name)
        if name in _DB_RETRY_ANY and callable(a):
            return functools.partial(_db_call, a, name)
        return a

    def with_options(self, *a, **kw):
        return _RCol(self._c.with_options(*a, **kw))

    def __repr__(self):
        return f"_RCol({self._c!r})"


class _RDB:
    """Database jaisa hi — db["x"] / db.x ab retry wali collection deta hai."""
    __slots__ = ("_d",)

    def __init__(self, d):
        object.__setattr__(self, "_d", d)

    def __getitem__(self, k):
        return _RCol(self._d[k])

    def get_collection(self, k, *a, **kw):
        return _RCol(self._d.get_collection(k, *a, **kw))

    def __getattr__(self, name):
        a = getattr(self._d, name)
        if type(a).__name__ == "AsyncCollection":
            return _RCol(a)
        return a


def _env_int(k: str, d: int) -> int:
    try:
        return int(os.getenv(k, str(d)))
    except ValueError:
        return d


async def init_db(tries: int = 8) -> None:
    global mongo, users, entries, states, config, winners, sponsors, sponsor_joins
    global drops, drop_codes, drop_claims, rewards, withdrawals, ledger, referrals, ref_notes, dev_links, wd_unlocks
    global spin_log, spin_grants, ads, ad_done, deleted_users, inbox_col, tg_logins, vids, media_col, squads
    global posts, post_views, post_reports, sl2x_col
    # v47: free tier ke hisaab se: thoda lamba wait (Atlas M0 ka primary badalna / Koyeb network ka jhatka ~5-10 sec),
    # retryReads/Writes, kam connections (M0 limit 500), idle connection jaldi band nahi (har baar naya TLS = slow)
    if mongo is None:       # v104: dobara try par naya client nahi (purana khud judta rehta hai)
      mongo = AsyncMongoClient(
        MONGO_URI, tz_aware=True, appName="asb-bot",
        serverSelectionTimeoutMS=_env_int("MONGO_SEL_MS", 12000), connectTimeoutMS=_env_int("MONGO_CONNECT_MS", 10000),
        socketTimeoutMS=_env_int("MONGO_SOCKET_MS", 20000), retryReads=True, retryWrites=True,
        maxPoolSize=_env_int("MONGO_POOL", 30), minPoolSize=_env_int("MONGO_MIN_POOL", 2), maxConnecting=3, maxIdleTimeMS=_env_int("MONGO_IDLE_MS", 300000),
        heartbeatFrequencyMS=_env_int("MONGO_HB_MS", 10000), waitQueueTimeoutMS=_env_int("MONGO_WAITQ_MS", 15000),   # v86: garam connection + line me atka request 15s me chhoote
    )
    for _i in range(tries):      # start par DB na mile to crash/restart loop nahi — ruk ruk kar try
        try:
            await mongo.admin.command("ping")
            break
        except Exception as e:
            if not is_db_conn_error(e) or _i >= tries - 1:
                raise
            _w = min(30, 2 ** (_i + 1))
            logger.warning("MongoDB abhi nahi mila (%s) — %ss baad dobara (%s/8)", type(e).__name__, _w, _i + 1)
            await asyncio.sleep(_w)
    db = _RDB(mongo[DB_NAME])
    users, entries, states = db["users"], db["entries"], db["states"]
    config, winners = db["config"], db["winners"]
    sponsors, sponsor_joins = db["sponsors"], db["sponsor_joins"]
    drops, drop_codes, drop_claims = db["drops"], db["drop_codes"], db["drop_claims"]
    rewards = db["rewards"]
    withdrawals = db["withdrawals"]
    ledger, referrals = db["ledger"], db["referrals"]
    ref_notes = db["ref_notes"]
    dev_links, wd_unlocks = db["dev_links"], db["wd_unlocks"]
    spin_log, spin_grants = db["spin_log"], db["spin_grants"]
    sl2x_col = junkdb.Col("sl2x", db["sl2x"])      # v85: kachra DB me (na ho to main)
    ads, ad_done = db["ads"], db["ad_done"]
    deleted_users = db["deleted_users"]
    inbox_col = db["inbox"]
    tg_logins = db["tg_logins"]
    vids = db["vids"]
    media_col = db["media"]
    squads = db["squads"]
    posts, post_views, post_reports = db["posts"], db["post_views"], db["post_reports"]
    await asyncio.gather(
        posts.create_index([("status", 1), ("at", -1)]),
        posts.create_index([("status", 1), ("views", -1)]),
        posts.create_index([("uid", 1), ("status", 1)]),
        users.create_index([("tn_best", -1)], sparse=True),
        users.create_index("pid", sparse=True),            # v90.5: proof me naam → profile (restart ke baad bhi)
        squads.create_index("members"),
        states.create_index("expires_at", expireAfterSeconds=0),  # TTL auto-clean
        users.create_index("junk"),
        users.create_index([("ref_count", -1)]),
        sponsor_joins.create_index("sid"),
        drop_codes.create_index([("drop", 1), ("claimed_by", 1)]),
        drop_claims.create_index([("drop", 1), ("rank", 1)]),
        drop_claims.create_index("uid"),
        rewards.create_index([("uid", 1), ("earned_at", -1)]),
        rewards.create_index([("status", 1), ("remind_at", 1)]),
        users.create_index("streak"),
        users.create_index("last_seen"),
        withdrawals.create_index([("status", 1), ("created_at", 1)]),
        withdrawals.create_index([("uid", 1), ("created_at", -1)]),
        ledger.create_index([("uid", 1), ("at", -1)]),
        ref_notes.create_index([("ref", 1), ("at", -1)]),
        dev_links.create_index("uids"),
        users.create_index("fps", sparse=True),
        wd_unlocks.create_index("utr", unique=True),
        wd_unlocks.create_index([("uid", 1), ("at", -1)]),
        wd_unlocks.create_index([("status", 1), ("at", -1)]),
        users.create_index("dup_of", sparse=True),
        referrals.create_index([("ref", 1), ("qualified_at", -1)]),
        referrals.create_index([("status", 1), ("mature_at", 1)]),
        referrals.create_index([("status", 1), ("credited_at", -1)]),   # Top > Referrers (is mahine)
        users.create_index("ref_by"),
        spin_log.create_index([("at", -1)]),
        spin_log.create_index([("p", 1), ("at", -1)]),
        ad_done.create_index("uid"),
        ad_done.create_index("ad"),
        ads.create_index([("active", 1), ("created_at", -1)]),
        ensure_week_index(week_key()),
        db["app_accounts"].create_index("email", unique=True),
        db["app_accounts"].create_index("device"),
        db["app_accounts"].create_index("google_sub", unique=True, sparse=True),
        withdrawals.create_index("dkey"),
        withdrawals.create_index("detail"),
        users.create_index("devs"),
        db["app_accounts"].create_index("refcode", unique=True, sparse=True),
        inbox_col.create_index("at", expireAfterSeconds=45 * 86400),     # inbox 45 din baad apne aap saaf
        db["ai_usage"].create_index("at", expireAfterSeconds=3 * 86400),  # v16.7: AI Madad ki roz ki ginti 3 din baad saaf
        inbox_col.create_index([("uid", 1), ("at", -1)]),
        tg_logins.create_index("exp", expireAfterSeconds=0),            # login request 10 min baad apne aap saaf
        db["pub_requests"].create_index([("pub", 1), ("created", -1)]),
        db["pub_msgs"].create_index([("pub", 1), ("at", -1)]),
        db["push_subs"].create_index("uid"),
        db["vids"].create_index([("uid", 1), ("at", -1)]),
        db["vids"].create_index([("status", 1), ("at", -1)]),
        db["ad_rewards"].create_index("at", expireAfterSeconds=3 * 86400),
        db["sl2x"].create_index("exp", expireAfterSeconds=0),          # v82: spin x2 ki koshish 2 din baad apne aap saaf
        db["sl2x"].create_index("sec", sparse=True),
        db["sl2x"].create_index([("uid", 1), ("day", 1), ("st", 1)]),
    )
    await spin_cfg_load()
    cfg = await config.find_one({"_id": "reward_cfg"})
    for k in ("streak", "refer"):
        if cfg and cfg.get(k):
            REWARD_CFG[k] = cfg[k]
    _te = await config.find_one({"_id": "tg_entry"})
    TG_ENTRY["on"] = bool((_te or {}).get("on", True))
    _dl = await config.find_one({"_id": "dlink"})
    LINKS["download"] = (_dl or {}).get("url") or ""
    _ads = await config.find_one({"_id": "ads"}) or {}
    for _k in ("direct", "inapp", "banner", "banner_src", "banner_zone", "walls", "web", "web_src", "web_zone", "web_src2", "web_zone2", "web_link"):
        if _ads.get(_k) not in (None, ""):
            ADS_CFG[_k] = _ads[_k]
    site_ctx["ads_cfg"] = ads_public()
    _tl = await config.find_one({"_id": "tut_links"}) or {}
    for _k in ("entry_video", "drop_video", "bot_video", "welcome_image", "entry_video_show", "drop_video_show", "bot_video_show"):
        if _k in _tl:
            LINKS[_k] = str(_tl.get(_k) or "")
    _wa = await config.find_one({"_id": "welcome_anim"}) or {}      # v110: /start animation (file_id cache + admin on/off)
    WELCOME_ANIM.update(off=bool(_wa.get("off")), fid=str(_wa.get("fid") or ""), sz=int(_wa.get("sz") or 0))
    try:                                                           # v110: jinhone khud bhasha chuni (thode hi log) — memory me
        async for _d in users.find({"lang": {"$in": ["en", "hi"]}}, {"lang": 1}):
            _ULANG_PIN[_d["_id"]] = _d.get("lang") == "en"
    except Exception as _e:
        logger.warning("lang pins load nahi hue: %s", _e)
    nt = await config.find_one({"_id": "notice"})
    NOTICE["text"] = (nt or {}).get("text", "")
    nl = await config.find_one({"_id": "notice_log"})
    NOTICE_LOG[:] = list((nl or {}).get("items") or [])[:30]
    qc = await config.find_one({"_id": "quest_cfg"})
    if qc:
        QUEST_CFG.update({k: (bool(qc[k]) if k == "on" else int(qc[k])) for k in QUEST_CFG if k in qc})
    site_ctx.setdefault("public", {}).update(quest=quest_public())
    tc = await config.find_one({"_id": "tn_cfg"})
    if tc:
        TN_CFG.update({k: int(tc[k]) for k in ("c1", "c2", "c3") if k in tc})
    cc = await config.find_one({"_id": "checkin"})
    if cc and isinstance(cc.get("pts"), list) and cc["pts"]:
        CHECKIN_CFG.update(pts=[int(x) for x in cc["pts"]][:14], on=bool(cc.get("on", True)))
    site_ctx.setdefault("public", {}).update(checkin_pts=CHECKIN_CFG["pts"], checkin_on=CHECKIN_CFG["on"])
    pc = await config.find_one({"_id": "posts"})
    if pc:
        POST_CFG.update({k: pc[k] for k in ("on", "rate", "max_vid", "miles") if k in pc})
    if not (pc or {}).get("v14"):          # v14: Asad ka faisla — 1000 views = 60 pts (ek baar set; baad me /postrate se badlo)
        POST_CFG["rate"] = 60
        await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
    POST_CFG["on"] = False      # v0: Mini App ke purane "Creator Posts" card band — post ab ASB Links (upload site) par; "Post dekho" wahi se chalta hai
    site_ctx.setdefault("public", {}).update(post_rate=int(POST_CFG["rate"]), post_on=bool(POST_CFG["on"]),
                                             post_max_vid=int(POST_CFG["max_vid"]))
    bs = await config.find_one({"_id": "boost"})
    if bs:
        BOOST.update(mult=int(bs.get("mult", 1)), until=bs.get("until"))
    global BC_SCHED_PENDING
    BC_SCHED_PENDING = bool(((await config.find_one({"_id": "bc_sched"})) or {}).get("items"))
    site_ctx["db"].update(
        users=users, entries=entries, config=config, winners=winners, sponsors=sponsors,
        drops=drops, drop_claims=drop_claims, rewards=rewards, withdrawals=withdrawals,
        ledger=ledger, referrals=referrals, spin_log=spin_log, ads=ads, ad_done=ad_done, ref_notes=ref_notes, dev_links=dev_links,
        app_accounts=db["app_accounts"], inbox=db["inbox"], tg_logins=db["tg_logins"],
        pub_requests=db["pub_requests"], pub_msgs=db["pub_msgs"], push_subs=db["push_subs"], vids=db["vids"],
        ad_rewards=db["ad_rewards"], media=db["media"], avatars=db["avatars"], feedback=db["feedback"], ad_requests=db["ad_requests"],
        ad_proofs=db["ad_proofs"],      # v10: task proof (screenshot) — pehle ye missing tha, isliye upload 500 deta tha
        posts=posts,                    # v12: creator posts
        ai_usage=junkdb.Col("ai_usage", db["ai_usage"]),   # v16.7: AI Madad — har user ke roz ke sawal · v85: kachra DB me
        explore_sessions=db["explore_sessions"],   # v39: 🧭 Explore tool task (pehle ye nahi tha — card khaali, button band)
        gtask=db["gtask"],                         # v40: 🎯 Game tasks
    )
    logger.info("MongoDB connected ✅  (db=%s)", DB_NAME)


_ucache: dict = {}
_touched: dict = {}
UCACHE_TTL = 120.0


async def get_user_cached(uid: int) -> Optional[dict]:
    """User ke zaroori fields (2 min cache) — DB hits kam karne ke liye."""
    now = time.monotonic()
    hit = _ucache.get(uid)
    if hit and now - hit[0] < UCACHE_TTL:
        return hit[1]
    u = await users.find_one(
        {"_id": uid}, {"name": 1, "username": 1, "verified": 1, "banned": 1, "ref_by": 1, "ref_credited": 1}
    )
    if len(_ucache) > 20000:
        _ucache.clear()
    if u:
        _ucache[uid] = (now, u)
    return u


def invalidate_user(uid: int) -> None:
    _ucache.pop(uid, None)
    _touched.pop(uid, None)


async def touch_user(u: User, force: bool = False) -> bool:
    """User ko save/update karo (10 min me ek baar hi DB write). True = bilkul naya user."""
    now = time.monotonic()
    if not force and now - _touched.get(u.id, -1e9) < 600:
        return False
    res = await users.update_one(
        {"_id": u.id},
        {
            "$set": {
                "name": full_name(u),
                "username": u.username,
                "last_seen": now_utc(),
                "nudge_n": 0,
                "junk": False,
                "inact_warn": False,
            },
            "$unset": {"junk_at": ""},
            "$setOnInsert": {
                "joined_at": now_utc(),
                "wrong_count": 0,
                "locked_until": None,
                "verified": False,
                "ref_count": 0,
                "bonus_tickets": 0,
                "streak": 0,
                "balance_p": 0,
                "earned_p": 0,
                "withdrawn_p": 0,
            },
        },
        upsert=True,
    )
    if len(_touched) > 50000:
        _touched.clear()
    _touched[u.id] = now
    is_new = res.upserted_id is not None
    if not is_new:
        spawn(comeback_claim(u.id))
    if is_new:
        queue_new_user(u)  # log channel me batched message
        try:  # admin ne "bina welcome spin" wala delete kiya tha?
            if await deleted_users.find_one({"_id": u.id, "no_welcome": True}, {"_id": 1}):
                await users.update_one({"_id": u.id}, {"$set": {"spin_welcome": True}})
        except Exception:
            logger.exception("tombstone check")
    return is_new


async def site_register(uid: int, name: str, username: str = "") -> bool:
    """v11: user seedha Mini App kholta hai (bot /start kiye bina) — account khud ban jaye. True = naya."""
    res = await users.update_one(
        {"_id": uid},
        {"$set": {"name": (name or "User")[:60], "username": username or None, "last_seen": now_utc(), "nudge_n": 0, "junk": False},
         "$setOnInsert": {"joined_at": now_utc(), "wrong_count": 0, "locked_until": None, "verified": False, "ref_count": 0,
                          "bonus_tickets": 0, "streak": 0, "balance_p": 0, "earned_p": 0, "withdrawn_p": 0}},
        upsert=True,
    )
    if res.upserted_id is not None:
        queue_new_user_raw(uid, name, username, "📱 Mini App")     # v14.4: log channel me "New User Joined"
        try:
            if await deleted_users.find_one({"_id": uid, "no_welcome": True}, {"_id": 1}):
                await users.update_one({"_id": uid}, {"$set": {"spin_welcome": True}})
        except Exception:
            logger.exception("tombstone check")
        invalidate_user(uid)
    return res.upserted_id is not None


async def site_verify_done(uid: int) -> dict:
    """v11: in-app captcha sahi hua — bot wale verify jaisa hi: verified + referral credit + welcome spins."""
    r = await users.update_one({"_id": uid, "verified": {"$ne": True}}, {"$set": {"verified": True, "verified_at": now_utc()}})
    invalidate_user(uid)
    res = None
    if r.modified_count:
        res = await maybe_credit_referral(uid)
    got = await ensure_welcome(uid)
    return {"welcome": int(got or 0), "ref": res}


async def mark_junk(uid: int) -> None:
    await users.update_one({"_id": uid}, {"$set": {"junk": True, "junk_at": now_utc()}})


async def is_verified(uid: int) -> bool:
    u = await get_user_cached(uid)
    return bool(u and u.get("verified"))


async def set_state(uid: int, name: str, data: Optional[dict] = None, ttl_min: int = 30) -> None:
    await states.replace_one(
        {"_id": uid},
        {
            "_id": uid,
            "name": name,
            "data": data or {},
            "expires_at": now_utc() + timedelta(minutes=ttl_min),
        },
        upsert=True,
    )


async def get_state(uid: int) -> Optional[dict]:
    doc = await states.find_one({"_id": uid})
    if not doc:
        return None
    if doc["expires_at"] < now_utc():
        await states.delete_one({"_id": uid})
        return None
    return doc


async def clear_state(uid: int) -> None:
    await states.delete_one({"_id": uid})


async def get_giveaway() -> Optional[dict]:
    return await config.find_one({"_id": "giveaway"})


async def lock_remaining(uid: int) -> Optional[timedelta]:
    u = await users.find_one({"_id": uid}, {"locked_until": 1})
    lu = (u or {}).get("locked_until")
    if not lu:
        return None
    if lu > now_utc():
        return lu - now_utc()
    await users.update_one({"_id": uid}, {"$set": {"wrong_count": 0, "locked_until": None}})
    return None


async def has_entered(uid: int) -> bool:
    return await entries.find_one({"_id": uid}, {"_id": 1}) is not None


async def add_tickets(uid: int, n: int) -> None:
    """Entry hai to seedha entry me, nahi to bonus_tickets me (agli entry par lagenge)."""
    res = await entries.update_one({"_id": uid}, {"$inc": {"tickets": n}})
    if res.matched_count == 0:
        await users.update_one({"_id": uid}, {"$inc": {"bonus_tickets": n}})


async def non_winner_ids(winner_id) -> list:
    """winner_id: ek id ya ids ka set/list — in sabko chhodkar baaki."""
    skip = list(winner_id) if isinstance(winner_id, (set, list, tuple)) else [winner_id]
    if WINNER_NOTIFY == "all":
        cur = users.find({"junk": {"$ne": True}, "_id": {"$nin": skip}}, {"_id": 1})
        return [d["_id"] async for d in cur]
    ids = [d["_id"] async for d in entries.find({"_id": {"$nin": skip}}, {"_id": 1})]
    if not ids:
        return []
    cur = users.find({"_id": {"$in": ids}, "junk": {"$ne": True}}, {"_id": 1})
    return [d["_id"] async for d in cur]


async def pick_random_winner(exclude: Optional[set] = None) -> Optional[dict]:
    """Tickets ke hisaab se weighted random pick (cap: 1 + MAX_BONUS_TICKETS)."""
    docs = [d async for d in entries.find({}, {"_id": 1, "tickets": 1})]
    junk = {d["_id"] async for d in users.find({"junk": True}, {"_id": 1})}
    skip = set(exclude or ())
    pool = [d for d in docs if d["_id"] not in junk and d["_id"] not in skip]
    if not pool:
        return None
    cap = 1 + MAX_BONUS_TICKETS
    weights = [min(max(int(d.get("tickets", 1)), 1), cap) for d in pool]
    return random.SystemRandom().choices(pool, weights=weights, k=1)[0]


# ======================================================================
#  RATE LIMIT QUEUE + FLOODWAIT PROTECTION
# ======================================================================
class RateLimiter:
    """Messages ko fixed speed par nikalta hai; FloodWait aaye to sabko pause kar deta hai."""

    def __init__(self, rate: float):
        self.interval = 1.0 / max(rate, 1.0)
        self._next = 0.0
        self._pause_until = 0.0
        self._lock = asyncio.Lock()

    async def wait(self) -> None:
        async with self._lock:
            now = time.monotonic()
            start = max(now, self._next, self._pause_until)
            self._next = start + self.interval
        delay = start - now
        if delay > 0:
            await asyncio.sleep(delay)

    def pause(self, seconds: float) -> None:
        self._pause_until = max(self._pause_until, time.monotonic() + seconds)


limiter = RateLimiter(SEND_RATE)          # saare outgoing messages (middleware)
bulk_limiter = RateLimiter(BULK_RATE)     # broadcast / DM fan-out (interactive replies ko jagah milti hai)


async def deliver_result(uid: int, sender: Callable[[int], Awaitable]) -> tuple:
    """Ek message safely bhejta hai. Returns (OK/JUNK/FAIL, telegram result)."""
    for _ in range(6):
        try:
            return OK, await sender(uid)
        except TelegramRetryAfter as e:
            wait = int(e.retry_after) + 1
            logger.warning("FloodWait %ss — queue paused", wait)
            limiter.pause(wait)
        except TelegramForbiddenError:
            return JUNK, None
        except TelegramBadRequest as e:
            if any(h in str(e).lower() for h in JUNK_HINTS):
                return JUNK, None
            logger.warning("BadRequest (%s): %s", uid, e)
            return FAIL, None
        except TelegramNetworkError:
            await asyncio.sleep(2)
        except TelegramAPIError as e:
            logger.warning("TelegramAPIError (%s): %s", uid, e)
            return FAIL, None
    return FAIL, None


async def deliver(uid: int, sender: Callable[[int], Awaitable]) -> str:
    """Result: OK / JUNK (blocked etc.) / FAIL."""
    return (await deliver_result(uid, sender))[0]


async def run_broadcast(uids: list, sender: Callable[[int], Awaitable], on_progress=None, allow_silent: bool = False) -> dict:
    """allow_silent=True: admin ka khud bheja broadcast (aur drop reminder jo user ne khud manga) BOT_SILENT me bhi jata hai.
    Bot ke apne auto nudge (streak yaad, entry yaad...) silent hi rehte hain."""
    stats = {"total": len(uids), "sent": 0, "junk": 0, "failed": 0}
    tok = _TX_DM.set(False)      # v11: mass message kabhi 'transactional' nahi
    btok = _BCAST_OK.set(bool(allow_silent))
    if BOT_SILENT and uids and not allow_silent:
        logger.info("BOT_SILENT=1: auto message (%s users) silent rakha", len(uids))
    try:
        for i, uid in enumerate(uids, 1):
            await bulk_limiter.wait()
            res = await deliver(uid, sender)
            if res == OK:
                stats["sent"] += 1
            elif res == JUNK:
                stats["junk"] += 1
                await mark_junk(uid)  # blocked user -> Junk List
            else:
                stats["failed"] += 1
            if on_progress:
                await on_progress(i, stats)
    finally:
        _TX_DM.reset(tok)
        _BCAST_OK.reset(btok)
    return stats


def make_progress(status_msg: Message, label: str):
    last = [0.0]

    async def _cb(done: int, stats: dict) -> None:
        if done < stats["total"] and time.monotonic() - last[0] < 8:
            return
        last[0] = time.monotonic()
        try:
            await bot.edit_message_text(
                f"{label}\n⏳ {done}/{stats['total']}  |  ✅ {stats['sent']}  |  "
                f"🚫 {stats['junk']}  |  ⚠️ {stats['failed']}",
                chat_id=status_msg.chat.id,
                message_id=status_msg.message_id,
            )
        except TelegramAPIError:
            pass

    return _cb


async def safe_log(text: str) -> None:
    res = await deliver(LOG_CHANNEL_ID, lambda cid: bot.send_message(cid, text))
    if res != OK:
        logger.warning("Log channel me message nahi gaya (bot ko channel me admin banayein).")


async def fr_log(text: str):
    """v110: Free Recharge ka form log channel me. v0: pahuncha to message ka number (int), warna False."""
    st, msg = await deliver_result(LOG_CHANNEL_ID, lambda cid: bot.send_message(cid, text))
    if st != OK:
        return False
    return int(getattr(msg, "message_id", 0) or 0) or True


async def notify_admin(text: str, markup: Optional[InlineKeyboardMarkup] = None) -> None:
    for aid in sorted(STAFF):
        await deliver(aid, lambda cid: bot.send_message(cid, text, reply_markup=markup))


async def safe_edit(cb: CallbackQuery, text: str, markup: Optional[InlineKeyboardMarkup] = None) -> None:
    try:
        await cb.message.edit_text(text, reply_markup=markup)
    except TelegramBadRequest as e:
        if "not modified" in str(e).lower():
            return
        await bot.send_message(cb.from_user.id, text, reply_markup=markup)


# ======================================================================
#  LOAD PROTECTION + ADMIN ALERTS  (free tier par bhi hang na ho)
# ======================================================================
metrics = {"updates": 0, "shed": 0, "errors": 0, "flood": 0}
_alert_last: dict = {}
_alert_skipped: dict = {}


QUIET_ALERTS = {"lag", "load", "mem", "flood", "overload"}    # v14.4: "Bot start/update hua", DB wapas, game contest — ye wapas aate hain
ALERTS_ALL = os.getenv("ADMIN_ALERTS_ALL", "0").strip().lower() in ("1", "yes", "on", "true")


async def alert_admin(key: str, text: str, cooldown: Optional[float] = None) -> bool:
    """Admin ko Telegram par alert. Same type ka alert cooldown ke andar dobara nahi jata.
    v13: restart / slow / traffic / memory jaise roz ke message ab sirf log me (ADMIN_ALERTS_ALL=1 par sab aate hain)."""
    if bot is None:
        return False
    if not ALERTS_ALL and key.split(":")[0] in QUIET_ALERTS:
        logger.info("alert (quiet) %s: %s", key, re.sub(r"<[^>]+>", "", text)[:160])
        return False
    cd = ALERT_COOLDOWN_SEC if cooldown is None else cooldown
    now = time.monotonic()
    if now - _alert_last.get(key, -1e9) < cd:
        _alert_skipped[key] = _alert_skipped.get(key, 0) + 1
        return False
    _alert_last[key] = now
    extra = _alert_skipped.pop(key, 0)
    if extra:
        text += f"\n\n(+{extra} baar aur hua is dauran)"
    sent = False
    for aid in sorted(STAFF):
        try:
            await bot.send_message(aid, text)
            sent = True
        except Exception as e:  # alert fail hone se kuch nahi rukna chahiye
            logger.warning("alert_admin fail: %s", e)
    return sent


def note_flood(seconds: int) -> None:
    metrics["flood"] += 1
    if seconds >= 10:
        spawn(alert_admin("flood", f"⚠️ <b>Telegram FloodWait</b> — sending {seconds}s ke liye slow ki gayi (traffic zyada hai)."))


PACED_METHODS = (SendMessage, CopyMessage, EditMessageText)


def _plain(txt: str) -> str:
    s = re.sub(r"<br\s*/?>", "\n", txt or "")
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s).strip()[:1200]


async def inbox_add(uid: int, text: str, code: str = "") -> None:
    """Message app ke Notifications (inbox) me jata hai. `code` ho to app me copy button dikhta hai."""
    t = _plain(text)
    if t and inbox_col is not None:
        doc = {"uid": uid, "text": t, "at": now_utc()}
        if code:
            doc["code"] = str(code)[:120]
        await inbox_col.insert_one(doc)
        site_invalidate(uid)
        app_push("ASB Rewards", t.split("\n")[0][:110], "/?tab=notif", [uid])


class AppUserInbox(BaseRequestMiddleware):
    """App-only users (ID >= APP_UID_BASE) ka Telegram account nahi hota. Unke naam ke saare DM
    (winner code, withdraw status, refer alert...) Telegram ko jane ke bajay inbox me save hote hain."""

    async def __call__(self, make_request, bot, method):
        cid = getattr(method, "chat_id", None)
        if isinstance(cid, int) and cid >= APP_UID_BASE:
            try:
                if isinstance(method, (SendMessage, SendPhoto, SendDocument, SendVideo, SendAnimation)):
                    await inbox_add(cid, getattr(method, "text", None) or getattr(method, "caption", None) or "")
                    return Message(message_id=0, date=now_utc(), chat=Chat(id=cid, type="private"))
                if isinstance(method, CopyMessage):      # broadcast: content pata nahi — app users ke liye 📣 Notice use karein
                    return MessageId(message_id=0)
                return True
            except Exception:
                logger.exception("app inbox")
                return True
        return await make_request(bot, method)


_TX_DM = contextvars.ContextVar("asb_tx_dm", default=False)        # paisa / code wale 1-to-1 DM ka scope
_ALLOW_CID = contextvars.ContextVar("asb_allow_cid", default=0)       # is chat ko jawab dena allowed (/start)
_BCAST_OK = contextvars.ContextVar("asb_bcast_ok", default=False)    # v12: admin ka broadcast BOT_SILENT me bhi user tak jaye
SILENT_METHODS = (SendMessage, SendPhoto, SendDocument, SendVideo, SendAnimation, SendAudio, SendVoice, SendSticker, SendMediaGroup,
                  CopyMessage, ForwardMessage, EditMessageText, EditMessageCaption, EditMessageMedia, EditMessageReplyMarkup)


def tx(fn):
    """Decorator: is function ke andar jo DM user ko jayein wo 'transactional' (paisa / code / admin jawab) maane jayein."""
    @functools.wraps(fn)
    async def wrapper(*a, **k):
        tok = _TX_DM.set(True)
        try:
            return await fn(*a, **k)
        finally:
            _TX_DM.reset(tok)
    return wrapper


def _silent_result(method, cid: int):
    if isinstance(method, (EditMessageText, EditMessageCaption, EditMessageMedia, EditMessageReplyMarkup)):
        return True
    if isinstance(method, CopyMessage):
        return MessageId(message_id=0)
    if isinstance(method, SendMediaGroup):
        return []
    return Message(message_id=0, date=now_utc(), chat=Chat(id=cid, type="private"))


class SilentBot(BaseRequestMiddleware):
    """v11: Mini App-only. User ko bot se koi message nahi jata — siwaye (1) /start ka ek jawab, (2) paisa / code wale 1-to-1 DM
    (ye app ke 🔔 inbox me bhi save hote hain; BOT_TX_DM=0 par sirf inbox). Channel / group / admin / staff ke message pehle jaise."""

    async def __call__(self, make_request, bot, method):
        if not BOT_SILENT or not isinstance(method, SILENT_METHODS):
            return await make_request(bot, method)
        cid = getattr(method, "chat_id", None)
        if not isinstance(cid, int) or cid <= 0 or cid >= APP_UID_BASE or cid in STAFF or cid == _ALLOW_CID.get() or _BCAST_OK.get():
            return await make_request(bot, method)
        if _TX_DM.get():
            if isinstance(method, (SendMessage, SendPhoto, SendDocument, SendVideo, SendAnimation)):
                txt = getattr(method, "text", None) or getattr(method, "caption", None) or ""
                m = re.search(r"<code>(.*?)</code>", txt, re.S)
                try:
                    await inbox_add(cid, txt, code=html.unescape(m.group(1)).strip() if m else "")
                except Exception:
                    logger.exception("tx inbox")
            if BOT_TX_DM:
                return await make_request(bot, method)
        logger.debug("BOT_SILENT: %s -> %s band", type(method).__name__, cid)
        return _silent_result(method, cid)


_SPIN_RE = re.compile(r"(?<![/_=?&#@\w.\-])(spin|Spin|SPIN)[sS]?\b")
_SPIN_TO = {"spin": "bonus", "Spin": "Bonus", "SPIN": "BONUS"}


def de_spin(s):
    """v15: 'spin' shabd gambling jaisa lagta hai — user ko jaane wale har text me 'Bonus' (🎡 -> 🎁). /commands nahi badalte."""
    if not isinstance(s, str) or not s or ("pin" not in s and "PIN" not in s and "🎡" not in s):
        return s
    s = re.sub(r"\b([Bb]onus|BONUS)\s*(?:🎡\s*)?(?:spin|Spin|SPIN)[sS]?\b", r"\1", s)
    return _SPIN_RE.sub(lambda m: _SPIN_TO[m.group(1)], s).replace("🎡", "🎁")


def _de_spin_markup(mk):
    try:
        if isinstance(mk, InlineKeyboardMarkup):
            rows = [[b.model_copy(update={"text": de_spin(b.text)}) if de_spin(b.text) != b.text else b for b in r] for r in mk.inline_keyboard]
            return mk.model_copy(update={"inline_keyboard": rows})
        rows0 = getattr(mk, "keyboard", None)
        if rows0:
            rows = [[b.model_copy(update={"text": de_spin(b.text)}) if hasattr(b, "text") and de_spin(b.text) != b.text else b for b in r] for r in rows0]
            return mk.model_copy(update={"keyboard": rows})
    except Exception:
        logger.debug("de_spin markup", exc_info=True)
    return mk


class NoSpinWords(BaseRequestMiddleware):
    """v15: bot ke saare message / caption / button me 'spin' ki jagah 'Bonus'."""

    async def __call__(self, make_request, bot, method):
        try:
            for f in ("text", "caption"):
                v = getattr(method, f, None)
                if isinstance(v, str):
                    nv = de_spin(v)
                    if nv != v:
                        setattr(method, f, nv)
            mk = getattr(method, "reply_markup", None)
            if mk is not None:
                nm = _de_spin_markup(mk)
                if nm is not mk:
                    setattr(method, "reply_markup", nm)
        except Exception:
            logger.debug("de_spin", exc_info=True)
        return await make_request(bot, method)


# v83: 🎉 Telegram ka apna animation (message effect) — sirf 1-to-1 chat me, sirf inam / paise / jeet wale message par
# (har message par nahi). Effect ID Telegram ke free wale: 🎉 party, 🔥 aag, 👍 like. MSG_EFFECTS=0 = band.
MSG_EFFECTS = os.getenv("MSG_EFFECTS", "1") != "0"
FX_PARTY, FX_FIRE, FX_LIKE = "5046509860389126442", "5104841245755180586", "5107584321108051014"
_FX_PARTY_RE = re.compile(r"(🎉|🥳|🏆|jeet|Jeet|winner|Winner|mubarak|Mubarak|double|Double|x2)")
_FX_MONEY_RE = re.compile(r"(✅[^\n]{0,80}(paid|Paid|bhej|credited|jud gay|mil gay|pakka|lag gaya|approve)|💸|refer pakka|pakka ho gaya|wallet me jud)", re.S)
_FX_FIRE_RE = re.compile(r"🔥[^\n]{0,60}(streak|din|Streak)|(streak|Streak)[^\n]{0,40}🔥")
_FX_METHODS = (SendMessage, SendPhoto, SendAnimation, SendVideo)


def msg_effect(txt: str) -> Optional[str]:
    if not txt or len(txt) > 900:
        return None
    if _FX_PARTY_RE.search(txt) or _FX_MONEY_RE.search(txt):
        return FX_PARTY
    if _FX_FIRE_RE.search(txt):
        return FX_FIRE
    return None


class RewardEffects(BaseRequestMiddleware):
    async def __call__(self, make_request, bot, method):
        if not MSG_EFFECTS or not isinstance(method, _FX_METHODS) or getattr(method, "message_effect_id", None) or _BCAST_OK.get():
            return await make_request(bot, method)
        cid = getattr(method, "chat_id", None)
        if not isinstance(cid, int) or cid <= 0 or cid >= APP_UID_BASE:
            return await make_request(bot, method)
        fx = msg_effect(getattr(method, "text", None) or getattr(method, "caption", None) or "")
        if not fx:
            return await make_request(bot, method)
        try:
            setattr(method, "message_effect_id", fx)
        except Exception:
            return await make_request(bot, method)
        try:
            return await make_request(bot, method)
        except TelegramBadRequest as e:
            if "effect" not in str(e).lower():
                raise
            setattr(method, "message_effect_id", None)        # is chat me effect nahi chala — bina effect bhej do
            return await make_request(bot, method)


class PacedRequests(BaseRequestMiddleware):
    """Saare outgoing messages ko ek global speed par nikalta hai + FloodWait par auto-retry."""

    async def __call__(self, make_request, bot, method):
        paced = isinstance(method, PACED_METHODS)
        for attempt in range(4):
            if paced:
                await limiter.wait()
            try:
                return await make_request(bot, method)
            except TelegramRetryAfter as e:
                wait = int(e.retry_after) + 1
                note_flood(wait)
                if isinstance(method, AnswerCallbackQuery) or attempt == 3:
                    raise
                if paced:
                    limiter.pause(wait)
                else:
                    await asyncio.sleep(wait)


class LoadGuard(BaseMiddleware):
    """Ek saath bahut updates aaye to bot hang na ho: concurrency cap + spam throttle + load shedding."""

    def __init__(self) -> None:
        self.sem = asyncio.Semaphore(MAX_CONCURRENT_UPDATES)
        self.inflight = 0
        self.last: dict = {}
        self.waiting: set = set()

    @staticmethod
    def _user(update):
        if getattr(update, "callback_query", None):
            return update.callback_query.from_user
        if getattr(update, "message", None):
            return update.message.from_user
        return None

    async def __call__(self, handler, event, data):
        metrics["updates"] += 1
        user = self._user(event)
        if user and user.id not in STAFF:
            now = time.monotonic()
            gap = now - self.last.get(user.id, -1e9)
            if gap < USER_THROTTLE_SEC:
                cbq = getattr(event, "callback_query", None)
                if cbq is None or user.id in self.waiting:
                    if cbq is not None:          # button ka spinner na atke (pehle chupchap gir jata tha = "button nahi chala")
                        try:
                            await cbq.answer("⏳ Ek second…")
                        except Exception:
                            pass
                    return None  # button-mashing / spam ignore
                # v8.5: jaldi dabaya button gira mat do — thoda ruk kar chala do (ek user ka ek hi)
                self.waiting.add(user.id)
                try:
                    await asyncio.sleep(USER_THROTTLE_SEC - gap)
                finally:
                    self.waiting.discard(user.id)
                now = time.monotonic()
            if len(self.last) > 50000:
                self.last.clear()
            self.last[user.id] = now
        if self.inflight >= MAX_QUEUE:
            metrics["shed"] += 1
            spawn(alert_admin("overload", "🚨 <b>Bot par bahut zyada load hai</b> — kuch requests skip ho rahi hain. Traffic kam hote hi normal ho jayega."))
            cbq = getattr(event, "callback_query", None)
            if cbq:
                try:
                    await cbq.answer("⏳ Bahut zyada traffic hai — 1 minute baad try karein 🙏", show_alert=True)
                except Exception:
                    pass
            return None
        self.inflight += 1
        try:
            async with self.sem:
                return await handler(event, data)
        finally:
            self.inflight -= 1


async def on_handler_error(event) -> bool:
    """Kisi handler me galti aaye to: button ka spinner band + user ko seedha jawab + admin ko wajah (10 min me ek baar same wali)."""
    exc = getattr(event, "exception", None)
    upd = getattr(event, "update", None)
    cbq = getattr(upd, "callback_query", None) if upd is not None else None
    msg = getattr(upd, "message", None) if upd is not None else None
    if cbq is not None:
        where = f"button {getattr(cbq, 'data', '')}"
        who = getattr(getattr(cbq, "from_user", None), "id", 0)
    elif msg is not None:
        where = f"message {(getattr(msg, 'text', None) or getattr(msg, 'caption', None) or '[media]')[:40]}"
        who = getattr(getattr(msg, "from_user", None), "id", 0)
    else:
        where, who = "update", 0
    metrics["errors"] += 1
    if is_db_conn_error(exc):
        await on_db_handler_error(exc, where, who, cbq, msg)
        return True
    logger.error("handler error (%s, uid %s): %r", where, who, exc, exc_info=exc)
    if cbq is not None:
        try:
            await cbq.answer("⚠️ Abhi ye kaam nahi hua — 1 minute baad dobara try karo. Admin ko bata diya gaya hai.", show_alert=True)
        except Exception:
            pass
    elif msg is not None and who:
        try:
            await bot.send_message(who, "⚠️ Abhi ye kaam nahi hua — thodi der baad dobara try karo. /menu")
        except Exception:
            pass
    key = re.sub(r"[:\d]+.*$", "", where)[:40]
    spawn(errlog_add(where, who, exc))
    spawn(alert_admin("err:" + key, f"⚠️ <b>Bot me galti</b> — {esc(where)} (user <code>{who}</code>)\n"
                                    f"<code>{esc(type(exc).__name__)}: {esc(str(exc)[:300])}</code>\n"
                                    "<i>Ye message Claude ko bhej do, theek ho jayega.</i>", cooldown=600))
    return True


_PENDING_START: dict = {}      # v47: DB band tha tab aaye /start — DB aate hi user + refer chupchap save (koi /start na gire)


async def on_db_handler_error(exc, where: str, who: int, cbq, msg) -> None:
    """v47: DB se jawab nahi aaya. User ko seedha jawab (/start par Mini App ka button), admin ko har galti par
    alag message nahi — monitor ek hi 'DB down' alert bhejta hai (aur wapas aane par ek 'OK')."""
    db_note_fail(exc)
    logger.warning("DB busy (%s, uid %s): %s", where, who, DB_HEALTH["last_err"])
    if cbq is not None:
        try:
            await cbq.answer("⏳ Server abhi thoda busy hai — 1 minute baad dobara try karo 🙏", show_alert=True)
        except Exception:
            pass
        return
    if msg is None or not who:
        return
    txt = (getattr(msg, "text", None) or "").strip()
    is_start = txt.split(" ", 1)[0].split("@", 1)[0].lower() == "/start"
    try:
        if is_start:
            u = getattr(msg, "from_user", None)
            if u is not None:
                if len(_PENDING_START) > 3000:
                    _PENDING_START.clear()
                _PENDING_START[who] = (time.time(), u, txt.split(" ", 1)[1].strip() if " " in txt else "")
            _ALLOW_CID.set(who)
            base = WEBSITE_URL.rstrip("/")
            await bot.send_message(
                who,
                "👋 <b>Salaam!</b>\n\n⏳ Server abhi thoda busy hai, isliye poora menu nahi khula. "
                "Aapka /start note ho gaya hai — 1-2 minute me sab normal ho jayega.\n\n👇 Tab tak App yahan se kholo",
                reply_markup=kb([btn("🚀 Mini App kholo", web_app=WEBSITE_URL)], [btn("🌐 Website kholo", url=f"{base}/")]),
            )
        else:
            await bot.send_message(who, "⏳ Server abhi thoda busy hai — 1 minute baad dobara try karo 🙏 /menu")
    except Exception as e:
        logger.warning("db-busy reply fail: %s", e)


async def replay_pending_starts() -> None:
    """DB wapas aaya: jo /start DB band hone par aaye the, unka user + refer link ab save (user ko dobara message nahi)."""
    if not _PENDING_START:
        return
    items, n = list(_PENDING_START.items()), 0
    _PENDING_START.clear()
    for uid, (at, u, args) in items:
        if time.time() - at > 6 * 3600:
            continue
        try:
            is_new = await touch_user(u, force=True)
            await start_ref_link(u, args, is_new)
            n += 1
        except Exception as e:
            if is_db_conn_error(e):        # phir se band — baaki wapas line me
                _PENDING_START[uid] = (at, u, args)
                continue
            logger.warning("pending start %s: %s", uid, e)
    if n:
        logger.info("DB wapas: %s ruke hue /start save kiye", n)


def rss_mb() -> float:
    try:
        with open("/proc/self/status") as f:
            for line in f:
                if line.startswith("VmRSS:"):
                    return int(line.split()[1]) / 1024
    except Exception:
        pass
    return 0.0


async def _db_down_alert(err: str) -> None:
    """Ek dikkat = ek message (aadha ghanta me ek se zyada nahi). Wapas aane par 'OK' tabhi jab ye gaya ho."""
    sent = await alert_admin(
        "db_down",
        "🔴 <b>Database connect nahi ho raha!</b>\n"
        "Bot khud baar-baar jodne ki koshish kar raha hai — restart ki zarurat nahi. Wapas judte hi 🟢 message aayega.\n\n"
        f"<code>{esc(err[:200])}</code>\n\n"
        "<b>Baar-baar aaye to MongoDB Atlas me dekho:</b>\n"
        "1. Network Access me <code>0.0.0.0/0</code> ho (Koyeb free ka IP badalta rehta hai)\n"
        "2. Cluster <b>Paused</b> to nahi — ho to Resume\n"
        "3. status.mongodb.com par Atlas ki dikkat to nahi",
        cooldown=1800,
    )
    if sent:
        DB_HEALTH["alerted"] = True


async def monitor_loop() -> None:
    """Har 10s event-loop lag, har ~1 min DB ping / memory / traffic check; dikkat par admin ko alert."""
    last = time.monotonic()
    ticks = bad_db = lag_bad = 0
    while True:
        await asyncio.sleep(10)
        now = time.monotonic()
        lag = now - last - 10
        last = now
        ticks += 1
        lag_bad = lag_bad + 1 if lag > 3 else 0
        if lag_bad >= 2:
            spawn(alert_admin("lag", f"🐢 <b>Bot slow chal raha hai</b> (lag {lag:.1f}s) — server par load zyada ho sakta hai."))
        # v47: DB ping — normal me har 60s; koi request DB par atki (suspect) ya DB down ho to har 10-20s (jaldi pata, jaldi wapas)
        if not (DB_HEALTH["down"] or DB_HEALTH["suspect"]) and ticks % 6:
            continue
        if DB_HEALTH["down"] and ticks % 2 and not DB_HEALTH["suspect"]:
            continue
        DB_HEALTH["suspect"] = False
        try:
            with pymongo.timeout(9):
                await mongo.admin.command("ping")
            bad_db = 0
            failed = int(DB_HEALTH.get("fails") or 0)
            DB_HEALTH["fails"] = 0
            if DB_HEALTH["down"]:
                mins = max(1, int((time.time() - DB_HEALTH["since"]) / 60))
                DB_HEALTH["down"] = False
                STATUS.update(degraded=False, msg="")
                logger.info("DB wapas OK (%s min, %s requests atki)", mins, failed)
                if DB_HEALTH.get("alerted"):
                    DB_HEALTH["alerted"] = False
                    spawn(alert_admin("db_up", f"🟢 <b>Database wapas OK</b> — bot apne aap jud gaya, normal chal raha hai.\n"
                                               f"Dikkat ~{mins} min rahi · {failed} request is dauran atki.", cooldown=0))
            if _PENDING_START:
                spawn(replay_pending_starts())
        except Exception as e:
            bad_db += 1
            if is_db_conn_error(e):
                db_note_fail(e)
                DB_HEALTH["suspect"] = False
            if bad_db >= 2 and not DB_HEALTH["down"]:
                DB_HEALTH.update(down=True, since=time.time())
                STATUS.update(degraded=True, msg="Technical dikkat chal rahi hai — thodi der baad try karein 🙏")
            # v86: Atlas free ka chhota jhatka (primary badalna ~30-60s) par Asad ko darane wala message nahi — 3 min se zyada rahe tabhi
            if DB_HEALTH["down"] and not DB_HEALTH.get("alerted") and time.time() - DB_HEALTH["since"] > 180:
                spawn(_db_down_alert(DB_HEALTH.get("last_err") or f"{type(e).__name__}: {str(e)[:160]}"))
        last = time.monotonic()          # ping ka wait 'bot slow' (lag) me na gine
        if ticks % 6:
            continue
        ups, metrics["updates"] = metrics["updates"], 0
        if ups > LOAD_ALERT_PER_MIN:
            spawn(alert_admin("load", f"📈 <b>Traffic zyada hai</b>: ~{ups} requests/min. Bot protection mode me chal raha hai."))
        mem = rss_mb()
        if mem > MEM_ALERT_MB:
            spawn(alert_admin("mem", f"🧠 <b>Memory zyada</b>: {mem:.0f} MB (free limit 512 MB). Restart ho sakta hai.", cooldown=1800))
        try:      # v107: Website / Mini App dheemi ho to Asad ko seedha bata do (Koyeb girne se pehle)
            rows = list(site_app.PERF)[-300:]
            if len(rows) >= 60:
                ms = sorted(r[1] for r in rows)
                p95 = ms[int(0.95 * (len(ms) - 1))]
                e5 = sum(1 for r in rows if r[2] >= 500) / len(rows)
                if p95 > 3000 or e5 > 0.08 or mem > MEM_ALERT_MB + 60:
                    spawn(alert_admin("sitehealth", f"🚨 <b>Website / Mini App dheemi ho rahi hai</b>\n"
                                      f"p95 {p95:.0f} ms · 5xx {e5 * 100:.1f}% · RAM {mem:.0f} MB\n"
                                      f"Server khud bachaav mode me hai (busy par users ko thoda rukne ko bolta hai). "
                                      f"/perf se poora haal dekho.", cooldown=7200))
        except Exception:
            pass


async def errwatch_loop() -> None:
    """v88: har minute jamaa hui galtiyan ek message me admin ko (bot / website / Mini App — sab)."""
    while True:
        await asyncio.sleep(30)          # v90.3: 60 → 30 sec, galti jaldi pahunche
        try:
            q = ERRWATCH["q"]
            if not q or bot is None:
                continue
            rows, ERRWATCH["q"] = q[:14], q[14:]
            lines = []
            for ic, name, msg, sig in rows:
                n = (ERRWATCH["seen"].get(sig) or [0, 0])[1]
                lines.append(f"{ic} <b>{esc(name)}</b>{f' (+{n})' if n else ''}\n<code>{esc(msg)}</code>")
            text = "🐞 <b>Galti pakdi gayi</b> — " + fmt_ist(now_utc()) + "\n\n" + "\n\n".join(lines)
            text = text[:3900] + ("\n\n<i>Ye message Claude ko bhej do. Band: ERR_ALERTS=0</i>" if len(text) < 3800 else "")
            try:
                await bot.send_message(ADMIN_ID, text)      # sirf maalik ko (staff ko spam nahi)
            except Exception:
                pass
        except Exception:
            pass


async def errlog_add(where: str, who: int, exc) -> None:
    """v38: aakhri 30 galtiyan DB me — admin /errors likh kar dekh sake (aur Claude ko bhej sake)."""
    try:
        item = {"at": now_utc(), "where": str(where)[:60], "uid": int(who or 0),
                "err": f"{type(exc).__name__}: {str(exc)[:220]}"}
        await config.update_one({"_id": "errlog"}, {"$push": {"items": {"$each": [item], "$slice": -30}}}, upsert=True)
    except Exception:
        logger.exception("errlog")


@router.message(Command("errors"))
async def cmd_errors(m: Message, command: CommandObject):
    """👑 Bot ki aakhri galtiyan: /errors · /errors clear"""
    if not is_staff(m.from_user.id):
        return
    if (command.args or "").strip().lower() == "clear":
        await config.delete_one({"_id": "errlog"})
        await m.answer("🧹 Galtiyon ki list saaf.")
        return
    items = ((await config.find_one({"_id": "errlog"})) or {}).get("items") or []
    if not items:
        await m.answer("✅ Abhi koi galti record nahi hui.")
        return
    rows = [f"{fmt_ist(i['at'])} · <b>{esc(i.get('where') or '')}</b> · <code>{i.get('uid') or ''}</code>\n<code>{esc(i.get('err') or '')}</code>"
            for i in items[-15:][::-1]]
    await m.answer("🐞 <b>Aakhri galtiyan</b> (nayi upar)\n\n" + "\n\n".join(rows)[:3800] +
                   "\n\n<i>Ye poora message Claude ko bhej do. Saaf karna: /errors clear</i>")


@router.message(Command("explore"))
async def cmd_explore(m: Message, command: CommandObject):
    """👑 🧭 Explore tool task: /explore · on/off · pts 5 · max 5 · cool 10 · sec 35 · slot1 <script-url> <zone> · slot1 off"""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").split()
    k = a[0].lower() if a else ""
    upd = {}
    if k in ("on", "off"):
        upd["on"] = k == "on"
    elif k in ("pts", "max", "cool", "sec") and len(a) == 2 and a[1].isdigit():
        v = int(a[1])
        lim = {"pts": (0, 1000), "max": (0, 50), "cool": (0, 720), "sec": (20, 300)}[k]
        if not lim[0] <= v <= lim[1]:
            await m.answer(f"⚠️ {k} {lim[0]}–{lim[1]} ke beech")
            return
        upd[k] = v
    elif k in ("slot1", "slot2") and len(a) >= 2:
        if a[1].lower() == "off":
            upd[k] = None
        elif re.match(r"^https://[\w.-]+/", a[1]):
            upd[k] = {"src": a[1][:300], "zone": (a[2] if len(a) > 2 else "")[:30]}
        else:
            await m.answer("⚠️ Aise: /explore slot1 https://…/tag.min.js 1234567  (ya /explore slot1 off)")
            return
    if upd:
        await config.update_one({"_id": "explore"}, {"$set": upd}, upsert=True)
    c = (await config.find_one({"_id": "explore"})) or {}
    g = lambda kk, dflt: c.get(kk, dflt)  # noqa: E731
    today = datetime.now(IST).date().isoformat()
    col = ads.database["explore_sessions"]
    done = await col.count_documents({"day": today, "status": "completed"})
    started = await col.count_documents({"day": today})
    users_n = len(await col.distinct("uid", {"day": today, "status": "completed"}))
    s1, s2 = g("slot1", None), g("slot2", None)
    await m.answer(
        "🧭 <b>Explore Tool Task</b>\n\n"
        f"Haal: {'🟢 ON' if g('on', True) else '🔴 OFF'}\n"
        f"Inaam: <b>{int(g('pts', 5))} pts</b> · roz {int(g('max', 5))} baar · gap {int(g('cool', 10))} min · {int(g('sec', 35))} sec\n"
        f"Ad slot 1: {('✅ ' + esc(s1.get('src', '')[:40])) if s1 else '— khali'}\n"
        f"Ad slot 2: {('✅ ' + esc(s2.get('src', '')[:40])) if s2 else '— khali'}\n\n"
        f"Aaj: {started} shuru · <b>{done} poore</b> · {users_n} log · {done * int(g('pts', 5))} pts diye\n\n"
        "<code>/explore on</code> · <code>/explore off</code>\n<code>/explore pts 5</code> · <code>/explore max 5</code> · "
        "<code>/explore cool 10</code> · <code>/explore sec 35</code>\n<code>/explore slot1 https://…js ZONE</code> · <code>/explore slot1 off</code>\n"
        "<i>Badlav 30 sec me lag jata hai.</i>")


@router.errors()
async def on_error(event: ErrorEvent):
    exc = event.exception
    metrics["errors"] += 1
    try:
        upd0 = event.update
        w0 = ("button " + str(upd0.callback_query.data)) if upd0.callback_query else ("message " + str((upd0.message.text or "[media]") if upd0.message else ""))
        spawn(errlog_add(w0[:60], 0, exc))
    except Exception:
        pass
    logger.error("Handler error: %r", exc, exc_info=exc)
    spawn(
        alert_admin(
            f"err:{type(exc).__name__}",
            f"⚠️ <b>Bot error</b>\n<code>{esc(type(exc).__name__)}</code>: {esc(str(exc))[:300]}",
            cooldown=300,
        )
    )
    upd = event.update
    try:
        if upd.callback_query:
            await upd.callback_query.answer("⚠️ Abhi thodi dikkat hai — kuch der baad try karein 🙏", show_alert=True)
        elif upd.message:
            await upd.message.answer("⚠️ Abhi thodi technical dikkat hai. Kuch der baad dobara try karein 🙏\nAdmin ko khabar mil gayi hai.")
    except Exception:
        pass
    return True


# ======================================================================
#  CHANNEL MEMBERSHIP (task channel optional + sponsors)
# ======================================================================
async def is_member(chat_id: int, uid: int) -> Optional[bool]:
    """True/False, ya None agar verify nahi ho paya (bot channel me admin nahi)."""
    if uid >= APP_UID_BASE:      # app-only user: uska Telegram account hai hi nahi, isliye channel check skip
        return True
    try:
        member = await bot.get_chat_member(chat_id, uid)
    except TelegramAPIError as e:
        logger.warning("Membership check fail (chat %s): %s", chat_id, e)
        return None
    if member.status in ("left", "kicked"):
        return False
    if member.status == "restricted":
        return bool(getattr(member, "is_member", True))
    return True


async def required_channels() -> list:
    chans = []
    if REQUIRE_JOIN:
        chans.append(
            {"_id": TASK_CHANNEL_ID, "title": "Official Channel", "link": TASK_CHANNEL_LINK, "main": True}
        )
    async for s in sponsors.find({"active": True}):
        chans.append(s)
    return chans


async def missing_channels(uid: int) -> list:
    missing = []
    for ch in await required_channels():
        ok = await is_member(ch["_id"], uid)
        if ok is False:
            missing.append(ch)
        elif ok is True and not ch.get("main"):  # sponsor ke liye verified member record
            try:
                await sponsor_joins.insert_one(
                    {"_id": f"{ch['_id']}:{uid}", "sid": ch["_id"], "uid": uid, "at": now_utc()}
                )
            except DuplicateKeyError:
                pass
    return missing


# ======================================================================
#  VERIFICATION (captcha) + REFERRAL CREDIT
# ======================================================================
async def send_captcha(uid: int, cb: Optional[CallbackQuery] = None, note: str = "") -> None:
    a, b = random.randint(2, 9), random.randint(2, 9)
    answer = a + b
    opts = {answer}
    while len(opts) < 4:
        opts.add(max(2, answer + random.choice([-4, -3, -2, -1, 1, 2, 3, 4])))
    options = random.sample(sorted(opts), 4)
    await set_state(uid, "captcha", {"answer": answer}, ttl_min=10)
    text = (
        f"{note}🛡 <b>Human Verification</b>\n\n"
        "Fake accounts / bots rokne ke liye ek chhota sawaal:\n\n"
        f"<b>{a} + {b} = ?</b>"
    )
    markup = kb([btn(str(o), f"cap:{o}") for o in options])
    if cb:
        await safe_edit(cb, text, markup)
    else:
        await bot.send_message(uid, text, reply_markup=markup)


# ======================================================================
#  v4: PAISE KA LEDGER  (har credit / debit ka record — atomic)
# ======================================================================
LEDGER_LABEL = {
    "khadaan": "⛏ Khadaan Sona",
    "refer": "Dost ka refer",
    "leaderboard": "Weekly leaderboard",
    "card": "Reward card",
    "withdraw": "Withdraw",
    "refund": "Paisa wapas",
    "admin_adjust": "Admin ne badla",
    "clawback": "Refer cancel",
    "opening": "Purana balance",
    "spin": "Bonus Wheel",
    "spin2x": "Bonus Wheel x2",
    "ad": "Sponsor Ad",
    "adsgram": "Sponsor kaam (AdsGram)",
    "gamer": "Gamer badge",
    "chgoal": "Channel goal bonus",
    "gw_win": "Giveaway jeeta", "drop_win": "Drop jeeta",
    "gw_thanks": "Giveaway tasalli inaam",
}
_TXN = {"ok": True}


class _WalletAbort(Exception):
    def __init__(self, reason: str):
        super().__init__(reason)
        self.reason = reason


async def _run_txn(fn):
    """fn(session) ko ek MongoDB transaction me chalao. Transaction na chale to bina session (fn(None))."""
    if not _TXN["ok"] or mongo is None:
        return await fn(None)
    try:
        sess = mongo.start_session()
        if inspect.isawaitable(sess):
            sess = await sess
        async with sess as s:
            return await s.with_transaction(fn)
    except _WalletAbort:
        raise
    except (TypeError, AttributeError, NotImplementedError, ConfigurationError) as e:
        _TXN["ok"] = False
        logger.warning("Mongo transaction use nahi ho paya, bina transaction chalega: %s", e)
        return await fn(None)
    except OperationFailure as e:
        if e.code in (20, 263) or "ransaction" in str(e):
            _TXN["ok"] = False
            logger.warning("Mongo transaction support nahi: %s — bina transaction chalega", e)
            return await fn(None)
        raise


async def wallet_apply(
    uid: int,
    delta_p: int,
    typ: str,
    ref: Optional[str] = None,
    note: str = "",
    earned_delta: Optional[int] = None,
    extra_inc: Optional[dict] = None,
    extra_set: Optional[dict] = None,
    by: Optional[int] = None,
) -> dict:
    """Balance badalne ka EKLAUTA raasta. Balance + ledger entry ek saath (transaction).
    delta_p > 0 = credit, < 0 = debit (balance kam ho to fail). `ref` same ho to dobara apply nahi hota.
    Return: {"ok": True, "balance_p", "before_p", "entry_id", "user"} ya {"ok": False, "reason": dup/low/nouser/zero}"""
    delta_p = int(delta_p)
    if delta_p == 0:
        return {"ok": False, "reason": "zero"}
    now = now_utc()
    eid = f"{typ}:{ref}" if ref else f"{typ}:{uid}:{int(time.time() * 1000)}:{random.randint(1000, 9999)}"
    if earned_delta is None:
        earned_delta = delta_p if (delta_p > 0 and typ in ("refer", "leaderboard", "card")) else 0
    inc = {"balance_p": delta_p}
    if earned_delta:
        inc["earned_p"] = int(earned_delta)
    for k, v in (extra_inc or {}).items():
        inc[k] = inc.get(k, 0) + v
    flt: dict = {"_id": uid}
    if delta_p < 0:
        flt["balance_p"] = {"$gte": -delta_p}
    upd: dict = {"$inc": inc}
    if extra_set:
        upd["$set"] = dict(extra_set)
    row = {
        "_id": eid, "uid": uid, "amount_p": delta_p, "type": typ, "ref": str(ref) if ref else None,
        "note": (note or "")[:120], "by": by, "at": now, "balance_after": None,
    }
    fail_reason = "low" if delta_p < 0 else "nouser"

    async def body(session):
        kw = {"session": session} if session is not None else {}
        if await ledger.find_one({"_id": eid}, {"_id": 1}, **kw):
            return {"ok": False, "reason": "dup"}
        try:
            await ledger.insert_one(dict(row), **kw)
        except DuplicateKeyError:
            return {"ok": False, "reason": "dup"}
        after = await users.find_one_and_update(flt, upd, return_document=ReturnDocument.AFTER, **kw)
        if not after:
            if session is not None:
                raise _WalletAbort(fail_reason)  # transaction abort = ledger entry bhi wapas
            await ledger.delete_one({"_id": eid})
            return {"ok": False, "reason": fail_reason}
        bal = int(after.get("balance_p", 0))
        await ledger.update_one({"_id": eid}, {"$set": {"balance_after": bal}}, **kw)
        return {"ok": True, "balance_p": bal, "before_p": bal - delta_p, "entry_id": eid, "user": after}

    try:
        res = await _run_txn(body)
    except _WalletAbort as e:
        return {"ok": False, "reason": e.reason}
    if res.get("ok"):
        site_invalidate(uid)
        invalidate_user(uid)
        au = res.get("user") or {}
        if (delta_p > 0 and typ in REF_COMM_TYPES and REF_COMMISSION_PCT > 0 and au.get("ref_by") and au.get("ref_credited")
                and not au.get("ref_void")):      # v44.1: sirf same-phone / cancel hue refer se commission nahi
            amt = delta_p * REF_COMMISSION_PCT // 100
            if amt >= 1:
                spawn(comm_pay(int(au["ref_by"]), uid, amt, eid, au.get("name")))
        if delta_p > 0 and res["before_p"] < MIN_WITHDRAW_PAISE <= res["balance_p"]:
            spawn(notify_min_reached(uid, res["balance_p"]))
        if delta_p > 0 and typ in GOAL_TYPES:
            await goal_bump(uid)          # await: Mini App turant sahi "kaam x/3" dikhaye
    return res


async def comm_pay(ref: int, friend: int, amt: int, eid: str, name) -> None:
    """v44: dost ki kamai ka % referrer ko + 'is dost se ab tak kitna mila' ki ginti (referrals.comm_p)."""
    res = await wallet_apply(ref, amt, "commission", ref=f"cm:{eid}",
                             note=f"{disp_name(name, 18)} ke points ka {REF_COMMISSION_PCT}%", earned_delta=amt)
    if res.get("ok"):
        try:
            await referrals.update_one({"_id": friend, "ref": ref}, {"$inc": {"comm_p": amt}})
        except Exception:
            logger.exception("comm count")


async def comm_backfill_once() -> None:
    """v44 (ek hi baar): purani commission (ledger se) har dost ke hisaab se referrals.comm_old_p me likho.
    $set hai — dobara chale to bhi double nahi hota. Saath me pehle se cancel hue refers ke dost = ref_void
    (unse commission band)."""
    if await config.find_one({"_id": "mig_comm44", "done": True}):
        return
    cut = BOOT_AT
    try:
        pipe = [
            {"$match": {"type": "commission", "at": {"$lt": cut}, "ref": {"$regex": "^cm:"}}},
            {"$project": {"uid": 1, "amount_p": 1, "src": {"$substrCP": ["$ref", 3, 200]}}},
            {"$lookup": {"from": ledger.name, "localField": "src", "foreignField": "_id", "as": "s"}},
            {"$unwind": "$s"},
            {"$group": {"_id": {"r": "$uid", "f": "$s.uid"}, "p": {"$sum": "$amount_p"}}},
        ]
        n = 0
        cur = await ledger.aggregate(pipe, allowDiskUse=True)
        async for g in cur:
            k = g["_id"]
            if k.get("f") is None:
                continue
            await referrals.update_one({"_id": k["f"], "ref": k["r"]}, {"$set": {"comm_old_p": int(g["p"] or 0)}})
            n += 1
        voids = [d["_id"] async for d in referrals.find({"status": "cancelled", "cancel_reason": "same_phone"}, {"_id": 1})]
        for i in range(0, len(voids), 500):
            await users.update_many({"_id": {"$in": voids[i:i + 500]}}, {"$set": {"ref_void": True}})
        await config.update_one({"_id": "mig_comm44"}, {"$set": {"done": True, "at": now_utc(), "n": n, "void": len(voids)}},
                                upsert=True)
        logger.info("v44 comm backfill: %d dost, %d void", n, len(voids))
    except Exception:
        logger.exception("comm backfill")


async def unvoid_once() -> None:
    """v44.1 (ek hi baar): v44 ne har cancel / clawback wale dost par ref_void lagaya tha — commission sirf
    same-phone wale se band honi chahiye. Baaki se ref_void hatao (pehle jaisa)."""
    try:
        if await config.find_one({"_id": "mig_void441", "done": True}):
            return
        ids = [d["_id"] async for d in referrals.find(
            {"status": {"$in": ["cancelled", "clawback"]}, "cancel_reason": {"$ne": "same_phone"}}, {"_id": 1})]
        for i in range(0, len(ids), 500):
            await users.update_many({"_id": {"$in": ids[i:i + 500]}}, {"$unset": {"ref_void": ""}})
        # v44 me "dost ke phone par purana account" (phone_old) wale refer cancel hue the — naye rule me wo ginte hain: wapas pending
        back = await referrals.update_many({"status": "cancelled", "cancel_reason": "phone_old"},
                                           {"$set": {"status": "pending", "mature_at": now_utc() + timedelta(days=max(REF_MATURE_DAYS, 0)),
                                                     "qualified_at": now_utc()},
                                            "$unset": {"cancel_reason": "", "cancelled_at": "", "old_name": ""}})
        await config.update_one({"_id": "mig_void441"}, {"$set": {"done": True, "at": now_utc(), "n": len(ids),
                                                                   "back": back.modified_count}}, upsert=True)
    except Exception:
        logger.exception("unvoid")


async def notify_min_reached(uid: int, bal: int) -> None:
    await deliver(
        uid,
        lambda cid: bot.send_message(
            cid,
            f"🎉 <b>Balance {pts(bal)} ho gaya!</b>\nAb aap app me redeem kar sakte ho 🎁",
            reply_markup=kb([btn("🎁 " + sc("redeem"), "w:start")]),
        ),
    )


async def ledger_recent(uid: int, n: int = 20) -> list:
    return [d async for d in ledger.find({"uid": uid}).sort("at", -1).limit(n)]


async def ledger_sum(uid: int) -> int:
    cur = await ledger.aggregate([{"$match": {"uid": uid}}, {"$group": {"_id": None, "t": {"$sum": "$amount_p"}}}])
    rows = [d async for d in cur]
    return int(rows[0]["t"]) if rows else 0


async def ledger_opening_once() -> int:
    """v4 se pehle ke balance ke liye ek 'opening' entry (sirf ek baar)."""
    if await config.find_one({"_id": "ledger_opening"}):
        return 0
    n = 0
    async for u in users.find({"balance_p": {"$gt": 0}}, {"balance_p": 1}):
        bal = int(u.get("balance_p", 0))
        try:
            await ledger.insert_one({
                "_id": f"opening:{u['_id']}", "uid": u["_id"], "amount_p": bal, "type": "opening", "ref": None,
                "note": "v4 se pehle ka balance", "by": None, "at": now_utc(), "balance_after": bal,
            })
            n += 1
        except DuplicateKeyError:
            pass
    await config.update_one({"_id": "ledger_opening"}, {"$set": {"at": now_utc(), "n": n}}, upsert=True)
    logger.info("Ledger opening entries: %s", n)
    return n


def ledger_line(e: dict) -> str:
    amt = int(e.get("amount_p", 0))
    sign = "➕" if amt > 0 else "➖"
    label = LEDGER_LABEL.get(e.get("type"), e.get("type") or "")
    note = f" · {esc(e['note'])}" if e.get("note") and e.get("type") in ("admin_adjust", "clawback") else ""
    at = e.get("at")
    when = at.astimezone(IST).strftime("%d %b") if at else ""
    return f"{sign} <b>{rs(abs(amt))}</b> · {esc(label)}{note} · {when}"


_paid_cache = {"t": -1e9, "v": (0, 0)}


async def paid_stats() -> tuple:
    """(total paid paise, payments count) — 60 sec cache."""
    if time.monotonic() - _paid_cache["t"] < 60:
        return _paid_cache["v"]
    cur = await withdrawals.aggregate([
        {"$match": {"status": {"$in": ["paid", "confirmed"]}}},
        {"$group": {"_id": None, "p": {"$sum": "$amount_p"}, "n": {"$sum": 1}}},
    ])
    rows = [d async for d in cur]
    v = (int(rows[0]["p"]), int(rows[0]["n"])) if rows else (0, 0)
    _paid_cache.update(t=time.monotonic(), v=v)
    return v


# ======================================================================
#  v4: REFER  (verify + channel join -> PENDING, REF_MATURE_DAYS baad PAKKA)
# ======================================================================
async def credit_referral(uid: int) -> None:
    """Dost verify + channel join kar chuka: refer 'pending' me jata hai (paisa abhi nahi)."""
    doc = await users.find_one_and_update(
        {"_id": uid, "ref_by": {"$ne": None}, "ref_credited": {"$ne": True}},
        {"$set": {"ref_credited": True}},
    )
    if not doc:
        return
    ref = doc["ref_by"]
    now = now_utc()
    await referrals.update_one(
        {"_id": uid},
        {
            "$set": {
                "ref": ref, "friend": uid, "name": doc.get("name"), "status": "pending",
                "qualified_at": now, "mature_at": now + timedelta(days=REF_MATURE_DAYS),
            },
            "$setOnInsert": {"created_at": doc.get("ref_at") or now},
        },
        upsert=True,
    )
    spawn(_ref_goal(ref))          # v34: 1 dost bulao = aaj ke saare kaam pure
    if REF_MATURE_DAYS <= 0:       # intezaar nahi — turant pakka
        spawn(settle_referral(uid))
    # ek saath bahut refers = fraud flag + admin alert
    recent = await referrals.count_documents(
        {"ref": ref, "qualified_at": {"$gte": now - timedelta(minutes=REF_BURST_WINDOW_MIN)}}
    )
    if recent >= REF_BURST_COUNT:
        ru0 = await users.find_one_and_update({"_id": ref}, {"$set": {"ref_flag": True}}) or {}
        spawn(alert_admin(
            f"refburst:{ref}",
            f"⚠️ <b>Referral burst</b>: {mention(ref, ru0.get('name'))} (<code>{ref}</code>) ke "
            f"{REF_BURST_WINDOW_MIN} min me {recent} referrals!\n"
            f"Paisa roka gaya hai. Check: <code>/refs {ref}</code>",
            cooldown=1800,
        ))
    ru = await users.find_one({"_id": ref}, {"banned": 1})
    if ru and not ru.get("banned") and REF_MATURE_DAYS > 0:      # 0 din = turant pakka, alag "pakka" message jata hai
        days = f"{REF_MATURE_DAYS:g}"
        await deliver(
            ref,
            lambda cid: bot.send_message(
                cid,
                f"👋 <b>{esc(disp_name(doc.get('name'), 28))}</b> aapke invite se aaya aur verify ho gaya!\n\n"
                f"⏳ <b>{days} din</b> baad aapke <b>{REF_REWARD_PAISE:,} pts</b> pakke ho jayenge.",
                reply_markup=kb([btn("👥 " + sc("mere dost"), "friends")]),
            ),
        )
    if REF_MATURE_DAYS <= 0:
        await settle_referral(uid)


async def settle_referral(friend: int, force: bool = False) -> str:
    """pending -> credited / cancelled / held / retry. Returns status text."""
    now = now_utc()
    r = await referrals.find_one_and_update(
        {"_id": friend, "status": "pending"}, {"$set": {"status": "settling", "settle_at": now}}
    )
    if not r:
        return "none"
    ref = r["ref"]

    async def back(status: str, **extra) -> None:
        await referrals.update_one({"_id": friend}, {"$set": {"status": status, **extra}})

    ru = await users.find_one({"_id": ref}, {"banned": 1, "ref_flag": 1, "name": 1})
    fu = await users.find_one({"_id": friend}, {"banned": 1, "name": 1}) or {}
    if not ru or ru.get("banned"):
        await back("cancelled", cancel_reason="referrer_banned", cancelled_at=now)
        return "cancelled"
    if fu.get("banned"):
        await back("cancelled", cancel_reason="friend_banned", cancelled_at=now)
        return "cancelled"
    if not force and not r.get("ok_admin"):
        why, old_name = await ref_phone_block(ref, friend)      # v44: apna hi phone / dost ke phone par purana account
        if why:
            await back("pending")
            await cancel_ref_phone(friend, ref, why, old_name)
            return "cancelled"
        sp = await same_phone(ref, friend)
        if sp == "fp_ip":          # same phone model + same network = shak -> admin dekhe
            await back("held", held_at=now, hold_reason="same_phone_net")
            spawn(alert_admin(
                f"refheld2:{ref}",
                f"⚠️ {mention(ref, ru.get('name'))} (<code>{ref}</code>) aur dost <code>{friend}</code> ek jaise phone + "
                f"same internet se hain. Refer <b>roka</b> hai.\nAsli lage to chhodo: <code>/refs {ref}</code>",
                cooldown=3600))
            return "held"
    if ru.get("ref_flag") and not force:
        await back("held", held_at=now)
        spawn(alert_admin(
            f"refheld:{ref}",
            f"⚠️ {mention(ref, ru.get('name'))} (<code>{ref}</code>) ka refer paisa <b>roka</b> hai (fraud flag).\n"
            f"Check karein: <code>/refs {ref}</code>",
            cooldown=3600,
        ))
        return "held"
    if REFERRAL_REQUIRE_JOIN:
        m = await is_member(TASK_CHANNEL_ID, friend)
        if m is False:
            await back("cancelled", cancel_reason="left", cancelled_at=now)
            spawn(notify_ref_cancelled(ref, r.get("name")))
            return "cancelled"
        if m is None:
            await back("pending", mature_at=now + timedelta(hours=1))
            return "retry"
    wk = week_key()
    await ensure_week_index(wk)
    counts = {"ref_count": 1, "ref_cycle_count": 1, f"wkc.{wk}": 1}
    if REF_REWARD_PAISE > 0:
        res = await wallet_apply(
            ref, REF_REWARD_PAISE, "refer", ref=f"f{friend}", note=disp_name(r.get("name"), 20),
            extra_inc=counts, extra_set={f"wkt.{wk}": now},
        )
        if not res["ok"]:
            if res["reason"] == "dup":
                await back("credited", credited_at=now, reward_p=REF_REWARD_PAISE, wk=wk)
                return "credited"
            await back("pending", mature_at=now + timedelta(hours=1))
            return "retry"
        ru2 = res["user"]
    else:
        ru2 = await users.find_one_and_update(
            {"_id": ref}, {"$inc": counts, "$set": {f"wkt.{wk}": now}}, return_document=ReturnDocument.AFTER
        )
        res = {"balance_p": int((ru2 or {}).get("balance_p", 0))}
    await back("credited", credited_at=now, reward_p=REF_REWARD_PAISE, wk=wk)
    cnt, cycle = int(ru2.get("ref_cycle_count", 1)), int(ru2.get("ref_cycle", 1))
    card = await grant_card(ref, "refer", cycle, cnt)
    if card:
        spawn(notify_card_earned(ref, card))
    if cnt >= max(t for t, _ in REWARD_CFG["refer"]):  # cycle poora -> fresh start
        await users.update_one({"_id": ref}, {"$set": {"ref_cycle_count": 0, "ref_cycle": cycle + 1}})
    await add_tickets(ref, REFERRAL_TICKETS)
    got_spin = await grant_spins(ref, SPIN_PER_REFER, f"refer:{friend}", "refer")
    site_invalidate(ref)
    if REF_FRIEND_BONUS_P > 0:     # naye dost ko bhi inaam
        fb = await wallet_apply(friend, REF_FRIEND_BONUS_P, "ref_bonus", ref=f"fb{friend}", note="Dost ke code ka bonus",
                                earned_delta=REF_FRIEND_BONUS_P)
        if fb.get("ok"):
            spawn(deliver(friend, lambda cid: bot.send_message(
                cid, f"🎉 Aapne dost ka code use kiya — <b>+{REF_FRIEND_BONUS_P} pts</b> bonus aapke wallet me!")))
    await deliver(
        ref,
        lambda cid: bot.send_message(
            cid,
            f"✅ <b>{esc(disp_name(r.get('name'), 28))}</b> ka refer <b>pakka</b> ho gaya!\n\n"
            f"💰 <b>+{REF_REWARD_PAISE:,} pts</b> balance me add\n"
            f"♾ Ab is dost ke points ka <b>{REF_COMMISSION_PCT}%</b> aapko hamesha milega\n"
            f"🎟 <b>+{REFERRAL_TICKETS} giveaway entry</b> bhi mili\n"
            + (f"🎡 <b>+{SPIN_PER_REFER} spin</b> bhi mili!\n" if got_spin else "")
            + f"💼 Balance: <b>{int(res.get('balance_p', 0)):,} pts</b>",
            reply_markup=kb([btn("👥 " + sc("aur dost bulao"), "refer")], *([spin_btn_row()] if got_spin else [])),
        ),
    )
    return "credited"


async def notify_ref_joined(ref: int, friend: int, friend_name) -> None:
    """Dost ne invite se account banaya — referrer ko batao kya baaki hai (tabhi wo dost ko yaad dilayega)."""
    if not ref or ref == friend:
        return
    await deliver(
        ref,
        lambda cid: bot.send_message(
            cid,
            f"👋 <b>{esc(disp_name(friend_name, 28))}</b> aapke invite se juda!\n\n"
            f"Jab wo <b>{REF_RULE_TEXT}</b> karega, refer pakka — aapko <b>{REF_REWARD_PAISE:,} pts</b> "
            f"aur use <b>+{REF_FRIEND_BONUS_P} pts</b>. Use yaad dila do 🙂",
            reply_markup=kb([btn("👥 " + sc("mere dost"), "friends")]),
        ),
    )


async def notify_ref_cancelled(ref: int, friend_name) -> None:
    await deliver(
        ref,
        lambda cid: bot.send_message(
            cid,
            f"ℹ️ <b>{esc(disp_name(friend_name, 28))}</b> ne channel chhod diya, isliye ye refer cancel ho gaya.\n"
            "Aapke balance se kuch nahi kata 🙂",
        ),
    )


async def ref_phone_block(ref: int, friend: int) -> tuple:
    """v44.1: (wajah, ''). Refer sirf tab rukta hai jab dost ka account referrer ke HI phone par ho ('same_phone').
    Doosre phone wala dost hamesha normal ginta hai (Asad, 21 Dec) — chahe referrer khud kisi phone ka doosra account ho."""
    if await same_phone(ref, friend) == "dev":
        return "same_phone", ""
    fu = await users.find_one({"_id": friend}, {"dup_of": 1}) or {}
    if fu.get("dup_of") and int(fu["dup_of"]) == ref:
        return "same_phone", ""
    return "", ""


async def cancel_ref_phone(friend: int, ref: int, why: str, old_name: str = "") -> None:
    """v44: same phone wala refer turant cancel — referrer ko dost ka naam + wajah, admin ko alert. Paisa nahi."""
    now = now_utc()
    fu = await users.find_one_and_update({"_id": friend}, {"$set": {"ref_credited": True, "ref_void": True}}) or {}
    r = await referrals.find_one({"_id": friend}, {"status": 1})
    if r and r.get("status") in ("credited", "cancelled", "clawback"):
        return       # paisa pehle hi mil chuka (admin /refs se clawback kar sakta hai) ya pehle hi cancel
    await referrals.update_one(
        {"_id": friend},
        {"$set": {"ref": ref, "friend": friend, "name": fu.get("name"), "status": "cancelled", "cancel_reason": why,
                  "cancelled_at": now, "old_name": (old_name or "")[:40]},
         "$setOnInsert": {"created_at": fu.get("ref_at") or now}},
        upsert=True,
    )
    invalidate_user(friend)
    site_invalidate(ref)
    if why == "same_phone":
        await users.update_one({"_id": ref}, {"$inc": {"self_ref_n": 1}})
        txt = (f"ℹ️ <b>{esc(disp_name(fu.get('name'), 28))}</b> wala account <b>aapke hi phone</b> par bana hai, "
               "isliye ye refer gina nahi gaya — koi points / commission nahi milega.\n\n"
               "📱 Ek phone = ek account. Asli dost bulao 🙂")
    else:
        txt = (f"ℹ️ <b>{esc(disp_name(fu.get('name'), 28))}</b> ke phone par pehle se ek ASB account hai"
               + (f" (<b>{esc(disp_name(old_name, 24))}</b>)" if old_name else "") +
               ", isliye ye naya dost nahi mana gaya — refer gina nahi gaya, koi points / commission nahi milega.\n\n"
               "📱 Ek phone = ek account. Naye, asli dost bulao 🙂")
    spawn(deliver(ref, lambda cid: bot.send_message(cid, txt, reply_markup=kb([btn("👥 " + sc("mere dost"), "friends")]))))
    ru = await users.find_one({"_id": ref}, {"name": 1}) or {}
    spawn(alert_admin(f"phref:{ref}:{friend}",
                      f"🚫 <b>Ek phone, do account</b> ({'referrer ka hi phone' if why == 'same_phone' else 'dost ke phone par purana account'}): "
                      f"{mention(ref, ru.get('name'))} (<code>{ref}</code>) → dost <code>{friend}</code>. Refer cancel kiya.",
                      cooldown=3600))


async def on_phone_dup(uid: int, main_uid: int, main_name: str) -> None:
    """v44 (site_app hook): is account ke phone par pehle se purana account mila. User ko saaf batao,
    admin ko bhi; agar ye kisi ke invite se aaya tha aur refer abhi pakka nahi hua -> cancel."""
    u = await users.find_one({"_id": uid}, {"name": 1, "ref_by": 1, "ref_void": 1, "dup_warned": 1}) or {}
    if not u.get("dup_warned"):
        await users.update_one({"_id": uid}, {"$set": {"dup_warned": now_utc()}})
        spawn(deliver(uid, lambda cid: bot.send_message(
            cid,
            "👋 <b>Ek chhoti jaankari</b>\n\n"
            f"Is phone par pehle se ek ASB account hai: <b>{esc(disp_name(main_name, 28))}</b>.\n\n"
            "✅ Aap kamaate raho — doosre phone wale dost bulao, har dost par points + commission milega.\n"
            "❌ Bas isi phone ke accounts ek doosre ko refer karein to uska inaam nahi milta.\n\n"
            f"Galti lage (jaise ghar ka phone sab chalate ho) to {esc(SUPPORT_USERNAME)} ko batao 🙂")))
        spawn(alert_admin(f"phdup:{uid}",
                          f"📱 <b>Ek phone par doosra account</b>: {mention(uid, u.get('name'))} (<code>{uid}</code>) — "
                          f"pehla account {mention(main_uid, main_name)} (<code>{main_uid}</code>).",
                          cooldown=86400))
    ref = u.get("ref_by")
    if ref and not u.get("ref_void"):
        r = await referrals.find_one({"_id": uid}, {"status": 1}) or {}
        if r.get("status") not in ("credited", "cancelled", "clawback") \
                and (int(ref) == int(main_uid) or await same_phone(int(ref), uid) == "dev"):   # sirf referrer ka hi phone
            await cancel_ref_phone(uid, int(ref), "same_phone", main_name)


_REF_SEEN: dict = {}      # v48.2: (ref, uid, kind) -> waqt — ek hi baat baar-baar na jaaye


def _ref_seen(key, hours: float = 6.0) -> bool:
    now = time.time()
    if len(_REF_SEEN) > 5000:
        for k in [k for k, v in _REF_SEEN.items() if now - v > hours * 3600]:
            _REF_SEEN.pop(k, None)
    if now - _REF_SEEN.get(key, 0) < hours * 3600:
        return True
    _REF_SEEN[key] = now
    return False


def _tg_name(uid: int, name, n: int = 24) -> str:
    """v48.3: naam par tap = us user ki Telegram profile khule."""
    return f'<a href="tg://user?id={int(uid)}"><b>{esc(disp_name(name, n))}</b></a>'


def _refer_app_url() -> str:
    return f"{WEBSITE_URL}{'&' if '?' in WEBSITE_URL else '?'}tab=refer"


def _ref_card_kb():
    return kb([btn("📱 " + sc("poori detail app me"), web_app=_refer_app_url(), style="primary")],
              [btn("👥 " + sc("mere dost"), "friends")])


@tx
async def note_same_ref(ref: int, uid: int, tell_user: bool = True) -> None:
    """v48.2 (Asad): aapka hi dost phir se aapka invite link khole — aapko uski ab tak ki kamai + aapki commission
    dikhao, aur dost ko bhi batao ki wo pehle se aapka hi dost hai.
    v48.3: banner wala card, naam par tap = profile; @tx = BOT_SILENT me bhi DOOSRE user tak jaye (pehle sirf admin tak jaata tha)."""
    if not ref or ref == uid or _ref_seen((ref, uid, "same")):
        return
    u = await users.find_one({"_id": uid}, {"name": 1, "joined_at": 1, "ref_at": 1, "ref_by": 1,
                                            "ref_credited": 1, "earned_p": 1}) or {}
    if not u or u.get("ref_by") != ref:
        return
    ru = await users.find_one({"_id": ref}, {"name": 1})
    if not ru:
        return
    r = {}
    try:
        r = await referrals.find_one({"_id": uid, "ref": ref}, {"status": 1, "comm_p": 1, "comm_old_p": 1}) or {}
    except Exception:
        logger.exception("same ref row")
    comm = int(r.get("comm_p") or 0) + int(r.get("comm_old_p") or 0)
    st = r.get("status") or ("credited" if u.get("ref_credited") else "pending")
    lab = {"credited": "✅ Pakka (points mil chuke)", "cancelled": "❌ Gina nahi gaya",
           "clawback": "❌ Wapas liya gaya"}.get(st, "⏳ Adhoora (dost ke kaam baaki)")
    since = u.get("ref_at") or u.get("joined_at")
    when = since.astimezone(IST).strftime("%d %b %Y") if isinstance(since, datetime) else "—"
    card = (f"🤝 <b>AAPKA DOST WAPAS AAYA</b>\n\n"
            f"👤 {_tg_name(uid, u.get('name'), 28)}\n"
            f"<i>ne phir se aapka invite link khola — ye pehle se aapke hi dost hain</i>\n\n"
            f"<blockquote>📅 Dost bane: <b>{when}</b>\n"
            f"💰 Unki kamai ab tak: <b>{rs(u.get('earned_p'))}</b>\n"
            f"🤝 Aapki commission ab tak: <b>{rs(comm)}</b>\n"
            f"📌 Refer: <b>{lab}</b></blockquote>\n\n"
            f"<i>Dost jitna kamaye, uska {REF_COMMISSION_PCT}% aapko milta rahega 💸</i>")
    spawn(deliver(ref, lambda cid: _send_post(cid, "post_refer", card, _ref_card_kb())))
    if tell_user:
        spawn(deliver(uid, lambda cid: bot.send_message(
            cid,
            f"✅ <b>Aap pehle se ASB par ho</b>\n\n"
            f"<blockquote>Aap pehle se {_tg_name(ref, ru.get('name'))} ke hi dost ho — sab pehle jaisa chalta rahega 🙂</blockquote>")))


@tx
async def note_old_user(ref: int, uid: int, why: str = "old_user", tell_user: bool = False) -> None:
    """v44: pehle se ASB user ne kisi ka refer link / code dabaya — refer nahi ginta. Referrer ko EK baar
    us user ke naam ke saath batao (aur Mini App me 'Mere dost' list me bhi dikhe)."""
    if not ref or ref == uid:
        return
    u = await users.find_one({"_id": uid}, {"name": 1, "joined_at": 1, "ref_by": 1}) or {}
    if not u or u.get("ref_by") == ref:          # pehle se aapka hi dost hai — kuch naya nahi
        return
    ru = await users.find_one({"_id": ref}, {"name": 1})
    if not ru:
        return
    if tell_user and not _ref_seen((ref, uid, "old_u")):      # v48.2 (Asad): link kholne wale ko bhi batao
        j = u.get("joined_at")
        jw = f" ({j.astimezone(IST).strftime('%d %b %Y')} se)" if isinstance(j, datetime) else ""
        rn = _tg_name(ref, ru.get("name"))
        spawn(deliver(uid, lambda cid: bot.send_message(
            cid,
            f"ℹ️ <b>Aap pehle se ASB par ho</b>{jw}\n\n"
            f"<blockquote>Isliye {rn} ke invite link se naya refer nahi ginta — refer sirf naye dost ka hota hai."
            + ("\nAap pehle se kisi aur dost ke invite se jude ho." if why == "other_ref" else "")
            + "</blockquote>\n"
            f"{rn} ko bhi ye jaankari bhej di gayi hai. Aapka account aur points pehle jaise hain 🙂")))
    try:
        await ref_notes.insert_one({"_id": f"{ref}:{uid}", "ref": ref, "uid": uid, "name": (u.get("name") or "")[:40],
                                    "since": u.get("joined_at"), "why": why, "at": now_utc()})
    except DuplicateKeyError:
        return
    site_invalidate(ref)
    since = u.get("joined_at")
    when = since.astimezone(IST).strftime("%d %b %Y") if isinstance(since, datetime) else "—"
    extra = "Pehle se kisi aur dost ke invite se juda hai" if why == "other_ref" else "Kisi invite se nahi juda"
    card = (f"ℹ️ <b>PEHLE SE ASB USER</b>\n\n"
            f"👤 {_tg_name(uid, u.get('name'), 28)}\n"
            f"<i>ne aapka invite link khola, par ye pehle se ASB par hain</i>\n\n"
            f"<blockquote>📅 ASB par: <b>{when}</b> se\n"
            f"🔗 {extra}\n"
            f"📌 Refer: <b>❌ Nahi gina</b></blockquote>\n\n"
            "<i>Points sirf naye dost par milte hain — naye dost bulao 🙂</i>")
    spawn(deliver(ref, lambda cid: _send_post(cid, "post_refer", card, _ref_card_kb())))


async def maybe_credit_referral(uid: int) -> str:
    """Referral tabhi gina jata hai jab dost verify kare AUR task channel join kare."""
    u = await get_user_cached(uid)
    if not u or not u.get("ref_by") or u.get("ref_credited"):
        return "none"
    fresh = await users.find_one({"_id": uid}, {"ref_by": 1, "ref_credited": 1, "verified": 1})
    if not fresh or not fresh.get("ref_by") or fresh.get("ref_credited") or not fresh.get("verified"):
        invalidate_user(uid)
        return "none"
    if REF_TASKS_NEEDED > 0:      # v14.3: dost koi bhi REF_TASKS_NEEDED kaam kare — giveaway entry, task, ya alag-alag din ka Daily Check-in
        du = await users.find_one({"_id": uid}, {"entry_n": 1, "task_n": 1, "game_s": 1, "dbn": 1}) or {}
        done_t = max(int(du.get("task_n") or 0),
                     await ad_done.count_documents({"uid": uid}, limit=REF_TASKS_NEEDED))
        acts = min(int(du.get("entry_n") or 0), REF_TASKS_NEEDED) + done_t + int(du.get("dbn") or 0)
        if acts < REF_TASKS_NEEDED:      # (pehle giveaway entry zaroori thi — giveaway band ho to refer hamesha atak jaata tha)
            return "need_tasks"
        if REF_GAME_SEC and int(site_ctx.get("games_n") or 0) > 0 and int(du.get("game_s") or 0) < REF_GAME_SEC:
            return "need_game"            # 🎮 dost 5 min game bhi khele (games chal rahe hon tabhi)
    if not await google_ok(uid):   # fake email wale account se refer nahi — Google se juda ho
        return "need_google"
    why, old_name = await ref_phone_block(int(fresh["ref_by"]), uid)      # v44: ek phone = ek account
    if why:
        await cancel_ref_phone(uid, int(fresh["ref_by"]), why, old_name)
        return "same_phone"
    if REFERRAL_REQUIRE_JOIN and await is_member(TASK_CHANNEL_ID, uid) is False:
        return "need_join"
    await credit_referral(uid)
    invalidate_user(uid)
    spawn(utsav.on_ref(int(fresh["ref_by"]), uid))      # v0: event chal raha ho to referrer ki event kamai me bonus
    return "credited"


@router.chat_member(F.chat.id == TASK_CHANNEL_ID)
async def on_channel_member(ev: ChatMemberUpdated):
    """Dost channel chhode to pending refer turant cancel."""
    if not REFERRAL_REQUIRE_JOIN:      # ab refer channel par depend nahi karta
        return
    if ev.new_chat_member.status not in ("left", "kicked"):
        return
    uid = ev.new_chat_member.user.id
    r = await referrals.find_one_and_update(
        {"_id": uid, "status": {"$in": ["pending", "held"]}},
        {"$set": {"status": "cancelled", "cancel_reason": "left", "cancelled_at": now_utc()}},
    )
    if r:
        spawn(notify_ref_cancelled(r["ref"], r.get("name")))


async def referral_watch_once() -> dict:
    now = now_utc()
    out = {"settled": 0, "nudged": 0}
    # atka hua 'settling' wapas pending
    await referrals.update_many(
        {"status": "settling", "settle_at": {"$lte": now - timedelta(minutes=10)}}, {"$set": {"status": "pending"}}
    )
    due = [d["_id"] async for d in referrals.find({"status": "pending", "mature_at": {"$lte": now}}).limit(40)]
    for fid in due:
        if await settle_referral(fid) == "credited":
            out["settled"] += 1
    # v14: jo dost pehle "game khelo" par atke the (ya koi aur shart baad me poori hui) — unhe dobara check karo
    stuck = users.find({"ref_by": {"$ne": None}, "ref_credited": {"$ne": True}, "verified": True,
                        "$and": [{"$or": [{"entry_n": {"$gte": 1}}, {"task_n": {"$gte": 1}}, {"dbn": {"$gte": 1}}]}],
                        "banned": {"$ne": True}, "$or": [{"ref_chk": {"$exists": False}}, {"ref_chk": {"$lte": now - timedelta(hours=6)}}]},
                       {"_id": 1}).limit(25)
    for d in [x async for x in stuck]:
        await users.update_one({"_id": d["_id"]}, {"$set": {"ref_chk": now}})
        try:
            if await maybe_credit_referral(int(d["_id"])) == "credited":
                out["rechk"] = out.get("rechk", 0) + 1
        except Exception:
            logger.exception("ref recheck")
    # adhoora dost ko ek baar yaad dilana
    cutoff = now - timedelta(hours=REF_NUDGE_HOURS)
    cur = users.find(
        {"ref_by": {"$ne": None}, "ref_credited": {"$ne": True}, "ref_nudged": {"$ne": True},
         "ref_at": {"$lte": cutoff}, "banned": {"$ne": True}, "junk": {"$ne": True}},
        {"verified": 1},
    ).limit(30)
    for u in [d async for d in cur]:
        got = await users.find_one_and_update({"_id": u["_id"], "ref_nudged": {"$ne": True}}, {"$set": {"ref_nudged": True}})
        if not got:
            continue
        todo = "🛡 <b>Verify</b> karo (1 tap)" if not got.get("verified") else "📢 <b>Channel join</b> karo"
        spawn(deliver(
            u["_id"],
            lambda cid, todo=todo: bot.send_message(
                cid,
                "👋 Aapne dost ka invite code lagaya tha, bas ek kaam baaki hai:\n\n"
                f"{todo}\n\nPhir aapke dost ka refer pending me chala jayega 🙏",
                reply_markup=kb([btn("🔑 " + sc("shuru karo"), "enter_code")], [btn("📢 " + sc("join channel"), url=TASK_CHANNEL_LINK)]),
            ),
        ))
        out["nudged"] += 1
    return out


async def referral_watch_loop() -> None:
    while True:
        await asyncio.sleep(300)
        try:
            await referral_watch_once()
        except Exception:
            logger.exception("referral_watch_loop")


# ======================================================================
#  USER HANDLERS
# ======================================================================
WELCOME_IMG_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "brand", "welcome.jpg")
_welcome_fid: dict = {}      # ek baar upload, phir Telegram ka file_id (har /start par dobara upload nahi)
WELCOME_ANIM_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "brand", "welcome.mp4")
WELCOME_ANIM: dict = {"off": False, "fid": "", "sz": 0}     # v110: /start par 3D sikka animation (tools/welcome/make.py se bani)
_wa_lock = asyncio.Lock()


async def send_welcome_anim(m: Message, text: str, markup) -> bool:
    """v110: /start par chhoti animation (4 sec, bina awaaz, loop) — caption aur buttons wahi. Ek baar upload, phir file_id.
    Na chale (ya admin ne /welcomeanim off kiya) to False — purani photo wali raah chalti hai."""
    if WELCOME_ANIM.get("off") or not os.path.isfile(WELCOME_ANIM_FILE):
        return False
    try:
        sz = os.path.getsize(WELCOME_ANIM_FILE)
    except OSError:
        return False
    for _try in range(2):
        fid = WELCOME_ANIM.get("fid") if WELCOME_ANIM.get("sz") == sz else ""
        if fid:
            try:
                await m.answer_animation(fid, caption=text, reply_markup=markup)
                return True
            except TelegramAPIError as e:
                if "file" not in str(e).lower():
                    logger.warning("Welcome animation nahi gayi (%s) — photo try", e)
                    return False
                WELCOME_ANIM["fid"] = ""          # purana file_id bekaar — file se dobara
        async with _wa_lock:
            if WELCOME_ANIM.get("fid") and WELCOME_ANIM.get("sz") == sz:
                continue                          # doosre /start ne abhi upload kar diya — wahi file_id
            try:
                sent = await m.answer_animation(FSInputFile(WELCOME_ANIM_FILE, filename="asb_welcome.mp4"), caption=text,
                                                reply_markup=markup, width=960, height=540, duration=4)
            except TelegramAPIError as e:
                logger.warning("Welcome animation upload nahi hui (%s) — photo try", e)
                return False
            nf = ""
            for att in ("animation", "video", "document"):
                o = getattr(sent, att, None)
                if o is not None and getattr(o, "file_id", None):
                    nf = o.file_id
                    break
            if nf:
                WELCOME_ANIM.update(fid=nf, sz=sz)
                try:
                    await config.update_one({"_id": "welcome_anim"}, {"$set": {"fid": nf, "sz": sz}}, upsert=True)
                except Exception:
                    pass
            return True
    return False


async def welcome_photo_src() -> str:
    """Admin ki welcome image. /link se bani photo ka link (.../m/<id>) ek web page hai, photo nahi —
    Telegram use photo nahi maanta tha (isi liye /start par photo nahi aati thi). Ab us link ki asli photo (file_id) bhejte hain."""
    img = (LINKS.get("welcome_image") or "").strip()
    mm = re.search(r"/m/([A-Za-z0-9_\-]{4,40})(?:/raw)?/?(?:[?#].*)?$", img)
    if mm and media_col is not None:
        try:
            d = await media_col.find_one({"_id": mm.group(1)}, {"file_id": 1, "kind": 1})
        except Exception:
            d = None
        if d and d.get("file_id") and d.get("kind") == "photo":
            return d["file_id"]
    return img


async def send_photo_or_text(m: Message, text: str, markup) -> None:
    """v110: pehle 3D animation; na chale to admin ki welcome image, phir apni default image, sab na chalein to sirf text."""
    if await send_welcome_anim(m, text, markup):
        return
    img = await welcome_photo_src()
    if img:
        try:
            await m.answer_photo(img, caption=text, reply_markup=markup)
            return
        except TelegramAPIError as e:
            logger.warning("Welcome image nahi gayi (%s) — default image try", e)
    if os.path.isfile(WELCOME_IMG_FILE):
        try:
            sent = await m.answer_photo(_welcome_fid.get("id") or FSInputFile(WELCOME_IMG_FILE), caption=text, reply_markup=markup)
            if sent and sent.photo:
                _welcome_fid["id"] = sent.photo[-1].file_id
            return
        except TelegramAPIError as e:
            _welcome_fid.pop("id", None)
            logger.warning("Default welcome image nahi gayi (%s) — text bhej raha hu", e)
    await m.answer(text, reply_markup=markup)


def silent_start_view(u) -> tuple:
    """v110: /start ka chhota message + buttons — English default, Hindi Telegram (ya /language) par Hinglish."""
    en = _uen(u)
    name = esc(((u.first_name if u else "") or ("Friend" if en else "Dost"))[:30])
    if en:
        text = (f"👋 <b>Hi {name}!</b> Welcome to ASB Rewards 🎉\n\n"
                "🎁 Daily bonus · ⚡ 8 PM drop · 🏆 Giveaway\n"
                "💸 Points → UPI / Google Play <i>(100 pts = ₹1)</i>\n"
                + ("💎 Today's Treasure: 3 small tasks = extra reward\n" if QUEST_CFG["on"] else "")
                + "\n👇 Everything is in the Mini App")
    else:
        text = (f"👋 <b>Salaam {name}!</b> ASB Rewards me swagat 🎉\n\n"      # v88: chhota aur saaf (Asad)
                "🎁 Roz bonus · ⚡ 8 PM drop · 🏆 Giveaway\n"
                "💸 Points → UPI / Google Play <i>(100 pts = ₹1)</i>\n"
                + ("💎 Aaj ka Khazana: 3 chhote kaam = extra inaam\n" if QUEST_CFG["on"] else "")
                + "\n👇 Sab kuch Mini App me")
    base = WEBSITE_URL.rstrip("/")
    ub = utsav.brief()           # v0: tyohaar event chal raha ho to ek line + button
    if ub:
        text += (f"\n\n{ub['emoji']} <b>{esc(ub['title'])}</b> is live — daily gift 🎁" if en
                 else f"\n\n{ub['emoji']} <b>{esc(ub['title'])}</b> chal raha hai — roz tohfa 🎁")
    # v29: "Games khelo" aur "ASB Games app" dono ek hi jagah (app download) le jaate the — ab ek button, aur Khazana ka seedha button
    markup = kb([btn("🚀 Open Mini App" if en else "🚀 Mini App kholo", web_app=WEBSITE_URL, style="success")],
                *([[btn(f"{ub['emoji']} " + ("Open event" if en else "Event kholo"), web_app=f"{base}/?go=utsav")]] if ub else []),
                [btn("💎 Today's Treasure" if en else "💎 Aaj ka Khazana", web_app=f"{base}/?go=khazana"), btn("🏆 Giveaway", web_app=f"{base}/?go=giveaway")],
                [btn("✅ Payment proof", url=PAYPROOF_LINK or f"{base}/proofs"), btn("🌐 Website", url=f"{base}/")],
                [btn("🔤 Hinglish me dekho" if en else "🔤 Switch to English", f"lg:{'hi' if en else 'en'}")])
    return text, markup


async def start_silent(m: Message) -> None:
    """v12: /start — photo (admin ki /link wali) + chhota saaf message + Mini App button. v110: 3D animation + bhasha button."""
    text, markup = silent_start_view(m.from_user)
    await send_photo_or_text(m, text, markup)


async def send_welcome(m: Message, name: str, markup, c: Optional[dict] = None) -> None:
    """Welcome message: v110 pehle 3D animation, phir admin ki image (/links) ya apni default welcome image; kuch na chale to sirf text."""
    text = welcome_text(name, c, en=_uen(m.from_user) if m and m.from_user else True)
    if await send_welcome_anim(m, text, markup):
        return
    img = await welcome_photo_src()
    if img:
        try:
            await m.answer_photo(img, caption=text, reply_markup=markup)
            return
        except TelegramAPIError as e:
            logger.warning("Welcome image nahi gayi (%s) — default image try", e)
    if os.path.isfile(WELCOME_IMG_FILE):
        try:
            sent = await m.answer_photo(_welcome_fid.get("id") or FSInputFile(WELCOME_IMG_FILE), caption=text, reply_markup=markup)
            if sent and sent.photo:
                _welcome_fid["id"] = sent.photo[-1].file_id
            return
        except TelegramAPIError as e:
            _welcome_fid.pop("id", None)
            logger.warning("Default welcome image nahi gayi (%s) — text bhej raha hu", e)
    await m.answer(text, reply_markup=markup)


@router.message(Command("language", "lang", "bhasha"))
async def cmd_language(m: Message):
    """v110: bot ki bhasha khud chuno — English (default) ya Hinglish."""
    en = _uen(m.from_user)
    await m.answer("🌐 <b>Choose language</b>" if en else "🌐 <b>Bhasha chuno</b>",
                   reply_markup=kb([btn("🇬🇧 English", "lg:en"), btn("🇮🇳 Hinglish", "lg:hi")]))


@router.callback_query(F.data.in_({"lg:en", "lg:hi"}))
async def cb_language(cb: CallbackQuery):
    en, uid = cb.data == "lg:en", cb.from_user.id
    _ULANG_PIN[uid] = en
    _ULANG[uid] = en
    try:
        await users.update_one({"_id": uid}, {"$set": {"lang": "en" if en else "hi"}})
    except Exception as e:
        logger.warning("lang save nahi hua: %s", e)
    await cb.answer("✅ English" if en else "✅ Hinglish")
    text, markup = silent_start_view(cb.from_user)
    try:
        if cb.message and (cb.message.photo or cb.message.animation or cb.message.video or cb.message.document):
            await cb.message.edit_caption(caption=text, reply_markup=markup)
        elif cb.message:
            await cb.message.edit_text(text, reply_markup=markup)
    except TelegramAPIError:
        try:
            await bot.send_message(uid, text, reply_markup=markup)
        except TelegramAPIError:
            pass


@router.message(Command("welcomeanim"))
async def cmd_welcomeanim(m: Message, command: CommandObject):
    """v110 (admin): /start ki 3D animation — /welcomeanim off = purani photo, /welcomeanim on = animation."""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip().lower()
    if arg in ("on", "off"):
        WELCOME_ANIM["off"] = arg == "off"
        await config.update_one({"_id": "welcome_anim"}, {"$set": {"off": WELCOME_ANIM["off"]}}, upsert=True)
    await m.answer("🎬 /start animation: <b>" + ("OFF (photo)" if WELCOME_ANIM["off"] else "ON") + "</b>\n"
                   "<code>/welcomeanim off</code> · <code>/welcomeanim on</code>")


@router.message(Command("dlink"))
async def cmd_dlink(m: Message, command: CommandObject):
    """App download link set karo: /dlink https://...  (hatane ke liye /dlink off)."""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    if not arg:
        cur = LINKS.get("download") or ""
        await m.answer(
            "📲 <b>App Download Link</b>\n\n"
            + (f"Abhi: {esc(cur)}" if cur else "Abhi set nahi hai — Mini App me <b>Coming soon</b> dikh raha hai.")
            + "\n\nSet karo: <code>/dlink https://aapka-link</code>\nHatao: <code>/dlink off</code>"
        )
        return
    if arg.lower() in ("off", "clear", "none", "hata"):
        url = ""
    elif re.match(r"^https?://\S{4,290}$", arg):
        url = arg
    else:
        await m.answer("⚠️ Sahi link bhejein, jaise: <code>/dlink https://example.com/app.apk</code>")
        return
    LINKS["download"] = url
    await config.replace_one({"_id": "dlink"}, {"_id": "dlink", "url": url}, upsert=True)
    live_state["v"] += 1
    await m.answer("✅ Download link set ho gaya — Mini App aur channel posts me dikhega." if url else "✅ Download link hata diya — Mini App me ab 'Coming soon' dikhega.")


async def tg_login_confirm(m: Message, token: str) -> None:
    """v49: App ke 'Telegram se login' ka link — pehle user se pakka karo. (Koi aur apna login link bhej kar
    aapse Start dabwa le to uske phone par AAPKA account khul jata tha.)"""
    if not re.fullmatch(r"[A-Za-z0-9_\-]{10,40}", token or ""):
        await m.answer("⚠️ Ye login link sahi nahi hai. App me dobara <b>Telegram se Login</b> dabayein.")
        return
    await m.answer(
        "🔐 <b>Kya aap abhi khud ASB Rewards app / website me login kar rahe ho?</b>\n\n"
        "Haan dabate hi us app me <b>aapka account</b> khul jayega.\n"
        "⚠️ Agar ye link kisi aur ne bheja hai to <b>Nahi</b> dabao — warna wo aapka account (points, withdraw) le lega.",
        reply_markup=kb([btn("✅ Haan, main hi login kar raha hoon", f"lgok:{token}")], [btn("❌ Nahi", "lgno")]))


@router.callback_query(F.data == "lgno")
async def cb_login_no(cb: CallbackQuery):
    _ALLOW_CID.set(cb.from_user.id)
    await cb.answer("Theek hai, login nahi hua")
    try:
        await cb.message.edit_text("👍 Login nahi kiya. Aapka account safe hai.")
    except TelegramAPIError:
        pass


@router.callback_query(F.data.startswith("lgok:"))
async def cb_login_ok(cb: CallbackQuery):
    _ALLOW_CID.set(cb.from_user.id)
    await cb.answer()
    m = cb.message
    token = (cb.data or "")[5:]
    d = None
    if tg_logins is not None and re.fullmatch(r"[A-Za-z0-9_\-]{10,40}", token or ""):
        d = await tg_logins.find_one_and_update(
            {"_id": token, "uid": None, "exp": {"$gt": now_utc()}},
            {"$set": {"uid": cb.from_user.id, "at": now_utc()}},
        )
    try:
        if d:
            await users.update_one({"_id": cb.from_user.id}, {"$set": {"verified": True}})
            invalidate_user(cb.from_user.id)
            await m.edit_text("✅ <b>Login ho gaya!</b>\n\nAb ASB Rewards app par wapas jao — wo apne aap khul jayegi. 📲")
        else:
            await m.edit_text("⚠️ Ye login link expire ho gaya. App me dobara <b>Telegram se Login</b> dabayein.")
    except TelegramAPIError:
        pass


async def start_ref_link(u: User, args: str, is_new: bool) -> None:
    """/start ref_<id>: naya user = refer link save; purana user = referrer ko batao. (v47: DB band ho to baad me bhi chalta hai)"""
    if not args.startswith("ref_"):
        return
    uid = u.id
    try:
        ref = int(args[4:])
    except ValueError:
        ref = 0
    if not ref or ref == uid:
        return
    if is_new:
        if await users.find_one({"_id": ref}, {"_id": 1}):
            await users.update_one({"_id": uid}, {"$set": {"ref_by": ref, "ref_at": now_utc(), "ref_via": "link"}})
            invalidate_user(uid)
            spawn(check_ref_fraud(ref))
            spawn(notify_ref_joined(ref, uid, u.first_name))
    else:       # v44: pehle se user hai — referrer ko naam ke saath batao
        ou = await users.find_one({"_id": uid}, {"ref_by": 1}) or {}
        if ou.get("ref_by") == ref:     # v48.2: pehle se isi referrer ka dost — dono ko batao + referrer ko kamai / commission
            spawn(note_same_ref(ref, uid))
        else:                           # v48.2: link kholne wale user ko bhi batao
            spawn(note_old_user(ref, uid, "other_ref" if ou.get("ref_by") else "old_user", tell_user=True))


@router.message(CommandStart())
async def cmd_start(m: Message, command: CommandObject):
    uid = m.from_user.id
    is_new = await touch_user(m.from_user, force=True)
    await clear_state(uid)

    args = (command.args or "").strip()
    if args.startswith("login_"):
        _ALLOW_CID.set(uid)
        await tg_login_confirm(m, args[6:])
        return
    if args.startswith("fr_"):          # v110: 🎁 Free Recharge page se — entry Telegram se judi, ab Khadaan
        _ALLOW_CID.set(uid)
        await fr_start(m, args[3:])
        return
    await start_ref_link(m.from_user, args, is_new)
    if not is_new:
        spawn(ag_bot_later(uid, m.from_user.language_code))     # v90: thodi der baad AdsGram ka ek ad (4 ghante me ek)

    if args.startswith("p_"):           # v12: creator post ka link
        _ALLOW_CID.set(uid)
        await post_start(m, args[2:])
        return
    if BOT_SILENT:      # v11/v12: Mini App-only — photo + chhota message + Mini App button
        _ALLOW_CID.set(uid)
        await start_silent(m)
        return
    if args == "video":
        await cmd_video(m)
        return
    _uen(m.from_user)
    c = await menu_ctx(uid)
    if is_new:          # naya user: photo + poora swagat
        await send_welcome(m, m.from_user.first_name, await user_menu(uid, c), c)
    else:               # purana user: seedha menu (points / spins / streak ke saath)
        await m.answer(menu_text(m.from_user.first_name, c, en=_uen(m.from_user)), reply_markup=await user_menu(uid, c))
    if args == "squad":
        await _screen(m, cb_g_squad, "g:squad")
    elif args.startswith("sq_"):        # dost ka squad invite link
        await squad_invite_msg(m, args[3:])
    if args == "report":
        await start_report(uid)
    if args in ("drop", "app"):
        if DROP_APP_ONLY:
            await m.answer(
                "⚡ <b>Free Code Drops</b> Mini App me claim hote hain 👇",
                reply_markup=kb([btn("📱 Mini App kholo", web_app=WEBSITE_URL)]),
            )
        else:
            await m.answer(
                "⚡ <b>Free Code Drops</b> aur baaki sab features ke liye App kholein 👇",
                reply_markup=kb([btn("📱 Open App", web_app=WEBSITE_URL)]),
            )
    if args == "code":
        await enter_code_flow(m.from_user)


async def fr_sl_on() -> bool:
    """v110: Free Recharge ki 'zyada chance' shortlink. v111: ASB Links v76 se bina key bhi (Asad ko kuch daalna nahi)."""
    return True


# v117: ASB Links ka seedha (Koyeb) pata — domain (Cloudflare) se jawab na mile to isi par
_ASBL_FB = "https://" + bytes.fromhex("7765616b2d6d61726162656c2d617273616473616966693738342d61656133376466612e636c6f75642e6d69737472616c2e72756e").decode()


async def _asbl_post(base: str, path: str, js: dict, key: str = "") -> tuple:
    """(status, json|None, note). Redirect nahi maante — POST redirect par GET ban jaata hai aur ASB Links 'not_found' deta tha."""
    hd = {"Accept": "application/json"}
    if key:
        hd["X-API-Key"] = key
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=12)) as cs:
            async with cs.post(base + path, json=js, headers=hd, allow_redirects=False) as r:
                if 300 <= r.status < 400:
                    m = re.match(r"https?://([^/]+)", r.headers.get("Location") or "")
                    return r.status, None, "redirect→" + (m.group(1)[:40] if m else "?")
                try:
                    return r.status, await r.json(content_type=None), ""
                except Exception:
                    return r.status, None, "not_json"
    except Exception as e:
        return 0, None, type(e).__name__


async def fr_keyless(js: dict, pre: Optional[list] = None) -> Optional[dict]:
    """v111: ASB Links ka Free Recharge link (/api/public/fr). v116: key saath. v117: domain + seedha pata, redirect nahi, alert me har raaste ki wajah."""
    c = await sl2x_cfg()
    bases = []
    for b0 in ((c.get("base") or "https://up.asbrewards.online").rstrip("/"), "https://up.asbrewards.online", _ASBL_FB):
        if b0 not in bases:
            bases.append(b0)
    tried = list(pre or [])
    for base in bases:
        st, d, note = await _asbl_post(base, "/api/public/fr", js, c.get("key") or "")
        if d and d.get("ok") and re.fullmatch(r"https://[A-Za-z0-9.-]+/[A-Za-z0-9_-]{6,32}", str(d.get("short") or "")):
            return {"short": str(d["short"]), "code": str(d.get("code") or "")}
        host = "seedha" if base == _ASBL_FB else base.split("//")[-1][:30]
        tried.append(f"{host}: {st or '-'} {(d or {}).get('error') or note}" + (f" · {d.get('why')}" if d and d.get("why") else ""))
        if d and (d.get("why") == "no" or d.get("error") in ("bad", "taken")):
            break          # ASB Links ne saaf jawab diya (code hi nahi / galat) — doosre pate ka fayda nahi
    logger.warning("ASB Links fr link: %s", tried)
    spawn(alert_admin("fr_kl_fail", "⚠️ <b>Free Recharge</b> ka ASB Links link nahi bana\n<code>" + esc(" | ".join(tried))[:320] + "</code>\n"
                                    "(Dost ko seedha asbrewards.online wala link jaata hai — giveaway chalta rehta hai.)", cooldown=3600))
    return None


async def fr_share_make(code: str) -> str:
    """v111: dost ko bhejne ka link = ASB Links (captcha + ad page) → asbrewards.online/freerecharge-<code>.
    v118: pehle key wali API (ASB Links ke har version me hai) → main site ka /sl/frs_… pata (wahan se giveaway page). Na chale to /api/public/fr."""
    c = await sl2x_cfg()
    pre = []
    tok = freerecharge.share_token(code)
    if c.get("key") and tok:
        for base in (c["base"], _ASBL_FB):
            why = ""
            for dest in sl2x_dests():
                st, r, note = await _asbl_post(base, "/api/v1/shorten", {"url": f"{dest}/sl/{tok}", "title": "🎁 Free Recharge — ASB Rewards"}, c["key"])
                if r and r.get("ok") and re.fullmatch(r"https://[A-Za-z0-9.-]+/[A-Za-z0-9_-]{4,32}", str(r.get("short") or "")):
                    return str(r["short"])
                why = f"{st or '-'} {(r or {}).get('error') or note}"
                if (r or {}).get("error") != "bad_url":
                    break
            pre.append(("api/v1" if base == c["base"] else "api/v1 seedha") + ": " + why)
            if not why.startswith("0 ") and "not_found" not in why and "http_" not in why and "redirect" not in why:
                break      # ASB Links ne saaf jawab diya (jaise galat key) — doosre pate se bhi wahi milega
    elif not c.get("key"):
        pre.append("key: nahi (bot me /asblinks)")
    r = await fr_keyless({"code": code}, pre=pre)
    return (r or {}).get("short") or ""


async def fr_sl_make(sec: str) -> Optional[dict]:
    """ASB Links par apne aap shortlink — aakhri page hamari website ka /sl/<sec> (ASB Links sirf /sl/ wala main-site pata maanta hai)."""
    if not (await sl2x_cfg())["on"]:          # v111: key nahi = bina key wala raasta
        return await fr_keyless({"sec": sec})
    c = await sl2x_cfg()
    why = "no reply"
    for base in sl2x_dests():
        st, r, note = await _asbl_post(c["base"], "/api/v1/shorten", {"url": f"{base}/sl/{sec}", "title": "ASB Free Recharge"}, c["key"])
        if r and r.get("ok") and r.get("short"):
            return {"short": str(r["short"]), "code": str(r.get("code") or "")}
        why = f"{st or '-'} {(r or {}).get('error') or note}"
        if (r or {}).get("error") != "bad_url":
            break
    # v117: key wala shorten na chala → Free Recharge wala raasta (key ke saath, domain + seedha pata). Alert wahi ek jagah se.
    return await fr_keyless({"sec": sec}, pre=["api/v1: " + why])


async def fr_sl_views(code: str) -> int:
    if not (await sl2x_cfg())["on"] or str(code).startswith("fs-"):
        return -1          # v111: bina key wala link — ginti nahi milti, gupt pata + samay se jaanch
    st = await asbl_api("GET", f"/api/v1/links/{quote(code)}/stats?days=2") if code else None
    return int(((st or {}).get("stats") or {}).get("v") or 0)


async def fr_start(m: Message, code: str) -> None:
    try:
        res = await freerecharge.tg_link(code, m.from_user.id, m.from_user.full_name or "")
    except Exception:
        logger.exception("fr tg_link")
        res = "busy"
    kh_url = WEBSITE_URL.rstrip("/") + "/?tab=khadaan"
    page = WEBSITE_URL.rstrip("/") + "/freerecharge"
    if res in ("ok", "same"):
        txt = ("🎁 <b>Free Recharge se jud gaye!</b>\n\n"           # v112 (Asad): Khadaan optional — naam upar
               "⛏ <b>Khadaan</b> me khudai = +3 chance\n"
               "🎯 Mini App ke kaam = aur chance\n"
               "🏆 Top par raho = recharge")
        mk = kb([btn("⛏ Khadaan kholo", web_app=kh_url, style="success")], [btn("🎁 Recharge page par wapas", url=page)])
    elif res == "other":
        txt = "ℹ️ Aapka Telegram pehle se doosri Free Recharge entry se juda hai. Ek Telegram = ek entry."
        mk = kb([btn("⛏ Khadaan kholo", web_app=kh_url)])
    elif res == "taken":
        txt = "⚠️ Ye entry kisi aur Telegram se judi hai. Apni entry ka button apne hi phone se dabao."
        mk = kb([btn("🎁 Free Recharge page", url=page)])
    elif res == "busy":
        txt = "⏳ Server thoda busy hai. 1 minute baad page se button dobara dabao."
        mk = None
    else:
        txt = "❓ Ye entry nahi mili. Pehle Free Recharge page par register karo."
        mk = kb([btn("🎁 Free Recharge page", url=page)])
    await m.answer(txt, reply_markup=mk)


@router.message(Command("fr"))
async def cmd_fr(m: Message, command: CommandObject):
    """v110: 🎁 Free Recharge admin — /fr = ginti + top 10 · /fr winners 1 · /fr max 299 · /fr end / result 2027-01-31 · /fr links 5 · /fr on|off"""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").strip().split()
    try:
        if a and a[0].lower() in ("on", "off"):
            await freerecharge.save_cfg(on=a[0].lower() == "on")
        elif len(a) == 2 and a[0].lower() == "max" and a[1].isdigit() and 0 <= int(a[1]) <= 5000:
            await freerecharge.save_cfg(max_rs=int(a[1]))
        elif len(a) == 2 and a[0].lower() == "del":
            ok = await freerecharge.admin_del(a[1])
            await m.answer(f"{'🗑 Entry hata di' if ok else '❓ Ye code nahi mila'}: <code>{esc(a[1])}</code>")
            return
        elif len(a) == 2 and a[0].lower() == "winners" and a[1].isdigit() and 1 <= int(a[1]) <= 100:
            await freerecharge.save_cfg(winners=int(a[1]))
        elif len(a) == 2 and a[0].lower() == "links" and a[1].isdigit() and 0 <= int(a[1]) <= 50:
            await freerecharge.save_cfg(sl_day=int(a[1]))
        elif len(a) == 2 and a[0].lower() in ("end", "result") and re.fullmatch(r"20\d\d-\d\d-\d\d", a[1]):
            datetime.strptime(a[1], "%Y-%m-%d")
            await freerecharge.save_cfg(**{a[0].lower(): a[1]})
        elif a:
            await m.answer("Aise likho: /fr max 299 · /fr links 5 · /fr on · /fr off · /fr del CODE · recharge kiya: /win CODE")
            return
        await m.answer(await freerecharge.admin_text(), reply_markup=frx_home_kb())
    except ValueError:
        await m.answer("❌ Tareekh galat hai. Aise: 2027-01-31")
    except Exception:
        logger.exception("cmd_fr")
        await m.answer("⏳ Database busy — thodi der baad /fr")


# ---------------------------------------------------------------- 🏆 v0: Free Recharge — recharge kar diya (/win) + admin list (naam dabao)
def frx_home_kb() -> InlineKeyboardMarkup:
    return kb([btn("🏆 Top list — naam dabao", "frx:top")], [btn("🎉 Recharge mil gaya", "frx:wins"), btn("💬 Page ke message", "frx:msgs")],
              [btn("🌐 Page kholo", url=WEBSITE_URL.rstrip("/") + "/freerecharge")])


def _fr_when(v) -> str:
    try:
        return fmt_ist(v) if v else "—"
    except Exception:
        return "—"


async def frx_card(code: str) -> tuple:
    d = await freerecharge.admin_one(code)
    if not d or not d.get("n"):
        return "❓ Ye code nahi mila (ya form nahi bhara).", kb([btn("‹ Top list", "frx:top")])
    c = d["_id"]
    app = d.get("app") or {}
    lines = [f"👤 <b>{esc(d.get('n'))}</b> · code <code>{c}</code>",
             f"🎯 Chance: <b>{int(d.get('sc') or 0)}</b> · {'✅ entry poori' if freerecharge.entry_done(d) else '⏳ entry adhoori'}"
             + (" · 🏆 <b>recharge mil gaya</b>" if d.get("won") else ""),
             f"👥 Dost aaye {int(d.get('vis') or 0)} · register {int(d.get('regs') or 0)} · 🎯 link {int(d.get('slc') or 0)}"
             + (f" · ⛏ Khadaan ✓" if d.get("kh") else ""),
             "📱 SIM: " + esc(freerecharge.SIMS.get(d.get("sim") or "", "—")) + (f" · Telegram <code>{int(d['tg'])}</code>" if d.get("tg") else ""),
             f"🕒 {_fr_when(d.get('t'))}" + (f" · 🏆 {_fr_when(d.get('won_at'))}" if d.get("won") else "")]
    if any(app.values()):
        lines.append("📲 App: " + " · ".join(f"{k} {v}" for k, v in app.items() if v))
    lines.append("\n📱 Number: neeche <b>Number dekho</b> (log channel wala message)" if d.get("lm") else
                 f"\n📱 Number log channel me hai — wahan <code>{c}</code> search karo")
    rows = []
    if d.get("lm"):
        rows.append([btn("📱 Number dekho", f"frx:num:{c}")])
    rows.append([btn("↩️ Wapas top list me", f"frx:unwin:{c}")] if d.get("won") else [btn("✅ Recharge kar diya", f"frx:win:{c}")])
    rows += [[btn("🗑 Nakli — hatao", f"frx:delq:{c}")], [btn("‹ Top list", "frx:top"), btn("🏠 Free Recharge", "frx:home")]]
    return "\n".join(lines), kb(*rows)


async def frx_do_win(code: str) -> str:
    r = await freerecharge.win(code)
    if not r.get("ok"):
        return f"❓ Code <code>{esc(code)}</code> nahi mila (ya form nahi bhara)."
    d = r["d"]
    if r.get("already"):
        return f"ℹ️ {esc(d.get('n'))} (<code>{d['_id']}</code>) ko pehle hi recharge mil chuka hai."
    return (f"✅ <b>{esc(d.get('n'))}</b> (<code>{d['_id']}</code>) — recharge ho gaya!\n"
            "🏆 Page par naam upar <b>Recharge mil gaya</b> me, top list se hata."
            + ("\n📩 Use Telegram par bata diya — wo reply karke message bhej sakta hai." if d.get("tg") else ""))


async def fr_win_dm(d: dict) -> None:
    """Winner ko Telegram: recharge ho gaya + ek line ka message (page par upar dikhega)."""
    uid = int(d["tg"])
    await set_state(uid, "fr_msg", {"code": d["_id"]}, ttl_min=2 * 24 * 60)
    page = WEBSITE_URL.rstrip("/") + "/freerecharge"
    await deliver(uid, lambda cid: bot.send_message(
        cid, "🎉 <b>Aapka FREE recharge ho gaya!</b> ✅\n\nKaisa laga? <b>Yahin 1 line likh kar bhejo</b> — page par sabko dikhega 🙏",
        reply_markup=kb([btn("🏆 Page dekho", url=page)])))


async def fr_msg_log(rec: dict) -> None:
    text = (f"💬 <b>Free Recharge — winner ka message</b>\n👤 {esc(rec.get('n'))} · <code>{esc(rec.get('code'))}</code>\n"
            f"“{esc(rec.get('m'))}”\n\n<i>Page par sirf aakhri 3 dikhte hain — purane apne aap mit jaate hain.</i>")
    await deliver(LOG_CHANNEL_ID, lambda cid: bot.send_message(cid, text, reply_markup=kb([btn("🗑 Page se hatao", f"frx:md:{rec.get('id')}")])))


async def handle_fr_msg(m: Message, st: dict) -> None:
    txt = (m.text or "").strip()
    if not txt:
        await m.answer("✍️ Text me likho — jaise: <i>Thank you ASB, recharge aa gaya 🙏</i>")
        return
    r = await freerecharge.post_msg(txt, tg=m.from_user.id)
    if r.get("ok") or r.get("error") in ("done", "notwon", "nf"):
        await clear_state(m.from_user.id)
    if r.get("ok"):
        await m.answer("✅ Message page par lag gaya. Dhanyawaad! 🙏", reply_markup=kb([btn("🏆 Page dekho", url=WEBSITE_URL.rstrip("/") + "/freerecharge")]))
    else:
        await m.answer("⚠️ " + esc(r.get("msg") or "Abhi nahi ho paya — thodi der baad likho."))


@router.message(Command("win"))
async def cmd_win(m: Message, command: CommandObject):
    """v0 (Asad): /win CODE = us user ka Free Recharge ho gaya. Sirf /win = top list (naam dabao)."""
    if not is_admin(m.from_user.id):
        return
    code = (command.args or "").strip().split()
    try:
        if not code:
            rows = await freerecharge.admin_rows(15)
            await m.answer("🏆 <b>Top list</b> — naam dabao, code + number dikhega:" if rows else "Abhi koi poori entry nahi.",
                           reply_markup=frx_list_kb(rows))
            return
        await m.answer(await frx_do_win(code[0]), reply_markup=kb([btn("🏆 Top list", "frx:top")]))
    except Exception:
        logger.exception("cmd_win")
        await m.answer("⏳ Database busy — thodi der baad /win CODE")


def frx_list_kb(rows: list, won: bool = False) -> InlineKeyboardMarkup:
    out = []
    for i, r in enumerate(rows, 1):
        out.append([btn(f"{'🏆' if won else str(i) + '.'} {r['n']} · {r['sc']} chance" + (" · TG" if r.get("tg") else ""), f"frx:u:{r['code']}")])
    out.append([btn("‹ Free Recharge", "frx:home")])
    return kb(*out)


@router.callback_query(F.data.startswith("frx:"))
async def cb_frx(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    p = cb.data.split(":")
    act, arg = p[1], (p[2] if len(p) > 2 else "")
    try:
        if act == "md":           # log channel wale message par "Page se hatao"
            ok = await freerecharge.del_msg(arg)
            await cb.answer("🗑 Page se hata diya" if ok else "Pehle hi hat chuka", show_alert=False)
            try:
                await cb.message.edit_reply_markup(reply_markup=None)
            except Exception:
                pass
            return
        if act == "num":          # registration wala log message (number ke saath) yahin
            await cb.answer()
            d = await freerecharge.admin_one(arg)
            if not d or not d.get("lm"):
                await cb.message.answer(f"📱 Log channel me <code>{esc(arg)}</code> search karo.")
                return
            try:
                await bot.forward_message(cb.from_user.id, LOG_CHANNEL_ID, int(d["lm"]))
            except Exception:
                await cb.message.answer(f"⚠️ Message nahi aaya — log channel me <code>{esc(arg)}</code> search karo.")
            return
        await cb.answer()
        if act == "home":
            await safe_edit(cb, await freerecharge.admin_text(), frx_home_kb())
        elif act in ("top", "wins"):
            won = act == "wins"
            rows = await freerecharge.admin_rows(15 if not won else 20, won=won)
            head = ("🎉 <b>Recharge mil gaya</b> — naam dabao (galti ho to wapas)" if won else
                    "🏆 <b>Top list</b> (sirf poori entry) — naam dabao, code + number dikhega:")
            await safe_edit(cb, head if rows else ("Abhi kisi ko recharge nahi diya." if won else "Abhi koi poori entry nahi."), frx_list_kb(rows, won))
        elif act == "u":
            t, mk = await frx_card(arg)
            await safe_edit(cb, t, mk)
        elif act == "win":
            note = await frx_do_win(arg)
            t, mk = await frx_card(arg)
            await safe_edit(cb, note + "\n\n" + t, mk)
        elif act == "unwin":
            ok = await freerecharge.unwin(arg)
            t, mk = await frx_card(arg)
            await safe_edit(cb, ("↩️ Wapas top list me." if ok else "ℹ️ Pehle se top list me hai.") + "\n\n" + t, mk)
        elif act == "delq":
            await safe_edit(cb, f"🗑 <code>{esc(arg)}</code> ki entry hamesha ke liye hatani hai? (nakli / galat entry)",
                            kb([btn("🗑 Haan, hatao", f"frx:del:{arg}"), btn("‹ Nahi", f"frx:u:{arg}")]))
        elif act == "del":
            ok = await freerecharge.admin_del(arg)
            rows = await freerecharge.admin_rows(15)
            await safe_edit(cb, ("🗑 Hata di." if ok else "❓ Nahi mili.") + "\n\n🏆 <b>Top list</b> — naam dabao:", frx_list_kb(rows))
        elif act == "msgs":
            ms = (await freerecharge.wins()).get("msgs") or []
            raw = await freerecharge._msgs()
            lines = ["💬 <b>Page ke message</b> (sirf aakhri 3 — purane apne aap mit jaate hain)"]
            rows = []
            for i, mm in enumerate(raw, 1):
                lines.append(f"{i}. <b>{esc(mm.get('n'))}</b>: “{esc(mm.get('m'))}”")
                rows.append([btn(f"🗑 {i}. {mm.get('n')} ka hatao", f"frx:mdl:{mm.get('id')}")])
            if not ms:
                lines.append("Abhi koi message nahi.")
            rows.append([btn("‹ Free Recharge", "frx:home")])
            await safe_edit(cb, "\n".join(lines), kb(*rows))
        elif act == "mdl":
            await freerecharge.del_msg(arg)
            raw = await freerecharge._msgs()
            rows = [[btn(f"🗑 {i}. {mm.get('n')} ka hatao", f"frx:mdl:{mm.get('id')}")] for i, mm in enumerate(raw, 1)] + [[btn("‹ Free Recharge", "frx:home")]]
            await safe_edit(cb, "🗑 Hata diya.\n\n" + ("\n".join(f"{i}. <b>{esc(mm.get('n'))}</b>: “{esc(mm.get('m'))}”" for i, mm in enumerate(raw, 1)) or "Ab koi message nahi."), kb(*rows))
    except Exception:
        logger.exception("cb_frx")
        try:
            await cb.message.answer("⏳ Database busy — thodi der baad dobara dabao.")
        except Exception:
            pass


@router.message(Command("cancel"))
async def cmd_cancel(m: Message):
    await clear_state(m.from_user.id)
    await m.answer("❌ Cancel ho gaya. Menu ke liye /start dabayein.")


# ---------------------------------------------------------------- menu commands (/daily, /refer ...)
class _CmdMsg:
    """Button wali screen ko command se chalane ke liye: purana message edit karne ki jagah naya bhejta hai."""

    def __init__(self, m: Message):
        self._m = m
        self.chat = m.chat
        self.message_id = m.message_id

    async def edit_text(self, text, reply_markup=None, **kw):
        return await self._m.answer(text, reply_markup=reply_markup)

    async def edit_reply_markup(self, *a, **kw):
        return None

    async def answer(self, text, **kw):
        return await self._m.answer(text, **kw)


class _CmdCb:
    """Nakli CallbackQuery — cb_daily / cb_refer jaise handlers command se bhi chal jaate hain."""

    def __init__(self, m: Message, data: str):
        self.from_user = m.from_user
        self.data = data
        self.id = "cmd"
        self.message = _CmdMsg(m)

    async def answer(self, text=None, show_alert=False, **kw):
        if text and show_alert:
            await self.message.answer(text)


async def _screen(m: Message, handler, data: str) -> None:
    await clear_state(m.from_user.id)
    await handler(_CmdCb(m, data))


@router.message(Command("app"))
async def cmd_app(m: Message):
    await clear_state(m.from_user.id)
    await touch_user(m.from_user)
    await m.answer(
        "📱 <b>ASB Rewards Mini App</b>\n\n"
        "Daily bonus, wheel, tasks, free code drops aur redeem — sab Telegram ke andar 👇",
        reply_markup=kb(
            [btn("▶️ " + sc("mini app kholo"), web_app=WEBSITE_URL)],
            [btn("🎮 " + sc("asb games app"), url=games_page_url())],
        ),
    )


@router.message(Command("daily"))
async def cmd_daily(m: Message):
    await _screen(m, cb_daily, "daily")


@router.message(Command("code"))
async def cmd_code(m: Message):
    await clear_state(m.from_user.id)
    await enter_code_flow(m.from_user)


@router.message(Command("refer"))
async def cmd_refer(m: Message):
    await _screen(m, cb_refer, "refer")


@router.message(Command("wallet"))
async def cmd_wallet(m: Message):
    await _screen(m, cb_earn, "earn")


@router.message(Command("top"))
async def cmd_top(m: Message):
    await _screen(m, cb_top, "top")


@router.message(Command("drop"))
async def cmd_drop(m: Message):
    """v73: seedha Mini App ke Drops page par (Free Drop claim)."""
    await touch_user(m.from_user)
    await m.answer("🎁 <b>Free Drop</b>\nLive drop khud claim karo — ek click 👇",
                   reply_markup=kb([btn("🎁 " + sc("free drop kholo"), web_app=_tab_url("drops"))]))


@router.message(Command("entries"))
async def cmd_entries(m: Message):
    """v73: Meri Entries — Active / Results / My Wins."""
    await touch_user(m.from_user)
    await m.answer("🎟 <b>Meri Entries</b>\nSab entry, result aur jeet ek jagah 👇",
                   reply_markup=kb([btn("🎟 " + sc("meri entries"), web_app=_tab_url("myentries"))]))


def _tab_url(tab: str) -> str:
    u = WEBSITE_URL or ""
    return u + ("&" if "?" in u else "?") + "tab=" + tab


@router.message(Command("winners"))
async def cmd_winners(m: Message):
    await _screen(m, cb_winners, "winners")


@router.message(Command("help"))
async def cmd_help(m: Message):
    await _screen(m, cb_help, "help")


@router.message(Command("about"))
async def cmd_about(m: Message):
    await _screen(m, cb_about, "about")


@router.message(Command("faq"))
async def cmd_faq(m: Message):
    await _screen(m, cb_faq, "faq")


@router.message(Command("squad"))
async def cmd_squad(m: Message):
    await _screen(m, cb_g_squad, "g:squad")


@router.message(Command("giveaway"))
async def cmd_giveaway(m: Message):
    await _screen(m, cb_g_gw, "g:gw")


@router.message(Command("menu"))
async def cmd_menu(m: Message):
    await _screen(m, cb_menu, "menu")


@router.message(Command("support"))
async def cmd_support(m: Message):
    await clear_state(m.from_user.id)
    await touch_user(m.from_user)
    await start_report(m.from_user.id)
    await m.answer("Ya seedha support se baat karo 👇", reply_markup=kb([btn("👤 " + sc("support"), url=SUPPORT_LINK)]))


# ---------------------------------------------------------------- bot profile (commands + description)
# Bot start hote hi ye sab apne aap Telegram par lag jata hai — BotFather me kuch karna nahi padta.
# Band karna ho (BotFather wala rakhna ho) to Koyeb env: BOT_PROFILE=0
BOT_PROFILE_ON = os.getenv("BOT_PROFILE", "1") != "0"

USER_COMMANDS = [      # v105: menu me sirf 10 kaam ke command (baaki /aaj /kamai /video /squad /entries /top /winners /faq /about /cancel chalte rehte hain)
    ("start", "🏠 Main menu"),
    ("app", "📱 ASB Rewards app kholo"),
    ("daily", "🎁 Aaj ka Daily Bonus lo"),
    ("drop", "⚡ Raat 8 baje ka Points Drop"),
    ("giveaway", "🎟 Giveaway me free entry"),
    ("code", "🔑 Giveaway ka secret code daalo"),
    ("refer", "👥 Dost bulao, points pao"),
    ("wallet", "💳 Mere points aur redeem"),
    ("help", "❓ Madad, rules aur sawaal"),
    ("support", "🆘 Dikkat? Hume batao"),
    ("language", "🌐 Bhasha: English / Hinglish"),
]
STAFF_COMMANDS = [
    ("dash", "👑 Dashboard — aaj ke numbers"),
    ("balance", "👑 User ka balance: /balance ID"),
    ("adjust", "👑 Balance badlo: /adjust ID +10 wajah"),
    ("refs", "👑 User ke refer: /refs ID"),
    ("dupok", "👑 Doosra-account nishaan hatao: /dupok ID"),
    ("errors", "👑 Bot ki aakhri galtiyan"),
    ("explore", "👑 Explore tool task: inaam, limit, ad slot"),
]
OWNER_COMMANDS = [
    ("admin", "👑 Admin panel"),
    ("win", "👑 Free Recharge: recharge kar diya — /win CODE (sirf /win = top list)"),
    ("khadaan", "👑 Khadaan haal / rate badlo"),
    ("user", "👑 User dekho: /user ID"),
    ("wdunlock", "👑 Ek-phone withdraw rok hatao (free): /wdunlock ID"),
    ("givespin", "👑 Spin do: /givespin ID 5"),
    ("ban", "👑 Ban: /ban ID"),
    ("unban", "👑 Unban: /unban ID"),
    ("deleteuser", "👑 User data delete: /deleteuser ID"),
    ("boost", "👑 Bonus Points Hour: /boost 2 3 ya /boost off"),
    ("ads", "👑 Ads (Monetag): /ads"),
    ("autopost", "👑 Channel auto-post on/off"),
    ("updatemsg", "👑 Update message sabko bhejo"),
    ("funnel", "👑 Funnel report"),
    ("link", "👑 Photo/video ka app link banao"),
    ("dlink", "👑 App download link set karo"),
    ("khazana", "👑 Aaj ka Khazana set karo"),
    ("reelmake", "👑 Aaj ki reel video apne aap banao"),
    ("video3d", "👑 3D reel — app ka koi bhi feature / apna prompt"),
    ("factvideo", "👑 Fact video — topic / YouTube link se 3D facts"),
    ("screenreel", "👑 Screen reel — har line ek app ki screen me"),
    ("asblinks", "👑 ASB Links API key — spin x2 double"),
    ("junkdb", "👑 Kachra DB — purane bot ka DB jodo / haal"),
    ("proof", "👑 Payment proof bhejo — haal ke paid withdraw"),
]
BOT_DESCRIPTION = (                       # v105: ek saaf vaada + bharosa + madad ka pata (max 512)
    "🎁 ASB Rewards — roz chhote kaam karo, points jodo, UPI ya Google Play code me redeem karo.\n\n"
    "✅ Daily Bonus + Bonus Wheel\n"
    "⚡ Har raat 8 baje Points Drop\n"
    "🎟 Free Giveaway · 🎮 Games\n"
    "👥 Dost bulao — points pao\n\n"
    "🔒 100% free — OTP, PIN ya paise kabhi nahi maangte.\n"
    "100 pts = ₹1 · winners ka proof channel par · 18+\n"
    "Google / Telegram iske sponsor nahi.\n"
    "🆘 Madad: " + SUPPORT_USERNAME + "\n\n"
    "👇 START dabao"
)
BOT_SHORT_DESCRIPTION = "Roz Daily Bonus, 8 PM Points Drop, Giveaway aur Games. Points ko UPI / Google Play code me redeem karo. 100% free ✅"
BOT_DESCRIPTION = de_spin(BOT_DESCRIPTION)      # v15: "spin" ki jagah "Bonus"
# v108: 🌐 English default (sabke liye), Hindi wale Telegram par upar wala Hinglish (language_code="hi")
USER_COMMANDS_EN = [
    ("start", "🏠 Main menu"),
    ("app", "📱 Open ASB Rewards app"),
    ("daily", "🎁 Claim today's Daily Bonus"),
    ("drop", "⚡ 8 PM Points Drop"),
    ("giveaway", "🎟 Free giveaway entry"),
    ("code", "🔑 Enter the giveaway code"),
    ("refer", "👥 Invite friends, get points"),
    ("wallet", "💳 My points & redeem"),
    ("help", "❓ Help, rules & FAQ"),
    ("support", "🆘 Problem? Tell us"),
    ("language", "🌐 Language: English / Hinglish"),
]
BOT_DESCRIPTION_EN = de_spin(
    "🎁 ASB Rewards — do small daily tasks, collect points, redeem to UPI or Google Play codes.\n\n"
    "✅ Daily Bonus + Bonus Wheel\n"
    "⚡ Points Drop every night at 8 PM\n"
    "⛏ Khadaan · 🎟 Free Giveaway · 🎮 Games\n"
    "👥 Invite friends — get points\n\n"
    "🔒 100% free — we never ask for OTP, PIN or money.\n"
    "100 pts = ₹1 · winner proofs on our channel · 18+\n"
    "Google / Telegram are not sponsors.\n"
    "🆘 Help: " + SUPPORT_USERNAME + "\n\n"
    "👇 Tap START")
BOT_SHORT_DESCRIPTION_EN = "Daily Bonus, 8 PM Points Drop, Khadaan, Giveaways & Games. Redeem to UPI / Google Play. 100% free ✅"


async def setup_bot_profile() -> dict:
    """Commands (user / staff / owner alag), description aur about Telegram par set karo.
    Pehle check karta hai — jo pehle se same hai use dobara set nahi karta (Telegram limit bachti hai)."""
    done = {"cmds": 0, "desc": False, "short": False, "name": False}
    if not BOT_PROFILE_ON:
        return done

    def _cmds(pairs):
        return [BotCommand(command=c, description=de_spin(d)) for c, d in pairs]

    async def _set(pairs, scope, lc=None) -> None:
        try:
            cur = await bot.get_my_commands(scope=scope, language_code=lc)
            if [(c.command, c.description) for c in (cur or [])] == [(c, de_spin(d)) for c, d in pairs]:
                return
            await bot.set_my_commands(_cmds(pairs), scope=scope, language_code=lc)
            done["cmds"] += 1
        except TelegramAPIError as e:   # admin ne kabhi bot se baat nahi ki ho to "chat not found" — chhod do
            logger.warning("Commands set nahi hue (%s): %s", getattr(scope, "type", "?"), e)

    await _set(USER_COMMANDS_EN, BotCommandScopeAllPrivateChats())            # v108: default English
    await _set(USER_COMMANDS, BotCommandScopeAllPrivateChats(), "hi")         # Hindi Telegram par Hinglish
    for sid in sorted(STAFF):
        extra = STAFF_COMMANDS + (OWNER_COMMANDS if sid == ADMIN_ID else [])
        await _set(USER_COMMANDS + extra, BotCommandScopeChat(chat_id=sid))
    try:
        for lc, desc, short in ((None, BOT_DESCRIPTION_EN, BOT_SHORT_DESCRIPTION_EN), ("hi", BOT_DESCRIPTION, BOT_SHORT_DESCRIPTION)):
            cur = await bot.get_my_description(language_code=lc)
            if (getattr(cur, "description", "") or "") != desc:
                await bot.set_my_description(description=desc, language_code=lc)
                done["desc"] = True
            cur = await bot.get_my_short_description(language_code=lc)
            if (getattr(cur, "short_description", "") or "") != short:
                await bot.set_my_short_description(short_description=short, language_code=lc)
                done["short"] = True
    except TelegramAPIError as e:
        logger.warning("Bot description set nahi hua: %s", e)
    try:                                   # dikhne wala naam (username @ASBFreeCodesBot same rehta hai)
        cur = await bot.get_my_name()
        if BOT_DISPLAY_NAME and (getattr(cur, "name", "") or "") != BOT_DISPLAY_NAME:
            await bot.set_my_name(name=BOT_DISPLAY_NAME)
            done["name"] = True
    except Exception as e:                 # purana Telegram API / limit — bot chalta rahe
        logger.warning("Bot name set nahi hua: %s", e)
    try:     # v106: Asad ka chuna hua naya bot logo — file badle tabhi dobara upload (Bot API setMyProfilePhoto)
        lp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "brand", "bot_logo.jpg")
        if os.path.isfile(lp):
            with open(lp, "rb") as fh:
                hh = hashlib.sha1(fh.read()).hexdigest()[:16]
            if ((await config.find_one({"_id": "bot_photo"})) or {}).get("h") != hh:
                from aiogram.methods import SetMyProfilePhoto
                from aiogram.types import FSInputFile, InputProfilePhotoStatic
                await bot(SetMyProfilePhoto(photo=InputProfilePhotoStatic(photo=FSInputFile(lp))))
                await config.update_one({"_id": "bot_photo"}, {"$set": {"h": hh, "at": now_utc()}}, upsert=True)
                done["photo"] = True
    except ImportError:
        logger.warning("aiogram purana hai — bot ki photo BotFather se lagani padegi")
    except Exception as e:
        logger.warning("Bot photo set nahi hui: %s", e)
    return done


@router.callback_query(F.data == "more")
async def cb_more(cb: CallbackQuery):
    await cb.answer()
    await safe_edit(cb, "➕ <b>More options</b>\n\nTop players, rules, about / proof, group and support 👇" if _uen(cb.from_user)
                    else "➕ <b>Aur options</b>\n\nTop players, rules, about / proof, group aur support yahan hain 👇", more_kb())


@router.callback_query(F.data == "menu")
async def cb_menu(cb: CallbackQuery):
    await cb.answer()
    _uen(cb.from_user)
    c = await menu_ctx(cb.from_user.id)
    await safe_edit(cb, menu_text(cb.from_user.first_name, c, en=_uen(cb.from_user)), await user_menu(cb.from_user.id, c))


GUIDE_TEXT = (
    "📖 <b>Guide — sab kuch 1 minute me</b>\n\n"
    "Jis cheez ka guide chahiye, uska button dabao 👇\n\n"
    "<blockquote>"
    "🎟 <b>Giveaway</b> — code kahan milega, entry kaise\n"
    "🎬 <b>Video Program</b> — kaisi video, kitne points\n"
    "👥 <b>Squad Chest</b> — dosto ke saath roz chest\n"
    "🤝 <b>Dost bulao</b> — invite bonus kaise milta hai\n"
    "🎮 <b>ASB Games</b> — troll games app"
    "</blockquote>\n"
    "🔒 <i>Hum kabhi OTP, password, UPI PIN ya paise nahi maangte. Koi maange to report karo.</i>"
)
GUIDE_TEXT_EN = (
    "📖 <b>Guide — everything in 1 minute</b>\n\n"
    "Tap what you want to learn 👇\n\n"
    "<blockquote>"
    "🎟 <b>Giveaway</b> — where the code is, how to enter\n"
    "🎬 <b>Video Program</b> — what videos, how many points\n"
    "👥 <b>Squad Chest</b> — daily chest with friends\n"
    "🤝 <b>Invite friends</b> — how the invite bonus works\n"
    "🎮 <b>ASB Games</b> — troll games app"
    "</blockquote>\n"
    "🔒 <i>We never ask for OTP, password, UPI PIN or money. If someone does, report them.</i>"
)


@router.callback_query(F.data == "help")
async def cb_help(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    en = _uen(cb.from_user)
    await safe_edit(
        cb,
        GUIDE_TEXT_EN if en else GUIDE_TEXT,
        kb(
            [btn("🎟 " + sc("giveaway"), "g:gw"), btn("🎬 " + sc("video program"), "g:video")],
            [btn("👥 " + sc("squad chest"), "g:squad"), btn("🤝 " + sc("invite friends" if en else "dost bulao"), "refer")],
            [btn("🎮 " + sc("asb games"), "g:app"), btn("💡 " + sc("all rules (detail)" if en else "sab rules (detail)"), "g:full")],
            *entry_video_row(),
            *drop_video_row(),
            *bot_video_row(),
            [btn("📋 " + sc("rules & faq"), "faq"), btn("🆘 " + sc("report a problem" if en else "problem batao"), "report")],
            [btn("👤 " + sc("support"), url=SUPPORT_LINK)],
            [btn("⬅️ " + sc("menu"), "menu")],
        ),
    )


@router.callback_query(F.data == "g:full")
async def cb_g_full(cb: CallbackQuery):
    await cb.answer()
    await safe_edit(cb, help_text(_uen(cb.from_user)), kb([btn("📋 " + sc("rules & faq"), "faq")], [btn("⬅️ " + sc("guide"), "help"), btn("🏠 " + sc("menu"), "menu")]))


# ---------------------------------------------------------------- v22 guide screens (button ke andar button)
def _back_row(to: str = "menu") -> list:
    return [btn("⬅️ " + sc("back"), to), btn("🏠 " + sc("menu"), "menu")] if to != "menu" else [btn("⬅️ " + sc("menu"), "menu")]


@router.callback_query(F.data == "g:gw")
async def cb_g_gw(cb: CallbackQuery):
    """Giveaway screen: live hai to kaise entry karein + code ke links; entry ho chuki to status; band hai to kab aayega."""
    await cb.answer()
    uid = cb.from_user.id
    await touch_user(cb.from_user)
    gw = await get_giveaway()
    live = bool(gw and gw.get("code") and not gw.get("closing") and not entries_closed(gw))
    if not live:
        if gw and gw.get("closing"):
            head = "🏆 <b>Winner abhi chuna ja raha hai!</b>\nResult thodi der me channel par aayega."
        elif gw and entries_closed(gw):
            head = "⏰ <b>Is giveaway ki entries band ho gayi.</b>\nWinner jald declare hoga — channel par dekho."
        else:
            head = "⏳ <b>Abhi koi giveaway live nahi hai.</b>\nNaya giveaway aate hi channel par post aur app me notification aayega 🔔"
        text = (
            f"🎟 <b>{sc('giveaway')}</b>\n\n{head}\n\n"
            "<b>Kaise chalta hai?</b>\n"
            "<blockquote>"
            "1️⃣ Channel par giveaway post aata hai\n"
            "2️⃣ Post / video me ek <b>code</b> chhupa hota hai\n"
            "3️⃣ Code bot ya app me daalo — entry FREE\n"
            f"4️⃣ Winner random chuna jata hai (1–{MAX_WINNERS}), code app aur DM me milta hai"
            "</blockquote>\n"
            "💡 <i>Tab tak Daily Bonus lo — streak se extra 🎟 entries milti hain.</i>"
        )
        rows = [[btn("📢 " + sc("channel join karo"), url=TASK_CHANNEL_LINK, style="primary")],
                [btn("🏆 " + sc("pichhle winners (proof)"), "winners")],
                [btn("📜 " + sc("giveaway rules"), url=f"{WEBSITE_URL}/rules")],
                *entry_video_row(), _back_row()]
        await safe_edit(cb, text, kb(*rows))
        return
    e = await entries.find_one({"_id": uid}, {"tickets": 1, "entered_at": 1})
    try:
        total = await entries.estimated_document_count()
    except Exception:
        total = 0
    wl = when_line(gw)
    if e:
        tk = int(e.get("tickets") or 1)
        text = (
            f"✅ <b>{sc('aapki entry ho chuki hai')}</b>\n\n"
            f"🎟 Aapki entries: <b>{tk}</b>" + (f"   ·   👥 Kul log: <b>{total:,}</b>" if total else "") + "\n"
            + (wl + "\n" if wl else "") +
            "\n<b>Chance badhao (sab FREE):</b>\n"
            "<blockquote>"
            "🔥 Roz Daily Bonus — streak par extra 🎟\n"
            "🤝 Dost bulao — pakka dost = extra 🎟\n"
            "🎡 Bonus Wheel aur Tasks — app me"
            "</blockquote>\n"
            "🏆 <i>Result channel par aayega, winner ko code app aur DM me milega.</i>"
        )
        rows = [[btn("🎁 " + sc("daily bonus lo"), "daily"), btn("🤝 " + sc("dost bulao"), "refer")],
                [btn("📢 " + sc("channel (result yahan)"), url=TASK_CHANNEL_LINK)],
                [btn("📜 " + sc("giveaway rules"), url=f"{WEBSITE_URL}/rules")], _back_row()]
        await safe_edit(cb, text, kb(*rows))
        return
    where = code_where_text(gw)
    stat = "\n".join(x for x in (gw_pts_line(gw), wl, f"👥 <b>{total:,}</b> log entry kar chuke" if total else "") if x)
    text = (                                   # v0: chhota — code kahan + ek button
        f"🔴 <b>{sc('giveaway live')}</b> 🎁\n\n"
        + (where or "🔑 Secret <b>code</b> dhundo") + "\n\n"
        "✅ Code mile → <b>🔑 Code daalo</b> dabao → entry FREE"
        + ("\n\n" + stat if stat else "")
    )
    rows = [[btn("🔑 " + sc("code daalo — entry karo"), "enter_code", style="success")], *code_links_rows(gw), *entry_video_row(),
            [btn("📜 " + sc("rules"), url=f"{WEBSITE_URL}/rules"), btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK)], _back_row()]
    await safe_edit(cb, text, kb(*rows))


@router.callback_query(F.data == "g:video")
async def cb_g_video(cb: CallbackQuery):
    """Video program ka guide — dono tarike, kitne points, rules, aur seedhe action buttons."""
    await cb.answer()
    await touch_user(cb.from_user)
    p, cl = VIDEO_CFG["promo"], VIDEO_CFG["clip"]
    pm, cm = (p["miles"] or [("", 0)])[0], (cl["miles"] or [("", 0)])[0]
    text = (
        f"🎬 <b>{sc('video banao · points pao')}</b> 🔥\n\n"
        "Video banane ka shauk hai? Do tarike hain 👇\n\n"
        f"📱 <b>1) App ki video — apne channel par</b>\n"
        "<blockquote>"
        "ASB Rewards app ki short video / reel banao, apne YouTube / Instagram / Facebook par public daalo, link bhejo.\n"
        f"✅ Video pasand aayi: <b>+{p['approve']:,} points tak</b>\n"
        f"👀 {VIDEO_CHECK_DAYS} din me {pm[0]}: <b>+{pm[1]:,} points</b>\n"
        f"📅 {vid_limit_text('promo')}"
        "</blockquote>\n"
        f"🎮 <b>2) Free Fire edit video — hamare channel ke liye</b>\n"
        "<blockquote>"
        "Apni Free Fire clip edit karke bhejo — headshot, clutch, funny moment, montage.\n"
        f"✅ Video pasand aayi: <b>+{cl['approve']:,} points tak</b>\n"
        f"👀 Hamari post par {cm[0]}: <b>+{cm[1]:,} points</b>\n"
        f"📅 {vid_limit_text('clip')}"
        "</blockquote>\n"
        "<b>Rules:</b> video aapki apni ho · sirf copyright-free music · app video me <b>#ad</b> likho · "
        "jhootha daawa nahi (jaise 'pakka paisa').\n"
        "<i>100 points = ₹1 · points app me redeem hote hain.</i>"
    )
    await safe_edit(cb, text, kb(
        [btn("📱 " + sc("app ki video bhejo · status dekho"), web_app=f"{WEBSITE_URL.rstrip('/')}/?tab=video", style="success")],
        [btn("🎮 " + sc("free fire video bhejo"), "g:vclip", style="primary")],
        _back_row(),
    ))


class _VidMsg:
    """cmd_video(Message) ko button se chalane ke liye (user ke chat me naya message)."""

    def __init__(self, cb: CallbackQuery):
        self.from_user = cb.from_user
        self.chat = cb.message.chat if cb.message else None

    async def answer(self, text, **kw):
        return await bot.send_message(self.from_user.id, text, **kw)


@router.callback_query(F.data == "g:vclip")
async def cb_g_vclip(cb: CallbackQuery):
    await cb.answer()
    await cmd_video(_VidMsg(cb))


@router.callback_query(F.data == "g:app")
async def cb_g_app(cb: CallbackQuery):
    """v16.1: ASB Rewards ka alag Android app ab nahi hai (sab Mini App me). Ye button ab ASB Games app ke liye hai."""
    await cb.answer()
    await touch_user(cb.from_user)
    text = (
        f"🎮 <b>{sc('asb games app')}</b>\n\n"
        "TRUST NOTHING 😂 (Level 1 me 20 lambe troll floor) + Rang Milao, Ek Line, Teer Nikalo, Dabba Jodo, Bhool Bhulaiya…\n"
        "<blockquote>📶 Bina net ke chalta hai\n🆓 Bilkul free\n🏆 Weekly Contest + har 200 level par +500 pts (ASB account jodo)</blockquote>\n"
        "<b>Install:</b> Download dabao → file kholo → phone puche to <b>Allow</b> / <b>Install anyway</b>.\n"
        "<i>Points, bonus, tasks aur redeem — sab Telegram Mini App me hi hain.</i>"
    )
    await safe_edit(cb, text, kb(
        [btn("⬇️ " + sc("asb games download"), url=games_page_url(), style="success")],
        [btn("▶️ " + sc("mini app kholo"), web_app=WEBSITE_URL)],
        _back_row(),
    ))


# ---- 👥 Squad (bot me bhi: banao, code se judo, dosto ko bulao, chest kholo)
def _squad_text(v: dict) -> str:
    sq = v.get("squad")
    spins, ptsv = v.get("spins", SQUAD_SPINS), v.get("pts", SQUAD_PTS)
    gift = f"🎡 +{spins} spin" + (f" · +{ptsv} pts" if ptsv else "")
    if not sq:
        return (
            f"👥 <b>{sc('squad chest')}</b>\n\n"
            f"Apne {v.get('max', SQUAD_MAX)} dosto ka squad banao. <b>Jis din sab Daily Bonus lein, sabka chest khulta hai:</b> {gift} — har din!\n\n"
            "<b>Kaise?</b>\n"
            "<blockquote>"
            "1️⃣ <b>➕ Squad banao</b> dabao\n"
            "2️⃣ <b>📤 Dosto ko bulao</b> — link bhejo\n"
            "3️⃣ Roz sab Daily Bonus lo → 🎁 chest kholo"
            "</blockquote>\n"
            f"<i>Kam se kam {v.get('min', SQUAD_MIN)} member chahiye. Dost ke paas code ho to <b>🔑 Code se judo</b>.</i>"
        )
    lines = [f"👥 <b>{esc(sq['name'])}</b>  ·  {sq['done_n']}/{len(sq['members'])} ne aaj bonus liya", ""]
    for x in sq["members"]:
        who = "Aap" if x["me"] else esc(x["name"])
        lines.append(f"{'✅' if x['done'] else '⏳'} {who}{' 👑' if x['owner'] else ''}")
    for _ in range(v.get("max", SQUAD_MAX) - len(sq["members"])):
        lines.append("➕ <i>khaali — dost bulao</i>")
    lines += ["", f"🔑 Squad code: <code>{esc(sq['code'])}</code>", ""]
    if sq.get("opened"):
        lines.append("🎉 <b>Aaj ka chest khul gaya!</b> Kal phir sab bonus lena.")
    elif sq.get("ready"):
        lines.append(f"🎁 <b>Chest ready hai!</b> Kholo aur pao: {gift}")
    elif len(sq["members"]) < v.get("min", SQUAD_MIN):
        lines.append(f"👇 Kam se kam {v.get('min', SQUAD_MIN)} member chahiye — dost ko bulao.")
    else:
        lines.append(f"⏳ Chest tab khulega jab sab aaj Daily Bonus le lenge. Inaam: {gift}")
    return "\n".join(lines)


def _squad_share_url(code: str) -> str:
    link = f"https://t.me/{BOT_USERNAME}?start=sq_{code}"
    txt = "👥 Mere ASB Rewards squad me aao! Roz sab Daily Bonus lenge to sabko free chest 🎁"
    return "https://t.me/share/url?url=" + quote(link, safe="") + "&text=" + quote(txt, safe="")


def _squad_kb(v: dict, claimed: bool) -> InlineKeyboardMarkup:
    sq = v.get("squad")
    if not sq:
        return kb([btn("➕ " + sc("squad banao"), "sq:new", style="success")],
                  [btn("🔑 " + sc("code se judo"), "sq:join")],
                  [btn("📲 " + sc("app me squad dekho"), web_app=WEBSITE_URL)], _back_row())
    rows = []
    if sq.get("ready") and not sq.get("opened"):
        rows.append([btn("🎁 " + sc("chest kholo"), "sq:open", style="success")])
    elif not claimed:
        rows.append([btn("🎁 " + sc("pehle apna daily bonus lo"), "daily", style="success")])
    if len(sq["members"]) < v.get("max", SQUAD_MAX):
        rows.append([btn("📤 " + sc("dosto ko bulao"), url=_squad_share_url(sq["code"]), style="primary")])
    rows += [[btn("🔄 " + sc("refresh"), "g:squad"), btn("📲 " + sc("app me kholo"), web_app=WEBSITE_URL)], _back_row()]
    return kb(*rows)


async def _squad_screen(uid: int) -> tuple:
    u = await users.find_one({"_id": uid}, {"squad": 1, "last_claim": 1}) or {}
    v = await squad_view(uid, u.get("squad"))
    return _squad_text(v), _squad_kb(v, u.get("last_claim") == today_ist())


@router.callback_query(F.data == "g:squad")
async def cb_g_squad(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    text, markup = await _squad_screen(cb.from_user.id)
    await safe_edit(cb, text, markup)


@router.callback_query(F.data.in_({"sq:new", "sq:open", "sq:join"}) | F.data.startswith("sq:j:"))
async def cb_sq_act(cb: CallbackQuery):
    uid = cb.from_user.id
    await touch_user(cb.from_user)
    if not await is_verified(uid):
        await cb.answer()
        await send_captcha(uid, note="Squad ke liye pehle 1 tap verification.\n\n")
        return
    if cb.data == "sq:join":
        await cb.answer()
        await set_state(uid, "sq_join", ttl_min=10)
        await bot.send_message(uid, "🔑 <b>Dost ka squad code bhejo</b> (6 akshar, jaise <code>K7P2QX</code>)\n<i>Cancel: /cancel</i>")
        return
    if cb.data.startswith("sq:j:"):
        r = await squad_core(uid, "join", code=cb.data[5:])
    else:
        r = await squad_core(uid, "create" if cb.data == "sq:new" else "open")
    await cb.answer((r.get("msg") or r.get("error") or "OK")[:190], show_alert=not r.get("ok"))
    if r.get("ok"):
        text, markup = await _squad_screen(uid)
        await safe_edit(cb, text, markup)


async def squad_invite_msg(m: Message, code: str) -> None:
    """t.me/bot?start=sq_CODE — dost ka squad dikhao, 1 tap me judo."""
    code = re.sub(r"[^A-Z0-9]", "", (code or "").upper())[:8]
    s = await squads.find_one({"_id": code}) if code and squads is not None else None
    if not s:
        await m.answer("⚠️ Ye squad link purana ho gaya ya galat hai. Apna squad banao 👇",
                       reply_markup=kb([btn("👥 " + sc("squad banao"), "g:squad")]))
        return
    n = len(s.get("members") or [])
    await m.answer(
        f"👥 <b>{esc(s.get('name') or 'Squad')}</b> ne aapko bulaya hai! ({n}/{SQUAD_MAX})\n\n"
        f"Roz sab Daily Bonus lenge to sabka chest khulega: 🎡 +{SQUAD_SPINS} spin" + (f" · +{SQUAD_PTS} pts" if SQUAD_PTS else "") + " har din.",
        reply_markup=kb([btn("✅ " + sc("squad me judo"), f"sq:j:{code}", style="success")], [btn("👥 " + sc("squad kya hai?"), "g:squad")]),
    )


async def handle_sq_join(m: Message) -> None:
    uid = m.from_user.id
    await clear_state(uid)
    r = await squad_core(uid, "join", code=m.text or "")
    if not r.get("ok"):
        await m.answer("⚠️ " + esc(r.get("error") or "Code nahi chala"), reply_markup=kb([btn("🔑 " + sc("dobara try"), "sq:join")], _back_row()))
        return
    text, markup = await _squad_screen(uid)
    await m.answer("✅ " + esc(r.get("msg") or "Squad me aa gaye!") + "\n\n" + text, reply_markup=markup)


# ---------------------------------------------------------------- past winners (proof)
@router.callback_query(F.data == "winners")
async def cb_winners(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    docs = [d async for d in winners.find({}).sort("declared_at", -1).limit(5)]
    if not docs:
        text = (
            "🏆 <b>Pichhle Winners</b>\n\n"
            "Pehla winner jald hi yahan dikhega.\n"
            "Har winner ka proof hamesha hamare channel par post hota hai 📢"
        )
    else:
        lines = [f"🏆 <b>{sc('pichhle winners')}</b>\n"]
        for d in docs:
            allw = d.get("winners_all") or []
            if allw:
                names = ", ".join(mention(x.get("id"), x.get("name")) for x in allw)
            else:
                names = mention(d.get("winner_id"), d.get("name"))
            when = d["declared_at"].astimezone(IST).strftime("%d %b %Y") if d.get("declared_at") else ""
            line = f"🎁 <b>#{d.get('giveaway_no', '?')}</b> — {names} — {when}"
            if d.get("entries_count"):
                line += f" · 👥 {d['entries_count']}"
            if d.get("proof_url"):
                line += f' — <a href="{esc(d["proof_url"])}">Proof</a>'
            lines.append(line)
        text = "\n".join(lines)
    await safe_edit(
        cb,
        text,
        kb(
            [btn("📢 " + sc("channel par saare proof"), url=TASK_CHANNEL_LINK)],
            [btn("⬅️ " + sc("menu"), "menu")],
        ),
    )


# ---------------------------------------------------------------- verify
@router.callback_query(F.data == "verify")
async def cb_verify(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    if await is_verified(cb.from_user.id):
        await safe_edit(cb, "✅ Aap pehle se <b>verified</b> hain!", back_kb())
        return
    await send_captcha(cb.from_user.id, cb)


@router.callback_query(F.data.startswith("cap:"))
async def cb_captcha(cb: CallbackQuery):
    uid = cb.from_user.id
    st = await get_state(uid)
    if not st or st["name"] != "captcha":
        await cb.answer("⌛ Expire ho gaya — dobara Verify dabayein", show_alert=True)
        return
    try:
        picked = int(cb.data.split(":", 1)[1])
    except ValueError:
        await cb.answer()
        return
    if picked != st["data"]["answer"]:
        await cb.answer("❌ Galat jawab! Naya sawaal 👇")
        await send_captcha(uid, cb)
        return
    await cb.answer("✅ Verified!")
    await clear_state(uid)
    await touch_user(cb.from_user)
    await users.update_one({"_id": uid}, {"$set": {"verified": True, "verified_at": now_utc()}})
    invalidate_user(uid)
    res = await maybe_credit_referral(uid)
    got = await ensure_welcome(uid)
    await safe_edit(
        cb,
        "✅ <b>Verification ho gaya!</b> 🎉\n\nAb sab chalu hai: Daily Bonus, Bonus Wheel, Video Program, Squad aur Giveaway entry."
        + (f"\n\n🎁 <b>Welcome gift: {got} FREE spins mil gaye!</b> Neeche <b>🎡 Bonus Wheel</b> dabao." if got else ""),
        await user_menu(uid),
    )
    if res == "need_join":
        await bot.send_message(
            uid,
            "📢 <b>Ek kaam baaki!</b> Hamara channel join karein — tabhi aapke dost ko reward milega.",
            reply_markup=kb([btn("📢 Join Channel", url=TASK_CHANNEL_LINK)], [btn("✅ Join kar liya", "refcheck")]),
        )


# ---------------------------------------------------------------- enter code
def same_code(typed, code) -> bool:
    """Giveaway code: capital/small aur beech ke space se farak nahi padta ("spin 50" = "SPIN50")."""
    def n(x):
        return re.sub(r"\s+", "", str(x or "")).casefold()
    return bool(n(code)) and n(typed) == n(code)


async def enter_code_flow(user: User) -> None:
    uid = user.id
    await touch_user(user)
    if not TG_ENTRY["on"]:
        await bot.send_message(uid, "🎁 Giveaway entry ab <b>Mini App</b> me hoti hai 👇",
                               reply_markup=kb([btn("📱 Mini App kholo", web_app=WEBSITE_URL)]))
        return
    u = await get_user_cached(uid)
    if u and u.get("banned"):
        await bot.send_message(uid, f"🚫 Aapka account restricted hai. Support: {esc(SUPPORT_USERNAME)}")
        return
    await maybe_credit_referral(uid)  # pending referral (channel join ke baad) credit

    # 1) pehle hi code daal chuka hai?
    if await has_entered(uid):
        await bot.send_message(
            uid,
            "⚠️ <b>Aapne pehle hi code daal rakha hai!</b>\n\n"
            "Spam mat karein 🙏 — channel par wait karein, winner jald declare hoga.",
            reply_markup=channel_kb(),
        )
        return

    # 2) lock check
    remaining = await lock_remaining(uid)
    if remaining:
        await bot.send_message(
            uid,
            f"🔒 Aap abhi <b>lock</b> hain.\n⏳ <b>{fmt_td(remaining)}</b> baad dobara try karein.\n\n"
            "Pehle channel se sahi link ke through sahi code laayein.",
            reply_markup=channel_kb(),
        )
        return

    # 3) giveaway active hai?
    gw = await get_giveaway()
    if not gw:
        await bot.send_message(
            uid,
            "⏳ Abhi koi giveaway active nahi hai.\nNaye giveaway ke liye channel par bane rahein 📢",
            reply_markup=channel_kb(),
        )
        return
    if gw.get("closing"):
        await bot.send_message(
            uid,
            "🏆 Winner abhi declare ho raha hai — thodi der baad naye giveaway ka wait karein.",
            reply_markup=channel_kb(),
        )
        return

    if entries_closed(gw):
        await bot.send_message(
            uid,
            "⏰ <b>Entries band ho chuki hain</b>\n\n"
            "Winner jald hi declare hoga — result channel par post hoga 📢",
            reply_markup=channel_kb(),
        )
        return

    # 4) human verification
    if not await is_verified(uid):
        await send_captcha(uid, note="Pehle verification zaroori hai.\n\n")
        return

    # 5) required channels (sponsors + optional task channel)
    missing = await missing_channels(uid)
    if missing:
        rows = [[btn(f"➕ Join {c['title'][:30]}", url=c["link"])] for c in missing]
        rows.append([btn("✅ Maine Join Kar Liya", "enter_code")])
        names = "\n".join(f"• {esc(c['title'])}" for c in missing)
        await bot.send_message(
            uid,
            f"📢 Code dene se pehle ye channel(s) <b>join</b> karein:\n\n{names}\n\n"
            "Join karke <b>“Maine Join Kar Liya”</b> dabayein 👇",
            reply_markup=kb(*rows),
        )
        return

    await set_state(uid, "await_code", ttl_min=10)
    text = "🔑 <b>Code yahan bhejo</b> 👇"       # v0: chhota
    where = code_where_text(gw)
    if where:
        text += "\n\n" + where
    text += f"\n\n<i>{MAX_WRONG_ATTEMPTS} baar galat = {LOCK_HOURS} ghante ruko · Cancel: /cancel</i>"
    rows = code_links_rows(gw) + entry_video_row()
    await bot.send_message(uid, text, reply_markup=kb(*rows) if rows else None)


@router.callback_query(F.data == "enter_code")
async def cb_enter_code(cb: CallbackQuery):
    await cb.answer()
    await enter_code_flow(cb.from_user)


async def handle_code(m: Message) -> None:
    uid = m.from_user.id
    if not m.text:
        await m.answer("⚠️ Code <b>text</b> me bhejein.")
        return
    await clear_state(uid)

    # dobara checks (state purani ho sakti hai)
    if await has_entered(uid):
        await m.answer(
            "⚠️ <b>Aapne pehle hi code daal rakha hai!</b>\nSpam mat karein, channel par wait karein.",
            reply_markup=channel_kb(),
        )
        return
    remaining = await lock_remaining(uid)
    if remaining:
        await m.answer(
            f"🔒 Aap lock hain. <b>{fmt_td(remaining)}</b> baad try karein.",
            reply_markup=channel_kb(),
        )
        return
    gw = await get_giveaway()
    if not gw or gw.get("closing"):
        await m.answer("⏳ Abhi giveaway active nahi hai. Channel par wait karein 📢", reply_markup=channel_kb())
        return

    if entries_closed(gw):
        await m.answer("⏰ <b>Entries band ho chuki hain.</b>\nWinner jald declare hoga 📢", reply_markup=channel_kb())
        return

    typed = m.text.strip()
    if same_code(typed, gw["code"]):
        await accept_entry(m, gw)
    else:
        await wrong_code(m, gw)


async def record_entry(uid: int, name: str, username: Optional[str], gw: dict) -> Optional[dict]:
    """Entry likho (bot aur Mini App dono yahi use karte hain). None = pehle hi entry hai."""
    now = now_utc()
    try:
        await entries.insert_one({"_id": uid, "name": name, "username": username, "entered_at": now, "tickets": 1})
    except DuplicateKeyError:
        return None
    prev = await users.find_one_and_update(
        {"_id": uid}, {"$set": {"wrong_count": 0, "locked_until": None, "bonus_tickets": 0}}
    )
    bonus = int((prev or {}).get("bonus_tickets", 0))
    if bonus > 0:
        await entries.update_one({"_id": uid}, {"$inc": {"tickets": bonus}})
    tickets = 1 + bonus
    total = await entries.count_documents({})
    gw_spins, got_spin = int(gw.get("spins") or 0), False
    ca = gw.get("created_at")
    cts = int(ca.timestamp()) if hasattr(ca, "timestamp") else 0
    if gw_spins > 0:  # admin ne entry par spin set ki hai
        got_spin = await grant_spins(uid, gw_spins, f"gw:{cts}:{uid}", "giveaway")
    gw_pts, got_pts = int(gw.get("pts") or 0), 0
    if gw_pts > 0:    # v0 (Asad): entry par custom points — admin jitna likhe
        try:
            r_ = await wallet_apply(uid, gw_pts, "gw_entry", ref=f"gwp:{cts}:{uid}", note="🎟 Giveaway entry bonus", earned_delta=gw_pts)
            got_pts = gw_pts if r_.get("ok") else 0
        except Exception:
            logger.exception("gw entry pts")
    await safe_log(
        "✅ <b>New Entry Confirmed</b>\n\n"
        f"👤 Name: {esc(name)}\n"
        f"🔗 Username: {('@' + esc(username)) if username else 'N/A'}\n"
        f"🆔 ID: <code>{uid}</code>\n"
        f"🎟 Tickets: <b>{tickets}</b>\n"
        f"🔢 Entry No: <b>#{total}</b>\n"
        f"🕒 Time: {fmt_ist(now)}"
    )
    await users.update_one({"_id": uid}, {"$inc": {"entry_n": 1}})
    await goal_bump(uid)                   # v34: entry = aaj ka 1 kaam
    spawn(maybe_credit_referral(uid))      # dost ki entry gini gayi — refer qualify ho sakta hai
    site_invalidate(uid)
    return {"tickets": tickets, "total": total, "gw_spins": gw_spins, "got_spin": got_spin, "got_pts": got_pts}


async def send_entry_dm(uid: int, gw: dict, res: dict) -> None:
    """Entry pakki ka DM (bot me ho ya Mini App se — user ko same message milta hai)."""
    try:
        markup = await user_menu(uid)
        pg = int(res.get("got_pts") or 0)
        text = entry_confirmed_text(gw.get("admin_message"), res["tickets"], res["total"], gw.get("winner_at"), pg)
        if len(text) <= 4000:
            await bot.send_message(uid, text, reply_markup=markup)
        else:
            await bot.send_message(uid, entry_confirmed_text(None, res["tickets"], res["total"], gw.get("winner_at"), pg), reply_markup=markup)
            await bot.send_message(uid, gw["admin_message"])
        if res["got_spin"]:
            await bot.send_message(
                uid,
                f"🎁 <b>Bonus: +{res['gw_spins']} spin!</b> 🎡\nApp kholkar spin karo 👇",
                reply_markup=kb(spin_btn_row()),
            )
    except TelegramAPIError:
        logger.warning("entry DM nahi gaya uid=%s", uid)


async def accept_entry(m: Message, gw: dict) -> None:
    u = m.from_user
    res = await record_entry(u.id, full_name(u), u.username, gw)
    if res is None:
        await m.answer(
            "⚠️ <b>Aapne pehle hi code daal rakha hai!</b>\nSpam mat karein, channel par wait karein.",
            reply_markup=channel_kb(),
        )
        return
    await send_entry_dm(u.id, gw, res)


async def register_wrong(uid: int, name: str) -> dict:
    doc = await users.find_one_and_update(
        {"_id": uid},
        {"$inc": {"wrong_count": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    count = doc.get("wrong_count", 1)
    if count > MAX_WRONG_ATTEMPTS:
        until = now_utc() + timedelta(hours=LOCK_HOURS)
        await users.update_one({"_id": uid}, {"$set": {"locked_until": until}})
        await safe_log(
            "🔒 <b>User Locked</b>\n\n"
            f"👤 {esc(name)}  (<code>{uid}</code>)\n"
            f"❌ Galat attempts: {count}\n"
            f"⏳ Unlock: {fmt_ist(until)}"
        )
        return {"locked": True, "count": count, "until": until}
    return {"locked": False, "count": count, "left": MAX_WRONG_ATTEMPTS - count}


async def wrong_code(m: Message, gw: Optional[dict] = None) -> None:
    u = m.from_user
    w = await register_wrong(u.id, full_name(u))
    if w["locked"]:
        await m.answer(
            "🚫 <b>Galat code!</b>\n\n"
            f"🔒 Aap <b>{LOCK_HOURS} ghante</b> ke liye lock hain.\n"
            "Pehle channel ke <b>sahi link</b> se <b>sahi code</b> laayein.\n\n"
            f"Madad: {esc(SUPPORT_USERNAME)}",
            reply_markup=channel_kb(),
        )
        return
    left = w["left"]
    warn = f"Mauke bache: <b>{left}</b>" if left > 0 else "⚠️ <b>Ye aakhri chance tha</b> — agla galat code = lock."
    await m.answer(
        "❌ <b>Galat code!</b>\n"
        "🔑 Code wahi lo jahan bataya hai (link / note).\n"
        f"{warn}",
        reply_markup=retry_kb(gw),
    )


async def entry_web_core(uid: int, typed: str) -> dict:
    """Mini App se code daalna — bot jaisa hi: lock, channel join, sahi/galat code."""
    u, err = await _site_user_ok(uid)
    if err:
        return err
    typed = (typed or "").strip()[:100]
    if not typed:
        return {"status": "empty"}
    await maybe_credit_referral(uid)
    if await has_entered(uid):
        return {"status": "already"}
    rem = await lock_remaining(uid)
    if rem:
        return {"status": "locked", "secs": int(rem.total_seconds())}
    gw = await get_giveaway()
    if not gw:
        return {"status": "no_giveaway"}
    if gw.get("closing"):
        return {"status": "closing"}
    if entries_closed(gw):
        return {"status": "closed"}
    missing = await missing_channels(uid)
    if missing:
        return {"status": "join", "channels": [{"title": c["title"], "link": c["link"]} for c in missing]}
    if same_code(typed, gw["code"]):
        res = await record_entry(uid, u.get("name") or "User", u.get("username"), gw)
        if res is None:
            return {"status": "already"}
        spawn(send_entry_dm(uid, gw, res))
        return {"status": "ok", "tickets": res["tickets"], "total": res["total"], "spins": res["gw_spins"] if res["got_spin"] else 0,
                "pts": int(res.get("got_pts") or 0)}
    w = await register_wrong(uid, u.get("name") or "User")
    if w["locked"]:
        return {"status": "locked", "secs": LOCK_HOURS * 3600, "just_locked": True}
    return {"status": "wrong", "left": w["left"]}


# ---------------------------------------------------------------- daily bonus
async def daily_core(uid: int) -> dict:
    """Daily bonus claim — bot aur Mini App dono yahi use karte hain."""
    u0 = await get_user_cached(uid)
    if not u0 or not u0.get("verified"):
        return {"status": "unverified"}
    if u0.get("banned"):
        return {"status": "banned"}
    today = today_ist()
    prev = await users.find_one_and_update(
        {"_id": uid, "last_claim": {"$ne": today}}, {"$set": {"last_claim": today}}
    )
    if prev is None:
        u = await users.find_one({"_id": uid}) or {}
        return {"status": "already", "streak": u.get("streak", 0), "best": u.get("best_streak", 0)}

    last = prev.get("last_claim")
    try:
        gap = (date.fromisoformat(today) - date.fromisoformat(last)).days if last else None
    except ValueError:
        gap = None
    freezes = int(prev.get("freezes", 0))
    used_freeze = gap == 2 and STREAK_GRACE_DAYS < 1 and prev.get("streak", 0) >= 1 and freezes > 0   # ek din miss maaf (🧊 freeze)
    streak = prev.get("streak", 0) + 1 if gap is not None and (1 <= gap <= 1 + STREAK_GRACE_DAYS or used_freeze) else 1
    best = max(prev.get("best_streak", 0), streak)
    cycle = int(prev.get("streak_cycle", 1))
    upd = {"streak": streak, "best_streak": best}
    if used_freeze:
        upd["freezes"] = freezes - 1
    elif streak % 7 == 0 and streak > 0:   # har 7 din par 1 freeze (max 2)
        upd["freezes"] = min(2, freezes + 1)
    wk_now, wk = week_key(), prev.get("wk") or {}
    same_wk = wk.get("k") == wk_now
    upd["wk"] = {"k": wk_now, "n": (int(wk.get("n", 0)) + 1) if same_wk else 1, "c": bool(wk.get("c")) if same_wk else False}
    ci_list = list(CHECKIN_CFG.get("pts") or []) if CHECKIN_CFG.get("on") else []
    ci_day = ((streak - 1) % len(ci_list)) + 1 if ci_list else 0      # 7 din ka chakkar: din 1..7
    ci_pts = int(ci_list[ci_day - 1]) if ci_list else 0
    reset = streak >= max(t for t, _ in REWARD_CFG["streak"])
    if reset:  # top milestone poora -> fresh cycle
        upd.update(streak=0, streak_cycle=cycle + 1)
    await users.update_one({"_id": uid}, {"$set": upd, "$inc": {"dbn": 1}})     # dbn = kul kitne din Daily Bonus liya
    if ci_pts > 0:      # v14.3: roz ke check-in points seedha wallet me (pehle sirf 20/50 din par card milta tha)
        try:
            await wallet_apply(uid, ci_pts, "checkin", ref=f"ci:{uid}:{today}", note=f"🔥 Check-in din {ci_day}", earned_delta=ci_pts)
        except Exception:
            logger.exception("checkin pts")
            ci_pts = 0
    if ci_pts <= 0:
        await goal_bump(uid)        # v34: Daily Bonus = aaj ka 1 kaam
    card = await grant_card(uid, "streak", cycle, streak)
    if card:
        spawn(notify_card_earned(uid, card))
    reward = STREAK_REWARDS.get(streak, 0)
    if reward:
        await add_tickets(uid, reward)
    bonus_spin = 0
    if SPIN_STREAK_DAYS.get(streak):
        if await grant_spins(uid, SPIN_STREAK_DAYS[streak], f"streak:{uid}:{cycle}:{streak}", "streak"):
            bonus_spin = SPIN_STREAK_DAYS[streak]
    nxt = next((d for d in sorted(STREAK_REWARDS) if d > streak), None)
    site_invalidate(uid)
    spawn(squad_after_daily(uid))
    spawn(maybe_credit_referral(uid))       # v14.3: check-in bhi refer ka "kaam" ginta hai
    invalidate_user(uid)
    return {
        "pts": ci_pts, "ci_day": ci_day, "ci_len": len(ci_list),
        "status": "ok", "freeze_used": used_freeze, "streak": streak, "best": best, "reward": reward, "card": card, "cycle_reset": reset, "spin": bonus_spin,
        "next_day": nxt, "next_reward": STREAK_REWARDS.get(nxt) if nxt else None,
    }


@router.callback_query(F.data == "daily")
async def cb_daily(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    r = await daily_core(uid)
    if r["status"] == "unverified":
        await send_captcha(uid, note="Daily Bonus ke liye pehle verification zaroori hai.\n\n")
        return
    if r["status"] == "banned":
        await bot.send_message(uid, f"🚫 Aapka account restricted hai. Support: {esc(SUPPORT_USERNAME)}")
        return
    if r["status"] == "already":
        await bot.send_message(
            uid,
            "✅ <b>Aaj ka bonus claim ho chuka hai!</b>\n\n"
            f"🔥 Streak: <b>{r['streak']} din</b>\n"
            "⏳ Agla bonus kal (12 AM IST ke baad) milega — streak mat todna!",
            reply_markup=back_kb(),
        )
        return
    streak, best, reward, nxt = r["streak"], r["best"], r["reward"], r["next_day"]
    reward_line = (
        f"🎉 Milestone! <b>+{reward} giveaway entry</b> mil gayi 🎟"
        if reward
        else "Aaj ke liye extra entry nahi — milestone ka wait karein 😊"
    )
    next_line = (
        f"🎯 Agla reward: <b>{nxt} din</b> par (+{r['next_reward']} entry) — {nxt - streak} din baaki"
        if nxt
        else "🏆 Aapne sabhi milestones paar kar liye!"
    )
    card_line = f"\n🎁 <b>Reward Card unlock: ₹{r['card']['amount']}!</b> App → Rewards me Redeem karein." if r.get("card") else ""
    if r.get("pts"):
        card_line = f"\n💰 <b>+{r['pts']} pts</b> wallet me aa gaye (check-in din {r['ci_day']}/{r['ci_len']})" + card_line
    if r.get("spin"):
        card_line += f"\n🎡 <b>Streak bonus: +{r['spin']} spin!</b>"
    await bot.send_message(
        uid,
        "🎁 <b>Daily Check-in ho gaya!</b>\n\n"
        f"🔥 Streak: <b>{streak} din</b> (best: {best})\n"
        f"{reward_line}\n{next_line}{card_line}\n\n"
        "Kal wapas aana — streak toot jayegi agar ek din miss hua!",
        reply_markup=back_kb(),
    )


# ======================================================================
#  ADMIN: COMMAND + CALLBACKS
# ======================================================================
@router.message(Command("admin"))
async def cmd_admin(m: Message):
    if not is_admin(m.from_user.id):
        return
    await clear_state(ADMIN_ID)
    await m.answer(ADMIN_HOME_TEXT, reply_markup=admin_kb())


@router.message(Command("ban"))
async def cmd_ban(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    try:
        uid = int((command.args or "").split()[0])
    except (ValueError, IndexError):
        await m.answer("Use: <code>/ban 123456789</code>")
        return
    res = await users.update_one({"_id": uid}, {"$set": {"banned": True}})
    invalidate_user(uid)
    await m.answer(f"🚫 <code>{uid}</code> ban ho gaya." if res.matched_count else "⚠️ Ye user database me nahi mila.")


@router.message(Command("unban"))
async def cmd_unban(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    try:
        uid = int((command.args or "").split()[0])
    except (ValueError, IndexError):
        await m.answer("Use: <code>/unban 123456789</code>")
        return
    res = await users.update_one({"_id": uid}, {"$set": {"banned": False}})
    invalidate_user(uid)
    await m.answer(f"✅ <code>{uid}</code> unban ho gaya." if res.matched_count else "⚠️ Ye user database me nahi mila.")


async def render_sponsors(cb: CallbackQuery) -> None:
    rows = [s async for s in sponsors.find({})]
    lines, buttons = [], []
    for s in rows:
        joins = await sponsor_joins.count_documents({"sid": s["_id"]})
        lines.append(f"• <b>{esc(s['title'])}</b> — ✅ {joins} verified members")
        buttons.append([btn(f"🗑 Remove: {s['title'][:22]}", f"adm:sp_del:{s['_id']}")])
    text = (
        "🤝 <b>Sponsors</b>\n\n"
        + ("\n".join(lines) if lines else "Abhi koi sponsor nahi hai.")
        + f"\n\nUsers ko code dene se pehle ye channels join karne honge (max {MAX_SPONSORS}).\n"
        "Bot ko sponsor channel me <b>Admin</b> banana zaroori hai (membership check ke liye)."
    )
    if len(rows) < MAX_SPONSORS:
        buttons.append([btn("➕ Add Sponsor", "adm:sp_add")])
    buttons.append([btn("⬅️ Admin Panel", "adm:home")])
    await safe_edit(cb, text, kb(*buttons))


BC_SEGS = {"all": "👥 Sab users", "new": "🆕 Naye (7 din)", "idle": "😴 Inactive (3+ din)", "ver": "🛡 Verified", "unv": "⚠️ Verify baaki"}
BC_SCHED_PENDING = False


def seg_query(seg: Optional[str]) -> dict:
    q: dict = {"junk": {"$ne": True}}
    now = now_utc()
    if seg == "new":
        q["joined_at"] = {"$gte": now - timedelta(days=7)}
    elif seg == "idle":
        q["last_seen"] = {"$lt": now - timedelta(days=3)}
    elif seg == "ver":
        q["verified"] = True
    elif seg == "unv":
        q["verified"] = {"$ne": True}
    return q


def bc_seg_kb() -> InlineKeyboardMarkup:
    rows = [[btn(v, f"adx:bcs:{k}")] for k, v in BC_SEGS.items()]
    rows.append([btn("❌ Cancel", "adm:home")])
    return kb(*rows)


def bc_confirm_card(n_users: int, data: dict) -> tuple:
    has_btn = bool(data.get("btn_text"))
    text = (
        f"📢 Ye message <b>{n_users}</b> users ko bheja jayega.\n"
        f"🎯 Audience: <b>{BC_SEGS.get(data.get('seg') or 'all', 'Sab')}</b>\n"
        + (f"🔘 Button: <b>{esc(data['btn_text'])}</b> → {esc(data['btn_url'])}\n" if has_btn else "🔘 Button: nahi\n")
        + "\nKab bhejna hai?"
    )
    markup = kb(
        [btn("✅ Abhi bhejo", "adm:bc_go")],
        [btn("⏰ 1 ghante baad", "adx:bcsch:1"), btn("⏰ Kal subah 9", "adx:bcsch:m9")],
        [btn("❌ Cancel", "adm:home")],
    )
    return text, markup


@router.callback_query(F.data.startswith("adm:"))
async def cb_admin(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    await cb.answer()
    action = cb.data.split(":", 1)[1]
    if await adm_v5(cb, action):
        return

    # ---------------------------------------------------------- home
    if action == "home":
        await clear_state(ADMIN_ID)
        await safe_edit(cb, ADMIN_HOME_TEXT, admin_kb())

    # ---------------------------------------------------------- v0: group ke andar ke button
    elif action == "g_cmds":
        await safe_edit(cb, admin_cmds_text(), admin_back_kb())
    elif action.startswith("g_") and action[2:] in ADMIN_GROUPS:
        await safe_edit(cb, f"👑 <b>{esc(ADMIN_GROUPS[action[2:]][0])}</b>\n\nKya karna hai? 👇", admin_group_kb(action[2:]))

    # ---------------------------------------------------------- stats
    elif action == "stats":
        total = await users.count_documents({})
        junk = await users.count_documents({"junk": True})
        verified = await users.count_documents({"verified": True})
        locked = await users.count_documents({"locked_until": {"$gt": now_utc()}})
        n_entries = await entries.count_documents({})
        n_winners = await winners.count_documents({})
        n_refs = await users.count_documents({"ref_credited": True})
        n_sp = await sponsors.count_documents({})
        n_sp_joins = await sponsor_joins.count_documents({})
        n_rw = await rewards.count_documents({"status": "requested"})
        n_wd = await withdrawals.count_documents({"status": "pending"})
        n_ban = await users.count_documents({"banned": True})
        liab = await sum_field(users, {}, "balance_p")
        pend_wd = await sum_field(withdrawals, {"status": "pending"}, "amount_p")
        paid_p, paid_n = await paid_stats()
        n_pref = await referrals.count_documents({"status": {"$in": ["pending", "settling", "held"]}})
        gw = await get_giveaway()
        if gw:
            status = "🔄 Winner process chal raha hai" if gw.get("closing") else "🟢 Active"
            gw_line = f"{status}\n🔑 Code: <code>{esc(gw['code'])}</code>"
            if gw.get("winner_at"):
                gw_line += f"\n⏰ Winner time: {esc(fmt_when(gw['winner_at']))}"
        else:
            gw_line = "🔴 Koi active giveaway nahi (Add Giveaway Code karein)"
        await safe_edit(
            cb,
            "📊 <b>Bot Stats</b>\n\n"
            f"👥 Total Users: <b>{total}</b>\n"
            f"✅ Active Users: <b>{total - junk}</b>\n"
            f"🛡 Verified: <b>{verified}</b>\n"
            f"🗑 Junk (blocked): <b>{junk}</b>\n"
            f"🔒 Locked Users: <b>{locked}</b>\n"
            f"🎟 Current Entries: <b>{n_entries}</b>\n"
            f"👥 Referrals (credited): <b>{n_refs}</b>\n"
            f"🤝 Sponsors: <b>{n_sp}</b> (verified members: {n_sp_joins})\n"
            f"🏆 Winners Declared: <b>{n_winners}</b>\n"
            f"🎯 Reward requests pending: <b>{n_rw}</b>\n"
            f"💸 Withdrawals pending: <b>{n_wd}</b> ({rs(pend_wd)})\n"
            f"💼 Sabke balance ka total (dena hai): <b>{rs(liab)}</b>\n"
            f"✅ Ab tak paid: <b>{rs(paid_p)}</b> ({paid_n})\n"
            f"⏳ Pending refers: <b>{n_pref}</b>\n"
            f"🚫 Banned: <b>{n_ban}</b>\n"
            f"{'⚠️ Degraded mode ON' if STATUS['degraded'] else '🟢 Bot healthy'}\n\n"
            f"🎁 <b>Giveaway:</b> {gw_line}",
            admin_back_kb(),
        )

    elif action == "dash":
        await safe_edit(cb, await dash_text(), admin_back_kb())

    # ---------------------------------------------------------- add code
    elif action == "add":
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Abhi winner/broadcast process chal raha hai. Khatam hone par try karein.", admin_back_kb())
            return
        gw = await get_giveaway()
        if gw and not gw.get("closing"):
            n = await entries.count_documents({})
            await safe_edit(
                cb,
                "⚠️ <b>Ek giveaway pehle se chal raha hai</b>\n\n"
                f"🔑 Code: <code>{esc(gw['code'])}</code>\n"
                f"🎟 Entries: <b>{n}</b>\n\n"
                "✏️ <b>Edit</b> — code / link / time badalna ho to (entries safe rahengi)\n"
                f"🆕 <b>Naya</b> — purana giveaway aur {n} entries delete ho jayengi",
                kb(
                    [btn("✏️ Edit Giveaway", "adm:edit")],
                    [btn("🆕 Naya Giveaway Shuru Karo", "adm:add_new")],
                    [btn("⬅️ Admin Panel", "adm:home")],
                ),
            )
            return
        await start_add_flow(cb, reset=False)

    elif action == "add_new":
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Abhi winner/broadcast process chal raha hai. Khatam hone par try karein.", admin_back_kb())
            return
        await start_add_flow(cb, reset=True)

    # ---------------------------------------------------------- winner
    elif action == "winner":
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Abhi ek process chal raha hai. Khatam hone par try karein.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_win_id", {"list": []})
        n = await entries.count_documents({})
        await safe_edit(
            cb,
            "🏆 <b>Select Winner</b>\n\n"
            f"Current entries: <b>{n}</b>\n\n"
            "<b>Kitne winner chahiye?</b> 👇 (sab ek saath random — tickets ke hisaab se)\n"
            "Ya kisi ka <b>Telegram ID</b> bhejo (khud chunna ho to).",
            win_count_kb(),
        )

    elif action.startswith("win_n:"):         # v35: ek saath N random winners
        k_ = max(1, min(MAX_WINNERS, int(action.split(":")[1])))
        st0 = await get_state(ADMIN_ID)
        prev = set((st0["data"].get("multi") or []) if st0 and st0["name"] == "admin_win_code" else [])
        picked = await pick_random_winners(k_, prev)          # 🔄 dobara: pichhle wale na aayein
        if len(picked) < k_ and prev:
            picked = await pick_random_winners(k_, set())
        if not picked:
            await safe_edit(cb, "⚠️ Koi entry nahi mili jisme se random pick ho sake.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_win_code", {"multi": [p_["_id"] for p_ in picked], "random": True, "list": [], "skip": []})
        await safe_edit(cb, await multi_pick_text(picked, k_), win_prize_kb(reroll="adm:win_n:%d" % k_))

    elif action == "win_rand":
        st = await get_state(ADMIN_ID)
        d0 = st["data"] if st and st["name"] in ("admin_win_id", "admin_win_code") else {}
        lst = list(d0.get("list", []))
        skip = list(d0.get("skip", []))
        if st and st["name"] == "admin_win_code" and d0.get("winner_id"):
            skip.append(int(d0["winner_id"]))          # 🔄 dusra random: pichhla wala dobara na aaye
        pick = await pick_random_winner({x["id"] for x in lst} | set(skip))
        if not pick:
            await safe_edit(cb, "⚠️ Aur koi entry nahi bachi jisme se random pick ho sake.", admin_back_kb())
            return
        u = await users.find_one({"_id": pick["_id"]}) or {}
        await set_state(ADMIN_ID, "admin_win_code", {"winner_id": pick["_id"], "random": True, "list": lst, "skip": skip})
        await safe_edit(
            cb,
            "🎲 <b>Random Pick</b>\n\n"
            f"👤 {esc(u.get('name'))}  (<code>{pick['_id']}</code>)\n"
            f"🎟 Tickets: <b>{pick.get('tickets', 1)}</b>\n\n"
            "Pasand nahi? <b>🔄 Dusra random</b> dabao.\n"
            "Step 2/2 — <b>Inaam chuno</b> 👇 (points seedha winner ke wallet me).",
            win_prize_kb(reroll="adm:win_rand"),
        )

    elif action.startswith("win_rr:"):        # v35: confirm card par kisi ek winner ko turant badlo
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_win_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Select Winner try karein.", admin_back_kb())
            return
        lst = list(st["data"]["list"]); skip = list(st["data"].get("skip", []))
        j_ = int(action.split(":")[1])
        if not 0 <= j_ < len(lst):
            return
        skip.append(int(lst[j_]["id"]))
        pick = await pick_random_winner({x["id"] for x in lst} | set(skip))
        if not pick:
            await cb.message.answer("⚠️ Aur koi entry nahi bachi — isi winner ko rakho.")
            return
        lst[j_] = {**lst[j_], "id": int(pick["_id"]), "random": True}
        await set_state(ADMIN_ID, "admin_win_confirm", {"list": lst, "skip": skip})
        text, markup = await win_confirm_card(lst)
        await safe_edit(cb, text, markup)

    elif action.startswith("win_p:"):         # v35: ek tap me points inaam (code nahi)
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_win_code":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Select Winner try karein.", admin_back_kb())
            return
        p_ = int(action.split(":")[1])
        d_ = st["data"]
        ids_ = [int(x) for x in d_["multi"]] if d_.get("multi") else [int(d_["winner_id"])]
        lst = list(d_.get("list", [])) + [{"id": x, "code": f"P{p_}", "random": bool(d_.get("random"))} for x in ids_]
        await set_state(ADMIN_ID, "admin_win_confirm", {"list": lst, "skip": list(d_.get("skip", []))})
        text, markup = await win_confirm_card(lst)
        await safe_edit(cb, text, markup)

    elif action == "win_more":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_win_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Select Winner try karein.", admin_back_kb())
            return
        lst = list(st["data"]["list"])
        if len(lst) >= MAX_WINNERS:
            await safe_edit(cb, f"⚠️ Ek giveaway me max {MAX_WINNERS} winners ho sakte hain.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_win_id", {"list": lst, "skip": list(st["data"].get("skip", []))})
        n = await entries.count_documents({})
        await safe_edit(
            cb,
            win_pick_prompt(n, len(lst)),
            kb(
                [btn("🎲 Random Pick", "adm:win_rand")],
                [btn("❌ Cancel", "adm:home")],
            ),
        )

    elif action == "win_go":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_win_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Select Winner try karein.", admin_back_kb())
            return
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Ek process pehle se chal raha hai.", admin_back_kb())
            return
        data = st["data"]
        await clear_state(ADMIN_ID)
        await safe_edit(cb, "⏳ Winner process shuru ho gaya… report yahan aayegi.", admin_back_kb())
        spawn(declare_winner(list(data["list"])))

    # ---------------------------------------------------------- broadcast
    elif action == "bc":
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Abhi ek process chal raha hai. Khatam hone par try karein.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_bc_msg")
        await safe_edit(
            cb,
            "📢 <b>Broadcast</b>\n\nJo message sabko bhejna hai wo <b>abhi bhejein</b> "
            "(text, photo, video — kuch bhi):\n\n" + RISKY_HINT,
            admin_cancel_kb(),
        )

    elif action == "bc_skip":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_bc_btn":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Broadcast try karein.", admin_back_kb())
            return
        data = dict(st["data"])
        await set_state(ADMIN_ID, "admin_bc_seg", data)
        await safe_edit(cb, "🎯 <b>Kis ko bhejna hai?</b>", bc_seg_kb())

    elif action == "bc_go":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_bc_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Broadcast try karein.", admin_back_kb())
            return
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Ek process pehle se chal raha hai.", admin_back_kb())
            return
        data = st["data"]
        await clear_state(ADMIN_ID)
        await safe_edit(cb, "⏳ Broadcast shuru ho gaya… report yahan aayegi.", admin_back_kb())
        spawn(
            run_admin_broadcast(
                int(data["chat_id"]), int(data["message_id"]), data.get("btn_text"), data.get("btn_url"), data.get("seg")
            )
        )

    # ---------------------------------------------------------- junk
    elif action == "junk":
        n = await users.count_documents({"junk": True})
        if n == 0:
            await safe_edit(cb, "🧹 <b>Junk List khaali hai.</b>\n\nKoi blocked user nahi mila ✅", admin_back_kb())
            return
        await safe_edit(
            cb,
            f"🧹 <b>Clear Junk</b>\n\nJunk List me <b>{n}</b> users hain "
            "(jinhone bot block kiya / account delete kiya).\n\n"
            "Inhe database se <b>permanently remove</b> karein?",
            kb(
                [btn(f"🗑 Remove {n} users", "adm:junk_go")],
                [btn("❌ Cancel", "adm:home")],
            ),
        )

    elif action == "junk_go":
        ids = [d["_id"] async for d in users.find({"junk": True}, {"_id": 1})]
        if ids:
            await users.delete_many({"_id": {"$in": ids}})
            await entries.delete_many({"_id": {"$in": ids}})
            await states.delete_many({"_id": {"$in": ids}})
            for i in ids:
                invalidate_user(i)
        await safe_edit(cb, f"✅ <b>{len(ids)}</b> junk users permanently remove ho gaye.", admin_back_kb())

    # ---------------------------------------------------------- giveaway add: skips / publish
    elif action in ("add_skiplinks", "add_skipnote", "add_skiptime", "add_skipmsg"):
        need = {
            "add_skiplinks": "admin_add_links",
            "add_skipnote": "admin_add_note",
            "add_skiptime": "admin_add_time",
            "add_skipmsg": "admin_add_msg",
        }[action]
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != need:
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Add Giveaway Code karein.", admin_back_kb())
            return
        data = dict(st["data"])
        if action == "add_skiplinks":
            await set_state(ADMIN_ID, "admin_add_note", {**data, "links": []})
            await safe_edit(cb, add_note_prompt(False), add_skip_kb("add_skipnote"))
        elif action == "add_skipnote":
            await set_state(ADMIN_ID, "admin_add_time", {**data, "note": None})
            await safe_edit(cb, ADD_TIME_PROMPT, add_time_kb())
        elif action == "add_skiptime":
            await set_state(ADMIN_ID, "admin_add_msg", {**data, "winner_at": None})
            await safe_edit(cb, ADD_MSG_PROMPT, add_skip_kb("add_skipmsg"))
        else:
            nd = {**data, "admin_message": None}
            await set_state(ADMIN_ID, "admin_add_confirm", nd)
            text, markup = add_confirm_card(nd)
            await safe_edit(cb, text, markup)

    elif action == "add_tgl":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_add_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Add Giveaway Code karein.", admin_back_kb())
            return
        nd = dict(st["data"])
        nd["close_entries"] = not nd.get("close_entries")
        await set_state(ADMIN_ID, "admin_add_confirm", nd)
        text, markup = add_confirm_card(nd)
        await safe_edit(cb, text, markup)

    elif action == "add_publish":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_add_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Add Giveaway Code karein.", admin_back_kb())
            return
        if broadcast_lock.locked():
            await safe_edit(cb, "⏳ Abhi ek process chal raha hai, thodi der baad try karein.", admin_back_kb())
            return
        data = dict(st["data"])
        await clear_state(ADMIN_ID)
        text = await publish_giveaway(data)
        await safe_edit(cb, text, admin_back_kb())
        if data.get("admin_message"):
            await bot.send_message(ADMIN_ID, "📩 <b>Admin message preview:</b>\n\n" + data["admin_message"])

    # ---------------------------------------------------------- giveaway quick winner-time buttons
    elif action.startswith("wt:"):
        st = await get_state(ADMIN_ID)
        if not st or st["name"] not in ("admin_add_time", "admin_edit_time"):
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara try karein.", admin_back_kb())
            return
        try:
            days = int(action.split(":", 1)[1])
        except ValueError:
            return
        wa = winner_at_days(days)
        if wa <= now_utc():
            await bot.send_message(ADMIN_ID, "⏰ Ye time nikal chuka hai, koi aur option chunein.")
            return
        if st["name"] == "admin_add_time":
            await set_state(ADMIN_ID, "admin_add_msg", {**st["data"], "winner_at": wa.isoformat()})
            await safe_edit(
                cb, f"✅ Winner time: <b>{esc(fmt_when(wa))}</b>\n\n" + ADD_MSG_PROMPT, add_skip_kb("add_skipmsg")
            )
        else:
            gw = await get_giveaway()
            if not gw or gw.get("closing"):
                await safe_edit(cb, "⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
                return
            await clear_state(ADMIN_ID)
            upd = {"winner_at": wa, **winner_time_flags(wa)}
            await config.update_one({"_id": "giveaway"}, {"$set": upd})
            live_state["v"] += 1
            gw.update(upd)
            note = "✅ <b>Winner time update ho gaya!</b>\n📣 Channel post: " + await refresh_channel_post(gw)
            text, markup = await edit_card(gw, note)
            await safe_edit(cb, text, markup)

    # ---------------------------------------------------------- giveaway edit / repost
    elif action == "edit":
        await clear_state(ADMIN_ID)
        gw = await get_giveaway()
        if not gw:
            await safe_edit(cb, "🔴 Koi active giveaway nahi hai.\n\nPehle <b>Add Giveaway Code</b> karein.", admin_back_kb())
            return
        if gw.get("closing"):
            await safe_edit(cb, "🔄 Winner process chal raha hai — abhi edit nahi ho sakta.", admin_back_kb())
            return
        text, markup = await edit_card(gw)
        await safe_edit(cb, text, markup)

    elif action.startswith("ed:"):
        field = action.split(":", 1)[1]
        gw = await get_giveaway()
        if field not in EDIT_PROMPTS or not gw or gw.get("closing"):
            await safe_edit(cb, "⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
            return
        await set_state(ADMIN_ID, f"admin_edit_{field}")
        rows = time_quick_rows() if field == "time" else (gwp_quick("edp") if field == "pts" else [])
        if field != "code":
            rows.append([btn("🗑 Hata do" if field != "pts" else "0 — points band", f"adm:ed_clear:{field}")])
        rows.append([btn("↩️ Wapas", "adm:edit")])
        await safe_edit(cb, EDIT_PROMPTS[field], kb(*rows))

    elif action.startswith("ed_clear:"):
        field = action.split(":", 1)[1]
        gw = await get_giveaway()
        if field not in ("links", "note", "time", "msg", "pts") or not gw or gw.get("closing"):
            await safe_edit(cb, "⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
            return
        upd = {
            "links": {"links": [], "video_url": None},
            "note": {"note": None},
            "time": {"winner_at": None, "close_entries": False},
            "msg": {"admin_message": None},
            "pts": {"pts": 0},
        }[field]
        await clear_state(ADMIN_ID)
        await config.update_one({"_id": "giveaway"}, {"$set": upd})
        live_state["v"] += 1
        gw.update(upd)
        note = "🗑 <b>Hata diya gaya.</b>"
        if field in ("links", "note", "time", "pts"):
            note += "\n📣 Channel post: " + await refresh_channel_post(gw)
        text, markup = await edit_card(gw, note)
        await safe_edit(cb, text, markup)

    elif action.startswith("edp:"):        # v0: live giveaway — entry points (quick button)
        gw = await get_giveaway()
        v = parse_gw_pts(action.split(":", 1)[1])
        if v is None or not gw or gw.get("closing"):
            await safe_edit(cb, "⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
            return
        await clear_state(ADMIN_ID)
        await config.update_one({"_id": "giveaway"}, {"$set": {"pts": v}})
        live_state["v"] += 1
        gw["pts"] = v
        text, markup = await edit_card(gw, f"✅ <b>Entry points: {v}</b>\n📣 Channel post: " + await refresh_channel_post(gw))
        await safe_edit(cb, text, markup)

    elif action == "gwp_ask" or action.startswith("gwp:"):     # v0: naya giveaway — entry points likho / chuno
        st = await get_state(ADMIN_ID)
        if not st or st["name"] not in ("admin_add_confirm", "admin_add_pts"):
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Add Giveaway Code karein.", admin_back_kb())
            return
        nd = dict(st["data"])
        if action == "gwp_ask":
            await set_state(ADMIN_ID, "admin_add_pts", nd)
            await safe_edit(cb, GWP_PROMPT, kb(*gwp_quick("gwp"), [btn("0 — points nahi", "adm:gwp:0")], [btn("↩️ Wapas", "adm:gwp:back")]))
            return
        v = action.split(":", 1)[1]
        if v != "back":
            pv = parse_gw_pts(v)
            if pv is not None:
                nd["pts"] = pv
        await set_state(ADMIN_ID, "admin_add_confirm", nd)
        text, markup = add_confirm_card(nd)
        await safe_edit(cb, text, markup)

    elif action == "ed_tgl":
        gw = await get_giveaway()
        if not gw or gw.get("closing"):
            await safe_edit(cb, "⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
            return
        if not gw.get("winner_at"):
            await bot.send_message(ADMIN_ID, "⚠️ Pehle ⏰ Winner Time set karein, phir ye option chalega.")
            return
        upd = {"close_entries": not gw.get("close_entries")}
        await config.update_one({"_id": "giveaway"}, {"$set": upd})
        gw.update(upd)
        text, markup = await edit_card(gw)
        await safe_edit(cb, text, markup)

    elif action == "repost":
        gw = await get_giveaway()
        if not gw or gw.get("closing"):
            await safe_edit(
                cb,
                "⚠️ Abhi koi active giveaway nahi hai.\n\n"
                "Jo giveaway khatam ho chuka hai uski post dobara nahi bheji jati.",
                admin_back_kb(),
            )
            return
        mid = await send_giveaway_post(gw)
        if not mid:
            await safe_edit(cb, "⚠️ Post nahi gayi (bot ko channel me admin banayein).", admin_back_kb())
            return
        old = gw.get("post_msg_id")
        deleted = await drop_channel_post(old) if old else False
        await config.update_one({"_id": "giveaway"}, {"$set": {"post_msg_id": mid}})
        await safe_edit(
            cb,
            "✅ <b>Post dubara bhej di gayi!</b>" + ("\n🗑 Purani post delete ho gayi." if deleted else ""),
            kb([btn("✏️ Edit Giveaway", "adm:edit")], [btn("⬅️ Admin Panel", "adm:home")]),
        )

    # ---------------------------------------------------------- rewards (admin)
    elif action == "rw":
        pend = [r async for r in rewards.find({"status": "requested"}).sort("deadline", 1).limit(8)]
        total = await rewards.count_documents({"status": "requested"})
        if not pend:
            await safe_edit(cb, "📥 <b>Reward Requests</b>\n\nAbhi koi pending request nahi ✅", admin_back_kb())
            return
        lines, rows = [], []
        for r in pend:
            left = r["deadline"] - now_utc()
            t = fmt_td(left) if left.total_seconds() > 0 else "⚠️ late"
            lines.append(f"• <code>{r['uid']}</code> — ₹{r['amount']} ({TRACKS[r['track']][0]} {r['target']}) — {t}")
            rows.append([btn(f"₹{r['amount']} · {r['uid']}", f"rw:view:{r['_id']}")])
        rows.append([btn("⬅️ Admin Panel", "adm:home")])
        await safe_edit(
            cb,
            f"📥 <b>Reward Requests</b> — pending: <b>{total}</b>\n\n" + "\n".join(lines)
            + "\n\nCard kholne ke liye neeche tap karein 👇",
            kb(*rows),
        )

    elif action == "rwcfg":
        await safe_edit(
            cb,
            "🎯 <b>Reward Cards</b>\n\n"
            f"🔥 <b>Streak:</b> {cards_text('streak')}\n"
            f"👥 <b>Refer:</b> {cards_text('refer')}\n\n"
            "Cycle poora (sabse bada target) hone par count 0 se dobara shuru hota hai.\n"
            "Badlaav sirf aage ke cards par lagta hai.",
            kb(
                [btn("✏️ Streak edit", "adm:rwcfg_edit:streak"), btn("✏️ Refer edit", "adm:rwcfg_edit:refer")],
                [btn("⬅️ Admin Panel", "adm:home")],
            ),
        )

    elif action.startswith("rwcfg_edit:"):
        track = action.split(":", 1)[1]
        if track not in TRACKS:
            return
        await set_state(ADMIN_ID, f"admin_rwcfg_{track}")
        await safe_edit(
            cb,
            f"✏️ <b>{TRACKS[track][0]} cards edit</b>\n\nFormat: <code>target:₹amount, target:₹amount</code>\n"
            "Jaise: <code>20:10, 50:20, 100:40, 200:75</code>\n(targets chhote se bade, max 8)\n\n"
            f"Abhi: {cards_text(track)}",
            admin_cancel_kb(),
        )

    # ---------------------------------------------------------- notice (Mini App banner)
    elif action == "notice" or action.startswith("ndel:") or action in ("nclear", "nclear_ok"):
        if action.startswith("ndel:"):            # ek notification sabke liye hatao
            nid = action.split(":", 1)[1]
            NOTICE_LOG[:] = [n for n in NOTICE_LOG if _nid(n) != nid]
            await config.replace_one({"_id": "notice_log"}, {"_id": "notice_log", "items": list(NOTICE_LOG)}, upsert=True)
            live_state["v"] += 1
        elif action == "nclear":
            await safe_edit(cb, f"⚠️ Saare {len(NOTICE_LOG)} notification sabke app se hata du?",
                            kb([btn("✅ Haan, sab hatao", "adm:nclear_ok")], [btn("❌ Nahi", "adm:notice")]))
            return
        elif action == "nclear_ok":
            NOTICE_LOG.clear()
            NOTICE["text"] = ""
            await config.replace_one({"_id": "notice_log"}, {"_id": "notice_log", "items": []}, upsert=True)
            await config.delete_one({"_id": "notice"})
            live_state["v"] += 1
        rows = [[btn("✏️ Naya Notification", "adm:notice_set")]]
        for n in NOTICE_LOG[:8]:
            title = (n.get("title") or str(n.get("text") or "").split("\n")[0] or "Notification")[:28]
            rows.append([btn(f"🗑 {title}", f"adm:ndel:{_nid(n)}")])
        if NOTICE_LOG:
            rows.append([btn("🧹 Sab hatao", "adm:nclear")])
        rows.append([btn("⬅️ Admin Panel", "adm:home")])
        await safe_edit(
            cb,
            "🔔 <b>Notification (App + Mini App)</b>\n\n"
            + f"Abhi app me dikh rahe: <b>{len(NOTICE_LOG)}</b>\n\n"
            + "Ye app ke 🔔 me jata hai + phone par notification. Title + poori jankari + photo/video laga sakte ho.\n"
            + "Kisi ko hatane ke liye uske 🗑 button dabao — sabke app se hat jayega.\n"
            + "Photo/video ka link banana ho to /link bhejo.",
            kb(*rows),
        )

    elif action == "notice_set":
        await set_state(ADMIN_ID, "admin_notice")
        await safe_edit(cb, "✏️ Notification bhejo:\n• <b>Pehli line = Title</b>\n• Neeche jitna chahe likho (poori jankari)\n"
                            "• Photo/video bhi bhej sakte ho — caption me title + text (20MB tak)\n\n" + RISKY_HINT, admin_cancel_kb())

    elif action == "goalbonus":
        res = await chgoal_give(cb.from_user.id)
        await safe_edit(cb, res.get("msg") or ("⚠️ " + str(res.get("error"))), admin_back_kb())
    elif action == "notice_clear":          # purana button — ab poori list saaf karta hai
        await safe_edit(cb, f"⚠️ Saare {len(NOTICE_LOG)} notification sabke app se hata du?",
                        kb([btn("✅ Haan, sab hatao", "adm:nclear_ok")], [btn("❌ Nahi", "adm:notice")]))

    # ---------------------------------------------------------- free code drop
    elif action == "drop":
        await render_drop_menu(cb)

    elif action == "drop_new":
        if await active_drop():
            await safe_edit(cb, "⚠️ Ek drop pehle se active hai. Pehle use cancel/end karein.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_drop_codes", ttl_min=30)
        await safe_edit(
            cb,
            "⚡ <b>New Code Drop</b>\n\n"
            "Step 1/4 — <b>Code ki zaroorat nahi:</b> points drop ke liye likho <code>5x200</code> "
            "(= 5 winners, har ek ko 200 pts seedha wallet me).\n\n"
            "Ya asli <b>redeem codes</b> bhejein, <b>har line me ek code</b>.\n"
            f"Jitni lines, utne logon ko code milega (max {DROP_MAX_CODES}).\n\n{RISKY_HINT}",
            admin_cancel_kb(),
        )

    elif action.startswith("drop_t:"):
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_drop_time":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara New Drop try karein.", admin_back_kb())
            return
        try:
            minutes = int(action.split(":", 1)[1])
        except ValueError:
            return
        text, markup = await drop_mode_prompt(st["data"]["codes"], now_utc() + timedelta(minutes=minutes))
        await safe_edit(cb, text, markup)

    elif action.startswith("drop_m:"):
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_drop_mode":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara New Drop try karein.", admin_back_kb())
            return
        mode = "lucky" if action.endswith("lucky") else "fast"
        text, markup = await drop_label_prompt(st["data"], mode)
        await safe_edit(cb, text, markup)

    elif action == "drop_skip":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_drop_label":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara New Drop try karein.", admin_back_kb())
            return
        text, markup = await drop_confirm_card(st["data"], DEFAULT_DROP_LABEL)
        await safe_edit(cb, text, markup)

    elif action == "drop_go":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_drop_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara New Drop try karein.", admin_back_kb())
            return
        data = st["data"]
        go_live_at = datetime.fromisoformat(data["go_live_at"])
        if (go_live_at - now_utc()).total_seconds() < 15:
            await safe_edit(cb, "⚠️ Live time nikal chuka hai. Dobara New Drop karke naya time dein.", admin_back_kb())
            return
        if await active_drop():
            await safe_edit(cb, "⚠️ Ek drop pehle se active hai.", admin_back_kb())
            return
        await clear_state(ADMIN_ID)
        no = await create_drop(list(data["codes"]), go_live_at, data["label"], data.get("mode", "fast"), int(data.get("spins") or 0))
        if no is None:
            await safe_edit(
                cb,
                "❌ Teaser channel par post nahi ho paya. Bot ko task channel me <b>Admin</b> banayein "
                "(post + pin permission) aur dobara try karein.",
                admin_back_kb(),
            )
            return
        await safe_edit(
            cb,
            f"✅ <b>Drop #{no} scheduled!</b>\n\n"
            f"🕘 Live: <b>{fmt_ist(go_live_at)}</b>\n📦 Codes: <b>{len(data['codes'])}</b>\n\n"
            "Teaser channel par post + pin ho gaya. Time par LIVE post apne aap aayegi. "
            "Report yahin milegi.",
            kb([btn("⚡ Drop Status", "adm:drop")], [btn("⬅️ Admin Panel", "adm:home")]),
        )

    elif action.startswith("drop_cancel:"):
        try:
            no = int(action.split(":", 1)[1])
        except ValueError:
            return
        msg = await cancel_drop(no)
        await safe_edit(cb, msg, admin_back_kb())

    # ---------------------------------------------------------- sponsors
    elif action == "sponsors":
        await render_sponsors(cb)

    elif action == "sp_add":
        if await sponsors.count_documents({}) >= MAX_SPONSORS:
            await safe_edit(cb, f"⚠️ Max {MAX_SPONSORS} sponsors hi allowed hain. Pehle koi hatayein.", admin_back_kb())
            return
        await set_state(ADMIN_ID, "admin_sp_id")
        await safe_edit(
            cb,
            "➕ <b>Add Sponsor</b>\n\n"
            "Step 1/2 — Sponsor <b>channel ki ID</b> bhejein (jaise <code>-1001234567890</code>).\n"
            "⚠️ Pehle bot ko us channel me <b>Admin</b> banayein.",
            admin_cancel_kb(),
        )

    elif action.startswith("sp_del:"):
        try:
            sid = int(action.split(":", 1)[1])
        except ValueError:
            return
        await sponsors.delete_one({"_id": sid})
        await sponsor_joins.delete_many({"sid": sid})
        await render_sponsors(cb)


# ======================================================================
#  ADMIN: STEP-BY-STEP INPUTS (state machine)
# ======================================================================
# ---------------------------------------------------------------- giveaway: constants
MAX_LINKS = 4
MAX_NOTE = 300
MAX_WINNERS = 5
URL_RE = re.compile(r"https?://\S+", re.I)
URL_OK_RE = re.compile(r"^https?://[^\s/]+\.[^\s/]+", re.I)
MONTHS = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
}

ADD_LINKS_PROMPT = (
    "Step 2/5 — 📍 <b>Code kahan milega?</b>\n"
    "Link bhejein, <b>har line me: button ka naam - link</b>\n\n"
    "<code>Instagram reel dekho - https://instagram.com/reel/xxxx\n"
    "YouTube video - https://youtu.be/xxxx</code>\n\n"
    "• Button par <b>bilkul wahi naam</b> aayega jo aap likhoge (max 40 akshar)\n"
    "• 1 se 4 link tak · Mini App ka button apne aap lagega\n"
    "• Dono platform par video hai to dono line bhejein — user kisi par bhi ja sakta hai\n"
    "• Link nahi hai (code kisi aur jagah hai) to <b>Skip</b> dabayein"
)
LINKS_ERR = (
    "⚠️ Link samajh nahi aaya. Is format me bhejein (har line me ek):\n\n"
    "<code>Instagram - https://instagram.com/reel/xxxx</code>\n"
    "<code>YouTube - https://youtu.be/xxxx</code>"
)
ADD_TIME_PROMPT = (
    "Step 4/5 — ⏰ <b>Winner kab chuna jayega?</b>\n"
    "Date aur time bhejein (IST):\n\n"
    "<code>12 nov 9pm</code>\n"
    "<code>kal 8:30pm</code>\n"
    "<code>15/11 21:00</code>\n\n"
    "ya neeche ka button dabayein. Nahi dena to <b>Skip</b>."
)
TIME_ERR = (
    "⚠️ Time samajh nahi aaya ya nikal chuka hai. Aise bhejein:\n\n"
    "<code>12 nov 9pm</code>  |  <code>kal 8:30pm</code>  |  <code>15/11 21:00</code>"
)
ADD_MSG_PROMPT = (
    "Step 5/5 — 📩 <b>Admin message</b> bhejein jo sahi code daalne par user ko DM me jayega "
    "(bold/italic/link formatting chalegi).\nNahi dena to <b>Skip</b> dabayein."
)
GW_PTS_MAX = 100000
GWP_PROMPT = ("💰 <b>Entry par kitne points?</b>\n\nSirf number bhejo (jaise <code>50</code>) ya neeche dabao.\n"
              "<code>0</code> = points nahi. Har entry wale ko <b>ek baar</b> milenge.")


def gwp_quick(prefix: str) -> list:
    return [[btn(str(n), f"adm:{prefix}:{n}") for n in (10, 25, 50)], [btn(str(n), f"adm:{prefix}:{n}") for n in (100, 200, 500)]]


def parse_gw_pts(txt: str):
    t = re.sub(r"[\s,+]|pts|points?|₹", "", str(txt or "").lower())
    return int(t) if t.isdigit() and int(t) <= GW_PTS_MAX else None


EDIT_PROMPTS = {
    "code": "🔑 <b>Naya giveaway code</b> bhejein.\n\n<i>Jo log pehle entry kar chuke hain unki entry safe rahegi.</i>",
    "links": (
        "📍 <b>Naye links</b> bhejein, har line me <code>platform - link</code>:\n\n"
        "<code>Instagram - https://...\nYouTube - https://...</code>\n\n"
        "<i>Purane saare links badal jayenge.</i>"
    ),
    "note": "📝 <b>Naya note</b> bhejein (code kahan / kaise milega), max 300 characters. Bold/italic chalega.",
    "time": (
        "⏰ <b>Winner ka naya date/time</b> bhejein (IST):\n\n"
        "<code>12 nov 9pm</code>  |  <code>kal 8:30pm</code>  |  <code>15/11 21:00</code>\n\n"
        "ya neeche button dabayein 👇"
    ),
    "msg": "📩 <b>Naya admin message</b> bhejein jo sahi code daalne par user ko DM me jayega.",
    "pts": GWP_PROMPT,
}


def add_note_prompt(has_links: bool) -> str:
    if has_links:
        return (
            "Step 3/5 — 📝 <b>Note</b> (optional): users ko kya karna hai / code kaise milega, jaise "
            "<i>Reel poori dekho, code last me hai — app ya bot me daalo</i>.\n"
            f"Bold/italic chalega (max {MAX_NOTE} characters). Nahi dena to <b>Skip</b>."
        )
    return (
        "Step 3/5 — 📝 <b>Code kahan milega?</b> Likh kar batayein, jaise <i>Channel ke pinned post me</i>.\n"
        f"Bold/italic chalega (max {MAX_NOTE} characters). Nahi dena to <b>Skip</b>."
    )


# ---------------------------------------------------------------- giveaway: parsing
SHOW_WORD_RE = re.compile(r"(?i)(?<![\w/])(show|dikhao)(?![\w/])")


def parse_links(text: str) -> tuple:
    """Har line: 'Button ka naam - https://..' (naam link ke pehle ya baad, ya upar wali line me).
    Button par bilkul wahi naam jo admin ne likha. -> ([{'label','url'}], galat_links_ki_ginti)."""
    out, bad, pending = [], 0, ""
    strip = re.compile(r"^[\s\-–—|:=>•*,]+|[\s\-–—|:=<•*,]+$")
    for raw in (text or "").splitlines():
        line = raw.strip()
        if not line:
            continue
        ms = list(URL_RE.finditer(line))
        if not ms:
            pending = strip.sub("", line)       # agli link ka naam
            continue
        prev = 0
        for k, mt in enumerate(ms):
            url = mt.group(0).rstrip(".,;)>")
            seg = line[prev:mt.start()]
            prev = mt.end()
            if k == len(ms) - 1 and not strip.sub("", seg):
                seg = line[mt.end():]           # naam link ke baad likha ho
            if not URL_OK_RE.match(url) or len(url) > 300:
                bad += 1
                continue
            label = strip.sub("", seg) or pending
            show = bool(SHOW_WORD_RE.search(line[:mt.start()] + " " + line[mt.end():]))
            if show:
                label = strip.sub("", SHOW_WORD_RE.sub(" ", label)) or pending
            item = {"label": label[:40], "url": url}
            if show:
                item["show"] = True         # 📺 app me button ke bajay seedha box me dikhe
            out.append(item)
            pending = ""
    return out[:MAX_LINKS], bad


def parse_winner_time(text: str, now: Optional[datetime] = None) -> Optional[datetime]:
    """'12 nov 9pm', 'kal 8:30pm', '15/11 21:00', '3 din 9pm', '9pm' -> UTC datetime (time IST maana jata hai)."""
    now = now or now_utc()
    local_now = now.astimezone(IST)
    s = re.sub(r"[()\[\],]", " ", (text or "").strip().lower())
    s = re.sub(r"\s+", " ", s).strip()
    if not s or len(s) > 60:
        return None
    m = re.search(r"(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b", s)
    if m:
        h, mi = int(m.group(1)), int(m.group(2) or 0)
        if not 1 <= h <= 12 or mi > 59:
            return None
        hh, mm = h % 12 + (12 if m.group(3) == "pm" else 0), mi
    else:
        m = re.search(r"\b(\d{1,2}):(\d{2})\b(?!\s*(?:am|pm))", s)
        if m:
            hh, mm = int(m.group(1)), int(m.group(2))
        else:
            # "raat 9 baje", "shaam 6:30 baje", "9 baje" (bina subah/raat = shaam/raat maana jata hai)
            m = re.search(r"(\d{1,2})(?:[:.](\d{2}))?\s*(?:baje|bje|o'?clock)\b", s)
            if not m:
                return None
            hh, mm = int(m.group(1)), int(m.group(2) or 0)
            if not 1 <= hh <= 12:
                return None
            if re.search(r"\b(subah|savere|morning)\b", s):
                hh = hh % 12
            elif re.search(r"\b(raat|night)\b", s) and hh <= 4:
                hh = hh % 12
            elif re.search(r"\b(dopahar|dupahar|noon)\b", s):
                hh = 12 if hh == 12 else (hh + 12 if hh <= 6 else hh)
            else:
                hh = 12 if hh == 12 else hh + 12
        if hh > 23 or mm > 59:
            return None
    s = (s[:m.start()] + " " + s[m.end():]).strip()

    mon = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec"
    d = mth = y = None
    mt = re.search(rf"(\d{{1,2}})\s*[-/ ]?\s*({mon})[a-z]*(?:[\s,/-]+(\d{{4}}))?", s)
    if mt:
        d, mth, y = int(mt.group(1)), MONTHS[mt.group(2)], mt.group(3)
    else:
        mt = re.search(rf"({mon})[a-z]*\s*[-/ ]?\s*(\d{{1,2}})(?:[\s,/-]+(\d{{4}}))?", s)
        if mt:
            mth, d, y = MONTHS[mt.group(1)], int(mt.group(2)), mt.group(3)
        else:
            mt = re.search(r"(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?", s)
            if mt:
                d, mth, y = int(mt.group(1)), int(mt.group(2)), mt.group(3)

    offset = None
    if d is None:
        wd = None
        for k, names in enumerate((("monday", "mon", "somvar", "somwar"), ("tuesday", "tue", "mangalvar", "mangalwar"),
                                   ("wednesday", "wed", "budhvar", "budhwar"), ("thursday", "thu", "guruvar", "guruwar", "veervar"),
                                   ("friday", "fri", "shukravar", "shukrawar"), ("saturday", "sat", "shanivar", "shaniwar"),
                                   ("sunday", "sun", "ravivar", "raviwar", "itvaar", "itwar"))):
            if re.search(r"\b(" + "|".join(names) + r")\b", s):
                wd = k
                break
        if wd is not None:
            offset = (wd - local_now.weekday()) % 7
            if offset == 0 and local_now.replace(hour=hh, minute=mm) <= local_now:
                offset = 7
        elif re.search(r"\b(aaj|today)\b", s):
            offset = 0
        elif re.search(r"\b(kal|tomorrow)\b", s):
            offset = 1
        elif re.search(r"\bparso\b", s):
            offset = 2
        else:
            mt = re.search(r"(\d{1,3})\s*(din|day|days)\b", s)
            if mt:
                offset = int(mt.group(1))
    try:
        if d is not None:
            if y:
                yy = int(y)
                yy = yy + 2000 if yy < 100 else yy
                dt = datetime(yy, mth, d, hh, mm, tzinfo=IST)
            else:
                dt = datetime(local_now.year, mth, d, hh, mm, tzinfo=IST)
                if dt < local_now - timedelta(days=30):
                    dt = datetime(local_now.year + 1, mth, d, hh, mm, tzinfo=IST)
        else:
            dt = (local_now + timedelta(days=offset or 0)).replace(hour=hh, minute=mm, second=0, microsecond=0)
            if offset is None and dt <= local_now:
                dt += timedelta(days=1)
    except ValueError:
        return None
    return dt.astimezone(timezone.utc)


def winner_at_days(days: int) -> datetime:
    """Aaj se `days` din baad, raat 9 baje (IST) -> UTC."""
    local = (datetime.now(IST) + timedelta(days=days)).replace(hour=21, minute=0, second=0, microsecond=0)
    return local.astimezone(timezone.utc)


def winner_time_flags(wa: Optional[datetime]) -> dict:
    """Winner time badalne par reminder flags reset."""
    if not wa:
        return {"admin_pinged": False, "users_reminded": True}
    return {"admin_pinged": False, "users_reminded": (wa - now_utc()) < timedelta(hours=1)}


def entries_closed(gw: dict) -> bool:
    wa = (gw or {}).get("winner_at")
    if not (gw.get("close_entries") and wa):
        return False
    if wa.tzinfo is None:
        wa = wa.replace(tzinfo=timezone.utc)
    return wa <= now_utc()


# ---------------------------------------------------------------- giveaway: admin cards
def draft_gw(data: dict) -> dict:
    wa = data.get("winner_at")
    if isinstance(wa, str):
        wa = datetime.fromisoformat(wa)
    return {
        "code": data["code"],
        "links": data.get("links") or [],
        "note": data.get("note"),
        "winner_at": wa,
        "close_entries": bool(data.get("close_entries")),
        "admin_message": data.get("admin_message"),
        "spins": int(data.get("spins") or 0),
        "pts": int(data.get("pts") or 0),
    }


def giveaway_summary(gw: dict) -> str:
    links = gw_links(gw)
    names = ", ".join(esc(link_label(l.get("label"), l["url"])) for l in links) or "—"
    wa = gw.get("winner_at")
    lines = [
        f"🔑 Code: <code>{esc(gw.get('code'))}</code>",
        f"📍 Links: {names}",
        f"📝 Note: {gw['note']}" if gw.get("note") else "📝 Note: —",
        f"⏰ Winner time: <b>{esc(fmt_when(wa))}</b>" if wa else "⏰ Winner time: —",
        f"🔒 Winner time par entries band: {'✅ ON' if gw.get('close_entries') else 'OFF'}",
        f"📩 Admin message: {'✅ set' if gw.get('admin_message') else '—'}",
        f"🎡 Spin (entry karne wale sabko): <b>{int(gw.get('spins') or 0)}</b>",
        f"💰 Points (entry karne wale sabko): <b>{int(gw.get('pts') or 0)}</b>",
    ]
    return "\n".join(lines)


def add_skip_kb(skip_cb: str) -> InlineKeyboardMarkup:
    return kb([btn("⏭ Skip", f"adm:{skip_cb}")], [btn("❌ Cancel", "adm:home")])


def time_quick_rows() -> list:
    first = []
    if winner_at_days(0) > now_utc():
        first.append(btn("🌙 Aaj 9 PM", "adm:wt:0"))
    first.append(btn("🌅 Kal 9 PM", "adm:wt:1"))
    return [first, [btn("📅 3 din baad 9 PM", "adm:wt:3"), btn("📅 7 din baad 9 PM", "adm:wt:7")]]


def add_time_kb() -> InlineKeyboardMarkup:
    return kb(*time_quick_rows(), [btn("⏭ Skip", "adm:add_skiptime")], [btn("❌ Cancel", "adm:home")])


def add_confirm_card(data: dict) -> tuple:
    gw = draft_gw(data)
    text = "👀 <b>Preview — Giveaway publish karein?</b>\n\n" + giveaway_summary(gw)
    if data.get("reset"):
        text += "\n\n⚠️ Purana giveaway aur sabhi purani entries delete hongi."
    if gw["links"] or gw["note"]:
        text += "\n\n📣 Channel par post bhi jayegi."
    rows = [[btn("✅ Publish Giveaway", "adm:add_publish")], [btn(f"🎡 Spin dena: {gw['spins']} (tap = badlo)", "adm:gws_cyc")],
            [btn(f"💰 Entry points: {gw['pts']} (tap = likho)", "adm:gwp_ask")]]
    if gw["winner_at"]:
        rows.append([btn("🔒 Entries band at winner time: " + ("ON ✅" if gw["close_entries"] else "OFF"), "adm:add_tgl")])
    rows.append([btn("❌ Cancel", "adm:home")])
    return text, kb(*rows)


async def start_add_flow(cb: CallbackQuery, reset: bool) -> None:
    await set_state(ADMIN_ID, "admin_add_code", {"reset": reset})
    await safe_edit(
        cb,
        "➕ <b>Add Giveaway Code</b>\n\n"
        "Step 1/5 — Naya <b>giveaway code</b> bhejein (jo users ko sahi jagah se milega):\n\n" + RISKY_HINT
        + ("\n\n⚠️ <i>Purana giveaway aur purani entries delete hongi.</i>" if reset else ""),
        admin_cancel_kb(),
    )


async def edit_card(gw: dict, note: str = "") -> tuple:
    n = await entries.count_documents({})
    text = (
        (note + "\n\n" if note else "")
        + "✏️ <b>Edit Giveaway</b>\n\n"
        + giveaway_summary(gw)
        + f"\n🎟 Entries: <b>{n}</b>\n\nJo badalna hai wo button dabayein 👇"
    )
    ent = "🔒 Entries band: " + ("ON ✅" if gw.get("close_entries") else "OFF")
    markup = kb(
        [btn("🔑 Code", "adm:ed:code"), btn("📍 Links", "adm:ed:links")],
        [btn("📝 Note", "adm:ed:note"), btn("⏰ Winner Time", "adm:ed:time")],
        [btn("📩 Message", "adm:ed:msg"), btn(ent, "adm:ed_tgl")],
        [btn(f"🎡 Spin (entry par): {int(gw.get('spins') or 0)} — tap = badlo", "adm:gwsp_cyc")],
        [btn(f"💰 Points (entry par): {int(gw.get('pts') or 0)} — tap = badlo", "adm:ed:pts")],
        [btn("📣 Repost Post", "adm:repost")],
        [btn("⬅️ Admin Panel", "adm:home")],
    )
    return text, markup


def win_pick_prompt(n_entries: int, k: int) -> str:
    who = "Winner ki" if k == 0 else f"Winner #{k + 1} ki"
    return (
        "🏆 <b>Select Winner</b>\n\n"
        f"Current entries: <b>{n_entries}</b>\n\n"
        f"Step 1/2 — {who} <b>Telegram ID</b> bhejein (sirf number),\n"
        "ya neeche <b>Random Pick</b> dabayein (tickets ke hisaab se weighted):"
    )


async def win_confirm_card(lst: list) -> tuple:
    rows = []
    for i, x in enumerate(lst, 1):
        u = await users.find_one({"_id": x["id"]}) or {}
        entry = await entries.find_one({"_id": x["id"]})
        ent = f"✅ tickets: {entry.get('tickets', 1)}" if entry else "❌ entry nahi daali"
        rnd = " 🎲" if x.get("random") else ""
        rows.append(
            f"{i}. {esc(u.get('name'))} (<code>{x['id']}</code>){rnd}\n"
            f"   🎟 {ent}\n"
            + (f"   🎁 Inaam: <b>{esc(prize_label(x['code']))}</b>" if prize_points(x['code']) else f"   🎁 Code: <code>{esc(x['code'])}</code>")
        )
    n_targets = len(await non_winner_ids({x["id"] for x in lst}))
    gw = await get_giveaway()
    text = (
        "🏆 <b>Confirm " + ("Winners" if len(lst) > 1 else "Winner") + "</b>\n\n"
        + "\n\n".join(rows)
        + f"\n\n📨 Non-winners ko message jayega: <b>{n_targets}</b>\n"
        f"🔑 Giveaway ka data delete hoga: {'✅' if gw else '— (set nahi hai)'}\n\n"
        "Confirm karne par:\n"
        "1️⃣ Har winner ke DM me uska code jayega (₹ likha ho to points seedha wallet me)\n"
        "2️⃣ Baaki sabko winner-announcement jayega\n"
        "3️⃣ Giveaway ka poora data (code, links, entries) delete ho jayega\n"
        "4️⃣ Channel par winner proof post hoga\n\n"
        "<b>Ye action undo nahi hota.</b>"
    )
    brows = [[btn("✅ Confirm & Declare", "adm:win_go")]]
    rr = [btn(f"🔄 #{i} badlo", f"adm:win_rr:{i - 1}") for i in range(1, len(lst) + 1)]
    for c0 in range(0, len(rr), 3):
        brows.append(rr[c0:c0 + 3])
    if len(lst) < MAX_WINNERS:
        brows.append([btn("➕ Ek aur winner", "adm:win_more")])
    brows.append([btn("❌ Cancel", "adm:home")])
    return text, kb(*brows)


# ---------------------------------------------------------------- giveaway: channel post helpers
async def send_giveaway_post(gw: dict) -> Optional[int]:
    res, msg = await deliver_result(
        TASK_CHANNEL_ID,
        lambda cid: bot.send_message(cid, giveaway_post_text(gw), reply_markup=giveaway_post_kb(gw)),
    )
    return msg.message_id if res == OK and msg else None


async def drop_channel_post(msg_id) -> bool:
    if not msg_id:
        return False
    try:
        await bot.delete_message(TASK_CHANNEL_ID, int(msg_id))
        return True
    except TelegramAPIError:
        return False


async def refresh_channel_post(gw: dict) -> str:
    mid = gw.get("post_msg_id")
    if not mid:
        return "— (channel post nahi hai, 📣 Repost karein)"
    try:
        await bot.edit_message_text(
            giveaway_post_text(gw), chat_id=TASK_CHANNEL_ID, message_id=int(mid), reply_markup=giveaway_post_kb(gw)
        )
        return "✅ update ho gayi"
    except TelegramBadRequest as e:
        if "not modified" in str(e).lower():
            return "✅ (pehle jaisi hi hai)"
        return "⚠️ update nahi hui (📣 Repost use karein)"
    except TelegramAPIError:
        return "⚠️ update nahi hui (📣 Repost use karein)"


async def close_channel_post(gw: Optional[dict]) -> None:
    """Winner declare hone par purani giveaway post 'khatam' ho jati hai (links/buttons hat jate hain)."""
    mid = (gw or {}).get("post_msg_id")
    if not mid:
        return
    try:
        await bot.edit_message_text(
            "🏁 <b>This giveaway has ended</b>\n\n"
            "🏆 Winner announced — proof is posted on the channel.\n\n"
            "🤖 Stay with the bot for the next one 👇",
            chat_id=TASK_CHANNEL_ID,
            message_id=int(mid),
            reply_markup=kb([btn("🤖 Open bot", url=f"https://t.me/{BOT_USERNAME}")]),
        )
    except TelegramAPIError:
        pass


async def _delayed_gw_post(doc: dict) -> None:
    await asyncio.sleep(APP_HEADSTART_SEC)
    cur = await get_giveaway()
    # created_at ko compare nahi karte — Mongo milliseconds tak hi rakhta hai, isliye wo kabhi match nahi hota tha
    # aur post chupchaap ruk jati thi. Ab har giveaway ka apna "rev" token hai.
    if not cur or cur.get("rev") != doc.get("rev") or cur.get("closing"):
        return
    mid = await send_giveaway_post(cur)
    if mid:
        await config.update_one({"_id": "giveaway"}, {"$set": {"post_msg_id": mid}})
    else:
        await notify_admin("⚠️ Giveaway channel post nahi gayi (bot ko channel me admin banayein)")


async def publish_giveaway(data: dict) -> str:
    d = draft_gw(data)
    links = d["links"]
    old = await get_giveaway() or {}
    if data.get("reset"):
        await drop_channel_post(old.get("post_msg_id"))
        await entries.delete_many({})
        await users.update_many({}, {"$set": {"wrong_count": 0, "locked_until": None}})
    doc = {
        "_id": "giveaway",
        "code": d["code"],
        "admin_message": d["admin_message"],
        "links": links,
        "video_url": links[0]["url"] if links else None,
        "note": d["note"],
        "winner_at": d["winner_at"],
        "close_entries": d["close_entries"],
        "spins": int(d.get("spins") or 0),
        "pts": int(d.get("pts") or 0),
        "created_at": now_utc(),
        "rev": secrets.token_hex(6),
        "closing": False,
        "post_msg_id": None,
        **winner_time_flags(d["winner_at"]),
    }
    await config.replace_one({"_id": "giveaway"}, doc, upsert=True)
    live_state["v"] += 1
    post_line = ""
    app_push("🎁 Naya Giveaway LIVE!", "Code dhundo aur entry karo — jaldi!", "/?tab=giveaway")
    if (links or doc["note"]) and APP_HEADSTART_SEC > 0:
        spawn(_delayed_gw_post(doc))
        post_line = f"\n📣 Channel post {APP_HEADSTART_SEC} sec baad jayegi (pehle app users ko notification)"
    elif links or doc["note"]:
        mid = await send_giveaway_post(doc)
        if mid:
            await config.update_one({"_id": "giveaway"}, {"$set": {"post_msg_id": mid}})
        post_line = "\n📣 Channel post: " + ("✅ ho gayi" if mid else "⚠️ nahi gayi (bot ko channel me admin banayein)")
    n = await entries.count_documents({})
    return "✅ <b>Giveaway set ho gaya!</b>\n\n" + giveaway_summary(doc) + f"\n🎟 Maujooda entries: <b>{n}</b>" + post_line


# ======================================================================
#  ADMIN: STEP-BY-STEP INPUTS HANDLER (state machine)
# ======================================================================
RISKY_STATES = {"admin_add_links", "admin_add_note", "admin_add_msg", "admin_bc_msg", "admin_drop_label", "admin_notice",
                "admin_edit_links", "admin_edit_note", "admin_edit_msg", "admin_ad_new", "admin_ad_edit"}


async def risky_block(m: Message, name: str, data: dict) -> bool:
    """Admin ke public text me risky shabd ho to pehli baar rok kar batao; same text dobara bheje to jaane do."""
    if name not in RISKY_STATES or not RISKY_HINT:     # v0: chetavni band
        return False
    if name == "admin_ad_new" and AD_FIELDS[int(data.get("i", 0))] not in ("title", "desc", "btns"):
        return False
    if name == "admin_ad_edit" and data.get("f") not in ("title", "desc", "btns"):
        return False
    txt = m.text or m.caption or ""
    found = risky_words(txt)
    if not found:
        return False
    h = hashlib.sha1(txt.encode("utf-8")).hexdigest()[:12]
    if data.get("_rw") == h:
        return False
    await set_state(ADMIN_ID, name, {**data, "_rw": h}, ttl_min=60)
    await m.answer(risky_warn(found))
    return True


@tx
async def handle_admin_state(m: Message, st: dict) -> None:
    name, data = st["name"], st.get("data", {})
    if await risky_block(m, name, data):
        return
    if name.startswith(("admin_ad_", "admin_spin_")):
        await handle_admin_v5(m, st)
        return
    if name in ("admin_monetag_links", "admin_monetag_tag"):
        txt = (m.text or "").strip()
        if name == "admin_monetag_links":
            if txt.lower() == "reset":
                links, bad = [], []
            else:
                links, bad = parse_direct_links(txt)
                if bad or not links:
                    await m.answer("❌ Ye link sahi nahi: " + esc(", ".join(bad[:3]) or "—") + "\nHar line me ek <code>https://</code> link bhejo.")
                    return
            ADS_CFG["direct"] = links
        else:
            pt = parse_ad_tag(txt)
            if not pt:
                await m.answer("❌ Code samajh nahi aaya — Monetag se poora banner code copy karke paste karo (ya sirf zone number).")
                return
            ADS_CFG["banner_src"], ADS_CFG["banner_zone"] = pt
        await clear_state(ADMIN_ID)
        await ads_save()
        await m.answer("✅ Save ho gaya\n\n" + ads_status_text(), disable_web_page_preview=True)
        return

    # ---- Add Giveaway: step 1 (code)
    if name == "admin_add_code":
        if not m.text or not m.text.strip():
            await m.answer("⚠️ Code text me bhejein.")
            return
        code = m.text.strip()
        await set_state(ADMIN_ID, "admin_add_links", {**data, "code": code})
        await m.answer(
            f"✅ Code mil gaya: <code>{esc(code)}</code>\n\n" + ADD_LINKS_PROMPT,
            reply_markup=add_skip_kb("add_skiplinks"),
        )

    # ---- Add Giveaway: step 2 (links)
    elif name == "admin_add_links":
        links, bad = parse_links(m.text or "")
        if not links:
            await m.answer(LINKS_ERR, reply_markup=add_skip_kb("add_skiplinks"))
            return
        await set_state(ADMIN_ID, "admin_add_note", {**data, "links": links})
        names = ", ".join(esc(link_label(l.get("label"), l["url"])) for l in links)
        extra = f"\n⚠️ {bad} link galat tha, hata diya." if bad else ""
        await m.answer(
            f"✅ {len(links)} link mil gaye: <b>{names}</b>{extra}\n\n" + add_note_prompt(True),
            reply_markup=add_skip_kb("add_skipnote"),
        )

    # ---- Add Giveaway: step 3 (note)
    elif name == "admin_add_note":
        if not m.text or not m.text.strip():
            await m.answer("⚠️ Note text me bhejein, ya Skip dabayein.", reply_markup=add_skip_kb("add_skipnote"))
            return
        if len(m.text) > MAX_NOTE:
            await m.answer(f"⚠️ Note bahut lamba hai (max {MAX_NOTE} characters). Chhota karke bhejein.")
            return
        await set_state(ADMIN_ID, "admin_add_time", {**data, "note": m.html_text})
        await m.answer("✅ Note mil gaya.\n\n" + ADD_TIME_PROMPT, reply_markup=add_time_kb())

    # ---- Add Giveaway: step 4 (winner time)
    elif name == "admin_add_time":
        wa = parse_winner_time(m.text or "")
        if not wa or wa <= now_utc():
            await m.answer(TIME_ERR, reply_markup=add_time_kb())
            return
        await set_state(ADMIN_ID, "admin_add_msg", {**data, "winner_at": wa.isoformat()})
        await m.answer(
            f"✅ Winner time: <b>{esc(fmt_when(wa))}</b>\n\n" + ADD_MSG_PROMPT,
            reply_markup=add_skip_kb("add_skipmsg"),
        )

    # ---- Add Giveaway: step 5 (admin message) -> preview
    elif name == "admin_add_msg":
        if not m.text:
            await m.answer("⚠️ Message text me bhejein, ya Skip dabayein.", reply_markup=add_skip_kb("add_skipmsg"))
            return
        nd = {**data, "admin_message": m.html_text}
        await set_state(ADMIN_ID, "admin_add_confirm", nd)
        text, markup = add_confirm_card(nd)
        await m.answer(text, reply_markup=markup)

    elif name == "admin_add_pts":           # v0: naya giveaway — entry points likh kar
        v = parse_gw_pts(m.text or "")
        if v is None:
            await m.answer(f"⚠️ Sirf number bhejo (0 se {GW_PTS_MAX} tak), jaise <code>50</code>.")
            return
        nd = {**data, "pts": v}
        await set_state(ADMIN_ID, "admin_add_confirm", nd)
        text, markup = add_confirm_card(nd)
        await m.answer(text, reply_markup=markup)

    # ---- Edit Giveaway: ek field
    elif name.startswith("admin_edit_"):
        field = name[len("admin_edit_"):]
        gw = await get_giveaway()
        if not gw or gw.get("closing"):
            await clear_state(ADMIN_ID)
            await m.answer("⚠️ Abhi koi active giveaway nahi hai.", reply_markup=admin_back_kb())
            return
        txt = (m.text or "").strip()
        if not txt:
            await m.answer("⚠️ Text me bhejein.")
            return
        upd, refresh = {}, False
        if field == "code":
            upd = {"code": txt}
        elif field == "links":
            links, bad = parse_links(txt)
            if not links:
                await m.answer(LINKS_ERR)
                return
            upd, refresh = {"links": links, "video_url": links[0]["url"]}, True
        elif field == "note":
            if len(txt) > MAX_NOTE:
                await m.answer(f"⚠️ Note bahut lamba hai (max {MAX_NOTE} characters).")
                return
            upd, refresh = {"note": m.html_text}, True
        elif field == "time":
            wa = parse_winner_time(txt)
            if not wa or wa <= now_utc():
                await m.answer(TIME_ERR, reply_markup=kb(*time_quick_rows(), [btn("↩️ Wapas", "adm:edit")]))
                return
            upd, refresh = {"winner_at": wa, **winner_time_flags(wa)}, True
        elif field == "msg":
            upd = {"admin_message": m.html_text}
        elif field == "pts":
            v = parse_gw_pts(txt)
            if v is None:
                await m.answer(f"⚠️ Sirf number bhejo (0 se {GW_PTS_MAX} tak), jaise <code>50</code>.")
                return
            upd, refresh = {"pts": v}, True
        else:
            await clear_state(ADMIN_ID)
            return
        await clear_state(ADMIN_ID)
        await config.update_one({"_id": "giveaway"}, {"$set": upd})
        live_state["v"] += 1
        gw.update(upd)
        note = "✅ <b>Update ho gaya!</b>"
        if refresh:
            note += "\n📣 Channel post: " + await refresh_channel_post(gw)
        text, markup = await edit_card(gw, note)
        await m.answer(text, reply_markup=markup)

    # ---- Select Winner: step 1 (ID)
    elif name == "admin_win_id":
        try:
            wid = int((m.text or "").strip())
        except ValueError:
            await m.answer("⚠️ Sirf number wali Telegram ID bhejein.")
            return
        lst = list(data.get("list", []))
        if any(x["id"] == wid for x in lst):
            await m.answer("⚠️ Ye winner pehle hi chuna ja chuka hai. Dusri ID bhejein:")
            return
        u = await users.find_one({"_id": wid})
        if not u:
            await m.answer(
                "⚠️ Ye ID bot ke database me nahi mili. User ko pehle bot par /start karna hoga.\n"
                "Sahi ID bhejein:"
            )
            return
        await set_state(ADMIN_ID, "admin_win_code", {"winner_id": wid, "list": lst})
        await m.answer(
            f"👤 Winner: <b>{esc(u.get('name'))}</b> (<code>{wid}</code>)\n\n"
            "Step 2/2 — <b>Inaam chuno</b> 👇 (code ki zaroorat nahi — points seedha winner ke wallet me).\n"
            "Asli redeem code dena ho to wo bhi bhej sakte ho.",
            reply_markup=win_prize_kb(),
        )

    # ---- Select Winner: step 2 (redeem code) -> confirm card
    elif name == "admin_win_code":
        if not m.text or not m.text.strip():
            await m.answer("⚠️ Redeem code text me bhejein.")
            return
        code = m.text.strip()
        if data.get("multi"):
            if not prize_points(code):
                await m.answer("⚠️ Kai winner ek saath hain — neeche ke 💰 button se inaam chuno (ya <code>₹20</code> likho).",
                               reply_markup=win_prize_kb())
                return
            ids_ = [int(x) for x in data["multi"]]
        else:
            ids_ = [int(data["winner_id"])]
        lst = list(data.get("list", [])) + [{"id": x, "code": code, "random": bool(data.get("random"))} for x in ids_]
        await set_state(ADMIN_ID, "admin_win_confirm", {"list": lst, "skip": list(data.get("skip", []))})
        text, markup = await win_confirm_card(lst)
        await m.answer(text, reply_markup=markup)

    # ---- Broadcast: message mil gaya -> optional button
    elif name == "admin_bc_msg":
        await set_state(ADMIN_ID, "admin_bc_btn", {"chat_id": m.chat.id, "message_id": m.message_id})
        await m.reply(
            "🔘 <b>Button chahiye?</b> (sponsor promo ke liye link button)\n\n"
            "Is format me bhejein:\n<code>Button Text | https://link.com</code>\n\n"
            "ya neeche <b>Skip</b> dabayein.",
            reply_markup=kb([btn("⏭ Skip (bina button)", "adm:bc_skip")], [btn("❌ Cancel", "adm:home")]),
        )

    elif name == "admin_bc_btn":
        raw = (m.text or "").strip()
        if "|" not in raw:
            await m.answer("⚠️ Format galat hai. Aise bhejein: <code>Text | https://link.com</code>")
            return
        text_part, url_part = (p.strip() for p in raw.split("|", 1))
        if not text_part or not url_part.lower().startswith(("http://", "https://")) or len(text_part) > 40:
            await m.answer("⚠️ Button text (max 40 chars) aur valid http(s) link dein.")
            return
        data = {**data, "btn_text": text_part, "btn_url": url_part}
        await set_state(ADMIN_ID, "admin_bc_seg", data)
        await m.reply("🎯 <b>Kis ko bhejna hai?</b>", reply_markup=bc_seg_kb())

    # ---- Free Code Drop: step 1 (codes)
    elif name == "admin_drop_codes":
        codes, seen = [], set()
        mp = _PTS_DROP_RE.match(m.text or "")
        if mp and 1 <= int(mp.group(1)) <= DROP_MAX_CODES and 1 <= int(mp.group(2)) <= 100000:
            codes = pts_codes(int(mp.group(1)), int(mp.group(2)))      # 💰 points drop — code nahi
        for line in ([] if codes else (m.text or "").splitlines()):
            c = line.strip()
            if c and c not in seen:
                seen.add(c)
                codes.append(c)
        if not codes:
            await m.answer("⚠️ Kam se kam ek code bhejein (har line me ek).")
            return
        if len(codes) > DROP_MAX_CODES:
            await m.answer(f"⚠️ Ek drop me max {DROP_MAX_CODES} codes allowed hain. Kam codes bhejein.")
            return
        if any(len(c) > 60 for c in codes):
            await m.answer("⚠️ Koi code 60 characters se lamba hai — check karke dobara bhejein.")
            return
        await set_state(ADMIN_ID, "admin_drop_time", {"codes": codes}, ttl_min=30)
        await m.answer(
            (f"✅ Points drop: <b>{len(codes)}</b> winners × <b>{pts(code_pts(codes[0]))}</b> (seedha wallet me).\n\n" if code_pts(codes[0])
             else f"✅ <b>{len(codes)}</b> code(s) mil gaye.\n\n")
            + "Step 2/4 — Drop <b>kab live</b> hoga? Button dabayein ya type karein:\n"
            "<code>10m</code> · <code>2h</code> · <code>9:30 PM</code> · <code>21:30</code>",
            reply_markup=kb(
                [btn("1 min", "adm:drop_t:1"), btn("5 min", "adm:drop_t:5")],
                [btn("10 min", "adm:drop_t:10"), btn("30 min", "adm:drop_t:30")],
                [btn("❌ Cancel", "adm:home")],
            ),
        )

    # ---- Free Code Drop: step 2 (time)
    elif name == "admin_drop_time":
        t = parse_drop_time(m.text or "")
        if t is None:
            await m.answer("⚠️ Time samajh nahi aaya. Aise bhejein: <code>10m</code>, <code>2h</code>, <code>9:30 PM</code>, <code>21:30</code>")
            return
        lead = (t - now_utc()).total_seconds()
        if lead < 45:
            await m.answer("⚠️ Kam se kam 1 minute baad ka time dein (teaser ke liye).")
            return
        if lead > 86400:
            await m.answer("⚠️ 24 ghante se zyada door ka time nahi de sakte.")
            return
        text, markup = await drop_mode_prompt(data["codes"], t)
        await m.answer(text, reply_markup=markup)

    # ---- Free Code Drop: step 4 (label)
    elif name == "admin_drop_label":
        label = (m.text or "").strip()
        if not label or len(label) > 60:
            await m.answer("⚠️ Label 1-60 characters ka text hona chahiye, ya Skip dabayein.")
            return
        text, markup = await drop_confirm_card(data, label)
        await m.answer(text, reply_markup=markup)

    # ---- Reward: admin code bhejta hai
    elif name == "admin_rw_code":
        code = (m.text or "").strip()
        if not code or len(code) > 200:
            await m.answer("⚠️ Redeem code text me bhejein (max 200 chars).")
            return
        rid = data["rid"]
        r = await rewards.find_one_and_update(
            {"_id": rid, "status": "requested"},
            {"$set": {"status": "sent", "sent_at": now_utc(), "code": code}},
            return_document=ReturnDocument.AFTER,
        )
        await clear_state(ADMIN_ID)
        if not r:
            await m.answer("ℹ️ Ye request ab pending nahi hai (shayad pehle hi handle ho gayi).", reply_markup=admin_back_kb())
            return
        label, unit = TRACKS[r["track"]]
        stt = await deliver(
            r["uid"],
            lambda cid: bot.send_message(
                cid,
                f"🎁 <b>Aapka ₹{r['amount']} Redeem Code aa gaya!</b>\n\n<code>{esc(code)}</code>\n\n"
                f"({label}: {r['target']} {unit} card)\n"
                "👆 Tap karke copy karein aur Google Play Store me redeem karein. Mubarak ho! 🎉",
                reply_markup=kb([btn("📱 Open App", web_app=WEBSITE_URL)]),
            ),
        )
        if stt != OK:  # DM nahi gaya -> wapas pending
            await rewards.update_one({"_id": rid}, {"$set": {"status": "requested"}, "$unset": {"code": ""}})
            await m.answer("❌ User ko DM nahi ja paya (bot block/delete). Request pending hi hai.", reply_markup=admin_back_kb())
            return
        site_invalidate(r["uid"])
        await m.answer(f"✅ ₹{r['amount']} code bhej diya aur card 'Redeemed' ho gaya.", reply_markup=admin_back_kb())
        await safe_log(f"🎁 <b>Reward Sent</b> — ₹{r['amount']} ({label} {r['target']}) → <code>{r['uid']}</code>")

    # ---- Reward cards config
    elif name in ("admin_rwcfg_streak", "admin_rwcfg_refer"):
        track = name.rsplit("_", 1)[1]
        cards = parse_cards(m.text or "")
        if not cards:
            await m.answer("⚠️ Format galat. Aise bhejein: <code>20:10, 50:20, 100:40</code> (targets badhte hue, max 8).")
            return
        REWARD_CFG[track] = cards
        cfg_doc = {k: REWARD_CFG[k] for k in ("streak", "refer")}
        await config.replace_one({"_id": "reward_cfg"}, {"_id": "reward_cfg", **cfg_doc}, upsert=True)
        live_state["v"] += 1
        await clear_state(ADMIN_ID)
        await m.answer(f"✅ {TRACKS[track][0]} cards update ho gaye:\n{cards_text(track)}", reply_markup=admin_back_kb())

    # ---- Notice
    elif name == "admin_usr_id":
        uid_ = _parse_uid(m.text or "")
        if not uid_:
            await m.answer("⚠️ Sahi numeric ID bhejein.")
            return
        await clear_state(ADMIN_ID)
        text_, markup_ = await user_card(uid_)
        await m.answer(text_ or "⚠️ Ye ID database me nahi mili.", reply_markup=markup_ or admin_back_kb())

    elif name == "admin_del_id":
        uid_ = _parse_uid(m.text or "")
        if not uid_:
            await m.answer("⚠️ Sahi numeric ID bhejein.")
            return
        await clear_state(ADMIN_ID)
        await send_delete_card(m.chat.id, uid_)

    elif name == "admin_notice":
        text = (m.text or m.caption or "").strip()
        media_url, mtype = "", ""
        if _media_of(m):
            media_url, merr = await media_save(m)
            if merr:
                await m.answer("⚠️ " + merr)
                return
            mtype = _media_of(m)[0]
        if not text and not media_url:
            await m.answer("⚠️ Pehli line = title, neeche poori jankari. Photo/video bhi bhej sakte ho (caption me text).")
            return
        first, _, rest = text.partition("\n")
        await notice_publish(first.strip()[:100] or "📣 Naya update", rest.strip(), media_url, mtype)
        await clear_state(ADMIN_ID)
        await m.answer("✅ Notification bhej diya — app/Mini App ke 🔔 me dikhega aur phone par bhi aayega.", reply_markup=admin_back_kb())

    # ---- Add Sponsor: step 1 (channel id)
    elif name == "admin_sp_id":
        try:
            cid = int((m.text or "").strip())
        except ValueError:
            await m.answer("⚠️ Channel ID number me bhejein (jaise -1001234567890).")
            return
        try:
            chat = await bot.get_chat(cid)
            me = await bot.get_chat_member(cid, bot.id)
        except TelegramAPIError:
            await m.answer("⚠️ Bot is channel me nahi hai. Pehle bot ko channel me <b>Admin</b> banayein, phir ID bhejein.")
            return
        if me.status not in ("administrator", "creator"):
            await m.answer("⚠️ Bot channel me Admin nahi hai. Admin banakar dobara ID bhejein.")
            return
        title = chat.title or "Sponsor"
        await set_state(ADMIN_ID, "admin_sp_link", {"chat_id": cid, "title": title})
        await m.answer(
            f"✅ Channel mil gaya: <b>{esc(title)}</b>\n\n"
            "Step 2/2 — Ab is channel ka <b>join link</b> bhejein (https://t.me/...):",
            reply_markup=admin_cancel_kb(),
        )

    # ---- Add Sponsor: step 2 (invite link)
    elif name == "admin_sp_link":
        link = (m.text or "").strip()
        if not link.lower().startswith(("https://t.me/", "http://t.me/", "https://telegram.me/")):
            await m.answer("⚠️ Valid Telegram link bhejein (https://t.me/...).")
            return
        await sponsors.replace_one(
            {"_id": int(data["chat_id"])},
            {
                "_id": int(data["chat_id"]),
                "title": data["title"],
                "link": link,
                "active": True,
                "added_at": now_utc(),
            },
            upsert=True,
        )
        await clear_state(ADMIN_ID)
        await m.answer(
            f"✅ Sponsor add ho gaya: <b>{esc(data['title'])}</b>\n\n"
            "Ab users ko code dene se pehle ye channel join karna hoga. "
            "Website par bhi ye sponsor dikhega 🌐",
            reply_markup=admin_back_kb(),
        )


# ======================================================================
#  CATCH-ALL MESSAGE ROUTER  (state ke hisaab se)
# ======================================================================
# ======================================================================
#  v4: ADMIN / STAFF COMMANDS  (/balance /adjust /refs /dash)
# ======================================================================
async def sum_field(coll, match: dict, field: str) -> int:
    cur = await coll.aggregate([{"$match": match}, {"$group": {"_id": None, "t": {"$sum": f"${field}"}}}])
    rows = [d async for d in cur]
    return int(rows[0]["t"]) if rows else 0


def today_start_utc() -> datetime:
    return datetime.now(IST).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)


async def dash_text() -> str:
    t0 = today_start_utc()
    new_users = await users.count_documents({"joined_at": {"$gte": t0}})
    q_today = await referrals.count_documents({"qualified_at": {"$gte": t0}})
    ok_today = await referrals.count_documents({"credited_at": {"$gte": t0}})
    wd_req = await withdrawals.count_documents({"created_at": {"$gte": t0}})
    paid_today_n = await withdrawals.count_documents({"paid_at": {"$gte": t0}})
    paid_today_p = await sum_field(withdrawals, {"paid_at": {"$gte": t0}}, "amount_p")
    paid_p, paid_n = await paid_stats()
    liab = await sum_field(users, {}, "balance_p")
    n_pw = await withdrawals.count_documents({"status": "pending"})
    return (
        f"📅 <b>Aaj ka Dashboard</b> <i>({datetime.now(IST).strftime('%d %b')})</i>\n\n"
        f"👥 Naye users: <b>{new_users}</b>\n"
        f"🤝 Naye refers (pending me gaye): <b>{q_today}</b>\n"
        f"✅ Refers pakke hue: <b>{ok_today}</b>\n"
        f"💸 Withdraw requests: <b>{wd_req}</b>  (abhi pending: {n_pw})\n"
        f"✅ Aaj paid: <b>{paid_today_n}</b> · {rs(paid_today_p)}\n\n"
        f"📊 Ab tak total paid: <b>{rs(paid_p)}</b> ({paid_n})\n"
        f"💼 Sabke balance ka total: <b>{rs(liab)}</b>"
    )


async def reel_report_text() -> str:
    """🎬 #ASB10KChallenge: roz ki poori report ek jagah — admin ise copy karke reel banane wale ko bhejta hai."""
    t0 = today_start_utc()
    y0 = t0 - timedelta(days=1)
    app_q = {"app_user": True}
    tg_q = {"app_user": {"$ne": True}}
    total = await users.count_documents({})
    tg_n, app_n = await users.count_documents(tg_q), await users.count_documents(app_q)
    new_tg = await users.count_documents({**tg_q, "joined_at": {"$gte": t0}})
    new_app = await users.count_documents({**app_q, "joined_at": {"$gte": t0}})
    new_y = await users.count_documents({"joined_at": {"$gte": y0, "$lt": t0}})
    verified = await users.count_documents({"verified": True})
    active = await users.count_documents({"last_seen": {"$gte": t0}})
    refs = await referrals.count_documents({"status": "credited"})
    refs_today = await referrals.count_documents({"credited_at": {"$gte": t0}})
    top_line = "—"
    try:
        rows = [r async for r in await referrals.aggregate([
            {"$match": {"credited_at": {"$gte": t0}}}, {"$group": {"_id": "$ref", "n": {"$sum": 1}}}, {"$sort": {"n": -1}}, {"$limit": 3}])]
        if rows:
            names = {u["_id"]: u.get("name") async for u in users.find({"_id": {"$in": [r["_id"] for r in rows]}}, {"name": 1})}
            top_line = ", ".join(f"{disp_name(names.get(r['_id']), 20) or 'User'} ({r['n']})" for r in rows)
    except Exception:
        logger.exception("reel report top")
    claims = []
    async for c in drop_claims.find({"at": {"$gte": y0}, "rank": {"$ne": None}}).sort("at", 1).limit(15):
        when = "aaj" if c.get("at") and c["at"] >= t0 else "kal"
        claims.append(f"{disp_name(c.get('name'), 22) or 'User'} (#{c.get('drop')}, {when})")
    gw = await get_giveaway()
    if gw and not gw.get("closing"):
        gw_line = f"🟢 Live · {await entries.count_documents({})} entries" + (f" · result {fmt_when(gw['winner_at'])}" if gw.get("winner_at") else "")
    else:
        gw_line = "🔴 Abhi koi live nahi"
    n_win = await winners.count_documents({})
    liab = await sum_field(users, {}, "balance_p")
    paid_p, paid_n = await paid_stats()
    n_pw = await withdrawals.count_documents({"status": "pending"})
    given = await sum_field(ledger, {"at": {"$gte": t0}, "amount_p": {"$gt": 0}, "type": {"$nin": ["refund", "admin_adjust"]}}, "amount_p")
    vids_today = await vids.count_documents({"at": {"$gte": t0}}) if vids is not None else 0
    gday_q = {"gday.d": today_ist(), "gday.s": {"$gt": 0}}
    gm_users = await users.count_documents(gday_q)
    gm_min = (await sum_field(users, gday_q, "gday.s")) // 60
    return (
        f"🎬 #ASB10KChallenge — Report ({datetime.now(IST).strftime('%d %b, %I:%M %p')})\n\n"
        f"👥 Total users: {total:,} / 10,000  (aaj +{new_tg + new_app}, kal +{new_y})\n"
        f"   • Telegram bot: {tg_n:,} (aaj +{new_tg})\n"
        f"   • App: {app_n:,} (aaj +{new_app})\n"
        f"🛡 Verified: {verified:,}  ·  🟢 Aaj active: {active:,}\n"
        f"🤝 Pakke refer: {refs:,} (aaj +{refs_today})\n"
        f"⭐ Aaj ke top inviter: {top_line}\n"
        f"⚡ Free code claim (kal + aaj): {', '.join(claims) if claims else 'koi nahi'}\n"
        f"🎁 Giveaway: {gw_line}\n"
        f"🏆 Ab tak winners: {n_win}\n"
        f"💼 Users ke wallet me: {rs(liab)} ({liab:,} pts)\n"
        f"💸 Ab tak redeem / paid: {rs(paid_p)} ({paid_n})  ·  pending: {n_pw}\n"
        f"🎡 Aaj users ko diye points: {given:,} pts ({rs(given)})\n"
        f"🎬 Aaj videos aayi: {vids_today}\n"
        f"🎮 Aaj online games khele: {gm_users} log · {gm_min} min (GameMonetize se milao)\n\n"
        f"💰 Aaj ki kamai (Monetag / ads): ₹____\n"
        f"💬 Comments jo dikhane hain: ____\n"
        f"😊 Mood (khush / naraz / rona / shocked): ____"
    )


@router.message(Command("reel"))
async def cmd_reel(m: Message):
    if is_admin(m.from_user.id):
        await m.answer(f"<pre>{esc(await reel_report_text())}</pre>\n👆 Isko daba kar copy karo, khaali jagah bharo aur bhej do.")


# ======================================================================
#  🎥 REEL VIDEO APNE AAP: /reelmake -> GitHub Actions video banata hai -> admin ke Telegram par aati hai
#  Koyeb par sirf data jutta hai aur GitHub ko ek chhoti request jaati hai (video yahan nahi banti).
# ======================================================================
GH_TOKEN = os.getenv("GH_TOKEN", "").strip()
GH_REPO = os.getenv("GH_REPO", "asbhaibsr/ASBFreeCodesBot").strip()
REEL_WORKFLOW = os.getenv("REEL_WORKFLOW", "reel.yml").strip()
REEL_START = os.getenv("REEL_START", "2026-12-03").strip()          # Day 1 ki tareekh
REEL_MOODS = {"khush": "😊 Khush", "naraz": "😤 Naraz", "rona": "😢 Udaas", "shocked": "😲 Shocked"}


def reel_day_no() -> int:
    try:
        d0 = datetime.strptime(REEL_START, "%Y-%m-%d").date()
    except ValueError:
        return 1
    return max(1, (datetime.now(IST).date() - d0).days + 1)


async def reel_data(day: Optional[int] = None) -> dict:
    """Reel ke liye aaj ka data database se (admin ko kuch copy nahi karna)."""
    t0 = today_start_utc()
    total = await users.count_documents({})
    app_n = await users.count_documents({"app_user": True})
    new_today = await users.count_documents({"joined_at": {"$gte": t0}})
    refs = await referrals.count_documents({"status": "credited"})
    refs_today = await referrals.count_documents({"credited_at": {"$gte": t0}})
    top = []
    try:
        rows = [r async for r in await referrals.aggregate([
            {"$match": {"credited_at": {"$gte": t0}}}, {"$group": {"_id": "$ref", "n": {"$sum": 1}}}, {"$sort": {"n": -1}}, {"$limit": 2}])]
        if rows:
            names = {u["_id"]: u.get("name") async for u in users.find({"_id": {"$in": [r["_id"] for r in rows]}}, {"name": 1})}
            top = [{"name": disp_name(names.get(r["_id"]), 22) or "User", "n": int(r["n"])} for r in rows]
    except Exception:
        logger.exception("reel_data top")
    claims = []
    async for c in drop_claims.find({"at": {"$gte": t0 - timedelta(days=1)}, "rank": {"$ne": None}}).sort("at", -1).limit(3):
        claims.append({"name": disp_name(c.get("name"), 22) or "User", "drop": c.get("drop"),
                       "when": "aaj" if c.get("at") and c["at"] >= t0 else "kal"})
    liab = await sum_field(users, {}, "balance_p")
    paid_p, _ = await paid_stats()
    return {"day": int(day or reel_day_no()), "date": datetime.now(IST).strftime("%d %b %Y").upper(), "goal": 10000,
            "users": total, "users_prev": max(0, total - new_today), "tg": max(0, total - app_n), "app": app_n,
            "refs": refs, "refs_today": refs_today, "top": top, "claims": claims,
            "wallet_rs": round(liab / 100, 2), "paid_rs": round(paid_p / 100, 2), "earn_rs": 0, "comments": [], "mood": "rona"}


def reel_summary(d: dict) -> str:
    new = max(0, d["users"] - d["users_prev"])
    stars = ", ".join(f"{esc(t['name'])} ({t['n']})" for t in d.get("top") or []) or "—"
    claims = ", ".join(f"{esc(c['name'])} ({c['when']})" for c in d.get("claims") or []) or "—"
    com = "\n".join(f"   • {esc(c['name'])}: {esc(c['text'])}" for c in d.get("comments") or []) or "   —"
    return (f"🎬 <b>Day {d['day']} reel ka data</b> (apne aap)\n"
            f"👥 Users: <b>{d['users']:,}</b> (aaj +{new}) · bot {d['tg']:,} · app {d['app']:,}\n"
            f"🤝 Refer: {d['refs']} (aaj +{d['refs_today']})  ·  ⭐ Stars: {stars}\n"
            f"⚡ Free code: {claims}\n"
            f"💼 Wallet: ₹{d['wallet_rs']:,}  ·  💸 Ab tak diya: ₹{d['paid_rs']:,}\n"
            f"💰 Aaj ki kamai: ₹{d['earn_rs']:,}\n💬 Comments:\n{com}\n"
            f"😊 Mood: {REEL_MOODS.get(d.get('mood'), '—')}")


async def gh_dispatch_reel(data: dict, workflow: str = "") -> tuple:
    import aiohttp
    import json as _json
    url = f"https://api.github.com/repos/{GH_REPO}/actions/workflows/{workflow or REEL_WORKFLOW}/dispatches"
    hdr = {"Authorization": f"Bearer {GH_TOKEN}", "Accept": "application/vnd.github+json",
           "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "asb-rewards-bot"}
    body = {"ref": "main", "inputs": {"data": _json.dumps(data, ensure_ascii=False)}}
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
            async with s.post(url, json=body, headers=hdr) as r:
                if r.status == 204:
                    return True, ""
                txt = (await r.text())[:200]
                hint = {401: "GH_TOKEN galat / expire", 403: "token ko Actions: write permission nahi", 404: "repo ya reel.yml nahi mila (token me ye repo chuna?)"}
                return False, f"{r.status} — {hint.get(r.status, txt)}"
    except Exception as e:
        return False, f"GitHub tak nahi pahunche ({type(e).__name__})"


REEL_FEATURES = [("redeem", "💰 Redeem (points → ₹)"), ("entry", "🎟 Giveaway entry"), ("refer", "👥 Dost bulao"),
                 ("spin", "🎡 Bonus Wheel"), ("daily", "🔥 Daily Bonus"), ("games", "🎮 ASB Games"),
                 ("creator", "📤 Creator post"), ("drops", "⚡ Free code drop"), ("tasks", "✅ Tasks")]


def reel_feat_kb():
    b = [btn(v, f"rlf:{k}") for k, v in REEL_FEATURES]
    return kb(*[b[i:i + 2] for i in range(0, len(b), 2)], [btn("✍️ Apni script se reel (images + animation)", "rlf:custom")], [btn("❌ Cancel", "rlf:x")])


async def start_reelmake(uid: int, day: Optional[int] = None) -> None:
    """v13: Day 1 / Day 2 wali reel band. Ab har reel me app ka EK feature (animated, Hindi voice script + caption ke saath)."""
    if not GH_TOKEN:
        await bot.send_message(uid, "⚙️ <b>Reel system abhi set nahi hai.</b>\nKoyeb → Environment variables me <code>GH_TOKEN</code> daalo "
                                    "(GitHub token, Actions: Read and write) aur GitHub repo secret <code>BOT_TOKEN</code>. Phir /reelmake.")
        return
    await bot.send_message(uid, "🎬 <b>Kis feature ki reel?</b>\n~25 sec · 3D sikka intro · 3D sone wale shabd · phone demo · join card\n"   # v109: naya brand look
                                "Video + voice script + caption 3-6 min me yahin.", reply_markup=reel_feat_kb())


@router.callback_query(F.data.startswith("rlf:"))
async def cb_reel_feature(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        return await cb.answer()
    key = cb.data[4:]
    if key == "x":
        await safe_edit(cb, "❌ Reel cancel.")
        return await cb.answer()
    if key == "custom":
        await set_state(cb.from_user.id, "reel_script", {}, ttl_min=30)
        await safe_edit(cb, "✍️ <b>Apni reel ki script bhejo</b> (ek hi message me, Hindi ya Hinglish):\n\n"
                            "<code>Hook: Roz points kaise kamaye? 🤔\n1. Telegram par bot kholo aur /start dabao\n2. Home par Daily check-in karo\n"
                            "3. Giveaway me code daalo, entry karo\n4. Dost ko invite karo, har dost par 20 points\n5. 500 points par UPI se ₹50 withdraw karo\n"
                            "End: Abhi search karo @ASBFreeCodesBot</code>\n\n"
                            "• Har line = video ka ek scene (max 6 + Hook + End), poori reel <b>20-30 sec</b>\n"
                            "• Jo line me likhoge wo app ki <b>images se hota hua dikhega</b> — points ginte hain, coins udte hain, gift khulta hai, "
                            "bot chat me message aata hai, Mini App ki asli screen me ungli button dabati hai (points, paisa/UPI, dost, giveaway/code, drop, wheel, "
                            "daily/streak, tasks, creator/views, video/Free Fire clip, bot/command, website, login, badge/level, contest, games…)\n"
                            "• Video ke saath <b>ElevenLabs ke liye Hindi awaaz ka script</b> (har scene ka time) + Instagram caption aayega\n\nCancel: /cancel")
        return await cb.answer()
    if key not in dict(REEL_FEATURES):
        return await cb.answer("?")
    try:
        total = await users.count_documents({})
    except Exception:
        total = 0
    data = {"feature": key, "chat": cb.from_user.id, "users": int(total), "bot": "@" + BOT_USERNAME}
    ok, err = await gh_dispatch_reel(data)
    if ok:
        await safe_edit(cb, f"🎬 <b>{esc(dict(REEL_FEATURES)[key])}</b> reel ban rahi hai… 3-6 min me video yahin aayega. ⏳")
    else:
        await safe_edit(cb, f"⚠️ GitHub ko request nahi gayi: {esc(err)}", reel_feat_kb())
    await cb.answer()


# ---- v70.2: 🎬 3D REEL — Mini App / website ke har feature ki 3D video (tools/reel3d, GitHub Actions "3D Reel")
REEL3D_WORKFLOW = os.getenv("REEL3D_WORKFLOW", "reel3d.yml").strip()


def reel3d_kb():
    b = [btn(v, f"r3d:{k}") for k, v in REEL_FEATURES]
    return kb([btn("🌟 Poora app (sab features)", "r3d:app")], *[b[i:i + 2] for i in range(0, len(b), 2)],
              [btn("✍️ Apna prompt likho (kuch bhi)", "r3d:prompt")], [btn("❌ Cancel", "r3d:x")])


async def start_reel3d(uid: int, prompt: str = "") -> None:
    if not GH_TOKEN:
        await bot.send_message(uid, "⚙️ <b>Reel system abhi set nahi hai.</b>\nKoyeb → Environment variables me <code>GH_TOKEN</code> daalo "
                                    "(GitHub token, Actions: Read and write) aur GitHub repo secret <code>BOT_TOKEN</code>. Phir /video3d.")
        return
    if prompt:
        ok, err = await gh_dispatch_reel({"prompt": prompt[:600], "chat": uid}, REEL3D_WORKFLOW)
        await bot.send_message(uid, "🎬 <b>3D reel ban rahi hai…</b> 6-10 min me yahin aayegi. ⏳" if ok else f"⚠️ GitHub ko request nahi gayi: {esc(err)}")
        return
    await bot.send_message(uid, "🎬 <b>3D reel kis cheez ki?</b>\nSikka intro → asli screen 3D phone me → sikke / gift / wheel → JOIN. ~18 sec, 1080x1920.\n"
                                "✍️ <b>Apna prompt</b>: jo likhoge usi ki reel — AI script likhta hai (koi key nahi).",
                           reply_markup=reel3d_kb())


@router.callback_query(F.data.startswith("r3d:"))
async def cb_reel3d(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        return await cb.answer()
    key = cb.data[4:]
    if key == "x":
        await safe_edit(cb, "❌ 3D reel cancel.")
        return await cb.answer()
    if key == "prompt":
        await set_state(cb.from_user.id, "reel_3d", {}, ttl_min=30)
        await safe_edit(cb, "✍️ <b>Prompt bhejo</b> (Hinglish, ek message):\n\n<code>Roz free code drop — 8 baje sabse pehle claim karo, sikkon ki baarish</code>\n\n"
                            "• App ka koi bhi feature, offer ya contest likho\n• Cancel: /cancel")
        return await cb.answer()
    if key != "app" and key not in dict(REEL_FEATURES):
        return await cb.answer("?")
    ok, err = await gh_dispatch_reel({"feature": key, "chat": cb.from_user.id}, REEL3D_WORKFLOW)
    name = "🌟 Poora app" if key == "app" else dict(REEL_FEATURES)[key]
    if ok:
        await safe_edit(cb, f"🎬 <b>{esc(name)}</b> — 3D reel ban rahi hai… 6-10 min me video yahin aayega. ⏳")
    else:
        await safe_edit(cb, f"⚠️ GitHub ko request nahi gayi: {esc(err)}", reel3d_kb())
    await cb.answer()


# ---- v80.1: 🧠 FACT VIDEO — topic ya YouTube link → Wikipedia ke facts + AI (GitHub Models, koi key nahi) → 3D video (tools/reel3d/fact.py)
FACT_WORKFLOW = os.getenv("FACT_WORKFLOW", "factvideo.yml").strip()


async def start_factvideo(uid: int, arg: str = "") -> None:
    if not GH_TOKEN:
        await bot.send_message(uid, "⚙️ <b>Video system abhi set nahi hai.</b>\nKoyeb → Environment variables me <code>GH_TOKEN</code> daalo "
                                    "(GitHub token, Actions: Read and write) aur GitHub repo secret <code>BOT_TOKEN</code>. Phir /factvideo.")
        return
    arg = re.sub(r"\s+", " ", arg or "").strip()
    if not arg:
        await set_state(uid, "reel_fact", {}, ttl_min=30)
        await bot.send_message(uid, "🧠 <b>Fact video kis cheez ki?</b> Ek message me bhejo:\n\n"
                                    "• Topic: <code>Octopus</code> · <code>Taj Mahal</code> · <code>Black hole</code>\n"
                                    "• Ya YouTube link (public video) — sirf uska <b>naam</b> topic banta hai, video copy nahi hoti\n"
                                    "• Neeche apna handle chahiye to: <code>Octopus | @ASBFreeCodesBot</code>\n\n"
                                    "Facts Wikipedia se, script AI likhta hai (koi key nahi chahiye). ~25 sec, 1080x1920. Cancel: /cancel")
        return
    topic, _, brand = arg.partition("|")
    topic, brand = topic.strip()[:300], brand.strip()[:40]
    if len(topic) < 2:
        await bot.send_message(uid, "⚠️ Topic thoda saaf likho. Jaise: <code>/factvideo Octopus</code>")
        return
    data = {"chat": uid, "brand": brand}
    data["link" if re.match(r"^https?://", topic) else "topic"] = topic
    ok, err = await gh_dispatch_reel(data, FACT_WORKFLOW)
    await bot.send_message(uid, "🧠 <b>Fact video ban rahi hai…</b> 6-12 min me video + YouTube title / description + voice script yahin aayega. ⏳"
                           if ok else f"⚠️ GitHub ko request nahi gayi: {esc(err)}")


# ---- v83: 📣 PURANE BOT KE USERS (filter bot ke ~4000) ko EK BAAR naye bot ka invite — purane bot ke hi token se (wahi bot unse
# baat kar sakta hai). Token + DB pata sirf memory me (DB / repo me kabhi nahi), message turant mita dete hain. Bhejna tabhi jab admin ✅ dabaye.
OB: dict = {}
OB_TEXT = ("👋 <b>Namaste!</b> Ye ASB ki taraf se ek zaroori khabar 🙏\n\n"
           "🎁 Hamara naya bot aa gaya hai — roz <b>FREE points</b>, free redeem code drop, giveaway aur games.\n"
           "💸 100 points = ₹1 · UPI / Google Play · bilkul free\n🔒 Hum kabhi OTP, PIN ya paise nahi maangte.\n\n👇 Abhi start karo")


def ob_kb(uid: int):
    o = OB.get(uid) or {}
    return kb([btn(f"✅ Bhejo ({o.get('n', 0):,} users)", "ob:go", style="success")], [btn("✏️ Text badlo", "ob:text"), btn("❌ Ruko", "ob:x")])


async def ob_tg(token: str, method: str, js: dict) -> dict:
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as cs:
            async with cs.post(f"https://api.telegram.org/bot{token}/{method}", json=js) as r:
                return await r.json(content_type=None)
    except Exception as e:
        return {"ok": False, "description": type(e).__name__}


async def ob_find_users(uri: str) -> dict:
    """Purane DB me users wali collection dhoondo (sirf padhna). VJ filter bot: users{id}."""
    cl = AsyncMongoClient(uri, serverSelectionTimeoutMS=8000, connectTimeoutMS=8000, tz_aware=True, appName="asb-oldbcast")
    await cl.admin.command("ping")
    best = None
    for dn in await cl.list_database_names():
        if dn in ("admin", "local", "config"):
            continue
        for cn in await cl[dn].list_collection_names():
            if "user" not in cn.lower():
                continue
            n = await cl[dn][cn].estimated_document_count()
            doc = await cl[dn][cn].find_one({}) or {}
            fld = next((f for f in ("id", "user_id", "uid", "_id") if isinstance(doc.get(f), int) and doc.get(f) > 0), None)
            if fld and (not best or n > best["n"]):
                best = {"db": dn, "col": cn, "fld": fld, "n": int(n)}
    if not best:
        await cl.close()
        raise ValueError("users wali collection nahi mili")
    best["client"] = cl
    return best


async def ob_start(uid: int) -> None:
    OB.pop(uid, None)
    await set_state(uid, "reel_ob_token", {}, ttl_min=20)
    await bot.send_message(uid, "📣 <b>Purane bot ke users ko naye bot ka invite</b> (ek baar)\n\n"
                                "1️⃣ Purane bot (jaise movie / filter bot) ka <b>BOT TOKEN</b> bhejo — main turant message mita dunga, kahin save nahi hota.\n"
                                "2️⃣ Phir us bot ka <b>MongoDB pata</b> (users wala).\n3️⃣ Preview dikhega — <b>✅ Bhejo</b> dabane par hi jayega.\nCancel: /cancel")


async def ob_state(m: Message, st: dict) -> bool:
    uid, txt = m.from_user.id, (m.text or "").strip()
    name = st["name"]
    if name not in ("reel_ob_token", "reel_ob_db", "reel_ob_text"):
        return False
    if name != "reel_ob_text":
        try:
            await m.delete()
        except Exception:
            pass
    if name == "reel_ob_token":
        if not re.fullmatch(r"\d{6,12}:[A-Za-z0-9_-]{30,50}", txt):
            await m.answer("⚠️ Ye bot token jaisa nahi lag raha (123456:ABC…). Dobara bhejo ya /cancel.")
            return True
        me = await ob_tg(txt, "getMe", {})
        if not me.get("ok"):
            await m.answer(f"❌ Token nahi chala ({esc(str(me.get('description', ''))[:80])}). BotFather se sahi token lo.")
            return True
        if (me.get("result") or {}).get("username", "").lower() == BOT_USERNAME.lower():
            await m.answer("⚠️ Ye to naya bot hi hai — purane bot ka token chahiye.")
            return True
        OB[uid] = {"token": txt, "name": me["result"].get("username", ""), "text": OB_TEXT}
        await set_state(uid, "reel_ob_db", {}, ttl_min=20)
        await m.answer(f"✅ Purana bot mila: @{esc(OB[uid]['name'])}\nAb us bot ka <b>MongoDB pata</b> bhejo (mongodb+srv://…). Message main turant mita dunga.")
        return True
    if name == "reel_ob_db":
        o = OB.get(uid)
        if not o:
            await clear_state(uid)
            await m.answer("⌛ Purana token memory se hat gaya — /oldbcast se dobara.")
            return True
        if not txt.startswith("mongodb"):
            await m.answer("⚠️ mongodb+srv://… wala pata bhejo ya /cancel.")
            return True
        try:
            f = await ob_find_users(txt)
        except Exception as e:
            await m.answer(f"❌ DB nahi khula: {esc(type(e).__name__)} — {esc(str(e)[:120])}")
            return True
        o.update(f)
        await clear_state(uid)
        await m.answer(f"👥 <b>{f['n']:,} users</b> mile (<code>{esc(f['db'])}.{esc(f['col'])}</code>). Ye message jayega 👇")
        await m.answer(o["text"], reply_markup=kb([btn("🚀 ASB Rewards kholo", url=f"https://t.me/{BOT_USERNAME}?start=oldbot")]))
        await m.answer(f"Purane bot @{esc(o['name'])} se bhejun?", reply_markup=ob_kb(uid))
        return True
    o = OB.get(uid)
    if o and 10 <= len(txt) <= 1500:
        o["text"] = esc(txt) if "<" in txt and ">" not in txt else txt
        await clear_state(uid)
        await m.answer(o["text"], reply_markup=kb([btn("🚀 ASB Rewards kholo", url=f"https://t.me/{BOT_USERNAME}?start=oldbot")]))
        await m.answer("Naya text ye hai. Bhejun?", reply_markup=ob_kb(uid))
    else:
        await m.answer("⚠️ 10 se 1500 akshar ka text bhejo.")
    return True


async def ob_run(uid: int) -> None:
    o = OB.get(uid)
    if not o or not o.get("client"):
        return
    col = o["client"][o["db"]][o["col"]]
    prev = await config.find_one({"_id": "oldbcast"}) or {}
    skip_n = int(prev.get("pos", 0)) if prev.get("bot") == o["name"] and not prev.get("done") else 0
    sent = blocked = failed = 0
    pos = 0
    mk = {"inline_keyboard": [[{"text": "🚀 ASB Rewards kholo", "url": f"https://t.me/{BOT_USERNAME}?start=oldbot"}]]}
    try:
        async for d in col.find({}, {o["fld"]: 1}).sort("_id", 1):
            pos += 1
            if pos <= skip_n:
                continue
            cid = d.get(o["fld"])
            if not isinstance(cid, int) or cid <= 0:
                continue
            for _ in range(3):
                r = await ob_tg(o["token"], "sendMessage", {"chat_id": cid, "text": o["text"], "parse_mode": "HTML", "reply_markup": mk, "disable_web_page_preview": True})
                if r.get("ok"):
                    sent += 1
                    break
                ra = (r.get("parameters") or {}).get("retry_after")
                if ra:
                    await asyncio.sleep(int(ra) + 1)
                    continue
                if r.get("error_code") == 403:
                    blocked += 1
                else:
                    failed += 1
                break
            await asyncio.sleep(0.05)
            if pos % 200 == 0:
                await config.update_one({"_id": "oldbcast"}, {"$set": {"bot": o["name"], "pos": pos, "sent": sent, "at": now_utc(), "done": False}}, upsert=True)
            if pos % 1000 == 0:
                await bot.send_message(uid, f"📣 {pos:,} / {o['n']:,} · ✅ {sent:,} · 🚫 {blocked:,} · ⚠️ {failed:,}")
        await config.update_one({"_id": "oldbcast"}, {"$set": {"bot": o["name"], "pos": pos, "sent": sent, "blocked": blocked, "failed": failed, "at": now_utc(), "done": True}}, upsert=True)
        await bot.send_message(uid, f"✅ <b>Purane bot ka message poora</b>\nBheja: <b>{sent:,}</b> · bot band kiya hua: {blocked:,} · galti: {failed:,}\n\n"
                                    f"🔒 Ab BotFather me @{esc(o['name'])} ka token <b>/revoke</b> kar do — wo purane public repo me khula hai.")
    except Exception as e:
        logger.exception("oldbcast")
        await bot.send_message(uid, f"⚠️ Beech me ruk gaya ({esc(type(e).__name__)}) — {pos:,} tak ho gaya. /oldbcast se dobara karoge to wahin se aage chalega.")
    finally:
        try:
            await o["client"].close()
        except Exception:
            pass
        OB.pop(uid, None)


@router.message(Command("oldbcast"))
async def cmd_oldbcast(m: Message):
    if not is_admin(m.from_user.id):
        return
    await ob_start(m.from_user.id)


@router.callback_query(F.data.startswith("ob:"))
async def cb_oldbcast(cb: CallbackQuery):
    uid = cb.from_user.id
    if not is_admin(uid):
        return await cb.answer()
    act, o = cb.data[3:], OB.get(uid)
    if act == "x":
        if o and o.get("client"):
            try:
                await o["client"].close()
            except Exception:
                pass
        OB.pop(uid, None)
        await safe_edit(cb, "❌ Ruk gaya — kuch nahi bheja. Token memory se hata diya.")
        return await cb.answer()
    if not o or not o.get("client"):
        await safe_edit(cb, "⌛ Purana token / DB memory se hat gaya — /oldbcast se dobara.")
        return await cb.answer()
    if act == "text":
        await set_state(uid, "reel_ob_text", {}, ttl_min=20)
        await safe_edit(cb, "✏️ Naya text bhejo (HTML chalega: <code>&lt;b&gt;bold&lt;/b&gt;</code>). Button \"🚀 ASB Rewards kholo\" apne aap neeche lagega.")
        return await cb.answer()
    if act == "go":
        if o.get("running"):
            return await cb.answer("Chal raha hai…")
        o["running"] = True
        await safe_edit(cb, f"📣 Bhej raha hu — {o.get('n', 0):,} users, ~{max(1, o.get('n', 0) // 1100)} min. Har 1000 par update aayega.")
        spawn(ob_run(uid))
    await cb.answer()


# ---- v83: 📱 SCREEN REEL — har line ek app ki screen me (payment, dhadkan, duniya, alarm…), kai phone, EK camera, koi cut nahi,
# peeche code se bana shehar. (Workflow "3D Reel" hi — tools/reel3d/make3d.py mode=screens.)
def parse_screens(txt: str) -> dict:
    lines, brand, title = [], "", ""
    for raw in re.split(r"[\n|]+", txt or ""):
        ln = raw.strip()
        if not ln:
            continue
        if ln.startswith("@") and " " not in ln:
            brand = ln[:30]
            continue
        if ln.lower().startswith("title:"):
            title = ln[6:].strip()[:60]
            continue
        lines.append(ln[:80])
    return {"mode": "screens", "lines": lines[:14], "brand": brand, "title": title}


async def start_screenreel(uid: int, arg: str = "") -> None:
    if not GH_TOKEN:
        await bot.send_message(uid, "⚙️ <b>Video system abhi set nahi hai.</b>\nKoyeb → Environment variables me <code>GH_TOKEN</code> daalo "
                                    "(GitHub token, Actions: Read and write) aur GitHub repo secret <code>BOT_TOKEN</code>. Phir /screenreel.")
        return
    d = parse_screens(arg)
    if len(d["lines"]) < 2:
        await set_state(uid, "reel_screens", {}, ttl_min=30)
        await bot.send_message(uid, "📱 <b>Screen Reel</b> — har line ek alag app ki screen me (paisa → payment, dil → dhadkan, duniya → globe, "
                                    "8 baje → alarm, dost → chat…), ek camera, koi cut nahi, peeche 3D shehar.\n\n"
                                    "Ek message me <b>har line nayi line par</b> bhejo (2 se 14 line):\n"
                                    "<code>Roz 8 baje free code drop\n₹50 seedha UPI me\nDost bulao, 200 points pao\n@ASBFreeCodesBot</code>\n\n"
                                    "• <code>@handle</code> wali line = neeche naam\n"
                                    "• Apni line likho — film ke gaane ke bol YouTube par copyright strike la sakte hain. Cancel: /cancel")
        return
    d["chat"] = uid
    ok, err = await gh_dispatch_reel(d, REEL3D_WORKFLOW)
    await bot.send_message(uid, f"📱 <b>Screen reel ban rahi hai…</b> ({len(d['lines'])} line) 6-10 min me video + caption yahin aayega. ⏳"
                           if ok else f"⚠️ GitHub ko request nahi gayi: {esc(err)}")


@router.message(Command("screenreel"))
async def cmd_screenreel(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    await start_screenreel(m.from_user.id, (m.text or "").partition(" ")[2] if command.args else "")


@router.message(Command("factvideo"))
async def cmd_factvideo(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    await start_factvideo(m.from_user.id, (command.args or "").strip())


@router.message(Command("video3d"))
async def cmd_video3d(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    await start_reel3d(m.from_user.id, (command.args or "").strip())


@router.message(Command("reelmake"))
async def cmd_reelmake(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    await start_reelmake(m.from_user.id, int(arg) if arg.isdigit() and 0 < int(arg) < 1000 else None)


def reel_mood_kb():
    b = [btn(v, f"rlm:{k}") for k, v in REEL_MOODS.items()]
    return kb(b[:2], b[2:], [btn("❌ Cancel", "rlm:x")])


async def handle_reel_state(m: Message, st: dict) -> None:
    uid, d = m.from_user.id, (st.get("data") or {}).get("d") or {}
    txt = (m.text or "").strip()
    if await ob_state(m, st):
        return
    if st["name"] == "reel_screens":
        if len(txt) < 6 or len(txt) > 1400:
            await m.answer("⚠️ 2 se 14 line bhejo, har line nayi line par.")
            return
        await clear_state(uid)
        await start_screenreel(uid, txt)
        return
    if st["name"] == "reel_fact":
        if len(txt) < 2 or len(txt) > 340:
            await m.answer("⚠️ Topic (2-300 akshar) ya YouTube link bhejo. Jaise: <code>Octopus</code>")
            return
        await clear_state(uid)
        await start_factvideo(uid, txt)
        return
    if st["name"] == "reel_3d":
        if len(txt) < 4 or len(txt) > 600:
            await m.answer("⚠️ 4 se 600 akshar ka prompt bhejo. Jaise: <code>Giveaway me entry karke iPhone jeeto — sikkon ki baarish</code>")
            return
        await clear_state(uid)
        ok, err = await gh_dispatch_reel({"prompt": txt, "chat": uid}, REEL3D_WORKFLOW)
        await m.answer("🎬 <b>3D reel ban rahi hai…</b> 6-10 min me video + voice script + caption yahin aayega. ⏳" if ok else f"⚠️ GitHub ko request nahi gayi: {esc(err)}")
        return
    if st["name"] == "reel_script":
        lines = [x for x in txt.splitlines() if x.strip()]
        if len(lines) < 2 or len(txt) > 1800:
            await m.answer("⚠️ Kam se kam 2 line bhejo (Hook + steps), max 1800 akshar. Upar wala example dekho.")
            return
        await clear_state(uid)
        try:
            total = await users.count_documents({})
        except Exception:
            total = 0
        ok, err = await gh_dispatch_reel({"feature": "custom", "script": txt, "chat": uid, "users": int(total), "bot": "@" + BOT_USERNAME})
        await m.answer("🎬 <b>Aapki script se reel ban rahi hai…</b> 3-6 min me video + Hindi awaaz ka script + caption yahin aayega. ⏳" if ok else f"⚠️ GitHub ko request nahi gayi: {esc(err)}")
        return
    if st["name"] == "reel_kamai":
        try:
            v = round(float(txt.replace("₹", "").replace(",", "").strip()), 2)
            assert 0 <= v < 1_000_000
        except (ValueError, AssertionError):
            await m.answer("⚠️ Sirf number bhejo, jaise <code>12.50</code> ya <code>0</code>.")
            return
        d["earn_rs"] = v
        await set_state(uid, "reel_comments", {"d": d}, ttl_min=60)
        await m.answer("💬 <b>Comments wale naam bhejo</b> (max 3), har line me:\n<code>Naam - comment</code>\n\nKoi nahi hai to <code>nahi</code> likho.")
        return
    if st["name"] == "reel_comments":
        rows = []
        if txt.lower() not in ("nahi", "no", "skip", "0", "-", "none", "na"):
            for line in txt.splitlines():
                line = line.strip(" •-*\t")
                if not line:
                    continue
                parts = re.split(r"\s+[-–:]\s+|:\s*", line, maxsplit=1)
                name, text = (parts[0], parts[1]) if len(parts) == 2 else (parts[0], "")
                rows.append({"name": name.strip()[:24], "text": text.strip()[:60]})
                if len(rows) == 3:
                    break
        d["comments"] = rows
        await set_state(uid, "reel_mood", {"d": d}, ttl_min=60)
        await m.answer("😊 <b>Aaj ka mood?</b> (character waisa hi react karega)", reply_markup=reel_mood_kb())
        return
    await m.answer("👆 Upar wale button dabao (ya /cancel).")


@router.callback_query(F.data.startswith("rlm:"))
async def cb_reel_mood(cb: CallbackQuery):
    uid = cb.from_user.id
    if not is_admin(uid):
        await cb.answer()
        return
    act = cb.data[4:]
    st = await get_state(uid)
    if act == "x":
        await clear_state(uid)
        await cb.answer("Cancel")
        await safe_edit(cb, "❌ Reel cancel. Dobara: /reelmake")
        return
    if not st or st.get("name") not in ("reel_mood", "reel_ready"):
        await cb.answer("Time khatam — /reelmake dobara chalao", show_alert=True)
        return
    d = (st.get("data") or {}).get("d") or {}
    if act in REEL_MOODS:
        d["mood"] = act
        await set_state(uid, "reel_ready", {"d": d}, ttl_min=60)
        await cb.answer()
        await safe_edit(cb, reel_summary(d) + "\n\nSab sahi hai? 👇", kb([btn("✅ Video banao", "rlm:go", style="success")],
                                                                        [btn("😊 Mood badlo", "rlm:back"), btn("❌ Cancel", "rlm:x")]))
        return
    if act == "back":
        await set_state(uid, "reel_mood", {"d": d}, ttl_min=60)
        await cb.answer()
        await safe_edit(cb, "😊 <b>Aaj ka mood?</b>", reel_mood_kb())
        return
    if act == "go" and st.get("name") == "reel_ready":
        await cb.answer("Bhej raha hu…")
        d["chat"] = uid
        ok, err = await gh_dispatch_reel(d)
        if ok:
            await clear_state(uid)
            await safe_edit(cb, f"⏳ <b>Day {d['day']} ki reel ban rahi hai…</b>\n4-6 minute me video, voice script aur caption yahin aayenge. 🎬")
        else:
            await safe_edit(cb, f"⚠️ GitHub ne mana kiya: <code>{esc(err)}</code>\nToken / setup check karo, phir dobara 'Video banao'.",
                            kb([btn("🔁 Dobara try", "rlm:go")], [btn("❌ Cancel", "rlm:x")]))


@router.message(Command("dash"))
async def cmd_dash(m: Message):
    if is_staff(m.from_user.id):
        await m.answer(await dash_text())


def parse_uid(command: CommandObject) -> Optional[int]:
    try:
        return int((command.args or "").split()[0])
    except (ValueError, IndexError):
        return None


@router.message(Command("balance"))
async def cmd_balance(m: Message, command: CommandObject):
    if not is_staff(m.from_user.id):
        return
    uid = parse_uid(command)
    if uid is None:
        await m.answer("Use: <code>/balance 123456789</code>")
        return
    u = await users.find_one({"_id": uid})
    if not u:
        await m.answer("⚠️ Ye user database me nahi mila.")
        return
    led_sum = await ledger_sum(uid)
    bal = int(u.get("balance_p", 0))
    pend_n, pend_p = await ref_pending({"referrals": referrals}, uid, REF_REWARD_PAISE)
    recent = await ledger_recent(uid, 5)
    pw = await withdrawals.find_one({"uid": uid, "status": "pending"})
    warn = "" if led_sum == bal else f"\n⚠️ <b>Ledger mismatch!</b> ledger total {rs(led_sum)} ≠ balance {rs(bal)}"
    text = (
        f"💳 <b>Balance</b> — {mention(uid, u.get('name'))} (<code>{uid}</code>)\n\n"
        f"💼 Balance: <b>{rs(bal)}</b>\n"
        f"💰 Kamaya: {rs(u.get('earned_p', 0))} · 💸 Nikala: {rs(u.get('withdrawn_p', 0))}\n"
        f"👥 Refers: {u.get('ref_count', 0)} · ⏳ pending: {pend_n} ({rs(pend_p)})\n"
        f"🚩 Flag: {'HAAN' if u.get('ref_flag') else 'nahi'} · 🚫 Ban: {'HAAN' if u.get('banned') else 'nahi'}\n"
        f"💸 Pending withdraw: {rs(pw['amount_p']) if pw else 'nahi'}{warn}\n\n"
        "<b>Last 5:</b>\n" + ("\n".join(ledger_line(e) for e in recent) if recent else "—")
    )
    await m.answer(text, reply_markup=kb(
        [btn("👥 Refers dekho", f"ar:{uid}")],
        [btn("🚫 Ban", f"ab:{uid}")],
    ))


def parse_rupees(text: str) -> Optional[int]:
    mt = re.fullmatch(r"([+-]?)(\d{1,6})(?:\.(\d{1,2}))?", (text or "").strip())
    if not mt:
        return None
    paise = int(mt.group(2)) * 100 + (int(mt.group(3).ljust(2, "0")) if mt.group(3) else 0)
    return -paise if mt.group(1) == "-" else paise


ADJUST_MAX_P = 500000  # ek baar me max ₹5000


@router.message(Command("adjust"))
async def cmd_adjust(m: Message, command: CommandObject):
    me = m.from_user.id
    if not is_staff(me):
        return
    usage = "Use: <code>/adjust 123456789 +10 wajah</code>  (ya <code>-5</code>)"
    parts = (command.args or "").split(None, 2)
    if len(parts) < 3:
        await m.answer(usage)
        return
    try:
        uid = int(parts[0])
    except ValueError:
        await m.answer(usage)
        return
    amt = parse_rupees(parts[1])
    reason = parts[2].strip()
    if not amt or abs(amt) > ADJUST_MAX_P:
        await m.answer("⚠️ Amount sahi nahi (jaise <code>+10</code>, <code>-5.50</code>; max ₹5000).\n" + usage)
        return
    if len(reason) < 3:
        await m.answer("⚠️ Wajah (reason) zaroor likho — wo user ko bhi dikhegi.\n" + usage)
        return
    u = await users.find_one({"_id": uid}, {"name": 1, "balance_p": 1})
    if not u:
        await m.answer("⚠️ Ye user database me nahi mila.")
        return
    await set_state(me, "adj_confirm", {"uid": uid, "amt": amt, "reason": reason[:100]}, ttl_min=5)
    await m.answer(
        f"{'➕' if amt > 0 else '➖'} <b>Balance adjust — confirm</b>\n\n"
        f"👤 {mention(uid, u.get('name'))} (<code>{uid}</code>)\n"
        f"💼 Abhi: {rs(u.get('balance_p', 0))}\n"
        f"✏️ Badlav: <b>{'+' if amt > 0 else '-'}{rs(abs(amt))}</b>\n"
        f"📝 Wajah: {esc(reason[:100])}\n\nUser ko message bhi jayega.",
        reply_markup=kb([btn("✅ Haan, karo", "adj:y"), btn("❌ Cancel", "adj:n")]),
    )


@router.callback_query(F.data.in_({"adj:y", "adj:n"}))
async def cb_adjust(cb: CallbackQuery):
    me = cb.from_user.id
    if not is_staff(me):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    st = await get_state(me)
    if cb.data == "adj:n":
        await cb.answer("Cancel")
        await clear_state(me)
        await safe_edit(cb, "❌ Adjust cancel.")
        return
    if not st or st["name"] != "adj_confirm":
        await cb.answer("⌛ Time khatam — dobara /adjust likho", show_alert=True)
        return
    await cb.answer()
    d = st["data"]
    await clear_state(me)
    res = await wallet_apply(d["uid"], d["amt"], "admin_adjust", note=d["reason"], by=me)
    if not res["ok"]:
        why = "balance kam hai" if res["reason"] == "low" else res["reason"]
        await safe_edit(cb, f"⚠️ Adjust nahi hua: {esc(why)}")
        return
    amt, bal = d["amt"], res["balance_p"]
    if amt > 0:
        msg = f"ℹ️ Aapke balance me <b>+{rs(amt)}</b> add kiye gaye.\n📝 Wajah: {esc(d['reason'])}\n💼 Balance: <b>{rs(bal)}</b>"
    else:
        msg = (
            f"ℹ️ Aapke balance se <b>{rs(-amt)}</b> kam kiye gaye.\n📝 Wajah: {esc(d['reason'])}\n"
            f"💼 Balance: <b>{rs(bal)}</b>\n\nGalti lage to: {esc(SUPPORT_USERNAME)}"
        )
    spawn(deliver(d["uid"], lambda cid: bot.send_message(cid, msg)))
    await safe_edit(cb, f"✅ Ho gaya. Naya balance: <b>{rs(bal)}</b>\n(ledger me record + user ko message gaya)")
    await safe_log(f"✏️ <b>Admin adjust</b> by {esc(cb.from_user.full_name)}: <code>{d['uid']}</code> "
                   f"{'+' if amt > 0 else '-'}{rs(abs(amt))} — {esc(d['reason'])}")


async def refs_panel(uid: int) -> tuple:
    rows = await friend_rows({"users": users, "referrals": referrals}, uid, 20)
    u = await users.find_one({"_id": uid}, {"name": 1, "ref_flag": 1, "banned": 1, "ref_count": 1}) or {}
    n_cr = await referrals.count_documents({"ref": uid, "status": "credited"})
    n_pe = await referrals.count_documents({"ref": uid, "status": {"$in": ["pending", "settling"]}})
    n_he = await referrals.count_documents({"ref": uid, "status": "held"})
    body = "\n".join(
        f"• {esc(disp_name(f['name'], 16))} — {FRIEND_LABEL.get(f['status'], f['status'])}"
        f"{' (' + str(f['days_left']) + ' din)' if f.get('days_left') is not None else ''}"
        f" · {fmt_ist(datetime.fromisoformat(f['at'])) if f.get('at') else '—'}"
        for f in rows
    ) or "Koi dost nahi."
    text = (
        f"👥 <b>Refers</b> — {mention(uid, u.get('name'))} (<code>{uid}</code>)\n"
        f"✅ pakke: {n_cr} · ⏳ pending: {n_pe} · ⏸ held: {n_he} · gine gaye: {u.get('ref_count', 0)}\n"
        f"🚩 Flag: {'HAAN' if u.get('ref_flag') else 'nahi'} · 🚫 Ban: {'HAAN' if u.get('banned') else 'nahi'}\n\n{body}"
    )
    rws = [[btn("🚫 Ban", f"ab:{uid}"), btn("💸 Clawback", f"ac:{uid}")]]
    if n_he:
        rws.append([btn("▶️ Held refers chhodo (flag hatao)", f"arl:{uid}")])
    return text, kb(*rws)


@router.message(Command("dupok"))
async def cmd_dupok(m: Message, command: CommandObject):
    """v44.1: /dupok <id> — 'doosra account' ka nishaan hatao (galat pakda gaya). Aage bhi nahi lagega.
    Same phone wale aapas ke refer phir bhi nahi ginte."""
    if not is_staff(m.from_user.id):
        return
    uid = parse_uid(command)
    if uid is None:
        await m.answer("Use: <code>/dupok 123456789</code> — is account se 'doosra account' ka nishaan hatata hai")
        return
    r = await users.update_one({"_id": uid}, {"$set": {"dup_ok": True}, "$unset": {"dup_of": "", "dup_dev": "", "dup_name": "", "dup_at": ""}})
    invalidate_user(uid)
    site_invalidate(uid)
    await m.answer("✅ Nishaan hata diya — ab ye doosra account nahi mana jayega." if r.matched_count else "❌ Ye user nahi mila.")


@router.message(Command("refs"))
async def cmd_refs(m: Message, command: CommandObject):
    if not is_staff(m.from_user.id):
        return
    uid = parse_uid(command)
    if uid is None:
        await m.answer("Use: <code>/refs 123456789</code>")
        return
    text, markup = await refs_panel(uid)
    await m.answer(text, reply_markup=markup)


async def clawback_refs(ref: int, by: int) -> dict:
    """Is user ke saare 'pakke' refers ka paisa wapas lo (ledger me record + user ko message)."""
    now = now_utc()
    got = []
    async for d in referrals.find({"ref": ref, "status": "credited"}):
        x = await referrals.find_one_and_update(
            {"_id": d["_id"], "status": "credited"}, {"$set": {"status": "clawback", "clawed_at": now, "clawed_by": by}}
        )
        if x:
            got.append(x)
    if not got:
        return {"n": 0, "total_p": 0, "taken_p": 0}
    total = sum(int(x.get("reward_p", 0)) for x in got)
    counts = {"ref_count": -len(got)}
    for x in got:
        if x.get("wk"):
            counts[f"wkc.{x['wk']}"] = counts.get(f"wkc.{x['wk']}", 0) - 1
    taken, bal = 0, 0
    for _ in range(2):
        cur = await users.find_one({"_id": ref}, {"balance_p": 1}) or {}
        bal = int(cur.get("balance_p", 0))
        take = min(total, bal)
        if take <= 0:
            break
        res = await wallet_apply(ref, -take, "clawback", ref=f"cb:{ref}:{int(time.time())}", note=f"{len(got)} refer cancel",
                                 earned_delta=-total, extra_inc=counts, by=by)
        if res["ok"]:
            taken, bal = take, res["balance_p"]
            break
    if not taken:
        await users.update_one({"_id": ref}, {"$inc": {"earned_p": -total, **counts}})
    await users.update_one({"_id": ref}, {"$set": {"ref_flag": True}})
    site_invalidate(ref)
    spawn(deliver(
        ref,
        lambda cid: bot.send_message(
            cid,
            f"ℹ️ Aapke <b>{len(got)} refer</b> cancel kiye gaye (check me galat paaye gaye).\n"
            f"💸 Balance se <b>{rs(taken)}</b> kata gaya.\n💼 Balance: <b>{rs(bal)}</b>\n\n"
            f"Galti lage to: {esc(SUPPORT_USERNAME)}",
        ),
    ))
    return {"n": len(got), "total_p": total, "taken_p": taken}


@router.callback_query(F.data.regexp(r"^(ar|ab|ac|acy|arl):-?\d+$"))
async def cb_refs_admin(cb: CallbackQuery):
    me = cb.from_user.id
    if not is_staff(me):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    await cb.answer()
    act, _, raw = cb.data.partition(":")
    uid = int(raw)
    if act == "ar":
        text, markup = await refs_panel(uid)
        await bot.send_message(me, text, reply_markup=markup)
    elif act == "ab":
        res = await users.update_one({"_id": uid}, {"$set": {"banned": True}})
        invalidate_user(uid)
        await bot.send_message(me, f"🚫 <code>{uid}</code> ban ho gaya." if res.matched_count else "⚠️ User nahi mila.")
    elif act == "ac":
        docs = [d async for d in referrals.find({"ref": uid, "status": "credited"})]
        total = sum(int(d.get("reward_p", 0)) for d in docs)
        await bot.send_message(
            me,
            f"💸 <b>Clawback</b> — <code>{uid}</code>\n\n{len(docs)} pakke refers ({rs(total)}) cancel honge aur balance se "
            f"(jitna hai utna, max {rs(total)}) kat jayega. User ko message jayega.",
            reply_markup=kb([btn("✅ Haan, clawback", f"acy:{uid}")], [btn("↩️ Wapas", f"ar:{uid}")]),
        )
    elif act == "acy":
        r = await clawback_refs(uid, me)
        await bot.send_message(
            me, f"✅ {r['n']} refers cancel · {rs(r['taken_p'])} kata (kul {rs(r['total_p'])})." if r["n"] else "ℹ️ Koi pakka refer nahi mila."
        )
    elif act == "arl":
        await users.update_one({"_id": uid}, {"$set": {"ref_flag": False}})
        n = (await referrals.update_many({"ref": uid, "status": "held"},
                                          {"$set": {"status": "pending", "mature_at": now_utc(), "ok_admin": True}})).modified_count
        await bot.send_message(me, f"▶️ {n} held refers chhod diye. Flag hata diya (5 min me settle honge).")


# ======================================================================
#  v4: CHANNEL AUTO POST  (har AUTOPOST_HOURS ghante me ek post — bharosa badhane ke liye)
#  Topics ghoomte rehte hain: giveaway / leaderboard / streak / refer / drop / kamai / about
# ======================================================================
def _medal(i: int) -> str:
    return ("🥇", "🥈", "🥉")[i] if i < 3 else f"{i + 1}."


def _post_rows(videos: tuple = ("entry",), first: str = "🤖 Open the bot") -> InlineKeyboardMarkup:
    """Har post ke neeche buttons: Bot, Mini App, aur jo videos is topic ke liye (agar link set hai)."""
    rows = [[btn("📱 Open Mini App", url=app_link())], [btn(first, url=BOT_LINK)]]
    for v in videos:
        rows += {"entry": entry_video_row, "drop": drop_video_row, "bot": bot_video_row}[v]()
    return kb(*rows)


async def bot_numbers() -> dict:
    """Post me dikhane ke liye asli ginti: kitne log, kitni entry, drop me kitna bacha."""
    users_n = await users.count_documents({"junk": {"$ne": True}, "banned": {"$ne": True}})
    entries_n = await entries.count_documents({})
    d = await active_drop()
    total = int(d.get("total", 0)) if d else 0
    claimed = int(d.get("claimed_count", 0)) if d else 0
    return {"users": users_n, "entries": entries_n, "drop": d, "drop_total": total, "drop_claimed": claimed,
            "drop_left": max(0, total - claimed)}


# ---- channel post design: ek jaisa look — heading, line, 2-3 chhoti baatein, steps, ek button
POST_LINE = "━━━━━━━━━━━━━━━"


def _head(icon: str, title: str, sub: str = "") -> str:
    return f"{icon} <b>{title}</b>\n{POST_LINE}\n" + (f"<i>{sub}</i>\n\n" if sub else "\n")


def _steps(*items: str) -> str:
    return "\n".join(f"{n}️⃣ {x}" for n, x in enumerate(items, 1))


def games_page_url() -> str:
    return f"{WEBSITE_URL.rstrip('/')}/games"


async def post_giveaway():
    gw = await get_giveaway()
    if not gw or gw.get("closing"):
        return None
    n = await bot_numbers()
    when = f" · ⏰ {esc(fmt_when(gw['winner_at']))}" if gw.get("winner_at") else ""
    text = (      # v108: English default, chhota
        "🎁 <b>Giveaway LIVE</b> — free entry, random winner\n"
        + (f"✅ <b>{n['entries']}</b> entries{when}\n" if n["entries"] else f"✅ 0 entries yet — be the first!{when}\n")
        + "👉 Open bot → Verify → send the secret code\n"
        f"<i>No payment ever · rules: {WEBSITE_URL}/rules</i>"
    )
    return text, _post_rows(("entry",), "🔑 Enter now")


async def post_howto():
    text = (
        "🤖 <b>How to start</b> (2 min)\n"
        "1️⃣ Open the bot, verify\n"
        "2️⃣ Send the giveaway code\n"
        "3️⃣ Daily in the Mini App: Daily Bonus, Wheel, Tasks, Khadaan\n"
        "<i>All free · 100 points = ₹1</i>"
    )
    return text, _post_rows(("bot",))


async def post_leaderboard():
    wk = week_key()
    rows = await weekly_board(wk, 3)
    lines = []
    for i in range(min(3, len(LB_PRIZES_RS))):
        if i < len(rows):
            r = rows[i]
            lines.append(f"{_medal(i)} {pub_name(r.get('_id'), r.get('name'))} — {int((r.get('wkc') or {}).get(wk, 0))} refers")
        else:
            lines.append(f"{_medal(i)} <i>open — could be you</i>")
    text = (
        f"🏆 <b>Weekly Leaderboard</b> — top 3 win {prizes_line()}\n"
        + "\n".join(lines) + "\n"
        f"⏳ Ends: {esc(fmt_when(week_end_dt()))} · {LB_MIN_REFS}+ refers needed\n"
        "👉 Mini App → Invite friends"
    )
    return text, _post_rows(("bot",), "💰 Invite friends")


async def post_streak():
    cards = REWARD_CFG.get("streak") or []
    y = (datetime.now(IST).date() - timedelta(days=1)).isoformat()
    cur = users.find({"streak": {"$gt": 0}, "banned": {"$ne": True}, "last_claim": {"$in": [today_ist(), y]}}).sort("streak", -1).limit(1)
    top = [d async for d in cur]
    cards_line = " · ".join(f"{d} days = {pts(a * 100)}" for d, a in cards[:3])
    text = (
        "🔥 <b>Daily Streak</b> — claim the Daily Bonus every day\n"
        + (f"🎯 {cards_line}\n" if cards_line else "")
        + (f"🏅 Longest: {pub_name(top[0].get('_id'), top[0].get('name'))} — {top[0].get('streak', 0)} days\n" if top else "")
        + "🧊 1 freeze every 7 days — one missed day forgiven"
    )
    return text, _post_rows(("bot",), "🎁 Daily Bonus")


async def post_refer():
    total_refs = await sum_field(users, {}, "ref_count")
    paid_p, paid_n = await paid_stats()
    text = (
        f"👥 <b>Invite a friend = {pts(REF_REWARD_PAISE)}</b> per real friend (+ 🎟 entry)\n"
        f"✅ {total_refs} confirmed refers" + (f" · 💸 {rs(paid_p)} paid ({paid_n})" if paid_p else "") + "\n"
        "👉 Mini App → Invite friends → share your link"
    )
    return text, _post_rows(("bot",), "👥 Invite friends")


async def post_drop():
    n = await bot_numbers()
    d = n["drop"]
    if not d:
        return None
    if d.get("status") == "live":
        text = (
            f"⚡ <b>DROP #{d['_id']} LIVE</b> — {esc(d.get('label', 'Free Drop'))}\n"
            + (f"💰 {drop_prize_text(d)}\n" if d.get("pts_total") else "")
            + f"🔥 {n['drop_left']} / {n['drop_total']} left\n"
            "👉 Mini App → Drops → <b>CLAIM NOW</b> (hurry!)"
        )
    else:
        when = esc(fmt_when(d.get("go_live_at"))) if d.get("go_live_at") else "soon"
        text = (
            f"⚡ <b>New Drop</b> — {esc(d.get('label', 'Free Drop'))}\n"
            + (f"⏰ {when} · 💰 {drop_prize_text(d)}\n" if d.get("pts_total") else f"⏰ {when} · {n['drop_total']} rewards\n")
            + "👉 Tap 🔔 Remind Me in the bot, claim in the Mini App when it goes live"
        )
    return text, kb([btn("⚡ Drop in Mini App", url=app_drop_url())], [btn("🤖 Open bot", url=BOT_LINK)])


async def post_drop_info():
    text = (
        "⚡ <b>How to get the free drop</b>\n"
        "Every night at 8 PM. Finish today's tasks first (Daily Bonus, Post, Wheel…), then Mini App → Drops → <b>CLAIM NOW</b>. "
        "First to claim get points straight to the wallet.\n"
        "🔔 Keep bot notifications ON"
    )
    return text, kb([btn("📱 Open Mini App", url=app_drop_url())], [btn("🤖 Open bot", url=BOT_LINK)])


async def post_earn_ways():
    text = (
        "🎁 <b>Ways to earn points</b>\n"
        f"👥 Friends: {pts(REF_REWARD_PAISE)} · 🎡 Wheel · 📋 Tasks · ⛏ Khadaan · 🔥 Streak · 🎮 Games\n"
        + (f"💸 First ₹10 redeem: 1 friend OR {WD_ALT_TASKS} tasks + {WD_ALT_DAYS} days Daily Bonus — UPI / Google Play code\n" if WD_ALT_ON
           else f"💸 Redeem {pts(MIN_WITHDRAW_PAISE)} + {WD_MIN_ACTIVE_REFS} real friend — UPI / Google Play code\n") +
        "<i>Points only for real activity · no guarantee</i>"
    )
    return text, _post_rows(("bot",), "🎁 Start now")


async def post_chance():
    text = (
        "🎟 <b>More entries = more chances</b>\n"
        "Code = 1 entry · every real friend +1 · extra at Daily Bonus milestones\n"
        f"<i>Random winner · rules: {WEBSITE_URL}/rules</i>"
    )
    return text, _post_rows(("entry",), "🔑 Enter now")


async def post_winners():
    total = await winners.count_documents({})
    if not total:
        return None
    docs = [d async for d in winners.find({}).sort("declared_at", -1).limit(3)]
    paid_p, paid_n = await paid_stats()
    lines = "\n".join(f"🏆 {pub_name(d.get('winner_id'), d.get('name'))} — #{d.get('giveaway_no', '?')}" for d in docs)
    text = (
        f"🎉 <b>Latest winners</b> ({total} giveaways)\n" + lines + "\n"
        + (f"💸 {rs(paid_p)} paid ({paid_n} payments)\n" if paid_p else "")
        + "<i>Next could be you 🔑</i>"
    )
    return text, _post_rows(("entry",), "🔑 Enter now")


async def post_earners():
    cur = users.find({"earned_p": {"$gt": 0}, "banned": {"$ne": True}}).sort("earned_p", -1).limit(3)
    top = [d async for d in cur]
    if not top:
        return None
    tops = "\n".join(f"{_medal(i)} {pub_name(u.get('_id'), u.get('name'))} — {rs(u.get('earned_p', 0))}" for i, u in enumerate(top))
    text = "🏅 <b>Top earners</b>\n" + tops + "\n👉 Refer, Wheel, Tasks, Khadaan, Games — start now"
    return text, _post_rows(("bot",), "🎁 Start now")


async def post_about():
    n = await bot_numbers()
    text = (
        f"🎁 <b>{BOT_NAME}</b> · {n['users']} members\n"
        "✅ 8 PM Points Drop · 🎡 Wheel · ⛏ Khadaan · 📋 Tasks · 🎮 Games\n"
        "<i>100% free · never OTP / password · every payment proof here</i>"
    )
    return text, _post_rows(("bot",))


async def post_games():
    wk = week_key()
    top = await users.find_one({f"gwk.{wk}": {"$gte": 60}, "banned": {"$ne": True}}, {"name": 1, f"gwk.{wk}": 1}, sort=[(f"gwk.{wk}", -1)])
    lead = (f"🥇 Leading this week: {pub_name(top.get('_id'), top.get('name'))} — {int(((top.get('gwk') or {}).get(wk) or 0) // 60)} min\n" if top else "")
    text = (
        "🎮 <b>ASB Games app</b> — TRUST NOTHING 😂 + 10 more games\n"
        f"📶 Works offline · 🆓 free · 🏆 Weekly Contest: {pts(GAME_CONTEST_PTS) if GAME_CONTEST_PTS else 'prizes'}\n"
        + lead
        + "👉 Download, link your ASB account — +500 pts every 200 levels"
    )
    return text, kb([btn("🎮 Get ASB Games", url=games_page_url())], [btn("📱 Open Mini App", url=app_link())])


async def post_trust():
    text = (
        "😂 <b>TRUST NOTHING</b> — everything here lies\n"
        "20 long floors in level 1: flowers bite, coins explode, the teddy turns into a bear 🐻\n"
        "🎬 Post your fail clip — dare your friends to beat it!"
    )
    return text, kb([btn("🎮 Play — ASB Games", url=games_page_url())])


# ---- v16.4: 🔎 INLINE MODE — kisi bhi chat me "@ASBFreeCodesBot" likho → refer link, Mini App, games, giveaway, drop ek tap me bhejo.
def _ib_kb(*rows):
    return InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text=t_, url=u_) for t_, u_ in r] for r in rows])


def _inline_img(name: str) -> str:
    return f"{WEBSITE_URL.rstrip('/')}/brand/{name}.webp?v=1"


@router.inline_query()
async def inline_query_h(q: InlineQuery):
    try:
        uid = q.from_user.id
        query = (q.query or "").strip().lower()
        rl = ref_link(uid)
        mini = (f"{MINIAPP_LINK}?startapp=ref_{uid}" if MINIAPP_LINK else rl)
        games = f"{WEBSITE_URL.rstrip('/')}/games"
        gw = None
        try:
            gw = await get_giveaway()
        except Exception:
            gw = None
        items = []

        def add(key, words, title, desc, text, rows, thumb):
            if query and not any(w in query for w in words) and query not in title.lower():
                return
            items.append(InlineQueryResultArticle(
                id=key, title=title, description=desc, thumbnail_url=_inline_img(thumb),
                input_message_content=InputTextMessageContent(message_text=text, parse_mode="HTML", link_preview_options=None),
                reply_markup=_ib_kb(rows)))          # v90.7: rows = EK line ke button — pehle *rows se har button "line" ban jata tha → ValueError

        add("ref", ["refer", "dost", "link", "invite", "join", "free", "code"], "🎁 Mera invite link bhejo",
            "Dost juda to dono ko points + entry",
            f"🎁 <b>Free Google Play Redeem Code</b> chahiye?\n\nMere saath <b>{esc(BOT_NAME)}</b> join karo — daily bonus, wheel, games aur giveaway. 100% free ✅",
            [("🚀 Join karo (free)", rl)], "l_gift")
        add("app", ["app", "mini", "kamao", "earn", "points"], "📱 ASB Rewards Mini App",
            "Daily bonus · Bonus wheel · Tasks · Drops",
            "📱 <b>ASB Rewards</b> — Telegram ke andar hi: 🎁 daily bonus, 🎡 wheel, 📋 tasks, ⚡ free code drops. Seedha kholo 👇",
            [("📱 Mini App kholo", mini)], "l_spin")
        add("games", ["game", "khel", "trust", "puzzle"], "🎮 ASB Games — TRUST NOTHING + 10 games",
            "Bina net · bilkul free · roz ka challenge",
            "🎮 <b>ASB Games</b> — TRUST NOTHING 😂 (har cheez jhooth bolti hai!) + Rang Bharo, Dukaan Jodo, Jam Chhudao aur 7 aur games.\nBina net chalta hai 📶 · bilkul free 🆓\n\nMujhe hara ke dikhao 😎",
            [("🎮 Download karo", games)], "e_game")
        if gw and not gw.get("closing"):
            add("gw", ["giveaway", "gift", "code", "entry"], "🔥 Giveaway LIVE hai",
                "Chhupa code dhundo → entry pakki",
                "🔥 <b>Giveaway LIVE</b> — Google Play Redeem Code!\nVideo me chhupa code dhundo aur entry karo. Free hai 👇",
                [("🔑 Entry karo", rl)], "l_flash")
        add("drop", ["drop", "claim", "fast"], "⚡ Free code Drops",
            "Live hote hi CLAIM NOW — pehle aao pehle pao",
            "⚡ <b>Free Redeem Code Drops</b> — jab drop live hota hai, sabse tez wala jeet ta hai! 🔔 Notification ON rakho 👇",
            [("⚡ Drops dekho", mini)], "l_flash")
        if not items:
            items.append(InlineQueryResultArticle(
                id="all", title=f"🔎 '{(q.query or '')[:30]}' — {BOT_NAME} kholo", description="Refer · Mini App · Games · Giveaway",
                input_message_content=InputTextMessageContent(message_text=f"🎁 <b>{esc(BOT_NAME)}</b> — free codes, games aur rewards 👇", parse_mode="HTML"),
                reply_markup=_ib_kb([("🚀 Kholo", rl)]), thumbnail_url=_inline_img("l_gift")))
        await q.answer(items[:20], cache_time=60, is_personal=True)
    except Exception:
        logger.warning("inline query fail", exc_info=True)
        try:
            await q.answer([], cache_time=5)
        except Exception:
            pass


# Har 12 ghante me ek alag topic — saare topics ghoomte rehte hain (khaali wale apne aap skip)
AUTOPOST_TOPICS = [
    post_giveaway, post_games, post_howto, post_leaderboard, post_drop, post_earn_ways, post_trust, post_streak, post_winners,
    post_refer, post_drop_info, post_chance, post_earners, post_about,
]


async def autopost_cfg() -> dict:
    doc = await config.find_one({"_id": "autopost"}) or {}
    return {
        "enabled": doc.get("enabled", AUTOPOST_DEFAULT_ON), "hours": float(doc.get("hours", AUTOPOST_HOURS)),
        "last_at": doc.get("last_at"), "idx": int(doc.get("idx", 0)), "last_msg": doc.get("last_msg"),
    }


# v16.2: har channel post ke saath apni banner photo (post_img/*.jpg). Photo na ho / fail ho to sirf text.
POST_IMG_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "post_img")
# v34: purani banner me aadhi jagah khaali thi — ab "chx_" banner me usi jagah bada heading (purani files rakhi hain)
# v108: "chn_" = naya logo + English heading (chx_/ch_ purani files rakhi hain)
POST_IMG = {"post_giveaway": "chn_giveaway", "post_chance": "chn_giveaway", "post_drop": "chn_drop", "post_drop_info": "chn_drop",
            "post_games": "chn_games", "post_trust": "ch_trust", "post_refer": "chn_refer", "post_leaderboard": "chn_leader",
            "post_winners": "chn_leader", "post_streak": "chn_streak", "post_earn_ways": "chn_earn", "post_earners": "chn_earn",
            "post_howto": "chn_earn", "post_about": "chn_about", "post_goal": "chn_goal", "post_sunday": "chn_sunday"}
_post_fid: dict = {}


async def _send_post(cid, fn_name: str, text: str, markup):
    name = POST_IMG.get(fn_name)
    f = os.path.join(POST_IMG_DIR, f"{name}.jpg") if name else None
    if f and os.path.isfile(f) and len(text) <= 1000:
        try:
            m = await bot.send_photo(cid, _post_fid.get(name) or FSInputFile(f), caption=text, reply_markup=markup)
            if m.photo:
                _post_fid[name] = m.photo[-1].file_id
            return m
        except Exception:
            logger.warning("autopost photo fail %s — text bhej raha hoon", name, exc_info=True)
    return await bot.send_message(cid, text, reply_markup=markup)


async def autopost_once(force: bool = False) -> str:
    """Return: 'posted:<topic>' / 'off' / 'wait' / 'failed'."""
    cfg = await autopost_cfg()
    now = now_utc()
    if not force:
        if not cfg["enabled"]:
            return "off"
        la = cfg["last_at"]
        if la is not None and now - la < timedelta(hours=cfg["hours"]):
            return "wait"
    prev_at = cfg["last_at"]
    try:  # slot atomic claim — do deploy ek saath chalein to bhi ek hi post
        flt: dict = {"_id": "autopost"}
        if not force and prev_at is not None:
            flt["last_at"] = prev_at
        r = await config.update_one(flt, {"$set": {"last_at": now}}, upsert=prev_at is None)
        if r.matched_count == 0 and r.upserted_id is None:
            return "wait"
    except DuplicateKeyError:
        return "wait"
    n = len(AUTOPOST_TOPICS)
    for k in range(n):
        i = (cfg["idx"] + k) % n
        fn = AUTOPOST_TOPICS[i]
        try:
            built = await fn()
        except Exception:
            logger.exception("autopost topic %s", fn.__name__)
            built = None
        if not built:
            continue
        text, markup = built
        res, msg = await deliver_result(TASK_CHANNEL_ID, lambda cid, _f=fn.__name__: _send_post(cid, _f, text, markup))
        if res == OK and msg is not None:
            if AUTOPOST_DELETE_OLD and cfg["last_msg"]:
                try:
                    await bot.delete_message(TASK_CHANNEL_ID, int(cfg["last_msg"]))
                except Exception:
                    pass
            await config.update_one({"_id": "autopost"}, {"$set": {"idx": i + 1, "last_msg": msg.message_id}})
            return f"posted:{fn.__name__[5:]}"
        spawn(alert_admin("autopost_fail", "⚠️ Channel par auto post nahi ja paya. Bot ko task channel me <b>admin</b> (post karne ki permission ke saath) banayein.", cooldown=3600))
        await config.update_one({"_id": "autopost"}, {"$set": {"last_at": prev_at}} if prev_at else {"$unset": {"last_at": ""}})
        return "failed"
    return "failed"


async def autopost_loop() -> None:
    while True:
        await asyncio.sleep(600)
        try:
            await autopost_once()
        except Exception:
            logger.exception("autopost_loop")


# ======================================================================
#  v6 ADMIN TOOLS: funnel · user card · user data delete · happy hour · scheduled broadcast
# ======================================================================
def _ist_midnight_utc() -> datetime:
    return datetime.now(IST).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)


async def funnel_counts(since: Optional[datetime]) -> dict:
    base: dict = {"junk": {"$ne": True}}
    if since:
        base["joined_at"] = {"$gte": since}
    cd = users.count_documents
    return {
        "start": await cd(base),
        "ver": await cd({**base, "verified": True}),
        "act": await cd({**base, "$or": [{"spin_n": {"$gt": 0}}, {"last_claim": {"$exists": True}}, {"mis": {"$exists": True}}, {"ref_count": {"$gt": 0}}]}),
        "d2": await cd({**base, "$expr": {"$gte": ["$last_seen", {"$add": ["$joined_at", 86400000]}]}}),
        "wd": await cd({**base, "withdrawn_p": {"$gt": 0}}),
    }


async def funnel_text() -> str:
    parts = []
    for label, since in (("📅 Aaj", _ist_midnight_utc()), ("🗓 7 din", now_utc() - timedelta(days=7)), ("📊 Sab", None)):
        c = await funnel_counts(since)
        t = max(c["start"], 1)
        pc = lambda v: f"{round(v * 100 / t)}%"
        parts.append(
            f"<b>{label}</b>\n"
            f"▶️ Start: <b>{c['start']}</b>\n"
            f"🛡 Verify: <b>{c['ver']}</b> ({pc(c['ver'])})\n"
            f"🎯 Pehla kaam: <b>{c['act']}</b> ({pc(c['act'])})\n"
            f"🔁 Day-2 wapas: <b>{c['d2']}</b> ({pc(c['d2'])})\n"
            f"💸 Withdraw: <b>{c['wd']}</b> ({pc(c['wd'])})"
        )
    return ("📈 <b>Funnel</b> — log kahan chhod rahe hain\n\n" + "\n\n".join(parts) + "\n\n<i>Jis step par % achanak gire, wahi sudharna hai.</i>"
            + await why_stats_text())


async def user_card(uid: int) -> tuple:
    u = await users.find_one({"_id": uid})
    if not u:
        return None, None
    ent = await entries.find_one({"_id": uid}, {"tickets": 1})
    pend = await referrals.count_documents({"ref": uid, "status": {"$in": ["pending", "settling"]}})
    ads_n = await ad_done.count_documents({"uid": uid})
    pw = await withdrawals.find_one({"uid": uid, "status": "pending"}, {"amount_p": 1})
    lu = u.get("locked_until")
    ls = u.get("last_seen")
    lvl = max((i for i, x in enumerate(LEVELS) if int(u.get("earned_p", 0)) >= x["p"]), default=0)
    text = (
        f"🔎 <b>{esc(u.get('name'))}</b>  {('@' + esc(u['username'])) if u.get('username') else ''}\n"
        f"🆔 <code>{uid}</code>\n\n"
        f"{'🛡 Verified' if u.get('verified') else '⚠️ Verify baaki'}  ·  {'🚫 BANNED' if u.get('banned') else '✅ Active'}\n"
        f"📅 Join: {esc(fmt_ist(u['joined_at'])) if u.get('joined_at') else '—'}\n"
        f"👀 Last seen: {esc(fmt_ist(ls)) if ls else '—'}\n\n"
        f"💰 Balance: <b>{rs(u.get('balance_p', 0))}</b>  ·  Kamai: {rs(u.get('earned_p', 0))}  ·  Withdraw: {rs(u.get('withdrawn_p', 0))}\n"
        f"🏅 Level: <b>{LEVELS[lvl]['n']}</b>  ·  🔥 Streak: {live_streak(u)}  ·  🎡 Spin: {u.get('spins', 0)}\n"
        f"👥 Pakke dost: <b>{u.get('ref_count', 0)}</b>  ·  ⏳ Pending: {pend}\n"
        f"🎟 Entry: {('haan — ' + str(ent.get('tickets', 1)) + ' entries') if ent else 'nahi'}  ·  📢 Tasks done: {ads_n}\n"
        f"❌ Galat code: {u.get('wrong_count', 0)}"
        + (f"  ·  🔒 Lock: {esc(fmt_ist(lu))}" if lu and lu > now_utc() else "")
        + (f"\n💸 <b>Pending withdraw: {rs(pw['amount_p'])}</b>" if pw else "")
    )
    markup = kb([btn("🗑 Is user ka data delete", f"adx:delc:{uid}")], [btn("⬅️ Admin Panel", "adm:home")])
    return text, markup


async def delete_user_data(uid: int, by: int, block_welcome: bool) -> dict:
    """User ka poora data saaf — wo /start par bilkul naya user banega. Hisaab ki chhoti copy `deleted_users` me."""
    u = await users.find_one({"_id": uid})
    if not u:
        return {"ok": False, "reason": "nouser"}
    if await withdrawals.find_one({"uid": uid, "status": "pending"}, {"_id": 1}):
        return {"ok": False, "reason": "pending_wd"}
    await deleted_users.replace_one(
        {"_id": uid},
        {"_id": uid, "name": u.get("name"), "username": u.get("username"), "joined_at": u.get("joined_at"),
         "balance_p": u.get("balance_p", 0), "earned_p": u.get("earned_p", 0), "withdrawn_p": u.get("withdrawn_p", 0),
         "ref_count": u.get("ref_count", 0), "no_welcome": bool(block_welcome), "deleted_at": now_utc(), "by": by},
        upsert=True,
    )
    n = {}
    n["ledger"] = (await ledger.delete_many({"uid": uid})).deleted_count
    n["referrals"] = (await referrals.delete_many({"$or": [{"ref": uid}, {"friend": uid}, {"_id": uid}]})).deleted_count
    n["spin"] = (await spin_log.delete_many({"uid": uid})).deleted_count + (await spin_grants.delete_many({"uid": uid})).deleted_count
    n["tasks"] = (await ad_done.delete_many({"uid": uid})).deleted_count
    n["drops"] = (await drop_claims.delete_many({"uid": uid})).deleted_count
    n["cards"] = (await rewards.delete_many({"uid": uid})).deleted_count
    n["sponsor"] = (await sponsor_joins.delete_many({"uid": uid})).deleted_count
    await users.update_many({"ref_by": uid}, {"$unset": {"ref_by": "", "ref_at": "", "ref_via": ""}})   # doston ka link toot gaya
    await entries.delete_one({"_id": uid})
    await states.delete_one({"_id": uid})
    await users.delete_one({"_id": uid})
    invalidate_user(uid)
    site_invalidate(uid)
    for k in [k for k in _mis_seen if k[0] == uid]:
        _mis_seen.discard(k)
    _seen_site.pop(uid, None)
    return {"ok": True, "n": n}


def _parse_uid(text: str) -> Optional[int]:
    m_ = re.search(r"-?\d{5,15}", text or "")
    return int(m_.group(0)) if m_ else None


def update_msg_text() -> str:
    """Users ko bhejne wala 'bot update ho gaya' message — v108: English, chhota."""
    return (
        "🚀 <b>ASB Rewards just got an upgrade!</b>\n━━━━━━━━━━━━━━━\n"
        "⛏ <b>Khadaan</b> — mine rocks on Auto, or tap them by hand for bonus sona\n"
        "⚡ <b>8 PM Points Drop</b> — finish today's tasks, then CLAIM first\n"
        "🎁 Daily Bonus · 🎡 Wheel · 🎟 Free giveaway · 🎮 Games\n"
        f"💸 Redeem from {pts(MIN_WITHDRAW_PAISE)} — UPI or Google Play code\n\n"
        "🌐 English by default — switch language in Settings\n"
        "👇 <b>Open the app and try it</b>"
    )


async def start_update_broadcast(chat_id: int) -> None:
    """Preview bhejo, phir audience chuno -> abhi bhejo / schedule (wahi broadcast flow)."""
    prev = await bot.send_message(chat_id, update_msg_text())
    data = {"chat_id": chat_id, "message_id": prev.message_id, "btn_text": "🎁 Open the app", "btn_url": BOT_LINK}
    await set_state(ADMIN_ID, "admin_bc_seg", data)
    await bot.send_message(chat_id, "👆 <b>Ye update message hai.</b>\n\n🎯 Kis ko bhejna hai?", reply_markup=bc_seg_kb())


@router.message(Command("updatemsg"))
async def cmd_updatemsg(m: Message):
    if m.from_user.id == ADMIN_ID:
        await start_update_broadcast(m.chat.id)


@router.message(Command("funnel"))
async def cmd_funnel(m: Message):
    if is_admin(m.from_user.id):
        await m.answer(await funnel_text(), reply_markup=admin_back_kb())


@router.message(Command("user"))
async def cmd_user(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    uid = _parse_uid(command.args or "")
    if not uid:
        await m.answer("Use: <code>/user 123456789</code>")
        return
    text, markup = await user_card(uid)
    await m.answer(text or "⚠️ Ye ID database me nahi mili.", reply_markup=markup)


@router.message(Command("deleteuser"))
async def cmd_deleteuser(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    uid = _parse_uid(command.args or "")
    if not uid:
        await m.answer("Use: <code>/deleteuser 123456789</code>")
        return
    await send_delete_card(m.chat.id, uid)


def _del_kb(uid: int) -> InlineKeyboardMarkup:
    return kb(
        [btn("🗑 Delete — welcome spin dobara milegi", f"adx:delgo:{uid}:1")],
        [btn("🗑 Delete — bina welcome spin", f"adx:delgo:{uid}:0")],
        [btn("❌ Cancel", "adm:home")],
    )


async def send_delete_card(chat_id: int, uid: int) -> None:
    text, _ = await user_card(uid)
    if not text:
        await bot.send_message(chat_id, "⚠️ Ye ID database me nahi mili.", reply_markup=admin_back_kb())
        return
    await bot.send_message(
        chat_id,
        text + "\n\n⚠️ <b>Poora data delete hoga</b> (balance, entries, refers, spin, tasks, claims). "
        "User /start par bilkul naya hoga.\nPaid withdrawals aur winners ka record bacha rahega.",
        reply_markup=_del_kb(uid),
    )


@router.callback_query(F.data.startswith("adx:"))
async def cb_adx(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    await cb.answer()
    parts = cb.data.split(":")
    act = parts[1]
    if act == "auto":           # v35: roz ka points drop (code nahi)
        sub = parts[2] if len(parts) > 2 else ""
        c = await autodrop_cfg()
        note = ""
        if sub == "tg":
            await config.update_one({"_id": "autodrop"}, {"$set": {"on": not c["on"]}}, upsert=True)
        elif sub.startswith("p") and sub[1:].count("x") == 1:
            sl, pp = sub[1:].split("x")
            await config.update_one({"_id": "autodrop"}, {"$set": {"slots": int(sl), "pts": int(pp)}}, upsert=True)
            note = await drop_reamount_today(int(sl), int(pp))
        elif sub == "custom":
            await set_state(cb.from_user.id, "autodrop_amt", {}, ttl_min=10)
            await bot.send_message(cb.from_user.id, "✏️ Kitne winners × kitne points? Aise likho: <code>7 150</code> ya <code>7x150</code>\n(Cancel: /cancel)")
            return
        elif sub == "now":
            note = f"\n\n▶️ Abhi drop: <b>{await autodrop_once(force=True)}</b>"
        await safe_edit(cb, await autodrop_text(note), autodrop_kb(await autodrop_cfg()))
        return
    if act == "goal":           # v34: Aaj ka Goal + Sunday Bada Drop — button se
        note, sub = "", (parts[2] if len(parts) > 2 else "")
        if sub == "tg":
            await config.update_one({"_id": "goal_cfg"}, {"$set": {"on": not (await goal_cfg(fresh=True))["on"]}}, upsert=True)
        elif sub.startswith("t") and sub[1:].lstrip("-").isdigit():
            await config.update_one({"_id": "goal_cfg"}, {"$set": {"target": max(10, min(100000, (await goal_cfg(fresh=True))["target"] + int(sub[1:])))}}, upsert=True)
        elif sub.startswith("n") and sub[1:].lstrip("-").isdigit():
            await config.update_one({"_id": "goal_cfg"}, {"$set": {"claim_need": max(0, min(20, (await goal_cfg(fresh=True))["claim_need"] + int(sub[1:])))}}, upsert=True)
        elif sub == "rel":
            note = f"\n\n▶️ Sunday drop: <b>{await sunday_release_once(force=True)}</b>"
        await goal_cfg(fresh=True)
        await safe_edit(cb, await goal_admin_text(note), goal_admin_kb(await goal_state()))
        return
    if act == "prate":          # v14: creator post views rate — bot se hi badlo
        if len(parts) > 2:
            if parts[2] == "tg":
                POST_CFG["on"] = not POST_CFG["on"]
            elif parts[2].isdigit():
                POST_CFG["rate"] = int(parts[2])
            await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
            site_ctx.setdefault("public", {}).update(post_rate=int(POST_CFG["rate"]), post_on=bool(POST_CFG["on"]))
        r = int(POST_CFG["rate"])
        await safe_edit(cb, "📤 <b>Creator Post Views</b>\n\n"
                        f"Abhi: 1000 views = <b>{r}</b> points (100 pts = ₹1)" + ("" if POST_CFG["on"] else "\n⏸ <b>Posts BAND hain</b>")
                        + "\n\nNeeche se chuno, ya likho: <code>/postrate 60</code>",
                        kb([btn(("✅ " if r == v else "") + str(v), f"adx:prate:{v}") for v in (40, 50, 60)],
                           [btn(("✅ " if r == v else "") + str(v), f"adx:prate:{v}") for v in (80, 100, 150)],
                           [btn("⏸ Posts band karo" if POST_CFG["on"] else "▶️ Posts chalu karo", "adx:prate:tg")],
                           [btn("⬅️ Admin Panel", "adm:home")]))
        return
    if act == "ci":
        lst = " · ".join(f"din {i + 1}: <b>{v}</b>" for i, v in enumerate(CHECKIN_CFG["pts"]))
        await safe_edit(cb, "🔥 <b>Daily Check-in points</b>" + ("" if CHECKIN_CFG["on"] else " · ⏸ <b>BAND</b>") + f"\n\n{lst}\n\n"
                        f"Ek chakkar me kul: <b>{sum(CHECKIN_CFG['pts'])} pts</b> (100 pts = ₹1). Chakkar ke baad din 1 se dobara.\n\n"
                        "Badalne ke liye likho: <code>/checkin 5 5 10 10 15 15 30</code>\nBand / chalu: <code>/checkin off</code> · <code>/checkin on</code>",
                        admin_back_kb())
        return
    if act == "tnp":
        await safe_edit(cb, "😂 <b>TRUST NOTHING — challenge points</b>\n\n"
                        f"🔥 1 din: <b>{TN_CFG['c1']}</b> · ⚡ 2 din: <b>{TN_CFG['c2']}</b> · 👑 3 din: <b>{TN_CFG['c3']}</b> pts\n\n"
                        "Badalne ke liye likho: <code>/tnpoints 50 150 400</code> (0 0 0 = band)", admin_back_kb())
        return
    if act == "upd":
        await start_update_broadcast(cb.message.chat.id)
    elif act == "reel":
        await bot.send_message(cb.from_user.id, f"<pre>{esc(await reel_report_text())}</pre>\n👆 Daba kar copy karo, khaali jagah bharo aur bhej do.")
    elif act == "reelmake":
        await start_reelmake(cb.from_user.id)
    elif act == "video3d":
        await start_reel3d(cb.from_user.id)
    elif act == "factvideo":
        await start_factvideo(cb.from_user.id)
    elif act == "screenreel":
        await start_screenreel(cb.from_user.id)
    elif act == "funnel":
        await safe_edit(cb, await funnel_text(), admin_back_kb())
    elif act == "usr":
        await set_state(ADMIN_ID, "admin_usr_id")
        await safe_edit(cb, "🔎 <b>User Dekho</b>\n\nUser ki <b>ID</b> bhejein:", admin_cancel_kb())
    elif act == "del":
        await set_state(ADMIN_ID, "admin_del_id")
        await safe_edit(cb, "🗑 <b>User Data Delete</b>\n\nJis user ka poora data hatana hai uski <b>ID</b> bhejein:", admin_cancel_kb())
    elif act == "delc":
        await send_delete_card(cb.message.chat.id, int(parts[2]))
    elif act == "delgo":
        uid, w = int(parts[2]), parts[3] == "0"
        res = await delete_user_data(uid, cb.from_user.id, block_welcome=w)
        if not res["ok"]:
            why = {"nouser": "Ye ID database me nahi mili.", "pending_wd": "Is user ka <b>withdraw pending</b> hai — pehle use pay/reject karein, phir delete."}[res["reason"]]
            await safe_edit(cb, f"⚠️ {why}", admin_back_kb())
            return
        n = res["n"]
        await safe_edit(
            cb,
            f"✅ <b>Data delete ho gaya</b> — <code>{uid}</code>\n\n"
            f"🧾 Ledger {n['ledger']} · 👥 Refers {n['referrals']} · 🎡 Spin {n['spin']} · 📋 Tasks {n['tasks']} · "
            f"⚡ Claims {n['drops']} · 🎯 Cards {n['cards']}\n\nAb ye user /start karega to bilkul naya hoga"
            + (" (welcome spin <b>nahi</b> milegi)." if w else " (welcome spin phir milegi)."),
            admin_back_kb(),
        )
        await safe_log(f"🗑 <b>User data deleted</b> — <code>{uid}</code> by <code>{cb.from_user.id}</code>")
    elif act == "boost":
        mi = boost_info()
        await safe_edit(
            cb,
            "⚡ <b>Bonus Points Hour</b>\n\n"
            + (f"Abhi <b>{mi['mult']}x</b> chal raha hai ✅\n\n" if mi else "Abhi band hai.\n\n")
            + "Task points + spin aur 4-kaam bonus spin <b>×N</b> ho jata hai.\n\n"
            "ON: <code>/boost 2 3</code>  (2x, 3 ghante)\nOFF: <code>/boost off</code>\n"
            "Weekend auto: env <code>WEEKEND_BOOST_MULT=2</code>",
            admin_back_kb(),
        )
    elif act == "bcs":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_bc_seg":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Broadcast try karein.", admin_back_kb())
            return
        data = {**st["data"], "seg": parts[2]}
        n = await users.count_documents(seg_query(parts[2]))
        await set_state(ADMIN_ID, "admin_bc_confirm", data)
        text, markup = bc_confirm_card(n, data)
        await safe_edit(cb, text, markup)
    elif act == "bcsch":
        global BC_SCHED_PENDING
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_bc_confirm":
            await safe_edit(cb, "⌛ Session expire ho gaya. Dobara Broadcast try karein.", admin_back_kb())
            return
        d = st["data"]
        if parts[2] == "m9":
            tmr = (datetime.now(IST) + timedelta(days=1)).replace(hour=9, minute=0, second=0, microsecond=0)
            at = tmr.astimezone(timezone.utc)
        else:
            at = now_utc() + timedelta(hours=int(parts[2]))
        item = {"id": f"b{int(time.time() * 1000)}", "at": at, "chat_id": int(d["chat_id"]), "message_id": int(d["message_id"]),
                "btn_text": d.get("btn_text"), "btn_url": d.get("btn_url"), "seg": d.get("seg")}
        await config.update_one({"_id": "bc_sched"}, {"$push": {"items": item}}, upsert=True)
        BC_SCHED_PENDING = True
        await clear_state(ADMIN_ID)
        await safe_edit(cb, f"⏰ <b>Broadcast schedule ho gaya</b>\n\nBhejne ka time: <b>{esc(fmt_ist(at))}</b>", admin_back_kb())


async def bc_sched_loop() -> None:
    global BC_SCHED_PENDING
    while True:
        await asyncio.sleep(60)
        try:
            if not BC_SCHED_PENDING:
                continue
            doc = await config.find_one({"_id": "bc_sched"})
            items = (doc or {}).get("items") or []
            if not items:
                BC_SCHED_PENDING = False
                continue
            now = now_utc()
            due = [x for x in items if (x["at"].replace(tzinfo=timezone.utc) if x["at"].tzinfo is None else x["at"]) <= now]
            if not due:
                continue
            await config.update_one({"_id": "bc_sched"}, {"$pull": {"items": {"id": {"$in": [x["id"] for x in due]}}}})
            for x in due:
                spawn(run_admin_broadcast(x["chat_id"], x["message_id"], x.get("btn_text"), x.get("btn_url"), x.get("seg")))
        except Exception:
            logger.exception("bc_sched_loop")


@router.message(Command("ads"))
async def cmd_ads(m: Message, command: CommandObject):
    """📺 Monetag ads — Telegram se bhi wahi jo app ke Admin Panel → Settings me hai."""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").lower().split()
    if len(a) == 2 and a[0] == "inapp" and a[1] in ("on", "off"):
        ADS_CFG["inapp"] = a[1]; await ads_save()
    elif len(a) == 2 and a[0] == "banner" and a[1] in ("off", "tg", "all"):
        ADS_CFG["banner"] = a[1]; await ads_save()
    elif a[:1] == ["links"]:
        await set_state(ADMIN_ID, "admin_monetag_links", {}, ttl_min=30)
        await m.answer("🔗 Saare <b>Direct Links</b> ek message me bhejo — har line me ek (max 10).\n"
                       "Purane hat jayenge. Sirf default rakhna ho to <code>reset</code> bhejo.", reply_markup=admin_cancel_kb())
        return
    elif a[:1] == ["tag"]:
        await set_state(ADMIN_ID, "admin_monetag_tag", {}, ttl_min=30)
        await m.answer("🖼 Monetag ka <b>banner code</b> (In-Page Push / Vignette) poora paste karo — ya sirf zone number.",
                       reply_markup=admin_cancel_kb())
        return
    elif a:
        await m.answer("❓ Samjha nahi. Sirf <code>/ads</code> bhejo — saare options dikh jayenge.")
        return
    await m.answer(ads_status_text(), disable_web_page_preview=True)


@router.message(Command("adcheck"))
async def cmd_adcheck(m: Message):
    """v48.2 📺 Ads kyun nahi aa rahe — settings + phone se aayi ginti (SDK aaya ya nahi, reward ad poore hue ya nahi), din ke hisaab se."""
    if not is_admin(m.from_user.id):
        return
    ar = (site_ctx.get("db") or {}).get("ad_rewards")
    td = datetime.now(IST).date()
    days = [td - timedelta(days=i) for i in range(3, -1, -1)]
    lines = []
    for d in days:
        k = d.strftime("%Y%m%d")
        p = await config.find_one({"_id": f"adping:{k}"}) or {}
        done = users_n = 0
        if ar is not None:
            try:
                async for x in await ar.aggregate([{"$match": {"_id": {"$regex": f":{k}$"}}},
                                             {"$group": {"_id": None, "n": {"$sum": "$n"}, "u": {"$sum": 1}}}]):
                    done, users_n = int(x.get("n") or 0), int(x.get("u") or 0)
            except Exception:
                logger.exception("adcheck ad_rewards")
        g = lambda key: int(p.get(key) or 0)  # noqa: E731
        lines.append(f"<b>{d.strftime('%d %b')}</b>\n"
                     f"  📱 Mini App SDK: ✅ {g('tg_sdk_ok')} · ❌ {g('tg_sdk_no')}   🌐 Website SDK: ✅ {g('web_sdk_ok')} · ❌ {g('web_sdk_no')}\n"
                     f"  🎁 Reward ad: poora {g('rw_ok')} · beech me chhoda {g('rw_skip')} · SDK nahi {g('rw_nosdk')} · error {g('rw_err')}\n"
                     f"  ⏱ Auto ad koshish: {g('auto_try')}   ✅ Inaam mila (server): {done} ad, {users_n} users")
    await m.answer(
        "📺 <b>Ad jaanch</b>\n\n"
        f"Auto ad (inApp): <b>{'✅ ON' if ADS_CFG.get('inapp') != 'off' else '⛔ OFF'}</b> · Banner: <b>{esc(str(ADS_CFG.get('banner')))}</b> · "
        f"Website ads: <b>{'✅ ON' if ADS_CFG.get('web', 'on') != 'off' else '⛔ OFF'}</b>\n\n"
        + "\n\n".join(lines) + "\n\n"
        "ℹ️ SDK ❌ zyada = phone par Monetag ki script hi nahi aa rahi (net / ad-blocker / Monetag ka server).\n"
        "SDK ✅ par 'error' ya 'beech me chhoda' zyada aur 'poora' 0 = script aa rahi hai par Monetag ad nahi de raha — Monetag dashboard dekho (zone / account).\n"
        "Ginti v48.2 ke baad se shuru hoti hai. Settings badalne ke liye /ads")


@router.message(Command("boost"))
async def cmd_boost(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    args = (command.args or "").split()
    if not args:
        mi = boost_info()
        await m.answer(("⚡ Abhi <b>%dx</b> chal raha hai.\n\n" % mi["mult"] if mi else "⚡ Bonus Points Hour abhi band hai.\n\n")
                       + "ON: <code>/boost 2 3</code> (2x, 3 ghante)\nOFF: <code>/boost off</code>")
        return
    if args[0].lower() == "off":
        BOOST.update(mult=1, until=None)
        await config.replace_one({"_id": "boost"}, {"_id": "boost", "mult": 1, "until": None}, upsert=True)
        live_state["v"] += 1
        await m.answer("⚡ Bonus Points Hour band kar diya.")
        return
    try:
        mult = max(2, min(5, int(args[0])))
        hours = max(0.5, min(48.0, float(args[1]) if len(args) > 1 else 2.0))
    except ValueError:
        await m.answer("Use: <code>/boost 2 3</code> (2x, 3 ghante) ya <code>/boost off</code>")
        return
    until = now_utc() + timedelta(hours=hours)
    BOOST.update(mult=mult, until=until)
    await config.replace_one({"_id": "boost"}, {"_id": "boost", "mult": mult, "until": until}, upsert=True)
    live_state["v"] += 1
    text = (
        _head("⚡", f"BONUS POINTS HOUR — {mult}X", f"Only {hours:g} hours")
        + "Right now <b>Tasks</b> points + spins and the <b>4-task bonus spin</b> are <b>×%d</b> 🔥\n\n" % mult
        + "Ends soon ⏳"
    )
    await deliver(TASK_CHANNEL_ID, lambda cid: bot.send_message(cid, text, reply_markup=_post_rows(("bot",), "⚡ Open now")))
    await m.answer(f"⚡ <b>{mult}x Bonus Points Hour ON</b> — {hours:g} ghante.\nChannel par announce bhi ho gaya ✅")


@router.message(Command("aiinfo"))
async def cmd_aiinfo(m: Message, command: CommandObject):
    """v16.7: AI Madad ko extra jaankari do (naya feature, badla rule). /aiinfo text | /aiinfo clear | /aiinfo"""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    if arg.lower() in ("clear", "off", "hatao"):
        await config.delete_one({"_id": "ai_info"})
        await m.answer("🤖 AI Madad ki extra jaankari hata di ✅ (5 min me lagu)")
        return
    if arg:
        await config.update_one({"_id": "ai_info"}, {"$set": {"text": arg[:1500], "at": datetime.now(timezone.utc)}}, upsert=True)
        await m.answer("🤖 AI Madad ko nayi jaankari mil gayi ✅ (5 min me lagu)")
        return
    d = await config.find_one({"_id": "ai_info"})
    cur = esc((d or {}).get("text") or "— kuch nahi —")
    await m.answer("🤖 <b>AI Madad — extra jaankari</b>\n" + cur
                   + "\n\nBadalne ke liye: <code>/aiinfo naya feature ya rule yahan likho</code>\nHatane ke liye: <code>/aiinfo clear</code>")


@router.message(Command("autopost"))
async def cmd_autopost(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip().lower().split()
    if arg and arg[0] in ("on", "off"):
        await config.update_one({"_id": "autopost"}, {"$set": {"enabled": arg[0] == "on"}}, upsert=True)
    elif arg and arg[0] == "hours" and len(arg) > 1:
        try:
            h = float(arg[1])
            assert 1 <= h <= 72
        except (ValueError, AssertionError):
            await m.answer("Use: <code>/autopost hours 12</code>  (1 se 72 ke beech)")
            return
        await config.update_one({"_id": "autopost"}, {"$set": {"hours": h}}, upsert=True)
    elif arg and arg[0] == "now":
        out = await autopost_once(force=True)
        await m.answer(f"📣 Result: <code>{esc(out)}</code>")
        return
    c = await autopost_cfg()
    la = fmt_ist(c["last_at"]) if c["last_at"] else "abhi tak nahi"
    await m.answer(
        "📣 <b>Channel Auto Post</b>\n\n"
        f"Status: <b>{'ON ✅' if c['enabled'] else 'OFF ⏸'}</b>\nHar: <b>{c['hours']:g} ghante</b>\nPichhla post: {la}\n\n"
        "<code>/autopost on</code> · <code>/autopost off</code>\n<code>/autopost hours 12</code> · <code>/autopost now</code>"
    )


@router.message(Command("dbsize"))
async def cmd_dbsize(m: Message, command: CommandObject):
    """v50.1 🗄 Database kitna bhara + Telegram me gaye archive. /dbsize run = abhi purana data bhejo."""
    if not is_admin(m.from_user.id):
        return
    if (command.args or "").strip().lower() == "run":
        await m.answer("⏳ Purana data Telegram log channel me bhej raha hoon…")
        r = await db_archive_once(force=True)
        await m.answer(f"✅ {r['files']} file, {r['docs']} purani lines bheji.")
    mb = await db_size_mb()
    lines = [f"🗄 <b>Database: {mb:.0f} MB</b> / 512 MB (free)", f"📦 {DBARCH_AT_MB} MB se upar purana data apne aap Telegram me jata hai.", ""]
    try:
        raw = mongo[DB_NAME]
        for c in ("users", "ledger", "spin_log", "post_views", "drop_claims", "referrals", "withdrawals", "inbox"):
            st = await raw.command({"collStats": c})
            lines.append(f"• {c}: {int(st.get('count', 0))} · {(st.get('size', 0) + st.get('totalIndexSize', 0)) / 1048576:.1f} MB")
        lines.append("")
        async for a in raw["db_archives"].find({}).sort("at", -1).limit(8):
            lines.append(f"📦 {a['at']:%d %b} · {a['col']} · {a['n']} lines · code <code>{a['_id']}</code>")
    except Exception as e:
        lines.append(f"⚠️ {esc(str(e)[:120])}")
    if DBARCH_STATE.get("err"):
        lines.append(f"\n⚠️ Pichhli galti: {esc(DBARCH_STATE['err'])}")
    lines.append("\n<code>/dbsize run</code> — abhi purana data bhejo")
    await m.answer("\n".join(lines))


@router.message()
async def on_message(m: Message):
    if m.from_user is None:
        return
    if m.text and m.text.startswith("/"):
        raise SkipHandler()          # v86: neeche wale Command handler (asblinks, junkdb, backup, perf…) tak jaane do
    uid = m.from_user.id
    st = await get_state(uid)
    if st:
        if st["name"] == "pp_shot" and is_staff(uid):      # v86: payment proof screenshot
            await handle_pp_shot(m, st)
            return
        if st["name"] == "await_code":
            await handle_code(m)
            return
        if st["name"] == "fr_msg":           # v0: Free Recharge winner ka ek line ka message
            await handle_fr_msg(m, st)
            return
        if st["name"] in ("invite_code", "invite_confirm"):
            await handle_invite_code(m)
            return
        if st["name"] == "report":
            await handle_report(m)
            return
        if st["name"] == "sq_join":
            await handle_sq_join(m)
            return
        if st["name"].startswith("reel_") and is_admin(uid):
            await handle_reel_state(m, st)
            return
        if st["name"] == "wd_detail":
            await handle_wd_detail(m, st)
            return
        if st["name"] == "wd_name":
            await handle_wd_name(m, st)
            return
        if st["name"] == "staff_gcode" and is_staff(uid):
            await clear_state(uid)
            r = await gplay_pay(str((st.get("data") or {}).get("wid") or ""), m.text or "", uid, m.from_user.full_name)
            await m.answer(esc(r.get("msg") or r.get("error") or "Error"), reply_markup=staff_back_kb())
            return
        if is_admin(uid) and st["name"].startswith("admin_"):
            await handle_admin_state(m, st)
            return
    await m.answer(
        "👋 Menu ke liye neeche ke buttons use karein ya /start dabayein.",
        reply_markup=await user_menu(uid),
    )


# ======================================================================
#  BACKGROUND JOBS: WINNER + BROADCAST
# ======================================================================
async def declare_winner(winners_list: list) -> None:
    async with broadcast_lock:
        try:
            await _declare_winner(winners_list)
        except Exception:
            logger.exception("declare_winner failed")
            await config.update_one({"_id": "giveaway"}, {"$set": {"closing": False}})
            await notify_admin(
                "❌ Winner process me error aaya. Giveaway wapas khol diya gaya hai.\n"
                "Agar winner ko code mil chuka ho to dobara declare karne se pehle check kar lein."
            )


def result_post_texts(no, all_w: list, losers: list, total: int, declared_at, all_random: bool) -> list:
    """Channel result: winner + participants (side by side, tappable naam, quote style). Max ~60 naam / message."""
    single = len(all_w) == 1
    wnames = "  •  ".join(mention(x["id"], x["name"]) for x in all_w)
    lost_total = max(0, total - len(all_w))
    head = (
        f"🏆 <b>{sc('giveaway')} #{no} — {sc('result')}</b> 🏆\n"
        "━━━━━━━━━━━━━━━\n"
        f"🎯 {'The winner' if single else 'The winners'} of this giveaway 👇\n\n"
        f"<blockquote>🏆 <b>{'Winner' if single else 'Winners'}:</b>\n{wnames}</blockquote>\n\n"
        f"👥 Total participants: <b>{total}</b>\n"
        f"🏅 Winners: <b>{len(all_w)}</b>   ·   👥 Other participants: <b>{lost_total}</b>\n"
        f"🕒 {fmt_ist(declared_at)}"
        + ("\n🎲 Random pick (more 🎟 entries = more chances)" if all_random else "")
    )
    foot = (
        "\n\n✅ The prize has been sent to the winner's DM.\n"
        "😊 Not this time? The next entry is free — tap a name to see the profile."
    )
    shown = losers[:RESULT_MAX_NAMES]
    hidden = max(0, lost_total - len(shown))

    def block(chunk: list, title: str) -> str:
        names = "  •  ".join(mention(x["id"], x["name"]) for x in chunk)
        return f"<blockquote expandable>{title}\n{names}</blockquote>"

    texts = []
    first, rest = shown[:40], shown[40:]
    msg = head
    if first:
        msg += "\n\n" + block(first, "👥 <b>Other participants:</b>")
    texts.append(msg)
    for i in range(0, len(rest), 60):
        texts.append(block(rest[i:i + 60], "📜 <b>Participants (continued):</b>"))
    tail = foot + (f"\n➕ <b>{hidden}</b> more participants" if hidden else "")
    tail += f"\n🤖 Next giveaway: https://t.me/{BOT_USERNAME}"
    texts[-1] += tail
    return texts


def _wlabel(x: dict) -> str:
    return esc(x["name"]) + (f" (@{esc(x['username'])})" if x.get("username") else "")


@tx
async def _declare_winner(wl: list) -> None:
    gw = await get_giveaway() or {}
    paid = list(gw.get("paid_winners") or [])  # pehle ke attempt me jinko code ja chuka hai
    infos = []
    for w in wl:
        wu = await users.find_one({"_id": w["id"]}) or {}
        infos.append(
            {
                "id": w["id"],
                "name": wu.get("name") or "Ek user",
                "username": wu.get("username"),
                "code": w["code"],
                "random": bool(w.get("random")),
            }
        )

    # giveaway band karo (naye entries na aayein)
    await config.update_one({"_id": "giveaway"}, {"$set": {"closing": True}})

    # 1) redeem code -> har winner ke DM.
    #    Bot block / delete kiya ho to code usko nahi jata — wahi code kisi aur entrant ko chala jata hai.
    ok, failed, replaced = [], [], []
    taken = {i["id"] for i in infos} | {p["id"] for p in paid}
    for orig in infos:
        cur = orig
        for _try in range(REPLACE_TRIES):
            pp = prize_points(cur["code"])
            res = await deliver(
                cur["id"],
                lambda uid, c=cur["code"], pp=pp: bot.send_message(uid, winner_pts_text(pp) if pp else winner_dm_text(c), reply_markup=channel_kb()),
            )
            if res == OK and pp:      # v34: points inaam — seedha wallet me (code nahi)
                ok.append(cur)
                if cur is not orig:
                    replaced.append((orig, cur))
                try:
                    await wallet_apply(cur["id"], pp, "gw_win", ref=f"gw:{str(gw.get('created_at') or gw.get('code') or '')[:19]}:{cur['id']}",
                                       note="🏆 Giveaway winner", earned_delta=pp)
                    if cur["id"] >= APP_UID_BASE:
                        await inbox_add(cur["id"], winner_pts_text(pp))
                except Exception:
                    logger.exception("winner pts")
                break
            if res == OK:
                ok.append(cur)
                if cur is not orig:
                    replaced.append((orig, cur))
                try:   # code app ke 🔔 Notifications + Profile → Mere Codes me bhi
                    await inbox_add(cur["id"], winner_dm_text(cur["code"]), code=cur["code"]) if cur["id"] < APP_UID_BASE \
                        else await inbox_col.update_one({"uid": cur["id"], "text": {"$regex": re.escape(str(cur["code"]))}},
                                                        {"$set": {"code": str(cur["code"])[:120]}})
                except Exception:
                    logger.exception("winner inbox")
                break
            if res == JUNK:
                await mark_junk(cur["id"])
            rep_w = await pick_random_winner(exclude=taken)
            if not rep_w:  # koi aur entrant bacha nahi
                failed.append(cur)
                break
            taken.add(rep_w["_id"])
            ru = await users.find_one({"_id": rep_w["_id"]}) or {}
            cur = {
                "id": rep_w["_id"],
                "name": ru.get("name") or "Ek user",
                "username": ru.get("username"),
                "code": orig["code"],
                "random": True,
            }
        else:
            failed.append(cur)
    if failed:
        upd: dict = {"$set": {"closing": False}}
        if ok:  # jinko code chala gaya unki entry hata do, taaki dobara pick na ho
            await entries.delete_many({"_id": {"$in": [i["id"] for i in ok]}})
            upd["$push"] = {
                "paid_winners": {
                    "$each": [
                        {"id": i["id"], "name": i["name"], "username": i.get("username"), "random": i["random"]}
                        for i in ok
                    ]
                }
            }
        await config.update_one({"_id": "giveaway"}, upd)
        msg = "❌ <b>Ye winner(s) ko DM nahi ja paya</b> (bot block kiya ya start nahi kiya):\n"
        msg += "\n".join(f"• {_wlabel(i)} (<code>{i['id']}</code>)" for i in failed)
        if ok:
            msg += (
                "\n\n✅ In winner(s) ko code mil chuka hai:\n"
                + "\n".join(f"• {_wlabel(i)}" for i in ok)
                + "\n\nUnki entry hata di gayi hai. Giveaway wapas khul gaya — "
                "<b>baaki winner(s)</b> dobara chunke declare karein."
            )
        else:
            msg += "\n\nKuch bhi delete nahi hua. Dusra winner chunein."
        await notify_admin(msg, admin_back_kb())
        return

    all_w = paid + [
        {"id": i["id"], "name": i["name"], "username": i.get("username"), "random": i["random"]} for i in ok
    ]
    ids = [x["id"] for x in all_w]
    # participants (jo nahi jeete) — entries delete hone se pehle naam save (result post + Mini App ke liye)
    loser_docs = [
        {"id": e["_id"], "name": e.get("name"), "username": e.get("username")}
        async for e in entries.find({"_id": {"$nin": ids}}, {"name": 1, "username": 1}).sort("entered_at", 1).limit(RESULT_STORE_NAMES)
    ]
    winner_label = ", ".join(_wlabel(x) for x in all_w)
    all_random = all(x.get("random") for x in all_w)

    # 2) baaki sabko (non-winners) announcement
    entries_count = await entries.count_documents({}) + len(paid)
    targets = await non_winner_ids(set(ids))
    status = await bot.send_message(ADMIN_ID, f"📨 Non-winners ko message bhej raha hoon… 0/{len(targets)}")
    stats = await run_broadcast(
        targets,
        lambda uid: bot.send_message(uid, non_winner_text(winner_label, len(all_w)), reply_markup=channel_kb()),
        make_progress(status, "📨 Non-winners broadcast"),
    )

    # 2b) v34: tasalli inaam — jisne entry ki (reel/post me code dhoonda = channel ko fayda) usko thode points
    try:
        tp = int((await goal_cfg()).get("thanks_pts") or 0)
        if tp > 0 and targets:
            gref = str(gw.get("created_at") or "")[:19]
            spawn(_gw_thanks(list(targets), tp, gref))
    except Exception:
        logger.exception("gw thanks")

    # 3) cleanup: giveaway ka poora data (code, links, entries) delete — naye giveaway ke liye reset
    giveaway_no = await winners.count_documents({}) + 1
    declared_at = now_utc()
    await config.delete_one({"_id": "giveaway"})
    deleted = (await entries.delete_many({})).deleted_count
    await users.update_many({}, {"$set": {"wrong_count": 0, "locked_until": None}})
    first = all_w[0]
    ins = await winners.insert_one(
        {
            "winner_id": first["id"],
            "name": first["name"],
            "username": first.get("username"),
            "winners_all": [{"id": x["id"], "name": x["name"], "username": x.get("username")} for x in all_w],
            "random": all_random,
            "giveaway_no": giveaway_no,
            "declared_at": declared_at,
            "entries_count": entries_count,
            "entries_deleted": deleted,
            "notified": stats,
            "losers": loser_docs,
            "losers_total": max(0, entries_count - len(all_w)),
        }
    )
    live_state["v"] += 1
    for x in all_w:  # winner ko bonus spin
        if await grant_spins(x["id"], SPIN_PER_WIN, f"win:{giveaway_no}:{x['id']}", "winner"):
            spawn(deliver(
                x["id"],
                lambda cid: bot.send_message(
                    cid, f"🏆 Winner bonus: <b>+{SPIN_PER_WIN} spin</b> 🎡 mili!", reply_markup=kb(spin_btn_row())
                ),
            ))
    await close_channel_post(gw)  # purani giveaway post "khatam" ho jati hai

    # 4) winner proof -> task channel par (winner + participants, quote style, tappable naam)
    proof = "— (off)"
    if POST_WINNER_TO_CHANNEL:
        texts = result_post_texts(giveaway_no, all_w, loser_docs, entries_count, declared_at, all_random)
        last = len(texts) - 1
        first_id = None
        sent_all = True
        for n, txt in enumerate(texts):
            markup = kb([btn("🎁 " + sc("next giveaway"), url=f"https://t.me/{BOT_USERNAME}")]) if n == last else None
            pres, pmsg = await deliver_result(
                TASK_CHANNEL_ID, lambda cid, t=txt, mk=markup: bot.send_message(cid, t, reply_markup=mk)
            )
            if pres == OK and pmsg:
                if first_id is None:
                    first_id = pmsg.message_id
            else:
                sent_all = False
                if first_id is None:
                    break
        if first_id is not None:
            await winners.update_one({"_id": ins.inserted_id}, {"$set": {"proof_url": post_link(first_id)}})
            proof = "✅ Post ho gaya" if sent_all else "⚠️ Post adhoori gayi"
        else:
            proof = "⚠️ Post nahi hua (bot ko channel me admin banayein)"

    # 5) reports
    report = (
        "✅ <b>Winner declare ho gaya!</b>\n\n"
        + "\n".join(f"🏆 {_wlabel(x)}  (<code>{x['id']}</code>)" for x in all_w)
        + "".join(
            f"\n♻️ {_wlabel(o)} ko DM nahi ja paya → code <b>{_wlabel(n)}</b> ko bheja gaya" for o, n in replaced
        )
        + f"\n🎁 Giveaway #: <b>{giveaway_no}</b>\n"
        f"📨 Notified: <b>{stats['sent']}</b> / {stats['total']}\n"
        f"🚫 Blocked (Junk me gaye): <b>{stats['junk']}</b>\n"
        f"⚠️ Failed: <b>{stats['failed']}</b>\n"
        f"📣 Channel proof post: {proof}\n"
        f"🧹 Giveaway ka data + <b>{deleted}</b> entries delete ho gayi.\n\n"
        "Naye giveaway ke liye <b>Add Giveaway Code</b> use karein."
    )
    await notify_admin(report, admin_back_kb())
    await safe_log(
        "🏆 <b>Winner Declared</b>\n\n"
        + "\n".join(f"👤 {_wlabel(x)}  🆔 <code>{x['id']}</code>" for x in all_w)
        + f"\n🎁 Giveaway #{giveaway_no}  |  🎟 Entries: {entries_count}\n"
        f"📨 Notified: {stats['sent']}/{stats['total']}  |  🚫 Junk: {stats['junk']}\n"
        f"🕒 {fmt_ist(declared_at)}"
    )


# ======================================================================
#  WINNER TIME WATCHER  (admin ko time par ping + 1 ghante pehle entry walon ko reminder)
# ======================================================================
async def remind_entrants(wa: datetime) -> None:
    async with broadcast_lock:
        try:
            ids = [d["_id"] async for d in entries.find({}, {"_id": 1})]
            if not ids:
                return
            text = (
                "⏰ <b>Winner 1 ghante me chuna jayega!</b>\n\n"
                f"🎟 Aapki entry confirm hai. Winner: <b>{esc(fmt_when(wa))}</b>\n"
                "📢 Result aur proof channel par post hoga — bane rahein 👇"
            )
            await run_broadcast(ids, lambda uid: bot.send_message(uid, text, reply_markup=channel_kb()))
        except Exception:
            logger.exception("remind_entrants failed")


async def giveaway_watch_once() -> None:
    gw = await get_giveaway()
    if not gw or gw.get("closing") or not gw.get("winner_at"):
        return
    wa, now = gw["winner_at"], now_utc()
    if wa.tzinfo is None:
        wa = wa.replace(tzinfo=timezone.utc)

    if not gw.get("users_reminded") and now >= wa - timedelta(hours=1):
        res = await config.update_one(
            {"_id": "giveaway", "users_reminded": {"$ne": True}}, {"$set": {"users_reminded": True}}
        )
        if res.modified_count and now < wa:
            spawn(remind_entrants(wa))

    if not gw.get("admin_pinged") and now >= wa:
        res = await config.update_one(
            {"_id": "giveaway", "admin_pinged": {"$ne": True}}, {"$set": {"admin_pinged": True}}
        )
        if res.modified_count:
            n = await entries.count_documents({})
            await notify_admin(
                "⏰ <b>Winner ka time ho gaya!</b>\n\n"
                f"🔑 Code: <code>{esc(gw['code'])}</code>\n"
                f"🎟 Entries: <b>{n}</b>\n\n"
                "Winner chunne ke liye neeche dabayein 👇",
                kb(
                    [btn("🎲 Random Pick", "adm:win_rand")],
                    [btn("🏆 Select Winner (ID se)", "adm:winner")],
                    [btn("✏️ Edit Giveaway", "adm:edit")],
                ),
            )


async def giveaway_watch_loop() -> None:
    while True:
        await asyncio.sleep(45)
        try:
            await giveaway_watch_once()
        except Exception:
            logger.exception("giveaway_watch_loop")


async def run_admin_broadcast(
    src_chat_id: int, src_message_id: int, btn_text: Optional[str], btn_url: Optional[str], seg: Optional[str] = None
) -> None:
    async with broadcast_lock:
        try:
            markup = kb([btn(btn_text, url=btn_url)]) if btn_text and btn_url else None
            uids = [d["_id"] async for d in users.find(seg_query(seg), {"_id": 1})]
            status = await bot.send_message(ADMIN_ID, f"📢 Broadcast shuru… 0/{len(uids)}")
            stats = await run_broadcast(
                uids,
                lambda uid: bot.copy_message(uid, src_chat_id, src_message_id, reply_markup=markup),
                make_progress(status, "📢 Broadcast"),
                allow_silent=True,
            )
            await notify_admin(
                "✅ <b>Broadcast complete!</b>\n\n"
                f"👥 Total: <b>{stats['total']}</b>\n"
                f"✅ Sent: <b>{stats['sent']}</b>\n"
                f"🚫 Blocked (Junk me gaye): <b>{stats['junk']}</b>\n"
                f"⚠️ Failed: <b>{stats['failed']}</b>\n\n"
                "Junk users hatane ke liye <b>Clear Junk</b> use karein.",
                admin_back_kb(),
            )
            await safe_log(
                f"📢 <b>Broadcast Done</b> — ✅ {stats['sent']} / {stats['total']}  |  🚫 Junk: {stats['junk']}"
            )
        except Exception:
            logger.exception("broadcast failed")
            await notify_admin("❌ Broadcast me error aaya. Logs check karein.")


# ======================================================================
#  🎯 REWARD CARDS  (streak / refer milestone -> ₹ redeem code, admin deta hai)
# ======================================================================
TRACKS = {"streak": ("🔥 Streak", "din"), "refer": ("👥 Refer", "refer")}


def pub_name(uid, name) -> str:
    """Channel post me poora naam — uid ho to tappable link (koi masking nahi)."""
    return mention(int(uid), name) if uid else esc(disp_name(name))


def mention(uid: int, name: Optional[str]) -> str:
    """Blue clickable naam (profile khulti hai)."""
    return f'<a href="tg://user?id={uid}">{esc((name or "User")[:30])}</a>'


def site_invalidate(uid: int) -> None:
    fn = site_ctx.get("hooks", {}).get("invalidate")
    if fn:
        fn(uid)


def parse_cards(text: str) -> Optional[list]:
    """'20:10, 50:20' -> [[20,10],[50,20]]  (targets badhte hue, max 8 cards)."""
    out = []
    for part in re.split(r"[,\n;]+", text or ""):
        part = part.strip()
        if not part:
            continue
        m = re.fullmatch(r"(\d{1,4})\s*[:=\-]\s*(\d{1,5})", part)
        if not m:
            return None
        out.append([int(m.group(1)), int(m.group(2))])
    if not out or len(out) > 8:
        return None
    targets = [t for t, _ in out]
    if targets != sorted(set(targets)) or min(targets) < 1 or any(a < 1 for _, a in out):
        return None
    return out


def cards_text(track: str) -> str:
    label, unit = TRACKS[track]
    return ", ".join(f"{t} {unit} → ₹{a}" for t, a in REWARD_CFG[track])


async def grant_card(uid: int, track: str, cycle: int, value: int) -> Optional[dict]:
    """Value kisi target tak pahunchi ho to card 'earned' (idempotent). v15.4: chhoota hua (pichhla) target bhi de do —
    pehle sirf barabar hone par milta tha, beech me ginti uchhli ya admin ne target badla to card kabhi nahi milta tha."""
    got = None
    for target, amount in REWARD_CFG[track]:
        if value >= target:
            rid = f"{uid}:{track}:{cycle}:{target}"
            try:
                await rewards.insert_one(
                    {"_id": rid, "uid": uid, "track": track, "cycle": cycle, "target": target,
                     "amount": amount, "status": "earned", "earned_at": now_utc()}
                )
            except DuplicateKeyError:
                continue
            site_invalidate(uid)
            got = {"id": rid, "track": track, "target": target, "amount": amount}
    return got


async def cards_sync_core(uid: int) -> dict:
    """Reward Cards page khulte hi: poore hue par na mile cards de do, aur aakhri card ke baad ginti 0 se (naya cycle)."""
    u = await users.find_one({"_id": uid}, {"streak": 1, "streak_cycle": 1, "ref_cycle_count": 1, "ref_cycle": 1, "banned": 1})
    if not u or u.get("banned"):
        return {"status": "no"}
    made = 0
    for track, vk, ck in (("streak", "streak", "streak_cycle"), ("refer", "ref_cycle_count", "ref_cycle")):
        val, cyc = int(u.get(vk) or 0), int(u.get(ck) or 1)
        if val <= 0:
            continue
        if await grant_card(uid, track, cyc, val):
            made += 1
        top = max(t for t, _ in REWARD_CFG[track])
        if val >= top:
            await users.update_one({"_id": uid, ck: u.get(ck)}, {"$set": {vk: 0, ck: cyc + 1}})
            made += 1
    if made:
        invalidate_user(uid)
        site_invalidate(uid)
    return {"status": "ok", "changed": made}


async def notify_card_earned(uid: int, card: dict) -> None:
    label, unit = TRACKS[card["track"]]
    await deliver(
        uid,
        lambda cid: bot.send_message(
            cid,
            f"🎉 <b>Reward Card Unlock!</b>\n\n{label}: <b>{card['target']} {unit}</b> poora hua!\n"
            f"💰 Aapka <b>₹{card['amount']}</b> ka card ready hai.\n\n"
            "📱 App → <b>Rewards</b> tab → <b>Claim Now</b> dabao, paisa seedha aapke balance me add ho jayega.",
            reply_markup=kb([btn("🎁 " + sc("rewards kholo"), web_app=WEBSITE_URL)]),
        ),
    )


async def redeem_reward_core(uid: int, rid: str) -> dict:
    """Card CLAIM: paisa seedha profile balance me (admin ko request nahi jaati)."""
    u = await get_user_cached(uid)
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    now = now_utc()
    r = await rewards.find_one_and_update(
        {"_id": str(rid), "uid": uid, "status": "earned"},
        {"$set": {"status": "claimed", "claimed_at": now}},
        return_document=ReturnDocument.AFTER,
    )
    if not r:
        cur = await rewards.find_one({"_id": str(rid), "uid": uid})
        return {"status": "already" if cur else "not_found", "state": cur.get("status") if cur else None}
    paise = int(r["amount"]) * 100
    try:
        res = await wallet_apply(uid, paise, "card", ref=r["_id"], note=f"{r.get('track')} {r.get('target')}")
        if not res["ok"] and res["reason"] != "dup":
            raise RuntimeError(f"wallet card fail: {res['reason']}")
    except Exception:
        await rewards.update_one({"_id": r["_id"]}, {"$set": {"status": "earned"}, "$unset": {"claimed_at": ""}})
        raise
    site_invalidate(uid)
    if res["ok"]:
        bal = int(res["balance_p"])
    else:
        bal = int(((await users.find_one({"_id": uid}, {"balance_p": 1})) or {}).get("balance_p", paise))
    got_spin = await grant_spins(uid, SPIN_PER_REDEEM, f"redeem:{r['_id']}", "redeem")
    spawn(deliver(
        uid,
        lambda cid: bot.send_message(
            cid,
            f"✅ <b>Card claim ho gaya!</b>\n\n💰 <b>+₹{r['amount']}</b> aapke balance me add ho gaye\n"
            + (f"🎡 <b>+{SPIN_PER_REDEEM} spin</b> bhi mili!\n" if got_spin else "")
            + f"💼 Total balance: <b>{rs(bal)}</b>",
            reply_markup=kb([btn("💸 " + sc("withdraw"), "w:start")], *([spin_btn_row()] if got_spin else [])),
        ),
    ))
    return {"status": "ok", "amount": r["amount"], "balance_p": bal, "spins": SPIN_PER_REDEEM if got_spin else 0}


async def send_reward_card(r: dict, reminder: bool = False) -> None:
    uid = r["uid"]
    u = await users.find_one({"_id": uid}) or {}
    junk_friends = await users.count_documents({"ref_by": uid, "junk": True})
    label, unit = TRACKS[r["track"]]
    left = r["deadline"] - now_utc()
    left_txt = fmt_td(left) if left.total_seconds() > 0 else "⚠️ time nikal chuka"
    flag = "\n⚠️ <b>Fraud flag</b> — pehle check kar lein!" if u.get("ref_flag") else ""
    head = "⏰ <b>REMINDER — Reward pending</b>" if reminder else "🎁 <b>Reward Redeem Request</b>"
    text = (
        f"{head}\n\n"
        f"👤 {mention(uid, u.get('name'))}  (<code>{uid}</code>)\n"
        f"🏷 {label}: <b>{r['target']} {unit}</b> → <b>₹{r['amount']}</b> code\n"
        f"📊 Streak: {live_streak(u)} (best {u.get('best_streak', 0)}) · "
        f"Refers: {u.get('ref_count', 0)} (blocked friends: {junk_friends})\n"
        f"⏳ Deadline: <b>{fmt_ist(r['deadline'])}</b> ({left_txt}){flag}"
    )
    await notify_admin(text, kb([btn("📤 Send Code", f"rw:send:{r['_id']}"), btn("❌ Reject", f"rw:rej:{r['_id']}")]))


@router.callback_query(F.data.startswith("rw:"))
@tx
async def cb_reward_admin(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    await cb.answer()
    try:
        _, action, rid = cb.data.split(":", 2)
    except ValueError:
        return
    r = await rewards.find_one({"_id": rid})
    if not r:
        await bot.send_message(ADMIN_ID, "⚠️ Ye reward nahi mila.")
        return
    u = await users.find_one({"_id": r["uid"]}) or {}
    who = f"{mention(r['uid'], u.get('name'))} (<code>{r['uid']}</code>)"
    if action == "view":
        await send_reward_card(r)
    elif r["status"] != "requested":
        await bot.send_message(ADMIN_ID, f"ℹ️ Ye request ab <b>{esc(r['status'])}</b> hai.")
    elif action == "send":
        await set_state(ADMIN_ID, "admin_rw_code", {"rid": rid}, ttl_min=120)
        await bot.send_message(
            ADMIN_ID, f"📤 {who} ke liye <b>₹{r['amount']}</b> redeem code bhejein (text):", reply_markup=admin_cancel_kb()
        )
    elif action == "rej":
        await bot.send_message(
            ADMIN_ID,
            f"❌ {who} ki ₹{r['amount']} request <b>reject</b> karein?",
            reply_markup=kb([btn("✅ Haan, Reject", f"rw:rejy:{rid}")], [btn("↩️ Wapas", "adm:home")]),
        )
    elif action == "rejy":
        res = await rewards.find_one_and_update(
            {"_id": rid, "status": "requested"}, {"$set": {"status": "rejected", "rejected_at": now_utc()}}
        )
        if res:
            site_invalidate(r["uid"])
            await deliver(
                r["uid"],
                lambda cid: bot.send_message(
                    cid,
                    f"❌ Aapki ₹{r['amount']} reward request verify nahi ho paayi.\n"
                    f"Madad ke liye contact karein: {esc(SUPPORT_USERNAME)}",
                ),
            )
            await bot.send_message(ADMIN_ID, "✅ Request reject ho gayi aur user ko bata diya.", reply_markup=admin_back_kb())


async def rewards_watch_once() -> int:
    now = now_utc()
    due = [r async for r in rewards.find({"status": "requested", "remind_at": {"$lte": now}}).limit(10)]
    for r in due:
        dl = r["deadline"]
        if now < dl - timedelta(hours=4):
            nxt = dl - timedelta(hours=4)
        elif now < dl:
            nxt = dl
        else:
            nxt = now + timedelta(hours=6)
        await rewards.update_one({"_id": r["_id"]}, {"$set": {"remind_at": nxt}})
        await send_reward_card(r, reminder=True)
    return len(due)


async def rewards_watch_loop() -> None:
    """Pending reward requests ka reminder admin ko (12h, deadline-4h, deadline, phir har 6h)."""
    while True:
        await asyncio.sleep(60)
        try:
            await rewards_watch_once()
        except Exception:
            logger.exception("rewards_watch_loop")


async def settings_core(uid: int, streak_remind: bool) -> dict:
    await users.update_one({"_id": uid}, {"$set": {"streak_remind": bool(streak_remind)}})
    site_invalidate(uid)
    return {"status": "ok", "streak_remind": bool(streak_remind)}


async def streak_remind_once() -> dict:
    """Din me ek baar (atomic lock) un users ko DM jinki streak aaj claim nahi hui."""
    today = today_ist()
    try:
        await config.update_one({"_id": "streak_remind", "date": {"$ne": today}}, {"$set": {"date": today}}, upsert=True)
    except DuplicateKeyError:
        return {"skipped": True}
    cur = users.find(
        {"streak": {"$gte": STREAK_REMIND_MIN}, "last_claim": {"$ne": today}, "streak_remind": {"$ne": False},
         "junk": {"$ne": True}, "banned": {"$ne": True}},
        {"streak": 1},
    ).limit(STREAK_REMIND_MAX)
    streaks = {d["_id"]: d.get("streak", 0) async for d in cur}
    if not streaks:
        return {"total": 0}
    markup = kb([btn("🎁 Claim karo", web_app=WEBSITE_URL)], [btn("🔕 Reminder band karo", "sr:off")])
    return await run_broadcast(
        list(streaks),
        lambda uid: bot.send_message(
            uid,
            f"🔥 <b>Streak bachao!</b>\n\nAapki <b>{streaks[uid]} din</b> ki streak hai — aaj ka Daily Bonus claim nahi hua.\n"
            "Raat 12 baje se pehle claim karein, warna streak toot jayegi!"
            + ("\n\n💎 Aaj ka Khazana bhi khula hai — 3 chhote kaam, extra inaam. /aaj dabao." if QUEST_CFG["on"] else ""),
            reply_markup=markup,
        ),
    )


async def streak_remind_loop() -> None:
    """Roz STREAK_REMIND_HOUR (IST) par streak-reminder chalata hai."""
    while True:
        await asyncio.sleep(60)
        try:
            if datetime.now(IST).hour == STREAK_REMIND_HOUR:
                stats = await streak_remind_once()
                if not stats.get("skipped"):
                    logger.info("streak reminders: %s", stats)
        except Exception:
            logger.exception("streak_remind_loop")


@router.callback_query(F.data == "sr:off")
async def cb_streak_off(cb: CallbackQuery):
    await settings_core(cb.from_user.id, False)
    await cb.answer("🔕 Streak reminder band ho gaya (Profile me dobara ON kar sakte ho)", show_alert=True)


@router.callback_query(F.data == "refcheck")
async def cb_refcheck(cb: CallbackQuery):
    res = await maybe_credit_referral(cb.from_user.id)
    if res == "need_join":
        await cb.answer("📢 Pehle channel join karein, fir ye button dabayein.", show_alert=True)
    elif res == "credited":
        await cb.answer("✅ Verified! Dost ka refer pending me gaya (kuch din baad pakka). Shukriya 🙏", show_alert=True)
    else:
        await cb.answer("✅ Sab theek hai!", show_alert=True)


# ======================================================================
#  💰 WALLET: NEW-USER LOG · INVITE CODE · WITHDRAW · WEEKLY LEADERBOARD
# ======================================================================
_week_idx: set = set()


async def ensure_week_index(wk: str) -> None:
    """Is hafte ke refer counter par index (leaderboard fast rahe)."""
    if wk in _week_idx:
        return
    try:
        await users.create_index([(f"wkc.{wk}", -1), (f"wkt.{wk}", 1)])
        _week_idx.add(wk)
    except Exception as e:  # index fail hone se kuch nahi rukna chahiye
        logger.warning("week index nahi bana (%s): %s", wk, e)


def wk_count(doc: dict, wk: str) -> int:
    return int(((doc or {}).get("wkc") or {}).get(wk, 0))


async def weekly_board(wk: str, limit: int = 10) -> list:
    await ensure_week_index(wk)
    cur = users.find({f"wkc.{wk}": {"$gt": 0}, "banned": {"$ne": True}}).sort(
        [(f"wkc.{wk}", -1), (f"wkt.{wk}", 1)]
    ).limit(limit)
    return [d async for d in cur]


# ---------------------------------------------------------------- naye user ka log (batched — spike me bhi flood nahi)
_newuser_q: deque = deque(maxlen=5000)


def queue_new_user(u: User) -> None:
    _newuser_q.append((u.id, full_name(u), u.username, time.monotonic()))


def queue_new_user_raw(uid: int, name: str, username: str = "", via: str = "") -> None:
    """v14.4: Mini App / website se seedha aaye naye user bhi log channel me (pehle sirf bot /start wale aate the)."""
    _newuser_q.append((int(uid), ((name or "User")[:60] + (f" · {via}" if via else "")), username or None, time.monotonic()))


async def flush_newusers() -> None:
    if not _newuser_q:
        return
    now = time.monotonic()
    compact = len(_newuser_q) > 40  # bahut zyada join ho rahe ho to chhoti lines
    cap = 20 if compact else 8
    batch = []
    while _newuser_q and len(batch) < cap and now - _newuser_q[0][3] >= 2:
        batch.append(_newuser_q.popleft())
    if not batch:
        return
    refs = {d["_id"]: d.get("ref_by") async for d in users.find({"_id": {"$in": [b[0] for b in batch]}}, {"ref_by": 1})}
    total = await users.estimated_document_count()
    blocks = []
    for uid, name, uname, _t in batch:
        ref = refs.get(uid)
        if compact:
            blocks.append(f"• {mention(uid, name)} <code>{uid}</code>" + (f" ← <code>{ref}</code>" if ref else ""))
        else:
            blocks.append(
                f"👤 {mention(uid, name)}\n"
                f"🔗 {('@' + esc(uname)) if uname else 'N/A'}   🆔 <code>{uid}</code>\n"
                f"👥 Referred by: {('<code>' + str(ref) + '</code>') if ref else '—'}"
            )
    head = "🆕 <b>New User Joined</b>" if len(batch) == 1 else f"🆕 <b>{len(batch)} New Users Joined</b>"
    waiting = len(_newuser_q)
    tail = f"\n⏳ Queue me aur: {waiting}" if waiting else ""
    await safe_log(f"{head}\n\n" + ("\n" if compact else "\n\n").join(blocks) + f"\n\n📊 Total users: <b>{total}</b>{tail}")


async def newuser_log_loop() -> None:
    while True:
        await asyncio.sleep(4)  # ~15 msg/min — channel limit (20/min) se neeche
        try:
            await flush_newusers()
        except Exception:
            logger.exception("newuser_log_loop")


# ---------------------------------------------------------------- invite code
async def _inv_fail(uid: int, status: str) -> dict:
    """Galat invite attempt gino. INVITE_MAX_WRONG ke baad INVITE_BLOCK_HOURS ka block."""
    day = today_ist()
    r = await users.update_one({"_id": uid, "inv_day": day}, {"$inc": {"inv_n": 1}})
    if r.matched_count == 0:
        await users.update_one({"_id": uid}, {"$set": {"inv_day": day, "inv_n": 1}})
        n = 1
    else:
        n = int(((await users.find_one({"_id": uid}, {"inv_n": 1})) or {}).get("inv_n", 1))
    if n >= INVITE_MAX_WRONG:
        await users.update_one({"_id": uid}, {"$set": {"inv_block_until": now_utc() + timedelta(hours=INVITE_BLOCK_HOURS)}})
        return {"status": "blocked", "hours": int(INVITE_BLOCK_HOURS)}
    return {"status": status, "left": max(INVITE_MAX_WRONG - n, 0)}


async def invite_core(uid: int, code: str, preview: bool = False) -> dict:
    """Invite code (= referrer ki Telegram ID) lagao — bot aur Mini App dono yahi use karte hain.
    preview=True: sirf check karo aur 'ye <naam> ka code hai' dikhao (kuch save nahi hota)."""
    code = (code or "").strip()
    u = await users.find_one(
        {"_id": uid}, {"verified": 1, "banned": 1, "ref_by": 1, "ref_credited": 1, "joined_at": 1, "inv_block_until": 1}
    )
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    _c = (code or "").strip()
    if u.get("ref_by"):
        res = await maybe_credit_referral(uid)  # pehle ka pending ho to aage badhao
        ru0 = await users.find_one({"_id": u["ref_by"]}, {"name": 1}) or {}
        if not preview and _c.isdigit() and len(_c) <= 15 and int(_c) not in (uid, int(u["ref_by"])):
            spawn(note_old_user(int(_c), uid, "other_ref"))     # v44: naye referrer ko batao ye pehle se juda hai
        elif not preview and _c.isdigit() and len(_c) <= 15 and int(_c) == int(u["ref_by"]):
            spawn(note_same_ref(int(_c), uid, tell_user=False))    # v48.2: apne hi referrer ka code dobara — referrer ko dost ki kamai
        return {"status": "already", "credited": res == "credited", "ref_name": short_name(ru0.get("name"))}
    now = now_utc()
    blk = u.get("inv_block_until")
    if blk and blk > now:
        return {"status": "blocked", "hours": max(1, int((blk - now).total_seconds() // 3600) + 1)}
    joined = u.get("joined_at")
    if not joined or now - joined > timedelta(hours=INVITE_MAX_AGE_HOURS):
        if not preview and _c.isdigit() and len(_c) <= 15 and int(_c) != uid:
            spawn(note_old_user(int(_c), uid, "old_user"))      # v44: purana user — referrer ko naam ke saath batao
        return {"status": "too_old", "hours": int(INVITE_MAX_AGE_HOURS)}
    if not code.isdigit() or len(code) > 15:
        return await _inv_fail(uid, "invalid")
    ref = int(code)
    if ref == uid:
        return await _inv_fail(uid, "self")
    ru = await users.find_one({"_id": ref}, {"banned": 1, "ref_by": 1, "name": 1})
    if not ru or ru.get("banned"):
        return await _inv_fail(uid, "not_found")
    if ru.get("ref_by") == uid:
        return await _inv_fail(uid, "reciprocal")
    if await same_phone(ref, uid) == "dev":       # v44.1: pehle hi bata do — code lagta to bhi inaam nahi milta
        return {"status": "same_phone", "ref_name": short_name(ru.get("name"))}
    member = (await is_member(TASK_CHANNEL_ID, uid)) if REFERRAL_REQUIRE_JOIN else True
    if member is False:
        return {"status": "need_join"}
    if member is None:
        spawn(alert_admin(
            "invite_member_check",
            "⚠️ Invite code ke liye channel membership check nahi ho pa raha — bot ko task channel me <b>admin</b> banayein.",
            cooldown=900,
        ))
        return {"status": "check_failed"}
    if preview:
        return {"status": "preview", "ref_name": short_name(ru.get("name")), "code": str(ref)}
    upd = await users.update_one(
        {"_id": uid, "ref_by": None}, {"$set": {"ref_by": ref, "ref_via": "code", "ref_at": now_utc()}}
    )
    if upd.matched_count == 0:
        return {"status": "already", "credited": False}
    invalidate_user(uid)
    if not u.get("verified"):
        return {"status": "need_verify", "ref_name": short_name(ru.get("name"))}
    res = await maybe_credit_referral(uid)
    site_invalidate(uid)
    return {"status": "ok", "credited": res == "credited", "ref_name": short_name(ru.get("name"))}


def invite_retry_kb() -> InlineKeyboardMarkup:
    return kb([btn("🔁 " + sc("dubara code daalo"), "invite")], [btn("⬅️ " + sc("menu"), "menu")])


@router.callback_query(F.data == "invite")
async def cb_invite(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    u = await users.find_one({"_id": uid}, {"ref_by": 1}) or {}
    if u.get("ref_by"):
        ru0 = await users.find_one({"_id": u["ref_by"]}, {"name": 1}) or {}
        await safe_edit(
            cb,
            f"✅ Aapne pehle hi <b>{esc(short_name(ru0.get('name')))}</b> ka invite code laga rakha hai.\n"
            "Ek hi code lagta hai, dobara nahi lag sakta 🙏",
            kb([btn("⬅️ " + sc("back"), "refer")]),
        )
        return
    await set_state(uid, "invite_code", ttl_min=10)
    await safe_edit(
        cb,
        f"🎟 <b>{sc('invite code daalo')}</b>\n\n"
        "Jis dost ne aapko bot bataya, uska <b>Invite Code</b> (number) yahan bhejo 👇\n\n"
        f"ℹ️ Code sirf <b>pehle {INVITE_MAX_AGE_HOURS:g} ghante</b> me lag sakta hai, aur ek hi baar.\n"
        "📢 Pehle channel join karna hoga.\n\n"
        "<i>Cancel: /cancel</i>",
        kb([btn("⬅️ " + sc("back"), "refer")]),
    )


async def handle_invite_code(m: Message) -> None:
    uid = m.from_user.id
    if not m.text:
        await m.answer("⚠️ Invite code number hota hai — text me bhejo 🙂")
        return
    await touch_user(m.from_user)
    res = await invite_core(uid, m.text, preview=True)
    st = res["status"]
    left = res.get("left")
    left_txt = f"\n<i>Aaj {left} koshish aur baaki hain.</i>" if left is not None else ""
    if st == "preview":
        await set_state(uid, "invite_confirm", {"code": res["code"]}, ttl_min=10)
        await m.answer(
            f"🎟 Ye code <b>{esc(res['ref_name'])}</b> ka hai.\n\nKya yehi aapko laya? Pakka karo 👇\n"
            "<i>Ek baar lagne ke baad badal nahi sakte.</i>",
            reply_markup=kb([btn("✅ " + sc("haan, laga do"), "inv:y"), btn("❌ " + sc("nahi"), "inv:n")]),
        )
        return
    if st in ("invalid", "not_found", "self", "reciprocal"):
        msg = {
            "invalid": "⚠️ Invite code sirf <b>number</b> hota hai (jaise <code>7315805581</code>).",
            "not_found": "❌ Ye invite code nahi mila. Dost se sahi code puchho.",
            "self": "😅 Apna hi code nahi chalega! Dost ka code bhejo.",
            "reciprocal": "⚠️ Is dost ne pehle hi aapka code lagaya hai — ek doosre ko refer nahi kar sakte.",
        }[st]
        await m.answer(msg + left_txt, reply_markup=invite_retry_kb())
        return
    await clear_state(uid)
    await send_invite_result(uid, res, m.answer)


async def send_invite_result(uid: int, res: dict, send) -> None:
    st = res["status"]
    if st == "need_join":
        await send(
            "📢 <b>Pehle channel join karo</b>, phir dobara code daalo 🙂",
            reply_markup=kb([btn("📢 " + sc("join channel"), url=TASK_CHANNEL_LINK)], [btn("🔁 " + sc("dubara code daalo"), "invite")]),
        )
    elif st == "blocked":
        await send(
            f"⏳ Bahut galat koshish ho gayi. <b>{res.get('hours', 24)} ghante</b> baad dobara try karo 🙏\n"
            f"Madad: {esc(SUPPORT_USERNAME)}",
            reply_markup=back_kb(),
        )
    elif st == "too_old":
        await send(
            f"⌛ Invite code sirf naye users ke liye hai (pehle <b>{res.get('hours', 48)} ghante</b>). "
            "Ab ye lag nahi sakta.\nAap apna code dost ko dekar points pa sakte ho 🎁",
            reply_markup=kb([btn("👥 " + sc("aur dost bulao"), "refer")]),
        )
    elif st == "same_phone":
        await send("📱 Ye code <b>isi phone</b> ke doosre account ka hai — isse refer ka inaam nahi milta.\n"
                   "Jis dost ne apne phone se aapko bulaya, uska code daalo 🙂", reply_markup=invite_retry_kb())
    elif st == "already":
        who = f" <b>{esc(res['ref_name'])}</b> ka" if res.get("ref_name") else ""
        await send(f"ℹ️ Aapne pehle hi{who} invite code laga rakha hai. Dobara nahi lag sakta.", reply_markup=back_kb())
    elif st == "banned":
        await send(f"🚫 Aapka account restricted hai. Support: {esc(SUPPORT_USERNAME)}")
    elif st == "check_failed":
        await send("⏳ Abhi channel check nahi ho pa raha. Thodi der baad dobara try karo 🙏", reply_markup=invite_retry_kb())
    elif st == "need_verify":
        await send("✅ Invite code mil gaya! Bas ek chhota <b>verification</b> baaki hai 👇")
        await send_captcha(uid)
    elif st == "ok":
        extra = (
            f"\n⏳ <b>{esc(res.get('ref_name'))}</b> ko refer {REF_MATURE_DAYS:g} din baad pakka milega."
            if res.get("credited") else ""
        )
        await send(f"🎉 <b>Invite code lag gaya!</b>{extra}\nShukriya 🙏", reply_markup=await user_menu(uid))
    else:
        await send("⚠️ Kuch gadbad hui, thodi der baad try karo.", reply_markup=back_kb())


@router.callback_query(F.data.in_({"inv:y", "inv:n"}))
async def cb_invite_confirm(cb: CallbackQuery):
    uid = cb.from_user.id
    st = await get_state(uid)
    if cb.data == "inv:n":
        await cb.answer()
        await clear_state(uid)
        await safe_edit(cb, "👍 Theek hai, code nahi lagaya.", kb([btn("🔁 " + sc("dusra code"), "invite")], [btn("⬅️ " + sc("menu"), "menu")]))
        return
    if not st or st["name"] != "invite_confirm":
        await cb.answer("⌛ Time khatam — dobara code daalo", show_alert=True)
        return
    await cb.answer()
    code = st["data"].get("code", "")
    await clear_state(uid)
    res = await invite_core(uid, code)

    async def send(text, reply_markup=None):
        await safe_edit(cb, text, reply_markup)

    if res["status"] == "need_verify":
        await safe_edit(cb, "✅ Invite code mil gaya! Bas ek chhota <b>verification</b> baaki hai 👇")
        await send_captcha(uid)
        return
    await send_invite_result(uid, res, send)


# ---------------------------------------------------------------- refer & earn screen
@router.callback_query(F.data == "refer")
async def cb_refer(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    await clear_state(uid)
    u = await users.find_one({"_id": uid}) or {}
    wk = week_key()
    link = ref_link(uid)
    pend_n, pend_p = await ref_pending({"referrals": referrals}, uid, REF_REWARD_PAISE)
    share_text = "🎁 ASB Rewards — daily bonus, tasks aur giveaway (free entry). Mera invite code ya link use karo:"
    pend_line = f"   ⏳ Pending: <b>{pend_n}</b> ({rs(pend_p)})" if pend_n else ""
    text = (
        f"👥 <b>{sc('friend invite bonus')}</b>\n"
        "━━━━━━━━━━━━━━━\n"
        f"Dost ko bulao — har <b>pakke dost</b> par <b>{REF_REWARD_PAISE:,} pts</b> 🎁 + uske points ka <b>{REF_COMMISSION_PCT}%</b> hamesha\n"
        f"<i>(dost {REF_RULE_TEXT} kare tab pakka · dost ko bhi +{REF_FRIEND_BONUS_P} pts)</i>\n\n"
        f"🎟 <b>Aapka Invite Code:</b>\n<code>{uid}</code>\n\n"
        f"🔗 <b>Aapka Link:</b>\n<code>{link}</code>\n\n"
        f"✅ Pakke dost: <b>{u.get('ref_count', 0)}</b>{pend_line}\n"
        f"💼 Balance: <b>{rs(u.get('balance_p', 0))}</b>  (withdraw {rs(MIN_WITHDRAW_PAISE)} se)\n"
        f"🏅 Weekly top 3 ko extra {prizes_line()} ({LB_MIN_REFS}+ refers) — is hafte aapke: <b>{wk_count(u, wk)}</b>"
    )
    rows = [[btn("📤 " + sc("share link"), url=f"https://t.me/share/url?url={quote(link)}&text={quote(share_text)}")]]
    rows.append([btn("👥 " + sc("mere dost"), "friends"), btn("💳 " + sc("mera wallet"), "earn")])
    row3 = [btn("💸 " + sc("withdraw"), "w:start"), btn("📋 " + sc("status"), "wstat")]
    rows.append(row3)
    row4 = []
    if not u.get("ref_by"):
        row4.append(btn("🎟 " + sc("invite code daalo"), "invite"))
    row4.append(btn("🏅 " + sc("leaderboard"), "top"))
    rows.append(row4)
    rows.append([btn("⬅️ " + sc("back"), "menu")])
    await safe_edit(cb, text, kb(*rows))


FRIEND_LABEL = {
    "old_user": "👤 pehle se user (refer nahi)",
    "credited": "✅ pakka",
    "pending": "⏳ pending",
    "held": "⏳ check me",
    "verify": "🛡 verify baaki",
    "join": "📢 channel join baaki",
    "cancelled": "❌ cancel",
    "clawback": "❌ cancel",
    "banned": "🚫 band",
}


def friend_line(f: dict) -> str:
    label = FRIEND_LABEL.get(f["status"], f["status"])
    if f["status"] == "pending" and f.get("days_left") is not None:
        label = f"⏳ pending ({f['days_left']} din baaki)"
    if f.get("why") in ("same_phone", "phone_old"):
        label = "📱 same phone — cancel"
    cm = int(f.get("comm_p") or 0)
    return f"• {esc(disp_name(f['name'], 18))} — {label}" + (f" · 💰 {cm:,} pts kamai" if cm > 0 else "")


@router.callback_query(F.data == "friends")
async def cb_friends(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    rows = await friend_rows({"users": users, "referrals": referrals, "ref_notes": ref_notes}, uid, 20)
    if rows:
        body = "\n".join(friend_line(f) for f in rows)
    else:
        body = "Abhi koi dost nahi juda. Apna invite code ya link share karo 👇"
    await safe_edit(
        cb,
        f"👥 <b>{sc('mere dost')}</b>\n━━━━━━━━━━━━━━━\n{body}\n\n"
        f"<i>Dost {REF_RULE_TEXT} kare to refer pakka ho jata hai.</i>",
        kb([btn("⬅️ " + sc("back"), "refer")]),
    )


@router.callback_query(F.data == "earn")
async def cb_earn(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    u = await users.find_one({"_id": uid}, {"balance_p": 1, "earned_p": 1, "withdrawn_p": 1}) or {}
    ents = await ledger_recent(uid, 20)
    body = "\n".join(ledger_line(e) for e in ents) if ents else "Abhi koi entry nahi. Daily Bonus lo, video banao, dost bulao 💪"
    bal = int(u.get("balance_p", 0) or 0)
    await safe_edit(
        cb,
        f"💳 <b>{sc('mera wallet')}</b>\n━━━━━━━━━━━━━━━\n"
        f"💼 Balance: <b>{pts(bal)}</b>  <i>(= {rs(bal)})</i>\n"
        f"💰 Kul mile: {pts(u.get('earned_p', 0))}  ·  💸 Redeem kiye: {pts(u.get('withdrawn_p', 0))}\n"
        f"<i>100 points = ₹1 · redeem {pts(MIN_WITHDRAW_PAISE)} se</i>\n\n"
        f"<b>Pichhle 20:</b>\n{body}",
        kb([btn("💸 " + sc("redeem / withdraw"), "w:start", style="success")],
           [btn("🎬 " + sc("video se points"), "g:video"), btn("🤝 " + sc("dost bulao"), "refer")],
           [btn("⬅️ " + sc("menu"), "menu")]),
    )


WD_STATUS_TEXT = {
    "pending": "⏳ Admin check kar raha hai",
    "paid": "✅ Bhej diya gaya",
    "confirmed": "✅ Aapko mil gaya",
    "rejected": "❌ Reject — paisa balance me wapas",
    "disputed": "⚠️ Admin dekh raha hai",
}


@router.callback_query(F.data == "wstat")
async def cb_wstat(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    ws = [w async for w in withdrawals.find({"uid": uid}).sort("created_at", -1).limit(3)]
    if not ws:
        body = "Abhi koi withdraw request nahi."
    else:
        body = "\n\n".join(
            f"💰 <b>{rs(w['amount_p'])}</b>  ·  {fmt_ist(w['created_at'])}\n{WD_STATUS_TEXT.get(w['status'], w['status'])}"
            for w in ws
        )
    await safe_edit(
        cb,
        f"📋 <b>{sc('withdraw status')}</b>\n━━━━━━━━━━━━━━━\n{body}\n\n"
        f"🕒 Admin khud bhejta hai, <b>{esc(WD_ETA_TEXT)}</b> me.",
        kb([btn("⬅️ " + sc("back"), "refer")]),
    )


# ---------------------------------------------------------------- weekly leaderboard screen
@router.callback_query(F.data == "top")
async def cb_top(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    wk = week_key()
    top = await weekly_board(wk, 10)
    medals = ["🥇", "🥈", "🥉"]
    if top:
        lines = []
        for i, d in enumerate(top):
            tag = medals[i] if i < 3 else f"{i + 1}."
            prize = f" → <b>₹{LB_PRIZES_RS[i]}</b>" if i < len(LB_PRIZES_RS) and wk_count(d, wk) >= LB_MIN_REFS else ""
            lines.append(f"{tag} {esc(disp_name(d.get('name'), 22))} — <b>{wk_count(d, wk)}</b>{prize}")
        body = "\n".join(lines)
    else:
        body = "Is hafte abhi kisi ke refer nahi — pehle aap bano champion! 🚀"
    me = await users.find_one({"_id": uid}) or {}
    mine = wk_count(me, wk)
    if mine > 0:
        rank = await users.count_documents({f"wkc.{wk}": {"$gt": mine}}) + 1
        you = f"\n\n📍 Aapka rank: <b>#{rank}</b> ({mine} refers)"
        if mine < LB_MIN_REFS:
            you += f"\n⚠️ Prize ke liye {LB_MIN_REFS - mine} refer aur chahiye"
    else:
        you = "\n\n📍 Aapke is hafte 0 refers hain — Refer &amp; Earn se shuru karo!"
    left = week_end_dt() - now_utc()
    await safe_edit(
        cb,
        f"🏅 <b>{sc('weekly leaderboard')}</b>\n"
        "━━━━━━━━━━━━━━━\n"
        f"🎁 Prize: {prizes_line()}  (top 3, {LB_MIN_REFS}+ refers)\n"
        f"⏳ Hafta khatam: <b>{fmt_td(left)}</b> baad (Sunday)\n\n"
        f"{body}{you}",
        kb([btn("💰 " + sc("refer & earn"), "refer")], [btn("⬅️ " + sc("back"), "menu")]),
    )


# ---------------------------------------------------------------- about
@router.callback_query(F.data == "about")
async def cb_about(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    await safe_edit(
        cb,
        f"ℹ️ <b>{sc('about us')}</b>\n"
        "━━━━━━━━━━━━━━━\n"
        f"🎁 <b>{BOT_NAME}</b> — roz chhote kaam karo, points jodo, UPI ya Google Play code me redeem karo.\n\n"
        "⚡ Roz raat 8 baje Points Drop · 🎟 free giveaway · 🎁 Daily Bonus · 🎮 Games\n"
        "✅ 100% FREE — OTP, password ya card detail kabhi nahi maangte.\n"
        "🏆 Har winner aur har payment ka proof channel par aata hai.\n\n"
        "📱 Redeem aur Drops <b>Mini App</b> me.\n"
        "<i>100 points = ₹1 · 18+ · Google / Telegram iske sponsor nahi</i>",
        kb(
            [btn("🆘 " + sc("support se baat karo"), url=SUPPORT_LINK)],
            [btn("🎮 " + sc("asb games app"), url=games_page_url())],
            [btn("📢 " + sc("channel"), url=TASK_CHANNEL_LINK), btn("👥 " + sc("group"), url=GROUP_LINK)],
            [btn("🏆 " + sc("pichhle winners"), "winners"), btn("📋 " + sc("rules & faq"), "faq")],
            *bot_video_row(),
            [btn("⬅️ " + sc("back"), "menu")],
        ),
    )


FAQ_TEXT = (
    "📋 <b>Rules &amp; FAQ</b>\n\n"
    "<b>Kya sach me free hai?</b>\nHaan. Yahan kabhi paise nahi maange jaate.\n\n"
    "<b>Winner kaise chuna jata hai?</b>\nRandom. Jiske paas zyada 🎟 entries, uske chunne ke mauke zyada. Poore rules: "
    f"{WEBSITE_URL}/rules\n\n"
    "<b>Refer ka paisa kab milta hai?</b>\n"
    f"Dost <b>{REF_RULE_TEXT}</b> kare — tab turant pakka. "
    "Tab tak 'pending' dikhta hai.\n\n"
    "<b>Invite code kab laga sakte hain?</b>\n"
    f"Sirf naye user, pehle <b>{INVITE_MAX_AGE_HOURS:g} ghante</b> me, aur ek hi baar.\n\n"
    "<b>Withdraw kaise?</b>\n"
    f"Rule: {esc(WD_RULE_TEXT)}. Payment baari-baari <b>{esc(WD_ETA_TEXT)}</b> me aata hai. "
    "Bhejte hi proof channel par aata hai.\n\n"
    "<b>Points kya hain?</b>\n100 points = ₹1. Spin, tasks, daily bonus, refer aur video se points milte hain.\n\n"
    "<b>Drop kahan milega?</b>\nRoz raat 8 baje <b>Mini App → Drops</b> me. Jo pehle <b>CLAIM NOW</b> dabaye, "
    "points uske wallet me. Bot ka 🔔 Remind Me dabao — live hote hi pata chalega.\n\n"
    "<b>Video se points?</b>\n2 tarah: (1) app ki video apne YouTube/Instagram par daalo aur link bhejo — aadhe points approve par, "
    "baaki 5 din me views aane par. (2) Free Fire edit video /video se bhejo.\n\n"
    "<b>Kya galat hai?</b>\n"
    "Fake account, apne hi phone se naya account bana kar khud ko refer, ek UPI se kai account, doosre ka code chura kar lagana = refer cancel, ban. "
    "Paisa kabhi bina message aur record ke nahi katta.\n\n"
    "🆘 Dikkat ho to <b>Problem batao</b> dabao."
)


@router.callback_query(F.data == "faq")
async def cb_faq(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    await safe_edit(
        cb, FAQ_TEXT,
        kb([btn("🆘 " + sc("problem batao"), "report")], [btn("⬅️ " + sc("back"), "help")]),
    )


# ---------------------------------------------------------------- problem report
_report_times: dict = {}


async def start_report(uid: int) -> None:
    await set_state(uid, "report", ttl_min=15)
    await bot.send_message(
        uid,
        "🆘 <b>Problem batao</b>\n\nApni dikkat ek message me likho (screenshot bhi bhej sakte ho) 👇\n<i>Cancel: /cancel</i>",
    )


@router.callback_query(F.data == "report")
async def cb_report(cb: CallbackQuery):
    await cb.answer()
    await touch_user(cb.from_user)
    await start_report(cb.from_user.id)


FAQ_RULES = [
    (("withdraw", "nikal", "payment", "paisa nahi", "upi", "paid"),
     f"💸 Withdraw ke liye {rs(MIN_WITHDRAW_PAISE)} balance. Dost ka rule: {WD_RULE_TEXT} (dost {REF_RULE_TEXT} kare tab pakka). Charges: {fee_text()}. "
     f"Request ke baad payment {WD_ETA_TEXT} me aata hai. Status: App → Wallet."),
    (("code", "galat", "lock", "entry", "wrong"),
     f"🔑 Code channel ke video / post me chhupa hota hai. Galat code {MAX_WRONG_ATTEMPTS}+ baar = {LOCK_HOURS} ghante lock, aur ek giveaway me ek hi entry. "
     "Entry bot ya app dono me ho sakti hai."),
    (("refer", "dost", "invite", "pending"),
     f"👥 Dost verify kare + channel join kare + {REF_MATURE_DAYS:g} din rahe, tab refer 'pakka' hota hai aur paisa milta hai. Pending: App → Dost bulao."),
    (("spin",), "🎡 Spin ka inaam turant balance me aata hai. Naye spin: Daily Bonus, Tasks aur '4 kaam' bonus se milte hain."),
    (("verify", "captcha"), "🛡 Bot me <b>Verify</b> button dabao (1 tap). Uske baad sab unlock ho jata hai."),
    (("drop", "claim"), "⚡ Drop channel par announce hota hai. Bot me <b>Remind Me</b> dabao aur live hote hi <b>CLAIM NOW</b> — jo pehle dabata hai use code milta hai."),
]


def faq_answer(text: str) -> Optional[str]:
    t_ = (text or "").casefold()
    for keys, ans in FAQ_RULES:
        if any(k in t_ for k in keys):
            return "💡 <b>Shayad ye madad kare:</b>\n\n" + ans + "\n\n<i>Hal na hua ho to Admin ko bhejo 👇</i>"
    return None


async def forward_report(uid: int, full: str, uname: Optional[str], text: str, m: Optional[Message] = None) -> None:
    head = (
        "🆘 <b>Problem Report</b>\n\n"
        f"👤 {mention(uid, full)}  (<code>{uid}</code>)"
        + (f"  @{esc(uname)}" if uname else "")
        + f"\n\n{esc(text[:1500])}\n\nCheck: <code>/user {uid}</code>  ·  <code>/balance {uid}</code>"
    )
    kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="💬 Reply", callback_data=f"rp:{uid}")]])
    for aid in sorted(STAFF):
        await deliver(aid, lambda cid: bot.send_message(cid, head, reply_markup=kb))
        if m is not None and (m.photo or m.sticker or m.video or m.animation or m.voice or m.video_note or m.document or m.audio):
            await deliver(aid, lambda cid: bot.copy_message(cid, m.chat.id, m.message_id))


REPORT_OK_TEXT = f"✅ <b>Aapki baat admin tak pahunch gayi.</b>\nJaldi jawab milega 🙏\nZaroorat ho to: {esc(SUPPORT_USERNAME)}"


async def handle_report(m: Message) -> None:
    uid = m.from_user.id
    text = (m.text or m.caption or "").strip()
    if not text and not m.photo:
        await m.answer("⚠️ Likh kar ya screenshot bhej kar batao 🙏")
        return
    dq = _report_times.setdefault(uid, deque(maxlen=10))
    recent = [t for t in dq if time.monotonic() - t < 3600]
    if len(recent) >= REPORT_PER_HOUR:
        await clear_state(uid)
        await m.answer("⏳ Aapne abhi kaafi reports bhej di hain. Thodi der baad dobara batao 🙏", reply_markup=back_kb())
        return
    dq.append(time.monotonic())
    await clear_state(uid)
    faq = None if m.photo else faq_answer(text)
    if faq:   # pehle jawab dikhao — aadhe sawaal yahin hal ho jate hain
        await set_state(uid, "report_faq", {"text": text[:1500]}, ttl_min=20)
        await m.answer(faq, reply_markup=kb([btn("✅ Hal ho gaya", "rp:ok")], [btn("📨 Admin ko bhejo", "rp:send")]))
        return
    await forward_report(uid, m.from_user.full_name, m.from_user.username, text, m)
    await m.answer(REPORT_OK_TEXT, reply_markup=back_kb())


@router.callback_query(F.data == "rp:ok")
async def cb_report_ok(cb: CallbackQuery):
    await cb.answer("👍 Badhiya!")
    await clear_state(cb.from_user.id)
    await safe_edit(cb, "👍 Badhiya! Aur kuch chahiye to Madad dabao.", back_kb())


@router.callback_query(F.data == "rp:send")
async def cb_report_send(cb: CallbackQuery):
    await cb.answer()
    st = await get_state(cb.from_user.id)
    if not st or st["name"] != "report_faq":
        await safe_edit(cb, "⌛ Session expire ho gaya. Madad → Problem batao se dobara bhejo.", back_kb())
        return
    await clear_state(cb.from_user.id)
    await forward_report(cb.from_user.id, cb.from_user.full_name, cb.from_user.username, st["data"].get("text", ""))
    await safe_edit(cb, REPORT_OK_TEXT, back_kb())


# ---------------------------------------------------------------- withdraw
METHOD_LABEL = {"upi": "UPI ID", "bank": "Bank Account", "mobile": "Mobile No.", "gplay": "Google Play Code"}
# Google Play redeem code ke amount (₹) — balance me se sabse bada jo fit ho, baaki points balance me rehte hain
GPLAY_DENOMS = sorted({int(x) for x in os.getenv("GPLAY_DENOMS", "50,100,150,200,300,500,1000").split(",") if x.strip().isdigit()})


site_ctx.setdefault("public", {})["gplay_denoms"] = GPLAY_DENOMS


UPI_RE = re.compile(r"^[A-Za-z0-9._\-]{2,64}@[A-Za-z][A-Za-z0-9.\-]{1,31}$")
MOBILE_RE = re.compile(r"^(?:\+?91)?([6-9]\d{9})$")
IFSC_RE = re.compile(r"^[A-Z]{4}0[A-Z0-9]{6}$")


def clean_payout(method: str, detail: str, holder: str) -> tuple:
    """(clean_dict, '') ya (None, 'name' | 'detail')."""
    holder = " ".join(str(holder or "").split())
    if method == "gplay":     # code app/DM me aata hai — UPI/naam ki zaroorat nahi
        return {"method": "gplay", "detail": "Google Play Redeem Code", "holder": holder[:60] or "—"}, ""
    if not (3 <= len(holder) <= 60) or any(ch.isdigit() for ch in holder):
        return None, "name"
    detail = str(detail or "").strip()
    if method == "upi":
        if not UPI_RE.match(detail):
            return None, "detail"
        val = detail
    elif method == "mobile":
        m = MOBILE_RE.match(re.sub(r"[\s\-]", "", detail))
        if not m:
            return None, "detail"
        val = m.group(1)
    elif method == "bank":
        toks = detail.replace(",", " ").replace("|", " ").split()
        acct = next((t for t in toks if t.isdigit() and 9 <= len(t) <= 18), None)
        ifsc = next((t.upper() for t in toks if IFSC_RE.match(t.upper())), None)
        if not acct or not ifsc:
            return None, "detail"
        val = f"A/C {acct} | IFSC {ifsc}"
    else:
        return None, "detail"
    return {"method": method, "detail": val, "holder": holder}, ""


async def withdraw_core(uid: int, method: str, detail: str, holder: str, starter: bool = False) -> dict:
    """Pura balance withdraw request me jata hai. DB me save pehle, admin notify baad me (queue jaisa).
    starter=True: pehla ₹10 (ek baar, bina dost, bina charge)."""
    if STATUS["degraded"]:
        return {"status": "busy"}
    if starter:
        return await starter_withdraw(uid, method, detail, holder)
    u = await users.find_one({"_id": uid}, {"name": 1, "username": 1, "banned": 1, "balance_p": 1, "lv_done": 1, "lv_best": 1, "wd_free": 1})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    free = bool(u.get("wd_free"))
    lvl = level_best(u)
    gate = await wd_gate(uid)   # rule: pakke dost (refer loop)
    if gate:
        return gate
    lock = None if free else await phone_wd_lock(uid)      # v49: is phone se doosre account ka withdraw pehle ho chuka
    if lock:
        return lock
    clean, err = clean_payout(method, detail, holder)
    if not clean:
        return {"status": "invalid", "field": err}
    if await withdrawals.find_one({"uid": uid, "status": "pending"}):
        return {"status": "has_pending"}
    lim, blk = await wd_limit(uid, u, MIN_WITHDRAW_PAISE)      # v90: khazana / hafte ki had
    if blk:
        return blk
    gplay = clean["method"] == "gplay"
    dkey = f"gplay:{uid}" if gplay else clean["detail"].lower()
    if not gplay and not free and await payout_taken(uid, dkey, clean["detail"]):
        spawn(alert_admin(f"dupwd:{uid}", f"🚫 <b>Same UPI {UPI_MAX_ACCTS} se zyada account me</b>: <code>{uid}</code> ne "
                                          f"<code>{esc(clean['detail'])}</code> daala jo kisi aur account ka hai. Roka gaya.",
                          cooldown=3600))
        return {"status": "payout_taken"}
    wid = f"{uid}-{int(time.time() * 1000)}-{random.randint(100, 999)}"
    bal, bill = 0, None
    for _ in range(3):  # balance badalte hi retry (double-spend se bachne ke liye — debit atomic hai)
        cur = await users.find_one({"_id": uid}, {"balance_p": 1}) or {}
        bal = int(cur.get("balance_p", 0))
        if bal < MIN_WITHDRAW_PAISE:
            return {"status": "low", "balance_p": bal, "min_p": MIN_WITHDRAW_PAISE}
        if lim is not None:
            bal = min(bal, lim)     # v90: khazane / hafte ki had se zyada nahi — baaki points balance me rehte hain
        if gplay:       # code ki poori value + charges katte hain, baaki balance me
            bill = gplay_bill(bal, lvl)
            if not bill:
                return {"status": "low", "balance_p": int(cur.get("balance_p", 0)), "min_p": MIN_WITHDRAW_PAISE}
        else:           # pura balance — charges kat ke baaki milta hai
            bill = wd_bill(bal, lvl)
        bal = bill["gross_p"]
        res = await wallet_apply(uid, -bal, "withdraw", ref=wid, note=clean["method"].upper())
        if res["ok"]:
            break
        if res["reason"] == "dup":
            return {"status": "busy"}
    else:
        return {"status": "busy"}
    w = {
        "_id": wid, "uid": uid, "name": u.get("name"), "username": u.get("username"),
        # amount_p = jitna user ko bhejna hai (charges ke baad) · gross_p = balance se kitna kata
        "amount_p": bill["net_p"], "gross_p": bal, "fee_p": bill["fee_p"],
        "fees": {"platform_p": bill["platform_p"], "app_p": bill["app_p"], "server_p": bill["server_p"], "pct": bill["pct"]},
        "method": clean["method"], "detail": clean["detail"], "holder": clean["holder"], "dkey": dkey,
        "status": "pending", "created_at": now_utc(), "admin_notified": False,
    }
    try:
        await withdrawals.insert_one(w)
        await wd_snap_set(uid)
    except Exception:
        await wallet_apply(uid, bal, "refund", ref=f"fail:{wid}", note="withdraw request save nahi hui")  # paisa wapas
        logger.exception("withdraw insert fail")
        return {"status": "busy"}
    site_invalidate(uid)
    spawn(wd_pool_done(uid))
    spawn(notify_withdrawal(w))
    return {"status": "ok", "id": wid, "amount_p": bill["net_p"], "gross_p": bal, "fee_p": bill["fee_p"]}


async def starter_withdraw(uid: int, method: str, detail: str, holder: str) -> dict:
    u = await users.find_one({"_id": uid})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    st = await starter_info(uid, u)
    if not st.get("avail"):
        return {"status": "starter_used"}
    free = bool(u.get("wd_free"))
    if not st["ready"] and not free:
        return {"status": "starter_need", **st}
    lock = None if free else await phone_wd_lock(uid)      # v49
    if lock:
        return lock
    kd = None if free else await wd_kd_block(uid)          # v0: ⛏ Khadaan rule
    if kd:
        return kd
    _lim, blk = await wd_limit(uid, u, STARTER_WD_P)      # v90: pehla ₹10 bhi khazane se
    if blk:
        return blk
    clean, err = clean_payout(method, detail, holder)
    if not clean:
        return {"status": "invalid", "field": err}
    if await withdrawals.find_one({"uid": uid, "status": "pending"}):
        return {"status": "has_pending"}
    gplay = clean["method"] == "gplay"
    dkey = f"gplay:{uid}" if gplay else clean["detail"].lower()
    if not gplay and not free and await payout_taken(uid, dkey, clean["detail"]):
        spawn(alert_admin(f"dupwd:{uid}", f"🚫 <b>Same UPI {UPI_MAX_ACCTS} se zyada account me</b> (pehla ₹10): <code>{uid}</code> ne "
                                          f"<code>{esc(clean['detail'])}</code> daala jo kisi aur account ka hai. Roka gaya.", cooldown=3600))
        return {"status": "payout_taken"}
    # ek hi baar: pehle flag lagao (do request ek saath aayein to bhi ek hi chalegi)
    r = await users.update_one({"_id": uid, "starter_done": {"$ne": True}}, {"$set": {"starter_done": True}})
    if r.modified_count == 0:
        return {"status": "starter_used"}
    amt = STARTER_WD_P
    wid = f"{uid}-{int(time.time() * 1000)}-{random.randint(100, 999)}"
    res = await wallet_apply(uid, -amt, "withdraw", ref=wid, note="PEHLA " + clean["method"].upper())
    if not res["ok"]:
        await users.update_one({"_id": uid}, {"$unset": {"starter_done": ""}})
        return {"status": "low", "balance_p": int(u.get("balance_p") or 0), "min_p": amt} if res["reason"] != "dup" else {"status": "busy"}
    w = {"_id": wid, "uid": uid, "name": u.get("name"), "username": u.get("username"), "starter": True,
         "amount_p": amt, "gross_p": amt, "fee_p": 0, "fees": {"platform_p": 0, "app_p": 0, "server_p": 0, "pct": [0, 0, 0]},
         "method": clean["method"], "detail": clean["detail"], "holder": clean["holder"], "dkey": dkey,
         "status": "pending", "created_at": now_utc(), "admin_notified": False}
    try:
        await withdrawals.insert_one(w)
        await wd_snap_set(uid)
    except Exception:
        await wallet_apply(uid, amt, "refund", ref=f"fail:{wid}", note="withdraw request save nahi hui")
        await users.update_one({"_id": uid}, {"$unset": {"starter_done": ""}})
        logger.exception("starter withdraw insert fail")
        return {"status": "busy"}
    site_invalidate(uid)
    spawn(notify_withdrawal(w))
    spawn(wd_pool_done(uid))
    return {"status": "ok", "id": wid, "amount_p": amt, "gross_p": amt, "fee_p": 0, "starter": True}


async def notify_withdrawal(w: dict, reminder: bool = False, from_list: bool = False, only: Optional[int] = None) -> None:
    """Withdraw card SAB admins ko (only=<id> ho to ek ko). Jo pehle Paid/Reject dabaye uska record."""
    u = await users.find_one({"_id": w["uid"]}) or {}
    flag = "\n⚠️ <b>Fraud flag</b> — pehle check kar lein!" if u.get("ref_flag") else ""
    try:
        rn = await risk_note(w["uid"])
    except Exception:
        rn = ""
    if rn:
        flag += f"\n📱 <b>{esc(rn)}</b> — check karke bhejo"
    if u.get("self_ref_n"):
        flag += f"\n🚫 Apne hi phone se refer ki koshish: {u['self_ref_n']} baar"
    head = "⏰ <b>REMINDER — Withdraw pending</b>" if reminder else "💸 <b>New Withdraw Request</b>"
    text = (
        f"{head}\n\n"
        f"👤 {mention(w['uid'], w.get('name'))}  (<code>{w['uid']}</code>)\n"
        f"💰 Bhejna hai: <b>{rs(w['amount_p'])}</b>" + (" · 🎁 <b>PEHLA withdraw</b> (bina dost, bina charge)" if w.get("starter") else "") + "\n"
        + (f"🧾 Balance se kata {rs(w['gross_p'])} · charges {rs(w.get('fee_p', 0))} "
           f"(platform {rs((w.get('fees') or {}).get('platform_p', 0))} + app {rs((w.get('fees') or {}).get('app_p', 0))} "
           f"+ server {rs((w.get('fees') or {}).get('server_p', 0))})\n" if w.get("gross_p") else "")
        + f"🏦 {METHOD_LABEL.get(w['method'], w['method'])}: <code>{esc(w['detail'])}</code>\n"
        f"🧾 Name: <b>{esc(w['holder'])}</b>\n"
        f"📊 Refers: {u.get('ref_count', 0)} · Total earned: {rs(u.get('earned_p', 0))}\n"
        f"🕒 {fmt_ist(w['created_at'])}{flag}"
    )
    markup = kb(
        [btn("✅ Paid kar diya", f"wa:paid:{w['_id']}"), btn("❌ Reject", f"wa:rej:{w['_id']}")],
        [btn("👥 Refers dekho", f"ar:{w['uid']}"), btn("💬 Reply", f"rp:{w['uid']}:w")],
    )
    ok_any = False
    for aid in ([only] if only else sorted(STAFF)):
        res, msg = await deliver_result(aid, lambda cid: bot.send_message(cid, text, reply_markup=markup))
        if res == OK and msg is not None:
            ok_any = True
            await withdrawals.update_one({"_id": w["_id"]}, {"$set": {f"admin_msgs.{aid}": msg.message_id}})
    if ok_any and not from_list:
        await withdrawals.update_one(
            {"_id": w["_id"]}, {"$set": {"admin_notified": True, "remind_at": now_utc() + timedelta(hours=6)}}
        )


async def sync_admin_cards(wid: str, text: str) -> None:
    """Kisi ek admin ne kaam kar diya: baaki admins ke card se buttons hata do (already done)."""
    w = await withdrawals.find_one({"_id": wid}) or {}
    for aid, mid in (w.get("admin_msgs") or {}).items():
        try:
            await bot.edit_message_text(text, chat_id=int(aid), message_id=int(mid))
        except TelegramAPIError:
            pass


async def payout_taken(uid: int, dkey: str, detail: str) -> bool:
    """v86: ek UPI / account / mobile sirf UPI_MAX_ACCTS (2) ASB account me chal sakta hai."""
    try:
        others = await withdrawals.distinct("uid", {"$or": [{"dkey": dkey}, {"detail": detail}], "uid": {"$ne": uid},
                                                    "status": {"$in": ["pending", "paid", "disputed"]}})
    except Exception:
        logger.exception("payout_taken")
        return False
    return len(others) >= max(1, UPI_MAX_ACCTS)


def mask_payout(method: str, detail: str) -> str:
    d = str(detail or "").strip()
    if method == "gplay":
        return "Redeem code"
    if method == "upi" and "@" in d:
        name, _, handle = d.partition("@")
        return f"{name[:2]}***@{handle}"
    if method == "mobile":
        digits = re.sub(r"\D", "", d)[-10:]
        return f"{digits[:2]}******{digits[-2:]}" if len(digits) >= 4 else "******"
    acct = re.sub(r"\D", "", d.split()[0]) if d.split() else ""
    return "••••" + acct[-4:] if acct else "••••"


async def big_spin_unlock(uid: int) -> None:
    """Pehla ₹10 Paid hote hi: ek SPECIAL spin (₹40) — sirf ek baar, aur sirf unhe jinhe pehle 42/40 wala inaam nahi mila."""
    try:
        if BIG_SPIN_P <= 0 or BIG_SPIN_P not in SPIN_IDX:
            return
        if spin_log is not None and await spin_log.find_one({"uid": uid, "p": {"$gte": 4000}}, {"_id": 1}):
            return                         # purane user: welcome me 42 mil chuka
        r = await users.update_one({"_id": uid, "big_spin": {"$exists": False}}, {"$set": {"big_spin": "ready"}})
        if r.modified_count == 0:
            return
        await grant_spins(uid, 1, f"big:{uid}", "pehla withdraw bonus")
        site_invalidate(uid)
        txt = (f"🎉 <b>Aapka pehla {rs(STARTER_WD_P)} bhej diya gaya!</b>\n\n"
               f"🎁 Inaam me ek <b>SPECIAL spin</b> mili hai — is spin par pakka <b>{pts(BIG_SPIN_P)}</b> ({rs(BIG_SPIN_P)})!\nAbhi ghumao 👇")
        await deliver(uid, lambda cid: bot.send_message(cid, txt, reply_markup=kb(spin_btn_row())))
        if uid >= APP_UID_BASE:
            app_push("🎁 Special spin ready!", f"Pehle withdraw ka inaam — is spin par {pts(BIG_SPIN_P)}", "/?spin=1", [uid])
    except Exception:
        logger.exception("big_spin_unlock")


async def post_proof(w: dict) -> None:
    """Paid hote hi proof channel par post (UPI/account masked)."""
    if w.get("starter"):
        spawn(big_spin_unlock(int(w["uid"])))
    _paid_cache["t"] = -1e9
    total_p, n = await paid_stats()
    text = (
        _head("✅", "PAYMENT PROOF", "Payment sent")
        + f"👤 <b>{pub_name(w.get('uid'), w.get('name'))}</b>\n"
        f"💰 Amount: <b>{rs(w['amount_p'])}</b>\n"
        f"🏦 {METHOD_LABEL.get(w['method'], w['method'])}: <code>{esc(mask_payout(w['method'], w['detail']))}</code>\n"
        f"🕒 {fmt_ist(now_utc())}\n"
        f"{POST_LINE}\n"
        f"📊 Total paid so far: <b>{rs(total_p)}</b> ({n} payments)\n"
        "<i>You can earn too — it's free 👇</i>"
    )
    res, msg = await deliver_result(PROOF_CHANNEL_ID, lambda cid: bot.send_message(cid, text, reply_markup=_post_rows(("bot",), "🎁 Start — FREE")))
    if res == OK and msg is not None:
        await withdrawals.update_one({"_id": w["_id"]}, {"$set": {"proof_msg_id": msg.message_id}})
    else:
        spawn(alert_admin(
            "proof_fail",
            "⚠️ Payment proof channel me post nahi hua. Bot ko proof channel me <b>admin</b> banayein "
            "(PROOF_CHANNEL_ID / TASK_CHANNEL_ID).",
            cooldown=3600,
        ))


PP_TIPS = (
    "📸 <b>Payment ka screenshot bhejo</b> — Payment Proof channel par jayega (main channel par chhota message + proof ka button).\n\n"
    "✅ <b>Dikhna chahiye:</b>\n• Amount (₹)\n• <b>Successful / Paid</b> likha hua\n• Date aur time\n• Paane wale ka naam (sirf pehla naam)\n\n"
    "🙈 <b>Chhupao (kaala / blur karo):</b>\n• Poora UPI ID aur mobile number\n• Bank account number\n• UTR / Transaction ID (aakhri 4 chhod kar)\n"
    "• Aapka apna naam, UPI aur balance\n• Upar ki notification patti\n\n"
    "Photo ki tarah bhejo (file nahi). Screenshot nahi dena to neeche ⏭ dabao."
)


async def proof_ask(w: dict, admin_id: int) -> None:
    """v86: Paid ke baad admin se screenshot maango; gplay code ka screenshot nahi chahiye."""
    if w.get("starter"):
        spawn(big_spin_unlock(int(w["uid"])))
    if w.get("method") == "gplay" or not admin_id:
        await post_proof_v86(w, None)
        return
    try:
        await set_state(admin_id, "pp_shot", {"wid": w["_id"]}, ttl_min=180)
        await bot.send_message(admin_id, PP_TIPS + f"\n\n👤 {esc(w.get('name') or '')} · <b>{rs(w['amount_p'])}</b>",
                               reply_markup=kb([btn("⏭ Bina screenshot post karo", f"pp:skip:{w['_id']}")],
                                               [btn("🚫 Channel par mat dalo", f"pp:no:{w['_id']}")]))
    except Exception:
        logger.exception("proof_ask")
        await post_proof_v86(w, None)


async def handle_pp_shot(m: Message, st: dict) -> None:
    wid = str((st.get("data") or {}).get("wid") or "")
    w = await withdrawals.find_one({"_id": wid}) if wid else None
    if not w:
        await clear_state(m.from_user.id)
        await m.answer("ℹ️ Ye withdraw nahi mila — screenshot nahi daala.")
        return
    fid = None
    if m.photo:
        fid = m.photo[-1].file_id
    elif m.document and (m.document.mime_type or "").startswith("image/"):
        fid = m.document.file_id
    if not fid:
        await m.answer("📸 Screenshot <b>photo</b> ki tarah bhejo — ya ⏭ dabao.", reply_markup=kb([btn("⏭ Bina screenshot post karo", f"pp:skip:{wid}")]))
        return
    await clear_state(m.from_user.id)
    ok = await post_proof_v86(w, fid, is_doc=not m.photo)
    await m.answer("✅ Payment proof channel par chala gaya! Main channel par chhota message + button bhi." if ok else
                   "⚠️ Channel par post nahi hua — bot ko Payment Proof channel me <b>admin</b> banao (post karne ki permission ke saath).")


@router.callback_query(F.data.startswith("pp:"))
async def cb_pp(cb: CallbackQuery):
    if not is_staff(cb.from_user.id):
        await cb.answer()
        return
    _, act, wid = (cb.data.split(":", 2) + ["", ""])[:3]
    await clear_state(cb.from_user.id)
    if act != "pick":                    # /proof ki list rehne do — dusra bhi chun sako
        try:
            await cb.message.edit_reply_markup(reply_markup=None)
        except Exception:
            pass
    if act == "no":
        await cb.answer("Theek hai, channel par nahi daala")
        return
    w = await withdrawals.find_one({"_id": wid})
    if act == "pick" and w:              # v87: /proof list se chuna — screenshot maango
        await set_state(cb.from_user.id, "pp_shot", {"wid": wid}, ttl_min=180)
        skip = "⏭ Bina screenshot (sirf main channel)" if w.get("proof_msg_id") else "⏭ Bina screenshot post karo"
        await cb.message.answer(PP_TIPS + f"\n\n👤 {esc(w.get('name') or '')} · <b>{rs(w['amount_p'])}</b>",
                                reply_markup=kb([btn(skip, f"pp:skip:{wid}")], [btn("🚫 Rehne do", f"pp:no:{wid}")]))
        await cb.answer()
        return
    if not w:
        await cb.answer("Withdraw nahi mila", show_alert=True)
        return
    ok = await post_proof_v86(w, None)
    await cb.answer("✅ Post ho gaya" if ok else "⚠️ Post nahi hua — bot ko channel admin banao", show_alert=not ok)


def proof_stats_url() -> str:
    return (WEBSITE_URL or "https://asbrewards.online").rstrip("/") + "/proofs"


async def post_proof_v86(w: dict, file_id: Optional[str], is_doc: bool = False) -> bool:
    """v86: Payment Proof channel — naam + 'ASB Rewards se kamaya' + amount, screenshot ho to photo, neeche 'poore stats' ka button."""
    _paid_cache["t"] = -1e9
    plink = await prof_link_save(int(w.get("uid") or 0)) if w.get("uid") else app_link()    # v90.5: naam dabao → profile
    try:
        total_p, n = await paid_stats()
    except Exception:
        total_p, n = 0, 0
    cap = (
        "✅ <b>PAYMENT PROOF</b>\n" + POST_LINE + "\n"
        f"👤 <b><a href=\"{esc(plink)}\">{esc(disp_name(w.get('name'))[:40])}</a></b> earned with <b>ASB Rewards</b> 🎉\n"
        f"💰 <b>{rs(w['amount_p'])}</b> · {METHOD_LABEL.get(w.get('method'), w.get('method') or '')}\n"
        f"🕒 {fmt_ist(w.get('paid_at') or now_utc())}\n" + POST_LINE + "\n"
        f"📊 Total so far: <b>{rs(total_p)}</b> · {n} payments"
    )
    rows = kb([btn("👤 " + disp_name(w.get("name"))[:24] + "'s profile", url=plink)],
              [btn("📊 All payment stats", url=proof_stats_url())], [btn("🎁 Earn too — FREE", url=app_link())])
    ch = PAYPROOF_CH or PROOF_CHANNEL_ID
    already = bool(w.get("proof_msg_id")) and int(w.get("proof_ch") or 0) == ch
    if already and not file_id:          # v87: pehle se channel par hai — dobara text post nahi, sirf main channel dekho
        await post_proof_main(w)
        return True
    if already:                          # v87: naya screenshot aaya — purana post hata kar naya
        try:
            await bot.delete_message(ch, int(w["proof_msg_id"]))
        except Exception:
            pass
    msg = None
    try:
        if file_id and is_doc:
            msg = await bot.send_document(ch, file_id, caption=cap, reply_markup=rows)
        elif file_id:
            msg = await bot.send_photo(ch, file_id, caption=cap, reply_markup=rows)
        else:
            msg = await bot.send_message(ch, cap, reply_markup=rows)
    except Exception as e:
        logger.warning("payproof post: %s", e)
        spawn(alert_admin("proof_fail", "⚠️ Payment Proof channel me post nahi hua. Bot ko us channel me <b>admin</b> banao "
                                        f"(post karne ki permission).\n<code>{esc(str(e)[:160])}</code>", cooldown=3600))
        return False
    upd = {"proof_msg_id": msg.message_id, "proof_ch": ch, "proof_at": now_utc()}
    if w.get("proof_msg_id") and not w.get("proof_ch") and not w.get("main_msg_id"):
        upd["main_msg_id"] = w["proof_msg_id"]     # v86 se pehle ka poora proof pehle hi main channel par hai — dobara nahi
    if file_id and not is_doc and msg.photo:
        upd["proof_file"] = msg.photo[-1].file_id
    await withdrawals.update_one({"_id": w["_id"]}, {"$set": upd})
    await post_proof_main({**w, **upd})
    return True


async def post_proof_main(w: dict) -> bool:
    """v87: Main channel par sirf chhota message — naam + amount — aur button jo Payment Proof channel kholta hai. Ek withdraw ka ek hi baar."""
    main = PROOF_CHANNEL_ID
    if not PROOF_MAIN_ON or not main or main == (PAYPROOF_CH or 0) or w.get("main_msg_id"):
        return False
    plink = await prof_link_save(int(w.get("uid") or 0)) if w.get("uid") else app_link()    # v90.5
    text = (f"✅ <b>Payment done!</b>\n"
            f"👤 <b><a href=\"{esc(plink)}\">{esc(disp_name(w.get('name'))[:40])}</a></b> got <b>{rs(w['amount_p'])}</b> from <b>ASB Rewards</b> 🎉\n"
            "📸 Screenshot proof below 👇")
    rows = kb([btn("📸 See payment proof", url=PAYPROOF_LINK or proof_stats_url())],
              [btn("🎁 Earn too — FREE", url=app_link())])
    res, msg = await deliver_result(main, lambda cid: bot.send_message(cid, text, reply_markup=rows))
    if res == OK and msg is not None:
        await withdrawals.update_one({"_id": w["_id"]}, {"$set": {"main_msg_id": msg.message_id}})
        return True
    spawn(alert_admin("proof_main_fail", "⚠️ Main channel par chhota payment proof nahi gaya — bot ko main channel me admin rakho "
                                         "(PROOF_CHANNEL_ID / TASK_CHANNEL_ID).", cooldown=3600))
    return False


def _pp_row(w: dict) -> list:
    old_main = bool(w.get("proof_msg_id")) and not w.get("proof_ch")      # v86 se pehle: proof sirf main channel par
    mark = ("✅" if w.get("proof_ch") else "—") + ("📢" if (w.get("main_msg_id") or old_main) else "")
    t = w.get("paid_at")
    parts = fmt_ist(t).split(", ") if t else [""]
    when = (parts[0][:6] + " " + (parts[1] if len(parts) > 1 else "")).strip()
    return [btn(f"{mark} {rs(w['amount_p'])} · {disp_name(w.get('name'))[:14]} · {when}", f"pp:pick:{w['_id']}")]


@router.message(Command("proof"))
async def cmd_proof(m: Message):
    """👑 /proof — haal ke paid withdraw; kisi par dabao, screenshot bhejo → Proof channel + main channel."""
    if m.from_user is None or not is_staff(m.from_user.id):
        return
    ws = [w async for w in withdrawals.find({"status": {"$in": ["paid", "confirmed"]}}).sort("paid_at", -1).limit(8)]
    if not ws:
        await m.answer("ℹ️ Abhi koi paid withdraw nahi mila.")
        return
    await m.answer("📸 <b>Kiska payment proof bhejna hai?</b> Us par dabao, phir screenshot photo bhejo.\n"
                   "✅ = Proof channel par hai · 📢 = main channel par bhi · — = abhi kahin nahi",
                   reply_markup=kb(*[_pp_row(w) for w in ws]))


async def withdraw_watch_once() -> int:
    """Pending queue: jinki admin ko khabar nahi gayi (ya reminder due hai) unhe dobara bhejo."""
    now = now_utc()
    n = 0
    fresh = [
        w async for w in withdrawals.find(
            {"status": "pending", "admin_notified": {"$ne": True}, "created_at": {"$lte": now - timedelta(seconds=90)}}
        ).limit(10)
    ]
    for w in fresh:
        await notify_withdrawal(w)
        n += 1
    due = [w async for w in withdrawals.find({"status": "pending", "remind_at": {"$lte": now}}).limit(10)]
    for w in due:
        await withdrawals.update_one({"_id": w["_id"]}, {"$set": {"remind_at": now + timedelta(hours=6)}})
        await notify_withdrawal(w, reminder=True)
        n += 1
    return n


async def withdraw_watch_loop() -> None:
    while True:
        await asyncio.sleep(60)
        try:
            await withdraw_watch_once()
        except Exception:
            logger.exception("withdraw_watch_loop")


def wd_methods_kb() -> InlineKeyboardMarkup:
    return kb(
        [btn("📲 " + sc("upi id"), "w:m:upi")],
        [btn("🏦 " + sc("bank account"), "w:m:bank"), btn("📞 " + sc("mobile no."), "w:m:mobile")],
        [btn("⬅️ " + sc("back"), "refer")],
    )


WD_DETAIL_PROMPT = {
    "upi": "📲 Apni <b>UPI ID</b> bhejo (jaise <code>name@okhdfcbank</code>):",
    "mobile": "📞 Apna <b>mobile number</b> bhejo (10 digit, UPI wala):",
    "bank": "🏦 <b>Account number</b> aur <b>IFSC</b> ek message me bhejo\n(jaise <code>123456789012 SBIN0001234</code>):",
}


@router.callback_query(F.data == "w:start")
async def cb_wd_start(cb: CallbackQuery):
    uid = cb.from_user.id
    await cb.answer()
    await touch_user(cb.from_user)
    await clear_state(uid)
    u = await users.find_one({"_id": uid}) or {}
    bal = int(u.get("balance_p", 0))
    back = kb([btn("⬅️ " + sc("back"), "refer")])
    if u.get("banned"):
        await safe_edit(cb, f"🚫 Aapka account restricted hai. Support: {esc(SUPPORT_USERNAME)}", back)
        return
    pend = await withdrawals.find_one({"uid": uid, "status": "pending"})
    if pend:
        await safe_edit(
            cb,
            f"⏳ <b>Aapki ek withdraw request pending hai</b>\n\n💰 {rs(pend['amount_p'])}\n"
            f"🕒 Bheji: {fmt_ist(pend['created_at'])}\n"
            f"Admin khud bhejta hai, <b>{esc(WD_ETA_TEXT)}</b> me aa jata hai 🙏",
            back,
        )
        return
    if bal < MIN_WITHDRAW_PAISE:
        need = MIN_WITHDRAW_PAISE - bal
        await safe_edit(
            cb,
            f"💼 Aapka balance: <b>{rs(bal)}</b>\n\n"
            f"Withdraw ke liye kam se kam <b>{rs(MIN_WITHDRAW_PAISE)}</b> chahiye — abhi <b>{rs(need)}</b> aur points jodo 💪\n"
            "Dost bulao, Daily Bonus lo, tasks karo aur reward cards claim karo!",
            back,
        )
        return
    gate = await wd_gate(uid)   # sirf ₹50+ par, withdraw dabate hi pata chalta hai
    if gate:
        await safe_edit(cb, need_refs_text(gate), kd_open_kb() if gate.get("status") == "need_khadaan"
                        else kb([btn("👥 " + sc("dost bulao"), "refer")], _back_row()))
        return
    await safe_edit(
        cb,
        f"💸 <b>{sc('withdraw')}</b>\n\n💼 Balance: <b>{rs(bal)}</b>\n"
        "Poora balance ek baar me nikalega.\n\n<b>Paisa kahan chahiye?</b> 👇",
        wd_methods_kb(),
    )


@router.callback_query(F.data.startswith("w:m:"))
async def cb_wd_method(cb: CallbackQuery):
    uid = cb.from_user.id
    method = cb.data.split(":", 2)[2]
    if method not in METHOD_LABEL:
        await cb.answer()
        return
    await cb.answer()
    await set_state(uid, "wd_detail", {"method": method}, ttl_min=15)
    await safe_edit(
        cb, WD_DETAIL_PROMPT[method] + "\n\n<i>Cancel: /cancel</i>", kb([btn("⬅️ " + sc("back"), "w:start")])
    )


async def handle_wd_detail(m: Message, st: dict) -> None:
    uid = m.from_user.id
    method = st["data"].get("method")
    text = (m.text or "").strip()
    probe, err = clean_payout(method, text, "Test Name")
    if not probe:
        await m.answer("⚠️ Ye sahi nahi lag raha. Format dekho aur dobara bhejo:\n\n" + WD_DETAIL_PROMPT.get(method, ""))
        return
    await set_state(uid, "wd_name", {"method": method, "detail": text}, ttl_min=15)
    await m.answer(
        "🧾 Ab us account / UPI par jo <b>sahi naam</b> hai wahi bhejo.\n"
        "<i>(Naam match nahi hua to payment nahi hoga)</i>"
    )


async def handle_wd_name(m: Message, st: dict) -> None:
    uid = m.from_user.id
    data = st["data"]
    clean, err = clean_payout(data.get("method"), data.get("detail"), m.text or "")
    if not clean:
        if err == "name":
            await m.answer("⚠️ Naam sahi bhejo (sirf letters, 3 se 60 akshar, number nahi).")
        else:
            await clear_state(uid)
            await m.answer("⚠️ Detail sahi nahi thi. Dobara shuru karo 👇", reply_markup=wd_methods_kb())
        return
    await set_state(uid, "wd_confirm", clean, ttl_min=15)
    u = await users.find_one({"_id": uid}, {"balance_p": 1}) or {}
    await m.answer(
        f"💸 <b>{sc('confirm withdraw')}</b>\n\n"
        f"💰 Amount: <b>{rs(u.get('balance_p', 0))}</b>\n"
        f"🏦 {METHOD_LABEL[clean['method']]}: <code>{esc(clean['detail'])}</code>\n"
        f"🧾 Name: <b>{esc(clean['holder'])}</b>\n\n"
        f"🕒 Paisa <b>{esc(WD_ETA_TEXT)}</b> me aayega.\n\nSab sahi hai na? 👇",
        reply_markup=kb([btn("✅ " + sc("confirm"), "w:ok"), btn("❌ " + sc("cancel"), "w:no")]),
    )


@router.callback_query(F.data == "w:no")
async def cb_wd_cancel(cb: CallbackQuery):
    await cb.answer("Cancel ho gaya")
    await clear_state(cb.from_user.id)
    await safe_edit(cb, "❌ Withdraw cancel ho gaya.", kb([btn("⬅️ " + sc("back"), "refer")]))


@router.callback_query(F.data == "w:ok")
async def cb_wd_confirm(cb: CallbackQuery):
    uid = cb.from_user.id
    st = await get_state(uid)
    if not st or st["name"] != "wd_confirm":
        await cb.answer("⌛ Expire ho gaya — dobara shuru karo", show_alert=True)
        return
    await cb.answer()
    d = st["data"]
    await clear_state(uid)
    res = await withdraw_core(uid, d["method"], d["detail"], d["holder"])
    back = kb([btn("⬅️ " + sc("back"), "refer")])
    s = res["status"]
    if s == "ok":
        await safe_edit(
            cb,
            f"✅ <b>Request bhej di!</b>\n\n💰 {rs(res['amount_p'])}\n"
            f"🕒 Admin <b>{esc(WD_ETA_TEXT)}</b> me bhej dega. Bhejte hi yahan message aayega 🙏",
            back,
        )
    elif s == "has_pending":
        await safe_edit(cb, "⏳ Aapki ek request pehle se pending hai.", back)
    elif s == "payout_taken":
        await safe_edit(cb, "🚫 Ye UPI / account kisi aur ASB account se juda hai. Ek UPI sirf ek account me chalti hai — apni UPI daalo.", back)
    elif s == "phone_lock":       # v49
        await safe_edit(cb, f"📱 Ek phone par sirf ek account ka withdraw free hai. Is phone se pehle <b>{esc(res.get('other_name') or 'doosre account')}</b> "
                            f"ka withdraw ho chuka hai.\n\nKholna ho to Mini App me Withdraw dabao — wahan ₹{res.get('fee_rs', WD_UNLOCK_FEE_RS)} "
                            "ka QR aur UTR daalne ki jagah hai.",
                        kb([btn("🚀 Mini App kholo", web_app=WEBSITE_URL)], [btn("⬅️ " + sc("back"), "refer")]))
    elif s == "low":
        await safe_edit(cb, f"💼 Balance kam hai ({rs(res.get('balance_p', 0))}). Min {rs(MIN_WITHDRAW_PAISE)} chahiye.", back)
    elif s == "banned":
        await safe_edit(cb, f"🚫 Account restricted hai. Support: {esc(SUPPORT_USERNAME)}", back)
    elif s == "need_refs":
        await safe_edit(cb, need_refs_text(res), kb([btn("👥 " + sc("dost bulao"), "refer")], _back_row()))
    elif s == "need_khadaan":
        await safe_edit(cb, need_refs_text(res), kd_open_kb())
    else:
        await safe_edit(cb, "⚠️ Abhi thodi dikkat hai. Aapka paisa safe hai — thodi der baad dobara try karo 🙏", back)


# ---------------------------------------------------------------- withdraw: admin buttons
async def wd_admin_view(w: dict) -> str:
    return (
        f"👤 {mention(w['uid'], w.get('name'))}  (<code>{w['uid']}</code>)\n"
        f"💰 <b>{rs(w['amount_p'])}</b> → {METHOD_LABEL.get(w['method'], w['method'])}: <code>{esc(w['detail'])}</code>\n"
        f"🧾 {esc(w['holder'])}"
    )


def staff_back_kb() -> InlineKeyboardMarkup:
    return kb([btn("⬅️ Pending list", "wa:list")])


def who_did(w: dict) -> str:
    return esc(w.get("by_name") or str(w.get("by") or "kisi admin"))


@router.callback_query(F.data.startswith("wa:"))
@tx
async def cb_wd_admin(cb: CallbackQuery):
    me = cb.from_user.id
    if not is_staff(me):
        await cb.answer("⛔ Sirf admin ke liye", show_alert=True)
        return
    parts = cb.data.split(":", 2)
    action = parts[1]
    wid = parts[2] if len(parts) > 2 else ""
    await cb.answer({"paid": "👇 Agla step: card ke button / neeche message", "rej": "👇 Card par confirm karo", "paidy": "⏳ Paid mark ho raha hai…",
                     "rejy": "⏳ Reject ho raha hai…"}.get(action, ""))
    if action == "list":
        pend = [w async for w in withdrawals.find({"status": "pending"}).sort("created_at", 1).limit(10)]
        total = await withdrawals.count_documents({"status": "pending"})
        if not pend:
            await safe_edit(cb, "💸 <b>Withdrawals</b>\n\n✅ Koi pending request nahi.", None)
            return
        await safe_edit(cb, f"💸 <b>Pending withdrawals: {total}</b>\nNeeche har request ka card aa raha hai 👇", None)
        for w in pend:
            await notify_withdrawal(w, from_list=True, only=me)
        return
    w = await withdrawals.find_one({"_id": wid})
    if not w:
        await bot.send_message(me, "⚠️ Ye withdraw request nahi mili.")
        return
    info = await wd_admin_view(w)
    if action in ("paid", "rej", "resend") and w["status"] not in ("pending", "disputed"):
        extra = f" (<b>{who_did(w)}</b> ne)" if w.get("by") else ""
        await bot.send_message(me, f"ℹ️ Ye request pehle hi <b>{esc(w['status'])}</b> ho chuki hai{extra}.")
        return
    if action == "paid" and w.get("method") == "gplay":
        await set_state(me, "staff_gcode", {"wid": wid})
        await bot.send_message(
            me,
            f"🎁 Is user ko <b>{rs(w['amount_p'])}</b> ka <b>Google Play Redeem Code</b> chahiye.\n\n"
            f"{info}\n\n👉 Code khareed kar <b>yahan type karke bhejo</b> — seedha user ko chala jayega. (Cancel: /cancel)",
        )
    elif action == "paid":
        # v8.5: isi card par confirm (naya message neeche chhup jata tha — lagta tha button nahi chala)
        ck = kb([btn("✅ Haan, paisa bhej diya", f"wa:paidy:{wid}")], [btn("↩️ Nahi / Wapas", f"wa:back:{wid}")])
        try:
            await cb.message.edit_reply_markup(reply_markup=ck)
        except Exception:
            await bot.send_message(me, f"✅ Kya aapne ye paisa <b>bhej diya</b>?\n\n{info}", reply_markup=ck)
    elif action == "back":
        try:
            await cb.message.edit_reply_markup(reply_markup=kb(
                [btn("✅ Paid kar diya", f"wa:paid:{wid}"), btn("❌ Reject", f"wa:rej:{wid}")],
                [btn("👥 Refers dekho", f"ar:{w['uid']}"), btn("💬 Reply", f"rp:{w['uid']}:w")]))
        except Exception:
            pass
    elif action == "paidy":
        got = await withdrawals.find_one_and_update(
            {"_id": wid, "status": "pending"},
            {"$set": {"status": "paid", "paid_at": now_utc(), "by": me, "by_name": cb.from_user.full_name}},
        )
        if not got:
            cur = await withdrawals.find_one({"_id": wid}) or {}
            await bot.send_message(me, f"ℹ️ Ye pehle hi <b>{who_did(cur)}</b> ne process kar di hai (already done).")
            return
        await users.update_one({"_id": w["uid"]}, {"$inc": {"withdrawn_p": w["amount_p"]}})
        site_invalidate(w["uid"])
        await ask_user_confirm(w)
        await bot.send_message(
            me, f"✅ <b>Paid mark ho gaya.</b> User se confirmation maangi gayi.\n\n{info}", reply_markup=staff_back_kb()
        )
        spawn(sync_admin_cards(wid, f"✅ <b>Paid</b> — {esc(cb.from_user.full_name)} ne bhej diya.\n\n{info}"))
        spawn(proof_ask({**w, "status": "paid"}, me))
        await safe_log(f"💸 <b>Withdraw Paid</b> (by {esc(cb.from_user.full_name)})\n\n{info}")
    elif action == "resend":
        await ask_user_confirm(w)
        await bot.send_message(me, "📨 User se dobara confirmation maangi gayi.", reply_markup=staff_back_kb())
    elif action == "rej":
        ck = kb([btn("✅ Haan, Reject (paisa wapas)", f"wa:rejy:{wid}")], [btn("↩️ Nahi / Wapas", f"wa:back:{wid}")])
        try:
            await cb.message.edit_reply_markup(reply_markup=ck)
        except Exception:
            await bot.send_message(
                me, f"❌ Ye request <b>reject</b> karein? Paisa user ke balance me wapas chala jayega.\n\n{info}", reply_markup=ck)
    elif action == "rejy":
        got = await withdrawals.find_one_and_update(
            {"_id": wid, "status": "pending"},
            {"$set": {"status": "rejected", "rejected_at": now_utc(), "by": me, "by_name": cb.from_user.full_name}},
        )
        if not got:
            cur = await withdrawals.find_one({"_id": wid}) or {}
            await bot.send_message(me, f"ℹ️ Ye pehle hi <b>{who_did(cur)}</b> ne process kar di hai (already done).")
            return
        await wallet_apply(w["uid"], int(w.get("gross_p") or w["amount_p"]), "refund", ref=f"rej:{wid}", note="withdraw reject", by=me)
        if w.get("starter"):
            await users.update_one({"_id": w["uid"]}, {"$unset": {"starter_done": ""}})      # pehla ₹10 phir se le sakta hai
        await deliver(
            w["uid"],
            lambda cid: bot.send_message(
                cid,
                f"❌ Aapki <b>{rs(w['amount_p'])}</b> withdraw request verify nahi ho paayi.\n"
                f"Paisa aapke balance me <b>wapas aa gaya</b> hai 💼\nMadad ke liye: {esc(SUPPORT_USERNAME)}",
            ),
        )
        await bot.send_message(me, "✅ Reject ho gaya, paisa user ke balance me wapas.", reply_markup=staff_back_kb())
        spawn(sync_admin_cards(wid, f"❌ <b>Reject</b> — {esc(cb.from_user.full_name)} ne reject kiya.\n\n{info}"))


@tx
async def ask_user_confirm(w: dict) -> None:
    if w.get("method") == "gplay":
        await deliver(
            w["uid"],
            lambda cid: bot.send_message(
                cid,
                f"🎁 <b>Aapka {rs(w['amount_p'])} Google Play Redeem Code aa gaya!</b>\n\n"
                f"<code>{esc(w.get('gcode') or '')}</code>\n\n"
                "👉 Play Store kholo → Profile photo → <b>Payments &amp; subscriptions</b> → <b>Redeem code</b> → ye code daalo.\n"
                "🔒 Ye code kisi ko mat batana.\n\nCode chal gaya? 👇",
                reply_markup=kb(
                    [btn("✅ " + sc("haan, chal gaya"), f"wc:yes:{w['_id']}"), btn("❌ " + sc("nahi chala"), f"wc:no:{w['_id']}")]
                ),
            ),
        )
        return
    await deliver(
        w["uid"],
        lambda cid: bot.send_message(
            cid,
            f"💸 <b>{rs(w['amount_p'])} aapko bhej diye gaye hain!</b>\n\n"
            f"{METHOD_LABEL.get(w['method'], w['method'])}: <code>{esc(w['detail'])}</code>\n"
            + (f"✅ Sabke payment proof: {PAYPROOF_LINK}\n" if PAYPROOF_LINK else "") + "\n"
            "Apna account check karo — paise <b>mil gaye</b>? 👇",
            reply_markup=kb(
                [btn("✅ " + sc("haan, mil gaye"), f"wc:yes:{w['_id']}"), btn("❌ " + sc("nahi mile"), f"wc:no:{w['_id']}")]
            ),
        ),
    )


@router.callback_query(F.data.startswith("wc:"))
@tx
async def cb_wd_user_confirm(cb: CallbackQuery):
    parts = cb.data.split(":", 2)
    if len(parts) < 3:
        await cb.answer()
        return
    ans, wid = parts[1], parts[2]
    w = await withdrawals.find_one({"_id": wid})
    if not w or w["uid"] != cb.from_user.id:
        await cb.answer("⚠️ Ye request nahi mili", show_alert=True)
        return
    if w["status"] not in ("paid", "disputed"):
        await cb.answer("ℹ️ Ye pehle hi ho chuka hai", show_alert=True)
        return
    await cb.answer()
    who = f"{mention(w['uid'], w.get('name'))} (<code>{w['uid']}</code>)"
    if ans == "yes":
        await withdrawals.update_one(
            {"_id": wid}, {"$set": {"status": "confirmed", "user_confirm": "yes", "confirmed_at": now_utc()}}
        )
        site_invalidate(w["uid"])
        await safe_edit(cb, f"✅ <b>Shukriya!</b> {rs(w['amount_p'])} mil gaye 🎉\nAise hi kamate raho 💪\n\n"
                            "📸 Apna <b>payment proof card</b> banao aur WhatsApp Status par lagao — dost judenge to aur points!",
                        kb([btn("📸 " + sc("proof card banao"), web_app=f"{WEBSITE_URL.rstrip('/')}/?proof=1")],
                           [btn("⬅️ " + sc("back"), "menu")]))
        await notify_admin(f"✅ <b>User ne confirm kiya</b>: paise mil gaye\n\n{who}\n💰 {rs(w['amount_p'])}")
        await safe_log(f"✅ <b>Withdraw Confirmed by user</b>\n\n{who}\n💰 {rs(w['amount_p'])}")
    else:
        await withdrawals.update_one(
            {"_id": wid}, {"$set": {"status": "disputed", "user_confirm": "no", "disputed_at": now_utc()}}
        )
        site_invalidate(w["uid"])
        await safe_edit(
            cb,
            "🙏 Maaf kijiye! Humne admin ko bata diya hai, wo jaldi check karke aapse baat karenge.\n"
            f"Zaroorat ho to: {esc(SUPPORT_USERNAME)}",
            back_kb(),
        )
        await notify_admin(
            f"⚠️ <b>User ne kaha: paise NAHI mile</b>\n\n{who}\n💰 {rs(w['amount_p'])} → <code>{esc(w['detail'])}</code>\n\n"
            "Check karke dobara bhejo, phir niche button dabao.",
            kb([btn("📨 Dobara confirm maango", f"wa:resend:{wid}")]),
        )


# ---------------------------------------------------------------- weekly leaderboard prize (Sunday 00:00 IST)
async def settle_weekly_once() -> None:
    if not LB_PRIZES_RS:
        return
    cur_wk = week_key()
    nxt_wk = (week_start_ist() + timedelta(days=7)).isoformat()
    prev = (week_start_ist() - timedelta(days=7)).isoformat()
    for k in (prev, cur_wk, nxt_wk):  # index pehle se ready (rollover par slow query na ho)
        await ensure_week_index(k)
    doc_id = f"lbweek:{prev}"
    old = await config.find_one({"_id": doc_id})
    if old and old.get("done"):
        return
    rows = await weekly_board(prev, limit=len(LB_PRIZES_RS))
    paid = []
    for i, d in enumerate(rows):
        cnt = wk_count(d, prev)
        if cnt < LB_MIN_REFS:
            break
        prize_p = LB_PRIZES_RS[i] * 100
        if d.get("ref_flag"):  # fraud flag: auto prize nahi, admin check kare
            spawn(alert_admin(
                f"lbflag:{prev}:{d['_id']}",
                f"⚠️ Weekly leaderboard #{i + 1}: {mention(d['_id'], d.get('name'))} (<code>{d['_id']}</code>) "
                f"— {cnt} refers, par <b>fraud flag</b> hai. Prize {rs(prize_p)} roka gaya — manual check karein.",
                cooldown=0,
            ))
            continue
        wres = await wallet_apply(d["_id"], prize_p, "leaderboard", ref=f"{prev}:{d['_id']}", note=f"#{i + 1} week {prev}")
        fresh = bool(wres["ok"])  # dup = pehle hi credit ho chuka
        if fresh:
            try:
                await config.insert_one({"_id": f"lbpay:{prev}:{d['_id']}", "uid": d["_id"], "rank": i + 1, "prize_p": prize_p, "at": now_utc()})
            except DuplicateKeyError:
                pass
        paid.append((i + 1, d, cnt, prize_p, fresh))
    try:
        res = await config.update_one(
            {"_id": doc_id, "done": {"$ne": True}},
            {"$set": {"done": True, "at": now_utc(), "winners": [x[1]["_id"] for x in paid]}},
            upsert=True,
        )
    except DuplicateKeyError:
        return  # kisi aur ne finish kar diya
    if not (res.modified_count or res.upserted_id is not None):
        return
    if not paid:
        return
    medals = ["🥇", "🥈", "🥉"]
    start = date.fromisoformat(prev)
    lines = [
        f"{medals[r - 1] if r <= 3 else str(r) + '.'} {mention(d['_id'], d.get('name'))} — <b>{cnt}</b> refers → <b>₹{p // 100}</b>"
        for r, d, cnt, p, _f in paid
    ]
    await deliver(
        TASK_CHANNEL_ID,
        lambda cid: bot.send_message(
            cid,
            f"🏅 <b>{sc('weekly leaderboard result')}</b> 🏅\n"
            f"<i>{start.strftime('%d %b')} – {(start + timedelta(days=7)).strftime('%d %b')}</i>\n\n"
            "<blockquote>" + "\n".join(lines) + "</blockquote>\n\n"
            "✅ Prize unke bot balance me add ho gaya.\n"
            f"💰 Is hafte ka top 3 aap bano! Refer karo: https://t.me/{BOT_USERNAME}",
        ),
    )
    for r, d, cnt, p, fresh in paid:
        if fresh:
            spawn(deliver(
                d["_id"],
                lambda cid, r=r, p=p: bot.send_message(
                    cid,
                    f"🏅 <b>+{p:,} Points mile!</b> Pichhle hafte aap leaderboard me <b>#{r}</b> rahe 🎉\n"
                    "💰 Points aapke balance me add ho gaye.",
                ),
            ))
    await safe_log("🏅 <b>Weekly Leaderboard Paid</b>\n\n" + "\n".join(lines))


async def weekly_lb_loop() -> None:
    while True:
        try:
            await settle_weekly_once()
        except Exception:
            logger.exception("weekly_lb_loop")
        await asyncio.sleep(60)


# ======================================================================
#  ⚡ FREE CODE DROPS  (channel post edit nahi hoti — countdown/claims sirf Mini App me)
# ======================================================================
DEFAULT_DROP_LABEL = "Google Play Redeem Code"
MEDALS = ["🥇", "🥈", "🥉"]
drop_events: dict = {}


def mem_set(d: dict) -> None:
    """Active drop ki in-memory state (DB ke bina fast reject + /api/state ke liye)."""
    old = live_state["drop"]
    keep = old["users"] if old and old["no"] == d["_id"] else set()
    live_state["drop"] = {
        "no": d["_id"], "status": d["status"], "mode": d.get("mode", "fast"), "label": d.get("label"),
        "total": d["total"], "claimed": d.get("claimed_count", 0), "queued": 0,
        "go_live_at": d["go_live_at"], "live_at": d.get("live_at"), "window_ends": None,
        "lucky_closed": bool(d.get("lucky_closed")), "users": keep, "spins": int(d.get("spins") or 0),
    }
    live_state["v"] += 1


def mem_patch(**kw) -> None:
    ld = live_state["drop"]
    if ld:
        ld.update(kw)
        live_state["v"] += 1


def post_link(msg_id: int) -> str:
    """Channel post ka link (public username ho to wahi, warna private /c/ link)."""
    m = re.match(r"^https?://t\.me/([A-Za-z0-9_]{4,})/?$", TASK_CHANNEL_LINK)
    if m:
        return f"https://t.me/{m.group(1)}/{msg_id}"
    return f"https://t.me/c/{str(TASK_CHANNEL_ID)[4:]}/{msg_id}"


def parse_drop_time(text: str, now: Optional[datetime] = None) -> Optional[datetime]:
    """'10m', '2h', '9:30 PM', '21:30'  ->  UTC datetime (clock time IST maana jata hai)."""
    now = now or now_utc()
    s = (text or "").strip().lower().replace(".", ":")
    m = re.fullmatch(r"(\d{1,4})\s*(m|min|mins|minute|minutes)", s)
    if m:
        return now + timedelta(minutes=int(m.group(1)))
    m = re.fullmatch(r"(\d{1,3})\s*(h|hr|hrs|hour|hours)", s)
    if m:
        return now + timedelta(hours=int(m.group(1)))
    m = re.fullmatch(r"(\d{1,2})(?::(\d{2}))?\s*(am|pm)?", s)
    if m:
        hh, mm, ap = int(m.group(1)), int(m.group(2) or 0), m.group(3)
        if ap:
            if not 1 <= hh <= 12:
                return None
            hh = hh % 12 + (12 if ap == "pm" else 0)
        if hh > 23 or mm > 59:
            return None
        local_now = now.astimezone(IST)
        local = local_now.replace(hour=hh, minute=mm, second=0, microsecond=0)
        if local <= local_now + timedelta(seconds=30):
            local += timedelta(days=1)
        return local.astimezone(timezone.utc)
    return None


def fmt_countdown(sec: float) -> str:
    sec = max(int(sec), 0)
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def sec_text(ms: float) -> str:
    return f"{ms / 1000:.1f} sec"


def fmt_drop_time(dt: datetime) -> str:
    local = dt.astimezone(IST)
    same_day = local.date() == datetime.now(IST).date()
    return local.strftime("%I:%M %p") if same_day else local.strftime("%d %b, %I:%M %p")


def wall_lines(wall: list, limit: int = 30, links: bool = False) -> str:
    lines = []
    for w in wall[:limit]:
        r = w.get("rank", 0)
        tag = MEDALS[r - 1] if 1 <= r <= 3 else f"{r}."
        nm = mention(w["uid"], w.get("name")) if links else f"<b>{esc(disp_name(w.get('name'), 28))}</b>"
        lines.append(f"{tag} {nm} — {sec_text(w.get('ms', 0))}")
    return "\n".join(lines)


def render_teaser(drop: dict) -> str:
    lucky = drop.get("mode") == "lucky"
    if drop.get("pts_total"):
        return (
            f"💰 <b>FREE POINTS DROP</b> — {esc(drop['label'])}\n\n"
            f"🕘 Live: <b>{fmt_drop_time(drop['go_live_at'])}</b> IST\n"
            f"🏆 {drop_prize_text(drop)}\n"
            + (f"⏱ Timed Draw: JOIN within {LUCKY_WINDOW} sec, random winners\n" if lucky else "⚡ First to CLAIM wins\n")
            + need_line()
            + "\n📲 Claim in the <b>Mini App</b> 👇"
        )
    return (
        f"⚡ <b>FREE CODE DROP</b> — {esc(drop['label'])}\n\n"
        f"🕘 Live: <b>{fmt_drop_time(drop['go_live_at'])}</b> IST  ·  👥 {drop['total']} codes\n"
        + (f"⏱ Timed Draw: JOIN within {LUCKY_WINDOW} sec, random winners\n" if lucky else "")
        + need_line()
        + "\n📲 Claim in the <b>Telegram Mini App</b> 👇"
    )


def render_live(drop: dict) -> str:
    if drop.get("mode") == "lucky":
        return (
            f"⏱ <b>TIMED DRAW LIVE!</b> — {esc(drop['label'])}\n\n"
            f"⏱ <b>JOIN</b> within {LUCKY_WINDOW} sec · {drop['total']} random winners"
            + "\n📲 In the <b>Mini App</b> 👇"
        )
    return (
        f"🔥 <b>DROP LIVE!</b> — {esc(drop['label'])}\n\n"
        + (f"💰 {drop_prize_text(drop)} · first to claim 👇" if drop.get("pts_total") else f"📦 {drop['total']} codes · first to claim 👇")
        + "\n📲 Claim in the <b>Mini App</b>"
    )


def render_done(drop: dict, wall: list, reason: str) -> str:
    lucky = drop.get("mode") == "lucky"
    title = {
        "sold_out": "✅ <b>DROP COMPLETE</b> ✅",
        "lucky_done": "⏱ <b>TIMED DRAW COMPLETE</b> ⏱",
        "timeout": "⏰ <b>DROP ENDED</b> ⏰",
    }.get(reason, "🛑 <b>DROP ENDED</b> 🛑")
    extra = ""
    if reason == "sold_out" and wall:
        extra = f"\n⚡ All {'prizes' if drop.get('pts_total') else 'codes'} claimed in just <b>{sec_text(wall[-1].get('ms', 0))}</b>!"
    body = wall_lines(wall, links=True) if wall else "Nobody claimed 😔"
    return (
        f"{title}\n\n"
        f"🎁 <b>{esc(drop['label'])}</b>\n"
        + (f"💰 {drop_prize_text(drop)}\n" if drop.get("pts_total") else "")
        + f"📦 {'Winners' if lucky else 'Claimed'}: <b>{drop.get('claimed_count', 0)}/{drop['total']}</b>{extra}\n\n"
        f"🏁 <b>{'Timed Draw Winners' if lucky else 'Claim Wall'}</b>\n{body}\n\n"
        "🔔 Don't miss the next drop — keep channel notifications ON!"
    )


def teaser_kb(no: int) -> InlineKeyboardMarkup:
    return kb([btn("🚀 Open Mini App", url=app_drop_url())], *drop_video_row())


def live_kb(no: int, lucky: bool = False) -> InlineKeyboardMarkup:
    return kb([btn("⏱ JOIN in Mini App" if lucky else "🎁 CLAIM in Mini App", url=app_drop_url())], *drop_video_row())


def done_kb() -> InlineKeyboardMarkup:
    return kb([btn("🚀 Open Mini App", url=app_drop_url())], *drop_video_row())


# ---------------------------------------------------------------- channel helpers
async def pin_post(msg_id: int) -> None:
    try:
        await bot.pin_chat_message(chat_id=TASK_CHANNEL_ID, message_id=msg_id, disable_notification=True)
    except Exception as e:  # pin fail hone se drop nahi rukna chahiye
        logger.warning("Pin nahi hua (bot ko 'Pin messages' permission chahiye): %s", e)


async def unpin_post(msg_id: int) -> None:
    try:
        await bot.unpin_chat_message(chat_id=TASK_CHANNEL_ID, message_id=msg_id)
    except Exception as e:
        logger.warning("Unpin nahi hua: %s", e)


async def get_wall(no: int, limit: int = 50) -> list:
    cur = drop_claims.find({"drop": no, "rank": {"$ne": None}}).sort("rank", 1).limit(limit)
    return [d async for d in cur]


async def active_drop() -> Optional[dict]:
    return await drops.find_one({"status": {"$in": ["scheduled", "live"]}})


# ======================================================================
#  v34: 🎯 AAJ KA GOAL + 🎁 SUNDAY BADA DROP + 💰 BUDGET   (Asad: "mere paise kam jaayen, user pehle fayda pahunchaye")
#  • Har kaam (Daily Bonus, entry, task, video, game, ad…) = goal me +1 (aur user ka aaj ka kaam +1)
#  • Drop ke time tak goal pura nahi (ya hafte ka budget khatam) → drop khulta nahi, uske codes SUNDAY BADA DROP me
#  • Sunday shaam saare ruke codes ek saath ek bade drop me
#  • Drop claim sirf wahi kar sakta hai jisne aaj kam se kam GOAL_CLAIM_NEED kaam kiye
# ======================================================================
GOAL_TYPES = {"checkin", "ad", "video", "quest", "offer", "game_task", "game_lv", "gamer", "tn_challenge", "squad",
              "post_view", "level", "spin", "card"}      # sirf user ke apne kaam (creator/contest jaise apne-aap wale nahi)
# v35: drop roz khule (sirf 3 kaam ki shart). v101: ye comment pehle line ke beech me tha aur "target" + "rs" ko chhupa deta tha (KeyError 'target')
GOAL_DEF = {"on": os.getenv("GOAL_ON", "0").strip().lower() in ("1", "on", "yes", "true"),
            "target": int(os.getenv("GOAL_TARGET", "200")), "rs": int(os.getenv("GOAL_DROP_RS", "10")),
            "sunday_hour": int(os.getenv("SUNDAY_DROP_HOUR", "20")), "drop_hour": int(os.getenv("GOAL_DROP_HOUR", "20")), "claim_need": int(os.getenv("GOAL_CLAIM_NEED", "3")),
            "thanks_pts": int(os.getenv("GW_THANKS_PTS", "10")), "budget_pct": 40}


_GOAL_CACHE: dict = {"at": 0.0, "v": None}


async def goal_cfg(fresh: bool = False) -> dict:
    """Goal settings (30 sec memory cache — drop ke waqt har claim par DB na padhe)."""
    if not fresh and _GOAL_CACHE["v"] and time.monotonic() - _GOAL_CACHE["at"] < 30:
        return dict(_GOAL_CACHE["v"])
    doc = await config.find_one({"_id": "goal_cfg"}) or {}
    v = {k: doc.get(k, d) for k, d in GOAL_DEF.items()}
    _GOAL_CACHE.update(at=time.monotonic(), v=v)
    return dict(v)


def _h12(h) -> str:
    h = int(h) % 24
    return f"{h % 12 or 12}"


def goal_key(at: Optional[datetime] = None, hour: int = 20, near: bool = False) -> str:
    """Goal ka 'din' = raat ke drop (default 8 baje) se agle din ke drop tak. Key = us drop ki tareekh.
    near=True: drop ke time ke sabse paas wala drop (drop thoda late khule to bhi wahi din)."""
    t = (at or now_utc()).astimezone(IST)
    h = int(hour) % 24
    return ((t - timedelta(hours=h) + timedelta(hours=12)) if near else (t + timedelta(hours=24 - h))).date().isoformat()


async def goal_n(day: Optional[str] = None) -> int:
    d = await config.find_one({"_id": f"goal:{day or goal_key(hour=(await goal_cfg())['drop_hour'])}"}) or {}
    return int(d.get("n") or 0)


async def goal_bump(uid: Optional[int] = None, n: int = 1) -> None:
    """Ek kaam hua — community goal +1, user ka aaj ka kaam +1. Goal pehli baar pura hone par admin + channel ko khabar."""
    try:
        today = today_ist()                                   # user ke apne kaam = calendar din (claim ke liye)
        cfg = await goal_cfg()
        gk = goal_key(hour=cfg["drop_hour"])                   # sabka goal = raat 8 se raat 8
        doc = await config.find_one_and_update({"_id": f"goal:{gk}"}, {"$inc": {"n": n}}, upsert=True,
                                               return_document=ReturnDocument.AFTER)
        if uid:
            r = await users.update_one({"_id": uid, "dact.d": today}, {"$inc": {"dact.n": n}})
            if not r.modified_count:
                r = await users.update_one({"_id": uid, "dact.d": {"$ne": today}}, {"$set": {"dact": {"d": today, "n": n}}})
                if not r.modified_count:      # dusri request ne abhi-abhi aaj ka set kiya
                    await users.update_one({"_id": uid, "dact.d": today}, {"$inc": {"dact.n": n}})
        if cfg["on"] and int(doc.get("n") or 0) >= cfg["target"] and not doc.get("hit"):
            r = await config.update_one({"_id": f"goal:{gk}", "hit": {"$ne": True}}, {"$set": {"hit": True, "hit_at": now_utc()}})
            if r.modified_count:
                d = await active_drop()
                when = f" — Drop #{d['_id']} {esc(fmt_when(d.get('go_live_at')))} par khulega" if d and d.get("status") == "scheduled" else ""
                spawn(notify_admin(f"🎯 <b>Goal pura!</b> {cfg['target']} kaam ho gaye{when}.\n"
                                   + ("" if d else f"💡 {cfg['drop_hour']}:00 baje ka ₹{cfg['rs']} drop abhi set nahi — Admin Panel → ⚡ Free Code Drop se code daalo.")))
    except Exception:
        logger.exception("goal_bump")


async def _ref_goal(ref: int) -> None:
    try:
        cfg = await goal_cfg()
        await goal_bump(ref, n=max(1, int(cfg["claim_need"])))
    except Exception:
        logger.exception("ref goal")


def need_line() -> str:
    """Teaser me: claim ke liye kitne kaam (cache se, sync)."""
    c = _GOAL_CACHE["v"] or GOAL_DEF
    n = int(c.get("claim_need") or 0)
    return f"\n✅ To claim, finish today's <b>{n} tasks</b> first (Daily Bonus, View post, Wheel…) — see the Mini App" if n else ""


async def pre_drop_nudge(no: int, mins: int = 30) -> None:
    """Drop se ~30 min pehle: app par push + jinhone 🔔 lagaya aur kaam baaki hain unko DM."""
    try:
        cfg = await goal_cfg()
        need = int(cfg["claim_need"])
        if need <= 0:
            return
        app_push(f"⏰ Drop {mins} minute me!", f"Claim ke liye aaj ke {need} kaam pure karo — Daily Bonus, Post dekho, Wheel", "/?tab=drops")
        d = await drops.find_one({"_id": no}, {"reminders": 1}) or {}
        ids = list(d.get("reminders") or [])[:20000]
        if not ids:
            return
        today = today_ist()
        lack = [u["_id"] async for u in users.find({"_id": {"$in": ids}}, {"dact": 1})
                if not ((u.get("dact") or {}).get("d") == today and int((u.get("dact") or {}).get("n") or 0) >= need)]
        if lack:
            mk = kb([btn("📱 Kaam pure karo", url=app_drop_url()) if DROP_APP_ONLY else btn("📱 Kaam pure karo", web_app=WEBSITE_URL)])
            await run_broadcast(lack, lambda uid: bot.send_message(
                uid, f"⏰ <b>Drop #{no} {mins} minute me!</b>\n\nClaim ke liye aaj ke <b>{need} kaam</b> abhi pure karo:\n"
                     "🎁 Daily Bonus · 👀 Post dekho · 🎡 Wheel · 🎮 Game task\n👥 Ya 1 dost bulao = saare kaam pure",
                reply_markup=mk), allow_silent=True)
    except Exception:
        logger.exception("pre drop nudge")


async def user_today_work(uid: int) -> int:
    u = await users.find_one({"_id": uid}, {"dact": 1}) or {}
    a = u.get("dact") or {}
    return int(a.get("n") or 0) if a.get("d") == today_ist() else 0


async def week_spent_p() -> int:
    """Is hafte asli paisa kitna gaya: paid withdrawals + khule drops (₹ value)."""
    t0 = week_start_ist()
    paid = await sum_field(withdrawals, {"paid_at": {"$gte": t0}, "status": {"$in": ["paid", "confirmed"]}}, "amount_p")
    dr = 0
    async for d in drops.find({"live_at": {"$gte": t0}}, {"rs": 1, "pot_rs": 1, "kind": 1, "pts_total": 1}):
        if d.get("pts_total"):       # points drop: asli paisa withdraw ke waqt (upar 'paid' me) ginta hai
            continue
        dr += int(d.get("pot_rs") or d.get("rs") or GOAL_DEF["rs"]) * 100
    return int(paid) + dr


async def budget_info() -> dict:
    cfg = await goal_cfg()
    b = await config.find_one({"_id": "budget"}) or {}
    earn = int(b.get("earn_rs") or 0) if b.get("wk") == week_key() else 0
    cap = earn * cfg["budget_pct"]          # paise (earn_rs * 100 * pct/100)
    spent = await week_spent_p()
    return {"earn_rs": earn, "cap_p": cap, "spent_p": spent, "over": bool(earn) and spent >= cap, "pct": cfg["budget_pct"]}


async def sunday_pot() -> dict:
    rs_total, codes = 0, 0
    async for d in drops.find({"status": "held"}, {"rs": 1, "total": 1}):
        rs_total += int(d.get("rs") or 0)
        codes += await drop_codes.count_documents({"drop": d["_id"], "claimed_by": None})
    return {"rs": rs_total, "codes": codes}


async def _gw_thanks(ids: list, p: int, gref: str) -> None:
    n = 0
    for uid in ids:
        try:
            r = await wallet_apply(uid, p, "gw_thanks", ref=f"gwt:{gref}:{uid}", note="🎟 Giveaway entry ka shukriya", earned_delta=p)
            n += 1 if r.get("ok") else 0
        except Exception:
            pass
        if n % 50 == 0:
            await asyncio.sleep(0.2)
    await notify_admin(f"🎟 Tasalli inaam: {n} entry walon ko {pts(p)} diye (kul {pts(p * n)}).")


async def goal_state() -> dict:
    cfg = await goal_cfg()
    pot = await sunday_pot()
    ad = await autodrop_cfg()
    return {"on": bool(cfg["on"]), "target": cfg["target"], "n": await goal_n(),
            "rs": round(ad["slots"] * ad["pts"] / 100) if ad["on"] else cfg["rs"], "pot_rs": pot["rs"],
            "pot_codes": pot["codes"], "claim_need": cfg["claim_need"], "sunday_hour": cfg["sunday_hour"], "hour": cfg["drop_hour"]}


async def goal_hold(no: int, drop: dict) -> bool:
    """Drop khulne se theek pehle: goal pura? budget bacha? Nahi to drop ruk ke Sunday pot me. True = ruk gaya."""
    if drop.get("kind") == "sunday":
        return False
    cfg = await goal_cfg()
    if not cfg["on"]:
        return False
    n, bi = await goal_n(goal_key(hour=cfg["drop_hour"], near=True)), await budget_info()
    if n >= cfg["target"] and not bi["over"]:
        return False
    why = "budget" if (n >= cfg["target"] and bi["over"]) else "goal"
    await drops.update_one({"_id": no}, {"$set": {"status": "held", "held_at": now_utc(),
                                                  "rs": max(1, round(drop_value_p(drop) / 100)), "held_why": why}})
    mem_patch(status="held")
    if drop.get("teaser_msg_id"):
        await unpin_post(drop["teaser_msg_id"])
    pot = await sunday_pot()
    text = (_head("🎯", "Aaj ka Goal pura nahi hua", f"{n} / {cfg['target']} kaam")
            + f"⚡ Aaj ka drop ab <b>🎁 Sunday Bada Drop</b> me jud gaya\n"
            f"💰 Sunday pot: <b>₹{pot['rs']}</b> ({pot['codes']} codes) · Sunday raat {_h12(cfg['sunday_hour'])} baje\n\n"
            "👉 Kal sab milkar goal pura karo — Daily Bonus, Tasks, Entry, Games") if why == "goal" else (
            _head("🎁", "Aaj ka drop Sunday ko", "") + f"💰 Sunday pot: <b>₹{pot['rs']}</b> ({pot['codes']} codes) · Sunday raat {_h12(cfg['sunday_hour'])} baje")
    spawn(_send_post(TASK_CHANNEL_ID, "post_goal" if why == "goal" else "post_sunday", text,
                     kb([btn("📱 Mini App kholo", url=app_drop_url())], [btn("🤖 Bot kholo", url=BOT_LINK)])))
    await notify_admin(f"⏸ Drop #{no} <b>ruk gaya</b> — " + (f"goal {n}/{cfg['target']} pura nahi hua" if why == "goal" else
                       f"is hafte ka budget khatam ({rs(bi['spent_p'])} / {rs(bi['cap_p'])})")
                       + f".\nCodes safe hain → Sunday Bada Drop (pot ₹{pot['rs']}). Kal ke liye naya code mat kharido 🙂")
    return True


async def sunday_release_once(force: bool = False) -> str:
    cfg = await goal_cfg()
    now = datetime.now(IST)
    if not force and (now.weekday() != 6 or now.hour < int(cfg["sunday_hour"])):
        return "wait"
    wk = week_key()
    if not force and await config.find_one({"_id": f"sunday:{wk}"}):
        return "done"
    if await active_drop():          # Sunday ka 8 baje wala drop pehle chal/ruk jaye, uske baad bada drop
        return "busy"
    held = [d async for d in drops.find({"status": "held"}).sort("_id", 1)]
    if not held:
        return "empty"
    ids = [d["_id"] for d in held]
    codes = [c["code"] async for c in drop_codes.find({"drop": {"$in": ids}, "claimed_by": None})]
    pot_rs = sum(int(d.get("rs") or 0) for d in held)
    if not codes:
        await drops.update_many({"_id": {"$in": ids}}, {"$set": {"status": "merged", "merged_at": now_utc()}})
        return "nocodes"
    is_pts = all(code_pts(c) for c in codes)
    no = await create_drop(codes, now_utc() + timedelta(minutes=15),
                           f"🎁 Sunday Bada Drop — {len(codes)} {'winners' if is_pts else 'codes'} (₹{pot_rs})")
    if not no:
        return "failed"
    await drops.update_one({"_id": no}, {"$set": {"kind": "sunday", "pot_rs": pot_rs}})
    await drops.update_many({"_id": {"$in": ids}}, {"$set": {"status": "merged", "merged_into": no, "merged_at": now_utc()}})
    await drop_codes.delete_many({"drop": {"$in": ids}, "claimed_by": None})
    await config.update_one({"_id": f"sunday:{wk}"}, {"$set": {"at": now_utc(), "drop": no}}, upsert=True)
    await notify_admin(f"🎁 <b>Sunday Bada Drop #{no}</b> 15 minute me khulega — {len(codes)} codes (₹{pot_rs}).")
    return f"drop:{no}"


AUTODROP_DEF = {"on": os.getenv("AUTODROP", "1").strip().lower() not in ("0", "off", "no", "false"),
                "slots": int(os.getenv("AUTODROP_SLOTS", "5")), "pts": int(os.getenv("AUTODROP_PTS", "200")),
                "lead_min": 120, "mode": "fast"}


async def autodrop_cfg() -> dict:
    doc = await config.find_one({"_id": "autodrop"}) or {}
    c = {k: doc.get(k, v) for k, v in AUTODROP_DEF.items()}
    c["hour"] = int(doc.get("hour", (await goal_cfg())["drop_hour"]))
    return c


async def autodrop_once(force: bool = False) -> str:
    """Roz raat 8 baje (drop_hour) ka POINTS drop khud lagao — admin ko code nahi banana. 2 ghante pehle teaser."""
    c = await autodrop_cfg()
    if not c["on"] and not force:
        return "off"
    now = datetime.now(IST)
    at = now.replace(hour=int(c["hour"]) % 24, minute=0, second=0, microsecond=0)
    if force and now >= at - timedelta(minutes=2):
        at = now + timedelta(minutes=10)
    elif now >= at - timedelta(minutes=2):
        return "late"
    if not force and (at - now).total_seconds() > int(c["lead_min"]) * 60:
        return "early"
    day = at.date().isoformat()
    if await active_drop():           # admin ne khud drop lagaya hai — aaj auto nahi
        if not force:
            await config.update_one({"_id": f"autodrop:{day}"}, {"$setOnInsert": {"at": now_utc(), "skip": "busy"}}, upsert=True)
        return "busy"
    if not force:
        try:
            await config.insert_one({"_id": f"autodrop:{day}", "at": now_utc()})
        except DuplicateKeyError:
            return "done"
    no = await create_drop(pts_codes(c["slots"], c["pts"]), at.astimezone(timezone.utc),
                           "Roz ka Points Drop", mode=c.get("mode") or "fast")
    if not no:
        await notify_admin("❌ Roz ka auto drop nahi lag paya — channel post fail. Bot channel me admin hai?")
        return "failed"
    await config.update_one({"_id": f"autodrop:{day}"}, {"$set": {"drop": no}}, upsert=True)
    await notify_admin(f"💰 Roz ka Points Drop #{no} laga diya — {fmt_ist(at.astimezone(timezone.utc))}, "
                       f"{int(c['slots'])} winners × {pts(int(c['pts']))}. Koi code nahi chahiye ✅")
    return f"drop:{no}"


async def autodrop_loop() -> None:
    await asyncio.sleep(60)
    while True:
        try:
            await autodrop_once()
        except Exception:
            logger.exception("autodrop")
        await asyncio.sleep(120)


async def sunday_watch_loop() -> None:
    await asyncio.sleep(90)
    while True:
        try:
            await sunday_release_once()
        except Exception:
            logger.exception("sunday release")
        await asyncio.sleep(300)


async def post_goal():
    g = await goal_state()
    if not g["on"]:
        return None
    bar = "▰" * min(10, int(10 * g["n"] / max(1, g["target"]))) + "▱" * max(0, 10 - int(10 * g["n"] / max(1, g["target"])))
    late = datetime.now(IST).hour >= int(g["hour"])
    text = (_head("🎯", "Today's Goal", f"Finish it together → {'tomorrow' if late else 'tonight'}'s {_h12(g['hour'])} {'PM' if int(g['hour']) >= 12 else 'AM'} drop unlocks")
            + f"{bar}  <b>{g['n']} / {g['target']}</b> tasks\n"
            + (f"⚡ Prize: <b>{ad['slots']} × {pts(ad['pts'])}</b> (points drop)\n" if (ad := await autodrop_cfg())["on"]
               else f"⚡ Prize: ₹{g['rs']} Google Play code (drop)\n")
            + (f"🎁 Sunday pot now: <b>{pts(g['pot_rs'] * 100)}</b> (₹{g['pot_rs']})\n" if g["pot_rs"] else "")
            + "\n👉 Daily Bonus · Tasks · Entry · Games — each counts +1")
    return text, kb([btn("📱 Open Mini App", url=app_drop_url())], [btn("🤖 Open bot", url=BOT_LINK)])


async def post_sunday():
    g = await goal_state()
    if not g["pot_rs"]:
        return None
    text = (_head("🎁", "Sunday Big Drop", f"After Sunday's {_h12(g['sunday_hour'])} {'PM' if int(g['sunday_hour']) >= 12 else 'AM'} drop")
            + f"💰 Pot now: <b>{pts(g['pot_rs'] * 100)}</b> (₹{g['pot_rs']} · {g['pot_codes']} prizes)\n"
            "Every day the goal isn't met, that day's drop is added here.\n\n"
            f"👉 To claim, do at least {g['claim_need']} tasks that day")
    return text, kb([btn("📱 Open Mini App", url=app_drop_url())], [btn("🤖 Open bot", url=BOT_LINK)])




AUTOPOST_TOPICS += [post_goal, post_sunday]      # v34 (yahan, kyunki ye upar ki list ke baad bane hain)
# ---------------------------------------------------------------- create / run / finish
# ---------------------------------------------------------------- 💰 v35: POINTS DROP — redeem code nahi, inaam seedha wallet me
_PTS_CODE = re.compile(r"^PTS(\d{1,7})#[0-9a-f]+$")


def code_pts(code) -> int:
    """'PTS200#ab12cd' jaisa nakli code = 200 points ka inaam (asli redeem code nahi)."""
    m = _PTS_CODE.match(str(code or ""))
    return int(m.group(1)) if m else 0


def pts_codes(slots: int, p: int) -> list:
    return [f"PTS{int(p)}#{secrets.token_hex(5)}" for _ in range(max(0, int(slots)))]


_PTS_DROP_RE = re.compile(r"^\s*(\d{1,4})\s*[x×*]\s*(\d{1,6})\s*(?:p|pts|points?)?\s*$", re.I)


def drop_value_p(d: dict) -> int:
    """Drop ki kul keemat (paise = points): points drop ka asli total, warna config ka ₹."""
    if d.get("pts_total"):
        return int(d["pts_total"])
    return int(d.get("rs") or GOAL_DEF["rs"]) * 100


def drop_prize_text(d: dict) -> str:
    if d.get("pts_total"):
        per = int(d.get("pts") or 0)
        return (f"{d.get('total', 0)} winners × {pts(per)} ({rs(per)})" if per else f"kul {pts(int(d['pts_total']))}") + " — seedha wallet me"
    return f"{d.get('total', 0)} redeem codes"


async def drop_award(uid: int, no: int, code: str) -> int:
    """Points drop jeeta: points wallet me (ek drop me ek user ko ek hi baar — ref se pakka)."""
    p = code_pts(code)
    if p > 0:
        try:
            await wallet_apply(uid, p, "drop_win", ref=f"dw:{no}:{uid}", note=f"⚡ Drop #{no} jeeta", earned_delta=p)
        except Exception:
            logger.exception("drop award")
    return p


async def create_drop(codes: list, go_live_at: datetime, label: str, mode: str = "fast", spins: int = 0) -> Optional[int]:
    ctr = await config.find_one_and_update(
        {"_id": "drop_counter"}, {"$inc": {"n": 1}}, upsert=True, return_document=ReturnDocument.AFTER
    )
    no = int(ctr["n"])
    drop = {
        "_id": no, "status": "scheduled", "mode": mode, "label": label, "total": len(codes), "claimed_count": 0,
        "go_live_at": go_live_at, "created_at": now_utc(), "reminders": [], "reminded": False,
        "teaser_msg_id": None, "live_msg_id": None, "spins": int(spins),
    }
    pv = [code_pts(c) for c in codes]
    if pv and all(pv):          # 💰 points drop (koi asli code nahi)
        drop.update(pts_total=sum(pv), pts=(pv[0] if len(set(pv)) == 1 else 0), kind_pts=True)
    await drops.insert_one(drop)
    for c in codes:
        await drop_codes.insert_one({"drop": no, "code": c, "claimed_by": None})

    status, msg = await deliver_result(
        TASK_CHANNEL_ID,
        lambda cid: bot.send_message(cid, render_teaser(drop), reply_markup=teaser_kb(no)),
    )
    if status != OK:  # channel post nahi gayi -> sab rollback
        await drops.delete_one({"_id": no})
        await drop_codes.delete_many({"drop": no})
        return None
    await drops.update_one({"_id": no}, {"$set": {"teaser_msg_id": msg.message_id}})
    drop["teaser_msg_id"] = msg.message_id
    mem_set(drop)
    await pin_post(msg.message_id)
    start_drop_runner(no)
    return no


def start_drop_runner(no: int) -> None:
    if no in drop_tasks and not drop_tasks[no].done():
        return
    drop_events[no] = asyncio.Event()
    task = asyncio.create_task(run_drop(no))
    drop_tasks[no] = task

    def _done(_t, n=no):
        drop_tasks.pop(n, None)
        drop_events.pop(n, None)

    task.add_done_callback(_done)


async def resume_drops() -> None:
    """Restart ke baad scheduled/live drops dobara chalu."""
    async for d in drops.find({"status": {"$in": ["scheduled", "live"]}}):
        logger.info("Resuming drop #%s (%s)", d["_id"], d["status"])
        mem_set(d)
        start_drop_runner(d["_id"])


async def run_drop(no: int) -> None:
    try:
        await _run_drop(no)
    except Exception:
        logger.exception("drop %s runner crashed", no)
        await notify_admin(f"❌ Drop #{no} runner me error aaya. Logs check karein.")


async def dm_subscribers(no: int, text: str, markup: Optional[InlineKeyboardMarkup]) -> None:
    d = await drops.find_one({"_id": no})
    ids = list((d or {}).get("reminders", []))
    if ids:
        await run_broadcast(ids, lambda uid: bot.send_message(uid, text, reply_markup=markup), allow_silent=True)


async def go_live(no: int, drop: dict) -> bool:
    now = now_utc()
    lucky = drop.get("mode") == "lucky"
    await drops.update_one({"_id": no}, {"$set": {"status": "live", "live_at": now}})
    mem_patch(status="live", live_at=now, window_ends=now + timedelta(seconds=LUCKY_WINDOW + APP_HEADSTART_SEC))
    app_push(f"🔥 Drop #{no} LIVE!", f"{drop.get('label') or 'Redeem code'} — abhi claim karo!", "/?tab=drops")
    if APP_HEADSTART_SEC > 0:      # app users ko pehle mauka, Telegram post baad me
        await asyncio.sleep(APP_HEADSTART_SEC)
    status, msg = await deliver_result(
        TASK_CHANNEL_ID,
        lambda cid: bot.send_message(cid, render_live(drop), reply_markup=live_kb(no, lucky)),
    )
    if status != OK and DROP_APP_ONLY:
        # drop app me claim hota hai — channel post sirf khabar thi. Drop chalta rahe, admin ko batao.
        await notify_admin(
            f"⚠️ Drop #{no} app me LIVE hai, par channel post nahi gayi.\n"
            "Bot ko channel me admin banayein (Post messages ki permission ke saath)."
        )
        return True
    if status != OK:
        await drops.update_one({"_id": no}, {"$set": {"status": "cancelled"}})
        mem_patch(status="cancelled")
        await notify_admin(
            f"❌ Drop #{no}: live post channel par nahi ja payi (bot ko channel me admin banayein).\n"
            "Drop cancel ho gaya — codes DB me safe hain."
        )
        return False
    live_at = now_utc()  # claim timing post jaane ke baad se
    await drops.update_one({"_id": no}, {"$set": {"live_msg_id": msg.message_id, "live_at": live_at}})
    mem_patch(live_at=live_at, window_ends=live_at + timedelta(seconds=LUCKY_WINDOW))
    if drop.get("teaser_msg_id"):
        await unpin_post(drop["teaser_msg_id"])
    await pin_post(msg.message_id)
    spawn(
        dm_subscribers(
            no,
            f"🔥 <b>DROP #{no} LIVE HO GAYA!</b>\n\nAbhi {'JOIN' if lucky else 'CLAIM'} karo!",
            kb([btn("🎁 App me kholo", url=app_drop_url()) if DROP_APP_ONLY else btn("🎁 App me kholo", web_app=WEBSITE_URL)],
               [btn("📢 Channel Post", url=post_link(msg.message_id))]),
        )
    )
    return True


async def _run_drop(no: int) -> None:
    drop = await drops.find_one({"_id": no})
    if not drop:
        return
    ev = drop_events.setdefault(no, asyncio.Event())

    # ---- phase 1: wait (koi DB polling nahi; admin cancel event se)
    if drop["status"] == "scheduled":
        reminded = bool(drop.get("reminded"))
        nudged = bool(drop.get("nudged"))
        while True:
            remaining = (drop["go_live_at"] - now_utc()).total_seconds()
            if remaining <= 0:
                break
            if 300 < remaining <= 1800 and not nudged and drop.get("kind") != "sunday":
                nudged = True
                await drops.update_one({"_id": no}, {"$set": {"nudged": True}})
                spawn(pre_drop_nudge(no, max(5, int(remaining // 60))))
            if remaining <= 60 and not reminded:
                reminded = True
                await drops.update_one({"_id": no}, {"$set": {"reminded": True}})
                tl = post_link(drop["teaser_msg_id"]) if drop.get("teaser_msg_id") else TASK_CHANNEL_LINK
                spawn(
                    dm_subscribers(
                        no,
                        f"⏰ <b>Drop #{no} sirf 1 minute me live hoga!</b>\n\n"
                        + ("📲 App kholkar Drops par ready raho — jo pehle CLAIM kare usko points seedha wallet me!" if drop.get("pts_total")
                           else "📲 Abhi Google Play Store ka <b>Redeem screen</b> kholkar ready ho jao!"),
                        kb([btn("📱 App kholo", url=app_drop_url()) if DROP_APP_ONLY else btn("📱 App kholo", web_app=WEBSITE_URL)],
                           [btn("📢 Channel Post", url=tl)]),
                    )
                )
            wait = min(remaining, 30.0 if remaining > 70 else 1.0)
            try:
                await asyncio.wait_for(ev.wait(), timeout=max(wait, 0.02))
                return  # cancel hua
            except asyncio.TimeoutError:
                pass
        cur = await drops.find_one({"_id": no})
        if not cur or cur["status"] != "scheduled":
            return
        if await goal_hold(no, cur):      # v34: goal / budget nahi → Sunday Bada Drop
            return
        if not await go_live(no, cur):
            return

    # ---- phase 2: live
    d = await drops.find_one({"_id": no})
    if not d or d["status"] != "live":
        return
    if d.get("mode") == "lucky":
        end = d["live_at"] + timedelta(seconds=LUCKY_WINDOW)
        try:
            await asyncio.wait_for(ev.wait(), timeout=max((end - now_utc()).total_seconds(), 0.02))
            return
        except asyncio.TimeoutError:
            pass
        mem_patch(lucky_closed=True)
        await drops.update_one({"_id": no}, {"$set": {"lucky_closed": True}})
        await asyncio.sleep(0.8)  # in-flight joins settle
        await resolve_lucky(no)
        await finish_drop(no, "lucky_done")
        return
    while True:
        try:
            await asyncio.wait_for(ev.wait(), timeout=0.25)
            return
        except asyncio.TimeoutError:
            pass
        ls = live_state["drop"]
        if not ls or ls["no"] != no or ls["status"] != "live":
            return
        if ls["claimed"] >= ls["total"]:
            await finish_drop(no, "sold_out")
            return
        if ls.get("live_at") and (now_utc() - ls["live_at"]).total_seconds() > DROP_TIMEOUT_MIN * 60:
            await finish_drop(no, "timeout")
            return


async def resolve_lucky(no: int) -> None:
    d = await drops.find_one({"_id": no})
    docs = [c async for c in drop_claims.find({"drop": no, "lucky": True})]
    n = min(d["total"], len(docs))
    picks = random.SystemRandom().sample(docs, n) if n else []
    picks.sort(key=lambda c: c.get("ms", 0))
    won = 0
    for rank, c in enumerate(picks, 1):
        code_doc = await drop_codes.find_one_and_update(
            {"drop": no, "claimed_by": None}, {"$set": {"claimed_by": c["uid"], "claimed_at": now_utc()}}
        )
        if not code_doc:
            break
        won += 1
        await drop_claims.update_one({"_id": c["_id"]}, {"$set": {"rank": rank, "code": code_doc["code"]}})
        await drop_award(c["uid"], no, code_doc["code"])
        spawn(after_claim(c["uid"], c.get("name"), no, rank, c.get("ms", 0), code_doc["code"], lucky=True))
        site_invalidate(c["uid"])
    await drop_claims.update_many({"drop": no, "lucky": True, "rank": None}, {"$set": {"lost": True}})
    await drops.update_one({"_id": no}, {"$set": {"claimed_count": won, "lucky_entries": len(docs)}})
    mem_patch(claimed=won)


async def finish_drop(no: int, reason: str) -> None:
    d = await drops.find_one_and_update(
        {"_id": no, "status": "live"},
        {"$set": {"status": "ended", "ended_at": now_utc(), "end_reason": reason}},
        return_document=ReturnDocument.AFTER,
    )
    if not d:
        return
    mem_patch(status="ended")
    ev = drop_events.get(no)
    if ev:
        ev.set()
    await asyncio.sleep(1.0)  # in-flight claims settle ho jayein
    d = await drops.find_one({"_id": no}) or d
    wall = await get_wall(no)
    left = [c["code"] async for c in drop_codes.find({"drop": no, "claimed_by": None})]

    # channel par EK nayi final post (edit nahi) + live post unpin
    await deliver(
        TASK_CHANNEL_ID,
        lambda cid: bot.send_message(cid, render_done(d, wall, reason), reply_markup=done_kb()),
    )
    if d.get("live_msg_id"):
        await unpin_post(d["live_msg_id"])

    reason_txt = {"sold_out": "sab codes claim ho gaye ✅", "lucky_done": "timed draw complete ⏱",
                  "timeout": "time khatam ⏰"}.get(reason, "admin ne end kiya 🛑")
    lines = "\n".join(
        f"{w['rank']}. {mention(w['uid'], w.get('name'))} (<code>{w['uid']}</code>) — {sec_text(w.get('ms', 0))}"
        for w in wall[:15]
    ) or "— koi claim nahi"
    more = f"\n… aur {len(wall) - 15}" if len(wall) > 15 else ""
    left_txt = ""
    if left:
        shown = "\n".join(f"<code>{esc(c)}</code>" for c in left[:20])
        left_txt = f"\n\n🔓 <b>Bache hue codes</b> ({len(left)}) — dobara use kar sakte ho:\n{shown}"
    await notify_admin(
        f"🏁 <b>Drop #{no} khatam</b> — {reason_txt}\n\n"
        f"📦 {'Winners' if d.get('mode') == 'lucky' else 'Claimed'}: <b>{d.get('claimed_count', 0)}/{d['total']}</b>"
        + (f" (joined: {d.get('lucky_entries', 0)})" if d.get("mode") == "lucky" else "")
        + f"\n\n<b>List</b>\n{lines}{more}{left_txt}",
        admin_back_kb(),
    )
    await safe_log(f"⚡ <b>Drop #{no} Ended</b> — {d.get('claimed_count', 0)}/{d['total']} ({reason})")


async def cancel_drop(no: int) -> str:
    d = await drops.find_one({"_id": no})
    if not d:
        return "Drop nahi mila."
    if d["status"] == "scheduled":
        res = await drops.find_one_and_update(
            {"_id": no, "status": "scheduled"}, {"$set": {"status": "cancelled", "ended_at": now_utc()}}
        )
        if not res:
            return "Drop pehle hi badal chuka hai."
        mem_patch(status="cancelled")
        ev = drop_events.get(no)
        if ev:
            ev.set()
        if d.get("teaser_msg_id"):
            await unpin_post(d["teaser_msg_id"])
            await deliver(
                TASK_CHANNEL_ID,
                lambda cid: bot.send_message(cid, "❌ <b>Pehle announce kiya gaya drop cancel ho gaya.</b>\n\nAgle drop ke liye bane rahein 🔔", reply_markup=done_kb()),
            )
        return f"✅ Drop #{no} cancel ho gaya. Codes DB me safe hain (naya drop banakar use kar sakte ho)."
    if d["status"] == "live":
        await finish_drop(no, "admin")
        return f"✅ Drop #{no} end kar diya. Report neeche aayegi."
    return "Ye drop pehle hi khatam ho chuka hai."


# ---------------------------------------------------------------- claim / remind (bot + Mini App)
async def drop_gap_left(uid: int) -> Optional[dict]:
    """v105: user ne pichhle DROP_GAP_DAYS din me koi drop jeeta (code ya points)? To {won_day, next_day} (IST, YYYY-MM-DD), warna None."""
    if DROP_GAP_DAYS <= 0:
        return None
    today = datetime.now(IST).date()
    since = datetime.combine(today - timedelta(days=DROP_GAP_DAYS), datetime.min.time(), IST).astimezone(timezone.utc)
    prev = await drop_claims.find_one({"uid": uid, "at": {"$gte": since},
                                       "$or": [{"code": {"$nin": [None, ""]}}, {"pts": {"$gt": 0}}]},
                                      {"at": 1}, sort=[("at", -1)])
    if not prev or not prev.get("at"):
        return None
    at = prev["at"] if prev["at"].tzinfo else prev["at"].replace(tzinfo=timezone.utc)
    won = at.astimezone(IST).date()
    nxt = won + timedelta(days=DROP_GAP_DAYS + 1)
    if today >= nxt:
        return None
    return {"won_day": won.isoformat(), "next_day": nxt.isoformat()}


async def claim_drop_core(uid: int, no: int) -> dict:
    ls = live_state["drop"]
    mode = "fast"
    dsp = 0
    if ls and ls["no"] == no:  # fast path: DB ke bina reject
        st = ls["status"]
        if st == "scheduled":
            return {"status": "not_live"}
        if st != "live":
            return {"status": "ended"}
        mode = ls["mode"]
        if mode == "lucky" and ls["lucky_closed"]:
            return {"status": "late"}
        if mode != "lucky" and ls["claimed"] >= ls["total"]:
            return {"status": "sold_out"}
        live_at = ls.get("live_at") or now_utc()
        dsp = int(ls.get("spins") or 0)
    else:
        drop = await drops.find_one({"_id": no})
        if not drop:
            return {"status": "not_found"}
        if drop["status"] == "scheduled":
            return {"status": "not_live"}
        if drop["status"] != "live":
            return {"status": "ended"}
        mode = drop.get("mode", "fast")
        live_at = drop.get("live_at") or now_utc()
        dsp = int(drop.get("spins") or 0)
        if mode == "lucky" and drop.get("lucky_closed"):
            return {"status": "late"}

    u = await get_user_cached(uid)
    if not u or not u.get("verified"):
        return {"status": "unverified"}
    if u.get("banned"):
        return {"status": "banned"}
    gcfg = await goal_cfg()      # v34: pehle aaj ke kaam (user ne fayda pahunchaya) — tabhi code
    need = int(gcfg["claim_need"])      # goal band ho tab bhi: claim se pehle aaj ke kaam (0 = shart band)
    if need > 0:
        da = u.get("dact") or {}
        have = int(da.get("n") or 0) if da.get("d") == today_ist() else 0
        if have < need:
            have = await user_today_work(uid)          # cache purana ho sakta hai — DB se dobara
        if have < need and not await drop_claims.find_one({"_id": f"{no}:{uid}"}, {"_id": 1}):
            return {"status": "need_work", "need": need, "have": have}

    if DROP_GAP_DAYS > 0 and not await drop_claims.find_one({"_id": f"{no}:{uid}"}, {"_id": 1}):
        g = await drop_gap_left(uid)
        if g:                            # v105: jeetne ke baad 2 din ka gap — us din aur agle 2 din dusron ka mauka
            return {"status": "gap", "days": DROP_GAP_DAYS, "next_day": g["next_day"], "won_day": g["won_day"]}
    if DROP_GAP > 0 and isinstance(no, int) and no > 1 and not await drop_claims.find_one({"_id": f"{no}:{uid}"}, {"_id": 1}):
        prev = await drop_claims.find_one({"uid": uid, "drop": {"$gte": no - DROP_GAP, "$lt": no},
                                           "$or": [{"code": {"$nin": [None, ""]}}, {"pts": {"$gt": 0}}]}, {"drop": 1}, sort=[("drop", -1)])
        if prev:                         # v86: jeetne wala agle 3 drop me nahi — dusron ko mauka
            nxt = int(prev["drop"]) + DROP_GAP + 1
            return {"status": "gap", "next": nxt, "gap": DROP_GAP, "left": max(1, nxt - no)}
    now = now_utc()
    ms = max(int((now - live_at).total_seconds() * 1000), 1)
    claim_id = f"{no}:{uid}"
    doc = {"_id": claim_id, "drop": no, "uid": uid, "name": u.get("name"), "username": u.get("username"),
           "rank": None, "ms": ms, "at": now}
    if mode == "lucky":
        doc["lucky"] = True
    try:
        await drop_claims.insert_one(doc)
    except DuplicateKeyError:
        prev = await drop_claims.find_one({"_id": claim_id}) or {}
        if prev.get("lucky") and prev.get("rank") is None:
            return {"status": "queued", "dup": True}
        pp0 = code_pts(prev.get("code"))
        return {"status": "duplicate", "rank": prev.get("rank"), "ms": prev.get("ms", 0),
                "code": None if pp0 else prev.get("code"), "pts": pp0}

    if dsp > 0:  # admin ne drop par spin set ki hai (participant ko)
        spawn(grant_spins(uid, dsp, f"drop:{no}:{uid}", "drop"))
    if mode == "lucky":
        if ls and ls["no"] == no:
            ls["queued"] += 1
            live_state["v"] += 1
        site_invalidate(uid)
        return {"status": "queued", "spins": dsp}

    # atomic: ek code ek hi user ko
    code_doc = await drop_codes.find_one_and_update(
        {"drop": no, "claimed_by": None}, {"$set": {"claimed_by": uid, "claimed_at": now}}
    )
    if not code_doc:
        await drop_claims.delete_one({"_id": claim_id})
        mem_patch(claimed=ls["total"] if ls and ls["no"] == no else 0)
        return {"status": "sold_out"}

    d = await drops.find_one_and_update({"_id": no}, {"$inc": {"claimed_count": 1}}, return_document=ReturnDocument.AFTER)
    rank = int(d["claimed_count"])
    code = code_doc["code"]
    pp = code_pts(code)
    await drop_claims.update_one({"_id": claim_id}, {"$set": {"rank": rank, "code": code, **({"pts": pp} if pp else {})}})
    if pp:
        await drop_award(uid, no, code)
    if ls and ls["no"] == no:
        ls["claimed"] = max(ls["claimed"], rank)
        ls["users"].add(uid)
        live_state["v"] += 1
    site_invalidate(uid)
    spawn(after_claim(uid, u.get("name"), no, rank, ms, code))
    return {"status": "ok", "rank": rank, "ms": ms, "code": None if pp else code, "pts": pp, "spins": dsp}


async def after_claim(uid: int, name: Optional[str], no: int, rank: int, ms: int, code: str, lucky: bool = False) -> None:
    pp = code_pts(code)
    if pp:
        await deliver(uid, lambda cid: bot.send_message(
            cid,
            f"🎉 <b>Drop #{no} — {'Timed Draw me aapka naam aaya' if lucky else 'aap jeet gaye'}!</b>\n\n"
            f"🏅 Rank: <b>#{rank}</b>   ⚡ {sec_text(ms)}\n\n"
            f"💰 <b>+{pts(pp)}</b> ({rs(pp)}) aapke wallet me aa gaye.\n"
            "Wallet ₹50 hote hi Withdraw kar sakte ho 👇",
            reply_markup=kb([btn("📱 Wallet dekho", web_app=WEBSITE_URL)])))
        await safe_log(f"⚡ <b>Drop #{no} Winner</b>\n\n{mention(uid, name)}  (<code>{uid}</code>)\n"
                       f"🏅 Rank #{rank}  ⚡ {sec_text(ms)}\n💰 +{pts(pp)} wallet me")
        return
    await deliver(
        uid,
        lambda cid: bot.send_message(
            cid,
            f"🎉 <b>Drop #{no} — {'Timed Draw me aapka naam aaya' if lucky else 'code claim ho gaya'}!</b>\n\n"
            f"🏅 Rank: <b>#{rank}</b>   ⚡ {sec_text(ms)}\n\n"
            f"🎁 Aapka Redeem Code:\n<code>{esc(code)}</code>\n\n"
            "👆 Tap karke copy karein aur <b>turant Google Play Store me redeem</b> karein!",
            reply_markup=kb([btn("📱 Open App", web_app=WEBSITE_URL)], *drop_video_row()),
        ),
    )
    await safe_log(
        f"⚡ <b>Drop #{no} Winner</b>\n\n{mention(uid, name)}  (<code>{uid}</code>)\n"
        f"🏅 Rank #{rank}  ⚡ {sec_text(ms)}\n🎁 Code: <code>{esc(code)}</code>"
    )


async def remind_core(uid: int, no: int) -> dict:
    if not await users.find_one({"_id": uid}, {"_id": 1}):
        return {"status": "unregistered"}
    d = await drops.find_one({"_id": no})
    if not d or d["status"] != "scheduled":
        return {"status": "closed"}
    res = await drops.update_one({"_id": no}, {"$addToSet": {"reminders": uid}})
    site_invalidate(uid)
    return {"status": "ok" if res.modified_count else "already"}


@router.callback_query(F.data.startswith("drop:"))
async def cb_drop(cb: CallbackQuery):
    try:
        _, action, no_s = cb.data.split(":")
        no = int(no_s)
    except ValueError:
        await cb.answer()
        return
    uid = cb.from_user.id
    start_url = f"https://t.me/{BOT_USERNAME}?start=drop"
    try:
        if action == "claim":       # v11: claim Mini App me hota hai (channel post ka button Mini App kholta hai)
            await cb.answer("📲 Drop Telegram Mini App me claim hota hai — channel post ke 'Mini App me CLAIM karo' button se kholo.", show_alert=True)
            return
        if action == "claim":
            r = await claim_drop_core(uid, no)
            st = r["status"]
            if st == "ok":
                await cb.answer(
                    f"🎉 Mubarak! Rank #{r['rank']} ({r['ms'] / 1000:.1f}s)\n\n🎁 Code: {r['code']}\n\n(DM me bhi bheja gaya)",
                    show_alert=True,
                )
            elif st == "queued":
                await cb.answer(f"✅ Entry mil gayi! {LUCKY_WINDOW} sec baad random winners chune jayenge — winner ko DM aayega ⏱", show_alert=True)
            elif st == "duplicate":
                extra = f"\n\n🎁 Code: {r['code']}" if r.get("code") else ""
                await cb.answer("✅ Aap pehle hi claim kar chuke ho!" + extra, show_alert=True)
            elif st == "unverified":
                await cb.answer("Pehle bot start karke Verify karein", url=start_url)
            elif st == "banned":
                await cb.answer("🚫 Aapka account restricted hai.", show_alert=True)
            elif st == "sold_out":
                await cb.answer("😔 Saare codes claim ho chuke hain!", show_alert=True)
            elif st == "late":
                await cb.answer("⏳ Timed Draw ka time band ho chuka hai.", show_alert=True)
            elif st == "not_live":
                await cb.answer("⏳ Drop abhi live nahi hua — thoda ruko!", show_alert=True)
            elif st == "need_work":
                await cb.answer(f"⏳ Pehle aaj ke {r.get('need', 2)} kaam karo (Daily Bonus, Task, Video, Entry…) — abhi {r.get('have', 0)} hue.", show_alert=True)
            elif st == "gap" and r.get("next_day"):
                await cb.answer(f"🙏 Aapne {r.get('won_day')} ko drop jeeta — " + ("kal ka din" if r.get('days', 1) == 1 else f"{r.get('days')} din") + " dusron ka mauka. "
                                f"{r.get('next_day')} se phir claim kar sakte ho.", show_alert=True)
            elif st == "gap":
                await cb.answer(f"🙏 Aapne haal hi me drop jeeta hai — agle {r.get('gap', 3)} drop dusron ke liye. "
                                f"Aap Drop #{r.get('next')} se phir le sakte ho ({r.get('left', 1)} drop baad).", show_alert=True)
            else:
                await cb.answer("❌ Ye drop khatam ho chuka hai.", show_alert=True)
        elif action == "remind":
            r = await remind_core(uid, no)
            st = r["status"]
            if st == "ok":
                await cb.answer("🔔 Reminder set! Drop se pehle aapko DM aayega.", show_alert=True)
            elif st == "already":
                await cb.answer("✅ Reminder pehle se ON hai.", show_alert=True)
            elif st == "unregistered":
                await cb.answer("Pehle bot start karein", url=start_url)
            else:
                await cb.answer("Ye drop ab scheduled nahi hai.", show_alert=True)
        else:
            await cb.answer()
    except TelegramAPIError as e:
        logger.warning("drop callback answer fail: %s", e)


# ---------------------------------------------------------------- admin UI helpers
async def render_drop_menu(cb: CallbackQuery) -> None:
    d = await active_drop()
    if d:
        mode = "⏱ Timed Draw" if d.get("mode") == "lucky" else "⚡ Fast"
        if d["status"] == "scheduled":
            rem = (d["go_live_at"] - now_utc()).total_seconds()
            info = f"🟡 <b>Scheduled</b> — live hone me <b>{fmt_countdown(rem)}</b>\n🕘 {fmt_ist(d['go_live_at'])}"
            action_btn = btn("🛑 Cancel Drop", f"adm:drop_cancel:{d['_id']}")
        else:
            info = f"🔴 <b>LIVE</b> — claimed <b>{d.get('claimed_count', 0)}/{d['total']}</b>"
            action_btn = btn("🛑 End Now", f"adm:drop_cancel:{d['_id']}")
        text = (f"⚡ <b>Drop #{d['_id']}</b> ({mode})\n\n🎁 {esc(d['label'])}\n"
                + (f"💰 {drop_prize_text(d)}\n" if d.get("pts_total") else f"📦 Codes: {d['total']}\n") + info)
        rows = [[action_btn], [btn("💰 Roz ka Auto Drop", "adx:auto")], [btn("⬅️ Admin Panel", "adm:home")]]
    else:
        text = (
            "⚡ <b>Free Code Drop</b>\n\nAbhi koi active drop nahi hai.\n\n"
            "<b>Flow:</b> codes → time → mode → (label) → confirm.\n"
            "Bot channel par teaser post karega (pin hoga), time par <b>LIVE post</b> aayega. "
            "Countdown aur claim wall <b>Mini App</b> me chalte hain (channel post edit nahi hoti)."
        )
        c = await autodrop_cfg()
        text += (f"\n\n💰 <b>Roz ka Auto Drop:</b> {'ON ✅' if c['on'] else 'OFF'} — roz {c['hour']}:00 baje, "
                 f"{c['slots']} winners × {pts(c['pts'])}, seedha wallet me (code nahi chahiye).")
        rows = [[btn("💰 Roz ka Auto Drop", "adx:auto")], [btn("➕ New Drop (code ya points)", "adm:drop_new")],
                [btn("⬅️ Admin Panel", "adm:home")]]
    await safe_edit(cb, text, kb(*rows))


async def drop_mode_prompt(codes: list, go_live_at: datetime) -> tuple:
    await set_state(ADMIN_ID, "admin_drop_mode", {"codes": codes, "go_live_at": go_live_at.isoformat()}, ttl_min=30)
    text = (
        f"⏰ Live time: <b>{fmt_ist(go_live_at)}</b>\n\n"
        "Step 3/4 — <b>Mode</b> chunein:\n\n"
        "⚡ <b>Fast</b> — sabse pehle tap karne wale ko code.\n"
        f"⏱ <b>Timed Draw</b> — {LUCKY_WINDOW} sec me jo JOIN kare unme se random winners (slow phone wale ko bhi mauka)."
    )
    return text, kb(
        [btn("⚡ Fast", "adm:drop_m:fast"), btn("⏱ Timed Draw", "adm:drop_m:lucky")],
        [btn("❌ Cancel", "adm:home")],
    )


async def drop_label_prompt(data: dict, mode: str) -> tuple:
    await set_state(ADMIN_ID, "admin_drop_label", {**data, "mode": mode}, ttl_min=30)
    text = (
        f"Mode: <b>{'⏱ Timed Draw' if mode == 'lucky' else '⚡ Fast'}</b>\n\n"
        "Step 4/4 — <b>Prize label</b> bhejein (jaise <code>Google Play ₹50 Redeem Code</code>) ya Skip dabayein:\n\n"
        + RISKY_HINT
    )
    return text, kb([btn("⏭ Skip", "adm:drop_skip")], [btn("❌ Cancel", "adm:home")])


async def drop_confirm_card(data: dict, label: str) -> tuple:
    go_live_at = datetime.fromisoformat(data["go_live_at"])
    mode = data.get("mode", "fast")
    await set_state(
        ADMIN_ID, "admin_drop_confirm",
        {"codes": data["codes"], "go_live_at": data["go_live_at"], "label": label, "mode": mode,
         "spins": int(data.get("spins") or 0)}, ttl_min=30,
    )
    text = (
        "⚡ <b>Confirm Drop</b>\n\n"
        f"🎁 Label: <b>{esc(label)}</b>\n"
        f"🎮 Mode: <b>{'⏱ Timed Draw' if mode == 'lucky' else '⚡ Fast'}</b>\n"
        + (f"💰 Points drop: <b>{len(data['codes'])} winners × {pts(code_pts(data['codes'][0]))}</b> (code nahi)\n"
           if code_pts(data["codes"][0]) else f"📦 Codes (= winners): <b>{len(data['codes'])}</b>\n")
        + f"🕘 Live time: <b>{fmt_ist(go_live_at)}</b>\n"
        f"⏳ Live hone me: <b>{fmt_countdown((go_live_at - now_utc()).total_seconds())}</b>\n"
        f"🎡 Spin (har participant ko): <b>{int(data.get('spins') or 0)}</b>\n\n"
        "Confirm karte hi:\n"
        "1️⃣ Channel par <b>teaser post</b> (pin) — notification jayega\n"
        "2️⃣ Time par <b>LIVE post</b> + button aayega\n"
        "3️⃣ Winner ko inaam (popup + DM)\n"
        "4️⃣ End par ek <b>final post</b> (claim wall). Beech me koi post edit nahi hogi."
    )
    return text, kb(
        [btn("✅ Schedule Drop", "adm:drop_go")],
        [btn(f"🎡 Spin dena: {int(data.get('spins') or 0)} (tap = badlo)", "adm:drop_sp")],
        [btn("❌ Cancel", "adm:home")],
    )


# ======================================================================
#  v5: 🎡 BONUS WHEEL  ·  📢 SPONSOR ADS  ·  🔒 WITHDRAW GATE
# ======================================================================
SPIN_CFG = {"on": SPIN_ENABLED_DEFAULT, "w": dict(SPIN_W_DEFAULT), "cap_p": SPIN_DAILY_CAP_P}
_spin_day = {"day": "", "paid": 0}
ad_open_at: dict = {}    # (uid, adid) -> monotonic: user ne ad ka link kab kholi
ad_wrong: dict = {}      # (uid, adid) -> [galat_ginti, cooldown_tak]


def spin_label(p: int) -> str:
    return SPIN_SLICES[SPIN_IDX[p]]["label"]


async def spin_cfg_save() -> None:
    await config.replace_one(
        {"_id": "spin_cfg"},
        {"_id": "spin_cfg", "on": SPIN_CFG["on"], "w": SPIN_CFG["w"], "cap_p": SPIN_CFG["cap_p"]},
        upsert=True,
    )


async def spin_cfg_load() -> None:
    doc = await config.find_one({"_id": "spin_cfg"})
    if doc:
        SPIN_CFG["on"] = bool(doc.get("on", True))
        if isinstance(doc.get("w"), dict) and doc["w"]:
            SPIN_CFG["w"] = {str(k): float(v) for k, v in doc["w"].items()}
        SPIN_CFG["cap_p"] = int(doc.get("cap_p", SPIN_DAILY_CAP_P))


async def spin_day_paid() -> int:
    today = today_ist()
    if _spin_day["day"] != today:
        doc = await config.find_one({"_id": f"spin_day:{today}"})
        _spin_day.update(day=today, paid=int((doc or {}).get("paid_p", 0)))
    return _spin_day["paid"]


async def spin_day_add(p: int) -> None:
    today = today_ist()
    if _spin_day["day"] != today:
        await spin_day_paid()
    _spin_day["paid"] += p
    await config.update_one({"_id": f"spin_day:{today}"}, {"$inc": {"paid_p": p}}, upsert=True)


async def grant_spins(uid: int, n: int, key: str, why: str = "") -> bool:
    """n spin do. `key` pehle use ho chuka ho to dobara nahi milti (idempotent). True = nayi spin lagi."""
    if n <= 0:
        return False
    try:
        await spin_grants.insert_one({"_id": key, "uid": uid, "n": n, "why": why, "at": now_utc()})
    except DuplicateKeyError:
        return False
    await users.update_one({"_id": uid}, {"$inc": {"spins": n}})
    site_invalidate(uid)
    return True


async def ensure_welcome(uid: int) -> int:
    """Verified user ko ek hi baar SPIN_WELCOME_SPINS spin (atomic flag)."""
    if SPIN_WELCOME_SPINS <= 0:
        return 0
    r = await users.find_one_and_update(
        {"_id": uid, "verified": True, "banned": {"$ne": True}, "spin_welcome": {"$ne": True}},
        {"$set": {"spin_welcome": True}, "$inc": {"spins": SPIN_WELCOME_SPINS}},
    )
    if not r:
        return 0
    try:
        await spin_grants.insert_one({"_id": f"welcome:{uid}", "uid": uid, "n": SPIN_WELCOME_SPINS, "why": "welcome", "at": now_utc()})
    except DuplicateKeyError:
        pass
    site_invalidate(uid)
    return SPIN_WELCOME_SPINS


def spin_loop_pick(pos: int, streak: int, refs: int, cap_left: Optional[int]) -> int:
    """Loop ka agla inaam; kabhi kabhi bada bonus (sirf jo shart poori kare). Roz ki limit poori to 'Agli baar'."""
    prize = SPIN_LOOP[max(0, pos) % len(SPIN_LOOP)]
    for p, pct, min_st, min_rf in SPIN_BONUS:
        if pct > 0 and streak >= min_st and refs >= min_rf and p in SPIN_IDX and random.random() * 100 < pct:
            prize = p
            break
    if cap_left is not None and prize > cap_left:
        prize = SPIN_LOOP[max(0, pos) % len(SPIN_LOOP)]
        if prize > cap_left:
            prize = 0
    return prize


async def spin_core(uid: int) -> dict:
    """Ek spin chalao. Result sirf yahan decide hota hai (client sirf animation dikhata hai)."""
    if not SPIN_CFG["on"]:
        return {"status": "off"}
    u0 = await get_user_cached(uid)
    if not u0:
        return {"status": "unregistered"}
    if u0.get("banned"):
        return {"status": "banned"}
    if not u0.get("verified"):
        return {"status": "unverified"}
    await ensure_welcome(uid)
    before = await users.find_one_and_update(
        {"_id": uid, "spins": {"$gt": 0}}, {"$inc": {"spins": -1, "spin_n": 1}}
    )
    if not before:
        return {"status": "no_spins"}
    n = int(before.get("spin_n", 0))
    left = int(before.get("spins", 1)) - 1
    scripted = n < len(SPIN_WELCOME_SEQ)
    big = False
    if before.get("big_spin") == "ready" and BIG_SPIN_P in SPIN_IDX:
        rb = await users.update_one({"_id": uid, "big_spin": "ready"}, {"$set": {"big_spin": "done", "big_spin_at": now_utc()}})
        big = rb.modified_count == 1
    try:
        if big:                  # 🎁 pehle ₹10 ke baad wali special spin
            prize = BIG_SPIN_P
        elif n < WELCOME_BONUS_IN and WELCOME_BONUS_P in SPIN_IDX and n == welcome_bonus_at(uid):
            prize = WELCOME_BONUS_P          # 🎉 naye user ki pehli 3 me se ek spin par ₹5
        elif scripted:
            prize = SPIN_WELCOME_SEQ[n]
        else:
            cap_left = None
            if SPIN_CFG["cap_p"] > 0:
                cap_left = max(0, SPIN_CFG["cap_p"] - await spin_day_paid())
            prize = spin_loop_pick(n - len(SPIN_WELCOME_SEQ), live_streak(u0), int(u0.get("ref_count") or 0), cap_left)
        label = spin_label(prize)
        if prize <= 0:
            await goal_bump(uid)           # v34: khaali spin bhi ek kaam
        if prize > 0:
            res = await wallet_apply(
                uid, prize, "spin", ref=f"{uid}:{n}", note=label, earned_delta=prize, extra_inc={"spin_won_p": prize}
            )
            if not res["ok"] and res["reason"] != "dup":
                raise RuntimeError(f"spin wallet fail: {res['reason']}")
            if res["ok"]:
                bal = int(res["balance_p"])
            else:
                bal = int(((await users.find_one({"_id": uid}, {"balance_p": 1})) or {}).get("balance_p", 0))
            if not scripted:
                await spin_day_add(prize)
        else:
            bal = int(((await users.find_one({"_id": uid}, {"balance_p": 1})) or {}).get("balance_p", 0))
    except Exception:
        logger.exception("spin fail uid=%s", uid)
        await users.update_one({"_id": uid}, {"$inc": {"spins": 1, "spin_n": -1}})  # spin wapas
        if big:
            await users.update_one({"_id": uid}, {"$set": {"big_spin": "ready"}})
        return {"status": "error"}
    spawn(spin_after(uid, u0.get("name"), n, prize, label))
    spawn(mis_mark(uid, "spin"))
    site_invalidate(uid)
    x2 = False
    if prize > 0 and not big:
        try:
            x2 = await sl2x_offer(uid, n, prize)
        except Exception:
            logger.exception("sl2x offer uid=%s", uid)
    return {
        "status": "ok", "idx": SPIN_IDX[prize], "prize_p": prize, "label": label,
        "jit": round(random.uniform(-0.34, 0.34), 3), "left": left, "balance_p": bal, "n": n + 1, "x2": x2,
    }


# ---------------------------------------------------------------- v82: 🎡 spin ka inam x2 — ASB Links ka chhota link (sirf captcha) poora karo
# Marzi ka hai (kabhi zabardasti nahi). Bypass rok: har koshish ka NAYA link, link ka aakhri page hamara gupt pata (/sl/<secret>),
# kam se kam kuch second, aur ASB Links ke apne judge ne visit GINI ho (bot / VPN / tez captcha / dusra net = nahi ginta).
# Key repo me nahi — admin bot me: /asblinks <API key>  (DB config "asblinks"). Destination: Koyeb ka apna pata (asbrewards.online ASB Links me "apna" hai).
SL2X = {"key": "", "base": "https://up.asbrewards.online", "cap": 2, "max_p": 50, "min_s": 12, "on": False, "t": 0.0}
SL2X_WIN = 15 * 60          # spin ke baad itni der tak hi double


def _aware(x: datetime) -> datetime:
    return x.replace(tzinfo=timezone.utc) if x.tzinfo is None else x


async def sl2x_cfg(force: bool = False) -> dict:
    now = time.time()
    if force or now - SL2X["t"] > 60:
        SL2X["t"] = now
        try:
            d = await config.find_one({"_id": "asblinks"}) or {}
            SL2X.update(key=str(d.get("key") or ""), base=str(d.get("base") or "https://up.asbrewards.online").rstrip("/"),
                        cap=int(d.get("cap", 2)), max_p=int(d.get("max_p", 50)), min_s=int(d.get("min_s", 12)))
            SL2X["on"] = bool(SL2X["key"]) and d.get("on", True) is not False
        except Exception:
            logger.exception("sl2x cfg")
    return SL2X


def sl2x_dests() -> list:
    """x2 link ka aakhri page kahan khule — pehle Koyeb / SL2X_DEST, phir main website (ASB Links v74.1 se dono chalte hain)."""
    out = []
    for d in (sl2x_dest(), WEBSITE_URL.strip().rstrip("/"), "https://asbrewards.online"):
        if d and d.startswith("http") and d not in out:
            out.append(d)
    return out


def sl2x_dest() -> str:
    d = os.getenv("SL2X_DEST", "").strip().rstrip("/")
    if d:
        return d
    kd = os.getenv("KOYEB_PUBLIC_DOMAIN", "").strip().rstrip("/")
    if kd:
        return "https://" + kd
    return WEBSITE_URL if "asbrewards.online" not in WEBSITE_URL else ""


async def asbl_api(method: str, path: str, js: Optional[dict] = None, key: str = "") -> Optional[dict]:
    c = await sl2x_cfg()
    k = key or c["key"]
    if not k:
        return None
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=12)) as cs:
            async with cs.request(method, c["base"] + path, json=js,
                                  headers={"X-API-Key": k, "Accept": "application/json"}) as r:
                try:
                    return await r.json(content_type=None)
                except Exception:
                    return {"ok": False, "error": f"http_{r.status}"}
    except Exception as e:
        logger.warning("ASB Links API %s: %s", path, e)
        return None


async def sl2x_offer(uid: int, n: int, prize: int) -> bool:
    c = await sl2x_cfg()
    if not c["on"] or prize > c["max_p"] or not sl2x_dest():
        return False
    day = today_ist()
    if await sl2x_col.count_documents({"uid": uid, "day": day, "st": "done"}) >= c["cap"]:
        return False
    await sl2x_col.update_one({"_id": f"{uid}:{n}"}, {"$setOnInsert": {
        "uid": uid, "p": int(prize), "at": now_utc(), "day": day, "st": "new", "tries": 0,
        "exp": now_utc() + timedelta(days=2)}}, upsert=True)
    return True


async def sl2x_start_core(uid: int, n: int) -> dict:
    c = await sl2x_cfg()
    if not c["on"] or not sl2x_dest():
        return {"status": "off"}
    k = f"{uid}:{n - 1}"
    d = await sl2x_col.find_one({"_id": k, "uid": uid})
    if not d:
        return {"status": "not_found"}
    if d.get("st") == "done":
        return {"status": "done", "p": int(d["p"])}
    if (now_utc() - _aware(d["at"])).total_seconds() > SL2X_WIN:
        return {"status": "late"}
    if int(d.get("tries", 0)) >= 3:
        return {"status": "tries"}
    if await sl2x_col.count_documents({"uid": uid, "day": today_ist(), "st": "done"}) >= c["cap"]:
        return {"status": "cap"}
    sec = secrets.token_urlsafe(18)
    # v89.1: pehla pata (Koyeb) ASB Links "bad_url" bole to main website wala pata try karo — dono par /sl/ page chalta hai
    tried, r = [], None
    for base in sl2x_dests():
        tried.append(base.split("//")[-1])
        r = await asbl_api("POST", "/api/v1/shorten", {"url": f"{base}/sl/{sec}", "title": "ASB Rewards x2"})
        if r and r.get("ok") and r.get("short"):
            break
        if (r or {}).get("error") != "bad_url":
            break
    if not r or not r.get("ok") or not r.get("short"):
        why = (r or {}).get("error") or "no reply"
        logger.warning("sl2x shorten fail: %s (pata: %s)", why, ", ".join(tried))
        spawn(alert_admin("sl2x_fail", f"⚠️ <b>Inam x2</b> ka ASB Links link nahi bana: <code>{esc(str(why))[:120]}</code> (pata: {esc(', '.join(tried))[:160]})\n"
                                       "invalid_api_key = /asblinks me sahi key bhejo · bad_url = ASB Links update ho raha hai", cooldown=3600))
        return {"status": "link_fail"}
    await sl2x_col.update_one({"_id": k}, {"$set": {"st": "open", "sec": sec, "code": str(r.get("code") or ""),
                                                      "short": r["short"], "t0": now_utc(), "arr": None},
                                             "$inc": {"tries": 1}})
    return {"status": "ok", "short": r["short"], "p": int(d["p"])}


async def sl2x_arrive_core(sec: str) -> dict:
    """Link ka aakhri page (browser me) — sirf 'pahunch gaye' likho. Inam app me milta hai (wahan login hai)."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,40}", sec or ""):
        return {"status": "bad"}
    d = await sl2x_col.find_one({"sec": sec})
    if not d:
        return {"status": "bad"}
    if d.get("st") == "done":
        return {"status": "done"}
    c = await sl2x_cfg()
    if (now_utc() - _aware(d.get("t0") or d["at"])).total_seconds() < c["min_s"]:
        return {"status": "fast"}
    if not d.get("arr"):
        await sl2x_col.update_one({"_id": d["_id"], "sec": sec}, {"$set": {"arr": now_utc()}})
    return {"status": "ok"}


async def sl2x_claim_core(uid: int, n: int) -> dict:
    k = f"{uid}:{n - 1}"
    d = await sl2x_col.find_one({"_id": k, "uid": uid})
    if not d:
        return {"status": "not_found"}
    if d.get("st") == "done":
        return {"status": "done", "p": int(d["p"]), "again": True}
    if d.get("st") != "open":
        return {"status": "pending"}
    if not d.get("arr"):
        return {"status": "pending"}
    code = str(d.get("code") or "")
    st = await asbl_api("GET", f"/api/v1/links/{quote(code)}/stats?days=2") if code else None
    v = int(((st or {}).get("stats") or {}).get("v") or 0)
    if v < 1:
        return {"status": "not_counted"}
    got = await sl2x_col.find_one_and_update({"_id": k, "st": "open"}, {"$set": {"st": "done", "done_at": now_utc()}})
    if not got:
        return {"status": "done", "p": int(d["p"]), "again": True}
    p = int(d["p"])
    res = await wallet_apply(uid, p, "spin2x", ref=f"2x:{k}", note="🎡 Spin x2 (ASB Links)", earned_delta=p)
    if not res["ok"] and res["reason"] != "dup":
        await sl2x_col.update_one({"_id": k}, {"$set": {"st": "open"}})
        return {"status": "error"}
    site_invalidate(uid)
    bal = int(res.get("balance_p") or ((await users.find_one({"_id": uid}, {"balance_p": 1})) or {}).get("balance_p", 0))
    return {"status": "done", "p": p, "balance_p": bal}


JUNK_TTL = {"ai_usage": ("at", 3 * 86400), "sl2x": ("exp", 0)}
JUNK_IDX = {"sl2x": [("sec", {"sparse": True}), ([("uid", 1), ("day", 1), ("st", 1)], {})]}
JUNK_PEND: dict = {}


async def junk_report(chat_id: int, uid: int):
    st = await junkdb.stats()
    if not st.get("on"):
        await bot.send_message(chat_id, "🗑 Kachra DB abhi nahi juda — sab main DB par chal raha hai (koi dikkat nahi).\n"
                               f"Wajah: {html.escape(str(st.get('err') or '-'))}\n\n"
                               "Jodne ke liye: <code>/junkdb mongodb+srv://…</code> bhejo (purane BAND bot ka pata — message turant mit jayega).\n"
                               "Atlas me DB 'Paused' ho to pehle Resume dabao.")
        return
    old = await junkdb.old_dbs()
    txt = (f"🗑 <b>Kachra DB chalu</b> ✅\nCluster: <code>{html.escape(junkdb.short(st.get('host', '')))}</code>"
           f"\nHamara istemal: {st.get('mb', '?')} MB · rakhta hai: AI sawal ginti, spin x2 koshish (apne aap mitte hain)"
           + ("\n⚠️ Abhi dheema — 5 min main DB par" if st.get("down") else ""))
    kb = None
    if old:
        JUNK_PEND[uid] = [n for n, _ in old]
        txt += "\n\n📦 Is cluster me purane bot ka data bacha hai:\n" + "\n".join(f"• <code>{html.escape(n)}</code> — {mb} MB" for n, mb in old[:15])
        txt += "\n\nJagah khali karni ho to ✅ dabao (ye wapas nahi aayega). Na karo to bhi sab chalta rahega."
        kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="✅ Purana data mitao", callback_data="jk:w"),
                                                    InlineKeyboardButton(text="❌ Rehne do", callback_data="jk:n")]])
    await bot.send_message(chat_id, txt, reply_markup=kb)


@router.message(Command("junkdb"))
async def cmd_junkdb(m: Message, command: CommandObject):
    """👑 /junkdb — haal · /junkdb <mongodb uri> (sirf purana BAND bot ka DB) · /junkdb off|on."""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    if arg.startswith("mongodb"):
        try:
            await m.delete()
        except Exception:
            pass
        if not junkdb.allowed(arg, MONGO_URI):
            await bot.send_message(m.chat.id, "❌ Ye DB nahi chalega (main DB ya filter bot wala DB kabhi kachra nahi banta).")
            return
        await config.update_one({"_id": "junkdb"}, {"$addToSet": {"uris": arg}, "$set": {"off": False}}, upsert=True)
    elif arg.lower() in ("off", "band"):
        await config.update_one({"_id": "junkdb"}, {"$set": {"off": True}}, upsert=True)
        await junkdb.init(config, MONGO_URI, JUNK_TTL, JUNK_IDX)
        await bot.send_message(m.chat.id, "⏸ Kachra DB band — sab main DB par.")
        return
    elif arg.lower() in ("on", "chalu"):
        await config.update_one({"_id": "junkdb"}, {"$set": {"off": False}}, upsert=True)
    elif arg.lower() in ("hatao", "clear"):
        await config.update_one({"_id": "junkdb"}, {"$set": {"uris": [], "off": True}}, upsert=True)
        await junkdb.init(config, MONGO_URI, JUNK_TTL, JUNK_IDX)
        await bot.send_message(m.chat.id, "🧹 Kachra DB ke saare pate hata diye — sab main DB par.")
        return
    if arg:
        await bot.send_message(m.chat.id, "⏳ Jod raha hu…")
        await junkdb.init(config, MONGO_URI, JUNK_TTL, JUNK_IDX)
    await junk_report(m.chat.id, m.from_user.id)


@router.callback_query(F.data.startswith("jk:"))
async def cb_junkdb(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer()
        return
    names = JUNK_PEND.pop(cb.from_user.id, None)
    if cb.data != "jk:w" or not names:
        await cb.answer("Theek hai, kuch nahi mitaya")
        try:
            await cb.message.edit_reply_markup(reply_markup=None)
        except Exception:
            pass
        return
    await cb.answer("⏳ Mita raha hu…")
    done = await junkdb.wipe(names)
    try:
        await cb.message.edit_reply_markup(reply_markup=None)
    except Exception:
        pass
    await bot.send_message(cb.message.chat.id, "🧹 Mita diya: " + (", ".join(f"<code>{html.escape(n)}</code>" for n in done) or "kuch nahi"))


@router.message(Command("asblinks"))
async def cmd_asblinks(m: Message, command: CommandObject):
    """👑 /asblinks <API key> — spin x2 chalu. /asblinks off — band. /asblinks — haal."""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    try:
        await m.delete()                      # key chat me na dikhe
    except Exception:
        pass
    if arg.lower() in ("off", "band"):
        await config.update_one({"_id": "asblinks"}, {"$set": {"on": False}}, upsert=True)
        await sl2x_cfg(True)
        await bot.send_message(m.chat.id, "⏸ Spin x2 band.")
        return
    if arg.lower() in ("on", "chalu"):
        await config.update_one({"_id": "asblinks"}, {"$set": {"on": True}}, upsert=True)
        c = await sl2x_cfg(True)
        await bot.send_message(m.chat.id, "▶️ Spin x2 chalu." if c["on"] else "⚠️ Pehle key do: <code>/asblinks APNI_API_KEY</code>")
        return
    if not arg:
        c = await sl2x_cfg(True)
        done = await sl2x_col.count_documents({"day": today_ist(), "st": "done"})
        await bot.send_message(m.chat.id, (f"🔗 ASB Links x2: {'✅ chalu' if c['on'] else '⏸ band'}\n"
                                           f"Aaj double hue: {done} · roz max {c['cap']} / user · {c['max_p']} pts tak ke inam\n"
                                           f"Link ka aakhri page: {sl2x_dest() or '⚠️ KOYEB_PUBLIC_DOMAIN nahi mila'}\n\n"
                                           "Key badalni ho: <code>/asblinks NAYI_KEY</code> · band: <code>/asblinks off</code>"))
        return
    key = re.sub(r"\s+", "", arg)[:120]
    me = await asbl_api("GET", "/api/v1/me", key=key)
    if not me or not me.get("ok"):
        await bot.send_message(m.chat.id, f"❌ Key nahi chali ({(me or {}).get('error', 'net')}). ASB Links → API page se sahi key copy karo.")
        return
    await config.update_one({"_id": "asblinks"}, {"$set": {"key": key, "on": True, "at": now_utc()}}, upsert=True)
    c = await sl2x_cfg(True)
    await bot.send_message(m.chat.id, (f"✅ ASB Links jud gaya — account: <b>{html.escape(str(me.get('name') or ''))}</b>\n"
                                       f"🎡 Ab spin ke baad \"x2 Double inam\" button aayega (roz {c['cap']} baar / user).\n"
                                       "🔒 Tumhara message maine mita diya, key sirf database me hai."))


# ---------------------------------------------------------------- v90: 📺 AdsGram (Asad: kamai ab AdsGram se)
# Mini App: Reward 68305 · Interstitial int-68306 · Task task-68307 (Monetag sirf backup). Bot: in-chat ad (block + token /adsgram se).
AG_TASK_P = int(os.getenv("AG_TASK_P", "10") or 10)        # Mini App ka AdsGram task = itne points (100 = ₹1) · v90.4: 5 → 10 (paisa khazane se hi bahar jaata hai)
AG_TASK_DAY = int(os.getenv("AG_TASK_DAY", "10") or 10)    # roz max itne task ka inaam (v90.4: 5 → 10)
AG_BOT_P = int(os.getenv("AG_BOT_P", "5") or 5)            # bot wale AdsGram kaam ka inaam
AG_BOT_GAP_H = float(os.getenv("AG_BOT_GAP_H", "4") or 4)  # ek user ko bot me ad kam se kam itne ghante baad
AG_STAT_KEYS = re.compile(r"[a-z_]{2,16}")
_ag_cache: dict = {"t": 0.0, "v": {}}


async def ag_cfg(fresh: bool = False) -> dict:
    if not fresh and time.monotonic() - _ag_cache["t"] < 60:
        return _ag_cache["v"]
    d = await config.find_one({"_id": "adsgram"}) or {}
    v = {"on": d.get("on", True) is not False, "token": str(d.get("token") or ""),
         "bot": str(d.get("bot") or os.getenv("AG_BOT_BLOCK", "68309"))}      # Asad ka bot block bot-68309 (number hi chahiye)
    _ag_cache.update(t=time.monotonic(), v=v)
    return v


async def ag_stat(key: str, n: int = 1) -> None:
    try:
        await config.update_one({"_id": f"agstat:{today_ist()}"}, {"$inc": {key: n}, "$setOnInsert": {"at": now_utc()}}, upsert=True)
    except Exception:
        pass


async def ag_ping_core(uid: int, key: str, blk: str = "", msg: str = "") -> dict:
    """Mini App batata hai: AdsGram ad chala / nahi mila — sirf ginti (admin /adsgram me dekhe).
    v90.2: "blk_off" = AdsGram ka block chalu nahi (moderation / band) — users se chhupa, admin ko 6 ghante me ek message."""
    if AG_STAT_KEYS.fullmatch(key or ""):
        await ag_stat(key)
    if key == "blk_off":
        b = blk or "?"
        spawn(alert_admin(f"agoff:{b}", f"📺 <b>AdsGram block <code>{esc(b)}</code> abhi chalu nahi</b>\n"
                                         f"<i>{esc(msg[:160])}</i>\n\n"
                                         "Users ko ye popup nahi dikhta (sirf aapko). AdsGram me block / platform \"In moderation\" ho to "
                                         "approve hone ka intezaar karo; \"Created\" ho to ⌄ dabake <b>Start</b> karo.", cooldown=6 * 3600))
    return {"status": "ok"}


async def _ag_give(uid: int, pts: int, ref: str, note: str) -> Optional[int]:
    res = await wallet_apply(uid, pts, "adsgram", ref=ref, note=note, earned_delta=pts)
    if not res.get("ok"):
        return None
    await users.update_one({"_id": uid}, {"$inc": {"task_n": 1}})     # withdraw / level ke "task" me ginta hai
    spawn(mis_mark(uid, "task"))
    spawn(maybe_credit_referral(uid))
    site_invalidate(uid)
    return int(res["balance_p"])


AG_TASK_MIN_S = int(os.getenv("AG_TASK_MIN_S", "15") or 15)       # v90.6: "Karo" dabane se "Inaam lo" tak kam se kam itne sec
AG_TASK_AWAY_S = int(os.getenv("AG_TASK_AWAY_S", "15") or 15)     # v90.6: app se bahar (channel / app me) kam se kam itne sec
AG_TASK_STRIKES = int(os.getenv("AG_TASK_STRIKES", "5") or 5)     # v90.6: roz itni baar jaldi claim → us din sponsor kaam band


async def _ag_strike(uid: int, day: str) -> int:
    """Jaldi wapas aakar claim = 1 strike. AG_TASK_STRIKES par us din ke sponsor kaam band + maalik ko ek message."""
    r = await users.find_one_and_update({"_id": uid, "agts.d": day}, {"$inc": {"agts.n": 1}}, projection={"agts": 1, "name": 1},
                                        return_document=ReturnDocument.AFTER)
    if not r:
        r = await users.find_one_and_update({"_id": uid}, {"$set": {"agts": {"d": day, "n": 1}}}, projection={"agts": 1, "name": 1},
                                            return_document=ReturnDocument.AFTER)
    n = int(((r or {}).get("agts") or {}).get("n") or 1)
    if n == AG_TASK_STRIKES:
        spawn(ag_stat("tk_block"))
        spawn(alert_admin(f"agstrike:{uid}:{day}", f"🚫 <b>Sponsor kaam me chalaki</b>\n{esc(str((r or {}).get('name') or 'User'))} "
                                                     f"(<code>{uid}</code>) ne aaj {n} baar kaam kiye bina jaldi wapas aakar inaam lene ki koshish ki.\n"
                                                     "Aaj ke liye iske sponsor kaam band (kal apne aap khul jayenge). Points nahi diye.", cooldown=20 * 3600))
    return n


async def ag_task_core(uid: int, step: str = "claim", away_ms: int = 0, hid: int = 0) -> dict:
    """Mini App ka AdsGram Task. Roz AG_TASK_DAY tak.
    v90.6 (Asad: "bas wapas aakar claim kar lete hain — aisa na ho"):
      step="go"    — user ne "Karo" dabaya → server time likh leta hai
      step="claim" — inaam tabhi jab "go" ko kam se kam AG_TASK_MIN_S sec hue (aur app ne bahar rehna AG_TASK_AWAY_S se kam na dekha ho).
    Jaldi claim = us kaam ka inaam nahi + 1 strike; roz AG_TASK_STRIKES strike = us din sponsor kaam band."""
    u = await get_user_cached(uid)
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    if not u.get("verified"):
        return {"status": "unverified"}
    day, now = today_ist(), time.time()
    st = await users.find_one({"_id": uid}, {"agt": 1, "agts": 1, "agtg": 1}) or {}
    sk = st.get("agts") or {}
    if sk.get("d") == day and int(sk.get("n") or 0) >= AG_TASK_STRIKES:
        return {"status": "blocked"}
    at = st.get("agt") or {}
    if at.get("d") == day and int(at.get("n") or 0) >= AG_TASK_DAY:
        return {"status": "cap", "cap": AG_TASK_DAY}
    if step == "go":
        await users.update_one({"_id": uid}, {"$set": {"agtg": {"t": now, "d": day}}})
        return {"status": "ok", "min": AG_TASK_MIN_S, "away": AG_TASK_AWAY_S}
    g = st.get("agtg") or {}
    t0 = float(g.get("t") or 0)
    if not t0 or now - t0 > 1800:
        return {"status": "nostart", "min": AG_TASK_MIN_S}
    took = now - t0
    short = took < AG_TASK_MIN_S or (hid and 0 <= away_ms < AG_TASK_AWAY_S * 1000)
    got = await users.find_one_and_update({"_id": uid, "agtg.t": t0}, {"$unset": {"agtg": 1}}, projection={"_id": 1})
    if not got:            # ek "go" = ek hi claim (do baar dabaya / do tab)
        return {"status": "nostart", "min": AG_TASK_MIN_S}
    if short:
        n = await _ag_strike(uid, day)
        spawn(ag_stat("tk_short"))
        return {"status": "short", "min": AG_TASK_MIN_S, "away": AG_TASK_AWAY_S, "secs": int(took if not hid else max(0, away_ms) / 1000),
                "strikes": n, "max_strikes": AG_TASK_STRIKES}
    # v90.6: purana "do task ke beech 15 sec" ab "go → claim kam se kam AG_TASK_MIN_S" me hi aa gaya (ek go = ek claim)
    r = await users.find_one_and_update({"_id": uid, "agt.d": day, "agt.n": {"$lt": AG_TASK_DAY}}, {"$inc": {"agt.n": 1}},
                                        projection={"agt": 1}, return_document=ReturnDocument.AFTER)
    if not r:
        r = await users.find_one_and_update({"_id": uid, "agt.d": {"$ne": day}}, {"$set": {"agt": {"d": day, "n": 1}}},
                                            projection={"agt": 1}, return_document=ReturnDocument.AFTER)
    if not r:
        return {"status": "cap", "cap": AG_TASK_DAY}
    n = int((r.get("agt") or {}).get("n") or 1)
    bal = await _ag_give(uid, AG_TASK_P, f"agt:{uid}:{day}:{n}", "AdsGram task")
    if bal is None:
        return {"status": "error"}
    spawn(ag_stat("tk_paid"))
    return {"status": "ok", "p": AG_TASK_P, "left": max(0, AG_TASK_DAY - n), "balance_p": bal}


async def ag_reward_core(uid: int, kind: str) -> dict:
    """AdsGram ka Reward URL (GET ?uid=[userId]&b=bot). Inaam tabhi jab humne sach me us user ko bot me ad bheja ho
    (24 ghante ke andar) aur abhi tak claim na hua ho — URL koi aur bhi khole to kisi ko muft points nahi."""
    if kind != "bot" or uid <= 0:
        return {"status": "ignored"}
    since = now_utc() - timedelta(hours=24)
    d = await users.find_one_and_update({"_id": uid, "agb.claimed": False, "agb.at": {"$gte": since}},
                                        {"$set": {"agb.claimed": True, "agb.cat": now_utc()}}, projection={"agb": 1, "banned": 1})
    if not d or d.get("banned"):
        return {"status": "no"}
    bal = await _ag_give(uid, AG_BOT_P, f"agb:{uid}:{int(_aware(d['agb']['at']).timestamp())}", "AdsGram bot kaam")
    if bal is None:
        return {"status": "error"}
    spawn(ag_stat("bot_paid"))
    try:
        await bot.send_message(uid, f"✅ Sponsor kaam ka inaam: <b>+{AG_BOT_P} points</b> mil gaye 🎉")
    except Exception:
        pass
    return {"status": "ok"}


async def ag_bot_later(uid: int, lang: Optional[str]) -> None:
    """/start ke thodi der baad (menu ke baad) AdsGram ka ek ad — har user ko AG_BOT_GAP_H ghante me ek hi baar."""
    try:
        await asyncio.sleep(6)
        c = await ag_cfg()
        if not c["on"] or not c["token"] or not re.fullmatch(r"\d{1,12}", c["bot"]):
            return
        u = await users.find_one({"_id": uid}, {"agb": 1, "banned": 1, "verified": 1})
        if not u or u.get("banned") or not u.get("verified"):
            return
        last = (u.get("agb") or {}).get("at")
        if last and now_utc() - _aware(last) < timedelta(hours=AG_BOT_GAP_H):
            return
        lg = re.sub(r"[^a-z]", "", str(lang or "en").lower())[:2] or "en"
        url = "https://api.adsgram.ai/advbot"
        prm = {"tgid": str(uid), "blockid": c["bot"], "language": lg, "token": c["token"]}
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=8)) as cs:
            async with cs.get(url, params=prm) as r:
                if r.status != 200:
                    spawn(ag_stat("bot_none"))
                    return
                ad = await r.json(content_type=None)
        if not isinstance(ad, dict) or not ad.get("text_html"):
            spawn(ag_stat("bot_none"))
            return
        rows = []
        if ad.get("button_name") and str(ad.get("click_url") or "").startswith("https://"):
            rows.append([InlineKeyboardButton(text=str(ad["button_name"])[:60], url=str(ad["click_url"]))])
        if ad.get("button_reward_name") and str(ad.get("reward_url") or "").startswith("https://"):
            rows.append([InlineKeyboardButton(text=str(ad["button_reward_name"])[:60], url=str(ad["reward_url"]))])
        kb = InlineKeyboardMarkup(inline_keyboard=rows) if rows else None
        txt, img = str(ad["text_html"]), str(ad.get("image_url") or "")
        if img.startswith("https://") and len(txt) <= 1000:
            await bot.send_photo(uid, img, caption=txt, parse_mode="HTML", reply_markup=kb, protect_content=True)
        else:
            await bot.send_message(uid, txt[:4000], parse_mode="HTML", reply_markup=kb, protect_content=True)
        await users.update_one({"_id": uid}, {"$set": {"agb": {"at": now_utc(), "claimed": False}}})
        spawn(ag_stat("bot_sent"))
    except Exception as e:      # ad na jaye to user ka kuch nahi bigadta — sirf ginti
        logger.info("adsgram bot ad nahi gaya: %s", type(e).__name__)


@router.message(Command("adsgram"))
async def cmd_adsgram(m: Message, command: CommandObject):
    """👑 /adsgram — haal · /adsgram token XXXX (bot ad ke liye) · /adsgram bot 12345 · /adsgram off|on"""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip()
    parts = arg.split(maxsplit=1)
    sub = parts[0].lower() if parts else ""
    val = parts[1].strip() if len(parts) > 1 else ""
    if sub == "token":
        try:
            await m.delete()                  # token chat me na rahe
        except Exception:
            pass
        tok = re.sub(r"\s+", "", val)[:200]
        if len(tok) < 8:
            await bot.send_message(m.chat.id, "❌ Token chhota hai. AdsGram → Profile se poora token copy karke: <code>/adsgram token TOKEN</code>")
            return
        await config.update_one({"_id": "adsgram"}, {"$set": {"token": tok, "tat": now_utc()}}, upsert=True)
        await ag_cfg(True)
        await bot.send_message(m.chat.id, "✅ AdsGram token save ho gaya. 🔒 Aapka message maine mita diya.")
        return
    if sub == "bot":
        bid = re.sub(r"\D", "", val)[:12]
        if not bid:
            await bot.send_message(m.chat.id, "❌ Bot block ka number do: <code>/adsgram bot 12345</code>")
            return
        await config.update_one({"_id": "adsgram"}, {"$set": {"bot": bid}}, upsert=True)
        await ag_cfg(True)
        await bot.send_message(m.chat.id, f"✅ Bot block <code>{bid}</code> save ho gaya.")
        return
    if sub in ("off", "band", "on", "chalu"):
        on = sub in ("on", "chalu")
        await config.update_one({"_id": "adsgram"}, {"$set": {"on": on}}, upsert=True)
        await ag_cfg(True)
        await bot.send_message(m.chat.id, "▶️ Bot me AdsGram ad chalu." if on else "⏸ Bot me AdsGram ad band (Mini App wale chalte rahenge).")
        return
    c = await ag_cfg(True)
    st = await config.find_one({"_id": f"agstat:{today_ist()}"}) or {}
    g = lambda k: int(st.get(k) or 0)  # noqa: E731
    await bot.send_message(m.chat.id, (
        "📺 <b>AdsGram — aaj ka haal</b>\n\n"
        f"🎁 Inaam wala video: AdsGram {g('rw_ag')} · nahi mila {g('rw_nofill') + g('rw_nosdk') + g('rw_error')} · skip {g('rw_skip')}\n"
        f"🖼 Beech wala ad: AdsGram {g('in_ag')} · nahi mila {g('in_nofill') + g('in_nosdk') + g('in_error')}\n"
        f"📋 Task: inaam diya {g('tk_paid')} · task hi nahi tha {g('tk_none')}\n"
        f"🤖 Bot ad: bheja {g('bot_sent')} · inaam {g('bot_paid')} · ad nahi mila {g('bot_none')}\n"
        "(AdsGram me ad na mile to Monetag apne aap chalta hai)\n\n"
        f"Bot ad: {'✅ chalu' if c['on'] else '⏸ band'} · token {'✅' if c['token'] else '❌ nahi'} · block {c['bot'] or '❌ nahi'}\n"
        "• <code>/adsgram token TOKEN</code> (AdsGram → Profile)\n• <code>/adsgram bot 12345</code> (bot block ka number)\n"
        "• <code>/adsgram off</code> / <code>/adsgram on</code>\n"
        "Bot block ka Reward URL: <code>https://asbrewards.online/api/adsgram/reward?uid=[userId]&amp;b=bot</code>"))


# ---------------------------------------------------------------- v6: aaj ke 5 kaam
_mis_seen: set = set()


async def mis_mark(uid: int, key: str) -> None:
    """Aaj ka ek kaam 'ho gaya' likho (task / spin / share). Roz har kaam ke liye sirf ek baar DB write."""
    today = today_ist()
    sk = (uid, key, today)
    if sk in _mis_seen:
        return
    if len(_mis_seen) > 60000:
        _mis_seen.clear()
    try:
        r = await users.update_one({"_id": uid, "mis.d": today}, {"$addToSet": {"mis.k": key}})
        if r.matched_count == 0:
            r2 = await users.update_one({"_id": uid, "mis.d": {"$ne": today}}, {"$set": {"mis": {"d": today, "k": [key], "c": False}}})
            if r2.matched_count == 0:
                await users.update_one({"_id": uid, "mis.d": today}, {"$addToSet": {"mis.k": key}})
        _mis_seen.add(sk)
        site_invalidate(uid)
    except Exception:
        logger.exception("mis_mark")


async def _site_user_ok(uid: int):
    u = await get_user_cached(uid)
    if not u:
        return None, {"status": "unregistered"}
    if u.get("banned"):
        return None, {"status": "banned"}
    if not u.get("verified"):
        return None, {"status": "unverified"}
    return u, None


async def mis_share_core(uid: int) -> dict:
    u, err = await _site_user_ok(uid)
    if err:
        return err
    await mis_mark(uid, "share")
    return {"status": "ok"}


async def mis_claim_core(uid: int) -> dict:
    u, err = await _site_user_ok(uid)
    if err:
        return err
    today = today_ist()
    u = await users.find_one({"_id": uid}, {"mis": 1, "last_claim": 1}) or {}
    mis = u.get("mis") or {}
    same = mis.get("d") == today
    if same and mis.get("c"):
        return {"status": "already"}
    ks = set(mis.get("k") or []) if same else set()
    done = {
        "daily": u.get("last_claim") == today,
        "task": "task" in ks, "spin": "spin" in ks, "share": "share" in ks,
    }
    if not all(done.values()):
        return {"status": "incomplete", "done": done}
    r = await users.update_one({"_id": uid, "mis.d": today, "mis.c": {"$ne": True}}, {"$set": {"mis.c": True}})
    if r.modified_count == 0:
        return {"status": "already"}
    bonus = MIS_BONUS_SPINS * boost_mult()
    if bonus > 0:
        await grant_spins(uid, bonus, f"mis:{uid}:{today}", "mission")
    site_invalidate(uid)
    return {"status": "ok", "spins": bonus}


# ---------------------------------------------------------------- v6: boost / levels / ticket shop / nudges / fraud
def boost_mult() -> int:
    m = 1
    until = BOOST.get("until")
    if until is not None and until.tzinfo is None:
        until = until.replace(tzinfo=timezone.utc)
    if until is not None and until > now_utc():
        m = max(m, int(BOOST.get("mult", 1)))
    if WEEKEND_BOOST_MULT > 1 and datetime.now(IST).weekday() >= 5:
        m = max(m, WEEKEND_BOOST_MULT)
    return m


def boost_info():
    m = boost_mult()
    if m <= 1:
        return None
    until = BOOST.get("until")
    if until is not None and until.tzinfo is None:
        until = until.replace(tzinfo=timezone.utc)
    live = until is not None and until > now_utc()
    return {"mult": m, "until": until.isoformat() if live else None}


async def weekly_core(uid: int) -> dict:
    """Hafte ka mission: WEEKLY_DAYS din Daily Bonus -> bonus spin (ek baar)."""
    u, err = await _site_user_ok(uid)
    if err:
        return err
    wk_now, wk = week_key(), u.get("wk") or {}
    if wk.get("k") != wk_now or int(wk.get("n", 0)) < WEEKLY_DAYS:
        return {"status": "incomplete"}
    r = await users.update_one({"_id": uid, "wk.k": wk_now, "wk.c": {"$ne": True}}, {"$set": {"wk.c": True}})
    if r.modified_count == 0:
        return {"status": "already"}
    spins = WEEKLY_SPINS * boost_mult()
    if spins > 0:
        await grant_spins(uid, spins, f"wk:{uid}:{wk_now}", "weekly")
    site_invalidate(uid)
    return {"status": "ok", "spins": spins}


_game_ping_at: dict = {}


async def game_ping_core(uid: int, sec: int) -> dict:
    """🎮 Game khelne ka time — refer ki shart + Gamer badge (is mahine) + Top Gamers (is hafte).
    Har ~1 min me ek ping, max 60 sec; badge ke liye roz max GAMER_DAY_CAP_S. Khelne par koi rok nahi."""
    now = time.monotonic()
    last = _game_ping_at.get(uid, -1e9)
    if now - last < 45:
        return {"status": "wait"}
    if len(_game_ping_at) > 50000:
        _game_ping_at.clear()
    _game_ping_at[uid] = now
    sec = max(0, min(60, int(sec or 0)))
    if sec < 10:
        return {"status": "short"}
    u = await users.find_one({"_id": uid}, {"game_s": 1, "gwk": 1, "gday": 1, "gmo": 1, "gcl": 1, "gclm": 1, "ref_by": 1, "ref_credited": 1})
    if not u:
        return {"status": "unregistered"}
    wk, day = week_key(), today_ist()
    month = day[:7]
    gd = u.get("gday") or {}
    day_s = int(gd.get("s") or 0) if gd.get("d") == day else 0
    prev = int(u.get("game_s") or 0)                     # kul (refer ki 5 min shart ke liye)
    mprev = gamer_month_s(u, month)                       # is mahine (badge ke liye)
    add = max(0, min(sec, GAMER_DAY_CAP_S - day_s))
    week_s = int((u.get("gwk") or {}).get(wk) or 0)
    base = {"need_s": REF_GAME_SEC, "day_s": day_s + add, "day_cap_s": GAMER_DAY_CAP_S, "gcl": gamer_claimed(u, month), "month": month}
    if add <= 0:                                         # aaj ka badge time pura — game chalta rahega
        return {"status": "daycap", "game_s": prev, "gm_s": mprev, "week_s": week_s, "tier": gamer_tier(mprev), "tier_up": False, **base}
    await ensure_game_index(wk)
    upd: dict = {"$inc": {"game_s": add, f"gwk.{wk}": add},
                 "$set": {"gday": {"d": day, "s": day_s + add}, "gmo": {"m": month, "s": mprev + add}}}
    old_wk = [k for k in (u.get("gwk") or {}) if k != wk]
    if old_wk:                                           # purane hafte saaf (doc chhota rahe)
        upd["$unset"] = {f"gwk.{k}": "" for k in old_wk}
    await users.update_one({"_id": uid}, upd)
    total, mtotal = prev + add, mprev + add
    if REF_GAME_SEC and u.get("ref_by") and not u.get("ref_credited") and total >= REF_GAME_SEC > prev:
        spawn(maybe_credit_referral(uid))        # 5 min poore — refer pakka ho sakta hai
    t0, t1 = gamer_tier(mprev), gamer_tier(mtotal)
    if t1 > t0:
        site_invalidate(uid)
    return {"status": "ok", "game_s": total, "gm_s": mtotal, "week_s": week_s + add, "tier": t1, "tier_up": t1 > t0,
            "tier_name": GAMER_TIERS[t1 - 1][1] if t1 else "", "tier_pts": GAMER_TIERS[t1 - 1][2] if t1 else 0, **base}


async def gamer_claim_core(uid: int) -> dict:
    """🎁 Agla Gamer badge claim — is mahine badge pura hone par hi, har badge mahine me EK BAAR (1000/2000/3000 pts)."""
    u = await users.find_one({"_id": uid}, {"gmo": 1, "gcl": 1, "gclm": 1, "banned": 1, "verified": 1})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    if not u.get("verified"):
        return {"status": "unverified"}
    month = gamer_month()
    done, gs = gamer_claimed(u, month), gamer_month_s(u, month)
    if done >= len(GAMER_TIERS):
        return {"status": "all_done", "gcl": done}
    need, name, pts = GAMER_TIERS[done]
    if gs < need:
        return {"status": "need_game", "tier": done + 1, "tier_name": name, "need_s": need, "have_s": gs, "gcl": done}
    try:
        res = await wallet_apply(uid, pts, "gamer", ref=f"gamer:{uid}:{month}:{done + 1}", note=f"🎮 {name} badge",
                                 earned_delta=pts, extra_set={"gcl": done + 1, "gclm": month})
    except Exception:
        logger.exception("gamer claim")
        return {"status": "error"}
    if not res.get("ok"):
        if res.get("reason") == "dup":                   # double tap — pehla wala hi gina
            return {"status": "already", "gcl": done + 1}
        return {"status": "error"}
    site_invalidate(uid)
    return {"status": "ok", "tier": done + 1, "tier_name": name, "points": pts, "balance_p": int(res["balance_p"]),
            "gcl": done + 1, "next": GAMER_TIERS[done + 1][1] if done + 1 < len(GAMER_TIERS) else ""}


_game_idx: set = set()


async def ensure_game_index(wk: str) -> None:
    """Is hafte ke game time par index (Top Gamers list fast rahe)."""
    if wk in _game_idx:
        return
    try:
        await users.create_index([(f"gwk.{wk}", -1)])
        _game_idx.add(wk)
    except Exception as e:  # index fail hone se kuch nahi rukna chahiye
        logger.warning("game week index: %s", e)
        _game_idx.add(wk)


def level_best(u: dict) -> int:
    """User ka sabse bada level (round badalne par bhi yaad) — frame aur kam App kharch isi se."""
    done = [int(x) for x in (u.get("lv_done") or []) if str(x).lstrip("-").isdigit()]
    return max([int(u.get("lv_best") or 0)] + done)


async def level_counts(u: dict) -> tuple:
    """Is round ki ginti: task, spin, entry, refer (round shuru hone ke baad kitne)."""
    tasks = int(u.get("task_n") or 0)
    if ad_done is not None:     # purane users: task_n field nahi tha — ad_done se bhi gino (jo zyada ho)
        tasks = max(tasks, await ad_done.count_documents({"uid": u["_id"]}))
    raw = {"t": tasks, "s": int(u.get("spin_n") or 0), "e": int(u.get("entry_n") or 0), "r": int(u.get("ref_count") or 0)}
    base = u.get("lv_bq") or {}
    return {k: max(0, raw[k] - int(base.get(k) or 0)) for k in REQ_KEYS}, raw


async def level_core(uid: int, idx: int) -> dict:
    """Level badhne ka bonus (har round me ek baar). Aakhri level claim hote hi naya round: progress 0 se."""
    if not 1 <= idx < len(LEVELS):
        return {"status": "bad"}
    u = await users.find_one({"_id": uid})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    if not u.get("verified"):
        return {"status": "unverified"}
    lv, cyc, base = LEVELS[idx], int(u.get("lv_cyc") or 1), int(u.get("lv_base") or 0)
    if int(u.get("earned_p", 0)) - base < lv["p"]:
        return {"status": "low"}
    have, _raw = await level_counts(u)
    miss = {k: int(lv["rq"].get(k, 0)) - have[k] for k in REQ_KEYS if have[k] < int(lv["rq"].get(k, 0))}
    if miss:
        return {"status": "reqs", "miss": miss, "have": have, "need": lv["rq"]}
    done = set(u.get("lv_done") or [])
    last = idx == len(LEVELS) - 1
    if last and any(i not in done for i in range(1, idx)):
        return {"status": "lower"}          # pehle neeche wale level claim karo
    r = await users.update_one({"_id": uid, "lv_cyc": u.get("lv_cyc"), "lv_done": {"$ne": idx}},
                               {"$addToSet": {"lv_done": idx}, "$max": {"lv_best": idx}})
    if r.modified_count == 0:
        return {"status": "already"}
    try:
        site_app.level_changed(uid, idx)      # Top list / profile frame
    except Exception:
        pass
    tag = f"{uid}:{idx}" if cyc == 1 else f"{uid}:c{cyc}:{idx}"
    if lv["s"] > 0:
        await grant_spins(uid, lv["s"], f"lv:{tag}", "level")
    if lv.get("pt", 0) > 0:
        await wallet_apply(uid, lv["pt"], "level", ref=f"lvp:{tag}", note=f"Level {lv['n']}")
    new_round = False
    if last:   # 🔁 saare badge poore — naya round, nayi kamai se dobara
        uu = await users.find_one({"_id": uid}) or {}
        _h, raw_now = await level_counts(uu) if uu else ({}, {k: 0 for k in REQ_KEYS})
        await users.update_one({"_id": uid, "lv_cyc": u.get("lv_cyc")},
                               {"$set": {"lv_cyc": cyc + 1, "lv_base": int(uu.get("earned_p", 0)), "lv_done": [],
                                         "lv_bq": raw_now}})
        new_round = True
    invalidate_user(uid)
    site_invalidate(uid)
    return {"status": "ok", "spins": lv["s"], "points": lv.get("pt", 0), "name": lv["n"], "new_round": new_round, "idx": idx,
            "app_fee": app_fee_bp(idx) / 100}


_daily_spin_seen: dict = {}


async def daily_free_spin(uid: int) -> int:
    """App/Mini App khulte hi roz 1 free spin (IST din me ek baar). Memory cache = DB par load nahi."""
    if DAILY_FREE_SPINS <= 0:
        return 0
    day = today_ist()
    if _daily_spin_seen.get(uid) == day:
        return 0
    u = await get_user_cached(uid)
    if not u or u.get("banned") or not u.get("verified"):
        return 0
    if len(_daily_spin_seen) > 100000:
        _daily_spin_seen.clear()
    _daily_spin_seen[uid] = day
    return DAILY_FREE_SPINS if await grant_spins(uid, DAILY_FREE_SPINS, f"dfs:{uid}:{day}", "daily free") else 0


async def buy_ticket_core(uid: int) -> dict:
    """N spin dekar 1 giveaway chance (🎟) kharido."""
    u, err = await _site_user_ok(uid)
    if err:
        return err
    gw = await get_giveaway()
    if not gw or gw.get("closing") or entries_closed(gw):
        return {"status": "no_giveaway"}
    today = today_ist()
    shop = u.get("shop") or {}
    n = int(shop.get("n", 0)) if shop.get("d") == today else 0
    if n >= SHOP_MAX_PER_DAY:
        return {"status": "limit"}
    r = await users.update_one(
        {"_id": uid, "spins": {"$gte": SHOP_SPINS_PER_TICKET}},
        {"$inc": {"spins": -SHOP_SPINS_PER_TICKET}, "$set": {"shop": {"d": today, "n": n + 1}}},
    )
    if r.modified_count == 0:
        return {"status": "low", "need": SHOP_SPINS_PER_TICKET}
    if await has_entered(uid):
        await entries.update_one({"_id": uid}, {"$inc": {"tickets": 1}})
    else:
        await users.update_one({"_id": uid}, {"$inc": {"bonus_tickets": 1}})
    invalidate_user(uid)
    site_invalidate(uid)
    return {"status": "ok", "left_today": SHOP_MAX_PER_DAY - (n + 1)}


_seen_site: dict = {}


async def site_notify_admin(text: str) -> None:
    """App ke Publisher requests / messages admin ko Telegram par bhejta hai."""
    await deliver(ADMIN_ID, lambda cid: bot.send_message(cid, text))


async def site_seen(uid: int) -> int:
    """Mini App kholne par last_seen update (30 min me ek baar) — taaki active user ko 'wapas aao' DM na jaye."""
    now = time.monotonic()
    if now - _seen_site.get(uid, -1e9) < 1800:
        return
    if len(_seen_site) > 50000:
        _seen_site.clear()
    _seen_site[uid] = now
    await users.update_one({"_id": uid}, {"$set": {"last_seen": now_utc(), "nudge_n": 0, "inact_warn": False, "slim": False}})
    return await comeback_claim(uid)


_recent_paid = {"t": 0.0, "v": []}


async def recent_paid() -> list:
    """Live payout ticker — pichhle 6 payments (poora naam, 60 sec cache)."""
    if time.monotonic() - _recent_paid["t"] < 60:
        return _recent_paid["v"]
    rows = []
    cur = withdrawals.find({"status": {"$in": ["paid", "confirmed"]}}, {"name": 1, "amount_p": 1, "paid_at": 1}).sort("paid_at", -1).limit(6)
    async for d in cur:
        at = d.get("paid_at")
        rows.append({"name": disp_name(d.get("name")), "amount_p": int(d.get("amount_p", 0)), "at": at.isoformat() if at else None})
    _recent_paid.update(t=time.monotonic(), v=rows)
    return rows


async def check_ref_fraud(ref: int) -> None:
    """Ek referrer ke 1 ghante me bahut zyada naye dost = shak (admin ko alert)."""
    try:
        n = await users.count_documents({"ref_by": ref, "ref_at": {"$gte": now_utc() - timedelta(hours=1)}})
        if n >= FRAUD_REFS_PER_HOUR:
            r = await users.find_one({"_id": ref}, {"name": 1}) or {}
            await alert_admin(
                f"fraud:{ref}:{today_ist()}",
                f"🚨 <b>Refer fraud ka shak</b>\n\n👤 {mention(ref, r.get('name'))} (<code>{ref}</code>)\n"
                f"⏱ 1 ghante me <b>{n}</b> naye dost\n\nCheck: <code>/user {ref}</code>  ·  Ban: <code>/ban {ref}</code>",
                cooldown=86400,
            )
    except Exception:
        logger.exception("check_ref_fraud")


NUDGE_STAGES = ((168, 3), (72, 2), (24, 1))   # (ghante inactive, stage) — bada stage pehle
COMEBACK_SPINS = int(os.getenv("COMEBACK_SPINS", "2"))      # 7 din baad wapas aane par
COMEBACK_DAYS = 3                                          # bonus kitne din tak wait karega


async def comeback_claim(uid: int) -> int:
    """'Wapas aao' bonus: 7 din wale message ke baad user aaya to spin do (ek hi baar). Return: kitni spin."""
    now = now_utc()
    r = await users.find_one_and_update({"_id": uid, "comeback.at": {"$gte": now - timedelta(days=COMEBACK_DAYS)}},
                                        {"$unset": {"comeback": ""}})
    if not r:
        return 0
    cb = r.get("comeback") or {}
    n = int(cb.get("n") or 0)
    at = cb.get("at")
    key = f"cbk:{uid}:{at.isoformat() if hasattr(at, 'isoformat') else at}"
    if n <= 0 or not await grant_spins(uid, n, key, "comeback"):
        return 0
    spawn(deliver(uid, lambda cid: bot.send_message(
        cid, f"🎉 <b>Wapas aane ka bonus!</b> +{n} free spin aapke account me 🎡\nAaj ka Daily Bonus bhi le lo 🎁")))
    return n


def nudge_text(stage: int, extra: str = "") -> str:
    if stage == 1:
        return "👋 <b>Wapas aao!</b>\n\nAaj ka <b>Daily Bonus</b> aur free <b>spin</b> ready hai 🎡"
    if stage == 2:
        return "🎁 <b>Aapke liye free spin!</b>\n\n3 din ho gaye — app kholo aur spin ghumao 🎡" + extra
    return "💛 <b>Hum aapko miss kar rahe hain</b>\n\nNaye tasks aur giveaway wait kar rahe hain. Wapas aao 👇" + extra


async def nudge_once() -> int:
    """Gayab users ko Day-1 / 3 / 7 par ek chhota DM (3 aur 7 par +1 free spin). Max NUDGE_PER_RUN."""
    now = now_utc()
    budget, sent = NUDGE_PER_RUN, 0
    markup = kb([btn("🎁 " + sc("app kholo"), web_app=WEBSITE_URL)], [btn("🔕 " + sc("reminder band karo"), "nd:off")])
    for hours, stage in NUDGE_STAGES:
        if budget <= 0:
            break
        or_ = [{"nudge_n": {"$exists": False}}, {"nudge_n": {"$lt": stage}}]
        flt = {
            "junk": {"$ne": True}, "banned": {"$ne": True}, "nudge_off": {"$ne": True}, "verified": True, "$or": or_,
            "last_seen": {"$lt": now - timedelta(hours=hours), "$gte": now - timedelta(days=30)},
        }
        ids = [d["_id"] async for d in users.find(flt, {"_id": 1}).limit(budget)]
        for uid in ids:
            r = await users.update_one({"_id": uid, "$or": or_}, {"$set": {"nudge_n": stage}})
            if r.modified_count == 0:
                continue
            budget -= 1
            extra = ""
            if stage >= 3 and COMEBACK_SPINS > 0:      # 7 din: bonus tabhi jab wapas aaye
                await users.update_one({"_id": uid}, {"$set": {"comeback": {"n": COMEBACK_SPINS, "at": now}}})
                extra = (f"\n\n🎁 <b>Wapas aao bonus:</b> aaj app kholo — <b>{COMEBACK_SPINS} free spin</b> turant milegi "
                         f"({COMEBACK_DAYS} din tak).")
                if uid < APP_UID_BASE:
                    app_push("🎁 Wapas aao bonus ready", f"Aaj app kholo — {COMEBACK_SPINS} free spin turant", "/", [uid])
            elif stage >= 2 and await grant_spins(uid, 1, f"comeback:{uid}:{stage}", "comeback"):
                extra = "\n\n🎡 <b>+1 free spin</b> aapke account me add ho gayi!"
            await bulk_limiter.wait()
            res = await deliver(uid, lambda cid, st=stage, ex=extra: bot.send_message(cid, nudge_text(st, ex), reply_markup=markup))
            if res == JUNK:
                await mark_junk(uid)
            sent += 1
    return sent


async def nudge_loop() -> None:
    while True:
        await asyncio.sleep(1800)
        try:
            if 9 <= datetime.now(IST).hour < 21:   # raat me DM nahi
                n = await nudge_once()
                if n:
                    logger.info("nudges sent: %s", n)
        except Exception:
            logger.exception("nudge_loop")


@router.callback_query(F.data == "nd:off")
async def cb_nudge_off(cb: CallbackQuery):
    await users.update_one({"_id": cb.from_user.id}, {"$set": {"nudge_off": True}})
    await cb.answer("🔕 Ab 'wapas aao' reminder nahi aayenge", show_alert=True)


async def spin_after(uid: int, name, n: int, prize: int, label: str) -> None:
    try:
        await spin_log.insert_one({"_id": f"{uid}:{n}", "uid": uid, "name": name, "p": prize, "label": label, "n": n + 1, "at": now_utc()})
    except DuplicateKeyError:
        pass
    except Exception:
        logger.exception("spin_log")
    if prize >= 500:
        await safe_log(f"🎡 <b>Spin Win</b>\n\n{mention(uid, name)} (<code>{uid}</code>)\n🏆 <b>{esc(label)}</b> · spin #{n + 1}")


def spin_open_url() -> str:
    return WEBSITE_URL + ("&" if "?" in WEBSITE_URL else "?") + "spin=1"


def spin_btn_row() -> list:
    return [btn("🎡 " + sc("spin karo"), web_app=spin_open_url())]


# ---------------------------------------------------------------- withdraw gate (chhupa rule)
WD_COUNT_STATUS = ["pending", "paid", "confirmed", "disputed"]     # reject wale gine nahi jate
# v49: 📱 ek phone se sirf ek account ka withdraw free. Doosra account ₹40 (Asad ki UPI) + UTR + admin approve se khulta hai.
PHONE_WD_LOCK = os.getenv("PHONE_WD_LOCK", "1") != "0"
WD_UNLOCK_FEE_RS = int(os.getenv("WD_UNLOCK_FEE_RS", "40") or 40)
WD_UNLOCK_UPI = os.getenv("WD_UNLOCK_UPI", "8272866881@fam").strip()
WD_UNLOCK_DAY_MAX = 5        # ek din me itni hi UTR request


async def starter_info(uid: int, u: Optional[dict] = None) -> dict:
    """Pehla ₹10 withdraw: kya available hai, kitna progress. avail=False ho gaya to normal rule (₹50 + dost)."""
    if STARTER_WD_P <= 0:
        return {"avail": False}
    u = u or await users.find_one({"_id": uid}) or {}
    if u.get("starter_done"):
        return {"avail": False}
    if await withdrawals.find_one({"uid": uid, "status": {"$in": WD_COUNT_STATUS}}, {"_id": 1}):
        return {"avail": False}               # pehle kabhi withdraw ho chuka = starter nahi
    g = await google_ok(uid)
    bal = int(u.get("balance_p") or 0)
    if WD_ALT_ON:                             # v38: 1 dost YA 3 task + 3 din + 10 spin
        a = await wd_alt(uid, u)
        return {"avail": True, "ready": a["ok"] and g and bal >= STARTER_WD_P, "amount_p": STARTER_WD_P, "google": g,
                "balance_ok": bal >= STARTER_WD_P, **{k: a[k] for k in ("days", "need_days", "tasks", "need_tasks", "spins",
                                                                       "need_spins", "refs", "pending")}, "alt": True}
    days = max(int(u.get("dbn") or 0), int(u.get("best_streak") or 0))
    tasks = int(u.get("task_n") or 0)
    if tasks < STARTER_TASKS and ad_done is not None:
        tasks = max(tasks, await ad_done.count_documents({"uid": uid}, limit=STARTER_TASKS))
    ready = days >= STARTER_DAYS and tasks >= STARTER_TASKS and g and bal >= STARTER_WD_P
    return {"avail": True, "ready": ready, "amount_p": STARTER_WD_P, "days": min(days, STARTER_DAYS), "need_days": STARTER_DAYS,
            "tasks": min(tasks, STARTER_TASKS), "need_tasks": STARTER_TASKS, "google": g, "balance_ok": bal >= STARTER_WD_P}


def starter_bill(net_p: int) -> dict:
    """Pehla withdraw: koi charge nahi."""
    return {"gross_p": net_p, "net_p": net_p, "fee_p": 0, "platform_p": 0, "app_p": 0, "server_p": 0,
            "pct": [0, 0, 0], "on_top": False, "starter": True}


async def wd_alt(uid: int, u: Optional[dict] = None) -> dict:
    """v38: pichle withdraw ke baad — naya pakka dost ya (task + Daily Bonus din + spin). Pehle withdraw par account ki shuruaat se."""
    u = u or await users.find_one({"_id": uid}) or {}
    sn = u.get("wd_snap") or {}
    t = max(0, int(u.get("task_n") or 0) - int(sn.get("t") or 0))
    if not sn and t < WD_ALT_TASKS and ad_done is not None:
        t = max(t, await ad_done.count_documents({"uid": uid}, limit=WD_ALT_TASKS))
    d = max(0, int(u.get("dbn") or 0) - int(sn.get("d") or 0))
    sp = max(0, int(u.get("spin_n") or 0) - int(sn.get("s") or 0))
    e = max(0, int(u.get("entry_n") or 0) - int(sn.get("e") or 0))
    at = sn.get("at")
    flt = {"ref": uid, "status": "credited"}
    if at:
        flt["credited_at"] = {"$gt": at}
    refs = await referrals.count_documents(flt, limit=1)
    pend = await referrals.count_documents({"ref": uid, "status": {"$in": ["pending", "settling"]}}, limit=50)
    if at:      # v43: doosra withdraw aur aage — 5 task + 5 din + 2 entry
        act = t >= WD2_TASKS and d >= WD2_DAYS and e >= WD2_ENTRIES
        return {"ok": refs >= 1 or act, "refs": refs, "pending": pend, "next": True,
                "tasks": min(t, WD2_TASKS), "need_tasks": WD2_TASKS, "days": min(d, WD2_DAYS), "need_days": WD2_DAYS,
                "entries": min(e, WD2_ENTRIES), "need_entries": WD2_ENTRIES, "spins": 0, "need_spins": 0}
    act = t >= WD_ALT_TASKS and d >= WD_ALT_DAYS and sp >= WD_ALT_SPINS
    return {"ok": refs >= 1 or act, "refs": refs, "pending": pend, "next": False,
            "tasks": min(t, WD_ALT_TASKS), "need_tasks": WD_ALT_TASKS, "days": min(d, WD_ALT_DAYS), "need_days": WD_ALT_DAYS,
            "spins": min(sp, WD_ALT_SPINS), "need_spins": WD_ALT_SPINS, "entries": 0, "need_entries": 0}


async def wd_snap_set(uid: int) -> None:
    """Withdraw request bante hi gintiyan yaad rakho — agla withdraw inke BAAD wale kaam se khulega."""
    try:
        u = await users.find_one({"_id": uid}, {"task_n": 1, "dbn": 1, "spin_n": 1, "entry_n": 1}) or {}
        await users.update_one({"_id": uid}, {"$set": {"wd_snap": {"t": int(u.get("task_n") or 0), "d": int(u.get("dbn") or 0),
                                                                    "s": int(u.get("spin_n") or 0), "e": int(u.get("entry_n") or 0),
                                                                    "at": now_utc()}}})
    except Exception:
        logger.exception("wd_snap")


async def wd_info(uid: int) -> dict:
    """🔁 Refer loop (WD_REF_EVERY=3): withdraw #1 par WD_MIN_ACTIVE_REFS dost, #2 #3 free, #4 par WD_NEXT_REFS
    naya dost (jo pichli 'dost wali' withdraw ke baad pakka hua — free withdraw ke beech laya dost bhi ginta hai)."""
    times = [w.get("created_at") async for w in
             withdrawals.find({"uid": uid, "status": {"$in": WD_COUNT_STATUS}, "starter": {"$ne": True}},
                              {"created_at": 1}).sort("created_at", 1).limit(1000)]
    n = len(times)
    pos = n % WD_REF_EVERY
    pend = await referrals.count_documents({"ref": uid, "status": {"$in": ["pending", "settling"]}})
    if pos:                                   # free baari — dost ki zaroorat nahi
        return {"need": 0, "have": 0, "pending": pend, "next": True, "free_left": WD_REF_EVERY - pos, "wd_n": n,
                "every": WD_REF_EVERY}
    if n == 0:
        need, flt, nxt = WD_MIN_ACTIVE_REFS, {"ref": uid, "status": "credited"}, False
    else:
        gated = times[((n - 1) // WD_REF_EVERY) * WD_REF_EVERY]      # pichli 'dost wali' withdraw
        need, nxt = WD_NEXT_REFS, True
        flt = {"ref": uid, "status": "credited", "credited_at": {"$gt": gated}} if gated else {"ref": uid, "status": "credited"}
    have = await referrals.count_documents(flt) if need > 0 else 0
    return {"need": need, "have": have, "pending": pend, "next": nxt, "free_left": 0, "wd_n": n, "every": WD_REF_EVERY}


def wd_bill(amount_p: int, level_idx: int, on_top: bool = False) -> dict:
    """🧾 Withdraw ka bill. on_top=False: balance me se charges kat ke baaki milta hai (UPI/Bank/Mobile).
    on_top=True: Google Play code ki poori value milti hai, charges upar se balance se katte hain."""
    bps = (WD_FEE_BP[0], app_fee_bp(level_idx), WD_FEE_BP[2])
    parts = [(amount_p * bp + 5000) // 10000 for bp in bps]
    fee = sum(parts)
    if on_top:
        gross, net = amount_p + fee, amount_p
    else:
        fee = min(fee, amount_p)
        gross, net = amount_p, amount_p - fee
    return {"gross_p": gross, "net_p": net, "fee_p": fee, "platform_p": parts[0], "app_p": parts[1], "server_p": parts[2],
            "pct": [bps[0] / 100, bps[1] / 100, bps[2] / 100], "on_top": on_top}


def gplay_bill(bal_p: int, level_idx: int) -> Optional[dict]:
    """Balance me sabse bada Google Play code jo charges ke saath fit ho."""
    best = None
    for d in GPLAY_DENOMS:
        b = wd_bill(d * 100, level_idx, on_top=True)
        if d * 100 >= MIN_WITHDRAW_PAISE and b["gross_p"] <= bal_p:
            best = b
    return best


async def phone_siblings(uid: int) -> set:
    """v49: is account ke saath kabhi bhi EK hi phone (install ID) par chale doosre accounts."""
    devs: set = set()
    u = await users.find_one({"_id": uid}, {"devs": 1}) or {}
    devs |= {d for d in (u.get("devs") or []) if d}
    if dev_links is not None:
        async for d in dev_links.find({"uids": uid}, {"_id": 1}).limit(60):
            devs.add(d["_id"])
    col = (site_ctx.get("db") or {}).get("app_accounts")
    if col is not None and uid >= APP_UID_BASE:
        acc = await col.find_one({"_id": uid}, {"device": 1})
        if acc and acc.get("device"):
            devs.add(acc["device"])
    if not devs:
        return set()
    dl = list(devs)[:80]
    sib: set = set()
    if dev_links is not None:
        async for d in dev_links.find({"_id": {"$in": dl}}, {"uids": 1}):
            sib |= {int(x) for x in (d.get("uids") or []) if isinstance(x, int)}
    async for d in users.find({"devs": {"$in": dl}}, {"_id": 1}).limit(60):
        sib.add(int(d["_id"]))
    if col is not None:
        async for d in col.find({"device": {"$in": dl}}, {"_id": 1}).limit(30):
            if isinstance(d.get("_id"), int):
                sib.add(int(d["_id"]))
    sib.discard(uid)
    return sib


async def phone_wd_lock(uid: int) -> Optional[dict]:
    """v49: is phone se pehle kisi DOOSRE account ka withdraw ho chuka hai -> is account ka withdraw band
    (ek baar patti lagi to rehti hai — data clear karke bhi nahi hatti). Khulta hai: ₹40 + UTR -> admin approve, ya /wdunlock."""
    if not PHONE_WD_LOCK:
        return None
    u = await users.find_one({"_id": uid}, {"wd_unlock": 1, "wd_lock": 1, "dup_ok": 1, "name": 1}) or {}
    if u.get("wd_unlock") or u.get("dup_ok"):
        return None
    lock = u.get("wd_lock")
    if not lock:
        sibs = await phone_siblings(uid)
        if not sibs:
            return None
        other = await withdrawals.find_one({"uid": {"$in": list(sibs)}, "status": {"$in": WD_COUNT_STATUS}},
                                           {"uid": 1, "name": 1, "created_at": 1}, sort=[("created_at", 1)])
        if not other:
            return None
        mine = await withdrawals.find_one({"uid": uid, "status": {"$in": WD_COUNT_STATUS}}, {"created_at": 1},
                                          sort=[("created_at", 1)])
        if mine and mine.get("created_at") and other.get("created_at") and mine["created_at"] <= other["created_at"]:
            return None          # is phone par pehla withdraw isi account ka tha — ye free wala hai
        lock = {"at": now_utc(), "other": int(other["uid"]), "other_name": (other.get("name") or "")[:40]}
        await users.update_one({"_id": uid, "wd_lock": {"$exists": False}}, {"$set": {"wd_lock": lock}})
        invalidate_user(uid)
        spawn(alert_admin(f"wdlock:{uid}",
                          f"📱 <b>Ek phone, doosra withdraw roka</b>: {mention(uid, u.get('name'))} (<code>{uid}</code>) — is phone se "
                          f"pehle {mention(lock['other'], lock['other_name'])} (<code>{lock['other']}</code>) ka withdraw ho chuka hai.\n"
                          f"User ₹{WD_UNLOCK_FEE_RS} bhej kar UTR daal sakta hai. Free kholna ho to: <code>/wdunlock {uid}</code>",
                          cooldown=86400))
    req = await wd_unlocks.find_one({"uid": uid}, {"status": 1, "utr": 1, "note": 1}, sort=[("at", -1)]) if wd_unlocks is not None else None
    return {"status": "phone_lock", "other_name": short_name(lock.get("other_name")), "fee_rs": WD_UNLOCK_FEE_RS,
            "upi": WD_UNLOCK_UPI, "qr": "/brand/unlock_qr.png",
            "req": (req or {}).get("status") or "", "req_note": (req or {}).get("note") or ""}


async def wd_unlock_core(uid: int, utr: str) -> dict:
    """v49: user ne ₹40 bhej kar UTR daala -> seedha Asad (ADMIN_ID) ke paas Approve / Reject. Kuch bhi apne aap nahi khulta."""
    utr = re.sub(r"[\s\-]", "", str(utr or "")).upper()[:40]
    if not re.fullmatch(r"[A-Z0-9]{10,30}", utr):
        return {"status": "bad_utr"}
    u = await users.find_one({"_id": uid}, {"name": 1, "username": 1, "wd_lock": 1, "wd_unlock": 1, "banned": 1}) or {}
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    if u.get("wd_unlock") or not u.get("wd_lock"):
        return {"status": "not_locked"}
    if await wd_unlocks.find_one({"uid": uid, "status": "pending"}, {"_id": 1}):
        return {"status": "pending"}
    if await wd_unlocks.count_documents({"uid": uid, "at": {"$gte": now_utc() - timedelta(days=1)}}) >= WD_UNLOCK_DAY_MAX:
        return {"status": "too_many"}
    rid = f"{uid}-{int(time.time() * 1000)}"
    doc = {"_id": rid, "uid": uid, "name": u.get("name"), "username": u.get("username"), "utr": utr, "fee_rs": WD_UNLOCK_FEE_RS,
           "upi": WD_UNLOCK_UPI, "other": (u.get("wd_lock") or {}).get("other"), "status": "pending", "at": now_utc()}
    try:
        await wd_unlocks.insert_one(doc)
    except DuplicateKeyError:
        return {"status": "utr_used"}
    site_invalidate(uid)
    spawn(notify_wd_unlock(doc))
    return {"status": "ok"}


async def notify_wd_unlock(d: dict) -> None:
    lk = d.get("other")
    text = (f"💳 <b>₹{d.get('fee_rs', WD_UNLOCK_FEE_RS)} withdraw unlock request</b>\n\n"
            f"👤 {mention(d['uid'], d.get('name'))} (<code>{d['uid']}</code>)\n"
            f"🧾 UTR: <code>{esc(d['utr'])}</code>\n"
            f"📱 Is phone ka pehla withdraw wala account: <code>{lk}</code>\n"
            f"🏦 UPI: <code>{esc(d.get('upi') or '')}</code>\n"
            f"🕒 {fmt_ist(d['at'])}\n\n"
            "Apne UPI app me ye UTR aur ₹ ki rakam check karke hi <b>Approve</b> dabayein.")
    markup = kb([btn("✅ Paisa mila — kholo", f"wu:y:{d['_id']}"), btn("❌ Nahi mila", f"wu:n:{d['_id']}")])
    await deliver_result(ADMIN_ID, lambda cid: bot.send_message(cid, text, reply_markup=markup))


@tx
async def wd_unlock_tell(uid: int, ok: bool, note: str = "") -> None:
    if ok:
        txt = ("✅ <b>Withdraw khul gaya!</b>\n\nAapka ₹" + str(WD_UNLOCK_FEE_RS) + " mil gaya. Ab is account se bhi withdraw kar sakte ho — "
               "baaki withdraw ke normal rules (dost / kaam / Sunday) pehle jaise lagu hain 🙂")
    else:
        txt = ("❌ <b>Unlock request nahi maani gayi</b>\n\nDiye gaye UTR par ₹" + str(WD_UNLOCK_FEE_RS) + " nahi mila."
               + (f"\n📝 {esc(note)}" if note else "") + "\nSahi UTR ke saath dobara bhejo, ya support se baat karo: " + esc(SUPPORT_USERNAME))
    await deliver(uid, lambda cid: bot.send_message(cid, txt))


@router.callback_query(F.data.startswith("wu:"))
async def cb_wd_unlock(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("Sirf owner", show_alert=True)
        return
    parts = (cb.data or "").split(":", 2)
    if len(parts) != 3:
        await cb.answer()
        return
    ok = parts[1] == "y"
    d = await wd_unlocks.find_one_and_update({"_id": parts[2], "status": "pending"},
                                             {"$set": {"status": "approved" if ok else "rejected", "done_at": now_utc(),
                                                       "by": cb.from_user.id}})
    if not d:
        await cb.answer("Pehle hi ho chuka", show_alert=True)
        return
    if ok:
        await users.update_one({"_id": d["uid"]}, {"$set": {"wd_unlock": True, "wd_unlock_at": now_utc(), "wd_unlock_by": "utr"}})
    invalidate_user(d["uid"])
    site_invalidate(d["uid"])
    spawn(wd_unlock_tell(d["uid"], ok))
    await cb.answer("✅ Ho gaya")
    try:
        await cb.message.edit_text((cb.message.html_text or "") + ("\n\n✅ <b>Approve kiya — withdraw khul gaya</b>" if ok
                                                                   else "\n\n❌ <b>Reject kiya</b>"))
    except TelegramAPIError:
        pass


@router.message(Command("wdunlock"))
async def cmd_wdunlock(m: Message, command: CommandObject):
    """v49: /wdunlock ID — bina ₹40 ke is account ka withdraw kholo (jaise ghar ka ek phone, asli alag log)."""
    if not is_admin(m.from_user.id):
        return
    uid = parse_uid(command)
    if uid is None:
        await m.answer("Use: <code>/wdunlock 123456789</code> — 'ek phone, doosra withdraw' wali rok hatao (free)")
        return
    r = await users.update_one({"_id": uid}, {"$set": {"wd_unlock": True, "wd_unlock_at": now_utc(), "wd_unlock_by": "admin"}})
    invalidate_user(uid)
    site_invalidate(uid)
    if r.matched_count:
        spawn(wd_unlock_tell(uid, True))
    await m.answer("✅ Is account ka withdraw khol diya." if r.matched_count else "❌ Ye user nahi mila.")


# ---------------------------------------------------------------- v90: 💰 hafte ka khazana (withdraw kamai ki had me)
# Asad: "paise dunga lekin had me — ek saath 10 log aa gaye to kahan se dunga". Har hafte (Som–Ravi, IST) ka khazana =
# pichle hafton ki ad kamai ka WD_POOL_SHARE (50%) + admin ka apna daala paisa − jitna withdraw ho chuka. Khazana kam ho to
# user line me (#N) — bharte hi bot message. Har level ki hafte ki had alag. /payout se dekho / asli kamai daalo.
WD_POOL_SHARE = min(1.0, max(0.0, float(os.getenv("WD_POOL_SHARE", "0.5") or 0.5)))
USD_INR = float(os.getenv("USD_INR", "85") or 85)
AG_EST_RW_CPM = float(os.getenv("AG_EST_RW_CPM", "0.5") or 0.5)      # andaza: $ har 1000 inaam wale ad par (asli /payout se)
AG_EST_TASK_USD = float(os.getenv("AG_EST_TASK_USD", "0.01") or 0.01)
WD_WEEK_CAP_RS = [int(x) for x in os.getenv("WD_WEEK_CAP_RS", "50,100,150,200,200,300,300,400,400,500").split(",") if x.strip().isdigit()] or [50]
WD_HOLD_H = 48            # khazana bharne par line wale ki baari itne ghante pakki
_pool_cache: dict = {"t": 0.0, "v": None}


def wk_start(dt: Optional[datetime] = None) -> datetime:
    """IST hafte (Somvaar 00:00) ki shuruaat — UTC me."""
    d = (dt or now_utc()).astimezone(IST)
    m = (d - timedelta(days=d.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    return m.astimezone(timezone.utc)


def wk_key(dt: datetime) -> str:
    return dt.astimezone(IST).strftime("%Y%m%d")


def week_cap_p(lvl: int) -> int:
    return WD_WEEK_CAP_RS[max(0, min(int(lvl), len(WD_WEEK_CAP_RS) - 1))] * 100


def wd_pool_db():
    return config.database["wd_queue"]


async def wk_est_usd(start: datetime) -> float:
    """Ek hafte ki kamai ka andaza — sirf server ki pakki gintiyan (inaam wale ad ka claim, AdsGram task / bot)."""
    days = [(start + timedelta(days=i)).astimezone(IST).strftime("%Y%m%d") for i in range(7)]
    rw = 0
    ar = config.database["ad_rewards"]
    for dy in days:
        try:
            async for d in await ar.aggregate([{"$match": {"_id": {"$regex": f":{dy}$"}}}, {"$group": {"_id": None, "n": {"$sum": "$n"}}}]):
                rw += int(d.get("n") or 0)
        except Exception:
            logger.exception("khazana: inaam wale ad ki ginti nahi hui")
    tk = bs = 0
    for dy in [(start + timedelta(days=i)).astimezone(IST).strftime("%Y-%m-%d") for i in range(7)] + days:
        st = await config.find_one({"_id": f"agstat:{dy}"}) or {}
        tk += int(st.get("tk_paid") or 0) + int(st.get("bot_paid") or 0)
        bs += int(st.get("bot_sent") or 0)
    return round((rw + bs) * AG_EST_RW_CPM / 1000 + tk * AG_EST_TASK_USD, 4)


async def pool_state(fresh: bool = False) -> dict:
    if not fresh and _pool_cache["v"] and time.monotonic() - _pool_cache["t"] < 60:
        return _pool_cache["v"]
    cur = wk_start()
    d = await config.find_one({"_id": "wdpool"})
    if not d:
        d = {"_id": "wdpool", "on": True, "start": wk_key(cur), "weeks": {}, "topup_p": 0, "at": now_utc()}
        await config.update_one({"_id": "wdpool"}, {"$setOnInsert": d}, upsert=True)
        d = await config.find_one({"_id": "wdpool"}) or d
    start = datetime.strptime(d.get("start") or wk_key(cur), "%Y%m%d").replace(tzinfo=IST).astimezone(timezone.utc)
    weeks = dict(d.get("weeks") or {})
    budget, rows, w = 0, [], start - timedelta(days=7)        # system shuru hone se pehle wala hafta bhi ginta hai
    changed = {}
    while w < cur:
        k = wk_key(w)
        e = weeks.get(k) or {}
        if "usd" in e and (e.get("src") == "admin" or e.get("final")):
            usd = float(e["usd"])
        else:
            usd = await wk_est_usd(w)
            changed[f"weeks.{k}"] = {"usd": usd, "src": "est", "final": True}
        add = int(round(WD_POOL_SHARE * usd * USD_INR * 100))
        budget += add
        rows.append((k, usd, (e.get("src") if "usd" in e and e.get("src") == "admin" else "est"), add))
        w += timedelta(days=7)
    if changed:
        await config.update_one({"_id": "wdpool"}, {"$set": changed})
    budget += int(d.get("topup_p") or 0)
    used = 0
    async for g in await withdrawals.aggregate([{"$match": {"created_at": {"$gte": start}, "status": {"$in": WD_COUNT_STATUS}}},
                                          {"$group": {"_id": None, "s": {"$sum": {"$ifNull": ["$gross_p", "$amount_p"]}}}}]):
        used = int(g.get("s") or 0)
    v = {"on": d.get("on", True) is not False, "budget_p": budget, "used_p": used, "avail_p": budget - used,
         "start": d.get("start"), "rows": rows[-6:], "topup_p": int(d.get("topup_p") or 0),
         "this_est": await wk_est_usd(cur)}
    _pool_cache.update(t=time.monotonic(), v=v)
    return v


async def wd_limit(uid: int, u: dict, need_p: int) -> tuple:
    """(kitna tak nikal sakta hai, rukawat). Rukawat: weekcap (level ki hafte ki had) ya pool (khazana khali → line)."""
    if u.get("wd_free"):                  # v90.4: admin ka "bina rok" user — khazana / hafte ki had nahi
        return None, None
    st = await pool_state()
    if not st["on"]:
        return None, None
    lvl = level_best(u)
    ws = wk_start()
    mine = 0
    async for g in await withdrawals.aggregate([{"$match": {"uid": uid, "created_at": {"$gte": ws}, "status": {"$in": WD_COUNT_STATUS}}},
                                          {"$group": {"_id": None, "s": {"$sum": {"$ifNull": ["$gross_p", "$amount_p"]}}}}]):
        mine = int(g.get("s") or 0)
    cap = week_cap_p(lvl)
    cap_left = cap - mine
    if cap_left < need_p:
        nxt = (ws + timedelta(days=7)).astimezone(IST).strftime("%d %b")
        return 0, {"status": "weekcap", "cap_p": cap, "used_p": mine, "lvl": LEVELS[min(lvl, len(LEVELS) - 1)]["n"], "next_day": nxt}
    q = wd_pool_db()
    now = now_utc()
    me = await q.find_one({"_id": uid})
    ahead, pos = 0, 1
    async for e in q.find({}).sort("at", 1):
        if e["_id"] == uid:
            break
        n_at = e.get("notified")
        if n_at and now - _aware(n_at) > timedelta(hours=WD_HOLD_H):
            continue
        if me is None or _aware(e["at"]) <= _aware(me["at"]):
            ahead += int(e.get("need_p") or 0)
            pos += 1
    room = st["avail_p"] - ahead
    if room < need_p:
        if me is None:
            await q.update_one({"_id": uid}, {"$setOnInsert": {"at": now, "need_p": need_p, "notified": None}}, upsert=True)
        elif int(me.get("need_p") or 0) != need_p:
            await q.update_one({"_id": uid}, {"$set": {"need_p": need_p}})
        return 0, {"status": "pool", "pos": pos, "avail_p": max(0, room), "need_p": need_p}
    return min(cap_left, room), None


async def wd_pool_done(uid: int) -> None:
    """Withdraw ho gaya — line se hatao, khazana dobara gino."""
    try:
        await wd_pool_db().delete_one({"_id": uid})
    except Exception:
        pass
    _pool_cache["t"] = 0.0


async def wdpool_loop() -> None:
    """Har 30 min: khazana bhara to line me sabse pehle wale ko bot message (48 ghante baari pakki)."""
    await asyncio.sleep(120)
    while True:
        try:
            st = await pool_state(True)
            if st["on"]:
                room, now = st["avail_p"], now_utc()
                async for e in wd_pool_db().find({}).sort("at", 1):
                    n_at = e.get("notified")
                    if n_at and now - _aware(n_at) > timedelta(hours=WD_HOLD_H):
                        await wd_pool_db().delete_one({"_id": e["_id"]})      # baari nikal gayi — dobara dabayenge to phir line me
                        continue
                    need = int(e.get("need_p") or 0)
                    if room < need:
                        break
                    room -= need
                    if not n_at:
                        try:
                            await bot.send_message(int(e["_id"]), "✅ <b>Khushkhabri! Aapka withdraw ab khul gaya.</b>\n\n"
                                                                    f"App me <b>Redeem / Withdraw</b> dabao — {WD_HOLD_H} ghante tak aapki baari pakki hai.")
                        except Exception:
                            pass
                        await wd_pool_db().update_one({"_id": e["_id"]}, {"$set": {"notified": now}})
        except Exception:
            logger.exception("wdpool loop")
        await asyncio.sleep(1800)


@router.message(Command("payout"))
async def cmd_payout(m: Message, command: CommandObject):
    """👑 /payout — khazana · /payout 0.54 (pichle hafte ki asli ad kamai $) · /payout rs 100 (apna paisa daalo) · /payout off|on"""
    if not is_admin(m.from_user.id):
        return
    arg = (command.args or "").strip().lower()
    prev = wk_key(wk_start() - timedelta(days=7))
    if arg in ("off", "band", "on", "chalu"):
        on = arg in ("on", "chalu")
        await config.update_one({"_id": "wdpool"}, {"$set": {"on": on}}, upsert=True)
        _pool_cache["t"] = 0.0
        await bot.send_message(m.chat.id, "▶️ Khazana chalu — withdraw kamai ki had me." if on else
                               "⏸ Khazana band — withdraw purane jaisa (bina had). Dhyan: paisa kamai se zyada ja sakta hai.")
        return
    mm = re.fullmatch(r"(?:rs|₹)\s*(-?\d{1,6}(?:\.\d{1,2})?)", arg)
    if mm:
        add = int(round(float(mm.group(1)) * 100))
        await pool_state()
        await config.update_one({"_id": "wdpool"}, {"$inc": {"topup_p": add}}, upsert=True)
        _pool_cache["t"] = 0.0
        await bot.send_message(m.chat.id, f"✅ Khazane me ₹{add / 100:.2f} {'jode' if add >= 0 else 'ghataye'}.")
        arg = ""
    mu = re.fullmatch(r"\$?\s*(\d{1,6}(?:\.\d{1,4})?)\s*\$?", arg)
    if mu:
        usd = float(mu.group(1))
        await pool_state()
        await config.update_one({"_id": "wdpool"}, {"$set": {f"weeks.{prev}": {"usd": usd, "src": "admin", "final": True}}}, upsert=True)
        _pool_cache["t"] = 0.0
        await bot.send_message(m.chat.id, f"✅ Pichle hafte ({prev[6:8]}/{prev[4:6]} wala) ki kamai ${usd} likh di — "
                                          f"khazane me ₹{WD_POOL_SHARE * usd * USD_INR:.2f} ({int(WD_POOL_SHARE * 100)}%).")
    st = await pool_state(True)
    qn = await wd_pool_db().count_documents({})
    rows = "\n".join(f"• {k[6:8]}/{k[4:6]}: ${usd:g} ({'aapne likha' if src == 'admin' else 'andaza'}) → ₹{add / 100:.2f}" for k, usd, src, add in st["rows"]) or "• abhi koi hafta poora nahi hua"
    caps = ", ".join(f"{LEVELS[i]['n']} ₹{WD_WEEK_CAP_RS[min(i, len(WD_WEEK_CAP_RS) - 1)]}" for i in range(min(len(LEVELS), 6)))
    await bot.send_message(m.chat.id, (
        f"💰 <b>Hafte ka khazana</b> — {'✅ chalu' if st['on'] else '⏸ band'}\n\n"
        f"Kul khazana: ₹{st['budget_p'] / 100:.2f} (ad kamai ka {int(WD_POOL_SHARE * 100)}% + aapka daala ₹{st['topup_p'] / 100:.2f})\n"
        f"Ab tak withdraw: ₹{st['used_p'] / 100:.2f}\n<b>Baaki: ₹{st['avail_p'] / 100:.2f}</b> · line me {qn} log\n\n"
        f"Hafte:\n{rows}\nIs hafte ab tak ka andaza: ${st['this_est']:g}\n\n"
        f"Level ki hafte ki had: {caps}…\n\n"
        "• <code>/payout 0.54</code> — AdsGram dashboard me pichle hafte (Som–Ravi) ki asli kamai $ me (andaze ki jagah)\n"
        "• <code>/payout rs 100</code> — apni jeb se ₹100 khazane me\n• <code>/payout off</code> / <code>/payout on</code>"))


async def wd_kd_block(uid: int) -> Optional[dict]:
    """v0 (Asad): withdraw ke liye is hafte Khadaan me Sona jodna zaroori (Admin → ⛏ Khadaan se had / band)."""
    try:
        k = await khadaan.wd_check(uid)
    except Exception:
        logger.exception("wd khadaan check")
        return None
    if k and not k["ok"]:
        return {"status": "need_khadaan", "have": k["have"], "need": k["need"]}
    return None


async def wd_gate(uid: int) -> Optional[dict]:
    if (await users.find_one({"_id": uid}, {"wd_free": 1}) or {}).get("wd_free"):     # v90.4: admin ne "bina rok" kiya
        return None
    kd = await wd_kd_block(uid)
    if kd:
        return kd
    if not await google_ok(uid):
        return {"status": "need_google"}
    if WD_ALT_ON:
        a = await wd_alt(uid)
        if not a["ok"]:
            return {"status": "need_refs", "need": 1, "have": a["refs"], "pending": a["pending"], "next": a["next"], "alt": a}
        if not wd_day_ok():          # v43: ₹50+ withdraw sirf Ravivaar ko
            return {"status": "sunday", "next_day": wd_next_day(), "alt": a}
        return None
    g = await wd_info(uid)
    if g["need"] <= 0 or g["have"] >= g["need"]:
        return None
    return {"status": "need_refs", **g}


async def wdcheck_core(uid: int) -> dict:
    """Withdraw dabate hi check (form bharne se pehle). Balance kam ho to refer ka zikr hi nahi."""
    u = await users.find_one({"_id": uid})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    bal = int(u.get("balance_p", 0))
    gate = await wd_gate(uid) if bal >= MIN_WITHDRAW_PAISE else None
    if bal < MIN_WITHDRAW_PAISE or (gate and gate.get("status") in ("need_refs", "sunday")):
        st = await starter_info(uid, u)
        if st.get("avail"):                    # 🎁 pehla ₹10 — normal rule se pehle
            if st["ready"] or u.get("wd_free"):
                lock = None if u.get("wd_free") else await phone_wd_lock(uid)      # v49: tabhi dikhe jab withdraw sach me ho sakta tha
                if lock:
                    return lock
                kd = None if u.get("wd_free") else await wd_kd_block(uid)       # v0: ⛏ Khadaan rule
                if kd:
                    return kd
                _lim, blk = await wd_limit(uid, u, STARTER_WD_P)      # v90: khazana / hafte ki had
                if blk:
                    return blk
                b = starter_bill(STARTER_WD_P)
                return {"status": "ok", "starter": True, "bill": b, "gplay": b, "level": 0, "free_left": 0, "every": WD_REF_EVERY}
            if not st["google"]:
                return {"status": "need_google"}
            return {"status": "starter_need", **st, "balance_p": bal}
    if bal < MIN_WITHDRAW_PAISE:
        return {"status": "low", "balance_p": bal, "min_p": MIN_WITHDRAW_PAISE}
    if gate:
        return gate
    lvl = level_best(u)
    lim, blk = await wd_limit(uid, u, MIN_WITHDRAW_PAISE)      # v90: khazana khali → line · level ki hafte ki had
    if blk:
        return blk
    if lim is not None:
        bal = min(bal, lim)
    g = await wd_info(uid)
    return {"status": "ok", "bill": wd_bill(bal, lvl), "gplay": gplay_bill(bal, lvl), "level": lvl,
            "free_left": g.get("free_left", 0), "every": WD_REF_EVERY}


def kd_open_kb() -> InlineKeyboardMarkup:
    return kb([btn("⛏ Khadaan kholo", web_app=f"{WEBSITE_URL.rstrip('/')}/?tab=khadaan")], _back_row())


def need_refs_text(g: dict) -> str:
    if g.get("status") == "need_khadaan":      # v0: ⛏ withdraw se pehle Khadaan
        return ("⛏ <b>Withdraw se pehle ek chhota kaam</b>\n\n"
                f"Is hafte Khadaan me <b>{int(g.get('need') or 0):,} Sona</b> jodo — abhi <b>{int(g.get('have') or 0):,}</b>.\n"
                "Mini App → ⛏ Khadaan → ▶ Khudai shuru karo → patthar par tap = Sona 🪙")
    if g.get("status") == "sunday":
        return ("📅 <b>Withdraw sirf Ravivaar (Sunday) ko khulta hai</b>\n\n"
                f"Aapki shartein poori hain ✅ — agla Ravivaar: <b>{g.get('next_day', '')}</b>.\n"
                "Us din yahin se withdraw dabao. Aapke points surakshit hain 💼")
    a = g.get("alt")
    if a:
        ok = lambda h, n: "✅" if h >= n else "▫️"  # noqa: E731
        return ("🔒 <b>Withdraw abhi nahi ho sakta</b>\n\n"
                + ("Pichle withdraw ke baad " if a.get("next") else "") + "inme se <b>koi ek</b> poora karo:\n\n"
                f"<b>1)</b> 👥 1 naya dost bulao (jo {REF_RULE_TEXT} kare)" + (f" · ⏳ {a['pending']} pending" if a.get("pending") else "") + "\n\n"
                "<b>2)</b> Ye teeno kaam:\n"
                f"{ok(a['tasks'], a['need_tasks'])} 📋 Task: {a['tasks']}/{a['need_tasks']}\n"
                f"{ok(a['days'], a['need_days'])} 📅 Daily Bonus: {a['days']}/{a['need_days']} din\n"
                + (f"{ok(a['spins'], a['need_spins'])} 🎡 Spin: {a['spins']}/{a['need_spins']}\n" if a.get('need_spins') else "")
                + (f"{ok(a.get('entries', 0), a['need_entries'])} 🎟 Giveaway entry: {a.get('entries', 0)}/{a['need_entries']}\n" if a.get('need_entries') else "")
                + ("\n📅 ₹50 wala withdraw sirf <b>Ravivaar (Sunday)</b> ko khulta hai.\n" if a.get("next") and WD_SUNDAY_ONLY else "") + "\n"
                "Aapke points surakshit hain 💼")
    left = max(1, g["need"] - g["have"])
    txt = (
        "🔒 <b>Withdraw abhi nahi ho sakta</b>\n\n"
        + (f"Agle withdraw ke liye <b>{g['need']} naya pakka dost</b> chahiye (pichle withdraw ke baad wala).\n\n"
           if g.get("next") else f"Pehle withdraw ke liye <b>{g['need']} pakke dost</b> chahiye.\n\n")
        + f"Dost tab pakka hota hai jab wo <b>{REF_RULE_TEXT}</b> kare.\n"
        f"✅ Abhi pakke: <b>{g['have']}</b>\n"
    )
    if g.get("pending"):
        txt += f"⏳ Pending: <b>{g['pending']}</b> (entry + task karte hi pakke)\n"
    txt += f"\n👥 <b>{left}</b> aur dost bulao — phir turant withdraw kar paoge. Aapka paisa surakshit hai 💼"
    if WD_REF_EVERY > 1:
        txt += f"\n\n🔁 Rule: {WD_RULE_TEXT}."
    return txt


# ---------------------------------------------------------------- sponsor ads (user side)
def _norm_code(s) -> str:
    return re.sub(r"\s+", " ", str(s or "").strip()).casefold()


async def ad_open_core(uid: int, adid: str) -> dict:
    if len(ad_open_at) > 20000:
        cut = time.monotonic() - 3600
        for k in [k for k, v in ad_open_at.items() if v < cut]:
            ad_open_at.pop(k, None)
    ad_open_at[(uid, adid)] = time.monotonic()
    await users.update_one({"_id": uid}, {"$set": {f"ado.{adid}": now_utc()}})   # v14: restart ke baad bhi yaad rahe
    return {"status": "ok", "wait": AD_OPEN_WAIT_SEC}


async def ad_done_core(uid: int, adid: str, code: str = "", force: bool = False) -> dict:
    u = await get_user_cached(uid)
    if not u:
        return {"status": "unregistered"}
    if u.get("banned"):
        return {"status": "banned"}
    if not u.get("verified"):
        return {"status": "unverified"}
    ad = await ads.find_one({"_id": adid})
    if not ad:
        return {"status": "closed"}
    done_id = f"{adid}:{uid}"
    if await ad_done.find_one({"_id": done_id}, {"_id": 1}):
        return {"status": "already"}
    if not ad.get("active"):
        return {"status": "closed"}
    if ad.get("proof") and not force:       # 📸 proof wala task: screenshot bhejna padega, admin approve karega
        return {"status": "proof_needed"}
    key = (uid, adid)
    mono = time.monotonic()
    if force:
        pass                                # admin ne proof approve kiya — code / wait ki zaroorat nahi
    elif _alnum_up(ad.get("code") or "") == "UPLOADPOST":
        # v16.4: "Upload site par post banao" task — user apni post ka share link daalta hai, bot Upload site se check karta hai
        w = ad_wrong.get(key)
        if w and w[1] > mono:
            return {"status": "cooldown", "secs": int(w[1] - mono) + 1}
        m_ = re.search(r"view=([A-Za-z0-9_-]{8,32})", str(code or "")) or re.fullmatch(r"\s*([A-Za-z0-9_-]{8,32})\s*", str(code or ""))
        api = os.getenv("VIEW_API_URL", "").strip().rstrip("/")
        live_ok = False
        if m_ and re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?", api):
            try:
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=6)) as cs:
                    async with cs.get(f"{api}/api/public/posts/{m_.group(1)}") as r:
                        live_ok = r.status == 200
            except Exception:
                return {"status": "wait", "secs": 20}
        if not live_ok:
            w = ad_wrong.setdefault(key, [0, 0.0]); w[0] += 1
            if w[0] >= 5:
                w[0], w[1] = 0, mono + 600
                return {"status": "cooldown", "secs": 600}
            return {"status": "wrong", "left": 5 - w[0]}
        try:      # ek post ka link sirf ek hi user ke kaam aata hai
            await ad_done.insert_one({"_id": f"uppost:{m_.group(1)}", "ad": adid, "uid": uid, "at": now_utc()})
        except DuplicateKeyError:
            return {"status": "wrong", "left": 0}
        ad_wrong.pop(key, None)
    elif ad.get("code"):
        w = ad_wrong.get(key)
        if w and w[1] > mono:
            return {"status": "cooldown", "secs": int(w[1] - mono) + 1}
        gw = _alnum_up(ad["code"])
        if gw and gw in game_words_set():     # 🎮 game word wala task: user ka apna code (WORD-AB12) chahiye
            ok = _alnum_up(code) == gw + game_code_sig(uid, gw)
        else:
            ok = _norm_code(code) == _norm_code(ad["code"])
        if not ok:
            w = ad_wrong.setdefault(key, [0, 0.0])
            w[0] += 1
            if w[0] >= 5:
                w[0], w[1] = 0, mono + 600
                return {"status": "cooldown", "secs": 600}
            out = {"status": "wrong", "left": 5 - w[0]}
            if gw and gw in game_words_set():
                out["gword"] = True
            return out
        ad_wrong.pop(key, None)
    else:
        t0 = ad_open_at.get(key)
        if t0 is None:          # v14: server restart hua ho to DB me dekho
            ud = await users.find_one({"_id": uid}, {f"ado.{adid}": 1}) or {}
            at = (ud.get("ado") or {}).get(adid)
            if at:
                if at.tzinfo is None:
                    at = at.replace(tzinfo=timezone.utc)
                t0 = mono - max(0.0, (now_utc() - at).total_seconds())
        if t0 is None:
            return {"status": "open_first"}
        if mono - t0 < AD_OPEN_WAIT_SEC:
            return {"status": "wait", "secs": int(AD_OPEN_WAIT_SEC - (mono - t0)) + 1}
    try:
        await ad_done.insert_one({"_id": done_id, "ad": adid, "uid": uid, "at": now_utc()})
    except DuplicateKeyError:
        return {"status": "already"}
    lim = int(ad.get("limit") or 0)
    flt: dict = {"_id": adid, "active": True}
    if lim > 0:
        flt["done_count"] = {"$lt": lim}
    cur = await ads.find_one_and_update(flt, {"$inc": {"done_count": 1}}, return_document=ReturnDocument.AFTER)
    if not cur:
        await ad_done.delete_one({"_id": done_id})
        return {"status": "full"}
    paise, spins = int(cur.get("money_p") or 0), int(cur.get("spins") or 0)
    bm = boost_mult()
    paise, spins = paise * bm, spins * bm   # ⚡ Bonus Points Hour / Weekend
    bal = None
    if paise > 0:
        try:
            res = await wallet_apply(uid, paise, "ad", ref=done_id, note=str(cur.get("title", ""))[:40], earned_delta=paise)
            if not res["ok"] and res["reason"] != "dup":
                raise RuntimeError(f"ad wallet fail: {res['reason']}")
            bal = int(res["balance_p"]) if res["ok"] else None
        except Exception:
            logger.exception("ad reward fail")
            await ad_done.delete_one({"_id": done_id})
            await ads.update_one({"_id": adid}, {"$inc": {"done_count": -1}})
            return {"status": "error"}
    if spins > 0:
        await grant_spins(uid, spins, f"ad:{done_id}", "ad")
    if lim > 0 and int(cur.get("done_count", 0)) >= lim:
        await ads.update_one({"_id": adid}, {"$set": {"active": False, "ended": "limit"}})
        live_state["v"] += 1
        spawn(notify_admin(f"📢 Ad <b>{esc(cur.get('title'))}</b> ka limit ({lim}) poora ho gaya — ad apne aap band ho gaya ✅"))
    await users.update_one({"_id": uid}, {"$inc": {"task_n": 1}})     # level / refer ke liye task ginti (ad delete ho to bhi bachi rahe)
    spawn(mis_mark(uid, "task"))
    spawn(maybe_credit_referral(uid))      # task count badha — refer qualify ho sakta hai
    site_invalidate(uid)
    live_state["v"] += 1
    return {"status": "ok", "money_p": paise, "spins": spins, "balance_p": bal}


# ---------------------------------------------------------------- sponsor ads (admin side)
AD_FIELDS = ["title", "desc", "code", "btns", "spins", "money", "limit"]
AD_DOCKEY = {"title": "title", "desc": "desc", "code": "code", "btns": "buttons", "spins": "spins", "money": "money_p", "limit": "limit"}
AD_PROMPT = {
    "title": "Step 1/7 — Ad ka <b>Title</b> bhejein (Mini App me bada bold dikhega, max 300 akshar):\n\n" + RISKY_HINT,
    "desc": ("Step 2/7 — <b>Description</b> bhejein: user ko kya karna hai (task / steps / kuch bhi). Max 3500 akshar.\n\n"
             "🚫 <b>Mana hai:</b> Play Store review / rating / 5-star wale task, fake install, betting / gambling app."),
    "code": (
        "Step 3/7 — <b>Code / word</b> bhejein. User ko ye daalna hoga, tabhi task complete hoga.\n\n"
        f"Skip dabayein to bina-code ka ad banega (link kholne ke {AD_OPEN_WAIT_SEC} sec baad “Maine kar liya” button aayega)."
    ),
    "btns": (
        "Step 4/7 — <b>Buttons</b> bhejein, har line me ek (max 4):\n\n"
        "<code>Channel Join - https://t.me/xyz</code>\n<code>Video Dekho - https://youtu.be/abc</code>\n\n"
        "📺 Link ke aage <code>show</code> likho to wo video/photo/page app me task ke upar seedha dikhega (button nahi):\n"
        "<code>Kaise karein - https://.../m/abc show</code>\n\nSkip = koi button nahi."
    ),
    "spins": "Step 5/7 — Task poora karne par kitni <b>spin</b> milengi? Button dabayein ya number bhejein:",
    "money": "Step 6/7 — Task poora karne par kitna <b>paisa</b> milega? ₹ me bhejein (jaise <code>0.50</code>) ya button dabayein:",
    "limit": "Step 7/7 — Kitne <b>users tak</b> chalega? Number bhejein ya button dabayein. Limit poori hote hi ad apne aap band ho jayega:",
}


def ad_parse(field: str, text: str) -> tuple:
    t = (text or "").strip()
    if field == "title":
        if not t or len(t) > 300:
            return False, "⚠️ Title 1 se 300 akshar ka hona chahiye."
        return True, t
    if field == "desc":
        if not t or len(t) > 3500:
            return False, "⚠️ Description 1 se 3500 akshar ka hona chahiye."
        return True, t
    if field == "code":
        if t in ("", "-"):
            return True, None
        if len(t) > 40:
            return False, "⚠️ Code max 40 akshar ka ho sakta hai."
        return True, t
    if field == "btns":
        if t in ("", "-"):
            return True, []
        links, _bad = parse_links(t)
        if not links:
            return False, "⚠️ Koi valid link nahi mila. Aise bhejein:\n<code>Naam - https://link</code>"
        return True, links[:4]
    if field in ("spins", "limit"):
        t = "0" if t == "-" else t
        try:
            n = int(t)
        except ValueError:
            return False, "⚠️ Sirf number bhejein (jaise 1)."
        hi = 20 if field == "spins" else 100000
        if not 0 <= n <= hi:
            return False, f"⚠️ Number 0 se {hi} ke beech me ho."
        return True, n
    if field == "money":
        t = t.replace("₹", "").replace("rs", "").replace("Rs", "").strip()
        if t in ("", "-"):
            return True, 0
        try:
            v = float(t)
        except ValueError:
            return False, "⚠️ ₹ amount number me bhejein (jaise 0.50)."
        if not 0 <= v <= 500:
            return False, "⚠️ Amount 0 se ₹500 ke beech me ho."
        return True, int(round(v * 100))
    return False, "⚠️ Galat field."


def ad_step_kb(field: str, back: str = "adm:ads") -> InlineKeyboardMarkup:
    rows = []
    if field in ("code", "btns"):
        rows.append([btn("⏭ Skip", "adm:adq:-")])
    elif field == "spins":
        rows.append([btn(str(n), f"adm:adq:{n}") for n in (0, 1, 2, 3, 5)])
    elif field == "money":
        rows.append([btn("Skip (₹0)", "adm:adq:-")] + [btn(f"₹{x}", f"adm:adq:{x}") for x in ("0.10", "0.50", "1", "2")])
    elif field == "limit":
        rows.append([btn("♾ Unlimited", "adm:adq:0")] + [btn(str(n), f"adm:adq:{n}") for n in (50, 100, 500)])
    rows.append([btn("❌ Cancel", back)])
    return kb(*rows)


def ad_admin_text(ad: dict) -> str:
    code = ad.get("code")
    bl = ", ".join(esc(link_label(l.get("label"), l["url"])) for l in (ad.get("buttons") or [])) or "—"
    lim, mp, done = int(ad.get("limit") or 0), int(ad.get("money_p") or 0), int(ad.get("done_count") or 0)
    cost = ""
    if mp:
        cost = f"\n💸 Paisa ab tak: <b>{rs(done * mp)}</b>" + (f" · max <b>{rs(lim * mp)}</b>" if lim else "")
    status = ""
    if "active" in ad:
        status = "\n📌 Status: " + ("🟢 Live" if ad.get("active") else ("⏸ Band (limit poora)" if ad.get("ended") == "limit" else "⏸ Band"))
    return (
        f"📢 <b>{esc(ad.get('title'))}</b>\n\n{esc(ad.get('desc'))}\n\n"
        f"🔑 Code: {('<code>' + esc(code) + '</code>') if code else '— (bina code)'}\n"
        f"🔗 Buttons: {bl}\n"
        f"🎁 Reward: 🎡 <b>{int(ad.get('spins') or 0)}</b> spin · 💰 <b>{rs(mp)}</b>\n"
        f"👥 Limit: <b>{lim or 'unlimited'}</b> · ✅ Complete: <b>{done}</b>{cost}{status}"
    )


def ad_from_draft(d: dict) -> dict:
    return {
        "title": d.get("title"), "desc": d.get("desc"), "code": d.get("code"), "buttons": d.get("btns") or [],
        "spins": int(d.get("spins") or 0), "money_p": int(d.get("money") or 0), "limit": int(d.get("limit") or 0),
    }


async def ads_list_card() -> tuple:
    rows = [a async for a in ads.find({}).sort("created_at", -1).limit(30)]
    lines, buttons = [], []
    for a in rows:
        icon = "🟢" if a.get("active") else "⏸"
        lim = int(a.get("limit") or 0)
        lines.append(f"{icon} <b>{esc(a['title'][:32])}</b> — ✅ {int(a.get('done_count') or 0)}" + (f"/{lim}" if lim else ""))
        buttons.append([btn(f"{icon} {a['title'][:30]}", f"adm:ad_v:{a['_id']}")])
    text = (
        "📢 <b>Sponsor Ads</b>\n\n" + ("\n".join(lines) if lines else "Abhi koi ad nahi hai.") +
        "\n\nAd Mini App ke Home me spin ke neeche dikhte hain. Ad par tap karke edit / delete karein 👇"
    )
    buttons.append([btn("➕ Naya Ad", "adm:ad_new")])
    buttons.append([btn("⬅️ Admin Panel", "adm:home")])
    return text, kb(*buttons)


def ad_view_kb(ad: dict) -> InlineKeyboardMarkup:
    i = ad["_id"]
    return kb(
        [btn("✏️ Title", f"adm:ad_e:{i}:title"), btn("✏️ Description", f"adm:ad_e:{i}:desc")],
        [btn("✏️ Code", f"adm:ad_e:{i}:code"), btn("✏️ Buttons", f"adm:ad_e:{i}:btns")],
        [btn("✏️ Spin", f"adm:ad_e:{i}:spins"), btn("✏️ Paisa", f"adm:ad_e:{i}:money"), btn("✏️ Limit", f"adm:ad_e:{i}:limit")],
        [btn("⏸ Pause" if ad.get("active") else "▶️ Resume", f"adm:ad_t:{i}")],
        [btn("🗑 Delete", f"adm:ad_del:{i}")],
        [btn("⬅️ Ads", "adm:ads")],
    )


async def ad_view(send, adid: str) -> None:
    ad = await ads.find_one({"_id": adid})
    if not ad:
        text, markup = await ads_list_card()
        await send("⚠️ Ye ad ab nahi mila.\n\n" + text, markup)
        return
    await send(ad_admin_text(ad), ad_view_kb(ad))


def ads_changed() -> None:
    live_state["v"] += 1


async def ad_new_next(send, data: dict, i: int, val) -> None:
    ad = dict(data.get("ad") or {})
    ad[AD_FIELDS[i]] = val
    i += 1
    if i < len(AD_FIELDS):
        await set_state(ADMIN_ID, "admin_ad_new", {"i": i, "ad": ad}, ttl_min=60)
        await send(AD_PROMPT[AD_FIELDS[i]], ad_step_kb(AD_FIELDS[i]))
        return
    await set_state(ADMIN_ID, "admin_ad_confirm", {"ad": ad}, ttl_min=60)
    prev = ad_from_draft(ad)
    await send(
        "👀 <b>Preview — Ad publish karein?</b>\n\n" + ad_admin_text(prev) +
        "\n\nPublish karte hi ye sabko Mini App me dikhega.",
        kb([btn("✅ Publish Ad", "adm:ad_pub")], [btn("❌ Cancel", "adm:ads")]),
    )


async def ad_edit_apply(send, st: dict, val) -> None:
    d = st["data"]
    adid, field = d["id"], d["f"]
    await clear_state(ADMIN_ID)
    await ads.update_one({"_id": adid}, {"$set": {AD_DOCKEY[field]: val}})
    ads_changed()
    await ad_view(send, adid)


# ---------------------------------------------------------------- spin admin
async def spin_admin_card() -> tuple:
    cur = await spin_log.aggregate([{"$group": {"_id": None, "t": {"$sum": "$p"}, "n": {"$sum": 1}}}])
    rows = [d async for d in cur]
    n, paid = (int(rows[0]["n"]), int(rows[0]["t"])) if rows else (0, 0)
    today = await spin_day_paid()
    w = SPIN_CFG["w"]
    base_keys = [k for k in ("5", "0", "10", "50") if float(w.get(k, 0)) > 0]
    tot = sum(float(w.get(k, 0)) for k in base_keys) or 1
    lines = [f"• {spin_label(int(k))}: <b>{float(w.get(k, 0)):g}</b> ({float(w.get(k, 0)) / tot * 100:.0f}%)" for k in base_keys]
    for k in ("500", "1000"):
        lines.append(f"• {spin_label(int(k))}: <b>{float(w.get(k, 0)):g}</b> (sirf {SPIN_HIGH_CHANCE}+ entries par)")
    cap = SPIN_CFG["cap_p"]
    text = (
        "🎡 <b>Spin Settings</b>\n\n"
        f"Status: <b>{'🟢 ON' if SPIN_CFG['on'] else '🔴 OFF'}</b>\n"
        f"📊 Total spin: <b>{n}</b> · 💸 Total payout: <b>{rs(paid)}</b>\n"
        f"📅 Aaj ka payout (welcome ko chhodkar): <b>{rs(today)}</b>" + (f" / cap {rs(cap)}" if cap > 0 else " (cap off)") + "\n\n"
        "<b>Random odds</b> (welcome ke 3 fixed spin ke baad):\n" + "\n".join(lines) +
        "\n\n<i>Welcome spin: " + " → ".join(spin_label(p) for p in SPIN_WELCOME_SEQ) + " (sirf pehli baar)</i>"
    )
    markup = kb(
        [btn("🔴 Band karo" if SPIN_CFG["on"] else "🟢 Chalu karo", "adm:spin_tgl")],
        [btn("🎚 Odds badlo", "adm:spin_odds"), btn("💰 Daily cap", "adm:spin_cap")],
        [btn("🔄 Refresh", "adm:spin"), btn("⬅️ Admin Panel", "adm:home")],
    )
    return text, markup


SPIN_ODDS_HELP = (
    "🎚 <b>Odds badlo</b>\n\nHar line me <code>inaam=weight</code> bhejein (weight jitna bada, chance utna zyada). Jo line nahi bhejoge wo 0 ho jayegi.\n\n"
    "<code>0.05=55\nnext=35\n0.10=10\n0.50=0\n5=1.5\n10=0.5</code>\n\n"
    f"ℹ️ 500 aur 1,000 pts sirf {SPIN_HIGH_CHANCE}+ entries wale users ko aate hain. 4,200 pts sirf pehli baar ke welcome spin me hota hai, yahan nahi.\n"
    "📋 Jo odds yahan set karoge wahi app me <b>Rules &amp; Odds</b> me users ko dikhte hain."
)


def parse_spin_odds(text: str) -> Optional[dict]:
    out = {}
    for line in (text or "").splitlines():
        line = line.strip().replace("₹", "")
        if not line:
            continue
        m = re.fullmatch(r"([A-Za-z0-9.]+)\s*[=:]\s*([0-9]+(?:\.[0-9]+)?)", line)
        if not m:
            return None
        k, wgt = m.group(1).lower(), float(m.group(2))
        if k in ("next", "nc", "nextchance", "0"):
            p = 0
        else:
            try:
                p = int(round(float(k) * 100))
            except ValueError:
                return None
        if p not in SPIN_IDX or p == 4000:
            return None
        out[str(p)] = wgt
    if not out or sum(out.values()) <= 0:
        return None
    for p in (5, 0, 10, 50, 500, 1000):
        out.setdefault(str(p), 0.0)
    return out


def cycle_spins(cur: int) -> int:
    seq = [0, 1, 2, 3, 5, 10]
    return seq[(seq.index(cur) + 1) % len(seq)] if cur in seq else 1


async def adm_v5(cb: CallbackQuery, action: str) -> bool:
    """v5 admin callbacks. True = handle ho gaya."""
    async def send(text, markup=None):
        await safe_edit(cb, text, markup)

    # ---- ads
    if action == "ads":
        await clear_state(ADMIN_ID)
        text, markup = await ads_list_card()
        await send(text, markup)
    elif action == "ad_new":
        if await ads.count_documents({"active": True}) >= AD_MAX_ACTIVE:
            await send(f"⚠️ Max {AD_MAX_ACTIVE} live ads allowed hain. Pehle koi ad pause / delete karein.", admin_back_kb())
            return True
        await set_state(ADMIN_ID, "admin_ad_new", {"i": 0, "ad": {}}, ttl_min=60)
        await send("➕ <b>Naya Sponsor Ad</b>\n\n" + AD_PROMPT["title"], ad_step_kb("title"))
    elif action.startswith("adq:"):
        val = action.split(":", 1)[1]
        st = await get_state(ADMIN_ID)
        if not st or st["name"] not in ("admin_ad_new", "admin_ad_edit"):
            await send("⌛ Session expire ho gaya. Dobara try karein.", admin_back_kb())
            return True
        field = AD_FIELDS[int(st["data"].get("i", 0))] if st["name"] == "admin_ad_new" else st["data"]["f"]
        ok, v = ad_parse(field, val)
        if not ok:
            await send(v, ad_step_kb(field))
            return True
        if st["name"] == "admin_ad_new":
            await ad_new_next(send, st["data"], int(st["data"].get("i", 0)), v)
        else:
            await ad_edit_apply(send, st, v)
    elif action == "ad_pub":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_ad_confirm":
            await send("⌛ Session expire ho gaya. Dobara Naya Ad banayein.", admin_back_kb())
            return True
        await clear_state(ADMIN_ID)
        doc = ad_from_draft(st["data"]["ad"])
        adid = "a" + format(int(time.time() * 1000), "x")
        doc.update(_id=adid, active=True, done_count=0, created_at=now_utc())
        await ads.insert_one(doc)
        ads_changed()
        await send("✅ <b>Ad live ho gaya!</b>\n\n" + ad_admin_text(doc), ad_view_kb(doc))
    elif action.startswith("ad_v:"):
        await clear_state(ADMIN_ID)
        await ad_view(send, action.split(":", 1)[1])
    elif action.startswith("ad_e:"):
        try:
            _, adid, field = action.split(":", 2)
        except ValueError:
            return True
        if field not in AD_DOCKEY:
            return True
        ad = await ads.find_one({"_id": adid})
        if not ad:
            await ad_view(send, adid)
            return True
        await set_state(ADMIN_ID, "admin_ad_edit", {"id": adid, "f": field}, ttl_min=30)
        cur = ad.get(AD_DOCKEY[field])
        if field == "money":
            cur = rs(int(cur or 0))
        elif field == "btns":
            cur = ", ".join(link_label(l.get("label"), l["url"]) for l in (cur or [])) or "—"
        prompt = AD_PROMPT[field].split("— ", 1)[1]
        await send(f"✏️ <b>Edit</b> — {prompt}\n\n<i>Abhi:</i> {esc(cur if cur not in (None, '') else '—')}", ad_step_kb(field, f"adm:ad_v:{adid}"))
    elif action.startswith("ad_t:"):
        adid = action.split(":", 1)[1]
        ad = await ads.find_one({"_id": adid})
        if ad:
            lim = int(ad.get("limit") or 0)
            if not ad.get("active") and lim and int(ad.get("done_count") or 0) >= lim:
                await send("⚠️ Limit poora ho chuka hai. Pehle ✏️ Limit badhayein, phir Resume karein.", kb([btn("⬅️ Ad", f"adm:ad_v:{adid}")]))
                return True
            await ads.update_one({"_id": adid}, {"$set": {"active": not ad.get("active")}, "$unset": {"ended": ""}})
            ads_changed()
        await ad_view(send, adid)
    elif action.startswith("ad_del:"):
        adid = action.split(":", 1)[1]
        await send("🗑 <b>Ye ad delete karein?</b>\nUser ke complete record bhi hat jayenge (jo paisa mil chuka wo wapas nahi hoga).",
                   kb([btn("✅ Haan, delete", f"adm:ad_dely:{adid}")], [btn("❌ Nahi", f"adm:ad_v:{adid}")]))
    elif action.startswith("ad_dely:"):
        adid = action.split(":", 1)[1]
        await ads.delete_one({"_id": adid})
        await ad_done.delete_many({"ad": adid})
        ads_changed()
        text, markup = await ads_list_card()
        await send("✅ Ad delete ho gaya.\n\n" + text, markup)
    # ---- spin settings
    elif action == "spin":
        await clear_state(ADMIN_ID)
        text, markup = await spin_admin_card()
        await send(text, markup)
    elif action == "spin_tgl":
        SPIN_CFG["on"] = not SPIN_CFG["on"]
        await spin_cfg_save()
        live_state["v"] += 1
        text, markup = await spin_admin_card()
        await send(text, markup)
    elif action == "spin_odds":
        await set_state(ADMIN_ID, "admin_spin_odds", {}, ttl_min=30)
        await send(SPIN_ODDS_HELP, kb([btn("❌ Cancel", "adm:spin")]))
    elif action == "spin_cap":
        await set_state(ADMIN_ID, "admin_spin_cap", {}, ttl_min=30)
        await send(
            f"💰 <b>Daily cap</b>\n\nRoz ka max spin payout (₹) bhejein. Abhi: <b>{rs(SPIN_CFG['cap_p']) if SPIN_CFG['cap_p'] else 'off'}</b>\n"
            "Cap poora hone par us din sirf 'Agli baar' aayega (welcome ke 3 fixed spin cap me nahi gine jaate). <code>0</code> = cap band.",
            kb([btn("❌ Cancel", "adm:spin")]),
        )
    # ---- giveaway / drop: spin dene ka count
    elif action == "gws_cyc":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_add_confirm":
            await send("⌛ Session expire ho gaya. Dobara Add Giveaway Code karein.", admin_back_kb())
            return True
        nd = dict(st["data"])
        nd["spins"] = cycle_spins(int(nd.get("spins") or 0))
        await set_state(ADMIN_ID, "admin_add_confirm", nd)
        text, markup = add_confirm_card(nd)
        await send(text, markup)
    elif action == "gwsp_cyc":
        gw = await get_giveaway()
        if not gw or gw.get("closing"):
            await send("⚠️ Abhi koi active giveaway nahi hai.", admin_back_kb())
            return True
        await config.update_one({"_id": "giveaway"}, {"$set": {"spins": cycle_spins(int(gw.get("spins") or 0))}})
        text, markup = await edit_card(await get_giveaway())
        await send(text, markup)
    elif action == "drop_sp":
        st = await get_state(ADMIN_ID)
        if not st or st["name"] != "admin_drop_confirm":
            await send("⌛ Session expire ho gaya. Dobara New Drop try karein.", admin_back_kb())
            return True
        d = dict(st["data"])
        d["spins"] = cycle_spins(int(d.get("spins") or 0))
        text, markup = await drop_confirm_card(d, d["label"])
        await send(text, markup)
    else:
        return False
    return True


async def handle_admin_v5(m: Message, st: dict) -> None:
    name, data = st["name"], st.get("data", {})
    txt = m.text or ""

    async def send(text, markup=None):
        await m.answer(text, reply_markup=markup)

    if name == "admin_ad_new":
        i = int(data.get("i", 0))
        ok, v = ad_parse(AD_FIELDS[i], txt)
        if not ok:
            await send(v, ad_step_kb(AD_FIELDS[i]))
            return
        await ad_new_next(send, data, i, v)
    elif name == "admin_ad_edit":
        ok, v = ad_parse(data["f"], txt)
        if not ok:
            await send(v, ad_step_kb(data["f"], f"adm:ad_v:{data['id']}"))
            return
        await ad_edit_apply(send, st, v)
    elif name == "admin_ad_confirm":
        await send("👆 Upar ke buttons se <b>Publish</b> ya <b>Cancel</b> dabayein.")
    elif name == "admin_spin_odds":
        w = parse_spin_odds(txt)
        if not w:
            await send("⚠️ Format galat hai.\n\n" + SPIN_ODDS_HELP, kb([btn("❌ Cancel", "adm:spin")]))
            return
        SPIN_CFG["w"] = w
        await spin_cfg_save()
        await clear_state(ADMIN_ID)
        text, markup = await spin_admin_card()
        await send("✅ Odds save ho gaye.\n\n" + text, markup)
    elif name == "admin_spin_cap":
        try:
            v = float(txt.replace("₹", "").strip())
        except ValueError:
            await send("⚠️ Number me bhejein (jaise 300).", kb([btn("❌ Cancel", "adm:spin")]))
            return
        if not 0 <= v <= 100000:
            await send("⚠️ 0 se 100000 ke beech me bhejein.", kb([btn("❌ Cancel", "adm:spin")]))
            return
        SPIN_CFG["cap_p"] = int(round(v * 100))
        await spin_cfg_save()
        await clear_state(ADMIN_ID)
        text, markup = await spin_admin_card()
        await send("✅ Cap save ho gaya.\n\n" + text, markup)


@vrouter.message(Command("givespin"))   # vrouter: main router ka catch-all ise rok deta tha
async def cmd_givespin(m: Message, command: CommandObject):
    if not is_admin(m.from_user.id):
        return
    parts = (command.args or "").split()
    try:
        uid, n = int(parts[0]), int(parts[1])
        assert 1 <= n <= 100
    except (IndexError, ValueError, AssertionError):
        await m.answer("Use: <code>/givespin 123456789 3</code>  (1 se 100 spin)")
        return
    u = await users.find_one({"_id": uid}, {"name": 1})
    if not u:
        await m.answer("⚠️ Ye user database me nahi mila.")
        return
    await grant_spins(uid, n, f"admin:{uid}:{int(time.time() * 1000)}", "admin")
    spawn(deliver(
        uid,
        lambda cid: bot.send_message(
            cid, f"🎁 Admin ne aapko <b>{n} spin</b> diye! 🎡\nApp kholkar spin karo 👇",
            reply_markup=kb(spin_btn_row()),
        ),
    ))
    await m.answer(f"✅ {mention(uid, u.get('name'))} (<code>{uid}</code>) ko <b>{n}</b> spin de di.")


# ======================================================================
#  📱 APP ADMIN API  (app ka Admin Panel yahi functions chalata hai — Telegram admin panel bhi chalta rahega)
# ======================================================================
APP_HEADSTART_SEC = int(os.getenv("APP_HEADSTART_SEC", "20"))     # drop/giveaway: pehle app (push), itne sec baad Telegram


def app_push(title: str, body: str, url: str = "/", uids=None, image: str = "") -> None:
    """App users ko phone par push notification (site_app ka sender). uids=None -> sabko. image = badi photo."""
    fn = site_ctx.get("push")
    if fn:
        spawn(fn(title, body, url, uids, image=image) if image else fn(title, body, url, uids))


# ---------------------------------------------------------------- 🖼 media links + 🔔 notifications + ⏳ inactive cleanup
NOTICE_MAX = int(os.getenv("NOTICE_MAX", "4000"))
MEDIA_CHAT_ID = int(os.getenv("MEDIA_CHAT_ID", "0") or 0)        # log channel jahan photo/video save hote hain
API_ID = int(os.getenv("API_ID", "29970536") or 0)                  # badi video (20MB+) tukdon me chalane ke liye (MTProto)
API_HASH = os.getenv("API_HASH", "f4bfdcdd4a5c1b7328a7e4f25f024a09").strip()
MEDIA_MAX = (2000 if API_ID and API_HASH else 20) * 1024 * 1024    # Bot API 20MB tak; MTProto se 2GB tak
INACTIVE_DAYS = int(os.getenv("INACTIVE_DAYS", "21"))            # itne din app/bot na chalaye -> points expire (0 = band)
INACTIVE_WARN_DAYS = int(os.getenv("INACTIVE_WARN_DAYS", "3"))   # expire se pehle itne din ki chetavni


GOOGLE_CLIENT_ID = (site_ctx.get("public") or {}).get("google_client_id", "")


async def google_ok(uid: int) -> bool:
    """App (email) account Google se juda hai? Telegram users / Google band ho to hamesha True."""
    if not GOOGLE_CLIENT_ID or uid < APP_UID_BASE:
        return True
    col = (site_ctx.get("db") or {}).get("app_accounts")
    if col is None:
        return True
    acc = await col.find_one({"_id": uid}, {"google_sub": 1})
    return bool((acc or {}).get("google_sub"))


async def same_phone(a: int, b: int) -> str:
    """'dev' = ek hi app install (pakka apna hi phone), 'fp_ip' = same phone + same network (shak), '' = alag."""
    proj = {"devs": 1, "fps": 1, "ips": 1}
    ua = await users.find_one({"_id": a}, proj) or {}
    ub = await users.find_one({"_id": b}, proj) or {}
    da, db_ = set(ua.get("devs") or []), set(ub.get("devs") or [])
    col = (site_ctx.get("db") or {}).get("app_accounts")
    if col is not None:
        for uid, st in ((a, da), (b, db_)):
            if uid >= APP_UID_BASE:
                acc = await col.find_one({"_id": uid}, {"device": 1})
                if acc and acc.get("device"):
                    st.add(acc["device"])
    if da & db_:
        return "dev"
    if (set(ua.get("fps") or []) & set(ub.get("fps") or [])) and (set(ua.get("ips") or []) & set(ub.get("ips") or [])):
        return "fp_ip"
    return ""


async def risk_note(uid: int) -> str:
    """Withdraw ke waqt admin ke liye: isi phone par aur kitne account chale."""
    u = await users.find_one({"_id": uid}, {"devs": 1, "dup_of": 1, "dup_name": 1, "fps": 1, "ips": 1, "wd_unlock_by": 1}) or {}
    dup = (f"📱 Ye DOOSRA account hai — is phone ka pehla account: {esc(disp_name(u.get('dup_name'), 20))} "
           f"(<code>{u['dup_of']}</code>). " if u.get("dup_of") else "")
    if u.get("wd_unlock_by"):
        dup += f"🔓 Ek-phone rok khuli ({'₹' + str(WD_UNLOCK_FEE_RS) + ' UTR' if u['wd_unlock_by'] == 'utr' else 'admin ne free'}). "
    try:      # v49: data clear karke naya account? same phone model + same internet (pakka nahi — sirf shak)
        fps, ips = list(u.get("fps") or [])[-5:], list(u.get("ips") or [])[-5:]
        if fps and ips:
            sus = [d["_id"] async for d in users.find({"fps": {"$in": fps}, "ips": {"$in": ips}, "_id": {"$ne": uid},
                                                       "devs": {"$nin": list(u.get("devs") or [])}}, {"_id": 1}).limit(5)]
            if sus:
                dup += "🤔 Shak (same phone model + same internet): " + ", ".join(f"<code>{i}</code>" for i in sus) + ". "
    except Exception:
        logger.exception("risk fp")
    devs = list(u.get("devs") or [])
    col = (site_ctx.get("db") or {}).get("app_accounts")
    if col is not None and uid >= APP_UID_BASE:
        acc = await col.find_one({"_id": uid}, {"device": 1})
        if acc and acc.get("device"):
            devs.append(acc["device"])
    if not devs:
        return dup
    ids = [d["_id"] async for d in users.find({"devs": {"$in": devs}, "_id": {"$ne": uid}}, {"_id": 1}).limit(6)]
    if col is not None:
        ids += [d["_id"] async for d in col.find({"device": {"$in": devs}, "_id": {"$ne": uid}}, {"_id": 1}).limit(6)
                if d["_id"] not in ids and d["_id"] != "seq"]
    if not ids:
        return dup
    return dup + f"Isi phone par {len(ids)} aur account: " + ", ".join(str(i) for i in ids[:5])


def _nid(n: dict) -> str:
    """Notification ki chhoti pehchan (callback data 64 byte se kam rahe)."""
    return str(n.get("id") or hashlib.sha1(str(n.get("at")).encode()).hexdigest()[:10])


def _media_of(m) -> Optional[tuple]:
    """(kind, file_id, size, mime) — photo / video / animation / document."""
    if getattr(m, "photo", None):
        ph = m.photo[-1]
        return ("photo", ph.file_id, ph.file_size or 0, "image/jpeg")
    for kind in ("video", "animation", "document"):
        x = getattr(m, kind, None)
        if x:
            mime = getattr(x, "mime_type", None) or ("video/mp4" if kind != "document" else "application/octet-stream")
            k = "video" if kind in ("video", "animation") or mime.startswith("video/") else ("photo" if mime.startswith("image/") else "file")
            return (k, x.file_id, getattr(x, "file_size", 0) or 0, mime)
    return None


def _msg_html(m) -> str:
    try:
        return (m.html_text or "")[:6000]
    except Exception:
        return esc((getattr(m, "text", None) or getattr(m, "caption", None) or "")[:6000])


async def media_save(m) -> tuple:
    """Photo/video/likha hua text -> log channel me save + app ka link (WEBSITE/m/<id>). Return (url, error).
    Text wala link ek saaf page khulta hai (shortlink ke baad user yahi dekhta hai — code, message, kuch bhi)."""
    info = _media_of(m)
    if not info:
        txt = (getattr(m, "text", None) or "").strip()
        if not txt:
            return "", "Photo, video ya kuch likh kar bhejo"
        mid = secrets.token_urlsafe(6).replace("-", "x").replace("_", "y")
        chat, msg = None, None
        try:
            cp = await bot.copy_message(MEDIA_CHAT_ID or video_chat(), m.chat.id, m.message_id)
            chat, msg = MEDIA_CHAT_ID or video_chat(), cp.message_id
        except TelegramAPIError:
            logger.warning("media log channel copy failed (text)")
        await media_col.insert_one({"_id": mid, "kind": "text", "html": _msg_html(m), "text": txt[:6000], "size": len(txt),
                                    "chat": chat, "msg": msg, "at": now_utc(), "by": m.from_user.id})
        return f"{WEBSITE_URL.rstrip('/')}/m/{mid}", ""
    kind, file_id, size, mime = info
    if size and size > MEDIA_MAX:
        return "", f"File {MEDIA_MAX // (1024 * 1024)}MB se badi hai — chhoti (compress) karke bhejo."
    chat, msg = None, None
    try:
        cp = await bot.copy_message(MEDIA_CHAT_ID or video_chat(), m.chat.id, m.message_id)
        chat, msg = MEDIA_CHAT_ID or video_chat(), cp.message_id
    except TelegramAPIError:
        logger.warning("media log channel copy failed")
    mid = secrets.token_urlsafe(6).replace("-", "x").replace("_", "y")
    doc = {"_id": mid, "file_id": file_id, "kind": kind, "mime": mime, "size": size,
           "chat": chat, "msg": msg, "at": now_utc(), "by": m.from_user.id}
    if getattr(m, "caption", None):
        doc["html"] = _msg_html(m)            # photo/video ke neeche likha hua bhi page par dikhe
    await media_col.insert_one(doc)
    return f"{WEBSITE_URL.rstrip('/')}/m/{mid}", ""


async def notice_publish(title: str, text: str, media: str = "", mtype: str = "", push: bool = True) -> None:
    item = {"id": secrets.token_hex(5), "title": title[:100], "text": (text or "")[:NOTICE_MAX], "media": media, "mtype": mtype,
            "at": now_utc().isoformat()}
    NOTICE_LOG.insert(0, item)
    del NOTICE_LOG[30:]
    await config.replace_one({"_id": "notice_log"}, {"_id": "notice_log", "items": list(NOTICE_LOG)}, upsert=True)
    NOTICE["text"] = ""                      # home par banner nahi — sirf 🔔 me
    await config.delete_one({"_id": "notice"})
    live_state["v"] += 1
    if push:
        img = ""
        if mtype == "photo" and media:
            img = media.rstrip("/") + "/raw" if re.search(r"/m/[A-Za-z0-9]+/?$", media) else media
        app_push(title[:60], (text or "Tap karke poora padho")[:120], "/?tab=notif", image=img)


@vrouter.message(Command("link"))
async def cmd_link(m: Message):
    """Admin: photo/video bhejo -> app me chalne wala link (tasks, notification, giveaway me lagao)."""
    if not is_admin(m.from_user.id):
        return
    src = m.reply_to_message
    if src is not None and (_media_of(src) or (src.text or "").strip()):
        url, err = await media_save(src)
        await m.answer((LINK_DONE + url + LINK_TIP) if url else "⚠️ " + err, disable_web_page_preview=True)
        return
    await set_state(m.from_user.id, "admin_media", {}, ttl_min=15)
    big = "badi bhi" if MEDIA_MAX > 20 * 1024 * 1024 else "20MB tak"
    await m.answer(f"🖼 Ab bhejo: photo, video ({big}) ya kuch bhi likh kar (code, message, steps).\n"
                   "Main ek link bana dunga — wo ek alag page khulega (shortlink ke baad yahi dikhega).\n\n<i>Cancel: /cancel</i>")


LINK_DONE = "✅ Link ban gaya:\n"
LINK_TIP = ("\n\nTask button, shortlink, notification ya giveaway me lagao. Task me link ke aage <code>show</code> likhoge to app me seedha dikhega.\n"
            "Hatana ho to: App → Admin Panel → Settings → Media links → 🗑")


async def _media_waiting(m: Message) -> bool:
    if m.from_user is None or not is_admin(m.from_user.id):
        return False
    if not _media_of(m) and (not (m.text or "").strip() or (m.text or "").startswith("/")):
        return False
    st = await get_state(m.from_user.id)
    return bool(st and st.get("name") == "admin_media")


@vrouter.message(_media_waiting)
async def on_admin_media(m: Message):
    await clear_state(m.from_user.id)
    url, err = await media_save(m)
    await m.answer((LINK_DONE + url + LINK_TIP) if url else "⚠️ " + err, disable_web_page_preview=True)


async def inactive_run() -> dict:
    """21 din koi activity nahi -> pehle chetavni, phir 3 din baad points + spin expire aur personal inbox saaf.
    Account bana rehta hai (dobara login ho sake, welcome bonus dobara na mile). Pending withdraw wale chhode jaate hain."""
    if INACTIVE_DAYS <= 0:
        return {"warned": 0, "expired": 0}
    now = now_utc()
    warned = expired = 0
    wq = {"last_seen": {"$lt": now - timedelta(days=max(1, INACTIVE_DAYS - INACTIVE_WARN_DAYS))}, "inact_warn": {"$ne": True},
          "banned": {"$ne": True}, "$or": [{"balance_p": {"$gt": 0}}, {"spins": {"$gt": 0}}]}
    async for u in users.find(wq, {"_id": 1, "balance_p": 1, "spins": 1}).limit(300):
        uid = int(u["_id"])
        await users.update_one({"_id": uid}, {"$set": {"inact_warn": True, "inact_warn_at": now}})
        msg = (f"⏳ Aap {INACTIVE_DAYS - INACTIVE_WARN_DAYS} din se nahi aaye. {INACTIVE_WARN_DAYS} din me aapke "
               f"{int(u.get('balance_p') or 0):,} points aur {int(u.get('spins') or 0)} spin expire ho jayenge.\n"
               "Bas ek baar app ya bot kholo — sab safe rahega 🙏")
        try:
            if uid >= APP_UID_BASE:
                await inbox_add(uid, msg)
            else:
                await deliver(uid, lambda cid, t=msg: bot.send_message(cid, t))
                app_push("⏳ Points expire hone wale hain", "Ek baar app kholo — points safe rahenge", "/", [uid])
        except Exception:
            logger.exception("inactive warn")
        warned += 1
    eq = {"last_seen": {"$lt": now - timedelta(days=INACTIVE_DAYS)}, "inact_warn": True,
          "inact_warn_at": {"$lte": now - timedelta(days=INACTIVE_WARN_DAYS)}, "_id": {"$ne": ADMIN_ID}}
    async for u in users.find(eq, {"_id": 1, "balance_p": 1}).limit(500):
        uid = int(u["_id"])
        if await withdrawals.find_one({"uid": uid, "status": "pending"}, {"_id": 1}):
            continue
        bal = int(u.get("balance_p") or 0)
        if bal > 0:
            await wallet_apply(uid, -bal, "expire", ref=f"exp:{uid}:{now.date().isoformat()}", note=f"{INACTIVE_DAYS} din inactive")
        await users.update_one({"_id": uid}, {"$set": {"spins": 0, "inact_warn": False, "expired_at": now}, "$unset": {"inact_warn_at": ""}})
        await khadaan.expire_user(uid)       # v106: Khadaan ka Sona bhi
        if inbox_col is not None:
            await inbox_col.delete_many({"uid": uid})
        invalidate_user(uid)
        site_invalidate(uid)
        expired += 1
    # v15.4: 21 din se na aaye users ka bhaari data saaf (MongoDB chhota rahe). Account ka chhota record bachta hai —
    # taaki wahi aadmi dobara aakar welcome bonus / refer dobara na le sake. Points pehle hi expire ho chuke hote hain.
    slim = 0
    sq = {"last_seen": {"$lt": now - timedelta(days=INACTIVE_DAYS + INACTIVE_WARN_DAYS)}, "slim": {"$ne": True},
          "balance_p": {"$not": {"$gt": 0}}, "_id": {"$ne": ADMIN_ID}}
    async for u in users.find(sq, {"_id": 1}).limit(400):
        uid = int(u["_id"])
        if await withdrawals.find_one({"uid": uid, "status": "pending"}, {"_id": 1}):
            continue
        try:
            for col in (ledger, spin_log, inbox_col, post_views):
                if col is not None:
                    await col.delete_many({"uid": uid, "at": {"$lt": now - timedelta(days=INACTIVE_DAYS)}} if col is ledger else {"uid": uid})
            await users.update_one({"_id": uid}, {"$set": {"slim": True, "slim_at": now},
                                                  "$unset": {k: "" for k in ("wkc", "wkt", "gwk", "gday", "gmo", "glv_d", "glv_w", "tn_days",
                                                                             "tn_d0", "tn_w0", "tn_claims", "mis", "lv_bq", "cp_views")}})
            invalidate_user(uid)
            slim += 1
        except Exception:
            logger.exception("slim")
    if warned or expired or slim:
        logger.info("inactive cleanup: warned=%d expired=%d slim=%d", warned, expired, slim)
    return {"warned": warned, "expired": expired, "slim": slim}


_VID_NOTE = {"t": 0.0}


# ======================================================================
#  v8.9: 🏆 Weekly Game Contest · ❤️ dil bhar gaye (push) · 🙋 "kyun chhoda?" sawal
# ======================================================================
GAME_CONTEST_PTS = int(os.getenv("GAME_CONTEST_PTS", "1000"))      # is hafte sabse zyada khelne wale ko (100 pts = ₹1)
GAME_CONTEST_MIN_S = int(os.getenv("GAME_CONTEST_MIN_MIN", "30")) * 60  # kam se kam itna khela ho
WHY_AFTER_DAYS = int(os.getenv("WHY_AFTER_DAYS", "5"))              # itne din na aaye to ek baar pucho
WHY_OPTS = [("paise", "💸 Kamai kam lagi"), ("time", "⏰ Time nahi milta"), ("bore", "😴 Bore ho gaya"),
            ("dusra", "📱 Dusra app chalata hu"), ("dikkat", "🐞 App me dikkat"), ("aur", "🤷 Kuch aur")]


async def game_contest_once() -> None:
    """Shanivaar raat 11:50 ke baad (IST): is hafte ka Top Gamer -> GAME_CONTEST_PTS points. Hafte me ek hi baar.
    v16 fix: hafta Itwaar 00:00 se shuru hota hai — pehle Itwaar raat ko chalta tha to sirf us ek din ka khel ginta tha."""
    if GAME_CONTEST_PTS <= 0:
        return
    now = datetime.now(IST)
    if now.weekday() != 5 or (now.hour, now.minute) < (23, 50):
        return
    wk = week_key()
    if await config.find_one({"_id": "gcontest", "wk": wk}):
        return
    top = await users.find_one({f"gwk.{wk}": {"$gte": GAME_CONTEST_MIN_S}, "banned": {"$ne": True}, "junk": {"$ne": True}},
                               {"_id": 1, "name": 1, f"gwk.{wk}": 1}, sort=[(f"gwk.{wk}", -1)])
    await config.replace_one({"_id": "gcontest"}, {"_id": "gcontest", "wk": wk, "uid": (top or {}).get("_id"),
                                                    "name": disp_name((top or {}).get("name"), 30) if top else "", "at": now_utc()}, upsert=True)
    if not top:
        return
    uid = int(top["_id"])
    mins = int(((top.get("gwk") or {}).get(wk) or 0) // 60)
    r = await wallet_apply(uid, GAME_CONTEST_PTS, "contest", ref=f"gc:{wk}", note=f"Weekly Game Contest {wk}")
    if not (r or {}).get("ok", True):
        logger.warning("game contest credit failed %s", r)
    txt = (f"🏆 Badhai ho! Aap is hafte ke <b>Top Gamer</b> bane ({mins} min khela).\n"
           f"🎁 Inaam: <b>{GAME_CONTEST_PTS:,} points</b> aapke wallet me aa gaye!\n\nAgle hafte phir khelo 🎮")
    await deliver(uid, lambda c: bot.send_message(c, txt))
    site_invalidate(uid)
    spawn(alert_admin("gcontest", f"🏆 Weekly Game Contest: {esc(disp_name(top.get('name'), 30))} ({uid}) — {mins} min — {GAME_CONTEST_PTS} pts diye"))


async def hearts_core(uid: int, at_ms) -> dict:
    """❤️ Game me dil khatam -> kab bharenge (phone batata hai). Us waqt ek push: 'dil bhar gaye, wapas khelo'."""
    try:
        at = datetime.fromtimestamp(int(at_ms) / 1000, tz=timezone.utc)
    except (TypeError, ValueError, OverflowError, OSError):
        return {"ok": False}
    now = now_utc()
    if not (now + timedelta(minutes=1) <= at <= now + timedelta(hours=6)):
        return {"ok": False}
    await users.update_one({"_id": uid}, {"$set": {"hfull": at}})
    return {"ok": True}


async def why_core(uid: int, k) -> dict:
    k = str(k or "")
    if k not in dict(WHY_OPTS):
        return {"ok": False}
    await users.update_one({"_id": uid}, {"$set": {"why": k, "why_at": now_utc()}})
    return {"ok": True}


async def retention_once() -> None:
    now = now_utc()
    # ❤️ dil bhar gaye
    async for u in users.find({"hfull": {"$lte": now}}, {"_id": 1}).limit(300):
        await users.update_one({"_id": u["_id"]}, {"$unset": {"hfull": ""}})
        app_push("❤️ Dil bhar gaye!", "Aapke game ke saare dil wapas aa gaye — chalo agla level paar karein 🎮", "/?games=1", [int(u["_id"])])
    # 🙋 kuch din se nahi aaye -> ek baar pucho kyun (sirf ek baar, kabhi dobara nahi)
    if WHY_AFTER_DAYS <= 0:
        return
    q = {"last_seen": {"$lt": now - timedelta(days=WHY_AFTER_DAYS), "$gt": now - timedelta(days=WHY_AFTER_DAYS + 3)},
         "why_asked": {"$ne": True}, "banned": {"$ne": True}, "junk": {"$ne": True}}
    async for u in users.find(q, {"_id": 1}).limit(150):
        uid = int(u["_id"])
        await users.update_one({"_id": uid}, {"$set": {"why_asked": True}})
        if uid >= APP_UID_BASE:
            app_push("Aap kahan chale gaye? 🥺", "1 tap me batao kya kami lagi — hum use theek karenge", "/?why=1", [uid])
            continue
        kb_ = kb(*[[btn(lbl, f"why:{k}")] for k, lbl in WHY_OPTS])
        try:
            await bot.send_message(uid, "🙋 Kuch din se aap nahi aaye — sab theek?\nBas 1 tap me batao kya kami lagi, hum use theek karenge 🙏",
                                   reply_markup=kb_)
        except TelegramAPIError:
            pass
        await asyncio.sleep(0.05)


@router.callback_query(F.data.startswith("why:"))
async def cb_why(cb: CallbackQuery):
    await why_core(cb.from_user.id, cb.data[4:])
    await cb.answer("Shukriya! 🙏")
    await safe_edit(cb, "🙏 Shukriya batane ke liye! Hum is par kaam karenge.\nKabhi bhi wapas aao — aapke points safe hain 💛",
                    kb([btn("🎁 App kholo", url=f"{WEBSITE_URL.rstrip('/')}/")]))


async def why_stats_text() -> str:
    rows = [r async for r in await users.aggregate([{"$match": {"why": {"$exists": True}}}, {"$group": {"_id": "$why", "n": {"$sum": 1}}}])]
    if not rows:
        return ""
    lbl = dict(WHY_OPTS)
    rows.sort(key=lambda r: -r["n"])
    return "\n\n🙋 <b>Log kyun chhod rahe hain</b> (unhi se pucha):\n" + "\n".join(f"{lbl.get(r['_id'], r['_id'])}: <b>{r['n']}</b>" for r in rows)


async def retention_loop() -> None:
    await asyncio.sleep(90)
    while True:
        for fn in (game_contest_once, retention_once):
            try:
                await fn()
            except Exception:
                logger.exception("retention_loop %s", fn.__name__)
        await asyncio.sleep(120)


async def inactive_loop() -> None:
    await asyncio.sleep(300)
    while True:
        try:
            await inactive_run()
        except Exception:
            logger.exception("inactive_loop")
        if time.time() - _VID_NOTE["t"] > 20 * 3600:      # din me ek baar video check ki yaad
            _VID_NOTE["t"] = time.time()
            try:
                await video_due_notify()
            except Exception:
                logger.exception("video_due_notify")
        await asyncio.sleep(6 * 3600)


async def aa_user_find(by: dict, b: dict) -> dict:
    q = str(b.get("q") or "").strip()
    if not q:
        return _aa_err("ID, email ya naam likho")
    flt: dict
    if re.fullmatch(r"\d{4,15}", q):
        flt = {"_id": int(q)}
    elif "@" in q and site_ctx.get("db") and site_ctx["db"].get("app_accounts") is not None:
        acc = await site_ctx["db"]["app_accounts"].find_one({"email": q.lower()}, {"_id": 1})
        flt = {"_id": int(acc["_id"])} if acc else {"_id": -1}
    else:
        flt = {"name": {"$regex": re.escape(q[:30]), "$options": "i"}}
    rows = []
    async for u in users.find(flt, {"name": 1, "balance_p": 1, "spins": 1, "ref_count": 1, "banned": 1, "verified": 1,
                                    "last_seen": 1, "earned_p": 1, "withdrawn_p": 1, "avatar_v": 1, "task_n": 1, "wd_free": 1}).limit(10):
        ls = u.get("last_seen")
        rows.append({"uid": int(u["_id"]), "name": u.get("name") or "User", "balance_p": int(u.get("balance_p") or 0),
                     "spins": int(u.get("spins") or 0), "refs": int(u.get("ref_count") or 0), "banned": bool(u.get("banned")),
                     "verified": bool(u.get("verified")), "earned_p": int(u.get("earned_p") or 0),
                     "withdrawn_p": int(u.get("withdrawn_p") or 0), "app": int(u["_id"]) >= APP_UID_BASE,
                     "task_n": int(u.get("task_n") or 0), "wd_free": bool(u.get("wd_free")),
                     "last_seen": ls.isoformat() if hasattr(ls, "isoformat") else "",
                     "av": (f"/av/{site_app._pid(u['_id'])}.jpg?v={int(u['avatar_v'])}" if u.get("avatar_v") else "")})
    return {"ok": True, "rows": rows}


async def aa_user_act(by: dict, b: dict) -> dict:
    try:
        uid = int(b.get("uid"))
    except (TypeError, ValueError):
        return _aa_err("User ID galat")
    act = str(b.get("action") or "")
    if act in ("ban", "unban"):
        r = await users.update_one({"_id": uid}, {"$set": {"banned": act == "ban"}})
        invalidate_user(uid)
        site_invalidate(uid)
        return {"ok": bool(r.matched_count), "msg": ("🚫 Ban ho gaya" if act == "ban" else "✅ Unban ho gaya") if r.matched_count else "User nahi mila"}
    if act == "points":
        try:
            amt = int(b.get("amount"))
        except (TypeError, ValueError):
            return _aa_err("Points number me likho (minus bhi chalega)")
        if not amt or abs(amt) > 1_000_000:
            return _aa_err("Points 1 se 10 lakh ke beech")
        res = await wallet_apply(uid, amt, "admin_adjust", note=str(b.get("note") or "Admin")[:100], by=by.get("uid"),
                                 earned_delta=amt if amt > 0 else 0)
        site_invalidate(uid)
        if not res.get("ok"):
            return _aa_err("Nahi hua: " + str(res.get("reason")))
        return {"ok": True, "msg": f"✅ Balance ab {int(res.get('balance_p') or 0):,} pts"}
    if act == "spins":
        try:
            n = int(b.get("amount"))
        except (TypeError, ValueError):
            return _aa_err("Spin number me likho")
        if not 1 <= n <= 100:
            return _aa_err("1 se 100 spin")
        await grant_spins(uid, n, f"adm:{uid}:{int(time.time())}", "admin")
        return {"ok": True, "msg": f"🎡 +{n} spin de diye"}
    if act in ("tasks", "wdfree"):              # v90.4: sirf maalik (Asad) — task ginti badhao / withdraw bina rok
        if int(by.get("uid") or 0) != ADMIN_ID:
            return _aa_err("Ye sirf maalik kar sakta hai")
        if act == "tasks":
            try:
                n = int(b.get("amount"))
            except (TypeError, ValueError):
                return _aa_err("Task ginti number me likho (minus bhi chalega)")
            if not n or abs(n) > 1000:
                return _aa_err("1 se 1000 ke beech")
            r = await users.find_one_and_update({"_id": uid}, {"$inc": {"task_n": n}}, projection={"task_n": 1}, return_document=ReturnDocument.AFTER)
            if not r:
                return _aa_err("User nahi mila")
            if int(r.get("task_n") or 0) < 0:
                await users.update_one({"_id": uid}, {"$set": {"task_n": 0}})
            spawn(maybe_credit_referral(uid))
            msg = f"📋 Task ginti ab {max(0, int(r.get('task_n') or 0))}"
        else:
            on = bool(b.get("on"))
            r = await users.update_one({"_id": uid}, {"$set": {"wd_free": on, "wdf_at": now_utc()}})
            if not r.matched_count:
                return _aa_err("User nahi mila")
            if on:
                await wd_pool_done(uid)
            msg = "🔓 Is user ka withdraw ab bina rok (khazana, hafte ki had, dost / task / Sunday sharte nahi)" if on else "🔒 Withdraw wapas normal shart ke saath"
        try:
            await config.update_one({"_id": "admlog"}, {"$push": {"items": {"$each": [{"at": now_utc(), "by": int(by.get("uid") or 0), "uid": uid,
                                                                                           "act": act, "v": b.get("amount") if act == "tasks" else bool(b.get("on"))}],
                                                                              "$slice": -300}}}, upsert=True)
        except Exception:
            pass
        invalidate_user(uid)
        site_invalidate(uid)
        return {"ok": True, "msg": msg}
    if act == "avatar_del":
        r = await avatar_core(uid, "del", b"", by_admin=True)
        return {"ok": True, "msg": "🖼 Photo hata di" if r.get("status") == "ok" else "Is user ki photo nahi hai"}
    return _aa_err("Galat action")


# ======================================================================
#  🖼 PROFILE PHOTO  (user apni photo lagata hai — AVATAR_PTS points lagte hain)
# ======================================================================
AVATAR_PTS = int(os.getenv("AVATAR_PTS", "500"))
AVATAR_MAX_BYTES = 48 * 1024


def _img_ok(data: bytes) -> bool:
    """Sirf JPEG / PNG / WebP (app 256x256 JPEG bhejta hai)."""
    return bool(data) and len(data) <= AVATAR_MAX_BYTES and (
        data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n" or (data[:4] == b"RIFF" and data[8:12] == b"WEBP"))


async def avatar_core(uid: int, op: str, data: bytes = b"", by_admin: bool = False) -> dict:
    """op=set: AVATAR_PTS kaat kar photo lagao · op=preset: free anime avatar · op=del: photo hatao (free, points wapas nahi)."""
    col = site_ctx["db"].get("avatars")
    if col is None:
        return {"status": "error", "msg": "Thodi der baad try karo"}
    pid = site_app._pid(uid)
    if op == "del":
        r = await col.delete_one({"_id": pid})
        await users.update_one({"_id": uid}, {"$unset": {"avatar_v": ""}})
        site_app.avatar_changed(uid, None)
        site_invalidate(uid)
        if by_admin and r.deleted_count:
            spawn(deliver(uid, lambda cid: bot.send_message(
                cid, "🖼 Aapki profile photo rules ke hisaab se hata di gayi. Nayi photo app me laga sakte ho.")))
        return {"status": "ok" if r.deleted_count else "none"}
    if op not in ("set", "preset"):
        return {"status": "error", "msg": "Galat kaam"}
    if not _img_ok(data):
        return {"status": "bad", "msg": "Photo sahi nahi hai — dobara chuno (JPG / PNG)"}
    u = await users.find_one({"_id": uid}, {"banned": 1, "verified": 1})
    if not u:
        return {"status": "error", "msg": "Pehle login karo"}
    if u.get("banned"):
        return {"status": "banned", "msg": "Account restricted hai"}
    v = int(time.time())
    if op == "preset":                  # v37: anime avatar free hai — points nahi katte
        await col.replace_one({"_id": pid}, {"_id": pid, "uid": uid, "img": bytes(data), "v": v, "at": now_utc(), "preset": 1}, upsert=True)
        await users.update_one({"_id": uid}, {"$set": {"avatar_v": v}})
        site_app.avatar_changed(uid, v)
        site_invalidate(uid)
        return {"status": "ok", "av": site_app.avatar_url(uid), "cost": 0}
    res = await wallet_apply(uid, -AVATAR_PTS, "avatar", ref=f"{uid}:{v}", note="Profile photo")
    if not res.get("ok"):
        if res.get("reason") == "low":
            return {"status": "low", "need": AVATAR_PTS, "msg": f"Photo lagane ke liye {AVATAR_PTS:,} points chahiye"}
        return {"status": "error", "msg": "Dobara try karo"}
    await col.replace_one({"_id": pid}, {"_id": pid, "uid": uid, "img": bytes(data), "v": v, "at": now_utc()}, upsert=True)
    await users.update_one({"_id": uid}, {"$set": {"avatar_v": v}})
    site_app.avatar_changed(uid, v)
    site_invalidate(uid)
    return {"status": "ok", "av": site_app.avatar_url(uid), "balance_p": int(res.get("balance_p") or 0), "cost": AVATAR_PTS}


async def aa_settings(by: dict, b: dict) -> dict:
    """Spin on/off, Bonus Points Hour, tutorial video links — Admin Panel → Settings."""
    if b.get("set") == "spin":
        SPIN_CFG["on"] = bool(b.get("on"))
        await spin_cfg_save()
        live_state["v"] += 1
    elif b.get("set") == "boost":
        mult = int(b.get("mult") or 1)
        if mult <= 1:
            BOOST.update(mult=1, until=None)
            await config.replace_one({"_id": "boost"}, {"_id": "boost", "mult": 1, "until": None}, upsert=True)
        else:
            hours = max(0.5, min(48.0, float(b.get("hours") or 2)))
            until = now_utc() + timedelta(hours=hours)
            BOOST.update(mult=max(2, min(5, mult)), until=until)
            await config.replace_one({"_id": "boost"}, {"_id": "boost", "mult": BOOST["mult"], "until": until}, upsert=True)
        live_state["v"] += 1
    elif b.get("set") == "links":
        doc = {"_id": "tut_links"}
        for k in ("entry_video", "drop_video", "bot_video", "welcome_image"):
            v = str(b.get(k) or "").strip()
            if v and not re.match(r"^https?://\S{4,400}$", v):
                return _aa_err(f"{k}: link sahi nahi")
            doc[k] = v
            LINKS[k] = v
        for k in ("entry_video_show", "drop_video_show", "bot_video_show"):
            doc[k] = LINKS[k] = "1" if b.get(k) in (True, 1, "1", "on", "true") else ""
        await config.replace_one({"_id": "tut_links"}, doc, upsert=True)
        live_state["v"] += 1
    elif b.get("set") == "ads":
        links, bad = parse_direct_links(b.get("direct") or "")
        if bad:
            return _aa_err("Ye link sahi nahi (https:// se shuru ho): " + ", ".join(bad[:3]))
        if b.get("inapp") in ("on", "off"):
            ADS_CFG["inapp"] = b["inapp"]
        if b.get("banner") in ("off", "tg", "all"):
            ADS_CFG["banner"] = b["banner"]
        tag = str(b.get("tag") or "").strip()
        if tag:
            pt = parse_ad_tag(tag)
            if not pt:
                return _aa_err("Banner code samajh nahi aaya — Monetag se poora code copy karke paste karo (ya sirf zone number)")
            ADS_CFG["banner_src"], ADS_CFG["banner_zone"] = pt
        ADS_CFG["direct"] = links
        if b.get("web") in ("on", "off"):
            ADS_CFG["web"] = b["web"]
        wtag = str(b.get("webtag") or "").strip()
        if wtag:
            if wtag.lower() in ("-", "x", "hatao", "remove"):
                ADS_CFG["web_src"], ADS_CFG["web_zone"] = "", ""
            else:
                m_ = re.search(r"<script[^>]*\bsrc=[\"'](https://[\w.-]+\.[a-z]{2,}/[\w./-]{1,80})[\"']", wtag, re.I)
                pt = parse_ad_tag(wtag) if not re.fullmatch(r"\d{5,10}", wtag) else None
                if pt:
                    ADS_CFG["web_src"], ADS_CFG["web_zone"] = pt
                elif m_:
                    ADS_CFG["web_src"], ADS_CFG["web_zone"] = m_.group(1), ""
                else:
                    return _aa_err("Website ad code samajh nahi aaya — Monetag se poora code (script) copy karke paste karo")
        if "walls" in b:
            walls, badw = parse_walls(b.get("walls"))
            if badw:
                return _aa_err("Survey link sahi nahi (har line: Naam | https://...{uid}...): " + ", ".join(badw[:2]))
            ADS_CFG["walls"] = walls
        await ads_save()
    bi = boost_info() if BOOST.get("until") else None
    return {"ok": True, "msg": "✅ Save ho gaya" if b.get("set") else "", "ads": dict(ADS_CFG, default_direct=DEFAULT_DIRECT_LINK, mgpb=await mgpb_stats()),
            "postback": {"key": await postback_key(), "pts_per_usd": OFFER_PTS_PER_USD, "max": OFFER_MAX_PTS},
            "spin_on": bool(SPIN_CFG.get("on")), "boost": ({"mult": bi["mult"], "until": bi["until"]} if bi else None),
            "links": {k: LINKS.get(k, "") for k in ("entry_video", "drop_video", "bot_video", "welcome_image",
                                                    "entry_video_show", "drop_video_show", "bot_video_show")},
            "inactive_days": INACTIVE_DAYS, "media_chat": MEDIA_CHAT_ID or video_chat()}


async def aa_media_list(by: dict, b: dict) -> dict:
    if media_col is None:
        return {"ok": True, "rows": []}
    rows = []
    async for d in media_col.find({}).sort("at", -1).limit(40):
        at = d.get("at")
        rows.append({"id": d["_id"], "url": f"{WEBSITE_URL.rstrip('/')}/m/{d['_id']}", "kind": d.get("kind", ""), "size": int(d.get("size") or 0),
                     "preview": (d.get("text") or "")[:70], "at": at.isoformat() if hasattr(at, "isoformat") else ""})
    return {"ok": True, "rows": rows}


async def aa_media_text(by: dict, b: dict) -> dict:
    """📝 App Admin Panel se likh kar page banao (shortlink ke baad yahi khulega). `backtick` = tap-copy code."""
    txt = str(b.get("text") or "").strip()[:4000]
    if not txt or media_col is None:
        return _aa_err("Pehle kuch likho")
    h = esc(txt)
    h = re.sub(r"`([^`\n]{1,200})`", r"<code>\1</code>", h)
    h = re.sub(r"\*\*([^*\n]{1,200})\*\*", r"<b>\1</b>", h)
    mid = secrets.token_urlsafe(6).replace("-", "x").replace("_", "y")
    await media_col.insert_one({"_id": mid, "kind": "text", "html": h, "text": txt, "size": len(txt),
                                "chat": None, "msg": None, "at": now_utc(), "by": int(by.get("uid") or 0)})
    return {"ok": True, "url": f"{WEBSITE_URL.rstrip('/')}/m/{mid}", "msg": "✅ Page ban gaya"}


async def aa_media_del(by: dict, b: dict) -> dict:
    """🗑 Media / text link hatao (link band ho jata hai)."""
    mid = str(b.get("id") or "")
    if media_col is None or not re.fullmatch(r"[A-Za-z0-9]{4,16}", mid):
        return _aa_err("link nahi mila")
    d = await media_col.find_one_and_delete({"_id": mid})
    if not d:
        return _aa_err("link nahi mila")
    if d.get("chat") and d.get("msg"):
        try:
            await bot.delete_message(d["chat"], d["msg"])
        except TelegramAPIError:
            pass
    hk = site_ctx.get("hooks") or {}
    if hk.get("media_forget"):
        hk["media_forget"](mid)
    return {"ok": True, "msg": "🗑 Link hata diya"}


async def media_from_upload(file_id: str, kind: str, mime: str, size: int, chat: int, msg: int, by: int) -> str:
    """App ke Admin Panel se upload hui file (site ne Telegram log channel me bheji) -> link."""
    mid = secrets.token_urlsafe(6).replace("-", "x").replace("_", "y")
    await media_col.insert_one({"_id": mid, "file_id": file_id, "kind": kind, "mime": mime, "size": size,
                                "chat": chat, "msg": msg, "at": now_utc(), "by": by})
    return f"{WEBSITE_URL.rstrip('/')}/m/{mid}"


def _aa_err(msg: str) -> dict:
    return {"ok": False, "error": msg}


_AA_STATS: dict = {"t": 0.0, "d": None}


async def aa_stats(by: dict, b: dict) -> dict:
    """v0: Admin menu ke upar ki ginti + tiles ke badge. 60 sec cache (menu baar-baar khulta hai — Mongo par bojh kam)."""
    hit = _AA_STATS.get("d")
    if hit and time.time() - _AA_STATS["t"] < 60 and not b.get("fresh"):
        return hit
    d = await _aa_stats_build()
    _AA_STATS.update(t=time.time(), d=d)
    return d


async def _aa_stats_build() -> dict:
    n_users = await users.count_documents({"junk": {"$ne": True}})
    n_app = await users.count_documents({"app_user": True})
    n_entries = await entries.count_documents({})
    n_wd = await withdrawals.count_documents({"status": "pending"})
    subs = site_ctx["db"].get("push_subs") if site_ctx.get("db") else None
    n_push = await subs.count_documents({}) if subs is not None else 0
    pl = site_ctx.get("push_last") or {}
    given = {}
    try:
        day0 = datetime.now(IST).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
        async for g in await ledger.aggregate([
                {"$match": {"at": {"$gte": day0}, "amount_p": {"$gt": 0}, "type": {"$nin": ["refund", "admin_adjust"]}}},
                {"$group": {"_id": "$type", "p": {"$sum": "$amount_p"}}}]):
            given[str(g["_id"])] = int(g["p"])
    except Exception:
        logger.exception("stats given")
    d = await active_drop()
    badges = {}
    for k, fn in (("proofs_pending", lambda: _ap().count_documents({"status": "pending"})),
                  ("vid_pending", lambda: vids.count_documents({"status": "pending"})),
                  ("pub_new", lambda: mongo[DB_NAME]["pub_requests"].count_documents({"status": "new"}))):
        try:
            badges[k] = await fn()
        except Exception:
            badges[k] = 0
    try:
        badges["ut_live"] = bool(utsav.current())
    except Exception:
        badges["ut_live"] = False
    return {"ok": True, "users": n_users, "app_users": n_app, "entries": n_entries, "wd_pending": n_wd, **badges,
            "push_subs": n_push, "push_last": pl, "given_today": given, "drop": ({"no": d["_id"], "status": d["status"], "label": d.get("label")} if d else None)}


# ---------------------------------------------------------------- giveaway
async def aa_gw_get(by: dict, b: dict) -> dict:
    gw = await get_giveaway()
    n = await entries.count_documents({})
    recent = []
    async for e in entries.find({}).sort("entered_at", -1).limit(20):
        recent.append({"id": e["_id"], "name": disp_name(e.get("name"), 24), "tickets": int(e.get("tickets") or 1)})
    if not gw:
        return {"ok": True, "gw": None, "entries": n, "recent": recent}
    wa = gw.get("winner_at")
    lk = [{"label": l.get("label"), "url": l.get("url")} for l in (gw.get("links") or [])]
    return {"ok": True, "entries": n, "recent": recent, "gw": {
        "code": gw.get("code"), "note": _plain(gw.get("note") or ""), "closing": bool(gw.get("closing")),
        "winner_at": wa.astimezone(IST).strftime("%d %b, %I:%M %p") if hasattr(wa, "astimezone") else "",
        "winner_input": wa.astimezone(IST).strftime("%d/%m %H:%M") if hasattr(wa, "astimezone") else "",
        "links": lk, "links_text": "\n".join(f"{l['label'] or 'Link'} - {l['url']}" for l in lk),
        "spins": int(gw.get("spins") or 0), "pts": int(gw.get("pts") or 0), "posted": bool(gw.get("post_msg_id"))}}


async def aa_gw_edit(by: dict, b: dict) -> dict:
    """Live giveaway badlo — entries safe rehti hain. Channel post bhi update (ya nayi) hoti hai."""
    gw = await get_giveaway()
    if not gw or gw.get("closing"):
        return _aa_err("Abhi koi live giveaway nahi hai")
    code = str(b.get("code") or "").strip()[:60]
    if not code:
        return _aa_err("Code khali nahi ho sakta")
    raw_links = str(b.get("links") or "").strip()
    links, _bad = parse_links(raw_links)
    if raw_links and not links:
        return _aa_err("Link samajh nahi aaya — har line me: Naam - https://link")
    upd = {"code": code, "links": links, "video_url": links[0]["url"] if links else None,
           "note": esc(str(b.get("note") or "").strip()[:500]) or None}
    wt = str(b.get("winner_time") or "").strip()
    if wt:
        wa = parse_winner_time(wt)
        if not wa:
            return _aa_err("Winner time samajh nahi aaya (jaise: 5/12 21:00, kal 9pm, Saturday raat 9 baje)")
        if wa <= now_utc():
            return _aa_err("Winner time beet chuka hai — aage ka time do")
        upd.update({"winner_at": wa, **winner_time_flags(wa)})
    else:
        upd.update({"winner_at": None, **winner_time_flags(None)})
    try:
        upd["spins"] = max(0, min(20, int(b.get("spins") or 0)))
    except ValueError:
        pass
    try:
        upd["pts"] = max(0, min(100000, int(float(str(b.get("pts") or 0)))))
    except (ValueError, OverflowError):
        pass
    await config.update_one({"_id": "giveaway"}, {"$set": upd})
    live_state["v"] += 1
    gw.update(upd)
    if gw.get("post_msg_id"):
        post = await refresh_channel_post(gw)
    elif links or upd["note"]:
        mid = await send_giveaway_post(gw)
        if mid:
            await config.update_one({"_id": "giveaway"}, {"$set": {"post_msg_id": mid}})
        post = "✅ nayi post ho gayi" if mid else "⚠️ nahi gayi — bot ko channel me admin banao"
    else:
        post = "— (link/note nahi, isliye post nahi)"
    return {"ok": True, "msg": f"✅ Giveaway update ho gaya. Channel post: {_plain(post)}"}


async def aa_gw_repost(by: dict, b: dict) -> dict:
    """Channel par giveaway post dobara bhejo (purani hata kar)."""
    gw = await get_giveaway()
    if not gw or gw.get("closing"):
        return _aa_err("Abhi koi live giveaway nahi hai")
    await drop_channel_post(gw.get("post_msg_id"))
    mid = await send_giveaway_post(gw)
    await config.update_one({"_id": "giveaway"}, {"$set": {"post_msg_id": mid}})
    if not mid:
        return _aa_err("Channel post nahi gayi — bot ko channel me admin banao (Post messages ki permission ke saath)")
    return {"ok": True, "msg": "✅ Channel par post ho gayi"}


async def aa_gw_publish(by: dict, b: dict) -> dict:
    code = str(b.get("code") or "").strip()[:60]
    if not code:
        return _aa_err("Giveaway ka code likho")
    links, _bad = parse_links(str(b.get("links") or ""))
    note = esc(str(b.get("note") or "").strip()[:500]) or None
    wa = None
    wt = str(b.get("winner_time") or "").strip()
    if wt:
        wa = parse_winner_time(wt)
        if not wa:
            return _aa_err("Winner time samajh nahi aaya (jaise: 5/12 21:00, kal 9pm, Saturday raat 9 baje)")
    try:
        spins = max(0, min(20, int(b.get("spins") or 0)))
    except ValueError:
        spins = 0
    try:
        gpts = max(0, min(100000, int(float(str(b.get("pts") or 0)))))
    except (ValueError, OverflowError):
        gpts = 0
    data = {"code": code, "links": links, "note": note, "winner_at": wa.isoformat() if wa else None,
            "close_entries": bool(b.get("close_entries")), "spins": spins, "pts": gpts, "reset": bool(b.get("reset", True))}
    if broadcast_lock.locked():
        return _aa_err("Abhi ek process chal raha hai, thodi der baad try karo")
    text = await publish_giveaway(data)
    return {"ok": True, "msg": _plain(text)}


async def aa_gw_random(by: dict, b: dict) -> dict:
    ex = {int(x) for x in (b.get("exclude") or []) if str(x).lstrip("-").isdigit()}
    pick = await pick_random_winner(ex)
    if not pick:
        return _aa_err("Koi entry nahi mili")
    u = await users.find_one({"_id": pick["_id"]}, {"name": 1}) or {}
    return {"ok": True, "id": pick["_id"], "name": disp_name(u.get("name"), 30), "tickets": int(pick.get("tickets") or 1)}


async def aa_gw_declare(by: dict, b: dict) -> dict:
    wl = []
    for w in (b.get("winners") or [])[:MAX_WINNERS]:
        try:
            wid = int(w.get("id"))
        except (TypeError, ValueError):
            return _aa_err("Winner ID galat hai")
        code = str(w.get("code") or "").strip()[:200]
        if not code:
            return _aa_err("Har winner ka redeem code likho")
        if not await users.find_one({"_id": wid}, {"_id": 1}):
            return _aa_err(f"ID {wid} database me nahi mili")
        wl.append({"id": wid, "code": code, "random": bool(w.get("random"))})
    if not wl:
        return _aa_err("Kam se kam 1 winner chuno")
    if len({x["id"] for x in wl}) != len(wl):
        return _aa_err("Ek hi winner do baar hai")
    if broadcast_lock.locked():
        return _aa_err("Abhi ek process chal raha hai, thodi der baad try karo")
    spawn(declare_winner(wl))
    return {"ok": True, "msg": f"Winner process shuru — {len(wl)} winner. Report Telegram par bhi aayegi."}


# ---------------------------------------------------------------- drops
async def aa_drop_list(by: dict, b: dict) -> dict:
    rows = []
    async for d in drops.find({}).sort("_id", -1).limit(15):
        ga = d.get("go_live_at")
        rows.append({"no": d["_id"], "status": d.get("status"), "label": d.get("label"), "total": d.get("total"),
                     "claimed": int(d.get("claimed_count") or 0), "mode": d.get("mode"),
                     "at": ga.astimezone(IST).strftime("%d %b, %I:%M %p") if hasattr(ga, "astimezone") else ""})
    ad = await autodrop_cfg()
    return {"ok": True, "drops": rows, "max_codes": DROP_MAX_CODES,
            "auto": {"on": bool(ad["on"]), "slots": int(ad["slots"]), "pts": int(ad["pts"]), "hour": int(ad["hour"])}}


async def aa_autodrop_set(by: dict, b: dict) -> dict:
    """v38: app ke Admin Panel se roz ka auto drop (winners × points, time, on/off) + abhi ek drop."""
    if b.get("now"):
        r = await autodrop_once(force=True)
        return {"ok": True, "msg": "Drop laga diya ✅" if str(r).startswith("drop:") else f"Drop nahi laga ({r})"}
    sp = parse_slots_pts(f"{b.get('slots')} {b.get('pts')}")
    if not sp:
        return _aa_err(f"Winners 1–{DROP_MAX_CODES} aur points 1–100000 likho")
    try:
        hour = int(b.get("hour"))
    except (TypeError, ValueError):
        hour = -1
    if not 0 <= hour <= 23:
        return _aa_err("Time 0–23 ke beech (jaise 20 = raat 8 baje)")
    await config.update_one({"_id": "autodrop"}, {"$set": {"slots": sp[0], "pts": sp[1], "hour": hour, "on": bool(b.get("on"))}}, upsert=True)
    note = _plain(await drop_reamount_today(*sp)).strip()
    return {"ok": True, "msg": f"Save ho gaya ✅ roz {hour}:00 · {sp[0]} × {sp[1]} pts" + (f" · {note}" if note else "")}


async def aa_drop_create(by: dict, b: dict) -> dict:
    sp = parse_slots_pts(f"{b.get('pts_n')} {b.get('pts_p')}") if (b.get("pts_n") or b.get("pts_p")) else parse_slots_pts(str(b.get("codes") or ""))
    if sp:                                  # v38: points drop — code nahi chahiye
        codes = pts_codes(*sp)
    else:
        codes = [c.strip() for c in str(b.get("codes") or "").splitlines() if c.strip()]
        codes = list(dict.fromkeys(c[:200] for c in codes))
    if not codes:
        return _aa_err("Winners aur points likho (ya purane tarike se codes)")
    if len(codes) > DROP_MAX_CODES:
        return _aa_err(f"Ek drop me max {DROP_MAX_CODES} codes")
    go = parse_drop_time(str(b.get("time") or ""))
    if not go or (go - now_utc()).total_seconds() < 60:
        return _aa_err("Time sahi likho (jaise 10m, 2h, 9:30 PM) — kam se kam 1 minute baad")
    label = str(b.get("label") or "").strip()[:60] or DEFAULT_DROP_LABEL
    mode = "lucky" if b.get("mode") == "lucky" else "fast"
    try:
        spins = max(0, min(20, int(b.get("spins") or 0)))
    except ValueError:
        spins = 0
    if await active_drop():
        return _aa_err("Ek drop pehle se active hai")
    no = await create_drop(codes, go, label, mode, spins)
    if no is None:
        return _aa_err("Channel par teaser post nahi gayi — bot ko channel me admin banao")
    app_push(f"⚡ Drop #{no} aa raha hai", f"{label} · {fmt_drop_time(go)} par live. Ready raho!", "/?tab=drops")
    return {"ok": True, "msg": f"Drop #{no} set ho gaya — {len(codes)} codes, {fmt_drop_time(go)} IST"}


async def aa_drop_cancel(by: dict, b: dict) -> dict:
    try:
        no = int(b.get("no"))
    except (TypeError, ValueError):
        return _aa_err("Drop number galat")
    return {"ok": True, "msg": _plain(await cancel_drop(no))}


# ---------------------------------------------------------------- withdrawals
async def aa_wd_list(by: dict, b: dict) -> dict:
    st = b.get("status") if b.get("status") in ("pending", "paid", "rejected", "disputed") else "pending"
    rows = []
    async for w in withdrawals.find({"status": st}).sort("created_at", 1 if st == "pending" else -1).limit(40):
        ca = w.get("created_at")
        risk = ""
        if st == "pending":
            try:
                risk = await risk_note(w["uid"])
            except Exception:
                risk = ""
        rows.append({"id": w["_id"], "uid": w["uid"], "name": disp_name(w.get("name"), 30), "amount_p": int(w["amount_p"]),
                     "method": METHOD_LABEL.get(w["method"], w["method"]), "m": w["method"], "detail": w.get("detail"),
                     "gcode": w.get("gcode"),
                     "holder": w.get("holder"), "status": w.get("status"), "risk": risk,
                     "at": ca.astimezone(IST).strftime("%d %b, %I:%M %p") if hasattr(ca, "astimezone") else ""})
    return {"ok": True, "rows": rows, "pending": await withdrawals.count_documents({"status": "pending"})}


async def gplay_pay(wid: str, code: str, by_uid: int, by_name: str) -> dict:
    """Google Play code wali withdraw: admin code deta hai -> user ko app + DM me, proof channel par."""
    code = " ".join(str(code or "").split())[:200]
    if len(code) < 6:
        return {"ok": False, "error": "Redeem code sahi likho (kam se kam 6 akshar)"}
    w = await withdrawals.find_one_and_update(
        {"_id": wid, "status": "pending", "method": "gplay"},
        {"$set": {"status": "paid", "paid_at": now_utc(), "by": by_uid, "by_name": by_name, "gcode": code}},
    )
    if not w:
        return {"ok": False, "error": "Ye request pehle hi process ho chuki hai (ya Google Play wali nahi hai)"}
    w["gcode"] = code
    await users.update_one({"_id": w["uid"]}, {"$inc": {"withdrawn_p": w["amount_p"]}})
    site_invalidate(w["uid"])
    await ask_user_confirm(w)
    info = await wd_admin_view(w)
    spawn(sync_admin_cards(wid, f"🎁 <b>Code bhej diya</b> — {esc(by_name)}\n\n{info}"))
    spawn(proof_ask({**w, "status": "paid"}, 0))
    await safe_log(f"🎁 <b>Google Play code bheja</b> ({esc(by_name)})\n\n{info}")
    return {"ok": True, "msg": "✅ Code user ko bhej diya — app aur Telegram dono me. Confirmation maangi gayi."}


async def aa_wd_paid(by: dict, b: dict) -> dict:
    wid = str(b.get("id") or "")
    cur = await withdrawals.find_one({"_id": wid}, {"method": 1})
    if cur and cur.get("method") == "gplay":
        return await gplay_pay(wid, str(b.get("code") or ""), by["uid"], by["name"] + " (app)")
    w = await withdrawals.find_one_and_update(
        {"_id": wid, "status": "pending"},
        {"$set": {"status": "paid", "paid_at": now_utc(), "by": by["uid"], "by_name": by["name"] + " (app)"}},
    )
    if not w:
        return _aa_err("Ye request pehle hi process ho chuki hai")
    await users.update_one({"_id": w["uid"]}, {"$inc": {"withdrawn_p": w["amount_p"]}})
    site_invalidate(w["uid"])
    await ask_user_confirm(w)
    info = await wd_admin_view(w)
    spawn(sync_admin_cards(wid, f"✅ <b>Paid</b> — {esc(by['name'])} ne app se bheja.\n\n{info}"))
    spawn(proof_ask({**w, "status": "paid"}, int(by["uid"]) if int(by["uid"] or 0) < APP_UID_BASE else ADMIN_ID))
    await safe_log(f"💸 <b>Withdraw Paid</b> (app: {esc(by['name'])})\n\n{info}")
    return {"ok": True, "msg": "Paid mark ho gaya, user se confirmation maangi gayi"}


@tx
async def aa_wd_reject(by: dict, b: dict) -> dict:
    wid = str(b.get("id") or "")
    w = await withdrawals.find_one_and_update(
        {"_id": wid, "status": "pending"},
        {"$set": {"status": "rejected", "rejected_at": now_utc(), "by": by["uid"], "by_name": by["name"] + " (app)"}},
    )
    if not w:
        return _aa_err("Ye request pehle hi process ho chuki hai")
    await wallet_apply(w["uid"], int(w.get("gross_p") or w["amount_p"]), "refund", ref=f"rej:{wid}", note="withdraw reject", by=by["uid"])
    if w.get("starter"):
        await users.update_one({"_id": w["uid"]}, {"$unset": {"starter_done": ""}})      # pehla ₹10 phir se le sakta hai
    await deliver(w["uid"], lambda cid: bot.send_message(
        cid, f"❌ {rs(w['amount_p'])} withdraw verify nahi hua. Paisa balance me wapas aa gaya. Help: {esc(SUPPORT_USERNAME)}"))
    info = await wd_admin_view(w)
    spawn(sync_admin_cards(wid, f"❌ <b>Reject</b> — {esc(by['name'])} ne app se reject kiya.\n\n{info}"))
    return {"ok": True, "msg": "Reject ho gaya, paisa user ke balance me wapas"}


# ---------------------------------------------------------------- broadcast + notice
async def _app_broadcast(text: str, seg: Optional[str]) -> None:
    async with broadcast_lock:
        try:
            uids = [d["_id"] async for d in users.find(seg_query(seg), {"_id": 1})]
            stats = await run_broadcast(uids, lambda uid: bot.send_message(uid, text), allow_silent=True)
            await notify_admin(f"✅ <b>App broadcast complete</b>\n✅ {stats['sent']} / {stats['total']}  ·  🚫 {stats['junk']}")
        except Exception:
            logger.exception("app broadcast")
            await notify_admin("❌ App broadcast me error aaya.")


async def aa_broadcast(by: dict, b: dict) -> dict:
    raw = str(b.get("text") or "").strip()
    if not raw or len(raw) > 1500:
        return _aa_err("Message 1-1500 akshar ka likho")
    seg = b.get("seg") if b.get("seg") in ("new", "idle", "ver", "unv") else None
    if broadcast_lock.locked():
        return _aa_err("Abhi ek process chal raha hai, thodi der baad try karo")
    n = await users.count_documents(seg_query(seg))
    app_push("📢 ASB Rewards", raw[:120], "/?tab=notif")
    spawn(_app_broadcast(esc(raw), seg))
    return {"ok": True, "msg": f"Broadcast shuru — {n} users. Report Telegram par aayegi."}


async def aa_notice(by: dict, b: dict) -> dict:
    if b.get("delete"):
        nid = str(b.get("delete"))
        NOTICE_LOG[:] = [n for n in NOTICE_LOG if _nid(n) != nid and str(n.get("at")) != nid]
        await config.replace_one({"_id": "notice_log"}, {"_id": "notice_log", "items": list(NOTICE_LOG)}, upsert=True)
        live_state["v"] += 1
        return {"ok": True, "msg": "Notification hata diya"}
    title = str(b.get("title") or "").strip()[:100]
    text = str(b.get("text") or "").strip()[:NOTICE_MAX]
    media = str(b.get("media") or "").strip()
    if not title and text:
        first, _, rest = text.partition("\n")
        title, text = first.strip()[:100], rest.strip()
    if not title:
        return _aa_err("Title likho")
    if media and not re.match(r"^https?://\S{4,400}$", media):
        return _aa_err("Photo/video ka link sahi nahi (bot me /link se banao)")
    mtype = "video" if re.search(r"\.(mp4|webm|mov)(\?|$)", media, re.I) else ("photo" if re.search(r"\.(jpe?g|png|webp|gif)(\?|$)", media, re.I) else "")
    if media and "/m/" in media and not mtype:
        doc = await media_col.find_one({"_id": media.rstrip("/").rsplit("/", 1)[-1]}, {"kind": 1}) if media_col is not None else None
        mtype = (doc or {}).get("kind", "")
    await notice_publish(title, text, media, mtype, push=b.get("push", True))
    return {"ok": True, "msg": "Notification bhej diya"}


async def aa_dlink(by: dict, b: dict) -> dict:
    url = str(b.get("url") or "").strip()
    if url and not re.match(r"^https?://\S{4,290}$", url):
        return _aa_err("Sahi https link likho")
    LINKS["download"] = url
    await config.replace_one({"_id": "dlink"}, {"_id": "dlink", "url": url}, upsert=True)
    live_state["v"] += 1
    return {"ok": True, "msg": "Download link set" if url else "Download link hataya (Coming soon)"}


APP_ADMIN_API = {
    "stats": aa_stats, "gw_get": aa_gw_get, "gw_publish": aa_gw_publish, "gw_random": aa_gw_random,
    "gw_edit": aa_gw_edit, "gw_repost": aa_gw_repost,
    "gw_declare": aa_gw_declare, "drop_list": aa_drop_list, "drop_create": aa_drop_create, "drop_cancel": aa_drop_cancel, "autodrop_set": aa_autodrop_set,
    "wd_list": aa_wd_list, "wd_paid": aa_wd_paid, "wd_reject": aa_wd_reject, "broadcast": aa_broadcast,
    "notice": aa_notice, "dlink": aa_dlink,
    "user_find": aa_user_find, "user_act": aa_user_act, "settings": aa_settings, "media_list": aa_media_list, "media_del": aa_media_del, "media_text": aa_media_text,
}


# ======================================================================
#  🎬 VIDEO PROGRAM  (promo video about the app + gameplay clips for ASB channel)
# ======================================================================
VIDEO_CHAT_ID = int(os.getenv("VIDEO_CHAT_ID", "0") or 0)          # private channel/group jahan clips aayengi (0 = ADMIN_ID)
VIDEO_CHECK_DAYS = int(os.getenv("VIDEO_CHECK_DAYS", "5"))          # approve ke itne din baad views check
VIDEO_CFG = {
    # kind: approve points (mehnat ke), milestones [(label, points)] (views paar hone par), per-week limit
    # promo = user apne YouTube/Instagram par app ki video daale: aadhe approve par, baaki 5 din me views paar hone par
    # limit + per: Free Fire edit roz 1, app wali video hafte me 1 (v8.5). "week" purane app ke liye rakha hai.
    "clip": {"name": "Free Fire edit video", "approve": 500, "miles": [("500 views", 500)], "week": 7, "limit": 1, "per": "day"},
    "promo": {"name": "App ki video (apne channel par)", "approve": 1500, "miles": [("1,000 views", 1500)], "week": 1, "limit": 1, "per": "week"},
}


def vid_limit_text(kind: str) -> str:
    c = VIDEO_CFG.get(kind) or VIDEO_CFG["clip"]
    n = int(c.get("limit") or 1)
    return f"Roz {n} video" if c.get("per") == "day" else f"Hafte me {n} video"
CONSENT_TEXT = (
    "Main confirm karta/karti hu ki ye Free Fire video maine khud record/edit ki hai, kisi aur ki chori ki ya pehle "
    "kahin upload ki hui nahi hai, isme kisi aur channel ka naam/watermark nahi hai (sirf @asbfreecodes), aur main ASB ko ise YouTube, "
    "Instagram aur Telegram par post, edit aur use karne ki apni marzi se permission deta/deti hu. "
    "Iske baad main is video par copyright claim nahi karunga/karungi."
)
CONSENT_PROMO = (
    "Main confirm karta/karti hu ki ye ASB Rewards app ki video maine khud banayi hai aur apne YouTube / Instagram / "
    "Facebook account par public post ki hai. Isme #ad ya 'Paid partnership' likha hai aur koi jhootha daawa "
    "(jaise pakka paisa ya guaranteed kamai) nahi hai. ASB is video ka link aur views check kar sakta hai aur ise share kar sakta hai."
)
CONSENTS = {"clip": CONSENT_TEXT, "promo": CONSENT_PROMO}
TG_ENTRY = {"on": True}          # Telegram bot me giveaway entry (OFF = sirf app me)
vids = None
vrouter.message.filter(F.chat.type == "private")


def video_chat() -> int:
    return VIDEO_CHAT_ID or ADMIN_ID


async def vid_week_count(uid: int, kind: str) -> int:
    """Limit ke hisaab se ginti: per=day -> aaj (IST) ki videos, warna pichhle 7 din ki. Reject wali nahi ginti."""
    c = VIDEO_CFG.get(kind) or {}
    since = today_start_utc() if c.get("per") == "day" else now_utc() - timedelta(days=7)
    return await vids.count_documents({"uid": uid, "kind": kind, "at": {"$gte": since}, "status": {"$ne": "rejected"}})


def vid_limit_n(kind: str) -> int:
    c = VIDEO_CFG.get(kind) or {}
    return int(c.get("limit") or c.get("week") or 1)


def vid_limit_msg(kind: str) -> str:
    c = VIDEO_CFG.get(kind) or {}
    if c.get("per") == "day":
        return f"Aaj ki limit poori ({vid_limit_n(kind)} video roz). Kal nayi video bhejo 🙏"
    return f"Is hafte ki limit poori ({vid_limit_n(kind)} video hafte me). Agle hafte bhejo 🙏"


async def vid_create(uid: int, kind: str, src: str, link: str = "", chat: int = 0, msg: int = 0, note: str = "") -> dict:
    if kind not in VIDEO_CFG:
        return {"ok": False, "error": "galat type"}
    u = await users.find_one({"_id": uid}, {"name": 1, "banned": 1}) or {}
    if u.get("banned"):
        return {"ok": False, "error": "account restricted"}
    if await vid_week_count(uid, kind) >= vid_limit_n(kind):
        return {"ok": False, "error": vid_limit_msg(kind)}
    if link and await vids.find_one({"link": link}, {"_id": 1}):
        return {"ok": False, "error": "Ye video pehle hi bheji ja chuki hai"}
    vid = "v" + format(int(time.time() * 1000), "x") + format(random.randint(0, 255), "02x")
    doc = {"_id": vid, "uid": uid, "name": disp_name(u.get("name"), 30), "kind": kind, "src": src, "link": link[:300],
           "chat": chat, "msg": msg, "note": note[:300], "consent": CONSENTS.get(kind, CONSENT_TEXT), "consent_at": now_utc(),
           "status": "pending", "paid_p": 0, "miles": [], "claim": None, "at": now_utc()}
    await vids.insert_one(doc)
    spawn(notify_admin(
        f"🎬 <b>Nayi video</b> — {esc(VIDEO_CFG[kind]['name'])}\n👤 {esc(doc['name'])} (<code>{uid}</code>)\n"
        + (f"🔗 {esc(link)}\n" if link else "📎 Telegram par upload (upar forward)\n")
        + "✅ Consent diya\n\nApprove: App → Admin → 🎬 Videos ya neeche button.",
        kb([btn("✅ Approve", f"va:ok:{vid}"), btn("❌ Reject", f"va:no:{vid}")]),
    ))
    return {"ok": True, "id": vid}


def _rs_pts(p: int) -> str:
    return f"{p:,} points (₹{p / 100:g})"


def _pts_or(pts, default: int) -> int:
    """Admin ne points likhe hon to wahi (0..100000), warna default."""
    if pts is None or pts == "":
        return int(default)
    try:
        return max(0, min(100000, int(pts)))
    except (TypeError, ValueError):
        return int(default)


@tx
async def vid_action(vid: str, action: str, by_uid: int, by_name: str, pts=None) -> dict:
    """approve -> 5 din -> m0 = Complete (views paar) ya close = views kam (band).
    v8.5: approve / complete par admin khud tay karta hai kitne points (pts); na de to default."""
    v = await vids.find_one({"_id": vid})
    if not v:
        return {"ok": False, "error": "video nahi mili"}
    cfg = VIDEO_CFG.get(v["kind"]) or VIDEO_CFG["clip"]
    promo = v["kind"] == "promo"
    if action == "reject":
        if v["status"] != "pending":
            return {"ok": False, "error": "pehle hi process ho chuki"}
        await vids.update_one({"_id": vid}, {"$set": {"status": "rejected", "by": by_uid, "done_at": now_utc()}})
        why = ("link nahi khula / video public nahi / app ke baare me nahi / #ad nahi likha" if promo
               else "video apni nahi lagi / dusre channel ka watermark / quality kam")
        await deliver(v["uid"], lambda cid: bot.send_message(
            cid, f"❌ Aapki video approve nahi hui.\nAam wajah: {why}.\n\nRules padh kar nayi video bhej sakte ho 🙂"))
        return {"ok": True, "msg": "Reject ho gayi"}
    if action == "approve":
        check_at = now_utc() + timedelta(days=VIDEO_CHECK_DAYS)
        got = await vids.find_one_and_update({"_id": vid, "status": "pending"},
                                             {"$set": {"status": "approved", "by": by_uid, "done_at": now_utc(),
                                                       "check_at": check_at}})
        if not got:
            return {"ok": False, "error": "pehle hi process ho chuki"}
        pts = _pts_or(pts, cfg["approve"])
        if pts:
            await wallet_apply(v["uid"], pts, "video", ref=f"vid:{vid}:ok", note=cfg["name"], earned_delta=pts)
            await vids.update_one({"_id": vid}, {"$inc": {"paid_p": pts}, "$set": {"approve_p": pts}})
        site_invalidate(v["uid"])
        label, mp = cfg["miles"][0]
        when = esc(fmt_when(check_at))
        got_line = f"+{_rs_pts(pts)} aapke wallet me aa gaye." if pts else "Is baar points nahi diye gaye."
        if promo:
            txt = (f"✅ <b>Aapki app wali video approve ho gayi!</b>\n{got_line}\n\n"
                   f"👀 Agle {VIDEO_CHECK_DAYS} din me video par <b>{label}</b> paar ho gaye to aur points mil sakte hain "
                   f"(admin views dekh kar tay karega).\n"
                   f"Admin <b>{when}</b> tak views check karega. Pehle ho jayein to app me <b>Views ho gaye</b> dabao.")
        else:
            txt = (f"✅ <b>Aapki Free Fire video approve!</b>\n{got_line}\n\n"
                   f"Hum ise apne channel par daalenge. {VIDEO_CHECK_DAYS} din me hamari post par <b>{label}</b> paar hue to aur points mil sakte hain.")
        await deliver(v["uid"], lambda cid: bot.send_message(cid, txt))
        return {"ok": True, "msg": f"Approve ho gayi, +{pts} points diye" if pts else "Approve ho gayi (0 points)"}
    if action == "close":
        got = await vids.find_one_and_update({"_id": vid, "status": "approved", "done": {"$ne": True}, "closed": {"$ne": True}},
                                             {"$set": {"closed": True, "claim": None, "closed_at": now_utc(), "by": by_uid}})
        if not got:
            return {"ok": False, "error": "pehle hi band / complete ho chuki"}
        label = cfg["miles"][0][0]
        txt = (f"ℹ️ Aapki video par {VIDEO_CHECK_DAYS} din me <b>{label}</b> nahi aaye, isliye bonus nahi mila. "
               f"Approve wale +{_rs_pts(int(v.get('paid_p') or 0))} aapke paas hi hain.\n\n"
               "💡 Agli baar: pehle 3 second me dhamakedar shuruaat, saaf awaaz, copyright-free music, sahi hashtag aur #ad.") if promo else (
               f"ℹ️ Hamari post par {label} nahi aaye, isliye bonus nahi. Approve wale points aapke paas hain. Agli video bhejo 💪")
        await deliver(v["uid"], lambda cid: bot.send_message(cid, txt))
        return {"ok": True, "msg": "Band kar di (views kam)"}
    if action.startswith("m") and action[1:].isdigit():
        i = int(action[1:])
        if v["status"] != "approved" or not 0 <= i < len(cfg["miles"]):
            return {"ok": False, "error": "pehle approve karo"}
        if v.get("closed"):
            return {"ok": False, "error": "ye video band ho chuki"}
        label, mdef = cfg["miles"][i]
        pts = _pts_or(pts, mdef)
        done = i >= len(cfg["miles"]) - 1
        got = await vids.find_one_and_update({"_id": vid, "miles": {"$ne": i}},
                                             {"$addToSet": {"miles": i}, "$set": {"claim": None, "done": done, "done2_at": now_utc()}})
        if not got:
            return {"ok": False, "error": "ye milestone pehle hi diya ja chuka"}
        if pts:
            await wallet_apply(v["uid"], pts, "video", ref=f"vid:{vid}:m{i}", note=f"{cfg['name']} {label}", earned_delta=pts)
            await vids.update_one({"_id": vid}, {"$inc": {"paid_p": pts}})
        site_invalidate(v["uid"])
        total = int(v.get("paid_p") or 0) + pts
        await deliver(v["uid"], lambda cid: bot.send_message(
            cid, f"🎉 <b>Video complete!</b> {label} paar — <b>+{_rs_pts(pts)}</b> mil gaye.\n"
                 f"Is video se total: <b>{_rs_pts(total)}</b>. Shabash, agli video bhejo! 🚀"))
        return {"ok": True, "msg": f"Complete: +{pts} points diye"}
    return {"ok": False, "error": "galat action"}


def _vid_pts_kb(vid: str, base: int, mode: str) -> InlineKeyboardMarkup:
    """Approve / Complete se pehle: kitne points? (admin tay kare)"""
    pre = "va:p:" if mode == "ok" else f"va:q{mode[1:]}:"
    opts = [x for x in dict.fromkeys([base, base // 2, base // 4]) if x > 0]
    row1 = [btn(f"✅ +{opts[0]:,}", f"{pre}{opts[0]}:{vid}")] if opts else []
    row2 = [btn(f"+{x:,}", f"{pre}{x}:{vid}") for x in opts[1:]]
    return kb(*[r for r in (row1, row2) if r],
              [btn("✍️ Apna number likho", f"va:c:{mode}:{vid}"), btn("0 (bina points)", f"{pre}0:{vid}")],
              [btn("↩️ Wapas", f"va:b:{vid}")])


def _vid_card_kb(v: dict) -> Optional[InlineKeyboardMarkup]:
    """Purane buttons + 💬 Reply (admin user ko seedha reply kar sake)."""
    base = _vid_card_kb0(v)
    rows = [list(r) for r in base.inline_keyboard] if base else []
    rows.append([btn("💬 Reply", f"rp:{v['uid']}:v")])
    return kb(*rows)


def _vid_card_kb0(v: dict) -> Optional[InlineKeyboardMarkup]:
    vid = v["_id"]
    if v.get("status") == "pending":
        return kb([btn("✅ Approve", f"va:ok:{vid}"), btn("❌ Reject", f"va:no:{vid}")])
    if v.get("kind") == "promo" and v.get("status") == "approved" and not v.get("done") and not v.get("closed"):
        return kb([btn("✅ Complete", f"va:m0:{vid}"), btn("❌ Views kam — band", f"va:cl:{vid}")])
    return None


async def _card_mark(cb: CallbackQuery, line: str) -> None:
    """Admin card par hi likh do kya hua (aur purane button hata do) — taaki dikhe ki button chala."""
    try:
        old = getattr(cb.message, "html_text", None) or esc(getattr(cb.message, "text", None) or "")
        await cb.message.edit_text((old + "\n\n" + line)[:4000], reply_markup=None)
    except Exception:
        try:
            await cb.message.edit_reply_markup(reply_markup=None)
        except Exception:
            pass
        await bot.send_message(cb.from_user.id, line)


@vrouter.callback_query(F.data.startswith("va:"))
async def cb_vid_admin(cb: CallbackQuery):
    if not is_admin(cb.from_user.id):
        await cb.answer("⛔ Sirf admin", show_alert=True)
        return
    parts = cb.data.split(":")
    act = parts[1] if len(parts) > 1 else ""
    # 1) Approve / Complete dabaya -> pehle poochho kitne points
    if act == "ok" or re.fullmatch(r"m\d", act):
        vid = parts[2] if len(parts) > 2 else ""
        v = await vids.find_one({"_id": vid})
        if not v:
            await cb.answer("Video nahi mili", show_alert=True)
            return
        cfg = VIDEO_CFG.get(v["kind"]) or VIDEO_CFG["clip"]
        if act == "ok":
            if v["status"] != "pending":
                await cb.answer(f"Ye video pehle hi {v['status']} ho chuki", show_alert=True)
                return
            base = int(cfg["approve"])
        else:
            i = int(act[1:])
            if v["status"] != "approved" or v.get("closed") or v.get("done") or not 0 <= i < len(cfg["miles"]):
                await cb.answer("Ye video ab complete nahi ho sakti (pehle hi poori / band)", show_alert=True)
                return
            base = int(cfg["miles"][i][1])
        await cb.answer("👇 Kitne points dene hain? Chuno ya apna number likho")
        try:
            await cb.message.edit_reply_markup(reply_markup=_vid_pts_kb(vid, base, act))
        except Exception:
            await bot.send_message(cb.from_user.id, "🎬 Kitne points dene hain?", reply_markup=_vid_pts_kb(vid, base, act))
        return
    # 2) Apna number likhna hai
    if act == "c":
        mode, vid = (parts + ["", "", ""])[2:4]
        await set_state(cb.from_user.id, "vid_pts", {"vid": vid, "mode": mode, "chat": cb.message.chat.id,
                                                    "mid": cb.message.message_id}, ttl_min=15)
        await cb.answer()
        await bot.send_message(cb.from_user.id, "✍️ <b>Kitne points dene hain?</b>\nSirf number bhejo (jaise <code>300</code>). "
                                                "0 = bina points. Cancel: /cancel")
        return
    # 3) Wapas — purane button
    if act == "b":
        v = await vids.find_one({"_id": parts[2] if len(parts) > 2 else ""})
        await cb.answer()
        try:
            await cb.message.edit_reply_markup(reply_markup=_vid_card_kb(v) if v else None)
        except Exception:
            pass
        return
    # 4) Asli kaam
    pts = None
    if act == "p" or re.fullmatch(r"q\d", act):
        try:
            pts, vid = int(parts[2]), parts[3]
        except (IndexError, ValueError):
            await cb.answer("Galat button", show_alert=True)
            return
        action = "approve" if act == "p" else "m" + act[1:]
    else:
        vid = parts[2] if len(parts) > 2 else ""
        action = {"no": "reject", "cl": "close"}.get(act, "")
    try:
        res = await vid_action(vid, action, cb.from_user.id, cb.from_user.full_name, pts=pts)
    except Exception as e:  # noqa: BLE001 — admin ko saaf batao, chup na rahe
        logger.exception("vid admin")
        res = {"ok": False, "error": f"Error: {type(e).__name__}"}
    msg = res.get("msg") or res.get("error") or "OK"
    await cb.answer(msg[:190], show_alert=not res.get("ok"))
    if res.get("ok"):
        await _card_mark(cb, f"{'✅' if action != 'reject' else '❌'} <b>{esc(msg)}</b> — {esc(cb.from_user.full_name)}")


async def _vid_pts_waiting(m: Message) -> bool:
    if not m.text or not m.from_user or not is_admin(m.from_user.id):
        return False
    st = await get_state(m.from_user.id)
    return bool(st and st.get("name") == "vid_pts")


@vrouter.message(_vid_pts_waiting)
async def on_vid_pts(m: Message):
    uid = m.from_user.id
    st = await get_state(uid) or {}
    data = st.get("data") or {}
    txt = (m.text or "").strip().replace(",", "")
    if txt.startswith("/"):
        await clear_state(uid)
        await m.answer("❌ Cancel ho gaya. Card par dobara button daba sakte ho.")
        return
    if not txt.isdigit() or int(txt) > 100000:
        await m.answer("⚠️ Sirf number bhejo (0 se 100000), jaise <code>300</code>. Cancel: /cancel")
        return
    await clear_state(uid)
    action = "approve" if data.get("mode") == "ok" else str(data.get("mode") or "")
    res = await vid_action(str(data.get("vid") or ""), action, uid, m.from_user.full_name, pts=int(txt))
    await m.answer(("✅ " if res.get("ok") else "⚠️ ") + esc(res.get("msg") or res.get("error") or "OK"))
    if res.get("ok") and data.get("chat") and data.get("mid"):
        try:
            await bot.edit_message_reply_markup(chat_id=data["chat"], message_id=data["mid"], reply_markup=None)
        except Exception:
            pass


@vrouter.message(Command("video"))
async def cmd_video_guide(m: Message):
    """/video — dono video programs ka guide (app ki video + Free Fire clip)."""
    await _screen(m, cb_g_video, "g:video")


async def cmd_video(m: Message):
    """Free Fire clip bhejne ka flow (consent → video upload). ?start=video aur guide ke button se."""
    uid = m.from_user.id
    await touch_user(m.from_user)
    if await vid_week_count(uid, "clip") >= vid_limit_n("clip"):
        await m.answer("⏳ " + vid_limit_msg("clip"))
        return
    c = VIDEO_CFG["clip"]
    await m.answer(
        "🎮 <b>Free Fire edit video bhejo, points pao</b>\n\n"
        "Koi bhi Free Fire video edit karke bhejo — funny moment, headshot, clutch, montage, kuch bhi. "
        "Tagda aur saaf edit ho. Hum ise apne YouTube / Instagram par daalenge.\n\n"
        f"✅ Video pasand aayi: <b>+{c['approve']} points tak</b> (admin video dekh kar tay karta hai)\n"
        f"👀 Hamari post par {c['miles'][0][0]}: <b>+{c['miles'][0][1]} points</b> aur\n\n"
        "<b>Rules:</b> edit aapka ho · pehle kahin upload na ho · kisi aur channel ka naam/watermark nahi · sirf copyright-free music · " + vid_limit_text("clip").lower() + "\n\n"
        f"<blockquote expandable>{esc(CONSENT_TEXT)}</blockquote>",
        reply_markup=kb([btn("✅ Haan, main permission deta hu", "vid:ok")], [btn("❌ Cancel", "menu")]),
    )


@vrouter.callback_query(F.data == "vid:ok")
async def cb_vid_ok(cb: CallbackQuery):
    await cb.answer()
    await set_state(cb.from_user.id, "video_wait", {"consent_at": now_utc().isoformat()}, ttl_min=30)
    await bot.send_message(cb.from_user.id, "👍 Ab apni video <b>yahin bhejo</b> (video file, 📎 se). 30 minute ke andar.\n\n"
                                              "<i>Video 20MB se badi ho to Google Drive par daal kar uska link app me bhejo.</i>")


async def _video_waiting(m: Message) -> bool:
    if not (m.video or m.document or m.animation):
        return False
    st = await get_state(m.from_user.id)
    return bool(st and st.get("name") == "video_wait")


@vrouter.message(_video_waiting)
async def on_video_upload(m: Message):
    uid = m.from_user.id
    await clear_state(uid)
    try:
        cp = await bot.copy_message(video_chat(), m.chat.id, m.message_id,
                                    caption=f"🎬 Clip from {m.from_user.full_name} ({uid})\n✅ Consent: {CONSENT_TEXT[:700]}")
    except TelegramAPIError:
        logger.exception("video copy")
        await m.answer("⚠️ Video admin tak nahi pahunchi, thodi der baad dobara /video karo.")
        return
    res = await vid_create(uid, "clip", "tg", chat=video_chat(), msg=cp.message_id)
    if res.get("ok"):
        await m.answer("✅ Video mil gayi! 5-10 minute me review hogi, result yahin aayega.")
    else:
        await m.answer("⚠️ " + res.get("error", "Kuch gadbad hui"))


async def video_submit_core(uid: int, kind: str, link: str, note: str, consent: bool) -> dict:
    if not consent:
        return {"ok": False, "error": "Consent tick karna zaroori hai"}
    if not re.match(r"^https?://\S{6,290}$", link or ""):
        return {"ok": False, "error": "Video ka sahi link daalo (Google Drive / YouTube / Instagram / Telegram)"}
    return await vid_create(uid, kind, "link", link=link, note=note)


async def video_me_core(uid: int) -> dict:
    rows = []
    async for v in vids.find({"uid": uid}).sort("at", -1).limit(20):
        cfg = VIDEO_CFG.get(v["kind"], VIDEO_CFG["clip"])
        ca = v.get("check_at")
        rows.append({"id": v["_id"], "kind": v["kind"], "status": v["status"], "link": v.get("link") or "",
                     "paid_p": int(v.get("paid_p") or 0), "miles": v.get("miles") or [], "claim": v.get("claim"),
                     "done": bool(v.get("done")), "closed": bool(v.get("closed")),
                     "check_at": ca.isoformat() if hasattr(ca, "isoformat") else "",
                     "mlabels": [x[0] for x in cfg["miles"]], "at": v["at"].isoformat() if hasattr(v.get("at"), "isoformat") else ""})
    cfg = {k: {"name": c["name"], "approve": c["approve"], "miles": c["miles"], "week": c["week"], "lim_txt": vid_limit_text(k),
               "consent": CONSENTS.get(k, CONSENT_TEXT)} for k, c in VIDEO_CFG.items()}
    return {"ok": True, "rows": rows, "cfg": cfg, "consent": CONSENT_TEXT, "days": VIDEO_CHECK_DAYS}


async def video_claim_core(uid: int, vid: str, idx: int) -> dict:
    v = await vids.find_one({"_id": vid, "uid": uid})
    if not v or v["status"] != "approved":
        return {"ok": False, "error": "Video abhi approved nahi hai"}
    cfg = VIDEO_CFG.get(v["kind"], VIDEO_CFG["clip"])
    if v["kind"] != "promo":
        return {"ok": False, "error": "Is video ke views hum khud dekhte hain — aapko kuch nahi karna"}
    if v.get("closed") or v.get("done"):
        return {"ok": False, "error": "Ye video pehle hi poori ho chuki"}
    if not 0 <= idx < len(cfg["miles"]) or idx in (v.get("miles") or []):
        return {"ok": False, "error": "Ye milestone available nahi"}
    if v.get("claim") == idx:
        return {"ok": True, "msg": "Request pehle hi bheji hai — admin jaldi check karega"}
    await vids.update_one({"_id": vid}, {"$set": {"claim": idx, "claim_at": now_utc()}})
    lab, mp = cfg["miles"][idx]
    spawn(notify_admin(
        f"👀 <b>Views ho gaye — check karo</b>\n👤 {esc(v.get('name'))} (<code>{v['uid']}</code>) · {esc(cfg['name'])}\n"
        f"🎯 {esc(lab)} ka daawa\n🔗 {esc(v.get('link') or '-')}",
        kb([btn(f"✅ Complete +{mp}", f"va:m{idx}:{vid}"), btn("❌ Views kam — band", f"va:cl:{vid}")])))
    return {"ok": True, "msg": "Request bhej di — admin views check karke baaki points dega"}


_PB_KEY = {"v": ""}


async def mgpb_stats() -> list:
    """v16.6: Monetag postback ki aaj + kal ki ginti (Admin Panel → Ads me dikhti hai)."""
    out = []
    for i in range(2):
        d = (datetime.now(IST) - timedelta(days=i)).strftime("%Y%m%d")
        try:
            doc = await config.find_one({"_id": "mgpb_" + d}) or {}
        except Exception:
            doc = {}
        out.append({"day": d, **{k: int(doc.get(k) or 0) for k in ("imp_v", "imp_nv", "click_v", "click_nv")},
                    "usd": round(float(doc.get("usd") or 0), 4)})
    return out


async def postback_key() -> str:
    """Partner postback ka secret (DB me ek baar banta hai; Koyeb env POSTBACK_KEY ho to wahi)."""
    if os.getenv("POSTBACK_KEY"):
        return os.getenv("POSTBACK_KEY")
    if _PB_KEY["v"]:
        return _PB_KEY["v"]
    doc = await config.find_one({"_id": "postback"})
    if not doc or not doc.get("key"):
        doc = {"_id": "postback", "key": secrets.token_urlsafe(18)}
        await config.replace_one({"_id": "postback"}, doc, upsert=True)
    _PB_KEY["v"] = doc["key"]
    return doc["key"]


async def offer_postback(net: str, uid: int, tx: str, pts_v, payout_usd, reverse: bool) -> dict:
    """Survey / offer partner (TimeWall, CPX, MyLead...) ka postback -> user ko points (ya cancel par wapas)."""
    net = re.sub(r"[^a-z0-9_-]", "", str(net or "").lower())[:20] or "partner"
    tx = re.sub(r"[^\w.:-]", "", str(tx or ""))[:80]
    if not tx:
        return {"ok": False, "error": "tx missing"}
    if pts_v is None:
        pts_v = round(float(payout_usd or 0) * OFFER_PTS_PER_USD)
    p = max(0, min(OFFER_MAX_PTS, int(pts_v)))
    u = await users.find_one({"_id": uid}, {"_id": 1, "banned": 1, "balance_p": 1})
    if not u:
        return {"ok": False, "error": "user not found"}
    ref = f"{net}:{tx}"
    if reverse:
        prev = await ledger.find_one({"_id": f"offer:{ref}"})
        if not prev:
            return {"ok": True, "msg": "nothing to reverse"}
        take = min(int(prev.get("amount_p") or 0), max(0, int(u.get("balance_p") or 0)))
        if take > 0:
            await wallet_apply(uid, -take, "offer_rev", ref=ref, note=f"{net} offer cancel hua")
        return {"ok": True, "reversed": take}
    if p <= 0 or u.get("banned"):
        return {"ok": True, "credited": 0}
    res = await wallet_apply(uid, p, "offer", ref=ref, note=f"{net} offer poora", earned_delta=p)
    if res.get("ok"):
        spawn(deliver(uid, lambda cid: bot.send_message(
            cid, f"🎉 <b>Partner task poora!</b> +{p:,} pts aapke balance me aa gaye.")))
    return {"ok": True, "credited": p if res.get("ok") else 0, "dup": res.get("reason") == "dup"}


async def site_credit(uid: int, p: int, kind: str, ref: str, note: str) -> bool:
    """Site se points dena (ad reward etc). Duplicate ref par dobara nahi."""
    res = await wallet_apply(uid, p, kind, ref=ref, note=note, earned_delta=p)
    site_invalidate(uid)
    return bool(res.get("ok") or res.get("reason") == "dup")


def _vid_q(st: str) -> dict:
    live = {"status": "approved", "done": {"$ne": True}, "closed": {"$ne": True}}
    if st == "check":        # user ne bola views ho gaye, ya 5 din poore
        return {**live, "$or": [{"claim": {"$ne": None}}, {"check_at": {"$lte": now_utc()}}]}
    if st == "running":
        return live
    if st == "done":
        return {"status": "approved", "$or": [{"done": True}, {"closed": True}]}
    return {"status": st if st in ("pending", "rejected") else "pending"}


async def aa_vid_list(by: dict, b: dict) -> dict:
    st = str(b.get("status") or "pending")
    if st == "claims":
        st = "check"
    if st not in ("pending", "check", "running", "done", "rejected"):
        st = "pending"
    rows = []
    now = now_utc()
    async for v in vids.find(_vid_q(st)).sort("at", -1).limit(40):
        cfg = VIDEO_CFG.get(v["kind"], VIDEO_CFG["clip"])
        ca = v.get("check_at")
        if ca is not None and ca.tzinfo is None:
            ca = ca.replace(tzinfo=timezone.utc)
        rows.append({"id": v["_id"], "uid": v["uid"], "name": v.get("name"), "kind": cfg["name"], "kind_key": v["kind"],
                     "src": v.get("src"), "link": v.get("link") or "", "msg": v.get("msg"), "note": v.get("note") or "",
                     "status": v["status"], "paid_p": int(v.get("paid_p") or 0), "miles": v.get("miles") or [],
                     "claim": v.get("claim"), "done": bool(v.get("done")), "closed": bool(v.get("closed")),
                     "check_at": ca.isoformat() if ca else "",
                     "days_left": max(0, math.ceil((ca - now).total_seconds() / 86400)) if ca else None,
                     "mlabels": [x[0] for x in cfg["miles"]], "mpts": [x[1] for x in cfg["miles"]], "approve": cfg["approve"]})
    month0 = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    spent = 0
    async for v in vids.find({"done_at": {"$gte": month0}}, {"paid_p": 1}):
        spent += int(v.get("paid_p") or 0)
    counts = {"pending": await vids.count_documents({"status": "pending"}),
              "check": await vids.count_documents(_vid_q("check"))}
    counts["claims"] = counts["check"]
    return {"ok": True, "rows": rows, "spent_p": spent, "counts": counts, "days": VIDEO_CHECK_DAYS}


async def video_due_notify() -> None:
    """Din me ek baar: jin videos ke 5 din poore ho gaye unki yaad admin ko."""
    n = await vids.count_documents(_vid_q("check"))
    if n:
        await notify_admin(f"🎬 <b>{n} video ke views check karne hain</b> (5 din poore / user ne bola).\n"
                           "App → Admin → 🎬 Videos → 👀 Views check — Complete ya Band dabao.")


async def aa_vid_act(by: dict, b: dict) -> dict:
    return await vid_action(str(b.get("id") or "")[:32], str(b.get("action") or ""), by["uid"], by["name"], pts=b.get("pts"))


async def aa_tg_entry(by: dict, b: dict) -> dict:
    TG_ENTRY["on"] = bool(b.get("on"))
    await config.replace_one({"_id": "tg_entry"}, {"_id": "tg_entry", "on": TG_ENTRY["on"]}, upsert=True)
    live_state["v"] += 1
    return {"ok": True, "msg": "Telegram entry: " + ("ON" if TG_ENTRY["on"] else "OFF (sirf app)")}


APP_ADMIN_API.update(vid_list=aa_vid_list, vid_act=aa_vid_act, tg_entry=aa_tg_entry)


# ======================================================================
#  📸 TASK PROOF (screenshot)  +  💬 ADMIN REPLY (proof / video / withdraw)
# ======================================================================
def _ap():
    return ads.database["ad_proofs"]


async def _proof_card_refresh(d: dict, line: str) -> None:
    """Log channel ke proof card ka caption badlo (kya hua) — sirf 💬 Reply button bachta hai."""
    try:
        cap = (f"📸 <b>Task Proof</b>\n👤 {esc(d.get('name') or 'User')}  (<code>{d['uid']}</code>)\n"
               f"📝 {esc(str(d.get('title') or '')[:140])}\n\n{line}")[:1000]
        await bot.edit_message_caption(chat_id=d["chat"], message_id=d["mid"], caption=cap,
                                       reply_markup=kb([btn("💬 Reply", f"ap:re:{d['_id']}")]))
    except Exception:
        pass


@tx
async def send_admin_reply(uid: int, text: str, by_name: str, label: str = "") -> dict:
    """Admin ka reply user ko: Telegram user ko DM + app notification, app-only user ko app notification (inbox)."""
    text = (text or "").strip()
    if not text:
        return {"ok": False, "error": "Message khali hai"}
    head = "💬 <b>Admin ka reply</b>" + (f" · {esc(label)}" if label else "")
    res = await deliver(int(uid), lambda cid: bot.send_message(cid, f"{head}\n\n{esc(text[:3000])}"))
    if int(uid) < APP_UID_BASE:
        await inbox_add(int(uid), "Admin ka reply: " + text)        # app ke 🔔 me bhi rahe (DM block ho to bhi)
    try:
        await ads.database["admin_replies"].insert_one({"uid": int(uid), "text": text[:3000], "by": by_name,
                                                        "label": label, "at": now_utc(), "tg": res})
    except Exception:
        logger.exception("admin_replies")
    if res != OK and int(uid) < APP_UID_BASE:
        return {"ok": True, "msg": "DM nahi gaya (user ne bot block kiya) — app notification me save ho gaya"}
    return {"ok": True, "msg": "Reply bhej diya ✅"}


@tx
async def proof_decide(pid: str, action: str, by_uid: int, by_name: str, reason: str = "") -> dict:
    d = await _ap().find_one({"_id": pid})
    if not d:
        return {"ok": False, "error": "Proof nahi mila"}
    if d.get("status") != "pending":
        return {"ok": False, "error": f"Ye proof pehle hi {d.get('status')} ho chuka hai"}
    uid, adid, title = int(d["uid"]), str(d["ad"]), str(d.get("title") or "")
    if action == "approve":
        got = await _ap().find_one_and_update({"_id": pid, "status": "pending"},
                                              {"$set": {"status": "approved", "by": by_uid, "by_name": by_name, "done_at": now_utc()}})
        if not got:
            return {"ok": False, "error": "Pehle hi process ho chuka hai"}
        res = await ad_done_core(uid, adid, force=True)
        st = res.get("status")
        if st not in ("ok", "already"):
            await _ap().update_one({"_id": pid}, {"$set": {"status": "pending"}, "$unset": {"done_at": ""}})
            why = {"closed": "task band ho chuka hai", "full": "task ki limit poori ho chuki hai", "unverified": "user verified nahi hai",
                   "banned": "user banned hai", "unregistered": "user register nahi hai"}.get(st, str(st))
            return {"ok": False, "error": "Approve nahi hua — " + why}
        extra = ""
        if st == "ok":
            if res.get("money_p"):
                extra += f"\n💰 +{int(res['money_p']):,} pts"
            if res.get("spins"):
                extra += f"\n🎡 +{int(res['spins'])} spin"
        await deliver(uid, lambda cid: bot.send_message(cid, f"✅ <b>Proof approve ho gaya!</b>\n📝 {esc(title[:120])}{extra}"))
        await _proof_card_refresh(d, f"✅ <b>Approved</b> — {esc(by_name)}")
        return {"ok": True, "msg": "Approve ho gaya — points mil gaye ✅"}
    if action == "reject":
        got = await _ap().find_one_and_update({"_id": pid, "status": "pending"},
                                              {"$set": {"status": "rejected", "by": by_uid, "by_name": by_name,
                                                        "done_at": now_utc(), "reason": reason[:200]}})
        if not got:
            return {"ok": False, "error": "Pehle hi process ho chuka hai"}
        why = f"\nWajah: {esc(reason)}" if reason else ""
        await deliver(uid, lambda cid: bot.send_message(
            cid, f"❌ <b>Proof reject ho gaya.</b>\n📝 {esc(title[:120])}{why}\n\nTask ke hisaab se sahi screenshot ke saath dobara bhej sakte ho 🙂"))
        await _proof_card_refresh(d, f"❌ <b>Rejected</b> — {esc(by_name)}")
        return {"ok": True, "msg": "Reject ho gaya"}
    return {"ok": False, "error": "Galat action"}


@vrouter.callback_query(F.data.startswith("ap:"))
async def cb_proof(cb: CallbackQuery):
    if not is_staff(cb.from_user.id):
        await cb.answer("⛔ Sirf admin", show_alert=True)
        return
    parts = cb.data.split(":", 2)
    act, pid = (parts + ["", ""])[1:3]
    if act == "re":
        d = await _ap().find_one({"_id": pid})
        if not d:
            await cb.answer("Proof nahi mila", show_alert=True)
            return
        await set_state(cb.from_user.id, "adm_reply", {"uid": int(d["uid"]), "label": "Task proof"}, ttl_min=15)
        await cb.answer("💬 Bot ke DM me reply likho")
        await bot.send_message(cb.from_user.id, f"💬 <b>{esc(d.get('name') or 'User')}</b> ko kya reply bhejna hai?\n"
                                                 f"Yahin likh kar bhejo. (Cancel: /cancel)")
        return
    if act not in ("ok", "no"):
        await cb.answer("Galat button", show_alert=True)
        return
    try:
        res = await proof_decide(pid, "approve" if act == "ok" else "reject", cb.from_user.id, cb.from_user.full_name)
    except Exception as e:  # noqa: BLE001
        logger.exception("proof decide")
        res = {"ok": False, "error": f"Error: {type(e).__name__}"}
    await cb.answer((res.get("msg") or res.get("error") or "OK")[:190], show_alert=not res.get("ok"))


@vrouter.callback_query(F.data.startswith("rp:"))
async def cb_reply_btn(cb: CallbackQuery):
    if not is_staff(cb.from_user.id):
        await cb.answer("⛔ Sirf admin", show_alert=True)
        return
    parts = cb.data.split(":")
    try:
        uid = int(parts[1])
    except (IndexError, ValueError):
        await cb.answer("Galat button", show_alert=True)
        return
    label = {"v": "Video", "w": "Withdraw"}.get(parts[2] if len(parts) > 2 else "", "")
    u = await users.find_one({"_id": uid}, {"name": 1}) or {}
    await set_state(cb.from_user.id, "adm_reply", {"uid": uid, "label": label}, ttl_min=15)
    await cb.answer("💬 Reply likho")
    await bot.send_message(cb.from_user.id, f"💬 <b>{esc(u.get('name') or uid)}</b> (<code>{uid}</code>) ko kya reply bhejna hai?\n"
                                             f"Yahin likh kar bhejo. (Cancel: /cancel)")


def _reply_media(m: Message) -> bool:
    return bool(m.sticker or m.photo or m.video or m.animation or m.voice or m.video_note or m.document or m.audio)


async def _adamt_waiting(m: Message) -> bool:
    if not m.text or not m.from_user or not is_admin(m.from_user.id):
        return False
    st = await get_state(m.from_user.id)
    return bool(st and st.get("name") == "autodrop_amt")


@vrouter.message(_adamt_waiting)
async def on_autodrop_amt(m: Message):
    """v38: roz ke auto drop ka apna amount (panel ke ✏️ button se)"""
    txt = (m.text or "").strip()
    if txt.startswith("/"):
        await clear_state(m.from_user.id)
        await m.answer("❌ Cancel.")
        return
    sp = parse_slots_pts(txt)
    if not sp:
        await m.answer(f"⚠️ Aise likho: <code>7 150</code> (winners 1–{DROP_MAX_CODES}, points 1–100000). Cancel: /cancel")
        return
    await clear_state(m.from_user.id)
    await config.update_one({"_id": "autodrop"}, {"$set": {"slots": sp[0], "pts": sp[1]}}, upsert=True)
    note = await drop_reamount_today(*sp)
    await m.answer(await autodrop_text(note), reply_markup=autodrop_kb(await autodrop_cfg()))


async def _reply_waiting(m: Message) -> bool:
    # v38: sticker / photo / video / voice bhi reply me ja sakte hain (pehle sirf text jata tha)
    if not m.from_user or not is_staff(m.from_user.id) or not (m.text or _reply_media(m)):
        return False
    st = await get_state(m.from_user.id)
    return bool(st and st.get("name") == "adm_reply")


@vrouter.message(_reply_waiting)
async def on_admin_reply_text(m: Message):
    me = m.from_user.id
    st = await get_state(me) or {}
    data = st.get("data") or {}
    txt = (m.text or "").strip()
    if txt.startswith("/"):
        await clear_state(me)
        await m.answer("❌ Reply cancel ho gaya.")
        return
    await clear_state(me)
    if _reply_media(m):
        res = await send_admin_reply_media(int(data.get("uid") or 0), m, m.from_user.full_name, str(data.get("label") or ""))
    else:
        res = await send_admin_reply(int(data.get("uid") or 0), txt, m.from_user.full_name, str(data.get("label") or ""))
    await m.answer(("✅ " if res.get("ok") else "⚠️ ") + esc(res.get("msg") or res.get("error") or "OK"))


async def send_admin_reply_media(uid: int, m: Message, by_name: str, label: str = "") -> dict:
    """v38: admin ka sticker / photo / video / voice reply — Telegram user ko same cheez (copy), app user ko 🔔 me note."""
    if not uid:
        return {"ok": False, "error": "User nahi mila"}
    kind = ("sticker" if m.sticker else "photo" if m.photo else "video" if (m.video or m.video_note) else
            "GIF" if m.animation else "voice" if (m.voice or m.audio) else "file")
    head = "💬 <b>Admin ka reply</b>" + (f" · {esc(label)}" if label else "")
    res = "app"
    if int(uid) < APP_UID_BASE:
        res = await deliver(int(uid), lambda cid: bot.send_message(cid, head))
        if res == OK:
            res = await deliver(int(uid), lambda cid: bot.copy_message(cid, m.chat.id, m.message_id))
        cap = (m.caption or "").strip()
        await inbox_add(int(uid), f"Admin ka reply: [{kind}]" + (f" {cap}" if cap else ""))
    else:
        await inbox_add(int(uid), f"Admin ka reply: [{kind}] " + (m.caption or "").strip())
    try:
        await ads.database["admin_replies"].insert_one({"uid": int(uid), "text": f"[{kind}] " + (m.caption or "")[:500], "by": by_name,
                                                        "label": label, "at": now_utc(), "tg": res})
    except Exception:
        logger.exception("admin_replies")
    if res != OK and int(uid) < APP_UID_BASE:
        return {"ok": True, "msg": "DM nahi gaya (user ne bot block kiya) — app notification me save ho gaya"}
    return {"ok": True, "msg": f"Reply ({kind}) bhej diya ✅"}


async def aa_reply(by: dict, b: dict) -> dict:
    try:
        uid = int(b.get("uid") or 0)
    except (TypeError, ValueError):
        uid = 0
    if not uid:
        return {"ok": False, "error": "User nahi mila"}
    return await send_admin_reply(uid, str(b.get("text") or ""), by["name"], str(b.get("label") or "")[:30])


async def aa_proof_list(by: dict, b: dict) -> dict:
    st = str(b.get("status") or "pending")
    q = {"status": st} if st in ("pending", "approved", "rejected") else {}
    rows = []
    async for d in _ap().find(q).sort("at", -1).limit(40):
        at = d.get("at")
        rows.append({"id": d["_id"], "uid": d["uid"], "name": d.get("name") or "User", "title": d.get("title") or "",
                     "status": d.get("status"), "tries": int(d.get("tries") or 0), "at": at.isoformat() if at else "",
                     "money_p": int(d.get("money_p") or 0), "spins": int(d.get("spins") or 0), "why": d.get("reason") or ""})
    return {"ok": True, "rows": rows, "counts": {"pending": await _ap().count_documents({"status": "pending"})}}


async def aa_proof_act(by: dict, b: dict) -> dict:
    return await proof_decide(str(b.get("id") or "")[:60], str(b.get("action") or ""), by["uid"], by["name"],
                              str(b.get("reason") or "")[:200])


APP_ADMIN_API.update(reply=aa_reply, proof_list=aa_proof_list, proof_act=aa_proof_act)

# ======================================================================
#  👥 SQUAD CHEST  (4 dost ka squad — jis din sab Daily Bonus lein, sabko chest)
# ======================================================================
squads = None
SQUAD_MAX = 4
SQUAD_MIN = 2
SQUAD_SPINS = int(os.getenv("SQUAD_SPINS", "1"))
SQUAD_PTS = int(os.getenv("SQUAD_PTS", "10"))
SQUAD_REJOIN_DAYS = 3
_SQ_CODE_CH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
_sq_nudged: dict = {}


def _sq_clean_name(v: str) -> str:
    v = re.sub(r"[<>\n\r\t]", "", str(v or "")).strip()
    return v[:20]


async def squad_view(uid: int, code: Optional[str]) -> dict:
    base = {"max": SQUAD_MAX, "min": SQUAD_MIN, "spins": SQUAD_SPINS, "pts": SQUAD_PTS}
    if not code:
        return {"ok": True, "squad": None, **base}
    s = await squads.find_one({"_id": code})
    if not s:
        await users.update_one({"_id": uid}, {"$unset": {"squad": ""}})
        return {"ok": True, "squad": None, **base}
    today = today_ist()
    rows = {d["_id"]: d async for d in users.find({"_id": {"$in": s["members"]}}, {"name": 1, "last_claim": 1})}
    mem = []
    for i, m in enumerate(s["members"]):
        d = rows.get(m) or {}
        mem.append({"i": i, "name": disp_name(d.get("name"), 18) or "Dost", "done": d.get("last_claim") == today,
                    "me": m == uid, "owner": m == s.get("owner")})
    ready = len(mem) >= SQUAD_MIN and all(x["done"] for x in mem)
    opened = bool(await spin_grants.find_one({"_id": f"sq:{code}:{today}:{uid}"}, {"_id": 1}))
    return {"ok": True, "squad": {"code": code, "name": s.get("name") or "Squad", "members": mem, "ready": ready,
                                  "opened": opened, "done_n": sum(1 for x in mem if x["done"])}, **base}


async def squad_core(uid: int, op: str, code: str = "", name: str = "", idx: int = -1) -> dict:
    u = await users.find_one({"_id": uid}, {"name": 1, "squad": 1, "squad_left_at": 1, "banned": 1})
    if not u:
        return {"ok": False, "error": "Pehle login karo"}
    if u.get("banned"):
        return {"ok": False, "error": "Account restricted hai"}
    mine = u.get("squad")
    now = now_utc()
    if op in ("create", "join"):
        if mine and await squads.find_one({"_id": mine}, {"_id": 1}):
            return {"ok": False, "error": "Aap pehle se ek squad me ho"}
        left = u.get("squad_left_at")
        if left is not None and left.tzinfo is None:
            left = left.replace(tzinfo=timezone.utc)
        if left and now - left < timedelta(days=SQUAD_REJOIN_DAYS):
            days = SQUAD_REJOIN_DAYS - (now - left).days
            return {"ok": False, "error": f"Squad chhodne ke baad {SQUAD_REJOIN_DAYS} din wait — {days} din baaki"}
    if op == "create":
        nm = _sq_clean_name(name) or f"{(disp_name(u.get('name'), 12) or 'Mera').split(' ')[0]} ka squad"
        for _ in range(6):
            sc_ = "".join(random.choice(_SQ_CODE_CH) for _ in range(6))
            try:
                await squads.insert_one({"_id": sc_, "name": nm, "owner": uid, "members": [uid], "at": now})
                break
            except DuplicateKeyError:
                continue
        else:
            return {"ok": False, "error": "Dobara try karo"}
        await users.update_one({"_id": uid}, {"$set": {"squad": sc_}})
        return {**(await squad_view(uid, sc_)), "msg": "Squad ban gaya! Code dosto ko bhejo"}
    if op == "join":
        sc_ = re.sub(r"[^A-Z0-9]", "", (code or "").upper())[:8]
        s = await squads.find_one({"_id": sc_}) if sc_ else None
        if not s:
            return {"ok": False, "error": "Ye squad code nahi mila"}
        if len(s["members"]) >= SQUAD_MAX:
            return {"ok": False, "error": f"Squad full hai ({SQUAD_MAX}/{SQUAD_MAX})"}
        for m in s["members"]:
            if await same_phone(uid, m) == "dev":
                return {"ok": False, "error": "Ek phone se squad me ek hi member ho sakta hai"}
        r = await squads.update_one({"_id": sc_, f"members.{SQUAD_MAX - 1}": {"$exists": False}, "members": {"$ne": uid}},
                                    {"$push": {"members": uid}})
        if not r.modified_count:
            return {"ok": False, "error": "Squad full ho gaya"}
        await users.update_one({"_id": uid}, {"$set": {"squad": sc_}})
        nm = esc(disp_name(u.get("name"), 20) or "Naya dost")
        for m in s["members"]:
            spawn(deliver(m, lambda cid: bot.send_message(cid, f"👥 <b>{nm}</b> aapke squad me aa gaya! Ab sab roz Daily Bonus lo — chest khulega 🎁")))
        return {**(await squad_view(uid, sc_)), "msg": "Squad me aa gaye!"}
    if op == "leave":
        if not mine:
            return {"ok": False, "error": "Aap kisi squad me nahi ho"}
        s = await squads.find_one_and_update({"_id": mine}, {"$pull": {"members": uid}})
        await users.update_one({"_id": uid}, {"$unset": {"squad": ""}, "$set": {"squad_left_at": now}})
        if s:
            rest = [m for m in s["members"] if m != uid]
            if not rest:
                await squads.delete_one({"_id": mine})
            elif s.get("owner") == uid:
                await squads.update_one({"_id": mine}, {"$set": {"owner": rest[0]}})
        return {**(await squad_view(uid, None)), "msg": "Squad chhod diya"}
    if op == "open":
        v = await squad_view(uid, mine)
        sq = v.get("squad")
        if not sq:
            return {"ok": False, "error": "Pehle squad banao ya judo"}
        if not sq["ready"]:
            return {"ok": False, "error": f"Chest band — sabko aaj Daily Bonus lena hai ({sq['done_n']}/{len(sq['members'])})"}
        key = f"sq:{mine}:{today_ist()}:{uid}"
        if not await grant_spins(uid, SQUAD_SPINS, key, "squad"):
            return {"ok": False, "error": "Aaj ka chest pehle hi khul chuka"}
        if SQUAD_PTS > 0:
            await wallet_apply(uid, SQUAD_PTS, "squad", ref=key, note="Squad chest", earned_delta=SQUAD_PTS)
        site_invalidate(uid)
        v = await squad_view(uid, mine)
        return {**v, "got_spins": SQUAD_SPINS, "got_pts": SQUAD_PTS, "msg": f"🎁 +{SQUAD_SPINS} spin · +{SQUAD_PTS} pts"}
    if op == "nudge":
        s = await squads.find_one({"_id": mine}) if mine else None
        if not s or not 0 <= idx < len(s["members"]):
            return {"ok": False, "error": "Member nahi mila"}
        to = s["members"][idx]
        if to == uid:
            return {"ok": False, "error": "Khud ko nahi 🙂"}
        key = (uid, to, today_ist())
        if key in _sq_nudged:
            return {"ok": True, "msg": "Aaj yaad dila chuke ho"}
        if len(_sq_nudged) > 20000:
            _sq_nudged.clear()
        _sq_nudged[key] = 1
        who = esc(disp_name(u.get("name"), 20) or "Aapka dost")
        spawn(deliver(to, lambda cid: bot.send_message(
            cid, f"👥 <b>{who}</b>: squad wait kar raha hai! Aaj ka <b>Daily Bonus</b> lo — sabka chest khulega 🎁",
            reply_markup=kb([btn("🎁 Daily Bonus lo", web_app=WEBSITE_URL)]))))
        if to < APP_UID_BASE:
            app_push("👥 Squad wait kar raha hai", "Aaj ka Daily Bonus lo — sabka chest khulega", "/", [to])
        return {"ok": True, "msg": "Yaad dila diya ✅"}
    return await squad_view(uid, mine)


async def squad_after_daily(uid: int) -> None:
    """Daily Bonus ke baad: agar squad ke sab ne aaj le liya to sabko 'chest khul gaya' (din me ek baar)."""
    try:
        u = await users.find_one({"_id": uid}, {"squad": 1})
        code = (u or {}).get("squad")
        if not code:
            return
        v = await squad_view(uid, code)
        sq = v.get("squad")
        if not sq or not sq["ready"]:
            return
        today = today_ist()
        s = await squads.find_one_and_update({"_id": code, "ready_day": {"$ne": today}}, {"$set": {"ready_day": today}})
        if not s:
            return
        for m in s["members"]:
            spawn(deliver(m, lambda cid: bot.send_message(
                cid, "🎉 <b>Squad chest khul gaya!</b> Sabne aaj Daily Bonus le liya.\nApp me <b>Squad → Chest kholo</b> dabao 🎁",
                reply_markup=kb([btn("🎁 Chest kholo", web_app=WEBSITE_URL)]))))
            if m < APP_UID_BASE:
                app_push("🎉 Squad chest khul gaya!", "App kholo aur chest kholo 🎁", "/", [m])
    except Exception:
        logger.exception("squad_after_daily")


# ======================================================================
#  📢 CHANNEL GOAL  (har +1000 channel members par admin sabko bonus deta hai)
# ======================================================================
CHGOAL = {"n": 0, "base": 0, "step": int(os.getenv("CHGOAL_STEP", "1000")), "spins": int(os.getenv("CHGOAL_SPINS", "5")),
          "pts": int(os.getenv("CHGOAL_PTS", "500")), "pts_days": int(os.getenv("CHGOAL_PTS_DAYS", "7")),
          "goal": 0, "link": "", "given": 0}       # pts = goal pura hone par pichhle 7 din me app kholne walon ko


async def chgoal_refresh() -> None:
    try:
        n = int(await bot.get_chat_member_count(TASK_CHANNEL_ID))
    except Exception:
        logger.warning("channel member count nahi mila")
        return
    doc = await config.find_one({"_id": "chgoal"})
    if not doc:
        doc = {"_id": "chgoal", "base": n, "step": CHGOAL["step"], "spins": CHGOAL["spins"], "given": []}
        await config.replace_one({"_id": "chgoal"}, doc, upsert=True)
    base, step = int(doc.get("base") or n), max(10, int(doc.get("step") or CHGOAL["step"]))
    goal = base + step
    changed = CHGOAL.get("n") != n or CHGOAL.get("goal") != goal
    CHGOAL.update(n=n, base=base, step=step, spins=int(doc.get("spins") or CHGOAL["spins"]), goal=goal,
                  pts=int(doc["pts"]) if doc.get("pts") is not None else CHGOAL["pts"],
                  link=TASK_CHANNEL_LINK, given=len(doc.get("given") or []))
    await config.update_one({"_id": "chgoal"}, {"$set": {"n": n, "n_at": now_utc()}})
    if changed:
        live_state["v"] += 1
    if n >= goal and doc.get("notified") != goal:
        await config.update_one({"_id": "chgoal"}, {"$set": {"notified": goal}})
        await notify_admin(f"🎯 <b>Channel {goal:,} members paar!</b> (abhi {n:,})\n\nAb sabko bonus do 👇",
                           kb([btn(f"🎁 Bonus do (+{CHGOAL['spins']} spin, +{CHGOAL['pts']} pts)", "adm:goalbonus")]))


async def chgoal_loop() -> None:
    await asyncio.sleep(60)
    while True:
        try:
            await chgoal_refresh()
        except Exception:
            logger.exception("chgoal_loop")
        await asyncio.sleep(900)


async def chgoal_give(by_uid: int, force: bool = False) -> dict:
    doc = await config.find_one({"_id": "chgoal"})
    if not doc:
        return {"ok": False, "error": "Channel ginti abhi nahi mili — thodi der baad"}
    base, step, spins = int(doc["base"]), int(doc.get("step") or 1000), int(doc.get("spins") or 5)
    goal, n = base + step, int(doc.get("n") or 0)
    if n < goal and not force:
        return {"ok": False, "error": f"Abhi {n:,}/{goal:,} — goal poora nahi hua"}
    now = now_utc()
    r = await config.find_one_and_update(
        {"_id": "chgoal", "base": base},
        {"$set": {"base": goal, "given_at": now}, "$push": {"given": {"goal": goal, "at": now, "spins": spins, "by": by_uid,
                                                                      "pts": (int(doc["pts"]) if doc.get("pts") is not None else CHGOAL["pts"]) if n >= goal else 0}}})
    if not r:
        return {"ok": False, "error": "Ye bonus pehle hi diya ja chuka"}
    res = await users.update_many({"banned": {"$ne": True}, "junk": {"$ne": True}, "last_seen": {"$gte": now - timedelta(days=30)}},
                                  {"$inc": {"spins": spins}})
    pts = int(doc["pts"]) if doc.get("pts") is not None else CHGOAL["pts"]
    pdays = max(1, int(CHGOAL.get("pts_days") or 7))
    pq = {"banned": {"$ne": True}, "junk": {"$ne": True}, "last_seen": {"$gte": now - timedelta(days=pdays)}}
    pts_n = 0
    if pts > 0 and n >= goal:                            # points sirf jab sach me goal pura ho (force par nahi)
        pts_n = await users.count_documents(pq)
        spawn(chgoal_points(goal, pts, pq))
    else:
        pts = 0
    CHGOAL.update(base=goal, goal=goal + step, given=CHGOAL.get("given", 0) + 1)
    live_state["v"] += 1
    nxt = goal + step
    gift = f"+{spins} free spin" + (f" aur +{pts:,} points (pichhle {pdays} din me app kholne walon ko)" if pts else "")
    gift_en = f"+{spins} free spins" + (f" and +{pts:,} points (for everyone active in the last {pdays} days)" if pts else "")
    spawn(notice_publish(f"🎉 Channel {goal:,} paar!",
                         f"Shukriya! Bonus: {gift} 🎁\nAgla goal: {nxt:,} members — channel share karo, phir bonus milega.",
                         push=True))
    spawn(deliver(TASK_CHANNEL_ID, lambda cid: bot.send_message(
        cid, f"🎉 <b>{goal:,} members!</b>\n\nThank you all 💛 Bonus: <b>{esc(gift_en)}</b> 🎡\n"
             f"🎯 Next goal: <b>{nxt:,}</b> — share the channel with friends!",
        reply_markup=kb([btn("📱 Open Mini App", url=app_link())]))))
    return {"ok": True, "msg": f"✅ {res.modified_count:,} users ko +{spins} spin" + (f", {pts_n:,} active users ko +{pts:,} pts (chal raha hai)" if pts else "")
            + f". Agla goal {nxt:,}", "goal": nxt}


async def chgoal_points(goal: int, pts: int, q: dict) -> None:
    """📢 Channel goal: pichhle 7 din ke active users ko points — har user ek baar (ref se pakka)."""
    n = 0
    try:
        async for u in users.find(q, {"_id": 1}):
            try:
                r = await wallet_apply(int(u["_id"]), pts, "chgoal", ref=f"chgoal:{goal}:{u['_id']}",
                                       note=f"📢 Channel {goal:,} goal", earned_delta=pts)
                if r.get("ok"):
                    n += 1
                    site_invalidate(int(u["_id"]))
            except Exception:
                logger.exception("chgoal points %s", u.get("_id"))
            await asyncio.sleep(0)
    except Exception:
        logger.exception("chgoal_points")
    live_state["v"] += 1
    await notify_admin(f"✅ Channel goal {goal:,}: {n:,} users ko +{pts:,} pts de diye.")


async def aa_chgoal(by: dict, b: dict) -> dict:
    do = str(b.get("do") or "info")
    if do == "give":
        return await chgoal_give(by["uid"], force=bool(b.get("force")))
    if do == "set":
        upd = {}
        for k, lo, hi in (("base", 0, 10_000_000), ("step", 10, 1_000_000), ("spins", 1, 50), ("pts", 0, 5000)):
            if str(b.get(k) or "").strip():
                try:
                    v = int(b.get(k))
                except (TypeError, ValueError):
                    return _aa_err(f"{k}: sirf number")
                if not lo <= v <= hi:
                    return _aa_err(f"{k}: {lo}-{hi} ke beech")
                upd[k] = v
        if upd:
            await config.update_one({"_id": "chgoal"}, {"$set": upd}, upsert=True)
            await config.update_one({"_id": "chgoal"}, {"$unset": {"notified": ""}})
        await chgoal_refresh()
    doc = await config.find_one({"_id": "chgoal"}) or {}
    return {"ok": True, "n": int(doc.get("n") or CHGOAL["n"]), "base": int(doc.get("base") or 0),
            "step": int(doc.get("step") or CHGOAL["step"]), "spins": int(doc.get("spins") or CHGOAL["spins"]),
            "pts": int(doc["pts"]) if doc.get("pts") is not None else CHGOAL["pts"], "pts_days": CHGOAL["pts_days"],
            "given": [{"goal": g.get("goal"), "spins": g.get("spins"), "at": g["at"].isoformat() if hasattr(g.get("at"), "isoformat") else ""}
                      for g in (doc.get("given") or [])][-5:],
            "msg": "Save ho gaya" if do == "set" else ""}


APP_ADMIN_API.update(chgoal=aa_chgoal)


# ======================================================================
#  🎨 RANG MILAO (apna offline game) — jeet ke milestone par jo word dikhta hai, admin badal sakta hai.
#  Game ka saara data phone me rehta hai; server sirf ye words deta hai (admin inhe task ka code bana sakta hai).
# ======================================================================
RM_SIZES = (5, 6, 7, 8, 9, 10)
RM_MILES = (10, 25, 50, 100)
RM_KEYS = RM_SIZES + ("teer", "dabba", "bhool")   # words: har grid + Teer Nikalo + Dabba Jodo + Bhool Bhulaiya
RM_WORDS_DEFAULT = {
    "5": ["SHABASH", "BADHIYA", "ZABARDAST", "KAMAAL"],
    "6": ["EXCELLENT", "SUPERB", "AMAZING", "OUTSTANDING"],
    "7": ["BRILLIANT", "FANTASTIC", "MARVELOUS", "SENSATIONAL"],
    "8": ["GENIUS", "UNSTOPPABLE", "INCREDIBLE", "PHENOMENAL"],
    "9": ["MASTERMIND", "SUPERSTAR", "CHAMPION", "LEGENDARY"],
    "10": ["GRANDMASTER", "ROCKSTAR", "MAHARAJA", "BADSHAH"],
    "teer": ["TEERANDAAZ", "NISHANEBAAZ", "ARROWKING", "TEERBADSHAH"],      # 🏹 Teer Nikalo
    "dabba": ["DABBAKING", "BLOCKSTAR", "LINEMASTER", "DABBABADSHAH"],     # 🧱 Dabba Jodo (mission jeet)
    "bhool": ["RAASTAKHOJ", "MAZERUNNER", "BHOOTBHAGAO", "BHULBADSHAH"],   # 🏃 Bhool Bhulaiya (level jeet)
}
RM_KEY_LABEL = {"teer": "Teer", "dabba": "Dabba Jodo", "bhool": "Bhool Bhulaiya"}

# 🔐 Har user ka apna word-code: game me "WORD-AB12" dikhta hai (AB12 = us user ki ID se bana).
# Task ka code = sirf WORD rakho; jo user apna poora code daale wahi pass — doosre ka code / sirf word copy karne se nahi chalega.
GW_ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def game_code_sig(uid, word) -> str:
    h = 0x811C9DC5
    for b in f"asb|{int(uid)}|{str(word).upper()}|g7".encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    out = ""
    for _ in range(4):
        out += GW_ALPH[h % 31]
        h //= 31
    return out


def _alnum_up(s) -> str:
    return re.sub(r"[^A-Z0-9]", "", str(s or "").upper())


def game_words_set() -> set:
    return {w for v in (site_ctx.get("rm_words") or rm_words_merge(None)).values() for w in v}
_RM_WORD = re.compile(r"^[A-Z0-9]{3,20}$")


def rm_words_merge(w) -> dict:
    out = {}
    for n in RM_KEYS:
        cur = (w or {}).get(str(n)) if isinstance(w, dict) else None
        cur = cur if isinstance(cur, list) else []
        out[str(n)] = [str(cur[i]).strip().upper() if i < len(cur) and _RM_WORD.match(str(cur[i]).strip().upper()) else d
                       for i, d in enumerate(RM_WORDS_DEFAULT[str(n)])]
    return out


async def rm_words_load() -> None:
    try:
        doc = await config.find_one({"_id": "rm_words"}) or {}
        site_ctx["rm_words"] = rm_words_merge(doc.get("w"))
    except Exception:
        logger.exception("rm_words_load")
        site_ctx["rm_words"] = rm_words_merge(None)


async def aa_rmwords(by: dict, b: dict) -> dict:
    if str(b.get("do") or "") == "set":
        raw = b.get("w") if isinstance(b.get("w"), dict) else {}
        bad = []
        for n in RM_KEYS:
            for i, x in enumerate((raw.get(str(n)) or [])[:len(RM_MILES)]):
                v = str(x or "").strip().upper()
                if v and not _RM_WORD.match(v):
                    bad.append(f"{RM_KEY_LABEL.get(n) or f'{n}x{n}'} {RM_MILES[i]} jeet: '{v}'")
        if bad:
            return _aa_err("Sirf A-Z aur 0-9, 3 se 20 akshar, bina space: " + ", ".join(bad[:3]))
        allw = [w for v in rm_words_merge(raw).values() for w in v]
        if len(set(allw)) != len(allw):
            return _aa_err("Har word alag hona chahiye (ek hi word do jagah hai)")
        w = rm_words_merge(raw)
        await config.update_one({"_id": "rm_words"}, {"$set": {"w": w, "by": by.get("uid"), "at": now_utc()}}, upsert=True)
        site_ctx["rm_words"] = w
        return {"ok": True, "w": w, "miles": list(RM_MILES), "msg": "✅ Words save — net aate hi sabke phone me naye words"}
    return {"ok": True, "w": site_ctx.get("rm_words") or rm_words_merge(None), "miles": list(RM_MILES), "msg": ""}


APP_ADMIN_API.update(rmwords=aa_rmwords)


# ---- v22: bot admin ke baaki kaam bhi app / Mini App admin panel me (dono jagah same)
async def aa_autopost(by: dict, b: dict) -> dict:
    do = str(b.get("do") or "info")
    if do in ("on", "off"):
        await config.update_one({"_id": "autopost"}, {"$set": {"enabled": do == "on"}}, upsert=True)
    elif do == "hours":
        try:
            h = float(b.get("hours"))
            assert 1 <= h <= 72
        except (TypeError, ValueError, AssertionError):
            return _aa_err("Ghante 1 se 72 ke beech likho")
        await config.update_one({"_id": "autopost"}, {"$set": {"hours": h}}, upsert=True)
    out = ""
    if do == "now":
        out = await autopost_once(force=True)
    c = await autopost_cfg()
    la = c["last_at"]
    return {"ok": True, "enabled": bool(c["enabled"]), "hours": c["hours"], "last_at": la.isoformat() if hasattr(la, "isoformat") else "",
            "topics": len(AUTOPOST_TOPICS),
            "msg": {"on": "✅ Auto post ON", "off": "⏸ Auto post OFF", "hours": "✅ Time save ho gaya",
                    "now": ("✅ Channel par post ho gaya" if str(out).startswith("posted") else f"⚠️ Post nahi hua ({out})")}.get(do, "")}


async def aa_funnel(by: dict, b: dict) -> dict:
    t = re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>", "\n", await funnel_text()))
    return {"ok": True, "text": html.unescape(t).strip()}


async def aa_junk(by: dict, b: dict) -> dict:
    if b.get("go") is not True:
        return {"ok": True, "n": await users.count_documents({"junk": True})}
    ids = [d["_id"] async for d in users.find({"junk": True}, {"_id": 1})]
    if ids:
        await users.delete_many({"_id": {"$in": ids}})
        await entries.delete_many({"_id": {"$in": ids}})
        await states.delete_many({"_id": {"$in": ids}})
        for i in ids:
            invalidate_user(i)
    return {"ok": True, "n": 0, "msg": f"✅ {len(ids)} junk users hata diye"}


async def aa_user_wipe(by: dict, b: dict) -> dict:
    try:
        uid = int(b.get("uid"))
    except (TypeError, ValueError):
        return _aa_err("User ID galat")
    if uid == ADMIN_ID or is_staff(uid):
        return _aa_err("Admin ka data delete nahi hota")
    res = await delete_user_data(uid, int(by.get("uid") or 0), block_welcome=True)
    if not res.get("ok"):
        return _aa_err({"nouser": "Ye ID nahi mili", "pending_wd": "Is user ka withdraw pending hai — pehle pay / reject karo"}
                       .get(res.get("reason"), "Nahi hua"))
    await safe_log(f"🗑 <b>User data deleted (app)</b> — <code>{uid}</code> by <code>{by.get('uid')}</code>")
    return {"ok": True, "msg": "✅ User ka poora data delete ho gaya"}


async def aa_updmsg(by: dict, b: dict) -> dict:
    """Bot wala 'Update Message Bhejo': preview admin ke Telegram par, wahan audience chuno."""
    try:
        await start_update_broadcast(ADMIN_ID)
    except TelegramAPIError:
        return _aa_err("Telegram par preview nahi gaya — bot me /start karke dobara try karo")
    return {"ok": True, "msg": "✅ Preview aapke Telegram (bot) me bheja — wahan audience chuno"}


async def aa_reel_report(by: dict, b: dict) -> dict:
    return {"ok": True, "text": await reel_report_text()}


APP_ADMIN_API.update(autopost=aa_autopost, funnel=aa_funnel, junk=aa_junk, user_wipe=aa_user_wipe, updmsg=aa_updmsg,
                     reel_report=aa_reel_report)


# ======================================================================
#  📤 CREATOR POSTS (v12) — har user apni 1 post daale: title + baat + button (link) + photo ya chhota video (40 sec).
#  Post ka link Mini App me khulta hai. Har asli view (Mini App me 10+ sec, 1 user = 1 view, apna view nahi) par points.
#  Post turant live; admin ko Telegram par har nayi post "🗑 Hatao" button ke saath aati hai; 3 report = post apne aap chhup jati hai.
# ======================================================================
POST_VIEW_PTS = int(os.getenv("POST_VIEW_PTS", "10"))     # v28: post dekhne wale ko itne pts (har nayi post)
# v29: 🎁 Aaj ka Khazana — roz 3 kaam (ad dekho + post dekho + game level) poore karo to ek khazana. Server khud ginta hai.
# Asad ke liye: ad dekhe jaate hain (kamai), posts ko views milte hain, games khele jaate hain. /khazana se badlo, pts 0 = sirf spin.
QUEST_CFG = {"on": os.getenv("QUEST_ON", "1") != "0", "ads": int(os.getenv("QUEST_ADS", "3")), "posts": int(os.getenv("QUEST_POSTS", "5")),
             "lv": int(os.getenv("QUEST_LV", "5")), "pts": int(os.getenv("QUEST_PTS", "15")), "spins": int(os.getenv("QUEST_SPINS", "1")),
             "wk": int(os.getenv("QUEST_WEEK_SPINS", "2"))}
POST_VIEW_DAY = int(os.getenv("POST_VIEW_DAY", "15"))     # v28: roz zyada se zyada itni posts par inaam
POST_CFG = {"on": True, "miles": False, "rate": int(os.getenv("POST_RATE_PTS", "60")),     # 1000 views par itne points (100 pts = ₹1)
            "max_vid": int(os.getenv("POST_MAX_VIDEO_S", "40"))}
POST_MIN_VIEW_S = 10
POST_HIDE_REPORTS = 3
POST_LIVE = ("live", "hidden")
POST_BAD = re.compile(r"(?i)(sex|porn|xxx|nude|nangi|chudai|bhosd|randi|1xbet|aviator|satta|matka|casino|teen ?patti|rummy|"
                      r"betting|bet ?app|lottery|loan ?app|instant ?loan|otp ?bhejo|upi ?pin)")
POST_URL_OK = re.compile(r"^https?://[^\s<>\"']{4,300}$")
_post_save_at: dict = {}
_post_hit_at: dict = {}
_post_open: dict = {}       # v14.4: (uid, post_id) -> kab khuli (server ki ghadi)
_post_feed_cache: dict = {}


def cpost_link(pid: str) -> str:
    return f"{WEBSITE_URL.rstrip('/')}/p/{pid}"


def _post_clean(v, n: int) -> str:
    return re.sub(r"[ \t]+", " ", re.sub(r"\n{3,}", "\n\n", str(v or ""))).strip()[:n]


def post_pub(d: dict, uid: int = 0, own: bool = False) -> dict:
    md = d.get("media") or {}
    out = {"id": d["_id"], "title": d.get("title") or "", "desc": d.get("desc") or "", "btn_t": (d.get("btn") or {}).get("t") or "",
           "btn_u": (d.get("btn") or {}).get("u") or "", "kind": md.get("kind") or "", "media": f"/m/{md['mid']}/raw" if md.get("mid") else "",
           "name": d.get("name") or "User", "views": int(d.get("views") or 0),
           "at": d["at"].isoformat() if hasattr(d.get("at"), "isoformat") else "", "mine": bool(uid and d.get("uid") == uid),
           "link": cpost_link(d["_id"])}
    if own:
        out.update(status=d.get("status") or "live", earned=int(d.get("earned") or 0), clicks=int(d.get("clicks") or 0),
                   reports=int(d.get("reports") or 0))
    return out


async def post_me_core(uid: int) -> dict:
    d = await posts.find_one({"uid": uid, "status": {"$in": list(POST_LIVE)}}, sort=[("at", -1)])
    return {"status": "ok", "post": post_pub(d, uid, True) if d else None, "rate": int(POST_CFG["rate"]),
            "on": bool(POST_CFG["on"]), "max_vid": int(POST_CFG["max_vid"])}


POST_INAPP = os.getenv("POST_INAPP", "0") == "1"     # v15.1: post sirf upload site par banti hai (Mini App me naya post band)


async def post_save_core(uid: int, title: str, desc: str, btn_t: str, btn_u: str, mid: str) -> dict:
    if not POST_CFG["on"] or not POST_INAPP:
        return {"status": "off"}
    u = await users.find_one({"_id": uid}, {"name": 1, "banned": 1, "post_ban": 1, "junk": 1})
    if not u:
        return {"status": "unregistered"}
    if u.get("banned") or u.get("post_ban"):
        return {"status": "banned"}
    now = time.monotonic()
    if now - _post_save_at.get(uid, -1e9) < 120:
        return {"status": "wait"}
    if await posts.find_one({"uid": uid, "status": {"$in": list(POST_LIVE)}}, {"_id": 1}):
        return {"status": "exists"}
    title, desc = _post_clean(title, 60), _post_clean(desc, 300)
    btn_t, btn_u = _post_clean(btn_t, 24), str(btn_u or "").strip()[:300]
    if len(title) < 3:
        return {"status": "bad", "msg": "Title kam se kam 3 akshar"}
    if btn_u and not POST_URL_OK.match(btn_u):
        return {"status": "bad", "msg": "Button ka link https:// se shuru hona chahiye"}
    if btn_u and not btn_t:
        btn_t = "Kholo"
    if btn_t and not btn_u:
        btn_t = ""
    if POST_BAD.search(" ".join((title, desc, btn_t, btn_u))):
        return {"status": "bad", "msg": "Ye post rules ke khilaf hai (18+ / betting / loan / OTP wali cheez allowed nahi)"}
    media = None
    if mid:
        md = await media_col.find_one({"_id": str(mid)[:40], "by": uid}, {"kind": 1, "chat": 1, "msg": 1, "file_id": 1})
        if not md or md.get("kind") not in ("photo", "video"):
            return {"status": "bad", "msg": "Photo / video dobara upload karo"}
        media = {"mid": md["_id"], "kind": md["kind"]}
    _post_save_at[uid] = now
    pid = secrets.token_urlsafe(6).replace("-", "x").replace("_", "y")
    doc = {"_id": pid, "uid": uid, "name": (u.get("name") or "User")[:40], "title": title, "desc": desc,
           "btn": {"t": btn_t, "u": btn_u} if btn_u else None, "media": media, "status": "live", "at": now_utc(),
           "views": 0, "acc_m": 0, "earned": 0, "clicks": 0, "reports": 0}
    await posts.insert_one(doc)
    _post_feed_cache.clear()
    spawn(post_review(doc))
    return {"status": "ok", "post": post_pub(doc, uid, True)}


async def post_review(d: dict, head: str = "📤 <b>Nayi creator post</b>") -> None:
    """Admin ke review chat me post + 🗑 Hatao / 🚫 Ban (approval ka wait nahi — post pehle se live hai)."""
    chat = PROOF_REVIEW_CHAT_ID or LOG_CHANNEL_ID
    b = d.get("btn") or {}
    cap = (f"{head}\n👤 {esc(d.get('name'))} · <code>{d['uid']}</code>\n\n<b>{esc(d.get('title'))}</b>\n{esc(d.get('desc'))[:600]}"
           + (f"\n\n🔗 {esc(b.get('t'))} → {esc(b.get('u'))}" if b.get("u") else ""))[:1000]
    markup = kb([btn("🗑 Hatao", data=f"pst:del:{d['_id']}", style="danger"), btn("🚫 Post ban", data=f"pst:ban:{d['uid']}")],
                [btn("👀 Dekho", url=cpost_link(d["_id"]))])
    md = d.get("media") or {}
    try:
        if md.get("mid"):
            src = await media_col.find_one({"_id": md["mid"]}, {"chat": 1, "msg": 1})
            if src and src.get("chat") and src.get("msg"):
                await bot.copy_message(chat, src["chat"], src["msg"], caption=cap, reply_markup=markup)
                return
        await bot.send_message(chat, cap, reply_markup=markup)
    except TelegramAPIError as e:
        logger.warning("post review: %s", e)


async def post_del_core(uid: int, pid: str) -> dict:
    r = await posts.update_one({"_id": str(pid)[:20], "uid": uid, "status": {"$in": list(POST_LIVE)}},
                               {"$set": {"status": "deleted", "del_at": now_utc()}})
    _post_feed_cache.clear()
    return {"status": "ok" if r.modified_count else "gone"}


async def post_feed_core(uid: int, sort: str, skip: int) -> dict:
    sort = "top" if sort == "top" else "new"
    skip = max(0, min(400, int(skip or 0)))
    key = (sort, skip)
    hit = _post_feed_cache.get(key)
    if not hit or time.monotonic() - hit[0] > 30:
        order = [("views", -1), ("at", -1)] if sort == "top" else [("at", -1)]
        rows = [d async for d in posts.find({"status": "live"}, {"acc_m": 0}).sort(order).skip(skip).limit(20)]
        if len(_post_feed_cache) > 60:
            _post_feed_cache.clear()
        hit = (time.monotonic(), rows)
        _post_feed_cache[key] = hit
    rows = hit[1]
    return {"status": "ok", "posts": [post_pub(d, uid) for d in rows], "more": len(rows) == 20}


async def post_get_core(uid: int, pid: str) -> dict:
    d = await posts.find_one({"_id": str(pid)[:20]}, {"acc_m": 0})
    if not d or (d.get("status") != "live" and not (d.get("uid") == uid and d.get("status") in POST_LIVE)):
        return {"status": "gone"}
    seen = d.get("uid") == uid or bool(await post_views.find_one({"_id": f"{d['_id']}:{uid}"}, {"_id": 1}))
    if not seen:      # v14.4: post kab khuli — server ki ghadi se (client ka "10 sec" bharosa nahi)
        if len(_post_open) > 50000:
            _post_open.clear()
        _post_open[(uid, d["_id"])] = time.monotonic()
    return {"status": "ok", "post": post_pub(d, uid, d.get("uid") == uid), "seen": seen, "min_s": POST_MIN_VIEW_S, "viewer_pts": POST_VIEW_PTS if POST_VIEW_DAY > 0 else 0}


# v13: 🏁 pakka task — apni posts par itne views paar karo, wahin inaam (har milestone ek hi baar)
POST_MILES = [(100, "spin", 1), (300, "spin", 2), (1000, "pts", 200), (3000, "pts", 500), (10000, "pts", 1500), (25000, "pts", 4000)]


async def post_mile_core(uid: int) -> dict:
    if not POST_CFG.get("miles"):          # v14.3: band (Asad: sirf 1000 views = 60 pts) — /postrate miles on se chalu
        return {"status": "ok", "views": 0, "miles": [], "new": [], "off": True}
    u = await users.find_one({"_id": uid}, {"cp_views": 1, "cp_mile": 1, "banned": 1})
    if not u:
        return {"status": "unregistered"}
    views, got, new = int(u.get("cp_views") or 0), set(u.get("cp_mile") or []), []
    if not u.get("banned"):
        for n, kind, amt in POST_MILES:
            if views < n or n in got:
                continue
            r = await users.update_one({"_id": uid, "cp_mile": {"$ne": n}}, {"$addToSet": {"cp_mile": n}})
            if not r.modified_count:
                continue
            got.add(n)
            if kind == "spin":
                await grant_spins(uid, amt, f"cpm:{uid}:{n}", f"{n} creator views")
            else:
                await wallet_apply(uid, amt, "creator_mile", ref=f"cpm:{uid}:{n}", note=f"🏁 {n} views milestone", earned_delta=amt)
            new.append({"n": n, "kind": kind, "amt": amt})
            invalidate_user(uid)
    miles = [{"n": n, "kind": k, "amt": a, "done": n in got} for n, k, a in POST_MILES]
    return {"status": "ok", "views": views, "miles": miles, "new": new}


_explored: dict = {}


async def explored(uid: int) -> bool:
    """v15: view tabhi ginta hai jab dekhne wale ne app me kam se kam 1 bonus liya ho aur apni profile kholi ho."""
    if _explored.get(uid):
        return True
    u = await users.find_one({"_id": uid}, {"spin_n": 1, "seen_prof": 1})
    ok = bool(u and int(u.get("spin_n") or 0) >= 1 and u.get("seen_prof"))
    if ok:
        if len(_explored) > 100000:
            _explored.clear()
        _explored[uid] = True
    return ok


async def post_view_core(uid: int, pid: str, sec: int) -> dict:
    """Asli view: Mini App me post 10+ sec saamne rahi. 1 user = 1 view. Apni post ka view nahi ginta."""
    if int(sec or 0) < POST_MIN_VIEW_S:
        return {"status": "short"}
    now = time.monotonic()
    opened = _post_open.get((uid, str(pid)[:20]))       # v14.4: server ne khud dekha ki post kab khuli thi
    if opened is None or now - opened < POST_MIN_VIEW_S - 1:
        return {"status": "short"}
    if now - _post_hit_at.get(uid, -1e9) < 6:
        return {"status": "wait"}
    if len(_post_hit_at) > 50000:
        _post_hit_at.clear()
    _post_hit_at[uid] = now
    pid = str(pid)[:20]
    d = await posts.find_one({"_id": pid, "status": "live"}, {"uid": 1})
    if not d:
        return {"status": "gone"}
    if d["uid"] == uid:
        return {"status": "own"}
    u = await get_user_cached(uid)
    if not u or u.get("banned") or not u.get("verified"):      # v14.4: sirf verified (captcha paas) user ka view
        return {"status": "skip"}
    if not await explored(uid):                                 # v15: app explore kiya ho (1 bonus + profile) tabhi view
        return {"status": "explore"}
    _post_open.pop((uid, pid), None)
    try:
        await post_views.insert_one({"_id": f"{pid}:{uid}", "pid": pid, "uid": uid, "at": now_utc()})
    except DuplicateKeyError:
        return {"status": "dup"}
    rate = max(0, int(POST_CFG["rate"]))
    try:
        await users.update_one({"_id": d["uid"]}, {"$inc": {"cp_views": 1}})      # v13: creator ke kul views (milestone inaam)
    except Exception:
        pass
    d2 = await posts.find_one_and_update({"_id": pid}, {"$inc": {"views": 1, "acc_m": rate}},
                                         projection={"views": 1, "acc_m": 1, "uid": 1}, return_document=ReturnDocument.AFTER)
    if d2 and int(d2.get("acc_m") or 0) >= 1000:
        spawn(post_pay(pid))
    out = {"status": "ok", "views": int((d2 or {}).get("views") or 0), "viewer_pts": 0}
    # v28: dekhne wale ko bhi inaam — har nayi post (10+ sec) par POST_VIEW_PTS pts, roz max POST_VIEW_DAY posts
    try:
        vp, vday = max(0, POST_VIEW_PTS), max(0, POST_VIEW_DAY)
        if vp and vday:
            today = datetime.now(IST).date().isoformat()
            r = await users.update_one({"_id": uid, "pv_d.d": today, "pv_d.n": {"$lt": vday}}, {"$inc": {"pv_d.n": 1}})
            if not r.modified_count:
                r = await users.update_one({"_id": uid, "pv_d.d": {"$ne": today}}, {"$set": {"pv_d": {"d": today, "n": 1}}})
            if r.modified_count:
                await wallet_apply(uid, vp, "post_view", ref=f"pv:{pid}:{uid}", note="👀 Post dekhi — inaam", earned_delta=vp)
                invalidate_user(uid)
                out["viewer_pts"] = vp
            else:
                out["viewer_cap"] = 1
    except Exception as e:
        logger.warning("post view reward: %s", e)
    return out


# v30: 🎬 upload-site wali posts (reels) dekhne par bhi viewer ko inaam + Khazana ka "post dekho" ginti.
# Server khud dekhta hai: post kab khuli (/api/view/open), upload site ne view pass kiya (/api/view/check),
# aur kam se kam VIEW_REWARD_MIN_S sec beete. 1 post = 1 baar, roz max POST_VIEW_DAY.
VIEW_REWARD_MIN_S = int(os.getenv("VIEW_REWARD_MIN_S", "110"))
_vu_open: dict = {}
_vu_ok: dict = {}


def _vu_key(uid, vid) -> tuple:
    return (int(uid), str(vid)[:32])


async def view_open_core(uid: int, vid: str) -> dict:
    if len(_vu_open) > 50000:
        _vu_open.clear()
    k = _vu_key(uid, vid)
    _vu_open.setdefault(k, time.monotonic())
    today = datetime.now(IST).date().isoformat()
    u = await get_user_cached(uid) or {}
    pv = u.get("pv_d") or {}
    n = int(pv.get("n") or 0) if pv.get("d") == today else 0
    got = False
    try:      # v31: is post ka inaam pehle mil chuka? (user ko 2 min ka jhootha intezaar na ho)
        got = bool(await post_views.find_one({"_id": f"vu:{k[1]}:{uid}"}, {"_id": 1}))
    except Exception:
        got = False
    return {"status": "ok", "pts": max(0, POST_VIEW_PTS), "day": max(0, POST_VIEW_DAY), "done": n, "got": got,
            "verified": bool(u.get("verified")), "min_s": VIEW_REWARD_MIN_S}


async def view_mark_core(uid: int, vid: str) -> dict:
    if len(_vu_ok) > 50000:
        _vu_ok.clear()
    _vu_ok[_vu_key(uid, vid)] = time.monotonic()
    return {"status": "ok"}


async def view_reward_core(uid: int, vid: str) -> dict:
    k = _vu_key(uid, vid)
    opened = _vu_open.get(k)
    if opened is None:
        return {"status": "noopen"}
    if time.monotonic() - opened < VIEW_REWARD_MIN_S:
        return {"status": "short"}
    if k not in _vu_ok:
        return {"status": "nocheck"}
    u = await get_user_cached(uid)
    if not u or u.get("banned") or not u.get("verified"):
        return {"status": "skip"}
    vp, vday = max(0, POST_VIEW_PTS), max(0, POST_VIEW_DAY)
    if not vp or not vday:
        return {"status": "off"}
    today = datetime.now(IST).date().isoformat()
    pv0 = u.get("pv_d") or {}
    if pv0.get("d") == today and int(pv0.get("n") or 0) >= vday:
        return {"status": "cap", "day": vday}
    try:
        await post_views.insert_one({"_id": f"vu:{k[1]}:{uid}", "pid": "vu:" + k[1], "uid": uid, "at": now_utc()})
    except DuplicateKeyError:
        return {"status": "dup"}
    _vu_open.pop(k, None)
    _vu_ok.pop(k, None)
    r = await users.update_one({"_id": uid, "pv_d.d": today, "pv_d.n": {"$lt": vday}}, {"$inc": {"pv_d.n": 1}})
    if not r.modified_count:
        r = await users.update_one({"_id": uid, "pv_d.d": {"$ne": today}}, {"$set": {"pv_d": {"d": today, "n": 1}}})
    if not r.modified_count:
        return {"status": "cap", "day": vday}
    await wallet_apply(uid, vp, "post_view", ref=f"pvu:{k[1]}:{uid}", note="👀 Post dekhi — inaam", earned_delta=vp)
    invalidate_user(uid)
    u2 = await users.find_one({"_id": uid}, {"pv_d": 1}) or {}
    return {"status": "ok", "viewer_pts": vp, "done": int((u2.get("pv_d") or {}).get("n") or 0), "day": vday}


async def post_pay(pid: str) -> None:
    """Jama 'milli-points' me se pure points creator ke wallet me (rate badle tab bhi hisaab sahi)."""
    d = await posts.find_one({"_id": pid}, {"acc_m": 1, "uid": 1, "views": 1, "earned": 1})
    k = int((d or {}).get("acc_m") or 0) // 1000
    if k <= 0:
        return
    r = await posts.find_one_and_update({"_id": pid, "acc_m": {"$gte": k * 1000}},
                                        {"$inc": {"acc_m": -k * 1000, "earned": k}}, projection={"earned": 1, "uid": 1, "views": 1},
                                        return_document=ReturnDocument.AFTER)
    if not r:
        return
    res = await wallet_apply(r["uid"], k, "creator", ref=f"pv:{pid}:{int(r.get('earned') or 0)}",
                             note=f"📤 Post ke views ({int(r.get('views') or 0)})", earned_delta=k)
    if res.get("ok"):
        invalidate_user(r["uid"])
        site_invalidate(r["uid"])


async def post_report_core(uid: int, pid: str, why: str) -> dict:
    pid = str(pid)[:20]
    d = await posts.find_one({"_id": pid, "status": "live"}, {"uid": 1})
    if not d:
        return {"status": "gone"}
    if d["uid"] == uid:
        return {"status": "own"}
    try:
        await post_reports.insert_one({"_id": f"{pid}:{uid}", "pid": pid, "uid": uid, "why": str(why or "")[:40], "at": now_utc()})
    except DuplicateKeyError:
        return {"status": "dup"}
    d2 = await posts.find_one_and_update({"_id": pid}, {"$inc": {"reports": 1}}, return_document=ReturnDocument.AFTER)
    if d2 and int(d2.get("reports") or 0) >= POST_HIDE_REPORTS and d2.get("status") == "live":
        await posts.update_one({"_id": pid, "status": "live"}, {"$set": {"status": "hidden"}})
        _post_feed_cache.clear()
        d2["status"] = "hidden"
        markup = kb([btn("✅ Wapas live", data=f"pst:live:{pid}", style="success"), btn("🗑 Hatao", data=f"pst:del:{pid}", style="danger")])
        try:
            await bot.send_message(PROOF_REVIEW_CHAT_ID or LOG_CHANNEL_ID,
                                   f"⚠️ <b>Post {POST_HIDE_REPORTS} report ke baad chhup gayi</b>\n👤 {esc(d2.get('name'))} · "
                                   f"<code>{d2['uid']}</code>\n<b>{esc(d2.get('title'))}</b>\n👀 {cpost_link(pid)}", reply_markup=markup)
        except TelegramAPIError:
            pass
    return {"status": "ok"}


async def post_click_core(uid: int, pid: str) -> dict:
    now = time.monotonic()
    if now - _post_hit_at.get(-uid, -1e9) < 3:
        return {"status": "wait"}
    _post_hit_at[-uid] = now
    await posts.update_one({"_id": str(pid)[:20], "status": "live", "uid": {"$ne": uid}}, {"$inc": {"clicks": 1}})
    return {"status": "ok"}


async def post_admin_do(do: str, target: str, by: int) -> str:
    """Admin: del / live / ban / unban. Telegram button aur Admin Panel dono yahi use karte hain."""
    if do == "del":
        d = await posts.find_one_and_update({"_id": target, "status": {"$in": ["live", "hidden"]}},
                                            {"$set": {"status": "removed", "del_at": now_utc(), "del_by": by}})
        _post_feed_cache.clear()
        if d:
            spawn(inbox_add(d["uid"], f"📤 Aapki post \"{d.get('title') or ''}\" hata di gayi (rules ke khilaf). Nayi post rules ke hisaab se daalo."))
        return "🗑 Post hata di" if d else "Post pehle hi hat chuki"
    if do == "live":
        r = await posts.update_one({"_id": target, "status": "hidden"}, {"$set": {"status": "live", "reports": 0}})
        _post_feed_cache.clear()
        return "✅ Post wapas live" if r.modified_count else "Post live nahi ho sakti"
    if do in ("ban", "unban"):
        try:
            uid = int(target)
        except ValueError:
            return "ID galat"
        await users.update_one({"_id": uid}, {"$set": {"post_ban": do == "ban"}})
        invalidate_user(uid)
        if do == "ban":
            await posts.update_many({"uid": uid, "status": {"$in": ["live", "hidden"]}}, {"$set": {"status": "removed", "del_by": by}})
            _post_feed_cache.clear()
            return "🚫 User ab post nahi daal sakta (post bhi hat gayi)"
        return "✅ User ab phir post daal sakta hai"
    return "?"


@router.callback_query(F.data.startswith("pst:"))
async def cb_post_admin(cb: CallbackQuery):
    if not is_staff(cb.from_user.id):
        await cb.answer("Sirf admin", show_alert=True)
        return
    parts = (cb.data or "").split(":", 2)
    if len(parts) != 3 or parts[1] == "done":
        await cb.answer()
        return
    msg = await post_admin_do(parts[1], parts[2], cb.from_user.id)
    await cb.answer(msg, show_alert=True)
    try:
        await cb.message.edit_reply_markup(reply_markup=kb([btn(f"✔️ {msg}"[:60], data="pst:done:0")]))
    except TelegramAPIError:
        pass


async def post_start(m: Message, pid: str) -> None:
    """/start p_<id>: post ki jhalak + Mini App me poori post (view wahin ginta hai)."""
    d = await posts.find_one({"_id": str(pid)[:20], "status": "live"}) if posts is not None else None
    if not d:
        await start_silent(m)
        return
    text = f"📤 <b>{esc(d.get('title'))}</b>\n👤 {esc(d.get('name'))}\n\n👇 Poori post Mini App me dekho"
    markup = kb([btn("▶️ Post dekho", web_app=f"{WEBSITE_URL.rstrip('/')}/?post={d['_id']}", style="success")])
    md = d.get("media") or {}
    if md.get("kind") == "photo":
        src = await media_col.find_one({"_id": md["mid"]}, {"file_id": 1})
        if src and src.get("file_id"):
            try:
                await m.answer_photo(src["file_id"], caption=text, reply_markup=markup)
                return
            except TelegramAPIError:
                pass
    await m.answer(text, reply_markup=markup)


async def aa_posts(by: dict, b: dict) -> dict:
    st = b.get("st") if b.get("st") in ("live", "hidden", "removed") else None
    q = {"status": st} if st else {"status": {"$in": ["live", "hidden"]}}
    rows = [post_pub(d, 0, True) | {"uid": d["uid"]} async for d in posts.find(q, {"acc_m": 0}).sort("at", -1).limit(40)]
    tot = await posts.count_documents({"status": "live"})
    return {"ok": True, "posts": rows, "live": tot, "rate": int(POST_CFG["rate"]), "on": bool(POST_CFG["on"]),
            "max_vid": int(POST_CFG["max_vid"])}


async def aa_post_do(by: dict, b: dict) -> dict:
    do = str(b.get("do") or "")
    if do not in ("del", "live", "ban", "unban"):
        return _aa_err("Galat kaam")
    return {"ok": True, "msg": await post_admin_do(do, str(b.get("id") or "")[:20], int(by.get("uid") or 0))}


async def aa_posts_cfg(by: dict, b: dict) -> dict:
    try:
        rate = int(b.get("rate"))
        mv = int(b.get("max_vid") or POST_CFG["max_vid"])
    except (TypeError, ValueError):
        return _aa_err("Number sahi likho")
    if not 0 <= rate <= 100000 or not 10 <= mv <= 120:
        return _aa_err("Rate 0-100000 pts aur video 10-120 sec")
    POST_CFG.update(rate=rate, on=b.get("on") is not False, max_vid=mv)
    await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
    site_ctx["public"].update(post_rate=rate, post_on=bool(POST_CFG["on"]), post_max_vid=mv)
    return {"ok": True, "msg": f"✅ Save — 1000 views = {rate} pts" + ("" if POST_CFG["on"] else " · Posts band")}


# ---- 😂 TRUST NOTHING (alag games app) — best level ka leaderboard (paisa nahi; khelne ka time weekly contest me judta hai)
_tn_at: dict = {}


# v14: har din / hafte ki shuruaat ka level yaad rakho (Aaj / Is hafte ki Top list) + kis-kis din khela (challenge ka server check)
TN_CH = {"c1": (1, 3), "c2": (2, 6), "c3": (3, 10)}          # (lagatar din, kam se kam best level)
TN_CFG = {"c1": 50, "c2": 150, "c3": 400}                     # challenge inaam (ASB points) — /tnpoints se badlo, 0 = band


def _tn_wk(d: date) -> str:
    y, w, _ = d.isocalendar()
    return f"{y}-W{w:02d}"


async def tn_score_core(uid: int, lv: int, deaths: int) -> dict:
    now = time.monotonic()
    if now - _tn_at.get(uid, -1e9) < 20:
        return {"status": "wait"}
    _tn_at[uid] = now
    lv, deaths = max(1, min(100000, int(lv or 1))), max(0, min(10 ** 7, int(deaths or 0)))
    u = await users.find_one({"_id": uid}, {"tn_best": 1, "tn_d0": 1, "tn_w0": 1, "tn_days": 1, "tn_at": 1})
    if not u:
        return {"status": "unregistered"}
    best = int(u.get("tn_best") or 0)
    # v14.4 anti-cheat: level number phone se aata hai — ek sync me itna hi aage badh sakta hai jitna sach me khela ja sake
    # (pehli baar max 3; uske baad har 12 sec ka 1 stage, kam se kam 2). Zyada ho to dheere-dheere agle syncs me badhega.
    last = u.get("tn_at")
    if best <= 0 or not isinstance(last, datetime):
        cap = max(best, 0) + 3
    else:
        if last.tzinfo is None:
            last = last.replace(tzinfo=timezone.utc)
        el = max(0.0, (now_utc() - last).total_seconds())
        cap = best + max(2, min(60, int(el // 12)))
    lv = min(lv, cap)
    td = datetime.now(IST).date()
    today, wk = td.isoformat(), _tn_wk(td)
    base = best if best else max(0, lv - 1)
    st: dict = {"tn_at": now_utc()}
    if (u.get("tn_d0") or {}).get("d") != today:
        st["tn_d0"] = {"d": today, "lv0": base}
    if (u.get("tn_w0") or {}).get("w") != wk:
        st["tn_w0"] = {"w": wk, "lv0": base}
    if lv > best:
        st.update(tn_best=lv, tn_deaths=deaths)
        if best > 0:                                   # v15: TRUST NOTHING ke naye level bhi Game Badge me
            spawn(glv_add(uid, "tn", min(5, lv - best)))
    days = list(u.get("tn_days") or [])
    if today not in days:
        days = (days + [today])[-40:]
        st["tn_days"] = days
    await users.update_one({"_id": uid}, {"$set": st})
    return {"status": "ok", "new": lv > best}


async def tn_claim_core(uid: int, kind: str) -> dict:
    """1/2/3 din challenge ka inaam — server khud dekhta hai: lagatar itne din (har din kam se kam 1 level jeet kar sync) + best level.
    Har challenge hafte me ek hi baar."""
    if kind not in TN_CH:
        return {"status": "bad"}
    u = await users.find_one({"_id": uid}, {"tn_days": 1, "tn_best": 1, "tn_claims": 1, "banned": 1, "verified": 1})
    if not u or u.get("banned"):
        return {"status": "no", "error": "Account nahi mila"}
    if not u.get("verified"):                       # v14.4: points sirf verified (insaan) account ko
        return {"status": "no", "error": "Pehle ASB app me 1-tap Verify karo"}
    need_days, need_lv = TN_CH[kind]
    days, td = set(u.get("tn_days") or []), datetime.now(IST).date()
    run = 0
    for i in range(0, 10):
        if (td - timedelta(days=i)).isoformat() in days:
            run += 1
        else:
            break
    best = int(u.get("tn_best") or 0)
    if run < need_days or best < need_lv:
        return {"status": "notyet", "run": run, "best": best, "need": [need_days, need_lv]}
    key = f"{kind}:{_tn_wk(td)}"
    claims = [c for c in (u.get("tn_claims") or []) if c.split(":")[-1] >= _tn_wk(td - timedelta(days=21))]
    if key in claims:
        return {"status": "done"}
    r = await users.update_one({"_id": uid, "tn_claims": {"$ne": key}}, {"$set": {"tn_claims": claims + [key]}})
    if not r.modified_count:
        return {"status": "done"}
    pts = max(0, int(TN_CFG.get(kind) or 0))
    if pts:
        await wallet_apply(uid, pts, "tn_challenge", ref=f"tnc:{uid}:{key}", note=f"😂 TRUST NOTHING {need_days}-din challenge", earned_delta=pts)
        invalidate_user(uid)
    return {"status": "ok", "pts": pts}


# ---- v15: 🎮 ASB Games ke level — har 200 level par +500 pts (unlimited), Game Badge, roz ke Game Tasks
GLV_CFG = {"step": int(os.getenv("GLV_STEP", "200")), "bonus": int(os.getenv("GLV_BONUS", "500")),
           "day_cap": int(os.getenv("GLV_DAY_CAP", "200")), "gap": max(2, int(os.getenv("GLV_GAP", "12")))}   # v31: 2 sec me script se farming hoti thi
GLV_TIERS = [(200, "Bronze"), (1000, "Silver"), (5000, "Gold"), (20000, "Diamond"), (100000, "Legend")]
GLV_TASKS = {"l5": ("Aaj 5 level paar karo", 5, 0, 10), "l20": ("Aaj 20 level paar karo", 20, 0, 30),
             "g2": ("Aaj 2 alag games me level jeeto", 1, 2, 20)}            # (naam, kam se kam level, alag games, pts)
GLV_GAMES = {"rm", "teer", "dabba", "bhool", "tn", "hex", "line", "maze", "water", "shelf", "jam", "phal", "chupke"}   # v28: sab games ginte hain
_glv_at: dict = {}


def glv_tier(n: int) -> int:
    return sum(1 for need, _ in GLV_TIERS if int(n or 0) >= need)


async def glv_add(uid: int, g: str, n: int = 1) -> dict:
    """Jeete hue level jodo (roz max GLV_CFG day_cap). Har `step` level par `bonus` pts apne aap (sirf verified)."""
    td = datetime.now(IST).date()
    today, wk = td.isoformat(), _tn_wk(td)
    u = await users.find_one({"_id": uid}, {"glv_t": 1, "glv_d": 1, "glv_w": 1, "glv_b": 1, "verified": 1, "banned": 1})
    if not u or u.get("banned"):
        return {"status": "no"}
    d = dict(u.get("glv_d") or {})
    if d.get("d") != today:
        d = {"d": today, "n": 0, "gs": [], "cl": []}
    gs = list(d.get("gs") or [])
    if g not in gs:
        gs = (gs + [g])[-8:]
    room = max(0, GLV_CFG["day_cap"] - int(d.get("n") or 0))
    add = max(0, min(int(n or 0), room))
    total0 = int(u.get("glv_t") or 0)
    w = dict(u.get("glv_w") or {})
    if w.get("w") != wk:
        w = {"w": wk, "n": 0}
    d.update(n=int(d.get("n") or 0) + add, gs=gs)
    w["n"] = int(w.get("n") or 0) + add
    total = total0 + add
    await users.update_one({"_id": uid}, {"$set": {"glv_d": d, "glv_w": w}, "$inc": {"glv_t": add}})
    out = {"status": "ok" if add else "daycap", "total": total, "today": d["n"], "games": len(gs), "week": w["n"],
           "tier": glv_tier(total), "tier_up": glv_tier(total) > glv_tier(total0), "step": GLV_CFG["step"],
           "day_cap": GLV_CFG["day_cap"], "bonus_pts": 0}
    step, bonus = max(1, GLV_CFG["step"]), max(0, GLV_CFG["bonus"])
    due, paid = total // step, int(u.get("glv_b") or 0)
    if bonus and due > paid and u.get("verified"):
        r = await users.update_one({"_id": uid, "glv_b": {"$in": [None, paid]} if paid == 0 else paid}, {"$set": {"glv_b": due}})
        if r.modified_count:
            pts = (due - paid) * bonus
            await wallet_apply(uid, pts, "game_lv", ref=f"glv:{uid}:{due}", note=f"🎮 {due * step:,} level poore — Game bonus",
                               earned_delta=pts)
            invalidate_user(uid)
            out["bonus_pts"] = pts
    return out


async def game_lv_core(uid: int, g: str, n: int = 1) -> dict:
    """Games app: level jeete. v28: phone me ruke hue level (n, max 5) ek saath aate hain, taaki jaldi wale level na chhutein.
    Har level ke beech kam se kam `gap` sec chahiye (n level = n*gap sec), warna "wait" aur phone dobara bhejta hai."""
    g = str(g or "")[:10]
    if g not in GLV_GAMES:
        return {"status": "bad"}
    n = max(1, min(5, int(n or 1)))
    now = time.monotonic()
    last = _glv_at.get(uid, -1e9)
    if now - last < GLV_CFG["gap"]:
        return {"status": "wait", "secs": max(1, math.ceil(GLV_CFG["gap"] - (now - last)))}
    n = max(1, min(n, int((now - last) // max(1, GLV_CFG["gap"]))))
    if len(_glv_at) > 50000:
        _glv_at.clear()
    _glv_at[uid] = now
    out = await glv_add(uid, g, n)
    out["n"] = n
    out["gap"] = GLV_CFG["gap"]
    return out


def quest_public() -> dict:
    q = QUEST_CFG
    return {"on": bool(q["on"]), "ads": max(0, q["ads"]), "posts": max(0, q["posts"]), "lv": max(0, q["lv"]),
            "pts": max(0, q["pts"]), "spins": max(0, q["spins"]), "wk": max(0, q["wk"])}


async def quest_progress(uid: int, u: Optional[dict] = None) -> dict:
    """Aaj ke 3 kaam kitne hue — sab server ke apne counters se (ad_rewards, pv_d, glv_d)."""
    td = datetime.now(IST).date()
    today = td.isoformat()
    if u is None:
        u = await users.find_one({"_id": uid}, {"glv_d": 1, "pv_d": 1, "qst": 1, "verified": 1, "banned": 1}) or {}
    ads_n = 0
    try:
        ar = (site_ctx.get("db") or {}).get("ad_rewards")
        if ar is not None:
            ads_n = int((await ar.find_one({"_id": f"{uid}:{td.strftime('%Y%m%d')}"}) or {}).get("n") or 0)
    except Exception:
        logger.exception("quest ads")
    pv, gl, q = u.get("pv_d") or {}, u.get("glv_d") or {}, u.get("qst") or {}
    yest = (td - timedelta(days=1)).isoformat()
    s = int(q.get("s") or 0) if q.get("d") in (today, yest) else 0
    return {"ads": ads_n, "posts": int(pv.get("n") or 0) if pv.get("d") == today else 0,
            "lv": int(gl.get("n") or 0) if gl.get("d") == today else 0,
            "claimed": q.get("d") == today, "streak": s, "cfg": quest_public()}


async def quest_core(uid: int, claim: bool = False) -> dict:
    """🎁 Aaj ka Khazana: claim=False = sirf progress. claim=True = teeno kaam poore hon to din me 1 baar inaam."""
    q = QUEST_CFG
    if not q["on"]:
        return {"status": "off"}
    u = await users.find_one({"_id": uid}, {"glv_d": 1, "pv_d": 1, "qst": 1, "verified": 1, "banned": 1})
    if not u or u.get("banned"):
        return {"status": "no", "error": "Account nahi mila"}
    pr = await quest_progress(uid, u)
    if not claim:
        return {"status": "ok", **pr}
    if not u.get("verified"):
        return {"status": "no", "error": "Pehle 1-tap Verify karo", **pr}
    if pr["claimed"]:
        return {"status": "done", **pr}
    if pr["ads"] < q["ads"] or pr["posts"] < q["posts"] or pr["lv"] < q["lv"]:
        return {"status": "notyet", **pr}
    td = datetime.now(IST).date()
    today, yest = td.isoformat(), (td - timedelta(days=1)).isoformat()
    old = u.get("qst") or {}
    streak = int(old.get("s") or 0) + 1 if old.get("d") == yest else 1
    r = await users.update_one({"_id": uid, "qst.d": {"$ne": today}}, {"$set": {"qst": {"d": today, "s": streak}}})
    if not r.modified_count:
        return {"status": "done", **pr}
    pts = max(0, q["pts"])
    spins = max(0, q["spins"]) + (max(0, q["wk"]) if streak % 7 == 0 else 0)
    if pts:
        await wallet_apply(uid, pts, "quest", ref=f"qst:{uid}:{today}", note="🎁 Aaj ka Khazana", earned_delta=pts)
    if spins:
        await grant_spins(uid, spins, f"qst:{uid}:{today}", "Aaj ka Khazana")
    invalidate_user(uid)
    pr.update(claimed=True, streak=streak)
    return {"status": "ok", "pts": pts, "spins": spins, **pr}


def quest_line(pr: dict) -> str:
    c = pr["cfg"]
    tick = lambda a, b: "✅" if a >= b else "⬜"  # noqa: E731
    return (f"{tick(pr['ads'], c['ads'])} 📺 Ad dekho: <b>{min(pr['ads'], c['ads'])}/{c['ads']}</b>\n"
            f"{tick(pr['posts'], c['posts'])} 👀 Post dekho: <b>{min(pr['posts'], c['posts'])}/{c['posts']}</b>\n"
            f"{tick(pr['lv'], c['lv'])} 🎮 Game level jeeto: <b>{min(pr['lv'], c['lv'])}/{c['lv']}</b>")


@router.message(Command("aaj"))
async def cmd_aaj(m: Message):
    """User: aaj ke Khazana ke 3 kaam kitne hue."""
    if not QUEST_CFG["on"]:
        await m.answer("🎁 Aaj ka Khazana abhi band hai.")
        return
    pr = await quest_progress(m.from_user.id)
    c = pr["cfg"]
    gift = (f"+{c['pts']} pts + " if c["pts"] else "") + f"{c['spins']} Bonus"
    head = "✅ <b>Aaj ka Khazana le liya!</b> Kal phir aana." if pr["claimed"] else f"🎁 <b>Aaj ka Khazana</b> — teeno kaam karo, milega <b>{gift}</b>"
    txt = (f"{head}\n\n{quest_line(pr)}\n\n🔥 Lagataar: <b>{pr['streak']} din</b> · har 7ve din +{c['wk']} Bonus extra")
    base = WEBSITE_URL.rstrip("/")
    await m.answer(txt, reply_markup=kb([btn("🎁 Khazana kholo", web_app=f"{base}/?go=khazana", style="success")]))


@router.message(Command("kamai"))
async def cmd_kamai(m: Message):
    """v30: User ko saaf batao — points kaise milte hain aur paise kaise nikalte hain (Mini App me poori guide)."""
    q = QUEST_CFG
    lines = ["💡 <b>Kamai kaise hoti hai</b>", "<b>100 pts = ₹1</b>", ""]
    if CHECKIN_CFG.get("on") and CHECKIN_CFG.get("pts"):
        cp = CHECKIN_CFG["pts"] if isinstance(CHECKIN_CFG["pts"], list) else [CHECKIN_CFG["pts"]]
        lines.append(f"🎁 Roz Daily Bonus: +{min(cp)} se +{max(cp)} pts (7 din lagataar aao to zyada)")
    lines.append("🎡 Bonus Wheel: har spin par points (roz 1 free, ad aur Khazana se aur)")
    if POST_VIEW_PTS > 0 and POST_VIEW_DAY > 0:
        lines.append(f"👀 Post dekho (2 min): +{POST_VIEW_PTS} pts, roz {POST_VIEW_DAY} post tak")
    if q["on"]:
        lines.append(f"💎 Aaj ka Khazana: {q['ads']} ad + {q['posts']} post + {q['lv']} game level = " + (f"+{q['pts']} pts + " if q["pts"] else "") + f"{q['spins']} Bonus")
    lines.append(f"🎮 ASB Games: har {GLV_CFG['step']} level = +{GLV_CFG['bonus']} pts")
    if REF_REWARD_PAISE:
        lines.append(f"👥 Dost bulao: +{REF_REWARD_PAISE} pts har dost")
    lines.append("🔗 ASB Links: link chhota karo, share karo — har asli visit ki kamai ASB Links website par jama hoti hai, wahin se nikaalo")
    lines += ["", f"💸 <b>Withdraw:</b> kam se kam {MIN_WITHDRAW_PAISE} pts (₹{MIN_WITHDRAW_PAISE // 100})"
              + (f", {WD_MIN_ACTIVE_REFS} active dost" if WD_MIN_ACTIVE_REFS else "") + ". UPI, Bank ya Google Play code.",
              "⛔ Fake account, khud ke views ya VPN par points kat jaate hain."]
    base = WEBSITE_URL.rstrip("/")
    await m.answer("\n".join(lines), reply_markup=kb([btn("💡 Poori guide kholo", web_app=f"{base}/?go=kamai", style="success")]))


@router.message(Command("khazana"))
async def cmd_khazana(m: Message, command: CommandObject):
    """Admin: /khazana ads posts levels pts spins week_spins  ·  /khazana on|off. Baaki users ko apna progress (jaise /aaj)."""
    if not is_admin(m.from_user.id):
        await cmd_aaj(m)
        return
    a = (command.args or "").strip().lower()
    parts = a.split()
    if a in ("on", "off"):
        QUEST_CFG["on"] = a == "on"
    elif len(parts) == 6 and all(x.isdigit() and int(x) <= 100000 for x in parts):
        QUEST_CFG.update(ads=int(parts[0]), posts=int(parts[1]), lv=int(parts[2]), pts=int(parts[3]), spins=int(parts[4]), wk=int(parts[5]))
    elif a:
        await m.answer("⚠️ Aise likho: <code>/khazana 3 5 5 15 1 2</code> (ad, post, level, pts, spin, 7ve din extra spin) · ya <code>/khazana off</code>")
        return
    if a:
        await config.replace_one({"_id": "quest_cfg"}, {"_id": "quest_cfg", **QUEST_CFG}, upsert=True)
        site_ctx.setdefault("public", {}).update(quest=quest_public())
        live_state["v"] += 1
    q = QUEST_CFG
    await m.answer(
        "🎁 <b>Aaj ka Khazana</b> — " + ("✅ chalu" if q["on"] else "⛔ band") + "\n\n"
        f"📺 Ad: <b>{q['ads']}</b> · 👀 Post: <b>{q['posts']}</b> · 🎮 Level: <b>{q['lv']}</b>\n"
        f"Inaam: <b>{q['pts']}</b> pts + <b>{q['spins']}</b> Bonus spin · har 7ve din +<b>{q['wk']}</b> spin\n\n"
        "Server khud ginta hai (ad, post aur level ke apne counter). Din me 1 baar, sirf verified user.\n"
        "Badlo: <code>/khazana 3 5 5 15 1 2</code> · Band: <code>/khazana off</code>"
    )


async def game_task_core(uid: int, k: str) -> dict:
    """Roz ke Game Tasks ka inaam — server khud aaj ke level / games ginta hai."""
    if k not in GLV_TASKS:
        return {"status": "bad"}
    name, need_n, need_g, pts = GLV_TASKS[k]
    today = datetime.now(IST).date().isoformat()
    u = await users.find_one({"_id": uid}, {"glv_d": 1, "verified": 1, "banned": 1})
    if not u or u.get("banned"):
        return {"status": "no", "error": "Account nahi mila"}
    if not u.get("verified"):
        return {"status": "no", "error": "Pehle 1-tap Verify karo"}
    d = u.get("glv_d") or {}
    if d.get("d") != today or int(d.get("n") or 0) < need_n or len(d.get("gs") or []) < need_g:
        return {"status": "notyet", "today": int(d.get("n") or 0) if d.get("d") == today else 0,
                "games": len(d.get("gs") or []) if d.get("d") == today else 0}
    r = await users.update_one({"_id": uid, "glv_d.d": today, "glv_d.cl": {"$ne": k}}, {"$push": {"glv_d.cl": k}})
    if not r.modified_count:
        return {"status": "done"}
    if pts > 0:
        await wallet_apply(uid, pts, "game_task", ref=f"glt:{uid}:{today}:{k}", note=f"🎮 {name}", earned_delta=pts)
        invalidate_user(uid)
    return {"status": "ok", "pts": pts}


@router.message(Command("checkin"))
async def cmd_checkin(m: Message, command: CommandObject):
    """Roz ke check-in points: /checkin 5 5 10 10 15 15 30  (din 1..N par itne pts) · /checkin off|on"""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").strip().lower()
    nums = re.findall(r"\d+", a)
    if a in ("on", "off"):
        CHECKIN_CFG["on"] = a == "on"
    elif nums and 1 <= len(nums) <= 14 and all(int(x) <= 5000 for x in nums):
        CHECKIN_CFG["pts"] = [int(x) for x in nums]
    if a:
        await config.replace_one({"_id": "checkin"}, {"_id": "checkin", **CHECKIN_CFG}, upsert=True)
        site_ctx.setdefault("public", {}).update(checkin_pts=CHECKIN_CFG["pts"], checkin_on=CHECKIN_CFG["on"])
    lst = ", ".join(str(v) for v in CHECKIN_CFG["pts"])
    await m.answer("🔥 <b>Daily Check-in</b>" + ("" if CHECKIN_CFG["on"] else " · ⏸ <b>BAND</b>") + f"\n\nDin 1..{len(CHECKIN_CFG['pts'])}: <b>{lst}</b> pts"
                   f" (kul {sum(CHECKIN_CFG['pts'])} pts ek chakkar me)\n\n"
                   "Badlo: <code>/checkin 5 5 10 10 15 15 30</code>\nBand / chalu: <code>/checkin off</code> · <code>/checkin on</code>")


@router.message(Command("postrate"))
async def cmd_postrate(m: Message, command: CommandObject):
    """Creator post views ka rate: /postrate 60  (= 1000 views par 60 points)."""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").strip()
    if a.isdigit() and int(a) <= 100000:
        POST_CFG["rate"] = int(a)
        await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
        site_ctx.setdefault("public", {}).update(post_rate=int(a))
    elif a.lower() in ("miles on", "miles off"):
        POST_CFG["miles"] = a.lower().endswith("on")
        await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
    elif a.lower() in ("on", "off"):
        POST_CFG["on"] = a.lower() == "on"
        await config.replace_one({"_id": "posts"}, {"_id": "posts", **POST_CFG, "v14": True}, upsert=True)
        site_ctx.setdefault("public", {}).update(post_on=bool(POST_CFG["on"]))
    await m.answer(
        "📤 <b>Creator post views</b>\n\n"
        f"1000 views = <b>{int(POST_CFG['rate'])}</b> points" + ("" if POST_CFG["on"] else " · ⏸ <b>BAND</b>") + "\n\n"
        + ("🏁 Views milestone inaam (100 views = spin…): <b>" + ("CHALU" if POST_CFG.get("miles") else "BAND") + "</b>\n\n")
        + "Badlo: <code>/postrate 60</code>\nBand / chalu: <code>/postrate off</code> · <code>/postrate on</code>\n"
          "Milestone inaam: <code>/postrate miles on</code> · <code>/postrate miles off</code>"
    )


@router.message(Command("hisaab"))
async def cmd_hisaab(m: Message, command: CommandObject):
    """Kisi user ke points ka hisaab: /hisaab 123456789 — aakhri 15 entry, refer ka haal, post views."""
    if not is_admin(m.from_user.id):
        return
    uid = _parse_uid(command.args or "")
    if not uid:
        await m.answer("Use: <code>/hisaab 123456789</code> — user ke points kahan se aaye / kahan atke")
        return
    u = await users.find_one({"_id": uid}, {"name": 1, "balance_p": 1, "earned_p": 1, "ref_by": 1, "ref_credited": 1,
                                            "entry_n": 1, "task_n": 1, "verified": 1, "banned": 1, "spins": 1})
    if not u:
        await m.answer("⚠️ Ye ID database me nahi mili.")
        return
    lines = [f"🧾 <b>Hisaab</b> — {esc(disp_name(u.get('name'), 30))} (<code>{uid}</code>)",
             f"💰 Balance: <b>{pts(u.get('balance_p', 0))}</b> · Kul kamai: {pts(u.get('earned_p', 0))} · Spin: {int(u.get('spins') or 0)}"]
    if u.get("banned"):
        lines.append("🚫 <b>BANNED</b> — isliye points nahi milte")
    if not u.get("verified"):
        lines.append("⚠️ <b>Verify nahi kiya</b> — spin / task / level ke points tab tak nahi milte")
    lines.append("\n<b>Aakhri 15 entry:</b>")
    async for d in ledger.find({"uid": uid}).sort("at", -1).limit(15):
        at = d.get("at")
        when = at.astimezone(IST).strftime("%d %b %H:%M") if at and at.tzinfo else (at.strftime("%d %b %H:%M") if at else "")
        amt = int(d.get("amount_p") or 0)
        lines.append(f"{when} · {'+' if amt > 0 else ''}{pts(amt)} · {esc(str(d.get('type')))} · {esc(str(d.get('note') or ''))[:40]}")
    st = {}
    async for d in referrals.find({"ref": uid}, {"status": 1}):
        st[d.get("status")] = st.get(d.get("status"), 0) + 1
    if st:
        lines.append("\n👥 <b>Is user ke refer:</b> " + ", ".join(f"{k}: {v}" for k, v in st.items()))
    if u.get("ref_by") and not u.get("ref_credited"):
        lines.append(f"👤 Ye khud {u.get('ref_by')} ka dost hai — refer abhi poora nahi (entry: {int(u.get('entry_n') or 0)}, task: {int(u.get('task_n') or 0)})")
    acc = 0
    async for d in posts.find({"uid": uid}, {"acc_m": 1, "views": 1, "earned": 1}):
        acc += int(d.get("acc_m") or 0)
        lines.append(f"📤 Post: {int(d.get('views') or 0)} views · {int(d.get('earned') or 0)} pts mile")
    await m.answer("\n".join(lines)[:4000])


async def drop_reamount_today(slots: int, p: int) -> str:
    """v38: amount badla aur aaj ka auto drop pehle se laga hai (abhi live nahi) — use bhi naye amount par kar do."""
    day = datetime.now(IST).date().isoformat()
    doc = await config.find_one({"_id": f"autodrop:{day}"}) or {}
    no = doc.get("drop")
    if not no:
        return ""
    d = await drops.find_one({"_id": int(no)})
    if not d or not d.get("kind_pts"):
        return ""
    if d.get("status") != "scheduled":
        return f"\n\nℹ️ Aaj ka drop #{no} live / khatam ho chuka — naya amount kal se lagega."
    codes = pts_codes(int(slots), int(p))
    await drop_codes.delete_many({"drop": int(no), "claimed_by": None})
    for c in codes:
        await drop_codes.insert_one({"drop": int(no), "code": c, "claimed_by": None})
    upd = {"total": len(codes), "pts_total": sum(code_pts(c) for c in codes), "pts": int(p)}
    await drops.update_one({"_id": int(no)}, {"$set": upd})
    d.update(upd)
    mem_set(d)
    if d.get("teaser_msg_id"):
        try:
            await bot.edit_message_text(render_teaser(d), chat_id=TASK_CHANNEL_ID, message_id=d["teaser_msg_id"], reply_markup=teaser_kb(int(no)))
        except TelegramAPIError:
            pass
    return f"\n\n✅ Aaj ka drop #{no} bhi badal diya: <b>{int(slots)} × {pts(int(p))}</b>"


def parse_slots_pts(txt: str):
    """'5 200', '5x200', '5×200', '5*200' -> (5, 200) ya None"""
    mm = re.fullmatch(r"\s*(\d{1,3})\s*[x×*\s]\s*(\d{1,6})\s*", (txt or "").replace(",", ""))
    if not mm:
        return None
    a, b = int(mm.group(1)), int(mm.group(2))
    if not (1 <= a <= DROP_MAX_CODES and 1 <= b <= 100000):
        return None
    return a, b


def autodrop_kb(c: dict):
    pre = [(5, 200), (10, 100), (3, 500), (1, 1000)]
    return kb([btn("⏸ Auto drop band karo" if c["on"] else "▶️ Auto drop chalu karo", "adx:auto:tg")],
              [btn(("✅ " if (c["slots"], c["pts"]) == x else "") + f"{x[0]}×{x[1]}", f"adx:auto:p{x[0]}x{x[1]}") for x in pre[:2]],
              [btn(("✅ " if (c["slots"], c["pts"]) == x else "") + f"{x[0]}×{x[1]}", f"adx:auto:p{x[0]}x{x[1]}") for x in pre[2:]],
              [btn("✏️ Apna amount likho (jaise 7 × 150)", "adx:auto:custom")],
              [btn("⚡ Abhi ek drop lagao (10 min me)", "adx:auto:now")],
              [btn("⬅️ Drop menu", "adm:drop"), btn("⬅️ Admin Panel", "adm:home")])


async def autodrop_text(note: str = "") -> str:
    c = await autodrop_cfg()
    return ("💰 <b>Roz ka Auto Drop (POINTS)</b>\n\n"
            f"Status: <b>{'ON ✅' if c['on'] else 'OFF ❌'}</b>\n"
            f"Time: roz <b>{c['hour']}:00</b> (teaser {int(c['lead_min']) // 60} ghante pehle)\n"
            f"Inaam: <b>{c['slots']} winners × {pts(c['pts'])}</b> = kul {rs(c['slots'] * c['pts'])} — seedha wallet me\n\n"
            "✅ Koi redeem code nahi banana. Jo pehle CLAIM kare (aaj ke kaam karke) usko points.\n"
            "Sabka goal pura na ho to drop Sunday Bada Drop me judta hai.\n\n"
            "Badlo: <code>/autodrop 5 200</code> · <code>/autodrop off</code> · <code>/autodrop hour 20</code>" + note)


@router.message(Command("autodrop"))
async def cmd_autodrop(m: Message, command: CommandObject):
    """💰 Roz ka points drop: /autodrop · /autodrop 5 200 · /autodrop on|off · /autodrop hour 20 · /autodrop now"""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").split()
    note = ""
    sp = parse_slots_pts(" ".join(a)) if a and a[0].lower() not in ("on", "off", "hour", "now") else None
    if sp:
        await config.update_one({"_id": "autodrop"}, {"$set": {"slots": sp[0], "pts": sp[1]}}, upsert=True)
        note = await drop_reamount_today(*sp)
    elif len(a) == 1 and a[0].lower() in ("on", "off"):
        await config.update_one({"_id": "autodrop"}, {"$set": {"on": a[0].lower() == "on"}}, upsert=True)
    elif len(a) == 2 and a[0].lower() == "hour" and a[1].isdigit() and int(a[1]) <= 23:
        await config.update_one({"_id": "autodrop"}, {"$set": {"hour": int(a[1])}}, upsert=True)
    elif len(a) == 1 and a[0].lower() == "now":
        note = f"\n\n▶️ Abhi drop: <b>{await autodrop_once(force=True)}</b>"
    await m.answer(await autodrop_text(note), reply_markup=autodrop_kb(await autodrop_cfg()))


@router.message(Command("goal"))
async def cmd_goal(m: Message, command: CommandObject):
    """🎯 Aaj ka goal + Sunday Bada Drop: /goal  ·  /goal 250 (target)  ·  /goal off|on  ·  /goal need 2  ·  /goal rs 10
    ·  /goal thanks 10  ·  /goal sunday 20  ·  /goal hour 20  ·  /goal release (Sunday drop abhi)"""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").split()
    upd: dict = {}
    note = ""
    if len(a) == 1 and a[0].isdigit() and 1 <= int(a[0]) <= 100000:
        upd["target"] = int(a[0])
    elif len(a) == 1 and a[0].lower() in ("on", "off"):
        upd["on"] = a[0].lower() == "on"
    elif len(a) == 2 and a[1].isdigit() and a[0].lower() in ("need", "rs", "thanks", "sunday", "pct", "hour"):
        k = {"need": "claim_need", "rs": "rs", "thanks": "thanks_pts", "sunday": "sunday_hour", "pct": "budget_pct", "hour": "drop_hour"}[a[0].lower()]
        v = int(a[1])
        lim = {"claim_need": 20, "rs": 1000, "thanks_pts": 1000, "sunday_hour": 23, "budget_pct": 100, "drop_hour": 23}[k]
        if v <= lim:
            upd[k] = v
    elif len(a) == 1 and a[0].lower() == "release":
        note = f"\n\n▶️ Sunday drop: <b>{await sunday_release_once(force=True)}</b>"
    if upd:
        await config.update_one({"_id": "goal_cfg"}, {"$set": upd}, upsert=True)
        await goal_cfg(fresh=True)
    await m.answer(await goal_admin_text(note), reply_markup=goal_admin_kb(await goal_state()))


def goal_admin_kb(g: dict):
    return kb([btn("⏸ Sabka goal band (drop roz khule)" if g["on"] else "▶️ Sabka goal chalu", "adx:goal:tg")],
              [btn("➖ 50", "adx:goal:t-50"), btn(f"🎯 {g['target']}", "adx:goal"), btn("➕ 50", "adx:goal:t50")],
              [btn("➖ 1", "adx:goal:n-1"), btn(f"📝 Kaam {g['claim_need']}", "adx:goal"), btn("➕ 1", "adx:goal:n1")],
              [btn("🎁 Sunday drop abhi chalao", "adx:goal:rel")],
              [btn("⬅️ Admin Panel", "adm:home")])


async def goal_admin_text(note: str = "") -> str:
    g, bi = await goal_state(), await budget_info()
    return (
        "🎯 <b>Aaj ka Goal + 🎁 Sunday Bada Drop</b>\n\n"
        f"Sabka goal (drop rokna): <b>{'ON ✅' if g['on'] else 'OFF ❌ — drop roz khulega'}</b>\n"
        f"Claim se pehle har user ke kaam: <b>{g['claim_need']}</b> (<code>/goal need 0</code> = shart band)\n"
        f"Roz ka drop: <b>{g['hour']}:00</b> (goal {g['hour']}:00 se agle din {g['hour']}:00 tak gina jaata hai)\n"
        f"Abhi tak: <b>{g['n']} / {g['target']}</b> kaam\n"
        f"Drop value: ₹{g['rs']} · Claim ke liye aaj ke <b>{g['claim_need']}</b> kaam zaroori\n"
        f"Sunday pot: <b>₹{g['pot_rs']}</b> ({g['pot_codes']} codes) · Sunday {g['sunday_hour']}:00\n"
        f"Giveaway tasalli inaam: {pts((await goal_cfg())['thanks_pts'])} har entry\n\n"
        f"💰 Budget (is hafte): " + (f"kamai ₹{bi['earn_rs']} → {bi['pct']}% = <b>{rs(bi['cap_p'])}</b> · kharch {rs(bi['spent_p'])}"
                                    + (" ⚠️ <b>khatam — drop Sunday ko</b>" if bi["over"] else "") if bi["earn_rs"] else "set nahi (/budget 500)")
        + "\n\n<b>Badlo:</b> <code>/goal 250</code> · <code>/goal off</code> · <code>/goal need 2</code> · <code>/goal rs 10</code>\n"
        "<code>/goal thanks 10</code> · <code>/goal hour 20</code> · <code>/goal sunday 20</code> · <code>/goal release</code>" + note
    )


@router.message(Command("budget"))
async def cmd_budget(m: Message, command: CommandObject):
    """💰 Is hafte ki kamai (₹) batao → inaam ka budget = uska 40%. Budget khatam = drop Sunday ko, winners ko points."""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").strip().replace("₹", "")
    if a.isdigit():
        await config.update_one({"_id": "budget"}, {"$set": {"earn_rs": int(a), "wk": week_key(), "at": now_utc()}}, upsert=True)
    bi = await budget_info()
    await m.answer(
        "💰 <b>Inaam ka budget (is hafte)</b>\n\n"
        + (f"Kamai: ₹{bi['earn_rs']} → budget {bi['pct']}% = <b>{rs(bi['cap_p'])}</b>\n"
           f"Ab tak gaya: <b>{rs(bi['spent_p'])}</b> (withdraw paid + khule drops)\n"
           + ("⚠️ <b>Budget khatam</b> — is hafte drop Sunday pot me jayenge, winners ko points do (₹20 likho).\n" if bi["over"] else
              f"✅ Bacha: {rs(max(0, bi['cap_p'] - bi['spent_p']))}\n")
           if bi["earn_rs"] else "Abhi set nahi.\n")
        + "\nHar hafte Monetag ki kamai daalo: <code>/budget 500</code>"
    )


async def kh_notify(uid: int, text: str) -> None:
    """v106: Khadaan ki yaad (patthar gayab hone wale / gudda bhookha) — Mini App ka button saath."""
    markup = kb([btn("⛏ " + sc("khadaan kholo"), web_app=f"{WEBSITE_URL.rstrip('/')}/?go=khadaan")])
    await bulk_limiter.wait()
    res = await deliver(uid, lambda cid: bot.send_message(cid, text, reply_markup=markup))
    if res == JUNK:
        await mark_junk(uid)


@router.message(Command("khadaan"))
async def cmd_khadaan(m: Message, command: CommandObject):
    """⛏ Khadaan: /khadaan = haal · /khadaan rate 50 (itne Sona = 1 point) · /khadaan on|off · /khadaan rocks 100 (8 ghante me)."""
    if not is_admin(m.from_user.id):
        return
    a = (command.args or "").split()
    try:
        if len(a) == 2 and a[0] == "rate" and a[1].isdigit() and 1 <= int(a[1]) <= 100000:
            await khadaan.save_cfg(rate=int(a[1]))
        elif len(a) == 2 and a[0] == "rocks" and a[1].isdigit() and 10 <= int(a[1]) <= 1000:
            await khadaan.save_cfg(rocks_8h=int(a[1]))
        elif len(a) == 2 and a[0] == "min" and a[1].isdigit() and 100 <= int(a[1]) <= 10 ** 7:
            await khadaan.save_cfg(move_min=int(a[1]))
        elif len(a) == 1 and a[0] in ("on", "off"):
            await khadaan.save_cfg(on=(a[0] == "on"))
        st = await khadaan.admin_stats()
    except Exception as e:
        logger.exception("khadaan admin")
        await m.answer(f"⚠️ Khadaan: {esc(str(e))[:200]}")
        return
    c = st["cfg"]
    await m.answer(
        "⛏ <b>Khadaan</b> — " + ("✅ chalu" if c["on"] else "⏸ band") + "\n\n"
        f"👥 Khadaan wale users: <b>{st['users']}</b> · abhi kaam par: <b>{st['working']}</b> · is hafte collect: <b>{st['week_active']}</b>\n"
        f"🪙 Abhi users ke paas Sona: <b>{st['sona_now']:,}</b> · kul nikla: <b>{st['sona_total']:,}</b>\n"
        f"💸 Wallet me gaye points: <b>{st['pts_moved']:,}</b> (≈ ₹{st['pts_moved'] / 100:,.2f})\n\n"
        f"⚙️ Rate: <b>{c['rate']} Sona = 1 point</b> · 8 ghante me <b>{c['rocks_8h']}</b> patthar · badalne ka min <b>{c['move_min']:,}</b> Sona\n\n"
        "<i>Badlo: /khadaan rate 50 · /khadaan rocks 100 · /khadaan min 5000 · /khadaan on|off</i>")


@router.message(Command("tnpoints"))
async def cmd_tnpoints(m: Message, command: CommandObject):
    """TRUST NOTHING 1/2/3 din challenge ke ASB points: /tnpoints 50 150 400  (0 = band)."""
    if not is_admin(m.from_user.id):
        return
    parts = (command.args or "").split()
    if len(parts) == 3 and all(x.isdigit() and int(x) <= 100000 for x in parts):
        TN_CFG.update(c1=int(parts[0]), c2=int(parts[1]), c3=int(parts[2]))
        await config.replace_one({"_id": "tn_cfg"}, {"_id": "tn_cfg", **TN_CFG}, upsert=True)
    await m.answer(
        "😂 <b>TRUST NOTHING — challenge inaam</b>\n\n"
        f"🔥 1 din: <b>{TN_CFG['c1']}</b> pts\n⚡ 2 din: <b>{TN_CFG['c2']}</b> pts\n👑 3 din: <b>{TN_CFG['c3']}</b> pts\n\n"
        "Server check karta hai: lagatar itne din har din kam se kam 1 level jeeta ho (account juda ho), har challenge hafte me 1 baar.\n"
        "Badlo: <code>/tnpoints 50 150 400</code> · Band: <code>/tnpoints 0 0 0</code>"
    )


APP_ADMIN_API.update(posts=aa_posts, post_do=aa_post_do, posts_cfg=aa_posts_cfg)


# ======================================================================
#  🎉 v0: UTSAV (tyohaar event) + 📰 launch posters — saara hisaab utsav.py me
# ======================================================================
def _ut_bump() -> None:
    live_state["v"] += 1


def _ut_app_base() -> str:
    return (MINIAPP_LINK or f"https://t.me/{BOT_USERNAME}/Asbrewards").split("?")[0]


async def ut_chan_post(body: str, img: str, eid: str) -> None:
    """Event shuru / kal se / aakhri din — main channel par photo + Mini App button."""
    mk = kb([btn("🎉 Event kholo", url=f"{_ut_app_base()}?startapp=ev")])
    src = img if img.startswith("http") else WEBSITE_URL.rstrip("/") + img
    try:
        await bot.send_photo(TASK_CHANNEL_ID, src, caption=body[:1000], reply_markup=mk)
        return
    except TelegramAPIError as e:
        logger.warning("utsav channel photo (%s) — text bhej raha hu", e)
    try:
        await bot.send_message(TASK_CHANNEL_ID, body[:3500], reply_markup=mk)
    except TelegramAPIError:
        logger.warning("utsav channel post failed")


async def ut_media_kind(url: str) -> str:
    """Bot /link wala /m/<id> — photo, video ya text page?"""
    m = re.search(r"/m/([A-Za-z0-9]{4,16})/?$", str(url or ""))
    if not m or media_col is None:
        return ""
    d = await media_col.find_one({"_id": m.group(1)}, {"kind": 1})
    return str((d or {}).get("kind") or "")


APP_ADMIN_API.update(ut_list=utsav.a_list, ut_save=utsav.a_save, ut_act=utsav.a_act, ut_po_save=utsav.a_po_save, ut_po_act=utsav.a_po_act)


async def aa_kd_get(by: dict, b: dict) -> dict:
    """v0: Admin → ⛏ Khadaan — setting + haal."""
    try:
        st = await khadaan.admin_stats()
        st.pop("cfg", None)
    except Exception:
        logger.exception("kd stats")
        st = {}
    return {"ok": True, "cfg": khadaan.admin_cfg(), "st": st}


async def aa_kd_set(by: dict, b: dict) -> dict:
    return await khadaan.admin_set(b if isinstance(b, dict) else {})


APP_ADMIN_API.update(kd_get=aa_kd_get, kd_set=aa_kd_set)


# ======================================================================
#  MAIN
# ======================================================================
# ---- v50.1: 📦 MongoDB (free 512 MB) bharne se pehle PURANA log data Telegram log channel me .jsonl.gz file bana kar.
# Sirf itihaas wala data (bonus spin log, post view record, purane drop claim, 180 din purani ledger lines). Balance, user,
# withdraw, referral, pending kuch bhi KABHI nahi hatta. Ledger ka jod (ledger_sum) wahi rahe isliye har user ki ek "archived" line.
DBARCH_AT_MB = _env_int("DB_ARCHIVE_AT_MB", 400)
DBARCH_RULES = (            # (collection, date field, kitne din se purana, extra filter)
    ("spin_log", "at", 90, {"p": {"$lt": 4000}}),
    ("post_views", "at", 90, {}),
    ("drop_claims", "at", 120, {}),
    ("ledger", "at", 180, {"type": {"$ne": "archived"}}),
)
DBARCH_STATE: dict = {"last": None, "err": "", "mb": -1.0, "at": None}


async def db_size_mb() -> float:
    st = await mongo[DB_NAME].command({"dbStats": 1})
    return (float(st.get("dataSize", 0)) + float(st.get("indexSize", 0))) / 1048576


async def db_archive_once(force: bool = False) -> dict:
    import gzip
    from bson import json_util
    out = {"files": 0, "docs": 0}
    try:
        mb = await db_size_mb()
        DBARCH_STATE.update(mb=mb, at=now_utc())
        if mb < DBARCH_AT_MB and not force:
            return out
        raw = mongo[DB_NAME]
        for col_name, fld, days, extra in DBARCH_RULES:
            cut = now_utc() - timedelta(days=days)
            for _round in range(5):
                q = {fld: {"$lt": cut}, **extra}
                docs = [d async for d in raw[col_name].find(q).sort(fld, 1).limit(20000)]
                if not docs:
                    break
                aid = secrets.token_hex(4)
                body = "\n".join(json_util.dumps(d) for d in docs).encode()
                gz = gzip.compress(body, 9)
                name = f"asb-{col_name}-{now_utc():%Y%m%d}-{aid}.jsonl.gz"
                cap = (f"📦 DB archive · {col_name}\n{len(docs)} purani lines ({days} din se purani)\nDB tha: {mb:.0f} MB\nCode: {aid}")
                msg = await bot.send_document(LOG_CHANNEL_ID, BufferedInputFile(gz, filename=name), caption=cap)   # pehle Telegram — fail = kuch delete nahi
                if col_name == "ledger":            # har user ka jod wahi rahe
                    sums: dict = {}
                    for d in docs:
                        sums[d.get("uid")] = sums.get(d.get("uid"), 0) + int(d.get("amount_p") or 0)
                    rows = [{"_id": f"arch:{aid}:{u}", "uid": u, "amount_p": v, "type": "archived", "ref": aid,
                             "note": f"{len(docs)} purani lines Telegram archive {aid}", "by": 0, "at": cut, "balance_after": None}
                            for u, v in sums.items() if u is not None]
                    if rows:
                        await raw["ledger"].insert_many(rows, ordered=False)
                ids = [d["_id"] for d in docs]
                for i in range(0, len(ids), 1000):
                    await raw[col_name].delete_many({"_id": {"$in": ids[i:i + 1000]}})
                await raw["db_archives"].insert_one({"_id": aid, "at": now_utc(), "col": col_name, "n": len(docs), "name": name,
                                                     "file_id": msg.document.file_id if msg.document else "", "msg_id": msg.message_id, "before": cut})
                out["files"] += 1
                out["docs"] += len(docs)
                DBARCH_STATE["last"] = {"at": now_utc(), "col": col_name, "n": len(docs), "id": aid}
                if await db_size_mb() < DBARCH_AT_MB - 30 and not force:
                    break
        DBARCH_STATE["mb"] = await db_size_mb()
        if DBARCH_STATE["mb"] >= DBARCH_AT_MB:
            spawn(alert_admin("dbfull", f"🗄 <b>Database {DBARCH_STATE['mb']:.0f} MB</b> (free limit 512 MB) — purana data Telegram me bhej diya, "
                                        "phir bhi bhara hai. /dbsize dekho.", cooldown=86400))
    except Exception as e:
        DBARCH_STATE["err"] = f"{type(e).__name__}: {str(e)[:160]}"
        logger.exception("db archive")
    return out


# ───────── v73 🛟 RELIABLE: hafte me 1 baar poora backup (free, bot khud) — har zaroori collection .jsonl.gz ban ke Telegram me ─────────
BACKUP_CHAT_ID = int(os.getenv("BACKUP_CHAT_ID", "0") or 0)       # 0 = LOG_CHANNEL_ID (Asad ka private log channel)
BACKUP_COLS = ("users", "ledger", "withdrawals", "referrals", "entries", "drop_claims", "drops", "winners", "app_accounts",
               "config", "rewards", "wd_unlocks", "squads", "posts", "spin_grants", "ref_notes", "drop_codes", "sponsors")
BACKUP_STATE: dict = {"last": None, "err": "", "files": 0, "docs": 0}


async def db_backup_once(force: bool = False) -> dict:
    """Pehle Telegram par file — DB me kuch delete/badalta nahi. 45 MB se badi file hisson me jaati hai."""
    import gzip, io
    from bson import json_util
    out = {"files": 0, "docs": 0}
    raw = mongo[DB_NAME]
    try:
        st = await raw["config"].find_one({"_id": "backup_state"}) or {}
        at = st.get("at")
        if at is not None and at.tzinfo is None:
            at = at.replace(tzinfo=timezone.utc)
        if not force and at and now_utc() - at < timedelta(days=6, hours=12):
            BACKUP_STATE["last"] = at
            return out
        chat = BACKUP_CHAT_ID or LOG_CHANNEL_ID
        day = f"{now_utc():%Y%m%d}"
        for col_name in BACKUP_COLS:
            part, n, buf = 1, 0, io.BytesIO()
            gz = gzip.GzipFile(fileobj=buf, mode="wb", compresslevel=6)

            async def flush(last: bool):
                nonlocal part, n, buf, gz
                gz.close()
                data = buf.getvalue()
                if n or last:
                    name = f"backup-{col_name}-{day}" + (f"-p{part}" if part > 1 or not last else "") + ".jsonl.gz"
                    await bot.send_document(chat, BufferedInputFile(data, filename=name),
                                            caption=f"🛟 Backup · {col_name} · {n} line · {len(data) / 1048576:.1f} MB")
                    out["files"] += 1
                    await asyncio.sleep(1.2)
                part += 1
                n, buf = 0, io.BytesIO()
                gz = gzip.GzipFile(fileobj=buf, mode="wb", compresslevel=6)

            async for d in raw[col_name].find({}):
                gz.write(json_util.dumps(d).encode() + b"\n")
                n += 1
                out["docs"] += 1
                if n % 2000 == 0 and buf.tell() > 44 * 1048576:
                    await flush(False)
            await flush(True)
        await raw["config"].update_one({"_id": "backup_state"}, {"$set": {"at": now_utc(), "files": out["files"], "docs": out["docs"]}}, upsert=True)
        BACKUP_STATE.update(last=now_utc(), files=out["files"], docs=out["docs"], err="")
    except Exception as e:
        BACKUP_STATE["err"] = f"{type(e).__name__}: {str(e)[:160]}"
        logger.exception("db backup")
        spawn(alert_admin("backup", "🛟 <b>Backup fail</b>: " + html.escape(BACKUP_STATE["err"]), cooldown=86400))
    return out


async def db_backup_loop() -> None:
    await asyncio.sleep(900)
    while True:
        ist = now_utc() + timedelta(hours=5, minutes=30)          # Itwaar (Sunday) raat 3-5 baje IST — kam log
        if (ist.weekday() == 6 and 3 <= ist.hour < 5) or BACKUP_STATE["last"] is None:
            await db_backup_once()
        await asyncio.sleep(1800)


@router.message(Command("backup"))
async def cmd_backup(m: Message, command: CommandObject):
    """v73 🛟 /backup = haal · /backup run = abhi poora backup Telegram me (apne aap: hafte me 1 baar)."""
    if not is_admin(m.from_user.id):
        return
    if (command.args or "").strip().lower() == "run":
        await m.answer("⏳ Poora backup bana raha hoon…")
        r = await db_backup_once(force=True)
        await m.answer(f"✅ Backup: {r['files']} file, {r['docs']} line." + (f"\n⚠️ {html.escape(BACKUP_STATE['err'])}" if BACKUP_STATE["err"] else ""))
        return
    st = await mongo[DB_NAME]["config"].find_one({"_id": "backup_state"}) or {}
    await m.answer(f"🛟 <b>Hafte ka backup</b> (har Itwaar raat 3-5 baje IST, bot khud)\nAakhri: {st.get('at') or '—'}\nFiles: {st.get('files', 0)} · Lines: {st.get('docs', 0)}\n"
                   f"Kahan: {'BACKUP_CHAT_ID' if BACKUP_CHAT_ID else 'log channel'}\n" + (f"⚠️ {html.escape(BACKUP_STATE['err'])}\n" if BACKUP_STATE["err"] else "") + "Abhi: /backup run")


@router.message(Command("perf"))
async def cmd_perf(m: Message):
    """v73 📈 API ki speed (p50 / p95 / p99) — pichhle ~2000 request."""
    if not is_admin(m.from_user.id):
        return
    await m.answer(site_app.perf_report())


async def db_archive_loop() -> None:
    await asyncio.sleep(300)
    while True:
        await db_archive_once()
        await asyncio.sleep(6 * 3600)


async def main() -> None:
    global bot
    if not BOT_TOKEN or not MONGO_URI:
        raise SystemExit("❌ BOT_TOKEN aur MONGO_URI environment variables set karna zaroori hai.")

    site_ctx["actions"] = {
        "claim": claim_drop_core, "daily": daily_core, "remind": remind_core,
        "redeem": redeem_reward_core, "settings": settings_core,
        "invite": invite_core, "withdraw": withdraw_core, "wdunlock": wd_unlock_core,
        "spin": spin_core, "adopen": ad_open_core, "addone": ad_done_core, "wdcheck": wdcheck_core,
        "mis_share": mis_share_core, "mis_claim": mis_claim_core,
        "entercode": entry_web_core, "buyticket": buy_ticket_core, "lvclaim": level_core, "weekly": weekly_core,
        "gameping": game_ping_core,
        "gamerclaim": gamer_claim_core,
        "hearts": hearts_core, "why": why_core,
        # v12: creator posts + TRUST NOTHING score
        "post_me": post_me_core, "post_save": post_save_core, "post_del": post_del_core, "post_feed": post_feed_core,
        "post_get": post_get_core, "post_view": post_view_core, "post_report": post_report_core, "post_click": post_click_core,
        "tn_score": tn_score_core, "tn_claim": tn_claim_core, "post_mile": post_mile_core,
        "sl2x_start": sl2x_start_core, "sl2x_claim": sl2x_claim_core,
        "agtask": ag_task_core, "agrew": ag_reward_core, "agping": ag_ping_core,   # v90: AdsGram
        "game_lv": game_lv_core, "game_task": game_task_core, "quest": quest_core, "view_open": view_open_core, "view_mark": view_mark_core, "view_reward": view_reward_core, "cards_sync": cards_sync_core,
    }
    site_ctx["public"].update(post_rate=int(POST_CFG["rate"]), post_on=bool(POST_CFG["on"]), post_max_vid=int(POST_CFG["max_vid"]),
                              games_app=GAMES_APP_URL, glv_step=GLV_CFG["step"], glv_bonus=GLV_CFG["bonus"],
                              glv_day_cap=GLV_CFG["day_cap"], glv_tiers=[[a, b] for a, b in GLV_TIERS],
                              glv_tasks=[[k, v[0], v[1], v[2], v[3]] for k, v in GLV_TASKS.items()])
    site_ctx["hooks"]["boost"] = boost_info
    site_ctx["hooks"]["notify_admin"] = site_notify_admin
    site_ctx["hooks"]["sl2x_arrive"] = sl2x_arrive_core
    site_ctx["admin_api"] = APP_ADMIN_API
    site_ctx["hooks"]["credit"] = site_credit
    site_ctx["hooks"]["goal_bump"] = goal_bump
    site_ctx["hooks"]["offer_postback"] = offer_postback
    site_ctx["hooks"]["postback_key"] = postback_key
    site_ctx["actions"].update(vid_me=video_me_core, vid_submit=video_submit_core, vid_claim=video_claim_core, squad=squad_core,
                               avatar=avatar_core)
    site_ctx["actions"].update(      # v106: ⛏ Khadaan
        kh_state=khadaan.state_cached, kh_start=khadaan.start, kh_feed=khadaan.feed, kh_ad=khadaan.ad_start, kh_collect=khadaan.collect, kh_mode=khadaan.mode, kh_hand=khadaan.hand,
        kh_move=khadaan.move, kh_gstart=khadaan.game_start, kh_gend=khadaan.game_end, kh_top=khadaan.top)
    site_ctx["hooks"]["kh_mini"] = khadaan.mini
    site_ctx["actions"].update(      # v0: 🎉 Utsav
        ut_me=utsav.u_me, ut_claim=utsav.u_claim, ut_adstart=utsav.u_adstart, ut_hunt=utsav.u_hunt, ut_code=utsav.u_code, ut_top=utsav.u_top)
    site_ctx["hooks"].update(utsav_pub=utsav.pub_for, utsav_page=utsav.page_info_db, utsav_pstat=utsav.pstat)
    site_ctx["chgoal"] = CHGOAL
    site_ctx["hooks"]["recent_paid"] = recent_paid
    site_ctx["hooks"]["seen"] = site_seen
    site_ctx["public"].update(
        wd_min_refs=WD_MIN_ACTIVE_REFS, lock_hours=LOCK_HOURS, max_wrong=MAX_WRONG_ATTEMPTS,
        shop_spins=SHOP_SPINS_PER_TICKET, shop_max=SHOP_MAX_PER_DAY, weekly_days=WEEKLY_DAYS, weekly_spins=WEEKLY_SPINS,
        avatar_pts=AVATAR_PTS, post_view_pts=max(0, POST_VIEW_PTS), post_view_day=max(0, POST_VIEW_DAY),
    )
    site_ctx["hooks"]["paid_stats"] = paid_stats
    site_ctx["hooks"]["welcome"] = ensure_welcome
    site_ctx["hooks"]["register"] = site_register
    site_ctx["hooks"]["new_user_log"] = queue_new_user_raw
    site_ctx["hooks"]["verify_done"] = site_verify_done
    site_ctx["hooks"]["spin_cfg"] = SPIN_CFG
    site_ctx["hooks"]["daily_spin"] = daily_free_spin
    site_ctx["hooks"]["grant_spins"] = grant_spins
    site_ctx["hooks"]["media_chat"] = lambda: MEDIA_CHAT_ID or video_chat()
    site_ctx["hooks"]["proof_chat"] = lambda: PROOF_REVIEW_CHAT_ID or LOG_CHANNEL_ID
    site_ctx["hooks"]["media_save"] = media_from_upload
    site_ctx["hooks"]["games_dl"] = lambda: (GAMES_APP_URL or (WEBSITE_URL.rstrip("/") + "/ASB-Games.apk")).strip()   # v15.2: /dlink wala purana link (Mini App par wapas le jata tha) games ke liye nahi   # v12.2: /dlink se badlo · v14.4: warna server ka APK
    site_ctx["mtproto"] = {"api_id": API_ID, "api_hash": API_HASH} if API_ID and API_HASH else None
    site_ctx["hooks"]["wd_info"] = wd_info
    site_ctx["hooks"]["ref_check"] = maybe_credit_referral
    site_ctx["hooks"]["ref_joined"] = notify_ref_joined
    site_ctx["hooks"]["phone_dup"] = on_phone_dup
    site_ctx["public"].update(wd_unlock_fee=WD_UNLOCK_FEE_RS, wd_unlock_upi=WD_UNLOCK_UPI)       # v44: ek phone par doosra account

    # Mini App + health server pehle start (Koyeb health check pass ho)
    runner = await site_app.start_server(site_ctx, PORT)

    bot = Bot(
        BOT_TOKEN,
        default=DefaultBotProperties(parse_mode=ParseMode.HTML, link_preview_is_disabled=True),
    )
    dp = Dispatcher()
    dp.include_router(vrouter)      # video program (pehle, taaki catch-all se pehle chale)
    dp.include_router(router)
    bot.session.middleware(NoSpinWords())     # v15: "spin" -> "Bonus" (gambling jaisa na lage)
    bot.session.middleware(AppUserInbox())    # app-only users ke DM -> inbox
    bot.session.middleware(SilentBot())       # v11: Mini App-only — user ko bot se message nahi
    bot.session.middleware(RewardEffects())   # v83: inam / paise wale DM par Telegram ka 🎉 animation
    bot.session.middleware(PacedRequests())   # global pacing + FloodWait retry
    dp.update.outer_middleware(LoadGuard())   # concurrency cap + spam throttle + load shedding
    dp.errors.register(on_handler_error)      # v8.5: koi button/command toote to user ko jawab + admin ko saaf wajah

    # DB init aur Telegram calls ek saath (pehle line se chalte the = der se start)
    me, _ = await asyncio.gather(bot.get_me(), bot.delete_webhook(drop_pending_updates=False))
    # v104 (Asad: "bot start bhi nahi ho raha"): DB band ho aur usi waqt naya deploy aaye to pehle bot ~2.5 min chup rehta tha aur phir
    # crash ho kar dobara shuru — koi jawab nahi. Ab: jaldi 3 try, na mile to har message par "thoda busy" jawab + /start note, DB aate hi normal.
    try:
        await init_db(tries=3)
    except Exception as e:
        if not is_db_conn_error(e):
            raise
        await _busy_until_db(bot)
    logger.info("Bot started: @%s", me.username)
    try:      # v110: 🎁 Free Recharge giveaway — form sirf log channel me, DB me chhota record (45 din baad apne aap saaf)
        freerecharge.init(_RDB(mongo[DB_NAME])["fr_reg"], config, _RDB(mongo[DB_NAME])["khadaan"], fr_log, BOT_TOKEN,
                          {"on": fr_sl_on, "make": fr_sl_make, "views": fr_sl_views, "share": fr_share_make}, ledger=ledger, entries=entries)
        freerecharge.set_hooks(win_dm=fr_win_dm, msg_log=fr_msg_log)      # v0: /win par winner ko DM, message par hatao button
        spawn(freerecharge.ensure_indexes())
    except Exception:
        logger.exception("freerecharge init")
    try:      # v106: ⛏ Khadaan
        await khadaan.init(_RDB(mongo[DB_NAME]), users, referrals, entries, config, wallet_apply, site_invalidate, kh_notify, APP_UID_BASE)
        spawn(khadaan.remind_loop())
    except Exception:
        logger.exception("khadaan init")
    try:      # v0: 🎉 Utsav (tyohaar event) + 📰 posters
        await utsav.init(_RDB(mongo[DB_NAME]), users, config, wallet_apply, inbox_add, notify_admin, _ut_bump, app_push, ut_chan_post,
                         site=WEBSITE_URL, secret=hashlib.sha256(("utsav|" + BOT_TOKEN).encode()).digest(), app_uid_base=APP_UID_BASE,
                         media_kind=ut_media_kind)
        spawn(utsav.loop())
    except Exception:
        logger.exception("utsav init")
    spawn(junkdb.init(config, MONGO_URI, JUNK_TTL, JUNK_IDX))      # v85: 🗑 kachra DB peeche se (na mile to sab main DB par)
    if not LIC_OK:
        if (me.username or "").lower() == bytes.fromhex("61736266726565636f646573626f74").decode() or site_app.own_deploy():
            spawn(alert_admin("license", "⚠️ <b>Copyright notice / Ref line badli hui hai</b>\nBot normal chal raha hai (ye aapka hi bot hai), par files ke upar wali lines wapas theek karwa lo."))
        else:                                   # v55: copy wala bot — chalta hai, par har user ko asli ASB par bhejta hai
            await _copy_bot_loop(bot)
            return
    await asyncio.gather(ledger_opening_once(), resume_drops())
    spawn(monitor_loop())
    spawn(errwatch_loop())
    spawn(wdpool_loop())       # v90: khazana bhara to line wale ko message
    spawn(rewards_watch_loop())
    spawn(streak_remind_loop())
    spawn(nudge_loop())
    spawn(bc_sched_loop())
    spawn(giveaway_watch_loop())
    spawn(withdraw_watch_loop())
    spawn(weekly_lb_loop())
    spawn(referral_watch_loop())
    spawn(comm_backfill_once())         # v44: har dost se ab tak ki commission (purani) — ek hi baar
    spawn(unvoid_once())                # v44.1: commission sirf same-phone wale dost se band
    spawn(sunday_watch_loop())          # v34: Sunday Bada Drop
    spawn(autodrop_loop())              # v35: roz ka points drop (code nahi)
    spawn(inactive_loop())
    spawn(retention_loop())
    spawn(chgoal_loop())
    spawn(rm_words_load())
    spawn(autopost_loop())
    spawn(newuser_log_loop())
    spawn(db_archive_loop())
    spawn(db_backup_loop())             # v73: roz ka poora backup            # v50.1: DB bharne se pehle purana data Telegram me
    spawn(domain_watch_loop())          # v55: domain band -> Koyeb address + expiry se pehle khabar
    spawn(alert_admin("startup", "🔄 <b>Bot start/restart hua</b> ✅\nAgar ye baar-baar aaye to Koyeb logs check karein.", cooldown=120))

    async def _startup_extras() -> None:   # polling ko rokte nahi — background me
        try:  # chat ke menu button se website (Mini App) khulegi
            await bot.set_chat_menu_button(
                menu_button=MenuButtonWebApp(text="📱 App", web_app=WebAppInfo(url=WEBSITE_URL))
            )
        except TelegramAPIError as e:
            logger.warning("Menu button set nahi hua: %s", e)
        try:  # /commands list, description, about — apne aap
            r = await setup_bot_profile()
            logger.info("Bot profile: %s", r)
        except Exception as e:  # noqa: BLE001 — profile na lage to bhi bot chalta rahe
            logger.warning("Bot profile set nahi hua: %s", e)
        try:  # log channel access check
            await bot.get_chat(LOG_CHANNEL_ID)
        except TelegramAPIError as e:
            logger.warning("Log channel access nahi hai — bot ko channel me admin banayein: %s", e)

    spawn(_startup_extras())

    try:
        await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())
    finally:
        await runner.cleanup()
        await bot.session.close()
        await mongo.close()


LIC_OK = True

# ---------------------------------------------------------------- v55: 🌐 domain band ho jaaye (renew bhool gaye) -> apne aap Koyeb ka address
WEBSITE_URL0 = WEBSITE_URL
VIEW_API0 = os.getenv("VIEW_API_URL", "").strip().rstrip("/")
DOM_FB = {"main": "", "up": "", "fails": {"main": 0, "up": 0}, "oks": {"main": 0, "up": 0}}


def _koyeb_main() -> str:
    kd = os.getenv("KOYEB_PUBLIC_DOMAIN", "").strip()
    return ("https://" + kd) if re.fullmatch(r"[A-Za-z0-9.-]+", kd) else site_app._REAL_SITE_FB


def _koyeb_up() -> str:
    u = os.getenv("VIEW_API_FALLBACK", "").strip().rstrip("/")
    return u if re.fullmatch(r"https://[A-Za-z0-9.-]+", u) else site_app._REAL_UP_FB


async def _who(base: str, kind: str, key: str = "") -> bool:
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as cs:
            async with cs.get(base + "/api/whoami", headers={"Cache-Control": "no-cache"}) as r:
                if r.status != 200:
                    return False
                j = await r.json(content_type=None)
        return isinstance(j, dict) and j.get("asb") == kind and (not key or j.get("k") == key)
    except Exception:
        return False


async def _dom_apply() -> None:
    global WEBSITE_URL
    WEBSITE_URL = DOM_FB["main"] or WEBSITE_URL0
    pub = site_ctx.setdefault("public", {})
    pub["app_url"] = WEBSITE_URL
    fb = {k: DOM_FB[k] for k in ("main", "up") if DOM_FB[k]}
    if fb:
        pub["dom_fb"] = fb
    else:
        pub.pop("dom_fb", None)
    site_ctx["view_api_fb"] = DOM_FB["up"]
    try:
        await bot.set_chat_menu_button(menu_button=MenuButtonWebApp(text="📱 App", web_app=WebAppInfo(url=WEBSITE_URL)))
    except Exception as e:
        logger.warning("menu button (domain) : %s", e)


async def _dom_check(which: str, cur: str, fb: str, kind: str, key: str = "") -> None:
    if not cur or not fb or cur.rstrip("/") == fb.rstrip("/"):
        return
    ok = await _who(cur, kind, key)
    f, o = DOM_FB["fails"], DOM_FB["oks"]
    if ok:
        f[which], o[which] = 0, o[which] + 1
        if DOM_FB[which] and o[which] >= 2:
            DOM_FB[which] = ""
            await _dom_apply()
            await alert_admin("domain_back:" + which, f"✅ <b>Domain wapas chalu</b>\n{esc(cur)} phir se khul raha hai — bot / app ab wapas domain wale link deta hai.", cooldown=600)
        return
    o[which], f[which] = 0, f[which] + 1
    if f[which] >= 3 and not DOM_FB[which] and await _who(fb, kind, key):
        DOM_FB[which] = fb
        await _dom_apply()
        await alert_admin("domain_down:" + which, f"🚨 <b>Domain nahi khul raha</b>\n{esc(cur)} 30 min se band hai. Bot, Mini App button aur naye link ab Koyeb wale address par: {esc(fb)}\n"
                          "Domain renew / DNS theek karo. Purane share kiye domain wale link domain chalu hone par hi khulenge.", cooldown=3600)


async def _dom_expiry() -> None:
    host = re.sub(r"^https?://", "", WEBSITE_URL0).split("/")[0].split(":")[0].lower()
    if not host or host.endswith((".koyeb.app", ".mistral.run")) or host.count(".") < 1:
        return
    reg = ".".join(host.split(".")[-2:])
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as cs:
            async with cs.get("https://rdap.org/domain/" + reg, headers={"Accept": "application/rdap+json"}) as r:
                if r.status != 200:
                    return
                j = await r.json(content_type=None)
        exp = next((e.get("eventDate") for e in (j.get("events") or []) if e.get("eventAction") == "expiration"), None)
        if not exp:
            return
        days = int((datetime.fromisoformat(str(exp).replace("Z", "+00:00")) - datetime.now(timezone.utc)).total_seconds() // 86400)
        if days <= 30:
            await alert_admin("domain_exp", f"⏰ <b>Domain {esc(reg)} {max(days, 0)} din me khatam</b>\nRegistrar par jaakar renew kar lo. "
                              "Renew nahi hua to bot aur Mini App apne aap Koyeb wale address par chale jaayenge, par purane share kiye link band ho jaayenge.",
                              cooldown=20 * 3600)
    except Exception as e:
        logger.info("domain expiry check: %s", e)


async def domain_watch_loop() -> None:
    await asyncio.sleep(120)
    key = hashlib.sha256(("asb-who|" + BOT_TOKEN).encode()).hexdigest()[:16]
    last_exp = 0.0
    while True:
        try:
            await _dom_check("main", WEBSITE_URL0, _koyeb_main(), "rewards", key)
            await _dom_check("up", VIEW_API0, _koyeb_up(), "links")
            if time.time() - last_exp > 86400:
                last_exp = time.time()
                await _dom_expiry()
        except Exception:
            logger.exception("domain_watch")
        await asyncio.sleep(600)


async def _busy_until_db(b: Bot) -> None:
    """v104: start par DB nahi mila — bot chup na rahe. Har message par 'thoda busy' + Mini App button, /start note (DB aate hi replay)."""
    logger.warning("Start par MongoDB nahi mila — jab tak nahi milta, har message par 'busy' jawab")
    DB_HEALTH.update(down=True, since=time.time())
    base = WEBSITE_URL.rstrip("/")
    d2 = Dispatcher()

    @d2.message()
    async def _m(m: Message):
        try:
            _ALLOW_CID.set(m.chat.id)
            txt = (m.text or "").strip()
            if txt.split(" ", 1)[0].split("@", 1)[0].lower() == "/start" and m.from_user is not None:
                if len(_PENDING_START) > 3000:
                    _PENDING_START.clear()
                _PENDING_START[m.from_user.id] = (time.time(), m.from_user, txt.split(" ", 1)[1].strip() if " " in txt else "")
            await m.answer("👋 <b>Salaam!</b>\n\n⏳ Server abhi thoda busy hai, isliye poora menu nahi khula. "
                           "Aapka /start note ho gaya hai — thodi der me sab normal ho jayega.\n\n👇 Tab tak App yahan se kholo",
                           reply_markup=kb([btn("🚀 Mini App kholo", web_app=WEBSITE_URL)], [btn("🌐 Website kholo", url=f"{base}/")]))
        except Exception:
            pass

    @d2.callback_query()
    async def _c(c: CallbackQuery):
        try:
            await c.answer("⏳ Server abhi thoda busy hai — 1 minute baad dobara try karo 🙏", show_alert=True)
        except Exception:
            pass

    task = asyncio.create_task(d2.start_polling(b, handle_signals=False, close_bot_session=False))
    n = 0
    try:
        while True:
            await asyncio.sleep(15)
            n += 1
            try:
                await init_db(tries=1)
                logger.info("MongoDB mil gaya — bot normal shuru")
                break
            except Exception as e:
                if not is_db_conn_error(e):
                    raise
                DB_HEALTH["last_err"] = f"{type(e).__name__}: {str(e)[:160]}"
                if n == 12 and not DB_HEALTH.get("alerted"):       # ~3 min — ek hi alert (monitor abhi chalu nahi)
                    spawn(_db_down_alert(DB_HEALTH["last_err"]))
    finally:
        try:
            await d2.stop_polling()
        except Exception:
            pass
        try:
            await asyncio.wait_for(task, 25)
        except Exception:
            task.cancel()


async def _copy_bot_loop(b: Bot) -> None:
    """v55: notice badal kar chalaya gaya bot — har message / button par sirf asli ASB Rewards ka rasta."""
    real_bot, real_site = site_app._REAL_BOT, site_app._REAL_SITE
    kbd = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="🚀 Asli ASB Rewards bot", url=real_bot)],
                                                [InlineKeyboardButton(text="🌐 ASB Rewards website", url=real_site)]])
    txt = "✅ Asli <b>ASB Rewards</b> yahan hai. Points, drops aur kamai sirf asli bot me milti hai 👇"
    d2 = Dispatcher()

    @d2.message()
    async def _any(m: Message):
        try:
            await m.answer(txt, reply_markup=kbd)
        except Exception:
            pass

    @d2.callback_query()
    async def _cb(c: CallbackQuery):
        try:
            await c.answer("Asli ASB Rewards bot kholo", show_alert=False)
            if c.message:
                await c.message.answer(txt, reply_markup=kbd)
        except Exception:
            pass
    try:
        await b.set_chat_menu_button(menu_button=MenuButtonWebApp(text="ASB Rewards", web_app=WebAppInfo(url=real_site)))
    except Exception:
        pass
    await d2.start_polling(b)


def _rt_env_ok() -> bool:
    """Runtime files ki jaanch (v48.3) — sab zaroori files sahi jagah par aur poori hain ya nahi."""
    base = os.path.dirname(os.path.abspath(__file__))
    want = "16d0a0202233faf578b8268b5f63a4675fe387f4fcff2c8a89d98ff78ca013db"
    parts, miss = [], []
    for fn in ("bot.py", "site_app.py", "ai_help.py", "khadaan.py", os.path.join("static", "index.html")):
        try:
            with open(os.path.join(base, fn), encoding="utf-8", errors="ignore") as fh:
                head = fh.read(1500)
        except OSError:
            miss.append(fn)
            continue
        if "Copyright by - @asbhaibsr" not in head:
            miss.append(fn)
            continue
        mm = re.search(r"Ref: 0x([0-9a-f]{2,16})", head)
        if mm:
            try:
                parts.append(bytes.fromhex(mm.group(1)).decode())
            except ValueError:
                pass
    if not miss and hashlib.sha256("".join(parts).encode()).hexdigest() == want:
        return True
    code = os.getenv("ASB_LICENSE_CODE", "").strip()
    if code and hashlib.sha256(code.encode()).hexdigest() == want:
        logger.warning("Copyright notice badla gaya hai, par license code sahi hai — bot chal raha hai.")
        return True
    msg = ("⛔ Is code se copyright notice hataya / badla gaya hai%s. Ye code @asbhaibsr ka hai (All rights reserved). "
           "Iska bot / site chalega, par har user asli ASB Rewards par bheja jaayega — https://t.me/asbhaibsr" % (f" ({', '.join(miss)})" if miss else ""))
    print(msg, file=sys.stderr)
    logger.critical(msg)
    return False


def _run() -> None:
    """uvloop (Linux) ho to use — event loop ~2x tez. Na mile to normal asyncio."""
    global LIC_OK
    LIC_OK = _rt_env_ok()
    if os.getenv("USE_UVLOOP", "1") != "0":
        try:
            import uvloop  # type: ignore
        except ImportError:
            uvloop = None
        if uvloop is not None:
            if sys.version_info >= (3, 12):
                asyncio.run(main(), loop_factory=uvloop.new_event_loop)
            else:
                uvloop.install()
                asyncio.run(main())
            return
    asyncio.run(main())


if __name__ == "__main__":
    _run()
