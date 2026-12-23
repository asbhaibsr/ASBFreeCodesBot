# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""#ASB10KChallenge: bot ka data (JSON) -> roz ki reel (MP4) + Hindi voice script + caption -> admin ke Telegram par.

GitHub Actions (.github/workflows/reel.yml) chalata hai. Data env REEL_DATA me aata hai (bot /reelmake bhejta hai).
Local test:  REEL_DATA="$(cat sample.json)" DRY_RUN=1 python3 make_day.py   (Telegram par kuch nahi jaata)
"""
import json, os, re, subprocess, sys, html
from datetime import datetime
from pathlib import Path

D = Path(__file__).resolve().parent
HINDI = ("शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस "
         "पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस "
         "तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ "
         "बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी "
         "अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे "
         "अट्ठानवे निन्यानवे").split()


def hn(n) -> str:
    """Number -> Hindi shabd (ElevenLabs sahi bole). 103 -> 'एक सौ तीन', 1734 -> 'एक हज़ार सात सौ चौंतीस'."""
    n = int(round(float(n or 0)))
    if n < 100:
        return HINDI[max(0, n)]
    out = []
    for val, word in ((10000000, "करोड़"), (100000, "लाख"), (1000, "हज़ार"), (100, "सौ")):
        if n >= val:
            out.append(f"{hn(n // val)} {word}")
            n %= val
    if n:
        out.append(HINDI[n])
    return " ".join(out)


def rs_text(v: float) -> str:
    v = float(v or 0)
    return f"₹{v:,.0f}" if abs(v - round(v)) < 0.005 else f"₹{v:,.2f}"


def rs_hindi(v: float) -> str:
    v = float(v or 0)
    r, p = int(v), int(round((v - int(v)) * 100))
    return f"{hn(r)} रुपये" + (f" {hn(p)} पैसे" if p else "")


def ind(n) -> str:
    """Indian commas: 173455 -> 1,73,455"""
    s = str(int(n))
    if len(s) <= 3:
        return s
    head, tail = s[:-3], s[-3:]
    head = re.sub(r"(\d)(?=(\d\d)+$)", r"\1,", head)
    return f"{head},{tail}"


def short(name: str, k: int = 18) -> str:
    name = re.sub(r"\s+", " ", str(name or "")).strip()
    return (name[:k - 1] + "…") if len(name) > k else (name or "User")


MOODS = {
    "khush": dict(level=0.72, good=True, lab1="SUPPORT BADH RAHA! 😊", ch={"pose": "celebrate"},
                  cap="Aaj *support badha* — dil se shukriya! 😊", vo="[happy] आज सपोर्ट बढ़ा है — आप सबका दिल से शुक्रिया!"),
    "naraz": dict(level=0.2, lab1="SUPPORT KAM 😤", lab2="KAL ZYADA CHAHIYE! 💪", ch={"pose": "angry", "later": [2.3, "point"]},
                  cap="Support abhi bhi kam hai… *kal zyada* chahiye! 💪", vo="[annoyed] सपोर्ट अभी भी कम है… [determined] कल ज़्यादा चाहिए!"),
    "rona": dict(level=0.12, lab1="BAHUT KAM 😢", lab2="PAR HAAR NAHI! 💪", ch={"pose": "cry", "later": [2.3, "angry"]},
                 cap="Support bahut kam hai… par *haar nahi* manunga! 💪", vo="[sad] सच कहूँ तो सपोर्ट बहुत कम है… [determined] पर मैं हार नहीं मानूँगा!"),
    "shocked": dict(level=0.5, lab1="YE KYA HUA! 😲", lab2="CHALO AAGE! 🚀", ch={"pose": "shock", "later": [2.3, "celebrate"]},
                    cap="Ye kya hua! 😲 Chalo *aur aage* badhte hain! 🚀", vo="[surprised] अरे, ये क्या हुआ! [excited] चलो और आगे बढ़ते हैं!"),
}


def build(data: dict) -> tuple:
    """Bot ka data -> (reel json, voice lines [(scene_id, text)], caption)."""
    day = int(data.get("day") or 1)
    users, prev = int(data.get("users") or 0), int(data.get("users_prev") or 0)
    new = max(0, users - prev)
    goal = int(data.get("goal") or 10000)
    tg, app = int(data.get("tg") or 0), int(data.get("app") or 0)
    refs, refs_today = int(data.get("refs") or 0), int(data.get("refs_today") or 0)
    tops = [t for t in (data.get("top") or []) if t.get("name")][:2]
    claims = [c for c in (data.get("claims") or []) if c.get("name")][:2]
    comments = [c for c in (data.get("comments") or []) if c.get("name")][:3]
    earn, paid, wallet = float(data.get("earn_rs") or 0), float(data.get("paid_rs") or 0), float(data.get("wallet_rs") or 0)
    mood = MOODS.get(str(data.get("mood") or "rona"), MOODS["rona"])
    sc, vo = [], []

    def add(scene, voice):
        sc.append(scene); vo.append((scene["id"], voice))

    add({"id": "intro", "type": "intro", "d": 3.2, "cap": f"*Day {day}* update! 👋 Dekhte hain aaj kya hua",
         "sfx": [["pop", 0.3], ["rise", 0.25]]},
        f"[excited] नमस्ते दोस्तों! ये है डे {hn(day)} का अपडेट।")
    step = [m for m in (100, 250, 500, 1000, 2500, 5000) if m > users][:3] or [5000]
    miles = sorted(set([max(10, (users // 50) * 50 or 50)] + step + [goal]))[-5:]
    add({"id": "goal", "type": "journey", "d": 5.0, "miles": miles, "here": users,
         "cap": (f"Ab tak *{ind(users)} log* — kal se *+{new}* naye" if new else f"Ab tak *{ind(users)} log* — aaj koi naya nahi 😅"),
         "sfx": [["pop", 0.35], ["pop", 0.6], ["pop", 0.85], ["pop", 1.1], ["pop", 1.35], ["ding", 2.0]]},
        f"[curious] अब तक {hn(users)} लोग जुड़ चुके हैं" + (f" — कल से {hn(new)} नए!" if new else " — पर आज कोई नया नहीं आया।"))
    lines = [["Telegram bot", ind(tg)], ["App", ind(app)], ["Aaj naye", f"+{new}"], ["Pakke refer", f"{refs} (aaj +{refs_today})"]]
    hi = -1
    if claims:
        lines.append(["Free code", short(claims[0]["name"], 16) + " ✓"]); hi = len(lines) - 1
    add({"id": "report", "type": "diary", "d": 5.6, "lines": lines, "hi": hi, "party": hi >= 0,
         "ch": {} if hi >= 0 else {"later": None},
         "cap": (f"*{short(claims[0]['name'])}* ne free code claim kiya! 🎉" if claims else f"Day {day} ka *pakka hisaab* ✍️"),
         "sfx": [["pen", 0.45], ["pen", 1.3], ["pen", 2.15], ["pen", 3.0]] + ([["win", 3.3]] if hi >= 0 else [])},
        f"[happy] आज की रिपोर्ट: टेलीग्राम पर {hn(tg)}, ऐप पर {hn(app)}" + (f"… और {claims[0]['name']} ने फ्री कोड क्लेम किया!" if claims else "।"))
    stars = [["l_referral", f"{short(t['name'])} — {t.get('n', 1)} dost laaye"] for t in tops] + \
            [["l_flash", f"{short(c['name'])} — free code"] for c in claims if c["name"] not in [t["name"] for t in tops]]
    if stars:
        names = ", ".join(short(x[1].split(" — ")[0], 14) for x in stars[:3])
        add({"id": "stars", "type": "promise", "d": 5.0, "title": "AAJ KE\nSTARS ⭐", "items": stars[:3],
             "ch": {"pose": "celebrate"}, "cap": f"Shukriya *{names}*! 🙏", "sfx": [["tick1", 0.95], ["tick1", 1.85], ["tick1", 2.75]]},
            f"[grateful] आज के स्टार्स — {names}… आप सबका शुक्रिया!")
    if comments:
        items = [["d_users", f"{short(c['name'], 14)}: {short(c.get('text', ''), 34)}"] for c in comments]
        add({"id": "comments", "type": "promise", "d": 5.6, "title": "AAPKE\nCOMMENTS 💬", "items": items,
             "cap": "Kal ki reel me *aapka naam* bhi aa sakta hai! 👀", "sfx": [["tick1", 0.95], ["tick1", 1.85], ["tick1", 2.75]]},
            "[cheerful] आपके कमेंट्स भी आए — " + ", ".join(c["name"] for c in comments) + "… शुक्रिया!")
    add({"id": "money", "type": "promise", "d": 5.6, "title": "PAISON KA\nHISAAB 💰",
         "items": [["l_coins", f"Aaj ads se kamaya: {rs_text(earn)}"], ["l_gift", f"Ab tak redeem diya: {rs_text(paid)}"],
                   ["l_wallet", f"Users ke wallet me: {rs_text(wallet)}"]],
         "cap": f"Sab sach: kamaya *{rs_text(earn)}*, diya *{rs_text(paid)}*", "sfx": [["tick1", 0.95], ["tick1", 1.85], ["coin1", 2.75]]},
        f"[confident] पैसों का हिसाब — आज ऐड्स से {rs_hindi(earn)} आए, अब तक यूज़र्स को {rs_hindi(paid)} दिए, "
        f"और यूज़र्स के वॉलेट में {rs_hindi(wallet)} जमा हैं।")
    g = {"id": "mood", "type": "gauge", "d": 4.6, "level": mood["level"], "lab1": mood["lab1"], "cap": mood["cap"],
         "ch": mood["ch"], "sfx": [["pop", 0.3]] + ([["sad", 0.3], ["rise", 2.25]] if not mood.get("good") else [["win", 0.6]])}
    if mood.get("lab2"):
        g["lab2"] = mood["lab2"]
    if mood.get("good"):
        g["good"] = True
    add(g, mood["vo"])
    add({"id": "cta", "type": "end", "d": 5.0, "cap": "Comment karo — kal ki reel me *tumhara naam*! 👇",
         "sfx": [["pop", 0.25], ["pop", 1.05], ["ding", 1.85]]},
        f"[excited] कल की रील में अपना नाम चाहिए? कमेंट करो, लिंक बायो में… मिलते हैं डे {hn(day + 1)} पे!")
    reel = {"day": day, "date": data.get("date") or datetime.now().strftime("%d %b %Y").upper(), "tag": "#ASB10KChallenge",
            "goal": goal, "users": users, "tpl": "stage2_tpl.html", "music_vol": 0.6, "scenes": sc}
    star_line = (f"\n⭐ Aaj ke stars: {', '.join(short(x[1].split(' — ')[0], 20) for x in stars[:3])} 🙏" if stars else "")
    caption = (f"Day {day} 📱 #ASB10KChallenge — {ind(users)} / {ind(goal)} users" + (f" (aaj +{new})" if new else "") + "\n\n"
               f"Roz ka sach: aaj ads se {rs_text(earn)} kamaya, ab tak users ko {rs_text(paid)} diya, "
               f"wallet me {rs_text(wallet)} jama.{star_line}\n\n"
               "Kal ki reel me apna naam chahiye? Comment karo 👇\nApp 100% FREE · link bio me 👆\n\n"
               f"#ASB10KChallenge #Day{day} #BuildInPublic #ReelsIndia")
    return reel, vo, caption


def timings(reel: dict) -> list:
    out, t = [], 0.0
    for s in reel["scenes"]:
        out.append((s["id"], t, t + s["d"])); t += s["d"]
    return out


def run(cmd):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=D, check=True)


def tg_send(method: str, data: dict, files: dict | None = None) -> None:
    import requests
    tok = os.environ["BOT_TOKEN"]
    r = requests.post(f"https://api.telegram.org/bot{tok}/{method}", data=data, files=files, timeout=180)
    print(method, r.status_code, r.text[:200], flush=True)
    r.raise_for_status()


def main():
    data = json.loads(os.environ.get("REEL_DATA") or (Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1 else "{}"))
    chat = str(data.get("chat") or os.environ.get("REEL_CHAT", ""))
    dry = os.environ.get("DRY_RUN") == "1"
    try:
        reel, vo, caption = build(data)
        name = f"day{reel['day']}"
        (D / f"{name}.json").write_text(json.dumps(reel, ensure_ascii=False, indent=1), encoding="utf-8")
        run([sys.executable, "audio.py", f"{name}.json"])
        run([sys.executable, "render.py", f"{name}.json", "scenes"])
        out = D / f"ASB-10K-Challenge-Day{reel['day']}.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{name}_video.mp4", "-i", f"{name}_audio.wav", "-map", "0:v", "-map", "1:a",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)])
        tm = timings(reel)
        script = "\n\n".join(text for _, text in vo)
        table = "\n".join(f"{i + 1}. {a:.1f} – {b:.1f} sec" for i, (_, a, b) in enumerate(tm))
        (D / f"{name}_script.txt").write_text(script + "\n\n" + table + "\n\n" + caption, encoding="utf-8")
        print(script, "\n", table, "\n", caption)
        if dry or not chat:
            print("DRY RUN — Telegram par nahi bheja:", out)
            return
        with open(out, "rb") as f:
            tg_send("sendVideo", {"chat_id": chat, "caption": f"🎬 Day {reel['day']} reel ready ({sum(s['d'] for s in reel['scenes']):.0f} sec)",
                                  "supports_streaming": "true", "width": "1080", "height": "1920"}, {"video": (out.name, f, "video/mp4")})
        tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML",
                                "text": "🎙 <b>ElevenLabs voice script</b> (Eleven v3; Multilingual v2 ho to [ ] hata do):\n\n<pre>" + html.escape(script) + "</pre>\n\n"
                                        "⏱ <b>Har line kahan:</b>\n<pre>" + html.escape(table) + "</pre>"})
        tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML", "text": "📝 <b>Caption</b> (daba kar copy):\n\n<pre>" + html.escape(caption) + "</pre>"})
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
