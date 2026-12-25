# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""🧠 Fact video (bot: /factvideo) — topic ya YouTube link → Wikipedia se asli facts → AI Hinglish script → 3D studio → 1080x1920 MP4 → Telegram.

Koi key nahi chahiye: AI = GitHub Models (GitHub Actions ka apna GITHUB_TOKEN, workflow me `models: read`). GEMINI_API_KEY ho to wo bhi chalega.
YouTube link: video download NAHI hoti — sirf uska naam (YouTube oEmbed) topic ki tarah liya jata hai, facts Wikipedia se,
script hamari apni (copy nahi — YouTube ki "reused content" policy se bachne ke liye bhi yahi sahi).

Data: {"topic": "Samudra ke raaz", "link": "https://youtu.be/...", "chat": 123, "brand": "@apna_handle", "n": 5}
Local test (bina net): FACT_FAKE=1 DRY_RUN=1 CHROME_PATH=/usr/bin/google-chrome python3 tools/reel3d/fact.py '{"topic":"Octopus"}'
"""
import html, json, os, re, sys, urllib.parse, urllib.request
from pathlib import Path

D = Path(__file__).resolve().parent
sys.path.insert(0, str(D))
import make3d as M3  # noqa: E402
from ai import ai_json  # noqa: E402

UA = {"User-Agent": "ASBFactVideo/1.0 (https://asbrewards.online; https://t.me/asbhaibsr)"}   # Wikipedia apna naam maangta hai
EMOJI = ["💡", "🌍", "🔥", "🧠", "⭐", "🚀", "🌊", "🦁"]


def get_json(url: str, timeout: int = 20):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def yt_title(link: str) -> str:
    """Sirf video ka naam (YouTube ka oEmbed — public, bina key). Video download nahi."""
    if not re.match(r"^https?://(www\.|m\.)?(youtube\.com|youtu\.be)/", link or ""):
        return ""
    try:
        j = get_json("https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(link, safe=""))
        return M3.clean(j.get("title"), 120)
    except Exception as e:
        print("oembed fail:", repr(e)[:160], flush=True)
        return ""


def wiki(query: str, lang: str = "en", k: int = 2) -> list:
    """Wikipedia (free, bina key): search → top pages ka intro text."""
    base = f"https://{lang}.wikipedia.org/w/api.php?format=json&utf8=1&"
    try:
        hits = get_json(base + "action=query&list=search&srlimit=4&srsearch=" + urllib.parse.quote(query))["query"]["search"]
    except Exception as e:
        print("wiki search fail:", repr(e)[:160], flush=True)
        return []
    out = []
    for h in hits[:k]:
        try:
            pg = get_json(base + "action=query&prop=extracts|info&inprop=url&explaintext=1&exsectionformat=plain&exchars=3800&titles="
                          + urllib.parse.quote(h["title"]))["query"]["pages"]
            p = next(iter(pg.values()))
            txt = M3.clean(p.get("extract"), 3800)
            if len(txt) > 200:
                out.append({"title": p.get("title") or h["title"], "url": p.get("fullurl") or "", "text": txt})
        except Exception as e:
            print("wiki page fail:", repr(e)[:160], flush=True)
    return out


SYSTEM = "Tum ek Hindi/Hinglish YouTube Shorts fact-video writer ho. Sirf ek JSON object lautao. Jhooth ya bana hua fact kabhi nahi."
PROMPT = """Topic: <<TOPIC>>
<<SRC_NOTE>>
SOURCE (sirf yahin ke facts use karo, number bilkul wahi):
<<SRC>>

<<N>> rochak facts ki 20-30 second wali Shorts script banao. Bhasha: aasaan Hinglish (Roman script, jaise "Kya aap jaante hain…"), emoji chalega.
JSON:
{"title":["2-3 SHABD","BADE AKSHAR"],            // sirf A-Z 0-9 space, har line max 14 akshar
 "hook":"pehli line, max 80 akshar, curiosity jagao",
 "facts":[{"emoji":"ek emoji","head":["A-Z 0-9 max 14","optional 2nd line"],"cap":"fact ki main line, max 80","sub":"chhota detail, max 110"}],
 "outro":"aakhri line, max 70 (follow karne ko bolo)",
 "voice":["har scene ki bolne wali Hinglish line (title, har fact, outro)"],
 "yt_title":"max 90 akshar, emoji ke saath","yt_desc":"2-3 line Hinglish","tags":["#tag", "max 8"]}
