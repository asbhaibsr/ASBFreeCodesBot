# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""🎬 ASB 3D reel: Mini App / website ke kisi bhi feature ki 3D video (1080x1920, ~20 sec) → seedha admin ke Telegram par.

Data (bot bhejta hai, ya: python3 make3d.py '{"feature":"redeem"}'):
  {"feature": "redeem" | "entry" | ... | "app" | "custom", "prompt": "apni baat (Hinglish)", "chat": 123}
- feature = app ke asli screenshots (tools/reel/capture.py) ek 3D phone me + sikke / gift / wheel / icon + JOIN.
- custom / prompt: AI (GitHub Models — koi key nahi; ya GEMINI_API_KEY) prompt se poori script likhta hai; na chale to prompt ke shabd dekh kar
  sabse milta feature chunte hain aur upar tumhari line likhte hain.
Recording: open-3d-skills ka record.py (MIT) — virtual clock, har frame exact, isliye video kabhi atakti nahi.
"""
import json, os, re, sys, subprocess, shutil, socket, time, urllib.request, html
from pathlib import Path

D = Path(__file__).resolve().parent
REEL = D.parent / "reel"
STUDIO = D / "studio"
RUN = STUDIO / "run"
sys.path.insert(0, str(REEL))
from make_feature import FEATURES, REAL, KW  # noqa: E402
from make_day import tg_send  # noqa: E402

BIG = {"redeem": ["POINTS", "= ₹ PAISA"], "entry": ["GIVEAWAY", "ENTRY"], "refer": ["DOST BULAO", "POINTS PAO"], "spin": ["BONUS", "WHEEL"],
       "daily": ["DAILY", "BONUS"], "games": ["ASB", "GAMES"], "creator": ["POST DAALO", "VIEWS = ₹"], "drops": ["FREE CODE", "DROP"],
       "tasks": ["TASK KARO", "POINTS PAO"], "app": ["ASB", "REWARDS"]}
ICON = {"redeem": "ic_l_wallet", "entry": "ic_l_ticket", "refer": "ic_l_referral", "spin": "ic_l_spin", "daily": "ic_l_daily", "games": "ic_l_winners",
        "creator": "ic_d_megaphone", "drops": "ic_l_flash", "tasks": "ic_l_tasks", "app": "ic_l_coins"}
REWARD = {"redeem": "coins", "refer": "coins", "daily": "coins", "creator": "coins", "tasks": "coins", "entry": "gift", "drops": "gift", "spin": "wheel", "games": "icon"}
AMOUNT = {"redeem": "₹50", "refer": "+20 PTS", "daily": "+50 PTS", "creator": "+1000", "tasks": "+100 PTS", "entry": "WINNER", "drops": "FREE CODE", "spin": "+500", "games": "KHELO"}
TYPES = {"title", "phone", "coins", "gift", "wheel", "icon", "cta"}


def clean(s, n=90):
    return re.sub(r"\s+", " ", str(s or "")).strip()[:n]


def shots_meta():
    f = REEL / "shots" / "shots.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def feature_plan(key: str, hook: str = "") -> list:
    """ek feature → 3D shots (title → har step ka phone → inaam → JOIN)"""
    F = FEATURES.get(key) or {}
    meta = shots_meta().get(key) or []
    hook_txt = clean(hook) or clean((F.get("hook") or ("",))[0], 80) or "ASB Rewards"
    plan = [{"t": "title", "d": 2.8, "lines": BIG.get(key, ["ASB", "REWARDS"]), "cap": hook_txt, "sfx": ["pop"]}]
    for st in (REAL.get(key) or {}).get("steps", [])[:4]:
        k = st["shot"] - 1
        sh = meta[k] if k < len(meta) else None
        if not sh or not (REEL / sh["src"]).exists():
            continue
        tap_at = min(2.0, float(st["tap"])) if st.get("tap") is not None else None
        plan.append({"t": "phone", "d": 3.0, "n": st["n"], "cap": clean(st["cap"]), "img": "run/" + Path(sh["src"]).name, "src": str(REEL / sh["src"]),
                     "tap": sh.get("tap") if tap_at is not None else None, "tapAt": tap_at, "sfx": [["pop", tap_at]] if tap_at is not None else []})
    res = (REAL.get(key) or {}).get("result") or F.get("result") or ("", "", "")
    kind = REWARD.get(key, "coins")
    rw = {"t": kind, "d": 3.2, "cap": clean(res[1]), "sub": clean(res[2]), "amount": AMOUNT.get(key, "+500")}
    if kind == "icon":
        rw.update(img="run/%s.webp" % ICON.get(key, "ic_l_coins"), src=str(REEL / ("%s.webp" % ICON.get(key, "ic_l_coins"))), label=AMOUNT.get(key, ""))
    rw["sfx"] = {"coins": ["coins"], "gift": [["pop", 1.05], ["win", 1.2]], "wheel": ["tick", ["win", 2.3]], "icon": ["ding"]}[kind]
    plan.append(rw)
    plan.append(cta())
    return plan


def cta():
    return {"t": "cta", "d": 3.0, "cap": "Telegram me search karo 👇", "sub": "@ASBFreeCodesBot · asbrewards.online", "big": "JOIN KARO",
            "img": "run/logo.webp", "src": str(REEL / "logo.webp"), "sfx": ["ding"]}


def app_plan(hook=""):
    """poore app ki 3D reel: har feature ek jhalak"""
    meta = shots_meta()
    plan = [{"t": "title", "d": 2.8, "lines": ["ASB", "REWARDS"], "cap": clean(hook) or "Ek app — *points, codes, games* sab FREE 🎁", "sfx": ["pop"]}]
    for i, key in enumerate(["redeem", "entry", "spin", "refer", "games"]):
        sh = (meta.get(key) or [None])[0]
        if sh and (REEL / sh["src"]).exists():
            plan.append({"t": "phone", "d": 2.6, "n": i + 1, "cap": clean((FEATURES.get(key) or {}).get("title")), "img": "run/" + Path(sh["src"]).name, "src": str(REEL / sh["src"]),
                         "tap": sh.get("tap"), "tapAt": 1.3, "sfx": [["pop", 1.3]]})
    plan.append({"t": "coins", "d": 3.0, "cap": "100 pts = *₹1*", "sub": "UPI · Bank · Google Play code", "amount": "₹ FREE", "sfx": ["coins"]})
    plan.append(cta())
    return plan


def guess_feature(prompt: str) -> str:
    p = prompt.lower()
    best, score = "app", 0
    for key, words in KW:
        n = sum(1 for w in words if w in p)
        if n > score:
            best, score = key, n
    return best


GEMINI_PROMPT = """Tum ek 3D promo reel director ho. App: "ASB Rewards" (Telegram Mini App + website asbrewards.online) — users points kamaate hain
(100 pts = ₹1), giveaway entry, free code drop, bonus wheel, daily bonus, dost bulao (refer), tasks, creator post, ASB Games.
User ka prompt: <<PROMPT>>
Sirf JSON lautao: {"shots":[...]} — 5 se 8 shots, kul 16-26 second. Har shot me "t" in me se: title, phone, coins, gift, wheel, icon, cta.
- title: {"t":"title","d":2.5-3.2,"lines":["2-3 SHABD","BADE AKSHAR"] (sirf A-Z 0-9 ₹ + = space, har line max 12 akshar),"cap":"Hinglish line, emoji chalega"}
- phone: {"t":"phone","d":2.6-3.4,"feature":"<redeem|entry|refer|spin|daily|games|creator|drops|tasks>","step":1-3,"cap":"step ki Hinglish line"}
- coins: {"t":"coins","d":2.8-3.4,"amount":"+500 / ₹50 jaisa chhota","cap":"...","sub":"..."}
- gift: {"t":"gift","d":3-3.6,"amount":"chhota text","cap":"...","sub":"..."}
- wheel: {"t":"wheel","d":3-3.6,"amount":"+500","cap":"..."}
- icon: {"t":"icon","d":2.6-3.2,"icon":"<wallet|ticket|referral|spin|daily|winners|tasks|coins|gift|flash|megaphone|users|live|tick>","label":"CHHOTA","cap":"..."}
- cta (hamesha aakhri): {"t":"cta","d":3,"cap":"Telegram me search karo 👇","sub":"@ASBFreeCodesBot · asbrewards.online"}
Jhooth / guarantee wali baat nahi ("pakka paisa", "unlimited") — sach aur seedhi Hinglish. *star* = highlight."""


def gemini_plan(prompt: str):
    """v80.1: AI script — bina key ke bhi (GitHub Models, workflow ka GITHUB_TOKEN). GEMINI_API_KEY ho to wo bhi."""
    from ai import ai_json
    js = ai_json(GEMINI_PROMPT.replace("<<PROMPT>>", prompt[:600]), temp=0.8)
    plan = validate((js or {}).get("shots") or []) if isinstance(js, dict) else []
    if plan:
        print("AI plan:", len(plan), "shots", flush=True)
        return plan
    return None


def validate(shots: list) -> list:
    meta = shots_meta()
    icons = {p.stem[5:]: p for p in REEL.glob("ic_*.webp")}
    out, total = [], 0.0
    for s in shots[:9]:
        t = str(s.get("t", ""))
        if t not in TYPES or t == "cta":
            continue
        d = max(2.2, min(4.0, float(s.get("d") or 3)))
        o = {"t": t, "d": d, "cap": clean(s.get("cap")), "sub": clean(s.get("sub"))}
        if t == "title":
            o["lines"] = [clean(x, 14).upper() for x in (s.get("lines") or ["ASB", "REWARDS"])][:3]
            o["sfx"] = ["pop"]
        elif t == "phone":
            key, k = str(s.get("feature", "")), int(s.get("step") or 1) - 1
            sh = (meta.get(key) or [])
            if not sh:
                continue
            sh = sh[max(0, min(k, len(sh) - 1))]
            if not (REEL / sh["src"]).exists():
                continue
            o.update(img="run/" + Path(sh["src"]).name, src=str(REEL / sh["src"]), tap=sh.get("tap"), tapAt=1.4, n=len([x for x in out if x["t"] == "phone"]) + 1, sfx=[["pop", 1.4]])
        elif t == "icon":
            p = icons.get(str(s.get("icon", "")).strip()) or icons.get("coins")
            if not p:
                continue
            o.update(img="run/" + p.name, src=str(p), label=clean(s.get("label"), 14).upper(), sfx=["ding"])
        else:
            o["amount"] = clean(s.get("amount") or "+500", 12)
            o["sfx"] = {"coins": ["coins"], "gift": [["pop", 1.05], ["win", 1.2]], "wheel": ["tick", ["win", d * .72]]}[t]
        out.append(o)
        total += d
        if total > 26:
            break
    if not out:
        return []
    if out[0]["t"] != "title":
        out.insert(0, {"t": "title", "d": 2.6, "lines": ["ASB", "REWARDS"], "cap": "", "sfx": ["pop"]})
    out.append(cta())
    return out


# ---------------------------------------------------------------- v83: 📱 Screen Reel — har line ek app ki screen me, ek camera, koi cut nahi
APPS = ["pay", "heart", "earth", "chat", "alarm", "battery", "calendar", "weather", "music", "search", "compass", "notes", "notif", "steps"]
APP_KW = [("pay", ["paisa", "paise", "rupay", "rupee", "₹", "rs ", "upi", "pay", "kharch", "rizq", "rozi", "daulat", "amir", "garib", "gareeb", "sadqa", "zakat", "khairat", "dil hawale", "dena", "qarz"]),
          ("heart", ["dil", "heart", "dhadkan", "betab", "pyaar", "pyar", "mohabbat", "ishq", "sukoon", "sukun", "dard", "aansu"]),
          ("earth", ["duniya", "jahan", "zameen", "zamin", "world", "earth", "aasman", "asman", "safar", "kainat", "insaan", "log"]),
          ("compass", ["qibla", "kibla", "disha", "hidayat", "seedha", "raasta", "rasta", "direction", "manzil", "raah"]),
          ("alarm", ["waqt", "time", "subah", "fajr", "namaz", "salah", "raat", "der", "jaldi", "alarm", "jaag", "utho", "neend", "baje", "roz "]),
          ("battery", ["sabr", "sabar", "taqat", "taakat", "himmat", "thak", "energy", "power", "quwwat", "kamzor", "imaan", "iman"]),
          ("calendar", ["din", "kal", "aaj", "saal", "mahina", "date", "ramzan", "ramadan", "jumma", "juma", "qayamat", "eid", "tareekh"]),
          ("weather", ["barish", "baarish", "dhoop", "baadal", "badal", "toofan", "tufan", "mausam", "thand", "garmi", "rehmat", "rahmat"]),
          ("music", ["geet", "gaana", "gana", "awaaz", "awaz", "sur", "song", "music", "naghma", "tilawat", "azan", "azaan"]),
          ("search", ["dhoond", "dhund", "talash", "khoj", "sawal", "kyun", "kyon", "search", "jawab", "sach"]),
          ("chat", ["baat", "bol", "kaha", "message", "dua", "pukaar", "pukar", "suno", "keh", "zikr", "shukr", "maafi", "tauba", "dost", "invite", "bulao"]),
          ("notes", ["likh", "kitab", "ilm", "padh", "padho", "quran", "hadees", "hadith", "yaad", "sabak"]),
          ("notif", ["khabar", "news", "ilaan", "notification", "yaad dila", "aagah", "suchna", "akhirat", "drop", "code", "offer", "giveaway"]),
          ("steps", ["chal", "kadam", "steps", "daud", "sehat", "tez", "aage"])]
THEMES = {"deen": {"a": "#10b981", "b": "#fcd34d", "gold": "#fcd34d", "bg0": "#062018", "bg1": "#020a07", "deep": "#064e3b", "city": "#0f3b2e",
                   "signs": ["MASJID", "SABR", "SHUKR", "DUA", "IMAN", "ZIKR", "NOOR", "HAQ"]},
          "asb": {"a": "#a855f7", "b": "#22d3ee", "gold": "#ffc83d", "bg0": "#1a0b3d", "bg1": "#05020f", "deep": "#7f1d1d", "city": "#2a1650",
                  "signs": ["ASB", "FREE", "CODES", "DROP", "GAMES", "24x7", "BONUS", "WIN"]}}


def pick_apps(lines: list) -> list:
    """har line ke liye app: pehle shabd se milao (ek hi app baar baar nahi), phir AI (GitHub Models, bina key) ho to uska jawab."""
    out = [None] * len(lines)
    for i, ln in enumerate(lines):                       # pehle: jin line me saaf shabd hai (aas-paas same app nahi)
        low = " " + ln.lower() + " "
        for app, kws in APP_KW:
            if app in out[max(0, i - 2):i]:
                continue
            if any(k in low for k in kws):
                out[i] = app
                break
    for i in range(len(lines)):                          # baaki: jo app abhi tak nahi aaya
        if not out[i]:
            near = set(out[max(0, i - 2):i + 3])
            out[i] = next((a for a in APPS if a not in out and a not in near), next((a for a in APPS if a not in near), APPS[i % len(APPS)]))
    if os.environ.get("SCREENS_AI", "1") != "0" and (os.environ.get("GITHUB_TOKEN") or os.environ.get("GEMINI_API_KEY")):
        try:
            from ai import ai_json
            js = ai_json("Har line ke liye ek phone app chuno jo us line ka matlab dikhaye (jaise paisa → pay, dil → heart, duniya → earth). Sirf in me se: "
                         + ", ".join(APPS) + ". Ek hi app lagatar mat do. Sirf JSON: {\"apps\":[...]}\nLines:\n" + "\n".join(f"{i + 1}. {l}" for i, l in enumerate(lines)), temp=0.4)
            a = (js or {}).get("apps") if isinstance(js, dict) else None
            if isinstance(a, list) and len(a) == len(lines) and all(x in APPS for x in a):
                out = a
        except Exception as e:
            print("screens AI skip:", repr(e), flush=True)
    return out


def screens_plan(data: dict):
    raw = data.get("lines") or str(data.get("text") or "").split("\n")
    lines = [clean(x, 80) for x in raw if clean(x, 80)][:14]
    if len(lines) < 2:
        raise ValueError("Kam se kam 2 line chahiye (har line alag)")
    theme = THEMES.get(str(data.get("theme") or "asb"), THEMES["asb"])
    apps = pick_apps(lines)
    items = []
    for i, (ln, app) in enumerate(zip(lines, apps)):
        num = re.search(r"(\d[\d,:.]*)", ln)
        items.append({"app": app, "text": ln, "num": num.group(1) if num else ""})
    per = float(data.get("per") or 2.3)
    d = round(1.2 + per * len(items), 2)
    sfx = []
    for i in range(len(items)):
        t = .6 + i * per
        sfx += [["whoosh", max(0, t - .25)], ["tick1", t + .55]]
    plan = [{"t": "screens", "d": d, "items": items, "cap": clean(data.get("title"), 60), "deep": .45, "sfx": sfx}]
    brand = clean(data.get("brand"), 30) or ("@DeenReminders" if data.get("theme") == "deen" else "@ASBFreeCodesBot")
    if data.get("theme") == "deen":
        plan.append({"t": "cta", "d": 2.8, "cap": "Share karo — sadqa-e-jariya 🤲", "sub": brand, "big": "FOLLOW KARO", "emoji": "🕌", "sfx": ["ding"]})
    elif data.get("cta", True):
        plan.append(cta())
    extra = {"brand": brand, "tag": "" if data.get("theme") == "deen" else "ASB Rewards", "theme": theme, "bg": "city" if data.get("city", True) else ""}
    return plan, extra


def plan_for(data: dict):
    feat = str(data.get("feature") or "").strip()
    prompt = clean(data.get("prompt"), 600)
    if feat in FEATURES:
        return feat, feature_plan(feat, prompt)
    if feat == "app" and not prompt:
        return "app", app_plan()
    if prompt:
        p = gemini_plan(prompt)
        if p:
            return "ai", p
        g = guess_feature(prompt)
        return g, (feature_plan(g, prompt) if g in FEATURES else app_plan(prompt))
    return "app", app_plan()


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def run(cmd, **kw):
    print("+", " ".join(map(str, cmd))[:300], flush=True)
    subprocess.run(cmd, check=True, **kw)


def render(plan: list, out: Path, fps: int = int(os.environ.get("REEL3D_FPS", "30")), extra: dict = None) -> float:
    if RUN.exists():
        shutil.rmtree(RUN)
    RUN.mkdir(parents=True)
    shutil.copy(REEL / "fonts" / "Poppins-Bold.ttf", RUN / "Poppins-Bold.ttf")
    for s in plan:
        if s.get("src"):
            shutil.copy(s["src"], RUN / Path(s["src"]).name)
    script = {"shots": [{k: v for k, v in s.items() if k not in ("src", "sfx")} for s in plan], "brand": "@ASBFreeCodesBot", **(extra or {})}
    (RUN / "script.js").write_text("window.SCRIPT=" + json.dumps(script, ensure_ascii=False) + ";", encoding="utf-8")
    total = sum(s["d"] for s in plan)
    port = free_port()
    srv = subprocess.Popen([sys.executable, str(D / "serve.py"), str(STUDIO), "--port", str(port)])
    try:
        time.sleep(1.2)
        run([sys.executable, str(D / "record.py"), f"http://127.0.0.1:{port}/index.html?record=1", str(out), "--seconds", f"{total:.2f}", "--fps", str(fps),
             "--size", os.environ.get("REEL3D_SIZE", "540x960"), "--dpr", os.environ.get("REEL3D_DPR", "2"), "--ready", "window.__ready === true",
             "--preset", "veryfast", "--crf", "19", "--settle", "0.3"])
    finally:
        srv.terminate()
    return total


def audio(plan: list, tag: Path) -> Path:
    j = tag.with_suffix(".json")
    j.write_text(json.dumps({"day": 3, "scenes": [{"d": s["d"], "sfx": s.get("sfx", [])} for s in plan]}, ensure_ascii=False), encoding="utf-8")
    run([sys.executable, str(REEL / "audio.py"), str(j)], cwd=str(REEL))
    return Path(str(j)[:-5] + "_audio.wav")


def main():
    raw = os.environ.get("REEL_DATA") or (sys.argv[1] if len(sys.argv) > 1 else "{}")
    data = json.loads(Path(raw).read_text(encoding="utf-8") if raw.endswith(".json") and Path(raw).exists() else raw)
    chat = str(data.get("chat") or os.environ.get("REEL_CHAT", ""))
    dry = os.environ.get("DRY_RUN") == "1" or not chat
    try:
        feat = str(data.get("feature") or "")
        if os.environ.get("NO_CAPTURE") != "1" and data.get("mode") != "screens" and (feat in FEATURES or feat in ("app", "custom", "")):
            try:   # asli app ke naye screenshots (na bane to repo wale purane)
                from capture import capture
                capture([feat] if feat in FEATURES else ["redeem", "entry", "spin", "refer", "games", "daily", "drops", "tasks", "creator"])
            except Exception as ce:
                print("capture fail — purane screenshots:", repr(ce), flush=True)
        extra = None
        if data.get("mode") == "screens":
            kind = "screens"
            plan, extra = screens_plan(data)
        else:
            kind, plan = plan_for(data)
        work = D / "out"; work.mkdir(exist_ok=True)
        vid = work / f"reel3d_{kind}_video.mp4"
        total = render(plan, vid, extra=extra)
        wav = audio(plan, work / f"reel3d_{kind}")
        final = work / f"ASB-3D-{kind}.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(vid), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(final)])
        F = FEATURES.get(kind) or {}
        title = F.get("title") or ("AI reel: " + clean(data.get("prompt"), 60) if kind == "ai" else "Screen reel" if kind == "screens" else "ASB Rewards")
        caption = F.get("caption") or (clean(data.get("prompt"), 200) + " 🎁 Telegram me search karo @ASBFreeCodesBot")
        vo = F.get("vo") or [re.sub(r"\*", "", s.get("cap", "")) for s in plan if s.get("cap")]
        if kind == "screens":
            its = plan[0]["items"]
            vo = [x["text"] for x in its]
            caption = " · ".join(x["text"] for x in its[:3]) + (" … " if len(its) > 3 else " ") + ("#deen #islam #reminder" if data.get("theme") == "deen" else "🎁 @ASBFreeCodesBot")
            title += " — " + ", ".join(sorted(set(x["app"] for x in its)))
        print("DONE", final, f"{total:.1f}s", flush=True)
        if dry:
            print("DRY RUN — Telegram par nahi bheja"); return
        with open(final, "rb") as fh:
            tg_send("sendVideo", {"chat_id": chat, "caption": f"🎬 3D reel — {title} ({total:.0f} sec)", "supports_streaming": "true", "width": "1080", "height": "1920"},
                    {"video": (final.name, fh, "video/mp4")})
        tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML", "text": "🎙 <b>Voice script</b> (ElevenLabs me daalo):\n\n<pre>" + html.escape("\n".join(vo)) + "</pre>\n\n"
                                + "📝 <b>Caption</b>:\n<pre>" + html.escape(caption) + "</pre>"})
    except Exception as e:
        print("FAILED:", repr(e), flush=True)
        if chat and not dry and os.environ.get("BOT_TOKEN"):
            try:
                tg_send("sendMessage", {"chat_id": chat, "text": f"⚠️ 3D reel nahi bani: {str(e)[:300]}\nGitHub → Actions → 3D Reel me detail dekho, ya /video3d dobara."})
            except Exception:
                pass
        raise


if __name__ == "__main__":
    main()