Niyam: "100% sach", "shocking" jaisa jhooth nahi; source me na ho to wo fact mat likho; kisi aur creator ka naam / line copy nahi."""


def ascii_caps(s, n=14) -> str:
    s = re.sub(r"[^A-Z0-9 ₹+=]", "", str(s or "").upper())
    return re.sub(r"\s+", " ", s).strip()[:n]


def fake_script(topic: str, n: int) -> dict:
    return {"title": ["ROCHAK", "FACTS"], "hook": f"*{topic}* ke baare me ye baatein shayad aap nahi jaante 👀",
            "facts": [{"emoji": EMOJI[i % len(EMOJI)], "head": [f"FACT {i + 1}", "DEKHO"], "cap": f"Fact {i + 1}: {topic} ki ek *rochak* baat",
                       "sub": "Test wali line — asli video me Wikipedia se aayega"} for i in range(n)],
            "outro": "Aise aur facts ke liye *Follow* karo 🔔", "voice": ["test"], "yt_title": f"{topic} ke {n} rochak facts 🤯", "yt_desc": "Test", "tags": ["#facts"]}


def fallback_script(topic: str, src: list, n: int) -> dict:
    """AI na chale to Wikipedia ki pehli lines se hi seedhi video (English line)."""
    sents = []
    for s in src:
        sents += [x.strip() for x in re.split(r"(?<=[.!?])\s+", s["text"]) if 40 <= len(x.strip()) <= 200]
    facts = [{"emoji": EMOJI[i % len(EMOJI)], "head": [f"FACT {i + 1}"], "cap": M3.clean(x, 80), "sub": M3.clean(x[80:], 110)} for i, x in enumerate(sents[:n])]
    return {"title": [ascii_caps(topic) or "ROCHAK", "FACTS"], "hook": f"*{topic}* — {len(facts)} facts 👇", "facts": facts,
            "outro": "Aise aur facts ke liye *Follow* karo 🔔", "voice": [f["cap"] for f in facts], "yt_title": f"{topic} — {len(facts)} facts",
            "yt_desc": "", "tags": ["#facts", "#shorts"]}


def to_plan(js: dict, brand: str) -> list:
    title = [ascii_caps(x) for x in (js.get("title") or [])[:3] if ascii_caps(x)] or ["ROCHAK", "FACTS"]
    plan = [{"t": "title", "d": 2.8, "lines": title, "cap": M3.clean(js.get("hook"), 90), "sub": "", "coins": False, "sfx": ["pop"]}]
    for i, f in enumerate((js.get("facts") or [])[:7]):
        if not isinstance(f, dict) or not M3.clean(f.get("cap")):
            continue
        heads = f.get("head") if isinstance(f.get("head"), list) else [f.get("head")]
        lines = [ascii_caps(h) for h in heads[:2] if ascii_caps(h)] or [f"FACT {len(plan)}"]
        em = str(f.get("emoji") or "").strip()[:4] or EMOJI[i % len(EMOJI)]
        cap, sub = M3.clean(f.get("cap"), 90), M3.clean(f.get("sub"), 120)
        d = max(3.4, min(5.0, 2.6 + (len(cap) + len(sub)) / 55))          # padhne ka time
        plan.append({"t": "fact", "d": round(d, 2), "n": len(plan), "emoji": em, "lines": lines, "cap": cap, "sub": sub, "sfx": [["pop", .3], ["ding", 1.05]]})
    if len(plan) < 3:
        raise RuntimeError("facts nahi mile — topic thoda saaf likho (jaise: Octopus, Taj Mahal, Black hole)")
    plan.append({"t": "cta", "d": 3.2, "emoji": "🔔", "big": "FOLLOW KARO", "cap": M3.clean(js.get("outro"), 80) or "Aise aur facts ke liye *Follow* karo 🔔",
                 "sub": brand, "sfx": ["ding"]})
    return plan


def main():
    raw = os.environ.get("FACT_DATA") or os.environ.get("REEL_DATA") or (sys.argv[1] if len(sys.argv) > 1 else "{}")
    data = json.loads(raw)
    chat = str(data.get("chat") or "")
    dry = os.environ.get("DRY_RUN") == "1" or not chat
    try:
        link, topic = M3.clean(data.get("link"), 300), M3.clean(data.get("topic"), 140)
        if not link and re.match(r"^https?://", topic):
            link, topic = topic, ""
        n = max(3, min(7, int(data.get("n") or 5)))
        brand = M3.clean(data.get("brand"), 40)
        from_link = False
        if link and not topic:
            topic, from_link = yt_title(link), True
        if not topic:
            raise RuntimeError("topic nahi mila — /factvideo ke baad topic likho, ya YouTube link (public video)")
        if isinstance(data.get("script"), dict):       # pehle se likhi script (Claude / admin) — AI ki zaroorat nahi
            src, js = [{"title": M3.clean(x.get("title"), 80), "url": M3.clean(x.get("url"), 200)} for x in (data.get("sources") or []) if isinstance(x, dict)], data["script"]
        elif os.environ.get("FACT_FAKE") == "1":
            src, js = [], fake_script(topic, n)
        else:
            src = [] if from_link else wiki(topic)
            if not src:      # Hinglish topic / YouTube ka lamba naam → AI se English Wikipedia search shabd
                q = (ai_json(f'Topic: "{topic}". English Wikipedia search ke liye 1-4 shabd do. JSON: {{"q":"..."}}', temp=0.2) or {}).get("q")
                if q:
                    src = wiki(M3.clean(q, 80))
            if not src and from_link:
                src = wiki(topic)
            if not src:
                src = wiki(topic, "hi")
            note = "" if src else "SOURCE khali hai — sirf wahi facts likho jo duniya me pakke maane jaate hain; shaq ho to mat likho."
            text = "\n\n".join(f"[{s['title']}]\n{s['text']}" for s in src)[:7000] or "(khali)"
            js = ai_json(PROMPT.replace("<<TOPIC>>", topic).replace("<<N>>", str(n)).replace("<<SRC_NOTE>>", note).replace("<<SRC>>", text), SYSTEM, .6)
            if not isinstance(js, dict) or not js.get("facts"):
                if not src:
                    raise RuntimeError("AI abhi busy hai aur Wikipedia par bhi kuch nahi mila — thodi der baad /factvideo dobara")
                print("AI nahi chala — Wikipedia wali seedhi video", flush=True)
                js = fallback_script(topic, src, n)
        plan = to_plan(js, brand)
        work = D / "out"; work.mkdir(exist_ok=True)
        tagname = re.sub(r"[^a-z0-9]+", "-", topic.lower())[:30].strip("-") or "facts"
        vid = work / f"fact_{tagname}_video.mp4"
        total = M3.render(plan, vid, extra={"brand": brand, "tag": "🧠 " + (M3.clean(data.get("tag"), 24) or "Rochak Facts"),
                                            "theme": {"a": "#6366f1", "b": "#22d3ee", "gold": "#ffc83d", "bg0": "#0b1a3d", "bg1": "#02040f"}})
        wav = M3.audio(plan, work / f"fact_{tagname}")
        final = work / f"Facts-{tagname}.mp4"
        M3.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(vid), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                "-shortest", "-movflags", "+faststart", str(final)])
        print("DONE", final, f"{total:.1f}s", flush=True)
        voice = [M3.clean(x, 200) for x in (js.get("voice") or []) if M3.clean(x)] or [re.sub(r"\*", "", s.get("cap", "")) for s in plan]
        tags = " ".join(t if str(t).startswith("#") else "#" + str(t) for t in (js.get("tags") or [])[:8])
        srcs = "\n".join(f"• {html.escape(s['title'])}: {html.escape(s['url'])}" for s in src) or "• Wikipedia par nahi mila — facts khud ek baar check karo ⚠️"
        info = ("📺 <b>YouTube title</b>:\n<pre>" + html.escape(M3.clean(js.get("yt_title"), 100) or topic) + "</pre>\n"
                "📝 <b>Description</b>:\n<pre>" + html.escape(M3.clean(js.get("yt_desc"), 400) + ("\n\n" + tags if tags else "")) + "</pre>\n"
                "🎙 <b>Voice script</b> (chaho to ElevenLabs me daalo):\n<pre>" + html.escape("\n".join(voice))[:1500] + "</pre>\n"
                "📚 <b>Facts kahan se</b>:\n" + srcs + "\n\n⚠️ Upload se pehle ek baar padh lo — AI galti kar sakta hai.")
        if dry:
            print("DRY RUN — Telegram par nahi bheja\n", re.sub(r"<[^>]+>", "", info)); return
        with open(final, "rb") as fh:
            M3.tg_send("sendVideo", {"chat_id": chat, "caption": f"🧠 Fact video — {topic[:80]} ({total:.0f} sec)", "supports_streaming": "true",
                                     "width": "1080", "height": "1920"}, {"video": (final.name, fh, "video/mp4")})
        M3.tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML", "disable_web_page_preview": "true", "text": info[:4000]})
    except Exception as e:
        print("FAILED:", repr(e), flush=True)
        if chat and not dry and os.environ.get("BOT_TOKEN"):
            try:
                M3.tg_send("sendMessage", {"chat_id": chat, "text": f"⚠️ Fact video nahi bani: {str(e)[:300]}\nThodi der baad /factvideo dobara."})
            except Exception:
                pass
        raise


if __name__ == "__main__":
    main()
